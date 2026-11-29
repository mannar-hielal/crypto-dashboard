/**
 * /chart renders the same dashboard as /dashboard, so a signed-in learner's lesson progress must be
 * read and saved there too. A visitor's page calls nothing.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, waitFor } from '@testing-library/react';

const getProgress = vi.fn();
const setProgress = vi.fn();
const trackEvent = vi.fn();
vi.mock('@crypto-dashboard/sdk', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@crypto-dashboard/sdk')>()),
  learnApi: {
    getProgress: (...a: unknown[]) => getProgress(...a),
    setProgress: (...a: unknown[]) => setProgress(...a),
    trackEvent: (...a: unknown[]) => trackEvent(...a),
  },
}));
vi.mock('@/components/SeoHead', () => ({ SeoHead: () => null }));
// The dashboard itself (charts, feeds) isn't under test: the page's own wiring is
vi.mock('@/pages/DashboardPage', () => ({ DashboardInner: () => null }));

import { useLessonStore } from '@/guide/lessonStore';
import { useTourStore } from '@/guide/tourStore';
import { usePathStore } from '@/learn/pathStore';
import { forgetSignedOutAccount } from '@/learn/signedOut';
import { ChartPage } from '@/pages/ChartPage';
import { useAuthStore } from '@/store/authStore';

describe('ChartPage lesson progress', () => {
  beforeEach(() => {
    localStorage.clear();
    forgetSignedOutAccount();
    useAuthStore.getState().clearAuth();
    getProgress.mockReset();
    getProgress.mockResolvedValue({
      items: [{ itemId: 'lesson-01', status: 'completed', updatedAt: '2026-11-28T00:00:00Z' }],
    });
    setProgress.mockReset();
    setProgress.mockResolvedValue({});
    trackEvent.mockReset();
    trackEvent.mockResolvedValue(undefined);
  });
  afterEach(cleanup);

  it('should load a signed-in learner’s progress on /chart and save what they do there', async () => {
    useAuthStore.getState().setAuth('tok', { id: 'u1', email: 'a@b.c', username: 'ada' });
    render(<ChartPage />);

    await waitFor(() => expect(useTourStore.getState().loaded).toBe(true));
    expect(getProgress).toHaveBeenCalledWith('tok');
    expect(useLessonStore.getState().completed).toEqual({ 'lesson-01': true });

    act(() => usePathStore.getState().skipTour('buy-first-coin'));
    expect(setProgress).toHaveBeenCalledWith('buy-first-coin', 'dismissed', 'tok');
  });

  it('🔐 should call no account API for a signed-out visitor', () => {
    render(<ChartPage />);
    act(() => usePathStore.getState().skipTour('buy-first-coin'));
    expect(getProgress).not.toHaveBeenCalled();
    expect(setProgress).not.toHaveBeenCalled();
    expect(trackEvent).not.toHaveBeenCalled();
  });
});
