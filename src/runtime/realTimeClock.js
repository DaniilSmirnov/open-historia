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

// The speed index, kept inside the list.
export const clampSpeed = (speed) => {
  const index = Math.trunc(Number(speed));
  if (!Number.isFinite(index)) return REAL_TIME_DEFAULT_SPEED;
  return Math.max(0, Math.min(REAL_TIME_SPEEDS.length - 1, index));
};

// Whole days a month runs, from its first date to its last; 0 when either is
// not a game date or the month does not move the clock.
export const monthLength = (fromDate, toDate) => {
  const days = diffGameDays(fromDate, toDate);
  return Number.isFinite(days) && days > 0 ? days : 0;
};

// The clock moved on by `elapsedMs` of real time at `speed`, never past the
// month's end. `day` counts from 0 (the month's first date) and may be a
// fraction: the date shown is the whole day it has reached.
export const advanceDay = (day, elapsedMs, speed, length) => {
  const start = Math.max(0, Number(day) || 0);
  const ms = Math.max(0, Number(elapsedMs) || 0);
  const perDay = REAL_TIME_SPEEDS[clampSpeed(speed)];
  const end = Math.max(0, Number(length) || 0);
  return Math.min(end, start + ms / perDay);
};

// The date the clock reads on `day` of a month that began on `fromDate`.
export const liveDateOf = (fromDate, day) => {
  if (!isGameDate(fromDate)) return "";
  return addGameDays(fromDate, Math.floor(Math.max(0, Number(day) || 0))) || fromDate;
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
