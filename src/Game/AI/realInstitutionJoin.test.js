import assert from "node:assert/strict";
import test from "node:test";
import { membersFromResolvedRecords } from "./realInstitutionJoin.js";

test("the membership job's rows become the organization's members", () => {
  const members = membersFromResolvedRecords([
    { polityKey: "Poland", memberships: [{ institutionId: "warsaw-pact", status: "member", role: "member", joinedDate: "1955-05-14", note: "" }] },
    { polityKey: "Soviet Union", memberships: [{ institutionId: "warsaw-pact", status: "member", role: "leader", joinedDate: "" }] },
    { polityKey: "", memberships: [{ status: "member" }] },
    { polityKey: "Albania", memberships: [] },
  ]);
  assert.deepEqual(members, [
    { polity: "Poland", status: "member", role: "member", sinceDate: "1955-05-14", note: "" },
    { polity: "Soviet Union", status: "member", role: "leader", sinceDate: "", note: "" },
  ]);
  assert.deepEqual(membersFromResolvedRecords(null), []);
});
