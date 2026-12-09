// A country's figures move with the time that passes, not only when a story
// names a new one. Each time skip carries every country's sheet forward by the
// days it covered: its GDP grows at the sheet's own yearly growth rate, and its
// people by a natural growth rate (none while the country is at war, where the
// war's own losses are taken off by the fronts). GDP per head follows from the
// two. A country an event of the same skip already gave new economy or people
// figures is left as the story wrote it. Import-free apart from the date helpers.
import { diffGameDays } from "./gameDates.js";

// Natural population growth a year, in percent, for a country at peace.
export const STATS_DRIFT_POPULATION_GROWTH = 0.8;
// The sheet's yearly GDP growth is read within these bounds (percent).
export const STATS_DRIFT_GDP_GROWTH_BOUNDS = Object.freeze([-15, 15]);

const fold = (value) => String(value ?? "").trim().toLocaleLowerCase();
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

// Every polity on a side of a war that has not ended, folded.
export const polityNamesAtWar = (wars) => {
  const out = new Set();
  for (const war of Array.isArray(wars) ? wars : []) {
    if (!war || war.status === "ended") continue;
    for (const side of [war.sideA, war.sideB]) {
      for (const name of Array.isArray(side) ? side : []) if (fold(name)) out.add(fold(name));
    }
  }
  return out;
};

// What one sheet becomes after `days`, as a patch for applyCountryStatPatchToWorld
// ({ population, economy }), or null when there is nothing to move.
export const statsDriftPatch = (sheet, days, { atWar = false } = {}) => {
  if (!sheet || typeof sheet !== "object" || !(days > 0)) return null;
  const years = days / 365.25;
  const population = Number(sheet.population?.total);
  const gdp = Number(sheet.economy?.gdp);
  const growth = Number(sheet.economy?.gdpGrowth);
  const hasPeople = population > 0;
  const hasGdp = gdp > 0 && Number.isFinite(growth);
  if (!hasPeople && !hasGdp) return null;

  const peopleRate = atWar ? 0 : STATS_DRIFT_POPULATION_GROWTH;
  const nextPopulation = hasPeople ? Math.max(1, Math.round(population * (1 + peopleRate / 100) ** years)) : null;
  const [low, high] = STATS_DRIFT_GDP_GROWTH_BOUNDS;
  const nextGdp = hasGdp ? Math.max(1, Math.round(gdp * (1 + clamp(growth, low, high) / 100) ** years)) : null;

  const patch = {};
  if (hasPeople && nextPopulation !== population) patch.population = { total: nextPopulation };
  if (hasGdp && nextGdp !== gdp) {
    const people = nextPopulation ?? population;
    patch.economy = {
      gdp: nextGdp,
      ...(people > 0 ? { gdpPerCapita: Math.round((nextGdp / people) * 100) / 100 } : {}),
    };
  }
  return Object.keys(patch).length > 0 ? patch : null;
};

// The countries (folded) the events gave new GDP or population figures.
export const statsWrittenBy = (events) => {
  const out = new Set();
  for (const event of Array.isArray(events) ? events : []) {
    for (const change of Array.isArray(event?.impacts?.polityChanges) ? event.impacts.polityChanges : []) {
      const stats = change?.stats;
      if (!stats || typeof stats !== "object" || !fold(change.code)) continue;
      const economy = stats.economy && typeof stats.economy === "object" ? stats.economy : {};
      if (stats.population !== undefined || economy.gdp !== undefined || economy.gdpPerCapita !== undefined) out.add(fold(change.code));
    }
  }
  return out;
};

// A world with every country's sheet carried from `fromDate` to `toDate`. The
// same world when no day passed or no sheet had figures to move.
//   patch            (world, name, patch) => writes it (gameState.js applyCountryStatPatchToWorld)
//   events   the skip's events: a country one of them wrote GDP or population
//            figures for is not moved again (statsWrittenBy)
export const withStatsDrift = (world, { fromDate = "", toDate = "", patch = null, events = [] } = {}) => {
  const days = diffGameDays(fromDate, toDate);
  if (!(days > 0) || typeof patch !== "function" || !world || !world.countryStats || typeof world.countryStats !== "object") return world;
  const written = statsWrittenBy(events);
  const atWar = polityNamesAtWar(world.wars);
  const next = { ...world, countryStats: { ...world.countryStats } };
  let changed = false;
  for (const [name, sheet] of Object.entries(world.countryStats)) {
    if (written.has(fold(name))) continue;
    const write = statsDriftPatch(sheet, days, { atWar: atWar.has(fold(name)) });
    if (!write) continue;
    patch(next, name, write);
    changed = true;
  }
  return changed ? next : world;
};
