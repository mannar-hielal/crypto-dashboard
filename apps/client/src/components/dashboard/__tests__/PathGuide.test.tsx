import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PathGuide } from '../PathGuide';

describe('PathGuide', () => {
  it('should show a guide close up, head and shoulders, with a wave, a point and the glasses', () => {
    const { container } = render(<PathGuide />);
    const svg = container.querySelector('svg')!;
    // 40 of the figure's 92 units high: the legs and the wick below stay out of view
    expect(svg.getAttribute('viewBox')).toMatch(/^10 (18|10) 58 40$/);
    expect(svg.querySelector('[data-pose="greet"]')).not.toBeNull();
    expect(svg.querySelector('[data-glasses]')).not.toBeNull();
    for (const name of ['greetWave', 'greetPoint', 'greetAdjust'])
      expect(svg.querySelector(`[class*="${name}"]`), name).not.toBeNull();
  });
});
