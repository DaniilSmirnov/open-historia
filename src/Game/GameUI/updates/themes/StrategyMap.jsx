/*! Open Historia — the Strategy map: its banner behind the vault door © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A new map style that paints the world as a grand strategy game's campaign
// map ("I love EU4 and HOI3 and want the map to look like that", the owner's
// fork, 2026-11-30). Its banner is that map, on a war table: a parchment page,
// iron-gall ink, an engraver's serif. Across the top a made-up coast is drawn
// as the new map draws the world: the sea in bands of depth, pale along the
// shore; three realms in solid colours with the mountains shaded through
// them; the borders inked in, one after another; each realm's name curved
// across its land; a compass turning in, a ship sailing past, waves bobbing.
// A realm is a key: touched, it is lifted and its name stands out. With
// Reduce motion everything is drawn where it ends.
//
// Flat shapes only: nothing is a gradient, nothing purple.

import React, { useState } from "react";

import { Brackets, FeatureCards, ICONS, Plate, Reveal, Rule, forever, motion, noticeDate, useNarrow, useStill } from "../updateKit.jsx";
import {
  STRATEGY_INK,
  STRATEGY_INK_SOFT,
  STRATEGY_PARCHMENT,
  STRATEGY_PARCHMENT_DARK,
  STRATEGY_SEA,
  STRATEGY_SERIF,
  STRATEGY_WAX,
} from "./strategyMapChrome.js";

// How long a realm takes to step back when another is picked.
const PICK_MS = 400;
const stepping = (still) => (still ? {} : { transition: `opacity ${PICK_MS}ms cubic-bezier(0.4, 0, 0.6, 1)` });

// The coast of a made-up land in the 800 by 240 picture, and the realms it is
// divided into, each with its colour and its name along a curve.
const LAND = "M120 228 C96 190 128 150 170 136 C204 124 214 92 252 78 C300 60 344 74 382 58 C432 38 492 46 532 70 C574 94 620 86 660 104 C708 126 712 168 690 196 C676 214 684 230 690 240 L150 240 C138 236 128 236 120 228 Z";
const REALMS = [
  {
    key: "west",
    label: "Western realm",
    name: "ALDEMARCH",
    fill: "#b8553f",
    clip: "M100 240 L100 60 L300 50 C296 110 316 160 300 240 Z",
    curve: "M118 200 C170 150 230 126 296 116",
  },
  {
    key: "middle",
    label: "Middle realm",
    name: "VELSHORE",
    fill: "#c99a3c",
    clip: "M300 240 C316 160 296 110 300 50 L520 40 C500 110 530 170 500 240 Z",
    curve: "M326 170 C370 140 430 136 482 150",
  },
  {
    key: "east",
    label: "Eastern realm",
    name: "KORVANE",
    fill: "#5f7f4a",
    clip: "M500 240 C530 170 500 110 520 40 L720 40 L720 240 Z",
    curve: "M540 200 C580 160 628 140 676 146",
  },
];
// The borders between them, inked in after the land is laid.
const BORDERS = [
  "M300 72 C296 110 316 160 300 240",
  "M516 64 C500 110 530 170 500 240",
];
// Ridges of mountains, drawn as a strategy map's hachures.
const MOUNTAINS = [[236, 180], [258, 170], [280, 180], [404, 112], [428, 100], [452, 112], [590, 160], [612, 150], [634, 162]];
// The sea's bands, each an outline of the coast a step further out.
const SEA_BANDS = [
  { width: 70, colour: "#24506f" },
  { width: 44, colour: "#2f6685" },
  { width: 24, colour: "#3f7d95" },
  { width: 10, colour: "#5d97a7" },
];

const CampaignMap = ({ still, picked, onPick }) => (
  <svg aria-hidden="true" className="oh-upd-svg" preserveAspectRatio="xMidYMid slice" style={{ display: "block", height: "100%", width: "100%" }} viewBox="0 0 800 240">
    <defs>
      <clipPath id="oh-strategy-land"><path d={LAND} /></clipPath>
      {REALMS.map((realm) => <path d={realm.curve} id={`oh-strategy-curve-${realm.key}`} key={realm.key} />)}
    </defs>
    {/* The deep sea, then its bands toward the shore. */}
    <rect fill="#1d3d5d" height="240" width="800" />
    {SEA_BANDS.map((band, at) => (
      <path d={LAND} fill="none" key={band.width} stroke={band.colour} strokeLinejoin="round" strokeWidth={band.width} style={motion(still, "ohUpdFade", 700, 120 + at * 140)} />
    ))}
    {/* Waves bobbing on the open sea. */}
    {[[60, 60], [740, 70], [48, 150], [760, 180], [700, 24], [90, 22]].map(([x, y], at) => (
      <path d={`M${x} ${y} q6 -6 12 0 q6 6 12 0`} fill="none" key={`${x}-${y}`} stroke="#8fb6c4" strokeLinecap="round" strokeWidth="1.6" style={forever(still, "ohUpdPulse", 2600 + at * 300, at * 400, "cubic-bezier(0.4, 0, 0.6, 1)")} />
    ))}
    {/* The land: parchment, then each realm's colour over it. */}
    <path d={LAND} fill="#cdbd91" style={motion(still, "ohUpdFade", 600, 500)} />
    <g clipPath="url(#oh-strategy-land)">
      {REALMS.map((realm, at) => (
        <path
          d={realm.clip}
          fill={realm.fill}
          key={realm.key}
          style={{
            opacity: picked && picked !== realm.key ? 0.55 : 0.92,
            ...stepping(still),
            ...motion(still, "ohUpdFade", 700, 760 + at * 180),
          }}
        />
      ))}
      {/* The mountains shaded through every colour. */}
      {MOUNTAINS.map(([x, y], at) => (
        <g key={`${x}-${y}`} style={motion(still, "ohUpdRise", 500, 1300 + at * 60)}>
          <path d={`M${x - 14} ${y + 10} L${x} ${y - 12} L${x + 14} ${y + 10} Z`} fill="rgba(42,31,20,0.28)" />
          <path d={`M${x} ${y - 12} L${x + 14} ${y + 10} L${x + 2} ${y + 10} Z`} fill="rgba(42,31,20,0.32)" />
          <path d={`M${x - 14} ${y + 10} L${x} ${y - 12} L${x + 14} ${y + 10}`} fill="none" stroke={STRATEGY_INK} strokeLinejoin="round" strokeWidth="1.2" />
        </g>
      ))}
      {/* Province lines, faint ink. */}
      {["M160 170 C200 180 240 200 260 240", "M380 120 C400 160 420 190 410 240", "M600 110 C620 150 640 180 690 190"].map((d, at) => (
        <path d={d} fill="none" key={d} stroke="rgba(42,31,20,0.4)" strokeDasharray="3 3" strokeWidth="1" style={motion(still, "ohUpdFade", 600, 1500 + at * 120)} />
      ))}
      {/* The borders, inked in one after another. */}
      {BORDERS.map((d, at) => (
        <path
          d={d}
          fill="none"
          key={d}
          stroke={STRATEGY_INK}
          strokeLinecap="round"
          strokeWidth="3"
          style={still ? null : { strokeDasharray: 240, "--oh-upd-length": 240, ...motion(still, "ohUpdDraw", 1100, 1700 + at * 400, "cubic-bezier(0.45, 0, 0.2, 1)") }}
        />
      ))}
    </g>
    {/* The coast, inked. */}
    <path d={LAND} fill="none" stroke={STRATEGY_INK} strokeLinejoin="round" strokeWidth="2.2" style={still ? null : { strokeDasharray: 1400, "--oh-upd-length": 1400, ...motion(still, "ohUpdDraw", 1800, 400, "cubic-bezier(0.45, 0, 0.2, 1)") }} />
    {/* Each realm's name, curved across its land. */}
    {REALMS.map((realm, at) => (
      <text
        fill={picked === realm.key ? STRATEGY_PARCHMENT : "#f6efdc"}
        fontFamily={STRATEGY_SERIF}
        fontSize={picked === realm.key ? 22 : 19}
        fontWeight="700"
        key={realm.key}
        letterSpacing="3"
        paintOrder="stroke"
        stroke={picked === realm.key ? STRATEGY_WAX : STRATEGY_INK}
        strokeLinejoin="round"
        strokeWidth="3.5"
        style={motion(still, "ohUpdFade", 800, 2300 + at * 250)}
      >
        <textPath href={`#oh-strategy-curve-${realm.key}`} startOffset="50%" textAnchor="middle">{realm.name}</textPath>
      </text>
    ))}
    {/* A ship sailing past along the southern sea. */}
    <g style={{ "--oh-upd-from": "-60px", "--oh-upd-to": "860px", ...forever(still, "ohUpdDrift", 26000, -9000) }}>
      <g style={{ transform: "translate(0px, 18px)" }}>
        <path d="M0 10 L26 10 L22 16 L4 16 Z" fill={STRATEGY_INK} />
        <path d="M12 10 L12 -8 L24 6 Z" fill={STRATEGY_PARCHMENT} stroke={STRATEGY_INK} strokeWidth="1" />
        <path d="M11 10 L11 -4 L3 7 Z" fill={STRATEGY_PARCHMENT_DARK} stroke={STRATEGY_INK} strokeWidth="1" />
      </g>
    </g>
    {/* The compass, turning in. */}
    <g style={{ transform: "translate(752px, 196px)" }}>
      <g style={motion(still, "ohUpdTurn", 1200, 900)}>
        <circle cx="0" cy="0" fill="none" r="26" stroke={STRATEGY_PARCHMENT} strokeWidth="1.4" />
        <circle cx="0" cy="0" fill="none" r="20" stroke={STRATEGY_PARCHMENT} strokeDasharray="2 3" strokeWidth="1" />
        <path d="M0 -30 L6 0 L0 30 L-6 0 Z" fill={STRATEGY_PARCHMENT} />
        <path d="M-30 0 L0 -5 L30 0 L0 5 Z" fill={STRATEGY_PARCHMENT_DARK} />
        <path d="M0 -30 L6 0 L-6 0 Z" fill={STRATEGY_WAX} />
      </g>
    </g>
    {/* The realms are keys (the buttons below the picture); this is their place. */}
    {REALMS.map((realm) => (
      <path
        d={realm.clip}
        fill="transparent"
        key={realm.key}
        onClick={() => onPick(realm.key)}
        style={{ clipPath: "url(#oh-strategy-land)", cursor: "pointer", pointerEvents: "auto" }}
      />
    ))}
  </svg>
);

