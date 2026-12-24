/**
 * The streak screen, after a lesson's close (owner's visual Q&A, 2026-11-16): a flame with today's
 * learning streak counting up ("3-day streak"), this week's seven days as dots (learning days filled
 * amber, Monday first, as the server counts them), one line, and Continue, which then does what the
 * close's button was pressed for. Reduced motion shows the number straight away. The numbers come
 * from the server's habits (`GET /api/learn/habits`), the same ones the Learn panel's counter shows;
 * if they can't load, the screen says so and Continue still goes on.
 */

import { useHabits } from '@/learn/useHabits';
import { useEffect, useState, useRef } from 'react';
import { animate, useReducedMotion } from 'framer-motion';
import { Flame } from 'lucide-react';
import { guide } from '@/lib/guideAnchors';
import { useRewardStore } from '@/learn/rewardStore';
import styles from './StreakView.module.css';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const COUNT_UP_S = 0.8;

export function StreakView({
  accessToken,
  onContinue,
  itemId,
}: {
  accessToken: string;
  onContinue: () => void;
  /** The lesson just finished: its XP shows once the save's answer says it paid */
  itemId?: string;
}) {
  const reduced = useReducedMotion();
  const xp = useRewardStore((s) => (itemId ? s.xp[itemId] : undefined));
  // Read at once (useHabits): the lesson's own start already counted today; a run carried past
  // midnight shows its new day on the next read (recorded in useHabits)
  const { habits, failed } = useHabits(accessToken);
  const [shown, setShown] = useState(0);

  // Count up to the streak once it's known; with reduced motion the number is shown as it is. Keyed
  // on the number alone: a read again (a session refresh) with the same streak doesn't replay it,
  // and a new number (past midnight) moves on from the one shown, never back from 0
  const streak = habits ? habits.streakDays : null;
  const shownNow = useRef(0);
  useEffect(() => {
    if (streak === null || reduced) return;
    const controls = animate(shownNow.current, streak, {
      duration: COUNT_UP_S,
      onUpdate: (v) => {
        shownNow.current = Math.round(v);
        setShown(shownNow.current);
      },
    });
    return () => controls.stop();
  }, [streak, reduced]);
  const display = reduced ? (streak ?? 0) : shown;

  return (
    <div className={styles.streak} {...guide('lesson.streak')}>
      <Flame
        className={styles.flame}
        aria-hidden="true"
        // A pixel size prop, as the app's lucide icons all take (tokens.ts holds no icon size;
        // weighed, review after release #302)
        size={56}
        strokeWidth={1.75}
      />
      {habits ? (
        <>
          {/* Screen readers get the final number, not each step of the count-up */}
          <p className={styles.count} aria-hidden="true">
            {display}-day streak
          </p>
          <p className={styles.srOnly}>{streak}-day learning streak</p>
          <ol className={styles.week} aria-label="This week">
            {DAYS.map((d, i) => (
              <li key={d} className={styles.day}>
                <span
                  className={`${styles.dot} ${habits.thisWeek?.[i] ? styles.done : ''}`}
                  aria-hidden="true"
                />
                <span>
                  <span aria-hidden="true">{d[0]}</span>
                  <span className={styles.srOnly}>
                    {d}: {habits.thisWeek?.[i] ? 'learned' : 'not yet'}
                  </span>
                </span>
              </li>
            ))}
          </ol>
          <p className={styles.line}>Come back tomorrow to keep it going.</p>
        </>
      ) : failed ? (
        <p className={styles.line} role="status">
          Your streak couldn’t load just now. Today still counts.
        </p>
      ) : (
        <p className={styles.line}>Counting your days…</p>
      )}
      {xp !== undefined && (
        <p className={styles.xp} role="status" {...guide('lesson.xp')}>
          +{xp} XP for your weekly league
        </p>
      )}
      <button
        type="button"
        className={styles.continue}
        onClick={onContinue}
        {...guide('lesson.streak.continue')}
      >
        Continue
      </button>
    </div>
  );
}
