# Upstream sources

This index records the upstream projects reviewed during curation. Selected files are pinned by commit in `registry/skills.yml` and `registry/sources.yml`. Listing a repository does not endorse or import its entire contents.

| Project | Repository | Status | Selected contribution / reason |
|---|---|---|---|
| Matt Pocock skills | https://github.com/mattpocock/skills | Selected | `diagnosing-bugs`, `grilling`, `grill-with-docs`, `domain-modeling`, and `code-review`. |
| Addy Osmani agent skills | https://github.com/addyosmani/agent-skills | Selected | 11 engineering, discovery, quality, UI, and release skills, plus the separately tracked `test-engineer` persona in `registry/personas.yml`. |
| Superpowers | https://github.com/obra/superpowers | Selected | `test-driven-development` and `verification-before-completion`; not the full workflow pack. |
| Anthropic skills | https://github.com/anthropics/skills | Selected | `webapp-testing` only; the skill's own Apache 2.0 license is preserved. |
| PStack | https://github.com/backnotprop/pstack | Selected | `architect` protocol only; no multi-agent orchestration pack. |
| Ponytail | https://github.com/DietrichGebert/ponytail | Selected | `ponytail` minimal-change discipline and read-only `ponytail-audit`. |
| marketingskills | https://github.com/coreyhaines31/marketingskills | Selected | `customer-research`, `copywriting`, `seo-audit`, and `cro` product-growth specialists. |
| Impeccable | https://github.com/pbakaus/impeccable | Selected | Complete portable `.agents/skills/impeccable` package; no host hooks or plugins. Upstream Apache 2.0 and included MIT notices are preserved. |
| Last30Days | https://github.com/mvanhorn/last30days-skill | Evaluated, not vendored | Standalone Python 3.12 research engine with bundled scripts, optional provider credentials, and explicit browser-cookie consent. |

Before importing an additional skill, inspect the exact file, its references/scripts, source revision, and applicable license. Do not infer licensing from a repository summary.

Local changes are recorded as `registry/overlays/<skill>.patch` and applied before comparing or replacing the vendored directory on sync. If upstream rewrites the patched context, sync logs a warning and leaves that skill and its pinned revision unchanged while continuing with other skills. Refresh the patch before syncing the skipped skill. The adjacent `<skill>.claude.json` files are applied only by Claude-targeted installation and never copied into portable frontmatter.
