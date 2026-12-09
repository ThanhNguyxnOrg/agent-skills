#!/usr/bin/env ruby
# frozen_string_literal: true

require "yaml"
require "uri"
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

skills_doc = read_yaml("registry/skills.yml")
sources_doc = read_yaml("registry/sources.yml")
compat_doc = read_yaml("registry/compatibility.yml")

skills = skills_doc.fetch("skills", [])
sources = sources_doc.fetch("sources", [])
fail_with("registry/skills.yml: skills must be an array") unless skills.is_a?(Array)
fail_with("registry/sources.yml: sources must be an array") unless sources.is_a?(Array)

source_repos = sources.filter_map do |source|
  begin
    URI.parse(source.fetch("repository")).path.delete_prefix("/")
  rescue StandardError
    fail_with("registry/sources.yml: invalid repository URL for #{source["id"]}")
    nil
  end
end

ids = skills.map { |skill| skill["id"] }
fail_with("registry/skills.yml: duplicate skill ids") unless ids.uniq.length == ids.length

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
  frontmatter = content.match(/\A---\s*\n(.*?)\n---\s*\n/m)
  unless frontmatter
    fail_with("#{id}: missing YAML frontmatter")
    next
  end

  fm = frontmatter[1]
  name = fm[/^name:\s*["']?([a-z0-9-]+)["']?\s*$/, 1]
  description = fm[/^description:\s*(.+)$/m, 1]
  fail_with("#{id}: frontmatter name must equal registry id") unless name == id
  fail_with("#{id}: missing frontmatter description") if description.nil? || description.strip.empty?

  Array(skill["dependencies"]).each do |dependency|
    full = File.expand_path(dependency, skill_dir)
    fail_with("#{id}: missing dependency #{dependency}") unless full.start_with?(skill_dir + File::SEPARATOR) && File.file?(full)
  end

  Dir.glob(File.join(skill_dir, "**", "*.md")).each do |markdown|
    File.read(markdown).scan(/\]\(([^)]+)\)/).flatten.each do |href|
      next if href.match?(/\A(?:https?:|mailto:|#)/)
      target = href.split("#", 2).first
      next if target.nil? || target.empty?
      resolved = File.expand_path(target, File.dirname(markdown))
      unless resolved.start_with?(skill_dir + File::SEPARATOR) && File.file?(resolved)
        fail_with("#{id}: broken local link #{href} in #{Pathname.new(markdown).relative_path_from(Pathname.new(skill_dir))}")
      end
    end
  end

  upstream = skill["upstream"]
  fail_with("#{id}: upstream #{upstream.inspect} not present in source registry") unless source_repos.include?(upstream)
  revision = skill["upstream_revision"].to_s
  fail_with("#{id}: upstream_revision must be a 40-character commit SHA") unless revision.match?(/\A[0-9a-f]{40}\z/)
end

fail_with("licenses/THIRD-PARTY-MIT.txt is missing") unless File.file?(File.join(ROOT, "licenses/THIRD-PARTY-MIT.txt"))
fail_with("registry/compatibility.yml must define agents") unless compat_doc["agents"].is_a?(Array)

if ERRORS.empty?
  puts "Catalog validation passed: #{skills.length} skills, #{sources.length} sources."
  exit 0
end

warn "Catalog validation failed:"
ERRORS.each { |error| warn " - #{error}" }
exit 1
