/**
 * Where a lesson chart's marker labels go on a narrow chart. The library centres a label on its
 * candle and never looks at the others, so two close days print over each other and a label on the
 * first or last days is cut off. Pure arithmetic on the chart's own geometry: the slots to leave at
 * each end, how many steps each label moves away from its candle, and the room those steps need.
 */

/** A marker as the layout sees it: the candle it sits on, its side, its words */
export interface PlacedMarker {
  index: number;
  side: 'above' | 'below';
  text: string;
  /** The candle's high (a label above) or low (below) */
  price: number;
}

export interface MarkerLayoutInput {
  markers: PlacedMarker[];
  /** Candles the scale holds, shown or still to come */
  bars: number;
  /** The plot, without the price scale and the time axis, in pixels */
  plotWidth: number;
  plotHeight: number;
  leftRoom: number;
  rightRoom: number;
  minPrice: number;
  maxPrice: number;
}

export interface MarkerLayout {
  leftRoom: number;
  rightRoom: number;
  /** Per marker, in the order given: 0 sits at the candle */
  steps: number[];
  /** The price scale's margins, as shares of the plot */
  top: number;
  bottom: number;
}

/** About one character of the chart's 12 px label font */
export const CHAR_WIDTH = 6.6;
/** Spare pixels past a label at either end: the axis width and the font are estimates */
const EDGE_PAD = 8;
/** One label with its arrow, and so one step away from the candle */
export const STEP_HEIGHT = 24;
/** The margin every lesson chart has without labels to fit */
export const BASE_MARGIN = 0.2;
const MAX_MARGIN = 0.36;
/** One step is all the plot has room for */
const MAX_STEPS = 1;

export function layoutMarkers(input: MarkerLayoutInput): MarkerLayout {
  const { markers, bars, plotWidth, plotHeight, minPrice, maxPrice } = input;
  let { leftRoom, rightRoom } = input;
  const steps = markers.map(() => 0);
  const plain = { leftRoom, rightRoom, steps, top: BASE_MARGIN, bottom: BASE_MARGIN };
  if (plotWidth <= 0 || plotHeight <= 0 || bars === 0 || markers.length === 0) return plain;

  const half = (m: PlacedMarker) => (m.text.length * CHAR_WIDTH) / 2;
  const slot = () => plotWidth / (bars + leftRoom + rightRoom);
  // Widening one end squeezes every candle, so settle in a few passes
  for (let pass = 0; pass < 4; pass++) {
    for (const m of markers) {
      const width = slot();
      // A label wider than the plot can't be helped by more slots
      const need = half(m) + EDGE_PAD;
      if (need * 2 >= plotWidth) continue;
      const short = (need - (m.index + leftRoom + 0.5) * width) / width;
      if (short > 0) leftRoom += Math.ceil(short);
      const over = (need - (bars - 1 - m.index + rightRoom + 0.5) * slot()) / slot();
      if (over > 0) rightRoom += Math.ceil(over);
    }
  }

  const x = (m: PlacedMarker) => (m.index + leftRoom + 0.5) * slot();
  const span = maxPrice - minPrice || 1;
  const usable = plotHeight * (1 - 2 * BASE_MARGIN);
  const y = (price: number) => plotHeight * BASE_MARGIN + ((maxPrice - price) / span) * usable;
  const taken: { left: number; right: number; top: number; bottom: number }[] = [];
  const order = markers.map((_, i) => i).sort((a, b) => markers[a].index - markers[b].index);
  for (const i of order) {
    const m = markers[i];
    const away = m.side === 'above' ? -1 : 1;
    const boxAt = (step: number) => {
      const near = y(m.price) + away * step * STEP_HEIGHT;
      const far = near + away * STEP_HEIGHT;
      return {
        // A couple of pixels of touching is not printing over each other
        left: x(m) - half(m) + 2,
        right: x(m) + half(m) - 2,
        top: Math.min(near, far) + 4,
        bottom: Math.max(near, far) - 4,
      };
    };
    const clashes = (b: ReturnType<typeof boxAt>) =>
      taken.some(
        (t) => b.left < t.right && b.right > t.left && b.top < t.bottom && b.bottom > t.top
      );
    // With no free step it stays at its candle, never pushed off the chart
    for (let step = 0; step <= MAX_STEPS; step++) {
      if (clashes(boxAt(step))) continue;
      steps[i] = step;
      break;
    }
    taken.push(boxAt(steps[i]));
  }

  const margin = (side: PlacedMarker['side']) => {
    const most = Math.max(0, ...markers.map((m, i) => (m.side === side ? steps[i] : 0)));
    return most === 0
      ? BASE_MARGIN
      : Math.min(MAX_MARGIN, BASE_MARGIN + (most * STEP_HEIGHT) / plotHeight);
  };
  return { leftRoom, rightRoom, steps, top: margin('above'), bottom: margin('below') };
}
