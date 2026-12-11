# Workflow recipes

The catalog is a set of independent capabilities, not one mandatory end-to-end process. Choose a path from the task's uncertainty, scope, and risk. Start with the smallest useful combination and add specialists only when their activation conditions are present.

For the purpose, limits, package structure, and full list of skills, see [the catalog guide](catalog-guide.md). This page focuses on how to combine them.

## 1. Small change

Use for a typo, narrow refactor, obvious bug, or isolated configuration/documentation edit.

1. Apply `ponytail` as the minimal-change discipline.
2. Inspect the affected code and project conventions.
3. Make one focused change.
4. Run the smallest meaningful check.
5. Use `verification-before-completion` when reporting a meaningful completion claim.

Do not add a spec, task plan, test matrix, or formal review automatically. For docs-only changes, a relevant link/content check is more useful than adding behavior tests.

## 2. Normal feature

Use when the behavior is understood and the feature fits a coherent implementation path.

1. Use `incremental-implementation` to create small, end-to-end slices.
2. Use `test-driven-development` for behavior or logic changes where a test can express the contract.
3. Ask the `test-engineer` persona for a risk-ranked test matrix when the feature has meaningful branches, boundaries, or failure modes.
4. Use `code-review-and-quality` for a meaningful change before merge, or `code-review` instead when an explicit standards/spec review and parallel subagents are available.
5. Use `verification-before-completion` before reporting completion.

The persona answers what deserves coverage; TDD describes how to implement behavior test-first. Do not use both as duplicate test generators. See [testing policy](testing-policy.md).

## 3. Large or ambiguous feature

Use when scope, dependencies, domain rules, or design choices are not yet settled.

1. Use `idea-refine` only while the product direction itself is still open.
2. Use `grilling` when specific decisions or assumptions need focused questions. Use `grill-with-docs` when the interview should also create domain/design documentation; it composes `grilling` and `domain-modeling`.
3. Use `domain-modeling` when domain terms, entities, bounded contexts, glossary entries, or ADRs actually change.
4. Use `spec-driven-development` to record agreed outcomes, constraints, scope, and acceptance criteria.
5. Use `planning-and-task-breakdown` after scope is stable and work needs multiple independently verifiable tasks.
6. Use `architect` when type ownership, public APIs, state boundaries, or module structure involve consequential trade-offs.
7. Implement with `incremental-implementation`; use TDD, review, and verification according to the changed behavior and risk.

These steps are conditional, not a ceremony checklist. A clear feature may start at implementation. A small change should not be expanded into a full discovery process.

## 4. Difficult bug

For an ordinary, reproducible bug, reproduce it if practical, isolate the cause, make a focused fix, add targeted regression coverage where valuable, and verify.

For a hard, intermittent, or performance-regression bug:

1. Activate `diagnosing-bugs` to build a reliable reproduction loop, narrow the failure, and test hypotheses with evidence.
2. Use the `test-engineer` persona when the failure surface is broad or the regression strategy is unclear.
3. Use TDD to implement a regression test and behavior change where practical.
4. Verify the fix against the reproduction and relevant surrounding behavior.

Do not invoke the specialist debugging process for an obvious one-line correction.

## 5. Frontend and browser-visible work

1. Use `impeccable` to choose a visual direction or critique an existing surface when explicitly requested. Skip it for a straightforward implementation of an approved design. Then use `frontend-ui-engineering` to build or modify components within the project's design system and responsive requirements.
2. Use `webapp-testing` for local functional checks with Python Playwright and Chromium. Use `browser-testing-with-devtools` instead when the check needs Chrome DevTools MCP.
3. Use `accessibility-engineering` when auditing an existing interface or remediating accessibility issues. It complements UI implementation; it is not a replacement for building the component.
4. Use `performance-optimization` only when there is a measured bottleneck, regression, or explicit performance budget.
5. Verify the relevant browser behavior before claiming it works.

A static check or passing unit suite does not establish layout, focus behavior, or real browser interaction.

## 6. Security-sensitive change

Use `security-and-hardening` when a change touches authentication, authorization, user-controlled input, sessions, files, webhooks, personally identifiable information, external services, or another trust boundary.

A practical combination is:

- `architect` when security boundaries or ownership need a design decision.
- `security-and-hardening` for threat analysis and controls.
- The `test-engineer` persona for a prioritized matrix of allowed, denied, invalid, and failure paths.
- TDD for behavior changes, then code review and final verification.

Do not assume a generic code review substitutes for a security-specific assessment.

## 7. Product discovery and growth

Use `customer-research` to synthesize interviews, reviews, and surveys before making claims about user needs. If the question specifically needs fresh public discussion, run separately installed Last30Days first for recent source collection, then hand the cited evidence to `customer-research` only if customer synthesis is needed.

Then select only the relevant extension:

- `copywriting` for product positioning, homepage, landing, pricing, or feature-page messaging.
- `seo-audit` for technical SEO, crawlability, indexing, metadata, canonicalization, and organic-search issues.
- `cro` for a page or flow with a defined conversion goal and observable friction.

Research can inform messaging, but SEO and conversion optimization solve different problems. Do not invoke all three automatically.

## 8. Repository audit and release

- Use `ponytail-audit` for an explicit, read-only repository audit. It reports ranked findings; it does not apply fixes.
- Use `shipping-and-launch` when preparing deployment or public launch. Scale readiness checks, rollout, monitoring, and rollback planning to the release risk.
- Use code review and final verification for the actual implementation being released.

## Recommended everyday setup

Install `ponytail`, `incremental-implementation`, `test-driven-development`, and `verification-before-completion` first. For a meaningful feature, build in small slices, use TDD for changes in behavior, and choose one review route: `code-review-and-quality` for a single agent or `code-review` for an explicit two-axis review with subagents. Finish with fresh verification. An obvious small fix does not need a spec, TDD ceremony, or specialist review. Add design or browser skills only when the work calls for them. See the [per-host setup](installation.md#choose-the-right-destination-for-your-agent).

## Selection rule

Before activating a specialist, answer three questions:

1. **Trigger:** Is the task within the skill's stated activation boundary?
2. **Value:** What decision, artifact, or verification will the skill add?
3. **Cost:** Does its process, dependency, or context overhead fit this task?

If the answer is unclear, start with the normal engineering path and add the specialist only when the work reveals a need. A skill should make a responsibility clearer, not add another layer of ceremony.

## Upstream skill maintenance

The weekly caller in `.github/workflows/sync-upstream-skills.yml` invokes the central reusable workflow `sync-curated-agent-skills.yml@agent-v1` from `ThanhNguyxnOrg/.github`.

- `registry/skills.yml` and each source's `selected` list form a strict two-way allowlist. A source repository is never scanned for additional skills.
- The sync checks upstream default branches and copies only the exact selected skill directories, including their local references, scripts, and eval fixtures.
- Each changed skill records the upstream commit SHA from which it was copied.
- Upstream license files are preserved separately and pinned by SHA-256. A changed license stops the sync before skill content is replaced.
- The job pushes only to `automation/sync-upstream-skills` and opens or updates a PR against `main`; it does not write directly to `main` or auto-merge.
- The `test-engineer` persona is tracked separately in `registry/personas.yml`; it is not part of the skill-only allowlist or automated skill sync.

To change the skill selection, update both `registry/skills.yml` and the matching source `selected` array. The validator and sync script reject mismatches.
