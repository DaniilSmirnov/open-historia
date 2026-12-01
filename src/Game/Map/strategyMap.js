/*! Open Historia — the Strategy map: a painted campaign map drawn from open elevation data © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The "Strategy" built-in basemap is drawn entirely by the game, from one
// source: the open Terrarium elevation tiles the 3D terrain already uses
// (TERRAIN_TILE_TEMPLATE). No third-party map picture is involved.
//
//   - the sea is coloured by depth in a few flat bands, light along the
//     coasts and deep blue offshore, as a painted campaign map shows it;
//   - the land is a warm parchment ramp by height, shaded by its relief;
//   - over the political colours (StrategyMapLayers.jsx) the relief is shaded
//     again, lightly, so mountains read through every country, and a paper
//     grain generated here lies over the whole map.
//
// While it is on screen the political layers draw as a strategy game's do
// (Nations.jsx reads strategyLookActive): near-opaque country colours, stronger
// borders, and the province grid already at the regional zoom.

// (Kept free of runtime/assets.js, whose module side effects node tests and
// the province outline policy should not pull in: World.jsx hands the tile
// template in.)

export const STRATEGY_BASEMAP_ID = "strategy";
export const STRATEGY_DEM_SOURCE_ID = "strategy-dem";
export const STRATEGY_PAPER_IMAGE_ID = "strategy-paper";
export const STRATEGY_SEA_COLOR = "#21476a";

// Deep water to the coast, then the land by height. Pairs of stops a hair
// apart make hard steps, so the sea reads as painted bands, not a gradient.
const step = (elevation, before, after) => [elevation - 0.5, before, elevation, after];
export const STRATEGY_RELIEF_COLOR = [
  "interpolate", ["linear"], ["elevation"],
  -9000, "#18334f",
  ...step(-3000, "#1d3d5d", "#21476a"),
  ...step(-1000, "#24506f", "#2a5b7b"),
  ...step(-200, "#2f6685", "#3a7690"),
  ...step(-40, "#3f7d95", "#548fa2"),
  -0.5, "#5d97a7",
  0, "#cdbd91",
  250, "#c4b386",
  700, "#b19f74",
  1400, "#9d8a65",
  2400, "#8c7a60",
  3600, "#a69a8a",
  5000, "#e4ddcf",
  7000, "#f4f0e6",
];

const HILLSHADE_BASE_PAINT = {
  "hillshade-shadow-color": "rgba(52, 36, 20, 0.78)",
  "hillshade-highlight-color": "rgba(255, 246, 220, 0.42)",
  "hillshade-accent-color": "rgba(60, 42, 24, 0.35)",
  "hillshade-exaggeration": 0.55,
  "hillshade-illumination-direction": 315,
};

// The relief over the political colours: lighter, so a country's colour stays
// its own, and gone at close zoom where the province grid takes over.
export const STRATEGY_RELIEF_OVERLAY_PAINT = {
  "hillshade-shadow-color": "rgba(28, 18, 8, 0.62)",
  "hillshade-highlight-color": "rgba(255, 248, 228, 0.30)",
  "hillshade-accent-color": "rgba(28, 18, 8, 0.22)",
  "hillshade-exaggeration": ["interpolate", ["linear"], ["zoom"], 1, 0.5, 5, 0.42, 9, 0.26],
  "hillshade-illumination-direction": 315,
};

export const STRATEGY_PAPER_PAINT = {
  "background-pattern": STRATEGY_PAPER_IMAGE_ID,
  "background-opacity": ["interpolate", ["linear"], ["zoom"], 1, 0.7, 6, 0.52, 10, 0.36],
};

// The basemap style. 3D terrain, when on, keeps its own DEM source and
// exaggeration (World.jsx's `terrain` memo names "terrain-source").
export const buildStrategyBasemapStyle = ({ demTileTemplate, terrainEnabled = false }) => {
  const style = {
    version: 8,
    sources: {
      [STRATEGY_DEM_SOURCE_ID]: {
        type: "raster-dem",
        tiles: [demTileTemplate],
        encoding: "terrarium",
        tileSize: 256,
        maxzoom: 9,
        attribution: "Elevation: Mapzen Terrain Tiles (AWS Open Data)",
      },
    },
    layers: [
      { id: "strategy-map-base", type: "background", paint: { "background-color": STRATEGY_SEA_COLOR } },
      {
        id: "strategy-relief-tint",
        type: "color-relief",
        source: STRATEGY_DEM_SOURCE_ID,
        paint: { "color-relief-color": STRATEGY_RELIEF_COLOR, "color-relief-opacity": 1 },
      },
      { id: "strategy-hillshade", type: "hillshade", source: STRATEGY_DEM_SOURCE_ID, paint: HILLSHADE_BASE_PAINT },
    ],
    sky: { "atmosphere-blend": 0 },
  };
  if (terrainEnabled) {
    style.sources["terrain-source"] = {
      type: "raster-dem",
      tiles: [demTileTemplate],
      encoding: "terrarium",
      maxzoom: 5,
      tileSize: 256,
    };
  }
  return style;
};

// ---------------------------------------------------------------------------
// The paper grain: a seamless 256 px tile, generated once, deterministic.
// Periodic value noise in three octaves gives the blotches of old paper, and a
// scatter of short strokes its fibres. Warm brown, mostly transparent.

const PAPER_SIZE = 256;

const hash2 = (x, y, seed) => {
  let h = (x * 374761393 + y * 668265263 + seed * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967295;
};

// Value noise over a grid of `cells` per tile, wrapped so the tile repeats.
const periodicNoise = (x, y, cells, seed) => {
  const fx = (x / PAPER_SIZE) * cells;
  const fy = (y / PAPER_SIZE) * cells;
  const x0 = Math.floor(fx);
  const y0 = Math.floor(fy);
  const tx = fx - x0;
  const ty = fy - y0;
  const sx = tx * tx * (3 - 2 * tx);
  const sy = ty * ty * (3 - 2 * ty);
  const at = (gx, gy) => hash2(((gx % cells) + cells) % cells, ((gy % cells) + cells) % cells, seed);
  const top = at(x0, y0) + (at(x0 + 1, y0) - at(x0, y0)) * sx;
  const bottom = at(x0, y0 + 1) + (at(x0 + 1, y0 + 1) - at(x0, y0 + 1)) * sx;
  return top + (bottom - top) * sy;
};

export const buildStrategyPaperImage = () => {
  const size = PAPER_SIZE;
  const data = new Uint8ClampedArray(size * size * 4);
  // Light and dark of the paper, by pixel, in -1..1.
  const tone = new Float32Array(size * size);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const blotch = periodicNoise(x, y, 4, 11) * 0.55 + periodicNoise(x, y, 8, 23) * 0.3 + periodicNoise(x, y, 32, 37) * 0.15;
      const grain = hash2(x, y, 71) - 0.5;
      tone[y * size + x] = (blotch - 0.5) * 1.6 + grain * 0.35;
    }
  }
  // Fibres: short, faint, mostly horizontal strokes, wrapped at the edges.
  for (let index = 0; index < 900; index += 1) {
    const x0 = hash2(index, 1, 91) * size;
    const y0 = hash2(index, 2, 91) * size;
    const angle = (hash2(index, 3, 91) - 0.5) * 1.1;
    const length = 6 + hash2(index, 4, 91) * 22;
    const strength = (hash2(index, 5, 91) > 0.5 ? 1 : -1) * (0.18 + hash2(index, 6, 91) * 0.22);
    for (let t = 0; t < length; t += 0.7) {
      const x = Math.floor(x0 + Math.cos(angle) * t + size) % size;
      const y = Math.floor(y0 + Math.sin(angle) * t + size) % size;
      tone[y * size + x] += strength;
    }
  }
  for (let index = 0; index < size * size; index += 1) {
    const value = Math.max(-1, Math.min(1, tone[index]));
    const offset = index * 4;
    if (value < 0) {
      // Darker paper: a warm sepia, up to about a third opaque.
      data[offset] = 92;
      data[offset + 1] = 64;
      data[offset + 2] = 34;
      data[offset + 3] = Math.round(-value * 96);
    } else {
      // Lighter paper: a cream highlight, fainter.
      data[offset] = 255;
      data[offset + 1] = 244;
      data[offset + 2] = 214;
      data[offset + 3] = Math.round(value * 62);
    }
  }
  return { width: size, height: size, data };
};

// ---------------------------------------------------------------------------
// Whether the Strategy map is on screen, for the political layers. World.jsx
// publishes it; Nations.jsx and StrategyMapLayers.jsx read it.

let strategyLookActive = false;
const listeners = new Set();
export const publishStrategyLook = (active) => {
  const next = Boolean(active);
  if (next === strategyLookActive) return;
  strategyLookActive = next;
  for (const listener of listeners) listener();
};
export const subscribeStrategyLook = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
export const getStrategyLook = () => strategyLookActive;

// The political layers' paint while it is on screen. Country colours nearly
// opaque (the relief is shaded over them, so terrain still reads), borders a
// little heavier, and the province grid from the regional zoom, in dark ink.
export const STRATEGY_FILL_OPACITY_STOPS = Object.freeze([
  [1.5, 0.84],
  [5.0, 0.86],
  [8.0, 0.88],
  [12.0, 0.9],
].map((stop) => Object.freeze(stop)));
export const STRATEGY_BOUNDARY_WIDTH_SCALE = 1.35;
export const STRATEGY_BOUNDARY_COLOR = "rgba(18, 12, 6, 0.95)";
export const STRATEGY_BOUNDARY_SHADOW_COLOR = "rgba(24, 14, 4, 0.8)";
export const STRATEGY_PROVINCE_OUTLINE_MIN_ZOOM = 3.4;
export const STRATEGY_PROVINCE_OUTLINE_COLOR = "rgba(34, 24, 14, 0.62)";
