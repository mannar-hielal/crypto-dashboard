/**
 * Leaving a lesson's run, and starting a lesson or a tour from outside the sheet (an article, the
 * map, a checkpoint's review), all in one place.
 *
 * - **Feedback first, on Finish only:** feedback written but not sent goes out before a finishing
 *   move (Finish, the way on), which happens once it's there; closing (✕, Esc) discards it (owner
 *   2026-12-24). After a failure (said under the box) the next press goes on without it. While a
 *   send is on its way, one move waits for it: a finishing one over a closing one, else the first
 *   asked. So a learner who pressed Finish always finishes, whatever else they pressed meanwhile.
 * - **One lesson or tour on screen:** a lesson's own tour is handed over as its Try step does; any
 *   other tour ends the lesson on screen, and another lesson ends a running tour, so neither comes
 *   back over the other.
 *
 * The rule that keeps this small: feedback exists only on a lesson's last screen, where it's
 * written. That screen has no Back and no terms (a test holds it), and the sheet's overlay and focus
 * trap keep the map out of reach over it, so the only ways off it are the sheet's buttons, ✕, Esc
 * and the look back's way home, all through here.
 */

import { getLesson, type LessonId, lessonOwnsTour } from './lessons';
import { useLessonStore, feedbackToSend, type FeedbackWrite } from './lessonStore';
import { useTourStore } from './tourStore';
import { getTour, type TourId } from './tours';

/**
 * The feedback sender, given by the lesson sheet while it's mounted; feedback is only ever written
 * there. Kept out of an import so this module stays free of the SDK for the drawers that use it.
 */
let feedbackWrite: FeedbackWrite | null = null;
export function setFeedbackWrite(write: FeedbackWrite | null) {
  feedbackWrite = write;
}

/**
 * The send on its way and the move waiting for it. The store's `run` keeps them honest: a send
 * whose run is gone (✕ elsewhere, a reset) resolves false and drops the move with it.
 */
let inFlight: Promise<boolean> | null = null;
let queued: { go: () => void; finishing: boolean } | null = null;

/** Send the feedback now (Send feedback, `retry` after a failure, or on Finish) */
export function sendFeedbackNow(retry = false): Promise<boolean> {
  if (inFlight) return inFlight;
  if (!feedbackWrite) return Promise.resolve(true);
  const send = useLessonStore.getState().sendFeedback(feedbackWrite, retry);
  inFlight = send;
  void send.then((ok) => {
    inFlight = null;
    const move = queued;
    queued = null;
    if (ok && move) move.go();
  });
  return send;
}

/** `finishing`: Finish or the way on, which a later ✕ or Esc mustn't undo, and which wins over them */
export function afterFeedback(go: () => void, { finishing = false } = {}) {
  if (inFlight) {
    if (!queued || (finishing && !queued.finishing)) queued = { go, finishing };
    return;
  }
  if (!finishing || !feedbackToSend(useLessonStore.getState()) || !feedbackWrite) {
    go();
    return;
  }
  queued = { go, finishing };
  void sendFeedbackNow();
}

/** Start a tour on its page */
function runTour(tour: TourId, navigate: (url: string) => void) {
  navigate(getTour(tour).startUrl);
  useTourStore.getState().start(tour);
}

/**
 * A tour, from the sheet's Try step or the way on, an article, the map or a checkpoint. The
 * lesson's own tour is handed over: the lesson waits where it is, and carries on past Try after it
 * if it was started there (`leaveTour`). Any other ends the lesson on screen first (a look back's
 * home with it).
 */
export function startTour(tour: TourId, navigate: (url: string) => void) {
  afterFeedback(() => {
    const lessons = useLessonStore.getState();
    // The lesson's own tour: its Try tour, or a card's practice trade (owner 2026-11-16)
    const own = (id: LessonId | null | undefined) => !!id && lessonOwnsTour(getLesson(id), tour);
    if (own(lessons.activeId)) {
      // The lesson on screen (a look back's too, from its Try step) waits where it is; only its
      // Try step moves on when the tour ends
      lessons.enterTour(tour);
    } else if (own(lessons.returnTo?.lesson)) {
      // From a look back, the home lesson's own tour: home first, then handed over the same way
      lessons.returnBack();
      useLessonStore.getState().enterTour(tour);
    } else {
      lessons.returnBack();
      useLessonStore.getState().close();
    }
    runTour(tour, navigate);
  });
}

/**
 * A lesson, from an article, the map or a checkpoint (`lessonStore.start` knows the lesson on
 * screen, a look back's way home, and any other). A tour still running ends, unless it's that
 * lesson's own (handed over from it).
 */
export function startLesson(id: LessonId, screen?: number) {
  afterFeedback(() => {
    const { activeId, inTour } = useLessonStore.getState();
    useLessonStore.getState().start(id, screen);
    const tour = useTourStore.getState().activeId;
    if (tour && !(inTour && activeId === id)) useTourStore.getState().close();
  });
}
