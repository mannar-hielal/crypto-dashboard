import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';

import { PromiseNotes } from '@/components/PromiseNotes';
import { ABOUT } from '@/lib/aboutContent';

type Report = (
  entries: Array<{ target: Element; isIntersecting: boolean; intersectionRatio: number }>
) => void;

const seen = (target: Element, intersectionRatio = 0.4) => ({
  target,
  isIntersecting: intersectionRatio > 0,
  intersectionRatio,
});

function fakeObserver() {
  const fake = { report: (() => {}) as Report, unobserve: vi.fn(), disconnect: vi.fn() };
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(report: Report) {
        fake.report = report;
      }
      observe() {}
      unobserve = fake.unobserve;
      disconnect = fake.disconnect;
    }
  );
  return fake;
}

const notes = (c: HTMLElement) => [...c.querySelectorAll<HTMLElement>('[data-note]')];
const ink = (c: HTMLElement) => notes(c).map((n) => n.getAttribute('data-ink'));

describe('PromiseNotes (owner 2026-11-29)', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('should show four promises with two ticked lines each', () => {
    const { container } = render(<PromiseNotes />);
    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual(
      ABOUT.beliefs.map((b) => b.title)
    );
    for (const line of ABOUT.beliefs.flatMap((b) => b.lines))
      expect(screen.getByText(line)).toBeTruthy();
    expect(container.querySelectorAll('svg[aria-hidden="true"]')).toHaveLength(8);
  });

  it('should leave the notes written where nothing can tell when they are seen', () => {
    vi.stubGlobal('IntersectionObserver', undefined);
    const { container } = render(<PromiseNotes />);
    expect(ink(container)).toEqual([null, null, null, null]);
  });

  it('should write each note once as it comes into view, in turn within a group', () => {
    const fake = fakeObserver();
    const { container, unmount } = render(<PromiseNotes />);
    const [a, b, c] = notes(container);
    expect(ink(container)).toEqual(['waiting', 'waiting', 'waiting', 'waiting']);

    act(() => fake.report([seen(a, 1), seen(b), seen(c, 0)]));
    expect(ink(container)).toEqual(['0', '1', 'waiting', 'waiting']);
    expect(fake.unobserve).toHaveBeenCalledTimes(2);

    // A note seen later starts at once
    act(() => fake.report([seen(c)]));
    expect(ink(container)).toEqual(['0', '1', '0', 'waiting']);

    unmount();
    expect(fake.disconnect).toHaveBeenCalled();
  });

  it('should wait while only a sliver of a note is on screen', () => {
    const fake = fakeObserver();
    const { container } = render(<PromiseNotes />);
    const [a] = notes(container);
    // A browser's first report calls any overlap intersecting
    act(() => fake.report([seen(a, 0.05)]));
    expect(ink(container)).toEqual(['waiting', 'waiting', 'waiting', 'waiting']);
    expect(fake.unobserve).not.toHaveBeenCalled();
  });
});
