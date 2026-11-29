import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

import { MapLoadBoundary } from '@/components/dashboard/MapLoadBoundary';
import { useTourStore } from '@/guide/tourStore';

/** As React.lazy does when the map's file can't be fetched, or a bug inside the map */
function Broken({ message }: { message: string }): never {
  throw new TypeError(message);
}

const FETCH_FAILURES = [
  'Failed to fetch dynamically imported module: https://example.test/assets/PathDrawer.js',
  'error loading dynamically imported module',
  'Importing a module script failed.',
  'Unable to preload CSS for /assets/PathDrawer.css',
  "'text/html' is not a valid JavaScript MIME type.",
];

describe('MapLoadBoundary', () => {
  const reload = vi.fn();

  beforeEach(() => {
    reload.mockClear();
    vi.stubGlobal('location', { ...window.location, reload });
    // React reports the caught error itself; kept out of the test's output
    vi.spyOn(console, 'error').mockImplementation(() => {});
    useTourStore.setState({ panelOpen: true });
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  const renderBroken = (message = FETCH_FAILURES[0]) =>
    render(
      <>
        <p>the page</p>
        <MapLoadBoundary>
          <Broken message={message} />
        </MapLoadBoundary>
      </>
    );

  it.each(FETCH_FAILURES)(
    'should keep the page, close the map and reload when its code cannot be fetched: %s',
    (message) => {
      vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true);
      renderBroken(message);
      expect(screen.getByText('the page')).toBeTruthy();
      expect(useTourStore.getState().panelOpen).toBe(false);
      expect(reload).toHaveBeenCalledTimes(1);
    }
  );

  it('should close the map without a reload for any other error inside it', () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true);
    renderBroken("Cannot read properties of undefined (reading 'nodes')");
    expect(screen.getByText('the page')).toBeTruthy();
    expect(useTourStore.getState().panelOpen).toBe(false);
    expect(reload).not.toHaveBeenCalled();
    // Not swallowed: React reports what the boundary caught
    expect(console.error).toHaveBeenCalled();
  });

  it('should only close the map while offline', () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    renderBroken();
    expect(screen.getByText('the page')).toBeTruthy();
    expect(useTourStore.getState().panelOpen).toBe(false);
    expect(reload).not.toHaveBeenCalled();
  });
});
