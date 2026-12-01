/*! Open Historia — The Assembly of Nations: its banner behind the vault door © 2026, AGPL-3.0-or-later (see LICENSE). */
// "Давай добавим в игру существующие международные организации и возможность
// общаться с организациями" (the owner, 2026-11-30): the real organizations of
// a game's year can be brought into it, and any government can write to one.
//
// A great hall by night: the flags of its members along the top, swaying on
// their poles; a hemicycle of delegates' seats whose lamps come on, row after
// row; the rostrum at the foot with the organization's seal; and letters,
// sealed in brass, crossing the hall to the rostrum, over and over. With
// Reduce motion nothing moves: the hall is drawn with every lamp lit.
//
// Flat shapes only: nothing is a gradient, nothing purple.

import React from "react";

import { Brackets, FeatureCards, ICONS, Plate, Reveal, Rule, forever, motion, noticeDate, useNarrow, useStill } from "../updateKit.jsx";
import { ASSEMBLY_BRASS, ASSEMBLY_FACE, ASSEMBLY_GROUND, ASSEMBLY_HALL, ASSEMBLY_INK, ASSEMBLY_SOFT } from "./assemblyChrome.js";

// Members' flags: flat stripes, no country's in particular.
const FLAGS = [
  ["#c8553d", "#f2ecdc", "#2f6690"],
  ["#2a9d8f", "#f2ecdc", "#e9c46a"],
  ["#264653", "#e76f51", "#264653"],
  ["#f2ecdc", "#c8553d", "#f2ecdc"],
  ["#3a7d44", "#f2ecdc", "#c8553d"],
  ["#2f6690", "#e9c46a", "#2f6690"],
  ["#e9c46a", "#1d3557", "#e9c46a"],
  ["#c8553d", "#264653", "#e9c46a"],
  ["#f2ecdc", "#2f6690", "#c8553d"],
  ["#3a7d44", "#e9c46a", "#3a7d44"],
  ["#1d3557", "#f2ecdc", "#e76f51"],
];
// How long a letter takes to cross the hall.
const LETTER_MS = 7200;

// The hemicycle's seats: rows of arcs round the rostrum.
const ROWS = [74, 98, 122, 146];
const SEATS = ROWS.flatMap((radius, row) => {
  const count = 9 + row * 3;
  return Array.from({ length: count }, (_, at) => {
    const angle = Math.PI * (1.08 + (0.84 * at) / (count - 1));
    return { row, at, x: 400 + radius * Math.cos(angle), y: 214 + radius * Math.sin(angle) * 0.82, turn: (angle * 180) / Math.PI + 90 };
  });
});

const Envelope = () => (
  <g>
    <rect fill={ASSEMBLY_INK} height="14" rx="1.2" width="22" x="-11" y="-7" />
    <path d="M-11 -7 L0 2 L11 -7" fill="none" stroke={ASSEMBLY_HALL} strokeWidth="1.2" />
    <circle cx="0" cy="2" fill={ASSEMBLY_BRASS} r="2.6" />
  </g>
);

