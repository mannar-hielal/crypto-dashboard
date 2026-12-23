import { describe, expect, it } from 'vitest';
import { LESSONS } from '@/guide/lessons';
import { isReviewable, pickReview, REVIEW_SIZE, reviewPool } from '@/learn/review';

const ids = LESSONS.slice(0, 8).map((l) => l.id);

describe('reviewPool()', () => {
  it('should hold only plain multiple-choice questions of the finished lessons', () => {
    const pool = reviewPool(ids);
    expect(pool.length).toBeGreaterThan(REVIEW_SIZE);
    for (const { lesson, q } of pool) {
      expect(ids).toContain(lesson);
      expect(isReviewable(q)).toBe(true);
    }
  });

  it('should skip ids that are no lesson', () => {
    expect(reviewPool(['primer', 'checkpoint-ch1'])).toEqual([]);
  });
});

describe('pickReview()', () => {
  it('should pick the same five for a day and others on another day', () => {
    const monday = pickReview(ids, '2026-12-28');
    expect(monday).toHaveLength(REVIEW_SIZE);
    expect(pickReview(ids, '2026-12-28')).toEqual(monday);
    expect(pickReview(ids, '2026-12-29')).not.toEqual(monday);
  });

  it('should pick nothing with no finished lesson', () => {
    expect(pickReview([], '2026-12-28')).toEqual([]);
  });
});
