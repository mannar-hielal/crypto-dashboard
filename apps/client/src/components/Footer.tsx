import { Link } from 'react-router';
import { Coffee } from 'lucide-react';
import { TrustBadges } from '@/components/TrustBadges';
import { TIP } from '@/lib/tipContent';
import { bg, color, fontSize } from '@/lib/tokens';
import styles from './Footer.module.css';

// The public pages' own links first (internal links for visitors and search engines), then the legal ones
const LINKS = [
  { to: '/how-it-works', label: 'How it works' },
  { to: '/chart', label: 'Live chart' },
  { to: '/blog', label: 'Blog' },
  { to: TIP.footerTo, label: TIP.footerLabel },
  { to: '/support', label: 'Support' },
  { to: '/terms', label: 'Terms of Service' },
  { to: '/privacy', label: 'Privacy Policy' },
  { to: '/security', label: 'Security' },
  { to: '/aup', label: 'Acceptable Use Policy' },
] as const;

const isLive = import.meta.env.VITE_IS_LIVE === 'true';

// The links only the landing, How it works and About pages carry: the other pages keep the paper-trading
// line and the legal links (design.md on phones). The coffee pill is on every footer (owner 2026-11-29)
const MARKETING = new Set<string>(['/how-it-works', '/chart', '/blog']);

export function Footer({ marketing = false }: { marketing?: boolean }) {
  // Before launch there is no chart to link to; /how-it-works says "launching soon" and is noindex then
  const links = LINKS.filter(
    (l) => (marketing || !MARKETING.has(l.to)) && (isLive || l.to !== '/chart')
  );
  return (
    <footer
      className="relative px-4 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-center"
      style={{
        background: bg.panel,
        zIndex: 1,
      }}
    >
      <div className="mb-5 flex justify-center">
        <TrustBadges />
      </div>
      <p style={{ fontSize: fontSize.xs, color: color.muted }}>
        ⚠️ Paper trading only — no real money involved. For educational purposes only.
      </p>
      <nav
        className="mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5"
        aria-label="Footer"
      >
        {links.map((l) =>
          l.to === TIP.footerTo ? (
            <Link key={l.to} to={l.to} className={styles.pill}>
              <Coffee size={15} aria-hidden="true" className={styles.cup} />
              {l.label}
            </Link>
          ) : (
            <Link
              key={l.to}
              to={l.to}
              className="underline-offset-4 transition-colors hover:underline hover:text-brand-muted"
              style={{ fontSize: fontSize.xs, color: color.muted }}
            >
              {l.label}
            </Link>
          )
        )}
      </nav>
      <p className="mt-2" style={{ fontSize: fontSize.xs, color: color.muted }}>
        © {new Date().getFullYear()} cryptopapertrade.com
      </p>
    </footer>
  );
}
