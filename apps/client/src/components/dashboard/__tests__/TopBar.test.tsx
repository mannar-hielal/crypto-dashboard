/**
 * The top bar's signed-out actions: the dashboard / /chart offer "Sign in" back to the market on screen;
 * the marketing pages (Landing, How it works) offer the Live Chart link instead and no "Sign in" at all.
 * Both give a visitor the learning path button, with no dot; the marketing bar draws the map itself.
 */

import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { TopBar } from '../TopBar';
import { useLessonStore } from '@/guide/lessonStore';
import { useTourStore } from '@/guide/tourStore';
import { guideSelector } from '@/lib/guideAnchors';
import { useAuthStore } from '@/store/authStore';
import { useLayoutStore } from '@/store/layoutStore';

function LoginProbe() {
  const location = useLocation();
  return <p>login from {String((location.state as { from?: string } | null)?.from)}</p>;
}

function renderAt(path: string, marketing: boolean) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path={path} element={<TopBar marketing={marketing} />} />
        <Route path="/login" element={<LoginProbe />} />
      </Routes>
    </MemoryRouter>
  );
}

beforeEach(() => {
  useAuthStore.getState().clearAuth();
  useLayoutStore
    .getState()
    .setPaneMarket(useLayoutStore.getState().activePane, 'linear', 'ETHUSDT');
});

afterEach(cleanup);

describe('TopBar signed out', () => {
  it('should offer no Sign in button on a marketing page, only the Live Chart link', () => {
    renderAt('/', true);
    expect(screen.queryByRole('button', { name: 'Sign in' })).toBeNull();
    expect(screen.getByRole('link', { name: 'Live Chart' }).getAttribute('href')).toBe('/chart');
  });

  it('should take the top safe-area inset on a marketing page, so the bar clears the phone status bar', () => {
    // An installed phone app runs under the status bar: the bar pads for the inset itself
    renderAt('/', true);
    const header = document.querySelector('header') as HTMLElement;
    expect(header.className).toContain('pt-[env(safe-area-inset-top)]');
    expect(header.className).toContain('h-[calc(3rem+env(safe-area-inset-top))]');
  });

  it('should keep the signed-in bar free of the inset, since the dashboard pads for it', () => {
    renderAt('/', false);
    const header = document.querySelector('header') as HTMLElement;
    expect(header.className).not.toContain('safe-area-inset-top');
    expect(header.className).toContain('h-12');
  });

  it('should stack the marketing bar above a page’s own sticky bar (z-index 50), so the Product dropdown opens over it', () => {
    // The How it works page's anchor nav sits at z-index 50; at 50 too, the later one covered the dropdown
    renderAt('/how-it-works', true);
    const header = document.querySelector('header') as HTMLElement;
    expect(Number(header.style.zIndex)).toBeGreaterThan(50);
    cleanup();
    renderAt('/chart', false);
    const dashboard = document.querySelector('header') as HTMLElement;
    expect(Number(dashboard.style.zIndex)).toBeLessThan(50);
  });

  it('should send Sign in back to the market on screen when on the dashboard or /chart', () => {
    renderAt('/chart', false);
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(screen.getByText('login from /dashboard/usdt/ETHUSDT')).toBeTruthy();
  });
});

