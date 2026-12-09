# Agent Skills

A curated, cross-agent skills toolkit for a solo software developer building and shipping software products.

The goal is not to collect as many skills as possible. This repository selects a small set of high-leverage workflows, keeps one clear owner per capability, and avoids making process overhead the default cost of writing code.

> **Status:** First engineering batch curated and vendored. Agent runtime compatibility is not yet tested; see the registries for exact status.

## What is included

### Everyday engineering

| Skill | Purpose | When to activate |
|---|---|---|
| [incremental-implementation](skills/incremental-implementation/SKILL.md) | Build in small, coherent, verifiable slices. | Normal feature work. |
| [test-driven-development](skills/test-driven-development/SKILL.md) | Red-green-refactor for behavior changes. | Logic or behavior changes, not docs-only edits. |
| [diagnosing-bugs](skills/diagnosing-bugs/SKILL.md) | Build a tight reproduction loop, isolate difficult failures, and add regression protection. | Hard, intermittent, or performance-regression bugs. |
| [code-review-and-quality](skills/code-review-and-quality/SKILL.md) | Review correctness, readability, architecture, security, and performance. | Before merging meaningful changes. |
| [verification-before-completion](skills/verification-before-completion/SKILL.md) | Require fresh evidence before claiming completion. | Before completion claims, PRs, and test/build status reports. |

### On-demand product engineering

| Skill | Purpose | When to activate |
|---|---|---|
| [spec-driven-development](skills/spec-driven-development/SKILL.md) | Turn ambiguous or significant work into a specification and acceptance criteria. | New, large, or unclear features; not tiny fixes. |
| [planning-and-task-breakdown](skills/planning-and-task-breakdown/SKILL.md) | Split agreed scope into independently verifiable tasks and dependencies. | After a spec when work is too large for one slice. |
| [shipping-and-launch](skills/shipping-and-launch/SKILL.md) | Prepare release readiness, rollout, monitoring, and rollback. | Release, deployment, or public launch. |

## The intended workflow

The toolkit is adaptive. It does not require every skill for every task.

| Task size | Default path |
|---|---|
| Tiny fix | Inspect → focused edit → smallest meaningful check |
| Normal feature | Incremental implementation → TDD for behavior changes → review → verification |
| Difficult bug | Diagnose with a tight feedback loop → regression coverage → verification |
| Large/ambiguous feature | Spec → task breakdown → incremental implementation → TDD → review → verification |
| Release | Shipping and launch checks, in addition to the relevant engineering path |

A skill is a tool, not a mandatory ceremony. Escalate only when ambiguity, scope, or risk justifies it.

## Why this combination

- **Matt Pocock:** selected only the difficult-bug diagnosis workflow. Tracker-dependent spec/ticket/review flows were not copied.
- **Addy Osmani:** selected spec, task breakdown, incremental implementation, TDD, review, and release skills as separate capabilities.
- **Superpowers:** selected only the evidence-based completion gate, not the full opinionated workflow pack.
- **Impeccable:** evaluated but not vendored. Its current skill requires a launcher binary and a substantial reference/playbook tree; copying only its SKILL.md would be incomplete.
- **PStack and Ponytail:** evaluated for distinctive protocols. Their useful minimal-change principles are captured in repository guidance; heavier orchestration and unverified benchmark claims are not in the default core.
- **Marketing skills:** deferred to a separate optional extension after reviewing their supporting references and tool assumptions.

See [selection rationale](docs/selection-rationale.md) for trade-offs and rejected alternatives.

## Installation

Each skill is a self-contained directory with a SKILL.md and any required supporting files. Copy the complete skill directory—not only SKILL.md—into the skill discovery directory used by your agent.

Do not install every skill globally by default. Start with the everyday engineering skills; activate specification, planning, debugging, and release specialists only when needed. Agent-specific discovery paths and runtime behavior must be checked against the current version of each agent.

## Portability and compatibility

The content follows the Agent Skills SKILL.md convention and is intended to be agent-agnostic. Expected format compatibility is not the same as a runtime test.

Current compatibility observations are recorded in [registry/compatibility.yml](registry/compatibility.yml). Claude Code, Codex, and OpenCode are marked expected-compatible at the format level but not runtime-tested.

## Provenance and updates

Every imported skill is copied verbatim from a pinned upstream commit. Its source repository, exact upstream path, revision, author, license, and dependencies are recorded in [registry/skills.yml](registry/skills.yml) and [registry/sources.yml](registry/sources.yml).

Upstream updates are checked daily by a thin caller workflow that inherits the organization-level reusable workflow from `ThanhNguyxnOrg/.github` through the moving `agent-v1` tag. The registry is the only allowlist: only the eight selected skill directories are eligible for copying. A change opens or updates an automation PR; it never writes directly to `main` or auto-merges.\n\nThe sync records the exact commit used for each changed skill and preserves each upstream MIT license under `licenses/upstream/`. License text is SHA-256 pinned; if an upstream license changes, synchronization fails closed and requires human review. Run `ruby scripts/sync-upstream-skills.rb` locally to preview the same sync behavior. See [the sync workflow](.github/workflows/sync-upstream-skills.yml) and [workflow model](docs/workflows.md).

## Repository structure

```text
.
├── README.md
├── AGENTS.md
├── CONTRIBUTING.md
├── CHANGELOG.md
├── skills/
│   ├── diagnosing-bugs/
│   ├── spec-driven-development/
│   ├── planning-and-task-breakdown/
│   ├── incremental-implementation/
│   ├── test-driven-development/
│   ├── code-review-and-quality/
│   ├── verification-before-completion/
│   └── shipping-and-launch/
├── registry/
│   ├── skills.yml
│   ├── sources.yml
│   └── compatibility.yml
├── docs/
│   ├── selection-rationale.md
│   └── workflows.md
├── licenses/
└── .github/workflows/
```

## Quality bar

A skill is accepted only when it:
- Has one distinct responsibility and clear activation boundaries.
- Adds practical value beyond general agent instructions.
- Has traceable provenance, a pinned revision, and a reviewed license.
- Includes all required references/scripts.
- Avoids duplicate workflows and disproportionate overhead.
- Has a useful output and a way to verify it.

## License and attribution

The imported MIT-licensed skill content remains subject to its upstream license and attribution terms. The combined MIT notice is retained in licenses/THIRD-PARTY-MIT.txt. No blanket license is granted to third-party content by this repository. A repository-wide license will be added only after all future imported and original content has been reviewed.
