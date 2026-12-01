/*! Open Historia — real-world international organizations a game can bring in.
 *
 * The historical-Earth reference pack lists real organizations with the dates
 * they existed. A scenario author can let Political World generation discover
 * them; this module lets a player do it in a running game: it names the real
 * organizations that existed on the game's date and are not in the world yet,
 * and builds the record one of them is added with. Who belonged on that date is
 * resolved elsewhere (AI/realInstitutionJoin.js); this file is plain data rules.
 */

import {
  EARTH_HISTORY_INSTITUTION_HEAD_TITLES,
  EARTH_HISTORY_INSTITUTION_REFERENCE_CATALOG,
  EARTH_HISTORY_MORE_ORGANIZATIONS,
} from "../data/institutionReferencePacks/earthHistory.js";
import { gameDateDayNumber, isGameDate } from "./gameDates.js";
import {
  findInstitutionIdentityMatch,
  normalizeInstitutionRecord,
  normalizeInstitutions,
} from "./institutions.js";
import { isFictionalWorld } from "./scenarioCanon.js";

const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const lower = (value) => clean(value).toLocaleLowerCase();
const array = (value) => (Array.isArray(value) ? value : []);

// Every real organization a game can be offered: the reference pack's catalog
// and the further ones kept for players alone.
export const REAL_ORGANIZATIONS = Object.freeze([
  ...EARTH_HISTORY_INSTITUTION_REFERENCE_CATALOG,
  ...EARTH_HISTORY_MORE_ORGANIZATIONS,
]);

// A catalog date is YYYY, YYYY-MM or YYYY-MM-DD; a missing part is the start
// of the period, or its end for a dissolution.
const dayOf = (value, edge = "start") => {
  const text = clean(value);
  const match = text.match(/^(-?\d{1,6})(?:-(\d{2})(?:-(\d{2}))?)?$/);
  if (!match) return null;
  const year = match[1];
  const month = match[2] || (edge === "end" ? "12" : "01");
  let day = match[3];
  if (!day) {
    if (edge !== "end") day = "01";
    else {
      const y = Number(year);
      const leap = y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0);
      day = String([31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][Number(month) - 1]);
    }
  }
  const number = gameDateDayNumber(`${year}-${month}-${day.padStart(2, "0")}`);
  return Number.isFinite(number) ? number : null;
};

// Whether the organization existed on this day: founded on or before it, and
// not yet dissolved (the day it was dissolved it no longer is).
export const realInstitutionExistedOn = (entry, date) => {
  if (!isGameDate(date)) return false;
  const today = gameDateDayNumber(date);
  const founded = dayOf(entry?.foundedDate, "start");
  if (founded === null || !Number.isFinite(today) || founded > today) return false;
  const dissolved = dayOf(entry?.dissolvedDate, "start");
  return dissolved === null || dissolved > today;
};

// A fictional universe has no real organizations to offer.
export const realInstitutionsAvailable = (world = {}) => !isFictionalWorld(world);

// The real organizations that existed on `date` and the world does not hold
// yet, most important first. An organization the world already has under any
// of its names or abbreviations is left out, and so is one whose successor or
// predecessor (with the same membership) the world holds.
export const realInstitutionsForDate = (world = {}, date = "") => {
  if (!realInstitutionsAvailable(world) || !isGameDate(date)) return [];
  const existing = Object.values(normalizeInstitutions(world?.institutions, world).byId || {});
  const existingWithLineage = existing.flatMap((institution) => [
    institution,
    ...array(institution.predecessors).filter((entry) => entry?.membershipContinuity === true),
  ]);
  return REAL_ORGANIZATIONS
    .filter((entry) => realInstitutionExistedOn(entry, date))
    .filter((entry) => !findInstitutionIdentityMatch(entry, existingWithLineage))
    .filter((entry) => !array(entry.predecessors).some((predecessor) => findInstitutionIdentityMatch(predecessor, existing)))
    .map((entry) => ({ ...entry }))
    .sort((a, b) => (Number(b.priority) || 0) - (Number(a.priority) || 0) || a.name.localeCompare(b.name));
};

export const findRealInstitution = (institutionId = "") => {
  const id = lower(institutionId);
  const entry = REAL_ORGANIZATIONS.find((candidate) => lower(candidate.id) === id);
  return entry ? { ...entry } : null;
};

// Who answers when a government writes to the organization: the head of its
// secretariat as the office was styled, found by the organization's identity
// so an institution Political World generated under another id still finds it.
export const institutionHeadTitle = (institution = {}) => {
  const direct = EARTH_HISTORY_INSTITUTION_HEAD_TITLES[clean(institution?.id)];
  if (direct) return direct;
  const match = findInstitutionIdentityMatch(institution, REAL_ORGANIZATIONS);
  if (match && EARTH_HISTORY_INSTITUTION_HEAD_TITLES[match.id]) return EARTH_HISTORY_INSTITUTION_HEAD_TITLES[match.id];
  const kind = lower(institution?.kind);
  return kind === "security_alliance" || kind === "defense_pact" ? "Council" : "Secretariat";
};

// The institution record a real organization enters the world with: its
// identity and dates from the catalog, the members resolved for the day it is
// brought in, and the rest of its charter left to the usual defaults (a voting
// rule is resolved the first time one is needed).
export const realInstitutionRecord = (entry, { world = {}, members = [], date = "" } = {}) => {
  if (!entry?.id) return null;
  const record = {
    id: entry.id,
    name: entry.name,
    shortName: entry.shortName,
    aliases: array(entry.aliases),
    kind: entry.kind,
    status: "active",
    foundedDate: entry.foundedDate,
    dissolvedDate: "",
    badgeKey: entry.badgeKey,
    priority: entry.priority,
    predecessors: array(entry.predecessors).map((predecessor) => ({ ...predecessor })),
    members: array(members).map((member) => ({
      polity: clean(member?.polity),
      status: clean(member?.status) || "member",
      role: clean(member?.role) || "member",
      sinceDate: clean(member?.sinceDate),
      lastUpdatedDate: clean(date),
      sourceEventIds: [],
      sourceProposalIds: [],
      note: clean(member?.note).slice(0, 300),
    })).filter((member) => member.polity),
    lastUpdatedDate: clean(date),
  };
  return normalizeInstitutionRecord(record, entry.id, world);
};

// The world with that record added. An institution already there under the
// same identity is kept as it is: bringing one in never overwrites canon.
export const addRealInstitutionToWorld = (world = {}, record = null) => {
  if (!record?.id) return { world, added: false };
  const institutions = normalizeInstitutions(world?.institutions, world);
  if (findInstitutionIdentityMatch(record, Object.values(institutions.byId || {}))) return { world, added: false };
  return {
    world: {
      ...world,
      institutions: { ...institutions, byId: { ...(institutions.byId || {}), [record.id]: record } },
    },
    added: true,
  };
};
