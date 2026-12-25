/**
 * Admin-only retention metrics: weekly signup cohorts from tables the app already keeps (plan
 * "Retention analytics"). The server is the real gate (403 for anyone but the admin); the redirect
 * here only hides the page, like AdminNewsletterPage.
 */

import { useEffect, useReducer, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { adminApi } from '@crypto-dashboard/sdk';
import type {
  MetricsRate,
  RetentionCohort,
  RetentionMetricsResponse,
  TourFunnelTour,
} from '@crypto-dashboard/sdk';
import {
  LESSONS,
  isLessonId,
  lessonScreenOfStep,
  lessonScreens,
  type Lesson,
  type LessonScreen,
} from '@/guide/lessons';
import { TOURS } from '@/guide/tours';
import { Footer } from '@/components/Footer';
import { SeoHead } from '@/components/SeoHead';
import { useAuthStore } from '@/store/authStore';
import { isAdminEmail } from '@/lib/adminEmail';
import styles from './AdminMetricsPage.module.css';

interface State {
  data: RetentionMetricsResponse | null;
  error: string | null;
  loading: boolean;
}

type Action =
  | { type: 'loading' }
  | { type: 'success'; data: RetentionMetricsResponse }
  | { type: 'error'; error: string };

const initialState: State = { data: null, error: null, loading: true };

// A refresh keeps the previous numbers on screen until the new ones arrive
function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'loading':
      return { ...state, loading: true, error: null };
    case 'success':
      return { data: action.data, error: null, loading: false };
    case 'error':
      return { ...state, error: action.error, loading: false };
  }
}

const percent = (r: MetricsRate) => `${Math.round((r.count / r.eligible) * 100)}%`;

/** "4 / 8" with "50%" beneath; "—" while nobody is eligible yet (their window hasn't passed) */
function RateCell({ rate }: { rate: MetricsRate }) {
  if (rate.eligible === 0) return <span className={styles.none}>—</span>;
  return (
    <>
      {rate.count} / {rate.eligible}
      <span className={styles.pct}>{percent(rate)}</span>
    </>
  );
}

function weekLabel(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    timeZone: 'UTC',
  });
}

function hoursLabel(h: number | null): string {
  return h === null ? '—' : `${h} h`;
}

function Row({ cohort, total }: { cohort: RetentionCohort; total?: boolean }) {
  return (
    <tr className={total ? styles.totalRow : undefined}>
      <td>{total || cohort.weekStart === null ? 'All weeks' : weekLabel(cohort.weekStart)}</td>
      <td>{cohort.signups}</td>
      <td>{cohort.verified}</td>
      <td>
        <RateCell rate={cohort.activated} />
      </td>
      <td>{hoursLabel(cohort.medianHoursToFirstOrder)}</td>
      <td>
        <RateCell rate={cohort.activeWeek1} />
      </td>
      <td>
        <RateCell rate={cohort.activeWeek2} />
      </td>
      <td>
        <RateCell rate={cohort.activeWeek4} />
      </td>
      <td>{cohort.resetUsers}</td>
      <td>
        <RateCell rate={cohort.firstOrderWithStopLoss} />
      </td>
    </tr>
  );
}

/** A lesson's screen as a short name ("Card: What a price is", "Question 2", "Try it", …) */
function screenName(lesson: Lesson, sc: LessonScreen): string {
  switch (sc.kind) {
    case 'card':
      return `Card: ${lesson.cards[sc.index].title}`;
    case 'moment':
      return 'Your call (mid-lesson question)';
    case 'try':
      return lesson.tour ? 'Try it on the real screen' : 'Try it (in the lesson)';
    case 'check':
      return `Question ${sc.index + 1}`;
    case 'summary':
      return 'Summary';
    case 'close':
      return 'Rating and feedback';
  }
}

/** A tour's step (or a lesson's screen) as a short line, cut at 60 characters */
function stepLabel(itemId: string, stepId: string): string {
  const n = stepId.slice(stepId.lastIndexOf('.') + 1);
  if (isLessonId(itemId)) {
    const lesson = LESSONS.find((l) => l.id === itemId);
    if (!lesson) return `Screen ${n}`;
    // A step from before the lesson's screens changed (below its stepBase) names no screen of today's
    const index = lessonScreenOfStep(lesson, Number(n));
    if (index === null) return `Screen ${n} (an earlier version of the lesson)`;
    return `${index + 1}. ${screenName(lesson, lessonScreens(lesson)[index])}`;
  }
  const step = TOURS.find((t) => t.id === itemId)?.steps.find((st) => st.id === stepId);
  if (!step) return `Step ${n}`;
  const text = step.text.length > 60 ? `${step.text.slice(0, 57)}…` : step.text;
  // A step only one screen size runs: its viewers are that size's learners only
  const only = step.screen ? ` (${step.screen} only)` : '';
  return `${n}. ${text}${only}`;
}

