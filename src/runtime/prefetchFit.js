/*! Open Historia — real time: whether the month written ahead still holds © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Real time writes the next month while the one before it plays
// (AI/gameplay.js prefetchTimelineJump), from the world as it stood then, and
// writes that world back whole when the clock gets there. What the player
// changed in between decides whether the month still holds.
//
// Most of the world is what the month was written from: who holds what, the
// wars and the offers to end them, the armies, the economies. A change there
// (a peace made in a chat, a region the GM handed over, a stat they set) would
// be undone if the month were written back over it, so the month is written
// again. A few parts are the player's own notes and records, which the month
// does not hang on: a Rostra post, a standing goal, a GM reminder, the GM log,
// a chart's history, how far an advisor has read. A change there is carried
// into the month as it is written, and the month is kept.

// The world's parts carried into the month written ahead, not a reason to write it again.
export const PREFETCH_CARRIED_WORLD_KEYS = Object.freeze([
  "chatKnowledgeCursors",
  "countryStatsHistory",
  "gmChanges",
  "playerGoals",
  "simulationReminders",
  "socialFeed",
]);
const CARRIED = new Set(PREFETCH_CARRIED_WORLD_KEYS);

const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
const record = (value) => (value && typeof value === "object" && !Array.isArray(value) ? value : {});

// What moved since the month ahead read the save. `changed`: the parts it
// stands on (a world key, or "events"), each a reason to write it again;
// `carried`: the parts carried into it. `fits` when nothing it stands on moved.
export const comparePrefetchBase = ({ baseWorld, baseEvents, world, events } = {}) => {
  const before = record(baseWorld);
  const now = record(world);
  const changed = [];
  const carried = [];
  for (const key of new Set([...Object.keys(before), ...Object.keys(now)])) {
    if (same(before[key], now[key])) continue;
    (CARRIED.has(key) ? carried : changed).push(key);
  }
  if (!same(baseEvents, events)) changed.push("events");
  return { fits: changed.length === 0, changed: changed.sort(), carried: carried.sort() };
};

// The world the month ahead was written from, with the carried parts as they stand now.
export const carryIntoPrefetchBase = (baseWorld, world, carried = []) => {
  if (!carried.length) return baseWorld;
  const next = { ...record(baseWorld) };
  for (const key of carried) {
    if (Object.prototype.hasOwnProperty.call(record(world), key)) next[key] = world[key];
    else delete next[key];
  }
  return next;
};
