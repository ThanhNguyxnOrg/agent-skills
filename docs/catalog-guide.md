# Catalog guide

This document explains what the repository contains, what each selected capability is for, how the packages fit together, and how to choose a proportionate combination for a task. It is a usage guide, not a replacement for the instructions inside each skill.

## What this collection is

This repository is a curated collection of Agent Skills selected individually from independent authors and open-source projects. The selection is deliberate: it does not vendor entire upstream repositories, and it does not assume that every skill belongs in every project or every session.

The current catalog contains:

- **26 vendored skills** under `skills/`.
- **1 separately tracked agent persona**, `test-engineer`, under `agents/`.
- **6 selected upstream sources**, plus **2 evaluated sources** that are not vendored.
- A registry that records purpose, activation guidance, provenance, pinned revisions, licenses, and runtime compatibility observations.

A skill is a reusable instruction package that helps an AI agent handle a defined kind of work. It can describe a method, decision process, constraints, references, scripts, or expected outputs. The agent still uses the model, tools, repository context, and runtime supplied by the host environment.

A skill is **not** a new model, a guarantee that an agent can use a particular external tool, or proof that a workflow has been tested in every agent runtime. The package provides instructions and supporting assets; runtime discovery, invocation, and tool availability remain environment-specific.

## How the repository is organized

| Path | Responsibility |
|---|---|
| `skills/<skill-id>/` | Vendored skill packages. Each package has a `SKILL.md` entry point and may include required references, scripts, assets, or metadata. |
| `agents/` | Agent personas that define a specialist role or mode of work. These are not counted as `SKILL.md` skills. |
| `registry/skills.yml` | Source of truth for each skill's ID, local path, category, tier, purpose, activation boundary, upstream path/revision, author, license, and declared dependencies. |
| `registry/sources.yml` | Upstream repositories and the exact allowlist of selected skill paths for each source. |
| `registry/personas.yml` | Provenance and activation metadata for separately maintained personas. |
| `registry/compatibility.yml` | Distinguishes expected format compatibility from runtime testing status. |
| `docs/selection-rationale.md` | Why a capability was selected, what alternatives were rejected or deferred, and the trade-offs behind the collection. |
| `docs/workflows.md` | Practical recipes for combining skills by task type. |
| `docs/testing-policy.md` | Local guardrails for test strategy, TDD, runtime checks, and proportional test coverage. |
| `scripts/` | Catalog validation and the allowlist-based upstream synchronization implementation. |
| `licenses/` | Preserved upstream license notices and third-party attribution records. |
| `.github/workflows/` | Repository automation, including catalog validation and the upstream sync caller. |

### Anatomy of a skill package

A package may contain more than its entry point:

```text
skills/<skill-id>/
├── SKILL.md             # activation guidance and primary instructions
├── references/          # supporting material used by the instructions
├── scripts/             # helper scripts, where required
├── assets/              # templates or other package resources, where required
└── agents/              # runtime-specific metadata, where required
```

This is an illustrative layout, not a claim that every package contains every directory. Some skills consist only of `SKILL.md`; others rely on local files.

**Keep the package intact when installing or copying a skill.** Copying only `SKILL.md` can break relative references or omit scripts and other required resources.

### Registry dependency fields

The registry distinguishes supporting files from relationships between skills:

- `dependencies` lists local supporting paths needed by a package, such as a shared reference or script.
- `skill_dependencies` records a relationship to another catalog skill. For example, `grill-with-docs` composes `grilling` and `domain-modeling`; `accessibility-engineering` is linked to `frontend-ui-engineering` for the UI-construction boundary.
- A runtime integration such as Chrome DevTools MCP is an environment/tool requirement, not a vendored skill dependency.

Do not remove or rename referenced paths without updating the registry and validating the affected package.

## Optional extensions (installed separately)

Two evaluated projects complement the curated core but deliberately remain outside the 26-skill npm package:

- **Impeccable** provides UI design direction, critique, auditing, polish, and supported host hooks. It complements `frontend-ui-engineering`; install and update it with `npx impeccable install` and `npx impeccable update`.
- **Last30Days** is a standalone multi-source research engine for recent community discussion and trends. Install it with the upstream Agent Skills CLI (`npx skills add mvanhorn/last30days-skill`) or use its native Claude Code marketplace route. Its engine requires Python 3.12+.

Neither extension is included in `agent-skills install --all` or updated by `agent-skills update`. Each has its own installation, runtime requirements, permissions, and release cycle. See the [complete installation guide](installation.md) for Windows commands, Claude Code/Codex/OpenCode paths, first-run setup, and extension-specific updates, or the shorter [optional-extension reference](optional-extensions.md).
## The 26 selected skills

