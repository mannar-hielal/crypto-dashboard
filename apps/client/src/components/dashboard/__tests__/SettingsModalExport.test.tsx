import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';

const exportData = vi.fn();
vi.mock('@crypto-dashboard/sdk', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@crypto-dashboard/sdk')>()),
  authApi: {},
  notificationsApi: { get: vi.fn().mockResolvedValue({ orderFillEmail: false }) },
  profileApi: { exportData: (...a: unknown[]) => exportData(...a) },
}));

import { SettingsModal } from '@/components/dashboard/SettingsModal';
import { guideSelector } from '@/lib/guideAnchors';
import { useAuthStore } from '@/store/authStore';

let saved: Blob | null = null;

beforeEach(() => {
  saved = null;
  exportData.mockReset();
  URL.createObjectURL = (blob: Blob | MediaSource) => {
    saved = blob as Blob;
    return 'blob:x';
  };
  URL.revokeObjectURL = () => {};
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
  useAuthStore.setState({
    accessToken: 't',
    user: { id: 'u1', email: 'a@b.c', username: 'alice', avatarId: 'av-03' },
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  useAuthStore.getState().clearAuth();
});

async function exportFile() {
  render(
    <MemoryRouter>
      <SettingsModal open onClose={() => {}} />
    </MemoryRouter>
  );
  fireEvent.click(document.querySelector(guideSelector('settings.export'))!);
  await waitFor(() => expect(saved).not.toBeNull());
  return JSON.parse(await saved!.text()) as Record<string, unknown>;
}

describe('Export My Data', () => {
  it('should include the profile, XP, league and learning time from the server', async () => {
    exportData.mockResolvedValue({ xp: [{ key: 'lesson:lesson-01', amount: 15 }] });
    const file = await exportFile();
    expect(exportData).toHaveBeenCalledWith('t');
    expect(file.profileAndLeagues).toEqual({ xp: [{ key: 'lesson:lesson-01', amount: 15 }] });
    expect(file.profile).toMatchObject({ avatarId: 'av-03' });
  });

  it('should still export the rest and say the part is missing when the server can’t be read', async () => {
    exportData.mockRejectedValue(new Error('offline'));
    const file = await exportFile();
    expect(file.profileAndLeagues).toMatch(/Could not be loaded/);
    expect(file.paperTrading).toBeTruthy();
  });
});
