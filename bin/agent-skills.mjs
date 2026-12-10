#!/usr/bin/env node

import { createHash, randomUUID } from "node:crypto";
import {
  cp,
  lstat,
  mkdir,
  readFile,
  readdir,
  rename,
  rm,
  writeFile
} from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PACKAGE_NAME = "@thanhnguyxn/agent-skills";
const PACKAGE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SKILLS_ROOT = path.join(PACKAGE_ROOT, "skills");
const PACKAGE_VERSION = JSON.parse(
  await readFile(path.join(PACKAGE_ROOT, "package.json"), "utf8")
).version;
const MANIFEST_NAME = ".agent-skills-manifest.json";

const HELP = [
  "Agent Skills — curated skill collection",
  "",
  "Usage:",
  "  agent-skills list [--json]",
  "  agent-skills install <skill...> [--path <dir>] [--global] [--force] [--dry-run]",
  "  agent-skills install --all [--path <dir>] [--global] [--force] [--dry-run]",
  "  agent-skills update [<skill...>] [--path <dir>] [--global] [--force] [--dry-run]",
  "  agent-skills --version",
  "",
  "Commands:",
  "  list       List the skills contained in this release.",
  "  install    Install selected skills. Use --all to install the full catalog.",
  "  update     Refresh skills previously installed by this CLI.",
  "",
  "Options:",
  "  --path     Explicit skill directory. Relative paths use the current directory.",
  "  --global   Use ~/.agents/skills instead of the project-local .agents/skills.",
  "  --force    Replace existing directories, including locally modified managed skills.",
  "  --dry-run  Show planned operations without writing files.",
  "  --json     Print list output as JSON.",
  "",
  "Examples:",
  "  npx --yes " + PACKAGE_NAME + "@latest list",
  "  npx --yes " + PACKAGE_NAME + "@latest install ponytail test-driven-development",
  "  npx --yes " + PACKAGE_NAME + "@latest install --all",
  "  npx --yes " + PACKAGE_NAME + "@latest update",
  "  npx --yes " + PACKAGE_NAME + "@latest install ponytail --path .claude/skills",
  "",
  "The default project directory is .agents/skills. Existing local edits are",
  "preserved unless --force is supplied. The test-engineer persona is stored",
  "separately under agents/ and is not installed as a SKILL.md package."
].join("\n");

function parseOptions(tokens) {
  const options = {
    positional: [],
    all: false,
    global: false,
    force: false,
    dryRun: false,
    json: false,
    path: null
  };

  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index];

    if (token === "--all") {
      options.all = true;
    } else if (token === "--global") {
      options.global = true;
    } else if (token === "--force") {
      options.force = true;
    } else if (token === "--dry-run") {
      options.dryRun = true;
    } else if (token === "--json") {
      options.json = true;
    } else if (token === "--path") {
      const value = tokens[index + 1];
      if (!value || value.startsWith("--")) {
        throw new Error("--path requires a directory.");
      }
      options.path = value;
      index += 1;
    } else if (token.startsWith("--path=")) {
      options.path = token.slice("--path=".length);
      if (!options.path) {
        throw new Error("--path requires a directory.");
      }
    } else if (token.startsWith("--")) {
      throw new Error("Unknown option: " + token);
    } else {
      options.positional.push(token);
    }
  }

  if (options.path && options.global) {
    throw new Error("Use either --path or --global, not both.");
  }

  return options;
}

