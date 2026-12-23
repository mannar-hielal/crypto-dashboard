import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Lock } from 'lucide-react';
import {
  AVATAR_IDS,
  AVATAR_UNLOCKS,
  DAILY_GOAL_MINUTES,
  LEAGUE_NAMES,
  profileApi,
  type ProfileResponse,
  type UpdateProfileRequest,
} from '@crypto-dashboard/sdk';
import { SeoHead } from '@/components/SeoHead';
import { Avatar } from '@/components/profile/Avatar';
import { ChapterBadge } from '@/components/profile/ChapterBadge';
import { LeagueShield } from '@/components/profile/LeagueShield';
import { ProfileShell } from '@/components/profile/ProfileShell';
import { Toggle } from '@/components/ui/Toggle';
import { guide } from '@/lib/guideAnchors';
import { chapterOf, goalShare, hourLabel } from '@/lib/profileLogic';
import { useAuthStore } from '@/store/authStore';
import styles from './ProfilePage.module.css';

const DailyReview = lazy(() =>
  import('@/components/profile/DailyReview').then((m) => ({ default: m.DailyReview }))
);

const CHAPTER_COUNT = 27;
const DEFAULT_REMINDER_HOUR = 18;
const HOURS = Array.from({ length: 24 }, (_, i) => i);
const RING = 2 * Math.PI * 42;

