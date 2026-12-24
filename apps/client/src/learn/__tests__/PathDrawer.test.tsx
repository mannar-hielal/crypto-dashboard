import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';

const getHabits = vi.fn();
vi.mock('@crypto-dashboard/sdk', () => ({
  learnApi: { getHabits: (...a: unknown[]) => getHabits(...a) },
}));

let wide = true;
vi.mock('@/hooks/useMediaQuery', () => ({ useMediaQuery: () => wide }));

const navigate = vi.fn();
/** Tours to treat as not phone-ready (the path's two are today; a later tour may not be) */
const notOnPhones = new Set<string>();
vi.mock('@/guide/tours', async (importOriginal) => {
  const mod = await importOriginal<typeof import('@/guide/tours')>();
  return {
    ...mod,
    runsHere: (id: Parameters<typeof mod.runsHere>[0], wide: boolean) =>
      notOnPhones.has(id) ? wide : mod.runsHere(id, wide),
  };
});

vi.mock('react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router')>()),
  useNavigate: () => navigate,
}));

import { useLessonStore } from '@/guide/lessonStore';
import { getLesson, lessonScreens } from '@/guide/lessons';
import { useTourStore } from '@/guide/tourStore';
import { guideSelector } from '@/lib/guideAnchors';
import { CHAPTERS, type Chapter } from '@/learn/path';
import { PathDrawer } from '@/learn/PathDrawer';
import { usePathStore } from '@/learn/pathStore';
import { useAuthStore } from '@/store/authStore';

const renderDrawer = () =>
  render(
    <MemoryRouter>
      <PathDrawer />
    </MemoryRouter>
  );

const nodeButton = (key: string) =>
  document.querySelector<HTMLButtonElement>(`${guideSelector('path.node', key)} button`)!;

