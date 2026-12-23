import { LEAGUE_NAMES, type League } from '@crypto-dashboard/sdk';
import { badge } from '@/lib/tokens';
import { SHIELD } from './badgeArt';

/** A league's shield: the badge shield in the league's colour, with its number of pips */
export function LeagueShield({ league, size = 56 }: { league: League; size?: number }) {
  const face = badge.faces[league];
  return (
    <svg
      role="img"
      aria-label={`${LEAGUE_NAMES[league]} league`}
      width={size}
      height={(size * 224) / 200}
      viewBox="0 0 200 224"
    >
      <path d={SHIELD} fill={badge.rim.gold[1]} />
      <path d={SHIELD} fill={face} transform="translate(12 13) scale(.88)" />
      <path d={SHIELD} fill={badge.light} opacity=".14" transform="translate(30 34) scale(.7)" />
      {Array.from({ length: league + 1 }, (_, i) => (
        <circle key={i} cx={100 + (i - league / 2) * 30} cy="108" r="11" fill={badge.light} />
      ))}
    </svg>
  );
}
