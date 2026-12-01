/*! Open Historia — the Strategy map update: the way between its banners © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// As the Strategy map's banner is dressed (StrategyMap.jsx): a campaign map on
// a war table. Parchment, iron-gall ink, a sealing-wax red for what is
// pressed, an engraver's serif.

export const STRATEGY_PARCHMENT = "#ecdfbf";
export const STRATEGY_PARCHMENT_DARK = "#d9c79c";
export const STRATEGY_INK = "#2a1f14";
export const STRATEGY_INK_SOFT = "rgba(42,31,20,0.78)";
export const STRATEGY_WAX = "#9e2f24";
export const STRATEGY_SEA = "#2a5b7b";
export const STRATEGY_SERIF = "\"Palatino Linotype\", Palatino, \"Book Antiqua\", Georgia, serif";

export const STRATEGY_MAP_CHROME = Object.freeze({
  button: {
    background: STRATEGY_WAX,
    border: `1px solid ${STRATEGY_PARCHMENT}`,
    borderRadius: "6px",
    color: STRATEGY_PARCHMENT,
    fontFamily: STRATEGY_SERIF,
    fontWeight: 700,
    letterSpacing: "0.06em",
  },
  arrow: {
    background: "rgba(236,223,191,0.1)",
    border: `1px solid ${STRATEGY_PARCHMENT}`,
    color: STRATEGY_PARCHMENT,
  },
  dot: { on: STRATEGY_WAX, off: "rgba(236,223,191,0.35)" },
  skip: { color: STRATEGY_PARCHMENT, fontFamily: STRATEGY_SERIF, fontStyle: "italic" },
});
