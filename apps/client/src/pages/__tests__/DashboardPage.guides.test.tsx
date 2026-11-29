/**
 * 🔐 Which guide surfaces the dashboard draws (`/dashboard` and `/chart`): lessons, tours and
 * checkpoints need an account, also when the stores still hold one that was running as a session
 * expired. The learning map is drawn either way (it locks itself).
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';

// The dashboard's own parts (charts, feeds, panels) aren't under test
vi.mock('@/hooks/usePaneFeeds', () => ({ usePaneFeeds: () => undefined }));
vi.mock('@/hooks/usePaperFeed', () => ({ usePaperFeed: () => undefined }));
vi.mock('@/hooks/useSessionRefresh', () => ({ useSessionRefresh: () => undefined }));
vi.mock('@/components/dashboard/TopBar', () => ({ TopBar: () => null }));
vi.mock('@/components/dashboard/SymbolBar', () => ({ SymbolBar: () => null }));
vi.mock('@/components/dashboard/TickerBar', () => ({ TickerBar: () => null }));
vi.mock('@/components/dashboard/LeftToolbar', () => ({ LeftToolbar: () => null }));
vi.mock('@/components/dashboard/MultiChartArea', () => ({ MultiChartArea: () => null }));
vi.mock('@/components/dashboard/TradingPanel', () => ({ TradingPanel: () => <p>order form</p> }));
vi.mock('@/components/dashboard/OrderAccountManagementPanel', () => ({
  OrderAccountManagementPanel: () => null,
}));
vi.mock('@/components/dashboard/TimeRangeSwitcher', () => ({ TimeRangeSwitcher: () => null }));

// Each guide surface as a marker
vi.mock('@/guide/GuideOverlay', () => ({ GuideOverlay: () => <p>tour overlay</p> }));
vi.mock('@/guide/LessonSheet', () => ({ LessonSheet: () => <p>lesson sheet</p> }));
vi.mock('@/learn/CheckpointSheet', () => ({ CheckpointSheet: () => <p>checkpoint sheet</p> }));
vi.mock('@/guide/LearnCard', () => ({ LearnCard: () => <p>welcome card</p> }));
vi.mock('@/guide/FillEmailOffer', () => ({ FillEmailOffer: () => <p>e-mail offer</p> }));
vi.mock('@/practice/SwapDock', () => ({ SwapDock: () => <p>practice swap</p> }));
vi.mock('@/learn/PathDrawer', () => ({ PathDrawer: () => <p>learning map</p> }));

import { useTourStore } from '@/guide/tourStore';
import { DashboardInner } from '@/pages/DashboardPage';
import { useAuthStore } from '@/store/authStore';

const GUIDES = [
  'tour overlay',
  'lesson sheet',
  'checkpoint sheet',
  'welcome card',
  'e-mail offer',
  'practice swap',
];

const renderDashboard = () =>
  render(
    <MemoryRouter initialEntries={['/chart']}>
      <DashboardInner />
    </MemoryRouter>
  );

describe('DashboardInner’s guides', () => {
  beforeEach(() => {
    useAuthStore.getState().clearAuth();
    useTourStore.getState().reset();
  });
  afterEach(cleanup);

  it('should draw them for a signed-in learner', () => {
    useAuthStore.getState().setAuth('tok', { id: 'u1', email: 'a@b.c', username: 'ada' });
    renderDashboard();
    for (const guide of GUIDES) expect(screen.getByText(guide)).toBeTruthy();
    expect(screen.getByText('learning map')).toBeTruthy();
  });

  it('should draw none of them for a visitor, only the learning map', () => {
    renderDashboard();
    for (const guide of GUIDES) expect(screen.queryByText(guide)).toBeNull();
    expect(screen.getByText('learning map')).toBeTruthy();
  });

  it('should take them away when the session ends, keeping a running guide in its store', () => {
    useAuthStore.getState().setAuth('tok', { id: 'u1', email: 'a@b.c', username: 'ada' });
    useTourStore.getState().start('try-a-swap');
    renderDashboard();
    act(() => useAuthStore.getState().clearAuth());
    for (const guide of GUIDES) expect(screen.queryByText(guide)).toBeNull();
    expect(useTourStore.getState().activeId).toBe('try-a-swap');
  });
});
