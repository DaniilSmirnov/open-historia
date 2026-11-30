import test from "node:test";
import assert from "node:assert/strict";

import {
  REAL_ORGANIZATIONS,
  addRealInstitutionToWorld,
  findRealInstitution,
  institutionHeadTitle,
  realInstitutionExistedOn,
  realInstitutionRecord,
  realInstitutionsForDate,
} from "./realInstitutions.js";
import { EARTH_HISTORY_INSTITUTION_HEAD_TITLES } from "../data/institutionReferencePacks/earthHistory.js";
import { INSTITUTION_KINDS } from "./institutions.js";

const ids = (rows) => rows.map((row) => row.id);

test("every catalog organization has a known kind, a founding date, and dates in order", () => {
  const seen = new Set();
  for (const entry of REAL_ORGANIZATIONS) {
    assert.ok(!seen.has(entry.id), `${entry.id} is listed once`);
    seen.add(entry.id);
    assert.ok(INSTITUTION_KINDS.includes(entry.kind), `${entry.id} has a known kind`);
    assert.match(entry.foundedDate, /^\d{4}-\d{2}-\d{2}$/, `${entry.id} has a founding date`);
    if (entry.dissolvedDate) assert.ok(entry.dissolvedDate > entry.foundedDate, `${entry.id} ends after it begins`);
  }
  for (const id of Object.keys(EARTH_HISTORY_INSTITUTION_HEAD_TITLES)) assert.ok(seen.has(id), `${id} names a catalog organization`);
});

test("an organization exists from its founding day until the day it is dissolved", () => {
  const warsaw = findRealInstitution("warsaw-pact");
  assert.equal(realInstitutionExistedOn(warsaw, "1955-05-13"), false);
  assert.equal(realInstitutionExistedOn(warsaw, "1955-05-14"), true);
  assert.equal(realInstitutionExistedOn(warsaw, "1991-06-30"), true);
  assert.equal(realInstitutionExistedOn(warsaw, "1991-07-01"), false);
  assert.equal(realInstitutionExistedOn(warsaw, "not a date"), false);
});

test("the organizations of a year are the ones that existed then", () => {
  const in1936 = ids(realInstitutionsForDate({}, "1936-06-01"));
  assert.ok(in1936.includes("league-of-nations"));
  assert.ok(in1936.includes("commonwealth-of-nations"));
  assert.ok(!in1936.includes("united-nations"));
  assert.ok(!in1936.includes("tripartite-pact"));

  const in1985 = ids(realInstitutionsForDate({}, "1985-01-01"));
  for (const id of ["united-nations", "nato", "warsaw-pact", "council-for-mutual-economic-assistance", "european-economic-community", "organization-of-the-petroleum-exporting-countries"]) {
    assert.ok(in1985.includes(id), `${id} existed in 1985`);
  }
  for (const id of ["european-union", "league-of-nations", "commonwealth-of-independent-states", "world-trade-organization"]) {
    assert.ok(!in1985.includes(id), `${id} did not exist in 1985`);
  }
});

test("an organization the world already has, under any name or through its predecessor, is not offered again", () => {
  const world = {
    institutions: {
      byId: {
        otan: { id: "otan", name: "Organisation du Traité de l'Atlantique Nord", shortName: "NATO", kind: "security_alliance", members: [] },
        eec: { id: "eec", name: "European Economic Community", kind: "economic_union", members: [] },
      },
    },
  };
  const offered = ids(realInstitutionsForDate(world, "1999-01-01"));
  assert.ok(!offered.includes("nato"));
  // The EU continues the EEC's membership, so a world that kept the EEC has it.
  assert.ok(!offered.includes("european-union"));
  assert.ok(offered.includes("united-nations"));
});

test("a fictional world is offered no real organizations", () => {
  const world = { canonModelVersion: 2, canonContext: { universe: { id: "middle-earth", type: "fictional" } } };
  assert.deepEqual(realInstitutionsForDate(world, "1985-01-01"), []);
});

test("an organization is brought in with its members and never over one already there", () => {
  const entry = findRealInstitution("warsaw-pact");
  const record = realInstitutionRecord(entry, {
    members: [{ polity: "Poland", status: "member", role: "member", sinceDate: "1955-05-14" }, { polity: "" }],
    date: "1960-01-01",
  });
  assert.equal(record.id, "warsaw-pact");
  assert.equal(record.status, "active");
  assert.equal(record.dissolvedDate, "");
  assert.deepEqual(record.members.map((member) => member.polity), ["Poland"]);

  const first = addRealInstitutionToWorld({}, record);
  assert.equal(first.added, true);
  assert.ok(first.world.institutions.byId["warsaw-pact"]);
  const again = addRealInstitutionToWorld(first.world, { ...record, members: [] });
  assert.equal(again.added, false);
  assert.equal(again.world.institutions.byId["warsaw-pact"].members.length, 1);
});

test("the office that answers an organization is found by its identity", () => {
  assert.equal(institutionHeadTitle({ id: "united-nations" }), "Secretary-General");
  assert.equal(institutionHeadTitle({ id: "generated-id", name: "North Atlantic Treaty Organization" }), "Secretary General");
  assert.equal(institutionHeadTitle({ id: "northern-league", name: "Northern League", kind: "security_alliance" }), "Council");
  assert.equal(institutionHeadTitle({ id: "grain-board", name: "Grain Board", kind: "economic_union" }), "Secretariat");
});
