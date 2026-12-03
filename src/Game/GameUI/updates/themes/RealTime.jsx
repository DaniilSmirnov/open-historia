/*! Open Historia — Real time: its banner behind the vault door © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The update that lets the days run on their own: a month written ahead,
// played day by day with pause and speeds, cut where the player wants to act.
// Its banner is a station clock at night. On the left a brass dial whose hands
// turn, a day for each turn of the long one; on the right a month of calendar
// pages sliding past an ember marker, the day the clock stands on, some pages
// carrying the pin of an event. Under the picture the clock's own controls:
// pause, and four speeds that really drive the picture. With Reduce motion
// everything is drawn where it ends, and the controls are left out.
//
// Flat shapes only: nothing is a gradient, nothing purple.

import React, { useState } from "react";

import { Brackets, FeatureCards, ICONS, Plate, Reveal, Rule, forever, motion, noticeDate, useNarrow, useStill } from "../updateKit.jsx";
import {
  REAL_TIME_BRASS,
  REAL_TIME_BRASS_DARK,
  REAL_TIME_EMBER,
  REAL_TIME_FAINT,
  REAL_TIME_FONT,
  REAL_TIME_GROUND,
  REAL_TIME_INK,
  REAL_TIME_PANEL,
  REAL_TIME_PAPER,
  REAL_TIME_SOFT,
  REAL_TIME_TEAL,
} from "./realTimeChrome.js";

// Paused, every motion in the picture holds where it is.
const STYLE_ID = "oh-update-real-time-styles";
if (typeof document !== "undefined" && !document.getElementById(STYLE_ID)) {
  const style = document.createElement("style");
  style.id = STYLE_ID;
  // i18n-ignore
  style.textContent = `
  .oh-real-time-held * { animation-play-state: paused !important; }
  `;
  document.head.appendChild(style);
}

// Real milliseconds a day lasts in the picture at each speed.
const DAY_MS = [1200, 700, 380, 200];
// The month on the calendar, and where the clock's marker stands.
const DAYS = 30;
const CARD = 64;
const MARKER_X = 330;
// The days that carry an event's pin, and its colour.
const PINS = { 3: REAL_TIME_EMBER, 8: REAL_TIME_TEAL, 13: REAL_TIME_BRASS, 19: REAL_TIME_EMBER, 24: REAL_TIME_TEAL, 28: REAL_TIME_BRASS };
const DIAL = { x: 128, y: 120, r: 92 };
// On a phone the picture keeps its left side, the dial and today's page.
// i18n-ignore
const FIT = { narrow: "xMinYMid slice", wide: "xMidYMid slice" };

const Dial = ({ still, dayMs }) => (
  <g>
    <circle cx={DIAL.x} cy={DIAL.y} fill={REAL_TIME_PANEL} r={DIAL.r + 8} stroke={REAL_TIME_BRASS_DARK} strokeWidth="3" />
    <circle cx={DIAL.x} cy={DIAL.y} fill={REAL_TIME_PAPER} r={DIAL.r} stroke={REAL_TIME_BRASS} strokeWidth="4" style={motion(still, "ohUpdFade", 600, 200)} />
    {Array.from({ length: 60 }, (_, at) => {
      const angle = (at / 60) * Math.PI * 2;
      const long = at % 5 === 0;
      const inner = DIAL.r - (long ? 16 : 8);
      return (
        <line
          key={at}
          stroke={REAL_TIME_INK}
          strokeLinecap="round"
          strokeWidth={long ? 3 : 1.2}
          x1={DIAL.x + Math.sin(angle) * inner}
          x2={DIAL.x + Math.sin(angle) * (DIAL.r - 5)}
          y1={DIAL.y - Math.cos(angle) * inner}
          y2={DIAL.y - Math.cos(angle) * (DIAL.r - 5)}
        />
      );
    })}
    <text fill={REAL_TIME_INK} fontFamily={REAL_TIME_FONT} fontSize="11" fontWeight="700" letterSpacing="2" textAnchor="middle" x={DIAL.x} y={DIAL.y + 40}>
      DAYS
    </text>
    {/* The hour hand, a turn every twelve days. A ring the size of the dial
        keeps each hand turning about the dial's middle. */}
    <g style={forever(still, "ohUpdSpin", dayMs * 12)}>
      <circle cx={DIAL.x} cy={DIAL.y} fill="none" r={DIAL.r} />
      <path d={`M${DIAL.x - 4} ${DIAL.y + 10} L${DIAL.x} ${DIAL.y - 50} L${DIAL.x + 4} ${DIAL.y + 10} Z`} fill={REAL_TIME_INK} />
    </g>
    {/* The long hand, a turn a day. */}
    <g style={forever(still, "ohUpdSpin", dayMs)}>
      <circle cx={DIAL.x} cy={DIAL.y} fill="none" r={DIAL.r} />
      <path d={`M${DIAL.x - 2.5} ${DIAL.y + 14} L${DIAL.x} ${DIAL.y - 76} L${DIAL.x + 2.5} ${DIAL.y + 14} Z`} fill={REAL_TIME_EMBER} />
    </g>
    <circle cx={DIAL.x} cy={DIAL.y} fill={REAL_TIME_BRASS} r="6" stroke={REAL_TIME_INK} strokeWidth="1.5" />
  </g>
);

