# Installation guide

This guide installs the complete toolset around this repository:

1. **Agent Skills core** — 27 curated skills distributed by `@thanhnguyxn/agent-skills`.
2. **Last30Days** — a separately installed recent-community research engine.
3. **test-engineer** — a separately tracked persona reference, not a skill.

`install --all` includes the portable Impeccable package but does not install its upstream hooks or plugins. It does not install Last30Days.

## Requirements

| Tool | Requirement | Used by |
|---|---|---|
| Node.js | 18+ for the core package; 22.20+ for the current `skills` CLI used by Last30Days | Core, Impeccable, Last30Days installer |
| Python | 3.12+ | Last30Days research engine |
| Impeccable engine | Supported platform; `sh` or Windows `cmd`; network for the first engine download | Impeccable launcher |
| Agent runtime | A host that discovers Agent Skills or has a native plugin/extension mechanism | All components |

Check versions before installing:

```powershell
node --version
py -3.12 --version
```

On Windows, install Python 3.12 with:

```powershell
winget install Python.Python.3.12
```

Restart the terminal after installation if the new executable is not yet on PATH. Last30Days requires Python 3.12 or newer when its research engine runs; Node alone is not enough.

## 1. Install the 27 core skills

### Quick start

Run these from the root of the project where the agent will work.

```powershell
# Inspect the catalog shipped by the current stable npm release
npx --yes @thanhnguyxn/agent-skills@latest list

# Install a small everyday set
npx --yes @thanhnguyxn/agent-skills@latest install ponytail incremental-implementation test-driven-development verification-before-completion

# Or install all 27 curated skills
npx --yes @thanhnguyxn/agent-skills@latest install --all

# Refresh skills already managed by this installer
npx --yes @thanhnguyxn/agent-skills@latest update
```

The default destination is **`.agents/skills`** in the current project. Every skill is installed as a complete directory, including its `SKILL.md` and any required references, scripts, or assets. Declared skill-to-skill dependencies are resolved automatically.

### Choose the right destination for your agent

Agent runtimes do not all read the same directories. These are the documented locations relevant to the primary runtimes covered here:

| Runtime | Project skills directory | User-level skills directory |
|---|---|---|
| **Codex** | `.agents/skills` | `~/.agents/skills` |
| **Claude Code** | `.claude/skills` | `~/.claude/skills` |
| **OpenCode** | `.opencode/skills`; also reads `.agents/skills` and `.claude/skills` | `~/.config/opencode/skills`; also reads `~/.agents/skills` and `~/.claude/skills` |

The npm installer accepts an explicit destination with `--path`. The path is the **skills directory itself**, not the parent configuration directory.

**Codex**

The default `.agents/skills` destination is the documented project location. Use `--global` to install to `~/.agents/skills` for your user:

```powershell
npx --yes @thanhnguyxn/agent-skills@latest install --all
npx --yes @thanhnguyxn/agent-skills@latest install --all --global
```

**Claude Code**

Install into Claude Code's project or user directory explicitly:

```powershell
# Project-level
npx --yes @thanhnguyxn/agent-skills@latest install --all --path .claude/skills

# User-level; available to your Claude Code projects
npx --yes @thanhnguyxn/agent-skills@latest install --all --path "$HOME/.claude/skills"
```

The installer applies Claude-only metadata at either `.claude/skills` destination. Use the CLI rather than a manual copy to preserve the manual-only flags on `architect` and `grill-with-docs`, and Ponytail's argument hint. Codex uses the packaged `agents/openai.yaml` policies. For OpenCode, the portable skill bodies specify explicit invocation; no host-level enforcement is assumed.

**OpenCode**

OpenCode's native directory is `.opencode/skills`. It also reads the Agent Skills compatibility directory `.agents/skills`, so the core installer's default works without copying the same catalog twice:

```powershell
# Project-level, using OpenCode's native directory
npx --yes @thanhnguyxn/agent-skills@latest install --all --path .opencode/skills

# Or use the shared .agents/skills directory
npx --yes @thanhnguyxn/agent-skills@latest install --all

# User-level native OpenCode directory
npx --yes @thanhnguyxn/agent-skills@latest install --all --path "$HOME/.config/opencode/skills"
```

When one project uses several runtimes, a practical layout is `.agents/skills` for Codex and OpenCode plus `.claude/skills` for Claude Code. Avoid maintaining different versions of the same skill ID in several discovery locations; precedence rules differ by host.

### Updating and local edits

The installer writes a `.agent-skills-manifest.json` file inside each destination to track managed skill IDs and content hashes.

- `update` refreshes only skills already managed in that destination. It does not silently add newly published catalog entries.
- Run `install <skill>` to add another skill, or `install --all` to install the full catalog.
- Existing unmanaged directories and locally modified managed skills are protected by default.
- `--force` allows replacement of existing directories, including locally modified managed skills. Review local changes before using it.
- If you install to two different paths, run `update` against each path separately, for example `update --path .claude/skills`.

## 2. Use the bundled Impeccable skill

If you did not use `install --all`, add it to the destination your host reads:

