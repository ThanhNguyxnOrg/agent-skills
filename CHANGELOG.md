# Changelog

All notable catalog changes are recorded here.

## Unreleased

### Upstream sync (2026-12-28)
- skill domain-modeling from mattpocock/skills at a4351dd7ce7a.
- skill spec-driven-development from addyosmani/agent-skills at 702dac3bb228.
- skill security-and-hardening from addyosmani/agent-skills at 702dac3bb228.
- skill performance-optimization from addyosmani/agent-skills at 702dac3bb228.
- skill impeccable from pbakaus/impeccable at 4216d6b1d942.

### Upstream sync (2026-12-21)
- skill code-review-and-quality from addyosmani/agent-skills at 6d9652ef3c1d.
- skill shipping-and-launch from addyosmani/agent-skills at 6d9652ef3c1d.
- skill security-and-hardening from addyosmani/agent-skills at 6d9652ef3c1d.
- skill accessibility-engineering from addyosmani/agent-skills at 6d9652ef3c1d.
- skill frontend-ui-engineering from addyosmani/agent-skills at 6d9652ef3c1d.
- skill impeccable from pbakaus/impeccable at 509ebf43a954.

### Upstream sync (2026-12-14)
- skill code-review from mattpocock/skills at 665a2d04a818.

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

## [0.2.0] - 2026-12-11

### Features

- curate skills and add opt-in runtime evals ([c5189ee](https://github.com/ThanhNguyxnOrg/agent-skills/commit/c5189ee613a2849fc251ee09083f19889a60e653a9ff138ccad7ddf5f98023c5))
- add portable Impeccable design skill ([d787076](https://github.com/ThanhNguyxnOrg/agent-skills/commit/d787076ee65e20d59467fa668959ccd32737e3d7d65229d3a377f83cb5e003f3))

### Bug Fixes and Performance

- isolate conflicting skill overlays ([2a0947d](https://github.com/ThanhNguyxnOrg/agent-skills/commit/2a0947d7344de4ffba7a78d2e2ee8d7336079f6fe6470454eb843e3dac36a316))
- let Impeccable inherit upstream version changes ([7860f12](https://github.com/ThanhNguyxnOrg/agent-skills/commit/7860f12514890d2f1d1b1609f801e21d70e0704cee9f3b587060e7821b036886))

### Other changes

- docs: add complete multi-agent installation guide ([02e0351](https://github.com/ThanhNguyxnOrg/agent-skills/commit/02e0351e20fcd2d15153451f36d9f1f9c83c81d76c48cfc630363f23b714aed5))
- docs: refresh README installation quick start ([aa2708c](https://github.com/ThanhNguyxnOrg/agent-skills/commit/aa2708c79b09afd8eba355cbb3917893f93262f2c12a119632809eb58cd46f7b))
- docs: expand optional extension installation ([7c99078](https://github.com/ThanhNguyxnOrg/agent-skills/commit/7c99078eaa00ab98f9c824b41b4a20f76638d46f504095772afce41150e2440b))
- docs: link catalog guide to complete installer ([5558b95](https://github.com/ThanhNguyxnOrg/agent-skills/commit/5558b954d1b7b721c6e9f13686b55eb39964a622b21136e26c9da7c47dc46a71))
- docs: correct npm bootstrap and consumer install guidance ([8c7b935](https://github.com/ThanhNguyxnOrg/agent-skills/commit/8c7b935408ae2beeb88f0bd802eb3376cc516e4b7a89e480f25117e2b71421e6))
- docs: clarify persona installation boundary ([4e9fb28](https://github.com/ThanhNguyxnOrg/agent-skills/commit/4e9fb287cbc00213cd7f7833845659b72929ded4cb46a33920cc4ebd19c9fe4f))
- docs: link release notes to installation guide ([4a213e9](https://github.com/ThanhNguyxnOrg/agent-skills/commit/4a213e9dfe4a21baa44546ba0e2c5c6d5ea5fbb0cfb85a8f5d1494a6464096c7))
- fix(ci): scope runtime eval secret references ([984067c](https://github.com/ThanhNguyxnOrg/agent-skills/commit/984067c5a3a8d2543b4c60896591748e769e3e8b349bc9876155afa30c783e42))

## [0.2.1] - 2026-12-15

### Other changes

- chore(skills): sync selected upstream revisions ([d169176](https://github.com/ThanhNguyxnOrg/agent-skills/commit/d1691761a0459d4429e61f13648e88f4141861b05616d390a335ae2969b4eea5))

## [0.2.2] - 2026-12-21

### Other changes

- ci: use sync workflow agent-v2 without whitespace check ([cdd85e5](https://github.com/ThanhNguyxnOrg/agent-skills/commit/cdd85e5e6f17909fddaf03a1a466140c7e30366c3543af8012773d40f0ac9298))
- chore(skills): sync selected upstream revisions ([c5784ce](https://github.com/ThanhNguyxnOrg/agent-skills/commit/c5784ce590823144ecf954acc1d225652e4ef04006e24c5563601360f24d2362))

## [0.2.3] - 2026-12-28

### Other changes

- chore(skills): sync selected upstream revisions ([cf53cf4](https://github.com/ThanhNguyxnOrg/agent-skills/commit/cf53cf45533ddaead425f187c7d36d19870a36e5e6e16d78e34994663532cb13))

