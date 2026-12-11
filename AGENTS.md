# Repository guidance for AI agents

## Mission

Maintain a carefully curated collection of Agent Skills selected from independent authors and open-source projects. Keep each capability distinct, preserve provenance, document activation boundaries, and optimize for useful outcomes rather than catalog size or process ceremony.

## Routing rules

- Read [docs/catalog-guide.md](docs/catalog-guide.md) for the catalog map, individual skill responsibilities, package structure, runtime caveats, and skill-versus-persona distinction. Use [docs/workflows.md](docs/workflows.md) for practical combinations; neither document makes every skill mandatory.

- Everyday coding: use ponytail for minimal-change discipline and incremental-implementation for coherent slices. Do not activate every specialist by default.
- Idea discovery: use idea-refine while the problem or direction is still vague.
- Requirements discovery: use grill-with-docs / grilling for substantial ambiguity; use domain-modeling when terms, entities, or boundaries are changing.
- Planning: use spec-driven-development and planning-and-task-breakdown only when scope warrants them.
- Architecture: use architect before non-trivial changes that could lock in expensive coupling.
- Testing: invoke the test-engineer persona to decide what to test and prioritize gaps; use Superpowers test-driven-development for the red-green-refactor implementation loop.
- Code review: use Matt's code-review for explicit two-axis reviews with subagents; use code-review-and-quality for a single-agent review. Do not run both on the same diff.
- Browser runtime: use webapp-testing for local Playwright checks or browser-testing-with-devtools for Chrome DevTools MCP inspection. Choose one per task.
- Quality specialists: invoke security, performance, accessibility, and ponytail-audit only when the change's risk or user request warrants them.
- UI design: choose impeccable for direction, critique, or polish; use frontend-ui-engineering to implement an approved design.
- Product/growth: use customer-research, copywriting, SEO, and CRO only for product discovery or marketing tasks. Use separately installed Last30Days for fresh public discussion, not as a substitute for customer evidence.
- Release: use shipping-and-launch for deployment or public launch readiness.
- Completion: use verification-before-completion before claiming a meaningful task is complete.

## Test proportionality

- Design tests around changed behavior, risk, and system boundaries, not a target test count or coverage percentage.
- Prefer the lowest level that proves the behavior: unit for pure logic, integration at boundaries, E2E for critical user journeys.
- For a small isolated change, add only the smallest meaningful regression or behavior test; do not generate boilerplate or duplicate assertions.
- Cover negative, empty, boundary, and error cases when they are plausible failure modes, not as a mechanical checklist for every function.
- Test concurrency only when shared state, parallel requests, ordering, or race conditions are relevant.
- Test browser runtime when the change affects rendered behavior; a passing unit suite is not a substitute for that check.
- Coverage is a diagnostic signal. It is not proof of correctness and must not be optimized independently of test value.

## Before changing the catalog

1. Read the README, [catalog guide](docs/catalog-guide.md), contribution rules, registry schema, and relevant selection rationale.
2. Identify the capability the proposed change serves.
3. Check the existing catalog for overlap and conflicting activation rules.
4. Inspect the exact upstream source and its license.
5. Record evidence and uncertainty; do not present maintainer claims as independent validation.

## Skill authoring rules

- Follow the Agent Skills format and keep required frontmatter valid.
- Give each skill one clear responsibility and specific activation triggers.
- State when the skill must not activate.
- Keep instructions actionable, concise, and agent-agnostic.
- Prefer observable outputs and verification over generic advice.
- Scale process to task size and risk.
- Do not hard-code a framework, repository, user, or vendor into a shared skill unless that is its explicit scope.
- Do not add duplicate skills without documenting a material advantage.
- Do not copy upstream content until redistribution and adaptation rights are understood.
- When importing a skill, include every referenced local file needed for its operation; never leave broken relative paths.
- Keep agent personas outside the skill registry; they are not SKILL.md entries.

## Provenance

For every imported or adapted skill, record the author, canonical upstream URL, exact source path, pinned commit or version, license, attribution requirements, local changes, and review date. Preserve notices required by the upstream license.

## Changes and verification

- Keep changes focused and explain why they improve the toolkit.
- Update registry metadata and the changelog when catalog content changes.
- Run scripts/validate-catalog.rb and check all reported failures before opening a PR.
- For npm distribution changes, also run npm run check, npm test, and npm run verify:package with the repository's pinned npm CLI; keep the verifier compatible with npm pack output across supported npm versions.
- Validate frontmatter, local links, dependencies, registry consistency, and any relevant behavior.
- Never claim a skill or agent integration is tested unless it was actually tested.
- Do not silently sync upstream changes or overwrite local adaptations.

## Release discipline

- Upstream sync changes are reviewed and merged to main before the central Release Controller can prepare a version PR.
- Let the central controller own semantic versions, changelogs, immutable Git tags, and published GitHub Releases; this repository's workflow only publishes an already-published tag to npm.
- Keep npm version equal to the central Git vX.Y.Z tag and publish only the immutable tagged snapshot.
- Use npm Trusted Publishing (OIDC) rather than long-lived publish tokens. Do not publish sync branches or bypass catalog validation.
- Follow docs/releasing.md for first-time npm bootstrap and trusted-publisher configuration.

## Workflow discipline

Use the lightest workflow that provides adequate confidence. Tiny edits do not need a specification. For larger or ambiguous changes, clarify acceptance criteria and break work into reviewable slices.
