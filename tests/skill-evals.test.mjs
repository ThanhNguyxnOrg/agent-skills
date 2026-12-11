import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { evaluateFixture, loadSuites, scoreAssertions } from "../scripts/run-skill-evals.mjs";

test("the four marketing suites include all 43 current fixtures and skill references", () => {
  const suites = loadSuites();
  assert.deepEqual(suites.map(({ skill_name }) => skill_name), ["copywriting", "cro", "customer-research", "seo-audit"]);
  assert.equal(suites.reduce((total, suite) => total + suite.evals.length, 0), 43);
  assert.ok(suites.every((suite) => suite.context[0].path === "SKILL.md" && suite.context.length > 1));
});

test("the answer sees the skill and prompt; only the grader sees expected assertions", () => {
  const suite = { context: [{ path: "SKILL.md", body: "skill instructions" }] };
  const fixture = { prompt: "user input", expected_output: "expected output", assertions: ["criterion one", "criterion two"] };
  const calls = [];
  const results = evaluateFixture(suite, fixture, (prompt) => {
    calls.push(prompt);
    return calls.length === 1 ? "generated answer" : "[true, false]";
  });
  assert.match(calls[0], /skill instructions/);
  assert.match(calls[0], /user input/);
  assert.doesNotMatch(calls[0], /criterion|expected output/);
  assert.match(calls[1], /generated answer/);
  assert.match(calls[1], /criterion one/);
  assert.deepEqual(results, [true, false]);
  assert.throws(() => scoreAssertions('["true"]', 1), /one boolean/);
  assert.throws(() => scoreAssertions("[true]", 2), /one boolean/);
});

test("evals skip successfully for each missing runtime secret", () => {
  const runner = fileURLToPath(new URL("../scripts/run-skill-evals.mjs", import.meta.url));
  const env = { ...process.env, ANTHROPIC_API_KEY: "", OPENAI_API_KEY: "" };
  for (const [runtime, secret] of [["claude", "ANTHROPIC_API_KEY"], ["codex", "OPENAI_API_KEY"]]) {
    const result = spawnSync(process.execPath, [runner, runtime], { env, encoding: "utf8" });
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, new RegExp("::notice::.*" + secret));
  }
});
