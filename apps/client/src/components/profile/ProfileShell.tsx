import type { ReactNode } from 'react';
import { Link, NavLink } from 'react-router';
import { ArrowLeft } from 'lucide-react';
import { guide } from '@/lib/guideAnchors';
import { DASHBOARD_PATH } from '@/lib/marketRoutes';
import styles from './ProfileShell.module.css';

const link = ({ isActive }: { isActive: boolean }) =>
  isActive ? `${styles.tab} ${styles.active}` : styles.tab;

/** The profile and leaderboard pages' frame: back to the chart, and the two pages */
export function ProfileShell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className={styles.page}>
      <header className={styles.bar}>
        <Link to={DASHBOARD_PATH} className={styles.back} {...guide('profile.back')}>
          <ArrowLeft size={16} aria-hidden="true" />
          Dashboard
        </Link>
        <nav className={styles.tabs} aria-label="Your pages">
          <NavLink to="/profile" className={link} {...guide('nav.profile', 'tab')}>
            Profile
          </NavLink>
          <NavLink to="/leaderboard" className={link} {...guide('nav.leaderboard', 'tab')}>
            Leaderboard
          </NavLink>
        </nav>
      </header>
      <main className={styles.main}>
        <h1 className={styles.title}>{title}</h1>
        {children}
      </main>
    </div>
  );
}
