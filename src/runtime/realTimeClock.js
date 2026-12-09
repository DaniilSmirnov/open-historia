/*! Open Historia — real time: the clock that plays a month as it goes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Real time is a way of playing the ordinary time skip, not a second engine.
// The model writes a month at a time, as a skip always has; the clock then
// plays that month out day by day at the speed the player picks, revealing
// each event on its own date and staging the map to match, while the month
// after it is written in the background. When the player wants to act, the
// month is cut where the clock stands (AI/intervene.js): what came before is
// history, the rest never happened, and the next month is written with the
// player's orders in it.
//
// This file is the arithmetic of it, kept free of React and the simulation so
// node can test it: how far a day moves at each speed, which date the clock
// reads, and how many of a month's events that date has reached.
//
// Imports only the game-date rules (gameDates.js, itself import-free).

import { addGameDays, compareGameDates, diffGameDays, isGameDate } from "./gameDates.js";

// How long the model is asked to write at a time. A month is long enough that
// the request (a minute or several) is written while the month before it
// plays, and short enough that a cut throws little away.
export const REAL_TIME_MONTH_DAYS = 30;

// Real milliseconds a game day lasts at each speed, slowest first.
export const REAL_TIME_SPEEDS = Object.freeze([3000, 1500, 700, 300]);
export const REAL_TIME_DEFAULT_SPEED = 1;

// Days written ahead at a time, by the speed the clock runs at when the writing
// starts. The model writes one period after another, never two at once (each
// starts from the world the one before it left), so the only way to keep a
// faster clock fed is to ask for a longer period per request: it plays longer
// while the one after it is written.
export const REAL_TIME_SPAN_DAYS = Object.freeze([30, 30, 60, 90]);

// The speed index, kept inside the list.
export const clampSpeed = (speed) => {
  const index = Math.trunc(Number(speed));
  if (!Number.isFinite(index)) return REAL_TIME_DEFAULT_SPEED;
  return Math.max(0, Math.min(REAL_TIME_SPEEDS.length - 1, index));
};

// How many days to write ahead at `speed`.
export const spanForSpeed = (speed) => REAL_TIME_SPAN_DAYS[clampSpeed(speed)];

// The player's queued orders, as one comparable string: the orders still
// planned, by id, with what they say. A period written ahead read the orders
// as they stood; when this changes, it is written again so the new orders are
// in it. Settled orders, and the same orders in another order, change nothing.
export const plannedOrdersKey = (actions) => JSON.stringify(
  (Array.isArray(actions) ? actions : [])
    .filter((action) => action && typeof action === "object" && (action.status ?? "planned") === "planned")
    .map((action) => [String(action.id ?? ""), JSON.stringify(action)])
    .sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0)),
);

// Whole days a month runs, from its first date to its last; 0 when either is
// not a game date or the month does not move the clock.
export const monthLength = (fromDate, toDate) => {
  const days = diffGameDays(fromDate, toDate);
  return Number.isFinite(days) && days > 0 ? days : 0;
};

// The clock moved on by `elapsedMs` of real time at `speed`, never past the
// month's end. `day` counts from 0 (the month's first date) and may be a
// fraction: the date shown is the whole day it has reached.
// `perDayMs`, when given, is how long a day lasts instead (pacedDayMs).
export const advanceDay = (day, elapsedMs, speed, length, perDayMs) => {
  const start = Math.max(0, Number(day) || 0);
  const ms = Math.max(0, Number(elapsedMs) || 0);
  const perDay = Number(perDayMs) > 0 ? Number(perDayMs) : REAL_TIME_SPEEDS[clampSpeed(speed)];
  const end = Math.max(0, Number(length) || 0);
  return Math.min(end, start + ms / perDay);
};

// Pacing: the clock never outruns the writing. While the period after this
// one is still being written, a day lasts at least as long as it takes the
// clock to reach the period's end no sooner than the writing is expected to
// land, so a fast speed slows smoothly instead of standing at the end on
// "waiting for the AI". Never slower than REAL_TIME_PACED_SLOWEST_MS a day: a
// write that takes far longer than expected still ends in a wait, not a crawl.
export const REAL_TIME_PACED_SLOWEST_MS = REAL_TIME_SPEEDS[0] * 2;
// What a period is expected to take to write before any has been timed.
export const REAL_TIME_DEFAULT_WRITE_MS = 90000;

// How long the writing under way is still expected to take: the estimate less
// what has passed, but never under a quarter of the estimate, so a write
// running late keeps the clock slowed rather than letting it race to the end.
export const writeLeftMs = (startedAt, now, expectedMs = REAL_TIME_DEFAULT_WRITE_MS) => {
  const expected = Math.max(0, Number(expectedMs) || 0);
  const elapsed = Math.max(0, (Number(now) || 0) - (Number(startedAt) || 0));
  return Math.max(expected - elapsed, expected / 4);
};

// The real milliseconds a day lasts at `speed` on `day` of a period `length`
// days long, with `leftMs` of writing still expected (0 or less: none under way).
export const pacedDayMs = (speed, day, length, leftMs) => {
  const base = REAL_TIME_SPEEDS[clampSpeed(speed)];
  const daysLeft = Math.max(0, (Number(length) || 0) - (Number(day) || 0));
  const left = Number(leftMs) || 0;
  if (left <= 0 || daysLeft <= 0) return base;
  return Math.min(Math.max(base, left / daysLeft), Math.max(base, REAL_TIME_PACED_SLOWEST_MS));
};

// The next estimate of how long a period takes to write, from the last one and
// the time just measured: an even blend, so one slow answer does not set it.
export const nextWriteEstimate = (previousMs, measuredMs) => {
  const measured = Number(measuredMs);
  if (!Number.isFinite(measured) || measured <= 0) return previousMs || REAL_TIME_DEFAULT_WRITE_MS;
  const previous = Number(previousMs);
  return Number.isFinite(previous) && previous > 0 ? Math.round((previous + measured) / 2) : Math.round(measured);
};

// The date the clock reads on `day` of a month that began on `fromDate`.
export const liveDateOf = (fromDate, day) => {
  if (!isGameDate(fromDate)) return "";
  return addGameDays(fromDate, Math.floor(Math.max(0, Number(day) || 0))) || fromDate;
};

// The date each event counts as happening on: its own, or, when it has none
// the calendar can place, the one before it's (the month's first date for the
// first). Undated events go with what came before them.
export const effectiveEventDates = (events, fromDate = "") => {
  let last = isGameDate(fromDate) ? fromDate : "";
  return (Array.isArray(events) ? events : []).map((event) => {
    const date = String(event?.date ?? "").trim();
    if (isGameDate(date)) last = date;
    return last;
  });
};

// A month's events in the order the clock meets them: by date, each undated
// one kept behind the one before it, and same-day events in the order they
// were written. The model does not always write a month in date order, and the
// clock reveals a run from the first: one late event written early held back
// every event after it until its own date.
export const inDateOrder = (events, fromDate = "") => {
  const list = Array.isArray(events) ? events : [];
  const dates = effectiveEventDates(list, fromDate);
  return list
    .map((event, index) => ({ event, index, date: dates[index] }))
    .sort((a, b) => {
      if (a.date && b.date) {
        const byDate = compareGameDates(a.date, b.date);
        if (byDate) return byDate;
      } else if (a.date !== b.date) {
        return a.date ? 1 : -1;
      }
      return a.index - b.index;
    })
    .map(({ event }) => event);
};

// Whether the list is already in the order the clock meets it.
export const isInDateOrder = (events, fromDate = "") => {
  const list = Array.isArray(events) ? events : [];
  const sorted = inDateOrder(list, fromDate);
  return sorted.every((event, index) => event === list[index]);
};

// How many of a month's events, in the order the Events panel reveals them,
// the clock has reached on `liveDate`: the run from the first one dated on or
// before it. An event with no date the calendar can place goes with the one
// before it, so it never holds the rest back.
export const eventsReachedBy = (events, liveDate) => {
  const list = Array.isArray(events) ? events : [];
  if (!isGameDate(liveDate)) return 0;
  let reached = 0;
  for (const event of list) {
    const date = String(event?.date ?? "").trim();
    if (isGameDate(date) && compareGameDates(date, liveDate) > 0) break;
    reached += 1;
  }
  return reached;
};

// Whether the clock has played the whole month.
export const monthPlayed = (day, length) => (Number(day) || 0) >= Math.max(0, Number(length) || 0);

// Where the clock stood, kept on this device so a reload (or the app closed
// mid-month) comes back to the same day, paused: the month it was playing is
// already written, and only the clock's place in it would be lost. Named by the
// month's record, so another game, an undo or a new month is never mistaken for
// it. Storage that refuses (a private window) keeps nothing.
export const REAL_TIME_CLOCK_KEY = "oh-real-time-clock";

const storageOf = (storage) => {
  if (storage) return storage;
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
};

export const saveRealTimeClock = ({ recordId, day, speed }, storage = null) => {
  const store = storageOf(storage);
  if (!store || !recordId) return;
  try {
    store.setItem(REAL_TIME_CLOCK_KEY, JSON.stringify({ recordId: String(recordId), day: Math.max(0, Number(day) || 0), speed: clampSpeed(speed) }));
  } catch { /* nothing kept */ }
};

