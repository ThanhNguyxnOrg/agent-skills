import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtemp, readFile, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const packageJson = JSON.parse(await readFile(path.join(ROOT, "package.json"), "utf8"));
const skillsRoot = path.join(ROOT, "skills");
const skillDirectories = (await readdir(skillsRoot, { withFileTypes: true }))
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();
const registry = await readFile(path.join(ROOT, "registry", "skills.yml"), "utf8");
const registryIds = [...registry.matchAll(/^(?:  )?- id: ["']?([a-z0-9-]+)["']?\s*$/gm)]
  .map((match) => match[1])
  .sort();

assert.deepEqual(skillDirectories, registryIds, "Skill folders and registry IDs must agree.");

const temporaryDirectory = await mkdtemp(path.join(tmpdir(), "agent-skills-package-"));

try {
  // Inspect the actual archive instead of npm's version-dependent --json shape.
  const packOutput = execFileSync("npm", ["pack", "--pack-destination", temporaryDirectory], {
    cwd: ROOT,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"]
  }).trim();
  const archiveName = packOutput.split(/\r?\n/).at(-1);

  assert.ok(archiveName, "npm pack did not report the generated archive.");
  assert.equal(path.basename(archiveName), archiveName, "npm pack returned an unexpected archive path.");

  const archivePath = path.join(temporaryDirectory, archiveName);
  const archiveEntries = execFileSync("tar", ["-tzf", archivePath], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"]
  }).trim().split(/\r?\n/);

  const files = new Set(
    archiveEntries
      .filter(Boolean)
      .map((entry) => entry.replace(/^package\//, ""))
  );

  for (const id of skillDirectories) {
    assert.ok(
      files.has("skills/" + id + "/SKILL.md"),
      "Package is missing skills/" + id + "/SKILL.md"
    );
  }

  for (const required of [
    "bin/agent-skills.mjs",
    "bin/skill-dependencies.mjs",
    "registry/skills.yml",
    "registry/sources.yml",
    "registry/compatibility.yml",
    "registry/personas.yml",
    "licenses/THIRD-PARTY-MIT.txt",
    "docs/catalog-guide.md",
    "docs/workflows.md",
    "docs/optional-extensions.md",
    "docs/agents.md",
    "agents/test-engineer.md"
  ]) {
    assert.ok(files.has(required), "Package is missing " + required);
  }

  assert.equal(packageJson.bin["agent-skills"], "./bin/agent-skills.mjs");
  assert.ok(packageJson.files.includes("skills/"));
  console.log(
    "npm package verified: " + skillDirectories.length + " skill packages, " +
    files.size + " files in " + archiveName + "."
  );
} finally {
  await rm(temporaryDirectory, { recursive: true, force: true });
}
