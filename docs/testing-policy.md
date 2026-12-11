# Testing policy

This policy is the local guardrail for the Addy test-engineer persona and the Superpowers test-driven-development skill.

## Separate the jobs

- Test engineer persona: inspect changed code and existing tests, identify risk, design a concise test matrix, find coverage gaps, and prioritize recommended cases.
- TDD skill: implement behavior changes through RED → GREEN → REFACTOR. Start with a test that proves the behavior or reproduces the bug.
- Browser testing: verify rendered browser behavior, DOM, console, network, and interactions when the change is browser-visible.
- Final verification: run relevant commands against the finished change and report actual evidence.

The persona can be invoked independently. A /ship workflow may delegate to it when the agent runtime supports persona routing; do not assume all runtimes spawn a subagent automatically.

## Proportional test selection

1. Identify the changed behavior, its public contract, and the consequences of failure.
2. Choose the lowest test level that captures the behavior:
   - Unit: pure logic and local transformations.
   - Integration: database, filesystem, network, framework, or service boundaries.
   - E2E: critical user journeys where integration between layers is itself the risk.
3. Prioritize cases that could change the outcome: normal path, meaningful invalid input, boundary conditions, authorization, error/timeout, and regression.
4. Add concurrency or ordering tests only when shared state, parallel requests, retries, or races are plausible.
5. Reuse existing fixtures and conventions. Avoid duplicate assertions, boilerplate, and tests of implementation details.
6. Skip tests that cannot prove a meaningful behavior change, such as docs-only edits or static config changes with no behavior impact.

## Decision rules

- No target test count.
- No coverage percentage target as a substitute for risk analysis.
- Do not add a separate unit test for every trivial line or branch if one behavior-level test already proves the contract.
- Prefer a few high-value tests over a large low-signal suite.
- If the change is risky but hard to test, explain the gap and propose the next-best verification rather than fabricating confidence.
- A passing test suite is evidence about the tested cases, not proof of product correctness.
- For UI changes, verify in the real runtime when feasible; static checks alone cannot establish layout, interaction, browser console, or network behavior.