const Calendar = ({ still, dayMs }) => {
  const travel = (DAYS - 1) * CARD;
  return (
    <g>
      <defs>
        <clipPath id="oh-real-time-window"><rect height="240" width={800 - 250} x="250" y="0" /></clipPath>
      </defs>
      {/* The rail the month runs along. */}
      <line stroke={REAL_TIME_FAINT} strokeWidth="2" x1="250" x2="800" y1="168" y2="168" />
      <g clipPath="url(#oh-real-time-window)">
        <g style={{ "--oh-upd-from": "0px", "--oh-upd-to": `${-travel}px`, ...forever(still, "ohUpdDrift", dayMs * (DAYS - 1)) }}>
          {Array.from({ length: DAYS }, (_, at) => {
            const x = MARKER_X - CARD / 2 + 5 + at * CARD;
            const pin = PINS[at + 1];
            return (
              <g key={at}>
                <rect fill={REAL_TIME_PAPER} height="84" rx="4" stroke={REAL_TIME_INK} strokeWidth="1" width={CARD - 10} x={x} y="76" />
                <rect fill={REAL_TIME_BRASS} height="15" rx="2" width={CARD - 10} x={x} y="76" />
                <text fill={REAL_TIME_INK} fontFamily={REAL_TIME_FONT} fontSize="26" fontWeight="700" textAnchor="middle" x={x + (CARD - 10) / 2} y="134">{at + 1}</text>
                {pin && (
                  <g>
                    <line stroke={REAL_TIME_INK} strokeWidth="1.6" x1={x + CARD - 18} x2={x + CARD - 18} y1="60" y2="84" />
                    <path d={`M${x + CARD - 18} 60 l14 5 l-14 5 Z`} fill={pin} stroke={REAL_TIME_INK} strokeWidth="1" />
                  </g>
                )}
              </g>
            );
          })}
        </g>
      </g>
      {/* The day the clock stands on. */}
      <g style={motion(still, "ohUpdRise", 600, 700)}>
        <rect fill="none" height="100" rx="7" stroke={REAL_TIME_EMBER} strokeWidth="3" width={CARD + 2} x={MARKER_X - CARD / 2 - 1} y="68" />
        <path d={`M${MARKER_X - 9} 180 L${MARKER_X} 168 L${MARKER_X + 9} 180 Z`} fill={REAL_TIME_EMBER} />
        <text fill={REAL_TIME_EMBER} fontFamily={REAL_TIME_FONT} fontSize="11" fontWeight="700" letterSpacing="2" textAnchor="middle" x={MARKER_X} y="198">TODAY</text>
      </g>
      {/* The month ahead, being written: lines drawing themselves far right. */}
      {[0, 1, 2].map((at) => (
        <line
          key={at}
          stroke={REAL_TIME_SOFT}
          strokeLinecap="round"
          strokeWidth="2"
          style={still ? null : { strokeDasharray: 90, "--oh-upd-length": 90, ...forever(still, "ohUpdDraw", 2400, at * 500, "cubic-bezier(0.45, 0, 0.2, 1)") }}
          x1="680"
          x2={770 - at * 18}
          y1={214 + at * 8}
          y2={214 + at * 8}
        />
      ))}
      <text fill={REAL_TIME_SOFT} fontFamily={REAL_TIME_FONT} fontSize="10" letterSpacing="2" x="680" y="206">NEXT MONTH</text>
    </g>
  );
};

// The clock's controls, as the game draws them under the date.
const Controls = ({ held, speed, onHold, onSpeed, narrow }) => {
  const chip = (on) => ({
    alignItems: "center",
    background: on ? REAL_TIME_BRASS : "rgba(15,29,38,0.82)",
    border: `1px solid ${REAL_TIME_BRASS}`,
    borderRadius: "999px",
    color: on ? REAL_TIME_INK : REAL_TIME_PAPER,
    cursor: "pointer",
    display: "inline-flex",
    fontFamily: REAL_TIME_FONT,
    fontSize: narrow ? "0.72rem" : "0.8rem",
    fontWeight: 700,
    justifyContent: "center",
    minHeight: narrow ? "1.75rem" : "2rem",
    minWidth: narrow ? "1.9rem" : "2.2rem",
    padding: narrow ? "0 0.45rem" : "0 0.6rem",
    touchAction: "manipulation",
  });
  return (
    <div aria-label="The clock" role="group" style={{ display: "flex", gap: narrow ? "0.25rem" : "0.35rem", position: "absolute", right: narrow ? "0.5rem" : "0.8rem", top: narrow ? "0.5rem" : "0.7rem" }}>
      <button aria-label={held ? "Play" : "Pause"} aria-pressed={held} className="oh-tap" onClick={onHold} style={chip(held)} type="button">
        {held ? "▶" : "❚❚"}
      </button>
      {DAY_MS.map((ms, at) => (
        <button aria-label={`Speed ${at + 1}`} aria-pressed={speed === at} className="oh-tap" key={ms} onClick={() => onSpeed(at)} style={chip(speed === at)} type="button">
          {"›".repeat(at + 1)}
        </button>
      ))}
    </div>
  );
};