function GoalRing({ seconds, goal }: { seconds: number; goal: number }) {
  const share = goalShare(seconds, goal);
  return (
    <div className={styles.ring}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="42" className={styles.ringTrack} />
        <circle
          cx="50"
          cy="50"
          r="42"
          className={share >= 1 ? styles.ringDone : styles.ringFill}
          strokeDasharray={`${share * RING} ${RING}`}
          transform="rotate(-90 50 50)"
        />
      </svg>
      <span className={styles.ringText}>
        <strong>{Math.floor(seconds / 60)}</strong>
        of {goal} min
      </span>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className={styles.stat}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

interface PickerProps {
  profile: ProfileResponse;
  name: string | undefined;
  busy: boolean;
  onPick: (id: ProfileResponse['avatarId']) => void;
}

function AvatarPicker({ profile, name, busy, onPick }: PickerProps) {
  const passed = new Set<string>(profile.passedCheckpoints);
  return (
    <ul className={styles.avatars}>
      <li>
        <button
          type="button"
          className={styles.avatarOption}
          aria-pressed={profile.avatarId === null}
          aria-label="Your letter"
          disabled={busy}
          onClick={() => onPick(null)}
          {...guide('profile.avatar-option', 'letter')}
        >
          <Avatar avatarId={null} name={name} size="md" />
        </button>
      </li>
      {AVATAR_IDS.map((id, i) => {
        const needs = AVATAR_UNLOCKS[id];
        const locked = !!needs && !passed.has(needs) && profile.avatarId !== id;
        const chapter = needs ? chapterOf(needs) : null;
        return (
          <li key={id}>
            <button
              type="button"
              className={styles.avatarOption}
              aria-pressed={profile.avatarId === id}
              aria-label={
                locked
                  ? `Avatar ${i + 1}, locked: pass the Chapter ${chapter} checkpoint`
                  : `Avatar ${i + 1}`
              }
              disabled={locked || busy}
              data-locked={locked}
              onClick={() => onPick(id)}
              {...guide('profile.avatar-option', id)}
            >
              <Avatar avatarId={id} name={name} size="md" />
              {locked && (
                <span className={styles.lock}>
                  <Lock size={10} aria-hidden="true" />
                  Ch {chapter}
                </span>
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function ProfilePage() {
  const accessToken = useAuthStore((s) => s.accessToken);
  const username = useAuthStore((s) => s.user?.username);
  const updateUser = useAuthStore((s) => s.updateUser);
  const [profile, setProfile] = useState<ProfileResponse | null>(null);
  const [failed, setFailed] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const [picking, setPicking] = useState(false);
  const [reads, setReads] = useState(0);
  const reload = useCallback(() => setReads((n) => n + 1), []);

  useEffect(() => {
    if (!accessToken) return;
    let cancelled = false;
    profileApi
      .get(accessToken)
      .then((p) => {
        if (cancelled) return;
        setProfile(p);
        setFailed(false);
        // Chosen on another device: the top bar follows
        updateUser({ avatarId: p.avatarId });
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [accessToken, reads, updateUser]);

  /** Whether it was saved */
  const save = async (body: UpdateProfileRequest) => {
    if (!accessToken || busy) return false;
    setBusy(true);
    setSaveError(null);
    try {
      const next = await profileApi.update(body, accessToken);
      setProfile(next);
      updateUser({ avatarId: next.avatarId });
      return true;
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Could not save that.');
      return false;
    } finally {
      setBusy(false);
    }
  };

  const passed = new Set<string>(profile?.passedCheckpoints ?? []);
  const earned = Array.from({ length: CHAPTER_COUNT }, (_, i) => i + 1).filter((n) =>
    passed.has(`checkpoint-ch${n}`)
  );

  return (
    <>
      <SeoHead
        title="Your profile"
        description="Your learning profile: avatar, streak, daily goal, league, XP and chapter badges."
        path="/profile"
        noIndex
      />
      <ProfileShell title="Your profile">
        {!profile ? (
          failed ? (
            <div className={styles.card} role="alert">
              <p>Your profile couldn’t load.</p>
              <button type="button" className={styles.secondary} onClick={reload}>
                Try again
              </button>
            </div>
          ) : (
            <p className={styles.muted} role="status">
              Loading…
            </p>
          )
        ) : (
          <div className={styles.sections} {...guide('profile.page')}>
            {saveError && (
              <p className={styles.error} role="alert">
                {saveError}
              </p>
            )}

            <section className={styles.card} aria-labelledby="profile-you">
              <div className={styles.identity}>
                <Avatar avatarId={profile.avatarId} name={username} size="lg" />
                <div>
                  <h2 id="profile-you" className={styles.name}>
                    {username}
                  </h2>
                  <p className={styles.muted}>Others see your initials, picture and XP.</p>
                  <button
                    type="button"
                    className={styles.secondary}
                    aria-expanded={picking}
                    aria-controls="profile-avatars"
                    onClick={() => setPicking((open) => !open)}
                    {...guide('profile.avatar-edit')}
                  >
                    {picking ? 'Close' : 'Change avatar'}
                  </button>
                </div>
              </div>
              {picking && (
                <div id="profile-avatars" className={styles.picker}>
                  <AvatarPicker
                    profile={profile}
                    name={username}
                    busy={busy}
                    onPick={(avatarId) =>
                      void save({ avatarId }).then((saved) => {
                        if (saved) setPicking(false);
                      })
                    }
                  />
                  <p className={styles.muted}>
                    Locked pictures open when you pass that chapter’s checkpoint.
                  </p>
                </div>
              )}
            </section>

            <div className={styles.pair}>
              <section className={styles.card} aria-labelledby="profile-today">
                <h2 id="profile-today" className={styles.heading}>
                  Today
                </h2>
                <div className={styles.today}>
                  <GoalRing seconds={profile.todaySeconds} goal={profile.dailyGoalMinutes} />
                  <div className={styles.grow}>
                    <p className={styles.streak}>{profile.streakDays}-day streak</p>
                    <p className={styles.muted}>
                      {profile.streakFreezes} streak{' '}
                      {profile.streakFreezes === 1 ? 'freeze' : 'freezes'} held (up to 2). Learn 7
                      days in a row to earn one. It covers a missed day.
                    </p>
                  </div>
                </div>
                <div className={styles.choice} role="group" aria-label="Daily goal">
                  <span className={styles.muted}>Daily goal</span>
                  {DAILY_GOAL_MINUTES.map((m) => (
                    <button
                      key={m}
                      type="button"
                      className={styles.pill}
                      aria-pressed={profile.dailyGoalMinutes === m}
                      disabled={busy}
                      onClick={() => void save({ dailyGoalMinutes: m })}
                      {...guide('profile.goal', String(m))}
                    >
                      {m} min
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className={styles.primary}
                  disabled={profile.lessonsCompleted === 0}
                  onClick={() => setReviewing(true)}
                  {...guide('profile.review')}
                >
                  Daily review
                </button>
                <p className={styles.muted}>
                  {profile.lessonsCompleted === 0
                    ? 'Finish your first lesson to open the daily review.'
                    : 'Five questions from your lessons. 10 XP once a day.'}
                </p>
              </section>

              <section className={styles.card} aria-labelledby="profile-league">
                <h2 id="profile-league" className={styles.heading}>
                  League
                </h2>
                <div className={styles.today}>
                  <LeagueShield league={profile.league} />
                  <div>
                    <p className={styles.streak}>{LEAGUE_NAMES[profile.league]}</p>
                    <p className={styles.muted}>{profile.weekXp} XP this week</p>
                    <Link to="/leaderboard" className={styles.link}>
                      See the leaderboard →
                    </Link>
                  </div>
                </div>
                <dl className={styles.stats}>
                  <Stat label="Total XP" value={profile.totalXp} />
                  <Stat label="Lessons done" value={profile.lessonsCompleted} />
                  <Stat label="Checkpoints passed" value={profile.passedCheckpoints.length} />
                  <Stat label="Minutes learned" value={Math.floor(profile.totalSeconds / 60)} />
                </dl>
                {profile.percentile !== null && (
                  <p className={styles.muted}>
                    You’ve finished more lessons than {profile.percentile}% of learners.
                  </p>
                )}
                <p className={styles.muted}>
                  XP: 15 for a new lesson, 30 for a checkpoint, 10 for a daily review.
                </p>
              </section>
            </div>

            <section className={styles.card} aria-labelledby="profile-badges">
              <h2 id="profile-badges" className={styles.heading}>
                Badges
              </h2>
              <p className={styles.muted}>
                Pass a chapter’s checkpoint to earn its badge. {earned.length} of {CHAPTER_COUNT}{' '}
                earned.
              </p>
              {/* Only what was earned: the rest stay a surprise */}
              {earned.length > 0 && (
                <ul className={styles.badges}>
                  {earned.map((n) => (
                    <li key={n} {...guide('profile.badge', String(n))}>
                      <ChapterBadge chapter={n} size={64} />
                      <span className={styles.muted}>Chapter {n}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className={styles.card} aria-labelledby="profile-settings">
              <h2 id="profile-settings" className={styles.heading}>
                Settings
              </h2>
              <div className={styles.setting}>
                <div>
                  <p>Show me on the leaderboard</p>
                  <p className={styles.muted}>
                    Others see your initials, picture and XP. Never your name or e-mail.
                  </p>
                </div>
                <Toggle
                  label="Show me on the leaderboard"
                  anchor="profile.ladder-switch"
                  checked={profile.ladderVisible}
                  onChange={(v) => void save({ ladderVisible: v })}
                />
              </div>
              <div className={styles.setting}>
                <div>
                  <p>Daily reminder by e-mail</p>
                  <p className={styles.muted}>
                    At most one a day, only if you learned nothing that day.
                  </p>
                </div>
                <Toggle
                  label="Daily reminder by e-mail"
                  anchor="profile.reminder-switch"
                  checked={profile.reminderHour !== null}
                  onChange={(v) => void save({ reminderHour: v ? DEFAULT_REMINDER_HOUR : null })}
                />
              </div>
              {profile.reminderHour !== null && (
                <label className={styles.setting}>
                  <span>Send it at (your time)</span>
                  <select
                    className={styles.select}
                    value={profile.reminderHour}
                    disabled={busy}
                    onChange={(e) => void save({ reminderHour: Number(e.target.value) })}
                    {...guide('profile.reminder-hour')}
                  >
                    {HOURS.map((h) => (
                      <option key={h} value={h}>
                        {hourLabel(h)}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </section>

            <p className={styles.credit}>
              Badge symbols by Lorc and Delapouite (game-icons.net, CC BY 3.0); avatars: Pixel Art
              by DiceBear (CC0)
            </p>
          </div>
        )}
      </ProfileShell>
      {reviewing && accessToken && (
        <Suspense fallback={null}>
          <DailyReview
            accessToken={accessToken}
            onClose={(paid) => {
              setReviewing(false);
              if (paid) reload();
            }}
          />
        </Suspense>
      )}
    </>
  );
}
