// Real time: the world as the clock sees it (see Game/GameUI/clockWorld.js). Import-free.
// Pure: `world` as seen on the clock's date, given the staged world and fronts.
export const worldAtClock = (world, { date, staged, battlefields } = {}) => {
  if (!world || !date || !staged || typeof staged !== "object") return world;
  return {
    ...world,
    ...(staged.countryStats ? { countryStats: staged.countryStats } : {}),
    ...(staged.countryStatsHistory ? { countryStatsHistory: staged.countryStatsHistory } : {}),
    units: staged.units ?? world.units,
    pendingUnitOrders: staged.pendingUnitOrders ?? world.pendingUnitOrders,
    ...(staged.wars ? { wars: staged.wars } : {}),
    ...(Array.isArray(battlefields) ? { battlefields } : {}),
  };
};

