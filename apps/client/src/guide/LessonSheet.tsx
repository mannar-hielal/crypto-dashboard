/**
 * The lesson sheet (owner's visual Q&A 2026-10-22): a centred card over the dimmed dashboard, full
 * screen on phones. One screen at a time — illustrated cards, the mid-lesson question, "try it on
 * the real screen" (the sheet steps aside while the lesson's tour runs), the questions, and the
 * close with the lesson's rule, an optional rating and optional feedback. Questions praise the
 * honest answer and explain every answer. The server pays XP for a first finish, shown with the streak
 * (docs/PROFILE_AND_LEAGUES.md).
 *
 * A card's terms (dotted underline, owner's visual Q&A 2026-10-23) open a peek inside the sheet, a
 * one-sentence definition with no article behind it (2026-11-18); history cards show a real mini
 * chart; the close lists what the learner can now do.
 */

import { AnswerResult } from './AnswerResult';
import { useTourWide } from './useTourWide';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import {
  LESSON_FEEDBACK_TAGS,
  LESSON_FEEDBACK_TEXT_MAX,
  sendLessonFeedback,
  type LessonFeedbackRequest,
  type LessonFeedbackTag,
} from '@crypto-dashboard/sdk';
import { createPortal } from 'react-dom';
import { Star, X } from 'lucide-react';
import { useNavigate } from 'react-router';
import { guide } from '@/lib/guideAnchors';
import { trapFocus } from '@/lib/trapFocus';
import { useAuthStore } from '@/store/authStore';
import { ArticleWidget } from '@/components/widgets/ArticleWidgets';
import type { Concept } from '@/learn/concepts';
import { conceptFor, lessonPlaceLabel, lessonPlacesOf } from '@/learn/graph';
import { RichText } from '@/learn/RichText';
import { GuideFigure } from './art/Guide';
import { CardBeats } from './CardBeats';
import { FinishLine } from './FinishLine';
import { usePathView } from '@/learn/usePathView';
import { GuidesMeet } from './GuidesMeet';
import { GuideSays, MathBreakdownView } from './GuideSays';
import { GuideAvatar, LessonArt } from './LessonArt';
import { LessonChart } from './LessonChart';
import { BuySellView } from './BuySellView';
import { StreakView } from './StreakView';
import { DrawQuiz } from './DrawQuiz';
import { MatchQuiz } from './MatchQuiz';
import { PickQuiz } from './PickQuiz';
import { OrderQuiz } from './OrderQuiz';
import {
  afterFeedback,
  sendFeedbackNow,
  setFeedbackWrite,
  startTour as startTourShared,
} from './afterFeedback';
import { isStartDone, useLessonStore } from './lessonStore';
import {
  getLesson,
  GUIDE_NAMES,
  LESSON_LABELS,
  lessonScreens,
  type Lesson,
  type LessonPhoto,
  questionGuide,
  type LessonQuestion,
  screenQuestion,
} from './lessons';
import styles from './LessonSheet.module.css';
import { useTourStore } from './tourStore';
import { getTour, runsHere } from './tours';
import { ReportBugButton } from '@/components/report/ReportBugButton';

const TAG_LABELS: Record<LessonFeedbackTag, string> = {
  too_long: 'Too long',
  confusing: 'Confusing',
  mistake: 'Mistake',
};

// ─── Terms and their peek ────────────────────────────────────────────────────

interface LessonTextProps {
  text: string;
  openTerm: string | null;
  onTerm: (id: string) => void;
}

/**
 * Lesson text through the one inline renderer: bold and italic runs, and its terms as buttons that
 * open the peek (an unknown id stays plain text). Card text and the guides' lines alike (owner
 * 2026-11-17: a line's term showed its brackets)
 */
function LessonText({ text, openTerm, onTerm }: LessonTextProps) {
  return (
    <RichText
      text={text}
      renderTerm={(label, id) => {
        const concept = conceptFor(id);
        if (!concept) return label;
        return (
          <button
            type="button"
            className={styles.term}
            aria-expanded={openTerm === concept.id}
            onClick={() => onTerm(concept.id)}
            {...guide('lesson.term', concept.id)}
          >
            {label}
          </button>
        );
      }}
    />
  );
}

/** A card's text paragraph */
function CardText(props: LessonTextProps) {
  return (
    <p className={styles.text}>
      <LessonText {...props} />
    </p>
  );
}

/** Where an earlier lesson first taught a term, as "Lesson 1: A notebook, not coins" */
function earlierPlace(concept: Concept, current: Lesson) {
  // Places are card screens, in lesson order (`lessonPlacesOf`)
  const first = lessonPlacesOf(concept.id)[0];
  if (!first || getLesson(first.lesson).number >= current.number) return null;
  return { ...first, label: lessonPlaceLabel(first) };
}

