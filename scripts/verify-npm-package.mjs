import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readdir, readFile } from "node:fs/promises";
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
const registryIds = [...registry.matchAll(/^  - id: ([a-z0-9-]+)$/gm)]
  .map((match) => match[1])
  .sort();

assert.deepEqual(skillDirectories, registryIds, "Skill folders and registry IDs must agree.");

const packOutput = JSON.parse(
  execFileSync("npm", ["pack", "--dry-run", "--json"], {
    cwd: ROOT,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"]
  })
);

// npm 11 returns an array; npm 12 returns the single package object directly.
const packages = Array.isArray(packOutput) ? packOutput : [packOutput];
assert.equal(packages.length, 1, "npm pack should describe exactly one package.");
assert.ok(Array.isArray(packages[0]?.files), "npm pack output must contain a files array.");

const files = new Set(packages[0].files.map((entry) => entry.path));
for (const id of skillDirectories) {
  assert.ok(files.has("skills/" + id + "/SKILL.md"), "Package is missing skills/" + id + "/SKILL.md");
}

for (const required of [
  "bin/agent-skills.mjs",
  "registry/skills.yml",
  "registry/sources.yml",
  "registry/compatibility.yml",
  "registry/personas.yml",
  "licenses/THIRD-PARTY-MIT.txt",
  "docs/catalog-guide.md",
  "docs/workflows.md",
  "docs/agents.md",
  "agents/test-engineer.md"
]) {
  assert.ok(files.has(required), "Package is missing " + required);
}

assert.equal(packageJson.bin["agent-skills"], "./bin/agent-skills.mjs");
assert.ok(packageJson.files.includes("skills/"));
console.log("npm package verified: " + skillDirectories.length + " skill packages, " + files.size + " files.");
