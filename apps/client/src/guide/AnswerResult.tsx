/**
 * The answer to a lesson question, told once in every format (multiple choice, Choose buy or sell,
 * Drag and drop, Match boxes): "Right." or "Not quite.", then the Why (owner 2026-11-13: never
 * repeating the pick, which is already marked). Announced to screen readers as it appears. After a
 * "Not quite.", a lesson offers "Try again" (owner 2026-11-17): the board starts afresh, and the
 * lesson goes on only once the answer is right.
 */

import { useEffect, useRef } from 'react';
import { guide } from '@/lib/guideAnchors';
import { RichText } from '@/learn/RichText';
import styles from './QuizBoard.module.css';

export function AnswerResult({
  right,
  explain,
  className = styles.explain,
  onRetry,
  revealed,
}: {
  right: boolean;
  explain: string;
  /** The surface's own text style (a tour bubble's); the lesson boards' by default */
  className?: string;
  /** Offered after a wrong answer: clears it for another go (a lesson's questions; not a checkpoint) */
  onRetry?: () => void;
  /**
   * The third "Not quite." (owner 2026-11-18): the answer is shown for them, so it says so instead
   * of "Right.", and there is no Try again
   */
  revealed?: boolean;
}) {
  const result = useRef<HTMLParagraphElement>(null);
  // The answer can appear under the fold, behind the sheet's pinned footer: bring it into view
  useEffect(() => {
    result.current?.scrollIntoView?.({ block: 'nearest' });
  }, []);
  return (
    <>
      <p ref={result} className={className} role="status">
        <strong>
          {revealed ? 'That’s three tries. Here’s the answer. ' : right ? 'Right. ' : 'Not quite. '}
        </strong>
        <RichText text={explain} />
      </p>
      {!right && !revealed && onRetry && (
        <button type="button" className={styles.check} onClick={onRetry} {...guide('lesson.retry')}>
          Try again
        </button>
      )}
    </>
  );
}
