# Agent personas

Agent personas and Agent Skills are related but different distribution units.

A skill is a reusable **SKILL.md** instruction package. An agent persona defines a specialist role or operating mode for a host runtime that supports agent definitions or subagents.

## Current persona

**test-engineer** is maintained separately from the 26-skill catalog and recorded in **registry/personas.yml**.

It helps design risk-ranked test strategies, identify coverage gaps, and prioritize test cases. It is not a twenty-seventh skill and is not installed into **.agents/skills** by the npm CLI.

Persona discovery and routing are host-specific. The repository records expected format and runtime testing separately; do not claim persona integration is supported until it has been exercised in that runtime.

## Installation boundary

The core npm CLI installs only the 26 `SKILL.md` packages. It does not install this persona into a host's agent/subagent directory. The source file is included in the repository and npm package for inspection and manual integration.

For Claude Code, a project-level custom agent definition belongs under `.claude/agents/`. After reviewing the persona, copy `agents/test-engineer.md` there as `.claude/agents/test-engineer.md`. For example, from a checkout of this repository:

```powershell
New-Item -ItemType Directory -Force .claude/agents | Out-Null
Copy-Item agents/test-engineer.md .claude/agents/test-engineer.md
```

Codex and OpenCode use their own agent configuration formats and discovery mechanisms. Do not assume that copying this Claude-style Markdown file into a skills directory registers a subagent there. Convert or configure it using the host's current agent documentation, then verify that the runtime can invoke it.

This persona answers **what deserves testing**; `test-driven-development` answers **how to implement a behavior change test-first**. It can be invoked independently where the host supports the definition format. A `/ship` workflow may delegate to it only where that routing is configured and tested.

See the [complete installation guide](installation.md) for how the persona fits alongside the core package and optional extensions.