function TermPeek({
  concept,
  from,
  onClose,
  onFrom,
}: {
  concept: Concept;
  /** The earlier lesson that taught it, if any (owner 2026-11-08) */
  from: string | null;
  onClose: () => void;
  onFrom: () => void;
}) {
  return (
    <div className={styles.peek} role="region" aria-label={concept.term} {...guide('lesson.peek')}>
      <div className={styles.peekHead}>
        <strong>{concept.term}</strong>
        <button
          type="button"
          className={styles.close}
          aria-label={`Close ${concept.term}`}
          onClick={onClose}
          {...guide('lesson.peek.close')}
        >
          <X size={16} />
        </button>
      </div>
      <p className={styles.peekText}>{concept.peek}</p>
      <p className={styles.peekText}>
        <span className={styles.peekLabel}>Think of it as </span>
        {concept.think}
      </p>
      {from && (
        <button
          type="button"
          className={`${styles.link} ${styles.peekFrom}`}
          onClick={onFrom}
          {...guide('lesson.peek.from')}
        >
          From {from} →
        </button>
      )}
    </div>
  );
}

/**
 * ✕ or Esc on the streak screen: back to the close, then the finish the learner asked for (never the
 * next lesson or tour the main button would have opened: owner's visual Q&A, 2026-11-16, APP_LOG
 * "✕ or Esc on it only finish"; Continue does what was pressed). A failed feedback send shows on the close.
 */
function leaveStreakFinishing(clear: (v: null) => void) {
  clear(null);
  finishLesson();
}

/**
 * The lesson's finish, after the feedback (if one is typed) is saved: the one sequence. Then the
 * learning path opens again, so the next stop is in front of the learner (owner 2026-12-23); the end
 * of a look back returns to its lesson instead
 */
function finishLesson() {
  afterFeedback(
    () => {
      const lookingBack = useLessonStore.getState().returnTo !== null;
      useLessonStore.getState().finish();
      if (!lookingBack) useTourStore.getState().openPanel();
    },
    { finishing: true }
  );
}

// ─── Screens ─────────────────────────────────────────────────────────────────

/**
 * A question screen's body: its chart (a frozen one plays on once answered), then the multiple
 * choice, Buy and Sell under the plan, Drag and drop or Match boxes (owner's visual Q&A 2026-11-16)
 */
function QuestionBody({
  q,
  answer,
  onAnswer,
  onRetry,
}: {
  q: LessonQuestion;
  answer: number | undefined;
  onAnswer: (i: number) => void;
  /** "Try again" after a wrong answer (owner 2026-11-17) */
  onRetry: () => void;
}) {
  const props = { q, answer, onAnswer, onRetry };
  return (
    <>
      {q.art && <LessonArt id={q.art} />}
      {q.chart && q.format !== 'draw' && (
        <LessonChart
          scene={q.chart}
          // What happened next only once it can't give the answer away: a right answer (a wrong one
          // waits for Try again, owner 2026-11-17)
          revealed={answer === q.correct}
          fallback={<LessonArt id={q.chart.fallback} />}
        />
      )}
      {q.format === 'buy-sell' ? (
        <BuySellView {...props} />
      ) : q.format === 'order' ? (
        <OrderQuiz {...props} />
      ) : q.format === 'match' ? (
        <MatchQuiz {...props} />
      ) : q.format === 'pick' ? (
        <PickQuiz {...props} />
      ) : q.format === 'draw' ? (
        <DrawQuiz {...props} />
      ) : (
        <QuestionView {...props} />
      )}
    </>
  );
}

export function QuestionView({
  q,
  answer,
  onAnswer,
  onRetry,
}: {
  q: LessonQuestion;
  answer: number | undefined;
  onAnswer: (i: number) => void;
  /** A lesson's "Try again" after a wrong pick; a checkpoint has none (its answers are scored) */
  onRetry?: () => void;
}) {
  const answered = answer !== undefined;
  const guideNow = questionGuide(q, answer);
  return (
    <>
      {q.context && (
        <p className={styles.context}>
          <RichText text={q.context} />
        </p>
      )}
      <div className={styles.questionHead}>
        <GuideFigure who={guideNow.who} mood={guideNow.mood} className={styles.reactGuide} />
        <p className={styles.question}>{q.question}</p>
      </div>
      <div className={styles.options}>
        {q.options.map((option, i) => {
          // With Try again (the lessons) only the learner's own pick is marked: a wrong one never
          // points at the right option (owner 2026-11-17). Without it (the checkpoint: one scored
          // go) the right option is shown, so the learner still learns it
          const showRight = answered && (answer === q.correct || !onRetry);
          const cls =
            showRight && i === q.correct
              ? `${styles.option} ${styles.right}`
              : answered && i === answer && answer !== q.correct
                ? `${styles.option} ${styles.wrong}`
                : styles.option;
          return (
            <button
              key={option}
              type="button"
              className={cls}
              disabled={answered}
              onClick={() => onAnswer(i)}
              {...guide('lesson.option', String(i))}
            >
              {option}
            </button>
          );
        })}
      </div>
      {/* "Not quite." with the Why, then Try again: the owner's choice (2026-11-17), weighed
          against keeping the Why for a right answer only; the marks and the chart no longer point
          at the answer */}
      {answered && (
        <AnswerResult right={answer === q.correct} explain={q.explain} onRetry={onRetry} />
      )}
    </>
  );
}

