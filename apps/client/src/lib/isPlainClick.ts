import type { MouseEvent } from 'react';

/** A press that follows a link here, not one that opens it in a new tab or window */
export const isPlainClick = (e: MouseEvent) =>
  e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
