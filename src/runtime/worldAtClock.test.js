import test from "node:test";
import assert from "node:assert/strict";
import { worldAtClock } from "./worldAtClock.js";

const world = { countryStats: { A: { gdp: 2 } }, units: [{ id: "end" }], battlefields: [{ name: "end" }], wars: [{ id: "w" }] };
const staged = { countryStats: { A: { gdp: 1 } }, units: [{ id: "mid" }] };

test("no clock or no staged world: the saved world is shown as it is", () => {
  assert.equal(worldAtClock(world, { date: "", staged }), world);
  assert.equal(worldAtClock(world, { date: "1914-07-10", staged: null }), world);
});

test("on the clock's date, stats, troops and fronts are those of the staged world", () => {
  const seen = worldAtClock(world, { date: "1914-07-10", staged, battlefields: [{ name: "mid" }] });
  assert.equal(seen.countryStats.A.gdp, 1);
  assert.deepEqual(seen.units, [{ id: "mid" }]);
  assert.deepEqual(seen.battlefields, [{ name: "mid" }]);
  assert.deepEqual(seen.wars, world.wars);
});
