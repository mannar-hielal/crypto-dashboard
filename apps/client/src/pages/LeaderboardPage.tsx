import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Crown, Medal } from 'lucide-react';
import {
  LEAGUE_NAMES,
  leaderboardApi,
  type LeaderboardResponse,
  type LeaderboardRow,
} from '@crypto-dashboard/sdk';
import { SeoHead } from '@/components/SeoHead';
import { Avatar } from '@/components/profile/Avatar';
import { LeagueShield } from '@/components/profile/LeagueShield';
import { ProfileShell } from '@/components/profile/ProfileShell';
import { accountOf } from '@/learn/account';
import { guide } from '@/lib/guideAnchors';
import { markRecapSeen, recapSeen, recapText, timeLeft, zoneOf } from '@/lib/profileLogic';
import { useAuthStore } from '@/store/authStore';
import styles from './LeaderboardPage.module.css';

const PLACES = ['First place', 'Second place', 'Third place'] as const;

function Place({ rank }: { rank: number }) {
  if (rank > 3) return <span className={styles.rank}>{rank}</span>;
  const Icon = rank === 1 ? Crown : Medal;
  const tone = [styles.gold, styles.silver, styles.bronze][rank - 1];
  return (
    <span className={`${styles.rank} ${tone}`} role="img" aria-label={PLACES[rank - 1]}>
      <Icon size={20} aria-hidden="true" />
    </span>
  );
}

function Row({ row, league }: { row: LeaderboardRow; league: number }) {
  const zone = zoneOf(row.rank, league);
  return (
    <li
      className={row.me ? `${styles.row} ${styles.me}` : styles.row}
      data-zone={zone ?? 'stay'}
      aria-current={row.me ? 'true' : undefined}
      {...guide('leaderboard.row', row.me ? 'me' : String(row.rank))}
    >
      <Place rank={row.rank} />
      <Avatar avatarId={row.avatarId} name={row.initials} size="md" initials />
      <span className={styles.who}>
        {row.initials}
        {row.me && <span className={styles.you}>You</span>}
      </span>
      <span className={styles.xp}>{row.xp} XP</span>
    </li>
  );
}

/** A zone's heading, before the first row of each stretch */
function zoneLabel(rows: LeaderboardRow[], i: number, league: number): string | null {
  const zone = zoneOf(rows[i].rank, league);
  if (i > 0 && zoneOf(rows[i - 1].rank, league) === zone) return null;
  if (zone === 'up') return 'Move-up zone: top 10 with XP';
  if (zone === 'down') return 'Move-down zone';
  return i > 0 ? 'Stay zone' : null;
}

export function LeaderboardPage() {
  const accessToken = useAuthStore((s) => s.accessToken);
  const [board, setBoard] = useState<LeaderboardResponse | null>(null);
  const [recap, setRecap] = useState<LeaderboardResponse['lastWeek']>(null);
  const [failed, setFailed] = useState(false);
  const [reads, setReads] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const reload = useCallback(() => setReads((n) => n + 1), []);

  useEffect(() => {
    if (!accessToken) return;
    let cancelled = false;
    leaderboardApi
      .get(accessToken)
      .then((r) => {
        if (cancelled) return;
        setBoard(r);
        setNow(Date.now());
        setFailed(false);
        // Last week's result, once: kept on screen for this visit
        const account = accountOf(accessToken);
        if (account && r.lastWeek && !recapSeen(account, r.lastWeek.weekStart)) {
          markRecapSeen(account, r.lastWeek.weekStart);
          setRecap(r.lastWeek);
        }
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [accessToken, reads]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <>
      <SeoHead
        title="Leaderboard"
        description="This week’s learning league: XP earned from lessons, checkpoints and reviews."
        path="/leaderboard"
        noIndex
      />
      <ProfileShell title="Leaderboard">
        {recap && (
          <div className={styles.recap} role="status" {...guide('leaderboard.recap')}>
            <p>{recapText(recap, LEAGUE_NAMES[recap.league])}</p>
            <button type="button" className={styles.button} onClick={() => setRecap(null)}>
              OK
            </button>
          </div>
        )}
        {!board ? (
          failed ? (
            <div className={styles.card} role="alert">
              <p>The leaderboard couldn’t load.</p>
              <button type="button" className={styles.button} onClick={reload}>
                Try again
              </button>
            </div>
          ) : (
            <p className={styles.muted} role="status">
              Loading…
            </p>
          )
        ) : (
          <>
            <div className={`${styles.card} ${styles.head}`}>
              <LeagueShield league={board.league} />
              <div>
                <h2 className={styles.league} {...guide('leaderboard.league')}>
                  {LEAGUE_NAMES[board.league]} league
                </h2>
                <p className={styles.muted}>{timeLeft(board.endsAt, now)} this week</p>
                <p className={styles.muted}>Only learning counts. Never trading or profit.</p>
                <p className={styles.muted}>Earn XP from lessons, checkpoints and reviews.</p>
              </div>
            </div>
            {!board.visible ? (
              <div className={styles.card}>
                <p>You’re not on the leaderboard.</p>
                <Link to="/profile" className={styles.link}>
                  Turn it on in your profile →
                </Link>
              </div>
            ) : board.rows.length === 0 ? (
              <div className={styles.card}>
                <p>Your group isn’t ready yet. Please check back soon.</p>
              </div>
            ) : (
              <ol className={styles.rows}>
                {board.rows.map((row, i) => {
                  const label = zoneLabel(board.rows, i, board.league);
                  return [
                    label && (
                      <li key={`zone-${row.rank}`} className={styles.zone}>
                        {label}
                      </li>
                    ),
                    <Row key={row.rank} row={row} league={board.league} />,
                  ];
                })}
              </ol>
            )}
            {board.visible && (
              <Link to="/profile" className={styles.link}>
                Leave the leaderboard in your profile →
              </Link>
            )}
          </>
        )}
      </ProfileShell>
    </>
  );
}
