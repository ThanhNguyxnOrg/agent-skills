# Agent personas

Agent personas and Agent Skills are related but different distribution units.

A skill is a reusable **SKILL.md** instruction package. An agent persona defines a specialist role or operating mode for a host runtime that supports agent definitions or subagents.

## Current persona

**test-engineer** is maintained separately from the 24-skill catalog and recorded in **registry/personas.yml**.

It helps design risk-ranked test strategies, identify coverage gaps, and prioritize test cases. It is not a twenty-fifth skill and is not installed into **.agents/skills** by the npm CLI.

Persona discovery and routing are host-specific. The repository records expected format and runtime testing separately; do not claim persona integration is supported until it has been exercised in that runtime.
