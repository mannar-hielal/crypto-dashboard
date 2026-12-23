/**
 * The daily review: five multiple-choice questions from the lessons the learner finished, picked by
 * the UTC date (the day the server pays it for), so a reload shows the same five.
 */

import { getLesson, isLessonId, type LessonId, type LessonQuestion } from '@/guide/lessons';

export const REVIEW_SIZE = 5;

export interface ReviewQuestion {
  lesson: LessonId;
  q: LessonQuestion;
}

/** A plain list of options that reads on its own: no chart to look at, no board to work */
export function isReviewable(q: LessonQuestion): boolean {
  return (q.format === undefined || q.format === 'choice') && !q.chart && q.options.length > 1;
}

export function reviewPool(lessonIds: readonly string[]): ReviewQuestion[] {
  return lessonIds.filter(isLessonId).flatMap((id) => {
    const lesson = getLesson(id);
    const quizzes = lesson.cards.flatMap((c) => (c.quiz ? [c.quiz] : []));
    return [lesson.moment, ...lesson.checks, ...quizzes]
      .filter(isReviewable)
      .map((q) => ({ lesson: id, q }));
  });
}

/** FNV-1a: a repeatable order for the day */
function hash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  }
  return h >>> 0;
}

export function pickReview(lessonIds: readonly string[], date: string): ReviewQuestion[] {
  return reviewPool(lessonIds)
    .map((entry) => ({ entry, order: hash(`${date}:${entry.lesson}:${entry.q.question}`) }))
    .sort((a, b) => a.order - b.order)
    .slice(0, REVIEW_SIZE)
    .map((x) => x.entry);
}
