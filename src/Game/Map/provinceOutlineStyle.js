/*! Open Historia — province outline presentation © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */

// Provinces are local detail, not the political silhouette. Keep the overview
// free of the administrative grid, then fade it in as country labels yield to
// local detail. A zero-opacity first stop avoids a pop at the layer's minzoom.
// Share the policy between stock tiles and scenario geometry so switching map
// kinds cannot bring back the early, heavy grid. Country/frontier layers and
// the fill layers used for hit-testing deliberately do not use this policy.
// A scenario's region type may recolour or rescale its regions' strokes
// (regionTypePaint.js); every other region keeps this hairline.
import { TYPE_STROKE_STATE, withTypeStrokeWidth } from "./regionTypePaint.js";
import { STRATEGY_PROVINCE_OUTLINE_COLOR, STRATEGY_PROVINCE_OUTLINE_MIN_ZOOM } from "./strategyMap.js";

export const PROVINCE_OUTLINE_MIN_ZOOM = 4.15;
export const PROVINCE_OUTLINE_COLOR = "rgba(205, 218, 228, 0.64)";
const PROVINCE_OUTLINE_LINE_COLOR = ["coalesce", TYPE_STROKE_STATE, PROVINCE_OUTLINE_COLOR];

const outlineWidth = (scaled) => [
  "interpolate", ["linear"], ["zoom"],
  PROVINCE_OUTLINE_MIN_ZOOM, scaled(0.40),
  5.0, scaled(0.48),
  6.5, scaled(0.56),
  8.0, scaled(0.62),
  12.0, scaled(0.72),
];
const PROVINCE_OUTLINE_WIDTH = outlineWidth(withTypeStrokeWidth);

// Without region types a property no region has stands in for their state: drawn alike, never re-applied per tile.
const NO_REGION_TYPE = ["get", "__ohNoRegionType__"];
const UNTYPED_LINE_COLOR = ["coalesce", NO_REGION_TYPE, PROVINCE_OUTLINE_COLOR];
const UNTYPED_WIDTH = outlineWidth((width) => ["*", width, ["number", NO_REGION_TYPE, 1]]);
const PROVINCE_OUTLINE_OPACITY = [
  "interpolate", ["linear"], ["zoom"],
  PROVINCE_OUTLINE_MIN_ZOOM, 0,
  4.45, 0.18,
  4.90, 0.30,
  5.50, 0.42,
  7.0, 0.50,
  12.0, 0.58,
];

// The Strategy map (strategyMap.js) draws the grid as a strategy game does:
// dark ink, already at the regional zoom.
const STRATEGY_OUTLINE_OPACITY = [
  "interpolate", ["linear"], ["zoom"],
  STRATEGY_PROVINCE_OUTLINE_MIN_ZOOM, 0,
  3.9, 0.32,
  5.0, 0.5,
  7.0, 0.62,
  12.0, 0.7,
];
const strategyWidth = (scaled) => [
  "interpolate", ["linear"], ["zoom"],
  STRATEGY_PROVINCE_OUTLINE_MIN_ZOOM, scaled(0.35),
  5.0, scaled(0.5),
  8.0, scaled(0.7),
  12.0, scaled(0.85),
];
const STRATEGY_WIDTH = strategyWidth(withTypeStrokeWidth);
const STRATEGY_UNTYPED_WIDTH = strategyWidth((width) => ["*", width, ["number", NO_REGION_TYPE, 1]]);

export const provinceOutlineMinZoom = (strategy = false) => (strategy ? STRATEGY_PROVINCE_OUTLINE_MIN_ZOOM : PROVINCE_OUTLINE_MIN_ZOOM);

export const buildProvinceOutlinePaint = (active, { regionTypes = true, strategy = false } = {}) => (strategy ? {
  "line-color": ["coalesce", regionTypes ? TYPE_STROKE_STATE : NO_REGION_TYPE, STRATEGY_PROVINCE_OUTLINE_COLOR],
  "line-width": regionTypes ? STRATEGY_WIDTH : STRATEGY_UNTYPED_WIDTH,
  "line-opacity": active ? STRATEGY_OUTLINE_OPACITY : 0,
} : {
  "line-color": regionTypes ? PROVINCE_OUTLINE_LINE_COLOR : UNTYPED_LINE_COLOR,
  // MapLibre measures line-width in CSS pixels; keep it visibly subordinate to
  // sovereign borders even after the local administrative grid is fully present.
  "line-width": regionTypes ? PROVINCE_OUTLINE_WIDTH : UNTYPED_WIDTH,
  "line-opacity": active ? PROVINCE_OUTLINE_OPACITY : 0,
});
