/*! Open Historia — bringing a real-world organization into a running game.
 *
 * One request: the organization's members on the game's date, resolved by the
 * same one-institution membership job Political World generation runs
 * (geopoliticalWorldGenerator.js), against this world's own countries. The
 * answer is written through the canonical turn seam, and only if the game has
 * not moved on meanwhile and the organization is still not in the world.
 */

import { JSON_URLS, readJson } from "../../runtime/assets.js";
import { mutateCanonicalTurnState, readEventsState, readWorldState } from "../../runtime/gameState.js";
import { getLibraryState } from "../../runtime/library.js";
import { buildRoundZeroCanonContextText } from "../../runtime/roundZeroCanonContext.js";
import { collectActiveScenarioPolityKeys } from "../../runtime/scenarioPolities.js";
import {
  addRealInstitutionToWorld,
  realInstitutionRecord,
  realInstitutionsForDate,
} from "../../runtime/realInstitutions.js";
import { assertNoTurnRunning } from "./simulationStatus.js";

const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();

// The member rows the job returns, as institution members.
export const membersFromResolvedRecords = (records = []) => (Array.isArray(records) ? records : [])
  .map((record) => {
    const membership = Array.isArray(record?.memberships) ? record.memberships[0] : null;
    if (!clean(record?.polityKey) || !membership) return null;
    return {
      polity: clean(record.polityKey),
      status: clean(membership.status) || "member",
      role: clean(membership.role) || "member",
      sinceDate: clean(membership.joinedDate),
      note: clean(membership.note),
    };
  })
  .filter(Boolean);

export const bringRealInstitutionIntoGame = async ({
  institutionId = "",
  expectedGameId = "",
  signal,
  generateMembers = null,
} = {}) => {
  assertNoTurnRunning();
  const [game, world, events] = await Promise.all([
    readJson(JSON_URLS.game, { defaultValue: {}, force: true }),
    readWorldState({ force: true }),
    readEventsState({ force: true }),
  ]);
  const date = clean(game?.gameDate || game?.startDate);
  const entry = realInstitutionsForDate(world, date).find((candidate) => candidate.id === clean(institutionId));
  if (!entry) throw new Error("That organization did not exist on this date, or it is already in the game.");

  // The job looks the institution up in the world it is handed, so it is
  // handed a copy that already holds it, with no members yet.
  const staged = addRealInstitutionToWorld(world, realInstitutionRecord(entry, { world, date })).world;
  // Loaded here, not at the top: the generator brings the whole AI transport with it.
  const resolveMembers = generateMembers
    || (await import("./geopoliticalWorldGenerator.js")).generateGeopoliticalInstitutionMembersJob;
  const result = await resolveMembers({
    scenarioDate: date,
    institutionId: entry.id,
    polities: collectActiveScenarioPolityKeys(world),
    world: staged,
    scenarioContext: buildRoundZeroCanonContextText({ world, game, events }, { maxChars: 5000 }),
    signal,
  });
  if (!Array.isArray(result?.acceptedInstitutionIds) || !result.acceptedInstitutionIds.includes(entry.id)) {
    throw new Error(`The members of ${entry.name} could not be worked out. Try again.`);
  }
  const members = membersFromResolvedRecords(result.records);
  if (!members.length) {
    throw new Error(`None of the countries in this world belonged to ${entry.name} on this date, so it was not added.`);
  }

  const capturedDate = clean(game?.gameDate);
  const capturedRound = Number(game?.round) || 0;
  let institution = null;
  const committed = await mutateCanonicalTurnState(({ world: liveWorld, game: liveGame }) => {
    if (clean(liveGame?.gameDate) !== capturedDate || (Number(liveGame?.round) || 0) !== capturedRound) {
      throw new Error("The game moved on while the members were being worked out. Add the organization again.");
    }
    const record = realInstitutionRecord(entry, { world: liveWorld, members, date });
    const next = addRealInstitutionToWorld(liveWorld, record);
    if (!next.added) return null;
    institution = record;
    return { world: next.world };
  }, { expectedGameId: clean(expectedGameId || getLibraryState()?.activeGameId) });
  if (!institution) throw new Error(`${entry.name} is already in the game.`);
  return { world: committed?.world, institution, warnings: Array.isArray(result?.warnings) ? result.warnings : [] };
};