const Hall = ({ still }) => (
  <svg aria-hidden="true" className="oh-upd-svg" preserveAspectRatio="xMidYMid slice" style={{ display: "block", height: "100%", width: "100%" }} viewBox="0 0 800 220">
    <rect fill={ASSEMBLY_GROUND} height="220" width="800" />
    {/* The hall's columns, faint behind everything. */}
    {Array.from({ length: 9 }, (_, at) => (
      <rect fill={ASSEMBLY_HALL} height="160" key={`c${at}`} width="16" x={22 + at * 96} y="60" />
    ))}
    {/* The flags along the top, each swaying from its pole. */}
    {FLAGS.map((stripes, at) => {
      const x = 40 + at * 72;
      return (
        <g key={`f${at}`}>
          <rect fill={ASSEMBLY_BRASS} height="44" opacity="0.8" width="1.6" x={x} y="18" />
          <circle cx={x + 0.8} cy="18" fill={ASSEMBLY_BRASS} r="2" />
          {/* Each part turns about its own box (oh-upd-svg), so the flag swings from its top left, at the pole. */}
          <g style={{ transformOrigin: "left top", ...forever(still, "ohUpdSway", 3600 + (at % 4) * 500, at * 230, "cubic-bezier(0.45, 0, 0.55, 1)") }}>
            {stripes.map((colour, band) => (
              <rect fill={colour} height="7" key={`b${band}`} width="30" x={x + 1.6} y={20 + band * 7} />
            ))}
          </g>
        </g>
      );
    })}
    {/* The delegates' seats, their lamps coming on row by row. */}
    {SEATS.map((seat) => (
      <rect
        fill={seat.at % 5 === 2 ? ASSEMBLY_INK : ASSEMBLY_BRASS}
        height="5"
        key={`s${seat.row}-${seat.at}`}
        rx="1"
        style={{ transform: `translate(${seat.x}px, ${seat.y}px) rotate(${seat.turn}deg)`, transformOrigin: "0 0", ...(still ? { opacity: 0.85 } : forever(still, "ohUpdTwinkle", 4200, seat.row * 420 + seat.at * 60, "cubic-bezier(0.4, 0, 0.6, 1)")) }}
        width="9"
        x="-4.5"
        y="-2.5"
      />
    ))}
    {/* The rostrum and the organization's seal above it. */}
    <rect fill={ASSEMBLY_HALL} height="34" stroke={ASSEMBLY_BRASS} strokeWidth="1.2" width="120" x="340" y="186" />
    <g style={{ transform: "translate(400px, 168px)" }}>
      <circle fill={ASSEMBLY_GROUND} r="17" stroke={ASSEMBLY_BRASS} strokeWidth="1.6" />
      <circle fill="none" r="11" stroke={ASSEMBLY_BRASS} strokeDasharray="2 2.6" strokeWidth="1" style={{ ...forever(still, "ohUpdSpin", 24000, 0) }} />
      <path d="M-6 3 Q0 -9 6 3 M-9 6 Q0 -14 9 6" fill="none" stroke={ASSEMBLY_INK} strokeWidth="1.1" />
    </g>
    {/* Letters crossing the hall to the rostrum. */}
    {[[0, 112], [1, 92], [2, 132]].map(([at, y]) => (
      <g key={`l${at}`} style={{ transform: `translateY(${y}px)` }}>
        <g style={{ "--oh-upd-from": "-40px", "--oh-upd-to": "360px", ...(still ? { transform: `translateX(${110 + at * 90}px)` } : forever(still, "ohUpdDrift", LETTER_MS, at * (LETTER_MS / 3), "cubic-bezier(0.3, 0, 0.5, 1)")) }}>
          <g style={{ "--oh-upd-tilt": `${-6 + at * 5}deg`, ...forever(still, "ohUpdBob", 2400 + at * 300, at * 400, "cubic-bezier(0.45, 0, 0.55, 1)") }}>
            <Envelope />
          </g>
        </g>
      </g>
    ))}
    {/* The floor's edge. */}
    <rect fill={ASSEMBLY_BRASS} height="2" opacity="0.6" width="800" x="0" y="218" />
  </svg>
);

const Assembly = ({ banner, update }) => {
  const still = useStill();
  const narrow = useNarrow();
  return (
    <Plate surface={{ background: ASSEMBLY_GROUND, border: "1px solid rgba(216,178,90,0.3)", borderRadius: "4px" }}>
      <Brackets colour={ASSEMBLY_BRASS} inset="0.7rem" length="1.6rem" thickness={1.5} />
      <Reveal delay={150} style={{ borderBottom: `2px solid ${ASSEMBLY_BRASS}`, height: narrow ? "11rem" : "clamp(12rem, 25vw, 16rem)", overflow: "hidden", position: "relative" }}>
        <Hall still={still} />
      </Reveal>
      <div style={{ padding: narrow ? "1.2rem 1.1rem 1.3rem" : "1.5rem 2rem 1.7rem" }}>
        <Reveal delay={300}>
          <div style={{ color: ASSEMBLY_BRASS, fontFamily: ASSEMBLY_FACE, fontSize: "0.8rem", letterSpacing: "0.22em", textTransform: "uppercase" }}>
            Major update{update.date ? <> · {noticeDate(update.date)}</> : null}
          </div>
          <div style={{ color: ASSEMBLY_INK, fontFamily: ASSEMBLY_FACE, fontSize: narrow ? "2rem" : "clamp(2.2rem, 5.4vw, 3.2rem)", fontWeight: 700, lineHeight: 1.06, marginTop: "0.2rem", ...motion(still, "ohUpdFade", 500, 380) }}>{banner.title}</div>
          {banner.subtitle && <div style={{ color: ASSEMBLY_BRASS, fontFamily: ASSEMBLY_FACE, fontSize: "1.1rem", fontStyle: "italic", marginTop: "0.3rem" }}>{banner.subtitle}</div>}
        </Reveal>
        {banner.lead && (
          <Reveal delay={420}>
            <p style={{ color: ASSEMBLY_SOFT, fontSize: "1rem", lineHeight: 1.6, margin: "0.9rem 0 0" }}>{banner.lead}</p>
          </Reveal>
        )}
        <Rule colour={ASSEMBLY_BRASS}>
          <span style={{ color: ASSEMBLY_BRASS, display: "inline-flex" }}>{ICONS.people(18)}</span>
        </Rule>
        <FeatureCards
          accent={ASSEMBLY_BRASS}
          card={{ background: "rgba(242,236,220,0.04)", border: "1px solid rgba(216,178,90,0.24)", borderRadius: "3px" }}
          delay={520}
          font={ASSEMBLY_FACE}
          sections={banner.sections ?? []}
          soft={ASSEMBLY_SOFT}
        />
      </div>
    </Plate>
  );
};

export default Assembly;