// ─── Sorting and filtering ──────────────────────────────────────────────────

type TypeFilter = 'all' | 'lessons' | 'tours';
type SortKey = 'finish' | 'started' | 'rating' | 'path';

const TYPE_FILTERS: { key: TypeFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'lessons', label: 'Lessons' },
  { key: 'tours', label: 'Tours' },
];
const SORTS: { key: SortKey; label: string }[] = [
  { key: 'finish', label: 'Lowest finish rate' },
  { key: 'started', label: 'Most started' },
  { key: 'rating', label: 'Lowest rating' },
  { key: 'path', label: 'Path order' },
];
const MIN_PEOPLE = [1, 5, 10];
const WORST_COUNT = 5;

/**
 * What a sort orders by, lowest first. Null = too few people to rank (below `min`), which goes to
 * the end rather than disappearing.
 */
function sortValue(tour: TourFunnelTour, sort: SortKey, min: number): number | null {
  switch (sort) {
    case 'finish':
      return tour.started >= min ? tour.completed / tour.started : null;
    case 'rating':
      return tour.rating && tour.rating.count >= min ? tour.rating.average : null;
    case 'started':
      return -tour.started;
    case 'path':
      return 0;
  }
}

// Array.sort is stable, so ties and unranked rows keep the order the server sent (path order)
function sortTours(tours: TourFunnelTour[], sort: SortKey, min: number): TourFunnelTour[] {
  return [...tours].sort((a, b) => {
    const x = sortValue(a, sort, min);
    const y = sortValue(b, sort, min);
    if (x === null || y === null) return Number(x === null) - Number(y === null);
    return x - y;
  });
}

function shortTitle(itemId: string): string {
  const lesson = LESSONS.find((l) => l.id === itemId);
  if (lesson) return `Lesson ${lesson.number}`;
  return TOURS.find((t) => t.id === itemId)?.title ?? itemId;
}

/** Whether a step still exists today: an old lesson's or tour's step can't be fixed any more */
function isCurrentStep(itemId: string, stepId: string): boolean {
  if (isLessonId(itemId)) {
    const lesson = LESSONS.find((l) => l.id === itemId);
    const n = Number(stepId.slice(stepId.lastIndexOf('.') + 1));
    return !!lesson && lessonScreenOfStep(lesson, n) !== null;
  }
  return !!TOURS.find((t) => t.id === itemId)?.steps.some((st) => st.id === stepId);
}

/** The steps where the biggest share of viewers closed, among those enough people saw */
function worstScreens(tours: TourFunnelTour[], min: number) {
  return tours
    .flatMap((t) =>
      t.steps
        .filter((st) => st.closedHere > 0 && st.viewers >= min)
        .filter((st) => isCurrentStep(t.itemId, st.stepId))
        .map((st) => ({ ...st, itemId: t.itemId, share: st.closedHere / st.viewers }))
    )
    .sort((a, b) => b.share - a.share || b.closedHere - a.closedHere)
    .slice(0, WORST_COUNT);
}

/**
 * A tour's steps in the order the tour runs them (phone-only steps are numbered from 51, so the
 * server's numeric order would list them last); a lesson's are already in screen order
 */
function inTourOrder(tour: TourFunnelTour): TourFunnelTour['steps'] {
  const steps = TOURS.find((t) => t.id === tour.itemId)?.steps;
  if (!steps) return tour.steps;
  const position = new Map(steps.map((st, i) => [st.id, i]));
  const at = (id: string) => position.get(id) ?? steps.length;
  return [...tour.steps].sort((a, b) => at(a.stepId) - at(b.stepId));
}

