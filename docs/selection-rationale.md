# Selection rationale

This document records why individual skills are included, deferred, or rejected. No source repository is adopted wholesale.

## Curated engineering core

| Capability | Selected skill | Source | Why this one |
|---|---|---|---|
| Difficult debugging | [diagnosing-bugs](../skills/diagnosing-bugs/SKILL.md) | Matt Pocock | Forces a tight, red-capable feedback loop, minimal reproduction, falsifiable hypotheses, and regression verification. Reserved for hard bugs so it does not slow routine fixes. |
| Requirements/specification | [spec-driven-development](../skills/spec-driven-development/SKILL.md) | Addy Osmani | Explicitly excludes tiny, self-contained changes and provides a gated path from scope to acceptance criteria. |
| Task breakdown | [planning-and-task-breakdown](../skills/planning-and-task-breakdown/SKILL.md) | Addy Osmani | Produces independently verifiable tasks with dependencies; activates after scope is agreed rather than turning every idea into tickets. |
| Implementation | [incremental-implementation](../skills/incremental-implementation/SKILL.md) | Addy Osmani | Keeps implementation in small slices with definition-of-done guidance; complements project conventions. |
| Test execution method | [test-driven-development](../skills/test-driven-development/SKILL.md) | Addy Osmani | Clear red-green-refactor method with explicit non-activation for docs/config-only changes. Selected as the single default TDD skill to avoid competing loops. |
| Code review | [code-review-and-quality](../skills/code-review-and-quality/SKILL.md) | Addy Osmani | Covers correctness, readability, architecture, security, and performance without requiring a specific issue tracker or mandatory sub-agent orchestration. |
| Completion gate | [verification-before-completion](../skills/verification-before-completion/SKILL.md) | Superpowers | Strong evidence-before-claims rule; complements TDD because it verifies the finished task, not just the test-writing method. |
| Release | [shipping-and-launch](../skills/shipping-and-launch/SKILL.md) | Addy Osmani | Useful end-of-lifecycle specialist, kept on-demand rather than in the everyday coding path. |

## Why not stack overlapping alternatives

- Matt Pocock TDD / Addy TDD / Superpowers TDD: choose one primary TDD loop. Addy's version has explicit scope boundaries and avoids making TDD mandatory for non-behavioral changes.
- Matt code-review vs Addy code-review-and-quality: Matt's flow leans on fresh parallel subagents and configured tracker context. Addy's is the more portable default across agent environments.
- Matt to-spec / to-tickets vs Addy spec/planning: Matt's versions assume a configured issue tracker and setup/label vocabulary. The selected pair is more portable and can produce local artifacts without binding the toolkit to GitHub Projects or Linear.
- Superpowers full workflow: do not install the whole opinionated workflow as the default. Retain its verification gate, where the distinct value is clear.
- Impeccable: evaluated as the leading UI-specific candidate, but not vendored in this batch. Its current skill invokes a launcher binary and a broad reference/playbook tree; copying only SKILL.md would create a broken or misleading install. Keep it as an external optional install until platform-specific setup is validated.
- PStack / Ponytail: valuable principles, but do not add multiple overlapping protocol skills. Minimal-change and subtract-before-add principles belong in repository-level guidance; orchestration-heavy patterns remain opt-in experiments.
- Corey Haines marketingskills: copywriting, customer research, SEO, and CRO remain the next optional product-growth extension. They are not part of the daily engineering core and require a separate reference/dependency audit.

## Community and evidence caveats

- Maintainer-authored instructions are primary evidence for what a skill does, not proof that it improves every task.
- Community anecdotes vary by model, repository, and task size. Use them to identify risks (over-planning, token cost, excessive tests), not as universal benchmarks.
- Process overhead is part of the selection decision. If a skill causes unnecessary questions, planning, or test ceremony on a small task, do not invoke it.
- All imported skills in this batch are copied verbatim from pinned upstream revisions. Supporting reference/script files are included where the skill requires them. MIT notices are preserved in licenses/THIRD-PARTY-MIT.txt.

## Decision log

| Date | Decision | Rationale |
|---|---|---|
| 2026-12-10 | Import first engineering batch of eight skills | Establish one clear owner per capability, keep planning/release on-demand, and avoid tracker-locked workflows |
