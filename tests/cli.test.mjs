import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { parseSkillDependencies } from "../bin/skill-dependencies.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CLI = path.join(ROOT, "bin", "agent-skills.mjs");

function runCli(args, cwd = ROOT) {
  return spawnSync(process.execPath, [CLI, ...args], {
    cwd,
    encoding: "utf8"
  });
}


test("dependency parser accepts Ruby YAML.dump block lists without leaking into sibling fields or the next skill", () => {
  const rubyYaml = [
    "skills:",
    "- id: parent-skill",
    "  purpose: Parent skill",
    "  skill_dependencies:",
    "  - first-dependency",
    "  - second-dependency",
    "  dependencies:",
    "  - references/shared.md",
    "  notes: Sibling fields must terminate the skill_dependencies block",
    "- id: next-skill",
    "  purpose: Next skill",
    "  skill_dependencies:\t[third-dependency]",
    "- id: no-dependencies",
    "  purpose: Plain skill"
  ].join("\n");

  const dependencies = parseSkillDependencies(rubyYaml, [
    "parent-skill",
    "next-skill",
    "no-dependencies",
    "first-dependency",
    "second-dependency",
    "third-dependency"
  ].map((id) => ({ id })));

  assert.deepEqual(dependencies.get("parent-skill"), ["first-dependency", "second-dependency"]);
  assert.deepEqual(dependencies.get("next-skill"), ["third-dependency"]);
  assert.deepEqual(dependencies.get("no-dependencies"), []);
});

test("dependency parser continues to accept two-space YAML indentation", () => {
  const yaml = [
    "skills:",
    "  - id: parent-skill",
    "    skill_dependencies:",
    "    # Required implementation skill",
    "      - first-dependency",
    "      - second-dependency",
    "    notes: Sibling field after block list",
    "  - id: next-skill"
  ].join("\n");

  const dependencies = parseSkillDependencies(yaml, ["parent-skill", "next-skill", "first-dependency", "second-dependency"].map((id) => ({ id })));
  assert.deepEqual(dependencies.get("parent-skill"), ["first-dependency", "second-dependency"]);
  assert.deepEqual(dependencies.get("next-skill"), []);
});

