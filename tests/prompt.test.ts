import { test } from "node:test";
import assert from "node:assert/strict";
import { buildPrimaryPrompt, buildFallbackPrompt, nightStartSeconds, formatClock } from "../src/lib/prompt.ts";

test("consigne principale avec élément", () => {
  const p = buildPrimaryPrompt({ action: "climbs the tree.", elfSource: "element" });
  assert.match(p, /^Take @Image1 as the start frame\./);
  assert.match(p, /The small Christmas elf doll @Element1 comes to life and climbs the tree\./);
  assert.match(p, /No people, no text\.$/);
});

test("consigne principale sans élément : lutin décrit", () => {
  const p = buildPrimaryPrompt({ action: "eats cookies", elfSource: "described", elfDescription: "felt elf in green" });
  assert.ok(!p.includes("@Element1"));
  assert.match(p, /\(felt elf in green\) comes to life and eats cookies\./);
});

test("consigne de secours sans références", () => {
  const p = buildFallbackPrompt({ action: "eats cookies", elfSource: "element", elfDescription: "felt elf" });
  assert.ok(!p.includes("@Image1"));
  assert.ok(!p.includes("@Element1"));
  assert.match(p, /elf doll \(felt elf\)/);
});

test("heure nocturne entre 02:00 et 04:30", () => {
  for (const seed of ["a", "b", "abc-123", "00000000-0000"]) {
    const s = nightStartSeconds(seed);
    assert.ok(s >= 7200 && s < 16200, `${seed} → ${s}`);
    assert.equal(s, nightStartSeconds(seed));
  }
  assert.equal(formatClock(3 * 3600 + 12 * 60 + 7), "03:12:07");
});
