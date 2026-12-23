import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router';
import type { LeaderboardResponse } from '@crypto-dashboard/sdk';

const get = vi.fn();
vi.mock('@crypto-dashboard/sdk', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@crypto-dashboard/sdk')>()),
  leaderboardApi: { get: (...a: unknown[]) => get(...a) },
}));

import { LeaderboardPage } from '@/pages/LeaderboardPage';
import { guideSelector } from '@/lib/guideAnchors';
import { useAuthStore } from '@/store/authStore';

const board: LeaderboardResponse = {
  league: 1,
  endsAt: new Date(Date.now() + 3 * 86_400_000).toISOString(),
  visible: true,
  rows: Array.from({ length: 22 }, (_, i) => ({
    rank: i + 1,
    initials: `U${i + 1}`,
    avatarId: i === 0 ? 'av-01' : null,
    xp: 300 - i,
    me: i === 4,
  })),
  lastWeek: { weekStart: '2026-12-14', rank: 2, league: 0, outcome: 'up' },
};

const renderPage = () =>
  render(
    <HelmetProvider>
      <MemoryRouter>
        <LeaderboardPage />
      </MemoryRouter>
    </HelmetProvider>
  );

beforeEach(() => {
  localStorage.clear();
  get.mockReset();
  get.mockResolvedValue(board);
  useAuthStore.setState({
    accessToken: 't',
    user: { id: 'u1', email: 'a@b.c', username: 'alice' },
  });
});

afterEach(() => {
  cleanup();
  useAuthStore.getState().clearAuth();
});

describe('LeaderboardPage', () => {
  it('should show the league, the zones, the top three and the own row', async () => {
    renderPage();
    expect(await screen.findByText('Sprout league')).toBeTruthy();
    expect(screen.getByText(/days? .*left this week/)).toBeTruthy();
    expect(screen.getByText('Move-up zone: top 10 with XP')).toBeTruthy();
    expect(screen.getByText('Stay zone')).toBeTruthy();
    expect(screen.getByText('Move-down zone')).toBeTruthy();
    expect(screen.getByRole('img', { name: 'First place' })).toBeTruthy();
    expect(screen.getByRole('img', { name: 'Third place' })).toBeTruthy();
    const me = document.querySelector(guideSelector('leaderboard.row', 'me'))!;
    expect(me.getAttribute('aria-current')).toBe('true');
    expect(me.textContent).toContain('U5');
    expect(document.body.textContent).not.toContain('alice');
  });

  it('should show last week’s result once', async () => {
    renderPage();
    expect(await screen.findByText(/number 2 in the Seedling league/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'OK' }));
    expect(document.querySelector(guideSelector('leaderboard.recap'))).toBeNull();
    cleanup();
    renderPage();
    await screen.findByText('Sprout league');
    expect(document.querySelector(guideSelector('leaderboard.recap'))).toBeNull();
  });

  it('should point a learner who left to the profile switch', async () => {
    get.mockResolvedValue({ ...board, visible: false, rows: [], lastWeek: null });
    renderPage();
    expect(await screen.findByText('You’re not on the leaderboard.')).toBeTruthy();
    expect(screen.getByRole('link', { name: /Turn it on/ }).getAttribute('href')).toBe('/profile');
  });

  it('should say the group isn’t ready when there are no rows', async () => {
    get.mockResolvedValue({ ...board, rows: [], lastWeek: null });
    renderPage();
    expect(await screen.findByText(/isn’t ready yet/)).toBeTruthy();
  });

  it('should offer a retry when it can’t load', async () => {
    get.mockRejectedValueOnce(new Error('offline'));
    renderPage();
    fireEvent.click(await screen.findByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('Sprout league')).toBeTruthy();
  });
});
