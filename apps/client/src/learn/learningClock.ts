/**
 * Time spent learning (docs/PROFILE_AND_LEAGUES.md): seconds are counted while a lesson or a
 * checkpoint is open, the tab is visible and the learner did something in the last `IDLE_MS`, and
 * reported in small slices. A lesson pays XP only if the server holds enough of them when its finish
 * is saved, so the save waits for `flushLearningTime`. A failed report never blocks anything: its
 * seconds wait for the next one.
 */

import { useEffect } from 'react';
import { learnApi } from '@crypto-dashboard/sdk';
import { useLessonStore } from '@/guide/lessonStore';
import { useAuthStore } from '@/store/authStore';
import { usePathStore } from './pathStore';

const TICK_MS = 1000;
/** No key, pointer or scroll for this long: the learner is away (a long read stays well inside) */
export const IDLE_MS = 90_000;
/** A slice is sent once this many seconds are counted */
export const REPORT_AT = 30;
/** The most one report may carry (the server's own bound) */
export const MAX_REPORT = 60;

const ACTIVITY = [
  'pointerdown',
  'pointermove',
  'keydown',
  'wheel',
  'touchstart',
  'scroll',
] as const;

let pending = 0;
let lastActivity = 0;
let sending: Promise<void> | null = null;
/** Raised by a reset: a report of the account before never gives its seconds to the next */
let generation = 0;

export function noteActivity(now: number): void {
  lastActivity = now;
}

/** One second of the clock */
export function tick(now: number, visible: boolean): void {
  if (visible && now - lastActivity <= IDLE_MS) pending = Math.min(MAX_REPORT, pending + 1);
}

export function pendingSeconds(): number {
  return pending;
}

/**
 * Report what is counted. Null when there is nothing to report or wait for; otherwise a promise
 * that settles (never rejects) once the report has landed or failed
 */
export function flushLearningTime(accessToken: string): Promise<void> | null {
  if (sending) return sending.then(() => flushLearningTime(accessToken) ?? undefined);
  if (pending < 1) return null;
  const seconds = pending;
  const mine = generation;
  pending = 0;
  let failed = false;
  const report = new Promise<unknown>((resolve) =>
    resolve(learnApi.reportTime(seconds, accessToken))
  )
    .then(
      () => undefined,
      () => {
        failed = true;
      }
    )
    .then(() => {
      if (mine !== generation) return;
      sending = null;
      // Kept for the next report; not sent again by this flush
      if (failed) pending = Math.min(MAX_REPORT, pending + seconds);
    });
  sending = report;
  return report;
}

/** Sign-out or another account: nothing counted carries over */
export function resetLearningClock(): void {
  generation += 1;
  pending = 0;
  sending = null;
  lastActivity = 0;
}

function flushNow(): void {
  const token = useAuthStore.getState().accessToken;
  if (token) void flushLearningTime(token);
}

/** Runs the clock while a signed-in learner has a lesson or a checkpoint open */
export function useLearningClock(accessToken: string | null): void {
  const inLesson = useLessonStore((s) => s.activeId !== null);
  const inCheckpoint = usePathStore((s) => s.checkpointId !== null);
  const active = !!accessToken && (inLesson || inCheckpoint);

  useEffect(() => {
    if (!active) return;
    noteActivity(Date.now());
    const onActivity = () => noteActivity(Date.now());
    const onHidden = () => {
      if (document.visibilityState === 'hidden') flushNow();
    };
    for (const type of ACTIVITY) {
      window.addEventListener(type, onActivity, { capture: true, passive: true });
    }
    document.addEventListener('visibilitychange', onHidden);
    const timer = window.setInterval(() => {
      tick(Date.now(), document.visibilityState === 'visible');
      if (pending >= REPORT_AT) flushNow();
    }, TICK_MS);
    return () => {
      window.clearInterval(timer);
      for (const type of ACTIVITY) window.removeEventListener(type, onActivity, { capture: true });
      document.removeEventListener('visibilitychange', onHidden);
      flushNow();
    };
  }, [active]);
}
