/*! Open Historia — opening the conversation with an organization from anywhere in the HUD. */
// The Institutions tab lives in the Diplomacy panel and the conversation in the
// Advisor drawer, which the HUD (GameUI/main.jsx) owns. A window event carries
// the request across, as the HUD's other cross-panel requests do.

export const WRITE_TO_INSTITUTION_EVENT = "oh:write-to-institution";

export const writeToInstitution = (institution) => {
  if (typeof window === "undefined" || !institution?.id) return;
  const { id, name, shortName, kind } = institution;
  window.dispatchEvent(new CustomEvent(WRITE_TO_INSTITUTION_EVENT, { detail: { institution: { id, name, shortName, kind } } }));
};
