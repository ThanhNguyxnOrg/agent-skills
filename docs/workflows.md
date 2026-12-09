# Workflow model

The repository does not prescribe one universal software-development process. Select the smallest workflow that matches ambiguity, scope, and risk.

## Quick change

Use for obvious, low-risk edits.

1. Inspect the relevant code and local conventions.
2. Make the smallest coherent change.
3. Run a targeted check or explain why none is practical.
4. Summarize the result and remaining uncertainty.

Do not generate a full spec or ticket breakdown by default.

## Bug fix

1. Establish a reproducible failure or clearly state what evidence is available.
2. Trace the failure to a cause rather than patching symptoms.
3. Make a focused fix.
4. Add regression coverage when it protects meaningful behavior.
5. Run relevant tests and verify the affected path.

## Feature

For ordinary features, clarify expected behavior, inspect existing architecture, implement incrementally, test affected behavior, and review the diff.

## Large or ambiguous work

Use a more deliberate sequence:

1. Discover the problem and constraints.
2. Clarify assumptions and acceptance criteria.
3. Write a specification when it reduces ambiguity.
4. Break the work into independently verifiable tasks.
5. Implement in small slices.
6. Test, review, and verify against acceptance criteria.
7. Document decisions and operational changes.

## High-risk work

Add threat modeling, migration/rollback planning, performance measurement, accessibility review, or stronger test coverage when the change warrants them.

## Product and research work

Use discovery, customer research, UI/UX, copywriting, SEO, and launch capabilities on demand. Keep them out of the default coding path unless the task requires them.

## Escalation rule

If an initially small task reveals broad impact, unclear requirements, or elevated risk, explain the reason and propose the heavier workflow before spending substantial effort.
