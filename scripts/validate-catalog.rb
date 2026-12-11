#!/usr/bin/env ruby
# frozen_string_literal: true

require "yaml"
require "uri"
require "digest"
require "json"
require "pathname"

ROOT = File.expand_path("..", __dir__)
ERRORS = []

def fail_with(message)
  ERRORS << message
end

def read_yaml(path)
  YAML.safe_load(File.read(File.join(ROOT, path)), permitted_classes: [], aliases: false) || {}
rescue StandardError => e
  fail_with("#{path}: YAML parse failed: #{e.message}")
  {}
end

def check_duplicate_yaml_keys(path, yaml)
  stream = Psych.parse_stream(yaml)
  visit = lambda do |node|
    case node
    when Psych::Nodes::Stream
      node.children.each { |child| visit.call(child) }
    when Psych::Nodes::Document
      visit.call(node.root)
    when Psych::Nodes::Mapping
      seen = {}
      node.children.each_slice(2) do |key, value|
        if key.is_a?(Psych::Nodes::Scalar)
          if seen.key?(key.value)
            fail_with("#{path}: duplicate YAML key #{key.value.inspect} at line #{key.start_line + 1}")
          else
            seen[key.value] = true
          end
        end
        visit.call(value)
      end
    when Psych::Nodes::Sequence
      node.children.each { |child| visit.call(child) }
    end
  end
  visit.call(stream)
rescue StandardError => e
  fail_with("#{path}: YAML syntax check failed: #{e.message}")
end

%w[registry/skills.yml registry/sources.yml registry/compatibility.yml registry/personas.yml].each do |path|
  full_path = File.join(ROOT, path)
  check_duplicate_yaml_keys(path, File.read(full_path)) if File.file?(full_path)
end

def validate_skill_frontmatter(id, skill_dir, yaml)
  check_duplicate_yaml_keys("#{id} frontmatter", yaml)
  fields = YAML.safe_load(yaml, permitted_classes: [], aliases: false)
  return fail_with("#{id}: frontmatter must be a mapping") unless fields.is_a?(Hash)

  unknown = fields.keys - %w[name description license compatibility metadata allowed-tools]
  fail_with("#{id}: unexpected frontmatter fields #{unknown.inspect}") unless unknown.empty?

  name = fields["name"]
  unless name.is_a?(String) && name.length <= 64 && name.match?(/\A[a-z0-9]+(?:-[a-z0-9]+)*\z/) &&
         name == id && name == File.basename(skill_dir)
    fail_with("#{id}: frontmatter name must match the skill id and directory (lowercase kebab-case, at most 64 characters)")
  end
  description = fields["description"]
  unless description.is_a?(String) && !description.strip.empty? && description.length <= 1024
    fail_with("#{id}: description must be a non-empty string of at most 1024 characters")
  end
  %w[license compatibility allowed-tools].each do |key|
    next unless fields.key?(key)

    value = fields[key]
    unless value.is_a?(String) && !value.strip.empty? && (key != "compatibility" || value.length <= 500)
      fail_with("#{id}: #{key} must be a non-empty string#{' of at most 500 characters' if key == 'compatibility'}")
    end
  end
  if fields.key?("metadata")
    metadata = fields["metadata"]
    unless metadata.is_a?(Hash) && metadata.all? { |key, value| key.is_a?(String) && value.is_a?(String) }
      fail_with("#{id}: metadata must be a string-to-string mapping")
    end
  end
rescue Psych::Exception => e
  fail_with("#{id}: invalid frontmatter YAML: #{e.message}")
end

skills_doc = read_yaml("registry/skills.yml")
sources_doc = read_yaml("registry/sources.yml")
compat_doc = read_yaml("registry/compatibility.yml")
personas_doc = read_yaml("registry/personas.yml")

skills = skills_doc.fetch("skills", [])
sources = sources_doc.fetch("sources", [])
personas = personas_doc.fetch("personas", [])
fail_with("registry/skills.yml: skills must be an array") unless skills.is_a?(Array)
fail_with("registry/sources.yml: sources must be an array") unless sources.is_a?(Array)
fail_with("registry/personas.yml: personas must be an array") unless personas.is_a?(Array)

source_repos = sources.filter_map do |source|
  begin
    URI.parse(source.fetch("repository")).path.delete_prefix("/").delete_suffix(".git")
  rescue StandardError
    fail_with("registry/sources.yml: invalid repository URL for #{source["id"]}")
    nil
  end
end

sources.each do |source|
  next unless source["status"] == "selected"

  source_id = source["id"]
  license_sha = source["license_sha256"].to_s
  license_path = File.join(ROOT, "licenses/upstream", source_id.to_s, "LICENSE")
  fail_with("#{source_id}: license_sha256 must be a 64-character SHA-256") unless license_sha.match?(/\A[0-9a-f]{64}\z/)
  if !File.file?(license_path)
    fail_with("#{source_id}: missing preserved upstream license at licenses/upstream/#{source_id}/LICENSE")
  elsif Digest::SHA256.file(license_path).hexdigest != license_sha
    fail_with("#{source_id}: preserved upstream license does not match registry license_sha256")
  end
end

ids = skills.map { |skill| skill["id"] }
fail_with("registry/skills.yml: duplicate skill ids") unless ids.uniq.length == ids.length

def declared_skill_dependency_target?(resolved, skill, skills)
  Array(skill["skill_dependencies"]).any? do |dependency_id|
    target = skills.find { |candidate| candidate["id"] == dependency_id }
    target && File.expand_path(File.join(ROOT, target["path"], "SKILL.md")) == resolved
  end
end

