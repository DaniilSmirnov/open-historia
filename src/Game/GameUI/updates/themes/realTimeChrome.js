/*! Open Historia — the Real time update: the way between its banners © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// As the Real time banner is dressed (RealTime.jsx): a station clock at night.
// A deep blue-green dial room, brass hands and fittings, a paper calendar, an
// ember red for the day the clock stands on, a plain engineered letter.

export const REAL_TIME_GROUND = "#0f1d26";
export const REAL_TIME_PANEL = "#16293a";
export const REAL_TIME_BRASS = "#d9a441";
export const REAL_TIME_BRASS_DARK = "#9c7124";
export const REAL_TIME_PAPER = "#efe6d2";
export const REAL_TIME_INK = "#1b2a33";
export const REAL_TIME_EMBER = "#d0573f";
export const REAL_TIME_TEAL = "#4a9c94";
export const REAL_TIME_SOFT = "rgba(239,230,210,0.78)";
export const REAL_TIME_FAINT = "rgba(239,230,210,0.16)";
export const REAL_TIME_FONT = "\"Bahnschrift\", \"DIN Alternate\", \"Segoe UI\", \"Helvetica Neue\", Arial, sans-serif";

export const REAL_TIME_CHROME = Object.freeze({
  button: {
    background: REAL_TIME_BRASS,
    border: `1px solid ${REAL_TIME_PAPER}`,
    borderRadius: "999px",
    color: REAL_TIME_INK,
    fontFamily: REAL_TIME_FONT,
    fontWeight: 700,
    letterSpacing: "0.08em",
    textTransform: "uppercase",
  },
  arrow: {
    background: "rgba(217,164,65,0.12)",
    border: `1px solid ${REAL_TIME_BRASS}`,
    color: REAL_TIME_BRASS,
  },
  dot: { on: REAL_TIME_EMBER, off: "rgba(239,230,210,0.3)" },
  skip: { color: REAL_TIME_SOFT, fontFamily: REAL_TIME_FONT, letterSpacing: "0.06em" },
});
