// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Toggle } from '../Toggle';

afterEach(cleanup);

const knob = () => screen.getByRole('switch').firstElementChild as HTMLElement;

describe('Toggle', () => {
  it('should sit its knob on the left when off', () => {
    render(<Toggle checked={false} onChange={vi.fn()} />);
    expect(knob().style.left).toBe('2px');
    expect(knob().style.transform).toBe('translateX(0px)');
  });

  it('should move its knob to the right when on', () => {
    render(<Toggle checked onChange={vi.fn()} />);
    expect(knob().style.transform).toBe('translateX(12px)');
  });
});
