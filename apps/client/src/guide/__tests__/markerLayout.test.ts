import { describe, expect, it } from 'vitest';
import { BASE_MARGIN, CHAR_WIDTH, layoutMarkers, type MarkerLayoutInput } from '../markerLayout';

const input = (over: Partial<MarkerLayoutInput>): MarkerLayoutInput => ({
  markers: [],
  bars: 30,
  plotWidth: 300,
  plotHeight: 134,
  leftRoom: 4,
  rightRoom: 12,
  minPrice: 100,
  maxPrice: 200,
  ...over,
});

describe('layoutMarkers', () => {
  it('should move the later label a step away when two on one side would print over each other', () => {
    const at = (index: number) => ({
      index,
      side: 'above' as const,
      text: 'Close 28,064.09',
      price: 150,
    });
    const out = layoutMarkers(input({ markers: [at(20), at(21)] }));

    expect(out.steps).toEqual([0, 1]);
    expect(out.top).toBeGreaterThan(BASE_MARGIN);
    expect(out.bottom).toBe(BASE_MARGIN);
  });

  it('should leave labels that are apart where they are', () => {
    const out = layoutMarkers(
      input({
        markers: [
          { index: 4, side: 'above', text: 'Buy', price: 150 },
          { index: 25, side: 'above', text: 'Sell', price: 150 },
          { index: 4, side: 'below', text: 'Low', price: 110 },
        ],
      })
    );

    expect(out.steps).toEqual([0, 0, 0]);
    expect(out.top).toBe(BASE_MARGIN);
  });

  it('should leave more slots at the start when a label would be cut off there', () => {
    const text = 'Low 66,830.44';
    const out = layoutMarkers(
      input({ markers: [{ index: 0, side: 'below', text, price: 100 }], leftRoom: 0 })
    );
    const slot = 300 / (30 + out.leftRoom + out.rightRoom);

    expect((out.leftRoom + 0.5) * slot).toBeGreaterThanOrEqual((text.length * CHAR_WIDTH) / 2);
  });

  it('should change nothing before the chart has a size', () => {
    const out = layoutMarkers(
      input({ markers: [{ index: 0, side: 'below', text: 'Low', price: 100 }], plotWidth: 0 })
    );

    expect(out).toEqual({ leftRoom: 4, rightRoom: 12, steps: [0], top: 0.2, bottom: 0.2 });
  });
});
