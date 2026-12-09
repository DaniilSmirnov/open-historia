/*! Open Historia — how many orders a government can give in one turn. */
// Run the tests: node --test src/runtime/orderBudget.test.js
//
// Orders were free and unlimited: a turn could carry twenty decrees, and the
// simulation carried out every one as if the state had the money, the men and
// the attention for all of them at once. Now a turn holds at most
// ORDERS_PER_TURN of the player's own orders (typed or queued from a
// suggestion), and the time skip is told that the orders it is given share one
// government's means, so an ambitious list costs something and competes.
//
// Troop orders given on the map (a unit's move or removal) do not count: they
// are moves of forces already on the map, and the map limits those. Chats do
// not count either.
//
// Import-free: plain rules, tested under bare node.

export const ORDERS_PER_TURN = 5;

const asText = (value) => String(value ?? "").trim();

// An order the budget counts: a planned action the player gave in words.
export const countsTowardOrderBudget = (action) => {
  if (!action || typeof action !== "object") return false;
  if (asText(action.status || "planned") !== "planned") return false;
  if (asText(action.kind || "action") === "chat") return false;
  // A troop order from the map: it carries a revert, or comes from the map's
  // own order source.
  if (action.unitRevert || asText(action.source) === "order") return false;
  return true;
};

export const ordersQueued = (actions) =>
  (Array.isArray(actions) ? actions : []).filter(countsTowardOrderBudget).length;

export const ordersLeft = (actions, limit = ORDERS_PER_TURN) =>
  Math.max(0, limit - ordersQueued(actions));

export const canQueueOrder = (actions, limit = ORDERS_PER_TURN) =>
  ordersLeft(actions, limit) > 0;

// What the time skip is told beside the player's orders. Said only when there
// are orders: the cost is what they draw on, not a rule about doing nothing.
export const orderCostNote = (actions) => {
  const count = ordersQueued(actions);
  if (count === 0) return "";
  return [
    `[Cost of Orders] ${count === 1 ? "This order is" : `These ${count} orders are`} given by one government with one treasury, one army and one stock of political capital for this period.`,
    "Each order draws on them in proportion to its ambition: a reform, a campaign, a programme or a subsidy costs money, manpower or goodwill, and that cost shows in the events and the stat sheet (budget balance, public debt, stability) the period records.",
    "Orders that together ask more than the state can carry at once compete: the larger ones succeed only in part, are delayed or are paid for by cuts elsewhere. Nothing is free because it was ordered.",
  ].join(" ");
};
