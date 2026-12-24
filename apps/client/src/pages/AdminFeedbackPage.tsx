/**
 * Admin-only lesson feedback: what learners sent from a lesson's closing screen, with filters,
 * sorting and a status per row. The filters live in the URL query. The server is the real gate
 * (403 for anyone but the admin); the redirect here only hides the page, like AdminMetricsPage.
 * 🔐 Everything a learner typed renders as plain text only.
 */

import { useEffect, useReducer, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import {
  LESSON_FEEDBACK_STATUSES,
  LESSON_FEEDBACK_TAGS,
  adminApi,
  type AdminLessonFeedback,
  type AdminLessonFeedbackPage,
  type AdminLessonFeedbackQuery,
  type LessonFeedbackStatus,
  type LessonFeedbackTag,
} from '@crypto-dashboard/sdk';
import { LESSONS } from '@/guide/lessons';
import { Footer } from '@/components/Footer';
import { SeoHead } from '@/components/SeoHead';
import { useSessionRefresh } from '@/hooks/useSessionRefresh';
import { useAuthStore } from '@/store/authStore';
import { isAdminEmail } from '@/lib/adminEmail';
import styles from './AdminFeedbackPage.module.css';

const TAG_LABELS: Record<LessonFeedbackTag, string> = {
  too_long: 'Too long',
  confusing: 'Confusing',
  mistake: 'Mistake',
};
const STATUS_LABELS: Record<LessonFeedbackStatus, string> = {
  new: 'New',
  done: 'Done',
  dismissed: 'Dismissed',
};
const STARS = [5, 4, 3, 2, 1];
const SEARCH_MAX = 100;
const SEARCH_DELAY_MS = 300;

type SortKey = NonNullable<AdminLessonFeedbackQuery['sort']>;
/** The order a column starts in when it is first picked */
const FIRST_ORDER: Record<SortKey, 'asc' | 'desc'> = {
  createdAt: 'desc',
  lesson: 'asc',
  rating: 'desc',
};

// ─── URL query ───────────────────────────────────────────────────────────────

const oneOf = <T extends string>(values: readonly T[], value: string | null): T | undefined =>
  values.find((v) => v === value);

const positiveInt = (value: string | null): number | undefined =>
  value !== null && /^[1-9]\d{0,5}$/.test(value) ? Number(value) : undefined;

/** The page's address → the request. Anything unknown in a hand-edited URL is dropped */
function readQuery(params: URLSearchParams) {
  const sort = oneOf(['createdAt', 'lesson', 'rating'] as const, params.get('sort')) ?? 'createdAt';
  const stars = positiveInt(params.get('stars'));
  return {
    lessonNumber: positiveInt(params.get('lesson')),
    status: oneOf(LESSON_FEEDBACK_STATUSES, params.get('status')),
    tag: oneOf(LESSON_FEEDBACK_TAGS, params.get('tag')),
    rating: stars !== undefined && stars <= 5 ? stars : undefined,
    q: params.get('q')?.slice(0, SEARCH_MAX) || undefined,
    sort,
    order: oneOf(['asc', 'desc'] as const, params.get('order')) ?? FIRST_ORDER[sort],
    page: positiveInt(params.get('page')) ?? 1,
  } satisfies AdminLessonFeedbackQuery;
}

// ─── Data ────────────────────────────────────────────────────────────────────

interface State {
  data: AdminLessonFeedbackPage | null;
  error: string | null;
  loading: boolean;
}

type Action =
  | { type: 'loading' }
  | { type: 'success'; data: AdminLessonFeedbackPage }
  | { type: 'error'; error: string };

// A reload keeps the previous rows on screen until the new ones arrive
function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'loading':
      return { ...state, loading: true, error: null };
    case 'success':
      return { data: action.data, error: null, loading: false };
    case 'error':
      return { data: null, error: action.error, loading: false };
  }
}

const messageOf = (err: unknown, fallback: string) =>
  err instanceof Error ? err.message : fallback;

