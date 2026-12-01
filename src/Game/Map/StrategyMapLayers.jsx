/*! Open Historia — the Strategy map's relief and paper over the political colours © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// While the Strategy map is on screen (strategyMap.js), two layers lie over
// the political fills and under the borders and every name: the relief shaded
// once more, so mountains read through each country's colour, and the paper
// grain over the whole map. Both read the basemap's own elevation source.
import { useEffect, useState, useSyncExternalStore } from "react";
import { Layer, useMap } from "react-map-gl/maplibre";
import { resolveMissingImages } from "./missingImages.js";
import { useLayerOrder } from "./useLayerOrder.js";
import {
  STRATEGY_DEM_SOURCE_ID,
  STRATEGY_PAPER_IMAGE_ID,
  STRATEGY_PAPER_PAINT,
  STRATEGY_RELIEF_OVERLAY_PAINT,
  buildStrategyPaperImage,
  getStrategyLook,
  subscribeStrategyLook,
} from "./strategyMap.js";

const LAYERS = ["strategy-relief-overlay", "strategy-paper"];

let paperImage = null;
const providePaper = (map) => {
  try {
    if (!map.style || map.hasImage(STRATEGY_PAPER_IMAGE_ID)) return;
    paperImage ??= buildStrategyPaperImage();
    map.addImage(STRATEGY_PAPER_IMAGE_ID, paperImage, { pixelRatio: 1 });
  } catch (error) {
    console.warn("Strategy map paper could not be made:", error);
  }
};

const StrategyMapLayers = () => {
  const { current: mapRef } = useMap();
  const map = mapRef?.getMap?.() ?? mapRef ?? null;
  const active = useSyncExternalStore(subscribeStrategyLook, getStrategyLook, getStrategyLook);
  // The layers need the basemap's elevation source, which a style still
  // loading (or between styles) has not got yet.
  const [demReady, setDemReady] = useState(false);
  useEffect(() => {
    if (!map || !active) return undefined;
    const check = () => {
      let ready = false;
      try {
        ready = Boolean(map.style && map.getSource(STRATEGY_DEM_SOURCE_ID));
      } catch { /* between styles */ }
      setDemReady(ready);
    };
    check();
    map.on("styledata", check);
    return () => map.off("styledata", check);
  }, [map, active]);
  const hasDem = Boolean(active && demReady);

  useEffect(() => {
    if (!map || !active) return undefined;
    const again = () => providePaper(map);
    const stopAsking = resolveMissingImages(map, (id) => {
      if (id === STRATEGY_PAPER_IMAGE_ID) providePaper(map);
    });
    again();
    map.on("styledata", again);
    return () => {
      map.off("styledata", again);
      stopAsking();
    };
  }, [map, active]);
  useLayerOrder(map, LAYERS, hasDem);

  if (!hasDem) return null;
  return (
    <>
      <Layer id="strategy-relief-overlay" type="hillshade" source={STRATEGY_DEM_SOURCE_ID} paint={STRATEGY_RELIEF_OVERLAY_PAINT} />
      <Layer id="strategy-paper" type="background" paint={STRATEGY_PAPER_PAINT} />
    </>
  );
};

export default StrategyMapLayers;