```powershell
# Codex / shared OpenCode path
npx --yes @thanhnguyxn/agent-skills@latest install impeccable
# Claude Code
npx --yes @thanhnguyxn/agent-skills@latest install impeccable --path .claude/skills
# Native OpenCode path (instead of the shared copy)
npx --yes @thanhnguyxn/agent-skills@latest install impeccable --path .opencode/skills
```

Reload the agent and request `Use Impeccable to critique the pricing page for hierarchy and clarity` (or `/impeccable critique` where available). For a new design, `init` captures the product context, and `shape` explores the direction. For an existing UI, `critique` identifies issues and `polish` refines the result. For implementation against approved direction, use `frontend-ui-engineering` instead of rerunning the design workflow.

The package includes upstream playbooks, launcher scripts, and the checksum manifest. The first successful launcher run may fetch a pinned engine binary and verify its checksum; it does not require an API key. If the host cannot run or download the engine, disclose that limitation and use the written playbooks without claiming a launcher-based check. The catalog installer does not add project hooks or a native plugin. For those features, use [upstream installation](https://github.com/pbakaus/impeccable#installation) **instead of** a second copy of the skill at the same scope.

## 3. Install Last30Days

[Last30Days](https://github.com/mvanhorn/last30days-skill) is a standalone multi-source research engine for recent community discussion, developer sentiment, trends, and topic research. It is not a persona and is not part of the core npm package.

### Codex and OpenCode

The upstream project recommends the open Agent Skills CLI for Codex, OpenCode, and other Agent Skills hosts. This example installs Last30Days globally for both runtimes:

```powershell
npx skills add mvanhorn/last30days-skill -g -a codex -a opencode
```

Omit `-g` for a project-local installation. To update a global installation:

```powershell
npx skills update last30days -g
```

For a project-local installation, omit `-g` from the update command as well. The `skills` CLI requires Node.js 22.20 or newer in its current release.

### Claude Code

The upstream project recommends its native marketplace installation for Claude Code:

```text
/plugin marketplace add mvanhorn/last30days-skill
/plugin install last30days
```

Update it through Claude Code:

```powershell
claude plugin update last30days@last30days-skill
```

Use **one installation method per machine** for Claude Code. Do not install the same Last30Days skill both through the marketplace and through `npx skills`; Claude Code does not deduplicate those entries.

### First run and source setup

After installation, invoke the skill with a real topic, for example:

```text
/last30days AI coding agents
```

The first run may show a guided setup flow. In Claude Code it uses the interactive question flow; in Codex and other non-modal hosts, the agent guides setup conversationally. Choose automatic, manual, or skip setup according to the access you are comfortable granting.

- Reddit, Hacker News, Polymarket, GitHub, and general web coverage provide a useful no-credential starting point.
- Additional networks and providers can require optional API keys, CLIs, or local configuration. Follow the setup wizard and the upstream [source requirements](https://github.com/mvanhorn/last30days-skill/blob/main/CONFIGURATION.md#source-requirements).
- Choose cookie-free sources for a credential-free setup. The research output should name any skipped or unavailable sources.
- Do not paste raw API keys, session tokens, or browser cookies into an agent prompt. Use the upstream setup process and its supported local credential storage.

Last30Days needs **Python 3.12+** for its research engine. The skill performs a runtime preflight and stops with installation guidance if no supported interpreter is available. More advanced provider setup, saved research, source troubleshooting, and configuration are documented in the [upstream repository](https://github.com/mvanhorn/last30days-skill).

## 4. Install the test-engineer persona (separately)

The package also includes `agents/test-engineer.md`. This is an agent-role definition, **not** a skill in the 27-skill catalog, so the npm installer does not copy it into `.agents/skills`.

Persona formats, discovery paths, and delegation behavior are host-specific. The repository tracks the source and intended role in [the persona guide](agents.md); it does not claim that this Markdown file is a tested subagent definition for every runtime. Do not install it as a skill or assume `/ship` can delegate to it on every host.

## 5. Suggested complete setup

For a Windows machine using Codex, OpenCode, and Claude Code, a practical setup is:

```powershell
# Core catalog: shared by Codex and OpenCode
npx --yes @thanhnguyxn/agent-skills@latest install --all

# Core catalog: Claude Code discovery directory
npx --yes @thanhnguyxn/agent-skills@latest install --all --path .claude/skills

# Recent community research for Codex and OpenCode
npx skills add mvanhorn/last30days-skill -g -a codex -a opencode
```

Then install Last30Days through the Claude Code marketplace only if you want it in Claude Code too. `agent-skills update` refreshes the bundled Impeccable skill. Update Last30Days separately.

## Official references

- [Codex skills](https://developers.openai.com/codex/skills)
- [Claude Code skills](https://code.claude.com/docs/en/skills)
- [OpenCode skills](https://opencode.ai/docs/skills)
- [Agent Skills CLI](https://github.com/vercel-labs/skills)
- [Impeccable](https://github.com/pbakaus/impeccable)
- [Last30Days](https://github.com/mvanhorn/last30days-skill)
