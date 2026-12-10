/**
 * Parse skill-to-skill dependencies from the curated YAML registry.
 *
 * Ruby's YAML.dump emits sequence items with zero indentation ("- id:"),
 * while hand-authored YAML commonly uses two-space indentation ("  - id:").
 * Keep the parser bounded to each skill block so dependencies never bleed
 * into the following registry entry.
 */
export function parseSkillDependencies(registry, catalog) {
  if (typeof registry !== "string") {
    throw new TypeError("Skill registry must be a string.");
  }
  if (!Array.isArray(catalog)) {
    throw new TypeError("Skill catalog must be an array.");
  }

  const knownSkills = new Set(catalog.map((skill) => skill.id));
  const dependencies = new Map();

  for (const section of registry.split(/^(?:  )?- id: /m).slice(1)) {
    const id = section.split(/\r?\n/, 1)[0].trim().replace(/^["']|["']$/g, "");
    if (!id || !knownSkills.has(id)) {
      continue;
    }

    const declaration = section.match(/^( +)skill_dependencies:[ \t]*(.*)$/m);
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
        if (!line.trim() || /^\s*#/.test(line)) {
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