The tables below describe the intended responsibility and activation boundary of each package. The authoritative, current metadata remains in `registry/skills.yml`; the complete operating procedure remains in each linked `SKILL.md`.

### Everyday implementation and engineering workflow

| Skill | What it is for | Activate it when | Usually skip it when |
|---|---|---|---|
| [`ponytail`](../skills/ponytail/SKILL.md) | Keep implementation to the smallest complete change; avoid unnecessary abstractions, dependencies, and boilerplate. | Coding, fixing, refactoring, or reviewing a change where simplicity and scope control matter. | Do not use “keep it small” to avoid necessary design, safety, or tests for a risky change. |
| [`incremental-implementation`](../skills/incremental-implementation/SKILL.md) | Deliver work in small, coherent, verifiable slices. | A feature or change spans multiple steps and should remain testable as it grows. | A one-line, isolated edit that has no meaningful implementation sequence. |
| [`test-driven-development`](../skills/test-driven-development/SKILL.md) | Implement behavior with a RED → GREEN → REFACTOR loop. | Changing logic or externally observable behavior, or fixing a bug with a useful regression test. | Documentation-only changes or static configuration edits with no behavior change. |
| [`code-review-and-quality`](../skills/code-review-and-quality/SKILL.md) | Review correctness, readability, architecture, security, and performance. | Reviewing a meaningful implementation or preparing a change for merge. | Tiny edits where a focused self-check is sufficient; it is not a substitute for specialist security or runtime testing. |
| [`code-review`](../skills/code-review/SKILL.md) | Independently review repository standards and spec fidelity. | Explicit diff review when the host can run subagents. | Single-agent review, or a diff already reviewed by the other review skill. |
| [`verification-before-completion`](../skills/verification-before-completion/SKILL.md) | Require fresh evidence before stating that a task, build, or test is complete. | Before meaningful completion claims, PRs, commits, or reports of successful checks. | Do not treat the skill as a test suite; run the relevant commands and inspect their actual results. |
| [`shipping-and-launch`](../skills/shipping-and-launch/SKILL.md) | Prepare release readiness, rollout, monitoring, and rollback. | Deployment, version release, or public launch. | Routine local development that is not approaching a release. |

### Discovery, requirements, domain, and architecture

| Skill | What it is for | Activate it when | Usually skip it when |
|---|---|---|---|
| [`idea-refine`](../skills/idea-refine/SKILL.md) | Explore possible directions, test assumptions, and converge on a product or feature idea. | The direction itself is still uncertain and alternatives need to be explored. | The requested outcome is already clear and agreed. |
| [`grilling`](../skills/grilling/SKILL.md) | Ask focused, challenging questions to expose assumptions and resolve open decisions. | Requirements or design choices are materially ambiguous, or the user explicitly asks to be grilled. | A task is clear, or the agent already has enough context to proceed. |
| [`grill-with-docs`](../skills/grill-with-docs/SKILL.md) | Combine an interview with documentation of decisions and domain language. | Substantial design work needs both focused questioning and durable notes. | Only a quick clarification is needed; it has an explicit relationship to `grilling` and `domain-modeling`. |
| [`domain-modeling`](../skills/domain-modeling/SKILL.md) | Clarify domain terms, entities, bounded contexts, glossaries, and architecture decision records. | Business concepts, entity relationships, domain boundaries, or domain decisions are changing. | A UI-only or low-impact code change that does not affect the domain model. |
| [`spec-driven-development`](../skills/spec-driven-development/SKILL.md) | Turn agreed needs into outcomes, constraints, scope, and acceptance criteria. | New, ambiguous, multi-module, or architecturally significant work needs a shared definition of done. | A tiny fix or task whose expected behavior is already unambiguous. |
| [`planning-and-task-breakdown`](../skills/planning-and-task-breakdown/SKILL.md) | Break approved scope into small tasks with dependencies and completion criteria. | Work contains multiple independently verifiable tasks and the scope is already agreed. | Before requirements are settled, or for work that fits one coherent slice. |
| [`architect`](../skills/architect/SKILL.md) | Compare alternative types, signatures, state ownership, and module boundaries before implementation. | A non-trivial design decision could create expensive coupling or unclear ownership. | Simple local changes where the existing architecture already provides the answer. |

### Debugging, testing, and quality specialists