/**
 * Feedback on the lesson, on its last screen; optional. The draft lives in the lesson store, so
 * Finish can send it first (and wait for it) when "Send feedback" wasn't pressed
 */
function FeedbackView() {
  const text = useLessonStore((s) => s.feedback);
  const tags = useLessonStore((s) => s.feedbackTags);
  const status = useLessonStore((s) => s.feedbackStatus);
  const error = useLessonStore((s) => s.feedbackError);
  const sent = status === 'sent';
  // Locked while it's on its way too: what's sent is what the learner sees
  const locked = sent || status === 'sending';
  // Picking a tag makes "Send feedback" usable, and it sits under the pinned footer on a phone:
  // bring it into view (not while typing, which would move the field)
  const sendButton = useRef<HTMLButtonElement>(null);
  const tagged = tags.length > 0;
  useEffect(() => {
    if (tagged) sendButton.current?.scrollIntoView?.({ block: 'nearest' });
  }, [tagged]);

  return (
    <>
      <p className={styles.question} id="lesson-feedback">
        Help us improve this lesson
      </p>
      <div role="group" aria-labelledby="lesson-feedback" className={styles.tags}>
        {LESSON_FEEDBACK_TAGS.map((tag) => (
          <button
            key={tag}
            type="button"
            className={styles.tag}
            aria-pressed={tags.includes(tag)}
            disabled={locked}
            onClick={() => useLessonStore.getState().toggleFeedbackTag(tag)}
            {...guide('lesson.feedback.tag', tag)}
          >
            {TAG_LABELS[tag]}
          </button>
        ))}
      </div>
      <textarea
        className={styles.note}
        rows={3}
        maxLength={LESSON_FEEDBACK_TEXT_MAX}
        aria-label="Your comment on this lesson"
        placeholder="What was unclear or could be better?"
        value={text}
        readOnly={locked}
        onChange={(e) => useLessonStore.getState().setFeedback(e.target.value)}
        {...guide('lesson.feedback')}
      />
      <p className={styles.hint}>
        We read this to improve the lesson. It is saved with your account.
      </p>
      {error && <p className={styles.error}>{error}</p>}
      <div className={styles.inlineActions}>
        {sent ? (
          <p className={styles.saved} role="status">
            ✓ Thank you, feedback sent
          </p>
        ) : (
          // While it sends, the button says so (any press now waits for it); it stays in place and
          // enabled, so the focus never falls out
          <button
            ref={sendButton}
            type="button"
            className={styles.primary}
            aria-live="polite"
            disabled={text.trim() === '' && tags.length === 0}
            onClick={() => void sendFeedbackNow(true)}
            {...guide('lesson.feedback.send')}
          >
            {status === 'sending' ? 'Sending…' : 'Send feedback'}
          </button>
        )}
      </div>
    </>
  );
}

/** A real photograph on a card (owner 2026-11-08), with its credit under it when it has one */
function LessonPhotoView({ photo }: { photo: LessonPhoto }) {
  return (
    <figure className={styles.photo} {...guide('lesson.photo')}>
      <img src={photo.src} alt={photo.alt} className={styles.photoImg} />
      {photo.credit && <figcaption className={styles.photoCredit}>{photo.credit}</figcaption>}
    </figure>
  );
}

/** The summary before the end: the lesson's recap, or what the learner can now do */
function SummaryView({ lesson }: { lesson: Lesson }) {
  // Its checkpoint already passed: the summary doesn't send the learner to it as what comes next
  const checkpointPassed = usePathView().chapters.some(
    (c) =>
      c.nodes.some((n) => n.node.id === lesson.id) &&
      c.nodes.some((n) => n.node.kind === 'checkpoint' && n.state === 'done')
  );
  const recap = lesson.recap;
  if (!recap) {
    return (
      <ul className={styles.canDo}>
        {lesson.canDo.map((item, i) => (
          <li key={item.text} {...guide('lesson.can-do', String(i))}>
            <span aria-hidden="true">✓ </span>
            <RichText text={item.text} />
          </li>
        ))}
      </ul>
    );
  }
  const highlight = recap.highlight && (
    <p className={styles.highlight} {...guide('lesson.highlight')}>
      <RichText
        text={
          checkpointPassed
            ? recap.highlight.text.replace(/\s*Next up: [^]*checkpoint[^]*$/, '')
            : recap.highlight.text
        }
      />
    </p>
  );
  return (
    <>
      <ol className={styles.recap}>
        {recap.points.map((item, i) => (
          <li key={item.text} {...guide('lesson.recap', String(i))}>
            <RichText text={item.text} />
          </li>
        ))}
      </ol>
      {highlight}
    </>
  );
}

