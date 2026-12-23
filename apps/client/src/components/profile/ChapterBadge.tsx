import { createElement, useId } from 'react';
import { CHAPTERS } from '@/learn/path';
import { badge, bg } from '@/lib/tokens';
import { PATTERNS, SHIELD, SYMBOLS } from './badgeArt';

interface ChapterBadgeProps {
  /** Chapter number, 1 to 27. */
  chapter: number;
  /** The chapter's checkpoint is passed. A locked badge is dim and plain. */
  earned: boolean;
  /** Width in px; the height follows the shield's shape. */
  size?: number;
  className?: string;
}

// The face and its layers sit inside the rim
const INNER = 'translate(12 13) scale(.88)';
const RIVETS = [
  [24, 38],
  [176, 38],
  [100, 207],
] as const;

export function ChapterBadge({ chapter, earned, size = 96, className }: ChapterBadgeProps) {
  // useId may hold characters that break a url(#…) reference
  const id = `badge-${useId().replace(/[^\w-]/g, '')}`;
  const symbol = SYMBOLS[chapter - 1];
  if (!symbol) return null;

  const tier = !earned ? 'locked' : chapter <= 9 ? 'bronze' : chapter <= 18 ? 'silver' : 'gold';
  const [rimLight, rimDark] = badge.rim[tier];
  const cycle = (chapter - 1) % PATTERNS.length;
  const face = earned ? badge.faces[cycle] : bg.panel;
  const pattern = PATTERNS[cycle];
  const { light, shade } = badge;
  const title = CHAPTERS.find((c) => c.number === chapter)?.title;
  const label = `Chapter ${chapter} badge${title ? `: ${title}` : ''} (${earned ? 'earned' : 'locked'})`;

  return (
    <svg
      role="img"
      aria-label={label}
      data-tier={tier}
      className={className}
      width={size}
      height={(size * 236) / 200}
      viewBox="0 -4 200 236"
      style={{ overflow: 'visible' }}
    >
      <defs>
        <linearGradient id={`${id}-rim`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={rimLight} />
          <stop offset="1" stopColor={rimDark} />
        </linearGradient>
        {/* Drop shadow, plus a soft glow in the face colour once earned */}
        <filter id={`${id}-drop`} x="-30%" y="-20%" width="160%" height="160%">
          <feDropShadow dx="0" dy="9" stdDeviation="7" floodColor={shade} floodOpacity=".65" />
          <feDropShadow
            dx="0"
            dy="0"
            stdDeviation="9"
            floodColor={earned ? face : shade}
            floodOpacity={earned ? '.45' : '0'}
          />
        </filter>
        <filter id={`${id}-lift`} x="-20%" y="-20%" width="140%" height="160%">
          <feDropShadow dx="0" dy="22" stdDeviation="12" floodColor={shade} floodOpacity=".45" />
        </filter>
        <radialGradient id={`${id}-shine`} cx=".5" cy=".42" r=".6">
          <stop offset="0" stopColor={light} stopOpacity={earned ? '.38' : '0'} />
          <stop offset="1" stopColor={light} stopOpacity="0" />
        </radialGradient>
        {earned && (
          <pattern
            id={`${id}-pattern`}
            width={pattern.size}
            height={pattern.size}
            patternUnits="userSpaceOnUse"
          >
            <g fill={light} stroke={light}>
              {pattern.shapes.map(([tag, props], i) => createElement(tag, { ...props, key: i }))}
            </g>
          </pattern>
        )}
        <clipPath id={`${id}-face`}>
          <path d={SHIELD} transform={INNER} />
        </clipPath>
      </defs>

      {/* Rim: a darker copy below gives it thickness */}
      <g filter={`url(#${id}-drop)`}>
        <path d={SHIELD} fill={rimDark} transform="translate(0 6)" />
        <path d={SHIELD} fill={`url(#${id}-rim)`} />
      </g>
      <path
        d={SHIELD}
        fill="none"
        stroke={light}
        strokeOpacity={earned ? '.55' : '.12'}
        strokeWidth="2.5"
        transform="translate(3 3.5) scale(.97)"
      />

      {/* Face */}
      <path d={SHIELD} fill={face} transform={INNER} />
      {earned && <path d={SHIELD} fill={`url(#${id}-pattern)`} opacity=".22" transform={INNER} />}
      <path d={SHIELD} fill={`url(#${id}-shine)`} transform={INNER} />
      {/* Centre ridge (left lit, right shaded) and the sheen across the top */}
      <g clipPath={`url(#${id}-face)`}>
        <rect width="100" height="222" fill={light} opacity={earned ? '.13' : '.05'} />
        <rect x="100" width="100" height="222" fill={shade} opacity=".2" />
        <path
          d="M0 0 H200 V70 C150 96 60 92 0 120 Z"
          fill={light}
          opacity={earned ? '.12' : '.03'}
        />
      </g>
      <path d={SHIELD} fill="none" stroke={rimDark} strokeWidth="3.5" transform={INNER} />
      <path
        d={SHIELD}
        fill="none"
        stroke={light}
        strokeOpacity={earned ? '.45' : '.1'}
        strokeWidth="1.5"
        transform="translate(16 18) scale(.84)"
      />

      {RIVETS.map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r="4.2" fill={rimDark} />
          <circle cx={x - 1} cy={y - 1} r="2.4" fill={light} opacity={earned ? '.8' : '.25'} />
        </g>
      ))}

      <g transform="translate(54 62) scale(.18)" opacity={earned ? '1' : '.35'}>
        <path d={symbol} fill={light} filter={`url(#${id}-lift)`} />
      </g>
    </svg>
  );
}