| Skill | What it is for | Activate it when | Usually skip it when |
|---|---|---|---|
| [`diagnosing-bugs`](../skills/diagnosing-bugs/SKILL.md) | Reproduce, isolate, and investigate difficult defects with a tight feedback loop and falsifiable hypotheses. | Bugs are hard to reproduce, intermittent, or associated with a performance regression. | The cause is obvious and a focused fix is low-risk. |
| [`browser-testing-with-devtools`](../skills/browser-testing-with-devtools/SKILL.md) | Verify real browser behavior using DOM, console, network, screenshots, and performance data. | A change affects browser-rendered behavior or a browser-specific defect needs investigation. | Backend-only or non-browser work; requires Chrome DevTools MCP to be available. |
| [`webapp-testing`](../skills/webapp-testing/SKILL.md) | Exercise local web app flows with Python Playwright. | Functional browser checks with Chromium installed. | Backend-only work or diagnostics already covered by the DevTools skill. |
| [`security-and-hardening`](../skills/security-and-hardening/SKILL.md) | Threat-model and harden trust boundaries, authentication, authorization, input handling, storage, and integrations. | Work touches auth, sessions, user-controlled input, files, webhooks, PII, external services, or security-sensitive paths. | Low-risk changes with no relevant security boundary; generic review alone should not be mislabeled as a security assessment. |
| [`performance-optimization`](../skills/performance-optimization/SKILL.md) | Measure, locate, fix, and re-measure actual performance bottlenecks. | A regression is measured, a performance budget exists, or a slow path/latency issue is reported. | Speculative micro-optimization without a measurement or user-visible performance problem. |
| [`accessibility-engineering`](../skills/accessibility-engineering/SKILL.md) | Audit existing UI against WCAG 2.2 AA and remediate verified accessibility issues. | An existing interface needs an accessibility audit or remediation. | Building a new component from scratch; use `frontend-ui-engineering` for construction. |
| [`frontend-ui-engineering`](../skills/frontend-ui-engineering/SKILL.md) | Build responsive, accessible, production-quality interfaces aligned with a project's design system. | Implementing or materially changing user-facing UI. | Backend-only work or an audit of an existing interface without a UI implementation task. |
| [`ponytail-audit`](../skills/ponytail-audit/SKILL.md) | Produce a ranked, read-only audit of repository quality and technical debt. | The user asks for a repository-wide or scoped audit and wants findings rather than edits. | Routine pre-merge work; this is an audit, not an automatic cleanup operation. |

### Product research and growth

| Skill | What it is for | Activate it when | Usually skip it when |
|---|---|---|---|
| [`customer-research`](../skills/customer-research/SKILL.md) | Synthesize interviews, surveys, reviews, and community signal without overstating evidence. | Customer discovery, voice-of-customer work, or research into user needs and alternatives. | There is no customer question to answer or evidence to analyze. |
| [`copywriting`](../skills/copywriting/SKILL.md) | Write or improve product messaging and landing-page copy using evidence and diagnosis. | Homepage, landing, pricing, feature-page, or positioning work. | Technical SEO audits or conversion analysis without a copy task. |
| [`seo-audit`](../skills/seo-audit/SKILL.md) | Diagnose technical, on-page, local, and indexing issues that affect organic discovery. | SEO audits, indexing problems, metadata, canonicals, redirects, or organic traffic changes. | General product messaging or conversion-only work. |
| [`cro`](../skills/cro/SKILL.md) | Diagnose conversion friction and propose measurable page or form improvements. | A landing, pricing, signup, or lead flow has a defined conversion goal and an improvement question. | No defined conversion action or evidence of a relevant friction point. |

## A specialist persona, not a twenty-fifth skill

[`test-engineer`](../agents/test-engineer.md) is an agent persona stored under `agents/`, not a package in the 26-skill catalog. The file is copied from Addy Osmani's `addyosmani/agent-skills/agents/test-engineer.md` at the pinned revision in `registry/personas.yml`; the upstream persona is not authored from scratch in this repository.

Its job is to answer **what deserves testing**: inspect the changed system, identify risk, propose a concise test matrix, and prioritize coverage gaps. The `test-driven-development` skill answers **how to implement behavior test-first** through RED → GREEN → REFACTOR. They are complementary responsibilities, not interchangeable tools.

The persona can be invoked independently. A `/ship` workflow may delegate to it only where the host runtime supports that routing mechanism. Do not assume every runtime can spawn or route to personas in the same way.

## How to combine skills

A combination is useful when each member has a distinct responsibility. Do not activate skills simply because they appear together in a recipe.

