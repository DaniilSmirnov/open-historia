import test from "node:test";
import assert from "node:assert/strict";
import { countryMatchesQuery } from "./countrySearch.js";

test("a country is found in English and in other languages", () => {
  assert.equal(countryMatchesQuery("Germany", "germ"), true);
  assert.equal(countryMatchesQuery("Germany", "герман", "DEU"), true);
  assert.equal(countryMatchesQuery("Germany", "Deutschland"), true);
  assert.equal(countryMatchesQuery("Germany", "Alemania"), true);
  assert.equal(countryMatchesQuery("Germany", "Россия"), false);
});

test("case and accents are ignored", () => {
  assert.equal(countryMatchesQuery("Austria", "OSTERREICH"), true);
  assert.equal(countryMatchesQuery("Ivory Coast", "cote d", "CIV"), true);
});

test("an empty query matches everything, an invented polity matches by its name", () => {
  assert.equal(countryMatchesQuery("Roman Empire", ""), true);
  assert.equal(countryMatchesQuery("Roman Empire", "roman"), true);
});
