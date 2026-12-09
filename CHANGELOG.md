# Changelog

All notable catalog changes are recorded here.

## Unreleased

### Added
- Expanded the curated catalog from 8 to 24 vendored skills across engineering, testing, architecture, security, performance, accessibility, UI, product research, marketing, and release.
- Added the Addy Osmani test-engineer agent persona separately from the skill registry, with explicit test-strategy vs TDD ownership.
- Added proportional-testing policy to prevent test-count inflation and redundant assertions.
- Added complete selected skill references, scripts, agent metadata, and eval fixtures from pinned upstream revisions.
- Added PStack, Ponytail, and Corey Haines upstream license records and SHA-256 pins.
- Added duplicate-YAML-key and cross-skill-dependency validation.

### Notes
- Imported skill directories are verbatim from pinned upstream commits; local routing and proportionality rules live in repository guidance.
- The test-engineer persona is manually pinned and is not part of the skill-only automatic sync allowlist.
- Impeccable remains an external optional extension pending launcher/runtime validation.
- Agent runtime compatibility is not yet tested. The registry marks format expectations separately from runtime validation.
