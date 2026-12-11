# Runtime fixture evals

The optional **Evaluate skills on agent runtimes** workflow runs the 43 text fixtures bundled with `copywriting`, `cro`, `customer-research`, and `seo-audit`. It runs after relevant changes reach `main` or when dispatched manually from `main`. It does not execute pull request code with API keys and is not a required check.

In **Settings → Secrets and variables → Actions**, add:

| Repository secret | Enables |
| --- | --- |
| `ANTHROPIC_API_KEY` | Claude Code with the Sonnet alias |
| `OPENAI_API_KEY` | Codex CLI with its default model |

Each job skips with a notice if its key is missing. With a key, expect two paid calls per fixture on that runtime: one answer and one fresh grading session. The job reports passing assertions by fixture and fails on missed assertions or runtime/grader errors. It does not publish prompts or raw outputs in the workflow summary.

For a local run, install the version of the relevant CLI pinned in the workflow, export its API key, and run `node scripts/run-skill-evals.mjs claude` or `node scripts/run-skill-evals.mjs codex`. The runner supplies the skill and its Markdown references to both runtimes, then grades against the fixture's assertions without exposing those assertions to the answering model. Shell, web, and other external tools are not required. File-dependent fixtures are not supported by this runner; the current 43 fixtures declare no files.

These are model-graded behavior checks, not evidence of automatic skill discovery, invocation, tool execution, or host compatibility. An assertion requiring unavailable evidence can fail. Review the results before drawing conclusions about a skill or changing `registry/compatibility.yml`.
