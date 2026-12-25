import { afterEach, describe, expect, it, vi } from 'vitest';
import { useState } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MatchQuiz } from '@/guide/MatchQuiz';
import { OrderQuiz } from '@/guide/OrderQuiz';
import { PickQuiz } from '@/guide/PickQuiz';
import { shuffledOrder, type LessonQuestion } from '@/guide/lessons';
import { guideSelector } from '@/lib/guideAnchors';

afterEach(cleanup);

const el = (anchor: Parameters<typeof guideSelector>[0], key: number) =>
  document.querySelector<HTMLButtonElement>(guideSelector(anchor, String(key)))!;
const status = () => document.querySelector('[role="status"]')?.textContent;
const checkButton = () => document.querySelector<HTMLButtonElement>(guideSelector('lesson.check'))!;

describe('shuffledOrder', () => {
  it('should be the same on every call, a permutation, and never the right order', () => {
    for (let n = 2; n <= 6; n++) {
      for (const seed of ['a', 'Put the payment in order', 'Match each part']) {
        const order = shuffledOrder(n, seed);
        expect(order).toEqual(shuffledOrder(n, seed));
        expect([...order].sort()).toEqual(Array.from({ length: n }, (_, i) => i));
        expect(order).not.toEqual(Array.from({ length: n }, (_, i) => i));
      }
    }
  });
});

// Made-up content: the widgets are tested apart from any lesson
const order: LessonQuestion = {
  format: 'order',
  question: 'Put the steps in order',
  steps: ['First', 'Second', 'Third'],
  options: [],
  correct: 0,
  explain: 'First comes first.',
};

