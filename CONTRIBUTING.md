# Contributing

This repository is curated. A contribution must improve a real capability, not merely increase the number of skills. Read the [catalog guide](docs/catalog-guide.md) for the current capabilities, activation boundaries, package structure, and workflow combinations before proposing an addition.

## Proposing a skill

A proposal should include:

1. **Capability gap** — what recurring problem is not adequately handled today?
2. **Activation boundary** — when should the skill run, and when should it stay out?
3. **Alternatives** — which existing skills, agent instructions, or upstream candidates were considered?
4. **Evidence** — documentation, maintenance signals, relevant community feedback, and practical evaluation where possible.
5. **Provenance** — author, canonical source URL, exact source path, and pinned revision.
6. **License** — permission to redistribute or adapt, plus required notices.
7. **Cost** — dependencies, runtime assumptions, context overhead, and maintenance burden.
8. **Verification** — how will we know the skill helps?

## Acceptance criteria

A skill is accepted only if it:

- Owns a distinct capability or provides a clearly superior replacement.
- Has precise positive and negative activation guidance.
- Is useful in real development work and proportionate to task complexity.
- Has understandable inputs, outputs, constraints, and verification.
- Has traceable provenance and license compatibility.
- Does not introduce avoidable vendor or framework coupling.
- Does not conflict with existing repository guidance.

## Pull request expectations

- Keep each PR focused and reviewable.
- Include a concise rationale and a summary of behavior changes.
- Update the relevant registry entries and CHANGELOG.
- Include validation results and disclose anything not tested.
- Preserve upstream attribution and license notices.

## Rejected or deferred candidates

Candidates may be rejected or deferred because they are redundant, too broad, poorly maintained, costly to invoke, license-incompatible, or not sufficiently evidenced. Record meaningful decisions in the selection rationale so the same debate does not need to be repeated.
