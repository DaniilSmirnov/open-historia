/*! Open Historia — a beaten player made to capitulate, and a player's country fallen: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/AI/capitulation.test.js
//
// Needs node_modules: gameState.js reaches assets.js.

import test from "node:test";
import assert from "node:assert/strict";

import { normalizeWorldState } from "../../runtime/gameState.js";
import { hasFallen, latestDefeatOf, normalizeDefeats } from "../../runtime/defeat.js";
import { imposeCapitulations, recordFallenPlayers } from "./capitulation.js";
import { regionHoldingsFromWorld, turnWarAndPeace } from "./warAndPeace.js";

const WAR = { id: "war-1", title: "The Border War", status: "active", sideA: ["Aland"], sideB: ["Borduria"], startedDate: "1914-03-01", lastUpdatedDate: "1914-03-01" };
const regions = (prefix, owner, count, from = 1) => Object.fromEntries(Array.from({ length: count }, (_, index) => [`${prefix}${index + from}`, owner]));
// Aland (ten regions) has taken `taken` of Borduria's ten; Borduria, the player, has taken `back` of Aland's.
const world = ({ taken = 7, back = 0, wars = [WAR] } = {}) => normalizeWorldState({
  customRegions: true,
  regionOwnershipOverrides: {
    ...regions("a", "Aland", 10 - back), ...regions("a", "Borduria", back, 11 - back),
    ...regions("b", "Borduria", 10 - taken), ...regions("b", "Aland", taken, 11 - taken),
  },
  regionSovereigntyOverrides: { ...regions("b", "Borduria", taken, 11 - taken), ...regions("a", "Aland", back, 11 - back) },
  polityOverrides: Object.fromEntries(["Aland", "Borduria"].map((name) => [name, { code: name, name, aliases: [], color: "", note: "" }])),
  countryStats: {
    Aland: { population: { total: 20e6 }, economy: { gdp: 4e11, publicDebt: 50 } },
    Borduria: { population: { total: 20e6 }, economy: { gdp: 2e11, publicDebt: 40 } },
  },
  wars,
});
const war = (state) => state.wars.find((entry) => entry.id === "war-1");
const players = ["Borduria"];

test("a player who has lost most of their land is made to capitulate: the enemy keeps what it holds", () => {
  const before = world({ taken: 7 });
  const after = imposeCapitulations(before, { players, held: regionHoldingsFromWorld(before), date: "1914-10-01", round: 4 });
  assert.equal(war(after).status, "ended");
  // The land taken is ceded to the victor.
  assert.equal(after.regionOwnershipOverrides.b10, "Aland");
  assert.deepEqual(after.regionSovereigntyOverrides, {});
  const treaty = after.peaceTreaties.at(-1);
  assert.deepEqual([treaty.by, treaty.from, treaty.to, treaty.terms.reparations?.payer], ["capitulation", "Aland", "Borduria", "Borduria"]);
  const defeat = latestDefeatOf(after, "Borduria");
  assert.deepEqual([defeat.kind, defeat.by, defeat.warId, defeat.date], ["capitulation", "Aland", "war-1", "1914-10-01"]);
  // Imposed once: the same turn again changes nothing.
  assert.equal(imposeCapitulations(after, { players, held: regionHoldingsFromWorld(after), date: "1914-10-01", round: 4 }), after);
});

test("no capitulation while the player holds most of their land, or the enemy has lost much of its own", () => {
  const holding = world({ taken: 4 });
  assert.equal(imposeCapitulations(holding, { players, held: regionHoldingsFromWorld(holding), date: "1914-10-01", round: 4 }), holding);
  const bothBled = world({ taken: 7, back: 4 });
  assert.equal(war(imposeCapitulations(bothBled, { players, held: regionHoldingsFromWorld(bothBled), date: "1914-10-01", round: 4 })).status, "active");
  // Nobody plays: two countries nobody plays settle their own wars.
  const nobody = world({ taken: 9 });
  assert.equal(imposeCapitulations(nobody, { players: [], held: regionHoldingsFromWorld(nobody), date: "1914-10-01", round: 4 }), nobody);
  // The winner a player too: two people settle their own war.
  assert.equal(war(imposeCapitulations(nobody, { players: ["Borduria", "Aland"], held: regionHoldingsFromWorld(nobody), date: "1914-10-01", round: 4 })).status, "active");
});

test("a player's country that holds no land has fallen, once, and only on a count of every region", () => {
  const gone = world({ taken: 10 });
  const held = regionHoldingsFromWorld(gone);
  const fallen = recordFallenPlayers(gone, { players, held, date: "1914-12-01", round: 6 });
  assert.equal(hasFallen(fallen, "Borduria"), true);
  assert.deepEqual([latestDefeatOf(fallen, "Borduria").kind, latestDefeatOf(fallen, "Borduria").by], ["fallen", "Aland"]);
  assert.equal(recordFallenPlayers(fallen, { players, held, date: "1915-01-01", round: 7 }), fallen);
  // A partial count finds nobody landless.
  const partial = new Map(held);
  assert.equal(recordFallenPlayers(gone, { players, held: partial, date: "1914-12-01", round: 6 }), gone);
  // A player with land, or a name never at war, has not fallen.
  assert.equal(recordFallenPlayers(world({ taken: 3 }), { players, held: regionHoldingsFromWorld(world({ taken: 3 })), date: "1914-12-01", round: 6 }).defeats, undefined);
  assert.equal(hasFallen(recordFallenPlayers(gone, { players: ["Cisland"], held, date: "1914-12-01", round: 6 }), "Cisland"), false);
});

test("the turn's end imposes capitulation and records a fall", () => {
  const before = world({ taken: 7 });
  const after = turnWarAndPeace({ world: before, baseWorld: before, days: 30, date: "1914-10-01", round: 4, players, held: regionHoldingsFromWorld(before) });
  assert.equal(war(after).status, "ended");
  assert.equal(latestDefeatOf(after, "Borduria").kind, "capitulation");
  const gone = world({ taken: 10 });
  const fallen = turnWarAndPeace({ world: gone, baseWorld: gone, days: 30, date: "1914-12-01", round: 6, players, held: regionHoldingsFromWorld(gone) });
  assert.equal(hasFallen(fallen, "Borduria"), true);
  // And the defeats survive the world being read back.
  assert.equal(hasFallen(normalizeWorldState(fallen), "Borduria"), true);
});

test("defeats are kept in shape", () => {
  assert.deepEqual(normalizeDefeats([{ id: "x", kind: "nonsense", country: "A" }, { id: "", kind: "fallen", country: "A" }, null]), []);
  assert.equal(normalizeDefeats(Array.from({ length: 20 }, (_, i) => ({ id: `d${i}`, kind: "fallen", country: "A" }))).length, 12);
});
