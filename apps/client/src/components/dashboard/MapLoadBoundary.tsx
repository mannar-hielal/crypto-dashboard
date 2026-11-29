import { Component, type ReactNode } from 'react';

import { useTourStore } from '@/guide/tourStore';

/**
 * How Chromium, Firefox and Safari (and Vite, for a stylesheet) word a lazy file that couldn't be
 * loaded; Safari names the type when a replaced file is answered with the app's HTML page
 */
const LOAD_FAILED =
  /dynamically imported module|importing a module script failed|unable to preload css|mime type/i;

/**
 * Around the learning map a public page loads when first opened. Whatever fails inside it, the page
 * stays and the map closes: without this the whole app would go blank. If it was the map's code that
 * couldn't be fetched (a release replaced the files, or the connection dropped), the page also
 * reloads when online, to pick up the current files. Any other error is left to React's report.
 */
export class MapLoadBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error) {
    useTourStore.getState().closePanel();
    // A reload can't loop: the map starts closed, and only a press opens it
    if (LOAD_FAILED.test(error.message) && navigator.onLine) window.location.reload();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
