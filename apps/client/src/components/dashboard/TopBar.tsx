import { signOutLocally } from '@/lib/signOutLocally';
import { signOutOnServer } from '@/lib/session';
import { guide } from '@/lib/guideAnchors';
import { lazy, Suspense, useEffect, useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router';
import { ReportBugButton } from '@/components/report/ReportBugButton';
import {
  LogOut,
  ChevronDown,
  Settings,
  ShieldCheck,
  BarChart3,
  MessageSquare,
  Route,
  User,
  Trophy,
} from 'lucide-react';
import { Avatar } from '@/components/profile/Avatar';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '@/store/authStore';
import { useAuthStatus, useIsVisitor, useSignInToTrade } from '@/hooks/useSignIn';
import { useTourStore } from '@/guide/tourStore';
import { openKeys } from '@/learn/path';
import { PathGuide } from './PathGuide';
import { usePathSeen } from '@/learn/pathSeen';
import { usePathView } from '@/learn/usePathView';
import { isAdminEmail } from '@/lib/adminEmail';
import { bg, color, fontSize, gradient, radius, zIndex } from '@/lib/tokens';
import { SiteNav } from '@/components/SiteNav';
import { MapLoadBoundary } from './MapLoadBoundary';
import { SettingsModal } from './SettingsModal';
import { TradeMenu } from './TradeMenu';

// The map, for a visitor of a public page: loaded when first opened, so it adds nothing to those
// pages' own load (the dashboard imports it with its page)
const PathDrawer = lazy(() =>
  import('@/learn/PathDrawer').then((m) => ({ default: m.PathDrawer }))
);

interface TopBarProps {
  /**
   * Also rendered on the public marketing pages (Landing/How it works), not just
   * inside the dashboard shell — sticks to the viewport top there, and the
   * right side becomes a single "enter the app" CTA (Live Chart / Dashboard)
   * instead of the account menu, since there's no account to manage from a
   * marketing page.
   */
  marketing?: boolean;
}

/**
 * Opens the learning map (owner's visual Q&A 2026-10-24: its own button beside the avatar; the user
 * menu keeps settings and auth). A visitor has it too, beside Sign in or the marketing pages' CTA,
 * with no dot (owner 2026-11-28).
 */
function PathButton({ dot = false }: { dot?: boolean }) {
  const panelOpen = useTourStore((s) => s.panelOpen);
  return (
    <motion.button
      type="button"
      onClick={() => useTourStore.getState().openPanel()}
      aria-label={dot ? 'Learning path: a new step is ready' : 'Learning path'}
      title="Learning path"
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.94 }}
      className="relative flex h-8 shrink-0 items-center justify-center gap-0.5 rounded-md px-1 transition-colors hover:text-white"
      style={{ color: panelOpen ? color.white : color.muted }}
      {...guide('nav.learn')}
    >
      <PathGuide />
      <Route className="h-[18px] w-[18px]" aria-hidden="true" />
      {dot && (
        <span
          className="absolute right-1 top-1 h-2 w-2 rounded-full"
          style={{ background: color.amber, boxShadow: `0 0 0 2px ${bg.panel}` }}
          aria-hidden="true"
        />
      )}
    </motion.button>
  );
}

