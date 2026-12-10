# Releases and npm distribution

The npm package is a versioned distribution of the curated skill directories. The Git repository and its registries remain the source of truth; npm is the installation and distribution channel.

## Release flow

1. The scheduled upstream-sync workflow reads only the paths selected in **registry/skills.yml** and **registry/sources.yml**.
2. It copies selected upstream content into **skills/**, updates provenance metadata, validates the result, and opens or updates a PR from **automation/sync-upstream-skills**.
3. A maintainer reviews and merges that PR into **main**. The sync branch does not publish a package.
4. A push to **main** that changes packaged catalog content starts **.github/workflows/release.yml**.
5. The release workflow reruns the sync tests and catalog validator, tests the CLI, verifies the npm tarball, and creates an immutable **vX.Y.Z** tag from the validated main snapshot.
6. The workflow checks out that exact tag, publishes the matching npm version through npm trusted publishing (OIDC), verifies the version, and creates the GitHub Release for the same tag.

This ordering is intentional. A sync PR cannot publish unreviewed content. Only a catalog that has reached main and passed validation can be released. A changed upstream license fails the sync before a skill update is proposed, so it cannot silently flow into npm.

The release tag is the versioned snapshot. Its **package.json** contains the exact version published to npm. The tag annotation records the source commit and the main commit. Release preparation creates a tag-only synthetic commit; it does not push generated version commits to main.

## Use the npm CLI

After the initial package has been published:

~~~sh
# List the selected skills in the latest npm release
npx --yes @thanhnguyxn/agent-skills@latest list

# Install selected skills into .agents/skills
npx --yes @thanhnguyxn/agent-skills@latest install ponytail test-driven-development

# Explicitly install the full collection
npx --yes @thanhnguyxn/agent-skills@latest install --all

# Refresh skills previously installed by this CLI
npx --yes @thanhnguyxn/agent-skills@latest update
~~~

The default project destination is **.agents/skills**. Use **--global** for **~/.agents/skills**, or **--path <directory>** for a runtime-specific discovery directory.

The CLI records installed skill IDs and content hashes in **.agent-skills-manifest.json** inside the destination:

- **update** refreshes skills already managed by the CLI; it does not silently add newly selected skills.
- **install <skill>** adds an individual skill; **install --all** explicitly installs the entire catalog.
- Declared skill-to-skill dependencies are installed with the selected skill. Local edits and existing unmanaged folders are preserved by default. Use **--force** only after reviewing the local changes.
- Use an exact version to pin a project to a known release, for example **npx --yes @thanhnguyxn/agent-skills@0.1.0 list**.

Invoking **@latest** resolves the latest stable npm dist-tag when the command runs; it does not update existing files in the background. Run the CLI's **update** command to refresh previously managed skills. Runtime discovery remains environment-specific.

The npm CLI installs the 24 **SKILL.md** packages. The separately tracked **test-engineer** persona is included in the package for manual reference, but is not installed as a skill because it is an agent definition rather than a skill package.

## First-time npm setup

npm trusted publishing requires the package to exist before a trusted publisher can be configured. The first publication is therefore a one-time manual bootstrap. Subsequent releases use GitHub Actions OIDC and do not require a long-lived npm publish token.

1. Merge the npm distribution and release workflow into **main**. The first release run prepares the initial **v0.1.0** tag. Its npm publication step will fail until the package exists and its publisher is configured.
2. Check out and publish that exact tag once using an npm account that owns the **@thanhnguyxn** scope:

   ~~~sh
   git fetch --tags
   git checkout v0.1.0
   npm login
   npm publish --access public
   ~~~

3. On npmjs.com, open the package settings and add a **GitHub Actions trusted publisher**:
   - Owner: **ThanhNguyxnOrg**
   - Repository: **agent-skills**
   - Workflow filename: **release.yml**
   - Environment: leave empty (the workflow does not use a GitHub Environment).
   - Explicitly enable direct **npm publish** for this trusted publisher. New configurations default to allowing staged publishing; direct publishing is a separate permission.
4. Re-run the failed GitHub Actions release run. It reuses **v0.1.0**, skips duplicate npm publication, verifies the already published package, and creates the matching GitHub Release.
5. Run the workflow manually once with a **patch** bump. This publishes **0.1.1** through OIDC and validates the trusted publisher. Complete the first trusted publish within npm's two-day publisher-configuration validation window.

The trusted publisher must match the repository and workflow filename exactly. The workflow uses a GitHub-hosted runner, Node.js 24, npm 12.2.3, and **id-token: write**. It does not use an **NPM_TOKEN** secret.

## Versioning and synchronization

- Initial version: **0.1.0**.
- A catalog or package-content change merged into main creates a patch release by default.
- A deliberate manual release can select **patch**, **minor**, or **major** through workflow_dispatch.
- GitHub tag: **vX.Y.Z**. npm package version: **X.Y.Z**. Both are generated from the same release commit.
- Stable **npm publish** sets the npm **latest** dist-tag by default. The workflow verifies the exact published version.
- Release preparation is idempotent on reruns: it reuses a tag already created for the triggering main commit, skips an already-published npm version, and creates a missing GitHub Release if necessary.

Do not publish from an unreviewed sync branch. Publish only the immutable release tag so the GitHub source snapshot, npm tarball, and GitHub Release describe the same catalog state.
