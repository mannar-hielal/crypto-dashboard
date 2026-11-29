import { useEffect, useRef, useState } from 'react';
import '@fontsource/permanent-marker/latin-400.css';
import '@fontsource/kalam/latin-700.css';

import { ABOUT } from '@/lib/aboutContent';
import styles from './PromiseNotes.module.css';

/** How much of a note must be on screen before the marker writes it */
const SEEN = 0.4;

/**
 * The About page's four promises as taped post-it notes with two ticked lines each (owner
 * 2026-11-29). A marker "writes" each note once, when it scrolls into view, one after another for
 * the notes that arrive together. The words are always in the page; only their look waits.
 */
export function PromiseNotes() {
  const list = useRef<HTMLUListElement>(null);
  // Without an observer nothing would ever start the writing, so the notes are simply there
  const [watches] = useState(() => typeof IntersectionObserver !== 'undefined');
  /** A written note's place in the group it came into view with, by its title */
  const [turns, setTurns] = useState<Readonly<Record<string, number>>>({});

  useEffect(() => {
    if (!watches || !list.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        // The first report counts any overlap as intersecting, so the share on screen is checked too
        // (with a little room for rounding)
        const seen = entries
          .filter((e) => e.isIntersecting && e.intersectionRatio >= SEEN - 0.01)
          .map((e) => e.target as HTMLElement);
        if (seen.length === 0) return;
        seen.forEach((note) => observer.unobserve(note));
        setTurns((before) => {
          const next = { ...before };
          let turn = 0;
          for (const note of seen) {
            const id = note.dataset.note ?? '';
            if (!(id in next)) next[id] = turn++;
          }
          return next;
        });
      },
      { threshold: SEEN }
    );
    Array.from(list.current.children).forEach((note) => observer.observe(note));
    return () => observer.disconnect();
  }, [watches]);

  return (
    <ul ref={list} className={styles.notes}>
      {ABOUT.beliefs.map((b) => (
        <li
          key={b.title}
          className={styles.note}
          data-note={b.title}
          data-ink={watches ? (turns[b.title] ?? 'waiting') : undefined}
        >
          <h3 className={styles.title}>{b.title}</h3>
          <ul className={styles.lines}>
            {b.lines.map((line) => (
              <li key={line} className={styles.line}>
                <svg className={styles.tick} viewBox="0 0 24 24" aria-hidden="true">
                  <path pathLength={1} d="M3 13 L9 19 L21 4" />
                </svg>
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}
