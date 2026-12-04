// Run: node --test src/runtime/polityIdentityScripts.test.js
//
// A polity keyed in Cyrillic folded to an empty identity: it resolved from an
// English alias, but not from its own key. A GM preview stored that key for a
// Stats patch, and Apply then refused the whole transaction with "could not
// resolve existing polity".

import test from "node:test";
import assert from "node:assert/strict";

import { resolvePolityIdentity } from "./polityIdentity.js";
import { ownerIdentityKey } from "./ownerNames.js";

const world = {
  polityOverrides: {
    "Королевство Югославия": { name: "Королевство Югославия", status: "active", aliases: ["Kingdom of Serbia"] },
    "Ελληνικό Βασίλειο": { name: "Ελληνικό Βασίλειο", status: "active" },
  },
  regionOwnershipOverrides: {},
};
const strict = { allowUnknown: false, requireActive: false, allowCoreMatch: true, allowStockBase: true, allowMapRefs: false };

test("a polity named in a non-Latin script resolves by its own key and by its alias", () => {
  for (const token of ["Королевство Югославия", "королевство югославия", "Kingdom of Serbia"]) {
    assert.equal(resolvePolityIdentity(token, world, strict).resolved, "Королевство Югославия", token);
  }
  assert.equal(resolvePolityIdentity("Ελληνικό Βασίλειο", world, strict).resolved, "Ελληνικό Βασίλειο");
});

test("what a name resolves to resolves to itself", () => {
  for (const token of ["Kingdom of Serbia", "Королевство Югославия", "Ελληνικό Βασίλειο"]) {
    const canonical = resolvePolityIdentity(token, world, strict).resolved;
    assert.equal(resolvePolityIdentity(canonical, world, strict).resolved, canonical, token);
  }
});

test("owner keys keep letters of every script, so two non-Latin names stay two owners", () => {
  assert.equal(ownerIdentityKey("Королевство Югославия"), "королевствоюгославия");
  assert.notEqual(ownerIdentityKey("Королевство Югославия"), ownerIdentityKey("Ελληνικό Βασίλειο"));
  assert.equal(ownerIdentityKey("Côte d'Ivoire"), ownerIdentityKey("COTE DIVOIRE"));
});
