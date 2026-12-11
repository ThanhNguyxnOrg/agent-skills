#!/usr/bin/env ruby
# frozen_string_literal: true

require "minitest/autorun"
require "tmpdir"
require "fileutils"
require "digest"
require "stringio"
require "open3"
require_relative "sync-upstream-skills"

class AgentSkillsSyncTest < Minitest::Test
  MIT_LICENSE = <<~LICENSE
    MIT License

    Copyright (c) 2026 Example Author

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
  LICENSE

  def setup
    @root = Dir.mktmpdir("agent-skills-test-")
    @upstream = Dir.mktmpdir("agent-skills-upstream-")
    @repo = File.join(@upstream, "fixture")
    FileUtils.mkdir_p(@repo)
    git("init", "-q", "-b", "main", chdir: @repo)
    git("config", "user.name", "Fixture", chdir: @repo)
    git("config", "user.email", "fixture@example.invalid", chdir: @repo)
    write_upstream("skills/example/SKILL.md", "---\nname: example\ndescription: Example skill.\n---\n\nVersion one.\n")
    write_upstream("skills/example/references/guide.md", "Reference content.\n")
    write_upstream("skills/not-selected/SKILL.md", "---\nname: not-selected\ndescription: Must not be copied.\n---\n")
    write_upstream("LICENSE", MIT_LICENSE)
    git("add", ".", chdir: @repo)
    git("commit", "-q", "-m", "fixture", chdir: @repo)
    @upstream_sha = git("rev-parse", "HEAD", chdir: @repo)
    @license_sha = Digest::SHA256.hexdigest(MIT_LICENSE)
    build_target
  end

  def teardown
    FileUtils.remove_entry(@root) if @root && File.exist?(@root)
    FileUtils.remove_entry(@upstream) if @upstream && File.exist?(@upstream)
  end

  def git(*args, chdir:)
    stdout, stderr, status = Open3.capture3("git", *args, chdir: chdir)
    raise stderr unless status.success?
    stdout.strip
  end

  def write(path, content)
    full = File.join(@root, path)
    FileUtils.mkdir_p(File.dirname(full))
    File.write(full, content)
  end

  def write_upstream(path, content)
    full = File.join(@repo, path)
    FileUtils.mkdir_p(File.dirname(full))
    File.write(full, content)
  end

  def build_target
    write("registry/skills.yml", <<~YAML)
      schema_version: 1
      skills:
        - id: example
          path: skills/example
          upstream: example-org/example
          upstream_path: skills/example/SKILL.md
          upstream_revision: '#{'0' * 40}'
          dependencies:
            - references/guide.md
    YAML
    write("registry/sources.yml", <<~YAML)
      schema_version: 1
      sources:
        - id: example-source
          repository: https://github.com/example-org/example
          license: MIT
          license_source_path: LICENSE
          license_sha256: #{@license_sha}
          revision: '#{'0' * 40}'
          selected:
            - skills/example/SKILL.md
          status: selected
    YAML
    write("skills/example/SKILL.md", "---\nname: example\ndescription: Example skill.\n---\n\nOld version.\n")
    write("skills/example/references/guide.md", "Old reference.\n")
    write("licenses/THIRD-PARTY-MIT.txt", "MIT License\n")
    write("CHANGELOG.md", "# Changelog\n\n## Unreleased\n")
  end

  def resolver(_source)
    @repo
  end

  def test_sync_copies_only_registered_skill_and_updates_exact_revision
    result = AgentSkillsSync.sync_catalog(root: @root, repository_url_resolver: method(:resolver), logger: StringIO.new)
    assert_equal ["example"], result[:changed_skills].map { |entry| entry["id"] }
    assert_includes File.read(File.join(@root, "skills/example/SKILL.md")), "Version one."
    assert_equal "Reference content.\n", File.read(File.join(@root, "skills/example/references/guide.md"))
    refute File.exist?(File.join(@root, "skills/not-selected"))
    assert_equal @upstream_sha, YAML.safe_load_file(File.join(@root, "registry/skills.yml"))["skills"][0]["upstream_revision"]
    assert_equal @upstream_sha, YAML.safe_load_file(File.join(@root, "registry/sources.yml"))["sources"][0]["revision"]
    assert_equal @license_sha, Digest::SHA256.file(File.join(@root, "licenses/upstream/example-source/LICENSE")).hexdigest
    assert_includes File.read(File.join(@root, "CHANGELOG.md")), "example"
  end

  def test_second_run_is_idempotent
    AgentSkillsSync.sync_catalog(root: @root, repository_url_resolver: method(:resolver), logger: StringIO.new)
    result = AgentSkillsSync.sync_catalog(root: @root, repository_url_resolver: method(:resolver), logger: StringIO.new)
    assert_empty result[:changed_skills]
    assert_empty result[:changed_licenses]
  end

  def test_overlay_is_applied_before_comparison_and_conflicts_skip_only_that_skill
    write("registry/overlays/example.patch", <<~PATCH)
      --- a/SKILL.md
      +++ b/SKILL.md
      @@ -4,3 +4,3 @@
       ---

      -Version one.
      +Local overlay.
    PATCH
    skill = File.join(@root, "skills/example/SKILL.md")

    AgentSkillsSync.sync_catalog(root: @root, repository_url_resolver: method(:resolver), logger: StringIO.new)
    assert_includes File.read(skill), "Local overlay."
    result = AgentSkillsSync.sync_catalog(root: @root, repository_url_resolver: method(:resolver), logger: StringIO.new)
    assert_empty result[:changed_skills]

    skills_path = File.join(@root, "registry/skills.yml")
    skills = YAML.safe_load_file(skills_path)
    skills["skills"] << {
      "id" => "another",
      "path" => "skills/another",
      "upstream" => "example-org/example",
      "upstream_path" => "skills/another/SKILL.md",
      "upstream_revision" => @upstream_sha
    }
    write("registry/skills.yml", YAML.dump(skills))
    sources = YAML.safe_load_file(File.join(@root, "registry/sources.yml"))
    sources["sources"][0]["selected"] << "skills/another/SKILL.md"
    write("registry/sources.yml", YAML.dump(sources))
    write_upstream("skills/another/SKILL.md", "---\nname: another\ndescription: Another skill.\n---\n")
    write_upstream("skills/example/SKILL.md", "---\nname: example\ndescription: Example skill.\n---\n\nUpstream rewrote this.\n")
    git("add", "skills/example/SKILL.md", "skills/another/SKILL.md", chdir: @repo)
    git("commit", "-q", "-m", "rewrite skill", chdir: @repo)
    logger = StringIO.new
    result = AgentSkillsSync.sync_catalog(root: @root, repository_url_resolver: method(:resolver), logger: logger)
    assert_match(/Skipping example: refresh the local overlay/, logger.string)
    assert_includes File.read(skill), "Local overlay."
    assert_equal ["another"], result[:changed_skills].map { |entry| entry["id"] }
    assert_includes File.read(File.join(@root, "skills/another/SKILL.md")), "Another skill."
    revisions = YAML.safe_load_file(skills_path)["skills"].to_h { |entry| [entry["id"], entry["upstream_revision"]] }
    assert_equal({ "example" => @upstream_sha, "another" => git("rev-parse", "HEAD", chdir: @repo) }, revisions)
  end

  def test_license_change_fails_closed_before_replacing_skill_content
    write_upstream("skills/example/SKILL.md", "---\nname: example\ndescription: Example skill.\n---\n\nVersion two.\n")
    write_upstream("LICENSE", MIT_LICENSE + "\nAdditional terms.\n")
    git("add", ".", chdir: @repo)
    git("commit", "-q", "-m", "change license", chdir: @repo)
    error = assert_raises(AgentSkillsSync::SyncError) do
      AgentSkillsSync.sync_catalog(root: @root, repository_url_resolver: method(:resolver), logger: StringIO.new)
    end
    assert_match(/license text changed/, error.message)
    assert_includes File.read(File.join(@root, "skills/example/SKILL.md")), "Old version."
  end

  def test_rejects_path_traversal_in_registry
    path = File.join(@root, "registry/skills.yml")
    data = YAML.safe_load_file(path)
    data["skills"][0]["upstream_path"] = "../outside/SKILL.md"
    File.write(path, YAML.dump(data))
    error = assert_raises(AgentSkillsSync::SyncError) do
      AgentSkillsSync.sync_catalog(root: @root, repository_url_resolver: method(:resolver), logger: StringIO.new)
    end
    assert_match(/safe repository-relative path/, error.message)
  end
end
