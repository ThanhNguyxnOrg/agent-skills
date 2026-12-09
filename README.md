# Agent Skills

A curated, cross-agent skills toolkit for solo software development and end-to-end product building.

The goal is not to collect as many skills as possible. It is to assemble a small, coherent set of high-leverage capabilities that improve everyday engineering while supporting the wider product lifecycle when needed.

> **Project status:** Foundation initialized. The skill catalog is intentionally not declared complete until each candidate has been reviewed for usefulness, overlap, provenance, license, portability, and behavior.

## Purpose

This repository is a personal engineering toolkit designed to support work from initial problem discovery to production delivery.

1. **Everyday software engineering** — codebase understanding, implementation, debugging, refactoring, and code review.
2. **Testing and verification** — test strategy, test-case design, regression coverage, and evidence that a change works.
3. **Product development** — discovery, requirements, specifications, architecture, and task breakdown for work that warrants them.
4. **Engineering quality** — security, performance, accessibility, and maintainability.
5. **Product presentation and growth** — UI/UX, documentation, copywriting, SEO, and launch support as optional capabilities.

Daily coding is the center of gravity. Research, planning, design, and marketing capabilities should be available without becoming mandatory overhead for routine engineering.

## Design principles

### Curate, do not collect
A source repository's popularity is not sufficient reason to include its skills. Each candidate must solve a distinct problem and demonstrate practical value.

### One clear owner per capability
Avoid multiple skills competing to handle the same task. Keep alternatives only when they offer a meaningful, documented difference.

### Match process to task size and risk
A one-line fix should not trigger a full specification process. A complex feature, security-sensitive change, or architectural migration may justify more structure.

### Portable core, explicit adapters
Keep skill instructions independent of a specific coding agent wherever possible. Document agent-specific installation or behavior separately, and never imply compatibility that has not been tested.

### Evidence before preference
Evaluate source quality, maintenance, documentation, community feedback, and practical behavior. Distinguish maintainer claims from independently observed evidence.

### Preserve upstream obligations
Record original authors, exact source locations, revisions, and licenses. Do not assume that public availability means permission to relicense or redistribute.

### Verify outcomes, not ceremony
A skill should help produce an observable result. More steps, more tokens, and longer plans are not automatically better.

## Scope

| Capability | Intended responsibility | Priority |
|---|---|---|
| Codebase understanding | Navigate unfamiliar projects and identify relevant context | Core |
| Implementation | Make focused, maintainable changes | Core |
| Debugging | Reproduce, isolate, and resolve defects | Core |
| Testing | Select test levels and design meaningful cases | Core |
| Verification | Confirm behavior and report evidence before completion | Core |
| Code review | Find correctness, regression, and maintainability issues | Core |
| Architecture | Reason about boundaries, interfaces, and trade-offs | Core |
| Specification and planning | Structure larger or ambiguous work | On demand |
| Security and performance | Address risks and measured bottlenecks | On demand |
| UI/UX and accessibility | Improve usability and interface quality | On demand |
| Research and discovery | Investigate problems and validate opportunities | On demand |
| Shipping and growth | Release, document, communicate, and promote products | On demand |

These are capability boundaries, not a requirement to create one skill per row. Related capabilities may share a skill when that produces clearer activation and less duplication.

Framework- and project-specific skills belong in the relevant project or a separate extension, not in the shared core by default.

## Task-sized workflows

The toolkit should support different levels of process rather than enforcing one universal pipeline.

| Work type | Expected approach |
|---|---|
| Tiny change | Inspect context → make the focused edit → run the smallest meaningful check |
| Bug fix | Reproduce → isolate cause → fix → add regression coverage when warranted → verify |
| Normal feature | Understand requirements → implement incrementally → test relevant behavior → review |
| Large or ambiguous feature | Discover → specify acceptance criteria → plan → implement in slices → test → review → verify |
| High-risk change | Add risk analysis, security or performance checks, and stronger evidence as appropriate |
| Product/research task | Activate the relevant optional discovery, design, or growth capabilities |

The agent should explain when it is escalating to a heavier workflow and why. Do not invoke a process merely because a matching skill exists.

## Skill documentation standard

Every accepted skill must have a SKILL.md with the standard metadata required by the Agent Skills format and clear operational guidance.

At minimum, document:
- **Purpose:** the specific problem the skill solves.
- **Activation:** when to use it, with concrete triggers.
- **Non-activation:** when not to use it and common false positives.
- **Inputs:** context, files, tools, or evidence required.
- **Procedure:** concise steps and decision points.
- **Outputs:** expected artifacts or observable outcomes.
- **Verification:** how to assess whether the result is correct.
- **Boundaries:** constraints, failure modes, and escalation conditions.
- **Provenance:** original author, source repository, exact source path, and upstream revision.
- **License:** applicable license and required attribution.
- **Selection rationale:** why it was chosen and which alternatives were considered.
- **Dependencies:** related skills, tools, or runtime assumptions.

Keep instructions concise enough to be followed reliably. Put extensive reference material in separate files only when it is genuinely needed.

## Provenance and upstream updates

The registry is the source of truth for tracking selected skills and their upstream origins.

For every skill, record its local path, upstream repository and path, author, license, pinned revision or version, last-reviewed date, compatibility notes, and update method.

Upstream changes must not be copied blindly. The maintenance process is:
1. Check the upstream source and license.
2. Review changes since the recorded revision.
3. Identify instruction, dependency, and compatibility changes.
4. Adapt deliberately and preserve attribution.
5. Validate metadata, links, and behavior.
6. Update the registry and changelog with the reviewed revision.

Automation may detect upstream drift. It must not silently overwrite curated skill content.

## Repository structure

The structure will grow with accepted content. Avoid empty placeholder directories and files without a defined purpose.

```text
.
├── README.md
├── AGENTS.md
├── CONTRIBUTING.md
├── CHANGELOG.md
├── skills/
├── registry/
│   ├── skills.yml
│   ├── sources.yml
│   └── compatibility.yml
├── docs/
│   ├── selection-rationale.md
│   ├── workflows.md
│   ├── installation.md
│   ├── compatibility.md
│   └── maintenance.md
├── sources/
│   └── SOURCES.md
└── .github/
    └── workflows/
```

## Compatibility

The repository targets coding agents that support the Agent Skills convention or a compatible skill-loading mechanism.

Compatibility is tracked per agent and per skill where behavior differs. Installation instructions must distinguish native support, manual adaptation, and unverified compatibility.

## Quality bar

A skill is accepted only when it:
- Has a distinct capability and clear activation boundaries.
- Adds practical value beyond a well-written general instruction.
- Does not duplicate an existing skill without a documented reason.
- Uses proportionate workflows and avoids unnecessary tool or token overhead.
- Has traceable provenance and a reviewed license.
- Has been checked for portability and conflicting instructions.
- Defines a useful result and a way to verify it.

A skill may be rejected, deferred, or removed if it is redundant, unmaintained, poorly scoped, incompatible, or not worth its operational cost.

## License and attribution

No blanket license is granted to third-party skill content by this repository. Each imported or adapted skill remains subject to its original license and attribution requirements.

A repository-wide license will be added only after the licensing of included and original content has been reviewed.