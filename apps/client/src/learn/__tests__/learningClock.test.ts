import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, renderHook } from '@testing-library/react';

const reportTime = vi.fn();
vi.mock('@crypto-dashboard/sdk', () => ({
  learnApi: { reportTime: (...a: unknown[]) => reportTime(...a) },
}));

import {
  flushLearningTime,
  IDLE_MS,
  MAX_REPORT,
  noteActivity,
  pendingSeconds,
  resetLearningClock,
  tick,
  useLearningClock,
} from '@/learn/learningClock';
import { useLessonStore } from '@/guide/lessonStore';
import { useAuthStore } from '@/store/authStore';

const count = (n: number) => {
  noteActivity(1000);
  for (let i = 0; i < n; i += 1) tick(1000, true);
};

beforeEach(() => {
  reportTime.mockReset();
  reportTime.mockResolvedValue({ todaySeconds: 0, totalSeconds: 0 });
  resetLearningClock();
  useLessonStore.getState().reset();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  useAuthStore.getState().clearAuth();
});

describe('tick()', () => {
  it('should count only a visible tab with a learner who did something lately', () => {
    noteActivity(1000);
    tick(1000, false);
    tick(1000 + IDLE_MS + 1, true);
    expect(pendingSeconds()).toBe(0);
    tick(1000 + IDLE_MS, true);
    expect(pendingSeconds()).toBe(1);
  });

  it('should never hold more than one report may carry', () => {
    count(MAX_REPORT + 20);
    expect(pendingSeconds()).toBe(MAX_REPORT);
  });
});

describe('flushLearningTime()', () => {
  it('should answer null when nothing is counted', () => {
    expect(flushLearningTime('t')).toBeNull();
    expect(reportTime).not.toHaveBeenCalled();
  });

  it('should report what is counted and start again from nothing', async () => {
    count(12);
    await flushLearningTime('t');
    expect(reportTime).toHaveBeenCalledWith(12, 't');
    expect(pendingSeconds()).toBe(0);
  });

  it('should keep the seconds of a failed report and never reject', async () => {
    reportTime.mockRejectedValueOnce(new Error('offline'));
    count(5);
    await expect(flushLearningTime('t')).resolves.toBeUndefined();
    expect(pendingSeconds()).toBe(5);
  });

  it('should wait for the report on its way before sending the rest', async () => {
    let land: () => void = () => {};
    reportTime.mockImplementationOnce(() => new Promise<void>((resolve) => (land = resolve)));
    count(30);
    void flushLearningTime('t');
    count(3);
    const second = flushLearningTime('t');
    expect(reportTime).toHaveBeenCalledTimes(1);
    land();
    await second;
    expect(reportTime).toHaveBeenLastCalledWith(3, 't');
  });
});

describe('useLearningClock()', () => {
  it('should count while a lesson is open and report every 30 seconds and on leaving', async () => {
    vi.useFakeTimers();
    useAuthStore.setState({ accessToken: 't' });
    renderHook(() => useLearningClock('t'));
    act(() => useLessonStore.getState().start('lesson-01'));
    await act(() => vi.advanceTimersByTimeAsync(31_000));
    expect(reportTime).toHaveBeenCalledWith(30, 't');
    await act(async () => useLessonStore.getState().close());
    expect(reportTime).toHaveBeenLastCalledWith(1, 't');
  });

  it('should count nothing with no lesson or checkpoint open', async () => {
    vi.useFakeTimers();
    renderHook(() => useLearningClock('t'));
    await act(() => vi.advanceTimersByTimeAsync(40_000));
    expect(reportTime).not.toHaveBeenCalled();
  });
});