async function withTempDirectory(callback) {
  const directory = await mkdtemp(path.join(os.tmpdir(), "agent-skills-cli-"));
  try {
    await callback(directory);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

test("list reports the installed skill catalog as JSON", async () => {
  const result = runCli(["list", "--json"]);
  assert.equal(result.status, 0, result.stderr);

  const skills = JSON.parse(result.stdout);
  const registry = await readFile(path.join(ROOT, "registry", "skills.yml"), "utf8");
  const registryIds = [...registry.matchAll(/^(?:  )?- id: ["']?([a-z0-9-]+)["']?\s*$/gm)].map(
    (match) => match[1]
  );

  assert.equal(skills.length, registryIds.length);
  assert.deepEqual(skills.map((skill) => skill.id).sort(), registryIds.sort());
  assert.ok(skills.every((skill) => skill.path === "skills/" + skill.id));
});

test("install copies a selected skill package and records a content hash", async () => {
  await withTempDirectory(async (directory) => {
    const target = path.join(directory, "project-skills");
    const result = runCli(["install", "ponytail", "--path", target]);

    assert.equal(result.status, 0, result.stderr);
    const copied = await readFile(path.join(target, "ponytail", "SKILL.md"), "utf8");
    assert.match(copied, /^---\r?\nname: ponytail/m);

    const manifest = JSON.parse(
      await readFile(path.join(target, ".agent-skills-manifest.json"), "utf8")
    );
    assert.match(manifest.skills.ponytail.contentHash, /^[0-9a-f]{64}$/);
    assert.equal(manifest.package, "@thanhnguyxn/agent-skills");
  });
});

test("update preserves local edits unless --force is supplied", async () => {
  await withTempDirectory(async (directory) => {
    const target = path.join(directory, "project-skills");
    const install = runCli(["install", "ponytail", "--path", target]);
    assert.equal(install.status, 0, install.stderr);

    const skillFile = path.join(target, "ponytail", "SKILL.md");
    const original = await readFile(skillFile, "utf8");
    await writeFile(skillFile, original + "\n<!-- local edit -->\n", "utf8");

    const safeUpdate = runCli(["update", "--path", target]);
    assert.equal(safeUpdate.status, 0, safeUpdate.stderr);
    assert.match(await readFile(skillFile, "utf8"), /local edit/);
    assert.match(safeUpdate.stdout, /Skipped ponytail/);

    const forcedUpdate = runCli(["update", "--path", target, "--force"]);
    assert.equal(forcedUpdate.status, 0, forcedUpdate.stderr);
    assert.doesNotMatch(await readFile(skillFile, "utf8"), /local edit/);
  });
});

test("Claude install and update apply host metadata without changing portable skills", async () => {
  await withTempDirectory(async (directory) => {
    const claude = path.join(directory, ".claude", "skills");
    const portable = path.join(directory, ".agents", "skills");
    for (const target of [claude, portable]) {
      const install = runCli(["install", "architect", "grill-with-docs", "ponytail", "--path", target]);
      assert.equal(install.status, 0, install.stderr);
    }
    for (const id of ["architect", "grill-with-docs"]) {
      assert.match(await readFile(path.join(claude, id, "SKILL.md"), "utf8"), /^disable-model-invocation: true$/m);
      assert.doesNotMatch(await readFile(path.join(portable, id, "SKILL.md"), "utf8"), /^disable-model-invocation:/m);
      assert.match(await readFile(path.join(portable, id, "agents/openai.yaml"), "utf8"), /allow_implicit_invocation: false/);
    }
    assert.match(await readFile(path.join(claude, "ponytail", "SKILL.md"), "utf8"), /^argument-hint: "\[lite\|full\|ultra\|off\]"$/m);
    const update = runCli(["update", "architect", "--path", claude]);
    assert.equal(update.status, 0, update.stderr);
    assert.match(update.stdout, /Updated architect/);
    const frontmatter = await readFile(path.join(claude, "architect", "SKILL.md"), "utf8");
    assert.equal([...frontmatter.matchAll(/^disable-model-invocation:/gm)].length, 1);
  });
});

test("install includes catalog-declared skill dependencies", async () => {
  await withTempDirectory(async (directory) => {
    const target = path.join(directory, "project-skills");
    const result = runCli(["install", "grill-with-docs", "--path", target]);

    assert.equal(result.status, 0, result.stderr);
    const manifest = JSON.parse(
      await readFile(path.join(target, ".agent-skills-manifest.json"), "utf8")
    );

    assert.ok(manifest.skills["grill-with-docs"]);
    assert.ok(manifest.skills.grilling);
    assert.ok(manifest.skills["domain-modeling"]);
    assert.match(result.stdout, /required skill dependencies/);
  });
});

test("update restores a newly required dependency when it is missing from the manifest", async () => {
  await withTempDirectory(async (directory) => {
    const target = path.join(directory, "project-skills");
    const install = runCli(["install", "grill-with-docs", "--path", target]);
    assert.equal(install.status, 0, install.stderr);

    const manifestPath = path.join(target, ".agent-skills-manifest.json");
    const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
    delete manifest.skills.grilling;
    await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + "\n", "utf8");
    await rm(path.join(target, "grilling"), { recursive: true, force: true });

    const update = runCli(["update", "--path", target]);
    assert.equal(update.status, 0, update.stderr);
    assert.ok(await readFile(path.join(target, "grilling", "SKILL.md"), "utf8"));
    const updatedManifest = JSON.parse(await readFile(manifestPath, "utf8"));
    assert.ok(updatedManifest.skills.grilling);
  });
});

test("install preserves an existing unmanaged skill directory by default", async () => {
  await withTempDirectory(async (directory) => {
    const target = path.join(directory, "project-skills");
    const existing = path.join(target, "ponytail");
    await mkdir(existing, { recursive: true });
    await writeFile(path.join(existing, "local.txt"), "keep this file", "utf8");

    const result = runCli(["install", "ponytail", "--path", target]);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(await readFile(path.join(existing, "local.txt"), "utf8"), "keep this file");
    assert.match(result.stdout, /Skipped ponytail/);
  });
});

test("unknown skill names fail with a useful error", async () => {
  const result = runCli(["install", "../outside"]);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Unknown skill/);
});