skills.each do |skill|
  id = skill["id"]
  local_path = skill["path"]
  unless id.is_a?(String) && local_path.is_a?(String)
    fail_with("skill entry missing string id/path: #{skill.inspect}")
    next
  end

  skill_dir = File.join(ROOT, local_path)
  skill_file = File.join(skill_dir, "SKILL.md")
  fail_with("#{id}: missing #{local_path}/SKILL.md") unless File.file?(skill_file)
  next unless File.file?(skill_file)

  content = File.read(skill_file)
  frontmatter = content.match(/\A---[ \t]*\r?\n(.*?)\r?\n---[ \t]*(?:\r?\n|\z)/m)
  unless frontmatter
    fail_with("#{id}: missing YAML frontmatter")
    next
  end

  validate_skill_frontmatter(id, skill_dir, frontmatter[1])

  Array(skill["dependencies"]).each do |dependency|
    full = File.expand_path(dependency, skill_dir)
    fail_with("#{id}: missing dependency #{dependency}") unless full.start_with?(skill_dir + File::SEPARATOR) && File.file?(full)
  end

  Array(skill["skill_dependencies"]).each do |dependency_id|
    fail_with("#{id}: unknown skill dependency #{dependency_id}") unless ids.include?(dependency_id)
  end

  Array(skill["project_links"]).each do |project_link|
    safe_project_link = project_link.is_a?(String) && project_link.start_with?("./src/") && !project_link.split("/").include?("..")
    fail_with("#{id}: unsafe project example link #{project_link.inspect}") unless safe_project_link
  end

  Dir.glob(File.join(skill_dir, "**", "*.md")).each do |markdown|
    File.read(markdown).scan(/\]\(([^)]+)\)/).flatten.each do |href|
      next if href.match?(/\A(?:https?:|mailto:|#)/)
      target = href.split("#", 2).first
      next if target.nil? || target.empty?
      resolved = File.expand_path(target, File.dirname(markdown))
      valid_internal = resolved.start_with?(skill_dir + File::SEPARATOR)
      valid_declared_skill = declared_skill_dependency_target?(resolved, skill, skills)
      valid_project_link = Array(skill["project_links"]).include?(href)
      unless valid_project_link || (File.file?(resolved) && (valid_internal || valid_declared_skill))
        fail_with("#{id}: broken or undeclared local link #{href} in #{Pathname.new(markdown).relative_path_from(Pathname.new(skill_dir))}")
      end
    end
  end

  upstream = skill["upstream"]
  fail_with("#{id}: upstream #{upstream.inspect} not present in source registry") unless source_repos.include?(upstream)
  source = sources.find do |candidate|
    begin
      URI.parse(candidate.fetch("repository")).path.delete_prefix("/").delete_suffix(".git") == upstream
    rescue StandardError
      false
    end
  end
  upstream_path = skill["upstream_path"]
  fail_with("#{id}: missing upstream_path") unless upstream_path.is_a?(String) && !upstream_path.empty?
  if source && !Array(source["selected"]).include?(upstream_path)
    fail_with("#{id}: upstream_path is not in its source's selected allowlist")
  end
  revision = skill["upstream_revision"].to_s
  fail_with("#{id}: upstream_revision must be a 40-character commit SHA") unless revision.match?(/\A[0-9a-f]{40}\z/)
end

Dir.glob(File.join(ROOT, "registry/overlays/*.claude.json")).each do |file|
  id = File.basename(file, ".claude.json")
  data = JSON.parse(File.read(file))
  unless ids.include?(id) && data.is_a?(Hash) && !data.empty? && data.all? { |key, value|
    (key == "disable-model-invocation" && value == true) ||
      (key == "argument-hint" && value.is_a?(String) && !value.strip.empty? && !value.match?(/[\r\n]/))
  }
    fail_with("#{id}: invalid Claude Code metadata overlay")
    next
  end
  if data["disable-model-invocation"]
    path = skills.find { |skill| skill["id"] == id }.fetch("path")
    codex = read_yaml(File.join(path, "agents/openai.yaml"))
    fail_with("#{id}: Codex must also require manual invocation") unless codex.dig("policy", "allow_implicit_invocation") == false
  end
rescue JSON::ParserError => e
  fail_with("#{id}: invalid Claude Code metadata JSON: #{e.message}")
end

persona_ids = personas.map { |persona| persona["id"] }
fail_with("registry/personas.yml: duplicate persona ids") unless persona_ids.uniq.length == persona_ids.length
personas.each do |persona|
  id = persona["id"]
  path = persona["path"]
  fail_with("persona entry missing string id/path: #{persona.inspect}") unless id.is_a?(String) && path.is_a?(String)
  next unless id.is_a?(String) && path.is_a?(String)

  full_path = File.expand_path(path, ROOT)
  unless full_path.start_with?(ROOT + File::SEPARATOR) && File.file?(full_path)
    fail_with("#{id}: missing or unsafe persona path #{path}")
  end
  fail_with("#{id}: persona upstream #{persona["upstream"].inspect} not in source registry") unless source_repos.include?(persona["upstream"])
  revision = persona["upstream_revision"].to_s
  fail_with("#{id}: persona upstream_revision must be a 40-character commit SHA") unless revision.match?(/\A[0-9a-f]{40}\z/)
end

fail_with("licenses/THIRD-PARTY-MIT.txt is missing") unless File.file?(File.join(ROOT, "licenses/THIRD-PARTY-MIT.txt"))
fail_with("registry/compatibility.yml must define agents") unless compat_doc["agents"].is_a?(Array)

if ERRORS.empty?
  puts "Catalog validation passed: #{skills.length} skills, #{personas.length} personas, #{sources.length} sources."
  exit 0
end

warn "Catalog validation failed:"
ERRORS.each { |error| warn " - #{error}" }
exit 1
