import { Component, type ReactNode } from 'react';

import { useTourStore } from '@/guide/tourStore';

/**
 * Around the learning map a public page loads when first opened. If its code can't be fetched (a
 * release replaced the files, or the connection dropped), the page stays: the map closes, and online
 * the page reloads to pick up the current files. Without this the whole app would go blank.
 */
export class MapLoadBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    useTourStore.getState().closePanel();
    // A reload can't loop: the map starts closed
    if (navigator.onLine) window.location.reload();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
