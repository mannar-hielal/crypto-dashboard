import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import React from 'react';
import { MemoryRouter } from 'react-router';

import emails from '../../../../server/src/services/EmailService.ts?raw';
import sitemap from '../../../public/sitemap.xml?raw';

let mockUser: { id: string } | null = null;
vi.mock('@/store/authStore', () => ({
  useAuthStore: (selector: (s: { user: { id: string } | null }) => unknown) =>
    selector({ user: mockUser }),
}));
vi.mock('@/components/SeoHead', () => ({
  SeoHead: ({ noIndex }: { noIndex?: boolean }) =>
    React.createElement('div', { 'data-testid': 'seo', 'data-noindex': noIndex ? 'yes' : 'no' }),
}));
vi.mock('@/components/dashboard/TopBar', () => ({ TopBar: () => null }));
vi.mock('@/components/Footer', () => ({ Footer: () => null }));
vi.mock('@/components/report/ReportBugButton', () => ({
  ReportBugButton: () => React.createElement('button', null, 'Report a bug'),
}));

import { SupportPage } from '@/pages/SupportPage';
import { SUPPORT_GROUPS } from '@/lib/supportContent';

const renderPage = () =>
  render(React.createElement(MemoryRouter, null, React.createElement(SupportPage)));

const answer = (id: string) =>
  SUPPORT_GROUPS.flatMap((g) => g.questions).find((q) => q.id === id)?.answer ?? '';

describe('SupportPage', () => {
  beforeEach(() => {
    mockUser = null;
  });
  afterEach(cleanup);

  it('should be indexable and listed in the sitemap', () => {
    renderPage();
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Support');
    expect(screen.getByTestId('seo').getAttribute('data-noindex')).toBe('no');
    expect(sitemap).toContain('<loc>https://cryptopapertrade.com/support</loc>');
  });

  it('should open an answer when its question is pressed', () => {
    renderPage();
    const button = screen.getByRole('button', { name: 'I forgot my password' });
    expect(button.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(button);
    expect(button.getAttribute('aria-expanded')).toBe('true');
  });

  it('should link the quick fixes and the e-mail address', () => {
    renderPage();
    expect(screen.getByRole('link', { name: /Reset your password/ }).getAttribute('href')).toBe(
      '/forgot-password'
    );
    expect(
      screen.getByRole('link', { name: 'info@cryptopapertrade.com' }).getAttribute('href')
    ).toBe('mailto:info@cryptopapertrade.com');
  });

  it('should offer the bug button to a signed-in user only', () => {
    renderPage();
    expect(screen.queryByRole('button', { name: 'Report a bug' })).toBeNull();
    cleanup();
    mockUser = { id: 'u1' };
    renderPage();
    expect(screen.getByRole('button', { name: 'Report a bug' })).not.toBeNull();
  });

  it('should state the link lifetimes the e-mails state, and the fees the SDK holds', () => {
    expect(emails).toContain('expires in <strong>24 hours</strong>');
    expect(answer('verify')).toContain('24 hours');
    expect(emails).toContain('expires in <strong>1 hour</strong>');
    expect(answer('password')).toContain('1 hour');
    expect(answer('fees')).toContain('Spot: 0.1%');
    expect(answer('fees')).toContain('0.02%');
    expect(answer('fees')).toContain('0.055%');
  });
});
