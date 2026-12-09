# Repository guidance for AI agents

## Mission

Maintain a small, high-signal, cross-agent skill toolkit for solo software development. Optimize for useful engineering outcomes, not catalog size or process ceremony.

## Before changing the catalog

1. Read the README, contribution rules, registry schema, and relevant selection rationale.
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

## Provenance

For every imported or adapted skill, record the author, canonical upstream URL, exact source path, pinned commit or version, license, attribution requirements, local changes, and review date. Preserve notices required by the upstream license.

## Changes and verification

- Keep changes focused and explain why they improve the toolkit.
- Update registry metadata and the changelog when catalog content changes.
- Run scripts/validate-catalog.rb and check all reported failures before opening a PR.
- Validate frontmatter, local links, dependencies, registry consistency, and any relevant behavior.
- Never claim a skill or agent integration is tested unless it was actually tested.
- Do not silently sync upstream changes or overwrite local adaptations.

## Workflow discipline

Use the lightest workflow that provides adequate confidence. Tiny edits do not need a specification. For larger or ambiguous changes, clarify acceptance criteria and break work into reviewable slices.
