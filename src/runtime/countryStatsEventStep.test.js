// Run: node --test src/runtime/countryStatsEventStep.test.js
// One event's figure moves a polity's GDP by at most a step, not tenfold.
import test from "node:test";
import assert from "node:assert/strict";

import { COUNTRY_STATS_EVENT_RESCALE_LIMIT, COUNTRY_STATS_EVENT_STEP_LIMIT, mergeCountryStatPatch } from "./countryStats.js";

const base = {
  territorialComponents: [
    { geography: "Mainland", group: "core", population: 9_700_000, gdpPerCapita: 40_000 },
    { geography: "Island", group: "overseas/dependent", population: 300_000, gdpPerCapita: 20_000 },
  ],
};
const eventLimits = { maxAggregateRescale: COUNTRY_STATS_EVENT_RESCALE_LIMIT, maxAggregateStep: COUNTRY_STATS_EVENT_STEP_LIMIT };
const gdpBefore = mergeCountryStatPatch(base, {}).economy.gdp;
const gdpAfter = (factor, options = eventLimits) => mergeCountryStatPatch(base, { economy: { gdp: gdpBefore * factor } }, options).economy.gdp / gdpBefore;
const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-6, `${actual} ≠ ${expected}`);

test("the step is far smaller than the misread limit", () => {
  assert.ok(COUNTRY_STATS_EVENT_STEP_LIMIT > 1 && COUNTRY_STATS_EVENT_STEP_LIMIT <= 1.5);
});

test("an event's GDP figure is held to one step up or down", () => {
  near(gdpAfter(3), COUNTRY_STATS_EVENT_STEP_LIMIT);
  near(gdpAfter(0.5), 1 / COUNTRY_STATS_EVENT_STEP_LIMIT);
  near(gdpAfter(1.1), 1.1);
});

test("a figure beyond the misread limit is still ignored", () => {
  near(gdpAfter(20), 1);
  near(gdpAfter(0.01), 1);
});

test("exact corrections, which pass no limits, are taken as written", () => {
  near(gdpAfter(3, {}), 3);
});

test("GDP per head is held to the same step", () => {
  const before = mergeCountryStatPatch(base, {}).economy.gdpPerCapita;
  const after = mergeCountryStatPatch(base, { economy: { gdpPerCapita: before * 4 } }, eventLimits).economy.gdpPerCapita;
  near(after / before, COUNTRY_STATS_EVENT_STEP_LIMIT);
});