describe('OrderQuiz (Drag and drop)', () => {
  it('should place a tapped step in the tapped slot, and only allow Check once every slot is full', () => {
    render(<OrderQuiz q={order} answer={undefined} onAnswer={() => {}} />);
    expect(checkButton().disabled).toBe(true);
    fireEvent.click(el('lesson.step', 1));
    expect(el('lesson.step', 1).getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(el('lesson.slot', 0));
    expect(el('lesson.slot', 0).getAttribute('aria-label')).toBe('Slot 1: Second');
    // A placed step leaves the pool
    expect(document.querySelector(guideSelector('lesson.step', '1'))).toBeNull();
  });

  it('should send a filled slot’s step back to the pool when the slot is tapped', () => {
    render(<OrderQuiz q={order} answer={undefined} onAnswer={() => {}} />);
    fireEvent.click(el('lesson.step', 2));
    fireEvent.click(el('lesson.slot', 1));
    fireEvent.click(el('lesson.slot', 1));
    expect(el('lesson.slot', 1).getAttribute('aria-label')).toBe('Slot 2: empty');
    expect(el('lesson.step', 2)).toBeTruthy();
  });

  it('should answer the question’s correct answer when every step is in its slot, and -1 otherwise', () => {
    const right = vi.fn();
    render(<OrderQuiz q={order} answer={undefined} onAnswer={right} />);
    for (const i of [0, 1, 2]) {
      fireEvent.click(el('lesson.step', i));
      fireEvent.click(el('lesson.slot', i));
    }
    fireEvent.click(checkButton());
    expect(right).toHaveBeenCalledWith(0);
    cleanup();

    const wrong = vi.fn();
    render(<OrderQuiz q={order} answer={undefined} onAnswer={wrong} />);
    for (const [step, slot] of [
      [1, 0],
      [0, 1],
      [2, 2],
    ]) {
      fireEvent.click(el('lesson.step', step));
      fireEvent.click(el('lesson.slot', slot));
    }
    fireEvent.click(checkButton());
    expect(wrong).toHaveBeenCalledWith(-1);
  });

  it('should take a dropped step into the slot it is dropped on', () => {
    render(<OrderQuiz q={order} answer={undefined} onAnswer={() => {}} />);
    const data = new Map<string, string>();
    const dataTransfer = {
      setData: (k: string, v: string) => data.set(k, v),
      getData: (k: string) => data.get(k) ?? '',
    };
    fireEvent.dragStart(el('lesson.step', 0), { dataTransfer });
    fireEvent.drop(el('lesson.slot', 2), { dataTransfer });
    expect(el('lesson.slot', 2).getAttribute('aria-label')).toBe('Slot 3: First');
  });

  it('should ignore a drop that carries no step (dragged text or an image)', () => {
    render(<OrderQuiz q={order} answer={undefined} onAnswer={() => {}} />);
    const dataTransfer = { getData: () => '' };
    fireEvent.drop(el('lesson.slot', 2), { dataTransfer });
    expect(el('lesson.slot', 2).getAttribute('aria-label')).toBe('Slot 3: empty');
    expect(el('lesson.step', 0)).toBeTruthy();
  });

  it('should show the right order, unmarked, when a rightly answered question is shown again', () => {
    render(<OrderQuiz q={order} answer={order.correct} onAnswer={() => {}} />);
    expect(el('lesson.slot', 0).getAttribute('aria-label')).toBe('Slot 1: First');
    expect(screen.getByText('The right order:')).toBeTruthy();
    expect(document.querySelector(guideSelector('lesson.check'))).toBeNull();
  });

  it('should never show the right order on a board shown again after a wrong check', () => {
    // Remounted (an article opened over the sheet) with the wrong answer still kept for Try again
    render(<OrderQuiz q={order} answer={-1} onAnswer={() => {}} />);
    expect(el('lesson.slot', 0).getAttribute('aria-label')).toBe('Slot 1: empty');
    expect(screen.queryByText('The right order:')).toBeNull();
    expect(status()).toBe('Not quite. First comes first.');
  });
});

const match: LessonQuestion = {
  format: 'match',
  question: 'Match each word to its meaning',
  pairs: [
    { term: 'Alpha', meaning: 'The first' },
    { term: 'Beta', meaning: 'The second' },
    { term: 'Gamma', meaning: 'The third' },
  ],
  options: [],
  correct: 0,
  explain: 'They go in order.',
};

describe('MatchQuiz (Match boxes)', () => {
  it('should pair a tapped term with the tapped meaning, both showing the pair’s number', () => {
    render(<MatchQuiz q={match} answer={undefined} onAnswer={() => {}} />);
    fireEvent.click(el('lesson.match-term', 0));
    fireEvent.click(el('lesson.match-meaning', 0));
    expect(el('lesson.match-term', 0).getAttribute('aria-label')).toBe('Alpha, pair 1');
    expect(el('lesson.match-meaning', 0).getAttribute('aria-label')).toBe('The first, pair 1');
    expect(el('lesson.match-term', 0).textContent).toContain('①');
  });

  it('should undo a pair when a paired box is tapped, and allow Check only when every term is paired', () => {
    render(<MatchQuiz q={match} answer={undefined} onAnswer={() => {}} />);
    fireEvent.click(el('lesson.match-term', 0));
    fireEvent.click(el('lesson.match-meaning', 1));
    fireEvent.click(el('lesson.match-term', 0));
    expect(el('lesson.match-term', 0).getAttribute('aria-label')).toBe('Alpha');
    expect(checkButton().disabled).toBe(true);
  });

  it('should answer the question’s correct answer when every pair is right, and -1 otherwise', () => {
    const right = vi.fn();
    render(<MatchQuiz q={match} answer={undefined} onAnswer={right} />);
    for (const i of [0, 1, 2]) {
      fireEvent.click(el('lesson.match-term', i));
      fireEvent.click(el('lesson.match-meaning', i));
    }
    fireEvent.click(checkButton());
    expect(right).toHaveBeenCalledWith(0);
    cleanup();

    const wrong = vi.fn();
    render(<MatchQuiz q={match} answer={undefined} onAnswer={wrong} />);
    for (const [t, m] of [
      [0, 1],
      [1, 0],
      [2, 2],
    ]) {
      fireEvent.click(el('lesson.match-term', t));
      fireEvent.click(el('lesson.match-meaning', m));
    }
    fireEvent.click(checkButton());
    expect(wrong).toHaveBeenCalledWith(-1);
  });

  it('should keep the term being picked when a paired term is tapped to undo it', () => {
    render(<MatchQuiz q={match} answer={undefined} onAnswer={() => {}} />);
    fireEvent.click(el('lesson.match-term', 0));
    fireEvent.click(el('lesson.match-meaning', 0)); // Alpha ↔ the first
    fireEvent.click(el('lesson.match-term', 1)); // Beta picked
    fireEvent.click(el('lesson.match-term', 0)); // Alpha unpaired; Beta still picked
    fireEvent.click(el('lesson.match-meaning', 0));
    // Pairs are numbered by their term: Beta's is pair 2
    expect(el('lesson.match-term', 1).getAttribute('aria-label')).toBe('Beta, pair 2');
    expect(el('lesson.match-meaning', 0).getAttribute('aria-label')).toBe('The first, pair 2');
    expect(el('lesson.match-term', 0).getAttribute('aria-label')).toBe('Alpha');
  });

  it('should move a meaning to the new term when it is paired again', () => {
    render(<MatchQuiz q={match} answer={undefined} onAnswer={() => {}} />);
    fireEvent.click(el('lesson.match-term', 0));
    fireEvent.click(el('lesson.match-meaning', 2));
    fireEvent.click(el('lesson.match-term', 1));
    fireEvent.click(el('lesson.match-meaning', 2));
    expect(el('lesson.match-term', 0).getAttribute('aria-label')).toBe('Alpha');
    expect(el('lesson.match-meaning', 2).getAttribute('aria-label')).toBe('The third, pair 2');
  });

  it('should show the right pairs, unmarked, and the result when an answered question is shown again', () => {
    render(<MatchQuiz q={match} answer={0} onAnswer={() => {}} />);
    expect(el('lesson.match-term', 1).getAttribute('aria-label')).toBe('Beta, pair 2');
    expect(screen.getByText('The right pairs:')).toBeTruthy();
    expect(screen.getByRole('status').textContent).toBe('Right. They go in order.');
  });
});

// ─── Try again (owner 2026-11-17): after a wrong check, another go until it's right ──────────

/** A board with the lesson's part played: the answer kept, and cleared by Try again */
function Retrying({ board, q }: { board: 'order' | 'match'; q: LessonQuestion }) {
  const [answer, setAnswer] = useState<number | undefined>(undefined);
  const props = { q, answer, onAnswer: setAnswer, onRetry: () => setAnswer(undefined) };
  return board === 'order' ? <OrderQuiz {...props} /> : <MatchQuiz {...props} />;
}
const retryButton = () => document.querySelector<HTMLButtonElement>(guideSelector('lesson.retry'));

describe('Try again on the boards', () => {
  it('should keep the right Drag and drop steps and empty the rest after a wrong check', () => {
    render(<Retrying board="order" q={order} />);
    for (const [step, slot] of [
      [1, 0],
      [0, 1],
      [2, 2],
    ]) {
      fireEvent.click(el('lesson.step', step));
      fireEvent.click(el('lesson.slot', slot));
    }
    fireEvent.click(checkButton());
    expect(status()).toMatch(/^Not quite\./);
    fireEvent.click(retryButton()!);
    expect(status()).toBeUndefined();
    expect(retryButton()).toBeNull();
    for (const i of [0, 1])
      expect(el('lesson.slot', i).getAttribute('aria-label')).toMatch(/empty$/);
    expect(el('lesson.slot', 2).getAttribute('aria-label')).not.toMatch(/empty$/);
    expect(checkButton().disabled).toBe(true);
    // Right this time: no Try again
    for (const i of [0, 1]) {
      fireEvent.click(el('lesson.step', i));
      fireEvent.click(el('lesson.slot', i));
    }
    fireEvent.click(checkButton());
    expect(status()).toMatch(/^Right\./);
    expect(retryButton()).toBeNull();
  });

  it('should undo every Match boxes pair for another go after a wrong check', () => {
    render(<Retrying board="match" q={match} />);
    for (const [t, m] of [
      [0, 1],
      [1, 0],
      [2, 2],
    ]) {
      fireEvent.click(el('lesson.match-term', t));
      fireEvent.click(el('lesson.match-meaning', m));
    }
    fireEvent.click(checkButton());
    fireEvent.click(retryButton()!);
    expect(status()).toBeUndefined();
    expect(el('lesson.match-term', 0).getAttribute('aria-label')).toBe('Alpha');
    expect(el('lesson.match-meaning', 2).getAttribute('aria-label')).toBe('The third');
    expect(screen.queryByText('The right pairs:')).toBeNull();
  });

  it('should offer no Try again where the surface gives none (a checkpoint)', () => {
    render(<MatchQuiz q={match} answer={-1} onAnswer={() => {}} />);
    expect(status()).toMatch(/^Not quite\./);
    expect(retryButton()).toBeNull();
  });

  it('should never show the right pairs on a board shown again after a wrong check', () => {
    render(<MatchQuiz q={match} answer={-1} onAnswer={() => {}} />);
    expect(screen.queryByText('The right pairs:')).toBeNull();
  });
});

// ─── Pick the right ones (owner 2026-11-18) ──────────────────────────────────

const pick: LessonQuestion = {
  format: 'pick',
  question: 'Pick the two that are fruit.',
  tiles: [
    { label: 'Apple', icon: 'calendar', right: true },
    { label: 'Brick', icon: 'repeat', right: false },
    { label: 'Pear', icon: 'pie', right: true },
    { label: 'Chair', icon: 'lightning', right: false },
  ],
  options: [],
  correct: 0,
  explain: 'Apples and pears are fruit.',
};

describe('PickQuiz (Pick the right ones)', () => {
  it('should allow Check only at exactly the number to pick, and refuse a third tile', () => {
    render(<PickQuiz q={pick} answer={undefined} onAnswer={() => {}} />);
    expect(checkButton().disabled).toBe(true);
    fireEvent.click(el('lesson.pick-tile', 0));
    expect(screen.getByText('Picked 1 of 2')).toBeTruthy();
    expect(checkButton().disabled).toBe(true);
    fireEvent.click(el('lesson.pick-tile', 2));
    expect(checkButton().disabled).toBe(false);
    fireEvent.click(el('lesson.pick-tile', 1));
    expect(el('lesson.pick-tile', 1).getAttribute('aria-pressed')).toBe('false');
    expect(screen.getByText('Picked 2 of 2')).toBeTruthy();
  });

  it('should let a picked tile be tapped again to unpick it', () => {
    render(<PickQuiz q={pick} answer={undefined} onAnswer={() => {}} />);
    fireEvent.click(el('lesson.pick-tile', 0));
    fireEvent.click(el('lesson.pick-tile', 0));
    expect(el('lesson.pick-tile', 0).getAttribute('aria-pressed')).toBe('false');
  });

  it('should answer the correct answer when the picks are the right tiles, and -1 otherwise', () => {
    const onAnswer = vi.fn();
    const { unmount } = render(<PickQuiz q={pick} answer={undefined} onAnswer={onAnswer} />);
    fireEvent.click(el('lesson.pick-tile', 0));
    fireEvent.click(el('lesson.pick-tile', 2));
    fireEvent.click(checkButton());
    expect(onAnswer).toHaveBeenLastCalledWith(0);
    unmount();
    render(<PickQuiz q={pick} answer={undefined} onAnswer={onAnswer} />);
    fireEvent.click(el('lesson.pick-tile', 0));
    fireEvent.click(el('lesson.pick-tile', 1));
    fireEvent.click(checkButton());
    expect(onAnswer).toHaveBeenLastCalledWith(-1);
  });

  it('should mark each pick ✓ or ✕ in words, say "Not quite.", and offer Try again that clears the picks', () => {
    const onRetry = vi.fn();
    function Harness() {
      const [answer, setAnswer] = useState<number | undefined>(undefined);
      return (
        <PickQuiz
          q={pick}
          answer={answer}
          onAnswer={setAnswer}
          onRetry={() => {
            setAnswer(undefined);
            onRetry();
          }}
        />
      );
    }
    render(<Harness />);
    fireEvent.click(el('lesson.pick-tile', 0));
    fireEvent.click(el('lesson.pick-tile', 1));
    fireEvent.click(checkButton());
    expect(status()).toContain('Not quite.');
    expect(status()).toContain('Apples and pears are fruit.');
    expect(el('lesson.pick-tile', 0).getAttribute('aria-label')).toBe('Apple, right');
    expect(el('lesson.pick-tile', 1).getAttribute('aria-label')).toBe('Brick, not quite');
    expect(el('lesson.pick-tile', 0).disabled).toBe(true);
    fireEvent.click(screen.getByText('Try again'));
    expect(onRetry).toHaveBeenCalled();
    expect(el('lesson.pick-tile', 0).getAttribute('aria-pressed')).toBe('false');
    expect(screen.getByText('Picked 0 of 2')).toBeTruthy();
  });

  it('should show the right tiles, unmarked, when a right answer is revisited', () => {
    render(<PickQuiz q={pick} answer={0} onAnswer={() => {}} />);
    expect(screen.getByText('The right ones:')).toBeTruthy();
    expect(el('lesson.pick-tile', 0).getAttribute('aria-pressed')).toBe('true');
    expect(el('lesson.pick-tile', 1).getAttribute('aria-pressed')).toBe('false');
    expect(status()).toContain('Right.');
  });
});
