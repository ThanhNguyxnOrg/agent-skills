import { appendFile, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function git(args) {
  return execFileSync("git", args, {
    cwd: ROOT,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"]
  }).trim();
}

function isAncestor(ancestor, descendant) {
  const result = spawnSync("git", ["merge-base", "--is-ancestor", ancestor, descendant], {
    cwd: ROOT,
    stdio: "ignore"
  });
  return result.status === 0;
}

function parseVersion(tag) {
  const match = /^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.exec(tag);
  return match ? match.slice(1).map(Number) : null;
}

function compareVersions(left, right) {
  for (let index = 0; index < 3; index += 1) {
    if (left[index] !== right[index]) {
      return left[index] - right[index];
    }
  }
  return 0;
}

function bumpVersion(version, kind) {
  const next = [...version];
  if (kind === "major") {
    next[0] += 1;
    next[1] = 0;
    next[2] = 0;
  } else if (kind === "minor") {
    next[1] += 1;
    next[2] = 0;
  } else {
    next[2] += 1;
  }
  return next.join(".");
}

async function writeOutputs(values) {
  const output = process.env.GITHUB_OUTPUT;
  if (output) {
    await appendFile(
      output,
      Object.entries(values).map(([key, value]) => key + "=" + value).join("\n") + "\n"
    );
  }
  console.log(JSON.stringify(values));
}

async function main() {
  const sourceSha = process.env.GITHUB_SHA;
  const eventName = process.env.GITHUB_EVENT_NAME || "push";
  const runAttempt = Number(process.env.GITHUB_RUN_ATTEMPT || "1");
  const bumpKind = process.env.RELEASE_BUMP || "patch";

  if (!sourceSha || !/^[0-9a-f]{40,64}$/.test(sourceSha)) {
    throw new Error("GITHUB_SHA must contain the source commit for this release run.");
  }
  if (!["patch", "minor", "major"].includes(bumpKind)) {
    throw new Error("RELEASE_BUMP must be patch, minor, or major.");
  }

  git(["fetch", "origin", "+refs/heads/main:refs/remotes/origin/main", "--tags"]);
  const mainCommit = git(["rev-parse", "origin/main"]);
  if (!isAncestor(sourceSha, mainCommit)) {
    throw new Error("The triggering commit is not contained in the current main branch.");
  }

  const tags = git(["tag", "--list", "v*"])
    .split("\n")
    .filter(Boolean)
    .map((tag) => ({ tag, version: parseVersion(tag) }))
    .filter((entry) => entry.version)
    .sort((left, right) => compareVersions(right.version, left.version));

  const shouldReuse = eventName !== "workflow_dispatch" || runAttempt > 1;
  if (shouldReuse) {
    for (const entry of tags) {
      const taggedCommit = git(["rev-parse", entry.tag + "^{commit}"]);
      if (isAncestor(sourceSha, taggedCommit)) {
        await writeOutputs({
          version: entry.version.join("."),
          tag: entry.tag,
          release_commit: taggedCommit,
          reused: "true"
        });
        return;
      }
    }
  }

  git(["checkout", "--detach", mainCommit]);

  const packagePath = path.join(ROOT, "package.json");
  const packageJson = JSON.parse(await readFile(packagePath, "utf8"));
  const currentVersion = parseVersion("v" + packageJson.version);
  if (!currentVersion) {
    throw new Error("package.json on main must contain a stable semantic version.");
  }

  const latestTag = tags[0] || null;
  const version = latestTag ? bumpVersion(latestTag.version, bumpKind) : packageJson.version;
  packageJson.version = version;
  await writeFile(packagePath, JSON.stringify(packageJson, null, 2) + "\n", "utf8");
  git(["add", "package.json"]);

  const tree = git(["write-tree"]);
  const parents = [];
  if (latestTag) {
    parents.push(git(["rev-parse", latestTag.tag + "^{commit}"]));
  }
  parents.push(mainCommit);

  const commitArgs = [
    "-c", "user.name=github-actions[bot]",
    "-c", "user.email=41898282+github-actions[bot]@users.noreply.github.com",
    "commit-tree",
    tree
  ];
  for (const parent of [...new Set(parents)]) {
    commitArgs.push("-p", parent);
  }
  commitArgs.push("-m", "chore(release): v" + version);

  const releaseCommit = git(commitArgs);
  const tag = "v" + version;
  const annotation = [
    "Agent Skills " + tag,
    "",
    "Source-Commit: " + sourceSha,
    "Main-Commit: " + mainCommit
  ].join("\n");

  git(["tag", "-a", tag, releaseCommit, "-m", annotation]);
  git(["push", "origin", "refs/tags/" + tag + ":refs/tags/" + tag]);

  await writeOutputs({
    version,
    tag,
    release_commit: releaseCommit,
    reused: "false"
  });
}

main().catch((error) => {
  console.error("[prepare-release] " + error.message);
  process.exitCode = 1;
});
