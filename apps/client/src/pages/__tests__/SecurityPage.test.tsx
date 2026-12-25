import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { SecurityPage } from '@/pages/SecurityPage';

afterEach(cleanup);

describe('SecurityPage', () => {
  it('should state the cookie the server really sets and claim no XSS defence for SameSite', () => {
    const { container } = render(
      <MemoryRouter>
        <SecurityPage />
      </MemoryRouter>
    );
    const text = container.textContent;

    expect(text).toContain('SameSite=None');
    expect(text).not.toContain('SameSite=Strict');
    expect(text).not.toContain('XSS');
  });
});
