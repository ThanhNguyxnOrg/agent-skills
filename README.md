# Agent Skills

A curated collection of Agent Skills selected from independent authors and open-source projects, organized by capability and maintained with traceable provenance.

The goal is not to collect as many skills as possible. This repository selects a small set of high-leverage workflows, keeps one clear owner per capability, and avoids making process overhead the default cost of writing code.

> Status: 27 vendored skills plus one separately tracked agent persona. Runtime compatibility is recorded separately from format expectations; see `registry/compatibility.yml`.

Start with the [installation guide](docs/installation.md) for a complete setup of the core catalog, Impeccable, and Last30Days across Claude Code, Codex, and OpenCode. The [catalog guide](docs/catalog-guide.md) explains every selected skill, its activation boundary, and how the collection is organized. See [workflow recipes](docs/workflows.md) for task-oriented combinations.

## Install the core skills

The public npm package `@thanhnguyxn/agent-skills` distributes the 27 curated skills and their required supporting files.

```powershell
# List the catalog
npx --yes @thanhnguyxn/agent-skills@latest list

# Install selected skills
npx --yes @thanhnguyxn/agent-skills@latest install ponytail test-driven-development

# Install the complete 27-skill catalog
npx --yes @thanhnguyxn/agent-skills@latest install --all

# Update skills already managed by this installer
npx --yes @thanhnguyxn/agent-skills@latest update
```

The default project destination is `.agents/skills` (Codex and OpenCode can discover it). Use `--path .claude/skills` for Claude Code, `--path .opencode/skills` for OpenCode's native directory, or `--global` for the user-level `~/.agents/skills` directory. The CLI resolves skill dependencies, tracks managed content hashes, and protects local edits unless `--force` is supplied.

`install --all` includes **Impeccable** without its upstream hooks or plugins. **Last30Days** remains a separately installed optional research engine. See the [installation guide](docs/installation.md) for per-host paths, runtime requirements, and setup.
## Everyday engineering

| Skill | Purpose | When to activate |
|---|---|---|
| [ponytail](skills/ponytail/SKILL.md) | Smallest complete change; resist over-engineering. | Default coding and refactoring discipline. |
| [incremental-implementation](skills/incremental-implementation/SKILL.md) | Build in small, coherent, verifiable slices. | Normal feature work. |
| [test-driven-development](skills/test-driven-development/SKILL.md) | Red-green-refactor for behavior changes. | Meaningful logic or behavior changes, not docs-only edits. |
| [code-review-and-quality](skills/code-review-and-quality/SKILL.md) | Review correctness, readability, architecture, security, and performance. | Before merging meaningful changes. |
| [code-review](skills/code-review/SKILL.md) | Review the same diff independently against repository standards and its originating spec. | Explicit review with parallel subagents; do not also run the single-agent review. |
| [verification-before-completion](skills/verification-before-completion/SKILL.md) | Require fresh evidence before claiming completion. | Before completion claims, PRs, and test/build status reports. |

## Discovery, requirements, and architecture

| Skill | Purpose | When to activate |
|---|---|---|
| [idea-refine](skills/idea-refine/SKILL.md) | Explore options and turn a vague idea into a concrete direction. | Early ideation and assumption testing. |
| [grill-with-docs](skills/grill-with-docs/SKILL.md) + [grilling](skills/grilling/SKILL.md) | Interview and challenge assumptions while documenting decisions. | Ambiguous or substantial design work; explicit invocation. |
| [domain-modeling](skills/domain-modeling/SKILL.md) | Sharpen domain terms, glossary, bounded contexts, and ADRs. | When the domain model changes. |
| [spec-driven-development](skills/spec-driven-development/SKILL.md) | Define outcomes, constraints, scope, and acceptance criteria. | New, large, or unclear features; not tiny fixes. |
| [planning-and-task-breakdown](skills/planning-and-task-breakdown/SKILL.md) | Split agreed scope into independently verifiable tasks. | After a spec when work is too large for one slice. |
| [architect](skills/architect/SKILL.md) | Compare types, signatures, and module boundaries before coding. | Non-trivial or contested design. |

