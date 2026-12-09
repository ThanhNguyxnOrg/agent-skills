# Workflow model

The repository does not prescribe one universal software-development process. Select the smallest workflow that matches ambiguity, scope, and risk.

## Quick change

Use for obvious, low-risk edits.

1. Inspect the relevant code and local conventions.
2. Make the smallest coherent change.
3. Run the smallest meaningful check.
4. Report the exact check and any remaining uncertainty.

Do not generate a full spec, ticket breakdown, or review ceremony by default.

## Bug fix

- Ordinary bug: reproduce if practical, isolate cause, make a focused fix, add targeted regression coverage where valuable, and verify.
- Hard/intermittent bug: activate diagnosing-bugs and build a tight red-capable feedback loop before theorizing.
- Use test-driven-development when changing behavior; use verification-before-completion before claiming the fix is done.

## Normal feature

1. Understand the requested behavior and inspect existing architecture.
2. Use incremental-implementation to build a coherent vertical slice.
3. Use test-driven-development for behavior changes.
4. Use code-review-and-quality before merging meaningful changes.
5. Use verification-before-completion before reporting completion.

## Large or ambiguous work

1. Use spec-driven-development to clarify outcomes, constraints, scope, and acceptance criteria.
2. Use planning-and-task-breakdown to create independently verifiable tasks and dependency order.
3. Implement each slice with incremental-implementation.
4. Apply TDD to behavior changes, then review and verify.
5. Use shipping-and-launch when preparing a release or public launch.

## High-risk work

Add security, performance, migration/rollback, accessibility, and observability checks when warranted. The current catalog includes checklists within review/release guidance; dedicated security, performance, and accessibility skills are a future specialist extension.

## Product and research work

Research, UI/UX design, customer discovery, copywriting, SEO, and CRO remain optional extensions. Do not activate them in the default coding path unless the task requires them.

## Escalation rule

If an initially small task reveals broad impact, unclear requirements, or elevated risk, explain why the heavier workflow is justified before spending substantial effort.

## Upstream skill maintenance

The daily caller in `.github/workflows/sync-upstream-skills.yml` invokes the central reusable workflow `sync-curated-agent-skills.yml@agent-v1` from `ThanhNguyxnOrg/.github`.

- `registry/skills.yml` and each source's `selected` list form a strict two-way allowlist. A source repository is never scanned for additional skills.
- The sync checks the upstream default branch and copies only the exact selected skill directories, including their local references and scripts.
- Each changed skill records the upstream commit SHA from which it was copied.
- Upstream license files are preserved separately and pinned by SHA-256. A changed license stops the sync before skill content is replaced.
- The job uses the organization GitHub App token and Agent Git identity, pushes only to `automation/sync-upstream-skills`, and opens or updates a PR against `main`.
- No auto-merge is enabled. Review upstream diffs, changed references, license status, and catalog validation before merging.

To change the selection, update both `registry/skills.yml` and the matching source `selected` array. The validator and sync script reject mismatches.
