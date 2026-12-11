#!/usr/bin/env ruby
# frozen_string_literal: true

require "digest"
require "fileutils"
require "find"
require "open3"
require "tmpdir"
require "uri"
require "yaml"

module AgentSkillsSync
  class SyncError < StandardError; end

  module_function

  def safe_relative_path(value, label)
    path = value.to_s
    parts = path.split("/")
    if path.empty? || path.start_with?("/") || parts.any? { |part| part.empty? || part == "." || part == ".." }
      raise SyncError, "#{label} must be a safe repository-relative path: #{path.inspect}"
    end
    path
  end

  def run!(*command, chdir:)
    stdout, stderr, status = Open3.capture3(*command, chdir: chdir)
    return stdout.strip if status.success?

    raise SyncError, "Command failed (#{status.exitstatus}): #{command.join(" ")}\n#{stderr}"
  end

  def repository_slug(source)
    uri = URI.parse(source.fetch("repository"))
    unless uri.scheme == "https" && uri.host == "github.com"
      raise SyncError, "Only canonical github.com HTTPS repositories are supported: #{source["repository"]}"
    end
    slug = uri.path.delete_prefix("/").delete_suffix(".git")
    unless slug.match?(/\A[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+\z/)
      raise SyncError, "Invalid upstream repository slug: #{slug.inspect}"
    end
    slug
  rescue URI::InvalidURIError, KeyError => e
    raise SyncError, "Invalid source repository: #{e.message}"
  end

  def tree_manifest(directory)
    root = File.expand_path(directory)
    return {} unless Dir.exist?(root)
    manifest = {}
    Find.find(root) do |path|
      next if path == root
      relative = path.delete_prefix(root + File::SEPARATOR)
      stat = File.lstat(path)
      raise SyncError, "Symlinks are not accepted in vendored skill trees: #{relative}" if stat.symlink?
      next if stat.directory?
      raise SyncError, "Unsupported non-regular file in skill tree: #{relative}" unless stat.file?
      manifest[relative] = [Digest::SHA256.file(path).hexdigest, (stat.mode & 0o111) != 0]
    end
    manifest
  end

  def copy_directory(source_dir, target_dir)
    tree_manifest(source_dir) # Reject symlinks and special files before copying.
    FileUtils.rm_rf(target_dir)
    FileUtils.mkdir_p(target_dir)
    children = Dir.children(source_dir).map { |name| File.join(source_dir, name) }
    FileUtils.cp_r(children, target_dir) unless children.empty?
  end

  def write_yaml(path, document)
    File.write(path, YAML.dump(document, line_width: -1))
  end

  def with_skill_overlay(root, skill_id, upstream_dir, logger:)
    patch = File.join(root, "registry/overlays", "#{safe_relative_path(skill_id, 'skill id')}.patch")
    return yield upstream_dir unless File.file?(patch)

    Dir.mktmpdir("agent-skills-overlay-") do |staged_dir|
      copy_directory(upstream_dir, staged_dir)
      begin
        run!("git", "apply", "--whitespace=nowarn", patch, chdir: staged_dir)
      rescue SyncError => e
        logger.puts "[sync-warning] Skipping #{skill_id}: refresh the local overlay before updating upstream. #{e.message}"
        return false
      end
      yield staged_dir
    end
  end

  def sync_catalog(root: Dir.pwd, repository_url_resolver: nil, logger: $stdout)
    root = File.expand_path(root)
    skills_path = File.join(root, "registry/skills.yml")
    sources_path = File.join(root, "registry/sources.yml")
    skills_doc = YAML.safe_load(File.read(skills_path), permitted_classes: [], aliases: false)
    sources_doc = YAML.safe_load(File.read(sources_path), permitted_classes: [], aliases: false)
    skills = skills_doc.fetch("skills")
    sources = sources_doc.fetch("sources")
    raise SyncError, "registry skills and sources must be arrays" unless skills.is_a?(Array) && sources.is_a?(Array)

    source_by_slug = {}
    sources.each do |source|
      slug = repository_slug(source)
      raise SyncError, "Duplicate source repository: #{slug}" if source_by_slug.key?(slug)
      source_by_slug[slug] = source
    end

    selected_sources = sources.select { |source| source["status"] == "selected" }
    selected_sources.each do |source|
      source_id = source.fetch("id")
      selected_paths = Array(source["selected"]).map { |path| safe_relative_path(path, "#{source_id}.selected") }
      source_skills = skills.select { |skill| skill["upstream"] == repository_slug(source) }
      skill_paths = source_skills.map do |skill|
        safe_relative_path(skill.fetch("upstream_path"), "#{skill["id"]}.upstream_path")
      end
      unless selected_paths.sort == skill_paths.sort
        raise SyncError, "#{source_id}: source.selected must exactly match the registered skills' upstream_path values"
      end
    end

    skills.each do |skill|
      slug = skill.fetch("upstream")
      source = source_by_slug[slug]
      unless source && source["status"] == "selected"
        raise SyncError, "#{skill["id"]}: upstream #{slug} is not an explicitly selected source"
      end
    end

    changed_skills = []
    changed_licenses = []
    source_revisions = {}

    Dir.mktmpdir("agent-skills-upstream-") do |temporary|
      selected_sources.each do |source|
        source_id = source.fetch("id")
        slug = repository_slug(source)
        repository_url = repository_url_resolver ? repository_url_resolver.call(source) : source.fetch("repository") + ".git"
        checkout = File.join(temporary, source_id)
        logger.puts "[sync] fetching #{slug} default branch"
        run!("git", "clone", "--quiet", "--depth", "1", repository_url, checkout, chdir: temporary)
        revision = run!("git", "rev-parse", "HEAD", chdir: checkout)
        unless revision.match?(/\A[0-9a-f]{40}\z/)
          raise SyncError, "#{slug}: upstream HEAD did not resolve to a full commit SHA"
        end
        source_revisions[source_id] = revision

        license_source_path = safe_relative_path(source.fetch("license_source_path"), "#{source_id}.license_source_path")
        license_file = File.join(checkout, license_source_path)
        raise SyncError, "#{slug}: upstream license file is missing: #{license_source_path}" unless File.file?(license_file)
        license_content = File.binread(license_file)
        actual_license_sha = Digest::SHA256.hexdigest(license_content)
        expected_license_sha = source.fetch("license_sha256").to_s
        unless expected_license_sha.match?(/\A[0-9a-f]{64}\z/) && actual_license_sha == expected_license_sha
          raise SyncError, "#{slug}: license text changed (expected #{expected_license_sha}, got #{actual_license_sha}); stop for human license review"
        end
        if source["license"] == "MIT" && !license_content.start_with?("MIT License")
          raise SyncError, "#{slug}: registry says MIT but the upstream license file is not the MIT License"
        end

        license_target = File.join(root, "licenses/upstream", source_id, "LICENSE")
        unless File.file?(license_target) && Digest::SHA256.file(license_target).hexdigest == expected_license_sha
          FileUtils.mkdir_p(File.dirname(license_target))
          File.binwrite(license_target, license_content)
          changed_licenses << source_id
        end

        source_skills = skills.select { |skill| skill["upstream"] == slug }
        source_skills.each do |skill|
          skill_id = skill.fetch("id")
          upstream_file = safe_relative_path(skill.fetch("upstream_path"), "#{skill_id}.upstream_path")
          raise SyncError, "#{skill_id}: upstream_path must end in SKILL.md" unless File.basename(upstream_file) == "SKILL.md"
          upstream_dir = File.join(checkout, File.dirname(upstream_file))
          raise SyncError, "#{skill_id}: upstream skill entrypoint is missing: #{upstream_file}" unless File.file?(File.join(upstream_dir, "SKILL.md"))
          target_dir = File.join(root, safe_relative_path(skill.fetch("path"), "#{skill_id}.path"))
          copied = with_skill_overlay(root, skill_id, upstream_dir, logger: logger) do |candidate|
            next false if tree_manifest(candidate) == tree_manifest(target_dir)
            copy_directory(candidate, target_dir)
            true
          end
          next unless copied

          skill["upstream_revision"] = revision
          changed_skills << { "id" => skill_id, "source" => slug, "revision" => revision }
          logger.puts "[sync] updated #{skill_id} -> #{revision}"
        end

        if source_skills.any? { |skill| changed_skills.any? { |entry| entry["id"] == skill["id"] } }
          source["revision"] = revision
        end
      end
    end

    changes = []
    unless changed_skills.empty?
      write_yaml(skills_path, skills_doc)
      write_yaml(sources_path, sources_doc)
      changes.concat(changed_skills.map { |entry| "skill #{entry["id"]} from #{entry["source"]} at #{entry["revision"][0, 12]}" })
    end
    unless changed_licenses.empty?
      changes.concat(changed_licenses.map { |id| "preserved upstream license for #{id}" })
    end

    unless changes.empty?
      changelog_path = File.join(root, "CHANGELOG.md")
      changelog = File.read(changelog_path)
      date = Time.now.utc.strftime("%Y-%m-%d")
      bullet_lines = changes.map { |entry| "- #{entry}." }.join("\n")
      heading = "### Upstream sync (#{date})"
      unless changelog.include?(heading)
        if changelog.include?("## Unreleased\n")
          changelog.sub!("## Unreleased\n", "## Unreleased\n\n#{heading}\n#{bullet_lines}\n")
        else
          changelog << "\n\n## Unreleased\n\n#{heading}\n#{bullet_lines}\n"
        end
        File.write(changelog_path, changelog)
      end
    end

    logger.puts "[sync] #{changed_skills.length} skill(s), #{changed_licenses.length} license file(s) changed"
    { changed_skills: changed_skills, changed_licenses: changed_licenses, source_revisions: source_revisions }
  rescue KeyError => e
    raise SyncError, "Registry is missing a required field: #{e.message}"
  end
end

if $PROGRAM_NAME == __FILE__
  begin
    AgentSkillsSync.sync_catalog
  rescue AgentSkillsSync::SyncError, Psych::Exception => e
    warn "[sync-error] #{e.message}"
    exit 1
  end
end
