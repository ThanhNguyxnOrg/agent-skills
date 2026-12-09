# Selection rationale

This document records why capabilities and individual skills are included, deferred, or rejected. A source repository is never adopted wholesale.

## Decision rules

1. Prefer one primary skill per capability.
2. Retain alternatives only when they have a distinct use case or demonstrated advantage.
3. Separate test strategy and test-case design from the TDD execution method.
4. Keep discovery, specification, and ticket breakdown optional for small tasks.
5. Treat UI quality, accessibility, security, and performance as distinct concerns.
6. Treat research and product growth as optional extensions to the daily engineering core.
7. Consider token/time overhead, false activation, portability, maintenance, and license alongside capability.

## Candidate source review

The following are candidate sources, not blanket approvals:

| Source | Candidate strengths | Curation stance |
|---|---|---|
| [Matt Pocock — skills](https://github.com/mattpocock/skills) | Codebase grilling, bug diagnosis, spec/ticket workflows, research, review | Select individual workflows; avoid stacking overlapping planning and TDD skills |
| [Addy Osmani — agent-skills](https://github.com/addyosmani/agent-skills) | Lifecycle workflows, planning, security, performance, accessibility, shipping | Evaluate specialist skills individually; distinguish skills from agent personas |
| [Impeccable](https://github.com/pbakaus/impeccable) | UI critique, audit, polish, accessibility and interface quality | Candidate for the primary UI quality workflow; validate against actual project types |
| [PStack](https://github.com/backnotprop/pstack) | Problem framing, architecture reasoning, decision protocols | Select only distinctive protocols; some principles may belong in repository guidance |
| [Ponytail](https://github.com/DietrichGebert/ponytail) | Minimal-change and review/audit-oriented workflow | Evaluate for overlap and independently verify performance claims |
| [Superpowers](https://github.com/obra/superpowers) | Structured development and verification workflows | Prefer targeted components where useful; avoid imposing the full process on tiny tasks |
| [Corey Haines — marketingskills](https://github.com/coreyhaines31/marketingskills) | Customer research, copywriting, SEO, CRO, launch and content | Optional product-growth extension, not part of daily coding core |
| [Last30Days](https://github.com/mvanhorn/last30days-skill) | Recent discussion and trend discovery across online sources | Research scout only; verify findings against primary sources |

## Important evaluation notes

- A skill's author describing it as effective is useful context, not independent proof.
- Community reports are anecdotal and may reflect different models, tasks, and environments.
- Workflow overhead matters. A process that helps a large feature may be wasteful for a one-line fix.
- A persona or agent definition is not automatically an Agent Skill. Record the artifact type accurately.
- No candidate becomes part of the catalog until its exact upstream file and license have been checked.

## Decision log

| Date | Decision | Rationale |
|---|---|---|
| 2026-12-10 | Establish candidate sources, not wholesale imports | Preserve choice at the individual-skill level and avoid premature commitment |

Update this document when a candidate is accepted, deferred, replaced, or rejected for a reusable reason.
