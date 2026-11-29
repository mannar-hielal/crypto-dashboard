import { useId } from 'react';

import type { TipChoiceId } from '@/lib/tipContent';
import styles from './TipCafeArt.module.css';

const SCALLOPS = [0, 1, 2, 3, 4, 5] as const;

/**
 * The café counter beside the tip menu (owner 2026-11-29): an awning and a smiling mug, with a
 * croissant or a heart for the picked choice. Decorative, since the menu says what is picked.
 * The brand gradient on the awning and the mug is the owner's pick from the mockups (2026-11-29), an
 * exception to keeping it for primary actions (design.md): the drawing is part of the tip's action.
 */
export function TipCafeArt({ pick }: { pick: TipChoiceId }) {
  const gradientId = useId();
  const fill = `url(#${gradientId})`;

  return (
    <svg
      className={styles.art}
      viewBox="0 0 360 230"
      aria-hidden="true"
      focusable="false"
      data-pick={pick}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" className={styles.gradFrom} />
          <stop offset="1" className={styles.gradTo} />
        </linearGradient>
      </defs>

      {/* awning */}
      <path d="M40 8 H320 L330 34 H30 Z" fill={fill} />
      {SCALLOPS.map((i) => (
        <path
          key={i}
          d={`M${30 + i * 50} 34 a25 14 0 0 0 50 0 Z`}
          className={i % 2 === 0 ? styles.white : undefined}
          fill={i % 2 === 0 ? undefined : fill}
        />
      ))}

      {/* counter */}
      <rect x="22" y="192" width="316" height="20" rx="10" className={styles.counter} />

      {/* mug */}
      <g transform="translate(190 80)">
        <path d="M96 40 C128 34 130 86 92 84" className={styles.handle} stroke={fill} />
        <path d="M8 24 H100 V76 C100 102 80 114 54 114 C28 114 8 102 8 76 Z" fill={fill} />
        <ellipse cx="54" cy="24" rx="46" ry="11" className={styles.white} />
        <ellipse cx="54" cy="25" rx="39" ry="7.5" className={styles.coffee} />
        <circle cx="39" cy="66" r="5" className={styles.white} />
        <circle cx="71" cy="66" r="5" className={styles.white} />
        <path d="M46 78 Q55 88 64 78" className={styles.mugSmile} />
        <circle cx="27" cy="78" r="6" className={styles.blush} />
        <circle cx="83" cy="78" r="6" className={styles.blush} />
      </g>
      {/* A new key on each choice, so the steam rises again */}
      <g key={pick}>
        <path d="M232 94 C220 82 244 76 232 62" className={styles.steam} />
        <path d="M258 94 C246 82 270 76 258 62" className={styles.steam} />
      </g>

      {pick === 'combo' && (
        <g transform="translate(32 112)" className={styles.croissant} data-part="croissant">
          <ellipse cx="18" cy="66" rx="19" ry="10" transform="rotate(38 18 66)" />
          <ellipse cx="142" cy="66" rx="19" ry="10" transform="rotate(-38 142 66)" />
          <ellipse cx="40" cy="49" rx="27" ry="22" transform="rotate(28 40 49)" />
          <ellipse cx="120" cy="49" rx="27" ry="22" transform="rotate(-28 120 49)" />
          <ellipse cx="80" cy="42" rx="34" ry="31" />
          <path
            d="M62 22 Q80 12 98 22 M30 38 Q38 31 49 32 M111 32 Q122 31 130 38"
            className={styles.shine}
          />
          <circle cx="69" cy="42" r="3.8" className={styles.eye} />
          <circle cx="91" cy="42" r="3.8" className={styles.eye} />
          <path d="M73 52 Q80 59 87 52" className={styles.smile} />
        </g>
      )}

      {pick === 'own' && (
        <path
          transform="translate(112 142) scale(3.4)"
          d="M0 6 C-14 -4 -8 -16 0 -8 C8 -16 14 -4 0 6 Z"
          className={styles.heart}
          data-part="heart"
        />
      )}
    </svg>
  );
}