function FunnelRows({ tour }: { tour: TourFunnelTour }) {
  const [open, setOpen] = useState(false);
  const lesson = LESSONS.find((l) => l.id === tour.itemId);
  // A lesson's started / finished totals and its rating count every version of it (those events
  // carry no step); its screen rows are today's version only (stepBase)
  const title = lesson
    ? `Lesson ${lesson.number}: ${lesson.title}${lesson.stepBase ? ' (totals and rating: all versions)' : ''}`
    : (TOURS.find((t) => t.id === tour.itemId)?.title ?? tour.itemId);
  const none = <span className={styles.none}>—</span>;
  return (
    <>
      <tr className={styles.totalRow}>
        <td>
          {tour.steps.length === 0 ? (
            <span className={styles.rowTitle}>{title}</span>
          ) : (
            <button
              type="button"
              className={styles.rowToggle}
              aria-expanded={open}
              onClick={() => setOpen((o) => !o)}
            >
              <span aria-hidden="true" className={styles.chevron}>
                {open ? '▾' : '▸'}
              </span>
              {title}
            </button>
          )}
        </td>
        <td>{tour.started}</td>
        <td>
          {tour.started === 0 ? (
            none
          ) : (
            <>
              {tour.completed} / {tour.started}
              <span className={styles.pct}>
                {Math.round((tour.completed / tour.started) * 100)}% finished
              </span>
            </>
          )}
        </td>
        <td>
          {tour.rating ? (
            <>
              {tour.rating.average} / 5<span className={styles.pct}>by {tour.rating.count}</span>
            </>
          ) : (
            none
          )}
        </td>
      </tr>
      {open &&
        inTourOrder(tour).map((st) => (
          <tr key={st.stepId}>
            <td className={styles.stepCell}>{stepLabel(tour.itemId, st.stepId)}</td>
            <td>{st.viewers} saw it</td>
            <td>{st.closedHere} closed here</td>
            <td />
          </tr>
        ))}
    </>
  );
}

