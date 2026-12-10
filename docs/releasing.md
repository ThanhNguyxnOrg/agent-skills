# Releases and npm distribution

The Git repository and its registries are the source of truth. npm is the installation and distribution channel. Release versioning, changelog preparation, tags, and GitHub Releases are owned by the organization-level **ThanhNguyxnAgent Release Controller** in [ThanhNguyxnOrg/.github](https://github.com/ThanhNguyxnOrg/.github).

For consumer setup across Claude Code, Codex, and OpenCode—including the separate Impeccable and Last30Days extensions—see the [complete installation guide](installation.md).

## Release ownership and sequence

1. The weekly upstream sync reads only the selected paths in `registry/skills.yml` and `registry/sources.yml`. It copies complete selected skill folders, updates pinned upstream revisions and opens or updates a reviewable sync PR.
2. A maintainer reviews and merges the sync PR into `main`. The sync branch never publishes packages or creates release tags.
3. The central Release Controller detects eligible core changes using the repository's entry in the central `release-policy.json`. It requires the `validate` check from the central `ci-policy.json`.
4. The controller opens or updates a PR on `thanhnguyxnagent/release` with the calculated semantic version, updated `package.json`, and a versioned changelog section. Merge that release-preparation PR to approve the release.
5. The existing Agent PR event relay wakes the central controller after the release PR is merged. The controller creates the immutable `vX.Y.Z` tag and publishes the matching GitHub Release after its required checks pass.
6. This repository's `.github/workflows/release.yml` listens only for a **published GitHub Release**. It checks out the exact release tag, re-runs catalog and package verification, and publishes that exact version to npm through npm Trusted Publishing (OIDC).

The repository workflow does **not** create or move tags, bump versions, update changelogs, or create GitHub Releases. Do not add a second local release controller: keep those responsibilities centralized. Documentation-only changes do not create a product release under the current central release policy. Selected upstream syncs update registry provenance as well as the vendored files, so the controller can detect the catalog change.

The initial public npm package bootstrap has already been completed. The controller remains the authority for subsequent version calculations; do not create a product release solely to publish a documentation-only change under the current release policy.

## Use the npm CLI

The package is publicly available; consumers do not need an npm account, login, or publish token to install it:

~~~sh
# Inspect the latest release's curated skills
npx --yes @thanhnguyxn/agent-skills@latest list

# Install selected skills into .agents/skills
npx --yes @thanhnguyxn/agent-skills@latest install ponytail test-driven-development

# Explicitly install every skill in the catalog
npx --yes @thanhnguyxn/agent-skills@latest install --all

# Refresh previously managed skills
npx --yes @thanhnguyxn/agent-skills@latest update
~~~

The default project destination is **.agents/skills**. Use **--global** for **~/.agents/skills**, or **--path <directory>** for a runtime-specific discovery directory.

The CLI records managed skill IDs and content hashes in **.agent-skills-manifest.json** inside the destination:

- **update** refreshes only skills already managed by the CLI; it does not silently add new catalog entries.
- **install <skill>** adds an individual skill. **install --all** explicitly installs the full catalog.
- Declared skill-to-skill dependencies are installed with the selected skill.
- Local edits and existing unmanaged folders are preserved by default. Use **--force** only after reviewing local changes.
- Pin a project to an exact version when reproducibility matters, for example **npx --yes @thanhnguyxn/agent-skills@0.1.0 list**.

Invoking **@latest** resolves the latest stable npm `latest` dist-tag when the command runs; it does not update existing files in the background. Run **update** to refresh previously managed skills. Runtime discovery remains environment-specific.

The npm CLI installs the 24 **SKILL.md** packages. The **test-engineer** persona is included as reference material but is not installed as a skill because it is an agent definition rather than a skill package.

## npm Trusted Publishing

The one-time package-name bootstrap is complete. Do not repeat the manual first publication when installing the package; consumers use the public npm registry through `npx`.

For future stable releases, this repository's workflow is configured to publish the versioned Git tag through npm Trusted Publishing (GitHub Actions OIDC), without a long-lived `NPM_TOKEN`. The npm package's trusted publisher must match:

- Provider: GitHub Actions
- Owner: `ThanhNguyxnOrg`
- Repository: `agent-skills`
- Workflow filename: `release.yml`
- Environment: blank (the workflow does not use a GitHub Environment)
- Publish permission: direct `npm publish`, because the repository workflow invokes `npm publish` rather than `npm stage publish`

The workflow uses Node.js 24, npm 12.2.3, and `id-token: write`. If the trusted-publish configuration is changed to staged publishing only, the workflow and verification steps must be deliberately updated together; do not change only one side.

The npm package page uses the README from the version most recently published. Changes to this repository's `README.md` do not rewrite the README of an already published npm version. A docs-only PR therefore updates the source repository now; the npm page receives the new README with the next legitimate package release.
## Recovery and version alignment

- GitHub tag: **vX.Y.Z**. npm package version: **X.Y.Z**. The central controller writes the package version before creating the tag.
- A stable npm publish updates the `latest` dist-tag. The workflow reads back the exact version and reports the current `latest` value.
- The local workflow only publishes a tag after the corresponding GitHub Release is published. It checks that the checked-out commit is exactly the commit referenced by the tag and that `package.json` version matches the tag.
- If a publish run fails, re-run the workflow from the matching Git tag. For manual recovery, choose **Use workflow from** that tag in GitHub Actions and supply the same `vX.Y.Z` value as the `tag` input. Do not dispatch it from `main` or another branch.
- If the version already exists on npm, the workflow skips duplicate publication and verifies the existing registry version.
