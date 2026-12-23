import type {
  LeaderboardResponse,
  ProfileExport,
  ProfileResponse,
  UpdateProfileRequest,
} from '../types/index.js';
import { deviceTimeZone, request } from './learnRequest.js';

// 🔐 The time zone goes in a header, never the URL (a URL lands in logs)
const headers = (accessToken: string, zone?: string) => ({
  Authorization: `Bearer ${accessToken}`,
  ...(zone ? { 'X-Time-Zone': zone } : {}),
});

export const profileApi = {
  get: (accessToken: string, zone: string | undefined = deviceTimeZone()) =>
    request<ProfileResponse>('/api/profile', { headers: headers(accessToken, zone) }),

  /** 403: a locked avatar, or a reminder for an unverified address */
  update: (
    body: UpdateProfileRequest,
    accessToken: string,
    zone: string | undefined = deviceTimeZone()
  ) =>
    request<ProfileResponse>('/api/profile', {
      method: 'PATCH',
      headers: { ...headers(accessToken, zone), 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }),

  /** For Export My Data */
  exportData: (accessToken: string) =>
    request<ProfileExport>('/api/profile/export', { headers: headers(accessToken) }),
};

export const leaderboardApi = {
  get: (accessToken: string) =>
    request<LeaderboardResponse>('/api/leaderboard', { headers: headers(accessToken) }),
};
