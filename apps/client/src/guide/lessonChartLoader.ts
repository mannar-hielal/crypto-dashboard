/**
 * Loads a lesson chart's history (guide/LessonChart.tsx), once per scene for the whole visit: the
 * ETF card and the question after it share one request. A failed load is forgotten, so a later
 * visit tries again.
 */

import { marketApi } from '@crypto-dashboard/sdk';
import {
  sceneBandBars,
  sceneBandCandles,
  sceneBands,
  sceneEndMs,
  sceneLineCandles,
  sceneLines,
  scenePaneCandles,
  scenePanes,
  type ScenePane,
  toBars,
  type LessonBar,
  type SceneBands,
  type SceneLine,
} from './lessonChartData';
import type { ChartScene } from './lessons';

/** Scenes are a handful of fixed lesson charts; the cache never holds more than this */
const CACHE_MAX = 16;

const cache = new Map<string, Promise<LessonBar[]>>();

export function loadScene(scene: ChartScene): Promise<LessonBar[]> {
  // A scene with bands asks once, for its bars and the window before them (Lesson 60): the candles and the
  // three lines then fail or load together, so the card never loses its chart because only a line failed
  if (scene.bands) return loadSceneBands(scene).then((r) => r.bars);
  // A scene reads the USDT perpetual unless it asks for spot (its text quotes spot prices)
  const category = scene.category ?? 'linear';
  const key = `${category}:${scene.symbol}:${scene.end}:${scene.bars}`;
  const hit = cache.get(key);
  if (hit) return hit;
  if (cache.size >= CACHE_MAX) cache.clear();
  const promise = marketApi
    .getCandles(scene.symbol, '1d', scene.bars, category, sceneEndMs(scene))
    .then((r) => toBars(r.candles))
    .catch((err: unknown) => {
      cache.delete(key);
      throw err;
    });
  cache.set(key, promise);
  return promise;
}

const bandCache = new Map<string, Promise<{ bars: LessonBar[]; bands: SceneBands }>>();

/**
 * A scene's candles and its three Bollinger lines (Lesson 60, 2026-12-22) from one request: the bars and
 * the window before them, cached the same way. A failed load is forgotten.
 */
export function loadSceneBands(
  scene: ChartScene
): Promise<{ bars: LessonBar[]; bands: SceneBands }> {
  const category = scene.category ?? 'linear';
  const wanted = sceneBandCandles(scene);
  const key = `${category}:${scene.symbol}:${scene.end}:${scene.bars}:${wanted}`;
  const hit = bandCache.get(key);
  if (hit) return hit;
  if (bandCache.size >= CACHE_MAX) bandCache.clear();
  const promise = marketApi
    .getCandles(scene.symbol, '1d', wanted, category, sceneEndMs(scene))
    .then((r) => ({ bars: sceneBandBars(scene, r.candles), bands: sceneBands(scene, r.candles) }))
    .catch((err: unknown) => {
      bandCache.delete(key);
      throw err;
    });
  bandCache.set(key, promise);
  return promise;
}

const lineCache = new Map<string, Promise<SceneLine[]>>();

/**
 * A scene's moving-average lines (Lesson 51, 2026-12-22): the same request as the candles, with the
 * longest line's window before the first bar, cached the same way. A failed load is forgotten.
 */
export function loadSceneLines(scene: ChartScene): Promise<SceneLine[]> {
  const category = scene.category ?? 'linear';
  const wanted = sceneLineCandles(scene);
  const key = `${category}:${scene.symbol}:${scene.end}:${wanted}:${(scene.lines ?? []).map((l) => l.length).join(',')}`;
  const hit = lineCache.get(key);
  if (hit) return hit;
  if (lineCache.size >= CACHE_MAX) lineCache.clear();
  const promise = marketApi
    .getCandles(scene.symbol, '1d', wanted, category, sceneEndMs(scene))
    .then((r) => sceneLines(scene, r.candles))
    .catch((err: unknown) => {
      lineCache.delete(key);
      throw err;
    });
  lineCache.set(key, promise);
  return promise;
}

const paneCache = new Map<string, Promise<ScenePane[]>>();

/**
 * A scene's panes (Lesson 57, 2026-12-22): the same request as the candles with the warm-up before the
 * first bar, cached the same way. A failed load is forgotten.
 */
export function loadScenePanes(scene: ChartScene): Promise<ScenePane[]> {
  const category = scene.category ?? 'linear';
  const wanted = scenePaneCandles(scene);
  const key = `${category}:${scene.symbol}:${scene.end}:${scene.bars}:${(scene.panes ?? []).map((p) => p.kind).join(',')}`;
  const hit = paneCache.get(key);
  if (hit) return hit;
  if (paneCache.size >= CACHE_MAX) paneCache.clear();
  const promise = marketApi
    .getCandles(scene.symbol, '1d', wanted, category, sceneEndMs(scene))
    .then((r) => scenePanes(scene, r.candles))
    .catch((err: unknown) => {
      paneCache.delete(key);
      throw err;
    });
  paneCache.set(key, promise);
  return promise;
}

/** Test seam: forget what was loaded */
export function clearLessonChartCache(): void {
  cache.clear();
  bandCache.clear();
  lineCache.clear();
  paneCache.clear();
}
