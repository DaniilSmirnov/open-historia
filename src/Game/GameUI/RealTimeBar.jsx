/*! Open Historia — real time: the clock's controls under the date © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The strip under the date while real time runs (runtime/realTimeClock.js):
// pause and play, the four speeds, what the clock is waiting on, "Act now",
// which cuts the month where the clock stands so the player's orders come
// before what follows, and the way out of real time. time.jsx owns the clock;
// this only draws it and hands the presses back.
import React from "react";
import { REAL_TIME_SPEEDS } from "../../runtime/realTimeClock.js";

// What the clock is waiting on, by the status time.jsx gives it.
const REAL_TIME_STATUS_LABELS = {
    writing: "Writing the month…",
    waiting: "Waiting for the month ahead…",
    applying: "Opening the month…",
    cutting: "Stopping here…",
    paused: "Paused",
    ahead: "Next month: being written",
    ready: "Next month: ready",
};

const chip = (active) => ({
    alignItems: "center",
    background: active ? "var(--oh-ui-active, rgba(37,99,235,0.28))" : "transparent",
    border: `1px solid ${active ? "var(--oh-ui-accent, rgba(96,165,250,0.6))" : "var(--oh-ui-line, rgba(255,255,255,0.14))"}`,
    borderRadius: "8px",
    color: "white",
    cursor: "pointer",
    display: "flex",
    flexShrink: 0,
    fontSize: "0.78rem",
    fontWeight: 700,
    height: "1.9rem",
    justifyContent: "center",
    minWidth: "1.9rem",
    padding: "0 0.4rem",
});

export const RealTimeBar = ({
    surfaceStyle,
    paused,
    speed,
    status,
    canAct,
    onTogglePause,
    onSpeed,
    onAct,
    onStop,
}) => (
    <div
    role="toolbar"
    aria-label="Real time"
    className="oh-real-time-bar"
    style={{
        ...surfaceStyle,
        flexDirection: "column",
        gap: "0.3rem",
        height: "auto",
        padding: "0.4rem 0.5rem",
    }}
    >
    <div style={{ alignItems: "center", display: "flex", gap: "0.3rem", justifyContent: "space-between", width: "100%" }}>
    <button
    type="button"
    className="oh-tap"
    aria-label={paused ? "Play" : "Pause"}
    title={paused ? "Play" : "Pause"}
    style={{ ...chip(!paused), minWidth: "2.3rem" }}
    onClick={onTogglePause}
    >
    {paused ? "▶" : "❚❚"}
    </button>
    <div style={{ display: "flex", gap: "0.2rem" }}>
    {REAL_TIME_SPEEDS.map((perDay, index) => (
        <button
        key={perDay}
        type="button"
        className="oh-tap"
        aria-pressed={speed === index}
        title={`Speed ${index + 1}`}
        style={chip(speed === index)}
        onClick={() => onSpeed(index)}
        >
        {"›".repeat(index + 1)}
        </button>
    ))}
    </div>
    <button
    type="button"
    className="oh-tap"
    title="Leave real time"
    aria-label="Leave real time"
    style={{ ...chip(false), color: "rgba(255,255,255,0.7)" }}
    onClick={onStop}
    >
    {"×"}
    </button>
    </div>
    <div style={{ alignItems: "center", display: "flex", gap: "0.4rem", justifyContent: "space-between", width: "100%" }}>
    <span style={{ color: "rgba(255,255,255,0.72)", fontSize: "0.74rem", minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
    {REAL_TIME_STATUS_LABELS[status] ?? ""}
    </span>
    <button
    type="button"
    className="oh-tap"
    disabled={!canAct}
    title="Stop the month here and give your orders"
    style={{
        ...chip(false),
        background: canAct ? "var(--oh-ui-accent-soft, rgba(245,158,11,0.18))" : "transparent",
        border: `1px solid ${canAct ? "rgba(245,158,11,0.6)" : "var(--oh-ui-line, rgba(255,255,255,0.14))"}`,
        cursor: canAct ? "pointer" : "default",
        opacity: canAct ? 1 : 0.5,
    }}
    onClick={onAct}
    >
    Act now
    </button>
    </div>
    </div>
);

export default RealTimeBar;