export const forgetRealTimeClock = (storage = null) => {
  const store = storageOf(storage);
  try {
    store?.removeItem(REAL_TIME_CLOCK_KEY);
  } catch { /* nothing to forget */ }
};

// The clock kept for the month `recordId`, or null.
export const savedRealTimeClock = (recordId, storage = null) => {
  const store = storageOf(storage);
  if (!store || !recordId) return null;
  try {
    const kept = JSON.parse(store.getItem(REAL_TIME_CLOCK_KEY) || "null");
    if (!kept || kept.recordId !== String(recordId)) return null;
    return { recordId: kept.recordId, day: Math.max(0, Number(kept.day) || 0), speed: clampSpeed(kept.speed) };
  } catch {
    return null;
  }
};

// Auto-pause: the events that stop the clock by themselves. Only what touches
// the player and weighs something: a war declared on them, a region lost, a
// peace on offer. Chosen from what the event says, since events carry no
// dedicated type for these.
export const REAL_TIME_AUTOPAUSE_KEY = "oh-real-time-autopause";

const HEAVY_IMPORTANCE = new Set(["major", "high", "critical"]);
const PAUSING_WORDS = /\b(declar\w*\s+war|war\s+(is\s+)?declared|war\s+on|invad\w*|invasion|attack\w*|captur\w*|occup\w*|lost|loses|fell|falls|falls\s+to|peace|ceasefire|cease-fire|armistice|truce|surrender\w*|capitulat\w*|ultimatum|offer\w*)\b/i;

