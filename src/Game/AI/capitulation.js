/*! Open Historia — a beaten player made to capitulate, and a player's country fallen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The game could not be lost: a war a player fights ended only by a peace that
// player made (playersWarsHold.js), and a country with no land left played on.
// At the end of every turn (warAndPeace.js turnWarAndPeace):
//
// CAPITULATION. A player who has lost most of their own land to a war
// (CAPITULATION_LOST_SHARE of it, as groundReader counts it), against an enemy
// nobody plays that has not lost much of its own (under
// CAPITULATION_ENEMY_LOST_MOST), is made to capitulate: the enemy imposes the
// peace. Each side keeps the ground it holds, so what was taken is ceded, and
// the player pays modest reparations. The peace is told to the next period's
// story like any other (world.peaceTreaties), and the screen tells the player
// (world.defeats, runtime/defeat.js).
//
// FALLEN. A player's country that holds no region at all on a count of every
// region of the map (held.complete), and that has been in a war, has fallen.
// Recorded once; the save is never touched beyond it.

import { TERRITORY_AS_HELD } from "../../runtime/peaceTerms.js";
import { hasFallen, withDefeat } from "../../runtime/defeat.js";
import { groundReader, makePeace } from "./warAndPeace.js";

const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const fold = (value) => clean(value).toLowerCase();
const list = (value) => (Array.isArray(value) ? value : []);
const active = (war) => fold(war?.status || "active") === "active";
const sidesOf = (war) => [list(war?.sideA).map(clean).filter(Boolean), list(war?.sideB).map(clean).filter(Boolean)];

export const CAPITULATION_LOST_SHARE = 0.6;
export const CAPITULATION_ENEMY_LOST_MOST = 0.25;
// What the capitulating side pays: a share of its economy a year, for so many years.
export const CAPITULATION_REPARATIONS = Object.freeze({ share: 0.02, years: 5 });

// The beaten player's war, if it has come to capitulation: { war, player, victor } or null.
export const capitulationIn = (war, { players = [], ground }) => {
  if (!active(war)) return null;
  const played = new Set(list(players).map(fold).filter(Boolean));
  const sides = sidesOf(war);
  for (const [index, side] of sides.entries()) {
    const enemies = sides[1 - index];
    // (Another player's side does not impose: two people settle their own war.)
    if (enemies.length === 0 || enemies.some((name) => played.has(fold(name)))) continue;
    for (const player of side.filter((name) => played.has(fold(name)))) {
      if (!(ground(war.id, player).lost >= CAPITULATION_LOST_SHARE)) continue;
      // The enemy that took most of the war's ground leads it, and imposes only while it stands firm itself.
      const victor = [...enemies].sort((a, b) => ground(war.id, b).taken - ground(war.id, a).taken)[0];
      if (ground(war.id, victor).lost >= CAPITULATION_ENEMY_LOST_MOST) continue;
      return { war, player, victor };
    }
  }
  return null;
};

// A world with every beaten player's war ended by capitulation.
//   players  the countries people play
//   held     Map, folded name -> regions held (as turnWarAndPeace has it)
//   regions  the map's region catalog, for makePeace
export const imposeCapitulations = (world, { players = [], held = null, date = "", round = 0, regions = [] } = {}) => {
  if (list(players).length === 0) return world;
  const ground = groundReader(world, held);
  let next = world;
  for (const war of list(world?.wars)) {
    const still = list(next?.wars).find((entry) => clean(entry?.id) === clean(war?.id));
    const beaten = capitulationIn(still, { players, ground });
    if (!beaten) continue;
    const { player, victor } = beaten;
    const terms = {
      territory: TERRITORY_AS_HELD,
      reparations: { payer: player, receiver: victor, ...CAPITULATION_REPARATIONS },
      conditions: [`${player} capitulated to ${victor}`],
    };
    const made = makePeace(next, { warId: war.id, from: victor, to: player, terms, date, round, by: "capitulation", regions });
    if (made === next) continue;
    next = withDefeat(made, {
      id: `capitulation:${fold(player)}:${clean(war.id)}:${clean(date)}`,
      kind: "capitulation",
      country: player,
      by: victor,
      warId: clean(war.id),
      title: clean(war.title),
      date,
      round,
    });
  }
  return next;
};

// A world with every player's country that holds no land recorded as fallen.
export const recordFallenPlayers = (world, { players = [], held = null, date = "", round = 0 } = {}) => {
  // (Only on a count of every region: one of the regions that changed hands alone finds anyone landless.)
  if (!(held instanceof Map) || held.complete !== true) return world;
  let next = world;
  for (const player of list(players).map(clean).filter(Boolean)) {
    if ((held.get(fold(player)) ?? 0) > 0 || hasFallen(next, player)) continue;
    // (A name the map does not know holds nothing either: only a country that has been at war falls.)
    const wars = list(next?.wars).filter((war) => sidesOf(war).some((side) => side.some((name) => fold(name) === fold(player))));
    if (wars.length === 0) continue;
    const last = wars.at(-1);
    const [sideA, sideB] = sidesOf(last);
    const enemies = sideA.some((name) => fold(name) === fold(player)) ? sideB : sideA;
    next = withDefeat(next, {
      id: `fallen:${fold(player)}:${clean(date)}`,
      kind: "fallen",
      country: player,
      by: enemies[0] ?? "",
      warId: clean(last?.id),
      title: clean(last?.title),
      date,
      round,
    });
  }
  return next;
};