function GuidedSection({ tours }: { tours: TourFunnelTour[] }) {
  const [type, setType] = useState<TypeFilter>('all');
  const [sort, setSort] = useState<SortKey>('finish');
  const [min, setMin] = useState(5);

  const shown = tours.filter(
    (t) => type === 'all' || isLessonId(t.itemId) === (type === 'lessons')
  );
  const worst = worstScreens(shown, min);

  return (
    <>
      <h2 className={styles.sectionTitle}>Lessons and tours</h2>
      <div className={styles.filters}>
        <div className={styles.actions} role="group" aria-label="Show">
          {TYPE_FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              className={type === f.key ? `${styles.pill} ${styles.pillActive}` : styles.pill}
              aria-pressed={type === f.key}
              onClick={() => setType(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>
        <label className={styles.control}>
          Sort
          <select
            className={styles.select}
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
          >
            {SORTS.map((o) => (
              <option key={o.key} value={o.key}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
        <label className={styles.control}>
          Min people
          <select
            className={styles.select}
            value={min}
            onChange={(e) => setMin(Number(e.target.value))}
          >
            {MIN_PEOPLE.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className={styles.worst}>
        <h3 className={styles.cardLabel}>
          Worst screens: where the biggest share of people closed
        </h3>
        {worst.length === 0 ? (
          <p className={styles.cardSub}>
            No screen seen by at least {min} {min === 1 ? 'person' : 'people'} has been closed on.
          </p>
        ) : (
          <ol className={styles.worstList}>
            {worst.map((w) => (
              <li key={w.stepId} className={styles.worstItem}>
                <span>
                  {shortTitle(w.itemId)} · {stepLabel(w.itemId, w.stepId)}
                </span>
                <span className={styles.worstCount}>
                  {w.closedHere} of {w.viewers} closed here · {Math.round(w.share * 100)}%
                </span>
              </li>
            ))}
          </ol>
        )}
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Lesson / tour</th>
              <th>Started</th>
              <th>Finished</th>
              <th>Rating</th>
            </tr>
          </thead>
          <tbody>
            {sortTours(shown, sort, min).map((t) => (
              <FunnelRows key={t.itemId} tour={t} />
            ))}
          </tbody>
        </table>
      </div>
      <p className={styles.note}>
        Counts people, not events, over the last 180 days. &quot;Closed here&quot; = the step a
        person closed the lesson or tour on. Rows with fewer people than the minimum sort last by
        finish rate and rating.
      </p>
    </>
  );
}

function Card({
  label,
  value,
  sub,
  hint,
}: {
  label: string;
  value: string;
  sub?: string;
  hint: string;
}) {
  return (
    <div className={styles.card}>
      <p className={styles.cardLabel}>{label}</p>
      <p className={styles.cardValue}>{value}</p>
      {sub && <p className={styles.cardSub}>{sub}</p>}
      <p className={styles.cardHint}>{hint}</p>
    </div>
  );
}

const rateValue = (r: MetricsRate) => (r.eligible === 0 ? '—' : `${r.count} / ${r.eligible}`);
const rateSub = (r: MetricsRate) => (r.eligible === 0 ? 'nobody eligible yet' : percent(r));

export function AdminMetricsPage() {
  const navigate = useNavigate();
  const accessToken = useAuthStore((s) => s.accessToken);
  const user = useAuthStore((s) => s.user);
  const isAdmin = isAdminEmail(user?.email);

  const [state, dispatch] = useReducer(reducer, initialState);
  // Bumped by Refresh: the load effect re-runs for it (a reducer dispatch, not setState in an effect)
  const [reloadKey, setReloadKey] = useState(0);
  const [hideEmpty, setHideEmpty] = useState(false);
  const { data, error, loading } = state;

  useEffect(() => {
    if (user && !isAdmin) navigate('/dashboard', { replace: true });
  }, [user, isAdmin, navigate]);

  useEffect(() => {
    if (!accessToken || !isAdmin) return;
    let cancelled = false;
    dispatch({ type: 'loading' });
    adminApi
      .getRetentionMetrics(accessToken)
      .then((res) => !cancelled && dispatch({ type: 'success', data: res }))
      .catch(
        (err) =>
          !cancelled &&
          dispatch({
            type: 'error',
            error: err instanceof Error ? err.message : 'Failed to load metrics',
          })
      );
    return () => {
      cancelled = true;
    };
  }, [accessToken, isAdmin, reloadKey]);

  const updated = data
    ? new Date(data.generatedAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
    : null;

  return (
    <>
      <SeoHead title="Retention metrics" description="Admin panel — retention metrics." noIndex />
      <div className={styles.page}>
        <main className={styles.main}>
          <div className={styles.header}>
            <div>
              <h1 className={styles.title}>Retention metrics</h1>
              <p className={styles.subtitle}>
                {data
                  ? `Last ${data.windowWeeks} weeks · updated ${updated}`
                  : 'Weekly signup cohorts'}
              </p>
            </div>
            <div className={styles.actions}>
              <Link to="/admin/newsletter" className={styles.pill}>
                Newsletter admin
              </Link>
              <button
                type="button"
                className={styles.pill}
                onClick={() => setReloadKey((k) => k + 1)}
                disabled={loading}
              >
                {loading ? 'Loading…' : 'Refresh'}
              </button>
            </div>
          </div>

          {error ? (
            <div className={`${styles.state} ${styles.error}`}>{error}</div>
          ) : !data ? (
            <div className={styles.state}>Loading…</div>
          ) : (
            <>
              {data.truncated && (
                <p className={styles.warn}>
                  The row cap cut the window short: these numbers are a lower bound.
                </p>
              )}
              <div className={styles.strip}>
                <Card
                  label="Signups"
                  hint="Accounts created in this window."
                  value={String(data.totals.signups)}
                  sub={`${data.totals.verified} verified`}
                />
                <Card
                  label="Activated"
                  hint="Placed a first order within 7 days of signing up."
                  value={rateValue(data.totals.activated)}
                  sub={rateSub(data.totals.activated)}
                />
                <Card
                  label="Week-1 return"
                  hint="Came back on days 1–7 after signing up."
                  value={rateValue(data.totals.activeWeek1)}
                  sub={rateSub(data.totals.activeWeek1)}
                />
                <Card
                  label="Median to 1st order"
                  hint="Typical time from signup to first order, for those activated."
                  value={hoursLabel(data.totals.medianHoursToFirstOrder)}
                />
              </div>

              <label className={styles.control}>
                <input
                  type="checkbox"
                  checked={hideEmpty}
                  onChange={(e) => setHideEmpty(e.target.checked)}
                />
                Hide empty weeks
              </label>
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Week of</th>
                      <th>Signups</th>
                      <th>Verified</th>
                      <th>Activated</th>
                      <th>Median to 1st</th>
                      <th>Wk 1</th>
                      <th>Wk 2</th>
                      <th>Wk 4</th>
                      <th>Resets</th>
                      <th>1st with SL</th>
                    </tr>
                  </thead>
                  <tbody>
                    <Row cohort={data.totals} total />
                    {data.cohorts
                      .filter((c) => !hideEmpty || c.signups > 0)
                      .map((c) => (
                        <Row key={c.weekStart} cohort={c} />
                      ))}
                  </tbody>
                </table>
              </div>

              <p className={styles.note}>
                <strong>Activated</strong> = first order placed within 7 days of signup.{' '}
                <strong>Wk 1 / 2 / 4</strong> = active on a later UTC day within days 1–7, 8–14,
                22–28 (a sign-in or session restore, an order, a note or a reset); a week counts
                only once it has fully passed. Cohorts are signup weeks starting Monday UTC; the
                admin and QA accounts are left out.
              </p>
              <p className={styles.note}>
                <strong>What this can&apos;t see:</strong>{' '}
                {data.activityTrackedSince
                  ? `sign-in days are recorded since ${data.activityTrackedSince}, so cohorts before that under-count return; `
                  : 'sign-in days are not recorded yet, so return counts only orders, notes and resets; '}
                and visitors who never register.
              </p>

              <GuidedSection tours={data.tourFunnel} />
            </>
          )}
        </main>
        <Footer />
      </div>
    </>
  );
}
