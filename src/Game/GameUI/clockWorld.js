// Real time: the world as the clock sees it, for the panels beside the map.
// While a month plays, the save already holds its end. The map shows the staged
// world (time.jsx); Statistics and the War Room read through this, so they too
// show nothing the clock has not reached. The saved world again when no month
// is being staged.
import { useMemo, useSyncExternalStore } from "react";
import { getWorldStateOverride, onWorldStateOverride } from "../Map/useWorldState.js";
import { getShownBattlefields, subscribeFronts } from "../Map/frontsController.js";
import { worldAtClock } from "../../runtime/worldAtClock.js";
import { onRealTimeNow, realTimeNow } from "../../runtime/realTimeNow.js";

const subscribe = (fn) => {
  const offs = [onWorldStateOverride(fn), onRealTimeNow(fn), subscribeFronts(fn)];
  return () => offs.forEach((off) => off());
};
const signature = () => `${realTimeNow()}`;

export const useWorldAtClock = (world) => {
  const date = useSyncExternalStore(subscribe, signature, signature);
  const staged = useSyncExternalStore(onWorldStateOverride, getWorldStateOverride, getWorldStateOverride);
  const fronts = useSyncExternalStore(subscribeFronts, getShownBattlefields, getShownBattlefields);
  return useMemo(() => worldAtClock(world, { date, staged, battlefields: fronts }), [world, date, staged, fronts]);
};

// The same, read once (for code that loads a world instead of rendering one).
export const worldAtClockNow = (world) => worldAtClock(world, {
  date: realTimeNow(),
  staged: getWorldStateOverride(),
  battlefields: getShownBattlefields(),
});