## Testing and quality specialists

| Skill / persona | Purpose | When to activate |
|---|---|---|
| [diagnosing-bugs](skills/diagnosing-bugs/SKILL.md) | Reproduce and isolate difficult failures. | Hard, intermittent, or performance-regression bugs. |
| [browser-testing-with-devtools](skills/browser-testing-with-devtools/SKILL.md) | Verify real browser DOM, console, network, and performance. | Browser UI changes; requires Chrome DevTools MCP. |
| [webapp-testing](skills/webapp-testing/SKILL.md) | Verify local web app flows with Python Playwright and Chromium. | Local browser QA; do not run alongside DevTools for the same check. |
| [security-and-hardening](skills/security-and-hardening/SKILL.md) | Threat-model and harden security-sensitive paths. | Auth, user input, sessions, files, webhooks, PII, integrations. |
| [performance-optimization](skills/performance-optimization/SKILL.md) | Measure and fix real bottlenecks. | Evidence-backed performance work. |
| [accessibility-engineering](skills/accessibility-engineering/SKILL.md) | Audit existing UI against WCAG 2.2 AA. | Accessibility audits and remediation. |
| [impeccable](skills/impeccable/SKILL.md) | Set or critique the visual direction and polish an interface. | Design judgment; hand approved designs to `frontend-ui-engineering`. |
| [frontend-ui-engineering](skills/frontend-ui-engineering/SKILL.md) | Build responsive, accessible, production-quality UI. | UI implementation; framework-neutral guidance with React examples. |
| [ponytail-audit](skills/ponytail-audit/SKILL.md) | Produce a ranked, read-only repository quality audit. | Explicit audit requests. |
| [test-engineer persona](agents/test-engineer.md) | Design test strategy, prioritize test cases, and identify coverage gaps. | Invoke independently or route from /ship where supported; this is an agent persona, not a skill. |

## Product and growth

| Skill | Purpose | When to activate |
|---|---|---|
| [customer-research](skills/customer-research/SKILL.md) | Synthesize interviews, reviews, and community signal. | Customer discovery and voice-of-customer work. |
| [copywriting](skills/copywriting/SKILL.md) | Write evidence-backed product and landing-page copy. | Positioning, homepage, landing, pricing, feature copy. |
| [seo-audit](skills/seo-audit/SKILL.md) | Diagnose technical, on-page, local, and indexing problems. | SEO audits and organic traffic issues. |
| [cro](skills/cro/SKILL.md) | Diagnose conversion friction and propose measurable changes. | Landing, pricing, signup, and lead-form conversion work. |

## Release

| Skill | Purpose | When to activate |
|---|---|---|
| [shipping-and-launch](skills/shipping-and-launch/SKILL.md) | Prepare release readiness, rollout, monitoring, and rollback. | Release, deployment, or public launch. |

## Intended routing

| Task | Default path |
|---|---|
| Tiny fix | Inspect → focused edit → smallest meaningful check |
| Normal feature | Incremental implementation → proportional TDD → review → verification |
| Difficult bug | Diagnose → targeted regression coverage → verification |
| Test planning | Test-engineer persona → prioritized test matrix → TDD for behavior changes → runtime checks where relevant |
| Large/ambiguous feature | Idea refine or grill → spec → task breakdown → architect if needed → incremental implementation → TDD → review |
| Browser UI change | Frontend UI engineering → browser testing → accessibility audit when warranted |
| Security-sensitive change | Threat model and hardening → targeted tests → review → verification |
| Product/growth work | Customer research → copywriting / SEO / CRO as appropriate |
| Release | Shipping and launch checks, in addition to the relevant engineering path |

A skill is a tool, not a mandatory ceremony. Most skills are on-demand specialists. The default path should remain short, and test count is never a goal by itself.

## Test engineering policy

The test-engineer persona is stored separately in agents/test-engineer.md, not in the SKILL.md catalog. It is copied from Addy Osmani's `addyosmani/agent-skills` `agents/test-engineer.md` at the pinned revision recorded in `registry/personas.yml`; it is not a persona written from scratch here. It answers what should be tested; Superpowers test-driven-development skill answers how to implement behavior test-first. The local guardrails in docs/testing-policy.md keep tests proportional to risk and change size.

