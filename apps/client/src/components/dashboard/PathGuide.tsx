/**
 * The guide who always sits beside the learning-path icon, so the path is easy to find (owner
 * 2026-12-23), seen close up, head and shoulders (2026-12-24): in glasses, they wave, point at the
 * icon, then push the glasses up. Pulin and Berwyn take turns, one visit each. Decoration only: the
 * button around it carries the name.
 */
import { GuideFigure } from '@/guide/art/Guide';
import type { Speaker } from '@/guide/lessons';

const KEY = 'cd-path-guide';

/** Whoever didn't greet on the last visit. Storage can be blocked: Pulin then */
function nextGuide(): Speaker {
  try {
    const who: Speaker = localStorage.getItem(KEY) === 'tick' ? 'tock' : 'tick';
    localStorage.setItem(KEY, who);
    return who;
  } catch {
    return 'tick';
  }
}

// Once a page load: every bar shows the same one, and a remount doesn't swap them
let thisVisit: Speaker | null = null;

export function PathGuide() {
  thisVisit ??= nextGuide();
  return (
    <GuideFigure who={thisVisit} mood="smile" pose="greet" glasses closeUp className="h-8 w-12" />
  );
}
