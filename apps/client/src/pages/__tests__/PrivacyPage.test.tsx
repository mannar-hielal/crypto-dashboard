import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router';

vi.mock('@/components/SeoHead', () => ({ SeoHead: () => null }));
vi.mock('@/components/Footer', () => ({ Footer: () => null }));

import { PrivacyPage } from '@/pages/PrivacyPage';

describe('PrivacyPage', () => {
  afterEach(cleanup);

  it('should say what happens to lesson feedback and how long it is kept', () => {
    render(
      <MemoryRouter>
        <PrivacyPage />
      </MemoryRouter>
    );
    const row = screen.getByText('Lesson feedback (only if you send it)').closest('tr');
    expect(row?.textContent).toContain('your username and e-mail address');
    expect(row?.textContent).toContain('Deleted after 180 days or with your account');
    expect(row?.textContent).toContain('Export My Data');
  });
});