describe('TopBar’s learning path button for a visitor (owner 2026-11-28)', () => {
  // The bar loads the map lazily: transformed once here, so no test waits on that
  beforeAll(async () => {
    await import('@/learn/PathDrawer');
  }, 30_000);
  beforeEach(() => {
    useTourStore.getState().reset();
    useLessonStore.getState().reset();
    window.localStorage.clear();
  });

  const routeButton = () => document.querySelector<HTMLButtonElement>(guideSelector('nav.learn'));

  it('should sit left of Sign in on /chart and open the map', () => {
    renderAt('/chart', false);
    const signIn = screen.getByRole('button', { name: 'Sign in' });
    expect(routeButton()!.nextElementSibling).toBe(signIn);
    fireEvent.click(routeButton()!);
    expect(useTourStore.getState().panelOpen).toBe(true);
    // The dashboard draws the map itself (DashboardInner), never the bar too
    expect(document.querySelector(guideSelector('path.drawer'))).toBeNull();
  });

  it('should sit left of the marketing CTA and open the locked map over the page', async () => {
    renderAt('/blog', true);
    const cta = screen.getByRole('link', { name: 'Live Chart' });
    expect(routeButton()!.nextElementSibling).toBe(cta);
    expect(document.querySelector(guideSelector('path.drawer'))).toBeNull();
    fireEvent.click(routeButton()!);
    // Loaded when first opened
    expect(await screen.findByRole('dialog', { name: 'Crypto trading path' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Sign in to start learning' })).toBeTruthy();
  });

  it('should never carry the dot, nor mark anything as seen', () => {
    // A session that expired leaves its progress loaded in the stores
    useTourStore.setState({ loaded: true });
    useLessonStore.getState().setCompleted(['lesson-01']);
    renderAt('/chart', false);
    expect(routeButton()!.getAttribute('aria-label')).toBe('Learning path');
    expect(routeButton()!.querySelector('span')).toBeNull();
    fireEvent.click(routeButton()!);
    expect(window.localStorage.getItem('cpt-path-seen')).toBeNull();
  });

  it.each([false, true])(
    'should wait for the session to be restored (marketing: %s)',
    (marketing) => {
      useAuthStore.setState({ isLoading: true });
      renderAt('/chart', marketing);
      expect(routeButton()).toBeNull();
    }
  );

  it.each([
    [false, { awaitingNetwork: true }],
    [false, { reconnectStalled: true }],
    [true, { awaitingNetwork: true }],
    [true, { reconnectStalled: true }],
  ])(
    'should offer no visitor’s button while a session waits for the server (marketing: %s, %o)',
    (marketing, waiting) => {
      useAuthStore.setState(waiting);
      renderAt('/chart', marketing);
      expect(routeButton()).toBeNull();
    }
  );

  it('should leave a signed-in visitor’s marketing bar as it was: the Dashboard link alone', () => {
    useAuthStore.getState().setAuth('tok', { id: 'u1', email: 'a@b.c', username: 'ada' });
    useTourStore.setState({ panelOpen: true });
    renderAt('/', true);
    expect(routeButton()).toBeNull();
    expect(document.querySelector(guideSelector('path.drawer'))).toBeNull();
    expect(screen.getByRole('link', { name: 'Dashboard' })).toBeTruthy();
  });
});

describe('TopBar and a map left open', () => {
  beforeEach(() => useTourStore.getState().reset());

  it('should not carry one opened elsewhere onto a public page', () => {
    useTourStore.setState({ panelOpen: true });
    renderAt('/blog', true);
    expect(useTourStore.getState().panelOpen).toBe(false);
    expect(document.querySelector(guideSelector('path.drawer'))).toBeNull();
  });

  it('should close it when the public page is left', () => {
    renderAt('/blog', true);
    act(() => useTourStore.getState().openPanel());
    cleanup();
    expect(useTourStore.getState().panelOpen).toBe(false);
  });

  it('should leave the dashboard’s own map alone', () => {
    useTourStore.setState({ panelOpen: true });
    renderAt('/chart', false);
    expect(useTourStore.getState().panelOpen).toBe(true);
    cleanup();
    expect(useTourStore.getState().panelOpen).toBe(true);
  });
});

describe('TopBar signed in', () => {
  beforeEach(() => {
    useAuthStore.getState().setAuth('tok', { id: 'u1', email: 'ada@example.com', username: 'ada' });
    useTourStore.getState().reset();
    useLessonStore.getState().reset();
    window.localStorage.clear();
  });

  const routeButton = () => document.querySelector<HTMLButtonElement>(guideSelector('nav.learn'))!;

  it('should open the learning path from its own button, beside the avatar', () => {
    renderAt('/dashboard', false);
    fireEvent.click(routeButton());
    expect(useTourStore.getState().panelOpen).toBe(true);
  });

  it('should keep the user menu for settings and auth only', () => {
    renderAt('/dashboard', false);
    fireEvent.click(document.querySelector(guideSelector('nav.user-menu'))!);
    expect(document.querySelector(guideSelector('nav.settings'))).toBeTruthy();
    expect(document.querySelector(guideSelector('nav.sign-out'))).toBeTruthy();
    expect(screen.queryByText('Learn')).toBeNull();
  });

  it('should show the dot once progress is read, and clear it once the map has been seen', () => {
    renderAt('/dashboard', false);
    // Before the account's progress arrives there is nothing to announce
    expect(routeButton().getAttribute('aria-label')).toBe('Learning path');

    act(() => useTourStore.setState({ loaded: true }));
    expect(routeButton().getAttribute('aria-label')).toBe('Learning path: a new step is ready');

    act(() => useTourStore.getState().openPanel());
    act(() => useTourStore.getState().closePanel());
    expect(routeButton().getAttribute('aria-label')).toBe('Learning path');

    // A step that opens later brings it back
    act(() => useLessonStore.getState().setCompleted(['lesson-01']));
    expect(routeButton().getAttribute('aria-label')).toBe('Learning path: a new step is ready');
  });

  it('should leave none of the account’s lesson progress on the device after Sign out', async () => {
    useLessonStore.getState().setCompleted(['lesson-01']);
    renderAt('/chart', false);
    fireEvent.click(document.querySelector(guideSelector('nav.user-menu'))!);
    fireEvent.click(document.querySelector(guideSelector('nav.sign-out'))!);
    await vi.waitFor(() => expect(useAuthStore.getState().accessToken).toBeNull());
    expect(useLessonStore.getState().completed).toEqual({});
  });
});

describe('TopBar account menu', () => {
  const signIn = (avatarId: string | null) =>
    useAuthStore.setState({
      accessToken: 't',
      user: { id: 'u1', email: 'a@b.c', username: 'alice', avatarId },
    });

  const renderSignedIn = () =>
    render(
      <MemoryRouter initialEntries={['/chart']}>
        <Routes>
          <Route path="/chart" element={<TopBar />} />
          <Route path="/profile" element={<p>profile page</p>} />
          <Route path="/leaderboard" element={<p>leaderboard page</p>} />
        </Routes>
      </MemoryRouter>
    );

  it('should show the chosen avatar, or the letter with none', () => {
    signIn('av-07');
    renderSignedIn();
    expect(document.querySelector('img[data-avatar="av-07"]')).toBeTruthy();
    cleanup();
    signIn(null);
    renderSignedIn();
    expect(screen.getByText('A')).toBeTruthy();
  });

  it.each(['Profile', 'Leaderboard'])('should open %s from the menu', (label) => {
    signIn(null);
    renderSignedIn();
    fireEvent.click(document.querySelector(guideSelector('nav.user-menu'))!);
    fireEvent.click(screen.getByRole('button', { name: label }));
    expect(screen.getByText(`${label.toLowerCase()} page`)).toBeTruthy();
  });
});

describe('TopBar’s admin items', () => {
  const openMenuAs = (email: string) => {
    useAuthStore.getState().setAuth('tok', { id: 'u1', email, username: 'ada' });
    renderAt('/chart', false);
    fireEvent.click(document.querySelector(guideSelector('nav.user-menu'))!);
  };

  it('should offer the admin the lesson feedback page', () => {
    openMenuAs('admin@example.com');
    expect(screen.getByRole('button', { name: 'Feedback' })).toBeTruthy();
  });

  it('should not offer it to anyone else', () => {
    openMenuAs('ada@example.com');
    expect(screen.queryByRole('button', { name: 'Feedback' })).toBeNull();
  });
});