export const isPausingEvent = (event) => {
  if (!event || event.playerRelated !== true) return false;
  const text = `${event.title ?? ""} ${event.description ?? ""}`;
  const tags = Array.isArray(event.tags) ? event.tags : [];
  const warLike = Boolean(event.warId) || tags.some((tag) => /war|military|diplomacy/i.test(String(tag)));
  return (HEAVY_IMPORTANCE.has(String(event.importance ?? "").toLowerCase()) && (warLike || PAUSING_WORDS.test(text)))
    || (warLike && PAUSING_WORDS.test(text));
};

// Whether any event revealed between `from` (exclusive count) and `to` stops the clock.
export const pausesBetween = (events, from, to) => {
  const list = Array.isArray(events) ? events : [];
  const start = Math.max(0, Number(from) || 0);
  return list.slice(start, Math.max(start, Number(to) || 0)).some(isPausingEvent);
};

export const readAutoPause = (storage = null) => {
  const store = storageOf(storage);
  try {
    return store?.getItem(REAL_TIME_AUTOPAUSE_KEY) !== "off";
  } catch {
    return true;
  }
};

export const saveAutoPause = (on, storage = null) => {
  const store = storageOf(storage);
  try {
    store?.setItem(REAL_TIME_AUTOPAUSE_KEY, on ? "on" : "off");
  } catch { /* nothing kept */ }
};
