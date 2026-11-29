import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router';
import { ArrowUpRight } from 'lucide-react';

import { TipCafeArt } from '@/components/TipCafeArt';
import { guide } from '@/lib/guideAnchors';
import { TIP, tipButtonLabel, tipPrice, tipUrl, type TipChoiceId } from '@/lib/tipContent';
import shared from '@/components/landing/landing.module.css';
import styles from './TipSection.module.css';

/** What a visitor does to move the page themself */
const TAKE_OVER = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;

/**
 * The voluntary tip on the About page, as a little café (owner 2026-11-29): pick from the menu, and
 * the picture and the PayPal.Me link follow. A plain link: no script and no widget, so nothing
 * reaches PayPal unless the visitor opens it.
 */
export function TipSection() {
  const { hash, key } = useLocation();
  const card = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const [picked, setPicked] = useState<TipChoiceId>(TIP.defaultChoice);
  const choice = TIP.choices.find((c) => c.id === picked) ?? TIP.choices[0];
  const label = tipButtonLabel(choice);
  // Safari draws no :focus-visible on the radio the arrow keys move to, so the keys are noted here
  const [byKeys, setByKeys] = useState(false);

  // The footer's "Buy me a coffee" lands here. The router does not scroll to a #fragment itself,
  // and a reader who came from the bottom of another page would stay far below. `key` changes on
  // every click, so a second click on this page scrolls again. The whole card is scrolled to (on a
  // phone the picture sits above the heading); the heading takes the focus
  useEffect(() => {
    if (hash !== `#${TIP.anchorId}`) return;
    const land = () => card.current?.scrollIntoView?.({ block: 'start' });
    land();
    title.current?.focus({ preventScroll: true });

    // The handwriting of the notes above may still be loading, and would push the card away where
    // the browser holds no scroll position (Safari): land again once it's in, unless the visitor
    // has taken over
    if (document.fonts?.status !== 'loading') return;
    let theirs = false;
    const takeOver = () => {
      theirs = true;
    };
    TAKE_OVER.forEach((type) => window.addEventListener(type, takeOver, { passive: true }));
    void document.fonts.ready.then(() => {
      if (!theirs) land();
    });
    return () => {
      theirs = true;
      TAKE_OVER.forEach((type) => window.removeEventListener(type, takeOver));
    };
  }, [hash, key]);

  return (
    <section className={shared.section} aria-labelledby={TIP.anchorId}>
      <div ref={card} className={styles.card}>
        <TipCafeArt pick={picked} />
        <div className={styles.words}>
          <h2
            ref={title}
            id={TIP.anchorId}
            tabIndex={-1}
            className={`${shared.title} ${styles.title}`}
          >
            {TIP.title}
          </h2>
          <fieldset
            className={styles.menu}
            data-keys={byKeys || undefined}
            onKeyDown={() => setByKeys(true)}
            onPointerDown={() => setByKeys(false)}
          >
            <legend className={styles.legend}>{TIP.legend}</legend>
            {TIP.choices.map((c) => (
              <label key={c.id} className={styles.chip}>
                <input
                  type="radio"
                  name="tip-choice"
                  className={styles.radio}
                  value={c.id}
                  checked={picked === c.id}
                  onChange={() => setPicked(c.id)}
                />
                <span className={styles.name}>{c.name}</span>
                <span className={styles.price}>{tipPrice(c)}</span>
              </label>
            ))}
          </fieldset>
          <a
            href={tipUrl(choice)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${label} (opens in a new tab)`}
            className={`${shared.ctaPrimary} ${styles.link}`}
            {...guide('about.tip')}
          >
            {label}
            <ArrowUpRight size={18} aria-hidden="true" />
          </a>
          <p className={styles.note}>{TIP.text}</p>
        </div>
      </div>
    </section>
  );
}