async function discoverSkills() {
  const entries = await readdir(SKILLS_ROOT, { withFileTypes: true });
  const skills = [];

  for (const entry of entries) {
    if (!entry.isDirectory()) {
      continue;
    }

    const skillFile = path.join(SKILLS_ROOT, entry.name, "SKILL.md");
    let content;

    try {
      content = await readFile(skillFile, "utf8");
    } catch (error) {
      if (error && error.code === "ENOENT") {
        continue;
      }
      throw error;
    }

    const frontmatter = content.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
    if (!frontmatter) {
      throw new Error("Skill " + entry.name + " has no YAML frontmatter.");
    }

    const lines = frontmatter[1].split(/\r?\n/);
    const nameLine = lines.find((line) => /^name:\s*/.test(line));
    const name = nameLine
      ? nameLine.replace(/^name:\s*/, "").trim().replace(/^["']|["']$/g, "")
      : "";

    if (name !== entry.name) {
      throw new Error("Skill directory/name mismatch at skills/" + entry.name + ".");
    }

    const descriptionIndex = lines.findIndex((line) => /^description:\s*/.test(line));
    const descriptionParts = [];

    if (descriptionIndex >= 0) {
      const first = lines[descriptionIndex].replace(/^description:\s*/, "").trim();
      if (first && !/^[>|][+-]?$/.test(first)) {
        descriptionParts.push(first.replace(/^["']|["']$/g, ""));
      }

      for (let index = descriptionIndex + 1; index < lines.length; index += 1) {
        const line = lines[index];
        if (line && !/^\s/.test(line)) {
          break;
        }
        const part = line.trim();
        if (part && !/^[>|]$/.test(part)) {
          descriptionParts.push(part);
        }
      }
    }

    skills.push({
      id: entry.name,
      path: "skills/" + entry.name,
      description: descriptionParts.join(" ").replace(/\s+/g, " ").trim()
    });
  }

  return skills.sort((left, right) => left.id.localeCompare(right.id));
}

function resolveTargetRoot(options) {
  if (options.path) {
    return path.resolve(process.cwd(), options.path);
  }
  if (options.global) {
    return path.join(homedir(), ".agents", "skills");
  }
  return path.resolve(process.cwd(), ".agents", "skills");
}

function isWithin(candidate, directory) {
  return candidate === directory || candidate.startsWith(directory + path.sep);
}

function assertSafeDestination(sourceDirectory, destinationDirectory) {
  if (
    isWithin(destinationDirectory, sourceDirectory) ||
    isWithin(sourceDirectory, destinationDirectory)
  ) {
    throw new Error(
      "The destination overlaps the package's own skills directory. Choose a separate --path."
    );
  }
}

async function pathExists(target) {
  try {
    await lstat(target);
    return true;
  } catch (error) {
    if (error && error.code === "ENOENT") {
      return false;
    }
    throw error;
  }
}

async function hashDirectory(directory) {
  const hash = createHash("sha256");

  async function visit(current, relative) {
    const entries = await readdir(current, { withFileTypes: true });
    entries.sort((left, right) => left.name.localeCompare(right.name));

    for (const entry of entries) {
      const absolute = path.join(current, entry.name);
      const childRelative = relative ? relative + "/" + entry.name : entry.name;
      const details = await lstat(absolute);

      if (details.isSymbolicLink()) {
        throw new Error("Symbolic links are not supported in managed skill folders: " + childRelative);
      }

      if (details.isDirectory()) {
        await visit(absolute, childRelative);
      } else if (details.isFile()) {
        hash.update(childRelative + "\0");
        hash.update(await readFile(absolute));
      } else {
        throw new Error("Unsupported file type in managed skill folder: " + childRelative);
      }
    }
  }

  await visit(directory, "");
  return hash.digest("hex");
}

async function readManifest(targetRoot) {
  const manifestPath = path.join(targetRoot, MANIFEST_NAME);
  if (!(await pathExists(manifestPath))) {
    return { schemaVersion: 1, package: PACKAGE_NAME, version: null, skills: {} };
  }

  let manifest;
  try {
    manifest = JSON.parse(await readFile(manifestPath, "utf8"));
  } catch {
    throw new Error("The installation manifest is invalid: " + manifestPath);
  }

  if (
    manifest.schemaVersion !== 1 ||
    manifest.package !== PACKAGE_NAME ||
    !manifest.skills ||
    typeof manifest.skills !== "object" ||
    Array.isArray(manifest.skills)
  ) {
    throw new Error("The installation manifest is not recognized: " + manifestPath);
  }

  return manifest;
}

async function writeManifest(targetRoot, manifest) {
  await mkdir(targetRoot, { recursive: true });
  const target = path.join(targetRoot, MANIFEST_NAME);
  const temporary = target + ".tmp-" + randomUUID();
  await writeFile(temporary, JSON.stringify(manifest, null, 2) + "\n", "utf8");
  await rename(temporary, target);
}

async function loadSkillDependencies(catalog) {
  const registry = await readFile(path.join(PACKAGE_ROOT, "registry", "skills.yml"), "utf8");
  const knownSkills = new Set(catalog.map((skill) => skill.id));
  const dependencies = new Map();

  for (const section of registry.split(/^(?:  )?- id: /m).slice(1)) {
    const id = section.split(/\r?\n/, 1)[0].trim().replace(/^["']|["']$/g, "");
    if (!id || !knownSkills.has(id)) {
      continue;
    }

    const declaration = section.match(/^( +)skill_dependencies:\s*(.*)$/m);
    if (!declaration) {
      dependencies.set(id, []);
      continue;
    }

    const keyIndent = declaration[1].length;
    const value = declaration[2].trim();
    let dependencyIds = [];

    if (value.startsWith("[") && value.endsWith("]")) {
      dependencyIds = value
        .slice(1, -1)
        .split(",")
        .map((item) => item.trim().replace(/^["']|["']$/g, ""))
        .filter(Boolean);
    } else if (value === "") {
      const tailLines = section
        .slice(declaration.index + declaration[0].length)
        .split(/\r?\n/)
        .slice(1);
      for (const line of tailLines) {
        if (!line.trim()) {
          continue;
        }
        const itemMatch = line.match(/^( *)- (.+?)\s*$/);
        if (itemMatch && itemMatch[1].length >= keyIndent) {
          dependencyIds.push(itemMatch[2].trim().replace(/^["']|["']$/g, ""));
          continue;
        }
        const indent = line.match(/^( *)/)[1].length;
        if (indent <= keyIndent) {
          break;
        }
      }
    } else {
      throw new Error("Unsupported skill_dependencies format for " + id + ".");
    }

    for (const dependencyId of dependencyIds) {
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(dependencyId) || !knownSkills.has(dependencyId)) {
        throw new Error("Unknown skill dependency " + dependencyId + " declared by " + id + ".");
      }
    }

    dependencies.set(id, dependencyIds);
  }

  return dependencies;
}

function resolveSkillDependencies(requestedIds, dependencyMap) {
  const ordered = [];
  const visiting = new Set();
  const visited = new Set();

  function visit(id) {
    if (visited.has(id)) {
      return;
    }
    if (visiting.has(id)) {
      throw new Error("Circular skill dependency detected at " + id + ".");
    }

    visiting.add(id);
    for (const dependencyId of dependencyMap.get(id) || []) {
      visit(dependencyId);
    }
    visiting.delete(id);
    visited.add(id);
    ordered.push(id);
  }

  for (const id of requestedIds) {
    visit(id);
  }
  return ordered;
}

function validateSelectedSkills(ids, catalog) {
  const available = new Set(catalog.map((skill) => skill.id));
  for (const id of ids) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || !available.has(id)) {
      throw new Error("Unknown skill: " + id + ". Run 'agent-skills list' to see available skills.");
    }
  }
}

async function replaceSkill(sourceDirectory, destinationDirectory) {
  await hashDirectory(sourceDirectory);
  await mkdir(path.dirname(destinationDirectory), { recursive: true });

  const suffix = randomUUID();
  const staged = destinationDirectory + ".staged-" + suffix;
  const backup = destinationDirectory + ".backup-" + suffix;
  const hadDestination = await pathExists(destinationDirectory);

  try {
    await cp(sourceDirectory, staged, { recursive: true });
    const contentHash = await hashDirectory(staged);

    if (hadDestination) {
      await rename(destinationDirectory, backup);
    }

    try {
      await rename(staged, destinationDirectory);
    } catch (error) {
      if (hadDestination) {
        await rename(backup, destinationDirectory);
      }
      throw error;
    }

    if (hadDestination) {
      await rm(backup, { recursive: true, force: true });
    }

    return contentHash;
  } finally {
    await rm(staged, { recursive: true, force: true });
  }
}

async function installCommand(options, catalog) {
  if (options.json) {
    throw new Error("--json is only available with the list command.");
  }
  if (options.all && options.positional.length > 0) {
    throw new Error("Choose either --all or explicit skill names, not both.");
  }

  const requestedIds = options.all ? catalog.map((skill) => skill.id) : options.positional;
  if (requestedIds.length === 0) {
    throw new Error("Select one or more skills, or use --all.");
  }
  validateSelectedSkills(requestedIds, catalog);

  const dependencyMap = await loadSkillDependencies(catalog);
  const ids = resolveSkillDependencies(requestedIds, dependencyMap);
  const requestedSet = new Set(requestedIds);
  const automaticDependencies = ids.filter((id) => !requestedSet.has(id));
  if (automaticDependencies.length > 0) {
    console.log("Also installing required skill dependencies: " + automaticDependencies.join(", "));
  }

  const targetRoot = resolveTargetRoot(options);
  const manifest = await readManifest(targetRoot);
  const nextManifest = {
    ...manifest,
    schemaVersion: 1,
    package: PACKAGE_NAME,
    version: PACKAGE_VERSION,
    skills: { ...manifest.skills }
  };
  let changed = 0;
  let skipped = 0;

  for (const id of ids) {
    const source = path.join(SKILLS_ROOT, id);
    const destination = path.join(targetRoot, id);
    assertSafeDestination(source, destination);

    const exists = await pathExists(destination);
    let managedAndUnmodified = false;

    if (exists && manifest.skills[id]) {
      managedAndUnmodified =
        (await hashDirectory(destination)) === manifest.skills[id].contentHash;
    }

    if (exists && !managedAndUnmodified && !options.force) {
      console.log("Skipped " + id + ": destination exists and is not an unchanged managed copy.");
      console.log("  Review it manually or pass --force to replace it.");
      skipped += 1;
      continue;
    }

    if (options.dryRun) {
      console.log((exists ? "Would update " : "Would install ") + id + " -> " + destination);
      changed += 1;
      continue;
    }

    const contentHash = await replaceSkill(source, destination);
    nextManifest.skills[id] = { contentHash, packageVersion: PACKAGE_VERSION };
    console.log((exists ? "Updated " : "Installed ") + id + " -> " + destination);
    changed += 1;
  }

  if (!options.dryRun && changed > 0) {
    await writeManifest(targetRoot, nextManifest);
  }

  console.log(
    (options.dryRun ? "Planned " : "Finished: ") +
    changed + " operation(s), " + skipped + " skipped. Package " + PACKAGE_VERSION + "."
  );
}

async function updateCommand(options, catalog) {
  if (options.json) {
    throw new Error("--json is only available with the list command.");
  }
  if (options.all && options.positional.length > 0) {
    throw new Error("Choose either --all or explicit skill names, not both.");
  }

  const targetRoot = resolveTargetRoot(options);
  const manifest = await readManifest(targetRoot);
  const managedIds = Object.keys(manifest.skills).sort();

  if (managedIds.length === 0) {
    throw new Error("No managed skills were found. Run 'agent-skills install' first.");
  }

  const requestedIds = options.positional.length > 0 ? options.positional : managedIds;
  validateSelectedSkills(requestedIds, catalog);

  for (const id of requestedIds) {
    if (!manifest.skills[id]) {
      throw new Error(
        id + " is not managed by this installation. Use 'agent-skills install " + id + "' first."
      );
    }
  }

  const dependencyMap = await loadSkillDependencies(catalog);
  const ids = resolveSkillDependencies(requestedIds, dependencyMap);
  const nextManifest = { ...manifest, version: PACKAGE_VERSION, skills: { ...manifest.skills } };
  let changed = 0;
  let skipped = 0;

  for (const id of ids) {
    const source = path.join(SKILLS_ROOT, id);
    const destination = path.join(targetRoot, id);
    assertSafeDestination(source, destination);

    const exists = await pathExists(destination);
    const currentHash = exists ? await hashDirectory(destination) : null;
    const managedEntry = manifest.skills[id];
    const locallyModified = exists && (!managedEntry || currentHash !== managedEntry.contentHash);

    if (locallyModified && !options.force) {
      console.log("Skipped " + id + ": local files differ from the last managed copy.");
      console.log("  Review the diff or pass --force to replace local changes.");
      skipped += 1;
      continue;
    }

    if (options.dryRun) {
      console.log((exists ? "Would update " : "Would restore ") + id + " -> " + destination);
      changed += 1;
      continue;
    }

    const contentHash = await replaceSkill(source, destination);
    nextManifest.skills[id] = { contentHash, packageVersion: PACKAGE_VERSION };
    console.log((exists ? "Updated " : "Restored ") + id + " -> " + destination);
    changed += 1;
  }

  if (!options.dryRun && changed > 0) {
    await writeManifest(targetRoot, nextManifest);
  }

  console.log(
    (options.dryRun ? "Planned " : "Finished: ") +
    changed + " operation(s), " + skipped + " skipped. Package " + PACKAGE_VERSION + "."
  );
}

async function main() {
  const args = process.argv.slice(2);
  const command = args[0];

  if (!command || command === "--help" || command === "-h" || command === "help") {
    console.log(HELP);
    return;
  }

  if (command === "--version" || command === "-v" || command === "version") {
    console.log(PACKAGE_VERSION);
    return;
  }

  const options = parseOptions(args.slice(1));
  const catalog = await discoverSkills();

  if (command === "list") {
    if (
      options.positional.length > 0 ||
      options.all ||
      options.global ||
      options.path ||
      options.force ||
      options.dryRun
    ) {
      throw new Error("The list command accepts only the optional --json flag.");
    }
    if (options.json) {
      console.log(JSON.stringify(catalog, null, 2));
      return;
    }

    console.log("Agent Skills " + PACKAGE_VERSION + " — " + catalog.length + " skills\n");
    for (const skill of catalog) {
      console.log("  " + skill.id);
      if (skill.description) {
        console.log("    " + skill.description);
      }
    }
    return;
  }

  if (command === "install") {
    await installCommand(options, catalog);
    return;
  }
  if (command === "update") {
    await updateCommand(options, catalog);
    return;
  }

  throw new Error("Unknown command: " + command + "\n\n" + HELP);
}

main().catch((error) => {
  console.error("[agent-skills] " + error.message);
  process.exitCode = 1;
});
