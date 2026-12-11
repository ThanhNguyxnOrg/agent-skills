# Changelog

All notable catalog changes are recorded here.

## Unreleased

### Upstream sync (2026-12-10)
- skill diagnosing-bugs from mattpocock/skills at 1fffdf0c54d9.
- skill idea-refine from addyosmani/agent-skills at 57d90c8b288b.
- skill accessibility-engineering from addyosmani/agent-skills at 57d90c8b288b.

### Added
- Added Matt Pocock's two-axis diff review and Anthropic's Playwright web app testing skill.
- Added opt-in Claude Code and Codex CI evals for the 43 marketing fixtures.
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
- Switched the existing TDD slot from Addy Osmani to Superpowers; no duplicate TDD skill is installed.
- Split Claude metadata from portable skill frontmatter and preserve optional-dependency fallbacks through upstream sync.
- Repositioned the project as a curated collection selected from independent authors and open-source projects, removing the unsupported solo-developer toolkit framing.
- Expanded workflow documentation with task-based recipes and explicit specialist activation boundaries.

### Notes
- Imported skill directories come from pinned upstream commits. Local adaptations are tracked in `registry/overlays`.
- The test-engineer persona is manually pinned and is not part of the skill-only automatic sync allowlist.
- Impeccable's portable design skill is now bundled, including its references and checksum-verifying launcher. Native hooks and plugins stay upstream.
- Agent runtime compatibility is not yet tested. The registry marks format expectations separately from runtime validation.

## [0.1.0] - 2026-12-10

### Features

- add npm distribution and automated releases ([b6817b3](https://github.com/ThanhNguyxnOrg/agent-skills/commit/b6817b3f066aa926a30bb733af587bdb8af0a5ff4a750149285fe1deb042a828))

### Bug Fixes and Performance

- install declared skill dependencies and harden release snapshot ([ece61ad](https://github.com/ThanhNguyxnOrg/agent-skills/commit/ece61adbe0286aacf2dea8610cabc362ca3e85f3ec007495c6ce2979c7917905))
- refresh newly required skill dependencies ([75cd6fb](https://github.com/ThanhNguyxnOrg/agent-skills/commit/75cd6fb5741f375ede208479e7d7841e7babd369a98f9193b963017a97c26b9e))
- align npm publishing with central release controller ([2669071](https://github.com/ThanhNguyxnOrg/agent-skills/commit/266907145f27ed3f948e3191ecee2ba8b3aa361957997b7ea66eb740df9a36a4))
- correct OIDC release workflow expressions ([e1b3e5d](https://github.com/ThanhNguyxnOrg/agent-skills/commit/e1b3e5d7a55d47e8d7390d4969c92555017a9f6e663ececd332703117650a2d0))
- verify the actual npm tarball contents ([890e8c3](https://github.com/ThanhNguyxnOrg/agent-skills/commit/890e8c3830700297c4c0572dc748801fe5d435de8ed533d47bec4578641a50de))
- support Ruby YAML.dump indentation, fix release trigger, and switch sync to weekly ([58765b2](https://github.com/ThanhNguyxnOrg/agent-skills/commit/58765b2a45b6eb8ed97cbf17f80ddf6878cc910c16c67348272e778c5c15c46a))

### Other changes

- chore: remove local release tag generator ([08b5ee6](https://github.com/ThanhNguyxnOrg/agent-skills/commit/08b5ee6248de4a9509946dfc849fc4e44a57bcba06ba48cb64fd5962dd39be32))
- test: verify npm tarball with npm 11 and npm 12 ([1c777f4](https://github.com/ThanhNguyxnOrg/agent-skills/commit/1c777f41278d4c73808c8a9189f11b90a907d9bee913b3c31fc2599f77b9071b))
- chore(skills): sync selected upstream revisions ([ffc1a01](https://github.com/ThanhNguyxnOrg/agent-skills/commit/ffc1a01d8c5021cd47139266df27d5189352751ec37c2d88051d018e25341c09))
- chore(deps): bump actions/setup-node (#10) ([c6be636](https://github.com/ThanhNguyxnOrg/agent-skills/commit/c6be636c08f4914ff30b4d495ec80db2377930bbf4fcb2630ecaf40c01f8e591))
- merge: update upstream sync branch with latest main ([562be96](https://github.com/ThanhNguyxnOrg/agent-skills/commit/562be967f745bb768f63d3fb16d3de19b0fceaf4fb7cadac70cf9baefa51f05c))
