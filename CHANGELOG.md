# Changelog

All notable catalog changes are recorded here.

## Unreleased

### Upstream sync (2026-12-10)
- skill diagnosing-bugs from mattpocock/skills at 1fffdf0c54d9.
- skill idea-refine from addyosmani/agent-skills at 57d90c8b288b.
- skill accessibility-engineering from addyosmani/agent-skills at 57d90c8b288b.

### Added
- Added an npm package and zero-dependency CLI for listing, installing, and updating selected skill packages.
- Added npm tarball verification compatible with npm 11 and npm 12, plus CLI tests.
- Integrated npm publication with the organization Release Controller: the controller owns version/changelog/tag/GitHub Release creation; the repository workflow only publishes the already-published tag to npm.
- Registered Last30Days as evaluated-not-vendored so its standalone research runtime is not confused with the portable skill catalog.
- Added a complete catalog guide covering all 24 skills, package and registry structure, persona boundaries, runtime caveats, and practical skill combinations.
- Expanded the curated catalog from 8 to 24 vendored skills across engineering, testing, architecture, security, performance, accessibility, UI, product research, marketing, and release.
- Added the Addy Osmani test-engineer agent persona separately from the skill registry, with explicit test-strategy vs TDD ownership.
- Added proportional-testing policy to prevent test-count inflation and redundant assertions.
- Added complete selected skill references, scripts, agent metadata, and eval fixtures from pinned upstream revisions.
- Added PStack, Ponytail, and Corey Haines upstream license records and SHA-256 pins.
- Added duplicate-YAML-key and cross-skill-dependency validation.

### Changed
- Repositioned the project as a curated collection selected from independent authors and open-source projects, removing the unsupported solo-developer toolkit framing.
- Expanded workflow documentation with task-based recipes and explicit specialist activation boundaries.

### Notes
- Imported skill directories are verbatim from pinned upstream commits; local routing and proportionality rules live in repository guidance.
- The test-engineer persona is manually pinned and is not part of the skill-only automatic sync allowlist.
- Impeccable remains an external optional extension pending launcher/runtime validation.
- Agent runtime compatibility is not yet tested. The registry marks format expectations separately from runtime validation.
