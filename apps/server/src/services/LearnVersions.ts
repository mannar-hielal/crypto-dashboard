/**
 * Which version of a lesson or a checkpoint a stored progress row is from. Shared by the progress
 * routes (writes and reads) and the profile (finished lessons, passed checkpoints).
 */

import {
  CHECKPOINT_VERSION,
  LEARN_CHECKPOINT_IDS,
  LEARN_LESSON_IDS,
  LESSON_FIRST_STEP,
  LESSON_VERSION_SPAN,
} from '../constants.js';

/** The lesson an item id names, or null for a tour, an offer or a checkpoint */
export const lessonOf = (itemId: string) =>
  (LEARN_LESSON_IDS as readonly string[]).includes(itemId)
    ? (itemId as (typeof LEARN_LESSON_IDS)[number])
    : null;

export const isCheckpoint = (itemId: string): boolean =>
  (LEARN_CHECKPOINT_IDS as readonly string[]).includes(itemId);

/**
 * The lowest `step` of an item's current version: a lesson's first funnel step, a checkpoint's
 * question set version. Null for an item with no versions (a tour, an offer)
 */
const versionFloorOf = (itemId: string): number | null => {
  const lesson = lessonOf(itemId);
  // eslint-disable-next-line security/detect-object-injection -- lesson is from the fixed list
  if (lesson) return LESSON_FIRST_STEP[lesson];
  return isCheckpoint(itemId)
    ? CHECKPOINT_VERSION[itemId as (typeof LEARN_CHECKPOINT_IDS)[number]]
    : null;
};

/**
 * 🔐 The steps of an item's current version, `from` up to (not including) `to`: a lesson's span
 * from its first step, a checkpoint's one question set. Null for an item with no versions. The one
 * rule the write check, the reads and the takeover all use. (Weighed, review round 34: the whole
 * span, not the lesson's screen count: the server holds no lesson content, and a lesson whose
 * screens change raises its stepBase by the span (lessons.test, the lesson-authoring skill), so a
 * step in the span that names no screen never comes from a released client)
 */
export const versionRange = (itemId: string): { from: number; to: number } | null => {
  const from = versionFloorOf(itemId);
  if (from === null) return null;
  return { from, to: from + (lessonOf(itemId) ? LESSON_VERSION_SPAN : 1) };
};

/** The same rule as a Prisma filter: a row outside the range (no step, below it, past it) */
export const staleWhere = (range: { from: number; to: number }) => ({
  OR: [{ step: null }, { step: { lt: range.from } }, { step: { gte: range.to } }],
});

/**
 * A step outside the item's current version (none counts as outside). A step past the span (a newer
 * version's) counts too: weighed, review after #311. An API rolled back alone across a stepBase
 * raise would hide newer finishes, so such a release says in its APP_LOG entry that the API alone
 * may not be rolled back (git.md, Emergencies)
 */
export const outsideVersion = (
  range: { from: number; to: number },
  step: number | null | undefined
) => typeof step !== 'number' || step < range.from || step >= range.to;

/**
 * 🔐 A row from another version of a lesson or a checkpoint: no step, or one outside the current
 * version's range. Written by an old client, or by an old API machine during a rolling deploy (the
 * reset migrations run before the old machines are gone), so it never counts.
 */
export const isStaleRow = (r: { itemId: string; step?: number | null }) => {
  const range = versionRange(r.itemId);
  return range !== null && outsideVersion(range, r.step);
};
