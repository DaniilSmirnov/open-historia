/*! Open Historia — real time: the clock's date, for the panels beside the map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// While real time plays a month, the save already holds the whole month: its
// events, and the posts Rostra shows. The Events panel and the map are staged
// to the clock's date (time.jsx); this carries that date to the rest of the
// screen, so a panel shows nothing the clock has not reached. Empty when no
// month is being played: everything written is then shown, as always.
//
// Imports only the game-date rules (gameDates.js, itself import-free).

import { useSyncExternalStore } from "react";
import { compareGameDates, isGameDate } from "./gameDates.js";

let current = "";
const listeners = new Set();

export const realTimeNow = () => current;

export const setRealTimeNow = (date) => {
  const next = isGameDate(String(date ?? "").trim()) ? String(date).trim() : "";
  if (next === current) return;
  current = next;
  for (const listener of [...listeners]) listener(current);
};

export const onRealTimeNow = (listener) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};

export const useRealTimeNow = () => useSyncExternalStore(onRealTimeNow, realTimeNow, realTimeNow);

// The posts the clock has reached on `date`: none dated after it. The player's
// own posts always show (they are written on the save's date, which runs at
// the month's end), and so does a post with no date the calendar can place.
// The same list back when no month is being played.
export const postsReachedBy = (posts, date) => {
  const list = Array.isArray(posts) ? posts : [];
  if (!isGameDate(date)) return list;
  const reached = list.filter((post) => post?.kind === "player"
    || !isGameDate(String(post?.date ?? "").trim())
    || compareGameDates(String(post.date).trim(), date) <= 0);
  return reached.length === list.length ? list : reached;
};
