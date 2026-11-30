/*! Open Historia — The Assembly of Nations: the way between its banners © 2026, AGPL-3.0-or-later (see LICENSE). */
// As the Assembly's banners are dressed (Assembly.jsx): a hall's night blue,
// its brass, and a formal serif hand, like a charter's.

export const ASSEMBLY_GROUND = "#0f1b26";
export const ASSEMBLY_HALL = "#16273a";
export const ASSEMBLY_BRASS = "#d8b25a";
export const ASSEMBLY_INK = "#f2ecdc";
export const ASSEMBLY_SOFT = "rgba(242,236,220,0.74)";
export const ASSEMBLY_FAINT = "rgba(242,236,220,0.3)";
export const ASSEMBLY_FACE = "Georgia, \"Times New Roman\", serif";

export const ASSEMBLY_CHROME = Object.freeze({
  button: {
    background: ASSEMBLY_BRASS,
    border: `1px solid ${ASSEMBLY_BRASS}`,
    borderRadius: "3px",
    color: "#14202b",
    fontFamily: ASSEMBLY_FACE,
    fontWeight: 700,
    letterSpacing: "0.06em",
  },
  arrow: {
    background: "rgba(216,178,90,0.08)",
    border: `1px solid ${ASSEMBLY_BRASS}`,
    borderRadius: "3px",
    color: ASSEMBLY_BRASS,
  },
  dot: { on: ASSEMBLY_BRASS, off: "rgba(242,236,220,0.26)", radius: "1px" },
  skip: { color: ASSEMBLY_SOFT, fontFamily: ASSEMBLY_FACE, letterSpacing: "0.04em" },
});