/** A learner's button. The amber dot: a step has opened since the map was last looked at */
function LearningPathButton() {
  const panelOpen = useTourStore((s) => s.panelOpen);
  const loaded = useTourStore((s) => s.loaded);
  const open = openKeys(usePathView());
  const { fresh, markSeen } = usePathSeen(open);
  const openSignature = open.join(',');

  // Looking at the map marks what's open there as seen (however it was opened)
  useEffect(() => {
    if (panelOpen && loaded) markSeen();
    // markSeen changes with `open`; the signature is the same thing as a stable value
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [panelOpen, loaded, openSignature]);

  return <PathButton dot={loaded && fresh && !panelOpen} />;
}

function VisitorPathDrawer() {
  const open = useTourStore((s) => s.panelOpen);
  if (!open) return null;
  return (
    <MapLoadBoundary>
      <Suspense fallback={null}>
        <PathDrawer />
      </Suspense>
    </MapLoadBoundary>
  );
}

const MENU_PAGES = [
  { path: '/profile', label: 'Profile', icon: User, anchor: 'nav.profile' },
  { path: '/leaderboard', label: 'Leaderboard', icon: Trophy, anchor: 'nav.leaderboard' },
] as const;

/**
 * TopBar — App-level header (row 1)
 *
 * Contains only application-wide chrome:
 *   • Logo + app name + Beta badge + Trade market menu (left; no menu on marketing pages)
 *   • User avatar + logout dropdown (right) — or, in `marketing` mode, a
 *     single Live Chart / Dashboard CTA
 *   • The learning path button: a learner's on the dashboard and /chart, and a visitor's there and
 *     on the marketing pages, which draw the map themselves
 *
 * All trading-specific content (symbol, price, timeframes) lives in SymbolBar.
 */
export function TopBar({ marketing = false }: TopBarProps) {
  const accessToken = useAuthStore((s) => s.accessToken);
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();
  const signIn = useSignInToTrade();
  const status = useAuthStatus();
  // Not while the session is being restored or waiting for the server: a returning learner's bar
  // never shows a visitor's button
  const visitor = useIsVisitor();
  const [menuOpen, setMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { pathname } = useLocation();

  // A map opened over a public page belongs to that page: leaving it (Back included) closes the map,
  // and one left open elsewhere (a session that expired on the dashboard) doesn't follow along
  useEffect(() => {
    if (!marketing) return;
    const { closePanel } = useTourStore.getState();
    closePanel();
    return closePanel;
  }, [marketing, pathname]);

  return (
    <header
      // Marketing pages sit at the very top of an installed phone app, under the status bar: the bar
      // takes the top inset itself (its height grows by it, so the buttons keep their 3 rem row)
      className={`flex ${marketing ? 'h-[calc(3rem+env(safe-area-inset-top))] pt-[env(safe-area-inset-top)] sticky top-0' : 'h-12'} w-full shrink-0 items-center justify-between border-b border-white/6 px-3 sm:px-4`}
      // Marketing: above a page's own sticky bar (the How it works page's anchor nav is at 50), so the
      // Product dropdown opens over it, and below tooltips and dialogs
      style={{ background: bg.panel, zIndex: marketing ? zIndex.dropdown + 10 : 20 }}
    >
      {/* ── Left: Logo + name + badge ──────────────────────────────────── */}
      <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
        {/* The logo and the name go home: the landing page */}
        <Link
          to="/"
          aria-label="cryptopapertrade.com, home"
          className="flex items-center gap-2 sm:gap-2.5"
        >
          <motion.div whileHover={{ scale: 1.08 }} className="h-7 w-7 overflow-hidden rounded-md">
            <img src="/logo.svg" alt="" className="h-full w-full" />
          </motion.div>

          {/* The wordmark needs ~170 px: phones keep the CPT logo only (owner, 2026-09-29) */}
          <span className="hidden text-sm font-bold tracking-tight text-white sm:inline">
            cryptopapertrade.com
          </span>
        </Link>

        <span
          className="rounded px-1.5 py-0.5 font-bold uppercase tracking-widest"
          style={{
            fontSize: fontSize.xxs,
            background: `${color.purpleDark}20`,
            color: color.purpleLight, // 5.5:1 on the badge (WCAG AA; purple is ~3:1)
            border: `1px solid ${color.purpleDark}30`,
          }}
        >
          Beta
        </span>

        {!marketing && <TradeMenu />}
        {/* The public pages' links: Product, Blog, About, Support (owner 2026-11-18) */}
        {marketing && <SiteNav />}
      </div>

      {/* ── Right: User menu, or a single CTA on marketing pages ─────────── */}
      <div className="relative">
        {marketing ? (
          <div className="flex items-center gap-1 sm:gap-2">
            {visitor && <PathButton />}
            <Link
              to={accessToken ? '/dashboard' : '/chart'}
              className="flex items-center gap-1.5 whitespace-nowrap px-3 py-1.5 text-xs font-bold transition-colors"
              style={{
                color: color.white,
                background: gradient.brand,
                borderRadius: radius.button,
              }}
            >
              {accessToken ? 'Dashboard' : 'Live Chart'}
            </Link>
          </div>
        ) : user ? (
          <div className="flex items-center gap-1 sm:gap-2">
            <LearningPathButton />
            <ReportBugButton variant="bar" anchor="nav.report" />
            <motion.button
              onClick={() => setMenuOpen((p) => !p)}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="flex items-center gap-1.5 rounded-md px-2 py-1 transition-colors"
              style={{ background: menuOpen ? bg.surface : 'transparent' }}
              {...guide('nav.user-menu')}
            >
              <Avatar avatarId={user.avatarId} name={user.username} />
              {/* Phones: the avatar only (the name is in the menu and the button's text) */}
              <span
                style={{ fontSize: fontSize.xs11 }}
                className="hidden max-w-[10rem] truncate font-medium text-white/70 sm:inline"
              >
                {user?.username}
              </span>
              <ChevronDown
                className="h-3 w-3 transition-transform"
                style={{
                  color: color.muted,
                  transform: menuOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                }}
              />
            </motion.button>

            <AnimatePresence>
              {menuOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.97 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-full z-50 mt-1.5 w-40 overflow-hidden rounded-lg border border-white/8 shadow-2xl"
                    style={{ background: bg.panel }}
                  >
                    {MENU_PAGES.map(({ path, label, icon: Icon, anchor }) => (
                      <motion.button
                        key={path}
                        onClick={() => {
                          setMenuOpen(false);
                          navigate(path);
                        }}
                        {...guide(anchor)}
                        whileHover={{ background: bg.surface }}
                        className="flex w-full items-center gap-2 px-3 py-2.5 text-xs transition-colors hover:text-white"
                        style={{
                          color: color.muted,
                          borderBottom: `1px solid color-mix(in srgb, ${color.white} 5%, transparent)`,
                        }}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {label}
                      </motion.button>
                    ))}
                    <motion.button
                      onClick={() => {
                        setMenuOpen(false);
                        setSettingsOpen(true);
                      }}
                      {...guide('nav.settings')}
                      whileHover={{ background: bg.surface }}
                      className="flex w-full items-center gap-2 px-3 py-2.5 text-xs transition-colors hover:text-white"
                      style={{
                        color: color.muted,
                        borderBottom: `1px solid color-mix(in srgb, ${color.white} 5%, transparent)`,
                      }}
                    >
                      <Settings className="h-3.5 w-3.5" />
                      Settings
                    </motion.button>
                    {isAdminEmail(user?.email) && (
                      <motion.button
                        onClick={() => {
                          setMenuOpen(false);
                          navigate('/admin/newsletter');
                        }}
                        whileHover={{ background: bg.surface }}
                        className="flex w-full items-center gap-2 px-3 py-2.5 text-xs transition-colors hover:text-white"
                        style={{
                          color: color.muted,
                          borderBottom: `1px solid color-mix(in srgb, ${color.white} 5%, transparent)`,
                        }}
                      >
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Admin
                      </motion.button>
                    )}
                    {isAdminEmail(user?.email) && (
                      <motion.button
                        onClick={() => {
                          setMenuOpen(false);
                          navigate('/admin/metrics');
                        }}
                        whileHover={{ background: bg.surface }}
                        className="flex w-full items-center gap-2 px-3 py-2.5 text-xs transition-colors hover:text-white"
                        style={{
                          color: color.muted,
                          borderBottom: `1px solid color-mix(in srgb, ${color.white} 5%, transparent)`,
                        }}
                      >
                        <BarChart3 className="h-3.5 w-3.5" />
                        Metrics
                      </motion.button>
                    )}
                    {isAdminEmail(user?.email) && (
                      <motion.button
                        onClick={() => {
                          setMenuOpen(false);
                          navigate('/admin/feedback');
                        }}
                        whileHover={{ background: bg.surface }}
                        className="flex w-full items-center gap-2 px-3 py-2.5 text-xs transition-colors hover:text-white"
                        style={{
                          color: color.muted,
                          borderBottom: `1px solid color-mix(in srgb, ${color.white} 5%, transparent)`,
                        }}
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                        Feedback
                      </motion.button>
                    )}
                    <motion.button
                      onClick={() => {
                        setMenuOpen(false);
                        void (async () => {
                          try {
                            // 🔐 Never throws; an unreachable server is remembered and
                            // finished on the next load (row 19.15)
                            await signOutOnServer();
                          } finally {
                            // 🔐 Local session must clear even if the server call
                            // fails — otherwise the user appears signed-in forever.
                            // 🔐 …and never leave the account on screen for the next user
                            signOutLocally();
                          }
                        })();
                      }}
                      whileHover={{ background: bg.surface }}
                      className="flex w-full items-center gap-2 px-3 py-2.5 text-xs transition-colors hover:text-white"
                      style={{ color: color.muted }}
                      {...guide('nav.sign-out')}
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Sign out
                    </motion.button>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        ) : (
          <div className="flex items-center gap-1 sm:gap-2">
            {visitor && <PathButton />}
            <motion.button
              // Back to this market after signing in. Dashboard / /chart only: the marketing pages
              // (`marketing`) take the Live Chart link branch above and never render this button
              onClick={signIn}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold transition-colors"
              style={{
                color: color.white,
                background: gradient.brand,
                borderRadius: radius.button,
              }}
            >
              Sign in
            </motion.button>
          </div>
        )}
      </div>

      {/* The dashboard draws the map itself; on the marketing pages only a visitor opens it here */}
      {marketing && status !== 'user' && <VisitorPathDrawer />}
      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </header>
  );
}
