import type { LessonFeedbackRequest, LessonFeedbackResponse } from '../types/index.js';

const BASE_URL =
  (import.meta as { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL ?? 'http://localhost:3001';

/**
 * Sends feedback on a lesson (signed-in users only). Rejects with an Error carrying the server's
 * message and a `status`.
 */
export async function sendLessonFeedback(
  body: LessonFeedbackRequest,
  accessToken: string
): Promise<LessonFeedbackResponse> {
  const res = await fetch(`${BASE_URL}/api/feedback/lesson`, {
    method: 'POST',
    signal: AbortSignal.timeout(8_000),
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const data = (await res.json().catch(() => null)) as { error?: string } | null;
    throw Object.assign(new Error(data?.error ?? `HTTP ${res.status}`), { status: res.status });
  }
  return (await res.json()) as LessonFeedbackResponse;
}
