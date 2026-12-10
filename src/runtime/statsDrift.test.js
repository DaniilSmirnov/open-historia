// Run: node --test src/runtime/statsDrift.test.js
// A country's figures move with the days a skip covers, not only when a story names one.
import test from "node:test";
import assert from "node:assert/strict";

import { mergeCountryStatPatch } from "./countryStats.js";
import { STATS_DRIFT_POPULATION_GROWTH, statsDriftPatch, withStatsDrift } from "./statsDrift.js";

const YUGO = "Королевство Югославия";
const sheet = (gdpGrowth = 2.5) => mergeCountryStatPatch({}, {
  territorialComponents: [
    { geography: "Serbia", group: "core", population: 4_000_000, gdpPerCapita: 2_000 },
    { geography: "Croatia", group: "core", population: 3_000_000, gdpPerCapita: 3_000 },
  ],
  economy: { gdpGrowth, inflation: 5 },
});
const patch = (world, name, value) => {
  world.countryStats[name] = mergeCountryStatPatch(world.countryStats[name], value);
  return world.countryStats[name];
};

test("a year moves GDP by its growth rate and the people by the natural rate", () => {
  const before = sheet(2.5);
  const world = { countryStats: { [YUGO]: before }, wars: [] };
  const after = withStatsDrift(world, { fromDate: "1920-01-01", toDate: "1921-01-01", patch }).countryStats[YUGO];
  const years = 366 / 365.25;
  assert.ok(Math.abs(after.economy.gdp / before.economy.gdp - 1.025 ** years) < 1e-4);
  assert.ok(Math.abs(after.population.total / before.population.total - (1 + STATS_DRIFT_POPULATION_GROWTH / 100) ** years) < 1e-4);
  assert.ok(after.economy.gdpPerCapita > before.economy.gdpPerCapita, "GDP grew faster than the people, so each has more");
  assert.equal(after.economy.gdpGrowth, 2.5);
  assert.equal(world.countryStats[YUGO], before, "the input world is not mutated");
});

test("a shrinking economy shrinks, and a country at war gains no people", () => {
  const world = {
    countryStats: { [YUGO]: sheet(-4) },
    wars: [{ status: "active", sideA: [YUGO], sideB: ["Austrian Empire"] }],
  };
  const before = world.countryStats[YUGO];
  const after = withStatsDrift(world, { fromDate: "1920-01-01", toDate: "1920-07-01", patch }).countryStats[YUGO];
  assert.ok(after.economy.gdp < before.economy.gdp);
  assert.equal(after.population.total, before.population.total);
});

test("a country an event of the skip gave new figures is left as the story wrote it", () => {
  const world = { countryStats: { [YUGO]: sheet(), Romania: sheet() }, wars: [] };
  const events = [{ impacts: { polityChanges: [{ code: YUGO, stats: { economy: { gdp: 1 } } }] } }];
  const after = withStatsDrift(world, { fromDate: "1920-01-01", toDate: "1920-02-01", patch, events });
  assert.equal(after.countryStats[YUGO], world.countryStats[YUGO]);
  assert.notEqual(after.countryStats.Romania, world.countryStats.Romania);
});

test("no day passed, or nothing to move, leaves the world as it is", () => {
  const world = { countryStats: { [YUGO]: sheet() }, wars: [] };
  assert.equal(withStatsDrift(world, { fromDate: "1920-01-01", toDate: "1920-01-01", patch }), world);
  assert.equal(statsDriftPatch({ capital: "Belgrade" }, 30), null);
});