describe('PathDrawer', () => {
  beforeEach(() => {
    wide = true;
    navigate.mockReset();
    getHabits.mockReset();
    getHabits.mockResolvedValue({ badges: [], learningDays: 0, streakDays: 0 });
    useTourStore.getState().reset();
    useLessonStore.getState().reset();
    usePathStore.getState().reset();
    useAuthStore.getState().setAuth('tok', { id: 'u1', email: 'ada@example.com', username: 'ada' });
  });
  afterEach(() => {
    cleanup();
    notOnPhones.clear();
  });

  it('should render nothing until it is opened', () => {
    renderDrawer();
    expect(document.querySelector(guideSelector('path.drawer'))).toBeNull();
  });

  it('should show chapter 1 with its stops, the next step marked, and chapter 2 with its lessons still to come', () => {
    useTourStore.setState({ panelOpen: true });
    renderDrawer();

    expect(screen.getByRole('dialog', { name: 'Crypto trading path' })).toBeTruthy();
    expect(screen.getByText('Start here: crypto and trading basics')).toBeTruthy();
    expect(screen.getByText('Start')).toBeTruthy();
    expect(nodeButton('lesson:lesson-01').getAttribute('aria-label')).toBe(
      'Lesson, on the real chart: Up, down and your first trade, next step'
    );
    expect(nodeButton('lesson:lesson-02').getAttribute('aria-disabled')).toBe('true');
    expect(
      screen.getByText('Your crypto toolbox: coins, wallets and the networks behind them')
    ).toBeTruthy();
    expect(screen.getByText('Trading without a middleman: DApps and pools')).toBeTruthy();
    // The legend names the two icons, and nothing says "Hands-on" any more (owner 2026-11-12)
    const legend = screen.getByRole('list', { name: 'Kinds of stop' }).textContent;
    expect(legend).toContain('Practice on the real chart');
    expect(document.body.textContent).not.toContain('Hands-on');
    expect(
      screen.getByRole('progressbar', { name: 'Path progress' }).getAttribute('aria-valuenow')
    ).toBe('0');
  });

  it('should ring a begun lesson with how much is done, and mark what is done on the chart with a dumbbell', () => {
    // Owner 2026-11-12, after Duolingo: a ring for a lesson part done, a dumbbell for practice
    act(() => useLessonStore.getState().setReached({ 'lesson-01': 4 }));
    useTourStore.setState({ panelOpen: true });
    renderDrawer();
    const screens = lessonScreens(getLesson('lesson-01')).length;
    const lesson1 = nodeButton('lesson:lesson-01');
    expect(lesson1.querySelector('[data-progress]')!.getAttribute('data-progress')).toBe(
      (5 / screens).toFixed(2)
    );
    expect(lesson1.getAttribute('aria-label')).toContain(`, 5 of ${screens} screens`);
    // A lesson is a book, with no badge; what's done on the real chart is a dumbbell: the
    // practice, and Lessons 1 and 3, whose "Try it" is there (Lesson 1's since 2026-11-16)
    expect(lesson1.querySelector('.lucide-dumbbell')).not.toBeNull();
    const lesson2 = nodeButton('lesson:lesson-ownership');
    expect(lesson2.querySelector('.lucide-book-open')).not.toBeNull();
    expect(lesson2.querySelector('.lucide-dumbbell')).toBeNull();
    expect(nodeButton('lesson:lesson-02').querySelector('.lucide-dumbbell')).not.toBeNull();
    expect(nodeButton('lesson:lesson-02').getAttribute('aria-label')).toContain(
      'Lesson, on the real chart: News, swings and traps'
    );
    expect(nodeButton('tour:buy-first-coin').querySelector('.lucide-dumbbell')).not.toBeNull();
    // A lesson not begun has no ring
    expect(nodeButton('lesson:lesson-ownership').querySelector('[data-progress]')).toBeNull();
  });

  it('should start the next lesson and close the map', () => {
    useTourStore.setState({ panelOpen: true });
    renderDrawer();
    fireEvent.click(nodeButton('lesson:lesson-01'));
    expect(useTourStore.getState().panelOpen).toBe(false);
    expect(useLessonStore.getState().activeId).toBe('lesson-01');
  });

  it('should explain a locked stop instead of starting it', () => {
    useTourStore.setState({ panelOpen: true });
    renderDrawer();
    fireEvent.click(nodeButton('lesson:lesson-02'));
    expect(useLessonStore.getState().activeId).toBeNull();
    expect(useTourStore.getState().panelOpen).toBe(true);
    expect(screen.getByText('Finish “Money nobody controls” first.')).toBeTruthy();
  });

  it('should keep Sell locked, naming Buy, while Buy is still to do (owner 2026-11-17)', () => {
    useLessonStore.getState().setCompleted(['lesson-01', 'lesson-ownership', 'lesson-02']);
    useTourStore.setState({ panelOpen: true });
    renderDrawer();
    fireEvent.click(nodeButton('tour:sell-and-review'));
    expect(useTourStore.getState().activeId).toBeNull();
    expect(screen.getByText('Finish “Buy your first coin” first.')).toBeTruthy();
  });

  describe('a stop still to write', () => {
    // No chapter has one today: given to chapter 2 for these tests, then taken back
    const two = CHAPTERS[1] as Chapter & { status: 'open' };
    beforeEach(() => {
      two.soon = [{ kind: 'lesson', title: 'A lesson to come' }];
    });
    afterEach(() => {
      delete two.soon;
    });

    it('should never make a coming-soon stop focusable', () => {
      useTourStore.setState({ panelOpen: true });
      renderDrawer();
      const stop = screen.getByText('A lesson to come').closest('li')!;
      expect(stop.querySelectorAll('button')).toHaveLength(0);
    });

    it('should tell a screen reader a coming-soon stop is not built yet, and count it in the chapter', () => {
      // Review fix 2026-11-19: an open chapter counts the stops still to come
      useTourStore.setState({ panelOpen: true });
      renderDrawer();
      const stop = screen.getByText('A lesson to come').closest('li')!;
      expect(stop.textContent).toContain('(coming soon)');
      expect(screen.getByText(/Chapter 2 · 0 of 11 done/)).toBeTruthy();
    });
  });

  it('should show the practice swap as practice, not as a stop on the real chart', () => {
    useTourStore.setState({ panelOpen: true });
    renderDrawer();
    const label = nodeButton('tour:try-a-swap').getAttribute('aria-label')!;
    expect(label).toContain('Practice: Try a swap with a practice wallet');
    expect(label).not.toContain('real chart');
  });

  it('should show chapter 2 whole, ending on its checkpoint', () => {
    useTourStore.setState({ panelOpen: true });
    renderDrawer();
    expect(screen.getByText(/Chapter 2 · 0 of 10 done/)).toBeTruthy();
    expect(nodeButton('checkpoint:checkpoint-ch2').getAttribute('aria-label')).toContain(
      'Checkpoint: wallets, fees and the networks'
    );
  });

  it('should say a locked chapter’s checkpoint waits for the chapter before, not for its last lesson', () => {
    useTourStore.setState({ panelOpen: true });
    renderDrawer();
    fireEvent.click(nodeButton('checkpoint:checkpoint-ch2'));
    expect(screen.getByText('Pass the checkpoint of the chapter before it first.')).toBeTruthy();
    expect(usePathStore.getState().checkpointId).toBeNull();
  });

  it('should offer the checkpoint under the first locked stop, and open it', () => {
    useTourStore.setState({ panelOpen: true });
    renderDrawer();
    fireEvent.click(document.querySelector(guideSelector('path.test-out'))!);
    expect(useTourStore.getState().panelOpen).toBe(false);
    expect(usePathStore.getState().checkpointId).toBe('checkpoint-ch1');
  });

  it('should run a tour on a larger screen: navigate, close, start', () => {
    useLessonStore.getState().setCompleted(['lesson-01', 'lesson-ownership', 'lesson-02']);
    useTourStore.setState({ panelOpen: true });
    renderDrawer();
    fireEvent.click(nodeButton('tour:buy-first-coin'));
    expect(navigate).toHaveBeenCalledWith('/dashboard/spot/BTC/USDT');
    expect(useTourStore.getState()).toMatchObject({ panelOpen: false, activeId: 'buy-first-coin' });
  });

  it('should start a phone-ready tour on a phone, with no "larger screen" note', () => {
    // The path's tours open the form from the phone's bar since 2026-11-16; a tour that isn't
    // phone-ready still gets the note and its "skip for now"
    wide = false;
    useLessonStore.getState().setCompleted(['lesson-01', 'lesson-ownership', 'lesson-02']);
    useTourStore.setState({ panelOpen: true });
    renderDrawer();

    fireEvent.click(nodeButton('tour:buy-first-coin'));
    expect(useTourStore.getState().activeId).toBe('buy-first-coin');
    expect(screen.queryByText(/needs a laptop or tablet/)).toBeNull();
  });

  it('should let a phone skip a tour that needs a larger screen, which opens the next stop it doesn’t lock', () => {
    // Every tour on the path is phone-ready today: the flow is kept for a later one that isn't
    notOnPhones.add('buy-first-coin');
    wide = false;
    useLessonStore.getState().setCompleted(['lesson-01', 'lesson-ownership', 'lesson-02']);
    useTourStore.setState({ panelOpen: true });
    renderDrawer();

    fireEvent.click(nodeButton('tour:buy-first-coin'));
    expect(useTourStore.getState().activeId).toBeNull();
    expect(screen.getByText(/needs a laptop or tablet/)).toBeTruthy();

    fireEvent.click(document.querySelector(guideSelector('path.tour.skip', 'buy-first-coin'))!);
    expect(usePathStore.getState().skippedTours).toEqual({ 'buy-first-coin': true });
    const state = (key: string) =>
      document.querySelector(guideSelector('path.node', key))!.getAttribute('data-state');
    // Sell needs Buy done (owner 2026-11-17): it stays locked, Lesson 4 is next (owner 2026-11-18)
    expect(state('tour:sell-and-review')).toBe('locked');
    expect(state('lesson:lesson-04')).toBe('current');
    notOnPhones.clear();
  });

  it('should show what a chapter covers from its book button', () => {
    useTourStore.setState({ panelOpen: true });
    renderDrawer();
    fireEvent.click(document.querySelector(guideSelector('path.chapter.info', 'ch1'))!);
    const overview = document.querySelector(guideSelector('path.chapter.overview'))!;
    expect(overview.textContent).toContain('News, swings and traps');
    // Each lesson's summary lines (the lessons sum up there since 2026-11-16)
    expect(overview.textContent).toContain('What you’ll learn');
    expect(overview.textContent).toContain('Closing a position makes the result real.');
  });

  it('should render a summary line’s **bold** in the chapter overview, never its asterisks', () => {
    const recap = getLesson('lesson-01').recap!;
    const saved = recap.points[0].text;
    (recap.points[0] as { text: string }).text = '**Close** to make it real.';
    try {
      useTourStore.setState({ panelOpen: true });
      renderDrawer();
      fireEvent.click(document.querySelector(guideSelector('path.chapter.info', 'ch1'))!);
      const overview = document.querySelector(guideSelector('path.chapter.overview'))!;
      expect(overview.querySelector('strong')?.textContent).toBe('Close');
      expect(overview.textContent).not.toContain('**');
    } finally {
      (recap.points[0] as { text: string }).text = saved;
    }
  });

  it('should show the streak, and keep the habits in their own tab with no Library (owner 2026-11-18)', async () => {
    getHabits.mockResolvedValue({
      learningDays: 4,
      streakDays: 2,
      badges: [{ id: 'ten-stop-losses', earned: false, progress: 4, target: 10 }],
    });
    useTourStore.setState({ panelOpen: true, loaded: true });
    renderDrawer();

    await waitFor(() =>
      expect(document.querySelector(guideSelector('learn.streak'))!.textContent).toContain('2')
    );
    // The old Library tab is gone: the Blog holds the articles, nothing here opens one
    expect(document.querySelector(guideSelector('path.tab', 'library'))).toBeNull();
    fireEvent.click(document.querySelector(guideSelector('path.tab', 'habits'))!);
    expect(screen.getByText(/4 \/ 10/)).toBeTruthy();
    expect(screen.getByText(/never about profit/)).toBeTruthy();
    expect(screen.queryByText('SunCoin: money in a notebook')).toBeNull();
    expect(screen.queryByText('Read')).toBeNull();
  });

  it('should read the habits once the progress is in, not before and again after', async () => {
    getHabits.mockResolvedValue({ learningDays: 0, streakDays: 0, badges: [], thisWeek: [] });
    useTourStore.setState({ panelOpen: true, loaded: false });
    renderDrawer();
    await act(async () => {});
    expect(getHabits).not.toHaveBeenCalled();
    act(() => useTourStore.setState({ loaded: true }));
    await waitFor(() => expect(getHabits).toHaveBeenCalledTimes(1));
  });

  it('should say so when the habits cannot be loaded', async () => {
    getHabits.mockRejectedValue(new Error('offline'));
    useTourStore.setState({ panelOpen: true, loaded: true });
    renderDrawer();
    fireEvent.click(document.querySelector(guideSelector('path.tab', 'habits'))!);
    await waitFor(() => expect(screen.getByText(/Could not load your habits/)).toBeTruthy());
  });

  it('should close from its ✕, from Esc and from the dimmed backdrop', () => {
    useTourStore.setState({ panelOpen: true });
    renderDrawer();
    fireEvent.click(screen.getByLabelText('Close the learning path'));
    expect(useTourStore.getState().panelOpen).toBe(false);

    cleanup();
    useTourStore.setState({ panelOpen: true });
    renderDrawer();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(useTourStore.getState().panelOpen).toBe(false);

    cleanup();
    useTourStore.setState({ panelOpen: true });
    renderDrawer();
    const drawer = document.querySelector(guideSelector('path.drawer'))!;
    fireEvent.mouseDown(drawer);
    expect(useTourStore.getState().panelOpen).toBe(true);
    fireEvent.mouseDown(drawer.parentElement!);
    expect(useTourStore.getState().panelOpen).toBe(false);
  });

  describe('without an account (owner 2026-11-28)', () => {
    function Where() {
      const location = useLocation();
      const from = (location.state as { from?: string } | null)?.from;
      return <p>{`at ${location.pathname} from ${String(from)}`}</p>;
    }

    /** What an account did, still in the stores after its session expired */
    const leftBehind = () => {
      useLessonStore.getState().setCompleted(['lesson-01', 'lesson-ownership', 'lesson-02']);
      useLessonStore.getState().setReached({ 'lesson-04': 2 });
      useTourStore.setState({ loaded: true, completed: { 'buy-first-coin': true } });
      usePathStore.setState({ checkpoints: { 'checkpoint-ch1': true } });
    };

    const lockedContent = () =>
      document.querySelector(guideSelector('path.progress'))!.closest('[inert]');

    beforeEach(() => {
      useAuthStore.getState().clearAuth();
      useTourStore.setState({ panelOpen: true });
    });

    it('should open the map dimmed and inert, with the sign-in card over it', () => {
      renderDrawer();
      const content = lockedContent()!;
      expect(content.getAttribute('aria-hidden')).toBe('true');
      // Progress, tabs and the map are all inside it; the heading and the close button are not
      expect(content.contains(document.querySelector(guideSelector('path.tab', 'path')))).toBe(
        true
      );
      expect(content.contains(document.querySelector(guideSelector('path.legend')))).toBe(true);
      expect(screen.getByLabelText('Close the learning path').closest('[inert]')).toBeNull();
      const card = document.querySelector<HTMLElement>(guideSelector('lock.prompt'))!;
      expect(card.closest('[inert]')).toBeNull();
      expect(card.textContent).toContain('Learn to trade, step by step');
      expect(card.textContent).toContain('Lessons need a free account, so your progress is saved.');
      expect(screen.getByRole('button', { name: 'Sign in to start learning' })).toBeTruthy();
      expect(screen.getByRole('link', { name: 'Create a free account' })).toBeTruthy();
      expect(screen.queryByText('Sign in to trade')).toBeNull();
    });

    it('🔐 should show an untouched map, keeping what the stores hold for the account’s return', () => {
      leftBehind();
      renderDrawer();
      expect(
        document.querySelector(guideSelector('path.progress'))!.getAttribute('aria-valuenow')
      ).toBe('0');
      expect(
        document
          .querySelector(guideSelector('path.node', 'lesson:lesson-01'))!
          .getAttribute('data-state')
      ).toBe('current');
      expect(document.querySelector('[data-progress]')).toBeNull();
      expect(screen.queryByText('Continue')).toBeNull();
      expect(Object.keys(useLessonStore.getState().completed)).toHaveLength(3);
      expect(useTourStore.getState().completed).toEqual({ 'buy-first-coin': true });
      expect(usePathStore.getState().checkpoints).toEqual({ 'checkpoint-ch1': true });
    });

    it('🔐 should start no lesson, tour or checkpoint, and skip nothing, even with the lock tampered with', () => {
      // jsdom, like a script calling click(), isn't stopped by `inert`
      notOnPhones.add('buy-first-coin');
      wide = false;
      renderDrawer();
      fireEvent.click(nodeButton('lesson:lesson-01'));
      fireEvent.click(document.querySelector(guideSelector('path.test-out'))!);
      expect(useLessonStore.getState().activeId).toBeNull();
      expect(usePathStore.getState().checkpointId).toBeNull();
      expect(useTourStore.getState().activeId).toBeNull();
      expect(navigate).not.toHaveBeenCalled();
      // Nothing was started, so the map never closed either
      expect(useTourStore.getState().panelOpen).toBe(true);
    });

    it('should call no account API', async () => {
      useTourStore.setState({ loaded: true });
      renderDrawer();
      await act(async () => {});
      expect(getHabits).not.toHaveBeenCalled();
    });

    it('should keep Tab between the close button and the card’s controls', () => {
      renderDrawer();
      const close = screen.getByLabelText('Close the learning path');
      const register = screen.getByRole('link', { name: 'Create a free account' });
      const drawer = document.querySelector<HTMLElement>(guideSelector('path.drawer'))!;
      expect(document.activeElement).toBe(drawer);
      fireEvent.keyDown(drawer, { key: 'Tab', shiftKey: true });
      expect(document.activeElement).toBe(register);
      fireEvent.keyDown(register, { key: 'Tab' });
      expect(document.activeElement).toBe(close);
      fireEvent.keyDown(close, { key: 'Tab', shiftKey: true });
      expect(document.activeElement).toBe(register);
    });

    it('should close the map and go to sign in, to come back to it', () => {
      renderDrawer();
      fireEvent.click(screen.getByRole('button', { name: 'Sign in to start learning' }));
      expect(useTourStore.getState().panelOpen).toBe(false);
      expect(navigate).toHaveBeenCalledWith('/login', { state: { from: '/path' } });
    });

    it('should close the map and go to register, to come back to it', () => {
      render(
        <MemoryRouter initialEntries={['/chart']}>
          <Routes>
            <Route path="/chart" element={<PathDrawer />} />
            <Route path="/register" element={<Where />} />
          </Routes>
        </MemoryRouter>
      );
      fireEvent.click(screen.getByRole('link', { name: 'Create a free account' }));
      expect(useTourStore.getState().panelOpen).toBe(false);
      expect(screen.getByText('at /register from /path')).toBeTruthy();
    });

    it.each([{ ctrlKey: true }, { metaKey: true }, { shiftKey: true }])(
      'should stay open when the register link opens elsewhere: %o',
      (press) => {
        renderDrawer();
        fireEvent.click(screen.getByRole('link', { name: 'Create a free account' }), press);
        expect(useTourStore.getState().panelOpen).toBe(true);
      }
    );

    it('should hold the page behind still while open', () => {
      renderDrawer();
      expect(document.documentElement.style.overflow).toBe('hidden');
      act(() => useTourStore.getState().closePanel());
      expect(document.documentElement.style.overflow).toBe('');
    });

    it('should give the focus back to what opened it, or to the bar’s button if that is gone', () => {
      useTourStore.setState({ panelOpen: false });
      const opener = document.body.appendChild(document.createElement('button'));
      const bar = document.body.appendChild(document.createElement('button'));
      bar.dataset.guide = 'nav.learn';
      renderDrawer();

      opener.focus();
      act(() => useTourStore.getState().openPanel());
      expect(document.activeElement).not.toBe(opener);
      act(() => useTourStore.getState().closePanel());
      expect(document.activeElement).toBe(opener);

      // A menu's link is removed with its menu
      act(() => useTourStore.getState().openPanel());
      opener.remove();
      act(() => useTourStore.getState().closePanel());
      expect(document.activeElement).toBe(bar);
      bar.remove();
    });

    it('should close from its ✕ and from Esc', () => {
      renderDrawer();
      fireEvent.click(screen.getByLabelText('Close the learning path'));
      expect(useTourStore.getState().panelOpen).toBe(false);
      act(() => useTourStore.getState().openPanel());
      fireEvent.keyDown(window, { key: 'Escape' });
      expect(useTourStore.getState().panelOpen).toBe(false);
    });

    it('should dim the map with no card while the session is being restored', () => {
      useAuthStore.setState({ isLoading: true });
      renderDrawer();
      expect(lockedContent()).not.toBeNull();
      expect(document.querySelector(guideSelector('lock.prompt'))).toBeNull();
    });

    it('should lock the map if the session ends while it’s open, on the Path tab', async () => {
      useAuthStore.getState().setAuth('tok', { id: 'u1', email: 'a@b.c', username: 'ada' });
      leftBehind();
      renderDrawer();
      fireEvent.click(document.querySelector(guideSelector('path.tab', 'habits'))!);
      await act(async () => useAuthStore.getState().clearAuth());
      expect(lockedContent()).not.toBeNull();
      expect(document.querySelector(guideSelector('path.legend'))).not.toBeNull();
      expect(document.activeElement).toBe(document.querySelector(guideSelector('path.drawer')));
    });

    it('should unlock the account’s own map once signed in', () => {
      leftBehind();
      renderDrawer();
      act(() =>
        useAuthStore.getState().setAuth('tok', { id: 'u1', email: 'a@b.c', username: 'ada' })
      );
      expect(lockedContent()).toBeNull();
      expect(
        document.querySelector(guideSelector('path.progress'))!.getAttribute('aria-valuenow')
      ).not.toBe('0');
    });
  });
});