// The realms as keys under the picture: touched, one is lifted out.
const RealmKeys = ({ picked, onPick, narrow }) => (
  <div aria-label="Pick a realm" role="group" style={{ bottom: "0.6rem", display: "flex", flexWrap: "wrap", gap: "0.35rem", left: narrow ? "0.5rem" : "0.7rem", position: "absolute" }}>
    {REALMS.map((realm) => {
      const on = picked === realm.key;
      return (
        <button
          aria-label={realm.label}
          aria-pressed={on}
          className="oh-tap"
          key={realm.key}
          onClick={() => onPick(on ? null : realm.key)}
          style={{
            alignItems: "center",
            background: on ? STRATEGY_WAX : "rgba(236,223,191,0.88)",
            border: `1px solid ${STRATEGY_INK}`,
            borderRadius: "4px",
            color: on ? STRATEGY_PARCHMENT : STRATEGY_INK,
            cursor: "pointer",
            display: "inline-flex",
            fontFamily: STRATEGY_SERIF,
            fontSize: narrow ? "0.68rem" : "0.78rem",
            fontWeight: 700,
            gap: "0.35rem",
            letterSpacing: "0.08em",
            minHeight: "2rem",
            padding: narrow ? "0 0.45rem" : "0 0.7rem",
            touchAction: "manipulation",
          }}
          type="button"
        >
          <span aria-hidden="true" style={{ background: realm.fill, border: `1px solid ${STRATEGY_INK}`, display: "inline-block", height: "0.7rem", width: "0.7rem" }} />
          {realm.name}
        </button>
      );
    })}
  </div>
);

