import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

import { MapLoadBoundary } from '@/components/dashboard/MapLoadBoundary';
import { useTourStore } from '@/guide/tourStore';

/** As React.lazy does when the map's file can't be fetched */
function Broken(): never {
  throw new TypeError('Failed to fetch dynamically imported module');
}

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

  const renderBroken = () =>
    render(
      <>
        <p>the page</p>
        <MapLoadBoundary>
          <Broken />
        </MapLoadBoundary>
      </>
    );

  it('should keep the page, close the map and reload when its code cannot be fetched', () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true);
    renderBroken();
    expect(screen.getByText('the page')).toBeTruthy();
    expect(useTourStore.getState().panelOpen).toBe(false);
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('should only close the map while offline', () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    renderBroken();
    expect(screen.getByText('the page')).toBeTruthy();
    expect(useTourStore.getState().panelOpen).toBe(false);
    expect(reload).not.toHaveBeenCalled();
  });
});
