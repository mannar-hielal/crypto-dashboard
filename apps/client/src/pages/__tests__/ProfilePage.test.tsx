import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router';
import type { ProfileResponse } from '@crypto-dashboard/sdk';

const get = vi.fn();
const update = vi.fn();
const getProgress = vi.fn();
const completeReview = vi.fn();
vi.mock('@crypto-dashboard/sdk', async (importOriginal) => {
  const real = await importOriginal<typeof import('@crypto-dashboard/sdk')>();
  return {
    ...real,
    profileApi: {
      get: (...a: unknown[]) => get(...a),
      update: (...a: unknown[]) => update(...a),
    },
    learnApi: {
      ...real.learnApi,
      getProgress: (...a: unknown[]) => getProgress(...a),
      completeReview: (...a: unknown[]) => completeReview(...a),
    },
  };
});

import { ProfilePage } from '@/pages/ProfilePage';
import { guideSelector } from '@/lib/guideAnchors';
import { pickReview } from '@/learn/review';
import { useAuthStore } from '@/store/authStore';

const profile: ProfileResponse = {
  avatarId: 'av-02',
  dailyGoalMinutes: 10,
  ladderVisible: true,
  reminderHour: null,
  totalSeconds: 3600,
  todaySeconds: 300,
  totalXp: 75,
  weekXp: 45,
  league: 1,
  lessonsCompleted: 3,
  passedCheckpoints: ['checkpoint-ch3'],
  streakDays: 4,
  streakFreezes: 1,
  percentile: 62,
};

const renderPage = () =>
  render(
    <HelmetProvider>
      <MemoryRouter>
        <ProfilePage />
      </MemoryRouter>
    </HelmetProvider>
  );

const el = (selector: string) => document.querySelector<HTMLButtonElement>(selector)!;
const option = (id: string) => el(`${guideSelector('profile.avatar-option', id)}`);
const editAvatar = () => fireEvent.click(el(guideSelector('profile.avatar-edit')));

beforeEach(() => {
  get.mockReset();
  update.mockReset();
  getProgress.mockReset();
  completeReview.mockReset();
  get.mockResolvedValue(profile);
  useAuthStore.setState({
    accessToken: 't',
    user: { id: 'u1', email: 'a@b.c', username: 'alice' },
  });
});

afterEach(() => {
  cleanup();
  useAuthStore.getState().clearAuth();
});

describe('ProfilePage', () => {
  it('should show the numbers, the badges and the artwork credit', async () => {
    renderPage();
    expect(await screen.findByText('4-day streak')).toBeTruthy();
    expect(screen.getByText('Sprout')).toBeTruthy();
    expect(screen.getByText('45 XP this week')).toBeTruthy();
    expect(screen.getByText(/more lessons than 62%/)).toBeTruthy();
    expect(screen.getByRole('img', { name: /^Chapter 3 badge/ })).toBeTruthy();
    // A badge not earned isn't on the page at all
    expect(screen.queryByRole('img', { name: /^Chapter 27 badge/ })).toBeNull();
    expect(screen.getByText(/Badge symbols by Lorc and Delapouite/)).toBeTruthy();
    // The top bar follows the avatar chosen elsewhere
    expect(useAuthStore.getState().user?.avatarId).toBe('av-02');
  });

  it('should lock an avatar until its checkpoint is passed, naming the chapter', async () => {
    renderPage();
    await screen.findByText('4-day streak');
    // The pictures are listed only on request
    expect(option('av-17')).toBeNull();
    editAvatar();
    expect(option('av-17').disabled).toBe(false);
    expect(option('av-18').disabled).toBe(true);
    expect(option('av-18').getAttribute('aria-label')).toContain('Chapter 6');
    expect(option('av-02').getAttribute('aria-pressed')).toBe('true');
  });

  it('should save a picked avatar and put it on the account', async () => {
    update.mockResolvedValue({ ...profile, avatarId: 'av-05' });
    renderPage();
    await screen.findByText('4-day streak');
    editAvatar();
    fireEvent.click(option('av-05'));
    await waitFor(() => expect(useAuthStore.getState().user?.avatarId).toBe('av-05'));
    // A saved pick closes the list
    await waitFor(() => expect(option('av-05')).toBeNull());
    expect(update).toHaveBeenCalledWith({ avatarId: 'av-05' }, 't');
  });

  it('should save the goal, the ladder switch and the reminder with its hour', async () => {
    update.mockImplementation((body: Partial<ProfileResponse>) =>
      Promise.resolve({ ...profile, ...body })
    );
    renderPage();
    await screen.findByText('4-day streak');
    const press = async (node: HTMLElement) => {
      await act(async () => {
        fireEvent.click(node);
      });
    };
    await press(el(guideSelector('profile.goal', '15')));
    await press(el(guideSelector('profile.ladder-switch')));
    await press(el(guideSelector('profile.reminder-switch')));
    await act(async () => {
      fireEvent.change(el(guideSelector('profile.reminder-hour')), { target: { value: '7' } });
    });
    expect(update.mock.calls.map((c) => c[0])).toEqual([
      { dailyGoalMinutes: 15 },
      { ladderVisible: false },
      { reminderHour: 18 },
      { reminderHour: 7 },
    ]);
  });

  it('should say why a change was refused', async () => {
    update.mockRejectedValue(new Error('Verify your e-mail address first'));
    renderPage();
    await screen.findByText('4-day streak');
    fireEvent.click(el(guideSelector('profile.reminder-switch')));
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(screen.getByText('Verify your e-mail address first')).toBeTruthy();
  });

  it('should offer a retry when the profile can’t load', async () => {
    get.mockRejectedValueOnce(new Error('offline'));
    renderPage();
    fireEvent.click(await screen.findByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('4-day streak')).toBeTruthy();
  });

  it('should run the daily review to its XP and read the profile again', async () => {
    getProgress.mockResolvedValue({
      items: [{ itemId: 'lesson-01', status: 'completed' }],
    });
    completeReview.mockResolvedValue({ awarded: 10 });
    renderPage();
    await screen.findByText('4-day streak');
    fireEvent.click(el(guideSelector('profile.review')));
    await waitFor(() => expect(el(guideSelector('lesson.option', '0'))).toBeTruthy(), {
      timeout: 5000,
    });
    const questions = pickReview(['lesson-01'], new Date().toISOString().slice(0, 10));
    for (const { q } of questions) {
      fireEvent.click(el(guideSelector('lesson.option', String(q.correct))));
      fireEvent.click(el(guideSelector('review.next')));
    }
    expect(await screen.findByText('+10 XP')).toBeTruthy();
    expect(screen.getByText(`${questions.length} of ${questions.length} right`)).toBeTruthy();
    fireEvent.click(el(guideSelector('review.done')));
    await waitFor(() => expect(get).toHaveBeenCalledTimes(2));
  });

  it('should say the review couldn’t load, and keep the page', async () => {
    getProgress.mockRejectedValue(new Error('offline'));
    renderPage();
    await screen.findByText('4-day streak');
    fireEvent.click(el(guideSelector('profile.review')));
    expect(await screen.findByText(/The review couldn’t load/)).toBeTruthy();
    fireEvent.click(el(guideSelector('review.close')));
    expect(document.querySelector(guideSelector('review.sheet'))).toBeNull();
  });
});