| Task | A proportionate combination |
|---|---|
| Small fix or docs edit | `ponytail` → focused change → smallest meaningful check; use verification for a meaningful completion claim. |
| Normal behavior feature | `incremental-implementation` + TDD for behavior changes → review for meaningful changes → verification. |
| Large/unclear feature | `idea-refine` if direction is open; `grilling` if decisions are unresolved; then spec → planning → architect only if design choices are consequential → incremental implementation and tests. |
| Hard/intermittent bug | `diagnosing-bugs` → test-engineer persona if test scope is unclear → TDD/regression test → verification. |
| Frontend feature | `frontend-ui-engineering` → browser testing when DevTools MCP is available → accessibility audit when warranted. |
| Security-sensitive API | Architect if boundaries are unclear → `security-and-hardening` → test matrix → targeted tests → review and verification. |
| Product messaging | `customer-research` → `copywriting`; add SEO or CRO only when the corresponding search or conversion problem exists. |
| Release | Relevant engineering checks → `shipping-and-launch` for readiness, rollout, monitoring, and rollback. |

### The decision order

1. **Understand the task.** Is the goal clear, or is the product direction/requirement still open?
2. **Choose the primary responsibility.** Implementation, diagnosis, architecture, testing, security, UI, research, growth, or release?
3. **Add only necessary collaborators.** Prefer one owner per responsibility; avoid overlapping skills that ask the same questions or generate the same tests.
4. **Respect dependencies and tool requirements.** Read the skill's own `SKILL.md`, retain supporting files, and check whether required MCP tools or runtime features exist.
5. **Verify the result.** Use evidence appropriate to the change; report limitations rather than implying untested integration.

The default is not “run all core skills.” It is “use the smallest set that makes this particular task safer, clearer, or more effective.”

## Installation and runtime compatibility

Copy the **complete selected skill directory**, including referenced files, into the skill discovery location supported by the target agent. Discovery paths and activation behavior differ by runtime; use that runtime's current documentation and inspect the installed version.

The collection follows the Agent Skills `SKILL.md` convention. In `registry/compatibility.yml`, Claude Code, Codex, and OpenCode are currently marked **expected-compatible at the format level** and **not runtime-tested**. This distinction is intentional: a standard-looking package does not prove skill discovery, invocation, nested file access, or tool integration works in a particular installation. Use the [installation guide](installation.md) for documented discovery paths and host-specific commands; use each runtime's current documentation to verify behavior in the installed version.

Some capabilities also have explicit environment requirements:

- `browser-testing-with-devtools` requires Chrome DevTools MCP for browser inspection; `webapp-testing` requires Python Playwright and Chromium for local functional QA. Choose one for each task.
- `test-engineer` persona routing depends on the host's agent/persona mechanism.
- Local scripts and references must remain present at their relative paths.

Check the registry before describing a runtime as supported or tested. Do not convert an expected format status into a runtime compatibility claim.

## Provenance and maintenance

The registry is the source of truth for the selected set and its metadata:

- `registry/skills.yml` records each selected skill and its pinned upstream revision.
- `registry/sources.yml` lists the upstream repositories and exact selected path allowlists. Discovering a new upstream skill does not automatically add it to this catalog.
- Sources marked `evaluated-not-vendored` are optional external extensions, not part of the core catalog. [Impeccable](https://github.com/pbakaus/impeccable) is installed through its own installer; [Last30Days](https://github.com/mvanhorn/last30days-skill) is a separate Python research engine installed through the Skills CLI. Neither is copied into the npm package or updated by this repository's sync workflow; see [optional-extension installation](optional-extensions.md).
- `registry/personas.yml` tracks the persona separately from the skill-only sync.
- Upstream license notices are retained under `licenses/`; this repository does not grant a blanket license over third-party content.
- The sync workflow opens or updates a reviewable PR rather than writing directly to `main`.

The collection is a reasoned curation, not a benchmark claim. Maintainer instructions describe intended use; community reports can surface trade-offs, but they do not prove that a skill improves every model, repository, or task. Re-evaluate choices through real tasks and record material changes in the selection rationale.


## npm distribution

The repository also distributes the curated skill packages through **@thanhnguyxn/agent-skills**. The package contains the complete skill directories, registries, preserved upstream license notices, persona reference, and documentation.

~~~sh
npx --yes @thanhnguyxn/agent-skills@latest list
npx --yes @thanhnguyxn/agent-skills@latest install ponytail
npx --yes @thanhnguyxn/agent-skills@latest install --all
npx --yes @thanhnguyxn/agent-skills@latest update
~~~

The installer defaults to project-local **.agents/skills**. It can target another directory with **--path** or the user-level **~/.agents/skills** directory with **--global**. Its manifest tracks installed IDs and content hashes so local edits are preserved unless **--force** is explicit.

The npm CLI installs the **26 core SKILL.md** packages only. It does not install Impeccable, Last30Days, or the **test-engineer** persona. The latter remains a separate agent definition under **agents/**; see [the persona guide](agents.md) and [complete installation guide](installation.md) for the distribution boundaries.

See [releasing.md](releasing.md) for the relationship between upstream sync PRs, main, immutable Git tags, npm versions, and GitHub Releases.
