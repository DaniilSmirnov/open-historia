/*! Open Historia — country search in every language, AGPL-3.0-or-later (see LICENSE). */

import { gidToAlpha2 } from "./countryFlags.js";

// The languages the game ships. A country is found by its name in any of them,
// whatever language the interface is in.
const SEARCH_LANGUAGES = [
  "en", "ar", "bn", "de", "es", "fa", "fr", "hi", "id", "it", "ja", "ko", "nl",
  "pl", "pt", "ru", "sv", "th", "tr", "uk", "ur", "vi", "zh",
];

// No case, no accents: "Côte d’Ivoire" is found by "cote", "Österreich" by "osterreich".
export const foldCountrySearch = (value) =>
  String(value ?? "").normalize("NFKD").replace(/\p{M}+/gu, "").toLocaleLowerCase().replace(/ё/g, "е");

let displayNames = null;
const namers = () => {
  if (displayNames) return displayNames;
  displayNames = [];
  if (typeof Intl === "undefined" || typeof Intl.DisplayNames !== "function") return displayNames;
  for (const language of SEARCH_LANGUAGES) {
    try { displayNames.push(new Intl.DisplayNames([language], { type: "region", fallback: "none" })); } catch { /* language not available here */ }
  }
  return displayNames;
};

const cache = new Map();

// Every name the country is known by, folded: the name given, plus its name in
// each language. `owner` is whatever identifies it (a name or a code).
export const countrySearchNames = (name, code = "") => {
  const key = `${name}|${code}`;
  if (cache.has(key)) return cache.get(key);
  const names = new Set([foldCountrySearch(name)]);
  const alpha2 = gidToAlpha2(code) || gidToAlpha2(name);
  if (alpha2) {
    const region = alpha2.toUpperCase();
    for (const namer of namers()) {
      try {
        const localized = namer.of(region);
        if (localized && localized !== region) names.add(foldCountrySearch(localized));
      } catch { /* not a region this runtime knows */ }
    }
  }
  const result = [...names].filter(Boolean);
  if (cache.size > 2000) cache.clear();
  cache.set(key, result);
  return result;
};

// Does the typed text find this country? Matches the name as given and the
// name in any language; with a code, the code too.
export const countryMatchesQuery = (name, query, code = "") => {
  const wanted = foldCountrySearch(String(query ?? "").trim());
  if (!wanted) return true;
  if (code && foldCountrySearch(code).includes(wanted)) return true;
  return countrySearchNames(name, code).some((candidate) => candidate.includes(wanted));
};
