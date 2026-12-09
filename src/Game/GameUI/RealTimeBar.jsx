/*! Open Historia — real time: the clock's controls under the date © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The strip under the date while real time runs (runtime/realTimeClock.js):
// pause and play, the four speeds, what the clock is waiting on, "Act now",
// which cuts the month where the clock stands so the player's orders come
// before what follows, and the way out of real time. time.jsx owns the clock;
// this only draws it and hands the presses back.
//
// One reading of the state at a glance: the play button shows what pressing
// it does and is lit only while the clock stands (the thing to press), the
// chosen speed is lit only while the clock runs, and the line under them says
// "Running" or "Paused" in words, with a light that beats while it runs.
import React from "react";
import { REAL_TIME_SPEEDS } from "../../runtime/realTimeClock.js";

// What the clock is waiting on or writing, by the status time.jsx gives it.
const REAL_TIME_STATUS_LABELS = {
    writing: "writing…",
    waiting: "waiting for the AI…",
    applying: "opening…",
    cutting: "stopping…",
    ahead: "next: writing",
    pacing: "slowed: next is being written",
    // The month ahead is written again: the game changed under it.
    rewriting: "next: rewriting for your changes",
    rewritingNow: "rewriting the month for your changes…",
    ready: "next: ready",
};

const RUNNING = "#34d399";
const STANDING = "#f59e0b";

// i18n-ignore
const REAL_TIME_BAR_CSS = `
@keyframes oh-real-time-beat { 0%, 100% { opacity: 1; } 50% { opacity: 0.35; } }
.oh-real-time-light.is-running { animation: oh-real-time-beat 1.2s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) { .oh-real-time-light.is-running { animation: none; } }
`;

const chip = ({ lit = false, outlined = false } = {}) => ({
    alignItems: "center",
    background: lit ? "var(--oh-ui-active, rgba(37,99,235,0.28))" : "transparent",
    border: `1px solid ${lit || outlined ? "var(--oh-ui-accent, rgba(96,165,250,0.6))" : "var(--oh-ui-line, rgba(255,255,255,0.14))"}`,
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

const speedLabel = (perDay) => {
    const seconds = perDay / 1000;
    return `${seconds} s a day`;
};

export const RealTimeBar = ({
    surfaceStyle,
    paused,
    speed,
    status,
    ordersFrom = "",
    canAct,
    autoPause = true,
    onAutoPause,
    onTogglePause,
    onSpeed,
    onAct,
    onStop,
}) => {
    const detail = REAL_TIME_STATUS_LABELS[status] ?? "";
    return (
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
    <style>{REAL_TIME_BAR_CSS}</style>
    <div style={{ alignItems: "center", display: "flex", gap: "0.3rem", justifyContent: "space-between", width: "100%" }}>
    <button
    type="button"
    className="oh-tap"
    aria-label={paused ? "Play" : "Pause"}
    title={paused ? "Play" : "Pause"}
    style={{
        ...chip(),
        minWidth: "2.3rem",
        ...(paused ? { background: "rgba(245,158,11,0.22)", border: `1px solid ${STANDING}` } : null),
    }}
    onClick={onTogglePause}
    >
    {paused ? "▶" : "❚❚"}
    </button>
    <div style={{ display: "flex", gap: "0.2rem", opacity: paused ? 0.6 : 1 }}>
    {REAL_TIME_SPEEDS.map((perDay, index) => (
        <button
        key={perDay}
        type="button"
        className="oh-tap"
        aria-pressed={speed === index}
        aria-label={`Speed ${index + 1}`}
        title={`Speed ${index + 1}: ${speedLabel(perDay)}`}
        // Lit while it runs; only outlined while the clock stands, so a
        // stopped clock never looks like it is going at that speed.
        style={chip({ lit: speed === index && !paused, outlined: speed === index && paused })}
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
    style={{ ...chip(), color: "rgba(255,255,255,0.7)" }}
    onClick={onStop}
    >
    {"×"}
    </button>
    </div>
    <div style={{ alignItems: "center", display: "flex", gap: "0.4rem", justifyContent: "space-between", width: "100%" }}>
    <span role="status" style={{ alignItems: "center", color: "rgba(255,255,255,0.72)", display: "flex", fontSize: "0.74rem", gap: "0.35rem", minWidth: 0 }}>
    <span
    aria-hidden="true"
    className={`oh-real-time-light${paused ? "" : " is-running"}`}
    style={{ background: paused ? STANDING : RUNNING, borderRadius: "50%", flexShrink: 0, height: "0.5rem", width: "0.5rem" }}
    />
    <span style={{ color: "white", flexShrink: 0, fontWeight: 700 }}>{paused ? "Paused" : "Running"}</span>
    {detail ? (
        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={detail}>
        {`· ${detail}`}
        </span>
    ) : null}
    </span>
    {onAutoPause ? (
        <button
        type="button"
        className="oh-tap"
        aria-pressed={autoPause}
        title={autoPause ? "Auto-pause is on: the clock stops when a war is declared on you, you lose a region or peace is offered" : "Auto-pause is off"}
        style={{ ...chip({ lit: autoPause }), fontSize: "0.7rem" }}
        onClick={() => onAutoPause(!autoPause)}
        >
        {"Auto-pause"}
        </button>
    ) : null}
    <button
    type="button"
    className="oh-tap"
    disabled={!canAct}
    title={canAct ? "Stop the clock on this day and give your orders" : "Wait until the days ahead are open"}
    style={{
        ...chip(),
        background: canAct ? "rgba(245,158,11,0.18)" : "transparent",
        border: `1px solid ${canAct ? "rgba(245,158,11,0.6)" : "var(--oh-ui-line, rgba(255,255,255,0.14))"}`,
        cursor: canAct ? "pointer" : "default",
        opacity: canAct ? 1 : 0.5,
    }}
    onClick={onAct}
    >
    Act now
    </button>
    </div>
    {ordersFrom ? (
        <div style={{ color: "rgba(255,255,255,0.62)", fontSize: "0.72rem", width: "100%" }} title="New orders take effect when this month ends, or at once with Act now.">
        Orders take effect from <strong style={{ color: "white" }}>{ordersFrom}</strong>
        </div>
    ) : null}
    </div>
    );
};

export default RealTimeBar;
