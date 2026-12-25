import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { AnswerResult } from '@/guide/AnswerResult';

afterEach(() => {
  cleanup();
  delete (HTMLElement.prototype as Partial<HTMLElement>).scrollIntoView;
});

const scrolled = () => {
  const spy = vi.fn(function (this: HTMLElement) {
    return this.textContent;
  });
  HTMLElement.prototype.scrollIntoView = spy;
  return spy;
};

describe('AnswerResult', () => {
  it('should bring "Try again" into view after a wrong answer, so it clears the footer', () => {
    const spy = scrolled();
    render(<AnswerResult right={false} explain="Because." onRetry={() => {}} />);

    expect(spy).toHaveBeenCalledOnce();
    expect(spy.mock.contexts[0]).toBe(screen.getByRole('button', { name: 'Try again' }));
  });

  it('should bring the Why into view after a right answer', () => {
    const spy = scrolled();
    render(<AnswerResult right explain="Because." />);

    expect(spy.mock.contexts[0]).toBe(screen.getByRole('status'));
  });
});