const StrategyMap = ({ banner, update }) => {
  const still = useStill();
  const narrow = useNarrow();
  const [picked, setPicked] = useState(null);
  return (
    <Plate surface={{ background: STRATEGY_PARCHMENT, border: `1px solid ${STRATEGY_INK}`, borderRadius: "6px" }}>
      <Brackets colour={STRATEGY_INK} inset="0.6rem" length="1.6rem" thickness={1.5} />
      <Reveal delay={120} style={{ borderBottom: `2px solid ${STRATEGY_INK}`, height: narrow ? "12rem" : "clamp(13rem, 28vw, 17.5rem)", overflow: "hidden", position: "relative" }}>
        <CampaignMap onPick={(key) => setPicked((now) => (now === key ? null : key))} picked={picked} still={still} />
        <RealmKeys narrow={narrow} onPick={setPicked} picked={picked} />
      </Reveal>
      <div style={{ padding: narrow ? "1.2rem 1.1rem 1.3rem" : "1.5rem 2rem 1.7rem" }}>
        <Reveal delay={300}>
          <div style={{ color: STRATEGY_WAX, fontFamily: STRATEGY_SERIF, fontSize: "0.8rem", fontVariant: "small-caps", letterSpacing: "0.18em" }}>
            Major update{update.date ? <> · {noticeDate(update.date)}</> : null}
          </div>
          <div style={{ color: STRATEGY_INK, fontFamily: STRATEGY_SERIF, fontSize: narrow ? "2.1rem" : "clamp(2.3rem, 6vw, 3.2rem)", fontWeight: 700, letterSpacing: "0.04em", lineHeight: 1.05, marginTop: "0.2rem" }}>{banner.title}</div>
          {banner.subtitle && <div style={{ color: STRATEGY_SEA, fontFamily: STRATEGY_SERIF, fontSize: "1.05rem", fontStyle: "italic", marginTop: "0.25rem" }}>{banner.subtitle}</div>}
        </Reveal>
        {banner.lead && (
          <Reveal delay={420}>
            <p style={{ color: STRATEGY_INK_SOFT, fontFamily: STRATEGY_SERIF, fontSize: "1rem", lineHeight: 1.6, margin: "0.9rem 0 0" }}>{banner.lead}</p>
          </Reveal>
        )}
        <Rule colour={STRATEGY_INK}>
          <span style={{ color: STRATEGY_WAX, display: "inline-flex" }}>{ICONS.map(18)}</span>
        </Rule>
        <FeatureCards
          accent={STRATEGY_WAX}
          caps={false}
          card={{ background: "rgba(42,31,20,0.05)", border: "1px solid rgba(42,31,20,0.3)", borderRadius: "4px", color: STRATEGY_INK }}
          delay={520}
          font={STRATEGY_SERIF}
          sections={banner.sections ?? []}
          soft={STRATEGY_INK_SOFT}
        />
      </div>
    </Plate>
  );
};

export default StrategyMap;
