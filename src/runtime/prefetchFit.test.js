/*! Open Historia — real time: whether the month written ahead still holds, tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/prefetchFit.test.js
import test from "node:test";
import assert from "node:assert/strict";

import { carryIntoPrefetchBase, comparePrefetchBase } from "./prefetchFit.js";

const baseWorld = {
  wars: [{ id: "w1", sides: ["A", "B"] }],
  regionOwnershipOverrides: { r1: "A" },
  socialFeed: [{ id: "p1", text: "old" }],
  playerGoals: {},
};
const baseEvents = [{ id: "e1" }];

test("nothing changed: the month ahead fits", () => {
  const fit = comparePrefetchBase({ baseWorld, baseEvents, world: structuredClone(baseWorld), events: structuredClone(baseEvents) });
  assert.deepEqual(fit, { fits: true, changed: [], carried: [] });
});

test("a Rostra post, a goal or a reminder is carried, not a reason to write the month again", () => {
  const world = {
    ...baseWorld,
    socialFeed: [...baseWorld.socialFeed, { id: "p2", text: "new" }],
    playerGoals: { A: { text: "Unite the coast" } },
    simulationReminders: [{ id: "r", text: "remember" }],
    gmChanges: [{ id: "g" }],
  };
  const fit = comparePrefetchBase({ baseWorld, baseEvents, world, events: baseEvents });
  assert.equal(fit.fits, true);
  assert.deepEqual(fit.changed, []);
  assert.deepEqual(fit.carried, ["gmChanges", "playerGoals", "simulationReminders", "socialFeed"]);
});

test("a peace, a GM's annexation or an edited event has the month written again", () => {
  const peace = comparePrefetchBase({ baseWorld, baseEvents, world: { ...baseWorld, wars: [] }, events: baseEvents });
  assert.equal(peace.fits, false);
  assert.deepEqual(peace.changed, ["wars"]);

  const annexed = comparePrefetchBase({ baseWorld, baseEvents, world: { ...baseWorld, regionOwnershipOverrides: { r1: "B" }, gmChanges: [{ id: "g" }] }, events: baseEvents });
  assert.equal(annexed.fits, false);
  assert.deepEqual(annexed.changed, ["regionOwnershipOverrides"]);
  assert.deepEqual(annexed.carried, ["gmChanges"]);

  const edited = comparePrefetchBase({ baseWorld, baseEvents, world: baseWorld, events: [{ id: "e1", title: "edited" }] });
  assert.deepEqual(edited.changed, ["events"]);
});

test("a key that appears or goes counts as a change", () => {
  assert.deepEqual(comparePrefetchBase({ baseWorld, baseEvents, world: { ...baseWorld, puppets: [{ id: "x" }] }, events: baseEvents }).changed, ["puppets"]);
  const { wars, ...withoutWars } = baseWorld;
  assert.deepEqual(comparePrefetchBase({ baseWorld, baseEvents, world: withoutWars, events: baseEvents }).changed, ["wars"]);
  // An empty value and a missing one read the same.
  assert.equal(comparePrefetchBase({ baseWorld: { a: null }, world: {} }).fits, true);
});

test("the carried parts are taken as they stand now; the rest stays as the month read it", () => {
  const now = { ...baseWorld, wars: [], socialFeed: [{ id: "p2" }], playerGoals: { A: { text: "g" } } };
  const rebased = carryIntoPrefetchBase(baseWorld, now, ["playerGoals", "socialFeed"]);
  assert.deepEqual(rebased.socialFeed, [{ id: "p2" }]);
  assert.deepEqual(rebased.playerGoals, { A: { text: "g" } });
  assert.deepEqual(rebased.wars, baseWorld.wars);
  assert.notEqual(rebased, baseWorld);
  assert.deepEqual(baseWorld.socialFeed, [{ id: "p1", text: "old" }], "the base is not changed in place");
  assert.equal(carryIntoPrefetchBase(baseWorld, now, []), baseWorld);
  assert.equal("playerGoals" in carryIntoPrefetchBase(baseWorld, {}, ["playerGoals"]), false);
});
