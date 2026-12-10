# Workflow model

The repository does not prescribe one universal software-development process. Select the smallest workflow that matches ambiguity, scope, and risk.

## Quick change

Use for obvious, low-risk edits.

1. Inspect the relevant code and local conventions.
2. Make the smallest coherent change.
3. Run the smallest meaningful check.
4. Report the exact check and any remaining uncertainty.

Do not generate a full spec, ticket breakdown, or review ceremony by default.

## Idea, requirements, and architecture

- Use idea-refine while the product direction is still vague.
- Use grilling / grill-with-docs for material ambiguity or when the user wants a structured interview. These are on-demand, not automatic for every ticket.
- Use domain-modeling when terminology, entities, bounded contexts, or domain decisions are changing.
- Use spec-driven-development when scope, outcomes, constraints, or acceptance criteria need to be explicit.
- Use planning-and-task-breakdown after scope is agreed and work needs multiple independently verifiable tasks.
- Use architect before non-trivial work when type, API, state ownership, or module-boundary decisions are consequential.

## Bug fix

- Ordinary bug: reproduce if practical, isolate cause, make a focused fix, add targeted regression coverage where valuable, and verify.
- Hard/intermittent bug: activate diagnosing-bugs and build a tight red-capable feedback loop before theorizing.
- Use the test-engineer persona to identify high-value test cases when the failure surface is non-obvious.
- Use test-driven-development when changing behavior; use verification-before-completion before claiming the fix is done.

## Normal feature

1. Understand the requested behavior and inspect existing architecture.
2. Use incremental-implementation to build a coherent vertical slice.
3. Ask the test-engineer persona for a risk-ranked test matrix when behavior has meaningful branches or boundaries.
4. Use test-driven-development for behavior changes.
5. Use code-review-and-quality before merging meaningful changes.
6. Use verification-before-completion before reporting completion.

## Test engineering and proportionality

Test-engineer answers what deserves coverage; TDD answers how to write the test and implementation loop. Do not run both as duplicate test generators. See testing-policy.md.

- Unit tests for pure logic; integration tests at system boundaries; E2E for critical user journeys.
- Add negative, empty, boundary, timeout, and concurrency cases when plausible for the changed behavior.
- Do not mechanically add every category to every function.
- Test count and coverage percentage are not goals.
- A passing suite does not prove runtime behavior; browser-visible changes need a real browser check.

## High-risk and UI work

- Security-sensitive changes: use security-and-hardening for threat modeling and controls.
- Performance work: measure first, identify a bottleneck, and measure again.
- Accessibility: audit an existing interface with accessibility-engineering; use frontend-ui-engineering for building UI.
- Browser runtime: use browser-testing-with-devtools only for browser-rendered behavior and when Chrome DevTools MCP is available.
- Use ponytail-audit for explicit read-only repository-wide audits, not as a mandatory pre-merge ceremony.

## Product and research work

Use customer-research before making claims about customer needs. Use copywriting, SEO, and CRO only when the task involves messaging, organic discovery, or conversion. They remain optional extensions outside the default coding path.

## Release

Use shipping-and-launch when preparing deployment or public launch. Include rollback, monitoring, and readiness checks appropriate to the risk.

## Escalation rule

If an initially small task reveals broad impact, unclear requirements, or elevated risk, explain why the heavier workflow is justified before spending substantial effort.

## Upstream skill maintenance

The daily caller in .github/workflows/sync-upstream-skills.yml invokes the central reusable workflow sync-curated-agent-skills.yml@agent-v1 from ThanhNguyxnOrg/.github.

- registry/skills.yml and each source's selected list form a strict two-way allowlist. A source repository is never scanned for additional skills.
- The sync checks upstream default branches and copies only the exact selected skill directories, including their local references, scripts, and eval fixtures.
- Each changed skill records the upstream commit SHA from which it was copied.
- Upstream license files are preserved separately and pinned by SHA-256. A changed license stops the sync before skill content is replaced.
- The job uses the organization GitHub App token and Agent Git identity, pushes only to automation/sync-upstream-skills, and opens or updates a PR against main.
- No auto-merge is enabled. Review upstream diffs, changed references, license status, and catalog validation before merging.
- The test-engineer persona is tracked separately in registry/personas.yml; it is not part of the skill-only allowlist or automated skill sync.

To change the skill selection, update both registry/skills.yml and the matching source selected array. The validator and sync script reject mismatches.