// ─── Pieces ──────────────────────────────────────────────────────────────────

/** Commits to the URL once the typing pauses; follows the URL when it changes elsewhere */
function SearchBox({ q, onSearch }: { q: string; onSearch: (value: string) => void }) {
  const [draft, setDraft] = useState<{ base: string; value: string } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  // The newest callback: a filter picked during the pause must not be undone by the search
  const search = useRef(onSearch);
  useEffect(() => {
    search.current = onSearch;
  }, [onSearch]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const value = draft && (draft.base === q || draft.value.trim() === q) ? draft.value : q;

  return (
    <input
      type="search"
      className={`${styles.control} ${styles.search}`}
      aria-label="Search comments, usernames and emails"
      placeholder="Search…"
      maxLength={SEARCH_MAX}
      value={value}
      onChange={(e) => {
        const next = e.target.value;
        setDraft({ base: q, value: next });
        clearTimeout(timer.current);
        timer.current = setTimeout(() => search.current(next.trim()), SEARCH_DELAY_MS);
      }}
    />
  );
}

function FilterSelect({
  label,
  all,
  value,
  options,
  onChange,
}: {
  label: string;
  all: string;
  value: string | number | undefined;
  options: { value: string | number; label: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <select
      className={styles.control}
      aria-label={label}
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value)}
    >
      <option value="">{all}</option>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

function SortHeader({
  label,
  name,
  column,
  sort,
  order,
  onSort,
}: {
  label: string;
  name?: string;
  column: SortKey;
  sort: SortKey;
  order: 'asc' | 'desc';
  onSort: (column: SortKey) => void;
}) {
  const active = sort === column;
  return (
    <th aria-sort={active ? (order === 'asc' ? 'ascending' : 'descending') : undefined}>
      <button
        type="button"
        className={styles.sortButton}
        aria-label={name}
        onClick={() => onSort(column)}
      >
        {label}
        {active && <span aria-hidden="true">{order === 'asc' ? ' ▲' : ' ▼'}</span>}
      </button>
    </th>
  );
}

function FeedbackRow({
  item,
  busy,
  onStatus,
  onDelete,
}: {
  item: AdminLessonFeedback;
  busy: boolean;
  onStatus: (id: string, status: LessonFeedbackStatus) => void;
  onDelete: (id: string) => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const lesson = LESSONS.find((l) => l.id === item.lessonId);
  return (
    <tr>
      <td className={styles.nowrap}>
        {new Date(item.createdAt).toLocaleDateString('en-GB', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        })}
      </td>
      <td className={styles.lesson}>
        {item.lessonNumber}. {lesson?.title ?? item.lessonId}
      </td>
      <td className={styles.nowrap}>
        {item.rating === null ? <span className={styles.none}>—</span> : `★ ${item.rating}`}
      </td>
      <td>
        {item.tags.length === 0 ? (
          <span className={styles.none}>—</span>
        ) : (
          <span className={styles.tags}>
            {item.tags.map((tag) => (
              <span key={tag} className={styles.tag}>
                {TAG_LABELS[tag]}
              </span>
            ))}
          </span>
        )}
      </td>
      <td>
        <div className={styles.comment}>{item.text || <span className={styles.none}>—</span>}</div>
      </td>
      <td>
        <div className={styles.from}>
          {item.username}
          <span className={styles.email}>{item.email}</span>
        </div>
      </td>
      <td>
        <select
          className={styles.control}
          aria-label={`Status of ${item.username}'s feedback`}
          value={item.status}
          disabled={busy}
          onChange={(e) => onStatus(item.id, e.target.value as LessonFeedbackStatus)}
        >
          {LESSON_FEEDBACK_STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </select>
      </td>
      <td className={styles.nowrap}>
        {confirming ? (
          <span className={styles.confirm}>
            <button
              type="button"
              className={`${styles.pill} ${styles.danger}`}
              disabled={busy}
              onClick={() => onDelete(item.id)}
            >
              Confirm delete
            </button>
            <button type="button" className={styles.pill} onClick={() => setConfirming(false)}>
              Cancel
            </button>
          </span>
        ) : (
          <button
            type="button"
            className={styles.pill}
            aria-label={`Delete ${item.username}'s feedback`}
            onClick={() => setConfirming(true)}
          >
            Delete
          </button>
        )}
      </td>
    </tr>
  );
}

/** ‹ 1 2 3 › with the first, the last and the neighbours of the current page */
function Pagination({
  page,
  pages,
  onPage,
}: {
  page: number;
  pages: number;
  onPage: (page: number) => void;
}) {
  const shown = [...new Set([1, page - 1, page, page + 1, pages])]
    .filter((p) => p >= 1 && p <= pages)
    .sort((a, b) => a - b);
  return (
    <nav className={styles.pagination} aria-label="Pages">
      <button
        type="button"
        className={styles.pill}
        aria-label="Previous page"
        disabled={page <= 1}
        onClick={() => onPage(page - 1)}
      >
        ‹
      </button>
      {shown.map((p, i) => (
        <span key={p} className={styles.pageSlot}>
          {i > 0 && p - shown[i - 1] > 1 && <span className={styles.none}>…</span>}
          <button
            type="button"
            className={`${styles.pill} ${p === page ? styles.current : ''}`}
            aria-current={p === page ? 'page' : undefined}
            onClick={() => onPage(p)}
          >
            {p}
          </button>
        </span>
      ))}
      <button
        type="button"
        className={styles.pill}
        aria-label="Next page"
        disabled={page >= pages}
        onClick={() => onPage(page + 1)}
      >
        ›
      </button>
    </nav>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────

export function AdminFeedbackPage() {
  const navigate = useNavigate();
  const accessToken = useAuthStore((s) => s.accessToken);
  const user = useAuthStore((s) => s.user);
  const isAdmin = isAdminEmail(user?.email);
  // Triage can outlast the 15-minute access token
  useSessionRefresh();

  const [params, setParams] = useSearchParams();
  const query = readQuery(params);
  const { lessonNumber, status, tag, rating, q, sort, order, page } = query;

  const [state, dispatch] = useReducer(reducer, { data: null, error: null, loading: true });
  // Bumped after a change or by Try again: the load effect re-runs for it
  const [reloadKey, setReloadKey] = useState(0);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const { data, error, loading } = state;

  /** Changes the address; any change but a page turn goes back to page 1 */
  const update = (changes: Record<string, string>, replace = false) => {
    const next = new URLSearchParams(params);
    next.delete('page');
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    setParams(next, { replace });
  };
  const goToPage = (p: number) => update({ page: p > 1 ? String(p) : '' });

  useEffect(() => {
    if (user && !isAdmin) navigate('/dashboard', { replace: true });
  }, [user, isAdmin, navigate]);

  useEffect(() => {
    if (!accessToken || !isAdmin) return;
    let cancelled = false;
    dispatch({ type: 'loading' });
    adminApi
      .listLessonFeedback({ lessonNumber, status, tag, rating, q, sort, order, page }, accessToken)
      .then((res) => !cancelled && dispatch({ type: 'success', data: res }))
      .catch(
        (err) =>
          !cancelled &&
          dispatch({ type: 'error', error: messageOf(err, 'Failed to load feedback') })
      );
    return () => {
      cancelled = true;
    };
  }, [accessToken, isAdmin, lessonNumber, status, tag, rating, q, sort, order, page, reloadKey]);

  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;
  // A page past the end (the last row of the last page was deleted) steps back to the last one
  const pastEnd = !loading && data !== null && data.items.length === 0 && page > pages;
  useEffect(() => {
    if (!pastEnd) return;
    const next = new URLSearchParams(params);
    next.set('page', String(pages));
    setParams(next, { replace: true });
  }, [pastEnd, pages, params, setParams]);

  const change = async (id: string, run: (token: string) => Promise<unknown>) => {
    if (!accessToken) return;
    setBusyId(id);
    setActionError(null);
    try {
      await run(accessToken);
      setReloadKey((k) => k + 1);
    } catch (err) {
      setActionError(messageOf(err, 'That change was not saved'));
    } finally {
      setBusyId(null);
    }
  };

  const onSort = (column: SortKey) => {
    const next = column === sort ? (order === 'asc' ? 'desc' : 'asc') : FIRST_ORDER[column];
    update({ sort: column, order: next });
  };
  const filtered = [lessonNumber, status, tag, rating, q].some((v) => v !== undefined);
  const sorting = { sort, order, onSort };

  return (
    <>
      <SeoHead title="Lesson feedback" description="Admin panel — lesson feedback." noIndex />
      <div className={styles.page}>
        <main className={styles.main}>
          <h1 className={styles.title}>Lesson feedback</h1>
          <p className={styles.subtitle}>
            {data ? `${data.total} ${data.total === 1 ? 'entry' : 'entries'}` : 'From learners'}
          </p>

          <div className={styles.filters}>
            <FilterSelect
              label="Lesson"
              all="All lessons"
              value={lessonNumber}
              options={LESSONS.map((l) => ({ value: l.number, label: `${l.number}. ${l.title}` }))}
              onChange={(v) => update({ lesson: v })}
            />
            <FilterSelect
              label="Status"
              all="All statuses"
              value={status}
              options={LESSON_FEEDBACK_STATUSES.map((s) => ({ value: s, label: STATUS_LABELS[s] }))}
              onChange={(v) => update({ status: v })}
            />
            <FilterSelect
              label="Tag"
              all="All tags"
              value={tag}
              options={LESSON_FEEDBACK_TAGS.map((t) => ({ value: t, label: TAG_LABELS[t] }))}
              onChange={(v) => update({ tag: v })}
            />
            <FilterSelect
              label="Stars"
              all="All stars"
              value={rating}
              options={STARS.map((n) => ({ value: n, label: `★ ${n}` }))}
              onChange={(v) => update({ stars: v })}
            />
            <SearchBox q={q ?? ''} onSearch={(v) => update({ q: v }, true)} />
          </div>

          {actionError && (
            <p className={styles.warn} role="alert">
              {actionError}
            </p>
          )}

          {error ? (
            <div className={`${styles.state} ${styles.error}`} role="alert">
              <p>{error}</p>
              <button
                type="button"
                className={styles.pill}
                onClick={() => setReloadKey((k) => k + 1)}
              >
                Try again
              </button>
            </div>
          ) : !data ? (
            <div className={styles.state}>Loading…</div>
          ) : (
            <>
              <div className={styles.tableWrap} aria-busy={loading}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <SortHeader label="Date" column="createdAt" {...sorting} />
                      <SortHeader label="Lesson" column="lesson" {...sorting} />
                      <SortHeader label="★" name="Sort by stars" column="rating" {...sorting} />
                      <th>Tags</th>
                      <th>Comment</th>
                      <th>From</th>
                      <th>Status</th>
                      <th aria-label="Delete" />
                    </tr>
                  </thead>
                  <tbody>
                    {data.items.map((item) => (
                      <FeedbackRow
                        key={item.id}
                        item={item}
                        busy={busyId === item.id}
                        onStatus={(id, next) =>
                          void change(id, (token) =>
                            adminApi.setLessonFeedbackStatus(id, next, token)
                          )
                        }
                        onDelete={(id) =>
                          void change(id, (token) => adminApi.deleteLessonFeedback(id, token))
                        }
                      />
                    ))}
                  </tbody>
                </table>
                {data.items.length === 0 && (
                  <div className={styles.state}>
                    {filtered ? 'No feedback matches these filters.' : 'No feedback yet.'}
                  </div>
                )}
              </div>
              {pages > 1 && <Pagination page={page} pages={pages} onPage={goToPage} />}
            </>
          )}
        </main>
        <Footer />
      </div>
    </>
  );
}