const RealTime = ({ banner, update }) => {
  const still = useStill();
  const narrow = useNarrow();
  const [speed, setSpeed] = useState(1);
  const [held, setHeld] = useState(false);
  const dayMs = DAY_MS[speed];
  return (
    <Plate surface={{ background: REAL_TIME_GROUND, border: `1px solid ${REAL_TIME_BRASS_DARK}`, borderRadius: "10px" }}>
      <Brackets colour={REAL_TIME_BRASS} inset="0.6rem" length="1.6rem" thickness={1.5} />
      <Reveal delay={120} style={{ borderBottom: `2px solid ${REAL_TIME_BRASS_DARK}`, height: narrow ? "12rem" : "clamp(13rem, 28vw, 17rem)", overflow: "hidden", position: "relative" }}>
        <div className={held ? "oh-real-time-held" : undefined} style={{ height: "100%", width: "100%" }}>
        <svg aria-hidden="true" className="oh-upd-svg" preserveAspectRatio={narrow ? FIT.narrow : FIT.wide} style={{ display: "block", height: "100%", width: "100%" }} viewBox="0 0 800 240">
          <rect fill={REAL_TIME_GROUND} height="240" width="800" />
          {/* Stars over the station, faint. */}
          {[[300, 24], [380, 40], [470, 18], [560, 34], [650, 20], [740, 44], [710, 12], [520, 50]].map(([x, y], at) => (
            <circle cx={x} cy={y} fill={REAL_TIME_PAPER} key={`${x}-${y}`} r="1.4" style={forever(still, "ohUpdTwinkle", 2600 + at * 350, at * 300, "cubic-bezier(0.4, 0, 0.6, 1)")} />
          ))}
          <Calendar dayMs={dayMs} still={still} />
          <Dial dayMs={dayMs} still={still} />
        </svg>
        </div>
        {!still && <Controls held={held} narrow={narrow} onHold={() => setHeld((now) => !now)} onSpeed={setSpeed} speed={speed} />}
      </Reveal>
      <div style={{ padding: narrow ? "1.2rem 1.1rem 1.3rem" : "1.5rem 2rem 1.7rem" }}>
        <Reveal delay={300}>
          <div style={{ color: REAL_TIME_BRASS, fontFamily: REAL_TIME_FONT, fontSize: "0.78rem", letterSpacing: "0.22em", textTransform: "uppercase" }}>
            Major update{update.date ? <> · {noticeDate(update.date)}</> : null}
          </div>
          <div style={{ color: REAL_TIME_PAPER, fontFamily: REAL_TIME_FONT, fontSize: narrow ? "2.1rem" : "clamp(2.3rem, 6vw, 3.2rem)", fontWeight: 700, letterSpacing: "0.03em", lineHeight: 1.05, marginTop: "0.2rem" }}>{banner.title}</div>
          {banner.subtitle && <div style={{ color: REAL_TIME_EMBER, fontFamily: REAL_TIME_FONT, fontSize: "1.05rem", marginTop: "0.3rem" }}>{banner.subtitle}</div>}
        </Reveal>
        {banner.lead && (
          <Reveal delay={420}>
            <p style={{ color: REAL_TIME_SOFT, fontFamily: REAL_TIME_FONT, fontSize: "1rem", lineHeight: 1.6, margin: "0.9rem 0 0" }}>{banner.lead}</p>
          </Reveal>
        )}
        <Rule colour={REAL_TIME_BRASS}>
          <span style={{ color: REAL_TIME_EMBER, display: "inline-flex" }}>{ICONS.clock(18)}</span>
        </Rule>
        <FeatureCards
          accent={REAL_TIME_BRASS}
          caps={false}
          card={{ background: REAL_TIME_PANEL, border: `1px solid ${REAL_TIME_FAINT}`, borderRadius: "8px", color: REAL_TIME_PAPER }}
          delay={520}
          font={REAL_TIME_FONT}
          sections={banner.sections ?? []}
          soft={REAL_TIME_SOFT}
        />
      </div>
    </Plate>
  );
};

export default RealTime;