## Why this combination

- Addy Osmani: spec, planning, incremental implementation, review, release, test strategy persona, browser runtime, security, performance, accessibility, and UI engineering capabilities.
- Matt Pocock: difficult debugging, two-axis diff review, grilling, domain modeling, and the thin grill-with-docs wrapper. Its referenced dependencies are included.
- PStack: only the architect protocol is imported; no multi-agent orchestration pack.
- Ponytail: minimal-change coding discipline plus a separate read-only repository audit.
- Superpowers: test-first implementation and evidence-based completion, not the full workflow pack.
- Anthropic: local web app testing with Python Playwright.
- Corey Haines: customer research, copywriting, SEO, and CRO are product/growth specialists, not part of the everyday coding path.
- Impeccable: the portable UI-design and critique skill is bundled, without upstream hooks or plugins.
- [Last30Days](https://github.com/mvanhorn/last30days-skill): a separate recent-community research engine, not a core coding skill. It uses its own Agent Skills installation and requires Python 3.12+; additional sources may require optional credentials or explicit browser-session consent.

See the [installation guide](docs/installation.md) for the complete setup of both extensions.

See docs/selection-rationale.md for trade-offs and rejected alternatives.

## Installation and compatibility

Each vendored skill is a self-contained directory with a SKILL.md and its required supporting files. Copy the complete skill directory, not only SKILL.md, into the skill discovery directory used by your agent.

Do not install every skill globally by default. Start with the everyday engineering skills; activate planning, architecture, testing, quality, and product specialists only when needed. The test-engineer persona is installed through the agent's persona/subagent mechanism, not the skill discovery directory.

The content follows the Agent Skills SKILL.md convention. Expected format compatibility is not the same as a runtime test: Claude Code, Codex, and OpenCode are marked expected-compatible at the format level but not runtime-tested in this repository. Check [registry/compatibility.yml](registry/compatibility.yml) and the [installation guide](docs/installation.md) before assuming runtime-specific discovery, persona routing, hooks, or MCP tools are available.

## Provenance and updates

Every imported skill is based on a pinned upstream commit. Local adaptations are recorded in `registry/overlays` and reapplied during sync. Its source repository, exact upstream path, revision, author, license, and dependencies are recorded in registry/skills.yml and registry/sources.yml. The separate persona pin is recorded in registry/personas.yml.

Upstream updates are polled weekly by a thin caller workflow (with an immediate run when the selected-source registry changes) that inherits the organization-level reusable workflow from ThanhNguyxnOrg/.github through the moving agent-v1 tag. The registry is the only allowlist: only the 27 selected skill directories are eligible for copying. Evaluated-but-not-vendored sources such as Last30Days are recorded for transparency but are never copied. A change opens or updates a PR; it never writes directly to main or auto-merges. The test-engineer persona is tracked separately because it is an agent definition, not a skill.

The sync records exact upstream commits and preserves each upstream license under licenses/upstream/. License text is SHA-256 pinned; if an upstream license changes, synchronization fails closed and requires human review. See .github/workflows/sync-upstream-skills.yml and docs/workflows.md.

## Quality bar

A skill is accepted only when it:
- Has one distinct responsibility and clear activation boundaries.
- Adds practical value beyond general agent instructions.
- Has traceable provenance, a pinned revision, and a reviewed license.
- Includes all required references/scripts.
- Avoids duplicate workflows and disproportionate overhead.
- Has a useful output and a way to verify it.

See [runtime fixture evals](docs/skill-evals.md) for the optional Claude Code and Codex CI runs.

## License and attribution

Imported content remains subject to its upstream license and attribution terms. Anthropic's `webapp-testing` is Apache 2.0; its full license is included in the skill folder. Upstream notices are preserved per source under licenses/upstream/ and in licenses/THIRD-PARTY-MIT.txt. No blanket license is granted to third-party content by this repository.
