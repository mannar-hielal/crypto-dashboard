// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { CHAPTERS } from '@/learn/path';
import { ChapterBadge } from '../ChapterBadge';
import { SYMBOLS } from '../badgeArt';

afterEach(cleanup);

describe('ChapterBadge', () => {
  it('has a different symbol for every chapter of the path', () => {
    expect(SYMBOLS).toHaveLength(CHAPTERS.length);
    expect(new Set(SYMBOLS).size).toBe(SYMBOLS.length);
  });

  it('names the chapter and whether it is earned', () => {
    render(<ChapterBadge chapter={1} earned />);
    render(<ChapterBadge chapter={2} earned={false} />);

    expect(screen.getByRole('img', { name: /^Chapter 1 badge: .+ \(earned\)$/ })).toBeTruthy();
    expect(screen.getByRole('img', { name: /^Chapter 2 badge: .+ \(locked\)$/ })).toBeTruthy();
  });

  it.each([
    [9, 'bronze'],
    [10, 'silver'],
    [18, 'silver'],
    [19, 'gold'],
    [27, 'gold'],
  ])('gives chapter %i a %s rim', (chapter, tier) => {
    render(<ChapterBadge chapter={chapter} earned />);

    expect(screen.getByRole('img').getAttribute('data-tier')).toBe(tier);
  });

  it('draws a locked badge plain, with no pattern', () => {
    const { container } = render(<ChapterBadge chapter={20} earned={false} />);

    expect(screen.getByRole('img').getAttribute('data-tier')).toBe('locked');
    expect(container.querySelector('pattern')).toBeNull();
  });

  it('keeps ids unique between badges, with every reference resolving', () => {
    const { container } = render(
      <>
        <ChapterBadge chapter={1} earned />
        <ChapterBadge chapter={1} earned />
      </>
    );
    const ids = [...container.querySelectorAll('[id]')].map((el) => el.id);
    expect(new Set(ids).size).toBe(ids.length);

    const refs = container.innerHTML.matchAll(/url\(#([^)]+)\)/g);
    for (const [, ref] of refs) expect(ids).toContain(ref);
  });

  it('renders nothing for a chapter that does not exist', () => {
    const { container } = render(<ChapterBadge chapter={28} earned />);

    expect(container.firstChild).toBeNull();
  });
});
