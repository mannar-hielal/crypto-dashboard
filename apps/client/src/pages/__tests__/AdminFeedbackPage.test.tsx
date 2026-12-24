import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { render, screen, cleanup, waitFor, fireEvent } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router';

const mockList = vi.fn();
const mockSetStatus = vi.fn();
const mockDelete = vi.fn();
vi.mock('@crypto-dashboard/sdk', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@crypto-dashboard/sdk')>()),
  adminApi: {
    listLessonFeedback: (...args: unknown[]) => mockList(...args),
    setLessonFeedbackStatus: (...args: unknown[]) => mockSetStatus(...args),
    deleteLessonFeedback: (...args: unknown[]) => mockDelete(...args),
  },
}));

const mockNavigate = vi.fn();
vi.mock('react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router')>()),
  useNavigate: () => mockNavigate,
}));

let mockEmail = 'admin@example.com';
vi.mock('@/store/authStore', () => ({
  useAuthStore: (selector?: (s: { accessToken: string; user: { email: string } }) => unknown) => {
    const state = { accessToken: 'test-token', user: { email: mockEmail } };
    return selector ? selector(state) : state;
  },
}));

vi.mock('@/hooks/useSessionRefresh', () => ({ useSessionRefresh: () => undefined }));
vi.mock('@/components/SeoHead', () => ({ SeoHead: () => null }));
vi.mock('@/components/Footer', () => ({ Footer: () => null }));

import { AdminFeedbackPage } from '@/pages/AdminFeedbackPage';
import type { AdminLessonFeedback, AdminLessonFeedbackPage } from '@crypto-dashboard/sdk';

function item(over: Partial<AdminLessonFeedback> = {}): AdminLessonFeedback {
  return {
    id: 'f1',
    lessonId: 'lesson-02',
    lessonNumber: 2,
    text: '<b>too many words</b>',
    tags: ['too_long', 'mistake'],
    rating: 4,
    status: 'new',
    createdAt: '2026-12-20T10:00:00.000Z',
    username: 'zoe',
    email: 'zoe@example.com',
    ...over,
  };
}

function result(over: Partial<AdminLessonFeedbackPage> = {}): AdminLessonFeedbackPage {
  return { items: [item()], total: 1, page: 1, pageSize: 20, ...over };
}

const seenSearch = vi.fn();
function Probe() {
  seenSearch(useLocation().search);
  return null;
}

const renderPage = (url = '/admin/feedback') =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <AdminFeedbackPage />
      <Probe />
    </MemoryRouter>
  );

const lastQuery = () => mockList.mock.calls[mockList.mock.calls.length - 1][0];