/** The end (owner 2026-11-08): the finish ribbon, the rating, feedback; the way on is below */
function CloseView({ lesson }: { lesson: Lesson }) {
  const rating = useLessonStore((s) => s.rating);
  // A look back is no run of the lesson to rate: the learner rated it when they took it
  const visiting = useLessonStore((s) => s.returnTo !== null);
  return (
    <>
      <FinishLine />
      {!visiting && (
        <div className={styles.rating}>
          <p className={styles.hint} id="lesson-rating">
            How clear was this lesson? (optional)
          </p>
          <div role="group" aria-labelledby="lesson-rating" className={styles.stars}>
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                className={`${styles.star}${rating !== null && n <= rating ? ` ${styles.starOn}` : ''}`}
                aria-label={`${n} of 5`}
                aria-pressed={rating === n}
                onClick={() => useLessonStore.getState().rate(n)}
                {...guide('lesson.rating', String(n))}
              >
                <Star size={22} />
              </button>
            ))}
          </div>
        </div>
      )}
      <FeedbackView />
      {/* What the next lesson brings, just above the way on; not on a look back, whose way on leads home */}
      {lesson.teaser && !visiting && (
        <p className={styles.teaser} {...guide('lesson.teaser')}>
          {lesson.teaser}
        </p>
      )}
    </>
  );
}

// ─── The sheet ───────────────────────────────────────────────────────────────

