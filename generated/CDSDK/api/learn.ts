import type {
  HabitsResponse,
  LearnEventRequest,
  LearnItemId,
  LearnProgressItem,
  LearnProgressResponse,
  LearnStatus,
  LearningTimeResponse,
  ReviewResponse,
} from '../types/index.js';
import { deviceTimeZone, request } from './learnRequest.js';

/** What the account remembers about learning: tours, lessons, offers, habits and events */
export const learnApi = {
  getProgress: (accessToken: string) =>
    request<LearnProgressResponse>('/api/learn/progress', {
      headers: { Authorization: `Bearer ${accessToken}` },
    }),

  /**
   * `step`: a lesson's funnel step number, with its start (the furthest screen) and its finish (the
   * last screen); a checkpoint pass's question set version (`CHECKPOINT_VERSIONS`). The server
   * answers 409 to one from an earlier version
   */
  setProgress: (itemId: LearnItemId, status: LearnStatus, accessToken: string, step?: number) =>
    request<{ item: LearnProgressItem; xpAwarded?: number }>(
      `/api/learn/progress/${encodeURIComponent(itemId)}`,
      {
        method: 'PUT',
        headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(step === undefined ? { status } : { status, step }),
      }
    ),

  /**
   * The account's habit badges and learning streak, counted from what is already stored. `zone`:
   * the learner's time zone (IANA; this device's by default), so the days are their own. 🔐 Sent
   * as a header, never in the URL: a URL lands in logs, and the zone is a rough location
   */
  getHabits: (accessToken: string, zone: string | undefined = deviceTimeZone()) =>
    request<HabitsResponse>('/api/learn/habits', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        ...(zone ? { 'X-Time-Zone': zone } : {}),
      },
    }),

  /**
   * Time spent learning, 1..60 seconds a report. Report before a lesson's finish is saved: a lesson
   * pays XP only when the tracked time covers it
   */
  reportTime: (seconds: number, accessToken: string) =>
    request<LearningTimeResponse>('/api/learn/time', {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ seconds }),
    }),

  /** The daily review was finished */
  completeReview: (accessToken: string) =>
    request<ReviewResponse>('/api/learn/review', {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}` },
    }),

  /** Fire-and-forget: report a tour event (accepted with 204) */
  trackEvent: (event: LearnEventRequest, accessToken: string) =>
    request<void>('/api/learn/events', {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(event),
    }),
};
