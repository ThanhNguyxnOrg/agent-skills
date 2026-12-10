# Optional extensions

The npm package contains the curated core skills. Optional extensions are deliberately installed from their own upstream projects because they have separate runtimes, setup flows, permissions, and release cycles.

These extensions are not included by `agent-skills install --all`, are not copied into this repository's `skills/` directory, and are not updated by `agent-skills update`.

## Impeccable — UI design and quality

Use Impeccable when you are designing, redesigning, critiquing, auditing, or polishing a frontend interface. It complements `frontend-ui-engineering`; it does not replace component architecture or implementation guidance.

From the project root, run the upstream installer:

```sh
npx impeccable install
```

The installer detects supported coding tools and asks whether to install at project or user scope. It can also configure Impeccable's design hook where the host supports it. Inspect the proposed hook and understand its permissions before enabling it, especially for unattended or untrusted projects.

To update an existing installation:

```sh
npx impeccable update
```

Use the [Impeccable installation guide](https://github.com/pbakaus/impeccable#installation) and [documentation](https://impeccable.style/docs) for host-specific setup, troubleshooting, and configuration.

## Last30Days — recent community research

Use Last30Days when a task needs recent community discussion, developer sentiment, emerging topics, or multi-source research. It is a research engine, not a persona and not a default coding workflow.

Install it with the upstream Skills CLI:

```sh
npx skills add mvanhorn/last30days-skill
```

Add `-g` for a user-level installation shared across projects:

```sh
npx skills add mvanhorn/last30days-skill -g
```

The engine requires Node and Python 3.12 or newer. Reddit, Hacker News, GitHub, and some other sources can run without provider credentials; additional networks and providers may require optional credentials or local tools. Follow the upstream setup wizard and configuration guide for the current source matrix.

Browser-cookie or logged-in-session access is optional. Grant it only when the task benefits from authenticated results and after the tool explains what it will access. Do not paste raw cookies, session tokens, or API keys into a chat prompt.

See the [Last30Days repository](https://github.com/mvanhorn/last30days-skill) for supported hosts, setup, source availability, and update instructions.

## How they relate to the core package

| Capability | Classification | Installation lifecycle |
|---|---|---|
| `frontend-ui-engineering` | Core skill | `agent-skills install` / `agent-skills update` |
| Impeccable | Optional UI-design extension | Impeccable upstream installer and updater |
| Last30Days | Optional research engine | Skills CLI and Last30Days upstream setup |

The repository records these evaluated sources for discovery and rationale, but does not vendor or execute their installers. Their compatibility, permissions, dependencies, and updates remain the responsibility of their upstream projects and the consuming agent runtime.

## Personas are different

A persona describes an agent role or specialist perspective; it is not simply another extension package. The `test-engineer` persona in this repository is copied from Addy Osmani's `agents/test-engineer.md` in [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills), pinned in `registry/personas.yml`. It is tracked separately from the skill registry and manually synchronized. Use the target host's agent/persona mechanism to install or invoke it; the core skill CLI does not copy persona files into a skill discovery directory.
