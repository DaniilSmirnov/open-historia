/*! Open Historia — a player's country beaten: capitulated or fallen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A war a player fights used to end only by that player's own peace, and a
// country with no land left played on as if nothing had happened: the game
// could not be lost. Now it can (Game/AI/capitulation.js decides, at the end of
// a turn):
//
//   capitulation   the enemy has taken most of the player's own land and holds
//                  firm: it imposes a peace, keeping what it holds. The player
//                  plays on with what is left.
//   fallen         the player's country holds no region at all: it is gone. The
//                  save is kept; the player may watch the world go on or leave.
//
// world.defeats: [{ id, kind, country, by, warId, title, date, round }], the
// newest last. The screen that tells it (GameUI/defeatScreen.jsx) shows each once.

const clean = (value, most = 160) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();
const fold = (value) => clean(value).toLowerCase();
const list = (value) => (Array.isArray(value) ? value : []);

export const DEFEAT_KINDS = Object.freeze(["capitulation", "fallen"]);
export const DEFEATS_KEPT_MOST = 12;

export const normalizeDefeats = (value) => {
  const kept = new Map();
  for (const raw of list(value)) {
    const id = clean(raw?.id, 160);
    const country = clean(raw?.country);
    if (!id || !country || !DEFEAT_KINDS.includes(raw?.kind)) continue;
    kept.set(id, {
      id,
      kind: raw.kind,
      country,
      by: clean(raw.by),
      warId: clean(raw.warId),
      title: clean(raw.title),
      date: clean(raw.date, 40),
      round: Math.max(0, Math.round(Number(raw.round) || 0)),
    });
  }
  return [...kept.values()].slice(-DEFEATS_KEPT_MOST);
};

// A world with a defeat recorded; the same world when it is recorded already.
export const withDefeat = (world, defeat) => {
  const [entry] = normalizeDefeats([defeat]);
  if (!entry) return world;
  const known = normalizeDefeats(world?.defeats);
  if (known.some((row) => row.id === entry.id)) return world;
  return { ...world, defeats: normalizeDefeats([...known, entry]) };
};

// The newest defeat of a country, or null.
export const latestDefeatOf = (world, country) => {
  const name = fold(country);
  if (!name) return null;
  return normalizeDefeats(world?.defeats).filter((row) => fold(row.country) === name).at(-1) ?? null;
};

// Whether a country has fallen (it held no land at the end of a turn) and not risen since.
export const hasFallen = (world, country) => latestDefeatOf(world, country)?.kind === "fallen";
