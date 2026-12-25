import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { MathBreakdownView } from '@/guide/GuideSays';

afterEach(cleanup);

describe('MathBreakdownView', () => {
  it('should show two steps that share a label, without a duplicate key', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const step = { label: 'Add them', sum: '1 + 1 = 2' };

    const { container } = render(
      <MathBreakdownView math={{ who: 'tick', steps: [step, step], answer: 'Two.' }} />
    );

    expect(container.querySelectorAll('li')).toHaveLength(2);
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
  });
});
