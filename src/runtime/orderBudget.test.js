import { test } from "node:test";
import assert from "node:assert/strict";
import { ORDERS_PER_TURN, canQueueOrder, countsTowardOrderBudget, orderCostNote, ordersLeft, ordersQueued } from "./orderBudget.js";

const order = (extra = {}) => ({ kind: "action", source: "manual", status: "planned", text: "Raise taxes", ...extra });

test("only the player's planned orders in words count", () => {
  assert.equal(countsTowardOrderBudget(order()), true);
  assert.equal(countsTowardOrderBudget(order({ source: "suggested" })), true);
  assert.equal(countsTowardOrderBudget(order({ status: "resolved" })), false);
  assert.equal(countsTowardOrderBudget(order({ kind: "chat" })), false);
  assert.equal(countsTowardOrderBudget(order({ source: "order" })), false);
  assert.equal(countsTowardOrderBudget(order({ unitRevert: { unitId: "u1" } })), false);
  assert.equal(countsTowardOrderBudget(null), false);
});

test("a turn holds at most ORDERS_PER_TURN orders", () => {
  const full = Array.from({ length: ORDERS_PER_TURN }, () => order());
  assert.equal(ordersQueued(full), ORDERS_PER_TURN);
  assert.equal(ordersLeft(full), 0);
  assert.equal(canQueueOrder(full), false);
  // Troop orders and resolved orders leave room.
  const mixed = [...full.slice(1), order({ source: "order" }), order({ status: "resolved" })];
  assert.equal(ordersLeft(mixed), 1);
  assert.equal(canQueueOrder(mixed), true);
  assert.equal(ordersLeft(undefined), ORDERS_PER_TURN);
});

test("the skip is told the orders cost something only when there are some", () => {
  assert.equal(orderCostNote([]), "");
  assert.match(orderCostNote([order(), order()]), /These 2 orders are given by one government/);
  assert.match(orderCostNote([order()]), /^\[Cost of Orders\] This order is given/);
});
