# Changelog

All notable catalog changes are recorded here.

## Unreleased

### Added
- Added an npm package and zero-dependency CLI for listing, installing, and updating selected skill packages.
- Added npm tarball verification, CLI tests, and a GitHub Actions release pipeline that aligns immutable vX.Y.Z tags with npm versions.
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
