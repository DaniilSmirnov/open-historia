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
  plannedOrdersKey,
  spanForSpeed,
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

test("the clock is kept for its month and given back only for that month", async () => {
  const { saveRealTimeClock, savedRealTimeClock, forgetRealTimeClock } = await import("./realTimeClock.js");
  const items = new Map();
  const storage = { getItem: (key) => items.get(key) ?? null, setItem: (key, value) => items.set(key, value), removeItem: (key) => items.delete(key) };
  saveRealTimeClock({ recordId: "1939-10-01-r4-e9-0", day: 12.4, speed: 9 }, storage);
  assert.deepEqual(savedRealTimeClock("1939-10-01-r4-e9-0", storage), { recordId: "1939-10-01-r4-e9-0", day: 12.4, speed: REAL_TIME_SPEEDS.length - 1 });
  assert.equal(savedRealTimeClock("1939-11-01-r5-e12-0", storage), null);
  forgetRealTimeClock(storage);
  assert.equal(savedRealTimeClock("1939-10-01-r4-e9-0", storage), null);
  // Storage that throws keeps nothing and breaks nothing.
  const refusing = { getItem: () => { throw new Error("no"); }, setItem: () => { throw new Error("no"); }, removeItem: () => { throw new Error("no"); } };
  saveRealTimeClock({ recordId: "x", day: 1, speed: 1 }, refusing);
  assert.equal(savedRealTimeClock("x", refusing), null);
  forgetRealTimeClock(refusing);
});

test("a faster clock has a longer period written ahead", () => {
  assert.equal(spanForSpeed(0), 30);
  assert.equal(spanForSpeed(1), 30);
  assert.equal(spanForSpeed(2), 60);
  assert.equal(spanForSpeed(3), 90);
  assert.equal(spanForSpeed(99), 90);
  for (let speed = 1; speed < REAL_TIME_SPEEDS.length; speed += 1) {
    assert.ok(spanForSpeed(speed) >= spanForSpeed(speed - 1));
  }
});

test("only a change to the orders still planned changes the orders' key", () => {
  const a = { id: "a", status: "planned", text: "Mobilise" };
  const b = { id: "b", status: "planned", text: "Fortify Warsaw" };
  const done = { id: "c", status: "done", text: "Old" };
  assert.equal(plannedOrdersKey([a, b]), plannedOrdersKey([b, a, done]));
  assert.notEqual(plannedOrdersKey([a]), plannedOrdersKey([a, b]));
  assert.notEqual(plannedOrdersKey([a]), plannedOrdersKey([{ ...a, text: "Mobilise the reserve" }]));
  assert.equal(plannedOrdersKey(null), plannedOrdersKey([]));
});

test("a month is read in the order the clock meets it", async () => {
  const { inDateOrder, isInDateOrder, effectiveEventDates } = await import("./realTimeClock.js");
  const a = { id: "a", date: "1912-02-20" };
  const b = { id: "b", date: "" };
  const c = { id: "c", date: "1912-02-03" };
  const d = { id: "d", date: "1912-02-03" };
  assert.deepEqual(effectiveEventDates([a, b, c], "1912-02-01"), ["1912-02-20", "1912-02-20", "1912-02-03"]);
  // The undated one stays behind the one before it; same-day ones keep their order.
  assert.deepEqual(inDateOrder([a, b, c, d], "1912-02-01").map((e) => e.id), ["c", "d", "a", "b"]);
  assert.equal(isInDateOrder([a, b, c, d], "1912-02-01"), false);
  assert.equal(isInDateOrder([c, d, a, b], "1912-02-01"), true);
  // One written early but dated late no longer holds the rest back.
  assert.equal(eventsReachedBy(inDateOrder([a, c, d], "1912-02-01"), "1912-02-05"), 2);
  assert.deepEqual(inDateOrder(null), []);
});

import { isPausingEvent, pausesBetween } from "./realTimeClock.js";

test("auto-pause stops on player-related wars, losses and peace offers only", () => {
  assert.equal(isPausingEvent({ playerRelated: true, importance: "major", title: "Germany declares war on you" }), true);
  assert.equal(isPausingEvent({ playerRelated: true, importance: "major", title: "Paris captured" }), true);
  assert.equal(isPausingEvent({ playerRelated: true, importance: "high", tags: ["Diplomacy"], title: "Peace offered" }), true);
  assert.equal(isPausingEvent({ playerRelated: false, importance: "major", title: "France declares war on Spain" }), false);
  assert.equal(isPausingEvent({ playerRelated: true, importance: "minor", title: "Harvest festival" }), false);
  assert.equal(pausesBetween([{}, { playerRelated: true, importance: "major", title: "War declared on you" }], 0, 1), false);
  assert.equal(pausesBetween([{}, { playerRelated: true, importance: "major", title: "War declared on you" }], 1, 2), true);
});

test("the clock slows to wait for the period being written instead of standing at its end", async () => {
  const { pacedDayMs, writeLeftMs, nextWriteEstimate, REAL_TIME_PACED_SLOWEST_MS, REAL_TIME_DEFAULT_WRITE_MS } = await import("./realTimeClock.js");
  // Nothing being written: the speed as chosen.
  assert.equal(pacedDayMs(3, 0, 90, 0), REAL_TIME_SPEEDS[3]);
  // 90 s of writing left over 90 days at the fastest speed: a second a day, so
  // the clock reaches the end as the writing lands, not 63 s before it.
  assert.equal(pacedDayMs(3, 0, 90, 90000), 1000);
  // Slower than the writing needs: unchanged.
  assert.equal(pacedDayMs(0, 0, 30, 30000), REAL_TIME_SPEEDS[0]);
  // Never slower than the cap, even on the last day.
  assert.equal(pacedDayMs(3, 89.9, 90, 60000), REAL_TIME_PACED_SLOWEST_MS);
  assert.equal(pacedDayMs(3, 90, 90, 60000), REAL_TIME_SPEEDS[3]);
  // Time left: the estimate less what passed, never under a quarter of it.
  assert.equal(writeLeftMs(1000, 31000, 90000), 60000);
  assert.equal(writeLeftMs(0, 500000, 80000), 20000);
  assert.equal(writeLeftMs(0, 0), REAL_TIME_DEFAULT_WRITE_MS);
  // The estimate follows what was measured, halfway each time.
  assert.equal(nextWriteEstimate(90000, 150000), 120000);
  assert.equal(nextWriteEstimate(0, 70000), 70000);
  assert.equal(nextWriteEstimate(90000, NaN), 90000);
});

test("a day may be given its own length", () => {
  assert.equal(advanceDay(0, 1000, 3, 30, 1000), 1);
  assert.equal(advanceDay(0, 1000, 3, 30, 0), 1000 / REAL_TIME_SPEEDS[3]);
});
