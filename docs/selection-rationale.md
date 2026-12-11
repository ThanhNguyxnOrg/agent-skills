# Selection rationale

This document records why individual skills are included, deferred, or rejected. No source repository is adopted wholesale. The current catalog contains 26 vendored skills and one separately tracked agent persona.

## Capability owners

| Capability | Selected owner | Why it earns a place |
|---|---|---|
| Minimal-change implementation | Ponytail ponytail | A concise default discipline against unnecessary code, dependencies, and abstractions. |
| Difficult debugging | Matt Pocock diagnosing-bugs | Tight reproduction, isolation, falsifiable hypotheses, and regression verification; reserved for hard bugs. |
| Requirements discovery | Matt grilling + grill-with-docs | Focused questioning plus documentation; dependencies are imported together rather than leaving a wrapper that calls missing skills. |
| Domain language | Matt domain-modeling | Explicit glossary, bounded-context, and ADR discipline when the model actually changes. |
| Idea shaping | Addy idea-refine | Divergent exploration followed by assumption testing and convergence before committing to a spec. |
| Architecture | PStack architect | A narrow protocol for sketching alternatives and assigning one owner to each piece of state; no orchestration pack imported. |
| Specification and planning | Addy spec-driven-development + planning-and-task-breakdown | One owner for spec and task breakdown; do not duplicate Matt's tracker-oriented to-spec / to-tickets. |
| Implementation | Addy incremental-implementation | Small, coherent, verifiable slices that fit normal feature work. |
| Test strategy | Addy test-engineer persona | Separately defines test scope, risk, and coverage gaps. It is an agent persona, not a skill. |
| TDD | Superpowers test-driven-development | Requires observing the expected RED before writing the fix. Addy and Matt's variants are not installed alongside it. |
| Browser runtime | Anthropic webapp-testing or Addy browser-testing-with-devtools | Playwright owns local functional checks; DevTools owns MCP-specific diagnostics. Route to one, not both. |
| Code review | Matt code-review or Addy code-review-and-quality | Matt separates standards and spec with independent subagents; Addy is the single-agent alternative. Route to one per diff. |
| Final verification | Superpowers verification-before-completion | Evidence-before-claims gate complements TDD by checking the completed result. |
| Security, performance, accessibility | Addy specialists | Dedicated only when risk or scope warrants them; not mandatory for every task. |
| UI implementation | Addy frontend-ui-engineering | Broad UI engineering guidance; framework-neutral in scope, with React examples. It is project-specialist, not global core. |
| Repo-wide audit | Ponytail ponytail-audit | Read-only ranked audit; separate from ordinary code review and does not modify the repository. |
| Product and growth | Corey customer-research, copywriting, seo-audit, cro | A coherent optional product-growth layer with its references and eval fixtures, not part of daily engineering. |
| Release | Addy shipping-and-launch | On-demand release readiness, rollout, monitoring, and rollback guidance. |

## Test-engineering decision

- test-engineer is sourced from Addy's agents/test-engineer.md and stored under agents/, not under skills/. It can be invoked independently; a /ship flow may delegate to it where the agent runtime supports persona routing.
- test-driven-development remains the only installed TDD skill. The persona decides what to test; TDD defines how to write tests and implementation.
- Local policy requires proportional testing: choose the lowest useful test level, prioritize meaningful failure modes, and avoid test-count or coverage-percentage goals.
- A passing test suite is not proof that the product behaves correctly at runtime. Browser changes need browser verification; backend-only changes do not need browser tooling.

## Why not stack overlapping alternatives

- One TDD owner is enough. The [Implicator fixture trial](https://www.implicator.ai/coding-agent-skills-tested-codex-claude-code/) observed a failing test first in 4/4 Superpowers runs versus 0/4 stock runs; a short explicit prompt tied the skill. This is process evidence, not proof of better fixes.
- Matt to-spec / to-tickets: not selected because Addy owns portable specification and task breakdown without requiring tracker setup.
- Superpowers full workflow pack: not installed wholesale. Retain only TDD and the distinct evidence-based verification gate.
- PStack orchestration and agent-budget protocols: not part of the portable default; only architect is selected.
- Ponytail additional protocols: only ponytail and the distinct read-only ponytail-audit are selected; no redundant review/TDD owner.
- Impeccable: remains an external optional UI-design extension. Its launcher binary and broad reference/playbook tree require agent-specific setup validation before vendoring; copying only its SKILL.md would be incomplete.
- Last30Days: evaluated but not vendored as a global catalog skill. It is a standalone Python 3.12 research engine with its own scripts, references, provider configuration, and explicit browser-cookie consent flow. Keep it as an optional external research tool until its full runtime and setup contract are validated across the target agent hosts.
- Framework-specific React skills: excluded from the global catalog. Project-specific framework extensions belong in a project layer.

## Community and evidence caveats

- Maintainer-authored instructions are primary evidence for what a skill does, not proof that it improves every task.
- Community anecdotes vary by model, repository, and task size. Use them to identify risks (over-planning, token cost, excessive tests), not as universal benchmarks.
- The catalog has not been benchmarked across all candidates on the same codebase. Selection is a reasoned curation, not a claim that one skill universally outperforms alternatives.
- Process overhead is part of the selection decision. If a skill causes unnecessary questions, planning, or test ceremony on a small task, do not invoke it.
- Imported skill directories are copied from pinned upstream revisions with their required references, scripts, and eval fixtures. Per-source license notices are preserved.

## Decision log

| Date | Decision | Rationale |
|---|---|---|
| 2026-12-10 | Expand the catalog to 24 skills and one persona | Cover product discovery through release while keeping a short everyday path and one owner per overlapping capability. |
| 2026-12-11 | Select Superpowers TDD, Matt's two-axis review, and Anthropic browser QA | Keep one TDD and choose one review/browser workflow per task. |
| 2026-12-10 | Record Last30Days as evaluated-not-vendored | Preserve source provenance without treating a standalone Python research engine and its provider/consent requirements as a portable skill package. |
