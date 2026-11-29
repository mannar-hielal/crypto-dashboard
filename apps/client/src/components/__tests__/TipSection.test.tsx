import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Link, MemoryRouter } from 'react-router';

import { TipSection } from '@/components/TipSection';
import { TIP } from '@/lib/tipContent';

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <TipSection />
      <Link to={TIP.footerTo}>again</Link>
    </MemoryRouter>
  );
}

describe('TipSection (owner 2026-11-29)', () => {
  afterEach(() => {
    cleanup();
    delete (HTMLElement.prototype as Partial<HTMLElement>).scrollIntoView;
    delete (document as { fonts?: unknown }).fonts;
  });

  /** jsdom has no font loading: a stand-in that is still loading until `done` is called */
  function loadingFonts() {
    let done = () => {};
    const ready = new Promise<void>((resolve) => {
      done = resolve;
    });
    Object.defineProperty(document, 'fonts', {
      configurable: true,
      value: { status: 'loading', ready },
    });
    return () =>
      act(async () => {
        done();
        await ready;
      });
  }

  const payLink = (label: string) =>
    screen.getByRole('link', { name: `${label} (opens in a new tab)` });
  const radio = (name: RegExp) => screen.getByRole('radio', { name }) as HTMLInputElement;
  const part = (c: HTMLElement, name: string) => c.querySelector(`[data-part="${name}"]`);

  it('should start on coffee with a croissant, at 12 CHF', () => {
    const { container } = renderAt('/about');
    expect(screen.getByRole('group', { name: TIP.legend })).toBeTruthy();
    expect(screen.getAllByRole('radio')).toHaveLength(3);
    expect(radio(/Croissant.*12 CHF/).checked).toBe(true);
    expect(payLink('Tip 12 CHF with PayPal').getAttribute('href')).toBe(
      'https://paypal.me/mannarhielal/12CHF'
    );
    expect(part(container, 'croissant')).not.toBeNull();
    expect(part(container, 'heart')).toBeNull();
  });

  it('should change the link and the picture with the choice (owner 2026-11-29)', () => {
    const { container } = renderAt('/about');

    fireEvent.click(radio(/^Coffee.*7 CHF/));
    expect(payLink('Tip 7 CHF with PayPal').getAttribute('href')).toBe(
      'https://paypal.me/mannarhielal/7CHF'
    );
    expect(part(container, 'croissant')).toBeNull();
    expect(part(container, 'heart')).toBeNull();

    // No amount in the address: the visitor types it on PayPal
    fireEvent.click(radio(/Surprise me.*you choose/));
    expect(payLink('Choose the amount on PayPal').getAttribute('href')).toBe(
      'https://paypal.me/mannarhielal'
    );
    expect(part(container, 'heart')).not.toBeNull();
    expect(part(container, 'croissant')).toBeNull();
  });

  it('should mark the menu as keyboard driven for Safari’s focus ring, until a pointer is used', () => {
    renderAt('/about');
    const menu = screen.getByRole('group', { name: TIP.legend });
    expect(menu.hasAttribute('data-keys')).toBe(false);
    fireEvent.keyDown(radio(/Croissant/), { key: 'ArrowRight' });
    expect(menu.hasAttribute('data-keys')).toBe(true);
    fireEvent.pointerDown(radio(/Surprise me/));
    expect(menu.hasAttribute('data-keys')).toBe(false);
  });

  it('should open PayPal in a new tab, without passing the referrer', () => {
    renderAt('/about');
    const link = payLink('Tip 12 CHF with PayPal');
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
  });

  it('should say the tip is voluntary, one-time and sells nothing', () => {
    renderAt('/about');
    expect(screen.getByRole('heading', { level: 2, name: TIP.title })).toBeTruthy();
    expect(screen.getByText(TIP.text)).toBeTruthy();
    expect(TIP.text).toMatch(/voluntary, one-time.*Nothing is sold.*stays free/);
  });

  it('should not move the page without the #fragment', () => {
    const scroll = vi.fn();
    HTMLElement.prototype.scrollIntoView = scroll;
    renderAt('/about');
    expect(scroll).not.toHaveBeenCalled();
  });

  it('should scroll to and focus its heading for the footer link, again on a second click', () => {
    const scroll = vi.fn();
    HTMLElement.prototype.scrollIntoView = scroll;
    renderAt(TIP.footerTo);
    const heading = screen.getByRole('heading', { level: 2, name: TIP.title });
    expect(scroll).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(heading);
    fireEvent.click(screen.getByRole('link', { name: 'again' }));
    expect(scroll).toHaveBeenCalledTimes(2);
  });

  it('should land again once the fonts above are in, unless the visitor has moved', async () => {
    const scroll = vi.fn();
    HTMLElement.prototype.scrollIntoView = scroll;

    let loaded = loadingFonts();
    renderAt(TIP.footerTo);
    expect(scroll).toHaveBeenCalledTimes(1);
    await loaded();
    expect(scroll).toHaveBeenCalledTimes(2);

    cleanup();
    scroll.mockClear();
    loaded = loadingFonts();
    renderAt(TIP.footerTo);
    fireEvent.wheel(window);
    await loaded();
    expect(scroll).toHaveBeenCalledTimes(1);
  });
});
