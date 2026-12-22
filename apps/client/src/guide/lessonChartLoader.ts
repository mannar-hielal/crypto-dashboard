/**
 * Loads a lesson chart's history (guide/LessonChart.tsx), once per scene for the whole visit: the
 * ETF card and the question after it share one request. A failed load is forgotten, so a later
 * visit tries again.
 */

import { marketApi } from '@crypto-dashboard/sdk';
import {
  sceneEndMs,
  sceneLineCandles,
  sceneLines,
  scenePaneCandles,
  scenePanes,
  type ScenePane,
  toBars,
  type LessonBar,
  type SceneLine,
} from './lessonChartData';
import type { ChartScene } from './lessons';

/** Scenes are a handful of fixed lesson charts; the cache never holds more than this */
const CACHE_MAX = 16;

const cache = new Map<string, Promise<LessonBar[]>>();

export function loadScene(scene: ChartScene): Promise<LessonBar[]> {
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

const lineCache = new Map<string, Promise<SceneLine[]>>();

/**
 * A scene's moving-average lines (Lesson 49, 2026-12-22): the same request as the candles, with the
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
 * A scene's panes (Lesson 55, 2026-12-22): the same request as the candles with the warm-up before the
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
  lineCache.clear();
  paneCache.clear();
}
