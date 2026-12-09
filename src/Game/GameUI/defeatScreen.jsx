/*! Open Historia — the screen that tells a player their country was beaten © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The game can be lost (runtime/defeat.js): a player beaten in a war is made to
// capitulate, and a country with no land left has fallen. This tells the
// player, once for each defeat on this device, over the map. The save is never
// touched: after a capitulation the player plays on with what is left, and
// after a fall they may watch the world go on or leave for the main menu.

import React, { useEffect, useState } from "react";
import { latestDefeatOf } from "../../runtime/defeat.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { openLibraryTab } from "./libraryBar";

const SEEN_PREFIX = "oh-defeat-seen";
const seen = (id) => {
  try {
    return window.localStorage.getItem(`${SEEN_PREFIX}/${id}`) === "1";
  } catch {
    return false;
  }
};
const markSeen = (id) => {
  try {
    window.localStorage.setItem(`${SEEN_PREFIX}/${id}`, "1");
  } catch {
    // (A device that keeps nothing is shown it again next time.)
  }
};

const MOTION_CSS = `
@keyframes oh-defeat-in { from { opacity: 0; } to { opacity: 1; } }
@keyframes oh-defeat-card { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
.oh-defeat { animation: oh-defeat-in 600ms ease-out both; }
.oh-defeat-card { animation: oh-defeat-card 700ms 150ms ease-out both; }
@media (prefers-reduced-motion: reduce) { .oh-defeat, .oh-defeat-card { animation: none; } }
`;

const button = (primary) => ({
  minWidth: "10rem",
  padding: "0.65rem 1.1rem",
  borderRadius: "10px",
  border: primary ? "1px solid #b91c1c" : "1px solid rgba(255,255,255,0.25)",
  backgroundColor: primary ? "#7f1d1d" : "transparent",
  color: "#f3f4f6",
  fontWeight: 700,
  fontSize: "0.9rem",
  cursor: "pointer",
});

export const DefeatScreen = ({ country: player = "" }) => {
  const defeat = useRuntimeState("world", (world) => latestDefeatOf(world, player), player);
  const [closed, setClosed] = useState("");
  const id = defeat?.id ?? "";
  const open = Boolean(id) && closed !== id && !seen(id);
  const close = () => {
    markSeen(id);
    setClosed(id);
  };

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!open) return null;
  return <DefeatCard defeat={defeat} onClose={close} onMainMenu={() => { close(); openLibraryTab("games"); }} />;
};

// The screen itself, for a defeat (runtime/defeat.js normalizeDefeats).
export const DefeatCard = ({ defeat, onClose, onMainMenu }) => {
  const fallen = defeat.kind === "fallen";
  const country = defeat.country;
  const victor = defeat.by;

  return (
    <div
      className="oh-defeat"
      role="dialog"
      aria-modal="true"
      aria-labelledby="oh-defeat-title"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 10050,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
        backgroundColor: "rgba(8,8,10,0.82)",
        fontFamily: "sans-serif",
        pointerEvents: "auto",
      }}
    >
      <style>{MOTION_CSS}</style>
      <div
        className="oh-defeat-card"
        style={{
          width: "min(30rem, 100%)",
          padding: "1.6rem 1.4rem 1.3rem",
          borderRadius: "14px",
          border: "1px solid #7f1d1d",
          borderTop: "4px solid #b91c1c",
          backgroundColor: "#141416",
          boxShadow: "0 20px 60px rgba(0,0,0,0.6)",
          color: "#e5e7eb",
          textAlign: "center",
        }}
      >
        <div aria-hidden="true" style={{ fontSize: "2.2rem", lineHeight: 1, color: "#b91c1c", marginBottom: "0.6rem" }}>⚑</div>
        <div style={{ fontSize: "0.7rem", letterSpacing: "0.18em", textTransform: "uppercase", color: "#f87171", fontWeight: 700 }}>
          {fallen ? "Defeat" : "Capitulation"}
        </div>
        <h2 id="oh-defeat-title" style={{ margin: "0.4rem 0 0.8rem", fontSize: "1.45rem", color: "#f9fafb" }}>
          {fallen ? `${country} has fallen` : `${country} has capitulated`}
        </h2>
        {fallen ? (
          <p style={{ margin: "0 0 0.6rem", lineHeight: 1.5, fontSize: "0.92rem" }}>
            {victor ? `Your country holds no land any more, the last of it taken by ${victor}.` : "Your country holds no land any more."}
          </p>
        ) : (
          <p style={{ margin: "0 0 0.6rem", lineHeight: 1.5, fontSize: "0.92rem" }}>
            {victor
              ? `${victor} took most of your land and imposed peace. The land it holds is now its own, and you pay it reparations for five years.`
              : "The enemy took most of your land and imposed peace. The land it holds is now its own, and you pay it reparations for five years."}
          </p>
        )}
        <p style={{ margin: "0 0 1.2rem", lineHeight: 1.5, fontSize: "0.85rem", color: "#9ca3af" }}>
          {fallen
            ? "Your game is saved as it is. You can watch the world go on without you, or go back to the main menu and start another."
            : "Your country goes on with what is left. Rebuild, find allies, and win it back another day."}
        </p>
        {defeat.date ? <div style={{ fontSize: "0.75rem", color: "#6b7280", marginBottom: "1.1rem" }} data-no-translate>{defeat.date}</div> : null}
        <div style={{ display: "flex", gap: "0.6rem", justifyContent: "center", flexWrap: "wrap" }}>
          {fallen ? (
            <>
              <button type="button" className="oh-tap" style={button(false)} onClick={onClose}>Watch the world go on</button>
              <button type="button" className="oh-tap" style={button(true)} onClick={onMainMenu}>Main menu</button>
            </>
          ) : (
            <button type="button" className="oh-tap" style={button(true)} onClick={onClose} autoFocus>Play on</button>
          )}
        </div>
      </div>
    </div>
  );
};

export default DefeatScreen;
