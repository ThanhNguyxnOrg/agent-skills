# Optional extensions

The npm package distributes the curated **24-skill core catalog**. Two evaluated tools are deliberately kept outside that package because they have their own runtimes, installers, permissions, and release cycles:

- [Impeccable](https://github.com/pbakaus/impeccable) — UI design direction, critique, audit, polish, and optional edit-time design hooks.
- [Last30Days](https://github.com/mvanhorn/last30days-skill) — a standalone, multi-source engine for recent community research and trends.

Neither extension is included in `agent-skills install --all`, the npm tarball's skill catalog, or `agent-skills update`. Install and update each one through its own upstream project.

For the complete end-to-end setup, including Claude Code, Codex, OpenCode, Windows commands, runtime paths, setup permissions, and troubleshooting boundaries, see the [complete installation guide](installation.md).

## Impeccable — UI design and quality

Use Impeccable when designing, redesigning, critiquing, auditing, or polishing a frontend interface. It complements the core `frontend-ui-engineering` skill: Impeccable helps establish and improve the visual/UX result, while the core skill guides implementation within the product's architecture and design system.

Install from the project root:

```powershell
npx impeccable install
```

The installer detects supported coding tools and asks whether to install at project or user scope. It installs the host-specific skill and command files, and offers an edit-time design hook only where the runtime supports one. Inspect the proposed hook and its permissions before enabling it, especially for unattended or untrusted projects. Reload the agent after installation.

Update an existing installation independently:

```powershell
npx impeccable update
```

You can also run its detector directly without relying on an agent hook:

```powershell
npx impeccable detect src/
npx impeccable detect http://localhost:3000
```

The first form checks applicable source-level rules; the URL form checks rendered-page behavior that cannot be established from source files alone.

Runtime notes:
- **Claude Code:** supports the skill and project edit hook. A native marketplace route is also available through `/plugin marketplace add pbakaus/impeccable`, then install it from `/plugin`.
- **Codex:** supports the skill and project edit hook on supported platforms. Codex requires hook trust approval through `/hooks`; the upstream project documents Codex hooks as disabled on Windows, while the skill remains usable.
- **OpenCode:** supports the Impeccable skill and `/impeccable` command. The current upstream harness reference does not list an automatic edit-hook surface for OpenCode.

See the [Impeccable installation guide](https://github.com/pbakaus/impeccable#installation), [harness capability notes](https://github.com/pbakaus/impeccable/blob/main/docs/HARNESSES.md), and [documentation](https://impeccable.style/docs) for current host-specific details.

## Last30Days — recent community research

Use Last30Days when a task needs recent community discussion, developer sentiment, topic discovery, or multi-source research. It is a research engine, not a persona or a default coding workflow.

### Install for Codex and OpenCode

The upstream project recommends the open Agent Skills CLI:

```powershell
# User-level installation for both runtimes
npx skills add mvanhorn/last30days-skill -g -a codex -a opencode

# Update the global installation
npx skills update last30days -g
```

Omit `-g` for a project-local installation and omit it from the matching update command too. The current `skills` CLI requires Node.js 22.20 or newer.

### Install for Claude Code

Claude Code has a native marketplace installation:

```text
/plugin marketplace add mvanhorn/last30days-skill
/plugin install last30days
```

Update through the Claude CLI:

```powershell
claude plugin update last30days@last30days-skill
```

Use one install method per machine. The Claude marketplace plugin and the `npx skills` copy are not deduplicated by Claude Code.

### Runtime and source setup

- The research engine requires **Python 3.12+**. The skill runs a runtime preflight and stops with installation guidance if no suitable interpreter is available.
- Reddit, Hacker News, Polymarket, GitHub, and general web coverage provide a useful no-credential starting point. Other sources can require optional API keys, local CLIs, or provider-specific setup.
- First use may open a setup wizard. Claude Code uses an interactive modal flow; Codex and other non-modal hosts are guided conversationally by the agent.
- Browser-cookie or logged-in-session access is optional and requires explicit consent. Do not paste raw cookies, API keys, or session tokens into an agent prompt.

Follow the upstream [source requirements](https://github.com/mvanhorn/last30days-skill/blob/main/CONFIGURATION.md#source-requirements), [configuration guide](https://github.com/mvanhorn/last30days-skill/blob/main/CONFIGURATION.md), and [repository README](https://github.com/mvanhorn/last30days-skill) for current provider availability and troubleshooting.

## How the extensions relate to the core package

| Capability | Classification | Installation lifecycle |
|---|---|---|
| `frontend-ui-engineering` | Core skill | `agent-skills install` / `agent-skills update` |
| Impeccable | Optional UI-design extension | `npx impeccable install` / `npx impeccable update` |
| Last30Days | Optional research engine | `npx skills add` / `npx skills update`, or Claude Code marketplace |

The collection records these evaluated sources for discovery and selection rationale, but does not vendor or execute their installers. Their compatibility, permissions, dependencies, and updates remain the responsibility of their upstream projects and the consuming agent runtime.

## Personas are different

A persona describes an agent role or specialist perspective; it is not simply another extension package. The `test-engineer` persona in this repository is copied from Addy Osmani's `agents/test-engineer.md` in [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills), pinned in `registry/personas.yml`. It is tracked separately from the skill registry and manually synchronized. Use the target host's agent/persona mechanism to install or invoke it; the core skill CLI does not copy persona files into a skill discovery directory.

See [the persona guide](agents.md) for its scope and limitations.
