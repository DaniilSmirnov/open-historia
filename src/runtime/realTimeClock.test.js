import { test } from "node:test";
import assert from "node:assert/strict";
import {
  REAL_TIME_SPEEDS,
  advanceDay,
  clampSpeed,
  eventsReachedBy,
  liveDateOf,
  monthLength,
  monthPlayed,
} from "./realTimeClock.js";

test("a month's length is its whole days, and nothing for a date the calendar cannot place", () => {
  assert.equal(monthLength("1939-09-01", "1939-10-01"), 30);
  assert.equal(monthLength("1939-09-01", "1939-09-01"), 0);
  assert.equal(monthLength("Third Age 3019", "1939-10-01"), 0);
  // BC counts forwards like any other year.
  assert.equal(monthLength("-0218-03-01", "-0218-03-31"), 30);
});

test("the clock moves a day per the speed's milliseconds and stops at the month's end", () => {
  assert.equal(advanceDay(0, REAL_TIME_SPEEDS[0], 0, 30), 1);
  assert.equal(advanceDay(0, REAL_TIME_SPEEDS[3] / 2, 3, 30), 0.5);
  assert.equal(advanceDay(29.5, 60000, 3, 30), 30);
  assert.equal(advanceDay(5, -100, 1, 30), 5);
});

test("a speed outside the list is brought inside it", () => {
  assert.equal(clampSpeed(-3), 0);
  assert.equal(clampSpeed(99), REAL_TIME_SPEEDS.length - 1);
  assert.equal(clampSpeed("2"), 2);
  assert.equal(clampSpeed("fast"), 1);
});

test("the date shown is the whole day the clock has reached", () => {
  assert.equal(liveDateOf("1939-09-01", 0), "1939-09-01");
  assert.equal(liveDateOf("1939-09-01", 2.9), "1939-09-03");
  assert.equal(liveDateOf("1939-09-28", 5), "1939-10-03");
  assert.equal(liveDateOf("-0218-12-30", 3), "-0217-01-02");
  assert.equal(liveDateOf("not a date", 3), "");
});

test("events are reached in reveal order, up to the first one still to come", () => {
  const events = [
    { date: "1939-09-01" },
    { date: "1939-09-03" },
    { date: "" },
    { date: "1939-09-17" },
    { date: "1939-09-10" },
  ];
  assert.equal(eventsReachedBy(events, "1939-08-31"), 0);
  assert.equal(eventsReachedBy(events, "1939-09-01"), 1);
  // The undated one goes with the one before it.
  assert.equal(eventsReachedBy(events, "1939-09-05"), 3);
  // One out of order waits for the one before it.
  assert.equal(eventsReachedBy(events, "1939-09-12"), 3);
  assert.equal(eventsReachedBy(events, "1939-09-30"), 5);
  assert.equal(eventsReachedBy(null, "1939-09-30"), 0);
  assert.equal(eventsReachedBy(events, ""), 0);
});

test("a month is played once the clock reaches its length", () => {
  assert.equal(monthPlayed(29.9, 30), false);
  assert.equal(monthPlayed(30, 30), true);
  assert.equal(monthPlayed(0, 0), true);
});