describe('AdminFeedbackPage', () => {
  beforeEach(() => {
    mockEmail = 'admin@example.com';
    mockList.mockResolvedValue(result());
    mockSetStatus.mockResolvedValue({ id: 'f1' });
    mockDelete.mockResolvedValue({ id: 'f1' });
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('should list newest first and render the comment as plain text', async () => {
    renderPage();
    expect(screen.getByText('Loading…')).toBeTruthy();
    expect(await screen.findByText('<b>too many words</b>')).toBeTruthy();
    expect(mockList.mock.calls[0][1]).toBe('test-token');
    expect(lastQuery()).toMatchObject({ sort: 'createdAt', order: 'desc', page: 1 });
    expect(screen.getByText('zoe@example.com')).toBeTruthy();
    expect(screen.getAllByText('★ 4').length).toBe(2); // the row and the filter option
    expect(screen.getAllByText('Too long').length).toBe(2); // the row's tag and the filter option
  });

  it('should send the filters from the URL and drop unknown values', async () => {
    renderPage('/admin/feedback?lesson=2&status=done&tag=confusing&stars=9&q=hi&sort=nope&page=1');
    await screen.findByText('<b>too many words</b>');
    expect(lastQuery()).toMatchObject({
      lessonNumber: 2,
      status: 'done',
      tag: 'confusing',
      q: 'hi',
    });
    expect(lastQuery().rating).toBeUndefined();
    expect(lastQuery().sort).toBe('createdAt');
  });

  it('should write a filter to the URL and go back to page 1 when one is picked', async () => {
    renderPage('/admin/feedback?page=2');
    await screen.findByText('<b>too many words</b>');
    fireEvent.change(screen.getByLabelText('Stars'), { target: { value: '5' } });
    await waitFor(() => expect(lastQuery()).toMatchObject({ rating: 5, page: 1 }));
    expect(seenSearch).toHaveBeenLastCalledWith('?stars=5');
  });

  it('should search once the typing pauses', async () => {
    renderPage();
    await screen.findByText('<b>too many words</b>');
    fireEvent.change(screen.getByLabelText(/Search comments/), { target: { value: 'zo' } });
    await waitFor(() => expect(lastQuery().q).toBe('zo'));
    expect(seenSearch).toHaveBeenLastCalledWith('?q=zo');
  });

  it('should flip the order when the sorted column is picked again', async () => {
    renderPage();
    await screen.findByText('<b>too many words</b>');
    fireEvent.click(screen.getByRole('button', { name: 'Date' }));
    await waitFor(() => expect(lastQuery()).toMatchObject({ sort: 'createdAt', order: 'asc' }));
    fireEvent.click(screen.getByRole('button', { name: 'Sort by stars' }));
    await waitFor(() => expect(lastQuery()).toMatchObject({ sort: 'rating', order: 'desc' }));
  });

  it('should save a status and reload', async () => {
    renderPage();
    fireEvent.change(await screen.findByLabelText("Status of zoe's feedback"), {
      target: { value: 'done' },
    });
    await waitFor(() => expect(mockSetStatus).toHaveBeenCalledWith('f1', 'done', 'test-token'));
    await waitFor(() => expect(mockList).toHaveBeenCalledTimes(2));
  });

  it('should delete only after the in-page confirmation', async () => {
    renderPage();
    fireEvent.click(await screen.findByLabelText("Delete zoe's feedback"));
    expect(mockDelete).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Confirm delete' }));
    await waitFor(() => expect(mockDelete).toHaveBeenCalledWith('f1', 'test-token'));
  });

  it('should say so when a change fails', async () => {
    mockSetStatus.mockRejectedValue(new Error('Too Many Requests'));
    renderPage();
    fireEvent.change(await screen.findByLabelText("Status of zoe's feedback"), {
      target: { value: 'dismissed' },
    });
    expect((await screen.findByRole('alert')).textContent).toBe('Too Many Requests');
  });

  it('should page through results', async () => {
    mockList.mockResolvedValue(result({ total: 100 }));
    renderPage();
    fireEvent.click(await screen.findByRole('button', { name: 'Next page' }));
    await waitFor(() => expect(lastQuery().page).toBe(2));
    expect(screen.getByRole('button', { name: '5' })).toBeTruthy();
  });

  it('should step back to the last page when the address is past the end', async () => {
    mockList.mockImplementation((query: { page: number }) =>
      Promise.resolve(result(query.page > 2 ? { items: [], total: 30 } : { total: 30 }))
    );
    renderPage('/admin/feedback?page=9');
    await waitFor(() => expect(lastQuery().page).toBe(2));
  });

  it('should show an empty state', async () => {
    mockList.mockResolvedValue(result({ items: [], total: 0 }));
    renderPage();
    expect(await screen.findByText('No feedback yet.')).toBeTruthy();
  });

  it('should show the error and load again on request', async () => {
    mockList.mockRejectedValueOnce(new Error('Forbidden'));
    renderPage();
    expect(await screen.findByText('Forbidden')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('<b>too many words</b>')).toBeTruthy();
  });

  it('should send anyone but the admin to the dashboard without loading', () => {
    mockEmail = 'someone@example.com';
    renderPage();
    expect(mockNavigate).toHaveBeenCalledWith('/dashboard', { replace: true });
    expect(mockList).not.toHaveBeenCalled();
  });
});