export function LessonSheet() {
  const navigate = useNavigate();
  const desktop = useTourWide();
  const activeId = useLessonStore((s) => s.activeId);
  const screenIndex = useLessonStore((s) => s.screen);
  const answers = useLessonStore((s) => s.answers);
  const inTour = useLessonStore((s) => s.inTour);
  const returnTo = useLessonStore((s) => s.returnTo);
  const writeFeedback = useCallback(async (feedback: LessonFeedbackRequest) => {
    const token = useAuthStore.getState().accessToken;
    if (!token) return 'signed out';
    try {
      await sendLessonFeedback(feedback, token);
      return null;
    } catch (err) {
      return err instanceof Error ? err.message : 'failed';
    }
  }, []);
  const mapOpen = useTourStore((s) => s.panelOpen);
  const dialogRef = useRef<HTMLDivElement>(null);
  /**
   * The term whose peek is open, on the run and screen it was opened on: Next, Back and any change
   * of lesson (a look back, the way back, a start) close it
   */
  const [peek, setPeek] = useState<{ run: number; screen: number; id: string } | null>(null);
  const run = useLessonStore((s) => s.run);
  /** Cold-open cards whose lines are all in (`lesson:screen`): Back to one doesn't replay it */
  const [revealed, setRevealed] = useState<ReadonlySet<string>>(() => new Set());
  /** "Guess first" picks (`lesson:screen`): Back to a card shows it, not the guess again */
  const [guesses, setGuesses] = useState<Readonly<Record<string, number>>>({});
  const accessToken = useAuthStore((s) => s.accessToken);
  /**
   * The streak screen after the close (owner's visual Q&A, 2026-11-16): the close's button pressed
   * waits here, on this run, and Continue then does it. Not a screen of its own, so the funnel's
   * step ids don't move.
   */
  const [streakThen, setStreakThen] = useState<{ go: () => void } | null>(null);
  // This start's finish already counted (the store's `doneAt`, set by markFinished): its streak has
  // shown. A look back and the way back from it change the run, never the start, so the same finish
  // never shows its streak twice
  const startFinished = useLessonStore((s) => s.activeId !== null && isStartDone(s, s.activeId));
  // Shown on the close it was opened from only: leaving the close any other way (the lesson opened again at a card, Back) ends the streak's wait:
  // coming back to the close shows the close, never the same finish's streak again
  useEffect(
    () =>
      useLessonStore.subscribe((state, prev) => {
        if (state.screen !== prev.screen || state.run !== prev.run) setStreakThen(null);
      }),
    []
  );
  const streakActive = streakThen !== null && !!accessToken;

  const lesson = activeId ? getLesson(activeId) : null;
  const lessonTour = lesson?.tour ?? null;
  // A tour that works on phones too (owner 2026-11-16): its Try is offered on every screen
  const lessonTourPhone = !!lessonTour && runsHere(lessonTour, false);

  // While a tour handed over from the lesson runs (its Try tour, a card's practice trade), the tour
  // store has the screen; when no tour runs any more — finished, skipped or closed, after a chain
  // like the buy and its look at the coin too — the lesson carries on. A tour that took its place
  // some other way (not its next chapter, not handed over by the lesson) didn't come from the
  // lesson: its end brings the learner back to the same screen
  useEffect(() => {
    if (!inTour) return;
    return useTourStore.subscribe((s, prev) => {
      if (prev.activeId === null || s.activeId === prev.activeId) return;
      const lessons = useLessonStore.getState();
      // (A follow-up chapter closed for size keeps the lesson on its screen too: every follow-up
      // today is phone-ready, so none is closed that way. Weighed, review after #311)
      if (s.activeId === null) lessons.leaveTour(!s.closedForSize);
      else if (s.activeId !== getTour(prev.activeId).next && s.activeId !== lessons.tourFrom) {
        lessons.forgetTour();
      }
    });
  }, [inTour]);

  // Feedback is written here, so here is where `afterFeedback` gets its sender
  useEffect(() => {
    setFeedbackWrite(writeFeedback);
    return () => setFeedbackWrite(null);
  }, [writeFeedback]);

  // Esc closes the sheet (not while the tour or an article is open: each has its own Esc)
  // (an open term peek closes first: Esc then dismisses just the peek; the map, if open over the
  // sheet, has its own Esc)
  // ✕ or Esc only close, on every screen the close screen included: the lesson finishes through
  // the close's own buttons (the streak, the feedback, the way on). Weighed, review after
  // #308: making ✕ finish on the close screen skipped the streak, overrode a chosen way on and
  // finished on an Esc meant for the feedback field, so the summary's "Finish lesson" leads to the
  // close screen, where the finish is the learner's next press
  const leaveSheet = () => afterFeedback(() => useLessonStore.getState().close());
  const peekOpen = peek !== null;
  useEffect(() => {
    if (!activeId || inTour || mapOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      // Esc inside the feedback field (or closing an IME's candidates) belongs to the field, never
      // to the sheet only while a line is being typed: the first Esc leaves the field (the line
      // stays), the next one closes. An empty or saved (read-only) field lets Esc close at once
      if (e.isComposing) return;
      // (Any field being typed in is left first, not only the feedback's: in a modal sheet Esc
      // shouldn't close the lesson out from under typing. Weighed, review after #308)
      // An open term peek closes first, whatever has the focus
      if (peekOpen) {
        setPeek(null);
        return;
      }
      // (Any filled input counts, a checkbox or slider too: no lesson's Try widget has one today, so
      // it's left broad; a widget with one narrows it to text fields. Weighed, review after #311)
      const field = e.target as HTMLTextAreaElement | HTMLInputElement | null;
      const typing =
        (field?.tagName === 'TEXTAREA' || field?.tagName === 'INPUT') &&
        !field.readOnly &&
        field.value.trim() !== '';
      if (typing) {
        field.blur();
        return;
      }
      if (streakActive) leaveStreakFinishing(setStreakThen);
      else leaveSheet();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeId, inTour, mapOpen, peekOpen, streakActive]);

  // Each new screen takes the focus, so a screen reader reads it from the top (the streak screen
  // too: the button pressed to reach it is gone)
  useEffect(() => {
    dialogRef.current?.focus();
  }, [screenIndex, activeId, inTour, streakActive]);

  // When the map closes over the sheet, the sheet takes the focus back (so Tab stays trapped in
  // it), unless what the map opened has taken it (a checkpoint's sheet)
  const mapWasOpen = useRef(false);
  useEffect(() => {
    const closed = mapWasOpen.current && !mapOpen;
    mapWasOpen.current = mapOpen;
    if (!closed) return;
    const active = document.activeElement;
    if (!active || active === document.body || dialogRef.current?.contains(active)) {
      dialogRef.current?.focus();
    }
  }, [mapOpen]);

  // Whether the screen's Next may show yet: a cold-open card waits for its lines
  const beatsKey = lesson ? `${lesson.id}:${screenIndex}` : '';
  const screens = lesson ? lessonScreens(lesson) : [];
  const screen = screens.at(screenIndex);
  const screenCard = lesson && screen?.kind === 'card' ? lesson.cards[screen.index] : null;
  // A cold open and the guides' meeting each play first
  const staged = !!screenCard?.beats || !!screenCard?.meet;
  const ready = !staged || revealed.has(beatsKey);
  const guess = screenCard?.guess;
  const guessed = guesses[beatsKey];
  const guessing = !!guess && guessed === undefined;
  const reveal = () => setRevealed((r) => (r.has(beatsKey) ? r : new Set(r).add(beatsKey)));

  // Enter or → moves on (not from a button, an option or the feedback box: they handle their own keys);
  // during a cold open, it shows the lines first
  useEffect(() => {
    if (!activeId || inTour || mapOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' && e.key !== 'ArrowRight') return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('button, a, input, textarea, select')) return;
      const button = document.querySelector<HTMLButtonElement>('[data-guide="lesson.next"]');
      if (!ready) {
        e.preventDefault();
        setRevealed((r) => new Set(r).add(beatsKey));
      } else if (button && !button.disabled) {
        e.preventDefault();
        button.click();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeId, inTour, mapOpen, ready, beatsKey]);

  // The fade above the pinned footer shows only while something is hidden under it: at the end of
  // the scroll, or on a screen that fits, it would wash out the last buttons. No dependencies: a new
  // screen brings new children to watch.
  useEffect(() => {
    const sheet = dialogRef.current;
    if (!sheet) return;
    const update = () =>
      sheet.toggleAttribute(
        'data-more',
        sheet.scrollHeight - sheet.clientHeight - sheet.scrollTop > 1
      );
    update();
    sheet.addEventListener('scroll', update, { passive: true });
    // Content that grows after the render: a Why, a chart that just loaded
    const sizes = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update);
    for (const el of [sheet, ...sheet.children]) sizes?.observe(el);
    return () => {
      sheet.removeEventListener('scroll', update);
      sizes?.disconnect();
    };
  });

  // The lesson waits, hidden, while its tour runs
  if (!lesson || inTour) return null;

  if (!screen) return null;
  const { next, back, answer } = useLessonStore.getState();
  const close = () => (streakActive ? leaveStreakFinishing(setStreakThen) : leaveSheet());
  const goBack = () => {
    setPeek(null);
    back();
  };
  // The last screen's buttons save a feedback typed but not saved first, and wait for it: on a
  // failure the learner stays, reads why, and the next press goes on without it
  const finish = finishLesson;
  // A card can be a quick check between cards (owner 2026-11-16)
  // (screenQuestion: the one rule the store's retry and Back use too)
  const question = screenQuestion(lesson, screen);
  const isQuestion = question !== null;
  // Continue waits for a right answer: a wrong one offers "Try again" (owner 2026-11-17)
  const answeredRight = !!question && answers[screenIndex] === question.correct;
  // Another go: the board starts afresh, and the focus returns to the sheet (the button is gone)
  const retry = () => {
    useLessonStore.getState().retry();
    dialogRef.current?.focus();
  };

  // The lesson's own tour: handed over, the lesson waiting on this Try screen (`afterFeedback.ts`)
  const startTour = () => {
    if (lesson.tour) startTourShared(lesson.tour, navigate);
  };

  // The close's way on: the next lesson; during a look back, the lesson the learner came from
  const nextLesson = lesson.next;
  const offerNext = !!returnTo || !!nextLesson;
  const wayOn = returnTo?.lesson ?? nextLesson;
  const nextLabel = !wayOn
    ? ''
    : `${returnTo ? 'Back to ' : ''}Lesson ${getLesson(wayOn).number}: ${getLesson(wayOn).title}`;
  // The close's buttons show the streak first: a signed-in finish only, not from a look back, and
  // once per run
  // The finish and the feedback are saved at the press, before the streak shows: leaving from
  // the streak screen (a closed tab) loses neither. Continue, ✕ or Esc then only leave
  const viaStreak = (go: () => void) => () => {
    if (accessToken && !returnTo && !startFinished) {
      // Seen once the finish goes through (a feedback that fails to save keeps the learner on
      // the close: the next press still shows the streak)
      afterFeedback(
        () => {
          useLessonStore.getState().markFinished();
          setStreakThen({ go });
        },
        { finishing: true }
      );
    } else go();
  };
  const startNext = () =>
    afterFeedback(
      () => {
        // From a look back, Finish leads back to the lesson the learner came from, as they left it
        if (returnTo) {
          useLessonStore.getState().finish();
          return;
        }
        if (!nextLesson) return;
        useLessonStore.getState().finish();
        useLessonStore.getState().start(nextLesson);
      },
      { finishing: true }
    );

  const openTerm = peek?.run === run && peek.screen === screenIndex ? peek.id : null;
  const peekConcept = openTerm ? conceptFor(openTerm) : null;
  const earlier = peekConcept ? earlierPlace(peekConcept, lesson) : null;
  const toggleTerm = (id: string) =>
    setPeek(openTerm === id ? null : { run, screen: screenIndex, id });

  let heading: string;
  let body: ReactNode;
  switch (screen.kind) {
    case 'card': {
      const card = lesson.cards[screen.index];
      heading = card.title;
      if (guess && guessed === undefined) {
        heading = guess.prompt;
        body = (
          <>
            <p className={styles.question}>{guess.question}</p>
            <div className={styles.options}>
              {guess.options.map((option, i) => (
                <button
                  key={option}
                  type="button"
                  className={styles.option}
                  onClick={() => {
                    setGuesses((g) => ({ ...g, [beatsKey]: i }));
                    dialogRef.current?.focus();
                  }}
                  {...guide('lesson.guess', String(i))}
                >
                  {option}
                </button>
              ))}
            </div>
          </>
        );
        break;
      }
      if (card.quiz) {
        // A fresh chart per screen: back-to-back quizzes never share one's candles
        body = (
          <QuestionBody
            key={`${run}:${screenIndex}`}
            q={card.quiz}
            answer={answers[screenIndex]}
            onAnswer={answer}
            onRetry={retry}
          />
        );
        break;
      }
      body = card.meet ? (
        <GuidesMeet meet={card.meet} done={ready} onDone={reveal} />
      ) : card.beats ? (
        <>
          {card.photo ? (
            <LessonPhotoView photo={card.photo} />
          ) : (
            card.art && <LessonArt id={card.art} presenter={card.presenter} />
          )}
          <CardBeats beats={card.beats} done={ready} onDone={reveal} />
        </>
      ) : (
        <>
          {guess && (
            <p className={styles.hint} role="status">
              You guessed: {guess.options[guessed]}
              {guessed === guess.correct ? ' ✓' : `. Answer: ${guess.options[guess.correct]}`}
            </p>
          )}
          {card.photo ? (
            <LessonPhotoView photo={card.photo} />
          ) : card.chart ? (
            // A real chart keeps its whole slot: the presenter stands beside it
            <div className={styles.chartRow}>
              {card.presenter && <GuideFigure {...card.presenter} className={styles.chartGuide} />}
              <LessonChart
                // A fresh chart per card: a failed load or another scene's candles never carry over
                key={`${run}:${screenIndex}`}
                scene={card.chart}
                revealed={false}
                fallback={<LessonArt id={card.chart.fallback} />}
              />
            </div>
          ) : (
            card.art && <LessonArt id={card.art} presenter={card.presenter} />
          )}
          {card.preview && (
            // The sneak peek (owner 2026-11-22): what the lesson will teach, numbered like the summary
            <ol className={styles.recap}>
              {card.preview.map((item, i) => (
                <li key={item} {...guide('lesson.preview', String(i))}>
                  <RichText text={item} />
                </li>
              ))}
            </ol>
          )}
          {card.text && <CardText text={card.text} openTerm={openTerm} onTerm={toggleTerm} />}
          {card.analogy && (
            // A harder idea as an analogy, by one guide in glasses (owner 2026-11-17)
            <div {...guide('lesson.analogy')}>
              <GuideSays who={card.analogy.who}>
                <LessonText text={card.analogy.text} openTerm={openTerm} onTerm={toggleTerm} />
              </GuideSays>
            </div>
          )}
          {card.math && <MathBreakdownView math={card.math} />}
          {card.practice && (
            // A practice trade on the real chart (owner 2026-11-16): the lesson waits, then goes on
            <button
              type="button"
              className={styles.practice}
              onClick={() => {
                if (card.practice) startTourShared(card.practice.tour, navigate);
              }}
              {...guide('lesson.practice', card.practice.tour)}
            >
              {card.practice.label}
            </button>
          )}
          {peekConcept && (
            <TermPeek
              concept={peekConcept}
              from={earlier?.label ?? null}
              onClose={() => setPeek(null)}
              onFrom={() => {
                if (!earlier) return;
                setPeek(null);
                useLessonStore.getState().visit(earlier.lesson, earlier.screen);
              }}
            />
          )}
          {card.points && (
            <ul className={styles.points}>
              {card.points.map((point) => (
                <li key={point.label}>
                  <strong>{point.label}</strong> <RichText text={point.text} />
                </li>
              ))}
            </ul>
          )}
          {card.lines?.map((line) => (
            <p key={line.text} className={styles.line}>
              <GuideAvatar who={line.speaker} />
              <span>
                <span className={styles.srOnly}>{GUIDE_NAMES[line.speaker]}: </span>
                <LessonText text={line.text} openTerm={openTerm} onTerm={toggleTerm} />
              </span>
            </p>
          ))}
        </>
      );
      break;
    }
    case 'moment':
    case 'check':
      heading = screen.kind === 'moment' ? 'Your call' : 'Check yourself';
      body = question && (
        <QuestionBody
          key={`${run}:${screenIndex}`}
          q={question}
          answer={answers[screenIndex]}
          onAnswer={answer}
          onRetry={retry}
        />
      );
      break;
    case 'try':
      if (lesson.tryWidget) {
        // An interactive piece inside the sheet: the same on every screen size
        heading = 'Try it';
        body = (
          <>
            <p className={styles.text}>{lesson.tryIntro}</p>
            <ArticleWidget id={lesson.tryWidget} />
          </>
        );
        break;
      }
      heading = 'Try it on the real screen';
      body = (
        <>
          {desktop || lessonTourPhone ? (
            <p className={styles.text}>{lesson.tryIntro}</p>
          ) : (
            // No instructions for what this screen can't do
            <p className={styles.text}>
              The hands-on tour needs a larger screen (a laptop or tablet), so nothing is missing
              here: carry on, and find it on the learning path later.
            </p>
          )}
        </>
      );
      break;
    case 'summary':
      heading = lesson.recap?.title ?? 'You can now';
      body = <SummaryView lesson={lesson} />;
      break;
    case 'close':
      if (streakActive && streakThen && accessToken) {
        heading = 'Your streak';
        const { go } = streakThen;
        body = (
          <StreakView
            accessToken={accessToken}
            itemId={lesson.id}
            onContinue={() => {
              setStreakThen(null);
              go();
            }}
          />
        );
        break;
      }
      heading = `Lesson ${lesson.number} done`;
      body = <CloseView lesson={lesson} />;
      break;
  }

  // The try screen carries its own buttons; the close has the way on (and Finish for now)
  const showNext = screen.kind === 'card' || screen.kind === 'summary' || isQuestion;
  // "Try it": its own main action in the same full-width footer as every screen's Next, with Skip
  // and Back under it (owner 2026-11-13)
  const tourTry = screen.kind === 'try' && !lesson.tryWidget && (desktop || lessonTourPhone);
  // One label set (owner 2026-11-17): Continue on, Finish lesson on the summary
  const nextWords = screen.kind === 'summary' ? LESSON_LABELS.finish : `${LESSON_LABELS.next} →`;

  return createPortal(
    <div className={styles.overlay} {...guide('lesson.overlay')}>
      <div
        ref={dialogRef}
        className={styles.sheet}
        role="dialog"
        aria-modal="true"
        aria-labelledby="lesson-heading"
        tabIndex={-1}
        // Tab stays inside the sheet: the page behind it (the map's Route button…) is out of reach
        onKeyDown={(e) => trapFocus(e, dialogRef.current)}
        {...guide('lesson.sheet')}
      >
        <div className={styles.head}>
          <button
            type="button"
            className={styles.close}
            aria-label="Close the lesson"
            onClick={close}
            {...guide('lesson.close')}
          >
            <X size={18} />
          </button>
          <div
            className={styles.progress}
            role="progressbar"
            aria-label="Lesson progress"
            aria-valuemin={1}
            aria-valuemax={screens.length}
            aria-valuenow={screenIndex + 1}
          >
            <div
              className={styles.progressFill}
              style={{ width: `${((screenIndex + 1) / screens.length) * 100}%` }}
            />
          </div>
          <span className={styles.counter}>
            {screenIndex + 1} / {screens.length}
          </span>
          <ReportBugButton variant="sheet" anchor="lesson.report" />
        </div>

        <p className={styles.kicker}>
          {guessing ? 'Guess first' : `Lesson ${lesson.number} · ${lesson.title}`}
        </p>
        {returnTo && (
          <button
            type="button"
            className={`${styles.link} ${styles.returnLink}`}
            onClick={() => {
              setPeek(null);
              // From a look back's last screen too: a feedback typed there is saved first
              afterFeedback(() => useLessonStore.getState().returnBack());
            }}
            {...guide('lesson.return')}
          >
            ← Back to Lesson {getLesson(returnTo.lesson).number}
          </button>
        )}
        <h2 id="lesson-heading" className={styles.heading}>
          {heading}
        </h2>
        <div className={styles.body} data-tone={screenCard?.beats ? 'cinema' : undefined}>
          {body}
        </div>

        {showNext ? (
          <div className={styles.footStack}>
            <button
              // A new key on each screen (and once the lines are in) replays the shine
              key={`${screenIndex}:${ready}`}
              type="button"
              className={`${styles.primary} ${styles.nextButton}`}
              disabled={(isQuestion && !answeredRight) || guessing}
              data-ready={ready}
              data-board={
                question?.format === 'order' ||
                question?.format === 'match' ||
                question?.format === 'pick' ||
                question?.format === 'draw'
              }
              aria-hidden={ready ? undefined : true}
              tabIndex={ready ? undefined : -1}
              onClick={() => {
                setPeek(null);
                next();
              }}
              {...guide('lesson.next')}
            >
              {nextWords}
            </button>
            {screenIndex > 0 && (
              <button
                type="button"
                className={styles.link}
                onClick={goBack}
                {...guide('lesson.back')}
              >
                ← {LESSON_LABELS.back}
              </button>
            )}
          </div>
        ) : screen.kind === 'try' ? (
          <div className={styles.footStack}>
            <button
              type="button"
              className={`${styles.primary} ${styles.nextButton}`}
              onClick={tourTry ? startTour : next}
              {...(lesson.tryWidget || tourTry ? guide('lesson.try') : {})}
            >
              {tourTry ? 'Show me' : LESSON_LABELS.next}
            </button>
            {tourTry && (
              <button type="button" className={styles.link} onClick={next}>
                Skip this part
              </button>
            )}
            {screenIndex > 0 && (
              <button
                type="button"
                className={styles.link}
                onClick={goBack}
                {...guide('lesson.back')}
              >
                ← {LESSON_LABELS.back}
              </button>
            )}
          </div>
        ) : screen.kind === 'close' && streakActive ? null : screen.kind === 'close' ? (
          // The way on first, as big as the cards' Next; finishing for now under it (2026-11-08)
          <div className={styles.footStack}>
            <button
              type="button"
              className={`${styles.primary} ${styles.nextButton}`}
              data-ready="true"
              onClick={viaStreak(offerNext ? startNext : finish)}
              {...guide(offerNext ? 'lesson.next-lesson' : 'lesson.finish')}
            >
              {/* No way on: the summary's button just said Finish lesson, so this one says Done */}
              {offerNext ? nextLabel : LESSON_LABELS.done}
            </button>
            {offerNext && !returnTo && (
              <button
                type="button"
                className={styles.link}
                onClick={viaStreak(finish)}
                {...guide('lesson.finish')}
              >
                Finish for now
              </button>
            )}
          </div>
        ) : (
          <div className={styles.foot}>
            {screenIndex > 0 && (
              <button
                type="button"
                className={styles.link}
                onClick={goBack}
                {...guide('lesson.back')}
              >
                ← {LESSON_LABELS.back}
              </button>
            )}
            <span className={styles.spacer} />
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
