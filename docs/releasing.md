# Releases and npm distribution

The Git repository and its registries are the source of truth. npm is the installation and distribution channel. Release versioning, changelog preparation, tags, and GitHub Releases are owned by the organization-level **ThanhNguyxnAgent Release Controller** in [ThanhNguyxnOrg/.github](https://github.com/ThanhNguyxnOrg/.github).

## Release ownership and sequence

1. The daily upstream sync reads only the selected paths in \`registry/skills.yml\` and \`registry/sources.yml\`. It copies complete selected skill folders, updates pinned upstream revisions and opens or updates a reviewable sync PR.
2. A maintainer reviews and merges the sync PR into \`main\`. The sync branch never publishes packages or creates release tags.
3. The central Release Controller detects eligible core changes using the repository's entry in the central \`release-policy.json\`. It requires the \`validate\` check from the central \`ci-policy.json\`.
4. The controller opens or updates a PR on \`thanhnguyxnagent/release\` with the calculated semantic version, updated \`package.json\`, and a versioned changelog section. Merge that release-preparation PR to approve the release.
5. The existing Agent PR event relay wakes the central controller after the release PR is merged. The controller creates the immutable \`vX.Y.Z\` tag and publishes the matching GitHub Release after its required checks pass.
6. This repository's \`.github/workflows/release.yml\` listens only for a **published GitHub Release**. It checks out the exact release tag, re-runs catalog and package verification, and publishes that exact version to npm through npm Trusted Publishing (OIDC).

The repository workflow does **not** create or move tags, bump versions, update changelogs, or create GitHub Releases. Do not add a second local release controller: keep those responsibilities centralized. Documentation-only changes do not create a product release under the current central release policy. Selected upstream syncs update registry provenance as well as the vendored files, so the controller can detect the catalog change.

The initial central release policy uses the pre-distribution baseline and an initial version of \`0.0.0\`. The merged distribution feature is a conventional \`feat\`, so the intended first package/tag version is \`0.1.0\`. The controller remains the authority for the actual calculated version.

## Use the npm CLI

After the first npm package version has been published:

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

Invoking **@latest** resolves the latest stable npm \`latest\` dist-tag when the command runs; it does not update existing files in the background. Run **update** to refresh previously managed skills. Runtime discovery remains environment-specific.

The npm CLI installs the 24 **SKILL.md** packages. The **test-engineer** persona is included as reference material but is not installed as a skill because it is an agent definition rather than a skill package.

## First-time npm bootstrap

npm Trusted Publishing requires the package to exist before a trusted publisher can be configured. The first publication is a one-time manual bootstrap:

1. Merge the repository integration and central release-policy PRs in the order documented in the PRs. The central controller will prepare the initial release PR, expected to be **0.1.0**.
2. After the central controller has created and published GitHub Release **v0.1.0**, check out that exact tag and publish it once using an npm account that owns the **@thanhnguyxn** scope:

   ~~~sh
   git fetch --tags
   git checkout v0.1.0
   npm login
   npm publish --access public
   ~~~

3. On npmjs.com, open the settings for **@thanhnguyxn/agent-skills** and add a **GitHub Actions trusted publisher**:
   - Owner: **ThanhNguyxnOrg**
   - Repository: **agent-skills**
   - Workflow filename: **release.yml** (filename only)
   - Environment: leave empty; this workflow does not use a GitHub Environment.
   - Explicitly allow direct **npm publish**. Newly created publisher entries allow staged publishing by default; direct publishing is a separate permission.
4. The original \`v0.1.0\` publish run can be re-run to verify the already-published artifact and finish its summary. Since that version already exists, this retry skips the publish operation and does not itself prove OIDC.
5. The newly configured publisher must complete its **first successful OIDC publish within two days**. Keep the next genuine central-controller release close to the publisher setup, so its new version reaches this workflow while that configuration is valid.

The publish workflow uses a GitHub-hosted runner, Node.js 24, npm 12.2.3, and **id-token: write**. npm requires npm CLI 11.5.1+ and Node 22.14.0+ for trusted publishing; GitHub Actions trusted publishing automatically produces provenance for a public package published from this public repository. No long-lived \`NPM_TOKEN\` is used.

## Recovery and version alignment

- GitHub tag: **vX.Y.Z**. npm package version: **X.Y.Z**. The central controller writes the package version before creating the tag.
- A stable npm publish updates the \`latest\` dist-tag. The workflow reads back the exact version and reports the current \`latest\` value.
- The local workflow only publishes a tag after the corresponding GitHub Release is published. It checks that the checked-out commit is exactly the commit referenced by the tag and that \`package.json\` version matches the tag.
- If a publish run fails, re-run the workflow from the matching Git tag. For manual recovery, choose **Use workflow from** that tag in GitHub Actions and supply the same \`vX.Y.Z\` value as the \`tag\` input. Do not dispatch it from \`main\` or another branch.
- If the version already exists on npm, the workflow skips duplicate publication and verifies the existing registry version.
