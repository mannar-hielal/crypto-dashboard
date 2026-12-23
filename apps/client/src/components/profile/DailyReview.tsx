/**
 * The daily review, in the lesson sheet's frame: five questions from finished lessons, then the XP.
 * Loaded when first opened (it brings the lessons' text with it).
 */

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { learnApi } from '@crypto-dashboard/sdk';
import { QuestionView } from '@/guide/LessonSheet';
import styles from '@/guide/LessonSheet.module.css';
import { pickReview, type ReviewQuestion } from '@/learn/review';
import { guide } from '@/lib/guideAnchors';
import { trapFocus } from '@/lib/trapFocus';

interface DailyReviewProps {
  accessToken: string;
  /** Closed; `paid` says XP was added, so the page reads its numbers again */
  onClose: (paid: boolean) => void;
}

type Result = 'saving' | 'failed' | number;

export function DailyReview({ accessToken, onClose }: DailyReviewProps) {
  const [questions, setQuestions] = useState<ReviewQuestion[] | 'failed' | null>(null);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [result, setResult] = useState<Result>('saving');
  const dialogRef = useRef<HTMLDivElement>(null);
  // The token may rotate while the review is open: the questions stay as they were picked
  const tokenRef = useRef(accessToken);
  useEffect(() => {
    tokenRef.current = accessToken;
  }, [accessToken]);

  useEffect(() => {
    let cancelled = false;
    learnApi
      .getProgress(tokenRef.current)
      .then(({ items }) => {
        if (cancelled) return;
        const done = items.filter((i) => i.status === 'completed').map((i) => i.itemId);
        setQuestions(pickReview(done, new Date().toISOString().slice(0, 10)));
      })
      .catch(() => {
        if (!cancelled) setQuestions('failed');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    dialogRef.current?.focus();
  }, [index, questions]);

  const list = Array.isArray(questions) ? questions : [];
  const total = list.length;
  const current = index < total ? list[index] : null;
  const answered = answers[index] !== undefined;
  const right = list.filter((x, i) => answers[i] === x.q.correct).length;
  const close = () => onClose(typeof result === 'number' && result > 0);

  const next = () => {
    setIndex(index + 1);
    if (index + 1 !== total) return;
    learnApi
      .completeReview(tokenRef.current)
      .then((r) => setResult(r.awarded))
      .catch(() => setResult('failed'));
  };

  return createPortal(
    <div className={styles.overlay}>
      <div
        ref={dialogRef}
        className={styles.sheet}
        role="dialog"
        aria-modal="true"
        aria-labelledby="review-heading"
        tabIndex={-1}
        onKeyDown={(e) => {
          if (e.key === 'Escape') close();
          else trapFocus(e, dialogRef.current);
        }}
        {...guide('review.sheet')}
      >
        <div className={styles.head}>
          <button
            type="button"
            className={styles.close}
            aria-label="Close the review"
            onClick={close}
            {...guide('review.close')}
          >
            <X size={18} />
          </button>
          <div
            className={styles.progress}
            role="progressbar"
            aria-label="Review progress"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={Math.min(index, total)}
          >
            <div
              className={styles.progressFill}
              style={{ width: total ? `${(Math.min(index, total) / total) * 100}%` : '0%' }}
            />
          </div>
          {current && (
            <span className={styles.counter}>
              {index + 1} / {total}
            </span>
          )}
        </div>
        <p className={styles.kicker}>Daily review</p>
        <h2 id="review-heading" className={styles.heading}>
          {current ? 'Do you still know it?' : total > 0 ? 'Review done' : 'Daily review'}
        </h2>
        <div className={styles.body}>
          {questions === null && <p className={styles.text}>Picking your questions…</p>}
          {questions === 'failed' && (
            <p className={styles.text} role="alert">
              The review couldn’t load. Please try again later.
            </p>
          )}
          {Array.isArray(questions) && total === 0 && (
            <p className={styles.text}>Finish a lesson first. Its questions will show up here.</p>
          )}
          {current && (
            <QuestionView
              key={index}
              q={current.q}
              answer={answers[index]}
              onAnswer={(i) =>
                setAnswers((a) => {
                  const nextAnswers = [...a];
                  nextAnswers[index] = i;
                  return nextAnswers;
                })
              }
            />
          )}
          {total > 0 && !current && (
            <div role="status" {...guide('review.result')}>
              <p className={styles.rule}>
                {right} of {total} right
              </p>
              <p className={styles.text}>
                {result === 'saving'
                  ? 'Saving…'
                  : result === 'failed'
                    ? 'Your review couldn’t be saved, so no XP was added.'
                    : result > 0
                      ? `+${result} XP`
                      : 'You already got today’s review XP.'}
              </p>
            </div>
          )}
        </div>
        <div className={styles.footStack}>
          {current ? (
            <button
              type="button"
              className={`${styles.primary} ${styles.nextButton}`}
              disabled={!answered}
              onClick={next}
              {...guide('review.next')}
            >
              {index + 1 === total ? 'See the result' : 'Next →'}
            </button>
          ) : (
            <button
              type="button"
              className={`${styles.primary} ${styles.nextButton}`}
              onClick={close}
              {...guide('review.done')}
            >
              Close
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
