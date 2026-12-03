import { test } from "node:test";
import assert from "node:assert/strict";
import { onRealTimeNow, postsReachedBy, realTimeNow, setRealTimeNow } from "./realTimeNow.js";

test("only posts the clock has reached show, and the player's own always do", () => {
  const posts = [
    { id: 1, date: "1912-02-01" },
    { id: 2, date: "1912-02-20" },
    { id: 3, date: "1912-02-29", kind: "player" },
    { id: 4, date: "" },
  ];
  assert.deepEqual(postsReachedBy(posts, "1912-02-12").map((p) => p.id), [1, 3, 4]);
  assert.equal(postsReachedBy(posts, ""), posts);
  assert.equal(postsReachedBy(posts, "1912-03-01"), posts);
  assert.deepEqual(postsReachedBy(null, "1912-02-12"), []);
});

test("the clock's date is heard by whoever listens, and cleared to nothing", () => {
  const heard = [];
  const stop = onRealTimeNow((date) => heard.push(date));
  setRealTimeNow("1912-02-12");
  setRealTimeNow("1912-02-12");
  setRealTimeNow("not a date");
  stop();
  setRealTimeNow("1912-02-13");
  assert.deepEqual(heard, ["1912-02-12", ""]);
  assert.equal(realTimeNow(), "1912-02-13");
  setRealTimeNow("");
});
