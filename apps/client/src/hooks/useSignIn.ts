/**
 * Who is looking at the dashboard, and how to send a visitor to sign in.
 *
 * The public /chart page renders the same dashboard as /dashboard: a signed-out visitor gets the
 * charts, but every paper-trading action needs an account (the server rejects them all without a
 * token), and so do the lessons. These hooks drive the sign-in lock over the order form, the account
 * panel and the learning map.
 */

import { useCallback, type MouseEvent } from 'react';
import { useNavigate } from 'react-router';
import { useAuthStore } from '@/store/authStore';
import { useLayoutStore } from '@/store/layoutStore';
import { useTourStore } from '@/guide/tourStore';
import { marketPath, PATH_ENTRY } from '@/lib/marketRoutes';
import { isPlainClick } from '@/lib/isPlainClick';

export type AuthStatus = 'loading' | 'guest' | 'user';

/** `loading` while the session is being restored on boot, so a returning user sees no prompt flash. */
export function useAuthStatus(): AuthStatus {
  const isLoading = useAuthStore((s) => s.isLoading);
  const signedIn = useAuthStore((s) => s.accessToken !== null && s.user !== null);
  if (signedIn) return 'user';
  return isLoading ? 'loading' : 'guest';
}

/**
 * Someone the public pages treat as without an account: signed out, and not a session still waiting
 * for the server (offline, or its retries ran out), which may be a learner's. The learning path
 * button and the menu's Crypto path share this
 */
export function useIsVisitor(): boolean {
  const status = useAuthStatus();
  const waiting = useAuthStore((s) => s.awaitingNetwork || s.reconnectStalled);
  return status === 'guest' && !waiting;
}

/**
 * Opens /login, remembering the market on screen: after signing in (or registering) the user lands
 * on their dashboard on that market. 🔐 LoginPage / RegisterPage only accept an allow-listed market
 * URL back (`safeReturnPath`), never the raw state.
 */
export function useSignInToTrade(): () => void {
  const navigate = useNavigate();
  return useCallback(() => {
    const { panes, activePane } = useLayoutStore.getState();
    const pane = panes[activePane] ?? panes[0];
    const from = pane ? marketPath({ category: pane.category, symbol: pane.symbol }) : undefined;
    void navigate('/login', { state: { from } });
  }, [navigate]);
}

/** Router state that brings a sign-in or a sign-up from the learning map back to it (`/path`) */
const BACK_TO_PATH = { from: PATH_ENTRY } as const;

/**
 * The learning map's sign-in card: sign in, or the register link's target. Either way the map closes
 * first, and signing in (or registering) comes back to the dashboard with it open; a new account
 * verifies its e-mail first, as everywhere.
 */
export function useSignInToLearn() {
  const navigate = useNavigate();
  const signIn = useCallback(() => {
    useTourStore.getState().closePanel();
    void navigate('/login', { state: BACK_TO_PATH });
  }, [navigate]);
  return { signIn, register: REGISTER_FROM_PATH };
}

const REGISTER_FROM_PATH = {
  to: '/register',
  state: BACK_TO_PATH,
  // A new-tab press leaves this page and its map as they are (that tab starts without the way back)
  onClick: (e: MouseEvent) => {
    if (isPlainClick(e)) useTourStore.getState().closePanel();
  },
};
