/**
 * The lessons' pictures (owner 2026-10-22: our own colours and candles, never traced from an
 * inspiration; 2026-10-24: Phosphor duotone icons, the real BTC mark, a dotted world map, and Tick or
 * Tock standing in every scene, presenting it). Most are decorative: the card's text carries the
 * meaning. Since 2026-11-17 some tell most of their card (`ART_LABELS`, lessons.ts, says what).
 *
 * Every scene is drawn in a 320 × 160 box and leaves its bottom-left corner (x < 74, y > 56) free
 * for the presenting guide.
 */

import { useId, useLayoutEffect, useRef, useState, type JSX } from 'react';
import {
  ArrowUUpLeft,
  ArrowsClockwise,
  ArrowsVertical,
  BellRinging,
  CalendarBlank,
  ArrowsLeftRight,
  Bank,
  Browser,
  Bus,
  Camera,
  Certificate,
  ChartLine,
  ChartLineUp,
  ChartPieSlice,
  Clock,
  Cloud,
  Code,
  Coins,
  Compass,
  CreditCard,
  CursorClick,
  Cube,
  Detective,
  DeviceMobile,
  EnvelopeSimple,
  Eye,
  Fire,
  GameController,
  Gear,
  HandPalm,
  Hammer,
  Handbag,
  HardDrives,
  Headset,
  IdentificationCard,
  Jar,
  Key,
  Leaf,
  Lightning,
  ListChecks,
  Lock,
  LockKey,
  MagnifyingGlass,
  Mailbox,
  Megaphone,
  Moon,
  Money,
  Newspaper,
  Note,
  Notebook,
  Package,
  PencilSimple,
  PersonSimpleRun,
  PlugsConnected,
  Prohibit,
  Question,
  Receipt,
  RoadHorizon,
  Ruler,
  ShieldCheck,
  Stack,
  Storefront,
  Swap,
  Gauge,
  Target,
  Ticket,
  Tray,
  TrendDown,
  TrendUp,
  Usb,
  User,
  UsersThree,
  Vault,
  Wallet,
  Warning,
  Waves,
  WifiHigh,
} from '@phosphor-icons/react';
import { CRYPTO_ICON_URLS } from '@/lib/cryptoIcons';
import lenaUrl from '@/assets/illustrations/open-peeps/lena.svg';
import zoeUrl from '@/assets/illustrations/open-peeps/zoe.svg';
import { Guide, GuideFigure } from './art/Guide';
import { WORLD_DOTS } from './art/worldDots';
import { ART_LABELS, type LessonArtId, type Presenter, type Speaker } from './lessons';
import styles from './LessonArt.module.css';

/** The guide's face beside a line of dialogue: Tick curious, Tock calm */
export function GuideAvatar({ who }: { who: Speaker }) {
  return <GuideFigure who={who} mood={who === 'tick' ? 'smile' : 'calm'} />;
}

// ─── Small parts ─────────────────────────────────────────────────────────────

interface CandleShape {
  open: number;
  close: number;
  high: number;
  low: number;
}

/** Stylised candles (shapes for the story, not data) in a box, y grows downward */
function Candles({
  bars,
  x,
  y,
  width,
  height,
}: {
  bars: CandleShape[];
  x: number;
  y: number;
  width: number;
  height: number;
}) {
  const hi = Math.max(...bars.map((b) => b.high));
  const lo = Math.min(...bars.map((b) => b.low));
  const sy = (v: number) => y + ((hi - v) / (hi - lo)) * height;
  const step = width / bars.length;
  return (
    <g>
      {bars.map((b, i) => {
        const cx = x + step * i + step / 2;
        const up = b.close >= b.open;
        const top = sy(Math.max(b.open, b.close));
        const bottom = sy(Math.min(b.open, b.close));
        return (
          <g key={i} className={up ? styles.up : styles.down}>
            <line x1={cx} x2={cx} y1={sy(b.high)} y2={sy(b.low)} className={styles.wick} />
            <rect
              x={cx - step * 0.3}
              y={top}
              width={step * 0.6}
              height={Math.max(bottom - top, 1.5)}
              rx="1"
              className={styles.body}
            />
          </g>
        );
      })}
    </g>
  );
}

/** Builds stylised candles from a list of closes (each opens at the previous close) */
function fromCloses(closes: number[]): CandleShape[] {
  return closes.slice(1).map((close, i) => {
    const open = closes[i];
    const pad = Math.abs(close - open) * 0.4 + 0.6;
    return { open, close, high: Math.max(open, close) + pad, low: Math.min(open, close) - pad };
  });
}

const SLIDE = fromCloses([16, 16.4, 15.2, 15.5, 14.1, 14.4, 13.4, 13.6, 12.6, 12.2]);

function Label({ x, y, children }: { x: number; y: number; children: string }) {
  return (
    <text x={x} y={y} className={styles.label} textAnchor="middle">
      {children}
    </text>
  );
}

// ─── The pictures ────────────────────────────────────────────────────────────

const DUO = 'duotone' as const;

/** The real Bitcoin mark (cryptocurrency-icons, CC0) */
function BtcMark({
  x,
  y,
  size,
  className,
}: {
  x: number;
  y: number;
  size: number;
  className?: string;
}) {
  return (
    <image
      href={CRYPTO_ICON_URLS.BTC}
      x={x}
      y={y}
      width={size}
      height={size}
      className={className}
    />
  );
}

/** A real coin logo (the cryptocurrency-icons set, CC0) at its top-left corner, `size` wide (owner 2026-11-20) */
function CoinLogo({
  symbol,
  x,
  y,
  size,
}: {
  symbol: keyof typeof CRYPTO_ICON_URLS;
  x: number;
  y: number;
  size: number;
}) {
  return <image href={CRYPTO_ICON_URLS[symbol]} x={x} y={y} width={size} height={size} />;
}

const MAP_X = 52;
const MAP_Y = 4;
const MAP_SCALE = 3.95;
const mapX = (u: number) => MAP_X + u * MAP_SCALE;
const mapY = (v: number) => MAP_Y + v * MAP_SCALE;

/** Ledger copies around the world, in map units: the Americas, Europe, Africa, Asia, Australia */
const NODES: readonly [number, number][] = [
  [13, 8],
  [23, 24],
  [35, 6],
  [37, 18],
  [49, 8],
  [46, 15],
  [58, 25],
];
const LINKS: readonly [number, number][] = [
  [0, 1],
  [0, 2],
  [2, 3],
  [2, 4],
  [4, 5],
  [3, 5],
  [5, 6],
  [1, 3],
  [4, 6],
];

function WorldLedgers() {
  return (
    <>
      <g className={styles.dots}>
        {WORLD_DOTS.map(([u, v]) => (
          <circle key={`${u}:${v}`} cx={mapX(u)} cy={mapY(v)} r="1.25" />
        ))}
      </g>
      {LINKS.map(([a, b]) => (
        <line
          key={`${a}-${b}`}
          x1={mapX(NODES[a][0])}
          y1={mapY(NODES[a][1])}
          x2={mapX(NODES[b][0])}
          y2={mapY(NODES[b][1])}
          className={styles.network}
        />
      ))}
      {NODES.map(([u, v]) => (
        <g key={`${u}:${v}`}>
          <circle cx={mapX(u)} cy={mapY(v)} r="11" className={styles.nodeHalo} />
          <HardDrives
            weight={DUO}
            x={mapX(u) - 8}
            y={mapY(v) - 8}
            size={16}
            className={styles.white}
          />
        </g>
      ))}
    </>
  );
}

function Etf() {
  return (
    <>
      <rect x="80" y="6" width="232" height="30" rx="6" className={styles.panel} />
      <text x="196" y="26" textAnchor="middle" className={styles.headline}>
        “Spot Bitcoin funds approved”
      </text>
      <Candles bars={SLIDE} x={96} y={46} width={200} height={82} />
      <Label x={196} y={150}>
        Jan 2024: big news, then down
      </Label>
    </>
  );
}

/**
 * Lesson 2's Bitcoin card (owner 2026-11-12): the mark that ends Lesson 1 rises again, glowing, with
 * the amber ring bursting out of it; still for reduced motion
 */
function BitcoinBirth() {
  return (
    <>
      <circle cx="204" cy="72" r="54" className={styles.burst} />
      <g className={styles.rise}>
        <BtcMark x={168} y={36} size={72} className={styles.glowMark} />
      </g>
    </>
  );
}

// ─── Lesson 3 (rebuilt 2026-11-12) ───────────────────────────────────────────

/**
 * Bybit's BTCUSDT 1-minute candles, 21 Oct 2021 11:20–11:50 UTC (open, high, low, close; fetched
 * 2026-11-12): the minute Binance.US printed $8,200, the rest of the market dipped about 2%
 */
const OCT_21_2021: readonly CandleShape[] = (
  [
    [65717, 65756, 65717, 65755.5],
    [65755.5, 65766.5, 65755.5, 65766.5],
    [65766.5, 65799, 65766, 65793],
    [65793, 65900, 65792.5, 65880],
    [65880, 65880, 65879.5, 65880],
    [65880, 65940.5, 65879.5, 65922.5],
    [65922.5, 65997.5, 65922, 65997.5],
    [65997.5, 65997.5, 65997, 65997],
    [65997, 66030, 65914, 66029.5],
    [66029.5, 66048, 65998.5, 66048],
    [66048, 66048, 65972, 65972.5],
    [65972.5, 65972.5, 65889, 65943],
    [65943, 65943.5, 65884, 65884],
    [65884, 65884, 65800, 65800],
    [65800, 65815, 64200, 64279],
    [64279, 64940, 64251.5, 64731.5],
    [64731.5, 64943, 64666, 64943],
    [64943, 65320, 64923, 65199],
    [65199, 65199.5, 64952.5, 65064.5],
    [65064.5, 65236, 65064, 65235.5],
    [65235.5, 65433, 65235.5, 65432.5],
    [65432.5, 65487, 65087.5, 65249.5],
    [65249.5, 65300, 64735, 64796],
    [64796, 65039.5, 64796, 64955],
    [64955, 64972, 64856.5, 64856.5],
    [64856.5, 64880.5, 64551, 64760],
    [64760, 65000, 64753, 65000],
    [65000, 65080, 64999.5, 65020.5],
    [65020.5, 65021, 64880.5, 64899],
    [64899, 64920, 64759, 64759],
    [64759, 64873.5, 64755, 64848.5],
  ] as const
).map(([open, high, low, close]) => ({ open, high, low, close }));

/** The 11:34 candle: Binance.US's crash minute */
const CRASH_MINUTE = 14;

/**
 * Lesson 3's cold open (no photo, owner 2026-11-12): Bybit's real minute candles, barely moving, and
 * one dashed wick dropping off the frame to Binance.US's $8,200, drawn, not to scale
 */
function FlashCrash() {
  const x = 40;
  const width = 270;
  const step = width / OCT_21_2021.length;
  const crashX = x + step * CRASH_MINUTE + step / 2;
  return (
    <>
      <text x="40" y="12" className={styles.label}>
        Bybit, 1-minute candles · 21 Oct 2021
      </text>
      <text x="34" y="26" textAnchor="end" className={styles.label}>
        $66k
      </text>
      <text x="34" y="80" textAnchor="end" className={styles.label}>
        $64k
      </text>
      <Candles bars={[...OCT_21_2021]} x={x} y={22} width={width} height={56} />
      <line x1={crashX} x2={crashX} y1={80} y2={150} className={styles.crashWick} />
      <path
        d={`M${crashX - 5} 143 L${crashX} 151 L${crashX + 5} 143`}
        className={styles.crashWick}
      />
      <rect x={crashX - 160} y="112" width="150" height="34" rx="8" className={styles.panel} />
      <text x={crashX - 85} y="127" textAnchor="middle" className={styles.crashText}>
        Binance.US: $8,200
      </text>
      <text x={crashX - 85} y="140" textAnchor="middle" className={styles.label}>
        same minute, off the scale
      </text>
    </>
  );
}

/** A thin queue of buy offers, eaten from the top: each deal lower, the last far below */
function Staircase() {
  const steps = [
    { price: '$65,000', y: 14, eaten: true },
    { price: '$60,000', y: 38, eaten: true },
    { price: '$40,000', y: 62, eaten: true },
    { price: '$8,200', y: 116, eaten: false },
  ];
  return (
    <>
      <text x="196" y="10" textAnchor="middle" className={styles.label}>
        buy offers waiting
      </text>
      {steps.map((s, i) => (
        <g key={s.price}>
          <rect
            x={120 + i * 22}
            y={s.y}
            width="96"
            height="18"
            rx="4"
            className={s.eaten ? styles.eaten : styles.panel}
          />
          <text x={168 + i * 22} y={s.y + 13} textAnchor="middle" className={styles.chipText}>
            {s.price}
          </text>
        </g>
      ))}
      <path d="M220 23 L242 47 L264 71 L290 117" className={styles.crashWick} />
      <text x="150" y="104" textAnchor="middle" className={styles.label}>
        nobody waiting between
      </text>
    </>
  );
}

/**
 * "Thin or deep" (owner 2026-11-17): the same big sell order meets many buy offers packed close to
 * the price (deep: the price barely moves) and a few spread far apart (thin: the price jumps)
 */
function DeepThin() {
  const book = [
    {
      cx: 148,
      name: 'deep',
      note: 'small move',
      offers: [36, 46, 56, 66, 76, 86, 96],
      stop: 46,
    },
    { cx: 262, name: 'thin', note: 'big jump', offers: [36, 98], stop: 102 },
  ];
  return (
    <>
      <text x="205" y="10" textAnchor="middle" className={styles.label}>
        the same big sell order
      </text>
      {book.map((b) => (
        <g key={b.name}>
          <rect x={b.cx - 48} y="16" width="96" height="98" rx="6" className={styles.panel} />
          {/* The price now: the line the buyers wait under */}
          <line x1={b.cx - 40} x2={b.cx + 40} y1="30" y2="30" className={styles.priceLine} />
          <text x={b.cx - 38} y="25" className={styles.label}>
            price
          </text>
          {b.offers.map((y) => (
            <rect
              key={y}
              x={b.cx - 32}
              y={y}
              width="44"
              height="6"
              rx="2"
              className={styles.offer}
            />
          ))}
          <path d={`M${b.cx + 26} 31 L${b.cx + 26} ${b.stop}`} className={styles.moveLine} />
          {/* Neutral colours: green and red mean profit/loss and buy/sell (design.md) */}
          <text x={b.cx} y="132" textAnchor="middle" className={styles.chipText}>
            {b.name}: {b.note}
          </text>
        </g>
      ))}
      <text x="232" y="150" textAnchor="middle" className={styles.label}>
        bars: buyers waiting
      </text>
    </>
  );
}

/** One green and one red candle, open, high, low and close named, and a day-and-night mark */
function CandleAnatomy() {
  const candle = (x: number, up: boolean) => {
    const top = up ? 40 : 50;
    const bottom = up ? 104 : 96;
    return (
      <g className={up ? styles.up : styles.down}>
        <line x1={x} x2={x} y1={18} y2={128} className={styles.wick} />
        <rect x={x - 14} y={top} width="28" height={bottom - top} rx="2" className={styles.body} />
      </g>
    );
  };
  return (
    <>
      {candle(130, true)}
      <text x="150" y="22" className={styles.label}>
        high
      </text>
      <text x="150" y="44" className={styles.label}>
        close
      </text>
      <text x="150" y="104" className={styles.label}>
        open
      </text>
      <text x="150" y="130" className={styles.label}>
        low
      </text>
      {candle(240, false)}
      <text x="260" y="54" className={styles.label}>
        open
      </text>
      <text x="260" y="96" className={styles.label}>
        close
      </text>
      <Clock weight={DUO} x={286} y={4} size={26} className={styles.amber} />
      <Label x={196} y={152}>
        green: closed higher · red: closed lower
      </Label>
    </>
  );
}

/** The chart card's fallback: one long fall, then days that rose, both ways */
function Swings() {
  const bars = fromCloses([16, 16.3, 15.6, 15.9, 15.2, 14.6, 9.4, 11.2, 10.4, 9.6, 11.6, 11.2]);
  return (
    <>
      <Candles bars={bars} x={84} y={10} width={220} height={116} />
      <Label x={194} y={148}>
        May 2021: big swings, both ways
      </Label>
    </>
  );
}

/** "Check before you trust": a made-up coin under the magnifier, three checks beside it */
/** The two ways to study a coin: its price chart, or the project behind it */
function TwoStudies() {
  return (
    <>
      <rect x="94" y="28" width="104" height="104" rx="8" className={styles.panel} />
      <ChartLine weight={DUO} x={124} y={40} size={44} className={styles.amber} />
      <Say x={146} y={104}>
        the chart
      </Say>
      <Say x={146} y={120} tone="muted">
        technical
      </Say>
      <rect x="208" y="28" width="104" height="104" rx="8" className={styles.panel} />
      <MagnifyingGlass weight={DUO} x={238} y={40} size={44} className={styles.white} />
      <Say x={260} y={104}>
        the project
      </Say>
      <Say x={260} y={120} tone="muted">
        fundamental
      </Say>
    </>
  );
}

/** Money spread over several coins, which can still fall together */
function SpreadCoins() {
  return (
    <>
      {(['BTC', 'ETH', 'SOL'] as const).map((t, i) => (
        <CoinLogo key={t} symbol={t} x={112 + i * 68} y={40} size={44} />
      ))}
      <Say x={202} y={114}>
        spread across coins
      </Say>
      <Say x={202} y={134} tone="amber">
        helps, but is no shield
      </Say>
    </>
  );
}

/** The trading fee of an order, and the network fee of a send */
function TwoFees() {
  return (
    <>
      <rect x="94" y="28" width="104" height="104" rx="8" className={styles.panel} />
      <Receipt weight={DUO} x={124} y={40} size={44} className={styles.white} />
      <Say x={146} y={104}>
        trading fee
      </Say>
      <Say x={146} y={120} tone="muted">
        for an order
      </Say>
      <rect x="208" y="28" width="104" height="104" rx="8" className={styles.panel} />
      <Coins weight={DUO} x={238} y={40} size={44} className={styles.amber} />
      <Say x={260} y={104}>
        network fee
      </Say>
      <Say x={260} y={120} tone="muted">
        for a send
      </Say>
    </>
  );
}

/** A card's point as a short stack of named boxes (owner 2026-12-23: a text card gets a picture) */
function Rows({
  rows,
}: {
  rows: readonly (readonly [string, string, ('up' | 'down' | 'amber')?])[];
}) {
  const top = rows.length === 2 ? 26 : 6;
  return (
    <>
      {rows.map(([head, note, tone], i) => (
        <g key={head}>
          <rect x="96" y={top + i * 52} width="218" height="44" rx="8" className={styles.plate} />
          <Say x={108} y={top + 18 + i * 52} anchor="start" tone={tone ?? 'white'}>
            {head}
          </Say>
          <Say x={108} y={top + 35 + i * 52} anchor="start" tone="muted">
            {note}
          </Say>
        </g>
      ))}
    </>
  );
}

const LiquidityParts = () => (
  <Rows
    rows={[
      ['Depth', 'many coins waiting'],
      ['Tight spread', '14.98 ↔ 15.00'],
      ['Steady trading', 'deals all day'],
    ]}
  />
);
const PracticeFill = () => (
  <Rows
    rows={[
      ['Buy', 'fills at the best ask', 'up'],
      ['Sell', 'fills at the best bid', 'down'],
      ['Any size', 'the price stays put here'],
    ]}
  />
);
const PartFill = () => (
  <Rows
    rows={[
      ['You want 10 LINK', 'limit buy at 15.00'],
      ['4 filled now', 'all that was on offer', 'up'],
      ['6 still waiting', 'as a buy order', 'amber'],
    ]}
  />
);
const MakerTaker = () => (
  <Rows
    rows={[
      ['Maker', 'your order waits'],
      ['Taker', 'you trade at once'],
      ['Practice fee', '0.1% for both', 'amber'],
    ]}
  />
);
const ShortQueue = () => (
  <Rows
    rows={[
      ['4 LINK at 15.00', 'the best price, used up', 'up'],
      ['The next level', 'costs more', 'amber'],
      ['That gap', 'is called slippage'],
    ]}
  />
);
const LimitCap = () => (
  <Rows
    rows={[
      ['4 LINK at 15.00', 'filled ✓', 'up'],
      ['6 LINK at 15.02', 'filled ✓', 'up'],
      ['2 LINK at 15.05', 'over your limit ✕', 'down'],
    ]}
  />
);
const TightLoose = () => (
  <Rows
    rows={[
      ['Too tight', 'refused again and again', 'amber'],
      ['Too loose', 'almost any price goes', 'down'],
    ]}
  />
);
const TwoQuestions = () => (
  <Rows
    rows={[
      ['How deep is the pool?', 'small pool, it moves a lot'],
      ['How fast is the market?', 'fast, prices jump'],
    ]}
  />
);
const PracticeSwap = () => (
  <Rows
    rows={[
      ['Market order', 'only time moves the price'],
      ['Quote', 'up to 10 seconds old'],
      ['Swap floor', '0.5% under the quote', 'amber'],
    ]}
  />
);

function CheckCoin() {
  const rows = ['Who runs it?', 'Can you sell it?', 'What is promised?'];
  return (
    <>
      <circle cx="116" cy="54" r="30" className={styles.coin} />
      <text x="116" y="60" textAnchor="middle" className={styles.coinText}>
        ?
      </text>
      <MagnifyingGlass weight={DUO} x={118} y={40} size={52} className={styles.amber} />
      {rows.map((r, i) => (
        <g key={r}>
          <rect x="178" y={18 + i * 34} width="136" height="26" rx="6" className={styles.panel} />
          <text x="188" y={35 + i * 34} className={styles.chipText}>
            {`${i + 1}. ${r}`}
          </text>
        </g>
      ))}
    </>
  );
}

// ─── Pictures that tell the card (owner 2026-11-17) ──────────────────────────
// Drawn so the learner gets most of the card from the picture alone; our own shapes, primitives only.

type Point = readonly [number, number];

/** A chevron at the end of the segment p → q, pointing along it */
function arrowHead(p: Point, q: Point, size = 8): string {
  const angle = Math.atan2(q[1] - p[1], q[0] - p[0]);
  const wing = (turn: number) =>
    `${q[0] + size * Math.cos(angle + turn)} ${q[1] + size * Math.sin(angle + turn)}`;
  return `M${wing(Math.PI * 0.8)} L${q[0]} ${q[1]} L${wing(-Math.PI * 0.8)}`;
}

/** A line through the points with an arrowhead at its end, in the colour of its class */
function PathArrow({ points, className }: { points: readonly Point[]; className: string }) {
  const d = points.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');
  return (
    <g className={className}>
      <path d={d} className={styles.stroke} />
      <path
        d={arrowHead(points[points.length - 2], points[points.length - 1])}
        className={styles.stroke}
      />
    </g>
  );
}

/** "Up or down, you can win": a price that climbs, one that slides, one that drifts sideways */
function ThreePaths() {
  const wave: readonly Point[] = [
    [-28, 30],
    [-18, 18],
    [-9, 24],
    [2, 4],
    [10, 10],
    [26, -24],
  ];
  const paths = [
    { cx: 118, name: 'climbs', result: '▲ up wins', tone: styles.up, dy: (y: number) => y },
    { cx: 196, name: 'slides', result: '▼ down wins', tone: styles.down, dy: (y: number) => -y },
    { cx: 274, name: 'sideways', result: '≈ flat', tone: styles.muted, dy: (y: number) => y / 6 },
  ];
  return (
    <>
      {paths.map((p) => (
        <g key={p.name}>
          <rect x={p.cx - 36} y="12" width="72" height="84" rx="6" className={styles.panel} />
          <PathArrow points={wave.map(([x, y]) => [p.cx + x, 54 + p.dy(y)])} className={p.tone} />
          <Label x={p.cx} y={114}>
            {p.name}
          </Label>
          <text x={p.cx} y="132" textAnchor="middle" className={`${styles.chipText} ${p.tone}`}>
            {p.result}
          </text>
        </g>
      ))}
    </>
  );
}

/** "Buy and Sell": money becomes a coin (Buy), a coin becomes money (Sell) */
function BuySellSwap() {
  return (
    <>
      <circle cx="118" cy="74" r="26" className={styles.coin} />
      <text x="118" y="83" textAnchor="middle" className={styles.coinText}>
        ₿
      </text>
      <rect x="238" y="56" width="70" height="38" rx="4" className={styles.note} />
      <text x="273" y="81" textAnchor="middle" className={`${styles.bigNumber} ${styles.white}`}>
        $
      </text>
      <PathArrow
        points={[
          [238, 58],
          [196, 40],
          [148, 60],
        ]}
        className={styles.up}
      />
      <text x="196" y="22" textAnchor="middle" className={`${styles.chipText} ${styles.up}`}>
        Buy: pay $, get coin
      </text>
      <PathArrow
        points={[
          [148, 90],
          [196, 110],
          [238, 92],
        ]}
        className={styles.down}
      />
      <text x="196" y="134" textAnchor="middle" className={`${styles.chipText} ${styles.down}`}>
        Sell: hand coin, get $
      </text>
    </>
  );
}

/** "Close it to keep it": an open result wobbles on paper; closed, it's locked in */
function CloseToKeep() {
  return (
    <>
      <Label x={130} y={16}>
        open: on paper
      </Label>
      <rect x="82" y="24" width="96" height="64" rx="6" className={styles.panel} />
      <text x="130" y="46" textAnchor="middle" className={`${styles.bigNumber} ${styles.muted}`}>
        +$120?
      </text>
      <path
        d="M90 70 L102 62 L112 74 L124 58 L136 76 L148 64 L160 72 L170 60"
        className={`${styles.stroke} ${styles.muted} ${styles.dashed}`}
      />
      <Label x={130} y={106}>
        can still shrink
      </Label>
      <text x="199" y="48" textAnchor="middle" className={`${styles.chipText} ${styles.white}`}>
        Close
      </text>
      <PathArrow
        points={[
          [184, 56],
          [214, 56],
        ]}
        className={styles.white}
      />
      <Label x={268} y={16}>
        closed: real
      </Label>
      <rect x="222" y="24" width="92" height="64" rx="6" className={styles.lockedPanel} />
      <text x="268" y="50" textAnchor="middle" className={`${styles.bigNumber} ${styles.up}`}>
        +$120
      </text>
      <g className={styles.amber}>
        <path d="M263 68 V63 A5 5 0 0 1 273 63 V68" className={styles.stroke} />
        <rect x="259" y="67" width="18" height="14" rx="2" className={styles.body} />
      </g>
      <Label x={268} y={106}>
        yours to keep
      </Label>
    </>
  );
}

/** "Going short": the borrowed game sold at $60, one bought back at $40, $20 kept */
function ShortGame() {
  const price: readonly Point[] = [
    [100, 30],
    [125, 44],
    [145, 38],
    [170, 58],
    [190, 52],
    [215, 74],
    [238, 68],
    [260, 90],
    [280, 96],
  ];
  return (
    <>
      <path
        d="M100 30 H304 M280 96 H304"
        className={`${styles.stroke} ${styles.muted} ${styles.guideLine}`}
      />
      <path
        d={price.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ')}
        className={`${styles.stroke} ${styles.down}`}
      />
      <circle cx="100" cy="30" r="4.5" className={styles.coin} />
      <circle cx="280" cy="96" r="4.5" className={styles.coin} />
      <text x="92" y="18" className={`${styles.chipText} ${styles.white}`}>
        1. sell the borrowed game: $60
      </text>
      <text x="286" y="118" textAnchor="end" className={`${styles.chipText} ${styles.white}`}>
        2. buy one back: $40, return it
      </text>
      <path d="M298 30 H304 V96 H298" className={`${styles.stroke} ${styles.up}`} />
      <text x="258" y="52" textAnchor="middle" className={`${styles.chipText} ${styles.up}`}>
        you keep $20
      </text>
      <Label x={196} y={142}>
        win when the price falls
      </Label>
    </>
  );
}

interface BlockShape {
  title: string;
  /** What the block records ("pays 5"), and the edit that broke it */
  data: string;
  edited?: boolean;
  prev: string;
  own: string;
  /** This block's own fingerprint changed (the edit) */
  changed?: boolean;
  /** Its `prev` no longer matches the block before: it needs its work redone */
  broken?: boolean;
}

const BLOCK_X = [84, 164, 244];
const BLOCK_Y = 14;

/** Three blocks in a row, each carrying the fingerprint (hash) of the block before it */
function BlockRow({ blocks }: { blocks: readonly BlockShape[] }) {
  return (
    <>
      {blocks.map((b, i) => {
        const x = BLOCK_X[i];
        const cx = x + 34;
        return (
          <g key={b.title}>
            <rect
              x={x}
              y={BLOCK_Y}
              width="68"
              height="96"
              rx="6"
              className={b.broken || b.changed ? styles.brokenPanel : styles.panel}
            />
            <text
              x={cx}
              y={BLOCK_Y + 16}
              textAnchor="middle"
              className={`${styles.chipText} ${styles.white}`}
            >
              {b.title}
            </text>
            <text
              x={cx}
              y={BLOCK_Y + 30}
              textAnchor="middle"
              className={`${styles.small} ${b.edited ? styles.down : styles.muted}`}
            >
              {b.data}
            </text>
            <text
              x={cx}
              y={BLOCK_Y + 43}
              textAnchor="middle"
              className={`${styles.small} ${styles.muted}`}
            >
              prev
            </text>
            <rect
              x={x + 8}
              y={BLOCK_Y + 47}
              width="52"
              height="17"
              rx="4"
              className={styles.panel}
            />
            <text
              x={cx}
              y={BLOCK_Y + 59}
              textAnchor="middle"
              className={`${styles.small} ${b.broken ? styles.down : styles.muted}`}
            >
              {b.prev}
            </text>
            <rect
              x={x + 8}
              y={BLOCK_Y + 68}
              width="52"
              height="18"
              rx="4"
              className={b.changed ? styles.hashChanged : styles.hash}
            />
            <text x={cx} y={BLOCK_Y + 81} textAnchor="middle" className={styles.hashText}>
              {b.own}
            </text>
          </g>
        );
      })}
      {blocks.slice(1).map((b, i) => {
        const from: Point = [BLOCK_X[i] + 60, BLOCK_Y + 77];
        const to: Point = [BLOCK_X[i + 1] + 8, BLOCK_Y + 55];
        const mid: Point = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
        return b.broken ? (
          <g key={b.title} className={styles.down}>
            <path
              d={`M${from[0]} ${from[1]} L${to[0]} ${to[1]}`}
              className={`${styles.stroke} ${styles.dashed}`}
            />
            <text x={mid[0]} y={mid[1] + 4} textAnchor="middle" className={styles.chipText}>
              ✕
            </text>
          </g>
        ) : (
          <PathArrow key={b.title} points={[from, to]} className={styles.amber} />
        );
      })}
    </>
  );
}

/** "The hash links the chain": each block carries the fingerprint of the one before */
function HashChain() {
  return (
    <>
      <BlockRow
        blocks={[
          { title: 'Block 1', data: 'pays 5', prev: 'none', own: '#k7q2' },
          { title: 'Block 2', data: 'pays 2', prev: '#k7q2', own: '#m4x9' },
          { title: 'Block 3', data: 'pays 7', prev: '#m4x9', own: '#z8p3' },
        ]}
      />
      <Label x={198} y={132}>
        # = a block’s fingerprint
      </Label>
    </>
  );
}

/** "Sealed by hard work": one old number changed, its fingerprint changes, every later block breaks */
function SealBroken() {
  return (
    <>
      <BlockRow
        blocks={[
          {
            title: 'Block 1',
            data: 'pays 5 → 9',
            edited: true,
            prev: 'none',
            own: '#r2w6',
            changed: true,
          },
          { title: 'Block 2', data: 'pays 2', prev: '#k7q2', own: '#m4x9', broken: true },
          { title: 'Block 3', data: 'pays 7', prev: '#m4x9', own: '#z8p3', broken: true },
        ]}
      />
      <text x="198" y="132" textAnchor="middle" className={`${styles.chipText} ${styles.down}`}>
        change one: redo every block after
      </text>
    </>
  );
}

/** Hours a week (0–1 of each day) a shop is open, Monday to Sunday: 9 to 6, a short Saturday */
const SHOP_HOURS: readonly (readonly [number, number] | null)[] = [
  [0.375, 0.75],
  [0.375, 0.75],
  [0.375, 0.75],
  [0.375, 0.75],
  [0.375, 0.75],
  [0.417, 0.667],
  null,
];
const DAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

/** "The market never sleeps": a shop's week of opening hours against crypto's, open all along */
function AlwaysOpen() {
  const dayX = (i: number) => 128 + i * 26;
  const rows = [
    { name: 'Shop', y: 38, hours: SHOP_HOURS },
    { name: 'Crypto', y: 78, hours: SHOP_HOURS.map(() => [0, 1] as const) },
  ];
  return (
    <>
      <path d="M44 10 A17 17 0 1 0 58 38 A13 13 0 1 1 44 10 Z" className={styles.coin} />
      {DAY_LETTERS.map((d, i) => (
        <Label key={i} x={dayX(i) + 11} y={28}>
          {d}
        </Label>
      ))}
      {rows.map((row) => (
        <g key={row.name}>
          <text x="82" y={row.y + 15} className={`${styles.chipText} ${styles.white}`}>
            {row.name}
          </text>
          {row.hours.map((open, i) => (
            <g key={i}>
              <rect x={dayX(i)} y={row.y} width="22" height="20" rx="3" className={styles.panel} />
              {open && (
                <rect
                  x={dayX(i)}
                  y={row.y + 20 - 20 * (open[1] - open[0]) - 20 * open[0]}
                  width="22"
                  height={20 * (open[1] - open[0])}
                  rx="3"
                  className={styles.openFill}
                />
              )}
            </g>
          ))}
        </g>
      ))}
      <Label x={217} y={124}>
        one bar = one day, 24 hours
      </Label>
      <text x="217" y="142" textAnchor="middle" className={`${styles.chipText} ${styles.white}`}>
        crypto: open 24/7
      </text>
    </>
  );
}

// ─── Lesson 4's friends: Open Peeps (CC0), recoloured; each has an accent halo from tokens ──
// (assets/illustrations/open-peeps/README.md). The figure is 240 × 324, shown at height 150.

function Friend({ url, x, halo }: { url: string; x: number; halo: string }) {
  return (
    <g>
      <circle cx={x + 52} cy={86} r={60} className={halo} />
      <image href={url} x={x} y={6} width={104} height={150} />
    </g>
  );
}

function Friends() {
  return (
    <g>
      <Friend url={lenaUrl} x={84} halo={styles.haloGreen} />
      <Friend url={zoeUrl} x={206} halo={styles.haloAmber} />
    </g>
  );
}

function LenaAlone() {
  return <Friend url={lenaUrl} x={108} halo={styles.haloGreen} />;
}

function ZoeAlone() {
  return <Friend url={zoeUrl} x={108} halo={styles.haloAmber} />;
}

// ─── Chapter 2, Lesson 5: coins and tokens (owner's visual Q&A 2026-11-19) ────────────────────────
// The road metaphor, drawn flat from our tokens: a coin has its own road; a token is a shop built
// along someone else's. Phosphor duotone icons for the token jobs; plain ticker badges, never a
// project's logo.

/** A flat road across the scene: a dark band with a dashed middle line */
function Road({ x1, x2, y }: { x1: number; x2: number; y: number }) {
  return (
    <g>
      <rect x={x1} y={y - 9} width={x2 - x1} height="18" rx="3" className={styles.road} />
      <line
        x1={x1 + 6}
        x2={x2 - 6}
        y1={y}
        y2={y}
        className={`${styles.roadLine} ${styles.muted}`}
      />
    </g>
  );
}

/** Lesson 5's cold open: two roads, one all its own and one that a token shares */
function TwoRoads() {
  return (
    <>
      <Road x1={84} x2={312} y={44} />
      <circle cx="244" cy="44" r="16" className={styles.coin} />
      <text x="244" y="48" textAnchor="middle" className={styles.hashText}>
        coin
      </text>
      <text x="198" y="22" textAnchor="middle" className={`${styles.chipText} ${styles.white}`}>
        Its own road
      </text>
      <Road x1={84} x2={312} y={112} />
      <Storefront weight={DUO} x={226} y={70} size={34} className={styles.amber} />
      <text x="198" y="146" textAnchor="middle" className={`${styles.chipText} ${styles.white}`}>
        Someone else’s road
      </text>
    </>
  );
}

/** A coin on its own road, with the signpost naming the blockchain */
function CoinRoad() {
  return (
    <>
      <Road x1={84} x2={312} y={108} />
      <circle cx="196" cy="108" r="16" className={styles.coin} />
      <text x="196" y="112" textAnchor="middle" className={styles.hashText}>
        coin
      </text>
      <line x1="270" x2="270" y1="52" y2="99" className={`${styles.stroke} ${styles.muted}`} />
      <rect x="226" y="30" width="90" height="26" rx="6" className={styles.panel} />
      <text x="271" y="47" textAnchor="middle" className={`${styles.chipText} ${styles.white}`}>
        Its blockchain
      </text>
    </>
  );
}

/** The road's upkeep: a coin pays at the toll booth, and the people who keep the road running are paid */
function TollBooth() {
  return (
    <>
      <Road x1={84} x2={312} y={108} />
      <rect x="170" y="52" width="56" height="48" rx="4" className={styles.panel} />
      <text x="198" y="82" textAnchor="middle" className={`${styles.chipText} ${styles.white}`}>
        Fee
      </text>
      <circle cx="128" cy="108" r="11" className={styles.coin} />
      <PathArrow
        points={[
          [142, 104],
          [158, 90],
          [168, 84],
        ]}
        className={styles.amber}
      />
      <circle cx="270" cy="108" r="11" className={styles.coin} />
      <PathArrow
        points={[
          [226, 80],
          [246, 90],
          [260, 100],
        ]}
        className={styles.up}
      />
      <text x="268" y="76" textAnchor="middle" className={`${styles.small} ${styles.up}`}>
        paid in the coin
      </text>
    </>
  );
}

const COIN_BADGES = ['BTC', 'ETH', 'SOL', 'BNB', 'XRP', 'ADA', 'AVAX', 'DOGE'] as const;

/** The eight coins of our market as real logos with their tickers, and LINK set apart in an amber ring: a token */
function TickerBadges() {
  const LOGO = 30;
  return (
    <>
      {COIN_BADGES.map((t, i) => {
        const cx = 108 + (i % 4) * 52;
        const top = 4 + Math.floor(i / 4) * 48;
        return (
          <g key={t}>
            <CoinLogo symbol={t} x={cx - LOGO / 2} y={top} size={LOGO} />
            <text x={cx} y={top + LOGO + 12} textAnchor="middle" className={styles.badgeText}>
              {t}
            </text>
          </g>
        );
      })}
      <circle cx="160" cy="116" r="19" className={styles.tokenRing} />
      <CoinLogo symbol="LINK" x={160 - LOGO / 2} y={116 - LOGO / 2} size={LOGO} />
      <text x="160" y="152" textAnchor="middle" className={styles.badgeText}>
        LINK
      </text>
      <text x="236" y="120" textAnchor="middle" className={`${styles.small} ${styles.amber}`}>
        a token
      </text>
    </>
  );
}

/** A token: a shop built along someone else's road, with its own house rules on the door */
function ShopRoad() {
  return (
    <>
      <Road x1={84} x2={312} y={118} />
      <Storefront weight={DUO} x={176} y={44} size={56} className={styles.amber} />
      <text x="204" y="36" textAnchor="middle" className={`${styles.chipText} ${styles.white}`}>
        Token
      </text>
      <rect x="244" y="62" width="68" height="38" rx="6" className={styles.panel} />
      <text x="278" y="78" textAnchor="middle" className={`${styles.small} ${styles.white}`}>
        its house
      </text>
      <text x="278" y="92" textAnchor="middle" className={`${styles.small} ${styles.white}`}>
        rules
      </text>
    </>
  );
}

/** Utility: credits you spend inside one app */
function ArcadeCredits() {
  return (
    <>
      <GameController weight={DUO} x={110} y={40} size={72} className={styles.amber} />
      <Ticket weight={DUO} x={214} y={50} size={58} className={styles.white} />
      <text x="243" y="132" textAnchor="middle" className={`${styles.chipText} ${styles.white}`}>
        credits
      </text>
    </>
  );
}

/** Security: a share in something real */
function ShareCertificate() {
  return (
    <>
      <Certificate weight={DUO} x={134} y={30} size={90} className={styles.amber} />
      <text x="190" y="140" textAnchor="middle" className={`${styles.chipText} ${styles.white}`}>
        a share
      </text>
    </>
  );
}

/** Governance: a vote on how the project changes */
function BallotBox() {
  return (
    <>
      <rect x="136" y="84" width="110" height="52" rx="8" className={styles.panel} />
      <rect x="164" y="78" width="54" height="8" rx="3" className={styles.road} />
      <ListChecks weight={DUO} x={166} y={14} size={50} className={styles.up} />
      <text x="191" y="116" textAnchor="middle" className={`${styles.chipText} ${styles.white}`}>
        your vote
      </text>
    </>
  );
}

/** Altcoins: a calm line and a stormy one */
function CalmStormy() {
  return (
    <>
      <polyline
        points="96,52 130,50 164,54 198,51 232,53 266,50 300,52"
        className={`${styles.stroke} ${styles.up}`}
      />
      <text x="198" y="34" textAnchor="middle" className={`${styles.small} ${styles.up}`}>
        steady
      </text>
      <polyline
        points="96,122 116,96 136,134 158,92 182,138 206,98 232,142 258,94 284,130 300,104"
        className={`${styles.stroke} ${styles.down}`}
      />
      <text x="198" y="86" textAnchor="middle" className={`${styles.small} ${styles.down}`}>
        swings
      </text>
    </>
  );
}

/** A shiny coin promising a lot, with a stop sign: slow down and check */
function StopCoin() {
  return (
    <>
      <Coins weight={DUO} x={104} y={44} size={78} className={styles.amber} />
      <HandPalm weight={DUO} x={206} y={32} size={86} className={styles.down} />
    </>
  );
}

// ─── Chapter 2, Lesson 6: stablecoins (owner's visual Q&A 2026-11-19) ─────────────────────────────
// The cloakroom ticket: hand in a dollar, get a ticket. One flat counter, a different vault behind
// it for each kind of stablecoin. The de-peg is drawn, never a real chart (a stablecoin priced in
// another stablecoin would confuse a beginner).

/** The cold open: a coin that swings beside one that sits still */
function WobbleSteady() {
  return (
    <>
      <polyline
        points="96,96 112,60 128,112 144,54 160,118 176,70 192,104"
        className={`${styles.stroke} ${styles.down}`}
      />
      <text x="144" y="142" textAnchor="middle" className={`${styles.small} ${styles.down}`}>
        my coin
      </text>
      <polyline
        points="226,82 246,80 266,83 286,81 306,82"
        className={`${styles.stroke} ${styles.up}`}
      />
      <text x="266" y="142" textAnchor="middle" className={`${styles.small} ${styles.up}`}>
        built to sit still
      </text>
    </>
  );
}

/** A stablecoin's line stays on the $1.00 guide */
function SteadyPeg() {
  return (
    <>
      <line
        x1="96"
        x2="304"
        y1="76"
        y2="76"
        className={`${styles.stroke} ${styles.muted} ${styles.dashed} ${styles.guideLine}`}
      />
      <text x="106" y="64" className={`${styles.chipText} ${styles.white}`}>
        $1.00
      </text>
      <polyline
        points="96,77 128,75 160,78 192,76 224,77 256,75 304,77"
        className={`${styles.stroke} ${styles.up}`}
      />
      <text x="200" y="118" textAnchor="middle" className={`${styles.small} ${styles.up}`}>
        stays on its line
      </text>
    </>
  );
}

/** Hand in a dollar, get a ticket */
function Cloakroom() {
  return (
    <>
      <Money weight={DUO} x={102} y={36} size={44} className={styles.up} />
      <text x="124" y="30" textAnchor="middle" className={`${styles.small} ${styles.white}`}>
        $1 in
      </text>
      <PathArrow
        points={[
          [152, 58],
          [182, 58],
        ]}
        className={styles.muted}
      />
      <Ticket weight={DUO} x={190} y={36} size={44} className={styles.white} />
      <text x="212" y="30" textAnchor="middle" className={`${styles.small} ${styles.white}`}>
        ticket out
      </text>
      <rect x="96" y="104" width="136" height="32" rx="5" className={styles.panel} />
      <rect x="92" y="98" width="144" height="8" rx="3" className={styles.road} />
      <text x="164" y="125" textAnchor="middle" className={`${styles.chipText} ${styles.white}`}>
        cloakroom
      </text>
    </>
  );
}

/** The same counter for the three kinds; the vault behind it is what changes */
function CounterAndVault({ kind }: { kind: 'dollar' | 'crypto' | 'rule' }) {
  return (
    <>
      <Ticket weight={DUO} x={122} y={46} size={38} className={styles.white} />
      <rect x="96" y="98" width="84" height="38" rx="5" className={styles.panel} />
      <rect x="92" y="92" width="92" height="8" rx="3" className={styles.road} />
      <text x="138" y="122" textAnchor="middle" className={`${styles.small} ${styles.white}`}>
        counter
      </text>
      <PathArrow
        points={[
          [188, 106],
          [212, 106],
        ]}
        className={styles.muted}
      />
      <rect x="216" y="32" width="92" height="106" rx="8" className={styles.panel} />
      {kind === 'dollar' && (
        <>
          <Money weight={DUO} x={240} y={44} size={44} className={styles.up} />
          <Money weight={DUO} x={240} y={88} size={44} className={styles.up} />
        </>
      )}
      {kind === 'crypto' && (
        <>
          <Coins weight={DUO} x={236} y={42} size={52} className={styles.amber} />
          <Coins weight={DUO} x={236} y={86} size={52} className={styles.amber} />
        </>
      )}
      {kind === 'rule' && (
        <>
          <line
            x1="228"
            x2="296"
            y1="104"
            y2="104"
            className={`${styles.stroke} ${styles.muted} ${styles.dashed}`}
          />
          <Note weight={DUO} x={240} y={48} size={44} className={styles.muted} />
        </>
      )}
      <text x="262" y="152" textAnchor="middle" className={`${styles.small} ${styles.white}`}>
        {kind === 'dollar' ? 'real money' : kind === 'crypto' ? 'extra crypto' : 'just a rule'}
      </text>
    </>
  );
}

const VaultDollar = () => <CounterAndVault kind="dollar" />;
const VaultCrypto = () => <CounterAndVault kind="crypto" />;
const VaultRule = () => <CounterAndVault kind="rule" />;

/** Not every vault is full, and someone should check */
function VaultCheck() {
  return (
    <>
      <Vault weight={DUO} x={112} y={34} size={84} className={styles.amber} />
      <MagnifyingGlass weight={DUO} x={190} y={62} size={62} className={styles.white} />
      <text x="204" y="142" textAnchor="middle" className={`${styles.chipText} ${styles.white}`}>
        who checks?
      </text>
    </>
  );
}

/** Our market is priced in USDT: the pair tag with USDT lit up */
function UsdtPair() {
  return (
    <>
      <rect x="104" y="46" width="188" height="52" rx="26" className={styles.panel} />
      <CoinLogo symbol="BTC" x={112} y={58} size={28} />
      <text x="164" y="78" textAnchor="middle" className={styles.bigNumber}>
        BTC
      </text>
      <text x="196" y="78" textAnchor="middle" className={`${styles.bigNumber} ${styles.muted}`}>
        /
      </text>
      <rect x="208" y="52" width="78" height="40" rx="20" className={styles.badge} />
      <CoinLogo symbol="USDT" x={213} y={58} size={28} />
      <text x="258" y="77" textAnchor="middle" className={styles.badgeText}>
        USDT
      </text>
      <text x="247" y="38" textAnchor="middle" className={`${styles.small} ${styles.amber}`}>
        priced in
      </text>
      <text x="198" y="128" textAnchor="middle" className={`${styles.small} ${styles.white}`}>
        1 BTC costs … USDT
      </text>
    </>
  );
}

/** Parking a profit: the coin is sold, a steady coin arrives */
function ParkProfit() {
  return (
    <>
      <circle cx="132" cy="74" r="22" className={styles.coin} />
      <text x="132" y="78" textAnchor="middle" className={styles.hashText}>
        coin
      </text>
      <text x="132" y="116" textAnchor="middle" className={`${styles.small} ${styles.white}`}>
        now $300
      </text>
      <PathArrow
        points={[
          [162, 74],
          [200, 74],
        ]}
        className={styles.amber}
      />
      <text x="181" y="64" textAnchor="middle" className={`${styles.small} ${styles.amber}`}>
        sell
      </text>
      <CoinLogo symbol="USDT" x={220} y={50} size={48} />
      <text x="244" y="116" textAnchor="middle" className={`${styles.small} ${styles.up}`}>
        300 USDT, steady
      </text>
    </>
  );
}

/** A drawn dip below the peg and the way back: an example, not a real chart */
function PegDip() {
  return (
    <>
      <line
        x1="96"
        x2="304"
        y1="46"
        y2="46"
        className={`${styles.stroke} ${styles.muted} ${styles.dashed} ${styles.guideLine}`}
      />
      <text x="104" y="38" className={`${styles.chipText} ${styles.white}`}>
        $1.00 peg
      </text>
      <polyline
        points="96,47 164,47 190,112 206,118 232,70 262,48 304,47"
        className={`${styles.stroke} ${styles.down}`}
      />
      <text x="206" y="138" textAnchor="middle" className={`${styles.small} ${styles.down}`}>
        about $0.87
      </text>
      <text x="290" y="150" textAnchor="end" className={`${styles.small} ${styles.muted}`}>
        drawn example
      </text>
    </>
  );
}

/** A reward that looks too good, on a ticket */
function TooSweet() {
  return (
    <>
      <Ticket weight={DUO} x={98} y={44} size={80} className={styles.white} />
      <rect x="190" y="56" width="112" height="40" rx="8" className={styles.panel} />
      <text x="246" y="82" textAnchor="middle" className={`${styles.chipText} ${styles.amber}`}>
        +20% a year
      </text>
      <text x="246" y="122" textAnchor="middle" className={`${styles.small} ${styles.down}`}>
        too good to be true?
      </text>
    </>
  );
}

// ─── Chapter 2, Lesson 7 (owner's visual Q&A 2026-11-22): wallets, keys and who holds them ───
// One metaphor: the mailbox and its key (Lesson 2). Flat shapes, no faces for Mira and Sam; hot is
// amber with signal bars and an "online" tag, cold is purple with a padlock and an "offline" tag
// (the tags carry the meaning, never colour alone). The hardware wallet is generic, with no maker's
// shape, name or logo: no licence covers a real one (owner 2026-11-22).

/** A small rounded tag: "online", "offline", "hot", "cold" */
function Tag({
  x,
  y,
  w,
  cool,
  children,
}: {
  x: number;
  y: number;
  w: number;
  cool?: boolean;
  children: string;
}) {
  return (
    <>
      <rect
        x={x}
        y={y}
        width={w}
        height="18"
        rx="9"
        className={cool ? styles.coolFill : styles.amberFill}
      />
      <text
        x={x + w / 2}
        y={y + 13}
        textAnchor="middle"
        className={cool ? styles.badgeText : styles.tagText}
      >
        {children}
      </text>
    </>
  );
}

/** The cold open: a wall of mailboxes and one key */
function MailboxWall() {
  return (
    <>
      <Mailbox weight={DUO} x={100} y={64} size={44} className={styles.muted} />
      <Mailbox weight={DUO} x={156} y={64} size={44} className={styles.white} />
      <Mailbox weight={DUO} x={212} y={64} size={44} className={styles.muted} />
      <Key weight={DUO} x={160} y={14} size={40} className={styles.amber} />
      <text x="178" y="130" textAnchor="middle" className={`${styles.small} ${styles.white}`}>
        one key opens one mailbox
      </text>
    </>
  );
}

/** A wallet is a key ring: the mailboxes stay in the building */
function KeyRing() {
  return (
    <>
      <circle cx="122" cy="62" r="22" className={`${styles.stroke} ${styles.amber}`} />
      <Key weight={DUO} x={100} y={44} size={36} className={styles.amber} />
      <Key weight={DUO} x={120} y={64} size={30} className={styles.amber} />
      <text x="122" y="30" textAnchor="middle" className={`${styles.small} ${styles.white}`}>
        wallet = key ring
      </text>
      <PathArrow
        points={[
          [150, 70],
          [190, 70],
        ]}
        className={styles.muted}
      />
      <Mailbox weight={DUO} x={196} y={50} size={32} className={styles.muted} />
      <Mailbox weight={DUO} x={232} y={50} size={32} className={styles.white} />
      <Mailbox weight={DUO} x={268} y={50} size={32} className={styles.muted} />
      <text x="232" y="112" textAnchor="middle" className={`${styles.small} ${styles.white}`}>
        the coins stay on the blockchain
      </text>
    </>
  );
}

/** Address: safe to share. Private key: keep it secret */
function SlotAndKey() {
  return (
    <>
      <rect x="96" y="30" width="96" height="90" rx="8" className={styles.panel} />
      <Mailbox weight={DUO} x={122} y={40} size={44} className={styles.up} />
      <text x="144" y="92" textAnchor="middle" className={`${styles.chipText} ${styles.white}`}>
        address
      </text>
      <text x="144" y="108" textAnchor="middle" className={`${styles.small} ${styles.up}`}>
        safe to share
      </text>
      <rect x="208" y="30" width="96" height="90" rx="8" className={styles.panel} />
      <Key weight={DUO} x={234} y={40} size={44} className={styles.amber} />
      <text x="256" y="92" textAnchor="middle" className={`${styles.chipText} ${styles.white}`}>
        private key
      </text>
      <text x="256" y="108" textAnchor="middle" className={`${styles.small} ${styles.down}`}>
        keep it secret
      </text>
    </>
  );
}

/** A wallet's three jobs */
function WalletJobs() {
  const jobs = [
    { x: 100, label: 'see', Icon: Eye },
    { x: 170, label: 'receive', Icon: Tray },
    { x: 240, label: 'sign', Icon: PencilSimple },
  ] as const;
  return (
    <>
      {jobs.map(({ x, label, Icon }) => (
        <g key={label}>
          <rect x={x} y={34} width="64" height="76" rx="8" className={styles.panel} />
          <Icon weight={DUO} x={x + 12} y={44} size={40} className={styles.white} />
          <text
            x={x + 32}
            y={102}
            textAnchor="middle"
            className={`${styles.chipText} ${styles.white}`}
          >
            {label}
          </text>
        </g>
      ))}
    </>
  );
}

/** Sam can see the address and what it holds, but can only look */
function SamGlass() {
  return (
    <>
      <Detective weight={DUO} x={92} y={34} size={52} className={styles.muted} />
      <text x="118" y="104" textAnchor="middle" className={`${styles.small} ${styles.muted}`}>
        Sam
      </text>
      <rect x="170" y="28" width="120" height="84" rx="8" className={styles.panel} />
      <Mailbox weight={DUO} x={182} y={44} size={44} className={styles.white} />
      <text x="254" y="66" textAnchor="middle" className={`${styles.bigNumber} ${styles.amber}`}>
        2 BTC
      </text>
      <Lock weight={DUO} x={240} y={72} size={26} className={styles.down} />
      <text x="230" y="128" textAnchor="middle" className={`${styles.small} ${styles.white}`}>
        he can look, not spend
      </text>
    </>
  );
}

/** The phone is gone; the coins are still there, out of reach */
function PhoneSea() {
  return (
    <>
      <g transform="rotate(-25 116 70)">
        <DeviceMobile weight={DUO} x={96} y={36} size={44} className={styles.white} />
      </g>
      <Waves weight={DUO} x={84} y={86} size={64} className={styles.coolText} />
      <Waves weight={DUO} x={132} y={86} size={64} className={styles.coolText} />
      <text x="124" y="30" textAnchor="middle" className={`${styles.small} ${styles.white}`}>
        key + phone
      </text>
      <PathArrow
        points={[
          [176, 70],
          [206, 70],
        ]}
        className={styles.muted}
      />
      <Mailbox weight={DUO} x={214} y={44} size={48} className={styles.amber} />
      <text x="254" y="108" textAnchor="middle" className={`${styles.small} ${styles.white}`}>
        2 BTC still here
      </text>
      <text x="254" y="122" textAnchor="middle" className={`${styles.small} ${styles.down}`}>
        no key to spend them
      </text>
    </>
  );
}

/** Custodial: the company holds the key and does the signing */
function BankHolds() {
  return (
    <>
      <Bank weight={DUO} x={96} y={34} size={64} className={styles.white} />
      <Key weight={DUO} x={150} y={36} size={34} className={styles.amber} />
      <text x="164" y="116" textAnchor="middle" className={`${styles.chipText} ${styles.white}`}>
        the company holds the key
      </text>
      <PathArrow
        points={[
          [194, 66],
          [226, 66],
        ]}
        className={styles.muted}
      />
      <text x="266" y="62" textAnchor="middle" className={`${styles.small} ${styles.white}`}>
        you ask
      </text>
      <text x="266" y="76" textAnchor="middle" className={`${styles.small} ${styles.white}`}>
        it to sign
      </text>
    </>
  );
}

/** The catch: a custodial company can freeze withdrawals */
function LockedCounter() {
  return (
    <>
      <Bank weight={DUO} x={100} y={32} size={72} className={styles.white} />
      <Key weight={DUO} x={150} y={34} size={34} className={styles.amber} />
      <Lock weight={DUO} x={184} y={54} size={40} className={styles.down} />
      <text x="170" y="116" textAnchor="middle" className={`${styles.chipText} ${styles.down}`}>
        withdrawals frozen
      </text>
      <text x="170" y="134" textAnchor="middle" className={`${styles.small} ${styles.muted}`}>
        only as safe as the company
      </text>
    </>
  );
}

/** Non-custodial: you hold the key */
function OwnKeys() {
  return (
    <>
      <circle cx="158" cy="68" r="26" className={`${styles.stroke} ${styles.amber}`} />
      <Key weight={DUO} x={136} y={46} size={44} className={styles.amber} />
      <text x="214" y="64" className={`${styles.chipText} ${styles.white}`}>
        you hold
      </text>
      <text x="214" y="80" className={`${styles.chipText} ${styles.white}`}>
        the key
      </text>
    </>
  );
}

/** There is no reset button for a lost key */
function NoReset() {
  return (
    <>
      <rect x="120" y="50" width="100" height="40" rx="20" className={styles.panel} />
      <text x="170" y="76" textAnchor="middle" className={`${styles.chipText} ${styles.white}`}>
        Reset
      </text>
      <Prohibit weight={DUO} x={134} y={36} size={72} className={styles.down} />
      <text x="170" y="124" textAnchor="middle" className={`${styles.small} ${styles.white}`}>
        no reset button for a key
      </text>
    </>
  );
}

/** A recovery phrase: twelve numbered slots, never real words */
function PhraseCard() {
  const cells = Array.from({ length: 12 }, (_, i) => i);
  return (
    <>
      <rect x="92" y="18" width="212" height="112" rx="8" className={styles.note} />
      {cells.map((i) => {
        const x = 100 + (i % 4) * 51;
        const y = 28 + Math.floor(i / 4) * 32;
        return (
          <g key={i}>
            <rect x={x} y={y} width="46" height="26" rx="5" className={styles.panel} />
            <text x={x + 5} y={y + 17} className={`${styles.small} ${styles.muted}`}>
              {i + 1}
            </text>
            <line
              x1={x + 16}
              x2={x + 40}
              y1={y + 13}
              y2={y + 13}
              className={`${styles.stroke} ${styles.white}`}
            />
          </g>
        );
      })}
      <text x="198" y="146" textAnchor="middle" className={`${styles.small} ${styles.white}`}>
        12 words, in order
      </text>
    </>
  );
}

/** Never a photo, a cloud or a website */
function PhraseNever() {
  const items = [
    { x: 100, label: 'photo', Icon: Camera },
    { x: 170, label: 'cloud', Icon: Cloud },
    { x: 240, label: 'email', Icon: EnvelopeSimple },
  ] as const;
  return (
    <>
      {items.map(({ x, label, Icon }) => (
        <g key={label}>
          <Icon weight={DUO} x={x + 8} y={36} size={44} className={styles.muted} />
          <Prohibit weight={DUO} x={x} y={28} size={60} className={styles.down} />
          <text
            x={x + 30}
            y={110}
            textAnchor="middle"
            className={`${styles.chipText} ${styles.white}`}
          >
            {label}
          </text>
        </g>
      ))}
      <text x="200" y="136" textAnchor="middle" className={`${styles.small} ${styles.white}`}>
        paper, offline, and no one else
      </text>
    </>
  );
}

/** A hot wallet: a phone that is online */
function HotPhone() {
  return (
    <>
      <DeviceMobile weight={DUO} x={110} y={30} size={72} className={styles.white} />
      <Key weight={DUO} x={132} y={52} size={28} className={styles.amber} />
      <WifiHigh weight={DUO} x={192} y={42} size={44} className={styles.amber} />
      <Tag x={190} y={92} w={64}>
        online
      </Tag>
      <text x="204" y="128" textAnchor="middle" className={`${styles.small} ${styles.white}`}>
        handy, but the key is online
      </text>
    </>
  );
}

/** A cold wallet: a generic hardware wallet, no maker's shape or logo */
function ColdDevice() {
  return (
    <>
      <rect x="116" y="38" width="76" height="52" rx="10" className={styles.panel} />
      <rect x="126" y="46" width="44" height="26" rx="4" className={styles.note} />
      <path d="M140 60 l6 6 l12 -12" className={`${styles.stroke} ${styles.up}`} />
      <circle cx="178" cy="54" r="4" className={styles.coolFill} />
      <circle cx="178" cy="68" r="4" className={styles.coolFill} />
      <Usb weight={DUO} x={192} y={50} size={26} className={styles.muted} />
      <LockKey weight={DUO} x={232} y={36} size={44} className={styles.coolText} />
      <Tag x={218} y={88} w={72} cool>
        offline
      </Tag>
      <text x="204" y="128" textAnchor="middle" className={`${styles.small} ${styles.white}`}>
        it signs inside: the key never leaves
      </text>
    </>
  );
}

/** A purse for today, a safe for later */
function PurseSafe() {
  return (
    <>
      <Handbag weight={DUO} x={104} y={32} size={56} className={styles.amber} />
      <Tag x={104} y={92} w={56}>
        hot
      </Tag>
      <text x="132" y="126" textAnchor="middle" className={`${styles.small} ${styles.white}`}>
        a little, for today
      </text>
      <Vault weight={DUO} x={200} y={28} size={64} className={styles.coolText} />
      <Tag x={204} y={92} w={56} cool>
        cold
      </Tag>
      <text x="232" y="126" textAnchor="middle" className={`${styles.small} ${styles.white}`}>
        the rest, for later
      </text>
    </>
  );
}

// ─── Chapter 2, Lesson 8: why sending crypto costs a fee ───
// One metaphor from Lesson 5's toll booth, carried on: a block is a bus with limited seats, and the
// fee is what you offer for a seat. The spike is drawn from reported averages (never a chart).

/** A send carries a small fee */
function SendFee() {
  return (
    <>
      <Coins weight={DUO} x={100} y={44} size={48} className={styles.amber} />
      <PathArrow
        points={[
          [156, 68],
          [214, 68],
        ]}
        className={styles.muted}
      />
      <Tag x={166} y={78} w={40}>
        + fee
      </Tag>
      <Mailbox weight={DUO} x={222} y={44} size={48} className={styles.white} />
      <text x="196" y="124" textAnchor="middle" className={`${styles.small} ${styles.white}`}>
        a small fee rides along
      </text>
    </>
  );
}

/** A block is a bus with a limited number of seats */
function BusBlock() {
  return (
    <>
      <Bus weight={DUO} x={96} y={34} size={64} className={styles.white} />
      <text x="128" y="112" textAnchor="middle" className={`${styles.chipText} ${styles.white}`}>
        a block
      </text>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect
          key={i}
          x={176 + (i % 3) * 38}
          y={44 + Math.floor(i / 3) * 34}
          width="30"
          height="26"
          rx="5"
          className={i === 5 ? styles.panel : styles.badge}
        />
      ))}
      <text x="252" y="112" textAnchor="middle" className={`${styles.small} ${styles.muted}`}>
        1 seat left
      </text>
      <text x="212" y="136" textAnchor="middle" className={`${styles.small} ${styles.white}`}>
        a block has limited seats
      </text>
    </>
  );
}

/** Payments wait in line; the ones offering more board first */
function WaitingLine() {
  const line = [
    { x: 94, label: 'high' },
    { x: 138, label: 'mid' },
    { x: 182, label: 'low' },
    { x: 226, label: 'low' },
  ] as const;
  return (
    <>
      {line.map(({ x, label }) => (
        <g key={x}>
          <rect x={x} y={52} width="38" height="44" rx="5" className={styles.panel} />
          <Package weight={DUO} x={x + 7} y={54} size={24} className={styles.white} />
          <text x={x + 19} y={91} textAnchor="middle" className={`${styles.small} ${styles.amber}`}>
            {label}
          </text>
        </g>
      ))}
      <PathArrow
        points={[
          [268, 70],
          [286, 70],
        ]}
        className={styles.muted}
      />
      <Bus weight={DUO} x={284} y={50} size={34} className={styles.white} />
      <text x="188" y="40" textAnchor="middle" className={`${styles.small} ${styles.white}`}>
        payments waiting, with the fee each offers
      </text>
      <text x="196" y="112" textAnchor="middle" className={`${styles.small} ${styles.white}`}>
        higher fees board first
      </text>
    </>
  );
}

/** A busier network: the bids rise */
function FeeBids() {
  const bars = [14, 20, 34, 52, 76];
  return (
    <>
      {bars.map((h, i) => (
        <rect
          key={i}
          x={112 + i * 38}
          y={118 - h}
          width="26"
          height={h}
          rx="4"
          className={styles.amberFill}
        />
      ))}
      <text x="126" y="136" textAnchor="middle" className={`${styles.small} ${styles.muted}`}>
        quiet
      </text>
      <text x="278" y="136" textAnchor="middle" className={`${styles.small} ${styles.muted}`}>
        busy
      </text>
      <text x="200" y="24" textAnchor="middle" className={`${styles.small} ${styles.white}`}>
        the fee people offer
      </text>
    </>
  );
}

/** Bitcoin's average fee, April 2024, drawn from reported averages: about $4, $128 and $35 */
function FeeSpike() {
  return (
    <>
      <line x1="96" x2="308" y1="118" y2="118" className={`${styles.stroke} ${styles.muted}`} />
      <polyline points="110,108 190,30 250,88" className={`${styles.stroke} ${styles.amber}`} />
      <circle cx="190" cy="30" r="4" className={styles.amberFill} />
      <text x="190" y="20" textAnchor="middle" className={`${styles.chipText} ${styles.white}`}>
        20 Apr ≈ $128
      </text>
      <text x="130" y="132" textAnchor="middle" className={`${styles.small} ${styles.white}`}>
        early April ≈ $4
      </text>
      <text x="274" y="104" textAnchor="middle" className={`${styles.small} ${styles.white}`}>
        21 Apr ≈ $35
      </text>
      <text x="190" y="150" textAnchor="middle" className={`${styles.small} ${styles.muted}`}>
        drawn from reported averages, not to scale
      </text>
    </>
  );
}

/** Some chains are built cheap; others get pricey when busy */
function ChainsCompare() {
  return (
    <>
      <rect x="94" y="28" width="104" height="86" rx="8" className={styles.panel} />
      <Coins weight={DUO} x={124} y={36} size={36} className={styles.up} />
      <text x="146" y="92" textAnchor="middle" className={`${styles.chipText} ${styles.white}`}>
        a cheap chain
      </text>
      <text x="146" y="106" textAnchor="middle" className={`${styles.small} ${styles.up}`}>
        often cents
      </text>
      <rect x="210" y="28" width="104" height="86" rx="8" className={styles.panel} />
      <Coins weight={DUO} x={240} y={36} size={36} className={styles.amber} />
      <text x="262" y="92" textAnchor="middle" className={`${styles.chipText} ${styles.white}`}>
        a pricier chain
      </text>
      <text x="262" y="106" textAnchor="middle" className={`${styles.small} ${styles.amber}`}>
        dollars when busy
      </text>
    </>
  );
}

/** A plain send is one step; a swap does more work */
function SimpleComplex() {
  return (
    <>
      <rect x="94" y="28" width="96" height="100" rx="8" className={styles.panel} />
      <Package weight={DUO} x={118} y={38} size={44} className={styles.white} />
      <text x="140" y="94" textAnchor="middle" className={`${styles.chipText} ${styles.white}`}>
        a plain send
      </text>
      <text x="140" y="108" textAnchor="middle" className={`${styles.small} ${styles.up}`}>
        less work,
      </text>
      <text x="140" y="121" textAnchor="middle" className={`${styles.small} ${styles.up}`}>
        lower fee
      </text>
      <rect x="198" y="28" width="116" height="100" rx="8" className={styles.panel} />
      <Swap weight={DUO} x={206} y={40} size={32} className={styles.white} />
      <Gear weight={DUO} x={242} y={40} size={32} className={styles.white} />
      <Package weight={DUO} x={278} y={40} size={32} className={styles.white} />
      <text x="256" y="94" textAnchor="middle" className={`${styles.chipText} ${styles.white}`}>
        a swap
      </text>
      <text x="256" y="108" textAnchor="middle" className={`${styles.small} ${styles.amber}`}>
        more work,
      </text>
      <text x="256" y="121" textAnchor="middle" className={`${styles.small} ${styles.amber}`}>
        higher fee
      </text>
    </>
  );
}

/** Check the fee before you confirm */
function FeeCheck() {
  return (
    <>
      <rect x="98" y="22" width="132" height="84" rx="8" className={styles.panel} />
      <text x="110" y="44" className={`${styles.small} ${styles.white}`}>
        Send
      </text>
      <text x="218" y="44" textAnchor="end" className={`${styles.chipText} ${styles.white}`}>
        $40
      </text>
      <text x="110" y="68" className={`${styles.small} ${styles.white}`}>
        Network fee
      </text>
      <text x="218" y="68" textAnchor="end" className={`${styles.chipText} ${styles.amber}`}>
        $12
      </text>
      <rect x="110" y="80" width="108" height="18" rx="9" className={styles.amberFill} />
      <text x="164" y="93" textAnchor="middle" className={styles.tagText}>
        Confirm
      </text>
      <MagnifyingGlass weight={DUO} x={242} y={34} size={56} className={styles.white} />
      <text x="204" y="132" textAnchor="middle" className={`${styles.small} ${styles.white}`}>
        look at the fee before you confirm
      </text>
    </>
  );
}

// ─── Chapter 2, Lesson 9: DApps and pools ───
// Flat shapes in the Lesson 7 and 8 style (owner 2026-11-28: build now, review later). One metaphor:
// a smart contract is a vending machine, and a pool is two jars. The coins in the jars are the real
// ETH and USDC logos (cryptocurrency-icons, CC0). The web addresses use the reserved .example ending,
// so neither can be a real site; no app, wallet or brand is named.

/** A small text line in a picture, centred on x */
function Say({
  x,
  y,
  tone = 'white',
  anchor = 'middle',
  children,
}: {
  x: number;
  y: number;
  tone?: 'white' | 'muted' | 'amber' | 'up' | 'down';
  anchor?: 'start' | 'middle' | 'end';
  children: string;
}) {
  return (
    <text x={x} y={y} textAnchor={anchor} className={`${styles.small} ${styles[tone]}`}>
      {children}
    </text>
  );
}

/** A centralized exchange: one company between the buyer and the seller */
function CexMiddle() {
  return (
    <>
      <User weight={DUO} x={90} y={46} size={36} className={styles.white} />
      <PathArrow
        points={[
          [132, 66],
          [162, 66],
        ]}
        className={styles.muted}
      />
      <Bank weight={DUO} x={170} y={36} size={60} className={styles.amber} />
      <PathArrow
        points={[
          [268, 66],
          [238, 66],
        ]}
        className={styles.muted}
      />
      <User weight={DUO} x={274} y={46} size={36} className={styles.white} />
      <Say x={108} y={102}>
        you buy
      </Say>
      <Say x={292} y={102}>
        they sell
      </Say>
      <Say x={200} y={124} tone="amber">
        a company matches you
      </Say>
    </>
  );
}

/** What you give an exchange, and what you get back */
function HandOver() {
  return (
    <>
      <rect x="92" y="24" width="104" height="104" rx="8" className={styles.panel} />
      <text x="144" y="44" textAnchor="middle" className={`${styles.chipText} ${styles.white}`}>
        you give
      </text>
      <IdentificationCard weight={DUO} x={104} y={56} size={36} className={styles.white} />
      <Coins weight={DUO} x={148} y={56} size={36} className={styles.amber} />
      <Say x={144} y={112}>
        ID and control
      </Say>
      <rect x="208" y="24" width="104" height="104" rx="8" className={styles.panel} />
      <text x="260" y="44" textAnchor="middle" className={`${styles.chipText} ${styles.white}`}>
        you get
      </text>
      <Headset weight={DUO} x={242} y={56} size={36} className={styles.up} />
      <Say x={260} y={112}>
        easy use, help
      </Say>
      <Say x={202} y={148} tone="muted">
        and you trust the company
      </Say>
    </>
  );
}

/** A smart contract as a vending machine: coins in, the result out, nobody behind the counter */
function Vending() {
  return (
    <>
      <rect x="162" y="10" width="76" height="118" rx="8" className={styles.panel} />
      <rect x="172" y="20" width="56" height="44" rx="4" className={styles.note} />
      <Code weight={DUO} x={184} y={26} size={32} className={styles.white} />
      <circle cx="184" cy="82" r="6" className={styles.badge} />
      <rect x="198" y="76" width="30" height="12" rx="4" className={styles.amberFill} />
      <rect x="174" y="100" width="52" height="18" rx="4" className={styles.note} />
      <Coins weight={DUO} x={94} y={52} size={34} className={styles.amber} />
      <PathArrow
        points={[
          [134, 70],
          [156, 70],
        ]}
        className={styles.muted}
      />
      <Say x={112} y={102}>
        coins in
      </Say>
      <PathArrow
        points={[
          [244, 108],
          [266, 108],
        ]}
        className={styles.muted}
      />
      <Package weight={DUO} x={272} y={90} size={34} className={styles.up} />
      <Say x={286} y={138}>
        result out
      </Say>
      <Say x={198} y={148} tone="muted">
        it runs its code: no clerk
      </Say>
    </>
  );
}

/** Three boxes in a row with arrows between, one icon and a word each */
function Chain({
  steps,
  caption,
}: {
  steps: readonly { label: string; Icon: PeekIcon }[];
  caption: string;
}) {
  return (
    <>
      {steps.map(({ label, Icon }, i) => {
        const x = 86 + i * 80;
        return (
          <g key={label}>
            <rect x={x} y={34} width="64" height="76" rx="8" className={styles.panel} />
            <Icon weight={DUO} x={x + 14} y={44} size={36} className={styles.white} />
            <text
              x={x + 32}
              y={100}
              textAnchor="middle"
              className={`${styles.chipText} ${styles.white}`}
            >
              {label}
            </text>
            {i < steps.length - 1 && (
              <PathArrow
                points={[
                  [x + 66, 72],
                  [x + 78, 72],
                ]}
                className={styles.amber}
              />
            )}
          </g>
        );
      })}
      <Say x={198} y={134}>
        {caption}
      </Say>
    </>
  );
}

/** A DApp: your wallet, a website, and the rules as a contract on the blockchain */
function DappParts() {
  return (
    <Chain
      steps={[
        { label: 'wallet', Icon: Wallet },
        { label: 'website', Icon: Browser },
        { label: 'contract', Icon: Code },
      ]}
      caption="the main rules live on the blockchain"
    />
  );
}

/** Web2: a company keeps your account. Web3: your wallet is your login */
function WebTwoThree() {
  return (
    <>
      <rect x="92" y="22" width="104" height="108" rx="8" className={styles.panel} />
      <text x="144" y="42" textAnchor="middle" className={`${styles.chipText} ${styles.white}`}>
        Web2
      </text>
      <Bank weight={DUO} x={122} y={50} size={44} className={styles.muted} />
      <Say x={144} y={108}>
        a company keeps
      </Say>
      <Say x={144} y={122}>
        your account
      </Say>
      <rect x="208" y="22" width="104" height="108" rx="8" className={styles.panel} />
      <text x="260" y="42" textAnchor="middle" className={`${styles.chipText} ${styles.white}`}>
        Web3
      </text>
      <Wallet weight={DUO} x={238} y={50} size={44} className={styles.amber} />
      <Say x={260} y={108}>
        your wallet
      </Say>
      <Say x={260} y={122}>
        is your login
      </Say>
    </>
  );
}

/** A swap in three moves: connect, check, sign */
function SwapSteps() {
  return (
    <Chain
      steps={[
        { label: 'connect', Icon: PlugsConnected },
        { label: 'check', Icon: MagnifyingGlass },
        { label: 'sign', Icon: PencilSimple },
      ]}
      caption="then the contract swaps"
    />
  );
}

/** One jar of a pool: its coin's real logo over the amount inside (60 wide unless narrower) */
function CoinJar({
  x,
  y,
  symbol,
  amount,
  width = 60,
}: {
  x: number;
  y: number;
  symbol: 'ETH' | 'USDC';
  amount: string;
  width?: number;
}) {
  const middle = x + width / 2;
  return (
    <g>
      <rect x={x + 10} y={y} width={width - 20} height="10" rx="3" className={styles.badge} />
      <rect x={x} y={y + 10} width={width} height="60" rx="12" className={styles.panel} />
      <CoinLogo symbol={symbol} x={middle - 12} y={y + 18} size={24} />
      <text x={middle} y={y + 60} textAnchor="middle" className={styles.badgeText}>
        {amount}
      </text>
    </g>
  );
}

/** A pool as two jars: one coin goes in, the other comes out */
function TwoJars() {
  return (
    <>
      <CoinJar x={120} y={34} symbol="ETH" amount="ETH" />
      <CoinJar x={216} y={34} symbol="USDC" amount="USDC" />
      <PathArrow
        points={[
          [96, 34],
          [118, 48],
        ]}
        className={styles.amber}
      />
      <PathArrow
        points={[
          [280, 48],
          [304, 34],
        ]}
        className={styles.up}
      />
      <Say x={102} y={24} tone="amber">
        put in
      </Say>
      <Say x={298} y={24} tone="up">
        take out
      </Say>
      <Say x={198} y={128}>
        a pool: two jars in a contract
      </Say>
      <Say x={198} y={144} tone="muted">
        the mix sets the price
      </Say>
    </>
  );
}

/** The math card: 10 ETH and 20,000 USDC before, 9 ETH and 22,222 USDC after you take one ETH */
function JarPrice() {
  return (
    <>
      <Say x={134} y={18} tone="muted">
        before
      </Say>
      <CoinJar x={80} y={30} width={52} symbol="ETH" amount="10" />
      <CoinJar x={136} y={30} width={52} symbol="USDC" amount="20,000" />
      <PathArrow
        points={[
          [192, 70],
          [204, 70],
        ]}
        className={styles.muted}
      />
      <Say x={262} y={18} tone="muted">
        after
      </Say>
      <CoinJar x={208} y={30} width={52} symbol="ETH" amount="9" />
      <CoinJar x={264} y={30} width={52} symbol="USDC" amount="22,222" />
      <Say x={198} y={128}>
        take 1 ETH: less ETH, more USDC
      </Say>
      <Say x={198} y={144} tone="amber">
        so the next ETH costs more
      </Say>
    </>
  );
}

/** Liquidity providers fill both jars and get a share of the fees back */
function JarFillers() {
  return (
    <>
      <UsersThree weight={DUO} x={88} y={26} size={44} className={styles.white} />
      <Say x={110} y={84}>
        providers
      </Say>
      <CoinJar x={188} y={26} symbol="ETH" amount="ETH" />
      <CoinJar x={252} y={26} symbol="USDC" amount="USDC" />
      <PathArrow
        points={[
          [140, 40],
          [180, 40],
        ]}
        className={styles.amber}
      />
      <Say x={160} y={30} tone="amber">
        fill
      </Say>
      <PathArrow
        points={[
          [180, 76],
          [140, 76],
        ]}
        className={styles.up}
      />
      <Say x={160} y={94} tone="up">
        fees
      </Say>
      <Say x={198} y={128}>
        fill both, earn a share of fees
      </Say>
      <Say x={198} y={144} tone="down">
        and can end with less than holding
      </Say>
    </>
  );
}

/** A swap's costs, as a receipt */
function SwapCosts() {
  const rows = [
    { y: 52, cost: 'pool fee', to: 'mostly to providers' },
    { y: 76, cost: 'network fee', to: 'to the network' },
    { y: 100, cost: 'price impact', to: 'worse price' },
  ] as const;
  return (
    <>
      <rect x="92" y="14" width="216" height="104" rx="8" className={styles.panel} />
      <text x="106" y="32" className={`${styles.chipText} ${styles.white}`}>
        A swap
      </text>
      {rows.map(({ y, cost, to }) => (
        <g key={cost}>
          <text x="106" y={y} className={`${styles.small} ${styles.amber}`}>
            {cost}
          </text>
          <text x="294" y={y} textAnchor="end" className={`${styles.small} ${styles.white}`}>
            {to}
          </text>
        </g>
      ))}
      <Say x={200} y={142}>
        check the amount you will get
      </Say>
    </>
  );
}

/** The same app on two chains, and a bridge between them */
function OtherChains() {
  return (
    <>
      <Road x1={84} x2={166} y={104} />
      <Road x1={230} x2={312} y={104} />
      <Storefront weight={DUO} x={104} y={48} size={42} className={styles.white} />
      <Storefront weight={DUO} x={250} y={48} size={42} className={styles.white} />
      <Say x={125} y={38}>
        same app
      </Say>
      <Say x={271} y={38}>
        same app
      </Say>
      <path
        d="M168 100 Q198 70 228 100"
        className={`${styles.stroke} ${styles.amber} ${styles.dashed}`}
      />
      <Say x={198} y={74} tone="amber">
        bridge
      </Say>
      <Say x={125} y={132} tone="muted">
        chain A
      </Say>
      <Say x={271} y={132} tone="muted">
        chain B
      </Say>
      <Say x={198} y={150}>
        check your network
      </Say>
    </>
  );
}

/** Two web addresses one letter apart: the official one and a copy */
function SiteCheck() {
  return (
    <>
      <rect x="88" y="26" width="188" height="30" rx="15" className={styles.lockedPanel} />
      <text x="104" y="45" className={`${styles.small} ${styles.white}`}>
        swapdesk.example
      </text>
      <text x="260" y="46" textAnchor="middle" className={`${styles.chipText} ${styles.up}`}>
        ✓
      </text>
      <rect x="88" y="72" width="188" height="30" rx="15" className={styles.brokenPanel} />
      <text x="104" y="91" className={`${styles.small} ${styles.white}`}>
        swapdesc.example
      </text>
      <text x="260" y="92" textAnchor="middle" className={`${styles.chipText} ${styles.down}`}>
        ✕
      </text>
      <MagnifyingGlass weight={DUO} x={278} y={42} size={38} className={styles.white} />
      <Say x={198} y={124}>
        one letter off is another site
      </Say>
      <Say x={198} y={142} tone="muted">
        use the official link
      </Say>
    </>
  );
}

/** A wallet asking for an approval with no limit */
function ApproveAsk() {
  return (
    <>
      <rect x="100" y="12" width="196" height="108" rx="10" className={styles.panel} />
      <text x="114" y="34" className={`${styles.chipText} ${styles.white}`}>
        Your wallet asks
      </text>
      <text x="114" y="56" className={`${styles.small} ${styles.white}`}>
        Approve USDC?
      </text>
      <text x="114" y="76" className={`${styles.small} ${styles.amber}`}>
        Limit: no limit
      </text>
      <Warning weight={DUO} x={252} y={44} size={32} className={styles.amber} />
      <rect x="114" y="88" width="76" height="20" rx="10" className={styles.badge} />
      <text x="152" y="102" textAnchor="middle" className={styles.badgeText}>
        Reject
      </text>
      <rect x="206" y="88" width="76" height="20" rx="10" className={styles.amberFill} />
      <text x="244" y="102" textAnchor="middle" className={styles.tagText}>
        Sign
      </text>
      <Say x={198} y={142}>
        read it before you sign
      </Say>
    </>
  );
}

// ─── Chapter 3, Lesson 10: your first buy ───
// The same flat style (owner's visual Q&A 2026-11-30). No exchange, bank or card brand is drawn, and
// the order summary's figures are the math card's own.

/** The route's five stops in a row, numbered, one icon and one word each */
function BuyRoute() {
  const stops: readonly { Icon: PeekIcon; word: string }[] = [
    { Icon: Key, word: 'key' },
    { Icon: Bank, word: 'place' },
    { Icon: IdentificationCard, word: 'ID' },
    { Icon: Money, word: 'money' },
    { Icon: ListChecks, word: 'order' },
  ];
  return (
    <>
      <line
        x1="100"
        x2="292"
        y1="66"
        y2="66"
        className={`${styles.stroke} ${styles.muted} ${styles.dashed}`}
      />
      {stops.map(({ Icon, word }, i) => {
        const cx = 100 + i * 48;
        return (
          <g key={word}>
            <circle cx={cx} cy="66" r="19" className={styles.panel} />
            <Icon weight={DUO} x={cx - 11} y={55} size={22} className={styles.white} />
            <circle cx={cx - 14} cy="48" r="8" className={styles.badge} />
            <text x={cx - 14} y="52" textAnchor="middle" className={styles.badgeText}>
              {i + 1}
            </text>
            <text x={cx} y="104" textAnchor="middle" className={`${styles.small} ${styles.white}`}>
              {word}
            </text>
          </g>
        );
      })}
      <Say x={196} y={140} tone="muted">
        from cash to coin
      </Say>
    </>
  );
}

/** An ID document and a selfie, and where they may be sent */
function IdCheck() {
  return (
    <>
      <rect x="92" y="30" width="116" height="76" rx="10" className={styles.panel} />
      <IdentificationCard weight={DUO} x={126} y={38} size={48} className={styles.white} />
      <Say x={150} y={98}>
        ID document
      </Say>
      <rect
        x="224"
        y="30"
        width="76"
        height="76"
        rx="10"
        className={`${styles.stroke} ${styles.amber} ${styles.dashed}`}
      />
      <User weight={DUO} x={240} y={38} size={44} className={styles.white} />
      <Say x={262} y={98}>
        selfie
      </Say>
      <Say x={196} y={128}>
        name, birth date, address, photo
      </Say>
      <Say x={196} y={146} tone="amber">
        only in the real app or site
      </Say>
    </>
  );
}

/** Two ways to put money in, leading to the Buy button */
function PayIn() {
  return (
    <>
      <Bank weight={DUO} x={96} y={22} size={42} className={styles.white} />
      <Say x={117} y={78}>
        bank
      </Say>
      <CreditCard weight={DUO} x={96} y={86} size={42} className={styles.white} />
      <Say x={117} y={142}>
        card
      </Say>
      <PathArrow
        points={[
          [146, 46],
          [196, 70],
        ]}
        className={styles.muted}
      />
      <PathArrow
        points={[
          [146, 104],
          [196, 84],
        ]}
        className={styles.muted}
      />
      <rect x="206" y="60" width="86" height="34" rx="17" className={styles.amberFill} />
      <text x="249" y="82" textAnchor="middle" className={styles.tagText}>
        Buy
      </text>
      <Say x={249} y={122}>
        check price
      </Say>
      <Say x={249} y={138}>
        and fees first
      </Say>
    </>
  );
}

/** The last screen before confirming: the math card's own figures */
function LastScreen() {
  const rows = [
    { y: 50, name: 'You pay', value: '$200', tone: 'white' as const },
    { y: 70, name: 'Card fee', value: '$6', tone: styles.amber },
    { y: 90, name: 'Trading fee', value: '≈ $0.19', tone: styles.amber },
    { y: 114, name: 'You get', value: '≈ 0.00323 BTC', tone: styles.up },
  ];
  return (
    <>
      <rect x="92" y="14" width="216" height="114" rx="8" className={styles.panel} />
      <text x="106" y="32" className={`${styles.chipText} ${styles.white}`}>
        BTC at $60,000
      </text>
      {rows.map(({ y, name, value, tone }) => (
        <g key={name}>
          <text x="106" y={y} className={`${styles.small} ${styles.white}`}>
            {name}
          </text>
          <text x="294" y={y} textAnchor="end" className={`${styles.small} ${tone}`}>
            {value}
          </text>
        </g>
      ))}
      <Say x={200} y={148}>
        read it before you confirm
      </Say>
    </>
  );
}

/** The way back: to an exchange, sell there, then withdraw to your bank */
function CashOut() {
  return (
    <Chain
      steps={[
        { label: 'exchange', Icon: ArrowsLeftRight },
        { label: 'sell', Icon: Coins },
        { label: 'bank', Icon: Bank },
      ]}
      caption="sell there, then withdraw"
    />
  );
}

/** A pushy message with a countdown. No advice in the picture: Your call shows it too, and the
 * answer is the learner's to find */
function HurryTrap() {
  return (
    <>
      <rect x="92" y="46" width="164" height="68" rx="12" className={styles.brokenPanel} />
      <text x="106" y="72" className={`${styles.chipText} ${styles.white}`}>
        Only 10 minutes left!
      </text>
      <text x="106" y="94" className={`${styles.small} ${styles.white}`}>
        Tap here now
      </text>
      <Clock weight={DUO} x={266} y={42} size={38} className={styles.amber} />
      <Warning weight={DUO} x={266} y={86} size={38} className={styles.amber} />
    </>
  );
}

// ─── Lesson 10's neighbour, Lesson 11: reading a trading pair (owner's visual Q&A 2026-11-30) ───

/** One big pair tag: the first name is the base, the second the quote */
function PairParts() {
  return (
    <>
      <rect x="96" y="44" width="206" height="56" rx="28" className={styles.panel} />
      <CoinLogo symbol="BTC" x={108} y={58} size={28} />
      <text x="160" y="78" textAnchor="middle" className={styles.bigNumber}>
        BTC
      </text>
      <text x="198" y="78" textAnchor="middle" className={`${styles.bigNumber} ${styles.muted}`}>
        /
      </text>
      <rect x="212" y="50" width="84" height="44" rx="22" className={styles.badge} />
      <CoinLogo symbol="USDT" x={218} y={58} size={28} />
      <text x="268" y="77" textAnchor="middle" className={styles.badgeText}>
        USDT
      </text>
      <Say x={146} y={36} tone="amber">
        base
      </Say>
      <Say x={254} y={36} tone="up">
        quote
      </Say>
      <Say x={146} y={122}>
        what you trade
      </Say>
      <Say x={254} y={122}>
        what pays
      </Say>
    </>
  );
}

/** Buy gives the quote and gets the base; Sell does the reverse (spot) */
function PairArrows() {
  const rows = [
    { y: 16, tag: 'Buy', from: 'USDT', to: 'BTC' },
    { y: 82, tag: 'Sell', from: 'BTC', to: 'USDT' },
  ] as const;
  return (
    <>
      {rows.map(({ y, tag, from, to }) => (
        <g key={tag}>
          <rect x="92" y={y + 6} width="52" height="24" rx="12" className={styles.amberFill} />
          <text x="118" y={y + 23} textAnchor="middle" className={styles.tagText}>
            {tag}
          </text>
          <CoinLogo symbol={from} x={160} y={y} size={36} />
          <PathArrow
            points={[
              [208, y + 18],
              [244, y + 18],
            ]}
            className={styles.amber}
          />
          <CoinLogo symbol={to} x={256} y={y} size={36} />
          <Say x={178} y={y + 52}>
            you give
          </Say>
          <Say x={274} y={y + 52}>
            you get
          </Say>
        </g>
      ))}
    </>
  );
}

/** Four pairs with their quote lit: the quote can be a stablecoin, a coin or ordinary money */
function QuoteCoins() {
  const tags = [
    { x: 92, y: 24, base: 'BTC', quote: 'USDT' },
    { x: 204, y: 24, base: 'BTC', quote: 'USDC' },
    { x: 92, y: 74, base: 'ETH', quote: 'BTC' },
    { x: 204, y: 74, base: 'BTC', quote: 'EUR' },
  ];
  return (
    <>
      {tags.map(({ x, y, base, quote }) => (
        <g key={`${base}/${quote}`}>
          <rect x={x} y={y} width="104" height="38" rx="19" className={styles.panel} />
          <text x={x + 12} y={y + 24} className={`${styles.chipText} ${styles.white}`}>
            {base}
          </text>
          <text x={x + 42} y={y + 24} className={`${styles.chipText} ${styles.muted}`}>
            /
          </text>
          <rect x={x + 52} y={y + 6} width="46" height="26" rx="13" className={styles.badge} />
          <text x={x + 75} y={y + 24} textAnchor="middle" className={styles.badgeText}>
            {quote}
          </text>
        </g>
      ))}
      <Say x={198} y={140} tone="muted">
        the lit name is the quote
      </Say>
    </>
  );
}

/** USDC/USDT: two coins that both aim at $1, so the price hugs 1 (a drawn example, not real data) */
function SteadyPair() {
  const wiggle: readonly Point[] = [
    [168, 66],
    [186, 70],
    [204, 64],
    [222, 69],
    [240, 65],
    [258, 70],
    [276, 66],
    [292, 68],
  ];
  const d = wiggle.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');
  return (
    <>
      <CoinLogo symbol="USDC" x={94} y={30} size={36} />
      <CoinLogo symbol="USDT" x={94} y={78} size={36} />
      <rect x="146" y="26" width="158" height="92" rx="8" className={styles.panel} />
      <line
        x1="160"
        x2="296"
        y1="68"
        y2="68"
        className={`${styles.stroke} ${styles.muted} ${styles.dashed}`}
      />
      <text x="156" y="42" className={`${styles.small} ${styles.muted}`}>
        USDC/USDT
      </text>
      <path d={d} className={`${styles.stroke} ${styles.up}`} />
      <text x="156" y="108" className={`${styles.small} ${styles.white}`}>
        close to 1
      </text>
      <Say x={225} y={140} tone="muted">
        a goal, not a promise
      </Say>
    </>
  );
}

/** No direct pair: ADA to USDT, then USDT to LINK, a fee on each hop */
function TwoHops() {
  const coins = [
    { x: 92, symbol: 'ADA', name: 'ADA' },
    { x: 170, symbol: 'USDT', name: 'USDT' },
    { x: 248, symbol: 'LINK', name: 'LINK' },
  ] as const;
  return (
    <>
      {coins.map(({ x, symbol, name }) => (
        <g key={name}>
          <CoinLogo symbol={symbol} x={x} y={40} size={44} />
          <Say x={x + 22} y={104}>
            {name}
          </Say>
        </g>
      ))}
      {[136, 214].map((x, i) => (
        <g key={x}>
          <PathArrow
            points={[
              [x, 62],
              [x + 30, 62],
            ]}
            className={styles.muted}
          />
          <Say x={x + 15} y={46} tone="amber">
            fee
          </Say>
          <Say x={x + 15} y={80}>
            {i === 0 ? 'sell' : 'buy'}
          </Say>
        </g>
      ))}
      <Say x={198} y={134} tone="amber">
        two trades, two fees
      </Say>
    </>
  );
}

/** An exchange's market list, grouped by quote: the BTC tab lit */
function QuoteTabs() {
  const tabs = [
    { x: 102, name: 'USDT', on: false },
    { x: 166, name: 'USDC', on: false },
    { x: 230, name: 'BTC', on: true },
  ];
  const rows = ['ETH/BTC', 'SOL/BTC', 'LINK/BTC'];
  return (
    <>
      <rect x="92" y="14" width="216" height="118" rx="8" className={styles.panel} />
      {tabs.map(({ x, name, on }) => (
        <g key={name}>
          <rect
            x={x}
            y="22"
            width="58"
            height="24"
            rx="12"
            className={on ? styles.amberFill : styles.badge}
          />
          <text
            x={x + 29}
            y="38"
            textAnchor="middle"
            className={on ? styles.tagText : styles.badgeText}
          >
            {name}
          </text>
        </g>
      ))}
      {rows.map((row, i) => (
        <text key={row} x="108" y={72 + i * 22} className={`${styles.chipText} ${styles.white}`}>
          {row}
        </text>
      ))}
      <Say x={200} y={150} tone="muted">
        grouped by the quote
      </Say>
    </>
  );
}

// ─── Chapter 3, Lesson 12: the order book (owner's visual Q&A 2026-12-03: side-by-side columns) ───

/** The made-up LINK/USDT book every card of the lesson uses: best price first */
const BOOK_BIDS = [
  { price: '14.98', size: 5 },
  { price: '14.96', size: 8 },
  { price: '14.92', size: 12 },
] as const;
const BOOK_ASKS = [
  { price: '15.00', size: 4 },
  { price: '15.02', size: 6 },
  { price: '15.05', size: 10 },
] as const;
const BAR_UNIT = 5;
const ROW_Y = [40, 66, 92] as const;

/**
 * Bids in a green column on the left, asks in a red one on the right, prices between. `litBids` and `litAsks` rows
 * ring the best price; `eaten` greys out that many coins of the asks, best price first.
 */
function BookCols({
  litBids = [],
  litAsks = [],
  eaten = 0,
}: {
  litBids?: readonly number[];
  litAsks?: readonly number[];
  eaten?: number;
}) {
  // Coins taken at each ask level, best price first
  const goneAt = BOOK_ASKS.map((_, i) => {
    const before = BOOK_ASKS.slice(0, i).reduce((n, l) => n + l.size, 0);
    return Math.max(0, Math.min(BOOK_ASKS[i].size, eaten - before));
  });
  return (
    <>
      <Say x={122} y={24} tone="up">
        Bids (buy)
      </Say>
      <Say x={282} y={24} tone="down">
        Asks (sell)
      </Say>
      {BOOK_BIDS.map(({ price, size }, i) => (
        <g key={`b${price}`}>
          <g className={styles.up}>
            <rect
              x={152 - size * BAR_UNIT}
              y={ROW_Y[i]}
              width={size * BAR_UNIT}
              height="12"
              rx="3"
              fill="currentColor"
            />
          </g>
          <text
            x="196"
            y={ROW_Y[i] + 10}
            textAnchor="end"
            className={`${styles.small} ${styles.white}`}
          >
            {price}
          </text>
          {litBids.includes(i) && (
            <rect
              x="90"
              y={ROW_Y[i] - 4}
              width="110"
              height="20"
              rx="6"
              className={`${styles.stroke} ${styles.amber}`}
            />
          )}
        </g>
      ))}
      {BOOK_ASKS.map(({ price, size }, i) => {
        const gone = goneAt[i];
        return (
          <g key={`a${price}`}>
            <text x="208" y={ROW_Y[i] + 10} className={`${styles.small} ${styles.white}`}>
              {price}
            </text>
            <g className={styles.down}>
              <rect
                x="252"
                y={ROW_Y[i]}
                width={(size - gone) * BAR_UNIT}
                height="12"
                rx="3"
                fill="currentColor"
              />
            </g>
            {gone > 0 && (
              <rect
                x={252 + (size - gone) * BAR_UNIT}
                y={ROW_Y[i]}
                width={gone * BAR_UNIT}
                height="12"
                rx="3"
                className={styles.eaten}
              />
            )}
            {litAsks.includes(i) && (
              <rect
                x="204"
                y={ROW_Y[i] - 4}
                width="108"
                height="20"
                rx="6"
                className={`${styles.stroke} ${styles.amber}`}
              />
            )}
          </g>
        );
      })}
    </>
  );
}

/** The two sides of a book: buyers' bids on one side, sellers' asks on the other */
function BookSides() {
  return (
    <>
      <BookCols />
      <Say x={202} y={130} tone="muted">
        open offers, best price on top
      </Say>
    </>
  );
}

/** The best bid and the best ask are the top row of each side */
function BidAsk() {
  return (
    <>
      <BookCols litBids={[0]} litAsks={[0]} />
      <Say x={146} y={130} tone="amber">
        best bid
      </Say>
      <Say x={258} y={130} tone="amber">
        best ask
      </Say>
    </>
  );
}

/** The spread: the gap between the best bid and the best ask */
function SpreadGap() {
  return (
    <>
      <rect x="96" y="40" width="80" height="40" rx="20" className={styles.panel} />
      <g className={styles.up}>
        <text x="136" y="66" textAnchor="middle" className={styles.chipText} fill="currentColor">
          14.98
        </text>
      </g>
      <rect x="232" y="40" width="80" height="40" rx="20" className={styles.panel} />
      <g className={styles.down}>
        <text x="272" y="66" textAnchor="middle" className={styles.chipText} fill="currentColor">
          15.00
        </text>
      </g>
      <PathArrow
        points={[
          [182, 60],
          [226, 60],
        ]}
        className={styles.amber}
      />
      <Say x={204} y={52} tone="amber">
        0.02
      </Say>
      <Say x={136} y={102}>
        best bid
      </Say>
      <Say x={272} y={102}>
        best ask
      </Say>
      <Say x={204} y={130} tone="muted">
        the spread: the gap between them
      </Say>
    </>
  );
}

/** A buy order reaches the best ask: the two meet, and that is a deal */
function MatchMeet() {
  return (
    <>
      <rect x="92" y="48" width="64" height="30" rx="15" className={styles.amberFill} />
      <text x="124" y="68" textAnchor="middle" className={styles.tagText}>
        Buy
      </text>
      <PathArrow
        points={[
          [162, 63],
          [206, 63],
        ]}
        className={styles.amber}
      />
      <rect x="212" y="46" width="100" height="34" rx="17" className={styles.panel} />
      <g className={styles.down}>
        <text x="262" y="68" textAnchor="middle" className={styles.chipText} fill="currentColor">
          ask 15.00
        </text>
      </g>
      <Say x={124} y={96} tone="muted">
        a new order
      </Say>
      <Say x={262} y={96} tone="muted">
        the best seller
      </Say>
      <Say x={202} y={130} tone="amber">
        they meet: a deal at 15.00
      </Say>
    </>
  );
}

/** Each deal sets a new price; the last one is the price on the chart */
function LastDeal() {
  const deals = [
    { x: 96, price: '15.00' },
    { x: 176, price: '15.02' },
    { x: 256, price: '15.01' },
  ];
  return (
    <>
      {deals.map(({ x, price }, i) => (
        <g key={price}>
          <rect
            x={x}
            y="46"
            width="60"
            height="34"
            rx="17"
            className={i === 2 ? styles.amberFill : styles.panel}
          />
          <text
            x={x + 30}
            y="68"
            textAnchor="middle"
            className={i === 2 ? styles.tagText : `${styles.chipText} ${styles.white}`}
          >
            {price}
          </text>
          {i < 2 && (
            <PathArrow
              points={[
                [x + 64, 63],
                [x + 76, 63],
              ]}
              className={styles.muted}
            />
          )}
        </g>
      ))}
      <Say x={126} y={96} tone="muted">
        deal
      </Say>
      <Say x={206} y={96} tone="muted">
        deal
      </Say>
      <Say x={286} y={96} tone="amber">
        last deal
      </Say>
      <Say x={202} y={130} tone="muted">
        the last deal is the price on the chart
      </Say>
    </>
  );
}

/** A buy of 12 uses up the cheapest asks, then the next, then part of the third */
function BookWalk() {
  return (
    <>
      <BookCols eaten={12} />
      <Say x={202} y={130} tone="amber">
        buy 12: three prices used
      </Say>
    </>
  );
}

/** Two exchanges, two books: the same coin, a different queue on each */
function TwoBooks() {
  const books = [
    { x: 96, name: 'Exchange A', bids: [16, 22], asks: [14, 20] },
    { x: 208, name: 'Exchange B', bids: [6, 8], asks: [5, 9] },
  ];
  return (
    <>
      {books.map(({ x, name, bids, asks }) => (
        <g key={name}>
          <rect x={x - 4} y="30" width="108" height="84" rx="10" className={styles.panel} />
          <Say x={x + 50} y={46} tone="white">
            {name}
          </Say>
          <g className={styles.up}>
            {bids.map((w, i) => (
              <rect
                key={`bid-${w}`}
                x={x + 46 - w}
                y={58 + i * 22}
                width={w}
                height="12"
                rx="3"
                fill="currentColor"
              />
            ))}
          </g>
          <g className={styles.down}>
            {asks.map((w, i) => (
              <rect
                key={`ask-${w}`}
                x={x + 54}
                y={58 + i * 22}
                width={w}
                height="12"
                rx="3"
                fill="currentColor"
              />
            ))}
          </g>
        </g>
      ))}
      <Say x={202} y={140} tone="muted">
        the same coin, a different book
      </Say>
    </>
  );
}

// ─── The sneak peek's own graphic (owner 2026-11-22) ───
// Each lesson's "What you will learn" card carries its own picture, derived from the lesson's topics:
// a numbered path through three or four stops, one icon and a two-line label each, in the order of the
// numbered lines below it. One template for every lesson, so the opening always looks the same.

type PeekIcon = typeof Coins;
interface PeekStop {
  Icon: PeekIcon;
  line1: string;
  line2: string;
}

function PeekMap({ stops }: { stops: readonly PeekStop[] }) {
  const four = stops.length === 4;
  const first = four ? 110 : 124;
  const gap = four ? 57 : 78;
  const middle = first + (gap * (stops.length - 1)) / 2;
  return (
    <>
      <text x={middle} y="24" textAnchor="middle" className={`${styles.small} ${styles.muted}`}>
        in this lesson
      </text>
      <line
        x1={first}
        x2={first + gap * (stops.length - 1)}
        y1="62"
        y2="62"
        className={`${styles.stroke} ${styles.muted} ${styles.dashed}`}
      />
      {stops.map(({ Icon, line1, line2 }, i) => {
        const cx = first + gap * i;
        return (
          <g key={line1}>
            <circle cx={cx} cy="62" r="22" className={styles.panel} />
            <Icon weight={DUO} x={cx - 13} y={49} size={26} className={styles.white} />
            <circle cx={cx - 17} cy="42" r="8" className={styles.badge} />
            <text x={cx - 17} y="46" textAnchor="middle" className={styles.badgeText}>
              {i + 1}
            </text>
            <text x={cx} y="104" textAnchor="middle" className={`${styles.small} ${styles.white}`}>
              {line1}
            </text>
            <text x={cx} y="118" textAnchor="middle" className={`${styles.small} ${styles.white}`}>
              {line2}
            </text>
          </g>
        );
      })}
    </>
  );
}

const peek = (stops: readonly PeekStop[]) => () => <PeekMap stops={stops} />;

const PeekOwnership = peek([
  { Icon: Bank, line1: 'Why it', line2: 'exists' },
  { Icon: Notebook, line1: 'One ledger', line2: 'copied' },
  { Icon: Cube, line1: 'Nodes and', line2: 'blocks' },
  { Icon: UsersThree, line1: 'No one in', line2: 'charge' },
]);
const PeekSwings = peek([
  { Icon: ChartLineUp, line1: 'Swings', line2: 'both ways' },
  { Icon: Newspaper, line1: 'News and', line2: 'hype' },
  { Icon: Stack, line1: 'Thin or', line2: 'deep' },
  { Icon: MagnifyingGlass, line1: 'Check the', line2: 'coin' },
]);
const PeekStyle = peek([
  { Icon: ArrowsLeftRight, line1: 'Trading or', line2: 'investing' },
  { Icon: ChartPieSlice, line1: 'Spreading', line2: 'money' },
  { Icon: Compass, line1: 'Your time,', line2: 'nerves, goals' },
]);
const PeekCoins = peek([
  { Icon: RoadHorizon, line1: 'Coin or', line2: 'token' },
  { Icon: Ticket, line1: 'Token', line2: 'kinds' },
  { Icon: Leaf, line1: 'Altcoin', line2: 'swings' },
  { Icon: MagnifyingGlass, line1: 'Check fast', line2: 'gains' },
]);
const PeekStable = peek([
  { Icon: Coins, line1: 'Steady', line2: 'coins' },
  { Icon: Vault, line1: 'Three', line2: 'kinds' },
  { Icon: Wallet, line1: 'Park and', line2: 'pay' },
  { Icon: Warning, line1: 'Not a', line2: 'promise' },
]);
const PeekWallets = peek([
  { Icon: Key, line1: 'Keys, not', line2: 'coins' },
  { Icon: Bank, line1: 'Who holds', line2: 'the key' },
  { Icon: Note, line1: 'Recovery', line2: 'phrase' },
  { Icon: LockKey, line1: 'Hot and', line2: 'cold' },
]);
const PeekFees = peek([
  { Icon: Bus, line1: 'Send to', line2: 'confirmed' },
  { Icon: Coins, line1: 'Why fees', line2: 'move' },
  { Icon: ChartLineUp, line1: 'A real', line2: 'fee spike' },
  { Icon: MagnifyingGlass, line1: 'Check the', line2: 'fee' },
]);
const PeekDapps = peek([
  { Icon: Bank, line1: 'Using an', line2: 'exchange' },
  { Icon: PlugsConnected, line1: 'DApps and', line2: 'swaps' },
  { Icon: Jar, line1: 'Pools set', line2: 'prices' },
  { Icon: ShieldCheck, line1: 'Stay', line2: 'safe' },
]);

const PeekPairs = peek([
  { Icon: Coins, line1: 'Two', line2: 'names' },
  { Icon: ArrowsLeftRight, line1: 'Give and', line2: 'get' },
  { Icon: Swap, line1: 'Coin to', line2: 'coin' },
  { Icon: ChartLineUp, line1: 'The', line2: 'price' },
]);

const PeekBook = peek([
  { Icon: Stack, line1: 'The book', line2: 'shows' },
  { Icon: ArrowsLeftRight, line1: 'Work out', line2: 'the spread' },
  { Icon: Swap, line1: 'Offers', line2: 'meet' },
  { Icon: Coins, line1: 'Big orders', line2: 'cost more' },
]);

// ─── Chapter 3, Lesson 13: market and limit orders (2026-12-19, UX role) ───
// Flat shapes in the Lesson 12 style: the same LINK/USDT book numbers, a real-looking price chart
// (candles, a white line for the price now, a dashed amber line for a waiting order) and the order
// panel's own tabs. Buy is green and sell red only where they mean a bid and an ask.

/** A price-box scale for the mini charts: bars are [open, close, high, low] in LINK prices */
const MINI = { x: 88, y: 14, width: 148, height: 88 };
type MiniBar = readonly [number, number, number, number];

function MiniChart({ bars, hi, lo }: { bars: readonly MiniBar[]; hi: number; lo: number }) {
  const sy = (v: number) => MINI.y + ((hi - v) / (hi - lo)) * MINI.height;
  const step = MINI.width / bars.length;
  return (
    <>
      <rect
        x={MINI.x - 4}
        y={MINI.y - 6}
        width={MINI.width + 8}
        height={MINI.height + 12}
        rx="6"
        className={styles.panel}
      />
      {bars.map(([open, close, high, low], i) => {
        const cx = MINI.x + step * i + step / 2;
        const top = sy(Math.max(open, close));
        const bottom = sy(Math.min(open, close));
        return (
          <g key={`${open}-${close}-${i}`} className={close >= open ? styles.up : styles.down}>
            <line x1={cx} x2={cx} y1={sy(high)} y2={sy(low)} className={styles.wick} />
            <rect
              x={cx - step * 0.3}
              y={top}
              width={step * 0.6}
              height={Math.max(bottom - top, 1.5)}
              rx="1"
              className={styles.body}
            />
          </g>
        );
      })}
    </>
  );
}

/** A horizontal rule across the mini chart at a price, dashed amber for a waiting order */
function MiniLine({
  price,
  hi,
  lo,
  waiting,
}: {
  price: number;
  hi: number;
  lo: number;
  waiting: boolean;
}) {
  const y = MINI.y + ((hi - price) / (hi - lo)) * MINI.height;
  return waiting ? (
    <g className={styles.amber}>
      <line
        x1={MINI.x - 4}
        x2={MINI.x + MINI.width + 4}
        y1={y}
        y2={y}
        className={`${styles.stroke} ${styles.dashed}`}
      />
    </g>
  ) : (
    <line x1={MINI.x - 4} x2={MINI.x + MINI.width + 4} y1={y} y2={y} className={styles.priceLine} />
  );
}

const LIMIT_BARS: readonly MiniBar[] = [
  [15.08, 15.12, 15.16, 15.04],
  [15.12, 15.05, 15.15, 15.02],
  [15.05, 15.1, 15.12, 15.03],
  [15.1, 15.02, 15.14, 14.98],
  [15.02, 15.07, 15.09, 14.99],
  [15.07, 14.99, 15.1, 14.96],
  [14.99, 15.04, 15.06, 14.96],
  [15.04, 15.0, 15.08, 14.97],
];
const LIMIT_HI = 15.2;
const LIMIT_LO = 14.8;

/** A market order: press buy and you meet the best ask at once */
function MarketNow() {
  return (
    <>
      <rect x="92" y="48" width="72" height="30" rx="15" className={styles.amberFill} />
      <text x="128" y="68" textAnchor="middle" className={styles.tagText}>
        Buy now
      </text>
      <PathArrow
        points={[
          [170, 63],
          [206, 63],
        ]}
        className={styles.amber}
      />
      <rect x="212" y="46" width="100" height="34" rx="17" className={styles.panel} />
      <g className={styles.down}>
        <text x="262" y="68" textAnchor="middle" className={styles.chipText} fill="currentColor">
          ask 15.00
        </text>
      </g>
      <Say x={128} y={96} tone="muted">
        market order
      </Say>
      <Say x={262} y={96} tone="muted">
        the best seller
      </Say>
      <Say x={202} y={130} tone="amber">
        right now, at the best price on offer
      </Say>
    </>
  );
}

/** A limit buy: a dashed line below the price now, where the order waits */
function LimitLine() {
  return (
    <>
      <MiniChart bars={LIMIT_BARS} hi={LIMIT_HI} lo={LIMIT_LO} />
      <MiniLine price={15} hi={LIMIT_HI} lo={LIMIT_LO} waiting={false} />
      <MiniLine price={14.9} hi={LIMIT_HI} lo={LIMIT_LO} waiting />
      <text x="246" y="42" className={`${styles.small} ${styles.white}`}>
        now 15.00
      </text>
      <g className={styles.amber}>
        <text x="246" y="90" className={styles.small} fill="currentColor">
          Limit buy
        </text>
        <text x="246" y="104" className={styles.small} fill="currentColor">
          14.90
        </text>
      </g>
      <Say x={202} y={134} tone="muted">
        a buy waits below the price
      </Say>
    </>
  );
}

const AWAY_BARS: readonly MiniBar[] = [
  [15.0, 15.04, 15.07, 14.98],
  [15.04, 15.1, 15.12, 15.02],
  [15.1, 15.08, 15.14, 15.05],
  [15.08, 15.16, 15.18, 15.06],
  [15.16, 15.22, 15.25, 15.14],
  [15.22, 15.3, 15.32, 15.2],
  [15.3, 15.36, 15.4, 15.28],
  [15.36, 15.44, 15.47, 15.34],
];

/** A waiting buy the price runs away from: it never trades */
function WaitingOrder() {
  return (
    <>
      <MiniChart bars={AWAY_BARS} hi={15.5} lo={14.8} />
      <MiniLine price={14.9} hi={15.5} lo={14.8} waiting />
      <g className={styles.amber}>
        <text x="246" y="94" className={styles.small} fill="currentColor">
          Limit buy
        </text>
        <text x="246" y="108" className={styles.small} fill="currentColor">
          14.90
        </text>
      </g>
      <Say x={202} y={134} tone="muted">
        the price moves away: no trade
      </Say>
    </>
  );
}

/** A quick round trip at the best prices: the spread and a fee each way */
function RoundTrip() {
  return (
    <>
      <rect x="92" y="22" width="88" height="34" rx="17" className={styles.panel} />
      <g className={styles.white}>
        <text x="136" y="44" textAnchor="middle" className={styles.chipText} fill="currentColor">
          buy 15.00
        </text>
      </g>
      <PathArrow
        points={[
          [186, 39],
          [226, 39],
        ]}
        className={styles.muted}
      />
      <rect x="232" y="22" width="88" height="34" rx="17" className={styles.panel} />
      <g className={styles.white}>
        <text x="276" y="44" textAnchor="middle" className={styles.chipText} fill="currentColor">
          sell 14.98
        </text>
      </g>
      <Say x={136} y={72} tone="muted">
        200 USDT in
      </Say>
      <Say x={276} y={72} tone="muted">
        199.73 back
      </Say>
      <Say x={202} y={98} tone="white">
        spread 0.27 + two fees 0.40
      </Say>
      <rect x="130" y="110" width="144" height="30" rx="15" className={styles.amberFill} />
      <text x="202" y="130" textAnchor="middle" className={styles.tagText}>
        costs 0.67 USDT
      </text>
    </>
  );
}

/** The trading screen: a waiting order's labelled line on the chart, the panel's Market and Limit tabs */
function ChartOrders() {
  return (
    <>
      <MiniChart bars={LIMIT_BARS} hi={LIMIT_HI} lo={LIMIT_LO} />
      <MiniLine price={14.9} hi={LIMIT_HI} lo={LIMIT_LO} waiting />
      <rect x="168" y="76" width="64" height="16" rx="8" className={styles.amberFill} />
      <text x="200" y="88" textAnchor="middle" className={styles.tagText}>
        Limit 14.90
      </text>
      <rect x="244" y="14" width="72" height="88" rx="8" className={styles.panel} />
      <rect x="250" y="19" width="60" height="13" rx="4" className={styles.coolFill} />
      <text x="280" y="29" textAnchor="middle" className={styles.badgeText}>
        Market
      </text>
      <rect x="250" y="35" width="60" height="13" rx="4" className={styles.amberFill} />
      <text x="280" y="45" textAnchor="middle" className={styles.tagText}>
        Limit
      </text>
      <rect x="250" y="52" width="60" height="12" rx="4" className={styles.note} />
      <text x="255" y="62" className={`${styles.small} ${styles.white}`}>
        14.90
      </text>
      <rect x="250" y="67" width="60" height="12" rx="4" className={styles.note} />
      <g className={styles.up}>
        <rect x="250" y="84" width="60" height="14" rx="7" fill="currentColor" />
      </g>
      <text x="280" y="94.5" textAnchor="middle" className={styles.tagText}>
        Buy
      </text>
      <Say x={202} y={134} tone="muted">
        a waiting order is a line on the chart
      </Say>
    </>
  );
}

const PeekOrders = peek([
  { Icon: Lightning, line1: 'Market', line2: 'now' },
  { Icon: Target, line1: 'Limit', line2: 'your price' },
  { Icon: Receipt, line1: 'Costs', line2: 'on a trade' },
  { Icon: CursorClick, line1: 'Try it', line2: 'on chart' },
]);

// ─── Chapter 3, Lesson 14: slippage and tolerance (2026-12-19, UX role) ───
// The same flat style: the Lesson 9 jars and the Lesson 12 book are drawn again with the same
// numbers. Amber marks the gap and the floor, white the quote; green and red stay with bids and asks.

/** A pool's two jars again: each swap moves coins between them, so the price you see is a snapshot */
function TwoJarsAgain() {
  return (
    <>
      <CoinJar x={120} y={26} symbol="ETH" amount="10" />
      <CoinJar x={216} y={26} symbol="USDC" amount="20,000" />
      <PathArrow
        points={[
          [96, 40],
          [118, 54],
        ]}
        className={styles.amber}
      />
      <PathArrow
        points={[
          [280, 54],
          [304, 40],
        ]}
        className={styles.muted}
      />
      <Say x={198} y={118} tone="muted">
        every swap moves the coins
      </Say>
      <Say x={198} y={136} tone="amber">
        so the price you see is a snapshot
      </Say>
    </>
  );
}

/** The price expected beside the price got: the gap between them is slippage */
function QuoteVsGot() {
  return (
    <>
      <rect x="92" y="22" width="88" height="34" rx="17" className={styles.panel} />
      <text x="136" y="44" textAnchor="middle" className={`${styles.chipText} ${styles.white}`}>
        15.00
      </text>
      <PathArrow
        points={[
          [186, 39],
          [226, 39],
        ]}
        className={styles.muted}
      />
      <rect x="232" y="22" width="88" height="34" rx="17" className={styles.panel} />
      <text x="276" y="44" textAnchor="middle" className={`${styles.chipText} ${styles.white}`}>
        15.02
      </text>
      <Say x={136} y={72} tone="muted">
        the price you saw
      </Say>
      <Say x={276} y={72} tone="muted">
        the price you got
      </Say>
      <rect x="130" y="92" width="144" height="30" rx="15" className={styles.amberFill} />
      <text x="202" y="112" textAnchor="middle" className={styles.tagText}>
        the gap: slippage
      </text>
      <Say x={202} y={146} tone="muted">
        here 0.02, and it can go your way too
      </Say>
    </>
  );
}

/** The two causes, side by side: the price moves while you wait, or your order is big */
function TwoCauses() {
  const causes = [
    { x: 94, Icon: Clock, name: 'Time', line1: 'the price moves', line2: 'while you wait' },
    { x: 208, Icon: Stack, name: 'Size', line1: 'a big order uses', line2: 'more than the best' },
  ];
  return (
    <>
      {causes.map(({ x, Icon, name, line1, line2 }) => (
        <g key={name}>
          <rect x={x} y="20" width="108" height="86" rx="10" className={styles.panel} />
          <Icon weight={DUO} x={x + 42} y={26} size={24} className={styles.amber} />
          <Say x={x + 54} y={66} tone="white">
            {name}
          </Say>
          <Say x={x + 54} y={82} tone="muted">
            {line1}
          </Say>
          <Say x={x + 54} y={96} tone="muted">
            {line2}
          </Say>
        </g>
      ))}
      <Say x={202} y={134} tone="amber">
        either way, a different price
      </Say>
    </>
  );
}

/** The Lesson 12 book, a buy of 12: three prices used, 180.22 paid for what 180.00 would have bought */
function BookLink() {
  return (
    <>
      <BookCols eaten={12} />
      <Say x={202} y={130} tone="amber">
        buy 12: 180.22 paid, not 180.00
      </Say>
    </>
  );
}

/** A swap's three moments: you see a quote, other swaps land, yours runs */
function QuoteThenSwap() {
  const steps = [
    { x: 96, chip: 'quote', note: 'you look' },
    { x: 176, chip: 'others', note: 'swaps land' },
    { x: 256, chip: 'yours', note: 'it runs' },
  ];
  return (
    <>
      {steps.map(({ x, chip, note }, i) => (
        <g key={chip}>
          <rect
            x={x}
            y="40"
            width="60"
            height="34"
            rx="17"
            className={i === 2 ? styles.amberFill : styles.panel}
          />
          <text
            x={x + 30}
            y="62"
            textAnchor="middle"
            className={i === 2 ? styles.tagText : `${styles.chipText} ${styles.white}`}
          >
            {chip}
          </text>
          {i < 2 && (
            <PathArrow
              points={[
                [x + 64, 57],
                [x + 76, 57],
              ]}
              className={styles.muted}
            />
          )}
          <Say x={x + 30} y={92} tone={i === 2 ? 'amber' : 'muted'}>
            {note}
          </Say>
        </g>
      ))}
      <Say x={202} y={130} tone="muted">
        the quote is for one moment
      </Say>
    </>
  );
}

/** A number line for a swap: the quote, and the floor under it; below the floor the swap is refused */
function ToleranceBar() {
  return (
    <>
      <line x1="100" x2="220" y1="74" y2="74" className={`${styles.stroke} ${styles.muted}`} />
      <line x1="220" x2="286" y1="74" y2="74" className={`${styles.stroke} ${styles.amber}`} />
      <circle cx="220" cy="74" r="6" className={styles.amberFill} />
      <circle cx="286" cy="74" r="6" className={styles.panel} />
      <Say x={220} y={44} tone="amber">
        floor
      </Say>
      <Say x={220} y={58} tone="amber">
        0.09802
      </Say>
      <Say x={286} y={44} tone="white">
        quote
      </Say>
      <Say x={286} y={58} tone="white">
        0.09901
      </Say>
      <Say x={160} y={98} tone="muted">
        refused
      </Say>
      <Say x={254} y={98} tone="amber">
        goes through
      </Say>
      <Say x={202} y={134} tone="muted">
        the least you accept, in ETH
      </Say>
    </>
  );
}

/** The pool before and after another trader’s 500 USDC swap: your 200 USDC now buys less */
function JarsMoved() {
  return (
    <>
      <Say x={134} y={18} tone="muted">
        before
      </Say>
      <CoinJar x={80} y={30} width={52} symbol="ETH" amount="10" />
      <CoinJar x={136} y={30} width={52} symbol="USDC" amount="20,000" />
      <PathArrow
        points={[
          [192, 70],
          [204, 70],
        ]}
        className={styles.muted}
      />
      <Say x={262} y={18} tone="muted">
        after their 500 USDC
      </Say>
      <CoinJar x={208} y={30} width={52} symbol="ETH" amount="9.76" />
      <CoinJar x={264} y={30} width={52} symbol="USDC" amount="20,500" />
      <Say x={198} y={128}>
        your 200 USDC now buys less ETH
      </Say>
      <Say x={198} y={144} tone="amber">
        below the floor: refused
      </Say>
    </>
  );
}

const PeekSlippage = peek([
  { Icon: Camera, line1: 'Why', line2: 'differs' },
  { Icon: Stack, line1: 'On a', line2: 'book' },
  { Icon: Jar, line1: 'Tolerance', line2: 'on a swap' },
  { Icon: ShieldCheck, line1: 'Set it', line2: 'with care' },
]);

const PeekFirstBuy = peek([
  { Icon: Money, line1: 'Cash to', line2: 'coin' },
  { Icon: MagnifyingGlass, line1: 'Check', line2: 'first' },
  { Icon: ArrowUUpLeft, line1: 'The way', line2: 'back' },
  { Icon: Clock, line1: 'No', line2: 'hurry' },
]);

// ─── Chapter 4, Lesson 15: the hype trap (2026-12-19, UX role) ───
// The same flat style. SunCoin is made up: no logo, labelled "made-up example". Green and red keep
// to up and down; amber marks the crowd, the group and the warning.

/** A made-up coin's surge: 1.00 to 10.00 in a week, drawn as a steep climb */
function HypeSurge() {
  return (
    <>
      <Say x={202} y={16} tone="muted">
        SunCoin · made-up example
      </Say>
      <g className={styles.up}>
        <path
          d="M96 122 L120 118 L142 120 L166 104 L188 108 L214 80 L238 70 L262 42 L286 30"
          className={styles.stroke}
        />
      </g>
      <circle cx="96" cy="122" r="4" className={styles.amberFill} />
      <circle cx="286" cy="30" r="4" className={styles.amberFill} />
      <Say x={104} y={142} tone="white">
        1.00
      </Say>
      <Say x={292} y={50} tone="white">
        10.00
      </Say>
      <Say x={176} y={150} tone="amber">
        ten times in a week
      </Say>
    </>
  );
}

/** Early buyers push the price up; the crowd that hears last buys near the top */
function CrowdLast() {
  return (
    <>
      <g className={styles.up}>
        <path d="M96 118 L140 110 L184 84 L228 52 L272 34" className={styles.stroke} />
      </g>
      <User weight={DUO} x={104} y={122} size={22} className={styles.white} />
      <User weight={DUO} x={126} y={122} size={22} className={styles.white} />
      <Say x={128} y={158} tone="muted">
        early buyers
      </Say>
      {[236, 254, 272, 290].map((x) => (
        <User key={x} weight={DUO} x={x - 11} y={58} size={22} className={styles.amber} />
      ))}
      <Say x={262} y={102} tone="amber">
        the crowd
      </Say>
      <Say x={262} y={116} tone="amber">
        arrives last
      </Say>
    </>
  );
}

/** The plot in four beats: buy quietly, buzz, the jump, then the group sells and the price falls */
function PumpPlot() {
  const beats = [
    { x: 112, note: 'quiet buying' },
    { x: 172, note: 'buzz' },
    { x: 232, note: 'group sells' },
    { x: 288, note: 'crash' },
  ];
  return (
    <>
      <g className={styles.muted}>
        <path
          d="M96 112 L128 110 L152 100 L178 62 L204 30 L226 34 L250 96 L276 128 L300 134"
          className={styles.stroke}
        />
      </g>
      <circle cx="204" cy="30" r="4" className={styles.amberFill} />
      <Say x={204} y={20} tone="amber">
        the top
      </Say>
      {beats.map(({ x, note }) => (
        <Say key={note} x={x} y={152} tone={note === 'crash' ? 'down' : 'muted'}>
          {note}
        </Say>
      ))}
    </>
  );
}

/** A fall of 87.5% needs a climb of 700% to win back: a loss and its repair are not the same size */
function FallClimb() {
  return (
    <>
      <rect x="104" y="24" width="30" height="96" rx="3" className={styles.panel} />
      <rect x="104" y="108" width="30" height="12" rx="3" className={styles.amberFill} />
      <Say x={119} y={136} tone="white">
        8.00
      </Say>
      <Say x={150} y={72} tone="down">
        down to 1.00
      </Say>
      <Say x={150} y={86} tone="down">
        lost 87.5%
      </Say>
      <rect x="202" y="108" width="30" height="12" rx="3" className={styles.panel} />
      <rect x="260" y="24" width="30" height="96" rx="3" className={styles.panel} />
      <rect x="260" y="108" width="30" height="12" rx="3" className={styles.amberFill} />
      <PathArrow
        points={[
          [238, 112],
          [256, 112],
        ]}
        className={styles.muted}
      />
      <Say x={217} y={136} tone="white">
        1.00
      </Say>
      <Say x={275} y={136} tone="white">
        8.00
      </Say>
      <Say x={236} y={64} tone="up">
        back up needs
      </Say>
      <Say x={236} y={78} tone="up">
        +700%
      </Say>
    </>
  );
}

/** The six checks as tiles, with the one this card asks lit */
function CheckTile({ lit }: { lit: number }) {
  const tiles = [1, 2, 3, 4, 5, 6];
  return (
    <>
      {tiles.map((n, i) => {
        const x = 100 + (i % 3) * 74;
        const y = 22 + Math.floor(i / 3) * 52;
        return (
          <g key={n}>
            <rect
              x={x}
              y={y}
              width="66"
              height="44"
              rx="10"
              className={n === lit ? styles.amberFill : styles.panel}
            />
            <circle cx={x + 33} cy={y + 22} r="12" className={styles.badge} />
            <text x={x + 33} y={y + 26} textAnchor="middle" className={styles.badgeText}>
              {n}
            </text>
          </g>
        );
      })}
      <Say x={202} y={140} tone="amber">
        six checks, one at a time
      </Say>
      <Say x={202} y={154} tone="muted">
        {`now: check ${lit}`}
      </Say>
    </>
  );
}

const CheckTile1 = () => <CheckTile lit={1} />;
const CheckTile2 = () => <CheckTile lit={2} />;
const CheckTile3 = () => <CheckTile lit={3} />;
const CheckTile5 = () => <CheckTile lit={5} />;
const CheckTile6 = () => <CheckTile lit={6} />;

/** Three wallets that hold 80% of the coins: if one sells, the price can crash */
function HoldersBar() {
  return (
    <>
      <Say x={202} y={18} tone="muted">
        who holds all the coins
      </Say>
      <rect x="96" y="30" width="60" height="36" className={styles.amberFill} />
      <rect x="158" y="30" width="60" height="36" className={styles.amberFill} />
      <rect x="220" y="30" width="40" height="36" className={styles.amberFill} />
      <rect x="262" y="30" width="40" height="36" rx="3" className={styles.panel} />
      <text x="126" y="53" textAnchor="middle" className={styles.tagText}>
        30%
      </text>
      <text x="188" y="53" textAnchor="middle" className={styles.tagText}>
        30%
      </text>
      <text x="240" y="53" textAnchor="middle" className={styles.tagText}>
        20%
      </text>
      <Say x={282} y={53} tone="white">
        20%
      </Say>
      <Say x={176} y={90} tone="amber">
        3 wallets hold 80%
      </Say>
      <Say x={282} y={90} tone="muted">
        the rest
      </Say>
      <Say x={202} y={124} tone="muted">
        if one of them sells,
      </Say>
      <Say x={202} y={138} tone="muted">
        the price can crash
      </Say>
    </>
  );
}

const PeekHype = peek([
  { Icon: Warning, line1: 'Surge', line2: 'warning' },
  { Icon: Megaphone, line1: 'Pump and', line2: 'dump' },
  { Icon: ListChecks, line1: 'Six', line2: 'checks' },
  { Icon: Prohibit, line1: 'Still', line2: 'no proof' },
]);

// ─── Chapter 4, Lesson 16: ten coins, no plan (2026-12-19, UX role) ───
// The same flat style. The coins are letters (made up, no logos). Green and red keep to up and down.

/** A watchlist of ten made-up coins, one pair of eyes */
function Watchlist() {
  const letters = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
  return (
    <>
      <Say x={202} y={16} tone="muted">
        a watchlist of ten · made-up coins
      </Say>
      {letters.map((l, i) => {
        const x = 96 + (i % 5) * 46;
        const y = 28 + Math.floor(i / 5) * 46;
        return (
          <g key={l}>
            <rect x={x} y={y} width="40" height="38" rx="8" className={styles.panel} />
            <text
              x={x + 20}
              y={y + 16}
              textAnchor="middle"
              className={`${styles.small} ${styles.white}`}
            >
              {l}
            </text>
            <g className={i % 3 === 0 ? styles.down : styles.up}>
              <path
                d={`M${x + 8} ${y + 32} L${x + 16} ${y + 26} L${x + 24} ${y + 30} L${x + 32} ${y + 22}`}
                className={styles.stroke}
              />
            </g>
          </g>
        );
      })}
      <Eye weight={DUO} x={190} y={124} size={24} className={styles.amber} />
      <Say x={256} y={142} tone="amber">
        one pair of eyes
      </Say>
    </>
  );
}

/** The fee follows the money moved: one coin of $500 and five of $100 both cost $1.00 */
function FeesStack() {
  return (
    <>
      <Say x={150} y={18} tone="muted">
        $500 in one coin
      </Say>
      <rect x="110" y="26" width="80" height="48" rx="6" className={styles.panel} />
      <text x="150" y="55" textAnchor="middle" className={`${styles.small} ${styles.white}`}>
        $500
      </text>
      <Say x={150} y={96} tone="muted">
        in and out: 0.50 + 0.50
      </Say>
      <Say x={262} y={18} tone="muted">
        $500 in five coins
      </Say>
      {[0, 1, 2, 3, 4].map((i) => (
        <rect
          key={i}
          x={222 + i * 16}
          y="26"
          width="14"
          height="48"
          rx="3"
          className={styles.panel}
        />
      ))}
      <Say x={262} y={96} tone="muted">
        five times 0.20
      </Say>
      <rect x="108" y="110" width="84" height="30" rx="15" className={styles.amberFill} />
      <text x="150" y="130" textAnchor="middle" className={styles.tagText}>
        fee about $1.00
      </text>
      <rect x="220" y="110" width="84" height="30" rx="15" className={styles.amberFill} />
      <text x="262" y="130" textAnchor="middle" className={styles.tagText}>
        fee about $1.00
      </text>
    </>
  );
}

/** One basket: a few eggs, drawn flat */
function Basket({ x, fallen }: { x: number; fallen?: boolean }) {
  return (
    <>
      <path d={`M${x} 92 L${x + 70} 92 L${x + 62} 128 L${x + 8} 128 Z`} className={styles.panel} />
      {[14, 35, 56].map((dx) => (
        <ellipse
          key={dx}
          cx={x + dx}
          cy={fallen ? 118 : 84}
          rx="8"
          ry="10"
          className={fallen ? styles.amberFill : styles.white}
          fill="currentColor"
        />
      ))}
      {fallen && (
        <g className={styles.down}>
          <path d={`M${x + 4} 62 L${x + 66} 124`} className={styles.stroke} />
          <path d={`M${x + 66} 62 L${x + 4} 124`} className={styles.stroke} />
        </g>
      )}
    </>
  );
}

/** Eggs in two baskets: a trip breaks one, not both (and a flood would wet both) */
function EggsBasket() {
  return (
    <>
      <Basket x={106} fallen />
      <Basket x={216} />
      <Say x={141} y={150} tone="down">
        one basket breaks
      </Say>
      <Say x={251} y={150} tone="up">
        the other is whole
      </Say>
      <Say x={202} y={22} tone="muted">
        a flood wets both
      </Say>
    </>
  );
}

/** A plan of three lines, in order: why, when to sell, how much */
function PlanCardThree() {
  const lines = ['1  why I buy', '2  what makes me sell', '3  how much I put in'];
  return (
    <>
      <rect x="104" y="18" width="196" height="116" rx="12" className={styles.panel} />
      <Say x={202} y={40} tone="amber">
        my plan, before the click
      </Say>
      {lines.map((l, i) => (
        <g key={l}>
          <circle cx={124} cy={66 + i * 26} r="9" className={styles.badge} />
          <text x="124" y={70 + i * 26} textAnchor="middle" className={styles.badgeText}>
            {i + 1}
          </text>
          <text x="142" y={70 + i * 26} className={`${styles.small} ${styles.white}`}>
            {l.slice(3)}
          </text>
        </g>
      ))}
    </>
  );
}

const PeekFocus = peek([
  { Icon: Eye, line1: 'Split', line2: 'focus' },
  { Icon: Receipt, line1: 'Costs of', line2: 'trades' },
  { Icon: ChartPieSlice, line1: 'Spreading', line2: 'risk' },
  { Icon: ListChecks, line1: 'A plan', line2: 'of three' },
]);

// ─── Chapter 4, Lesson 17: how much to put in (2026-12-19, UX role) ───
// The same flat style. Accounts and sums are made up; the fall is Bybit's BTCUSDT daily closes of
// 7 and 9 Nov 2022 (as Lesson 3). Green and red keep to up and down; amber marks the sizes.

/** The same fall on two accounts: 22.8% of $200 and of $2,000 */
function SameDrop() {
  return (
    <>
      <Say x={202} y={16} tone="down">
        same fall: 22.8%
      </Say>
      <text x="145" y="136" textAnchor="middle" className={`${styles.small} ${styles.white}`}>
        Lena · $200
      </text>
      <rect x="120" y="112" width="50" height="8" rx="2" className={styles.panel} />
      <g className={styles.down}>
        <rect x="120" y="112" width="50" height="2" fill="currentColor" />
      </g>
      <Say x={145} y={102} tone="down">
        lost $45.60
      </Say>
      <text x="247" y="136" textAnchor="middle" className={`${styles.small} ${styles.white}`}>
        Zoe · $2,000
      </text>
      <rect x="222" y="40" width="50" height="80" rx="3" className={styles.panel} />
      <g className={styles.down}>
        <rect x="222" y="40" width="50" height="18" fill="currentColor" />
      </g>
      <Say x={247} y={32} tone="down">
        lost $456
      </Say>
      <Say x={202} y={152} tone="amber">
        same percent, ten times the money
      </Say>
    </>
  );
}

/** Five losses of 10% in a row, each on what is left: 100 shrinks to about 59 */
function BadRun() {
  const left = [100, 90, 81, 73, 66, 59];
  return (
    <>
      <Say x={202} y={16} tone="muted">
        five losses of 10% in a row
      </Say>
      {left.map((v, i) => {
        const h = Math.round(v * 0.8);
        const x = 100 + i * 34;
        return (
          <g key={v}>
            <rect
              x={x}
              y={124 - h}
              width="24"
              height={h}
              rx="3"
              className={i === left.length - 1 ? styles.amberFill : styles.panel}
            />
            <Say x={x + 12} y={138} tone="white">
              {String(v)}
            </Say>
          </g>
        );
      })}
      <Say x={202} y={154} tone="amber">
        back to 100 needs +69%
      </Say>
    </>
  );
}

/** The exit sets the distance: buy at 100, stop at 95, so the stop is 5% away */
function ExitLine() {
  return (
    <>
      <g className={styles.muted}>
        <path
          d="M100 52 L126 46 L150 50 L176 44 L200 60 L224 82 L246 100"
          className={styles.stroke}
        />
      </g>
      <g className={styles.amber}>
        <line x1="100" x2="270" y1="48" y2="48" className={`${styles.stroke} ${styles.dashed}`} />
      </g>
      <Say x={140} y={38} tone="amber">
        buy at 100
      </Say>
      <g className={styles.down}>
        <line x1="100" x2="270" y1="100" y2="100" className={`${styles.stroke} ${styles.dashed}`} />
        <circle cx="246" cy="100" r="4" fill="currentColor" />
      </g>
      <Say x={140} y={116} tone="down">
        stop at 95
      </Say>
      <g className={styles.muted}>
        <line x1="282" x2="282" y1="48" y2="100" className={styles.stroke} />
      </g>
      <Say x={300} y={78} tone="white">
        5%
      </Say>
      <Say x={202} y={146} tone="amber">
        risk $10 ÷ 0.05 = $200
      </Say>
    </>
  );
}

const PeekSize = peek([
  { Icon: Coins, line1: 'Position', line2: 'size' },
  { Icon: ChartLineUp, line1: 'Same move', line2: 'two sizes' },
  { Icon: Target, line1: 'Risk per', line2: 'trade' },
  { Icon: HandPalm, line1: 'Size from', line2: 'exit' },
]);

// ─── Chapter 4, Lesson 18: one chart is not the whole story (2026-12-19, UX role) ───
// The same flat style. The post is generic: no logo, no real name. The two lines are drawn, not data;
// the real candles are the lesson's chart scene (`twoCharts`), this is its fallback.

/** Two coins over the same days: both lines fall, the smaller coin's a little steeper (no figures) */
function TwoCharts() {
  const panels = [
    { x: 92, name: 'Bitcoin', d: 'M100 52 L122 56 L144 64 L166 70 L182 76' },
    { x: 200, name: 'Solana', d: 'M208 46 L230 56 L252 70 L274 88 L290 100' },
  ];
  return (
    <>
      {panels.map(({ x, name, d }) => (
        <g key={name}>
          <rect x={x} y="26" width="100" height="92" rx="8" className={styles.panel} />
          <Say x={x + 50} y={20} tone="white">
            {name}
          </Say>
          <g className={styles.down}>
            <path d={d} className={styles.stroke} />
          </g>
          <Say x={x + 50} y={134} tone="muted">
            6 Oct to 11 Oct
          </Say>
        </g>
      ))}
      <Say x={202} y={152} tone="amber">
        the same days, side by side
      </Say>
    </>
  );
}

/** A generic post that looked official and was false: no logo, no real name */
function FakeHeadline() {
  return (
    <>
      <rect x="92" y="24" width="222" height="92" rx="10" className={styles.panel} />
      <User weight={DUO} x={102} y={32} size={26} className={styles.white} />
      <Say x={132} y={49} tone="muted" anchor="start">
        a post from an “official” account
      </Say>
      <g className={styles.muted}>
        <line x1="104" x2="288" y1="70" y2="70" className={styles.stroke} />
      </g>
      <Say x={196} y={92} tone="white">
        “Funds approved!”
      </Say>
      <Warning weight={DUO} x={264} y={90} size={24} className={styles.amber} />
      <Say x={196} y={108} tone="down">
        not true
      </Say>
      <Say x={196} y={142} tone="amber">
        the account was hacked
      </Say>
    </>
  );
}

const PeekPicture = peek([
  { Icon: Eye, line1: 'Bigger', line2: 'picture' },
  { Icon: Lightning, line1: 'Fear and', line2: 'greed' },
  { Icon: MagnifyingGlass, line1: 'Check a', line2: 'headline' },
  { Icon: Newspaper, line1: 'Lasting', line2: 'news' },
]);

// ─── Chapter 5, Lesson 19: when the crowd goes home (2026-12-19, UX role) ───
// The same flat style. The figures are Bybit's spot BTCUSDT (public v5 kline API, UTC, November 2025;
// fact check note 82). Amber marks what the card points at; green and red keep to up and down.

/** Bitcoin's average volume in each hour of the day, spot, 3 to 30 Nov 2025 (BTC, rounded) */
const HOURLY_VOLUME = [
  521, 534, 543, 481, 459, 403, 476, 550, 461, 437, 331, 345, 471, 527, 739, 720, 697, 620, 569,
  449, 494, 386, 327, 342,
];

/** 24 bars, one a UTC hour: 14:00 the busiest, 22:00 the quietest */
function HoursBars() {
  const top = Math.max(...HOURLY_VOLUME);
  return (
    <>
      <Say x={202} y={16} tone="muted">
        average trading in each UTC hour
      </Say>
      {HOURLY_VOLUME.map((v, h) => {
        const height = Math.round((v / top) * 84);
        return (
          <rect
            key={h}
            x={96 + h * 9}
            y={116 - height}
            width="6"
            height={height}
            rx="1.5"
            className={h === 14 || h === 22 ? styles.amberFill : styles.panel}
          />
        );
      })}
      {[0, 6, 12, 18].map((h) => (
        <Say key={h} x={99 + h * 9} y={130} tone="muted">
          {String(h)}
        </Say>
      ))}
      <Say x={202} y={143} tone="amber">
        busiest 14:00, about 740
      </Say>
      <Say x={202} y={155} tone="amber">
        quietest 22:00, about 330
      </Say>
    </>
  );
}

/** A weekday against a weekend day: about 13,500 and about 7,800 BTC */
function WeekBars() {
  return (
    <>
      <Say x={202} y={16} tone="muted">
        average a day, Bitcoin spot, November 2025
      </Say>
      <rect x="122" y="30" width="56" height="86" rx="4" className={styles.panel} />
      <Say x={150} y={130} tone="white">
        a weekday
      </Say>
      <Say x={150} y={72} tone="white">
        13,500
      </Say>
      <rect x="226" y="68" width="56" height="48" rx="4" className={styles.amberFill} />
      <Say x={254} y={130} tone="white">
        a weekend day
      </Say>
      <Say x={254} y={60} tone="white">
        7,800
      </Say>
      <Say x={202} y={150} tone="amber">
        about 42% less on the weekend
      </Say>
    </>
  );
}

/** The 20 Nov 2025 23:00 hour: open 88,071, low 86,550, close 86,629 (the widest 23:00 hour of the month) */
function QuietCandle() {
  return (
    <>
      <Say x={202} y={16} tone="muted">
        20 Nov 2025 · 23:00 UTC · spot
      </Say>
      <g className={styles.down}>
        <line x1="202" x2="202" y1="30" y2="112" className={styles.stroke} />
        <rect x="190" y="35" width="24" height="71" rx="2" fill="currentColor" />
      </g>
      <Say x={134} y={42} tone="white">
        open $88,071
      </Say>
      <Say x={270} y={110} tone="white">
        close $86,629
      </Say>
      <Say x={202} y={126} tone="down">
        low $86,550
      </Say>
      <Say x={202} y={150} tone="amber">
        1.6% lower in one quiet hour
      </Say>
    </>
  );
}

/** A day's candle with its high and low: the range is the gap between them */
function RangeBox() {
  return (
    <>
      <Say x={202} y={14} tone="muted">
        one day, Bitcoin spot, 6 Nov 2025
      </Say>
      <g className={styles.muted}>
        <line x1="160" x2="160" y1="28" y2="124" className={styles.stroke} />
      </g>
      <rect x="148" y="52" width="24" height="46" rx="2" className={styles.panel} />
      <g className={styles.amber}>
        <line x1="196" x2="196" y1="28" y2="124" className={styles.stroke} />
        <line x1="190" x2="202" y1="28" y2="28" className={styles.stroke} />
        <line x1="190" x2="202" y1="124" y2="124" className={styles.stroke} />
      </g>
      <Say x={256} y={32} tone="white">
        high 104,205
      </Say>
      <Say x={256} y={80} tone="amber">
        range 3,916
      </Say>
      <Say x={256} y={128} tone="white">
        low 100,289
      </Say>
    </>
  );
}

/** The same day for two coins: the range as a share of the close, Bitcoin 3.9% and Dogecoin 6.7% */
function TwoRanges() {
  return (
    <>
      <Say x={202} y={16} tone="muted">
        6 Nov 2025: range as a share of the close
      </Say>
      <rect x="122" y="68" width="56" height="48" rx="4" className={styles.panel} />
      <Say x={150} y={60} tone="white">
        3.9%
      </Say>
      <Say x={150} y={130} tone="white">
        Bitcoin
      </Say>
      <rect x="226" y="36" width="56" height="80" rx="4" className={styles.amberFill} />
      <Say x={254} y={28} tone="white">
        6.7%
      </Say>
      <Say x={254} y={130} tone="white">
        Dogecoin
      </Say>
      <Say x={202} y={150} tone="amber">
        often, never always
      </Say>
    </>
  );
}

const PeekQuiet = peek([
  { Icon: Clock, line1: 'Busy/quiet', line2: 'hours' },
  { Icon: Stack, line1: 'Thin', line2: 'queues' },
  { Icon: ArrowsLeftRight, line1: 'Daily', line2: 'range' },
  { Icon: Receipt, line1: 'Costs', line2: 'add up' },
]);

// ─── Chapter 5, Lesson 20: when selling feeds selling (2026-12-19, UX role) ───
// The same flat style, made-up accounts (a $100 margin). Red is a sale (a forced sell, a loss) and
// amber what the card points at. Fact check note 83.

/** A $100 margin under a $1,000 position at 10x: the margin is the cushion, a tenth of the size */
function MarginBar() {
  return (
    <>
      <Say x={202} y={16} tone="muted">
        a 10x position
      </Say>
      <rect x="96" y="28" width="200" height="30" rx="4" className={styles.panel} />
      <Say x={196} y={48} tone="white">
        position $1,000
      </Say>
      <rect x="96" y="72" width="20" height="30" rx="4" className={styles.amberFill} />
      <Say x={196} y={92} tone="white">
        margin $100: the cushion
      </Say>
      <Say x={202} y={130} tone="muted">
        losses come out of the margin first
      </Say>
      <Say x={202} y={150} tone="amber">
        10x: $100 holds $1,000
      </Say>
    </>
  );
}

/** A forced sell meets the buyers waiting, best price first, and the price slips down the queue */
function ForcedSell() {
  const bids = [
    { y: 34, w: 84, eaten: true },
    { y: 54, w: 72, eaten: true },
    { y: 74, w: 60, eaten: false },
    { y: 94, w: 48, eaten: false },
  ];
  return (
    <>
      <Say x={202} y={16} tone="muted">
        buyers waiting, best price first
      </Say>
      {bids.map((b) => (
        <rect
          key={b.y}
          x="112"
          y={b.y}
          width={b.w}
          height="14"
          rx="3"
          className={b.eaten ? styles.eaten : styles.offer}
        />
      ))}
      <PathArrow
        points={[
          [292, 52],
          [214, 52],
        ]}
        className={styles.down}
      />
      <Say x={256} y={42} tone="down">
        forced sell
      </Say>
      <Say x={256} y={78} tone="white">
        takes them
      </Say>
      <Say x={256} y={92} tone="white">
        one by one
      </Say>
      <Say x={202} y={130} tone="muted">
        dashed: already taken
      </Say>
      <Say x={202} y={150} tone="amber">
        the price slips down the queue
      </Say>
    </>
  );
}

/** The loop: a fall reaches some liquidation prices, the forced sells push the price lower, and round again */
function CascadeLoop() {
  const boxes = [
    { x: 96, y: 24, text: 'price falls' },
    { x: 218, y: 24, text: 'liquidations' },
    { x: 218, y: 92, text: 'forced sells' },
    { x: 96, y: 92, text: 'price slips' },
  ];
  return (
    <>
      {boxes.map((b) => (
        <g key={b.text}>
          <rect x={b.x} y={b.y} width="90" height="28" rx="6" className={styles.panel} />
          <Say x={b.x + 45} y={b.y + 18} tone="white">
            {b.text}
          </Say>
        </g>
      ))}
      <PathArrow
        points={[
          [190, 38],
          [214, 38],
        ]}
        className={styles.down}
      />
      <PathArrow
        points={[
          [263, 56],
          [263, 88],
        ]}
        className={styles.down}
      />
      <PathArrow
        points={[
          [214, 106],
          [190, 106],
        ]}
        className={styles.down}
      />
      <PathArrow
        points={[
          [141, 88],
          [141, 56],
        ]}
        className={styles.down}
      />
      <Say x={202} y={76} tone="amber">
        and round again
      </Say>
      <Say x={202} y={150} tone="amber">
        one fall feeds the next
      </Say>
    </>
  );
}

/** The same 6% fall, $100 of margin each: a 2x position loses $12, a 10x position $60 */
function TwoLeverageSizes() {
  return (
    <>
      <Say x={202} y={11} tone="muted">
        the same 6% fall, $100 margin each
      </Say>
      <rect x="122" y="99" width="56" height="17" rx="4" className={styles.panel} />
      <Say x={150} y={91} tone="down">
        loses $12
      </Say>
      <Say x={150} y={130} tone="white">
        2x: $200
      </Say>
      <rect x="226" y="32" width="56" height="84" rx="4" className={styles.amberFill} />
      <Say x={254} y={28} tone="down">
        loses $60
      </Say>
      <Say x={254} y={130} tone="white">
        10x: $1,000
      </Say>
      <Say x={202} y={150} tone="amber">
        60% of the margin at 10x
      </Say>
    </>
  );
}

const PeekChain = peek([
  { Icon: Coins, line1: 'Big size,', line2: 'small margin' },
  { Icon: Prohibit, line1: 'Forced', line2: 'close' },
  { Icon: Waves, line1: 'Chain', line2: 'reaction' },
  { Icon: ShieldCheck, line1: 'Your', line2: 'limits' },
]);

// ─── Chapter 6, Lesson 21: a trigger, not a price (2026-12-19, UX role) ───
// The same flat style. One made-up coin, SunCoin at 80.00. Amber marks the stop line and what the card
// points at; red is a sale or a fall. Fact check note 84. The one real figure set is the 8 Nov 2022
// hour of Bybit's BTCUSDT perpetual, drawn (the lesson charts read daily candles only).

/** Overnight: the price slides while the holder sleeps */
function StopNight() {
  return (
    <>
      <Say x={202} y={16} tone="muted">
        overnight
      </Say>
      <Moon weight={DUO} x={96} y={24} size={28} className={styles.amber} />
      <PathArrow
        points={[
          [146, 42],
          [190, 54],
          [234, 82],
          [292, 114],
        ]}
        className={styles.down}
      />
      <Say x={240} y={132} tone="down">
        the price slides
      </Say>
      <Say x={202} y={150} tone="amber">
        no one is watching the screen
      </Say>
    </>
  );
}

/** The price falls to the stop line and the order wakes: a trigger */
function StopTrigger() {
  return (
    <>
      <Say x={202} y={16} tone="muted">
        SunCoin, the last price
      </Say>
      <g className={styles.amber}>
        <line x1="96" x2="304" y1="98" y2="98" className={`${styles.stroke} ${styles.dashed}`} />
      </g>
      <g className={styles.white}>
        <path d="M100 40 L140 46 L180 62 L214 84 L236 98" className={styles.stroke} />
      </g>
      <Say x={126} y={34} tone="white">
        now 80.00
      </Say>
      <BellRinging weight={DUO} x={246} y={70} size={24} className={styles.amber} />
      <Say x={254} y={116} tone="amber">
        stop 76.00
      </Say>
      <Say x={202} y={136} tone="muted">
        nothing happens until the price reaches it
      </Say>
      <Say x={202} y={152} tone="amber">
        it wakes at a price
      </Say>
    </>
  );
}

/** A woken stop becomes a market order: it trades at the best bid, not at a set price */
function StopToMarket() {
  const boxes = [
    { x: 96, a: 'Stop sell', b: 'waits' },
    { x: 170, a: 'Price hits', b: '76.00' },
    { x: 244, a: 'Market', b: 'sale' },
  ];
  return (
    <>
      <Say x={202} y={16} tone="muted">
        a plain stop order
      </Say>
      {boxes.map((b) => (
        <g key={b.a}>
          <rect x={b.x} y="32" width="60" height="44" rx="6" className={styles.panel} />
          <Say x={b.x + 30} y={52} tone="white">
            {b.a}
          </Say>
          <Say x={b.x + 30} y={67} tone="white">
            {b.b}
          </Say>
        </g>
      ))}
      <PathArrow
        points={[
          [158, 54],
          [168, 54],
        ]}
        className={styles.amber}
      />
      <PathArrow
        points={[
          [232, 54],
          [242, 54],
        ]}
        className={styles.amber}
      />
      <Say x={202} y={104} tone="white">
        it trades at once, at the best bid
      </Say>
      <Say x={202} y={124} tone="muted">
        usually near 76.00, often a little below
      </Say>
      <Say x={202} y={150} tone="amber">
        a trigger, not a price
      </Say>
    </>
  );
}

/** A stop-loss line 4.00 (5%) under the price: a sell that waits below */
function StopLossLine() {
  return (
    <>
      <g className={styles.white}>
        <line x1="96" x2="296" y1="48" y2="48" className={styles.priceLine} />
      </g>
      <Say x={146} y={40} tone="white">
        SunCoin 80.00
      </Say>
      <g className={styles.amber}>
        <line x1="96" x2="296" y1="98" y2="98" className={`${styles.stroke} ${styles.dashed}`} />
      </g>
      <Say x={150} y={116} tone="amber">
        stop-loss sell 76.00
      </Say>
      <PathArrow
        points={[
          [262, 54],
          [262, 94],
        ]}
        className={styles.muted}
      />
      <Say x={282} y={76} tone="muted">
        5%
      </Say>
      <Say x={202} y={136} tone="muted">
        a sell that waits below the price
      </Say>
      <Say x={202} y={152} tone="amber">
        it limits a loss, it does not remove one
      </Say>
    </>
  );
}

/** Where the stop lives in the app: the Spot Exits fields and the Perpetual Stop tab */
function StopWhere() {
  return (
    <>
      <rect x="96" y="26" width="104" height="78" rx="6" className={styles.panel} />
      <Say x={148} y={44} tone="white">
        Spot
      </Say>
      <Say x={148} y={62} tone="white">
        Exits: Stop loss
      </Say>
      <Say x={148} y={78} tone="muted">
        TP/SL on your coins
      </Say>
      <Say x={148} y={94} tone="muted">
        no Stop tab
      </Say>
      <rect x="208" y="26" width="104" height="78" rx="6" className={styles.panel} />
      <Say x={260} y={44} tone="white">
        USDT Perpetual
      </Say>
      <Say x={260} y={62} tone="white">
        the Stop tab
      </Say>
      <Say x={260} y={78} tone="muted">
        stop sell below
      </Say>
      <Say x={260} y={94} tone="muted">
        stop buy above
      </Say>
      <Say x={202} y={128} tone="muted">
        on Spot the coins are locked while it waits
      </Say>
      <Say x={202} y={150} tone="amber">
        two places, one idea
      </Say>
    </>
  );
}

/** A limit waits for a better price, a stop for a worse one */
function LimitVsStop() {
  return (
    <>
      <Say x={148} y={20} tone="white">
        Limit sell
      </Say>
      <Say x={256} y={20} tone="white">
        Stop sell
      </Say>
      {[96, 206].map((x) => (
        <g key={x} className={styles.white}>
          <line x1={x} x2={x + 104} y1="76" y2="76" className={styles.priceLine} />
        </g>
      ))}
      <Say x={148} y={92} tone="muted">
        price now
      </Say>
      <Say x={256} y={68} tone="muted">
        price now
      </Say>
      <g className={styles.amber}>
        <line x1="96" x2="200" y1="48" y2="48" className={`${styles.stroke} ${styles.dashed}`} />
        <line x1="206" x2="310" y1="104" y2="104" className={`${styles.stroke} ${styles.dashed}`} />
      </g>
      <Say x={148} y={40} tone="amber">
        waits above
      </Say>
      <Say x={256} y={122} tone="amber">
        waits below
      </Say>
      <Say x={148} y={122} tone="white">
        a better price
      </Say>
      <Say x={256} y={138} tone="white">
        a worse price
      </Say>
      <Say x={202} y={154} tone="amber">
        a limit: the price · a stop: the moment
      </Say>
    </>
  );
}

/** A fast fall: the stop wakes at 76.00 and the sale lands lower (made-up numbers) */
function StopGap() {
  return (
    <>
      <Say x={202} y={16} tone="muted">
        a fast fall, made-up numbers
      </Say>
      <g className={styles.amber}>
        <line x1="96" x2="304" y1="62" y2="62" className={`${styles.stroke} ${styles.dashed}`} />
      </g>
      <Say x={268} y={54} tone="amber">
        stop 76.00
      </Say>
      <g className={styles.white}>
        <path d="M104 34 L150 38 L196 58 L214 104" className={styles.stroke} />
      </g>
      <g className={styles.down}>
        <circle cx="214" cy="104" r="5" fill="currentColor" />
      </g>
      <Say x={268} y={108} tone="down">
        sold at 75.60
      </Say>
      <Say x={202} y={132} tone="white">
        after it wakes, it takes what is on offer
      </Say>
      <Say x={202} y={150} tone="amber">
        a stop is not a promised price
      </Say>
    </>
  );
}

/** The one hour of 8 Nov 2022 (Bybit's BTCUSDT perpetual): open 18,591.5, high 18,712.5, low 16,800, close 18,250.5 */
function GapCandle() {
  return (
    <>
      <Say x={202} y={14} tone="muted">
        perpetual, 8 Nov 2022, 19:00 UTC
      </Say>
      <g className={styles.amber}>
        <line x1="96" x2="310" y1="61" y2="61" className={`${styles.stroke} ${styles.dashed}`} />
      </g>
      <g className={styles.down}>
        <line x1="202" x2="202" y1="30" y2="112" className={styles.stroke} />
        <rect x="190" y="35" width="24" height="15" rx="2" fill="currentColor" />
      </g>
      <Say x={140} y={40} tone="white">
        open 18,591.5
      </Say>
      <Say x={268} y={32} tone="white">
        high 18,712.5
      </Say>
      <Say x={268} y={48} tone="white">
        close 18,250.5
      </Say>
      <Say x={140} y={76} tone="amber">
        a stop at 18,000
      </Say>
      <Say x={202} y={126} tone="down">
        low 16,800
      </Say>
      <Say x={202} y={150} tone="amber">
        about 9.6% under the open, in one hour
      </Say>
    </>
  );
}

/** A trigger forks: a stop-market order fills at once, a stop-limit may never fill */
function StopLimitFork() {
  return (
    <>
      <rect x="96" y="46" width="52" height="34" rx="6" className={styles.panel} />
      <Say x={122} y={67} tone="white">
        trigger
      </Say>
      <PathArrow
        points={[
          [150, 56],
          [178, 44],
        ]}
        className={styles.amber}
      />
      <PathArrow
        points={[
          [150, 70],
          [178, 94],
        ]}
        className={styles.amber}
      />
      <rect x="182" y="24" width="130" height="40" rx="6" className={styles.panel} />
      <Say x={247} y={41} tone="white">
        Stop (market)
      </Say>
      <Say x={247} y={56} tone="muted">
        fills, price not fixed
      </Say>
      <rect x="182" y="76" width="130" height="40" rx="6" className={styles.panel} />
      <Say x={247} y={93} tone="white">
        Stop-limit
      </Say>
      <Say x={247} y={108} tone="muted">
        your price or no fill
      </Say>
      <Say x={202} y={140} tone="amber">
        not available here
      </Say>
    </>
  );
}

const PeekStops = peek([
  { Icon: Clock, line1: 'Trigger', line2: 'not price' },
  { Icon: ShieldCheck, line1: 'Stop', line2: 'loss' },
  { Icon: Warning, line1: 'Jump', line2: 'past it' },
  { Icon: MagnifyingGlass, line1: 'Where to', line2: 'find it' },
]);

// ─── Chapter 6, Lesson 22: in, out with a gain, out with a loss (2026-12-19, UX role) ───
// The same flat style and the same made-up SunCoin at 80.00. Amber marks the exit lines and what the
// card points at; green is a gain, red a loss. Fact check note 85. No real chart: no market data.

/** Zoe's note: three decisions before she clicks */
function PlanThree() {
  const boxes = [
    { x: 96, a: 'In', b: 'buy 80.00', tone: 'white' as const },
    { x: 170, a: 'Out up', b: 'sell 88.00', tone: 'up' as const },
    { x: 244, a: 'Out down', b: 'sell 76.00', tone: 'down' as const },
  ];
  return (
    <>
      <Say x={202} y={16} tone="muted">
        Zoe’s note, before she clicks
      </Say>
      {boxes.map((b) => (
        <g key={b.a}>
          <rect x={b.x} y="30" width="68" height="50" rx="6" className={styles.panel} />
          <Say x={b.x + 34} y={52} tone={b.tone}>
            {b.a}
          </Say>
          <Say x={b.x + 34} y={69} tone="white">
            {b.b}
          </Say>
        </g>
      ))}
      <Say x={202} y={112} tone="white">
        three decisions, made before the click
      </Say>
      <Say x={202} y={150} tone="amber">
        a note with one line is not yet a plan
      </Say>
    </>
  );
}

/** A take-profit line 8.00 above the price: a sell that waits above */
function TakeProfitLine() {
  return (
    <>
      <g className={styles.amber}>
        <line x1="96" x2="296" y1="38" y2="38" className={`${styles.stroke} ${styles.dashed}`} />
      </g>
      <Say x={150} y={30} tone="amber">
        take-profit sell 88.00
      </Say>
      <g className={styles.white}>
        <line x1="96" x2="296" y1="92" y2="92" className={styles.priceLine} />
      </g>
      <Say x={150} y={110} tone="white">
        bought at 80.00
      </Say>
      <PathArrow
        points={[
          [262, 86],
          [262, 44],
        ]}
        className={styles.up}
      />
      <Say x={284} y={68} tone="up">
        10%
      </Say>
      <Say x={202} y={136} tone="muted">
        a sell that waits above the price
      </Say>
      <Say x={202} y={152} tone="amber">
        a gain chosen in advance
      </Say>
    </>
  );
}

/** The size comes from the loss you accept and the stop distance (Lesson 17); picture only */
function SizeFromRisk() {
  return (
    <>
      <Say x={202} y={16} tone="muted">
        from Lesson 17
      </Say>
      <rect x="96" y="30" width="84" height="44" rx="6" className={styles.panel} />
      <Say x={138} y={49} tone="white">
        the loss
      </Say>
      <Say x={138} y={64} tone="white">
        you accept
      </Say>
      <Say x={202} y={57} tone="amber">
        ÷
      </Say>
      <rect x="224" y="30" width="88" height="44" rx="6" className={styles.panel} />
      <Say x={268} y={49} tone="white">
        the stop
      </Say>
      <Say x={268} y={64} tone="white">
        distance
      </Say>
      <PathArrow
        points={[
          [202, 80],
          [202, 98],
        ]}
        className={styles.amber}
      />
      <Say x={202} y={116} tone="white">
        = how much to buy
      </Say>
      <Say x={202} y={136} tone="muted">
        a wider stop means a smaller size
      </Say>
      <Say x={202} y={152} tone="amber">
        the form shows an estimate under each exit
      </Say>
    </>
  );
}

/** Reward against risk: 8.00 up to the target against 4.00 down to the stop */
function RewardRiskLines({
  target,
  entry,
  stop,
  gain,
  loss,
  ratio,
}: {
  target: string;
  entry: string;
  stop: string;
  gain: string;
  loss: string;
  ratio: string;
}) {
  return (
    <>
      <g className={styles.amber}>
        <line x1="96" x2="240" y1="32" y2="32" className={`${styles.stroke} ${styles.dashed}`} />
        <line x1="96" x2="240" y1="104" y2="104" className={`${styles.stroke} ${styles.dashed}`} />
      </g>
      <g className={styles.white}>
        <line x1="96" x2="240" y1="80" y2="80" className={styles.priceLine} />
      </g>
      <Say x={148} y={24} tone="amber">
        {`target ${target}`}
      </Say>
      <Say x={148} y={72} tone="white">
        {`entry ${entry}`}
      </Say>
      <Say x={148} y={120} tone="amber">
        {`stop ${stop}`}
      </Say>
      <PathArrow
        points={[
          [262, 76],
          [262, 36],
        ]}
        className={styles.up}
      />
      <Say x={290} y={54} tone="up">
        {gain}
      </Say>
      <PathArrow
        points={[
          [262, 84],
          [262, 100],
        ]}
        className={styles.down}
      />
      <Say x={290} y={96} tone="down">
        {loss}
      </Say>
      <Say x={202} y={140} tone="muted">
        gain hoped for vs loss accepted
      </Say>
      <Say x={202} y={156} tone="amber">
        {ratio}
      </Say>
    </>
  );
}

const RewardRisk = () => (
  <RewardRiskLines
    target="88.00"
    entry="80.00"
    stop="76.00"
    gain="8.00"
    loss="4.00"
    ratio="2 to 1"
  />
);
const RewardRiskZone = () => (
  <RewardRiskLines
    target="119,500"
    entry="116,000"
    stop="114,500"
    gain="3,500"
    loss="1,500"
    ratio="about 2.33 to 1"
  />
);
const RewardRiskLineUp = () => (
  <RewardRiskLines
    target="57.00"
    entry="50.00"
    stop="47.00"
    gain="7.00"
    loss="3.00"
    ratio="about 2.33 to 1"
  />
);

/** One parcel, two doors: a take-profit and a stop-loss on the same coins; one cancels the other */
function ExitPair() {
  return (
    <>
      <rect x="96" y="22" width="84" height="40" rx="6" className={styles.panel} />
      <Say x={138} y={39} tone="up">
        Take-profit
      </Say>
      <Say x={138} y={54} tone="white">
        sell at 88.00
      </Say>
      <rect x="224" y="22" width="88" height="40" rx="6" className={styles.panel} />
      <Say x={268} y={39} tone="down">
        Stop-loss
      </Say>
      <Say x={268} y={54} tone="white">
        sell at 76.00
      </Say>
      <Say x={202} y={46} tone="amber">
        or
      </Say>
      <PathArrow
        points={[
          [138, 66],
          [166, 88],
        ]}
        className={styles.muted}
      />
      <PathArrow
        points={[
          [268, 66],
          [238, 88],
        ]}
        className={styles.muted}
      />
      <rect x="146" y="92" width="112" height="30" rx="6" className={styles.panel} />
      <Say x={202} y={106} tone="white">
        2.5 SunCoin
      </Say>
      <Say x={202} y={118} tone="muted">
        locked, one lock
      </Say>
      <Say x={202} y={146} tone="amber">
        one fires, the other is cancelled
      </Say>
    </>
  );
}

/** Weeks later: the pair still waits, the coins still locked */
function StaleOrder() {
  return (
    <>
      <Say x={202} y={16} tone="muted">
        weeks later
      </Say>
      <Clock weight={DUO} x={96} y={34} size={36} className={styles.amber} />
      <rect x="146" y="30" width="166" height="62" rx="6" className={styles.panel} />
      <Say x={229} y={50} tone="white">
        Orders: 2 waiting sells
      </Say>
      <Say x={229} y={67} tone="muted">
        the same prices as before
      </Say>
      <Say x={229} y={83} tone="muted">
        the coins still locked
      </Say>
      <Say x={202} y={120} tone="white">
        a plan you dropped can still be waiting
      </Say>
      <Say x={202} y={148} tone="amber">
        open the Orders tab now and then
      </Say>
    </>
  );
}

const PeekOrderPlan = peek([
  { Icon: ListChecks, line1: 'Three', line2: 'parts' },
  { Icon: Target, line1: 'Worth', line2: 'the risk?' },
  { Icon: ArrowsLeftRight, line1: 'Exits', line2: 'together' },
  { Icon: CursorClick, line1: 'Plan', line2: 'and buy' },
]);

// ─── Chapter 7, Lesson 23: several trades, one account (2026-12-19, UX role) ───
// Zoe's three trades at $20 each on $2,000, and SunCoin at 80.00 (made up) with its stop and its
// liquidation line. Flat shapes in the Lesson 21 style; amber marks the stop and what the card points at.

/** Three open trades of $20 each: the account feels all three at once */
function ThreeTrades() {
  const boxes = [96, 170, 244];
  return (
    <>
      <Say x={202} y={16} tone="muted">
        Zoe’s account: $2,000
      </Say>
      {boxes.map((x, i) => (
        <g key={x}>
          <rect x={x} y="28" width="68" height="46" rx="6" className={styles.panel} />
          <Say x={x + 34} y={48} tone="white">
            {`Trade ${i + 1}`}
          </Say>
          <Say x={x + 34} y={65} tone="amber">
            risks $20
          </Say>
        </g>
      ))}
      <Say x={202} y={100} tone="white">
        3 × $20 = $60 at risk
      </Say>
      <Say x={202} y={118} tone="muted">
        3% of the account
      </Say>
      <Say x={202} y={146} tone="amber">
        the account feels all three at once
      </Say>
    </>
  );
}

/** Entry 80.00, a stop at 76.00 and the liquidation line near 72.00: the stop must sit first */
function LiqBeyondStop() {
  return (
    <>
      <g className={styles.white}>
        <line x1="96" x2="296" y1="38" y2="38" className={styles.priceLine} />
      </g>
      <Say x={160} y={30} tone="white">
        SunCoin 80.00, 10x long
      </Say>
      <g className={styles.amber}>
        <line x1="96" x2="296" y1="72" y2="72" className={`${styles.stroke} ${styles.dashed}`} />
      </g>
      <Say x={148} y={64} tone="amber">
        stop 76.00
      </Say>
      <g className={styles.down}>
        <line x1="96" x2="296" y1="106" y2="106" className={`${styles.stroke} ${styles.dashed}`} />
      </g>
      <Say x={176} y={98} tone="down">
        liquidation about 72.00
      </Say>
      <Say x={202} y={130} tone="muted">
        a stop at 70.00 comes too late
      </Say>
      <Say x={202} y={150} tone="amber">
        the stop must sit before the liquidation
      </Say>
    </>
  );
}

const PeekExposure = peek([
  { Icon: Stack, line1: 'Trades', line2: 'add up' },
  { Icon: Target, line1: 'Total', line2: 'at risk' },
  { Icon: Warning, line1: 'Stop vs', line2: 'liq. price' },
  { Icon: ListChecks, line1: 'Cut', line2: 'back' },
]);

// ─── Chapter 7, Lesson 24: wild coins, smaller bets (2026-12-19, UX role) ───
// Two made-up coins at 100 (CalmCoin, StormCoin) and Bitcoin's real daily ranges from Bybit spot (14
// full UTC days, 5 to 18 December 2026, drawn to scale). Flat shapes in the Lesson 23 style; amber marks
// the stop and what the card points at.

/** Two weeks of daily bands for two made-up coins at 100: about 3 tall against about 9 tall */
function RangeBand() {
  const calm = [12, 14, 10, 14, 12];
  const storm = [34, 38, 30, 40, 34];
  return (
    <>
      <Say x={202} y={16} tone="muted">
        two weeks of daily bands, both coins at 100
      </Say>
      {calm.map((h, i) => (
        <rect
          key={`c${i}`}
          x={120 + i * 16}
          y={80 - h / 2}
          width="8"
          height={h}
          rx="2"
          className={styles.panel}
        />
      ))}
      {storm.map((h, i) => (
        <rect
          key={`s${i}`}
          x={224 + i * 16}
          y={80 - h / 2}
          width="8"
          height={h}
          rx="2"
          className={styles.amberFill}
        />
      ))}
      <Say x={148} y={126} tone="white">
        CalmCoin
      </Say>
      <Say x={148} y={142} tone="muted">
        about 3 a day
      </Say>
      <Say x={252} y={126} tone="white">
        StormCoin
      </Say>
      <Say x={252} y={142} tone="muted">
        about 9 a day
      </Say>
    </>
  );
}

/** A stop at 95 sits inside StormCoin's usual 9-wide day; a stop at 88 sits past it */
function StopNoise() {
  return (
    <>
      <Say x={202} y={9} tone="muted">
        StormCoin, a usual day about 9
      </Say>
      <rect x="110" y="30" width="180" height="36" rx="4" className={styles.panel} />
      <g className={styles.white}>
        <line x1="110" x2="290" y1="30" y2="30" className={styles.priceLine} />
      </g>
      <Say x={142} y={27} tone="white">
        entry 100
      </Say>
      <g className={styles.down}>
        <line x1="110" x2="290" y1="52" y2="52" className={`${styles.stroke} ${styles.dashed}`} />
      </g>
      <Say x={202} y={45} tone="down">
        stop 95: inside the noise
      </Say>
      <g className={styles.amber}>
        <line x1="110" x2="290" y1="78" y2="78" className={`${styles.stroke} ${styles.dashed}`} />
      </g>
      <Say x={202} y={93} tone="amber">
        stop 88: past the noise
      </Say>
      <Say x={202} y={122} tone="muted">
        the shaded band is a usual day
      </Say>
      <Say x={202} y={150} tone="amber">
        an ordinary day should not reach the stop
      </Say>
    </>
  );
}

/** The same $20 at risk on each coin: 5 coins ($500) at a gap of 4, 1.67 coins ($167) at a gap of 12 */
function TwoCoinSizes() {
  return (
    <>
      <Say x={202} y={16} tone="muted">
        the same $20 at risk, both coins at 100
      </Say>
      <rect x="122" y="40" width="56" height="76" rx="4" className={styles.panel} />
      <Say x={150} y={34} tone="white">
        5 coins
      </Say>
      <Say x={150} y={130} tone="white">
        CalmCoin: gap 4
      </Say>
      <rect x="226" y="93" width="56" height="23" rx="4" className={styles.amberFill} />
      <Say x={254} y={87} tone="white">
        1.67 coins
      </Say>
      <Say x={254} y={130} tone="white">
        StormCoin: gap 12
      </Say>
      <Say x={202} y={150} tone="amber">
        the wilder coin gets the smaller size
      </Say>
    </>
  );
}

/** Bitcoin's real daily ranges on Bybit spot, a quiet stretch then a wilder week, drawn to scale */
function QuietThenWild() {
  const quiet = [3.9, 2.9, 2.8];
  const wild = [6.5, 5.7, 6.2, 5.9, 5.3];
  return (
    <>
      <Say x={202} y={16} tone="muted">
        Bitcoin daily range, share of the close
      </Say>
      {quiet.map((p, i) => (
        <rect
          key={`q${i}`}
          x={100 + i * 18}
          y={112 - p * 8}
          width="12"
          height={p * 8}
          rx="2"
          className={styles.panel}
        />
      ))}
      {wild.map((p, i) => (
        <rect
          key={`w${i}`}
          x={176 + i * 18}
          y={112 - p * 8}
          width="12"
          height={p * 8}
          rx="2"
          className={styles.amberFill}
        />
      ))}
      <Say x={124} y={130} tone="white">
        11 to 13 Dec
      </Say>
      <Say x={124} y={146} tone="muted">
        about 3.2%
      </Say>
      <Say x={218} y={130} tone="white">
        14 to 18 Dec
      </Say>
      <Say x={218} y={146} tone="amber">
        about 5.9%
      </Say>
    </>
  );
}

const PeekWildCoins = peek([
  { Icon: Waves, line1: 'Swings', line2: 'differ' },
  { Icon: ShieldCheck, line1: 'Stop past', line2: 'the noise' },
  { Icon: Coins, line1: 'Wilder,', line2: 'smaller' },
  { Icon: Eye, line1: 'Re-check', line2: 'it' },
]);

// ─── Chapter 7, Lesson 25: many bets, one storm (2026-12-19, UX role) ───
// The red week of 29 July to 5 August 2024 (all nine of our markets, Bybit spot daily closes, drawn to
// scale), two ways two coins can move, Zoe's 50 / 30 / 20 mix (made up) and the same mix after one coin
// doubled. Flat shapes in the Lesson 24 style; amber marks what the card points at.

/** Nine bars, one per market, every one down: the change from 29 July to 5 August 2024 */
function SameWeek() {
  const rows: readonly [string, number][] = [
    ['BTC', 19.1],
    ['BNB', 19.1],
    ['XRP', 18.8],
    ['ADA', 22.6],
    ['DOGE', 26.5],
    ['ETH', 27.1],
    ['AVAX', 27.6],
    ['SOL', 28.9],
    ['LINK', 29.9],
  ];
  return (
    <>
      <Say x={202} y={12} tone="muted">
        change from 29 July to 5 August 2024
      </Say>
      {rows.map(([name, pct], i) => {
        const y = 22 + i * 15;
        return (
          <g key={name}>
            <text x="124" y={y + 9} textAnchor="end" className={`${styles.small} ${styles.white}`}>
              {name}
            </text>
            <rect
              x="130"
              y={y}
              width={pct * 4}
              height="10"
              rx="2"
              className={`${styles.down} ${styles.body}`}
            />
            <text
              x={134 + pct * 4}
              y={y + 9}
              textAnchor="start"
              className={`${styles.small} ${styles.muted}`}
            >
              {`−${pct}%`}
            </text>
          </g>
        );
      })}
    </>
  );
}

/** Two coins that move together (left) and two that move apart (right) */
function TogetherApart() {
  return (
    <>
      <Say x={146} y={22} tone="amber">
        together
      </Say>
      <g className={styles.white}>
        <path d="M100 70 L124 50 L148 76 L172 56" className={styles.stroke} />
      </g>
      <g className={styles.amber}>
        <path d="M100 84 L124 64 L148 90 L172 70" className={`${styles.stroke} ${styles.dashed}`} />
      </g>
      <Say x={146} y={116} tone="muted">
        two boats, one rope
      </Say>
      <Say x={262} y={22} tone="muted">
        apart
      </Say>
      <g className={styles.white}>
        <path d="M216 76 L240 56 L264 70 L288 50" className={styles.stroke} />
      </g>
      <g className={styles.amber}>
        <path d="M216 56 L240 76 L264 60 L288 82" className={`${styles.stroke} ${styles.dashed}`} />
      </g>
      <Say x={202} y={146} tone="amber">
        many coins can still be one bet
      </Say>
    </>
  );
}

/** Zoe's $1,000 as one bar of 50 / 30 / 20, a bad day's falls under each part, and the loss */
function MixBars() {
  return (
    <>
      <Say x={146} y={22} tone="white">
        large coin
      </Say>
      <Say x={226} y={22} tone="white">
        smaller
      </Say>
      <Say x={276} y={22} tone="white">
        stable
      </Say>
      <rect x="96" y="30" width="100" height="26" rx="4" className={styles.panel} />
      <rect x="196" y="30" width="60" height="26" rx="4" className={styles.amberFill} />
      <rect x="256" y="30" width="40" height="26" rx="4" className={styles.coolFill} />
      <Say x={146} y={48} tone="white">
        50%
      </Say>
      <text x="226" y="48" textAnchor="middle" className={styles.chipText}>
        30%
      </text>
      <Say x={276} y={48} tone="white">
        20%
      </Say>
      <Say x={202} y={78} tone="muted">
        a bad day
      </Say>
      <Say x={146} y={96} tone="down">
        −10%
      </Say>
      <Say x={226} y={96} tone="down">
        −20%
      </Say>
      <Say x={276} y={96} tone="muted">
        0%
      </Say>
      <Say x={202} y={126} tone="white">
        the mix loses 11%
      </Say>
      <Say x={202} y={146} tone="amber">
        $1,000 × 0.11 = $110
      </Say>
    </>
  );
}

/** The same mix before and after the smaller coin doubled: 50 / 30 / 20 of $1,000, then about 38 / 46 / 15 of $1,300 */
function DriftPie() {
  return (
    <>
      <Say x={202} y={14} tone="muted">
        the smaller coin doubles
      </Say>
      <Say x={202} y={32} tone="white">
        before: $1,000
      </Say>
      <rect x="96" y="38" width="100" height="22" rx="4" className={styles.panel} />
      <rect x="196" y="38" width="60" height="22" rx="4" className={styles.amberFill} />
      <rect x="256" y="38" width="40" height="22" rx="4" className={styles.coolFill} />
      <Say x={146} y={54} tone="white">
        50%
      </Say>
      <text x="226" y="54" textAnchor="middle" className={styles.chipText}>
        30%
      </text>
      <Say x={276} y={54} tone="white">
        20%
      </Say>
      <Say x={202} y={84} tone="white">
        after: $1,300
      </Say>
      <rect x="96" y="90" width="77" height="22" rx="4" className={styles.panel} />
      <rect x="173" y="90" width="92" height="22" rx="4" className={styles.amberFill} />
      <rect x="265" y="90" width="31" height="22" rx="4" className={styles.coolFill} />
      <Say x={134} y={106} tone="white">
        $500
      </Say>
      <text x="219" y="106" textAnchor="middle" className={styles.chipText}>
        $600
      </text>
      <Say x={280} y={106} tone="white">
        $200
      </Say>
      <Say x={202} y={140} tone="amber">
        the smaller coin is now about 46%
      </Say>
    </>
  );
}

const PeekSpreadRisk = peek([
  { Icon: Waves, line1: 'Coins fall', line2: 'alone?' },
  { Icon: ChartPieSlice, line1: 'Spread', line2: 'your risk' },
  { Icon: ShieldCheck, line1: 'Stable', line2: 'cushion' },
  { Icon: HandPalm, line1: 'Brakes', line2: 'for a week' },
]);

// ─── Chapter 8, Lesson 26: four speeds of trading (2026-12-19, UX role) ───
// One price line seen through four nested windows (a drawn picture, not candles: the real charts sit on the
// cards before it) and a row of bus tickets for the fares analogy. Flat shapes in the Lesson 25 style;
// amber marks the windows and what the card points at.

/** One price line, four windows from months down to minutes, the same coin through each */
function FourWindows() {
  const windows: readonly [number, number, string, string][] = [
    [100, 196, 'Months', 'position'],
    [150, 146, 'Days', 'swing'],
    [200, 96, 'Hours', 'day'],
    [250, 46, 'Minutes', 'scalp'],
  ];
  return (
    <>
      <Say x={202} y={16} tone="muted">
        one coin, four clocks
      </Say>
      <g className={styles.white}>
        <path
          d="M100 90 L124 64 L148 80 L172 52 L196 70 L220 44 L244 62 L268 40 L296 56"
          className={styles.stroke}
        />
      </g>
      <g className={styles.amber}>
        {windows.map(([x, w], i) => (
          <rect
            key={x}
            x={x}
            y={28 + i * 4}
            width={w}
            height={74 - i * 8}
            rx="3"
            className={`${styles.stroke} ${styles.dashed}`}
            strokeWidth="1.5"
          />
        ))}
      </g>
      {windows.map(([x, , label, name]) => (
        <g key={label}>
          <Say x={x} y={118} tone="white" anchor="start">
            {label}
          </Say>
          <Say x={x} y={132} tone="muted" anchor="start">
            {name}
          </Say>
        </g>
      ))}
      <Say x={202} y={152} tone="amber">
        the clock sets the style
      </Say>
    </>
  );
}

/** Bus tickets: forty rides a day pay forty, two rides a week pay two */
function Fares() {
  const row = (y: number, n: number, filled: boolean) =>
    Array.from({ length: n }, (_, i) => (
      <rect
        key={`${y}-${i}`}
        x={104 + i * 10}
        y={y}
        width="7"
        height="14"
        rx="1.5"
        className={filled ? styles.amberFill : styles.panel}
      />
    ));
  return (
    <>
      <Say x={202} y={18} tone="muted">
        a ticket for every ride
      </Say>
      <Say x={202} y={44} tone="white">
        many rides a day: many tickets
      </Say>
      {row(50, 19, false)}
      <Say x={202} y={96} tone="white">
        2 rides a week: 2 tickets
      </Say>
      {row(102, 2, true)}
      <Say x={202} y={146} tone="amber">
        every trade pays its fee, like a ticket
      </Say>
    </>
  );
}

const PeekSpeeds = peek([
  { Icon: Clock, line1: 'Four', line2: 'speeds' },
  { Icon: Stack, line1: 'Hold', line2: 'time' },
  { Icon: Receipt, line1: 'Costs', line2: 'each' },
  { Icon: Warning, line1: 'Risks', line2: 'of time' },
]);

// ─── Chapter 8, Lesson 27: which speed fits your life (2026-12-19, UX role) ───
// Two blank weeks (made-up Lena and Zoe), a pot on the stove, the same 2% on two account sizes, a desk, and
// four questions. Flat shapes in the Lesson 26 style; amber marks free time and what the card points at.

/** Two weeks as grids: seven days across, four parts of the day down; dark is busy, amber is free */
function WeekGrids() {
  const busy = (free: ReadonlySet<string>, x0: number) =>
    Array.from({ length: 28 }, (_, n) => {
      const col = n % 7;
      const row = Math.floor(n / 7);
      return (
        <rect
          key={n}
          x={x0 + col * 13}
          y={34 + row * 13}
          width="11"
          height="11"
          rx="2"
          className={free.has(`${col}-${row}`) ? styles.amberFill : styles.panel}
        />
      );
    });
  const lena = new Set(['1-2', '4-2', '6-1']);
  const zoe = new Set(['0-0', '1-0', '2-0', '3-0', '4-0', '5-2']);
  return (
    <>
      <Say x={146} y={24} tone="white">
        Lena’s week
      </Say>
      {busy(lena, 100)}
      <Say x={146} y={98} tone="muted">
        a few small gaps
      </Say>
      <Say x={258} y={24} tone="white">
        Zoe’s week
      </Say>
      {busy(zoe, 212)}
      <Say x={258} y={98} tone="muted">
        long morning blocks
      </Say>
      <Say x={202} y={124} tone="muted">
        dark: busy · amber: free
      </Say>
      <Say x={202} y={148} tone="amber">
        the week decides what is possible
      </Say>
    </>
  );
}

/** Two pots: a simmer needs a glance, a fast boil needs you at the pot */
function Pot() {
  const pot = (x: number) => (
    <g className={styles.white}>
      <rect x={x} y={58} width="64" height="36" rx="5" className={styles.panel} />
      <line x1={x - 8} x2={x + 72} y1={58} y2={58} className={styles.stroke} />
      <line x1={x - 8} x2={x - 2} y1={70} y2={70} className={styles.stroke} />
      <line x1={x + 66} x2={x + 72} y1={70} y2={70} className={styles.stroke} />
    </g>
  );
  const flame = (x: number, h: number) => (
    <path
      key={`${x}-${h}`}
      d={`M${x} 118 Q${x - 6} ${118 - h / 2} ${x} ${118 - h} Q${x + 6} ${118 - h / 2} ${x} 118 Z`}
      className={styles.amberFill}
    />
  );
  return (
    <>
      <Say x={146} y={22} tone="white">
        simmer
      </Say>
      {pot(114)}
      {flame(138, 12)}
      {flame(154, 12)}
      <Say x={146} y={136} tone="muted">
        a glance
      </Say>
      <Say x={146} y={148} tone="muted">
        now and then
      </Say>
      <Say x={258} y={22} tone="white">
        fast boil
      </Say>
      {pot(226)}
      {[238, 250, 262, 274].map((x) => flame(x, 24))}
      <g className={styles.amber}>
        <path d="M242 46 Q250 36 258 46 Q266 36 274 46" className={styles.stroke} />
      </g>
      <Say x={258} y={136} tone="muted">
        you at the pot,
      </Say>
      <Say x={258} y={148} tone="muted">
        stirring
      </Say>
    </>
  );
}

/** The same 2% gain as dollars on $500 and on $5,000: ten times the length */
function TwoAccounts() {
  return (
    <>
      <Say x={202} y={20} tone="muted">
        the same 2% gain
      </Say>
      <Say x={146} y={44} tone="white">
        on $500
      </Say>
      <rect x="96" y="50" width="20" height="16" rx="3" className={styles.amberFill} />
      <text x="124" y="62" textAnchor="start" className={`${styles.small} ${styles.amber}`}>
        $10
      </text>
      <Say x={158} y={88} tone="white">
        on $5,000
      </Say>
      <rect x="96" y="94" width="200" height="16" rx="3" className={styles.amberFill} />
      <text x="196" y="106" textAnchor="middle" className={styles.chipText}>
        $100
      </text>
      <Say x={202} y={146} tone="amber">
        same percent, ten times the dollars
      </Say>
    </>
  );
}

/** What each speed asks of the desk: a screen and a steady link, or a phone and your own alarm */
function Desk() {
  return (
    <>
      <Say x={146} y={22} tone="white">
        faster speeds
      </Say>
      <Browser weight={DUO} x={110} y={34} size={34} className={styles.white} />
      <WifiHigh weight={DUO} x={150} y={34} size={34} className={styles.white} />
      <Say x={146} y={92} tone="muted">
        a screen, a steady link
      </Say>
      <Say x={146} y={106} tone="muted">
        no interruptions
      </Say>
      <Say x={262} y={22} tone="white">
        slower speeds
      </Say>
      <DeviceMobile weight={DUO} x={226} y={34} size={34} className={styles.white} />
      <BellRinging weight={DUO} x={266} y={34} size={34} className={styles.amber} />
      <Say x={262} y={92} tone="muted">
        a phone
      </Say>
      <Say x={262} y={106} tone="muted">
        an alarm you set
      </Say>
      <Say x={202} y={140} tone="amber">
        tools are the easiest limit to fix
      </Say>
    </>
  );
}

/** Four questions, four tiles: hours, nerves, money, tools */
function FourQuestions() {
  const tiles = [
    { x: 98, y: 24, Icon: Clock, name: 'Hours', ask: 'how many hours?' },
    { x: 208, y: 24, Icon: Waves, name: 'Nerves', ask: 'how do I feel?' },
    { x: 98, y: 82, Icon: Money, name: 'Money', ask: 'how much?' },
    { x: 208, y: 82, Icon: Browser, name: 'Tools', ask: 'what do I have?' },
  ];
  return (
    <>
      {tiles.map(({ x, y, Icon, name, ask }) => (
        <g key={name}>
          <rect x={x} y={y} width="104" height="52" rx="6" className={styles.panel} />
          <Icon weight={DUO} x={x + 8} y={y + 8} size={24} className={styles.amber} />
          <Say x={x + 66} y={y + 24} tone="white">
            {name}
          </Say>
          <Say x={x + 52} y={y + 43} tone="muted">
            {ask}
          </Say>
        </g>
      ))}
      <Say x={202} y={148} tone="amber">
        four answers point to a speed
      </Say>
    </>
  );
}

const PeekFit = peek([
  { Icon: Clock, line1: 'Your', line2: 'hours' },
  { Icon: Waves, line1: 'Your', line2: 'nerves' },
  { Icon: Money, line1: 'Your', line2: 'money' },
  { Icon: Note, line1: 'Test', line2: 'on paper' },
]);

// ─── Chapter 8, Lesson 28: plan the trade, then trade the plan (2026-12-19, UX role) ───
// The same flat style, our tokens only. Prices are made up (LINK at 15.00); amber marks the plan.

/** Two receipts that look alike: Mia wrote a plan first, Leo bought on a feeling */
function TwoReceipts() {
  const mia = ['entry 15.00', 'stop written', 'target written', 'size written'];
  const leo = ['bought on a feeling', 'no stop', 'sold in a hurry'];
  return (
    <>
      <rect x="92" y="14" width="108" height="124" rx="8" className={styles.panel} />
      <Say x={146} y={32} tone="amber">
        Mia
      </Say>
      {mia.map((l, i) => (
        <Say key={l} x={146} y={54 + i * 16} tone="white">
          {l}
        </Say>
      ))}
      <Say x={146} y={128} tone="down">
        lost about $10
      </Say>
      <rect x="212" y="14" width="108" height="124" rx="8" className={styles.panel} />
      <Say x={266} y={32} tone="muted">
        Leo
      </Say>
      {leo.map((l, i) => (
        <Say key={l} x={266} y={54 + i * 16} tone="muted">
          {l}
        </Say>
      ))}
      <Say x={266} y={128} tone="down">
        lost about $10
      </Say>
      <Say x={202} y={154} tone="amber">
        only Mia can say what to change
      </Say>
    </>
  );
}

/** A trade plan card: entry, stop, target and size, written before the click */
function TradePlanCard() {
  const lines = ['Entry', 'Stop', 'Target', 'Size'];
  return (
    <>
      <rect x="104" y="14" width="196" height="132" rx="12" className={styles.panel} />
      <Note weight={DUO} x={116} y={22} size={22} className={styles.amber} />
      <Say x={222} y={38} tone="amber">
        trade plan, before the click
      </Say>
      {lines.map((l, i) => (
        <g key={l}>
          <circle cx={124} cy={62 + i * 24} r="9" className={styles.badge} />
          <text x="124" y={66 + i * 24} textAnchor="middle" className={styles.badgeText}>
            {i + 1}
          </text>
          <text x="142" y={66 + i * 24} className={`${styles.small} ${styles.white}`}>
            {l}
          </text>
          <line
            x1="196"
            x2="284"
            y1={68 + i * 24}
            y2={68 + i * 24}
            className={`${styles.dashed} ${styles.muted}`}
          />
        </g>
      ))}
    </>
  );
}

/** The pre-flight check: five yes-or-no questions, one "no" means wait */
function Checklist() {
  const rows = [
    'bigger picture looked at?',
    'entry set?',
    'stop set?',
    'size from my loss?',
    'target set?',
  ];
  return (
    <>
      <rect x="104" y="12" width="196" height="122" rx="12" className={styles.panel} />
      <ListChecks weight={DUO} x={114} y={18} size={22} className={styles.amber} />
      <Say x={226} y={32} tone="amber">
        before the click
      </Say>
      {rows.map((l, i) => (
        <g key={l}>
          <circle cx={124} cy={52 + i * 18} r="7" className={styles.badge} />
          <text x="124" y={55 + i * 18} textAnchor="middle" className={styles.badgeText}>
            ?
          </text>
          <text x="140" y={56 + i * 18} className={`${styles.small} ${styles.white}`}>
            {l}
          </text>
        </g>
      ))}
      <Say x={226} y={150} tone="amber">
        one no means wait
      </Say>
    </>
  );
}

/** The Journal tab under the chart: Time and Text columns, a pencil in the header */
function JournalTab() {
  const rows = [
    { t: '11:30', x: 'stop sold, as written' },
    { t: '10:44', x: 'order filled' },
    { t: '10:42', x: 'my plan: buy LINK at 15.00' },
  ];
  return (
    <>
      <rect x="92" y="14" width="224" height="114" rx="8" className={styles.panel} />
      <Say x={122} y={32} tone="amber">
        Journal
      </Say>
      <line x1="92" x2="316" y1="40" y2="40" className={styles.muted} />
      <text x="104" y="56" className={`${styles.small} ${styles.muted}`}>
        Time
      </text>
      <text x="152" y="56" className={`${styles.small} ${styles.muted}`}>
        Text
      </text>
      <PencilSimple weight={DUO} x={288} y={44} size={18} className={styles.amber} />
      {rows.map((r, i) => (
        <g key={r.t}>
          <text x="104" y={76 + i * 20} className={`${styles.small} ${styles.muted}`}>
            {r.t}
          </text>
          <text
            x="152"
            y={76 + i * 20}
            className={`${styles.small} ${i === 2 ? styles.amber : styles.white}`}
          >
            {r.x}
          </text>
        </g>
      ))}
      <Say x={204} y={146} tone="muted">
        newest line first · you add your own
      </Say>
    </>
  );
}

/** A week of journal lines: the same slip shows up again and again */
function JournalPattern() {
  const rows = [
    { d: 'Mon', x: 'bought above my price', hit: true },
    { d: 'Tue', x: 'followed the plan', hit: false },
    { d: 'Wed', x: 'bought above my price', hit: true },
    { d: 'Thu', x: 'skipped the stop', hit: false },
    { d: 'Fri', x: 'bought above my price', hit: true },
  ];
  return (
    <>
      <rect x="92" y="12" width="224" height="132" rx="8" className={styles.panel} />
      {rows.map((r, i) => (
        <g key={r.d}>
          <text x="104" y={34 + i * 22} className={`${styles.small} ${styles.muted}`}>
            {r.d}
          </text>
          <text
            x="140"
            y={34 + i * 22}
            className={`${styles.small} ${r.hit ? styles.amber : styles.white}`}
          >
            {r.x}
          </text>
        </g>
      ))}
      <Say x={204} y={158} tone="amber">
        read what repeats, then test it
      </Say>
    </>
  );
}

const PeekTradePlan = peek([
  { Icon: Note, line1: 'Trade', line2: 'plan' },
  { Icon: ListChecks, line1: 'Ask', line2: 'first' },
  { Icon: Notebook, line1: 'Review', line2: 'it' },
  { Icon: Stack, line1: 'Few', line2: 'trades' },
]);

// ─── Chapter 9, Lesson 29 (2026-12-21): what a chart can and cannot tell you ───
// Drawn shapes for the story, not data: a ledger page of candles, footprints in sand, a calendar date the
// price has already moved for, three people leaning the same way, and a candle with three faded tags.

/** A page of daily candles with no labels, and one "?" where the next one would be */
function ChartRecord() {
  const bars = fromCloses([40, 41, 39.5, 42, 44, 43, 45.5, 44.5, 42.5, 43.5, 41.5, 42.5, 44]);
  return (
    <>
      <rect x="92" y="12" width="224" height="122" rx="10" className={styles.panel} />
      <Candles bars={bars} x={104} y={26} width={166} height={84} />
      <circle cx={292} cy={52} r="11" className={styles.badge} />
      <text x="292" y="56" textAnchor="middle" className={styles.badgeText}>
        ?
      </text>
      <Say x={204} y={152} tone="amber">
        a record, not a crystal ball
      </Say>
    </>
  );
}

const PeekChartIdeas = peek([
  { Icon: ChartLineUp, line1: 'Chart', line2: 'reading' },
  { Icon: Newspaper, line1: 'Known', line2: 'news' },
  { Icon: Compass, line1: 'Trends', line2: 'carry on' },
  { Icon: Prohibit, line1: 'Not a', line2: 'promise' },
]);

/** Footprints in sand: where someone walked and which way they head, and a "?" where they stop */
function Footprints() {
  const prints = Array.from({ length: 8 }, (_, i) => ({
    x: 112 + i * 20,
    y: i % 2 === 0 ? 70 : 84,
    o: 1 - i * 0.1,
  }));
  return (
    <>
      <rect x="92" y="38" width="224" height="68" rx="10" className={styles.panel} />
      <Say x={204} y={28} tone="white">
        footprints in sand
      </Say>
      <g className={styles.muted}>
        {prints.map((f) => (
          <ellipse
            key={f.x}
            cx={f.x}
            cy={f.y}
            rx="7"
            ry="4"
            fill="currentColor"
            fillOpacity={f.o}
          />
        ))}
      </g>
      <circle cx={288} cy={77} r="11" className={styles.badge} />
      <text x="288" y="81" textAnchor="middle" className={styles.badgeText}>
        ?
      </text>
      <Say x={204} y={128} tone="muted">
        where it went and which way
      </Say>
      <Say x={204} y={146} tone="amber">
        not where it will stop
      </Say>
    </>
  );
}

/** A date everyone knows: the price has already bent toward it, then barely moves on the day */
function KnownNews() {
  return (
    <>
      <rect x="92" y="12" width="224" height="104" rx="10" className={styles.panel} />
      <line x1="104" x2="304" y1="104" y2="104" className={`${styles.stroke} ${styles.muted}`} />
      <g className={styles.white}>
        <path d="M106 94 Q150 92 180 76 T 246 56 L 300 55" className={styles.stroke} />
      </g>
      <g className={styles.amber}>
        <line x1="246" x2="246" y1="76" y2="104" className={`${styles.stroke} ${styles.dashed}`} />
        <circle cx="246" cy="42" r="17" className={styles.stroke} />
      </g>
      <CalendarBlank weight={DUO} x={236} y={32} size={20} className={styles.amber} />
      <Say x={246} y={128} tone="amber">
        the day
      </Say>
      <Say x={150} y={128} tone="muted">
        weeks of buying
      </Say>
      <Say x={204} y={148} tone="white">
        a known date is mostly priced in
      </Say>
    </>
  );
}

/** Past candles under the glass: studying a chart is looking at what price did */
function ChartStudy() {
  const bars = fromCloses([40, 42, 41, 43.5, 42.5, 45, 44, 46.5, 45.5, 43.5, 44.5, 42.5, 43]);
  return (
    <>
      <rect x="92" y="8" width="224" height="122" rx="10" className={styles.panel} />
      <Candles bars={bars} x={104} y={22} width={196} height={90} />
      <MagnifyingGlass weight={DUO} x={220} y={46} size={60} className={styles.amber} />
      <Say x={204} y={144} tone="white">
        past prices, in order
      </Say>
      <Say x={204} y={157} tone="amber">
        what price did, not what it will do
      </Say>
    </>
  );
}

/** A plan's four decisions, made before the click; the chart helps most with the stop */
function PlanFour() {
  const boxes = [
    { a: 'Entry', b: 'buy at' },
    { a: 'Stop', b: 'wrong at' },
    { a: 'Target', b: 'sell at' },
    { a: 'Size', b: 'how much' },
  ];
  return (
    <>
      <Say x={204} y={18} tone="muted">
        a plan, before the click
      </Say>
      {boxes.map((box, i) => {
        const x = 96 + i * 55;
        const lit = box.a === 'Stop';
        return (
          <g key={box.a}>
            <rect x={x} y="32" width="51" height="56" rx="6" className={styles.panel} />
            <Say x={x + 25.5} y={56} tone={lit ? 'amber' : 'white'}>
              {box.a}
            </Say>
            <Say x={x + 25.5} y={75} tone={lit ? 'amber' : 'muted'}>
              {box.b}
            </Say>
          </g>
        );
      })}
      <Say x={204} y={118} tone="amber">
        a chart helps most with the stop
      </Say>
      <Say x={204} y={140} tone="white">
        the choice is still yours
      </Say>
    </>
  );
}

/** Three people feeling the same thing, and one made-up shape (fall, pause, bounce) that can end either way */
function CrowdSame() {
  return (
    <>
      <Say x={204} y={16} tone="muted">
        one feeling, three people
      </Say>
      <g className={styles.amber}>
        <path d="M102 28 L140 74 L152 66 L164 72 L178 56" className={styles.stroke} />
      </g>
      <g className={styles.white}>
        <path d="M178 56 L228 32" className={`${styles.stroke} ${styles.dashed}`} />
        <path d="M178 56 L228 80" className={`${styles.stroke} ${styles.dashed}`} />
      </g>
      <Say x={272} y={60} tone="white">
        either way
      </Say>
      {[130, 204, 278].map((x) => (
        <User key={x} weight={DUO} x={x - 13} y={88} size={26} className={styles.white} />
      ))}
      <Say x={204} y={132} tone="white">
        similar feelings, similar shapes
      </Say>
      <Say x={204} y={147} tone="amber">
        made up: a tendency, not a rule
      </Say>
    </>
  );
}

/** One candle shows what happened; three faded tags show what it cannot say */
function ChartCannot() {
  const tags = ['why?', 'what next?', 'how much?'];
  return (
    <>
      <g className={styles.up}>
        <line x1="130" x2="130" y1="26" y2="116" className={styles.wick} />
        <rect x="120" y="50" width="20" height="46" rx="2" className={styles.body} />
      </g>
      {tags.map((t, i) => (
        <g key={t}>
          <line
            x1="146"
            x2="206"
            y1={73}
            y2={40 + i * 33}
            className={`${styles.stroke} ${styles.guideLine} ${styles.muted}`}
          />
          <rect x="208" y={28 + i * 33} width="96" height="24" rx="6" className={styles.eaten} />
          <Say x={256} y={44 + i * 33} tone="muted">
            {t}
          </Say>
        </g>
      ))}
      <Say x={204} y={146} tone="amber">
        a candle shows what happened
      </Say>
    </>
  );
}

// ─── Chapter 9, Lesson 30 (2026-12-21): reading one candle ───
// Real candles from Bybit's spot market (BTCUSDT, UTC, fetched 2026-12-21). Each is drawn to its own
// high-to-low range, except the hours and the day they make, which share one scale.

/** One candle drawn from its four prices on a given price-to-height scale */
function Ohlc({
  c,
  cx,
  w,
  sy,
}: {
  c: CandleShape;
  cx: number;
  w: number;
  sy: (v: number) => number;
}) {
  const top = sy(Math.max(c.open, c.close));
  const bottom = sy(Math.min(c.open, c.close));
  return (
    <g className={c.close >= c.open ? styles.up : styles.down}>
      <line x1={cx} x2={cx} y1={sy(c.high)} y2={sy(c.low)} className={styles.wick} />
      <rect
        x={cx - w / 2}
        y={top}
        width={w}
        height={Math.max(bottom - top, 1.5)}
        rx="1"
        className={styles.body}
      />
    </g>
  );
}

/** A scale that puts `hi` at `top` and `lo` at `bottom` */
const scaleTo = (lo: number, hi: number, top: number, bottom: number) => (v: number) =>
  top + ((hi - v) / (hi - lo)) * (bottom - top);

/** A candle's own scale: its low at the bottom, its high at the top */
const own = (c: CandleShape, top: number, bottom: number) => scaleTo(c.low, c.high, top, bottom);

const AUG_20: CandleShape = { open: 69338.4, high: 73406.5, low: 68907.3, close: 73022.1 };
const JAN_23: CandleShape = { open: 89557.9, high: 91230.5, low: 88559.2, close: 89600.9 };
const NOV_21: CandleShape = { open: 58951.6, high: 61000, low: 55120, close: 60214.7 };
const APR_14: CandleShape = { open: 74415.6, high: 76050, low: 73808.3, close: 74144.4 };

/** The 24 hourly candles of 21 November 2026 (open, high, low, close), 00:00 to 23:00 UTC */
const NOV_21_HOURS: CandleShape[] = (
  [
    [58951.6, 59170, 58881.3, 59031],
    [59031, 59244.7, 58909.8, 59030.6],
    [59030.6, 59083.1, 58577.4, 58601.8],
    [58601.8, 58601.8, 56375, 56736.7],
    [56736.7, 56843.2, 55544.4, 56298.3],
    [56298.3, 56509.3, 55713.9, 55798.7],
    [55798.7, 58112.6, 55120, 58055],
    [58055, 58666.6, 57732, 57999.6],
    [57999.6, 58146.7, 57385.6, 57807.2],
    [57807.2, 58104.3, 57767.9, 58021.7],
    [58021.7, 58219.9, 57838.9, 57938],
    [57938, 58649.3, 57862.9, 58209.9],
    [58209.9, 59166.5, 58138.5, 58864.3],
    [58864.3, 60935.4, 58805.2, 60554.2],
    [60554.2, 61000, 60159.3, 60339],
    [60339, 60502.7, 59685.6, 59939.6],
    [59939.6, 60253.4, 59782.6, 60058.4],
    [60058.4, 60343.8, 59950.6, 60079.3],
    [60079.3, 60251, 60066.9, 60165.7],
    [60165.7, 60476.5, 60110.8, 60365.7],
    [60365.7, 60502.4, 60306.3, 60460.3],
    [60460.3, 60570, 60341.2, 60480.3],
    [60480.3, 60480.5, 60119.1, 60155.5],
    [60155.5, 60335.9, 59985.4, 60214.7],
  ] as const
).map(([open, high, low, close]) => ({ open, high, low, close }));

/** Seven daily candles, 17 to 23 November 2026: each opens at the price the one before closed at */
const NOV_17_TO_23: CandleShape[] = (
  [
    [64878.7, 65454.4, 63336.3, 64948],
    [64948, 65000, 62057.7, 63068.4],
    [63068.4, 64087.3, 61428.6, 61985.2],
    [61985.2, 62636.2, 57777, 58951.6],
    [58951.6, 61000, 55120, 60214.7],
    [60214.7, 61676.3, 58764.2, 61273.7],
    [61273.7, 64593, 60383.9, 61271.9],
  ] as const
).map(([open, high, low, close]) => ({ open, high, low, close }));

/** Two real days side by side: one went a long way, one ended where it began */
function TwoCandles() {
  return (
    <>
      <rect x="92" y="8" width="224" height="132" rx="10" className={styles.panel} />
      <Ohlc c={AUG_20} cx={150} w={22} sy={own(AUG_20, 22, 90)} />
      <Ohlc c={JAN_23} cx={258} w={22} sy={own(JAN_23, 22, 90)} />
      <Say x={150} y={108} tone="white">
        20 Aug
      </Say>
      <Say x={258} y={108} tone="white">
        23 Jan
      </Say>
      <Say x={150} y={126} tone="muted">
        far from the open
      </Say>
      <Say x={258} y={126} tone="muted">
        near the open
      </Say>
      <Say x={204} y={152} tone="amber">
        same coin, two stories
      </Say>
    </>
  );
}

const PeekReadCandle = peek([
  { Icon: Ruler, line1: 'Body', line2: 'size' },
  { Icon: ArrowsVertical, line1: 'Wick', line2: 'reach' },
  { Icon: Clock, line1: 'Candle', line2: 'lengths' },
  { Icon: Target, line1: 'Close', line2: 'in range' },
]);

/** One candle with its body and its two wicks named */
function BodyWick() {
  const c: CandleShape = { open: 3, high: 9.5, low: 0, close: 8 };
  const sy = scaleTo(0, 9.5, 20, 120);
  return (
    <>
      <Ohlc c={c} cx={140} w={34} sy={sy} />
      <g className={`${styles.stroke} ${styles.guideLine} ${styles.muted}`}>
        <line x1="148" x2="184" y1="30" y2="40" />
        <line x1="160" x2="184" y1="72" y2="72" />
        <line x1="148" x2="184" y1="110" y2="112" />
      </g>
      <Say x={190} y={44} tone="white" anchor="start">
        upper wick
      </Say>
      <Say x={190} y={76} tone="white" anchor="start">
        body: open to close
      </Say>
      <Say x={190} y={116} tone="white" anchor="start">
        lower wick
      </Say>
      <Say x={204} y={150} tone="amber">
        the lengths are what you read
      </Say>
    </>
  );
}

/** Four real days, each to its own range: a long body, a long lower wick, a small body, a long upper wick */
function CandleShapes() {
  const days: [CandleShape, string][] = [
    [AUG_20, '20 Aug'],
    [NOV_21, '21 Nov'],
    [JAN_23, '23 Jan'],
    [APR_14, '14 Apr'],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="132" rx="10" className={styles.panel} />
      {days.map(([c, date], i) => {
        const cx = 126 + i * 56;
        return (
          <g key={date}>
            <Ohlc c={c} cx={cx} w={18} sy={own(c, 22, 100)} />
            <Say x={cx} y={120} tone="white">
              {date}
            </Say>
          </g>
        );
      })}
      <Say x={204} y={152} tone="muted">
        each drawn to its own range
      </Say>
    </>
  );
}

/** 24 hourly candles on one scale, then the one daily candle they make */
function HoursToDay() {
  const sy = scaleTo(55120, 61000, 20, 104);
  return (
    <>
      <rect x="92" y="8" width="224" height="132" rx="10" className={styles.panel} />
      <g className={`${styles.stroke} ${styles.guideLine} ${styles.muted}`}>
        <line x1="100" x2="304" y1={sy(61000)} y2={sy(61000)} />
        <line x1="100" x2="304" y1={sy(55120)} y2={sy(55120)} />
      </g>
      {NOV_21_HOURS.map((c, i) => (
        <Ohlc key={i} c={c} cx={104 + i * 5.4} w={3.4} sy={sy} />
      ))}
      <PathArrow
        points={[
          [236, 62],
          [256, 62],
        ]}
        className={styles.amber}
      />
      <Ohlc c={NOV_21} cx={284} w={24} sy={sy} />
      <Say x={166} y={122} tone="white">
        24 hourly
      </Say>
      <Say x={284} y={122} tone="white">
        1 daily
      </Say>
      <Say x={204} y={152} tone="amber">
        the same four prices, one day
      </Say>
    </>
  );
}

/** Seven daily candles in a chain: each opens where the one before closed */
function CandleChain() {
  const sy = scaleTo(55120, 65454.4, 20, 100);
  const cx = (i: number) => 116 + i * 30;
  return (
    <>
      <rect x="92" y="8" width="224" height="132" rx="10" className={styles.panel} />
      {NOV_17_TO_23.map((c, i) => (
        <g key={i}>
          <Ohlc c={c} cx={cx(i)} w={14} sy={sy} />
          {i > 0 && (
            <line
              x1={cx(i - 1) + 7}
              x2={cx(i) - 7}
              y1={sy(c.open)}
              y2={sy(c.open)}
              className={`${styles.amber} ${styles.stroke} ${styles.dashed}`}
            />
          )}
        </g>
      ))}
      <Say x={cx(0)} y={120} tone="white">
        17 Nov
      </Say>
      <Say x={cx(6)} y={120} tone="white">
        23 Nov
      </Say>
      <Say x={204} y={152} tone="amber">
        each opens where the last closed
      </Say>
    </>
  );
}

// ─── Chapter 9, Lesson 31 (2026-12-21): highs, lows and which way it is going ───
// A made-up zigzag, five real highs (Bybit spot BTCUSDT, 15 to 19 Apr 2026) and two made-up SunCoin steps.

const PeekSwingPoints = peek([
  { Icon: ChartLineUp, line1: 'Swing', line2: 'points' },
  { Icon: ArrowsVertical, line1: 'Higher', line2: 'or lower' },
  { Icon: ArrowsLeftRight, line1: 'Up, down', line2: 'sideways' },
  { Icon: Clock, line1: 'Late', line2: 'signs' },
]);

/** A made-up zigzag: its tops and bottoms dotted, a dashed guide through each set, both rising */
function Zigzag() {
  const line: readonly Point[] = [
    [108, 114],
    [132, 80],
    [150, 98],
    [180, 58],
    [200, 78],
    [236, 38],
    [256, 58],
    [286, 24],
  ];
  const tops: readonly Point[] = [
    [132, 80],
    [180, 58],
    [236, 38],
  ];
  const bottoms: readonly Point[] = [
    [150, 98],
    [200, 78],
    [256, 58],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="132" rx="10" className={styles.panel} />
      <g className={`${styles.stroke} ${styles.guideLine} ${styles.amber}`}>
        <line x1="120" y1="85" x2="296" y2="13" />
        <line x1="138" y1="102.5" x2="296" y2="43" />
      </g>
      <path
        d={line.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ')}
        className={`${styles.stroke} ${styles.white}`}
      />
      {[...tops, ...bottoms].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="4" className={styles.amberFill} />
      ))}
      <Say x={204} y={152} tone="amber">
        tops and bottoms both climb
      </Say>
    </>
  );
}

/** Five real highs, 15 to 19 April 2026: the middle one only counts once two later candles stay under it */
const APR_15_TO_19: CandleShape[] = [
  { open: 74144.4, high: 75433.3, low: 73518, close: 74812.9 },
  { open: 74812.9, high: 75537.9, low: 73292, close: 75149.4 },
  { open: 75149.4, high: 78347.9, low: 74530.8, close: 77059.9 },
  { open: 77059.9, high: 77414.8, low: 75436.4, close: 75693 },
  { open: 75693, high: 76244, low: 73754.2, close: 73803 },
];

function SwingLate() {
  const sy = scaleTo(73292, 78347.9, 34, 100);
  const cx = (i: number) => 112 + i * 30;
  return (
    <>
      <rect x="92" y="8" width="224" height="132" rx="10" className={styles.panel} />
      {APR_15_TO_19.map((c, i) => (
        <Ohlc key={i} c={c} cx={cx(i)} w={14} sy={sy} />
      ))}
      <rect
        x={cx(2) - 13}
        y={sy(78347.9) - 6}
        width="26"
        height={sy(74530.8) - sy(78347.9) + 12}
        rx="4"
        className={`${styles.stroke} ${styles.amber} ${styles.dashed}`}
      />
      <rect
        x="262"
        y="34"
        width="28"
        height="66"
        rx="4"
        className={`${styles.stroke} ${styles.muted} ${styles.dashed}`}
      />
      <Say x={cx(2)} y={24} tone="amber">
        swing high
      </Say>
      <Say x={(cx(3) + cx(4)) / 2} y={120} tone="white">
        stay lower
      </Say>
      <Say x={276} y={120} tone="muted">
        Today:
      </Say>
      <Say x={276} y={132} tone="muted">
        not yet
      </Say>
      <Say x={204} y={152} tone="amber">
        a swing is known two days later
      </Say>
    </>
  );
}

/** Two small staircases of made-up SunCoin prices: highs 70.00 to 74.00, lows 62.00 to 65.00 */
function Stairs() {
  const stair = (
    x: number,
    low: number,
    high: number,
    up: string,
    lowText: string,
    highText: string
  ) => (
    <g>
      <path
        d={`M${x} ${low} L${x + 40} ${low} L${x + 40} ${high} L${x + 92} ${high}`}
        className={`${styles.stroke} ${styles.white}`}
      />
      <Say x={x + 20} y={low + 14} tone="muted">
        {lowText}
      </Say>
      <Say x={x + 66} y={high - 6} tone="muted">
        {highText}
      </Say>
      <Say x={x + 46} y={(low + high) / 2 + 4} tone="amber" anchor="start">
        {`+${up}`}
      </Say>
    </g>
  );
  return (
    <>
      <rect x="92" y="8" width="224" height="132" rx="10" className={styles.panel} />
      <Say x={146} y={24} tone="white">
        swing highs
      </Say>
      <Say x={256} y={24} tone="white">
        swing lows
      </Say>
      {stair(100, 90, 50, '4.00', '70.00', '74.00')}
      {stair(208, 112, 82, '3.00', '62.00', '65.00')}
      <Say x={204} y={152} tone="amber">
        each step is above zero
      </Say>
    </>
  );
}

// ─── Chapter 9, Lesson 32 (2026-12-21): read first, then act ───
// A ramp under two real lows (Bybit spot BTCUSDT, 16 and 29 Apr 2026), a made-up SunCoin stop, five steps.

const PeekReadChart = peek([
  { Icon: ChartLineUp, line1: 'Trend', line2: 'line' },
  { Icon: Eye, line1: 'Wait for', line2: 'a sign' },
  { Icon: ShieldCheck, line1: 'Stop', line2: 'from chart' },
  { Icon: ListChecks, line1: 'Five', line2: 'steps' },
]);

/** A price line riding above a straight ramp that joins two lows: two points draw it */
function TrendRamp() {
  const price: readonly Point[] = [
    [108, 100],
    [122, 88],
    [140, 110],
    [160, 84],
    [176, 92],
    [200, 66],
    [222, 78],
    [260, 76],
    [280, 50],
    [300, 56],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="132" rx="10" className={styles.panel} />
      <path
        d={price.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ')}
        className={`${styles.stroke} ${styles.white}`}
      />
      <line x1="108" y1="119" x2="304" y2="63.4" className={`${styles.stroke} ${styles.amber}`} />
      <circle cx="140" cy="110" r="4" className={styles.amberFill} />
      <circle cx="260" cy="76" r="4" className={styles.amberFill} />
      <Say x={140} y={128} tone="white">
        16 Apr low
      </Say>
      <Say x={260} y={96} tone="white">
        29 Apr low
      </Say>
      <Say x={204} y={152} tone="amber">
        two lows draw the line
      </Say>
    </>
  );
}

/** Three made-up SunCoin levels: bought at 80.00, the swing low 76.00, a stop a little under it */
function StopFromLow() {
  return (
    <>
      <rect x="92" y="8" width="224" height="132" rx="10" className={styles.panel} />
      <line
        x1="110"
        x2="300"
        y1="42"
        y2="42"
        className={`${styles.stroke} ${styles.muted} ${styles.dashed}`}
      />
      <Say x={112} y={36} tone="muted" anchor="start">
        bought 80.00
      </Say>
      <line
        x1="110"
        x2="300"
        y1="82"
        y2="82"
        className={`${styles.stroke} ${styles.white} ${styles.dashed}`}
      />
      <Say x={112} y={76} tone="white" anchor="start">
        swing low 76.00
      </Say>
      <line x1="110" x2="300" y1="108" y2="108" className={`${styles.stroke} ${styles.amber}`} />
      <Say x={112} y={124} tone="amber" anchor="start">
        stop 75.50
      </Say>
      <PathArrow
        points={[
          [286, 84],
          [286, 106],
        ]}
        className={styles.amber}
      />
      <Say x={262} y={99} tone="muted">
        room
      </Say>
      <Say x={204} y={152} tone="amber">
        the stop sits just under the low
      </Say>
    </>
  );
}

/** Lesson 52's sum: bought at the 50% line of a 40.00 to 60.00 climb, the stop just under the swing low */
function StopUnderClimb() {
  const lines: [number, string, 'muted' | 'white' | 'amber', string][] = [
    [30, 'old high 60.00', 'muted', `${styles.muted} ${styles.dashed}`],
    [62, 'bought 50.00', 'white', styles.white],
    [100, 'swing low 40.00', 'muted', `${styles.muted} ${styles.dashed}`],
    [118, 'stop 39.00', 'amber', styles.amber],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="132" rx="10" className={styles.panel} />
      {lines.map(([y, name, tone, line]) => (
        <g key={name}>
          <line x1="110" x2="300" y1={y} y2={y} className={`${styles.stroke} ${line}`} />
          <Say x={112} y={name.startsWith('stop') ? y + 15 : y - 6} tone={tone} anchor="start">
            {name}
          </Say>
        </g>
      ))}
      <Say x={204} y={153} tone="amber">
        the stop sits just under the low
      </Say>
    </>
  );
}

/** The five steps of a read, in a row */
function FiveSteps() {
  const steps = [
    { Icon: Clock, line1: 'Pick', line2: 'clock' },
    { Icon: ArrowsVertical, line1: 'Mark', line2: 'swings' },
    { Icon: ChartLineUp, line1: 'Name', line2: 'direction' },
    { Icon: ShieldCheck, line1: 'Your', line2: 'stop' },
    { Icon: CursorClick, line1: 'Act or', line2: 'wait' },
  ];
  const first = 112;
  const gap = 46;
  return (
    <>
      <Say x={204} y={24} tone="muted">
        read it in this order
      </Say>
      <line
        x1={first}
        x2={first + gap * 4}
        y1="62"
        y2="62"
        className={`${styles.stroke} ${styles.muted} ${styles.dashed}`}
      />
      {steps.map(({ Icon, line1, line2 }, i) => {
        const cx = first + gap * i;
        return (
          <g key={line1}>
            <circle cx={cx} cy="62" r="19" className={styles.panel} />
            <Icon weight={DUO} x={cx - 12} y={50} size={24} className={styles.white} />
            <circle cx={cx - 15} cy="42" r="8" className={styles.badge} />
            <text x={cx - 15} y="46" textAnchor="middle" className={styles.badgeText}>
              {i + 1}
            </text>
            <Say x={cx} y={104} tone="white">
              {line1}
            </Say>
            <Say x={cx} y={117} tone="white">
              {line2}
            </Say>
          </g>
        );
      })}
      <Say x={204} y={146} tone="amber">
        skipping is a choice
      </Say>
    </>
  );
}

// ─── Chapter 10, Lesson 33 (2026-12-21): when a candle stands still ───
// Made-up shapes only (no data): a rope with a flag, the three doji shapes, one candle at three moments.

const PeekDoji = peek([
  { Icon: Ruler, line1: 'Small', line2: 'body' },
  { Icon: MagnifyingGlass, line1: 'Doji', line2: 'shapes' },
  { Icon: Compass, line1: 'Place', line2: 'matters' },
  { Icon: Clock, line1: 'Wait', line2: 'for close' },
]);

/** A rope pulled far each way with the flag back where it began: effort, and no winner */
function TugOfWar() {
  return (
    <>
      <rect x="92" y="8" width="224" height="132" rx="10" className={styles.panel} />
      <line x1="108" x2="302" y1="76" y2="76" className={`${styles.stroke} ${styles.white}`} />
      <line
        x1="205"
        x2="205"
        y1="54"
        y2="98"
        className={`${styles.stroke} ${styles.muted} ${styles.dashed}`}
      />
      <path d="M205 76 L205 58 L223 66 Z" className={styles.amberFill} />
      <PathArrow
        points={[
          [200, 36],
          [128, 36],
        ]}
        className={styles.muted}
      />
      <PathArrow
        points={[
          [210, 116],
          [282, 116],
        ]}
        className={styles.muted}
      />
      <Say x={164} y={30} tone="white">
        far this way
      </Say>
      <Say x={246} y={110} tone="white">
        far that way
      </Say>
      <Say x={204} y={152} tone="amber">
        a lot of effort, no winner
      </Say>
    </>
  );
}

/** The three common doji shapes, made up, each to its own range: a plus, a T, an upside-down T */
function DojiFamily() {
  const shapes: [CandleShape, string][] = [
    [{ open: 100, high: 105, low: 95, close: 100.2 }, 'plus'],
    [{ open: 100, high: 100.4, low: 92, close: 100.2 }, 'T'],
    [{ open: 100, high: 108, low: 99.7, close: 99.9 }, 'flipped T'],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="132" rx="10" className={styles.panel} />
      {shapes.map(([c, name], i) => {
        const cx = 138 + i * 66;
        return (
          <g key={name}>
            <Ohlc c={c} cx={cx} w={20} sy={own(c, 22, 100)} />
            <Say x={cx} y={120} tone="white">
              {name}
            </Say>
          </g>
        );
      })}
      <Say x={204} y={152} tone="amber">
        open and close nearly equal
      </Say>
    </>
  );
}

/** One made-up candle at three moments of a day: the high never falls, the low never rises */
function Forming() {
  const sy = scaleTo(91, 101, 22, 96);
  const moments: [CandleShape, string, string][] = [
    [{ open: 100, high: 100.5, low: 95, close: 95.5 }, '06:00', 'long body'],
    [{ open: 100, high: 100.5, low: 92, close: 94 }, '14:00', 'lower line'],
    [{ open: 100, high: 100.5, low: 92, close: 100.2 }, '24:00', 'a T'],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="132" rx="10" className={styles.panel} />
      {moments.map(([c, time, shape], i) => {
        const cx = 138 + i * 66;
        return (
          <g key={time}>
            <Ohlc c={c} cx={cx} w={20} sy={sy} />
            <Say x={cx} y={112} tone="white">
              {time}
            </Say>
            <Say x={cx} y={126} tone="muted">
              {shape}
            </Say>
          </g>
        );
      })}
      <Say x={204} y={152} tone="amber">
        the shape can change all day
      </Say>
    </>
  );
}

// ─── Chapter 10, Lesson 34 (2026-12-21): long tails at a turn ───
// Made-up shapes only (the real days are on the chart cards). Candle colours are the candle's own; the
// bars of the count are amber and grey, never green or red (they are not a profit or a loss).

const PeekHammer = peek([
  { Icon: Hammer, line1: 'Hammer /', line2: 'star' },
  { Icon: Compass, line1: 'Place', line2: 'matters' },
  { Icon: Clock, line1: 'Wait', line2: 'for next' },
  { Icon: ShieldCheck, line1: 'Stop', line2: 'beyond' },
]);

/** Three made-up falling candles into a hammer, each step lower; labels sit right of the hammer */
function HammerShape() {
  const sy = scaleTo(84.2, 95.5, 48, 112);
  const run: CandleShape[] = [
    { open: 97.6, close: 96.4, high: 97.8, low: 96.2 },
    { open: 96.4, close: 95.2, high: 96.6, low: 95.0 },
    { open: 95.2, close: 94.1, high: 95.4, low: 93.9 },
  ];
  const hammer: CandleShape = { open: 94, close: 95.2, high: 95.5, low: 84.2 };
  return (
    <>
      <rect x="92" y="8" width="224" height="132" rx="10" className={styles.panel} />
      {run.map((c, i) => (
        <Ohlc key={i} c={c} cx={112 + i * 20} w={12} sy={sy} />
      ))}
      <Ohlc c={hammer} cx={186} w={16} sy={sy} />
      <Say x={136} y={92} tone="muted">
        run of falls
      </Say>
      <Say x={208} y={34} tone="white" anchor="start">
        little or no
      </Say>
      <Say x={208} y={46} tone="white" anchor="start">
        wick above
      </Say>
      <Say x={208} y={72} tone="white" anchor="start">
        small body
      </Say>
      <Say x={208} y={96} tone="white" anchor="start">
        lower wick at
      </Say>
      <Say x={208} y={108} tone="white" anchor="start">
        least 2x the body
      </Say>
      <Say x={204} y={152} tone="amber">
        long tail below, after falls
      </Say>
    </>
  );
}

/** The mirror: three rising candles into a shooting star, the tail above */
function StarShape() {
  const sy = scaleTo(84.2, 95.5, 48, 112);
  const run: CandleShape[] = [
    { open: 81.0, close: 82.0, high: 82.2, low: 80.8 },
    { open: 82.0, close: 83.0, high: 83.2, low: 81.8 },
    { open: 83.0, close: 84.2, high: 84.4, low: 82.8 },
  ];
  const star: CandleShape = { open: 84.6, close: 85.7, high: 95.5, low: 84.3 };
  return (
    <>
      <rect x="92" y="8" width="224" height="132" rx="10" className={styles.panel} />
      {run.map((c, i) => (
        <Ohlc key={i} c={c} cx={112 + i * 20} w={12} sy={sy} />
      ))}
      <Ohlc c={star} cx={186} w={16} sy={sy} />
      <Say x={136} y={70} tone="muted">
        run of rises
      </Say>
      <Say x={208} y={44} tone="white" anchor="start">
        upper wick at
      </Say>
      <Say x={208} y={56} tone="white" anchor="start">
        least 2x the body
      </Say>
      <Say x={208} y={96} tone="white" anchor="start">
        small body
      </Say>
      <Say x={208} y={120} tone="white" anchor="start">
        little or no
      </Say>
      <Say x={208} y={132} tone="white" anchor="start">
        wick below
      </Say>
      <Say x={204} y={152} tone="amber">
        long tail above, after rises
      </Say>
    </>
  );
}

/** Three made-up candles on one scale: a long wick above (A), a big body (B), a long wick below (C) */
function ThreeCandles() {
  const sy = scaleTo(44, 56, 20, 104);
  const set: [CandleShape, string][] = [
    [{ open: 50, high: 56, low: 49.5, close: 50.5 }, 'A'],
    [{ open: 46, high: 52, low: 45.5, close: 51.5 }, 'B'],
    [{ open: 50, high: 50.3, low: 44, close: 49 }, 'C'],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="132" rx="10" className={styles.panel} />
      {set.map(([c, name], i) => {
        const cx = 140 + i * 64;
        return (
          <g key={name}>
            <Ohlc c={c} cx={cx} w={22} sy={sy} />
            <Say x={cx} y={126} tone="white">
              {name}
            </Say>
          </g>
        );
      })}
      <Say x={204} y={152} tone="amber">
        made-up SunCoin, one scale
      </Say>
    </>
  );
}

/** The same candle after a fall and after a rise: the shape is half of the clue */
function PlaceMatters() {
  const sy = scaleTo(88, 106, 34, 108);
  const shape = (base: number): CandleShape => ({
    open: base,
    close: base + 1,
    high: base + 1.2,
    low: base - 10,
  });
  const falls: CandleShape[] = [
    { open: 105, close: 103.5, high: 105.3, low: 103.2 },
    { open: 103.5, close: 102, high: 103.8, low: 101.7 },
    { open: 102, close: 100.5, high: 102.3, low: 100.2 },
  ];
  const rises: CandleShape[] = [
    { open: 94, close: 95.5, high: 95.8, low: 93.8 },
    { open: 95.5, close: 97, high: 97.3, low: 95.3 },
    { open: 97, close: 98.5, high: 98.8, low: 96.8 },
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="132" rx="10" className={styles.panel} />
      <Say x={146} y={26} tone="white">
        after falls
      </Say>
      <Say x={262} y={26} tone="white">
        after rises
      </Say>
      <line
        x1="204"
        x2="204"
        y1="18"
        y2="122"
        className={`${styles.stroke} ${styles.guideLine} ${styles.muted}`}
      />
      {falls.map((c, i) => (
        <Ohlc key={`f${i}`} c={c} cx={112 + i * 16} w={10} sy={sy} />
      ))}
      <Ohlc c={shape(100)} cx={170} w={14} sy={sy} />
      {rises.map((c, i) => (
        <Ohlc key={`r${i}`} c={c} cx={228 + i * 16} w={10} sy={sy} />
      ))}
      <Ohlc c={shape(98.5)} cx={286} w={14} sy={sy} />
      <Say x={204} y={152} tone="amber">
        same shape, another place
      </Say>
    </>
  );
}

/** A hammer, a dashed line at its high, then a next candle that closes above the line */
function ConfirmStep() {
  const sy = scaleTo(84, 112, 20, 120);
  const hammer: CandleShape = { open: 94, close: 95.2, high: 95.5, low: 84 };
  const next: CandleShape = { open: 95.2, close: 100, high: 100.6, low: 95 };
  return (
    <>
      <rect x="92" y="8" width="224" height="132" rx="10" className={styles.panel} />
      <line
        x1="108"
        x2="300"
        y1={sy(95.5)}
        y2={sy(95.5)}
        className={`${styles.stroke} ${styles.amber} ${styles.dashed}`}
      />
      <Ohlc c={hammer} cx={150} w={18} sy={sy} />
      <Ohlc c={next} cx={250} w={18} sy={sy} />
      <Say x={112} y={70} tone="amber" anchor="start">
        its high
      </Say>
      <Say x={150} y={136} tone="white">
        the pattern
      </Say>
      <Say x={250} y={136} tone="white">
        next close
      </Say>
      <Say x={204} y={152} tone="amber">
        a close above its high is a sign
      </Say>
    </>
  );
}

/** The confirmed hammer, the close above its high, and a stop a little under its low */
function HammerStop() {
  const sy = scaleTo(80, 104, 22, 112);
  const hammer: CandleShape = { open: 92, close: 93.2, high: 93.5, low: 84 };
  const next: CandleShape = { open: 93.2, close: 98, high: 98.6, low: 93 };
  return (
    <>
      <rect x="92" y="8" width="224" height="132" rx="10" className={styles.panel} />
      <Ohlc c={hammer} cx={140} w={18} sy={sy} />
      <Ohlc c={next} cx={250} w={18} sy={sy} />
      <line
        x1="108"
        x2="300"
        y1={sy(81.5)}
        y2={sy(81.5)}
        className={`${styles.stroke} ${styles.amber}`}
      />
      <Say x={140} y={50} tone="white">
        the hammer
      </Say>
      <Say x={250} y={30} tone="white">
        confirming close
      </Say>
      <Say x={204} y={122} tone="amber">
        stop, a little under the low
      </Say>
      <Say x={204} y={152} tone="amber">
        the stop sits under the low
      </Say>
    </>
  );
}

/** Our count, two pairs of bars: a pattern against any day (drawn from the numbers in the card) */
function CountPairs({ bars }: { bars: readonly [number, number, string, boolean][] }) {
  const base = 114;
  return (
    <>
      <rect x="92" y="8" width="224" height="132" rx="10" className={styles.panel} />
      <Say x={148} y={22} tone="muted">
        next close higher
      </Say>
      <Say x={260} y={22} tone="muted">
        next close lower
      </Say>
      {bars.map(([cx, pct, name, pattern]) => {
        const h = pct * 0.95;
        return (
          <g key={`${cx}`}>
            <rect
              x={cx - 15}
              y={base - h}
              width="30"
              height={h}
              rx="2"
              className={`${styles.body} ${pattern ? styles.amber : styles.muted}`}
            />
            <Say x={cx} y={base - h - 5} tone="white">
              {`${pct}%`}
            </Say>
            <Say x={cx} y={128} tone="white">
              {name}
            </Say>
          </g>
        );
      })}
      <Say x={204} y={152} tone="amber">
        a clue, not a promise
      </Say>
    </>
  );
}

function CountBars() {
  return (
    <CountPairs
      bars={[
        [124, 42.1, 'hammers', true],
        [172, 49.3, 'any day', false],
        [236, 61.1, 'stars', true],
        [284, 50.4, 'any day', false],
      ]}
    />
  );
}

// ─── Chapter 10, Lesson 35 (2026-12-21): two candles, one story ───
// Made-up shapes only (the real pairs are on the chart cards). Candle colours are the candle's own; the
// stop and the lines are amber, never green or red (they are not a profit or a loss).

const PeekEngulf = peek([
  { Icon: Stack, line1: 'Two', line2: 'candles' },
  { Icon: Eye, line1: 'Body', line2: 'covered' },
  { Icon: Clock, line1: 'Wait', line2: 'and plan' },
  { Icon: Prohibit, line1: 'Not', line2: 'a promise' },
]);

/** A bullish engulfing, made up: two falling candles, a small red one, then a green body that covers it */
function BullEngulf() {
  const sy = scaleTo(94, 104, 26, 118);
  const run: CandleShape[] = [
    { open: 103.5, close: 102, high: 103.8, low: 101.8 },
    { open: 102, close: 100, high: 102.2, low: 99.8 },
  ];
  const old: CandleShape = { open: 100, close: 96, high: 100.4, low: 95.6 };
  const covering: CandleShape = { open: 96, close: 101, high: 101.5, low: 95.8 };
  return (
    <>
      <rect x="92" y="8" width="224" height="132" rx="10" className={styles.panel} />
      {run.map((c, i) => (
        <Ohlc key={i} c={c} cx={110 + i * 22} w={12} sy={sy} />
      ))}
      <Ohlc c={old} cx={154} w={14} sy={sy} />
      <Ohlc c={covering} cx={188} w={22} sy={sy} />
      <line
        x1="140"
        x2="206"
        y1={sy(100)}
        y2={sy(100)}
        className={`${styles.stroke} ${styles.amber} ${styles.dashed}`}
      />
      <Say x={218} y={sy(101) - 2} tone="white" anchor="start">
        new close 101
      </Say>
      <Say x={218} y={sy(100) + 9} tone="amber" anchor="start">
        old open 100
      </Say>
      <Say x={218} y={sy(96) + 4} tone="muted" anchor="start">
        new open 96
      </Say>
      <Say x={204} y={152} tone="amber">
        the new body covers the old one
      </Say>
    </>
  );
}

/** The mirror, made up: two rising candles, a small green one, then a red body that covers it */
function BearEngulf() {
  const sy = scaleTo(94, 106, 26, 118);
  const run: CandleShape[] = [
    { open: 96, close: 97.8, high: 98, low: 95.8 },
    { open: 97.8, close: 100, high: 100.2, low: 97.6 },
  ];
  const old: CandleShape = { open: 100, close: 104, high: 104.4, low: 99.6 };
  const covering: CandleShape = { open: 104, close: 99, high: 104.2, low: 98.6 };
  return (
    <>
      <rect x="92" y="8" width="224" height="132" rx="10" className={styles.panel} />
      {run.map((c, i) => (
        <Ohlc key={i} c={c} cx={110 + i * 22} w={12} sy={sy} />
      ))}
      <Ohlc c={old} cx={154} w={14} sy={sy} />
      <Ohlc c={covering} cx={188} w={22} sy={sy} />
      <line
        x1="140"
        x2="206"
        y1={sy(100)}
        y2={sy(100)}
        className={`${styles.stroke} ${styles.amber} ${styles.dashed}`}
      />
      <Say x={218} y={sy(104) + 4} tone="muted" anchor="start">
        new open 104
      </Say>
      <Say x={218} y={sy(100) - 3} tone="amber" anchor="start">
        old open 100
      </Say>
      <Say x={218} y={sy(99) + 12} tone="white" anchor="start">
        new close 99
      </Say>
      <Say x={204} y={152} tone="amber">
        the new body covers the old one
      </Say>
    </>
  );
}

/** A confirmed pair: a dashed line at its high, the next close above it, a stop under the pair's low */
function EngulfStop() {
  const sy = scaleTo(90, 107, 22, 116);
  const old: CandleShape = { open: 100, close: 96, high: 100.4, low: 94 };
  const covering: CandleShape = { open: 96, close: 101, high: 101.8, low: 95.4 };
  const next: CandleShape = { open: 101, close: 105, high: 105.6, low: 100.6 };
  return (
    <>
      <rect x="92" y="8" width="224" height="132" rx="10" className={styles.panel} />
      <line
        x1="108"
        x2="300"
        y1={sy(101.8)}
        y2={sy(101.8)}
        className={`${styles.stroke} ${styles.amber} ${styles.dashed}`}
      />
      <Ohlc c={old} cx={128} w={14} sy={sy} />
      <Ohlc c={covering} cx={158} w={20} sy={sy} />
      <Ohlc c={next} cx={232} w={18} sy={sy} />
      <line
        x1="108"
        x2="300"
        y1={sy(92)}
        y2={sy(92)}
        className={`${styles.stroke} ${styles.amber}`}
      />
      <Say x={278} y={sy(101.8) - 5} tone="amber">
        its high
      </Say>
      <Say x={143} y={sy(101.8) - 25} tone="white">
        the pair
      </Say>
      <Say x={232} y={sy(105.6) - 6} tone="white">
        next close
      </Say>
      <Say x={204} y={sy(92) + 13} tone="amber">
        stop, just under the pair’s low
      </Say>
      <Say x={204} y={152} tone="amber">
        the stop sits under the pair
      </Say>
    </>
  );
}

function CountBarsEngulf() {
  return (
    <CountPairs
      bars={[
        [124, 51.5, 'bullish', true],
        [172, 49.3, 'any day', false],
        [236, 41.5, 'bearish', true],
        [284, 50.4, 'any day', false],
      ]}
    />
  );
}

// ─── Chapter 10, Lesson 36 (2026-12-21): did the crowd show up? ───
// Drawn from real numbers (Bybit spot, BTCUSDT daily volume in BTC, UTC, 3 to 14 March 2023) or made up
// where the card says so. The app draws no volume bars, so these pictures say so. A bar is green or red only
// as its candle is (up or down); everything else is white, muted or amber.

const PeekVolume = peek([
  { Icon: UsersThree, line1: 'Volume', line2: 'is crowd' },
  { Icon: Ruler, line1: 'Compare', line2: 'to usual' },
  { Icon: ChartLineUp, line1: 'Moves', line2: 'and crowd' },
  { Icon: Storefront, line1: 'One', line2: 'exchange' },
]);

/** BTC volume by day, 3 to 14 March 2023: [BTC traded, the candle closed at or above its open] */
const BTC_VOLUME_MARCH: readonly (readonly [number, boolean])[] = [
  [6067.48, false],
  [1330.93, false],
  [1523.83, true],
  [2122.95, false],
  [3734.62, false],
  [3945.6, false],
  [7793.09, false],
  [11758.19, false],
  [9611.02, true],
  [7621.01, true],
  [14317.31, true],
  [17653.5, true],
];
const VOLUME_BASE = 118;
const volumeX = (i: number) => 110 + i * 17;
const volumeH = (v: number) => (v / 17653.5) * 84;

/** Twelve daily volume bars, the 10 March bar ringed; `usual` also brackets the five days before it */
function VolumeBarSet({ usual }: { usual: boolean }) {
  const h10 = volumeH(BTC_VOLUME_MARCH[7][0]);
  return (
    <>
      <rect x="92" y="8" width="224" height="132" rx="10" className={styles.panel} />
      <Say x={100} y={22} tone="muted" anchor="start">
        Bitcoin traded each day
      </Say>
      {BTC_VOLUME_MARCH.map(([v, up], i) => (
        <g key={volumeX(i)} className={up ? styles.up : styles.down}>
          <rect
            x={volumeX(i) - 5.5}
            y={VOLUME_BASE - volumeH(v)}
            width="11"
            height={volumeH(v)}
            rx="1.5"
            className={styles.body}
          />
        </g>
      ))}
      <rect
        x={volumeX(7) - 8}
        y={VOLUME_BASE - h10 - 3}
        width="16"
        height={h10 + 3}
        rx="3"
        className={`${styles.stroke} ${styles.amber}`}
        strokeWidth="1.5"
      />
      <Say x={volumeX(7)} y={VOLUME_BASE - h10 - 8} tone="amber">
        10 Mar
      </Say>
      {usual && (
        <>
          <line
            x1={volumeX(2) - 8}
            x2={volumeX(6) + 8}
            y1={VOLUME_BASE - volumeH(3824.02)}
            y2={VOLUME_BASE - volumeH(3824.02)}
            className={`${styles.stroke} ${styles.amber} ${styles.dashed}`}
            strokeWidth="1.5"
          />
          <line
            x1={volumeX(2) - 8}
            x2={volumeX(6) + 8}
            y1={123}
            y2={123}
            className={`${styles.stroke} ${styles.amber}`}
            strokeWidth="1.5"
          />
          <Say x={volumeX(4)} y={136} tone="amber">
            the five days: usual 3,824
          </Say>
        </>
      )}
      <Say x={204} y={152} tone="amber">
        real numbers; the app draws no bars
      </Say>
    </>
  );
}

function VolumeBars() {
  return <VolumeBarSet usual={false} />;
}

function VolumeUsual() {
  return <VolumeBarSet usual />;
}

/** Two bars of one height, one for a candle that closed up, one for a candle that closed down */
function VolumeColour() {
  const base = 108;
  return (
    <>
      <rect x="92" y="8" width="224" height="132" rx="10" className={styles.panel} />
      <Say x={204} y={26} tone="white">
        same height, same amount traded
      </Say>
      <g className={styles.up}>
        <rect x="132" y={base - 56} width="34" height="56" rx="2" className={styles.body} />
      </g>
      <g className={styles.down}>
        <rect x="242" y={base - 56} width="34" height="56" rx="2" className={styles.body} />
      </g>
      <Say x={149} y={124} tone="white">
        up candle
      </Say>
      <Say x={259} y={124} tone="white">
        down candle
      </Say>
      <Say x={204} y={152} tone="amber">
        colour = the candle; height = amount
      </Say>
    </>
  );
}

/** A small coin and Bitcoin, each at about twice its own usual: the amounts cannot be compared */
function VolumeVsAverage() {
  const base = 112;
  const bars: [number, string, string][] = [
    [140, '800', 'small coin'],
    [250, '8,000', 'Bitcoin'],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="132" rx="10" className={styles.panel} />
      <Say x={204} y={24} tone="white">
        both about 2x their usual
      </Say>
      {bars.map(([cx, amount, name]) => (
        <g key={name}>
          <rect
            x={cx - 15}
            y={base - 60}
            width="30"
            height="60"
            rx="2"
            className={`${styles.body} ${styles.muted}`}
          />
          <line
            x1={cx - 28}
            x2={cx + 28}
            y1={base - 30}
            y2={base - 30}
            className={`${styles.stroke} ${styles.amber} ${styles.dashed}`}
            strokeWidth="1.5"
          />
          <Say x={cx + 31} y={base - 26} tone="amber" anchor="start">
            usual
          </Say>
          <Say x={cx} y={base - 66} tone="white">
            {amount}
          </Say>
          <Say x={cx} y={128} tone="white">
            {name}
          </Say>
        </g>
      ))}
      <Say x={204} y={152} tone="amber">
        judge a coin against itself
      </Say>
    </>
  );
}

/** Our count, volume against the next close: engulfings with a crowd and thin ones, each pair with its own all-days line */
function CountBarsVolume() {
  const base = 100;
  const k = 0.8;
  const bars: [number, number, string, string][] = [
    [124, 58.8, 'crowd', 'a'],
    [172, 51.7, 'thin', 'a'],
    [236, 33.3, 'crowd', 'b'],
    [284, 42.6, 'thin', 'b'],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="132" rx="10" className={styles.panel} />
      <Say x={148} y={22} tone="muted">
        next close higher
      </Say>
      <Say x={260} y={22} tone="muted">
        next close lower
      </Say>
      {bars.map(([cx, pct, name, pair]) => (
        <g key={pair + name}>
          <rect
            x={cx - 15}
            y={base - pct * k}
            width="30"
            height={pct * k}
            rx="2"
            className={`${styles.body} ${name === 'crowd' ? styles.amber : styles.muted}`}
          />
          <Say x={cx} y={114} tone="white">
            {name}
          </Say>
          <Say x={cx} y={128} tone="white">
            {`${pct}%`}
          </Say>
        </g>
      ))}
      <line
        x1="104"
        x2="192"
        y1={base - 49.3 * k}
        y2={base - 49.3 * k}
        className={`${styles.stroke} ${styles.white} ${styles.dashed}`}
        strokeWidth="1.5"
      />
      <line
        x1="216"
        x2="304"
        y1={base - 50.4 * k}
        y2={base - 50.4 * k}
        className={`${styles.stroke} ${styles.white} ${styles.dashed}`}
        strokeWidth="1.5"
      />
      <Say x={204} y={152} tone="amber">
        dashed: any day, 49.3% and 50.4%
      </Say>
    </>
  );
}

/** One coin on three exchanges: three different volumes (made up) */
function VenueBars() {
  const base = 108;
  const bars: [number, number, string][] = [
    [140, 62, 'Exchange A'],
    [204, 34, 'Exchange B'],
    [268, 80, 'Exchange C'],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="132" rx="10" className={styles.panel} />
      <Say x={204} y={24} tone="white">
        one coin, three volumes
      </Say>
      {bars.map(([cx, h, name]) => (
        <g key={name}>
          <rect
            x={cx - 15}
            y={base - h}
            width="30"
            height={h}
            rx="2"
            className={`${styles.body} ${styles.muted}`}
          />
          <Say x={cx} y={124} tone="white">
            {name}
          </Say>
        </g>
      ))}
      <Say x={204} y={152} tone="amber">
        made up: each place counts its own
      </Say>
    </>
  );
}

/** The symbol bar's "Volume (base)" stat, drawn, with the candles on the chart it adds up */
function SymbolBarStat() {
  const sy = scaleTo(96, 112, 74, 114);
  const candles: CandleShape[] = [
    { open: 100, close: 103, high: 104, low: 99 },
    { open: 103, close: 101, high: 105, low: 100 },
    { open: 101, close: 106, high: 107, low: 100.5 },
    { open: 106, close: 104, high: 108, low: 103 },
    { open: 104, close: 108, high: 109, low: 103.5 },
    { open: 108, close: 107, high: 110, low: 106 },
    { open: 107, close: 111, high: 112, low: 106.5 },
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="132" rx="10" className={styles.panel} />
      <rect
        x="104"
        y="20"
        width="200"
        height="28"
        rx="6"
        className={`${styles.stroke} ${styles.muted}`}
        strokeWidth="1.5"
      />
      <Say x={114} y={38} tone="muted" anchor="start">
        Volume (base)
      </Say>
      <Say x={262} y={38} tone="white" anchor="start">
        12,345
      </Say>
      <PathArrow
        points={[
          [204, 68],
          [204, 54],
        ]}
        className={styles.amber}
      />
      {candles.map((c, i) => (
        <Ohlc key={`${c.open}-${i}`} c={c} cx={140 + i * 21} w={9} sy={sy} />
      ))}
      <line
        x1="126"
        x2="282"
        y1="122"
        y2="122"
        className={`${styles.stroke} ${styles.amber}`}
        strokeWidth="1.5"
      />
      <Say x={204} y={152} tone="amber">
        a sum for the candles loaded
      </Say>
    </>
  );
}

// ─── Lesson 37 — Where price keeps turning back (chapter 11, 2026-12-21) ───
// Made-up drawings only (the real candles are on the card's chart): a price bouncing between a floor and a
// ceiling, and the orders that wait at the price people remember. Colours: white, muted and amber, never
// green or red (neither is a candle or a profit here).

const PeekFloors = peek([
  { Icon: ArrowsVertical, line1: 'Floors', line2: 'ceilings' },
  { Icon: UsersThree, line1: 'Why it', line2: 'forms' },
  { Icon: MagnifyingGlass, line1: 'Find it', line2: 'on chart' },
  { Icon: Warning, line1: 'Levels', line2: 'can break' },
]);

/** A made-up price bouncing between a dashed floor and a dashed ceiling, three bounce marks on each */
function FloorCeiling() {
  const line: readonly Point[] = [
    [120, 79],
    [146, 44],
    [172, 114],
    [198, 44],
    [224, 114],
    [250, 44],
    [276, 114],
    [300, 79],
  ];
  const ceiling: readonly Point[] = [
    [146, 44],
    [198, 44],
    [250, 44],
  ];
  const floor: readonly Point[] = [
    [172, 114],
    [224, 114],
    [276, 114],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="132" rx="10" className={styles.panel} />
      <g className={`${styles.stroke} ${styles.amber} ${styles.dashed}`}>
        <line x1="104" y1="44" x2="304" y2="44" />
        <line x1="104" y1="114" x2="304" y2="114" />
      </g>
      <path
        d={line.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ')}
        className={`${styles.stroke} ${styles.white}`}
      />
      {[...ceiling, ...floor].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="4" className={styles.amberFill} />
      ))}
      <Say x={204} y={30} tone="white">
        ceiling
      </Say>
      <Say x={204} y={132} tone="white">
        floor
      </Say>
      <Say x={204} y={152} tone="amber">
        bounces, but a level can break
      </Say>
    </>
  );
}

/** A made-up price turning at a dashed ceiling, order tags stacked at the line and just above it, and a thought of that price */
function MemoryOrders() {
  const line: readonly Point[] = [
    [108, 118],
    [140, 66],
    [164, 100],
    [196, 66],
    [220, 102],
    [252, 66],
    [274, 108],
  ];
  const tags: readonly number[] = [60, 50, 40, 30];
  return (
    <>
      <rect x="92" y="8" width="224" height="132" rx="10" className={styles.panel} />
      <line
        x1="104"
        y1="62"
        x2="306"
        y2="62"
        className={`${styles.stroke} ${styles.amber} ${styles.dashed}`}
      />
      <path
        d={line.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ')}
        className={`${styles.stroke} ${styles.white}`}
      />
      {tags.map((y) => (
        <rect
          key={y}
          x="284"
          y={y}
          width="20"
          height="7"
          rx="2"
          className={`${styles.body} ${styles.muted}`}
        />
      ))}
      <Say x={294} y={22} tone="white">
        orders
      </Say>
      <rect
        x="104"
        y="18"
        width="78"
        height="24"
        rx="10"
        className={`${styles.stroke} ${styles.muted}`}
        strokeWidth="1.5"
      />
      <Say x={143} y={34} tone="white">
        that price
      </Say>
      <Say x={204} y={152} tone="amber">
        orders often wait near it
      </Say>
    </>
  );
}

// ─── Lesson 38 — A level is a band, not a line (chapter 11, 2026-12-21) ───
// Made-up drawings only (the real candles are on the cards' charts; the counts' numbers are the card text's).
// Colours: white, muted and amber, plus a candle's own colour; never green or red for anything else.

const PeekZones = peek([
  { Icon: Ruler, line1: 'Band, not', line2: 'a line' },
  { Icon: Target, line1: 'Round', line2: 'numbers' },
  { Icon: ArrowsVertical, line1: 'Roles', line2: 'can flip' },
  { Icon: MagnifyingGlass, line1: 'Did it', line2: 'hold?' },
]);

/** Three made-up candles with highs at about one height, a dashed band across their tops */
function LevelBand() {
  const sy = scaleTo(94, 106, 26, 118);
  const candles: CandleShape[] = [
    { open: 100, close: 103, high: 104.6, low: 99.4 },
    { open: 102, close: 99.5, high: 104, low: 98.8 },
    { open: 99.6, close: 102.4, high: 103.4, low: 99 },
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="132" rx="10" className={styles.panel} />
      <g className={`${styles.stroke} ${styles.amber} ${styles.dashed}`}>
        <line x1="104" y1={sy(104.8)} x2="304" y2={sy(104.8)} />
        <line x1="104" y1={sy(103.2)} x2="304" y2={sy(103.2)} />
      </g>
      {candles.map((c, i) => (
        <Ohlc key={i} c={c} cx={150 + i * 54} w={16} sy={sy} />
      ))}
      <Say x={262} y={sy(103.2) + 13} tone="amber">
        zone
      </Say>
      <Say x={204} y={152} tone="amber">
        a band, not a line
      </Say>
    </>
  );
}

/** A made-up price falling to a dashed line at a big round number and hovering around it */
function RoundNumber() {
  const line: readonly Point[] = [
    [110, 30],
    [140, 54],
    [166, 84],
    [186, 94],
    [206, 82],
    [226, 96],
    [246, 84],
    [270, 94],
    [300, 86],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="132" rx="10" className={styles.panel} />
      <line
        x1="104"
        y1="90"
        x2="304"
        y2="90"
        className={`${styles.stroke} ${styles.amber} ${styles.dashed}`}
      />
      <path
        d={line.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ')}
        className={`${styles.stroke} ${styles.white}`}
      />
      <Say x={236} y={116} tone="amber">
        round number
      </Say>
      <Say x={204} y={152} tone="amber">
        price near a round number
      </Say>
    </>
  );
}

/** A made-up price falling under a dashed band, climbing back to its underside, then rising above it */
function FlipZone() {
  const line: readonly Point[] = [
    [110, 44],
    [132, 56],
    [152, 98],
    [172, 104],
    [192, 86],
    [208, 80],
    [226, 84],
    [244, 80],
    [262, 62],
    [288, 38],
    [304, 32],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="132" rx="10" className={styles.panel} />
      <g className={`${styles.stroke} ${styles.amber} ${styles.dashed}`}>
        <line x1="104" y1="60" x2="304" y2="60" />
        <line x1="104" y1="72" x2="304" y2="72" />
      </g>
      <path
        d={line.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ')}
        className={`${styles.stroke} ${styles.white}`}
      />
      <Say x={170} y={52} tone="amber">
        old floor
      </Say>
      <Say x={204} y={152} tone="amber">
        a floor can turn into a ceiling
      </Say>
    </>
  );
}

/** Our count of round numbers: two bars, each against a dashed line at what luck gives (10.0%) */
function CountBarsRound() {
  const base = 106;
  const k = 4.5;
  const bars: [number, number, string, string][] = [
    [156, 12.2, 'within 50 of', 'a 1,000 multiple'],
    [252, 9.9, 'within 250 of', 'a 5,000 multiple'],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="132" rx="10" className={styles.panel} />
      <Say x={204} y={22} tone="muted">
        swing points near a round number
      </Say>
      {bars.map(([cx, pct, line1, line2]) => (
        <g key={cx}>
          <rect
            x={cx - 22}
            y={base - pct * k}
            width="44"
            height={pct * k}
            rx="2"
            className={`${styles.body} ${styles.amber}`}
          />
          <Say x={cx} y={base - pct * k - 5} tone="white">
            {`${pct}%`}
          </Say>
          <Say x={cx} y={base + 11} tone="white">
            {line1}
          </Say>
          <Say x={cx} y={base + 21} tone="white">
            {line2}
          </Say>
        </g>
      ))}
      <line
        x1="104"
        x2="304"
        y1={base - 10 * k}
        y2={base - 10 * k}
        className={`${styles.stroke} ${styles.white} ${styles.dashed}`}
        strokeWidth="1.5"
      />
      <Say x={204} y={152} tone="amber">
        dashed: what luck gives, 10.0%
      </Say>
    </>
  );
}

/** Our count of holds: levels beside spots 3% away, for three days and for five, each pair its own */
function CountBarsHold() {
  const base = 104;
  const k = 0.9;
  const bars: [number, number, boolean][] = [
    [124, 53, true],
    [172, 52, false],
    [236, 37, true],
    [284, 44, false],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="132" rx="10" className={styles.panel} />
      <Say x={148} y={22} tone="muted">
        held three days
      </Say>
      <Say x={260} y={22} tone="muted">
        held five days
      </Say>
      {bars.map(([cx, pct, level]) => (
        <g key={cx}>
          <rect
            x={cx - 15}
            y={base - pct * k}
            width="30"
            height={pct * k}
            rx="2"
            className={`${styles.body} ${level ? styles.amber : styles.muted}`}
          />
          <Say x={cx} y={base - pct * k - 5} tone="white">
            {`${pct}%`}
          </Say>
          <Say x={cx} y={117} tone="white">
            {level ? 'Levels' : 'Spots'}
          </Say>
          {!level && (
            <Say x={cx} y={127} tone="white">
              3% away
            </Say>
          )}
        </g>
      ))}
      <Say x={204} y={152} tone="amber">
        a small, overlapping sample
      </Say>
    </>
  );
}

// ─── Lesson 39 — Through the level, or back again? (chapter 11, 2026-12-21) ───
// Made-up drawings only (the real candles are on the cards' charts; the count's numbers are the card text's).
// Colours: white, muted and amber; never green or red (neither is a candle or a profit here).

const PeekBreakouts = peek([
  { Icon: Target, line1: 'Close', line2: 'beyond' },
  { Icon: ArrowUUpLeft, line1: 'False', line2: 'breaks' },
  { Icon: ListChecks, line1: 'Our', line2: 'count' },
  { Icon: ArrowsVertical, line1: 'Retest', line2: 'holds' },
]);

/** A made-up price climbing in steps to a dashed ceiling and ending just over it */
function CloseAbove() {
  const line: readonly Point[] = [
    [110, 112],
    [136, 92],
    [158, 102],
    [184, 80],
    [206, 90],
    [232, 68],
    [256, 74],
    [286, 54],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="132" rx="10" className={styles.panel} />
      <line
        x1="104"
        y1="60"
        x2="304"
        y2="60"
        className={`${styles.stroke} ${styles.amber} ${styles.dashed}`}
      />
      <path
        d={line.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ')}
        className={`${styles.stroke} ${styles.white}`}
      />
      <circle cx="286" cy="54" r="4" className={styles.amberFill} />
      <Say x={256} y={40} tone="white">
        close
      </Say>
      <Say x={150} y={52} tone="white">
        ceiling
      </Say>
      <Say x={204} y={152} tone="amber">
        a close beyond the line
      </Say>
    </>
  );
}

/** A made-up price pushing through a dashed ceiling and falling back under it */
function BreakBack() {
  const line: readonly Point[] = [
    [108, 98],
    [134, 82],
    [158, 92],
    [184, 70],
    [210, 38],
    [240, 76],
    [270, 92],
    [298, 100],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="132" rx="10" className={styles.panel} />
      <line
        x1="104"
        y1="62"
        x2="304"
        y2="62"
        className={`${styles.stroke} ${styles.amber} ${styles.dashed}`}
      />
      <path
        d={line.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ')}
        className={`${styles.stroke} ${styles.white}`}
      />
      <Say x={168} y={36} tone="white">
        through
      </Say>
      <Say x={268} y={122} tone="white">
        back under
      </Say>
      <Say x={204} y={152} tone="amber">
        through, then back under
      </Say>
    </>
  );
}

/** A made-up price breaking above a dashed level, coming back to touch it, then rising again */
function BreakRetest() {
  const line: readonly Point[] = [
    [108, 90],
    [132, 74],
    [152, 90],
    [174, 70],
    [198, 40],
    [220, 52],
    [240, 62],
    [266, 40],
    [298, 24],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="132" rx="10" className={styles.panel} />
      <line
        x1="104"
        y1="62"
        x2="304"
        y2="62"
        className={`${styles.stroke} ${styles.amber} ${styles.dashed}`}
      />
      <path
        d={line.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ')}
        className={`${styles.stroke} ${styles.white}`}
      />
      <circle cx="240" cy="62" r="4" className={styles.amberFill} />
      <Say x={240} y={84} tone="white">
        retest
      </Say>
      <Say x={204} y={152} tone="amber">
        a return to the old level
      </Say>
    </>
  );
}

/** A made-up flat ceiling, stop tags just above it, and an arrow of price pushing through, tipping the next ones */
function StopsBeyond() {
  return (
    <>
      <rect x="92" y="8" width="224" height="132" rx="10" className={styles.panel} />
      <line
        x1="104"
        y1="82"
        x2="304"
        y2="82"
        className={`${styles.stroke} ${styles.amber} ${styles.dashed}`}
      />
      {[
        [132, 0],
        [180, 22],
        [228, 44],
      ].map(([cx, tilt]) => (
        <g key={cx} transform={`rotate(${tilt} ${cx} 76)`}>
          <rect
            x={cx - 16}
            y="62"
            width="32"
            height="14"
            rx="3"
            className={`${styles.body} ${styles.muted}`}
          />
          <Say x={cx} y={73} tone="white">
            stop
          </Say>
        </g>
      ))}
      <PathArrow
        points={[
          [112, 126],
          [168, 90],
          [214, 34],
        ]}
        className={styles.white}
      />
      <Say x={204} y={152} tone="amber">
        made up: stops wait past a level
      </Say>
    </>
  );
}

/** Our count of breakouts: two bars of false breakouts by margin, a dashed line at the share for all */
function CountBarsBreak() {
  const base = 106;
  const k = 0.9;
  const bars: [number, number, string, string, string][] = [
    [156, 62.5, '25 of 40 false', 'under 1% beyond', 'u'],
    [252, 36.4, '20 of 55 false', '1% or more beyond', 'm'],
  ];
  const all = 47.4;
  return (
    <>
      <rect x="92" y="8" width="224" height="132" rx="10" className={styles.panel} />
      <Say x={204} y={22} tone="muted">
        false: closed back under the top
      </Say>
      {bars.map(([cx, pct, count, name, key]) => (
        <g key={key}>
          <rect
            x={cx - 22}
            y={base - pct * k}
            width="44"
            height={pct * k}
            rx="2"
            className={`${styles.body} ${styles.amber}`}
          />
          <Say x={cx} y={base + 12} tone="white">
            {count}
          </Say>
          <Say x={cx} y={base + 24} tone="white">
            {name}
          </Say>
        </g>
      ))}
      <line
        x1="104"
        x2="304"
        y1={base - all * k}
        y2={base - all * k}
        className={`${styles.stroke} ${styles.white} ${styles.dashed}`}
        strokeWidth="1.5"
      />
      <Say x={252} y={base - all * k - 5} tone="white">
        All: 45 of 95 (47%)
      </Say>
      <Say x={204} y={152} tone="amber">
        our own test; a small sample
      </Say>
    </>
  );
}

/** Two breaks' volumes against their own usual: Solana's at 2.60 times, Bitcoin's at 1.42 times, one dashed line at 1 */
function VolumeBreaks() {
  const base = 114;
  const k = 28;
  const bars: [number, number, string][] = [
    [156, 2.6, 'Solana, 18 Sep'],
    [252, 1.42, 'Bitcoin, 13 Aug'],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="132" rx="10" className={styles.panel} />
      {bars.map(([cx, times, name]) => (
        <g key={name}>
          <rect
            x={cx - 18}
            y={base - times * k}
            width="36"
            height={times * k}
            rx="2"
            className={`${styles.body} ${styles.amber}`}
          />
          <Say x={cx} y={base - times * k - 5} tone="white">
            {`${times.toFixed(2)}x`}
          </Say>
          <Say x={cx} y={base + 13} tone="white">
            {name}
          </Say>
        </g>
      ))}
      <line
        x1="104"
        x2="304"
        y1={base - k}
        y2={base - k}
        className={`${styles.stroke} ${styles.white} ${styles.dashed}`}
        strokeWidth="1.5"
      />
      <Say x={204} y={base - k - 5} tone="white">
        usual: 1x
      </Say>
      <Say x={204} y={152} tone="amber">
        usual = the five days before
      </Say>
    </>
  );
}

// ─── Lesson 40 — A plan built on a level (chapter 11, 2026-12-21) ───
// Made-up drawings only (the real candles are on the cards' charts). Colours: white, muted and amber, never
// green or red (neither is a candle or a profit here).

const PeekLevelPlan = peek([
  { Icon: ArrowsVertical, line1: 'Bounce', line2: 'or break' },
  { Icon: HandPalm, line1: 'Stop', line2: 'beyond' },
  { Icon: Target, line1: 'Target', line2: 'at next' },
  { Icon: Prohibit, line1: 'Skip', line2: 'the middle' },
]);

/** A made-up floor zone and ceiling zone as two bands, a plan's three dashed lines, a faded "?" between */
function LevelTrade() {
  return (
    <>
      <rect x="92" y="8" width="224" height="132" rx="10" className={styles.panel} />
      <g className={`${styles.stroke} ${styles.amber} ${styles.dashed}`}>
        <line x1="104" y1="30" x2="250" y2="30" />
        <line x1="104" y1="42" x2="250" y2="42" />
        <line x1="104" y1="94" x2="250" y2="94" />
        <line x1="104" y1="106" x2="250" y2="106" />
      </g>
      <g className={`${styles.stroke} ${styles.muted} ${styles.dashed}`}>
        <line x1="104" y1="50" x2="250" y2="50" />
        <line x1="104" y1="98" x2="250" y2="98" />
        <line x1="104" y1="116" x2="250" y2="116" />
      </g>
      <circle cx="170" cy="72" r="9" className={`${styles.body} ${styles.muted}`} />
      <Say x={170} y={76} tone="white">
        ?
      </Say>
      <Say x={284} y={53} tone="white">
        out
      </Say>
      <Say x={284} y={101} tone="white">
        in
      </Say>
      <Say x={284} y={119} tone="white">
        stop
      </Say>
      <Say x={150} y={24} tone="amber">
        ceiling zone
      </Say>
      <Say x={150} y={132} tone="amber">
        floor zone
      </Say>
      <Say x={204} y={152} tone="amber">
        in, stop and out from the zones
      </Say>
    </>
  );
}

/** A made-up rising staircase of candles over a rising dashed band, the last candle closing under it */
function SlopingFloor() {
  const sy = scaleTo(90, 110, 20, 128);
  const at = (x: number) => 93 + ((x - 126) * 12) / 162;
  const candles: { x: number; c: CandleShape }[] = [
    { x: 126, c: { open: 94, close: 95, high: 95.4, low: 93.5 } },
    { x: 162, c: { open: 96.5, close: 97.5, high: 98, low: 95.9 } },
    { x: 198, c: { open: 99.2, close: 100.2, high: 100.6, low: 98.7 } },
    { x: 234, c: { open: 101.8, close: 102.6, high: 103, low: 101.4 } },
    { x: 270, c: { open: 104.8, close: 101.5, high: 105.2, low: 101 } },
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="132" rx="10" className={styles.panel} />
      <g className={`${styles.stroke} ${styles.amber} ${styles.dashed}`}>
        <line x1="108" y1={sy(at(108))} x2="300" y2={sy(at(300))} />
        <line x1="108" y1={sy(at(108) - 1.2)} x2="300" y2={sy(at(300) - 1.2)} />
      </g>
      {candles.map(({ x, c }) => (
        <Ohlc key={x} c={c} cx={x} w={14} sy={sy} />
      ))}
      <Say x={246} y={sy(101) + 26} tone="white">
        close under
      </Say>
      <Say x={204} y={152} tone="amber">
        a rising floor is still a band
      </Say>
    </>
  );
}

// ─── Lesson 41 — Dips in a climb, bounces in a fall (chapter 12, 2026-12-21) ───
// Made-up drawings only (the real candles are on the cards' charts; the count's numbers are the card text's).
// Colours: white, muted and amber; never green or red (neither is a candle or a profit here).

const PeekDips = peek([
  { Icon: ArrowUUpLeft, line1: 'Dip', line2: 'or turn' },
  { Icon: ArrowsVertical, line1: 'Bounce', line2: 'in a fall' },
  { Icon: Ruler, line1: 'Last', line2: 'swing' },
  { Icon: Prohibit, line1: 'Not an', line2: 'all clear' },
]);

/** Two made-up panels: a climb whose dip stays above a dashed fence, and a fall whose bounce stays under one */
function DipOrTurn() {
  const climb: readonly Point[] = [
    [104, 122],
    [118, 98],
    [130, 108],
    [146, 64],
    [160, 80],
    [176, 44],
  ];
  const fall: readonly Point[] = [
    [216, 40],
    [230, 66],
    [242, 56],
    [258, 92],
    [272, 80],
    [288, 116],
  ];
  const d = (pts: readonly Point[]) =>
    pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');
  return (
    <>
      <rect x="92" y="8" width="108" height="132" rx="10" className={styles.panel} />
      <rect x="208" y="8" width="108" height="132" rx="10" className={styles.panel} />
      <Say x={146} y={22} tone="muted">
        a dip in a climb
      </Say>
      <Say x={262} y={22} tone="muted">
        a bounce in a fall
      </Say>
      <line
        x1="100"
        y1="108"
        x2="196"
        y2="108"
        className={`${styles.stroke} ${styles.amber} ${styles.dashed}`}
      />
      <line
        x1="212"
        y1="56"
        x2="312"
        y2="56"
        className={`${styles.stroke} ${styles.amber} ${styles.dashed}`}
      />
      <path d={d(climb)} className={`${styles.stroke} ${styles.white}`} />
      <path d={d(fall)} className={`${styles.stroke} ${styles.white}`} />
      <circle cx="160" cy="80" r="4" className={styles.amberFill} />
      <circle cx="272" cy="80" r="4" className={styles.amberFill} />
      <PathArrow
        points={[
          [188, 90],
          [188, 126],
        ]}
        className={styles.muted}
      />
      <PathArrow
        points={[
          [304, 80],
          [304, 44],
        ]}
        className={styles.muted}
      />
      <Say x={168} y={120} tone="amber">
        fence
      </Say>
      <Say x={284} y={52} tone="amber">
        fence
      </Say>
      <Say x={146} y={136} tone="white">
        a close beyond
      </Say>
      <Say x={262} y={34} tone="white">
        a close beyond
      </Say>
      <Say x={204} y={152} tone="amber">
        the fence: the last swing point
      </Say>
    </>
  );
}

/** Our count of big bounces: three bars out of 40, under the low again, past the old peak, neither */
function CountBarsBounce() {
  const base = 108;
  const k = 1.3;
  const bars: [number, number, string, string, boolean][] = [
    [140, 19, 'under again', 'u', true],
    [204, 9, 'past peak', 'p', true],
    [268, 12, 'neither', 'n', false],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="132" rx="10" className={styles.panel} />
      <Say x={204} y={22} tone="muted">
        40 big bounces, 60 days after
      </Say>
      {bars.map(([cx, n, name, key, amber]) => (
        <g key={key}>
          <rect
            x={cx - 22}
            y={base - (n / 40) * 100 * k}
            width="44"
            height={(n / 40) * 100 * k}
            rx="2"
            className={`${styles.body} ${amber ? styles.amber : styles.muted}`}
          />
          <Say x={cx} y={base - (n / 40) * 100 * k - 5} tone="white">
            {`${n} of 40`}
          </Say>
          <Say x={cx} y={base + 14} tone="white">
            {name}
          </Say>
        </g>
      ))}
      <Say x={204} y={152} tone="amber">
        our recipe: small, overlapping
      </Say>
    </>
  );
}

// ─── Lesson 42 — Four seasons of a market (chapter 12, 2026-12-21) ───
// Made-up drawings, and two bars drawn from the real numbers on the cards. White, muted and amber only: green and
// red stay for up and down candles and for profit and loss.

const PeekCycle = peek([
  { Icon: ArrowsClockwise, line1: 'Four', line2: 'phases' },
  { Icon: ChartLineUp, line1: 'Base', line2: 'and climb' },
  { Icon: ArrowsLeftRight, line1: 'Stall', line2: 'and fall' },
  { Icon: Clock, line1: 'Labels', line2: 'come late' },
]);

/** Four parts in a loop, the base lit: base, climb, stall, fall */
function CycleLoop() {
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <rect
        x="114"
        y="30"
        width="62"
        height="28"
        rx="8"
        className={`${styles.stroke} ${styles.amber}`}
        fill="none"
      />
      <Say x={145} y={48} tone="amber">
        base
      </Say>
      <Say x={262} y={48} tone="white">
        climb
      </Say>
      <Say x={262} y={98} tone="white">
        stall
      </Say>
      <Say x={145} y={98} tone="white">
        fall
      </Say>
      <PathArrow
        points={[
          [184, 44],
          [230, 44],
        ]}
        className={styles.muted}
      />
      <PathArrow
        points={[
          [262, 56],
          [262, 84],
        ]}
        className={styles.muted}
      />
      <PathArrow
        points={[
          [230, 94],
          [184, 94],
        ]}
        className={styles.muted}
      />
      <PathArrow
        points={[
          [145, 84],
          [145, 62],
        ]}
        className={styles.muted}
      />
      <Say x={204} y={128} tone="amber">
        Bitcoin, 5 July to 18 August 2026:
      </Say>
      <Say x={204} y={144} tone="amber">
        61,308.80 to 66,968.50
      </Say>
    </>
  );
}

/** Winter, spring, summer, autumn, each tied by an arrow to its part and a small line of its shape */
function Seasons() {
  const cols: { cx: number; season: string; part: string; shape: readonly number[] }[] = [
    { cx: 120, season: 'winter', part: 'base', shape: [96, 92, 98, 93, 97] },
    { cx: 176, season: 'spring', part: 'climb', shape: [100, 94, 90, 84, 78] },
    { cx: 232, season: 'summer', part: 'stall', shape: [80, 76, 82, 77, 81] },
    { cx: 288, season: 'autumn', part: 'fall', shape: [78, 84, 90, 94, 100] },
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      {cols.map(({ cx, season, part, shape }) => (
        <g key={season}>
          <Say x={cx} y={30} tone="white">
            {season}
          </Say>
          <PathArrow
            points={[
              [cx, 36],
              [cx, 52],
            ]}
            className={styles.muted}
          />
          <Say x={cx} y={68} tone="amber">
            {part}
          </Say>
          <path
            d={shape.map((y, i) => `${i ? 'L' : 'M'}${cx - 20 + i * 10} ${y}`).join(' ')}
            className={`${styles.stroke} ${styles.white}`}
          />
        </g>
      ))}
      <Say x={204} y={132} tone="muted">
        a map, not a calendar
      </Say>
    </>
  );
}

/** How many days each part lasted: no two alike, and the last still open */
function CycleLengths() {
  const base = 98;
  const k = 56 / 53;
  const bars: [number, number, string, boolean][] = [
    [128, 45, 'base', false],
    [176, 34, 'climb', false],
    [224, 37, 'stall', false],
    [272, 53, 'fall', true],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <Say x={204} y={22} tone="muted">
        days each part lasted
      </Say>
      {bars.map(([cx, n, name, open]) => (
        <g key={name}>
          <rect
            x={cx - 18}
            y={base - n * k}
            width="36"
            height={n * k}
            rx="2"
            className={`${styles.body} ${open ? styles.amber : styles.muted}`}
          />
          <Say x={cx} y={base - n * k - 5} tone="white">
            {open ? `${n} so far` : `${n}`}
          </Say>
          <Say x={cx} y={base + 14} tone="white">
            {name}
          </Say>
        </g>
      ))}
      <Say x={204} y={138} tone="amber">
        no calendar, no fixed length
      </Say>
    </>
  );
}

// ─── Lesson 43 — Which way do you lean? (chapter 12, 2026-12-21) ───
// Made-up drawings, and two pairs of bars drawn from our count (the card's numbers). White, muted and amber only:
// green and red stay for up and down candles and for profit and loss.

const PeekLean = peek([
  { Icon: Compass, line1: 'Your', line2: 'lean' },
  { Icon: ChartLineUp, line1: 'Set by', line2: 'swings' },
  { Icon: Target, line1: 'Flip', line2: 'price' },
  { Icon: Ruler, line1: 'A line', line2: 'helps' },
]);

/** A road with one bend and a figure leaning into it, a dotted marker where the road straightens */
function LeanBend() {
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <path
        d="M104 118 L170 118 Q226 118 226 76 L226 30"
        className={`${styles.stroke} ${styles.muted}`}
      />
      <path
        d="M104 142 L176 142 Q252 142 252 80 L252 30"
        className={`${styles.stroke} ${styles.muted}`}
      />
      <circle cx="158" cy="101" r="5" className={`${styles.body} ${styles.white}`} />
      <g className={`${styles.stroke} ${styles.white}`}>
        <line x1="146" y1="128" x2="155" y2="108" />
        <line x1="146" y1="128" x2="140" y2="138" />
        <line x1="146" y1="128" x2="152" y2="138" />
      </g>
      <line
        x1="212"
        y1="54"
        x2="262"
        y2="54"
        className={`${styles.stroke} ${styles.amber} ${styles.guideLine}`}
      />
      <Say x={168} y={58} tone="amber">
        flip price
      </Say>
      <Say x={204} y={150} tone="amber">
        a lean, until the flip price
      </Say>
    </>
  );
}

/** Up, neutral and down in a row; what moves the lean from one to the next */
function FlipSteps() {
  const boxes: [number, string][] = [
    [130, 'Up'],
    [204, 'Neutral'],
    [278, 'Down'],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      {boxes.map(([cx, name]) => (
        <g key={name}>
          <rect
            x={cx - 28}
            y="18"
            width="56"
            height="26"
            rx="8"
            className={`${styles.stroke} ${styles.white}`}
          />
          <Say x={cx} y={35} tone="white">
            {name}
          </Say>
        </g>
      ))}
      <PathArrow
        points={[
          [160, 25],
          [174, 25],
        ]}
        className={styles.muted}
      />
      <PathArrow
        points={[
          [174, 38],
          [160, 38],
        ]}
        className={styles.muted}
      />
      <PathArrow
        points={[
          [236, 31],
          [246, 31],
        ]}
        className={styles.muted}
      />
      <PathArrow
        points={[
          [278, 48],
          [278, 58],
          [204, 58],
          [204, 49],
        ]}
        className={styles.muted}
      />
      <Say x={204} y={70} tone="amber">
        up to neutral
      </Say>
      <Say x={204} y={81} tone="white">
        first close under the last low
      </Say>
      <Say x={204} y={93} tone="amber">
        neutral to down
      </Say>
      <Say x={204} y={104} tone="white">
        a lower high and a lower low
      </Say>
      <Say x={204} y={116} tone="amber">
        down to neutral
      </Say>
      <Say x={204} y={127} tone="white">
        close over the last lower high
      </Say>
      <Say x={204} y={139} tone="amber">
        neutral to up
      </Say>
      <Say x={204} y={150} tone="white">
        a higher high and a higher low
      </Say>
    </>
  );
}

/** A falling zigzag, a dashed line over two of its tops and a third top just under it */
function DownLine() {
  const zig: readonly Point[] = [
    [104, 52],
    [116, 34],
    [136, 78],
    [162, 52],
    [182, 96],
    [208, 60],
    [232, 112],
    [254, 86],
    [284, 128],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <line
        x1="108"
        y1="31.7"
        x2="300"
        y2="86"
        className={`${styles.stroke} ${styles.amber} ${styles.dashed}`}
      />
      <path
        d={zig.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ')}
        className={`${styles.stroke} ${styles.white}`}
      />
      <circle cx="116" cy="34" r="4" className={styles.amberFill} />
      <circle cx="208" cy="60" r="4" className={styles.amberFill} />
      <Say x={136} y={26} tone="white">
        first high
      </Say>
      <Say x={236} y={48} tone="white">
        second high
      </Say>
      <Say x={204} y={148} tone="amber">
        two highs draw the line
      </Say>
    </>
  );
}

/** Our count: 32 first closes under the last swing low, 14 and 18, and the looser count, 37 and 35 of 73 */
function CountBarsLean() {
  const base = 112;
  const bars: [number, number, number, string, string, boolean][] = [
    [128, 14, 32, '5% up first', 'a', true],
    [196, 18, 32, '5% down first', 'b', true],
    [260, 37, 73, 'last two', 'c', false],
    [296, 35, 73, 'highs, lows', 'd', false],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <Say x={204} y={22} tone="muted">
        first closes under the last low
      </Say>
      {bars.map(([cx, n, of, name, key, main]) => {
        const h = (n / of) * 100;
        const w = main ? 40 : 22;
        return (
          <g key={key}>
            <rect
              x={cx - w / 2}
              y={base - h}
              width={w}
              height={h}
              rx="2"
              className={`${styles.body} ${main ? styles.amber : styles.muted}`}
            />
            <Say x={cx} y={base - h - 5} tone="white">
              {main ? `${n} of ${of}` : `${n}`}
            </Say>
            {main && (
              <Say x={cx} y={base + 14} tone="white">
                {name}
              </Say>
            )}
          </g>
        );
      })}
      <Say x={278} y={base + 14} tone="white">
        37, 35 of 73
      </Say>
      <Say x={278} y={base + 26} tone="white">
        last two
      </Say>
      <Say x={204} y={150} tone="amber">
        small, overlapping sample
      </Say>
    </>
  );
}

// ─── Lesson 44 — Three charts, one read (chapter 12, 2026-12-21) ───
// Made-up drawings: three small charts and the three questions the chapter added. White, muted and amber only:
// green and red stay for up and down candles and for profit and loss.

const PeekFullRead = peek([
  { Icon: Stack, line1: 'Three', line2: 'charts' },
  { Icon: ArrowsClockwise, line1: 'Name', line2: 'the part' },
  { Icon: ArrowsVertical, line1: 'Dip or', line2: 'turn' },
  { Icon: Compass, line1: 'Your', line2: 'lean' },
]);

/** Three small charts side by side, each with its question: a falling staircase, a bounce under a line, a dip above a floor */
function AddedThree() {
  const charts: {
    cx: number;
    key: string;
    line1: string;
    line2: string;
    path: readonly Point[];
    guide: readonly [Point, Point];
  }[] = [
    {
      cx: 130,
      key: 'part',
      line1: 'Which',
      line2: 'part?',
      // Highs and lows both step down
      path: [
        [0, 6],
        [8, 20],
        [14, 12],
        [24, 34],
        [30, 26],
        [42, 50],
        [48, 42],
        [56, 58],
      ],
      guide: [
        [0, 8],
        [56, 40],
      ],
    },
    {
      cx: 204,
      key: 'dip',
      line1: 'Dip or',
      line2: 'turn?',
      // A bounce that stops under a flat line
      path: [
        [0, 44],
        [12, 30],
        [22, 14],
        [30, 36],
        [38, 56],
        [46, 40],
        [56, 32],
      ],
      guide: [
        [0, 14],
        [56, 14],
      ],
    },
    {
      cx: 278,
      key: 'lean',
      line1: 'My',
      line2: 'lean?',
      // A small dip that stays above a floor
      path: [
        [0, 54],
        [12, 40],
        [22, 28],
        [30, 36],
        [40, 18],
        [56, 8],
      ],
      guide: [
        [18, 46],
        [56, 46],
      ],
    },
  ];
  const draw = (pts: readonly Point[], left: number) =>
    pts.map(([x, y], i) => `${i ? 'L' : 'M'}${left + x} ${24 + y}`).join(' ');
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      {charts.map(({ cx, key, line1, line2, path, guide }) => {
        const left = cx - 28;
        return (
          <g key={key}>
            <rect
              x={cx - 31}
              y="18"
              width="62"
              height="70"
              rx="6"
              className={`${styles.stroke} ${styles.muted}`}
            />
            <path
              d={`M${left + guide[0][0]} ${24 + guide[0][1]} L${left + guide[1][0]} ${24 + guide[1][1]}`}
              className={`${styles.stroke} ${styles.amber} ${styles.dashed}`}
            />
            <path d={draw(path, left)} className={`${styles.stroke} ${styles.white}`} />
            <Say x={cx} y={104} tone="white">
              {line1}
            </Say>
            <Say x={cx} y={117} tone="white">
              {line2}
            </Say>
          </g>
        );
      })}
      <Say x={204} y={146} tone="amber">
        the same read, three times
      </Say>
    </>
  );
}

// ─── Lesson 45 — Tops, bottoms and shoulders (chapter 13, 2026-12-21) ───
// Made-up drawings (SunCoin, made up) and one count drawn from the card's own numbers. White, muted and amber only:
// green and red stay for up and down candles and for profit and loss.

const PeekTurnShapes = peek([
  { Icon: ArrowsVertical, line1: 'Double', line2: 'tops' },
  { Icon: User, line1: 'Head and', line2: 'shoulders' },
  { Icon: Ruler, line1: 'The', line2: 'neckline' },
  { Icon: Target, line1: 'Measured', line2: 'target' },
]);

/**
 * A made-up double top (tops 60.00 and 59.00, a dip to 52.00, a dotted target at 44.00) or its mirror, a double
 * bottom (lows 44.00 and 45.00, a rally to 52.00, a target at 60.00): a dashed neckline at 52.00 and the 8.00
 * height measured twice, from the extreme to the neckline and again past it
 */
function MeasuredShape({ up }: { up: boolean }) {
  const sy = scaleTo(42, 62, 22, 124);
  const prices = up ? [50, 44, 52, 45, 54, 60] : [54, 60, 52, 59, 50, 44];
  const xs = [108, 140, 176, 212, 240, 252];
  const line: readonly Point[] = prices.map((p, i) => [xs[i], sy(p)]);
  const d = line.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');
  const [first, second] = up ? [44, 45] : [60, 59];
  const target = up ? 60 : 44;
  const near = (sy(first) + sy(52)) / 2;
  const far = (sy(52) + sy(target)) / 2;
  const arrow = (from: number, to: number) => (
    <PathArrow
      points={[
        [276, from],
        [276, to],
      ]}
      className={styles.muted}
    />
  );
  // The labels of a top sit above it, of a bottom under it
  const tag = (y: number) => (up ? y + 14 : y - 6);
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <line
        x1="100"
        x2="308"
        y1={sy(52)}
        y2={sy(52)}
        className={`${styles.stroke} ${styles.amber} ${styles.dashed}`}
      />
      <line
        x1="100"
        x2="308"
        y1={sy(target)}
        y2={sy(target)}
        className={`${styles.stroke} ${styles.muted}`}
        strokeDasharray="2 4"
      />
      <path d={d} className={`${styles.stroke} ${styles.white}`} />
      <Say x={140} y={tag(sy(first))} tone="white">
        {`${up ? 'low' : 'top'} ${first}.00`}
      </Say>
      <Say x={212} y={tag(sy(second))} tone="white">
        {`${up ? 'low' : 'top'} ${second}.00`}
      </Say>
      <Say x={142} y={up ? sy(52) - 6 : sy(52) + 14} tone="amber">
        neckline 52.00
      </Say>
      <Say x={142} y={up ? sy(target) - 6 : sy(target) + 14} tone="muted">
        {`target ${target}.00`}
      </Say>
      {arrow(near, sy(first) + (up ? -1 : 1))}
      {arrow(near, sy(52) + (up ? 1 : -1))}
      {arrow(far, sy(52) + (up ? -1 : 1))}
      {arrow(far, sy(target) + (up ? 1 : -1))}
      <Say x={298} y={near + 4} tone="white">
        8.00
      </Say>
      <Say x={298} y={far + 4} tone="white">
        8.00
      </Say>
      <Say x={204} y={148} tone="muted">
        SunCoin, made up
      </Say>
    </>
  );
}

const MeasuredMove = () => <MeasuredShape up={false} />;
const MeasuredMoveUp = () => <MeasuredShape up />;

/** A made-up head and shoulders: shoulders 40.00 and 40.50, a head at 46.00, a flat dashed neckline at 36.00 */
function HeadShoulders() {
  const sy = scaleTo(33, 48, 24, 126);
  const line: readonly Point[] = [
    [104, sy(37.5)],
    [136, sy(40)],
    [162, sy(36)],
    [196, sy(46)],
    [232, sy(36.5)],
    [262, sy(40.5)],
    [296, sy(34.5)],
  ];
  const d = line.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <line
        x1="100"
        x2="308"
        y1={sy(36)}
        y2={sy(36)}
        className={`${styles.stroke} ${styles.amber} ${styles.dashed}`}
      />
      <path d={d} className={`${styles.stroke} ${styles.white}`} />
      <Say x={134} y={sy(40) - 8} tone="white">
        left shoulder
      </Say>
      <Say x={196} y={sy(46) - 8} tone="white">
        head
      </Say>
      <Say x={264} y={sy(40.5) - 8} tone="white">
        right shoulder
      </Say>
      <Say x={198} y={sy(36) + 15} tone="amber">
        neckline
      </Say>
      <Say x={204} y={148} tone="muted">
        SunCoin, made up
      </Say>
    </>
  );
}

/** Our count of necklines: reached the target 47 of 85 against random days 56%; 20 days later 41 of 85 against any day 50% */
function CountBarsNecklines() {
  const base = 104;
  const k = 1.05;
  const bars: [number, number, string, string, boolean][] = [
    [122, 55.3, '47 of 85', 'ours', true],
    [168, 56, '56%', 'random', false],
    [248, 48.2, '41 of 85', 'ours', true],
    [294, 50, '50%', 'any day', false],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <Say x={204} y={22} tone="muted">
        85 closes beyond a neckline
      </Say>
      {bars.map(([cx, pct, value, name, ours]) => (
        <g key={cx}>
          <rect
            x={cx - 17}
            y={base - pct * k}
            width="34"
            height={pct * k}
            rx="2"
            className={`${styles.body} ${ours ? styles.amber : styles.muted}`}
          />
          <Say x={cx} y={base - pct * k - 5} tone="white">
            {value}
          </Say>
          <Say x={cx} y={base + 13} tone="white">
            {name}
          </Say>
        </g>
      ))}
      <Say x={145} y={base + 28} tone="muted">
        reached the target
      </Say>
      <Say x={271} y={base + 28} tone="muted">
        20 days later
      </Say>
      <Say x={204} y={148} tone="amber">
        our recipe: small, overlapping
      </Say>
    </>
  );
}

// ─── Lesson 46 — Boxes and wedges: a pause in the move (chapter 13, 2026-12-21) ───
// Made-up drawings (SunCoin, made up) and two counts drawn from their cards' own numbers. White, muted and amber
// only: green and red stay for up and down candles and for profit and loss.

const PeekPauseShapes = peek([
  { Icon: Package, line1: 'The', line2: 'box' },
  { Icon: ChartLineUp, line1: 'Rising', line2: 'wedge' },
  { Icon: TrendDown, line1: 'Falling', line2: 'wedge' },
  { Icon: MagnifyingGlass, line1: 'Do pauses', line2: 'go on?' },
]);

/** A price line through the points, white, in the colour of its class */
const pricePath = (points: readonly Point[]) =>
  points.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');

/** Two amber lines (dashed) from their end points: [x1, y1, x2, y2] each */
function PairLines({ a, b }: { a: readonly number[]; b: readonly number[] }) {
  return (
    <>
      {[a, b].map(([x1, y1, x2, y2]) => (
        <line
          key={`${x1}-${y1}`}
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          className={`${styles.stroke} ${styles.amber} ${styles.dashed}`}
        />
      ))}
    </>
  );
}

/** A made-up box and the two wedges side by side: the fallback for the three real scenes of the lesson */
function PauseShapes() {
  const box: readonly Point[] = [
    [108, 84],
    [120, 54],
    [134, 86],
    [148, 56],
    [160, 72],
  ];
  const rising: readonly Point[] = [
    [178, 96],
    [190, 68],
    [202, 74],
    [214, 56],
    [224, 52],
    [232, 48],
  ];
  const falling: readonly Point[] = [
    [248, 48],
    [258, 68],
    [266, 62],
    [278, 78],
    [286, 76],
    [298, 86],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <PairLines a={[104, 50, 164, 50]} b={[104, 90, 164, 90]} />
      <PairLines a={[176, 64, 232, 44]} b={[176, 100, 232, 52]} />
      <PairLines a={[246, 40, 302, 82]} b={[246, 70, 302, 92]} />
      <path d={pricePath(box)} className={`${styles.stroke} ${styles.white}`} />
      <path d={pricePath(rising)} className={`${styles.stroke} ${styles.white}`} />
      <path d={pricePath(falling)} className={`${styles.stroke} ${styles.white}`} />
      <Say x={134} y={118} tone="white">
        box
      </Say>
      <Say x={204} y={118} tone="white">
        rising
      </Say>
      <Say x={204} y={131} tone="white">
        wedge
      </Say>
      <Say x={274} y={118} tone="white">
        falling
      </Say>
      <Say x={274} y={131} tone="white">
        wedge
      </Say>
      <Say x={204} y={148} tone="muted">
        SunCoin, made up
      </Say>
    </>
  );
}

/** A channel (price held between two parallel lines) and a flag (a short tilted box after a steep climb), drawn */
function ChannelFlag() {
  const line = (x: number) => 118 - 0.587 * (x - 104);
  const channel: readonly Point[] = (
    [
      [108, 0.7],
      [128, 0.2],
      [144, 0.8],
      [164, 0.25],
      [180, 0.75],
      [194, 0.3],
    ] as const
  ).map(([x, f]) => [x, line(x) - f * 26] as const);
  const flag: readonly Point[] = [
    [218, 126],
    [240, 46],
    [252, 64],
    [258, 56],
    [270, 72],
    [276, 64],
    [284, 76],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <PairLines
        a={[104, line(104), 196, line(196)]}
        b={[104, line(104) - 26, 196, line(196) - 26]}
      />
      <path d={pricePath(channel)} className={`${styles.stroke} ${styles.white}`} />
      <PairLines a={[240, 46, 286, 64.8]} b={[240, 66, 286, 84.8]} />
      <path d={pricePath(flag)} className={`${styles.stroke} ${styles.white}`} />
      <Say x={150} y={134} tone="white">
        channel
      </Say>
      <Say x={262} y={134} tone="white">
        flag
      </Say>
      <Say x={204} y={148} tone="muted">
        drawn, not a real chart
      </Say>
    </>
  );
}

/** Our count of pauses: broke the same way as the move before, 22 of 42 against 1,802 of 3,390 for any day */
function CountBarsPause() {
  const base = 108;
  const k = 1.2;
  const bars: [number, number, string, string, string, boolean][] = [
    [150, 52.4, '22 of 42', 'a pause', '52%', true],
    [262, 53.2, '1,802 of 3,390', 'any day', '53%', false],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <Say x={204} y={22} tone="muted">
        broke the same way as the move before
      </Say>
      {bars.map(([cx, pct, count, name, share, ours]) => (
        <g key={cx}>
          <rect
            x={cx - 20}
            y={base - pct * k}
            width="40"
            height={pct * k}
            rx="2"
            className={`${styles.body} ${ours ? styles.amber : styles.muted}`}
          />
          <Say x={cx} y={base - pct * k - 5} tone="white">
            {count}
          </Say>
          <Say x={cx} y={base + 13} tone="white">
            {name}
          </Say>
          <Say x={cx} y={base + 26} tone="white">
            {share}
          </Say>
        </g>
      ))}
      <Say x={204} y={150} tone="amber">
        our recipe, overlapping days
      </Say>
    </>
  );
}

/** Our count of wedges: four measures, each of ours (amber) beside the random-day figure (grey) */
function CountBarsWedges() {
  const rows: [string, number, number][] = [
    ['Rising wedge broke down: 17 of 22', 77.3, 65],
    ['Falling wedge broke up: 12 of 18', 66.7, 60],
    ['Reached the target: 23 of 40', 57.5, 63],
    ['20 days on, textbook way: 15 of 40', 37.5, 50],
  ];
  const left = 100;
  const scale = 1.3;
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      {rows.map(([name, ours, random], i) => {
        const y = 30 + i * 29;
        return (
          <g key={name}>
            <Say x={left} y={y} tone="white" anchor="start">
              {name}
            </Say>
            <rect
              x={left}
              y={y + 4}
              width={ours * scale}
              height="6"
              rx="2"
              className={`${styles.body} ${styles.amber}`}
            />
            <Say x={left + ours * scale + 5} y={y + 11} tone="white" anchor="start">
              {`${Math.round(ours)}%`}
            </Say>
            <rect
              x={left}
              y={y + 12}
              width={random * scale}
              height="6"
              rx="2"
              className={`${styles.body} ${styles.muted}`}
            />
            <Say x={left + random * scale + 5} y={y + 19} tone="muted" anchor="start">
              {`${random}%`}
            </Say>
          </g>
        );
      })}
      <Say x={204} y={148} tone="muted">
        ours amber, a random day grey
      </Say>
    </>
  );
}

// ─── Lesson 47 — Squeezed between two lines (chapter 13, 2026-12-21) ───
// Made-up drawings (SunCoin, made up) and one count drawn from its card's own numbers. White, muted and amber
// only: green and red stay for up and down candles and for profit and loss.

const PeekTriangles = peek([
  { Icon: ChartLineUp, line1: 'Three', line2: 'triangles' },
  { Icon: Ruler, line1: 'Measure', line2: 'the target' },
  { Icon: MagnifyingGlass, line1: 'Which way?', line2: 'our count' },
  { Icon: ListChecks, line1: 'A usable', line2: 'triangle' },
]);

/** Two solid amber lines from their end points: [x1, y1, x2, y2] each */
function SolidPair({ a, b }: { a: readonly number[]; b: readonly number[] }) {
  return (
    <>
      {[a, b].map(([x1, y1, x2, y2]) => (
        <line
          key={`${x1}-${y1}`}
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          className={`${styles.stroke} ${styles.amber}`}
        />
      ))}
    </>
  );
}

/** Three made-up triangles side by side, each a zig-zag held between its two lines: the fallback of the real scenes */
function TriangleTrio() {
  const ascending: readonly Point[] = [
    [104, 88],
    [114, 50],
    [124, 78],
    [136, 50],
    [146, 64],
    [158, 50],
  ];
  const descending: readonly Point[] = [
    [175, 54],
    [184, 92],
    [194, 66],
    [205, 91],
    [214, 76],
    [226, 90],
  ];
  const symmetrical: readonly Point[] = [
    [246, 47],
    [258, 91],
    [270, 56],
    [282, 84],
    [292, 64],
    [300, 76],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <SolidPair a={[102, 48, 164, 48]} b={[102, 92, 164, 52]} />
      <SolidPair a={[173, 52, 235, 90]} b={[173, 92, 235, 92]} />
      <SolidPair a={[244, 46, 306, 70]} b={[244, 96, 306, 74]} />
      <path d={pricePath(ascending)} className={`${styles.stroke} ${styles.white}`} />
      <path d={pricePath(descending)} className={`${styles.stroke} ${styles.white}`} />
      <path d={pricePath(symmetrical)} className={`${styles.stroke} ${styles.white}`} />
      <Say x={133} y={118} tone="white">
        Ascending
      </Say>
      <Say x={204} y={118} tone="white">
        Descending
      </Say>
      <Say x={275} y={118} tone="white">
        Symmetrical
      </Say>
      <Say x={204} y={146} tone="muted">
        Made up: the lines decide the name
      </Say>
    </>
  );
}

/** One drawn triangle: its flat side, its sloped side and the way out, each marked with the lesson that taught it */
function TriangleLines() {
  const zigzag: readonly Point[] = [
    [112, 104],
    [124, 60],
    [138, 98],
    [154, 61],
    [170, 88],
    [188, 62],
    [204, 76],
    [216, 61],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <SolidPair a={[108, 60, 230, 60]} b={[108, 108, 230, 66]} />
      <path d={pricePath(zigzag)} className={`${styles.stroke} ${styles.white}`} />
      <PathArrow
        points={[
          [234, 58],
          [274, 42],
        ]}
        className={styles.muted}
      />
      <Say x={170} y={28} tone="white">
        floor or ceiling
      </Say>
      <Say x={170} y={41} tone="muted">
        Lessons 37 and 38
      </Say>
      <Say x={150} y={128} tone="white">
        trend line
      </Say>
      <Say x={150} y={141} tone="muted">
        Lesson 32
      </Say>
      <Say x={268} y={90} tone="white">
        a close beyond
      </Say>
      <Say x={268} y={103} tone="muted">
        Lesson 39
      </Say>
    </>
  );
}

/** Our count of triangles: three measures, each of ours (amber) beside the random-day figure (grey) */
function CountBarsTriangles() {
  const rows: [string, number, number][] = [
    ['Ascending went up: 8 of 19', 42.1, 46],
    ['Descending went down: 4 of 10', 40, 49],
    ['Target reached: 23 of 36', 63.9, 56],
  ];
  const left = 100;
  const scale = 1.3;
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      {rows.map(([name, ours, random], i) => {
        const y = 32 + i * 32;
        return (
          <g key={name}>
            <Say x={left} y={y} tone="white" anchor="start">
              {name}
            </Say>
            <rect
              x={left}
              y={y + 4}
              width={ours * scale}
              height="6"
              rx="2"
              className={`${styles.body} ${styles.amber}`}
            />
            <Say x={left + ours * scale + 5} y={y + 11} tone="white" anchor="start">
              {`${Math.round(ours)}%`}
            </Say>
            <rect
              x={left}
              y={y + 12}
              width={random * scale}
              height="6"
              rx="2"
              className={`${styles.body} ${styles.muted}`}
            />
            <Say x={left + random * scale + 5} y={y + 19} tone="muted" anchor="start">
              {`${random}%`}
            </Say>
          </g>
        );
      })}
      <Say x={204} y={134} tone="amber">
        our rule, three coins:
      </Say>
      <Say x={204} y={147} tone="amber">
        small, overlapping samples
      </Say>
    </>
  );
}

// ─── Lesson 48 (chapter 13, 2026-12-21): when a shape does not play out ───

const PeekPatternFails = peek([
  { Icon: ArrowUUpLeft, line1: 'Back', line2: 'inside' },
  { Icon: ListChecks, line1: 'Rules', line2: 'first' },
  { Icon: ArrowsLeftRight, line1: 'With or', line2: 'against' },
  { Icon: Stack, line1: 'One chart,', line2: 'two shapes' },
]);

/** Our count of shape breaks: 26 of 43 thin ones came back inside within five days, 39 of 122 others, 65 of 165 in all */
function CountBarsFailed() {
  const base = 104;
  const k = 0.9;
  const bars: [number, number, string, string, string][] = [
    [156, 60.5, '26 of 43', 'under 1% beyond', 'u'],
    [252, 32, '39 of 122', '1% or more beyond', 'm'],
  ];
  const all = 39.4;
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <Say x={204} y={22} tone="muted">
        back inside within five days
      </Say>
      {bars.map(([cx, pct, count, name, key]) => (
        <g key={key}>
          <rect
            x={cx - 22}
            y={base - pct * k}
            width="44"
            height={pct * k}
            rx="2"
            className={`${styles.body} ${styles.amber}`}
          />
          <Say x={cx} y={base + 12} tone="white">
            {count}
          </Say>
          <Say x={cx} y={base + 24} tone="white">
            {name}
          </Say>
        </g>
      ))}
      <line
        x1="104"
        x2="304"
        y1={base - all * k}
        y2={base - all * k}
        className={`${styles.stroke} ${styles.white} ${styles.dashed}`}
        strokeWidth="1.5"
      />
      <Say x={252} y={base - all * k - 5} tone="white">
        All: 65 of 165 (39%)
      </Say>
      <Say x={204} y={141} tone="muted">
        plain 20-day: 723 of 1,304 back across
      </Say>
      <Say x={204} y={152} tone="amber">
        ours: small, overlapping days
      </Say>
    </>
  );
}

/** Our count of shape breaks by the 90 days before: with them 31 of 87 came back inside, against them 33 of 75 */
function CountBarsShapeLean() {
  const base = 104;
  const k = 1.3;
  const bars: [number, number, string, string, string][] = [
    [156, 35.6, '31 of 87', 'with the 90 days', 'w'],
    [252, 44, '33 of 75', 'against them', 'a'],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <Say x={204} y={22} tone="muted">
        back inside within five days
      </Say>
      {bars.map(([cx, pct, count, name, key]) => (
        <g key={key}>
          <rect
            x={cx - 22}
            y={base - pct * k}
            width="44"
            height={pct * k}
            rx="2"
            className={`${styles.body} ${styles.amber}`}
          />
          <Say x={cx} y={base + 12} tone="white">
            {count}
          </Say>
          <Say x={cx} y={base + 24} tone="white">
            {name}
          </Say>
        </g>
      ))}
      <Say x={204} y={150} tone="amber">
        a small gap: a question, not a rule
      </Say>
    </>
  );
}

/** Three clouds, the middle one with a face and a question mark over it: easy to see once you look for it */
function CloudFaces() {
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      {[146, 204, 262].map((cx) => (
        <Cloud key={cx} weight={DUO} x={cx - 26} y={52} size={52} className={styles.white} />
      ))}
      <circle cx="198" cy="76" r="2.5" className={styles.white} />
      <circle cx="210" cy="76" r="2.5" className={styles.white} />
      <path d="M197 85 Q204 91 211 85" className={`${styles.stroke} ${styles.white}`} />
      <circle cx="204" cy="34" r="9" className={styles.badge} />
      <text x="204" y="38" textAnchor="middle" className={styles.badgeText}>
        ?
      </text>
      <Say x={146} y={124} tone="muted">
        a cloud
      </Say>
      <Say x={204} y={124} tone="white">
        a face?
      </Say>
      <Say x={262} y={124} tone="muted">
        a cloud
      </Say>
      <Say x={204} y={146} tone="amber">
        the cloud never promised one
      </Say>
    </>
  );
}

// ─── Lesson 49 (chapter 14, 2026-12-22): lines worked out from the chart ───
// Made-up shapes only (the real line is on the chart cards). Candle colours are the candle's own; the line, the
// tags and the captions are amber, white or grey, never green or red (they are not a profit or a loss).

const PeekIndicators = peek([
  { Icon: ChartLineUp, line1: 'Lines', line2: 'from math' },
  { Icon: Stack, line1: 'Averages', line2: 'of closes' },
  { Icon: Ruler, line1: 'Crosses', line2: 'counted' },
  { Icon: Prohibit, line1: 'Not a', line2: 'forecast' },
]);

/** Candles feed a small sum box, which draws one line: same candles and settings, same line for everyone */
function FromCandles() {
  const sy = scaleTo(94, 106, 30, 104);
  const run: CandleShape[] = [
    { open: 99, close: 101, high: 101.6, low: 98.6 },
    { open: 101, close: 99.6, high: 101.4, low: 99 },
    { open: 99.6, close: 102.4, high: 102.8, low: 99.2 },
    { open: 102.4, close: 101.2, high: 103, low: 100.8 },
    { open: 101.2, close: 104, high: 104.4, low: 101 },
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      {run.map((c, i) => (
        <Ohlc key={i} c={c} cx={110 + i * 17} w={10} sy={sy} />
      ))}
      <PathArrow
        points={[
          [188, 67],
          [206, 67],
        ]}
        className={styles.muted}
      />
      <rect x="208" y="48" width="36" height="38" rx="6" className={styles.panel} />
      <text x="226" y="73" textAnchor="middle" className={`${styles.bigNumber} ${styles.amber}`}>
        sum
      </text>
      <PathArrow
        points={[
          [246, 67],
          [262, 67],
        ]}
        className={styles.muted}
      />
      <path
        d="M264 82 Q276 62 288 70 T308 50"
        className={`${styles.stroke} ${styles.amber}`}
        strokeWidth="3"
      />
      <Say x={204} y={124} tone="muted">
        candles in, one line out
      </Say>
      <Say x={204} y={146} tone="amber">
        same candles, same settings, same line
      </Say>
    </>
  );
}

/** A strip of 20 closes sliding one place: the oldest leaves at the left, the newest enters at the right */
function WindowSlide() {
  const left = 102;
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <Say x={204} y={26} tone="muted">
        the last 20 closes
      </Say>
      {Array.from({ length: 20 }, (_, i) => {
        const x = left + i * 10;
        const tone = i === 0 ? styles.muted : i === 19 ? styles.amber : styles.white;
        return (
          <rect
            key={i}
            x={x}
            y="40"
            width="8"
            height="26"
            rx="2"
            className={`${styles.body} ${tone}`}
            opacity={i === 0 ? 0.45 : 1}
          />
        );
      })}
      <Say x={left + 4} y={82} tone="muted" anchor="start">
        oldest out
      </Say>
      <Say x={left + 184} y={82} tone="amber">
        newest in
      </Say>
      <PathArrow
        points={[
          [122, 96],
          [292, 96],
        ]}
        className={styles.muted}
      />
      <Say x={204} y={118} tone="white">
        add the 20, divide by 20
      </Say>
      <Say x={204} y={146} tone="amber">
        one place a day: the line moves
      </Say>
    </>
  );
}

/** Jagged daily temperatures with one smooth curve through them: the season, not tomorrow's weather */
function SeasonLine() {
  const xs = Array.from({ length: 15 }, (_, i) => 108 + i * 14);
  const smooth = (x: number) => 92 - ((x - 108) / 196) * 34 + Math.sin((x - 108) / 38) * 5;
  const jitter = [9, -12, 6, -7, 13, -9, 8, -14, 7, -6, 12, -10, 5, -11, 9];
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <Say x={204} y={26} tone="muted">
        daily temperature
      </Say>
      {xs.map((x, i) => (
        <circle
          key={x}
          cx={x}
          cy={smooth(x) + jitter[i]}
          r="3"
          className={`${styles.body} ${styles.muted}`}
        />
      ))}
      <path
        d={xs.map((x, i) => `${i ? 'L' : 'M'}${x} ${smooth(x)}`).join(' ')}
        className={`${styles.stroke} ${styles.amber}`}
      />
      <Say x={286} y={smooth(300) - 22} tone="amber">
        season
      </Say>
      <Say x={204} y={146} tone="amber">
        the season, not tomorrow’s weather
      </Say>
    </>
  );
}

/** The four jobs of an indicator, in a row; this lesson's lines are the first */
function IndicatorKinds() {
  const jobs = [
    { Icon: TrendUp, name: 'Trend', ask: 'which way?' },
    { Icon: Gauge, name: 'Momentum', ask: 'how fast?' },
    { Icon: Coins, name: 'Volume', ask: 'how many?' },
    { Icon: ArrowsLeftRight, name: 'Volatility', ask: 'how wide?' },
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      {jobs.map(({ Icon, name, ask }, i) => {
        const cx = 124 + i * 56;
        return (
          <g key={name}>
            <circle
              cx={cx}
              cy="58"
              r="22"
              className={`${styles.stroke} ${i === 0 ? styles.amber : styles.muted}`}
              strokeWidth="1.5"
            />
            <Icon
              weight={DUO}
              x={cx - 13}
              y={45}
              size={26}
              className={i === 0 ? styles.amber : styles.white}
            />
            <Say x={cx} y={102} tone="white">
              {name}
            </Say>
            <Say x={cx} y={i % 2 ? 128 : 116} tone="muted">
              {ask}
            </Say>
          </g>
        );
      })}
      <Say x={204} y={147} tone="amber">
        this lesson’s lines: trend
      </Say>
    </>
  );
}

/** Our count: how often the price was higher 10 days later, after a cross up, a cross down, and on any day */
function CountBarsCross() {
  const base = 112;
  const k = 1.1;
  const bars: [number, number, string, string, boolean][] = [
    [146, 53.8, 'Cross up', '28 of 52', true],
    [204, 57.7, 'Cross down', '30 of 52', true],
    [268, 51.4, 'Any day', '1,010 of 1,966', false],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <Say x={204} y={22} tone="muted">
        price higher 10 days later
      </Say>
      <line
        x1="104"
        x2="304"
        y1={base - 50 * k}
        y2={base - 50 * k}
        className={`${styles.stroke} ${styles.white} ${styles.dashed}`}
        strokeWidth="1"
      />
      <Say x={100} y={base - 50 * k + 11} tone="white" anchor="start">
        50%
      </Say>
      {bars.map(([cx, pct, name, count, ours]) => (
        <g key={name}>
          <rect
            x={cx - 20}
            y={base - pct * k}
            width="40"
            height={pct * k}
            rx="2"
            className={`${styles.body} ${ours ? styles.amber : styles.muted}`}
          />
          <Say x={cx} y={base - pct * k - 5} tone="white">
            {`${pct}%`}
          </Say>
          <Say x={cx} y={base + 12} tone="white">
            {name}
          </Say>
          <Say x={cx} y={base + 24} tone="muted">
            {count}
          </Say>
        </g>
      ))}
      <Say x={204} y={150} tone="amber">
        our count, overlapping days
      </Say>
    </>
  );
}

// ─── Lesson 50 (chapter 14, 2026-12-22): early, late or noisy ───
// Made-up shapes and the lesson's own counted figures (Bitcoin spot daily candles, our count). Amber, white or
// grey for lines and tags, never green or red (they are not a profit or a loss).

const PeekEarlyLate = peek([
  { Icon: Clock, line1: 'Always', line2: 'late' },
  { Icon: ArrowsLeftRight, line1: 'Short', line2: 'or long' },
  { Icon: Waves, line1: 'Noisy', line2: 'or slow' },
  { Icon: Target, line1: 'Fit your', line2: 'plan' },
]);

/** One made-up price path, a smooth line trailing behind it, and a dashed line a little ahead that zigzags */
function EarlyLate() {
  const xs = Array.from({ length: 13 }, (_, i) => 108 + i * 16);
  const price = [90, 84, 92, 78, 70, 76, 60, 52, 58, 44, 36, 42, 30];
  const lag = price.map((_, i) => {
    const from = Math.max(0, i - 3);
    const part = price.slice(from, i + 1);
    return part.reduce((a, b) => a + b, 0) / part.length;
  });
  const path = (ys: number[], dx = 0, wiggle = 0) =>
    ys.map((y, i) => `${i ? 'L' : 'M'}${xs[i] + dx} ${y + (i % 2 ? wiggle : -wiggle)}`).join(' ');
  // Where the price first reaches height 52 and where the smooth line does: the gap is the lateness
  const reach = (ys: number[]) => {
    const i = ys.findIndex((y) => y <= 52);
    if (i < 1) return xs[xs.length - 1];
    return xs[i - 1] + ((ys[i - 1] - 52) / (ys[i - 1] - ys[i])) * 16;
  };
  const xp = reach(price);
  const xl = reach(lag);
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <path d={path(price)} className={`${styles.stroke} ${styles.white}`} />
      <path d={path(lag)} className={`${styles.stroke} ${styles.amber}`} strokeWidth="3" />
      <path
        d={path(price, -8, 4)}
        className={`${styles.stroke} ${styles.white} ${styles.dashed}`}
        strokeWidth="1.5"
      />
      <PathArrow
        points={[
          [xp, 52],
          [xl - 2, 52],
        ]}
        className={styles.muted}
      />
      <Say x={(xp + xl) / 2} y={44} tone="amber">
        late
      </Say>
      <line x1="100" x2="114" y1="124" y2="124" className={`${styles.stroke} ${styles.white}`} />
      <Say x={118} y={127} tone="white" anchor="start">
        price
      </Say>
      <line x1="156" x2="170" y1="124" y2="124" className={`${styles.stroke} ${styles.amber}`} />
      <Say x={174} y={127} tone="amber" anchor="start">
        lagging line: late
      </Say>
      <line
        x1="100"
        x2="114"
        y1="140"
        y2="140"
        className={`${styles.stroke} ${styles.white} ${styles.dashed}`}
      />
      <Say x={118} y={143} tone="muted" anchor="start">
        leading line: more false alarms
      </Say>
    </>
  );
}

/** A little vane that swings at every gust beside a heavy windmill that turns late and steadily */
function WindVanes() {
  const blade = (angle: number) => (
    <rect
      key={angle}
      x="246"
      y="38"
      width="8"
      height="38"
      rx="2"
      transform={`rotate(${angle} 250 76)`}
      className={`${styles.body} ${styles.white}`}
    />
  );
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <line x1="150" x2="150" y1="62" y2="116" className={`${styles.stroke} ${styles.muted}`} />
      <polygon points="132,62 168,54 168,70" className={`${styles.body} ${styles.amber}`} />
      <PathArrow
        points={[
          [128, 46],
          [172, 46],
        ]}
        className={styles.muted}
      />
      <Say x={150} y={132} tone="amber">
        5
      </Say>
      <polygon
        points="244,116 256,116 254,76 246,76"
        className={`${styles.body} ${styles.muted}`}
      />
      {[0, 90, 180, 270].map(blade)}
      <circle cx="250" cy="76" r="5" className={`${styles.body} ${styles.amber}`} />
      <Say x={250} y={132} tone="amber">
        50
      </Say>
      <Say x={150} y={20} tone="muted">
        swings at every gust
      </Say>
      <Say x={262} y={20} tone="muted">
        turns late, steadily
      </Say>
      <Say x={204} y={150} tone="white">
        a line’s length is its weight
      </Say>
    </>
  );
}

/** How much each close counts: five bars of 0.2, twenty of 0.05, and an EMA sloping from 0.095 to 0.014 */
function WeightBars() {
  const k = 2 / 21;
  const ema = Array.from({ length: 20 }, (_, i) => k * (1 - k) ** (19 - i));
  const rows: { name: string; note: string; base: number; weights: number[]; gap: number }[] = [
    { name: '5-day line', note: '0.2 each', base: 52, weights: Array(5).fill(0.2), gap: 24 },
    { name: '20-day line', note: '0.05 each', base: 96, weights: Array(20).fill(0.05), gap: 6 },
    { name: '20-day EMA', note: '0.095 to 0.014', base: 140, weights: ema, gap: 6 },
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <Say x={204} y={21} tone="muted">
        how much each close counts
      </Say>
      {rows.map((r, row) => (
        <g key={r.name}>
          <Say x={100} y={r.base - 12} tone="white" anchor="start">
            {r.name}
          </Say>
          <Say x={100} y={r.base} tone="amber" anchor="start">
            {r.note}
          </Say>
          {r.weights.map((w, i) => (
            <rect
              key={i}
              x={182 + i * r.gap}
              y={r.base - w * 120}
              width={r.gap * 0.75}
              height={w * 120}
              rx="1"
              className={`${styles.body} ${row === 2 ? styles.amber : styles.white}`}
            />
          ))}
        </g>
      ))}
      <Say x={250} y={151} tone="muted">
        newest on the right
      </Say>
    </>
  );
}

/** Days to the first close back above each line after a major low, and the share of the climb already gone */
function LagBars() {
  const rows = [
    { name: '5-day line', days: 2, gone: 28, tone: styles.amber },
    { name: '20-day line', days: 7, gone: 40, tone: styles.white },
    { name: '50-day line', days: 11, gone: 45, tone: styles.muted },
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      {rows.map((r, i) => {
        const y = 22 + i * 38;
        return (
          <g key={r.name}>
            <Say x={100} y={y + 10} tone="white" anchor="start">
              {r.name}
            </Say>
            <rect
              x="170"
              y={y}
              width={r.days * 11}
              height="14"
              rx="2"
              className={`${styles.body} ${r.tone}`}
            />
            <Say x={100} y={y + 27} tone="muted" anchor="start">
              {`${r.days} days, ${r.gone}% of the climb gone`}
            </Say>
          </g>
        );
      })}
      <Say x={204} y={146} tone="amber">
        Bitcoin, about 30 lows, hindsight
      </Say>
    </>
  );
}

// ─── Lesson 51 (chapter 14, 2026-12-22): price and the crowd, together ───
// Real figures are Bybit spot daily candles (v5 kline, re-fetched 2026-12-22); the shapes are drawn from them, because
// the chart draws no volume bars. Lines, tags and captions are amber, white or grey, never green or red (they are not
// a profit or a loss).

const PeekPriceVolume = peek([
  { Icon: ChartLineUp, line1: 'Price', line2: 'lines' },
  { Icon: Coins, line1: 'Crowd', line2: 'lines' },
  { Icon: Stack, line1: 'Running', line2: 'total' },
  { Icon: ArrowsLeftRight, line1: 'Agree', line2: 'or not' },
]);

/** Bitcoin's closes, 8 April to 10 May 2026, and the coins traded each day (rounded) */
const CLIMB_CLOSES = [
  71073, 71789, 72955, 73048, 70743, 74416, 74144, 74813, 75149, 77060, 75693, 73803, 75833, 76331,
  78182, 78259, 77440, 77623, 78663, 77372, 76338, 75782, 76338, 78231, 78690, 78570, 79861, 80912,
  81435, 80012, 80196, 80668, 82216,
];
const CLIMB_VOLUMES = [
  13188, 12864, 12022, 5617, 7549, 15081, 15175, 11771, 17282, 15400, 6322, 9882, 13937, 13259,
  12615, 11087, 9206, 2862, 5743, 10958, 9223, 10196, 6527, 8399, 3119, 4529, 11030, 7011, 7991,
  8293, 7634, 3382, 6316,
];

/** A line through a series, scaled to a box: the lowest value at the bottom, the highest at the top */
function seriesPath(
  values: readonly number[],
  x0: number,
  x1: number,
  top: number,
  bottom: number
) {
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const y = scaleTo(lo, hi, top, bottom);
  return values
    .map((v, i) => `${i ? 'L' : 'M'}${x0 + (i / (values.length - 1)) * (x1 - x0)} ${y(v)}`)
    .join(' ');
}

/** Up 16% on a thinner crowd: the closes as a line, a volume bar a day, and the two weeks' averages dashed */
function ClimbVolume() {
  const x0 = 102;
  const step = 6.5;
  const base = 124;
  const sy = (v: number) => (v / 17282) * 32;
  const mean = (from: number, to: number) =>
    CLIMB_VOLUMES.slice(from, to + 1).reduce((a, b) => a + b, 0) / (to - from + 1);
  const weeks: [number, number][] = [
    [1, 7],
    [26, 32],
  ];
  const inWeek = (i: number) => weeks.some(([a, b]) => i >= a && i <= b);
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <Say x={204} y={22} tone="muted">
        closes 70,743 to 82,216
      </Say>
      <path
        d={seriesPath(CLIMB_CLOSES, x0 + 2, x0 + 32 * step + 2, 30, 66)}
        className={`${styles.stroke} ${styles.white}`}
      />
      {CLIMB_VOLUMES.map((v, i) => (
        <rect
          key={i}
          x={x0 + i * step}
          y={base - sy(v)}
          width="4"
          height={sy(v)}
          rx="1"
          className={`${styles.body} ${inWeek(i) ? styles.white : styles.muted}`}
        />
      ))}
      {weeks.map(([a, b]) => (
        <line
          key={a}
          x1={x0 + a * step - 2}
          x2={x0 + b * step + 6}
          y1={base - sy(mean(a, b))}
          y2={base - sy(mean(a, b))}
          className={`${styles.stroke} ${styles.amber} ${styles.dashed}`}
          strokeWidth="2"
        />
      ))}
      <Say x={x0 + 4 * step + 6} y={84} tone="amber">
        avg 11,440
      </Say>
      <Say x={x0 + 29 * step - 4} y={84} tone="amber">
        avg 7,380
      </Say>
      <Say x={204} y={139} tone="muted">
        drawn from real numbers;
      </Say>
      <Say x={204} y={151} tone="muted">
        the app draws no volume bars
      </Say>
    </>
  );
}

/** A shop: a price tag on the shelf, and a crate leaving it */
function ShopDoor() {
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <rect
        x="104"
        y="40"
        width="100"
        height="62"
        rx="4"
        className={`${styles.stroke} ${styles.muted}`}
      />
      <line x1="104" x2="204" y1="72" y2="72" className={`${styles.stroke} ${styles.muted}`} />
      <polygon
        points="126,48 156,48 164,57 156,66 126,66"
        className={`${styles.body} ${styles.amber}`}
      />
      <circle cx="132" cy="57" r="2" className={`${styles.body} ${styles.white}`} />
      <rect
        x="168"
        y="80"
        width="26"
        height="20"
        rx="2"
        className={`${styles.body} ${styles.white}`}
      />
      <rect
        x="224"
        y="76"
        width="30"
        height="24"
        rx="2"
        className={`${styles.body} ${styles.white}`}
      />
      <PathArrow
        points={[
          [200, 90],
          [220, 90],
        ]}
        className={styles.muted}
      />
      <PathArrow
        points={[
          [258, 90],
          [292, 90],
        ]}
        className={styles.muted}
      />
      <Say x={145} y={122} tone="amber">
        price
      </Say>
      <Say x={145} y={136} tone="muted">
        what one pays
      </Say>
      <Say x={262} y={122} tone="amber">
        volume
      </Say>
      <Say x={262} y={136} tone="muted">
        how much leaves
      </Say>
      <Say x={204} y={26} tone="white">
        the shop shelf
      </Say>
    </>
  );
}

/** A table of five real days: the close, up or down, the volume, and the running tally growing underneath */
function ObvSteps() {
  const rows: [string, string, boolean, string, string][] = [
    ['4 May', '79,861', true, '+11,030', '11,030'],
    ['5 May', '80,912', true, '+7,011', '18,041'],
    ['6 May', '81,435', true, '+7,991', '26,032'],
    ['7 May', '80,012', false, '−8,293', '17,739'],
    ['8 May', '80,196', true, '+7,634', '25,373'],
  ];
  const colX = [122, 168, 208, 246, 292];
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      {['day', 'close', '', 'volume', 'total'].map((h, i) => (
        <Say key={h || 'arrow'} x={colX[i]} y={26} tone="muted">
          {h}
        </Say>
      ))}
      {rows.map(([day, close, up, vol, total], i) => {
        const y = 48 + i * 22;
        return (
          <g key={day}>
            <Say x={colX[0]} y={y} tone="white">
              {day}
            </Say>
            <Say x={colX[1]} y={y} tone="white">
              {close}
            </Say>
            <PathArrow
              points={
                up
                  ? [
                      [colX[2], y + 2],
                      [colX[2], y - 10],
                    ]
                  : [
                      [colX[2], y - 10],
                      [colX[2], y + 2],
                    ]
              }
              className={styles.amber}
            />
            <Say x={colX[3]} y={y} tone="white">
              {vol}
            </Say>
            <Say x={colX[4]} y={y} tone="amber">
              {total}
            </Say>
          </g>
        );
      })}
      <Say x={204} y={148} tone="muted">
        up adds, down takes away
      </Say>
    </>
  );
}

/** Each coin's close and its on-balance line from the scene's first day to its 20-day high close: the real figures */
const OBV_PANELS = [
  {
    name: 'Bitcoin, 12 Aug',
    gap: '55,500 BTC under',
    closes: [
      118348.4, 117607.9, 117909.0, 119434.3, 118079.8, 117938.9, 117821.4, 115746.0, 113296.4,
      112568.5, 114202.0, 115056.3, 114123.0, 114990.3, 117456.7, 116662.3, 116469.6, 119293.7,
      118698.6, 120146.4,
    ],
    tally: [
      0, -18763, -15258, -10956, -17954, -26484, -37152, -47643, -59926, -65566, -62503, -56430,
      -62735, -56363, -49521, -55065, -59192, -52986, -63797, -55516,
    ],
  },
  {
    name: 'LINK, 8 Aug',
    gap: '2.6 million under',
    closes: [
      19.282, 19.495, 19.663, 18.175, 17.902, 18.284, 18.41, 19.231, 18.116, 17.837, 17.708, 16.925,
      16.07, 15.63, 16.291, 17.114, 16.384, 16.671, 18.469, 19.895,
    ],
    tally: [
      0, 1502858, 2883484, 1417370, 155775, 1140454, 1649369, 2326902, 1664617, 1005766, 65375,
      -856163, -2323367, -2880468, -2369657, -1858862, -2548713, -2118103, -1152039, 249198,
    ],
  },
] as const;

/** Two coins at a 20-day high close with the tally under where it stood: the gap marked in coins */
function ObvPanel() {
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      {OBV_PANELS.map((p, k) => {
        const x0 = 104 + k * 108;
        const x1 = x0 + 92;
        const peak = Math.max(...p.tally);
        const lo = Math.min(...p.tally);
        const yTally = scaleTo(lo, peak, 86, 118);
        return (
          <g key={p.name}>
            <Say x={(x0 + x1) / 2} y={22} tone="white">
              {p.name}
            </Say>
            <path
              d={seriesPath(p.closes, x0, x1, 32, 62)}
              className={`${styles.stroke} ${styles.white}`}
            />
            <Say x={x0 + 2} y={76} tone="muted" anchor="start">
              close, then total
            </Say>
            <line
              x1={x0}
              x2={x1}
              y1={yTally(peak)}
              y2={yTally(peak)}
              className={`${styles.stroke} ${styles.muted} ${styles.dashed}`}
              strokeWidth="1"
            />
            <path
              d={seriesPath(p.tally, x0, x1, 86, 118)}
              className={`${styles.stroke} ${styles.amber}`}
            />
            <Say x={(x0 + x1) / 2} y={138} tone="amber">
              {p.gap}
            </Say>
          </g>
        );
      })}
      <Say x={204} y={150} tone="muted">
        dashed: the total’s early high
      </Say>
    </>
  );
}

/** Five candles of different size, each with its volume bar; a dashed line is pulled toward the biggest crowd */
function VwapPull() {
  const prices = [100, 104, 112, 108, 106];
  const volumes = [2, 3, 9, 4, 3];
  const plain = prices.reduce((a, b) => a + b, 0) / prices.length;
  const weighted =
    prices.reduce((a, p, i) => a + p * volumes[i], 0) / volumes.reduce((a, b) => a + b, 0);
  const sy = scaleTo(96, 116, 26, 94);
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      {prices.map((p, i) => (
        <g key={i}>
          <Ohlc
            c={{ open: p - 2, close: p + 2, high: p + 3.5, low: p - 3.5 }}
            cx={124 + i * 44}
            w={14}
            sy={sy}
          />
          <rect
            x={124 + i * 44 - 7}
            y={124 - volumes[i] * 3.2}
            width="14"
            height={volumes[i] * 3.2}
            rx="1"
            className={`${styles.body} ${i === 2 ? styles.white : styles.muted}`}
          />
        </g>
      ))}
      <line
        x1="100"
        x2="308"
        y1={sy(plain)}
        y2={sy(plain)}
        className={`${styles.stroke} ${styles.muted} ${styles.dashed}`}
        strokeWidth="1"
      />
      <line
        x1="100"
        x2="308"
        y1={sy(weighted)}
        y2={sy(weighted)}
        className={`${styles.stroke} ${styles.amber} ${styles.dashed}`}
        strokeWidth="2"
      />
      <Say x={206} y={140} tone="amber">
        VWAP: pulled to the big crowd
      </Say>
      <Say x={206} y={152} tone="muted">
        grey dashed: a plain average
      </Say>
    </>
  );
}

/** Three lines on one price path are one opinion; a price line and a crowd line are different kinds */
function OneOpinion() {
  const price = [60, 52, 58, 44, 50, 38, 44, 30, 36, 26];
  const xs = price.map((_, i) => 104 + i * 10);
  const smooth = (n: number, shift: number) =>
    price
      .map((_, i) => {
        const part = price.slice(Math.max(0, i - n + 1), i + 1);
        return `${i ? 'L' : 'M'}${xs[i]} ${part.reduce((a, b) => a + b, 0) / part.length + shift}`;
      })
      .join(' ');
  const crowd = [8, 5, 11, 7, 12, 9, 14, 8, 6, 10];
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <path
        d={price.map((y, i) => `${i ? 'L' : 'M'}${xs[i]} ${y}`).join(' ')}
        className={`${styles.stroke} ${styles.white}`}
        strokeWidth="1.5"
      />
      {[
        [3, 4],
        [5, 8],
        [8, 12],
      ].map(([n, shift]) => (
        <path key={n} d={smooth(n, shift)} className={`${styles.stroke} ${styles.amber}`} />
      ))}
      <Say x={148} y={86} tone="amber">
        3 lines, 1 opinion
      </Say>
      <line
        x1="208"
        x2="208"
        y1="20"
        y2="108"
        className={`${styles.stroke} ${styles.muted}`}
        strokeWidth="1"
      />
      <path
        d={price.map((y, i) => `${i ? 'L' : 'M'}${xs[i] + 112} ${y - 8}`).join(' ')}
        className={`${styles.stroke} ${styles.white}`}
        strokeWidth="1.5"
      />
      {crowd.map((v, i) => (
        <rect
          key={i}
          x={xs[i] + 110}
          y={86 - v * 2}
          width="5"
          height={v * 2}
          rx="1"
          className={`${styles.body} ${styles.muted}`}
        />
      ))}
      <Say x={262} y={100} tone="white">
        a price line,
      </Say>
      <Say x={262} y={112} tone="white">
        a crowd line
      </Say>
      <Say x={204} y={128} tone="amber">
        mix kinds: price, crowd
      </Say>
      <Say x={204} y={146} tone="muted">
        and keep your plan
      </Say>
    </>
  );
}

/** Our count: how often the close was higher 5 days later after a 20-day high, on a loud day against a quiet one */
function CountBarsCrowd() {
  const base = 90;
  const k = 0.7;
  const pairs: [number, string, number, number, number][] = [
    [136, 'BTC', 57.4, 39.5, 49.4],
    [204, 'SOL', 67.1, 59.4, 56.6],
    [272, 'LINK', 50.0, 46.0, 47.0],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <Say x={204} y={22} tone="muted">
        higher 5 days later
      </Say>
      {pairs.map(([cx, name, loud, quiet, all]) => (
        <g key={name}>
          <rect
            x={cx - 21}
            y={base - loud * k}
            width="19"
            height={loud * k}
            rx="2"
            className={`${styles.body} ${styles.amber}`}
          />
          <rect
            x={cx + 2}
            y={base - quiet * k}
            width="19"
            height={quiet * k}
            rx="2"
            className={`${styles.body} ${styles.muted}`}
          />
          <line
            x1={cx - 25}
            x2={cx + 25}
            y1={base - all * k}
            y2={base - all * k}
            className={`${styles.stroke} ${styles.white} ${styles.dashed}`}
            strokeWidth="1"
          />
          <Say x={cx - 16} y={base + 11} tone="white">
            {`${loud.toFixed(1)}`}
          </Say>
          <Say x={cx + 16} y={base + 11} tone="white">
            {`${quiet.toFixed(1)}`}
          </Say>
          <Say x={cx} y={base + 23} tone="muted">
            {name}
          </Say>
        </g>
      ))}
      <Say x={204} y={126} tone="amber">
        amber: loud day, grey: quiet day
      </Say>
      <Say x={204} y={138} tone="muted">
        dashed: every 20-day high close
      </Say>
      <Say x={204} y={150} tone="muted">
        12 comparisons, 10 lean this way
      </Say>
    </>
  );
}

// ─── Lesson 52 (chapter 15, 2026-12-22): how deep was the dip? ───
// The ladder and the Fibonacci row are made up or plain arithmetic; the two bars are drawn from our count (Bitcoin,
// Solana and Chainlink, Bybit spot daily candles, closed days to 20 Dec 2026). Marks are amber, the count white or grey,
// never green or red (they are not a profit or a loss).

const PeekFibLevels = peek([
  { Icon: Stack, line1: 'Fib', line2: 'numbers' },
  { Icon: ChartPieSlice, line1: 'Share', line2: 'given back' },
  { Icon: CursorClick, line1: 'Two', line2: 'clicks' },
  { Icon: PencilSimple, line1: 'Just a', line2: 'mark' },
]);

/** A made-up climb and its dip, with five dashed lines under the high at set shares of the climb */
function LadderDip() {
  const high = 26;
  const low = 122;
  const marks: [string, number][] = [
    ['23.6%', 0.236],
    ['38.2%', 0.382],
    ['50%', 0.5],
    ['61.8%', 0.618],
    ['78.6%', 0.786],
  ];
  const climb: readonly Point[] = [
    [108, low],
    [122, 108],
    [134, 114],
    [150, 78],
    [160, 84],
    [176, high],
    [190, 48],
    [198, 40],
    [214, 76],
  ];
  const d = climb.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      {marks.map(([name, share]) => {
        const y = high + (low - high) * share;
        return (
          <g key={name}>
            <line
              x1="176"
              x2="276"
              y1={y}
              y2={y}
              className={`${styles.stroke} ${styles.amber} ${styles.dashed}`}
              strokeWidth="1.5"
            />
            <Say x={298} y={y + 4} tone="amber">
              {name}
            </Say>
          </g>
        );
      })}
      <path d={d} className={`${styles.stroke} ${styles.white}`} />
      <Say x={176} y={19} tone="white">
        high
      </Say>
      <Say x={108} y={136} tone="white">
        low
      </Say>
      <Say x={232} y={83} tone="muted">
        dip
      </Say>
      <Say x={204} y={149} tone="muted">
        lines at shares of the climb
      </Say>
    </>
  );
}

/** The row of Fibonacci numbers, each the sum of the two before, and the ratios it gives */
function FibNumbers() {
  const row = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89];
  const x = (i: number) => 100 + i * 19;
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <Say x={204} y={24} tone="muted">
        each is the sum of the two before
      </Say>
      {row.map((n, i) => (
        <g key={i}>
          <rect
            x={x(i)}
            y="34"
            width="17"
            height="22"
            rx="3"
            className={`${styles.stroke} ${i >= 8 && i <= 9 ? styles.amber : styles.muted}`}
            strokeWidth="1.5"
          />
          <Say x={x(i) + 8.5} y={49} tone={i >= 8 && i <= 9 ? 'amber' : 'white'}>
            {String(n)}
          </Say>
        </g>
      ))}
      <PathArrow
        points={[
          [x(8) + 8.5, 60],
          [x(8) + 8.5, 70],
          [x(9) + 8.5, 70],
          [x(9) + 8.5, 60],
        ]}
        className={styles.amber}
      />
      <Say x={204} y={92} tone="amber">
        34 ÷ 55 ≈ 0.618
      </Say>
      <Say x={204} y={108} tone="white">
        21 ÷ 55 ≈ 0.382
      </Say>
      <Say x={204} y={124} tone="white">
        0.5 is just half
      </Say>
      <Say x={204} y={146} tone="muted">
        arithmetic, not a law of markets
      </Say>
    </>
  );
}

/** One bar of 411 climbs split in two: the 129 whose dip undid the climb and the 282 whose low held */
function LegSplit() {
  const left = 104;
  const width = 200;
  const undone = (129 / 411) * width;
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <Say x={204} y={28} tone="white">
        411 climbs of at least 10%
      </Say>
      <rect
        x={left}
        y="44"
        width={undone}
        height="30"
        rx="3"
        className={`${styles.body} ${styles.muted}`}
      />
      <rect
        x={left + undone}
        y="44"
        width={width - undone}
        height="30"
        rx="3"
        className={`${styles.body} ${styles.amber}`}
      />
      <Say x={left + undone / 2} y={63} tone="white">
        129
      </Say>
      <Say x={left + undone + (width - undone) / 2} y={63} tone="white">
        282
      </Say>
      <rect
        x="106"
        y="90"
        width="9"
        height="9"
        rx="1"
        className={`${styles.body} ${styles.muted}`}
      />
      <Say x={120} y={99} tone="white" anchor="start">
        129 (31%): the low broke
      </Say>
      <rect
        x="106"
        y="108"
        width="9"
        height="9"
        rx="1"
        className={`${styles.body} ${styles.amber}`}
      />
      <Say x={120} y={117} tone="white" anchor="start">
        282 (69%): the low held
      </Say>
      <Say x={204} y={146} tone="muted">
        BTC, SOL, LINK, daily, since 2021
      </Say>
    </>
  );
}

/** The 282 dips that held the low, counted by depth in tenths, with the five marks and a moved ladder */
function DipDepths() {
  const counts = [1, 2, 12, 32, 41, 35, 43, 54, 31, 31];
  const base = 100;
  const k = 1.1;
  const left = 108;
  const marks = [0.236, 0.382, 0.5, 0.618, 0.786];
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <Say x={204} y={24} tone="white">
        282 dips that held the low
      </Say>
      <g className={`${styles.stroke} ${styles.muted} ${styles.dashed}`} strokeWidth="1">
        {marks.map((m) => (
          <line
            key={m}
            x1={left + (m + 0.04) * 200}
            x2={left + (m + 0.04) * 200}
            y1="36"
            y2={base}
          />
        ))}
      </g>
      {counts.map((n, i) => (
        <g key={i}>
          <rect
            x={left + i * 20}
            y={base - n * k}
            width="18"
            height={n * k}
            rx="2"
            className={`${styles.body} ${i === 7 ? styles.amber : styles.white}`}
          />
          <Say x={left + i * 20 + 9} y={base + 12} tone="white">
            {String(n)}
          </Say>
        </g>
      ))}
      <g className={`${styles.stroke} ${styles.amber} ${styles.dashed}`} strokeWidth="1.5">
        {marks.map((m) => (
          <line key={m} x1={left + m * 200} x2={left + m * 200} y1="36" y2={base} />
        ))}
      </g>
      <Say x={118} y={126} tone="muted">
        none
      </Say>
      <Say x={298} y={126} tone="muted">
        all
      </Say>
      <Say x={204} y={126} tone="muted">
        how much was given back
      </Say>
      <line
        x1="100"
        x2="112"
        y1="144"
        y2="144"
        className={`${styles.stroke} ${styles.amber} ${styles.dashed}`}
        strokeWidth="1.5"
      />
      <Say x={116} y={147} tone="amber" anchor="start">
        five marks
      </Say>
      <line
        x1="182"
        x2="194"
        y1="144"
        y2="144"
        className={`${styles.stroke} ${styles.muted} ${styles.dashed}`}
        strokeWidth="1"
      />
      <Say x={198} y={147} tone="muted" anchor="start">
        moved 4 points
      </Say>
    </>
  );
}

// ─── Lesson 53 (chapter 15, 2026-12-22): when a level lines up ───
// The band and lines are made up; the two bars are drawn from our count (Bitcoin, Solana and Chainlink, Bybit spot
// daily candles, closed days to 20 Dec 2026). Amber and grey, never green or red (not a profit or a loss).

const PeekLineUp = peek([
  { Icon: MagnifyingGlass, line1: 'Lines up', line2: 'with old' },
  { Icon: Ruler, line1: 'Which', line2: 'points?' },
  { Icon: Stack, line1: 'One', line2: 'opinion' },
  { Icon: ListChecks, line1: 'Look,', line2: 'plan, wait' },
]);

/** An old floor drawn as a band, a thin dashed line inside it and a second one well away from it */
function LineUp() {
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <line
        x1="104"
        x2="304"
        y1="34"
        y2="34"
        className={`${styles.stroke} ${styles.muted} ${styles.dashed}`}
        strokeWidth="1.5"
      />
      <Say x={204} y={26} tone="muted">
        far from it
      </Say>
      <rect
        x="104"
        y="76"
        width="200"
        height="22"
        rx="3"
        className={`${styles.body} ${styles.amber}`}
        opacity="0.28"
      />
      <line
        x1="104"
        x2="304"
        y1="87"
        y2="87"
        className={`${styles.stroke} ${styles.white} ${styles.dashed}`}
        strokeWidth="1.5"
      />
      <Say x={204} y={116} tone="white">
        lines up
      </Say>
      <Say x={204} y={134} tone="amber">
        old floor, a band
      </Say>
      <Say x={204} y={149} tone="muted">
        a line beside an old line
      </Say>
    </>
  );
}

/** Our count: the share of reached levels where the dip low ended within 1% of them, lined up or not */
function LineBars() {
  const left = 104;
  const k = 6;
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <Say x={204} y={24} tone="muted">
        dip low within 1% of the level
      </Say>
      <Say x={left} y={44} tone="white" anchor="start">
        Lined up: 59 of 289
      </Say>
      <rect
        x={left}
        y="50"
        width={20.4 * k}
        height="18"
        rx="3"
        className={`${styles.body} ${styles.amber}`}
      />
      <Say x={left + 20.4 * k + 6} y={63} tone="amber" anchor="start">
        20.4%
      </Say>
      <Say x={left} y={86} tone="white" anchor="start">
        Not lined up: 53 of 360
      </Say>
      <rect
        x={left}
        y="92"
        width={14.7 * k}
        height="18"
        rx="3"
        className={`${styles.body} ${styles.muted}`}
      />
      <Say x={left + 14.7 * k + 6} y={105} tone="muted" anchor="start">
        14.7%
      </Say>
      <Say x={204} y={132} tone="muted">
        most dips ended elsewhere:
      </Say>
      <Say x={204} y={147} tone="muted">
        80% and 85%
      </Say>
    </>
  );
}

// ─── Lesson 54 (chapter 15, 2026-12-22): aiming past the old high ───
// The projection and the coins are made up; the bars are drawn from our count (Bitcoin, Solana and Chainlink, Bybit
// spot daily candles, closed days to 20 Dec 2026). Amber and white, never green or red (not a profit or a loss).

const PeekFibTargets = peek([
  { Icon: Stack, line1: 'Copy the', line2: 'move' },
  { Icon: CursorClick, line1: 'Three', line2: 'clicks' },
  { Icon: Target, line1: 'How often', line2: 'reached' },
  { Icon: Coins, line1: 'Sell in', line2: 'pieces' },
]);

/** A made-up climb, a dip, and the first move copied up from the dip low as three dashed lines */
function ExtProject() {
  const path: readonly Point[] = [
    [116, 128],
    [128, 114],
    [136, 118],
    [150, 88],
    [160, 96],
    [176, 108],
  ];
  const d = path.map(([x, v], i) => `${i ? 'L' : 'M'}${x} ${v}`).join(' ');
  const lines: [string, number][] = [
    ['1.0', 68],
    ['1.272', 57],
    ['1.618', 43],
  ];
  const mid = (108 + 68) / 2;
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      {lines.map(([name, v]) => (
        <g key={name}>
          <line
            x1="176"
            x2="276"
            y1={v}
            y2={v}
            className={`${styles.stroke} ${styles.amber} ${styles.dashed}`}
            strokeWidth="1.5"
          />
          <Say x={298} y={v + 4} tone="amber">
            {name}
          </Say>
        </g>
      ))}
      <path d={d} className={`${styles.stroke} ${styles.white}`} />
      <path
        d="M106 128 L110 128 L110 88 L106 88"
        className={`${styles.stroke} ${styles.muted}`}
        fill="none"
        strokeWidth="1.5"
      />
      <path
        d="M190 108 L194 108 L194 68 L190 68"
        className={`${styles.stroke} ${styles.amber}`}
        fill="none"
        strokeWidth="1.5"
      />
      <Say x={202} y={mid + 4} tone="amber" anchor="start">
        copy
      </Say>
      <Say x={150} y={80} tone="white">
        high
      </Say>
      <Say x={122} y={141} tone="white">
        low
      </Say>
      <Say x={172} y={121} tone="muted">
        dip low
      </Say>
      <Say x={204} y={149} tone="muted">
        first move, copied up
      </Say>
    </>
  );
}

/** Our count: how often a target came before a close under the dip low, and under a stop that fires on a touch */
function TargetBars() {
  const left = 136;
  const k = 3;
  const rows: [string, number, number][] = [
    ['1.0', 48, 42],
    ['1.272', 41, 36],
    ['1.618', 32, 28],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <Say x={204} y={24} tone="muted">
        target before a close under the dip low
      </Say>
      {rows.map(([name, close, touch], i) => {
        const top = 34 + i * 24;
        return (
          <g key={name}>
            <Say x={104} y={top + 12} tone="white" anchor="start">
              {name}
            </Say>
            <rect
              x={left}
              y={top}
              width={close * k}
              height="16"
              rx="3"
              className={`${styles.body} ${styles.amber}`}
            />
            <line
              x1={left + touch * k}
              x2={left + touch * k}
              y1={top - 3}
              y2={top + 19}
              className={`${styles.stroke} ${styles.white}`}
              strokeWidth="2"
            />
            <Say x={left + close * k + 6} y={top + 12} tone="amber" anchor="start">
              {`${close}%`}
            </Say>
          </g>
        );
      })}
      <Say x={204} y={118} tone="muted">
        white tick: a stop that sells on a touch
      </Say>
      <Say x={204} y={133} tone="muted">
        of 282 dips, within 120 days
      </Say>
      <Say x={204} y={148} tone="muted">
        how often reached, not a win rate
      </Say>
    </>
  );
}

/** Six made-up coins in two rows, each row with its own target, and one stop line under both */
function ScaleOut() {
  const rows: [string, number, 'amber' | 'white'][] = [
    ['sell at 70.00', 40, 'amber'],
    ['sell at 75.44', 74, 'white'],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      {rows.map(([label, cy, tone]) => (
        <g key={label}>
          {[0, 1, 2].map((i) => (
            <circle
              key={i}
              cx={116 + i * 26}
              cy={cy}
              r="10"
              className={`${styles.body} ${styles[tone]}`}
              opacity="0.45"
            />
          ))}
          <line
            x1="196"
            x2="206"
            y1={cy}
            y2={cy}
            className={`${styles.stroke} ${styles[tone]}`}
            strokeWidth="1.5"
          />
          <Say x={212} y={cy + 4} tone={tone} anchor="start">
            {label}
          </Say>
        </g>
      ))}
      <line
        x1="104"
        x2="304"
        y1="106"
        y2="106"
        className={`${styles.stroke} ${styles.muted} ${styles.dashed}`}
        strokeWidth="1.5"
      />
      <Say x={204} y={122} tone="muted">
        one stop at 47.00 under both
      </Say>
      <Say x={204} y={148} tone="muted">
        two pieces, two targets
      </Say>
    </>
  );
}

// ─── Lesson 55 (chapter 16, 2026-12-22): how hard is price pushing? ───
// The candles, the dial and the road are made up; the 14 bars are Bitcoin's real daily changes (Bybit spot, 5 to 19
// August 2026) and the three pairs of bars are drawn from our count (Bitcoin, Solana and Chainlink, Bybit spot daily
// candles, closed days to 20 Dec 2026). Green and red only for an up or a down day; amber and white elsewhere.

const PeekMomentumRsi = peek([
  { Icon: Gauge, line1: 'Speed', line2: 'of price' },
  { Icon: ChartPieSlice, line1: 'RSI', line2: '0 to 100' },
  { Icon: Ruler, line1: '70 and', line2: '30' },
  { Icon: TrendDown, line1: 'Weaker', line2: 'push' },
]);

/** Eleven made-up candles, a bracket from the oldest close to the newest, and the gap named */
function PushGauge() {
  const bars = fromCloses([20, 21, 19.6, 21.2, 22.6, 21.4, 23, 24.4, 23.8, 26, 27.4, 29]);
  const hi = Math.max(...bars.map((b) => b.high));
  const lo = Math.min(...bars.map((b) => b.low));
  const top = 30;
  const height = 84;
  const sy = (v: number) => top + ((hi - v) / (hi - lo)) * height;
  const first = bars[0].close;
  const last = bars[bars.length - 1].close;
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <Candles bars={bars} x={104} y={top} width={150} height={height} />
      <line
        x1="104"
        x2="268"
        y1={sy(first)}
        y2={sy(first)}
        className={`${styles.stroke} ${styles.muted} ${styles.dashed}`}
        strokeWidth="1"
      />
      <line
        x1="248"
        x2="268"
        y1={sy(last)}
        y2={sy(last)}
        className={`${styles.stroke} ${styles.muted} ${styles.dashed}`}
        strokeWidth="1"
      />
      <path
        d={`M262 ${sy(first)} L270 ${sy(first)} L270 ${sy(last)} L262 ${sy(last)}`}
        className={`${styles.stroke} ${styles.amber}`}
        fill="none"
        strokeWidth="2"
      />
      <Say x={276} y={(sy(first) + sy(last)) / 2 + 4} tone="amber" anchor="start">
        gap
      </Say>
      <Say x={112} y={130} tone="muted">
        10 ago
      </Say>
      <Say x={246} y={130} tone="muted">
        now
      </Say>
      <Say x={204} y={149} tone="white">
        now minus 10 ago
      </Say>
    </>
  );
}

/** A point on a half-dial: 0 at the left end, 100 at the right end, 50 straight up */
function dialPoint(cx: number, cy: number, r: number, v: number): Point {
  const angle = Math.PI * (1 - v / 100);
  return [cx + r * Math.cos(angle), cy - r * Math.sin(angle)];
}

/** An arc of the half-dial from one reading to another */
function dialArc(cx: number, cy: number, r: number, from: number, to: number): string {
  const [x1, y1] = dialPoint(cx, cy, r, from);
  const [x2, y2] = dialPoint(cx, cy, r, to);
  return `M${x1} ${y1} A${r} ${r} 0 0 1 ${x2} ${y2}`;
}

/** A dial with a needle and a road behind it that runs off the edge: how fast now, not where the road ends */
function Speedometer() {
  const cx = 168;
  const cy = 98;
  const r = 52;
  const tip = dialPoint(cx, cy, r - 8, 72);
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <path
        d={dialArc(cx, cy, r, 0, 100)}
        className={`${styles.stroke} ${styles.muted}`}
        fill="none"
        strokeWidth="3"
      />
      {[0, 25, 50, 75, 100].map((v) => {
        const [x1, y1] = dialPoint(cx, cy, r, v);
        const [x2, y2] = dialPoint(cx, cy, r - 8, v);
        return (
          <line
            key={v}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            className={`${styles.stroke} ${styles.muted}`}
            strokeWidth="1.5"
          />
        );
      })}
      <line
        x1={cx}
        y1={cy}
        x2={tip[0]}
        y2={tip[1]}
        className={`${styles.stroke} ${styles.amber}`}
        strokeWidth="3"
      />
      <circle cx={cx} cy={cy} r="5" className={`${styles.body} ${styles.amber}`} />
      <Say x={cx - 26} y={cy - 18} tone="amber">
        now
      </Say>
      <PathArrow
        points={[
          [206, 118],
          [300, 118],
        ]}
        className={styles.muted}
      />
      <Say x={256} y={110} tone="muted">
        the road ahead
      </Say>
      <Say x={256} y={134} tone="muted">
        is not on the dial
      </Say>
      <Say x={204} y={149} tone="white">
        how fast now
      </Say>
    </>
  );
}

/** A half-dial from 0 to 100 with the needle at 50; `marks` lights the 30 and 70 marks */
function RsiGauge({ marks = false }: { marks?: boolean } = {}) {
  const cx = 204;
  const cy = 104;
  const r = 62;
  const tip = dialPoint(cx, cy, r - 10, 50);
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <path
        d={dialArc(cx, cy, r, 0, 100)}
        className={`${styles.stroke} ${styles.muted}`}
        fill="none"
        strokeWidth="4"
      />
      {marks && (
        <>
          {[
            [0, 30],
            [70, 100],
          ].map(([a, b]) => (
            <path
              key={a}
              d={dialArc(cx, cy, r, a, b)}
              className={`${styles.stroke} ${styles.amber}`}
              fill="none"
              strokeWidth="4"
            />
          ))}
          {[30, 70].map((v) => {
            const [x, y] = dialPoint(cx, cy, r + 12, v);
            return (
              <Say key={v} x={x} y={y + 4} tone="amber">
                {String(v)}
              </Say>
            );
          })}
        </>
      )}
      <line
        x1={cx}
        y1={cy}
        x2={tip[0]}
        y2={tip[1]}
        className={`${styles.stroke} ${styles.white}`}
        strokeWidth="3"
      />
      <circle cx={cx} cy={cy} r="5" className={`${styles.body} ${styles.white}`} />
      <Say x={cx - r} y={cy + 14} tone="white">
        all down
      </Say>
      <Say x={cx + r} y={cy + 14} tone="white">
        all up
      </Say>
      <Say x={cx} y={cy - r - 22} tone="white">
        even
      </Say>
      <Say x={cx} y={cy + 30} tone="muted">
        0 = all down, 100 = all up
      </Say>
      <Say x={204} y={149} tone="muted">
        {marks ? 'the 30 and 70 marks' : 'share of the movement that was up'}
      </Say>
    </>
  );
}

/** Bitcoin's 14 real daily changes, 6 to 19 August 2026 (Bybit spot closes): up days above the line, down days below */
const UP_DOWN_CHANGES: readonly [string, number][] = [
  ['6', -334.6],
  ['7', 595.6],
  ['8', 40.1],
  ['9', -55.1],
  ['10', -929.1],
  ['11', -376.7],
  ['12', -112.3],
  ['13', 2.6],
  ['14', -446.3],
  ['15', 45.9],
  ['16', -184.6],
  ['17', 1632.7],
  ['18', 192.8],
  ['19', 4612.4],
];

function UpDownBars() {
  const base = 96;
  const k = 0.0075;
  const left = 108;
  const gap = 14;
  const money = (n: number) => Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2 });
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <line
        x1="100"
        x2="308"
        y1={base}
        y2={base}
        className={`${styles.stroke} ${styles.muted}`}
        strokeWidth="1"
      />
      {UP_DOWN_CHANGES.map(([day, change], i) => {
        const x = left + i * gap;
        const h = Math.max(Math.abs(change) * k, 1.5);
        const up = change > 0;
        const cx = x + 4.5;
        return (
          <g key={day}>
            <rect
              x={x}
              y={up ? base - h : base}
              width="9"
              height={h}
              rx="1"
              className={`${styles.body} ${up ? styles.up : styles.down}`}
            />
            <text
              x={0}
              y={0}
              transform={`translate(${cx + 3.5} ${up ? base - h - 3 : base + h + 3}) rotate(-90)`}
              textAnchor={up ? 'start' : 'end'}
              className={`${styles.tiny} ${styles.white}`}
            >
              {money(change)}
            </text>
            <text x={cx} y={150} textAnchor="middle" className={`${styles.tiny} ${styles.muted}`}>
              {day}
            </text>
          </g>
        );
      })}
      <Say x={200} y={22} tone="muted">
        Bitcoin, 14 daily changes
      </Say>
    </>
  );
}

/** Our count: the share of days with a higher close 10 days later, after an RSI over 70 against any day */
function CountBarsRsi() {
  const base = 90;
  const k = 0.7;
  const pairs: [number, string, number, number][] = [
    [136, 'BTC', 67.9, 50.6],
    [204, 'SOL', 57.9, 47.7],
    [272, 'LINK', 56.8, 47.2],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <Say x={204} y={22} tone="muted">
        higher 10 days later
      </Say>
      {pairs.map(([cx, name, over, any]) => (
        <g key={name}>
          <rect
            x={cx - 21}
            y={base - over * k}
            width="19"
            height={over * k}
            rx="2"
            className={`${styles.body} ${styles.amber}`}
          />
          <rect
            x={cx + 2}
            y={base - any * k}
            width="19"
            height={any * k}
            rx="2"
            className={`${styles.body} ${styles.muted}`}
          />
          <Say x={cx - 16} y={base + 11} tone="white">
            {over.toFixed(1)}
          </Say>
          <Say x={cx + 16} y={base + 11} tone="white">
            {any.toFixed(1)}
          </Say>
          <Say x={cx} y={base + 23} tone="muted">
            {name}
          </Say>
        </g>
      ))}
      <Say x={204} y={126} tone="amber">
        amber: after RSI over 70, grey: any day
      </Say>
      <Say x={204} y={138} tone="muted">
        daily closes, Bybit spot
      </Say>
      <Say x={204} y={150} tone="muted">
        days overlap: a tendency, not a rule
      </Say>
    </>
  );
}

// ─── Lesson 56 (chapter 16, 2026-12-22): two averages and the gap between them ───
// The two lines, the track and the runners are made up (no figures in them); the three bars are drawn from our count
// of Bitcoin's daily signal crosses (Bybit spot, closed days to 20 Dec 2026). Amber and white; green and red only
// for an up or a down day, so none here.

const PeekMacd = peek([
  { Icon: ChartLine, line1: 'Fast', line2: 'minus slow' },
  { Icon: Waves, line1: 'Signal', line2: 'line' },
  { Icon: ArrowsVertical, line1: 'Gap', line2: 'bars' },
  { Icon: Swap, line1: 'Cross', line2: 'and zero' },
]);

/** A line through made-up points, x spread across the panel */
function polyline(ys: number[], x0: number, x1: number): string {
  return ys
    .map((y, i) => `${i ? 'L' : 'M'}${x0 + ((x1 - x0) * i) / (ys.length - 1)} ${y}`)
    .join(' ');
}

/** A fast line close to a made-up price and a slow one behind it, the gap between them named, and under it the gap as one line round a dashed zero */
function MacdParts() {
  const fast = [72, 66, 62, 54, 48, 42, 38, 34, 30];
  const slow = [76, 74, 72, 68, 64, 60, 56, 52, 50];
  const zero = 128;
  const gap = fast.map((f, i) => zero - (slow[i] - f) * 1.3);
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <path
        d={polyline(fast, 104, 288)}
        className={`${styles.stroke} ${styles.amber}`}
        fill="none"
        strokeWidth="2.5"
      />
      <path
        d={polyline(slow, 104, 288)}
        className={`${styles.stroke} ${styles.white}`}
        fill="none"
        strokeWidth="2.5"
      />
      <path
        d={`M296 30 L302 30 L302 50 L296 50`}
        className={`${styles.stroke} ${styles.muted}`}
        fill="none"
        strokeWidth="1.5"
      />
      <Say x={112} y={30} tone="amber" anchor="start">
        fast
      </Say>
      <Say x={112} y={92} tone="white" anchor="start">
        slow
      </Say>
      <Say x={226} y={84} tone="muted">
        fast minus slow
      </Say>
      <line
        x1="104"
        x2="300"
        y1={zero}
        y2={zero}
        className={`${styles.stroke} ${styles.muted} ${styles.dashed}`}
        strokeWidth="1"
      />
      <path
        d={polyline(gap, 104, 288)}
        className={`${styles.stroke} ${styles.amber}`}
        fill="none"
        strokeWidth="2.5"
      />
      <Say x={304} y={zero + 4} tone="muted">
        0
      </Say>
      <Say x={204} y={149} tone="white">
        the gap, drawn as one line
      </Say>
    </>
  );
}

/** Made up: the MACD line and its slower signal line cross once, and under them the bars (one minus the other) flip sides of zero */
function MacdSignal() {
  const macd = [58, 60, 58, 52, 44, 36, 30, 27, 28];
  const signal = [50, 53, 55, 54, 50, 44, 38, 34, 32];
  const zero = 116;
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <path
        d={polyline(macd, 108, 292)}
        className={`${styles.stroke} ${styles.amber}`}
        fill="none"
        strokeWidth="2.5"
      />
      <path
        d={polyline(signal, 108, 292)}
        className={`${styles.stroke} ${styles.white}`}
        fill="none"
        strokeWidth="2.5"
      />
      <circle cx="167" cy="55" r="7" className={`${styles.stroke} ${styles.muted}`} fill="none" />
      <Say x={110} y={23} tone="amber" anchor="start">
        MACD line
      </Say>
      <Say x={110} y={76} tone="white" anchor="start">
        signal line
      </Say>
      <Say x={184} y={66} tone="muted" anchor="start">
        a cross
      </Say>
      {macd.map((m, i) => {
        const gap = (signal[i] - m) * 2.2;
        return (
          <rect
            key={i}
            x={103 + i * 23}
            y={gap > 0 ? zero - gap : zero}
            width="10"
            height={Math.abs(gap)}
            className={`${styles.body} ${gap > 0 ? styles.amber : styles.muted}`}
          />
        );
      })}
      <line
        x1="102"
        x2="300"
        y1={zero}
        y2={zero}
        className={`${styles.stroke} ${styles.muted}`}
        strokeWidth="1"
      />
      <Say x={307} y={zero + 4} tone="muted">
        0
      </Say>
      <Say x={204} y={149} tone="white">
        bars = MACD line minus signal
      </Say>
    </>
  );
}

/** A sprinter ahead of a jogger on one oval track, a bracket between them tagged "the gap" */
function TwoRunners() {
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <ellipse
        cx="204"
        cy="78"
        rx="84"
        ry="40"
        className={`${styles.stroke} ${styles.muted}`}
        fill="none"
        strokeWidth="2"
      />
      <PersonSimpleRun weight={DUO} x={252} y={26} size={28} className={styles.amber} />
      <PersonSimpleRun weight={DUO} x={150} y={26} size={28} className={styles.white} />
      <path
        d="M178 34 L178 28 L266 28 L266 34"
        className={`${styles.stroke} ${styles.muted}`}
        fill="none"
        strokeWidth="1.5"
      />
      <Say x={222} y={22} tone="muted">
        the gap
      </Say>
      <Say x={252} y={74} tone="amber">
        sprinter
      </Say>
      <Say x={156} y={74} tone="white">
        jogger
      </Say>
      <Say x={204} y={149} tone="white">
        one track, one gap
      </Say>
    </>
  );
}

/** Our count: the share of signal crosses with a higher close 10 days later, after a cross up, a cross down and on any day */
function CountBarsMacd() {
  const base = 100;
  const k = 0.9;
  const bars: [number, string, number, string][] = [
    [140, 'Cross up', 52.2, styles.amber],
    [204, 'Cross down', 55.1, styles.amber],
    [268, 'Any day', 50.9, styles.muted],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <Say x={204} y={22} tone="muted">
        higher 10 days later
      </Say>
      {bars.map(([cx, name, value, tone]) => (
        <g key={name}>
          <rect
            x={cx - 20}
            y={base - value * k}
            width="40"
            height={value * k}
            rx="3"
            className={`${styles.body} ${tone}`}
          />
          <Say x={cx} y={base - value * k - 4} tone="white">
            {value.toFixed(1)}
          </Say>
          <Say x={cx} y={base + 13} tone="white">
            {name}
          </Say>
        </g>
      ))}
      <Say x={204} y={128} tone="muted">
        Bitcoin, daily closes, Bybit spot
      </Say>
      <Say x={204} y={146} tone="muted">
        days overlap: a tendency, not a rule
      </Say>
    </>
  );
}

// ─── Lesson 57 (chapter 16, 2026-12-22): speed lines in a plan ───
// The candles, the thermometers and the panes are made up (no figures but the two readings the caption names, which are
// Bitcoin's on 22 August 2026); the nine bars are drawn from our count of Bitcoin, Solana and LINK (Bybit spot daily
// candles, closed days to 20 Dec 2026). Amber and white; green and red only for an up or a down candle.

const PeekSpeedPlan = peek([
  { Icon: Swap, line1: 'Agree', line2: 'or clash' },
  { Icon: Stack, line1: 'Same', line2: 'closes' },
  { Icon: Waves, line1: 'Flat or', line2: 'trend' },
  { Icon: Target, line1: 'Plan', line2: 'sets size' },
]);

/** Two thermometers on one wall with a window between them, reading 22 and 24 */
function TwoThermometers() {
  const reading = (cx: number, value: number) => {
    const fill = 20 + (value - 20) * 6;
    return (
      <g key={cx}>
        <rect
          x={cx - 6}
          y="22"
          width="12"
          height="84"
          rx="6"
          className={`${styles.stroke} ${styles.white}`}
          fill="none"
          strokeWidth="2"
        />
        <circle cx={cx} cy="114" r="11" className={`${styles.body} ${styles.amber}`} />
        <rect
          x={cx - 3}
          y={106 - fill}
          width="6"
          height={fill + 4}
          rx="3"
          className={`${styles.body} ${styles.amber}`}
        />
        <Say x={cx} y={141} tone="white">
          {String(value)}
        </Say>
      </g>
    );
  };
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <rect
        x="176"
        y="30"
        width="56"
        height="60"
        rx="3"
        className={`${styles.stroke} ${styles.muted}`}
        fill="none"
        strokeWidth="2"
      />
      <line
        x1="204"
        x2="204"
        y1="30"
        y2="90"
        className={`${styles.stroke} ${styles.muted}`}
        strokeWidth="1.5"
      />
      <line
        x1="176"
        x2="232"
        y1="60"
        y2="60"
        className={`${styles.stroke} ${styles.muted}`}
        strokeWidth="1.5"
      />
      {reading(130, 22)}
      {reading(278, 24)}
      <Say x={204} y={141} tone="muted">
        one room
      </Say>
      <Say x={204} y={106} tone="amber">
        same air
      </Say>
    </>
  );
}

/** The fallback for the two-pane scenes: candles climbing, an RSI line high over its 70 line, MACD gap bars widening */
function ClashPanes() {
  const candles = fromCloses([20, 21, 22.4, 21.6, 23, 24.6, 24, 25.8, 27, 26.4, 28, 29, 30]);
  const rsi = [58, 64, 61, 68, 74, 71, 77, 80, 78, 82, 86, 80];
  const rsiTop = 70;
  const rsiH = 26;
  const ry = (v: number) => rsiTop + rsiH - ((v - 50) / 40) * rsiH;
  const zero = 128;
  const gaps = [3, 6, 9, 13, 16, 14, 18, 22, 24, 27, 28, 30];
  const bx = (i: number) => 104 + (146 / 12) * i;
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <Candles bars={candles} x={104} y={14} width={146} height={44} />
      <line
        x1="104"
        x2="250"
        y1={ry(70)}
        y2={ry(70)}
        className={`${styles.stroke} ${styles.muted} ${styles.dashed}`}
        strokeWidth="1"
      />
      <path
        d={rsi.map((v, i) => `${i ? 'L' : 'M'}${bx(i) + 6} ${ry(v)}`).join(' ')}
        className={`${styles.stroke} ${styles.amber}`}
        fill="none"
        strokeWidth="2"
      />
      <Say x={258} y={ry(80) + 4} tone="amber" anchor="start">
        RSI 80.1
      </Say>
      <line
        x1="104"
        x2="250"
        y1={zero}
        y2={zero}
        className={`${styles.stroke} ${styles.muted} ${styles.dashed}`}
        strokeWidth="1"
      />
      {gaps.map((g, i) => (
        <rect
          key={i}
          x={bx(i) + 1}
          y={zero - g}
          width="9"
          height={g}
          rx="1"
          className={`${styles.body} ${styles.white}`}
        />
      ))}
      <Say x={258} y={zero - 14} tone="white" anchor="start">
        MACD gap
      </Say>
      <Say x={258} y={zero - 2} tone="white" anchor="start">
        still wider
      </Say>
      <Say x={204} y={149} tone="white">
        two lines, two readings
      </Say>
    </>
  );
}

/** Our count: the share of days with a higher close 10 days later, after both lines leaned up, both leaned down, and on any day */
function CountBarsAgree() {
  const base = 90;
  const k = 0.7;
  const groups: [number, string, number, number, number][] = [
    [134, 'BTC', 55, 48, 52],
    [204, 'SOL', 50, 48, 48],
    [274, 'LINK', 44, 48, 47],
  ];
  const tones = [styles.amber, styles.white, styles.muted];
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <Say x={204} y={22} tone="muted">
        higher 10 days later
      </Say>
      {groups.map(([cx, name, ...values]) => (
        <g key={name}>
          {values.map((v, i) => (
            <g key={i}>
              <rect
                x={cx - 29 + i * 20}
                y={base - v * k}
                width="18"
                height={v * k}
                rx="2"
                className={`${styles.body} ${tones[i]}`}
              />
              <Say x={cx - 20 + i * 20} y={base + 11} tone="white">
                {String(v)}
              </Say>
            </g>
          ))}
          <Say x={cx} y={base + 23} tone="muted">
            {name}
          </Say>
        </g>
      ))}
      <Say x={204} y={126} tone="amber">
        amber: both up, white: both down
      </Say>
      <Say x={204} y={138} tone="muted">
        grey: any day, daily closes, Bybit
      </Say>
      <Say x={204} y={150} tone="muted">
        days overlap: a tendency, not a rule
      </Say>
    </>
  );
}

// ─── Lesson 58 (chapter 17, 2026-12-22): two lines round the average ───
// The closes, the candles and the lines are made up (SunCoin; no real figures in them); the two bar pictures are
// drawn from our counts of Bitcoin, Solana and LINK (Bybit spot daily candles, closed days to 20 Dec 2026). Amber
// and white; green and red only for an up or a down candle.

const PeekBands = peek([
  { Icon: ChartLine, line1: 'Average', line2: 'and a gap' },
  { Icon: Ruler, line1: 'Wide or', line2: 'narrow' },
  { Icon: Prohibit, line1: 'Not a', line2: 'fence' },
  { Icon: Target, line1: 'Beyond is', line2: 'no signal' },
]);

/** Four made-up closes, 96, 104, 96 and 104, round their average of 100: each with a bar showing how far it sits */
function DistanceBars() {
  const y = (v: number) => 76 - (v - 100) * 5;
  const closes = [96, 104, 96, 104];
  return (
    <>
      <rect x="92" y="8" width="224" height="132" rx="10" className={styles.panel} />
      <Say x={204} y={22} tone="muted">
        SunCoin, made up
      </Say>
      <line
        x1="100"
        x2="308"
        y1={y(100)}
        y2={y(100)}
        className={`${styles.stroke} ${styles.amber} ${styles.dashed}`}
        strokeWidth="1.5"
      />
      {closes.map((v, i) => {
        const cx = 128 + i * 48;
        const up = v > 100;
        return (
          <g key={i}>
            <rect
              x={cx - 7}
              y={up ? y(v) : y(100)}
              width="14"
              height={Math.abs(y(v) - y(100))}
              rx="2"
              className={`${styles.body} ${styles.white}`}
            />
            <Say x={cx} y={up ? y(v) - 5 : y(v) + 13} tone="white">
              {String(v)}
            </Say>
          </g>
        );
      })}
      <Say x={204} y={124} tone="amber">
        average 100: every close is 4 away
      </Say>
    </>
  );
}

/** Three lines round made-up candles: close together on the left, far apart on the right (the lessons' charts' fallback) */
function BandLines() {
  const xs = [112, 135, 158, 181, 204, 227, 250, 273, 296];
  const upper = [52, 52, 51, 49, 44, 38, 32, 28, 26];
  const lower = [82, 82, 83, 85, 90, 98, 104, 108, 110];
  const middle = upper.map((u, i) => (u + lower[i]) / 2);
  const closes = [67, 66, 69, 65, 63, 56, 49, 45, 43];
  const line = (ys: number[]) => ys.map((v, i) => `${i ? 'L' : 'M'}${xs[i]} ${v}`).join(' ');
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <Say x={204} y={22} tone="muted">
        three lines round the price
      </Say>
      <path d={line(upper)} className={`${styles.stroke} ${styles.amber}`} strokeWidth="1.5" />
      <path d={line(lower)} className={`${styles.stroke} ${styles.amber}`} strokeWidth="1.5" />
      <path d={line(middle)} className={`${styles.stroke} ${styles.white}`} strokeWidth="2" />
      {xs.map((x, i) => {
        const up = i > 0 && closes[i] < closes[i - 1];
        return (
          <g key={x} className={up ? styles.up : styles.down}>
            <line x1={x} x2={x} y1={closes[i] - 7} y2={closes[i] + 7} className={styles.wick} />
            <rect
              x={x - 5}
              y={closes[i] - 4}
              width="10"
              height="8"
              rx="1"
              className={styles.body}
            />
          </g>
        );
      })}
      <Say x={204} y={128} tone="white">
        top, middle and bottom line
      </Say>
      <Say x={204} y={146} tone="amber">
        close: calm, far apart: wild
      </Say>
    </>
  );
}

/** Our count: 87 of every 100 closes sat between the two outer lines, drawn as 100 squares */
function BandsInside() {
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      {Array.from({ length: 100 }, (_, i) => (
        <rect
          key={i}
          x={108 + (i % 10) * 12}
          y={20 + Math.floor(i / 10) * 12}
          width="10"
          height="10"
          rx="2"
          className={`${styles.body} ${i < 87 ? styles.amber : styles.muted}`}
        />
      ))}
      <Say x={236} y={64} tone="amber" anchor="start">
        87 inside
      </Say>
      <Say x={236} y={78} tone="muted" anchor="start">
        13 outside
      </Say>
      <Say x={236} y={98} tone="white" anchor="start">
        of 100 closes
      </Say>
      <Say x={204} y={150} tone="muted">
        3 coins, daily closes, Bybit spot
      </Say>
    </>
  );
}

/** Our count after a first close beyond a line: back at the middle within 10 days, and the next close also beyond, above against below */
function CountBarsBands() {
  const base = 88;
  const k = 0.6;
  const groups: [number, string, string, number, number][] = [
    [160, 'back to middle', 'in 10 days', 44.7, 33.9],
    [262, 'next close', 'also beyond', 62.1, 53.7],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <Say x={204} y={22} tone="muted">
        after a first close beyond a line
      </Say>
      {groups.map(([cx, line1, line2, above, below]) => (
        <g key={line1}>
          {[
            [cx - 32, above, styles.amber],
            [cx + 2, below, styles.white],
          ].map(([x, v, tone]) => (
            <g key={String(x)}>
              <rect
                x={Number(x)}
                y={base - Number(v) * k}
                width="30"
                height={Number(v) * k}
                rx="2"
                className={`${styles.body} ${tone}`}
              />
              <Say x={Number(x) + 15} y={base - Number(v) * k - 4} tone="white">
                {Number(v).toFixed(1)}
              </Say>
            </g>
          ))}
          <Say x={cx} y={base + 13} tone="muted">
            {line1}
          </Say>
          <Say x={cx} y={base + 25} tone="muted">
            {line2}
          </Say>
        </g>
      ))}
      <Say x={204} y={126} tone="amber">
        amber: over the top line
      </Say>
      <Say x={204} y={138} tone="white">
        white: under the bottom line
      </Say>
      <Say x={204} y={150} tone="muted">
        132 and 121 events, Bybit spot
      </Say>
    </>
  );
}

// ─── Lesson 59 (chapter 17, 2026-12-22): after the calm ───
// The candles and the lines are made up (no real figures in them); the two bar pictures are drawn from our counts of
// Bitcoin, Solana and LINK (Bybit spot daily candles, closed days to 20 Dec 2026). Amber and white; green and red only
// for an up or a down candle.

const PeekSqueeze = peek([
  { Icon: Moon, line1: 'Calm,', line2: 'then?' },
  { Icon: Compass, line1: 'Which', line2: 'way?' },
  { Icon: Target, line1: 'Close,', line2: 'not poke' },
  { Icon: Notebook, line1: 'Plan', line2: 'first' },
]);

/** Our count after a squeeze: wider swings in the next 10 days, against any very calm stretch and any day */
function CountBarsSqueeze() {
  const base = 88;
  const k = 0.6;
  const groups: [number, string, string, number, string][] = [
    [140, 'after a', 'squeeze', 74.5, styles.amber],
    [204, 'any very', 'calm stretch', 80.4, styles.white],
    [268, 'any', 'day', 48.5, styles.muted],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <Say x={204} y={22} tone="muted">
        wider swings in the next 10 days
      </Say>
      {groups.map(([cx, line1, line2, v, tone]) => (
        <g key={line1}>
          <rect
            x={cx - 18}
            y={base - v * k}
            width="36"
            height={v * k}
            rx="2"
            className={`${styles.body} ${tone}`}
          />
          <Say x={cx} y={base - v * k - 4} tone="white">
            {v.toFixed(1)}
          </Say>
          <Say x={cx} y={base + 13} tone="muted">
            {line1}
          </Say>
          <Say x={cx} y={base + 25} tone="muted">
            {line2}
          </Say>
        </g>
      ))}
      <Say x={204} y={126} tone="amber">
        47 squeezes, 3 coins
      </Say>
      <Say x={204} y={138} tone="muted">
        a squeeze spots a calm, not a special one
      </Say>
      <Say x={204} y={150} tone="muted">
        Bybit spot, daily
      </Say>
    </>
  );
}

/** A made-up poke and close above a band, then the three-coin count of what followed first closes beyond one */
function CountBarsPoke() {
  const rows: [number, string, number, string][] = [
    [89, 'back inside, next close', 36, styles.amber],
    [104, 'further on, in 10 days', 66.7, styles.amber],
    [119, 'any first, in 10 days', 50.2, styles.muted],
  ];
  return (
    <>
      <rect x="92" y="6" width="224" height="152" rx="10" className={styles.panel} />
      <line
        x1="102"
        x2="306"
        y1="28"
        y2="28"
        className={`${styles.stroke} ${styles.muted} ${styles.dashed}`}
      />
      <Say x={104} y={23} tone="muted" anchor="start">
        band
      </Say>
      <Ohlc c={{ open: 23, close: 29, high: 41, low: 20 }} cx={162} w={14} sy={(v) => 60 - v} />
      <Ohlc c={{ open: 24, close: 40, high: 43, low: 21 }} cx={262} w={14} sy={(v) => 60 - v} />
      <Say x={162} y={50} tone="white">
        a poke
      </Say>
      <Say x={262} y={50} tone="white">
        a close beyond
      </Say>
      <Say x={204} y={72} tone="muted">
        first close beyond a band, %
      </Say>
      {rows.map(([y, name, v, tone]) => (
        <g key={name}>
          <rect
            x="232"
            y={y - 8}
            width={v * 0.8}
            height="9"
            rx="2"
            className={`${styles.body} ${tone}`}
          />
          <Say x={236 + v * 0.8} y={y} tone="white" anchor="start">
            {String(v)}
          </Say>
          <Say x={100} y={y} tone="muted" anchor="start">
            {name}
          </Say>
        </g>
      ))}
      <Say x={204} y={132} tone="amber">
        amber: after a squeeze (45)
      </Say>
      <Say x={204} y={143} tone="muted">
        grey: any first close beyond a band (253)
      </Say>
      <Say x={204} y={154} tone="muted">
        a small lean, not a rule
      </Say>
    </>
  );
}

/** Made-up candles and three lines: calm and close together, then two ways out of the same calm */
function SqueezeExits() {
  const calmX = [112, 130, 148, 166, 184];
  const calmClose = [68, 66, 69, 67, 68];
  const outX = [208, 232, 256, 280];
  const up = [58, 48, 38, 30];
  const down = [78, 88, 98, 106];
  // The lines run through the calm days, then open both ways
  const xs = [...calmX, ...outX];
  const upper = [56, 55, 56, 55, 55, 46, 36, 28, 22];
  const lower = [80, 81, 80, 81, 80, 90, 100, 108, 114];
  const middle = upper.map((u, i) => (u + lower[i]) / 2);
  const line = (ys: number[]) => ys.map((v, i) => `${i ? 'L' : 'M'}${xs[i]} ${v}`).join(' ');
  const candle = (x: number, c: number, isUp: boolean, key: string) => (
    <g key={key} className={isUp ? styles.up : styles.down}>
      <line x1={x} x2={x} y1={c - 6} y2={c + 6} className={styles.wick} />
      <rect x={x - 5} y={c - 3.5} width="10" height="7" rx="1" className={styles.body} />
    </g>
  );
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <Say x={204} y={22} tone="muted">
        three lines round the price
      </Say>
      <path d={line(upper)} className={`${styles.stroke} ${styles.amber}`} strokeWidth="1.5" />
      <path d={line(lower)} className={`${styles.stroke} ${styles.amber}`} strokeWidth="1.5" />
      <path d={line(middle)} className={`${styles.stroke} ${styles.white}`} strokeWidth="2" />
      {calmX.map((x, i) => candle(x, calmClose[i], i % 2 === 0, `c${x}`))}
      {outX.map((x, i) => candle(x, up[i], true, `u${x}`))}
      {outX.map((x, i) => candle(x, down[i], false, `d${x}`))}
      <Say x={204} y={132} tone="white">
        top, middle and bottom line
      </Say>
      <Say x={204} y={146} tone="amber">
        same calm, two ways out
      </Say>
    </>
  );
}

// ─── Lesson 60 (chapter 17, 2026-12-22): how far a day usually travels ───
// The candles and the SunCoin sums are made up; the bar pictures are drawn from our counts of Bitcoin, Solana and LINK
// (Bybit spot daily candles, closed days to 20 Dec 2026), and `atrBars` from Bitcoin's real days of 1 to 6 December
// 2026. Amber and white; green and red only for an up or a down candle.

const PeekAtr = peek([
  { Icon: Ruler, line1: 'True', line2: 'range' },
  { Icon: ChartLine, line1: '14-day', line2: 'ATR' },
  { Icon: Target, line1: 'Stop at', line2: 'k × ATR' },
  { Icon: ArrowsClockwise, line1: 'Swings', line2: 'carry on' },
]);

/** Three bars of one count, each with its value over it and two lines under it (a flat 3% stop, or a stop in ATRs) */
function CountThree({
  title,
  groups,
  notes,
  decimals = 0,
}: {
  title: string;
  decimals?: number;
  groups: [number, string, string, number, string][];
  notes: [string, 'amber' | 'white' | 'muted'][];
}) {
  const base = 84;
  const k = 0.6;
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <Say x={204} y={22} tone="muted">
        {title}
      </Say>
      {groups.map(([cx, line1, line2, v, tone]) => (
        <g key={`${line1}${line2}`}>
          <rect
            x={cx - 18}
            y={base - v * k}
            width="36"
            height={v * k}
            rx="2"
            className={`${styles.body} ${tone}`}
          />
          <Say x={cx} y={base - v * k - 4} tone="white">
            {v.toFixed(decimals)}
          </Say>
          <Say x={cx} y={base + 13} tone="muted">
            {line1}
          </Say>
          <Say x={cx} y={base + 25} tone="muted">
            {line2}
          </Say>
        </g>
      ))}
      {notes.map(([text, tone], i) => (
        <Say key={text} x={204} y={126 + i * 12} tone={tone}>
          {text}
        </Say>
      ))}
    </>
  );
}

/** Our count of a flat 3% stop: reached within 5 days on 54% of Bitcoin's days, 75% of Solana's and 75% of LINK's */
function FixedStops() {
  return (
    <CountThree
      title="a stop 3% under the close"
      groups={[
        [140, 'Bitcoin', '', 54, styles.amber],
        [204, 'Solana', '', 75, styles.amber],
        [268, 'LINK', '', 75, styles.amber],
      ]}
      notes={[
        ['reached within 5 days', 'amber'],
        ['the same 3%, three very different coins', 'muted'],
        ['Bybit spot, daily', 'muted'],
      ]}
    />
  );
}

/** Our count of a stop in ATRs: reached within 5 days on 44.4%, 15.7% and 6.0% of days, three coins pooled */
function AtrStops() {
  return (
    <CountThree
      title="a stop 1, 2 or 3 × ATR under the close"
      decimals={1}
      groups={[
        [140, 'stop at', '1 × ATR', 44.4, styles.amber],
        [204, 'stop at', '2 × ATR', 15.7, styles.amber],
        [268, 'stop at', '3 × ATR', 6.0, styles.amber],
      ]}
      notes={[
        ['reached within 5 days, 5,603 days', 'amber'],
        ['Bitcoin, Solana and LINK ended close', 'muted'],
        ['Bybit spot, daily', 'muted'],
      ]}
    />
  );
}

/** Our count of a target and a stop the same distance away: touched about equally often at 1 × and 2 × ATR */
function CountBarsTarget() {
  const base = 88;
  const k = 1;
  const pairs: [number, string, string, number, string][] = [
    [128, 'target', '1 ×', 43.4, styles.white],
    [164, 'stop', '1 ×', 44.4, styles.amber],
    [244, 'target', '2 ×', 16.6, styles.white],
    [280, 'stop', '2 ×', 15.7, styles.amber],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <Say x={204} y={22} tone="muted">
        touched within 5 days
      </Say>
      {pairs.map(([cx, line1, line2, v, tone]) => (
        <g key={`${line1}${line2}`}>
          <rect
            x={cx - 14}
            y={base - v * k}
            width="28"
            height={v * k}
            rx="2"
            className={`${styles.body} ${tone}`}
          />
          <Say x={cx} y={base - v * k - 4} tone="white">
            {String(v)}
          </Say>
          <Say x={cx} y={base + 13} tone="muted">
            {line1}
          </Say>
          <Say x={cx} y={base + 25} tone="muted">
            {line2}
          </Say>
        </g>
      ))}
      <Say x={204} y={126} tone="amber">
        a distance, not an edge
      </Say>
      <Say x={204} y={138} tone="muted">
        k × ATR above against k × ATR below
      </Say>
      <Say x={204} y={150} tone="muted">
        3 coins, 5,603 days
      </Say>
    </>
  );
}

/** One made-up candle after a jump: three distances measured from yesterday's close and today's low and high, the longest lit */
function TrueRange() {
  const y = (p: number) => 112 - (p - 50) * 8;
  const arrows: [number, number, number, string, string, string, boolean][] = [
    [184, y(52), y(56), '4.00', 'high', '− low', false],
    [238, y(50), y(56), '6.00', 'high −', 'close', true],
    [292, y(52), y(50), '−2.00', 'close', '− low', false],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <Say x={204} y={22} tone="muted">
        SunCoin, made up: three distances
      </Say>
      {[56, 52, 50].map((p) => (
        <line
          key={p}
          x1="100"
          x2="310"
          y1={y(p)}
          y2={y(p)}
          className={`${styles.stroke} ${styles.muted} ${styles.dashed}`}
          strokeWidth="1"
        />
      ))}
      <g className={styles.up}>
        <line x1="112" x2="112" y1={y(50.2)} y2={y(48.3)} className={styles.wick} />
        <rect
          x="106"
          y={y(50)}
          width="12"
          height={y(48.6) - y(50)}
          rx="1"
          className={styles.body}
        />
      </g>
      <g className={styles.up}>
        <line x1="150" x2="150" y1={y(56)} y2={y(52)} className={styles.wick} />
        <rect x="143" y={y(55)} width="14" height={y(54) - y(55)} rx="1" className={styles.body} />
      </g>
      {arrows.map(([x, from, to, value, line1, line2, lit]) => (
        <g key={value}>
          <line
            x1={x}
            x2={x}
            y1={from}
            y2={to}
            className={`${styles.stroke} ${lit ? styles.amber : styles.muted}`}
            strokeWidth={lit ? 3 : 1.5}
          />
          <Say x={x} y={56} tone={lit ? 'amber' : 'muted'}>
            {value}
          </Say>
          <Say x={x} y={123} tone={lit ? 'white' : 'muted'}>
            {line1}
          </Say>
          <Say x={x} y={134} tone={lit ? 'white' : 'muted'}>
            {line2}
          </Say>
        </g>
      ))}
      <Say x={204} y={149} tone="amber">
        the biggest counts: 6.00
      </Say>
    </>
  );
}

/** Fourteen made-up true ranges and one tall new one: the ATR line moves up by a sliver */
function AtrSmooth() {
  const base = 112;
  const old = [20, 26, 18, 24, 30, 22, 26, 20, 24, 28, 22, 26, 24, 20];
  const mean = old.reduce((a, b) => a + b, 0) / 14;
  const next = (mean * 13 + 70) / 14;
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <Say x={204} y={22} tone="muted">
        14 true ranges and one wild day, made up
      </Say>
      {old.map((h, i) => (
        <rect
          key={i}
          x={106 + i * 11}
          y={base - h}
          width="7"
          height={h}
          rx="1"
          className={`${styles.body} ${styles.white}`}
        />
      ))}
      <rect
        x={274}
        y={base - 70}
        width="9"
        height={70}
        rx="1"
        className={`${styles.body} ${styles.amber}`}
      />
      <path
        d={`M104 ${base - mean} L262 ${base - mean} L290 ${base - next}`}
        className={`${styles.stroke} ${styles.white}`}
        strokeWidth="2"
      />
      <Say x={204} y={130} tone="white">
        one wild day lifts the line a little
      </Say>
      <Say x={204} y={144} tone="muted">
        by a 14th of how far it beat the line
      </Say>
    </>
  );
}

/** A stop two ATRs under an entry: the entry line, two brackets of one ATR each, and the stop line (SunCoin, made up) */
function AtrStopSum() {
  const y = (p: number) => 44 + (100 - p) * 5.5;
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <Say x={204} y={22} tone="muted">
        SunCoin, made up
      </Say>
      <line
        x1="112"
        x2="300"
        y1={y(100)}
        y2={y(100)}
        className={`${styles.stroke} ${styles.white}`}
      />
      <line
        x1="112"
        x2="300"
        y1={y(91.28)}
        y2={y(91.28)}
        className={`${styles.stroke} ${styles.amber} ${styles.dashed}`}
      />
      <path
        d={`M130 ${y(100)} L130 ${y(91.28)} M124 ${y(100)} L136 ${y(100)} M124 ${y(95.64)} L136 ${y(95.64)} M124 ${y(91.28)} L136 ${y(91.28)}`}
        className={`${styles.stroke} ${styles.muted}`}
        strokeWidth="1.5"
      />
      <Say x={146} y={y(97.8) + 4} tone="muted" anchor="start">
        ATR 4.36
      </Say>
      <Say x={146} y={y(93.5) + 4} tone="muted" anchor="start">
        ATR 4.36
      </Say>
      <Say x={236} y={y(100) - 5} tone="white">
        entry 100.00
      </Say>
      <Say x={236} y={y(91.28) + 14} tone="amber">
        stop 91.28
      </Say>
      <Say x={204} y={128} tone="amber">
        stop 2 × ATR below the entry
      </Say>
      <Say x={204} y={142} tone="muted">
        before fees and any fill below the stop
      </Say>
    </>
  );
}

/** Bitcoin's real days of 1 to 6 December 2026: candles, a bar of true range under each, and the ATR line (the charts' fallback) */
function AtrBars() {
  const days = [
    { o: 59_613.1, h: 61_509.1, l: 59_264.2, c: 59_694.3, tr: 2_244.9, atr: 2_827.53 },
    { o: 59_694.3, h: 60_745.8, l: 58_785.4, c: 58_934.2, tr: 1_960.4, atr: 2_765.59 },
    { o: 58_934.2, h: 59_648.4, l: 50_848.0, c: 52_851.1, tr: 8_800.4, atr: 3_196.65 },
    { o: 52_851.1, h: 53_656.7, l: 41_858.0, c: 45_490.8, tr: 11_798.7, atr: 3_811.08 },
    { o: 45_490.8, h: 45_931.2, l: 40_850.0, c: 43_081.3, tr: 5_081.2, atr: 3_901.81 },
    { o: 43_081.3, h: 47_366.4, l: 42_935.4, c: 46_434.1, tr: 4_431.0, atr: 3_939.6 },
  ];
  const sy = scaleTo(40_850, 61_509.1, 26, 66);
  const base = 140;
  const bar = (v: number) => (v * 38) / 11_800;
  const x = (i: number) => 120 + i * 38;
  const line = days.map((d, i) => `${i ? 'L' : 'M'}${x(i)} ${base - bar(d.atr)}`).join(' ');
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <Say x={204} y={20} tone="muted">
        Bitcoin, 1 to 6 December 2026
      </Say>
      {days.map((d, i) => (
        <g key={i}>
          <Ohlc c={{ open: d.o, close: d.c, high: d.h, low: d.l }} cx={x(i)} w={12} sy={sy} />
          <rect
            x={x(i) - 8}
            y={base - bar(d.tr)}
            width="16"
            height={bar(d.tr)}
            rx="1"
            className={`${styles.body} ${styles.white}`}
          />
        </g>
      ))}
      <path d={line} className={`${styles.stroke} ${styles.amber}`} strokeWidth="2" />
      <Say x={204} y={152} tone="muted">
        bars: true range · line: ATR
      </Say>
    </>
  );
}

// ─── Lesson 61 (chapter 18, 2026-12-22): four ways to get in ───
// The candles are made up; the two bars are drawn from our count of Bitcoin, Solana and LINK (Bybit spot daily
// candles, closed days to 20 Dec 2026). Amber and white; green and red only for an up or a down candle.

const PeekEntryStyles = peek([
  { Icon: Target, line1: 'Entry', line2: 'trigger' },
  { Icon: TrendUp, line1: 'Break', line2: 'or return' },
  { Icon: Compass, line1: 'Floor', line2: 'or turn' },
  { Icon: ListChecks, line1: 'Our', line2: 'count' },
]);

/** A made-up zone top: one candle that closes above it (the trigger is met), one that only pokes a wick over it */
function EntryTrigger() {
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <line
        x1="104"
        x2="304"
        y1="62"
        y2="62"
        className={`${styles.stroke} ${styles.amber} ${styles.dashed}`}
      />
      <Say x={204} y={57} tone="amber">
        zone top
      </Say>
      <g className={styles.up}>
        <line x1="150" x2="150" y1="36" y2="88" className={styles.wick} />
        <rect x="143" y="42" width="14" height="40" rx="1" className={styles.body} />
      </g>
      <g className={styles.up}>
        <line x1="258" x2="258" y1="40" y2="100" className={styles.wick} />
        <rect x="251" y="72" width="14" height="22" rx="1" className={styles.body} />
      </g>
      <Say x={150} y={116} tone="white">
        close above:
      </Say>
      <Say x={150} y={128} tone="amber">
        trigger met
      </Say>
      <Say x={258} y={116} tone="white">
        wick only:
      </Say>
      <Say x={258} y={128} tone="muted">
        not yet
      </Say>
      <Say x={204} y={147} tone="muted">
        one event, written before
      </Say>
    </>
  );
}

/** Our count of buying a return to the old high, against buying at the close, mean 10-day return a confirmed break */
function CountBarsReturn() {
  const base = 88;
  const k = 26;
  const groups: [number, string, string, number, string][] = [
    [160, 'buy the return,', 'no fill = 0', 1.1, styles.amber],
    [248, 'buy at the', 'close', 1.8, styles.white],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <Say x={204} y={22} tone="muted">
        10-day return a confirmed break, in %
      </Say>
      {groups.map(([cx, line1, line2, v, tone]) => (
        <g key={line1}>
          <rect
            x={cx - 22}
            y={base - v * k}
            width="44"
            height={v * k}
            rx="2"
            className={`${styles.body} ${tone}`}
          />
          <Say x={cx} y={base - v * k - 4} tone="white">
            {`+${v.toFixed(1)}`}
          </Say>
          <Say x={cx} y={base + 13} tone="muted">
            {line1}
          </Say>
          <Say x={cx} y={base + 25} tone="muted">
            {line2}
          </Say>
        </g>
      ))}
      <Say x={204} y={126} tone="amber">
        before fees; our recipe
      </Say>
      <Say x={204} y={138} tone="muted">
        overlapping days
      </Say>
      <Say x={204} y={150} tone="muted">
        three coins, Bybit spot
      </Say>
    </>
  );
}

// ─── Lesson 62 (chapter 18, 2026-12-22): go early, or wait for proof ───
// The candle and the coins are made up; the two bars are drawn from our count of Bitcoin, Solana and LINK (Bybit spot
// daily candles, closed days to 20 Dec 2026). Amber and white; green only for the up candle.

const PeekEarlyProof = peek([
  { Icon: Clock, line1: 'Early', line2: 'entry' },
  { Icon: Ruler, line1: 'Stop', line2: 'and size' },
  { Icon: ListChecks, line1: 'Our', line2: 'count' },
  { Icon: Stack, line1: 'Two', line2: 'pieces' },
]);

/** A candle still forming above a dashed level: an arrow before its close (early) and one after it (proof) */
function EarlyOrProof() {
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <line
        x1="104"
        x2="304"
        y1="64"
        y2="64"
        className={`${styles.stroke} ${styles.amber} ${styles.dashed}`}
      />
      <Say x={106} y={58} tone="amber" anchor="start">
        level
      </Say>
      <line
        x1="204"
        x2="204"
        y1="30"
        y2="52"
        className={`${styles.stroke} ${styles.muted} ${styles.dashed}`}
      />
      <g className={styles.up}>
        <line x1="204" x2="204" y1="52" y2="104" className={styles.wick} />
        <rect x="196" y="56" width="16" height="36" rx="1" className={styles.body} />
      </g>
      <PathArrow
        points={[
          [148, 112],
          [188, 94],
        ]}
        className={styles.amber}
      />
      <PathArrow
        points={[
          [260, 112],
          [220, 94],
        ]}
        className={styles.white}
      />
      <Say x={104} y={126} tone="amber" anchor="start">
        early:
      </Say>
      <Say x={104} y={138} tone="muted" anchor="start">
        before the close
      </Say>
      <Say x={226} y={126} tone="white" anchor="start">
        proof:
      </Say>
      <Say x={226} y={138} tone="muted" anchor="start">
        after the close
      </Say>
      <Say x={204} y={22} tone="muted">
        a candle is final at its close
      </Say>
    </>
  );
}

/** Our count of buying at the level (a best case) against waiting for a close above, mean 10-day return a push */
function CountBarsEarly() {
  const base = 88;
  const k = 30;
  const groups: [number, string, string, number, string][] = [
    [160, 'buy at the', 'level, best case', 1.5, styles.amber],
    [248, 'wait for the', 'close above', 1.4, styles.white],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <Say x={204} y={22} tone="muted">
        average 10-day return a push, in %
      </Say>
      {groups.map(([cx, line1, line2, v, tone]) => (
        <g key={line1}>
          <rect
            x={cx - 22}
            y={base - v * k}
            width="44"
            height={v * k}
            rx="2"
            className={`${styles.body} ${tone}`}
          />
          <Say x={cx} y={base - v * k - 4} tone="white">
            {`+${v.toFixed(1)}`}
          </Say>
          <Say x={cx} y={base + 13} tone="muted">
            {line1}
          </Say>
          <Say x={cx} y={base + 25} tone="muted">
            {line2}
          </Say>
        </g>
      ))}
      <Say x={204} y={126} tone="amber">
        before fees; our recipe
      </Say>
      <Say x={204} y={138} tone="muted">
        overlapping days, 167 pushes
      </Say>
      <Say x={204} y={150} tone="muted">
        three coins, Bybit spot
      </Say>
    </>
  );
}

/** Two rows of three coins bought at two prices, one average cost line between them and one stop line under both */
function SplitEntry() {
  const rows: [number, string, string, string][] = [
    [40, 'first piece,', 'early', styles.white],
    [96, 'second piece,', 'after the close', styles.amber],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      {rows.map(([y, line1, line2, tone]) => (
        <g key={line1}>
          {[126, 152, 178].map((cx) => (
            <circle key={cx} cx={cx} cy={y} r="9" className={`${styles.body} ${tone}`} />
          ))}
          <Say x={206} y={y - 2} tone="white" anchor="start">
            {line1}
          </Say>
          <Say x={206} y={y + 10} tone="muted" anchor="start">
            {line2}
          </Say>
        </g>
      ))}
      <line x1="108" x2="300" y1="68" y2="68" className={`${styles.stroke} ${styles.white}`} />
      <Say x={112} y={80} tone="white" anchor="start">
        average cost
      </Say>
      <line
        x1="108"
        x2="300"
        y1="124"
        y2="124"
        className={`${styles.stroke} ${styles.amber} ${styles.dashed}`}
      />
      <Say x={204} y={140} tone="amber">
        one stop price under both
      </Say>
    </>
  );
}

// ─── Lesson 63 (chapter 18, 2026-12-22): from a way to an order ───
// The map and the day boxes are drawn; the strip is a magnified piece of Solana's 20 September 2026 candle (Bybit spot
// daily, low 107.42), the gap enlarged. Amber and white; red only for the down candle.

const PeekStyleOrder = peek([
  { Icon: CursorClick, line1: 'Pick the', line2: 'order' },
  { Icon: ArrowsVertical, line1: 'Inside', line2: 'the band' },
  { Icon: Prohibit, line1: 'Cancel', line2: 'rule' },
  { Icon: PencilSimple, line1: 'Write', line2: 'it down' },
]);

/** Four ways to get in, each joined to its order: two to a market buy, two to a limit buy, one faint line to a Perpetual stop buy */
function OrderMap() {
  const rows: [number, string, string, string, string, 'amber' | 'muted'][] = [
    [40, 'break, turn', 'market buy', 'after the close', styles.white, 'amber'],
    [82, 'return, floor', 'limit buy', 'waits below the price', styles.white, 'amber'],
    [124, 'early break', 'stop buy', 'Perpetual only', styles.muted, 'muted'],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      {rows.map(([y, way, order, note, arrow, tone]) => (
        <g key={way}>
          <Say x={104} y={y + 3} tone="white" anchor="start">
            {way}
          </Say>
          <PathArrow
            points={[
              [170, y],
              [196, y],
            ]}
            className={arrow}
          />
          <Say x={204} y={y - 3} tone={tone} anchor="start">
            {order}
          </Say>
          <Say x={204} y={y + 10} tone="muted" anchor="start">
            {note}
          </Say>
        </g>
      ))}
    </>
  );
}

/** A magnified price strip: a down candle's low sits over Zoe's line, so it does not fill; a line over the low does */
function LimitMiss() {
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <Say x={204} y={21} tone="muted">
        magnified strip, 107.30 to 107.60
      </Say>
      <line x1="104" x2="304" y1="67" y2="67" className={`${styles.stroke} ${styles.white}`} />
      <Say x={106} y={62} tone="white" anchor="start">
        107.50 fills
      </Say>
      <g className={styles.down}>
        <line x1="204" x2="204" y1="28" y2="96" className={styles.wick} />
        <rect x="196" y="28" width="16" height="34" rx="1" className={styles.body} />
      </g>
      <Say x={190} y={99} tone="muted" anchor="start">
        low
      </Say>
      <line
        x1="104"
        x2="304"
        y1="114"
        y2="114"
        className={`${styles.stroke} ${styles.amber} ${styles.dashed}`}
      />
      <Say x={106} y={127} tone="amber" anchor="start">
        107.37 no fill
      </Say>
      <line x1="238" x2="238" y1="96" y2="114" className={`${styles.stroke} ${styles.muted}`} />
      <Say x={244} y={108} tone="white" anchor="start">
        gap 0.05
      </Say>
      <Say x={204} y={147} tone="muted">
        gap enlarged to show it
      </Say>
    </>
  );
}

/** Two ways to take a waiting order down: five day boxes, and a price line ten percent over the limit */
function CancelRule() {
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <rect
            x={118 + i * 36}
            y="20"
            width="28"
            height="22"
            rx="3"
            className={`${styles.stroke} ${styles.white}`}
          />
          <Say x={132 + i * 36} y={35} tone="white">
            {String(i + 1)}
          </Say>
        </g>
      ))}
      <Say x={204} y={58} tone="amber">
        cancel after 5 days
      </Say>
      <line
        x1="104"
        x2="304"
        y1="84"
        y2="84"
        className={`${styles.stroke} ${styles.amber} ${styles.dashed}`}
      />
      <Say x={204} y={78} tone="amber">
        cancel if price trades up to 118.25
      </Say>
      <Say x={204} y={104} tone="muted">
        10% over the limit, unfilled
      </Say>
      <line x1="104" x2="304" y1="134" y2="134" className={`${styles.stroke} ${styles.white}`} />
      <Say x={204} y={128} tone="white">
        limit buy 107.50, waiting
      </Say>
      <Say x={204} y={148} tone="muted">
        our examples, not a rule
      </Say>
    </>
  );
}

// ─── Lesson 64 (chapter 18, 2026-12-22): traps at the door ───
// The bars are drawn from our counts of Bitcoin, Solana and LINK (Bybit spot daily, 4-hour and hourly candles, closed
// periods to 20 Dec 2026); the map's candles are made up. Amber and white; green and red only for an up or a down candle.

const PeekEntryTraps = peek([
  { Icon: Lightning, line1: 'Chasing', line2: 'a jump' },
  { Icon: Clock, line1: 'Small', line2: 'clocks' },
  { Icon: Compass, line1: 'Bigger', line2: 'clock' },
  { Icon: Eye, line1: 'Check', line2: 'the map' },
]);

/** Our count of a close 8% or more over the day before (and 5%, 10%), higher 10 days later, against any day */
function CountBarsJumps() {
  const base = 88;
  const k = 1;
  const groups: [number, string, string, number][] = [
    [140, '5% jump', '47.4', 47.4],
    [204, '8% jump', '44.0', 44.0],
    [268, '10% jump', '44.9', 44.9],
  ];
  const any = 48.4;
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <Say x={204} y={21} tone="muted">
        higher 10 days later, in %
      </Say>
      {groups.map(([cx, line1, line2, v]) => (
        <g key={line1}>
          <rect
            x={cx - 20}
            y={base - v * k}
            width="40"
            height={v * k}
            rx="2"
            className={`${styles.body} ${styles.amber}`}
          />
          <Say x={cx} y={base + 13} tone="muted">
            {line1}
          </Say>
          <Say x={cx} y={base + 25} tone="white">
            {line2}
          </Say>
        </g>
      ))}
      <line
        x1="104"
        x2="304"
        y1={base - any * k}
        y2={base - any * k}
        className={`${styles.stroke} ${styles.white} ${styles.dashed}`}
      />
      <Say x={204} y={base - any * k - 5} tone="white">
        any day: 48.4
      </Say>
      <Say x={204} y={140} tone="amber">
        our recipe; overlapping days
      </Say>
      <Say x={204} y={151} tone="muted">
        three coins, Bybit spot
      </Say>
    </>
  );
}

/** Three clocks, one rule: a bar for the signals per 100 coin-days and the share that flipped back */
function ClockFlips() {
  const rows: [number, string, number, string][] = [
    [40, 'hourly', 75.4, '47.8%'],
    [68, '4-hour', 18.4, '44.9%'],
    [96, 'daily', 2.9, '40.2%'],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <Say x={204} y={21} tone="muted">
        signals per 100 days of one coin
      </Say>
      {rows.map(([y, name, v, flip]) => (
        <g key={name}>
          <Say x={104} y={y + 4} tone="white" anchor="start">
            {name}
          </Say>
          <rect
            x="148"
            y={y - 6}
            width={Math.max(v * 1.4, 3)}
            height="12"
            rx="2"
            className={`${styles.body} ${styles.amber}`}
          />
          <Say x={148 + Math.max(v * 1.4, 3) + 5} y={y + 4} tone="white" anchor="start">
            {v.toFixed(1)}
          </Say>
          <Say x={148} y={y + 18} tone="muted" anchor="start">
            {`flipped back ${flip}`}
          </Say>
        </g>
      ))}
      <Say x={204} y={136} tone="amber">
        three coins; one rule; our recipe
      </Say>
      <Say x={204} y={147} tone="muted">
        daily sample is small
      </Say>
    </>
  );
}

/** A made-up daily chart with a zone and a last swing low, and a small hourly window under it with the entry */
function TopDownMap() {
  const sy = (v: number) => 80 - (v - 50) * 5;
  const daily: [number, number, number, number][] = [
    [52, 55, 56, 51],
    [55, 57, 58, 54],
    [57, 54, 58, 53],
    [54, 56, 57, 53],
    [56, 59, 60, 55],
    [59, 57, 60, 56],
    [57, 59, 60, 56],
    [59, 58, 60, 57],
  ];
  const sh = (v: number) => 135 - (v - 10) * 3;
  const hourly: [number, number, number, number][] = [
    [12, 14, 15, 11],
    [14, 13, 16, 12],
    [13, 17, 18, 12],
    [17, 16, 19, 15],
    [16, 20, 21, 15],
    [20, 22, 23, 19],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <Say x={104} y={21} tone="muted" anchor="start">
        daily: levels and swings
      </Say>
      <line
        x1="104"
        x2="304"
        y1={sy(59.5)}
        y2={sy(59.5)}
        className={`${styles.stroke} ${styles.amber} ${styles.dashed}`}
      />
      <Say x={290} y={sy(59.5) - 4} tone="amber">
        zone
      </Say>
      <line
        x1="104"
        x2="304"
        y1={sy(51)}
        y2={sy(51)}
        className={`${styles.stroke} ${styles.muted} ${styles.dashed}`}
      />
      <Say x={286} y={sy(51) - 4} tone="muted">
        swing low
      </Say>
      {daily.map(([o, c, h, l], i) => (
        <Ohlc key={i} c={{ open: o, close: c, high: h, low: l }} cx={118 + i * 22} w={10} sy={sy} />
      ))}
      <rect
        x="120"
        y="88"
        width="104"
        height="52"
        rx="4"
        className={`${styles.stroke} ${styles.white}`}
      />
      {hourly.map(([o, c, h, l], i) => (
        <Ohlc key={i} c={{ open: o, close: c, high: h, low: l }} cx={136 + i * 16} w={7} sy={sh} />
      ))}
      <PathArrow
        points={[
          [248, 102],
          [232, 102],
        ]}
        className={styles.amber}
      />
      <Say x={252} y={105} tone="amber" anchor="start">
        entry here
      </Say>
      <Say x={172} y={151} tone="muted">
        hourly: place the entry
      </Say>
    </>
  );
}

/** Our count of hourly breaks that flipped back, already over the daily 20-day high against well under it */
function CountBarsMap() {
  const base = 88;
  const k = 1;
  const groups: [number, string, string, number, string][] = [
    [160, 'already over', 'daily 20-day high', 39.7, styles.amber],
    [248, 'more than 3%', 'under it', 48.3, styles.white],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <Say x={204} y={21} tone="muted">
        hourly breaks that flipped back, in %
      </Say>
      {groups.map(([cx, line1, line2, v, tone]) => (
        <g key={line1}>
          <rect
            x={cx - 22}
            y={base - v * k}
            width="44"
            height={v * k}
            rx="2"
            className={`${styles.body} ${tone}`}
          />
          <Say x={cx} y={base - v * k - 4} tone="white">
            {v.toFixed(1)}
          </Say>
          <Say x={cx} y={base + 13} tone="muted">
            {line1}
          </Say>
          <Say x={cx} y={base + 25} tone="muted">
            {line2}
          </Say>
        </g>
      ))}
      <Say x={204} y={128} tone="amber">
        flip-back test; our recipe
      </Say>
      <Say x={204} y={140} tone="muted">
        hourly breaks, three coins
      </Say>
      <Say x={204} y={151} tone="muted">
        a tilt, not a filter
      </Say>
    </>
  );
}

// ─── Lesson 65 (chapter 19, 2026-12-22): room behind the stop ───
// The candles are made up; the four bars are drawn from our count of 125 breaks on Bitcoin, Solana and LINK (Bybit
// spot daily candles, closed days to 20 Dec 2026). Amber and white; green and red only for an up or a down candle.

const PeekStopRoom = peek([
  { Icon: Ruler, line1: 'Stop', line2: 'room' },
  { Icon: ArrowsVertical, line1: 'Level', line2: 'plus room' },
  { Icon: Lightning, line1: 'Hit', line2: 'by wicks' },
  { Icon: ListChecks, line1: 'Our', line2: 'count' },
]);

/** A made-up level, a bracket of room under it and the stop under that: a wick reaches the level, not the stop */
function StopRoom() {
  const sy = (v: number) => 48 + (100 - v) * 4;
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <line x1="104" x2="304" y1={sy(100)} y2={sy(100)} className={styles.priceLine} />
      <Say x={108} y={sy(100) - 5} tone="white" anchor="start">
        level
      </Say>
      <line
        x1="104"
        x2="304"
        y1={sy(88)}
        y2={sy(88)}
        className={`${styles.stroke} ${styles.amber} ${styles.dashed}`}
      />
      <Say x={108} y={sy(88) + 14} tone="amber" anchor="start">
        stop
      </Say>
      <g className={styles.muted}>
        <path
          d={`M 282 ${sy(100)} L 288 ${sy(100)} L 288 ${sy(88)} L 282 ${sy(88)}`}
          className={styles.stroke}
        />
      </g>
      <Say x={262} y={sy(94) + 4} tone="muted">
        room
      </Say>
      <Ohlc c={{ open: 103, close: 101, high: 104, low: 97 }} cx={160} w={12} sy={sy} />
      <Ohlc c={{ open: 101, close: 99, high: 102, low: 95 }} cx={204} w={12} sy={sy} />
      <Say x={204} y={128} tone="amber">
        an ordinary wick reaches the level
      </Say>
      <Say x={204} y={142} tone="muted">
        and stops short of the stop
      </Say>
    </>
  );
}

/** Our count of a stop touched within 10 days, at the old high and 0.5, 1 and 2 average ranges under it */
function CountBarsRoom() {
  const base = 68;
  const k = 0.45;
  const groups: [number, string, string, number, number][] = [
    [128, 'at the', 'level', 74, 93],
    [182, '0.5 range', 'under', 61, 76],
    [236, '1 range', 'under', 44, 55],
    [290, '2 ranges', 'under', 26, 32],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <Say x={204} y={19} tone="muted">
        touched within 10 days, of 125
      </Say>
      {groups.map(([cx, line1, line2, v, n]) => (
        <g key={line1}>
          <rect
            x={cx - 20}
            y={base - v * k}
            width="40"
            height={v * k}
            rx="2"
            className={`${styles.body} ${styles.amber}`}
          />
          <Say x={cx} y={base - v * k - 4} tone="white">
            {`${v}%`}
          </Say>
          <Say x={cx} y={base + 12} tone="muted">
            {line1}
          </Say>
          <Say x={cx} y={base + 24} tone="muted">
            {line2}
          </Say>
          <Say x={cx} y={base + 37} tone="white">
            {String(n)}
          </Say>
        </g>
      ))}
      <Say x={204} y={122} tone="amber">
        daily lows; fills at the stop price
      </Say>
      <Say x={204} y={134} tone="muted">
        our recipe; overlapping days
      </Say>
      <Say x={204} y={146} tone="muted">
        any day, 1.7% under: 86%
      </Say>
    </>
  );
}

// ─── Lesson 66 (chapter 19, 2026-12-22): four ways out ───
// Drawn, no chart. The four bars are drawn from our count of 125 breaks on Bitcoin, Solana and LINK (Bybit spot daily
// candles, closed days to 20 Dec 2026). Amber and white; green and red only for a loss (the worst trade).

const PeekExitPlan = peek([
  { Icon: Lightning, line1: 'Exit', line2: 'trigger' },
  { Icon: Target, line1: 'Stop or', line2: 'target' },
  { Icon: Clock, line1: 'A sign', line2: 'or clock' },
  { Icon: ListChecks, line1: 'Our', line2: 'count' },
]);

/** One buy, four ways out: the exchange sells on the first two, you sell on the last two */
function ExitFour() {
  const rows: [number, string, string, 'muted' | 'amber'][] = [
    [30, 'Target: price rises', 'the exchange sells', 'muted'],
    [62, 'Stop: price falls', 'the exchange sells', 'muted'],
    [94, 'Sign: a close under', 'you sell by hand', 'amber'],
    [126, 'Clock: day 10', 'you sell by hand', 'amber'],
  ];
  return (
    <>
      <circle cx="122" cy="80" r="17" className={styles.panel} />
      <Say x={122} y={84} tone="white">
        Buy
      </Say>
      {rows.map(([cy, name, who, tone]) => (
        <g key={name}>
          <PathArrow
            points={[
              [140, 80 + (cy - 80) * 0.25],
              [158, cy],
            ]}
            className={styles.muted}
          />
          <rect x="162" y={cy - 14} width="150" height="28" rx="6" className={styles.panel} />
          <Say x={168} y={cy - 2} tone="white" anchor="start">
            {name}
          </Say>
          <Say x={168} y={cy + 10} tone={tone} anchor="start">
            {who}
          </Say>
        </g>
      ))}
    </>
  );
}

/** A take-profit and a stop-loss, one lock, one fires and the other is cancelled (no prices: the card has none) */
function ExitPairPlain() {
  return (
    <>
      <rect x="96" y="22" width="84" height="40" rx="6" className={styles.panel} />
      <Say x={138} y={39} tone="white">
        Take-profit
      </Say>
      <Say x={138} y={54} tone="muted">
        sell above
      </Say>
      <rect x="224" y="22" width="88" height="40" rx="6" className={styles.panel} />
      <Say x={268} y={39} tone="white">
        Stop-loss
      </Say>
      <Say x={268} y={54} tone="muted">
        sell below
      </Say>
      <Say x={202} y={46} tone="amber">
        or
      </Say>
      <PathArrow
        points={[
          [138, 66],
          [166, 88],
        ]}
        className={styles.muted}
      />
      <PathArrow
        points={[
          [268, 66],
          [238, 88],
        ]}
        className={styles.muted}
      />
      <rect x="146" y="92" width="112" height="30" rx="6" className={styles.panel} />
      <Say x={202} y={106} tone="white">
        your coins
      </Say>
      <Say x={202} y={118} tone="muted">
        locked, one lock
      </Say>
      <Say x={202} y={146} tone="amber">
        one fires, the other is cancelled
      </Say>
    </>
  );
}

/** Our count: the average result of a trade for four ways out, and the worst trade under each bar */
function CountBarsExits() {
  const base = 62;
  const k = 18;
  const groups: [number, string, string, number, string][] = [
    [128, 'stop and', 'target', 0.65, '−4.0'],
    [182, 'with the', 'sign', 0.34, '−4.0'],
    [236, 'stop', 'only', 1.29, '−4.0'],
    [290, 'clock', 'only', 1.72, '−33.5'],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <Say x={204} y={20} tone="muted">
        average a trade, %
      </Say>
      {groups.map(([cx, line1, line2, v, worst]) => (
        <g key={line1}>
          <rect
            x={cx - 20}
            y={base - v * k}
            width="40"
            height={v * k}
            rx="2"
            className={`${styles.body} ${styles.amber}`}
          />
          <Say x={cx} y={base - v * k - 4} tone="white">
            {`+${v.toFixed(2)}`}
          </Say>
          <Say x={cx} y={base + 12} tone="muted">
            {line1}
          </Say>
          <Say x={cx} y={base + 24} tone="muted">
            {line2}
          </Say>
          <Say x={cx} y={base + 37} tone="muted">
            worst
          </Say>
          <Say x={cx} y={base + 49} tone="down">
            {worst}
          </Say>
        </g>
      ))}
      <Say x={204} y={124} tone="amber">
        before fees; daily lows and highs
      </Say>
      <Say x={204} y={136} tone="muted">
        stops fill at their price
      </Say>
      <Say x={204} y={148} tone="muted">
        our recipe; overlapping days
      </Say>
    </>
  );
}

// ─── Lesson 67 (chapter 19, 2026-12-22): moving the stop up ───
// Drawn, no chart. The bars are drawn from our count of 125 buys on Bitcoin, Solana and LINK (Bybit spot daily
// candles, closed days to 20 Dec 2026, 30 days each, a 4% stop to start, daily lows, before fees). Amber and white;
// green and red only for a loss (the result tag of the entry stop).

const PeekTrailStop = peek([
  { Icon: TrendUp, line1: 'Raise', line2: 'the stop' },
  { Icon: ChartLine, line1: 'Under', line2: 'swing lows' },
  { Icon: Receipt, line1: 'Entry', line2: 'price' },
  { Icon: ListChecks, line1: 'Our', line2: 'count' },
]);

/** A ratchet as steps that only climb: the stop clicks up one tread at a time and never back down */
function RatchetStop() {
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <path
        d="M 108 132 L 148 132 L 148 108 L 188 108 L 188 84 L 228 84 L 228 60"
        className={`${styles.stroke} ${styles.muted}`}
        fill="none"
      />
      <circle cx="208" cy="84" r="5" className={`${styles.body} ${styles.amber}`} />
      <Say x={208} y={74} tone="amber">
        stop
      </Say>
      <PathArrow
        points={[
          [262, 112],
          [262, 52],
        ]}
        className={styles.white}
      />
      <Say x={262} y={44} tone="white">
        up only
      </Say>
      <PathArrow
        points={[
          [286, 64],
          [286, 112],
        ]}
        className={styles.muted}
      />
      <line x1="278" x2="294" y1="82" y2="94" className={`${styles.stroke} ${styles.muted}`} />
      <line x1="294" x2="278" y1="82" y2="94" className={`${styles.stroke} ${styles.muted}`} />
      <Say x={284} y={126} tone="muted">
        never down
      </Say>
      <Say x={204} y={146} tone="amber">
        one click at a time
      </Say>
    </>
  );
}

/** Our count of five ways to exit: the average result of a buy over 30 days, and the share that ended above the buy */
function CountBarsTrail() {
  const base = 72;
  const k = 11;
  const groups: [number, string, string, number, number][] = [
    [118, 'stop', 'only', 3.4, 23],
    [162, 'swing', 'low', 2.2, 28],
    [206, '10-day', 'low', 2.7, 27],
    [250, 'to', 'entry', 3.3, 19],
    [294, 'with', 'target', 0.7, 39],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <Say x={204} y={20} tone="muted">
        average a buy, %
      </Say>
      {groups.map(([cx, line1, line2, v, win]) => (
        <g key={line1}>
          <rect
            x={cx - 16}
            y={base - v * k}
            width="32"
            height={v * k}
            rx="2"
            className={`${styles.body} ${styles.amber}`}
          />
          <Say x={cx} y={base - v * k - 4} tone="white">
            {`+${v.toFixed(1)}`}
          </Say>
          <Say x={cx} y={base + 11} tone="muted">
            {line1}
          </Say>
          <Say x={cx} y={base + 22} tone="muted">
            {line2}
          </Say>
          <Say x={cx} y={base + 34} tone="white">
            {`${win}%`}
          </Say>
        </g>
      ))}
      <Say x={204} y={124} tone="amber">
        125 buys, three coins, 30 days
      </Say>
      <Say x={204} y={136} tone="muted">
        daily lows; before fees
      </Say>
      <Say x={204} y={148} tone="muted">
        % under a bar: ended above the buy
      </Say>
    </>
  );
}

/** Our count again: the same five averages, and again with the five biggest runs taken out of every way */
function CountBarsRuns() {
  const base = 76;
  const k = 12;
  const groups: [number, string, string, number, number][] = [
    [118, 'stop', 'only', 3.4, 0.7],
    [162, 'swing', 'low', 2.2, 0.4],
    [206, '10-day', 'low', 2.7, 0.5],
    [250, 'to', 'entry', 3.3, 1.1],
    [294, 'with', 'target', 0.7, 0.4],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <Say x={204} y={20} tone="muted">
        average a buy, %: all 125, then without five
      </Say>
      {groups.map(([cx, line1, line2, all, less]) => (
        <g key={line1}>
          <rect
            x={cx - 17}
            y={base - all * k}
            width="16"
            height={all * k}
            rx="2"
            className={`${styles.body} ${styles.amber}`}
          />
          <rect
            x={cx + 1}
            y={base - less * k}
            width="16"
            height={less * k}
            rx="2"
            className={`${styles.body} ${styles.muted}`}
          />
          <Say x={cx - 9} y={base - all * k - 3} tone="white">
            {all.toFixed(1)}
          </Say>
          <Say x={cx + 9} y={base - less * k - 3} tone="muted">
            {less.toFixed(1)}
          </Say>
          <Say x={cx} y={base + 11} tone="muted">
            {line1}
          </Say>
          <Say x={cx} y={base + 22} tone="muted">
            {line2}
          </Say>
        </g>
      ))}
      <Say x={204} y={116} tone="amber">
        the five biggest runs out of every way
      </Say>
      <Say x={204} y={128} tone="muted">
        any day, 5,525 buys: +1.1, +0.8, +1.0, +1.1, −0.1
      </Say>
      <Say x={204} y={140} tone="muted">
        before fees; daily lows
      </Say>
    </>
  );
}

/** Our count of a stop moved to the entry price: the average and the middle trade, with and without the move */
function CountBarsEntry() {
  const base = 70;
  const k = 2.2;
  const groups: [number, string, string, number, number][] = [
    [128, 'plain', 'stop', 13.6, 3.7],
    [182, 'moved to', 'entry', 13.2, 0],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <Say x={204} y={20} tone="muted">
        53 buys 4% up first
      </Say>
      {groups.map(([cx, line1, line2, mean]) => (
        <g key={line1}>
          <rect
            x={cx - 20}
            y={base - mean * k}
            width="40"
            height={mean * k}
            rx="2"
            className={`${styles.body} ${styles.amber}`}
          />
          <Say x={cx} y={base - mean * k - 4} tone="white">
            {`+${mean.toFixed(1)}`}
          </Say>
          <Say x={cx} y={base + 12} tone="muted">
            {line1}
          </Say>
          <Say x={cx} y={base + 23} tone="muted">
            {line2}
          </Say>
        </g>
      ))}
      <Say x={262} y={36} tone="muted">
        the middle buy
      </Say>
      <Say x={262} y={50} tone="white">
        +3.7 against 0.0
      </Say>
      <Say x={204} y={118} tone="amber">
        average a buy, %, 30 days
      </Say>
      <Say x={204} y={130} tone="muted">
        daily lows; before fees
      </Say>
      <Say x={204} y={142} tone="muted">
        our recipe; overlapping days
      </Say>
    </>
  );
}

/** A made-up buy and a stop at the same price: a thin band of fees over the line, and a result under it */
function EntryStop() {
  const y = 66;
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <rect
        x="112"
        y={y - 14}
        width="184"
        height="14"
        rx="2"
        className={`${styles.body} ${styles.amber}`}
      />
      <Say x={204} y={y - 4} tone="white">
        fees
      </Say>
      <line x1="112" x2="296" y1={y} y2={y} className={styles.priceLine} />
      <line
        x1="112"
        x2="296"
        y1={y}
        y2={y}
        className={`${styles.stroke} ${styles.amber} ${styles.dashed}`}
      />
      <Say x={116} y={y - 20} tone="white" anchor="start">
        buy 100.00
      </Say>
      <Say x={238} y={y + 14} tone="amber" anchor="start">
        stop 100.00
      </Say>
      <PathArrow
        points={[
          [204, y + 8],
          [204, y + 34],
        ]}
        className={styles.muted}
      />
      <Say x={204} y={y + 50} tone="down">
        −1.00
      </Say>
      <Say x={204} y={y + 64} tone="muted">
        after both fees (5 coins)
      </Say>
      <Say x={204} y={146} tone="muted">
        price result 0.00; made-up SunCoin
      </Say>
    </>
  );
}

/** How you move a stop here: on Spot cancel the waiting sells and place new exits; on a perpetual drag the line and confirm */
function MoveStop() {
  return (
    <>
      <rect x="96" y="14" width="102" height="116" rx="8" className={styles.panel} />
      <rect x="210" y="14" width="102" height="116" rx="8" className={styles.panel} />
      <Say x={147} y={30} tone="white">
        On Spot
      </Say>
      <Say x={261} y={30} tone="white">
        On USDT Perpetual
      </Say>
      {(
        [
          [147, 42, '1  cancel the', 'waiting sells'],
          [147, 86, '2  place new', 'exits in Assets'],
          [261, 42, '1  drag the', 'stop line'],
          [261, 86, '2  confirm', 'the change'],
        ] as const
      ).map(([cx, top, line1, line2]) => (
        <g key={`${cx}${top}`}>
          <rect x={cx - 42} y={top} width="84" height="32" rx="6" className={styles.panel} />
          <Say x={cx} y={top + 14} tone="white">
            {line1}
          </Say>
          <Say x={cx} y={top + 26} tone="muted">
            {line2}
          </Say>
        </g>
      ))}
      <PathArrow
        points={[
          [147, 76],
          [147, 84],
        ]}
        className={styles.muted}
      />
      <PathArrow
        points={[
          [261, 76],
          [261, 84],
        ]}
        className={styles.muted}
      />
      <Say x={204} y={148} tone="amber">
        by hand: no trailing order here
      </Say>
    </>
  );
}

const RsiMarks = () => <RsiGauge marks />;

// ─── Lesson 68 (chapter 20, 2026-12-22): when price and the line disagree ───
// Drawn, no chart. The four small pictures are shapes, not data (price on top in white, the line under it in amber); the bars are
// drawn from our count of the RSI on Bitcoin, Solana and LINK (Bybit spot daily candles, closed days to 20 Dec 2026,
// the close ten days after the signal day against the signal day). Amber and white only.

const PeekDivergence = peek([
  { Icon: ChartLine, line1: 'Price', line2: 'vs line' },
  { Icon: ListChecks, line1: 'Four', line2: 'kinds' },
  { Icon: Ruler, line1: 'Pick the', line2: 'pair' },
  { Icon: Warning, line1: 'Not a', line2: 'forecast' },
]);

/** The four kinds of pair, in the order of the match question: price points and line points, the two marked ones at index 1 and 3 */
const DIVERGENCE_SHAPES: { price: [number, number][]; line: [number, number][] }[] = [
  // regular bearish: a higher high in price, a lower high in the line
  {
    price: [
      [6, 24],
      [26, 8],
      [46, 20],
      [76, 4],
      [98, 16],
    ],
    line: [
      [6, 56],
      [26, 40],
      [46, 52],
      [76, 46],
      [98, 54],
    ],
  },
  // regular bullish: a lower low in price, a higher low in the line
  {
    price: [
      [6, 6],
      [26, 24],
      [46, 12],
      [76, 28],
      [98, 14],
    ],
    line: [
      [6, 38],
      [26, 56],
      [46, 44],
      [76, 50],
      [98, 40],
    ],
  },
  // hidden bullish: a higher low in price, a lower low in the line
  {
    price: [
      [6, 6],
      [26, 26],
      [46, 12],
      [76, 18],
      [98, 8],
    ],
    line: [
      [6, 38],
      [26, 50],
      [46, 40],
      [76, 58],
      [98, 44],
    ],
  },
  // hidden bearish: a lower high in price, a higher high in the line
  {
    price: [
      [6, 22],
      [26, 6],
      [46, 20],
      [76, 12],
      [98, 24],
    ],
    line: [
      [6, 52],
      [26, 46],
      [46, 54],
      [76, 38],
      [98, 50],
    ],
  },
];

/** One pair of readings: the price over its line, the two points compared marked on both */
function DivergencePair({
  x,
  y,
  shape,
}: {
  x: number;
  y: number;
  shape: (typeof DIVERGENCE_SHAPES)[number];
}) {
  const path = (pts: [number, number][]) =>
    pts.map(([px, py], i) => `${i ? 'L' : 'M'}${x + px} ${y + py}`).join(' ');
  return (
    <g>
      <path d={path(shape.price)} className={`${styles.stroke} ${styles.white}`} />
      <path d={path(shape.line)} className={`${styles.stroke} ${styles.amber}`} />
      {[1, 3].map((i) => (
        <g key={i}>
          <circle
            cx={x + shape.price[i][0]}
            cy={y + shape.price[i][1]}
            r="3.5"
            className={`${styles.body} ${styles.white}`}
          />
          <circle
            cx={x + shape.line[i][0]}
            cy={y + shape.line[i][1]}
            r="3.5"
            className={`${styles.body} ${styles.amber}`}
          />
        </g>
      ))}
    </g>
  );
}

/** The first kind alone, drawn big: price makes a higher high while the line under it makes a lower one */
function DivergenceOne() {
  const shape = {
    price: DIVERGENCE_SHAPES[0].price.map(([px, py]) => [px * 1.7, py * 1.6] as [number, number]),
    line: DIVERGENCE_SHAPES[0].line.map(
      ([px, py]) => [px * 1.7, 18 + (py - 36) * 1.6 + 36] as [number, number]
    ),
  };
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <DivergencePair x={112} y={20} shape={shape} />
      <Say x={292} y={34} tone="white">
        price
      </Say>
      <Say x={292} y={120} tone="amber">
        the line
      </Say>
      <Say x={204} y={144} tone="muted">
        higher high, lower line
      </Say>
    </>
  );
}

/** The four kinds side by side: price on top in white, the line under it in amber, no names */
function DivergenceKinds() {
  const cells: [number, number][] = [
    [100, 14],
    [210, 14],
    [100, 78],
    [210, 78],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      {DIVERGENCE_SHAPES.map((shape, i) => (
        <DivergencePair key={i} x={cells[i][0]} y={cells[i][1]} shape={shape} />
      ))}
      <Say x={204} y={149} tone="muted">
        price on top, the line under it
      </Say>
    </>
  );
}

/** Our count on the RSI: the share that went the way each kind hints, against an ordinary day */
function CountBarsDivergence() {
  const base = 66;
  const k = 0.62;
  const groups: [number, string, string, number, string][] = [
    [128, 'regular', 'bullish', 32.6, '14 of 43'],
    [182, 'hidden', 'bullish', 50.0, '35 of 70'],
    [236, 'regular', 'bearish', 55.8, '29 of 52'],
    [290, 'hidden', 'bearish', 50.0, '31 of 62'],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <Say x={204} y={19} tone="muted">
        % higher (left), % lower (right)
      </Say>
      {groups.map(([cx, line1, line2, v, n]) => (
        <g key={`${line1}${line2}`}>
          <rect
            x={cx - 16}
            y={base - v * k}
            width="32"
            height={v * k}
            rx="2"
            className={`${styles.body} ${styles.amber}`}
          />
          <Say x={cx} y={base + 11} tone="muted">
            {line1}
          </Say>
          <Say x={cx} y={base + 22} tone="muted">
            {line2}
          </Say>
          <Say x={cx} y={base + 33} tone="white">
            {v.toFixed(1)}
          </Say>
          <Say x={cx} y={base + 44} tone="muted">
            {n}
          </Say>
        </g>
      ))}
      <line
        x1="106"
        x2="204"
        y1={base - 48.5 * k}
        y2={base - 48.5 * k}
        className={`${styles.stroke} ${styles.white} ${styles.dashed}`}
      />
      <line
        x1="214"
        x2="312"
        y1={base - 51.4 * k}
        y2={base - 51.4 * k}
        className={`${styles.stroke} ${styles.white} ${styles.dashed}`}
      />
      <Say x={155} y={base - 48.5 * k - 4} tone="white">
        any day 48.5
      </Say>
      <Say x={263} y={base - 51.4 * k - 4} tone="white">
        any day 51.4
      </Say>
      <Say x={204} y={124} tone="muted">
        RSI, three coins, ten days later
      </Say>
      <Say x={204} y={136} tone="muted">
        overlapping days
      </Say>
      <Say x={204} y={148} tone="amber">
        before fees; a tilt, not a test
      </Say>
    </>
  );
}

// ─── Lesson 69 (chapter 20, 2026-12-22): where a disagreement happens ───
// Drawn, no chart. `placeNotOdds` is made-up SunCoin and carries no number but the label "same"; `countBarsPlace`
// is drawn from our count of the RSI's regular bearish divergences on Bitcoin, Solana and LINK (Bybit spot daily
// candles, closed days to 20 Dec 2026, the close ten days after the signal day against the signal day).

const PeekDivergencePlaces = peek([
  { Icon: MagnifyingGlass, line1: 'A place', line2: 'to look' },
  { Icon: Stack, line1: 'Zones,', line2: 'shapes' },
  { Icon: Gauge, line1: 'A place', line2: 'is no odds' },
  { Icon: Warning, line1: 'Proves it', line2: 'wrong' },
]);

/** A zone with the wrong price above it, a reading under it, and equal odds at a zone and anywhere */
function PlaceNotOdds() {
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <line
        x1="108"
        x2="300"
        y1="26"
        y2="26"
        className={`${styles.stroke} ${styles.amber} ${styles.dashed}`}
      />
      <Say x={204} y={20} tone="amber">
        proves it wrong
      </Say>
      <rect x="108" y="36" width="192" height="26" rx="4" className={styles.panel} />
      <Say x={204} y={53} tone="white">
        zone
      </Say>
      <line
        x1="112"
        x2="228"
        y1="82"
        y2="82"
        className={`${styles.stroke} ${styles.muted} ${styles.guideLine}`}
      />
      <PathArrow
        points={[
          [228, 82],
          [260, 96],
        ]}
        className={styles.amber}
      />
      <Say x={284} y={90} tone="muted">
        line
      </Say>
      <Say x={204} y={108} tone="amber">
        odds: same
      </Say>
      <rect
        x="126"
        y="114"
        width="60"
        height="8"
        rx="2"
        className={`${styles.body} ${styles.white}`}
      />
      <rect
        x="222"
        y="114"
        width="60"
        height="8"
        rx="2"
        className={`${styles.body} ${styles.white}`}
      />
      <Say x={156} y={135} tone="muted">
        at a zone
      </Say>
      <Say x={252} y={135} tone="muted">
        anywhere
      </Say>
      <Say x={204} y={148} tone="muted">
        SunCoin, made up
      </Say>
    </>
  );
}

/** Our count near an old high: the share that closed lower ten days later, against an ordinary day */
function CountBarsPlace() {
  const base = 72;
  const k = 0.62;
  const groups: [number, string, string, number, string][] = [
    [132, 'near,', 'divergence', 42.9, '12 of 28'],
    [204, 'further,', 'divergence', 70.8, '17 of 24'],
    [276, 'near, plain', 'higher highs', 55.6, '30 of 54'],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="150" rx="10" className={styles.panel} />
      <Say x={204} y={19} tone="muted">
        % that closed lower
      </Say>
      {groups.map(([cx, line1, line2, v, n]) => (
        <g key={line1 + line2}>
          <rect
            x={cx - 18}
            y={base - v * k}
            width="36"
            height={v * k}
            rx="2"
            className={`${styles.body} ${styles.amber}`}
          />
          <Say x={cx} y={base + 11} tone="muted">
            {line1}
          </Say>
          <Say x={cx} y={base + 22} tone="muted">
            {line2}
          </Say>
          <Say x={cx} y={base + 33} tone="white">
            {v.toFixed(1)}
          </Say>
          <Say x={cx} y={base + 44} tone="muted">
            {n}
          </Say>
        </g>
      ))}
      <line
        x1="106"
        x2="312"
        y1={base - 51.4 * k}
        y2={base - 51.4 * k}
        className={`${styles.stroke} ${styles.white} ${styles.dashed}`}
      />
      <Say x={146} y={base - 51.4 * k - 4} tone="white">
        any day 51.4
      </Say>
      <Say x={204} y={128} tone="muted">
        RSI, three coins, ten days later
      </Say>
      <Say x={204} y={140} tone="muted">
        before fees; small sets
      </Say>
      <Say x={204} y={152} tone="amber">
        no sign a place helped
      </Say>
    </>
  );
}

// ─── Lesson 70 (chapter 20, 2026-12-22): stacking clues ───
// Drawn, no chart. `clueSources` is the five kinds of clue; `clueCount` the same five with the ones our count uses (three
// of them read one line); `countBarsStack` is drawn from our count of five bullish clues on Bitcoin, Solana and LINK
// (Bybit spot daily candles, closed days to 20 Dec 2026, the close ten days after the day against the day).

const PeekConfluence = peek([
  { Icon: Stack, line1: 'Stacked', line2: 'clues' },
  { Icon: Eye, line1: 'One', line2: 'opinion' },
  { Icon: ListChecks, line1: 'Count', line2: 'the clues' },
  { Icon: Prohibit, line1: 'No stack,', line2: 'no trade' },
]);

/** The five kinds of clue, each joined to one arrow toward a plan */
function ClueSources() {
  const kinds = ['a place', 'a shape', 'a candle', 'a line’s reading', 'a bigger clock'];
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      {kinds.map((name, i) => (
        <g key={name}>
          <rect x="100" y={16 + i * 23} width="112" height="19" rx="4" className={styles.panel} />
          <Say x={156} y={29 + i * 23} tone="white">
            {name}
          </Say>
          <line
            x1="212"
            x2="232"
            y1={25.5 + i * 23}
            y2={25.5 + i * 23}
            className={`${styles.stroke} ${styles.muted} ${styles.guideLine}`}
          />
        </g>
      ))}
      <line
        x1="232"
        x2="232"
        y1="25.5"
        y2="117.5"
        className={`${styles.stroke} ${styles.muted} ${styles.guideLine}`}
      />
      <PathArrow
        points={[
          [232, 71.5],
          [256, 71.5],
        ]}
        className={styles.amber}
      />
      <rect x="258" y="56" width="50" height="31" rx="4" className={styles.panel} />
      <Say x={283} y={75} tone="amber">
        plan
      </Say>
      <Say x={204} y={146} tone="muted">
        five kinds of clue
      </Say>
    </>
  );
}

/** The five kinds again, with the clues we count under their kind: three of them read one line */
function ClueCount() {
  const rows: [string, number, number, string[] | null][] = [
    ['a place', 12, 17, ['floor']],
    ['a candle', 33, 17, ['hammer']],
    ['a line’s reading', 54, 29, ['RSI, histogram,', 'divergence']],
    ['a shape', 87, 17, null],
    ['weekly chart', 108, 17, null],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      {rows.map(([name, y, h, chips]) => (
        <g key={name}>
          <rect
            x="100"
            y={y}
            width="102"
            height={h}
            rx="4"
            className={chips ? styles.panel : styles.eaten}
          />
          <Say x={151} y={y + h / 2 + 4} tone={chips ? 'white' : 'muted'}>
            {name}
          </Say>
          {chips ? (
            <>
              <rect x="212" y={y} width="96" height={h} rx="4" className={styles.panel} />
              {chips.map((chip, j) => (
                <Say
                  key={chip}
                  x={260}
                  y={chips.length === 1 ? y + h / 2 + 4 : y + 11 + j * 12}
                  tone="amber"
                >
                  {chip}
                </Say>
              ))}
            </>
          ) : (
            <Say x={260} y={y + h / 2 + 4} tone="muted">
              not counted
            </Say>
          )}
        </g>
      ))}
      <Say x={204} y={138} tone="muted">
        three of our five counted clues
      </Say>
      <Say x={204} y={150} tone="amber">
        come from one line
      </Say>
    </>
  );
}

/** Our count: the share that closed higher ten days later, by how many of the five clues showed */
function CountBarsStack() {
  const base = 62;
  const k = 0.62;
  const groups: [number, string, number, string, string][] = [
    [128, 'no clues', 48.9, '1,418 of', '2,901'],
    [182, '1 clue', 49.8, '766 of', '1,537'],
    [236, '2 clues', 45.5, '385 of', '846'],
    [290, '3 or more', 45.1, '83 of', '184'],
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      <Say x={204} y={16} tone="muted">
        % that closed higher
      </Say>
      {groups.map(([cx, label, v, n1, n2]) => (
        <g key={label}>
          <rect
            x={cx - 16}
            y={base - v * k}
            width="32"
            height={v * k}
            rx="2"
            className={`${styles.body} ${styles.amber}`}
          />
          <Say x={cx} y={base + 11} tone="muted">
            {label}
          </Say>
          <Say x={cx} y={base + 22} tone="white">
            {v.toFixed(1)}
          </Say>
          <Say x={cx} y={base + 33} tone="muted">
            {n1}
          </Say>
          <Say x={cx} y={base + 44} tone="muted">
            {n2}
          </Say>
        </g>
      ))}
      <line
        x1="106"
        x2="312"
        y1={base - 48.5 * k}
        y2={base - 48.5 * k}
        className={`${styles.stroke} ${styles.white} ${styles.dashed}`}
      />
      <Say x={204} y={base - 48.5 * k - 4} tone="white">
        any day 48.5
      </Say>
      <Say x={204} y={124} tone="muted">
        three coins, ten days later
      </Say>
      <Say x={204} y={136} tone="muted">
        before fees; our recipe
      </Say>
      <Say x={204} y={148} tone="amber">
        more clues, fewer days
      </Say>
    </>
  );
}

// ─── Lesson 71 (chapter 20, 2026-12-22): reading a whole chart ───
// Drawn, no chart. `readOrder` is the eight steps of the reading order, top to bottom, with one arrow beside them.

const PeekReadSetup = peek([
  { Icon: ListChecks, line1: 'Read in', line2: 'order' },
  { Icon: Compass, line1: 'Plan the', line2: 'entry' },
  { Icon: Target, line1: 'Stop and', line2: 'target' },
  { Icon: Gauge, line1: 'Worth', line2: 'the risk?' },
]);

/** The eight steps of the reading order, one under the other, with one arrow down beside them */
function ReadOrder() {
  const steps = [
    'weekly chart',
    'the place',
    'a shape',
    'line’s two points',
    'a candle',
    'trigger, order',
    'stop and room',
    'target and size',
  ];
  return (
    <>
      <rect x="92" y="8" width="224" height="146" rx="10" className={styles.panel} />
      {steps.map((name, i) => (
        <g key={name}>
          <rect x="100" y={12 + i * 17.5} width="132" height="15" rx="4" className={styles.panel} />
          <Say x={166} y={23.5 + i * 17.5} tone="white">
            {`${i + 1}. ${name}`}
          </Say>
        </g>
      ))}
      <PathArrow
        points={[
          [248, 16],
          [248, 142],
        ]}
        className={styles.amber}
      />
      <Say x={284} y={70} tone="amber">
        one fixed
      </Say>
      <Say x={284} y={83} tone="amber">
        order
      </Say>
    </>
  );
}

// ─── Lesson 72 (chapter 21, 2026-12-22): what sits behind a price ───
// Drawn, no chart data. Made-up BrightCoin and PlumCoin carry no number; `factNote` is the note the card asks for.

const PeekBehindPrice = peek([
  { Icon: ChartLine, line1: 'Price', line2: 'and thing' },
  { Icon: ListChecks, line1: 'Four', line2: 'questions' },
  { Icon: MagnifyingGlass, line1: 'Where', line2: 'to look' },
  { Icon: Prohibit, line1: 'Not', line2: 'a signal' },
]);

/** Two made-up coins with the same rising line: one has a team, an app and a plan under it, one only a logo */
function PriceAndThing() {
  const line = 'M0 50 L24 42 L46 28 L68 20 L90 8';
  return (
    <>
      {[100, 210].map((x, i) => (
        <g key={x}>
          <Say x={x + 49} y={17} tone="white">
            {i === 0 ? 'BrightCoin' : 'PlumCoin'}
          </Say>
          <rect x={x} y="24" width="98" height="62" rx="8" className={styles.panel} />
          <g className={styles.up} transform={`translate(${x + 4} 30)`}>
            <path d={line} className={styles.stroke} />
          </g>
        </g>
      ))}
      {[
        [100, 'team'],
        [134, 'app'],
        [168, 'plan'],
      ].map(([x, name]) => (
        <g key={name}>
          <rect x={Number(x)} y="94" width="30" height="17" rx="4" className={styles.panel} />
          <Say x={Number(x) + 15} y={106} tone="amber">
            {String(name)}
          </Say>
        </g>
      ))}
      <circle cx="259" cy="103" r="10" className={styles.tokenRing} />
      <Say x={259} y={130} tone="muted">
        a logo only
      </Say>
      <Say x={204} y={150} tone="muted">
        both made up
      </Say>
    </>
  );
}

/** A candle chart (the price's past) beside a fact sheet with three ticks */
function ChartVsFacts() {
  const rows = ['what it does', 'how many exist', 'who uses it'];
  return (
    <>
      <rect x="98" y="20" width="86" height="92" rx="8" className={styles.panel} />
      <Candles
        bars={fromCloses([10, 11, 10.4, 12, 13, 12.2, 14, 13.2, 15])}
        x={106}
        y={30}
        width={70}
        height={72}
      />
      <Say x={141} y={130} tone="muted">
        the price’s past
      </Say>
      <rect x="198" y="20" width="116" height="92" rx="8" className={styles.panel} />
      {rows.map((name, i) => {
        const y = 44 + i * 25;
        return (
          <g key={name}>
            <path
              d={`M210 ${y} L214 ${y + 4} L221 ${y - 5}`}
              className={`${styles.stroke} ${styles.white}`}
            />
            <Say x={230} y={y + 4} tone="white" anchor="start">
              {name}
            </Say>
          </g>
        );
      })}
      <Say x={256} y={130} tone="muted">
        the coin’s facts
      </Say>
    </>
  );
}

/** Four numbered tiles: the four questions to ask about any coin */
function BehindQuestions() {
  const tiles: [number, number, string, string][] = [
    [100, 20, 'What does', 'it do?'],
    [210, 20, 'How many', 'exist?'],
    [100, 82, 'When do locked', 'coins open?'],
    [210, 82, 'Who really', 'uses it?'],
  ];
  return (
    <>
      {tiles.map(([x, y, l1, l2], i) => (
        <g key={l1}>
          <rect x={x} y={y} width="104" height="54" rx="8" className={styles.panel} />
          <circle cx={x + 14} cy={y + 14} r="8" className={styles.badge} />
          <text x={x + 14} y={y + 18} textAnchor="middle" className={styles.badgeText}>
            {i + 1}
          </text>
          <Say x={x + 52} y={y + 34} tone="white">
            {l1}
          </Say>
          <Say x={x + 52} y={y + 47} tone="white">
            {l2}
          </Say>
        </g>
      ))}
    </>
  );
}

/** Three rungs: the project's own pages first, a post repeating them, a rumour; a date stamp under them */
function SourceLadder() {
  const rungs = ['docs, code, the chain', 'a post repeating it', 'a rumour'];
  return (
    <>
      <line x1="94" x2="94" y1="16" y2="112" className={`${styles.stroke} ${styles.muted}`} />
      {rungs.map((name, i) => (
        <g key={name}>
          <rect x="100" y={14 + i * 34} width="140" height="26" rx="6" className={styles.panel} />
          <Say x={170} y={31 + i * 34} tone={i === 0 ? 'white' : 'muted'}>
            {name}
          </Say>
        </g>
      ))}
      <Say x={248} y={31} tone="amber" anchor="start">
        start here
      </Say>
      <rect
        x="100"
        y="124"
        width="210"
        height="22"
        rx="6"
        className={`${styles.stroke} ${styles.amber} ${styles.dashed}`}
      />
      <Say x={205} y={139} tone="amber">
        read on: write the date
      </Say>
    </>
  );
}

/** What a fact can say (two ticks) and what it cannot (two crosses) */
function CanCannot() {
  const can = ['what the coin is', 'what changes slowly'];
  const cannot = ['tomorrow’s price', 'buy or sell'];
  return (
    <>
      <rect x="100" y="10" width="212" height="64" rx="8" className={styles.panel} />
      <Say x={112} y={25} tone="muted" anchor="start">
        a fact can say
      </Say>
      {can.map((name, i) => {
        const y = 42 + i * 18;
        return (
          <g key={name}>
            <path
              d={`M114 ${y} L118 ${y + 4} L125 ${y - 5}`}
              className={`${styles.stroke} ${styles.white}`}
            />
            <Say x={136} y={y + 4} tone="white" anchor="start">
              {name}
            </Say>
          </g>
        );
      })}
      <rect x="100" y="84" width="212" height="64" rx="8" className={styles.panel} />
      <Say x={112} y={99} tone="muted" anchor="start">
        a fact cannot say
      </Say>
      {cannot.map((name, i) => {
        const y = 116 + i * 18;
        return (
          <g key={name}>
            <path
              d={`M115 ${y - 4} L124 ${y + 4} M124 ${y - 4} L115 ${y + 4}`}
              className={`${styles.stroke} ${styles.muted}`}
            />
            <Say x={136} y={y + 4} tone="muted" anchor="start">
              {name}
            </Say>
          </g>
        );
      })}
    </>
  );
}

/** The note to write: the fact, the date, where, and what would change my mind */
function FactNote() {
  const rows: [string, 'white' | 'amber'][] = [
    ['1. the fact', 'white'],
    ['2. the date you read it', 'white'],
    ['3. where you read it', 'white'],
    ['and: what would change my mind', 'amber'],
  ];
  return (
    <>
      <rect x="96" y="8" width="220" height="146" rx="10" className={styles.panel} />
      {rows.map(([name, tone], i) => (
        <g key={name}>
          <rect x="106" y={18 + i * 33} width="200" height="25" rx="5" className={styles.panel} />
          <Say x={116} y={34 + i * 33} tone={tone} anchor="start">
            {name}
          </Say>
        </g>
      ))}
    </>
  );
}

// ─── Lesson 73 (chapter 21, 2026-12-22): how many coins exist ───
// Drawn, no chart data. MintCoin, OakCoin and SunCoin are made up; every figure is the card's own (Bitcoin's 210,000-block steps).

const PeekSupply = peek([
  { Icon: Coins, line1: 'Max and', line2: 'out now' },
  { Icon: Hammer, line1: 'Coins', line2: 'made new' },
  { Icon: Fire, line1: 'Coins', line2: 'destroyed' },
  { Icon: Ruler, line1: 'Size of', line2: 'a coin' },
]);

/** Two made-up price tags, a question mark between them: the price alone does not say which coin is bigger */
function PriceTags() {
  const tags: [number, string, string][] = [
    [100, 'MintCoin', '1.00 USDT'],
    [222, 'OakCoin', '100.00 USDT'],
  ];
  return (
    <>
      {tags.map(([x, name, price]) => (
        <g key={name}>
          <Say x={x + 47} y={34} tone="muted">
            bigger?
          </Say>
          <rect x={x} y="44" width="94" height="54" rx="8" className={styles.panel} />
          <circle cx={x + 12} cy="56" r="3" className={styles.badge} />
          <Say x={x + 47} y={72} tone="white">
            {name}
          </Say>
          <Say x={x + 47} y={88} tone="amber">
            {price}
          </Say>
        </g>
      ))}
      <text x="208" y="76" textAnchor="middle" className={`${styles.bigNumber} ${styles.amber}`}>
        ?
      </text>
      <Say x={208} y={130} tone="muted">
        both made up
      </Say>
    </>
  );
}

/** Three bars, longest on top: the most that can ever exist, the coins made so far, the coins out now */
function ThreeCounts() {
  const bars: [number, string, string][] = [
    [216, 'max supply', 'the most that can ever exist'],
    [173, 'total supply', 'made so far − destroyed'],
    [130, 'circulating supply', 'out now'],
  ];
  return (
    <>
      {bars.map(([w, name, what], i) => (
        <g key={name}>
          <rect x="96" y={10 + i * 48} width={w} height="40" rx="8" className={styles.panel} />
          <Say x={108} y={28 + i * 48} tone={i === 2 ? 'amber' : 'white'} anchor="start">
            {name}
          </Say>
          <Say x={108} y={43 + i * 48} tone="muted" anchor="start">
            {what}
          </Say>
        </g>
      ))}
    </>
  );
}

/** Five coins and where each one's supply rule is written, with the date it was read */
function SupplyRules() {
  const rows: [string, string][] = [
    ['Bitcoin · its code', 'halves every 210,000 blocks'],
    ['Avalanche · its FAQ', '720 million cap'],
    ['XRP · xrpl.org', '100 billion at the start'],
    ['Ethereum · ethereum.org', 'no maximum stated on its page'],
    ['Dogecoin · its code', '10,000 new coins a block'],
  ];
  return (
    <>
      {rows.map(([name, rule], i) => (
        <g key={name}>
          <rect x="94" y={4 + i * 28} width="222" height="26" rx="6" className={styles.panel} />
          <Say x={102} y={15 + i * 28} tone="white" anchor="start">
            {name}
          </Say>
          <Say x={102} y={26 + i * 28} tone="muted" anchor="start">
            {rule}
          </Say>
        </g>
      ))}
      <Say x={205} y={153} tone="muted">
        read 22 December 2026
      </Say>
    </>
  );
}

/** A ledger and two arrows into one box: new coins and fees both pay the keepers */
function NewCoinsFlow() {
  return (
    <>
      <Notebook weight={DUO} x={100} y={44} size={44} className={styles.white} />
      <Say x={122} y={104} tone="muted">
        ledger
      </Say>
      <Say x={190} y={42} tone="amber">
        new coins
      </Say>
      <PathArrow
        points={[
          [152, 54],
          [226, 68],
        ]}
        className={styles.amber}
      />
      <PathArrow
        points={[
          [152, 98],
          [226, 84],
        ]}
        className={styles.muted}
      />
      <Say x={190} y={120} tone="muted">
        fees
      </Say>
      <rect x="232" y="54" width="80" height="44" rx="8" className={styles.panel} />
      <Say x={272} y={80} tone="white">
        keepers
      </Say>
    </>
  );
}

/** Bitcoin's new coins in each step of 210,000 blocks (millions), halving each time, with the coins out in all */
function SupplyCurve() {
  const base = 84;
  const k = 5;
  const steps: [number, string, string][] = [
    [10.5, '10.5', 'to 2012'],
    [5.25, '5.25', 'to 2016'],
    [2.625, '2.625', 'to 2020'],
    [1.3125, '1.3125', 'to 2024'],
    [0.65625, '', 'next'],
  ];
  return (
    <>
      <Say x={206} y={14} tone="muted">
        new coins in each step, millions
      </Say>
      {steps.map(([v, value, until], i) => {
        const cx = 118 + i * 44;
        const last = i === steps.length - 1;
        return (
          <g key={value}>
            {last ? (
              <rect
                x={cx - 15}
                y={base - Math.max(v * k, 3)}
                width="30"
                height={Math.max(v * k, 3)}
                rx="2"
                className={`${styles.stroke} ${styles.amber} ${styles.dashed}`}
              />
            ) : (
              <rect
                x={cx - 15}
                y={base - v * k}
                width="30"
                height={v * k}
                rx="2"
                className={`${styles.body} ${styles.amber}`}
              />
            )}
            <Say x={cx} y={96} tone="white">
              {value}
            </Say>
            <Say x={cx} y={108} tone="muted">
              {until}
            </Say>
          </g>
        );
      })}
      <Say x={206} y={126} tone="muted">
        out in all, millions:
      </Say>
      <Say x={206} y={138} tone="white">
        10.5, 15.75, 18.375, 19.6875
      </Say>
      <Say x={206} y={153} tone="muted">
        210,000 blocks, about four years
      </Say>
    </>
  );
}

/** A coin dropping into a flame, with the two ways the lesson names fees destroyed */
function BurnRule() {
  return (
    <>
      <Coins weight={DUO} x={118} y={20} size={40} className={styles.white} />
      <PathArrow
        points={[
          [138, 66],
          [138, 86],
        ]}
        className={styles.muted}
      />
      <Fire weight={DUO} x={114} y={92} size={48} className={styles.amber} />
      <Say x={190} y={52} tone="white" anchor="start">
        Ethereum: a base fee
      </Say>
      <Say x={190} y={118} tone="white" anchor="start">
        XRP, Avalanche: fees
      </Say>
    </>
  );
}

/** Two numbers that moved: Bitcoin's reward at the 2024 halving, and new ETH at the Merge */
function OldNumbers() {
  return (
    <>
      <rect x="96" y="6" width="220" height="66" rx="8" className={styles.panel} />
      <Say x={206} y={24} tone="muted">
        Bitcoin’s reward a block
      </Say>
      <Say x={206} y={44} tone="white">
        6.25 before 20 April 2024
      </Say>
      <Say x={206} y={62} tone="amber">
        3.125 since
      </Say>
      <rect x="96" y="78" width="220" height="66" rx="8" className={styles.panel} />
      <Say x={206} y={96} tone="muted">
        New ether a day
      </Say>
      <Say x={206} y={116} tone="white">
        the Merge, September 2022
      </Say>
      <Say x={206} y={134} tone="amber">
        down about 88%
      </Say>
      <Say x={206} y={156} tone="muted">
        read the date on every page
      </Say>
    </>
  );
}

/** Two made-up coins, price times coins out: the cheap coin is the bigger, and Bitcoin's size as text only */
function CapSizes() {
  return (
    <>
      <Say x={100} y={16} tone="white" anchor="start">
        MintCoin: 1.00 × 5,000 million
      </Say>
      <rect
        x="100"
        y="22"
        width="200"
        height="14"
        rx="3"
        className={`${styles.body} ${styles.amber}`}
      />
      <Say x={100} y={50} tone="white" anchor="start">
        = 5,000 million
      </Say>
      <Say x={100} y={72} tone="white" anchor="start">
        OakCoin: 100.00 × 20 million
      </Say>
      <rect
        x="100"
        y="78"
        width="80"
        height="14"
        rx="3"
        className={`${styles.body} ${styles.amber}`}
      />
      <Say x={100} y={106} tone="white" anchor="start">
        = 2,000 million
      </Say>
      <Say x={100} y={128} tone="muted" anchor="start">
        Bitcoin at the 20 December close:
      </Say>
      <Say x={100} y={142} tone="white" anchor="start">
        about 934.85 billion USDT
      </Say>
      <Say x={100} y={156} tone="muted" anchor="start">
        MintCoin and OakCoin are made up
      </Say>
    </>
  );
}

/** One bar for SunCoin: half its coins out, half not out yet */
function HalfOut() {
  return (
    <>
      <Say x={204} y={22} tone="white">
        SunCoin: 2.00 USDT
      </Say>
      <line x1="96" x2="312" y1="44" y2="44" className={`${styles.stroke} ${styles.muted}`} />
      <Say x={204} y={38} tone="muted">
        1,000 million will ever exist
      </Say>
      <rect
        x="96"
        y="54"
        width="108"
        height="24"
        rx="4"
        className={`${styles.body} ${styles.amber}`}
      />
      <rect
        x="204"
        y="54"
        width="108"
        height="24"
        rx="4"
        className={`${styles.stroke} ${styles.amber} ${styles.dashed}`}
      />
      <Say x={150} y={96} tone="white">
        500 million
      </Say>
      <Say x={150} y={108} tone="muted">
        out
      </Say>
      <Say x={258} y={96} tone="white">
        500 million
      </Say>
      <Say x={258} y={108} tone="muted">
        not out yet
      </Say>
    </>
  );
}

// ─── Lesson 74 (chapter 21, 2026-12-22): locked coins and the day they open ───
// Drawn, no chart data. SunCoin is made up. Arbitrum's split is the Foundation docs' (read 22 December 2026) and the
// closes are Bybit's spot daily closes (UTC), 12 to 25 March 2024. Green and red are not used.

const PeekUnlocks = peek([
  { Icon: Lock, line1: 'Locked', line2: 'coins' },
  { Icon: CalendarBlank, line1: 'Cliff', line2: 'and months' },
  { Icon: Ruler, line1: 'Size', line2: 'vs out' },
  { Icon: Prohibit, line1: 'Not', line2: 'a signal' },
]);

/** A calendar with one day circled and an arrow to it from an unsourced post */
function UnlockCalendar() {
  const cells = Array.from({ length: 21 }, (_, i) => i);
  const circled = 11;
  const at = (i: number): [number, number] => [112 + (i % 7) * 14, 46 + Math.floor(i / 7) * 16];
  const [cx, cy] = at(circled);
  return (
    <>
      <rect x="100" y="28" width="104" height="66" rx="8" className={styles.panel} />
      {cells.map((i) => {
        const [x, y] = at(i);
        return i === circled ? null : (
          <circle key={i} cx={x} cy={y} r="3" className={`${styles.body} ${styles.muted}`} />
        );
      })}
      <circle cx={cx} cy={cy} r="9" className={`${styles.stroke} ${styles.amber}`} />
      <PathArrow
        points={[
          [226, 62],
          [cx + 12, cy],
        ]}
        className={styles.amber}
      />
      <rect x="228" y="30" width="86" height="54" rx="8" className={styles.panel} />
      <Say x={271} y={50} tone="white">
        100 million
      </Say>
      <Say x={271} y={64} tone="white">
        SunCoin unlock
      </Say>
      <Say x={271} y={78} tone="white">
        on Friday!
      </Say>
      <Say x={271} y={102} tone="amber">
        no source
      </Say>
      <Say x={205} y={140} tone="muted">
        SunCoin is made up
      </Say>
    </>
  );
}

/** 36 months in three rows of 12: a year of nothing, then 24 pieces, the first and the last ringed */
function VestingGrid() {
  const rows: [number, string][] = [
    [30, 'year 1: 12 months, nothing opens'],
    [64, 'year 2: month 13 is the first piece'],
    [98, 'year 3: month 36 is the last piece'],
  ];
  return (
    <>
      {rows.map(([y, name], r) => (
        <g key={name}>
          <Say x={100} y={y - 5} tone={r === 0 ? 'muted' : 'white'} anchor="start">
            {name}
          </Say>
          {Array.from({ length: 12 }, (_, c) => {
            const x = 100 + c * 18;
            const ringed = (r === 1 && c === 0) || (r === 2 && c === 11);
            return r === 0 ? (
              <rect
                key={c}
                x={x}
                y={y}
                width="14"
                height="16"
                rx="3"
                className={`${styles.stroke} ${styles.muted} ${styles.dashed}`}
              />
            ) : (
              <g key={c}>
                <rect
                  x={x}
                  y={y}
                  width="14"
                  height="16"
                  rx="3"
                  className={`${styles.body} ${styles.amber}`}
                />
                {ringed ? (
                  <rect
                    x={x - 2}
                    y={y - 2}
                    width="18"
                    height="20"
                    rx="4"
                    className={`${styles.stroke} ${styles.white}`}
                  />
                ) : null}
              </g>
            );
          })}
        </g>
      ))}
      <Say x={208} y={140} tone="muted">
        one piece at each month’s end
      </Say>
    </>
  );
}

/** SunCoin's 1,000 million coins in four groups: 40, 24, 20 and 16 percent, named under the bar */
function SplitBar() {
  const parts: [number, string, 'amber' | 'cool' | 'panel'][] = [
    [40, '40%', 'amber'],
    [24, '24%', 'cool'],
    [20, '20%', 'amber'],
    [16, '16%', 'panel'],
  ];
  let x = 96;
  return (
    <>
      <Say x={204} y={20} tone="muted">
        SunCoin: 1,000 million coins
      </Say>
      {parts.map(([pct, name, fill]) => {
        const w = (pct / 100) * 216 - 2;
        const x0 = x;
        x += (pct / 100) * 216;
        const fillClass =
          fill === 'amber' ? styles.amberFill : fill === 'cool' ? styles.coolFill : styles.panel;
        return (
          <g key={name}>
            <rect x={x0} y="32" width={w} height="40" rx="3" className={fillClass} />
            <text
              x={x0 + w / 2}
              y="56"
              textAnchor="middle"
              className={fill === 'amber' ? styles.tagText : styles.badgeText}
            >
              {name}
            </text>
          </g>
        );
      })}
      <Say x={100} y={96} tone="white" anchor="start">
        40% community · 24% team
      </Say>
      <Say x={100} y={112} tone="white" anchor="start">
        20% early backers · 16% project fund
      </Say>
      <Say x={204} y={140} tone="muted">
        SunCoin is made up
      </Say>
    </>
  );
}

/** Arbitrum's 10 billion starting coins by group (docs, read 22 Dec 2026); striped = on a vesting lock */
function ArbSplit() {
  const parts: [number, string, boolean][] = [
    [35.28, 'vote-run fund (DAO) 35.28%', false],
    [26.94, 'team, contributors, advisors 26.94%', true],
    [17.53, 'investors 17.53%', true],
    [11.62, 'users, given free 11.62%', false],
    [7.5, 'Arbitrum Foundation 7.5%', true],
    [1.13, 'other DAOs, free 1.13%', false],
  ];
  const id = `arb-split-stripes-${useId().replace(/:/g, '')}`;
  let x = 96;
  const spans = parts.map(([pct]) => {
    const x0 = x;
    x += (pct / 100) * 216;
    return [x0, (pct / 100) * 216] as const;
  });
  return (
    <>
      <defs>
        <pattern id={id} width="6" height="6" patternUnits="userSpaceOnUse">
          <line x1="0" y1="6" x2="6" y2="0" className={styles.hatchLine} />
        </pattern>
      </defs>
      {parts.map(([, name, locked], i) => (
        <g key={name}>
          <rect
            x={spans[i][0]}
            y="12"
            width={Math.max(spans[i][1] - 1, 1)}
            height="24"
            className={locked ? styles.coolFill : styles.amberFill}
          />
          {locked ? (
            <rect
              x={spans[i][0]}
              y="12"
              width={Math.max(spans[i][1] - 1, 1)}
              height="24"
              fill={`url(#${id})`}
            />
          ) : null}
          <rect
            x="98"
            y={46 + i * 12}
            width="8"
            height="8"
            className={locked ? styles.coolFill : styles.amberFill}
          />
          {locked ? (
            <rect x="98" y={46 + i * 12} width="8" height="8" fill={`url(#${id})`} />
          ) : null}
          <Say x={112} y={54 + i * 12} tone="white" anchor="start">
            {name}
          </Say>
        </g>
      ))}
      <Say x={204} y={128} tone="muted">
        Arbitrum docs, read 22 Dec 2026
      </Say>
      <Say x={204} y={140} tone="muted">
        striped: on a vesting lock
      </Say>
      <Say x={204} y={152} tone="muted">
        not a coin you can trade here
      </Say>
    </>
  );
}

/** The same 100 million piece beside two coins' coins already out: 20% of the first, 2.5% of the second */
function UnlockSize() {
  const rows: [number, string, number, string][] = [
    [26, '500 million out', 32, '+ 100 million = 20% of 500 million'],
    [88, '4,000 million out', 4, '+ 100 million = 2.5% of 4,000 million'],
  ];
  return (
    <>
      {rows.map(([y, head, piece, foot]) => (
        <g key={head}>
          <Say x={100} y={y - 4} tone="muted" anchor="start">
            {head}
          </Say>
          <rect x="100" y={y} width="160" height="22" rx="3" className={styles.panel} />
          <rect
            x="260"
            y={y}
            width={piece}
            height="22"
            className={`${styles.body} ${styles.amber}`}
          />
          <Say x={100} y={y + 38} tone="white" anchor="start">
            {foot}
          </Say>
        </g>
      ))}
      <Say x={205} y={150} tone="muted">
        each long bar is the coins already out
      </Say>
    </>
  );
}

// Arbitrum's spot daily closes in USDT (Bybit v5 kline, UTC), 12 to 25 March 2024
const ARB_CLOSES = [
  2.017, 2.116, 2.016, 1.889, 1.757, 1.737, 1.623, 1.625, 1.746, 1.684, 1.604, 1.596, 1.671, 1.724,
];
const arbX = (i: number) => 106 + i * (196 / 13);
const arbY = (v: number) => 18 + (2.116 - v) * 120;

/** The line, its dots and the dashed day the first unlock starts (16 March, the fifth close) */
function ArbLine() {
  const pts = ARB_CLOSES.map((v, i) => [arbX(i), arbY(v)] as const);
  return (
    <>
      <line
        x1={arbX(4)}
        x2={arbX(4)}
        y1="20"
        y2="92"
        className={`${styles.stroke} ${styles.amber} ${styles.dashed}`}
      />
      <polyline
        points={pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')}
        className={`${styles.stroke} ${styles.white}`}
      />
      {pts.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="2.5" className={`${styles.body} ${styles.white}`} />
      ))}
      <Say x={176} y={12} tone="amber" anchor="start">
        16 Mar: first unlock starts
      </Say>
    </>
  );
}

/** Three numbered dots on the closes the card's sums use: 12, 13 and 16 March */
function UnlockDay() {
  const notes: [number, number, number, string][] = [
    [1, arbX(0), arbY(ARB_CLOSES[0]) + 13, '1: 12 Mar close 2.017'],
    [2, arbX(1), arbY(ARB_CLOSES[1]) - 10, '2: 13 Mar close 2.116'],
    [3, arbX(4), arbY(ARB_CLOSES[4]) + 13, '3: 16 Mar close 1.757'],
  ];
  return (
    <>
      <ArbLine />
      {notes.map(([n, x, y, line], i) => (
        <g key={n}>
          <circle cx={x} cy={y} r="6" className={styles.badge} />
          <text x={x} y={y + 4} textAnchor="middle" className={styles.badgeText}>
            {n}
          </text>
          <Say x={100} y={106 + i * 12} tone="white" anchor="start">
            {line}
          </Say>
        </g>
      ))}
      <Say x={204} y={142} tone="muted">
        Bybit spot daily closes, UTC
      </Say>
      <Say x={204} y={153} tone="muted">
        not a coin you can trade here
      </Say>
    </>
  );
}

/** The same closes with the three falls the card quotes, each against its start day */
function UnlockAfter() {
  return (
    <>
      <ArbLine />
      <Say x={arbX(3) - 18} y={60} tone="white">
        −10.7%
      </Say>
      <Say x={arbX(6)} y={94} tone="white">
        −7.6%
      </Say>
      <Say x={arbX(13) - 14} y={56} tone="white">
        −1.9%
      </Say>
      <Say x={100} y={110} tone="white" anchor="start">
        15 Mar: against the 13 Mar close
      </Say>
      <Say x={100} y={122} tone="white" anchor="start">
        18 and 25 Mar: against the 16 Mar close
      </Say>
      <Say x={204} y={142} tone="muted">
        Bybit spot daily closes, UTC
      </Say>
      <Say x={204} y={153} tone="muted">
        not a coin you can trade here
      </Say>
    </>
  );
}

// ─── Lesson 75 (chapter 21, 2026-12-22): is anyone using it? ───
// Drawn, no chart data. AppCoin and SunCoin are made up. `sixBlocks` is Bitcoin blocks 981,087 to 981,092 (mempool.space and
// blockstream.info, read 21 December 2026): the counts are each block's transaction count, reward transaction included.

const PeekRealUse = peek([
  { Icon: Receipt, line1: 'Counting', line2: 'use' },
  { Icon: UsersThree, line1: 'One', line2: 'person ?' },
  { Icon: Megaphone, line1: 'Story', line2: 'or count' },
  { Icon: Note, line1: 'One page', line2: 'of facts' },
]);

/** A made-up coin's banner with a big number, a question mark and no date, link or source */
function UsersBanner() {
  return (
    <>
      <rect x="100" y="14" width="212" height="58" rx="8" className={styles.panel} />
      <Say x={170} y={38} tone="white">
        1,000,000 users!
      </Say>
      <Say x={170} y={58} tone="muted">
        no date, link or source
      </Say>
      <circle cx="278" cy="43" r="18" className={styles.tokenRing} />
      <Question weight={DUO} x={266} y={31} size={24} className={styles.amber} />
      <Say x={206} y={102} tone="white">
        people? phones? payments? clicks?
      </Say>
      <Say x={206} y={122} tone="muted">
        what was counted?
      </Say>
      <Say x={206} y={150} tone="muted">
        AppCoin is made up
      </Say>
    </>
  );
}

/** Three bars of made-up heights: transactions, fees paid and active addresses */
function UsageBars() {
  const bars: [number, number, string, string][] = [
    [130, 70, 'Transactions', ''],
    [206, 36, 'Fees paid', ''],
    [282, 52, 'Active', 'addresses'],
  ];
  return (
    <>
      <line x1="96" x2="316" y1="104" y2="104" className={`${styles.stroke} ${styles.muted}`} />
      {bars.map(([cx, h, a, b]) => (
        <g key={a}>
          <rect
            x={cx - 20}
            y={104 - h}
            width="40"
            height={h}
            rx="3"
            className={`${styles.body} ${styles.amber}`}
          />
          <Say x={cx} y={120} tone="white">
            {a}
          </Say>
          {b ? (
            <Say x={cx} y={132} tone="white">
              {b}
            </Say>
          ) : null}
        </g>
      ))}
      <Say x={206} y={152} tone="muted">
        made-up heights
      </Say>
    </>
  );
}

// Bitcoin blocks 981,087 to 981,092: transactions in each (mempool.space and blockstream.info, 21 December 2026)
const BLOCK_TXS = [4434, 3885, 3074, 8262, 4401, 3892];

/** Six real blocks as bars of their transaction counts, the most and the fewest marked */
function SixBlocks() {
  const most = BLOCK_TXS.indexOf(Math.max(...BLOCK_TXS));
  const fewest = BLOCK_TXS.indexOf(Math.min(...BLOCK_TXS));
  return (
    <>
      {BLOCK_TXS.map((n, i) => {
        const h = (n / 8262) * 44;
        const cx = 114 + i * 38;
        return (
          <g key={i}>
            <rect
              x={cx - 15}
              y={80 - h}
              width="30"
              height={h}
              rx="3"
              className={`${styles.body} ${styles.amber}`}
            />
            <Say x={cx} y={76 - h} tone="white">
              {n.toLocaleString('en-US')}
            </Say>
            {i === most || i === fewest ? (
              <Say x={cx} y={64 - h} tone="amber">
                {i === most ? 'most' : 'fewest'}
              </Say>
            ) : null}
          </g>
        );
      })}
      <line x1="96" x2="316" y1="80" y2="80" className={`${styles.stroke} ${styles.muted}`} />
      <Say x={206} y={97} tone="white">
        blocks 981,087 to 981,092, 21 Dec 2026
      </Say>
      <Say x={206} y={111} tone="white">
        27,948 transactions · 0.10558 BTC fees
      </Say>
      <Say x={206} y={130} tone="muted">
        16:22 to 17:18 UTC · mempool.space
      </Say>
      <Say x={206} y={143} tone="muted">
        counts include each miner’s payout
      </Say>
    </>
  );
}

/** One person with three addresses, and one address with three people behind it */
function AddressVsPerson() {
  const slot = (x: number, y: number, key: string) => (
    <rect key={key} x={x} y={y} width="22" height="12" rx="3" className={styles.panel} />
  );
  return (
    <>
      <User weight={DUO} x={112} y={42} size={30} className={styles.white} />
      {[28, 46, 64].map((y) => (
        <g key={y}>
          <PathArrow
            points={[
              [148, 57],
              [170, y + 6],
            ]}
            className={styles.muted}
          />
          {slot(174, y, `a${y}`)}
        </g>
      ))}
      <Say x={146} y={102} tone="white">
        one person,
      </Say>
      <Say x={146} y={114} tone="white">
        many addresses
      </Say>
      {[28, 46, 64].map((y) => (
        <g key={y}>
          <User weight={DUO} x={236} y={y - 6} size={20} className={styles.white} />
          <PathArrow
            points={[
              [262, y + 4],
              [284, 57],
            ]}
            className={styles.muted}
          />
        </g>
      ))}
      {slot(286, 51, 'shared')}
      <Say x={262} y={102} tone="white">
        one address,
      </Say>
      <Say x={262} y={114} tone="white">
        many people
      </Say>
      <Say x={206} y={146} tone="amber">
        addresses are not people
      </Say>
    </>
  );
}

/** A speech bubble beside a tally with a source line: a story against a count */
function StoryOrCount() {
  return (
    <>
      <rect x="100" y="16" width="100" height="56" rx="10" className={styles.panel} />
      <path d="M124 72 L116 86 L140 72 Z" className={styles.panel} />
      <Say x={150} y={40} tone="white">
        “partnered with
      </Say>
      <Say x={150} y={54} tone="white">
        a big company”
      </Say>
      <Say x={150} y={108} tone="muted">
        a story
      </Say>
      <rect x="212" y="16" width="100" height="56" rx="8" className={styles.panel} />
      {[0, 1, 2, 3].map((i) => (
        <line
          key={i}
          x1={230 + i * 14}
          x2={230 + i * 14}
          y1="28"
          y2="50"
          className={`${styles.stroke} ${styles.white}`}
        />
      ))}
      <Say x={262} y={64} tone="amber">
        source · date
      </Say>
      <Say x={262} y={108} tone="muted">
        a count
      </Say>
      <Say x={206} y={146} tone="muted">
        could a stranger redo it?
      </Say>
    </>
  );
}

/** A one-page fact sheet: five lines, each with a date and a source, the last the change-my-mind line */
function FactSheet() {
  const rows: [string, 'white' | 'amber'][] = [
    ['what it does', 'white'],
    ['coins out, and the most', 'white'],
    ['when locked coins open', 'white'],
    ['how it is used: one count', 'white'],
    ['what would change my mind', 'amber'],
  ];
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={106} y={24} tone="muted" anchor="start">
        each line: a date and a source
      </Say>
      {rows.map(([name, tone], i) => (
        <g key={name}>
          <rect x="106" y={34 + i * 24} width="200" height="20" rx="4" className={styles.panel} />
          <Say x={114} y={48 + i * 24} tone={tone} anchor="start">
            {name}
          </Say>
        </g>
      ))}
    </>
  );
}

// ─── Lesson 76 (chapter 22, 2026-12-22): what anyone can look up ───
// Drawn, no chart data. RiverCoin and the post are made up; the explorer page's values are made up (0.3000 + 0.1990 + 0.0010 =
// 0.5000). Neutral colours only: a flow in or out is not a gain or a loss, so green and red stay out.

const PeekPublicLedger = peek([
  { Icon: Cube, line1: 'On-chain', line2: 'data' },
  { Icon: MagnifyingGlass, line1: 'Block', line2: 'explorer' },
  { Icon: Bank, line1: 'Coins on', line2: 'exchanges' },
  { Icon: ListChecks, line1: 'A made-up', line2: 'count' },
]);

/** A made-up post about coins landing on an exchange, and three friends' answers */
function FlowPost() {
  const answers: [number, string][] = [
    [128, 'Sell now'],
    [206, 'Short it'],
    [284, 'Ignore it'],
  ];
  return (
    <>
      <rect x="96" y="8" width="220" height="68" rx="10" className={styles.panel} />
      <Say x={106} y={24} tone="muted" anchor="start">
        made-up post
      </Say>
      <Say x={206} y={44} tone="white">
        7,500 coins just landed
      </Say>
      <Say x={206} y={60} tone="white">
        on an exchange. Dump coming?
      </Say>
      {answers.map(([cx, say]) => (
        <g key={say}>
          <rect x={cx - 34} y="92" width="68" height="26" rx="9" className={styles.panel} />
          <Say x={cx} y={109} tone="amber">
            {say}
          </Say>
        </g>
      ))}
      <Say x={206} y={142} tone="muted">
        three friends answer at once
      </Say>
    </>
  );
}

/** One made-up payment as an explorer page shows it: what it spends, what it pays, the fee, the block's time stamp */
function ExplorerPage() {
  const rows: [string, 'white' | 'amber'][] = [
    ['Spends: 0.5000 (earlier payment)', 'white'],
    ['Pays: 0.3000 to address A', 'white'],
    ['Pays: 0.1990 to address B', 'white'],
    ['Fee: 0.0010', 'amber'],
    ['Block time stamp: 14:02 UTC', 'white'],
  ];
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={106} y={22} tone="muted" anchor="start">
        Payment (made up)
      </Say>
      {rows.map(([row, tone], i) => (
        <Say key={row} x={106} y={44 + i * 18} tone={tone} anchor="start">
          {row}
        </Say>
      ))}
      <Say x={206} y={140} tone="muted">
        made-up values; a real explorer
      </Say>
      <Say x={206} y={152} tone="muted">
        shows the same kinds of fields
      </Say>
    </>
  );
}

// RiverCoin's ten made-up days of net flow, in coins: a plus is a net inflow, a minus a net outflow. The nine small days add up to 75
const FLOW_DAYS = [40, -30, 60, -20, 50, -35, 25, -300, 30, -45];

/** Ten made-up days of net flow: bars above a zero line for inflow, below it for outflow, one long bar down */
function FlowBars() {
  const zero = 66;
  const k = 0.16;
  const big = FLOW_DAYS.indexOf(Math.min(...FLOW_DAYS));
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={22} tone="muted">
        RiverCoin, made up: daily net flow
      </Say>
      <line x1="106" x2="306" y1={zero} y2={zero} className={`${styles.stroke} ${styles.muted}`} />
      {FLOW_DAYS.map((v, i) => {
        const h = Math.abs(v) * k;
        const cx = 120 + i * 20;
        return (
          <rect
            key={i}
            x={cx - 7}
            y={v >= 0 ? zero - h : zero}
            width="14"
            height={h}
            rx="2"
            className={`${styles.body} ${i === big ? styles.amber : styles.white}`}
          />
        );
      })}
      <Say x={120 + big * 20} y={zero + Math.abs(FLOW_DAYS[big]) * k + 12} tone="amber">
        −300
      </Say>
      <Say x={120} y={138} tone="muted">
        day 1
      </Say>
      <Say x={300} y={138} tone="muted">
        day 10
      </Say>
      <Say x={206} y={151} tone="muted">
        above the line in, below it out
      </Say>
    </>
  );
}

/** One long bar for a made-up coin's 4,000 coins, 600 of them at labelled exchange addresses */
function ExchangeShare() {
  const left = 108;
  const width = 192;
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={28} tone="muted">
        RiverCoin, made up: 4,000 coins
      </Say>
      <rect
        x={left}
        y="44"
        width={width}
        height="26"
        rx="3"
        className={`${styles.body} ${styles.muted}`}
      />
      <rect
        x={left}
        y="44"
        width={(600 / 4000) * width}
        height="26"
        rx="3"
        className={`${styles.body} ${styles.amber}`}
      />
      <Say x={left} y={92} tone="amber" anchor="start">
        600 at labelled exchange addresses
      </Say>
      <Say x={left} y={108} tone="white" anchor="start">
        3,400 elsewhere
      </Say>
      <Say x={206} y={140} tone="white">
        600 ÷ 4,000 = 15%
      </Say>
    </>
  );
}

/** RiverCoin's made-up count: the share of stretches with a higher price 30 days later, after a fall and after a rise in the balance */
function CountBarsFlow() {
  const base = 96;
  const k = 0.7;
  const groups: [number, string, number, number][] = [
    [146, 'first 20', 60, 50],
    [206, 'next 20', 40, 60],
    [266, 'all 40', 50, 55],
  ];
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={22} tone="muted">
        higher 30 days later
      </Say>
      {groups.map(([cx, name, fall, rise]) => (
        <g key={name}>
          {[fall, rise].map((v, i) => (
            <g key={i}>
              <rect
                x={cx - 24 + i * 26}
                y={base - v * k}
                width="20"
                height={v * k}
                rx="2"
                className={`${styles.body} ${i === 0 ? styles.amber : styles.white}`}
              />
              <Say x={cx - 14 + i * 26} y={base - v * k - 4} tone="white">
                {`${v}%`}
              </Say>
            </g>
          ))}
          <Say x={cx} y={110} tone="muted">
            {name}
          </Say>
        </g>
      ))}
      <Say x={206} y={124} tone="amber">
        amber: after exchanges held fewer
      </Say>
      <Say x={206} y={137} tone="white">
        white: after they held more
      </Say>
      <Say x={206} y={151} tone="muted">
        RiverCoin, made up · 40 stretches
      </Say>
    </>
  );
}

// ─── Lesson 77 (chapter 22, 2026-12-22): what holders paid ───
// Drawn, no chart data. PineCoin is made up (piles of 100 coins at 8.00, 12.00 and 20.00; 15.00 today: 800 + 1,200 + 2,000 = 4,000
// and 300 × 15.00 = 4,500). The rulers are exact: NUPL = 1 − 1 ÷ MVRV. Neutral colours only: a coin under water is not a candle
// that closed lower, so green and red stay out.

const PeekHolderCosts = peek([
  { Icon: Receipt, line1: 'Realized', line2: 'cap' },
  { Icon: Gauge, line1: 'MVRV', line2: 'and NUPL' },
  { Icon: Clock, line1: 'Long-term', line2: 'holders' },
  { Icon: ListChecks, line1: 'Our', line2: 'count' },
]);

/** Three books with stickers of 8.00, 12.00 and 20.00 and a tag of 15.00 today: the 20.00 book is under water */
function StickerBooks() {
  const books: [number, string, boolean][] = [
    [140, '8.00', false],
    [206, '12.00', false],
    [272, '20.00', true],
  ];
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={22} tone="muted">
        PineCoin, made up: sticker on each book
      </Say>
      {books.map(([cx, price, under]) => (
        <g key={price}>
          <rect
            x={cx - 24}
            y="34"
            width="48"
            height="56"
            rx="4"
            className={`${styles.body} ${under ? styles.amber : styles.muted}`}
          />
          <Say x={cx} y={66} tone="white">
            {price}
          </Say>
          <Say x={cx} y={106} tone={under ? 'amber' : 'muted'}>
            {under ? 'under water' : 'ahead'}
          </Say>
        </g>
      ))}
      <Say x={206} y={132} tone="white">
        tag today: 15.00
      </Say>
      <Say x={206} y={148} tone="muted">
        sticker 20.00 is above today’s price
      </Say>
    </>
  );
}

/** Two bars: every coin at today's price (market cap), each coin at its sticker (realized cap) */
function RealizedCap() {
  const left = 108;
  const k = 192 / 4500;
  const rows: [number, string, number, string, 'white' | 'amber'][] = [
    [32, 'market cap 4,500.00', 4500, 'every coin at 15.00', 'white'],
    [86, 'realized cap 4,000.00', 4000, 'each coin at its sticker', 'amber'],
  ];
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={22} tone="muted">
        PineCoin, made up
      </Say>
      {rows.map(([y, name, v, note, tone]) => (
        <g key={name}>
          <rect
            x={left}
            y={y}
            width={v * k}
            height="22"
            rx="3"
            className={`${styles.body} ${tone === 'amber' ? styles.amber : styles.muted}`}
          />
          <Say x={left} y={y + 35} tone={tone} anchor="start">
            {name}
          </Say>
          <Say x={left} y={y + 46} tone="muted" anchor="start">
            {note}
          </Say>
        </g>
      ))}
      <Say x={206} y={150} tone="white">
        4,500.00 ÷ 4,000.00 = 1.125
      </Say>
    </>
  );
}

/** A made-up line across a dashed mark at 1.0: above it coins are worth more than their stickers, under it less */
function MvrvLine() {
  const ys = [92, 70, 52, 40, 56, 84, 108, 96, 74];
  const points = ys.map((y, i) => `${116 + i * 22},${y}`).join(' ');
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={22} tone="muted">
        MVRV over time
      </Say>
      <line
        x1="106"
        x2="306"
        y1="80"
        y2="80"
        className={`${styles.stroke} ${styles.muted} ${styles.dashed}`}
      />
      <Say x={288} y={94} tone="muted" anchor="start">
        1.0
      </Say>
      <polyline points={points} fill="none" className={`${styles.stroke} ${styles.amber}`} />
      <Say x={206} y={126} tone="white">
        above 1.0: worth more than the stickers
      </Say>
      <Say x={206} y={140} tone="white">
        under 1.0: worth less
      </Say>
      <Say x={206} y={152} tone="muted">
        made-up values
      </Say>
    </>
  );
}

/** Two scales side by side: MVRV 0.5, 1, 1.5, 2 over NUPL −1, 0, 0.33, 0.5 (NUPL = 1 − 1 ÷ MVRV) */
function NuplLine() {
  const cols: [number, string, string][] = [
    [160, '0.5', '−1'],
    [200, '1', '0'],
    [240, '1.5', '0.33'],
    [280, '2', '0.5'],
  ];
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={22} tone="muted">
        one reading, two scales
      </Say>
      <Say x={106} y={48} tone="muted" anchor="start">
        MVRV
      </Say>
      <Say x={106} y={104} tone="muted" anchor="start">
        NUPL
      </Say>
      {cols.map(([cx, mvrv, nupl]) => (
        <g key={mvrv}>
          <Say x={cx} y={48} tone="white">
            {mvrv}
          </Say>
          <line
            x1={cx}
            x2={cx}
            y1="58"
            y2="90"
            className={`${styles.stroke} ${styles.muted} ${styles.dashed}`}
          />
          <Say x={cx} y={104} tone="amber">
            {nupl}
          </Say>
        </g>
      ))}
      <Say x={206} y={130} tone="white">
        NUPL = 1 − 1 ÷ MVRV
      </Say>
      <Say x={206} y={148} tone="muted">
        an MVRV of 1 is a NUPL of 0
      </Say>
    </>
  );
}

/** Two rows of coins: recent buyers, with a sticker near today's price, and older holders, far under it */
function TwoGroups() {
  const rows: [number, string, string, 'white' | 'amber'][] = [
    [50, 'recent buyers: sticker 14.00', 'close to the price', 'amber'],
    [104, 'older holders: sticker 8.00', 'far under the price', 'white'],
  ];
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={22} tone="muted">
        PineCoin, made up: 15.00 today
      </Say>
      {rows.map(([y, name, note, tone]) => (
        <g key={name}>
          <Say x={106} y={y - 6} tone={tone} anchor="start">
            {name}
          </Say>
          {[0, 1, 2, 3, 4].map((i) => (
            <circle
              key={i}
              cx={122 + i * 28}
              cy={y + 10}
              r="9"
              className={`${styles.body} ${tone === 'amber' ? styles.amber : styles.muted}`}
            />
          ))}
          <Say x={106} y={y + 34} tone="muted" anchor="start">
            {note}
          </Say>
        </g>
      ))}
    </>
  );
}

// PineCoin's five made-up stretches under 1: [days, higher after 90 days]. 40 + 150 + 100 + 10 + 200 = 500 days; 40 + 90 + 90 + 10 + 100 = 330 = 66%
const STRETCHES: [number, number][] = [
  [40, 40],
  [150, 90],
  [100, 90],
  [10, 10],
  [200, 100],
];

/** Five made-up stretches: the share higher 90 days later in each, against all days at 60% */
function StretchBars() {
  const base = 96;
  const k = 0.6;
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={20} tone="muted">
        higher 90 days later
      </Say>
      {STRETCHES.map(([days, higher], i) => {
        const v = Math.round((higher / days) * 100);
        const cx = 146 + i * 38;
        return (
          <g key={i}>
            <rect
              x={cx - 12}
              y={base - v * k}
              width="24"
              height={v * k}
              rx="2"
              className={`${styles.body} ${styles.white}`}
            />
            <Say x={cx} y={Math.min(base - v * k - 4, base - 60 * k - 4)} tone="white">
              {`${v}%`}
            </Say>
            <Say x={cx} y={108} tone="muted">
              {String(i + 1)}
            </Say>
            <Say x={cx} y={120} tone="muted">
              {String(days)}
            </Say>
          </g>
        );
      })}
      <line
        x1="106"
        x2="306"
        y1={base - 60 * k}
        y2={base - 60 * k}
        className={`${styles.stroke} ${styles.amber} ${styles.dashed}`}
      />
      <Say x={106} y={120} tone="muted" anchor="start">
        days
      </Say>
      <Say x={206} y={136} tone="amber">
        dashed: all days 60%
      </Say>
      <Say x={206} y={151} tone="muted">
        PineCoin, made up · 500 days under 1
      </Say>
    </>
  );
}

// ─── Lesson 78 (chapter 22, 2026-12-22): coins, profit and value locked ───
// Drawn, no chart data. SunCoin is made up (three coins 6.00 to 9.00, 14.00 to 11.00 and 5.00 to 5.00; a till of 37.00 over 38.00).
// The one real pair is DefiLlama's all-chains total, 3 and 5 December 2026 (66.10 and 57.25 billion dollars, read 2026-12-22). Green
// and red mark only the coins that gained and lost, with the words beside them; a falling total of dollars is amber.

const PeekCoinProfit = peek([
  { Icon: Gauge, line1: 'SOPR', line2: 'and 1.0' },
  { Icon: MagnifyingGlass, line1: 'Thin', line2: 'readings' },
  { Icon: Vault, line1: 'Value', line2: 'locked' },
  { Icon: Note, line1: 'A clue,', line2: 'not a call' },
]);

/** Three coins, each with the price it last moved at and its value today: one ahead, one behind, one level */
function ThreeCoins() {
  const coins: [number, string, string, string, 'up' | 'down' | 'muted', string][] = [
    [140, 'A', '6.00', '9.00', 'up', 'up'],
    [206, 'B', '14.00', '11.00', 'down', 'down'],
    [272, 'C', '5.00', '5.00', 'muted', 'level'],
  ];
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={20} tone="muted">
        SunCoin, made up
      </Say>
      {coins.map(([cx, name, sticker, today, tone, word]) => (
        <g key={name}>
          <Say x={cx} y={38} tone="white">
            {`coin ${name}`}
          </Say>
          <Say x={cx} y={52} tone="muted">
            sticker
          </Say>
          <Say x={cx} y={64} tone="white">
            {sticker}
          </Say>
          {tone === 'muted' ? (
            <line
              x1={cx - 10}
              x2={cx + 10}
              y1="86"
              y2="86"
              className={`${styles.stroke} ${styles.muted}`}
            />
          ) : (
            <PathArrow
              points={
                tone === 'up'
                  ? [
                      [cx, 98],
                      [cx, 74],
                    ]
                  : [
                      [cx, 74],
                      [cx, 98],
                    ]
              }
              className={styles[tone]}
            />
          )}
          <Say x={cx} y={114} tone="muted">
            today
          </Say>
          <Say x={cx} y={126} tone="white">
            {today}
          </Say>
          <Say x={cx} y={144} tone={tone}>
            {word}
          </Say>
        </g>
      ))}
    </>
  );
}

/** A shop till: what the coins were spent for over what they were worth before, 37.00 ÷ 38.00 = 0.97 */
function SoprTill() {
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={20} tone="muted">
        SunCoin, made up
      </Say>
      <Say x={176} y={40} tone="muted">
        spent for
      </Say>
      <Say x={176} y={55} tone="white">
        12.00 + 15.00 + 10.00
      </Say>
      <Say x={176} y={69} tone="white">
        = 37.00
      </Say>
      <line x1="112" x2="240" y1="80" y2="80" className={`${styles.stroke} ${styles.muted}`} />
      <Say x={176} y={96} tone="muted">
        worth before
      </Say>
      <Say x={176} y={111} tone="white">
        10.00 + 20.00 + 8.00
      </Say>
      <Say x={176} y={125} tone="white">
        = 38.00
      </Say>
      <Say x={282} y={76} tone="muted">
        ratio
      </Say>
      <Say x={282} y={92} tone="amber">
        0.97
      </Say>
      <Say x={206} y={148} tone="muted">
        37.00 ÷ 38.00
      </Say>
    </>
  );
}

/** A made-up wavy line across a dashed mark at 1.0: above it the coins that moved sold for more than their last price */
function SoprLine() {
  const ys = [70, 52, 42, 60, 94, 112, 98, 70, 50];
  const points = ys.map((y, i) => `${116 + i * 22},${y}`).join(' ');
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={20} tone="muted">
        Made-up line, to show the 1.0 mark
      </Say>
      <line
        x1="106"
        x2="306"
        y1="80"
        y2="80"
        className={`${styles.stroke} ${styles.muted} ${styles.dashed}`}
      />
      <Say x={288} y={94} tone="muted" anchor="start">
        1.0
      </Say>
      <polyline points={points} fill="none" className={`${styles.stroke} ${styles.amber}`} />
      <Say x={206} y={134} tone="white">
        above 1: more than the last price
      </Say>
      <Say x={206} y={149} tone="white">
        below 1: less
      </Say>
    </>
  );
}

/** Your own ratio: sold price over paid price, 45.00 ÷ 50.00 = 0.90 */
function OwnRatio() {
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={20} tone="muted">
        Made up
      </Say>
      <rect x="156" y="34" width="100" height="24" rx="12" className={styles.plate} />
      <Say x={206} y={50} tone="white">
        Sold 45.00
      </Say>
      <line x1="146" x2="266" y1="72" y2="72" className={`${styles.stroke} ${styles.muted}`} />
      <rect x="156" y="86" width="100" height="24" rx="12" className={styles.plate} />
      <Say x={206} y={102} tone="white">
        Paid 50.00
      </Say>
      <Say x={206} y={136} tone="amber">
        ratio 0.90
      </Say>
    </>
  );
}

/** A busy day (many coins, near 1.00) beside a quiet one (three coins and one old coin, 1.56) */
function ThinReading() {
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={20} tone="muted">
        SunCoin, made up
      </Say>
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <rect
          key={i}
          x={110 + i * 12}
          y={86 - (i % 2 ? 22 : 26)}
          width="8"
          height={i % 2 ? 22 : 26}
          rx="1"
          className={`${styles.body} ${styles.muted}`}
        />
      ))}
      {[0, 1, 2].map((i) => (
        <rect
          key={i}
          x={224 + i * 12}
          y="64"
          width="8"
          height="22"
          rx="1"
          className={`${styles.body} ${styles.muted}`}
        />
      ))}
      <rect
        x="260"
        y="36"
        width="8"
        height="50"
        rx="1"
        className={`${styles.body} ${styles.amber}`}
      />
      <line x1="106" x2="306" y1="86" y2="86" className={`${styles.stroke} ${styles.muted}`} />
      <Say x={154} y={102} tone="white">
        busy day
      </Say>
      <Say x={154} y={116} tone="muted">
        many coins
      </Say>
      <Say x={154} y={130} tone="white">
        near 1.00
      </Say>
      <Say x={256} y={102} tone="white">
        quiet day
      </Say>
      <Say x={256} y={116} tone="muted">
        3 coins + 1 old
      </Say>
      <Say x={256} y={130} tone="amber">
        1.56
      </Say>
    </>
  );
}

/** Four made-up readings in a column with no arrow: MVRV and NUPL are one reading on two scales */
function ChainRead() {
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={20} tone="muted">
        SunCoin, made up
      </Say>
      <Say x={152} y={46} tone="white">
        MVRV 0.90
      </Say>
      <Say x={262} y={46} tone="white">
        NUPL −0.111
      </Say>
      <path
        d="M122 56 L122 62 L292 62 L292 56"
        fill="none"
        className={`${styles.stroke} ${styles.amber}`}
      />
      <Say x={206} y={78} tone="amber">
        one reading, two scales
      </Say>
      <Say x={206} y={104} tone="white">
        on exchanges: 8%
      </Say>
      <Say x={206} y={122} tone="white">
        net flow: up and down
      </Say>
      <Say x={206} y={146} tone="muted">
        a clue each, none says what comes next
      </Say>
    </>
  );
}

// DefiLlama all-chains total value locked (https://api.llama.fi/v2/historicalChainTvl, read 2026-12-22): 3 Dec 66,102,770,914, 5 Dec 57,245,959,880
const TVL_BARS: [number, number][] = [
  [66.1, 54],
  [57.25, 46.8],
];

/** Left: DefiLlama's real all-chains total on 3 and 5 December 2026; right: 1,000 made-up coins at 10.00 and at 8.00 */
function TvlBars() {
  const base = 96;
  const bars: [number, number, string, string, string][] = [
    [120, TVL_BARS[0][1], '3 Dec', '66.10 bn', 'amber'],
    [170, TVL_BARS[1][1], '5 Dec', '57.25 bn', 'amber'],
    [226, 54, 'at 10.00', '10,000.00', 'muted'],
    [288, 43.2, 'at 8.00', '8,000.00', 'muted'],
  ];
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={145} y={19} tone="white">
        DefiLlama
      </Say>
      <Say x={145} y={31} tone="muted">
        all chains, real
      </Say>
      <Say x={257} y={19} tone="white">
        SunCoin, made up
      </Say>
      <Say x={257} y={31} tone="muted">
        1,000 coins
      </Say>
      {bars.map(([cx, h, label, value, tone]) => (
        <g key={label}>
          <rect
            x={cx - 14}
            y={base - h}
            width="28"
            height={h}
            rx="2"
            className={`${styles.body} ${tone === 'amber' ? styles.amber : styles.muted}`}
          />
          <Say x={cx} y={108} tone="muted">
            {label}
          </Say>
          <Say x={cx} y={120} tone="white">
            {value}
          </Say>
        </g>
      ))}
      <Say x={145} y={140} tone="amber">
        down 13.4%
      </Say>
      <Say x={257} y={140} tone="amber">
        down 20%
      </Say>
    </>
  );
}

// ─── Lesson 79 (chapter 23, 2026-12-22): what memory forgets ───
// Drawn, no chart data. Zoe's twelve SunCoin results are made up, after fees: wins 96.00, 18.50 and 22.00, nine losses
// (21.00, 14.50, 18.00, 12.00, 25.50, 16.00, 19.50, 13.00, 20.50). Green and red mark only a win and a loss, with words beside them.

const PeekWhyJournal = peek([
  { Icon: Notebook, line1: 'Record or', line2: 'memory' },
  { Icon: Receipt, line1: 'What you', line2: 'have' },
  { Icon: ArrowsClockwise, line1: 'Change', line2: 'one thing' },
  { Icon: ChartPieSlice, line1: 'Small', line2: 'sample' },
]);

/** Twelve results as chips: wins above a line (the tall one is +96.00), losses below it, drawn to one scale */
function TwelveTrades() {
  // In the order Zoe took them; a win is drawn up, a loss down, 0.5 a unit
  const results = [-21, -14.5, 96, -18, -12, -25.5, 18.5, -16, -19.5, -13, 22, -20.5];
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={20} tone="muted">
        SunCoin, made up, after fees
      </Say>
      {results.map((r, i) => {
        const h = Math.abs(r) * 0.5;
        return (
          <rect
            key={i}
            x={110 + i * 16}
            y={r > 0 ? 88 - h : 88}
            width="12"
            height={h}
            rx="1"
            className={`${styles.body} ${r > 0 ? styles.up : styles.down}`}
          />
        );
      })}
      <line x1="106" x2="306" y1="88" y2="88" className={`${styles.stroke} ${styles.muted}`} />
      <Say x={174} y={40} tone="up">
        +96.00
      </Say>
      <Say x={206} y={122} tone="up">
        3 wins
      </Say>
      <Say x={206} y={138} tone="down">
        9 losses
      </Say>
    </>
  );
}

/** A balance: the feeling says up, the list says 23.50 down */
function MemoryScale() {
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={20} tone="muted">
        Zoe’s month, made up
      </Say>
      <line x1="206" x2="206" y1="38" y2="116" className={`${styles.stroke} ${styles.muted}`} />
      <line x1="170" x2="242" y1="116" y2="116" className={`${styles.stroke} ${styles.muted}`} />
      <line x1="136" x2="276" y1="52" y2="64" className={`${styles.stroke} ${styles.amber}`} />
      <rect x="116" y="56" width="76" height="30" rx="8" className={styles.plate} />
      <Say x={154} y={70} tone="white">
        feeling
      </Say>
      <Say x={154} y={82} tone="white">
        “I’m up”
      </Say>
      <rect x="226" y="68" width="76" height="30" rx="8" className={styles.plate} />
      <Say x={264} y={82} tone="white">
        list
      </Say>
      <Say x={264} y={94} tone="down">
        23.50 down
      </Say>
      <Say x={206} y={138} tone="amber">
        add up every line
      </Say>
    </>
  );
}

/** A note written at the time: the reason before the click, a line after the close, a typo may be fixed, a reason may not */
function LineAtTheTime() {
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={20} tone="muted">
        Made up
      </Say>
      <circle cx="120" cy="46" r="9" className={styles.badge} />
      <text x="120" y="50" textAnchor="middle" className={styles.badgeText}>
        1
      </text>
      <Say x={138} y={50} tone="white" anchor="start">
        before the click: my reason
      </Say>
      <circle cx="120" cy="80" r="9" className={styles.badge} />
      <text x="120" y="84" textAnchor="middle" className={styles.badgeText}>
        2
      </text>
      <Say x={138} y={84} tone="white" anchor="start">
        after the close: what I did
      </Say>
      <line x1="108" x2="304" y1="104" y2="104" className={`${styles.dashed} ${styles.muted}`} />
      <Say x={206} y={124} tone="up">
        fix a typo: yes
      </Say>
      <Say x={206} y={142} tone="down">
        never change a reason
      </Say>
    </>
  );
}

/** Where each thing lives in the app: the Journal tab, Closed P&L and Balance History */
function JournalMap() {
  const rows: [string, string][] = [
    ['Journal tab · newest 200', 'your lines and the app’s'],
    ['Closed P&L · newest 100', 'closed trades'],
    ['Balance History', 'balance before, after a close'],
  ];
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      {rows.map(([name, holds], i) => (
        <g key={name}>
          <rect x="108" y={16 + i * 46} width="196" height="38" rx="8" className={styles.plate} />
          <Say x={118} y={32 + i * 46} tone="amber" anchor="start">
            {name}
          </Say>
          <Say x={118} y={46 + i * 46} tone="white" anchor="start">
            {holds}
          </Say>
        </g>
      ))}
    </>
  );
}

/** The loop in four steps, with the arrow from the last back to the first */
function LoopFour() {
  const nodes: [number, number, string][] = [
    [150, 40, '1 trade + write'],
    [262, 40, '2 read'],
    [262, 112, '3 change one'],
    [150, 112, '4 trade again'],
  ];
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      {nodes.map(([cx, cy, label]) => (
        <g key={label}>
          <rect x={cx - 46} y={cy - 14} width="92" height="28" rx="14" className={styles.plate} />
          <Say x={cx} y={cy + 4} tone="white">
            {label}
          </Say>
        </g>
      ))}
      <PathArrow
        points={[
          [198, 40],
          [214, 40],
        ]}
        className={styles.amber}
      />
      <PathArrow
        points={[
          [262, 56],
          [262, 94],
        ]}
        className={styles.amber}
      />
      <PathArrow
        points={[
          [214, 112],
          [198, 112],
        ]}
        className={styles.amber}
      />
      <PathArrow
        points={[
          [150, 96],
          [150, 56],
        ]}
        className={styles.amber}
      />
      <Say x={206} y={78} tone="muted">
        the loop
      </Say>
      <Say x={206} y={146} tone="amber">
        read it back, or it is a diary
      </Say>
    </>
  );
}

// ─── Lesson 80 (chapter 23, 2026-12-22): what to write down ───
// Drawn, no chart data. Every figure is made up (SunCoin): in at 8.20, stop 8.00, target 8.60, 100 coins, a loss accepted of 20.00,
// sold by hand at 8.06 for -15.61 after fees (the engine's spot rule: the buy fee comes off the coins). No green or red: a yes is
// white and a no is amber, so the colours keep their meaning of a win and a loss.

const PeekWhatToWrite = peek([
  { Icon: Notebook, line1: 'The parts', line2: 'of a line' },
  { Icon: User, line1: 'App or', line2: 'you' },
  { Icon: ListChecks, line1: 'Five', line2: 'answers' },
  { Icon: Ticket, line1: 'Tags to', line2: 'count' },
]);

/** Two notes about one trade: a short one, and a longer one with every part */
function EntryCard() {
  const rows = [
    'B · SunCoin, 14:00 UTC, made up',
    'Why in: a break over 8.15',
    'In 8.20, stop 8.00, target 8.60',
    '100 coins, I accept 20.00',
    'Why out: worry, sold at 8.06',
    'Result: −15.61 after fees',
    'Felt: rushed',
    'Plan kept: 4 yes, exit no',
  ];
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <rect x="104" y="12" width="204" height="24" rx="6" className={styles.plate} />
      <Say x={112} y={28} anchor="start">
        A · Bought SunCoin, lost 15.61.
      </Say>
      <rect x="104" y="42" width="204" height="108" rx="6" className={styles.plate} />
      {rows.map((row, i) => (
        <Say key={row} x={112} y={56 + i * 13} anchor="start" tone={i === 0 ? 'amber' : 'white'}>
          {row}
        </Say>
      ))}
    </>
  );
}

/** What the app writes and what only you write: two columns */
function AppVsYou() {
  const app = ['fills', 'stops, targets', 'closes, P&L pill'];
  const you = ['your reason', 'your feeling', 'your plan check'];
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={158} y={26} tone="amber">
        The app writes
      </Say>
      <Say x={254} y={26} tone="amber">
        Only you write
      </Say>
      <line x1="206" x2="206" y1="36" y2="144" className={`${styles.stroke} ${styles.muted}`} />
      {app.map((t, i) => (
        <g key={t}>
          <rect x="106" y={40 + i * 36} width="96" height="28" rx="8" className={styles.plate} />
          <Say x={154} y={58 + i * 36}>
            {t}
          </Say>
        </g>
      ))}
      {you.map((t, i) => (
        <g key={t}>
          <rect x="212" y={40 + i * 36} width="96" height="28" rx="8" className={styles.plate} />
          <Say x={260} y={58 + i * 36}>
            {t}
          </Say>
        </g>
      ))}
    </>
  );
}

/** Five rows after a close, each a yes or a no: three yes, then target and exit no (the card's SunCoin trade) */
function PlanCheck() {
  const rows: [string, boolean][] = [
    ['Entry', true],
    ['Stop', true],
    ['Size', true],
    ['Target', false],
    ['Exit', false],
  ];
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={22} tone="muted">
        five answers, made up
      </Say>
      {rows.map(([label, yes], i) => (
        <g key={label}>
          <rect x="112" y={32 + i * 24} width="188" height="20" rx="6" className={styles.plate} />
          <Say x={122} y={46 + i * 24} anchor="start">
            {label}
          </Say>
          <Say x={288} y={46 + i * 24} tone={yes ? 'white' : 'amber'}>
            {yes ? 'yes' : 'no'}
          </Say>
        </g>
      ))}
    </>
  );
}

/** One journal line, ending in three word chips */
function TagStrip() {
  const tags: [number, number, string][] = [
    [112, 62, 'SunCoin'],
    [180, 50, 'break'],
    [236, 56, '14 UTC'],
  ];
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={24} tone="muted">
        one line, made up
      </Say>
      <rect x="106" y="40" width="200" height="28" rx="6" className={styles.plate} />
      <Say x={114} y={58} anchor="start">
        Bought over 8.15, calm
      </Say>
      {tags.map(([x, w, label]) => (
        <g key={label}>
          <rect x={x} y="80" width={w} height="20" rx="10" className={styles.amberFill} />
          <text x={x + w / 2} y="94" textAnchor="middle" className={styles.tagText}>
            {label}
          </text>
        </g>
      ))}
      <Say x={206} y={126} tone="amber">
        the coin · the setup · the hour
      </Say>
    </>
  );
}

/** Six lines with every other one missing: the wins written down, the losses left out */
function HalfJournal() {
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const written = i % 2 === 0;
        return written ? (
          <g key={i}>
            <rect x="112" y={14 + i * 20} width="188" height="16" rx="5" className={styles.plate} />
            <Say x={122} y={26 + i * 20} anchor="start">
              a win, written down
            </Say>
          </g>
        ) : (
          <g key={i}>
            <rect
              x="112"
              y={14 + i * 20}
              width="188"
              height="16"
              rx="5"
              className={`${styles.stroke} ${styles.muted} ${styles.dashed}`}
            />
            <Say x={122} y={26 + i * 20} anchor="start" tone="muted">
              a loss, left out
            </Say>
          </g>
        );
      })}
      <Say x={206} y={148} tone="amber">
        half a journal
      </Say>
    </>
  );
}

/** A price line with two horizontal marks drawn before the click: the entry and the stop */
function MarkedChart() {
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={22} tone="muted">
        drawn before the click
      </Say>
      <path
        d="M 112 112 L 140 96 L 162 106 L 190 78 L 216 90 L 246 58 L 276 70 L 300 52"
        className={`${styles.stroke} ${styles.white}`}
      />
      <line
        x1="106"
        x2="306"
        y1="90"
        y2="90"
        className={`${styles.stroke} ${styles.amber} ${styles.dashed}`}
      />
      <line
        x1="106"
        x2="306"
        y1="124"
        y2="124"
        className={`${styles.stroke} ${styles.muted} ${styles.dashed}`}
      />
      <Say x={112} y={84} tone="amber" anchor="start">
        entry
      </Say>
      <Say x={112} y={140} anchor="start">
        stop
      </Say>
    </>
  );
}

// ─── Lesson 81 (chapter 23, 2026-12-22): your numbers ───
// Drawn, no chart data. Every figure is made up. Lena: 6 wins of 12.00 and 2 losses of 45.00 (75% won, 18.00 down). Zoe's twenty SunCoin
// results, after fees: eight wins adding to 367.00, twelve losses to 273.00, net +94.00; average win 45.875, average loss 22.75, win side
// 18.35, loss side 13.65, 4.70 a trade; break even at about 33 wins in 100, she won 40. Green and red mark only a win and a loss, with words.

const PeekYourNumbers = peek([
  { Icon: Target, line1: 'How often', line2: 'you win' },
  { Icon: Ruler, line1: 'Results', line2: 'in R' },
  { Icon: Gauge, line1: 'Average', line2: 'per trade' },
  { Icon: Note, line1: 'Paper is', line2: 'not real' },
]);

/** The hook: four of Lena's results (three short wins, one tall loss) and a balance lower now than at the start; no figures */
function ThreeInFour() {
  const chips: [number, string][] = [
    [112, 'win'],
    [140, 'win'],
    [168, 'loss'],
    [196, 'win'],
  ];
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={20} tone="muted">
        Lena, made up
      </Say>
      <line x1="106" x2="306" y1="86" y2="86" className={`${styles.stroke} ${styles.muted}`} />
      {chips.map(([x, word]) => (
        <g key={x}>
          <rect
            x={x}
            y={word === 'loss' ? 86 : 72}
            width="22"
            height={word === 'loss' ? 48 : 14}
            rx="2"
            className={`${styles.body} ${word === 'loss' ? styles.down : styles.up}`}
          />
          <Say x={x + 11} y={word === 'loss' ? 148 : 101} tone={word === 'loss' ? 'down' : 'up'}>
            {word}
          </Say>
        </g>
      ))}
      <rect
        x="244"
        y="42"
        width="24"
        height="44"
        rx="2"
        className={`${styles.body} ${styles.muted}`}
      />
      <rect
        x="276"
        y="56"
        width="24"
        height="30"
        rx="2"
        className={`${styles.body} ${styles.muted}`}
      />
      <Say x={256} y={101} tone="muted">
        start
      </Say>
      <Say x={288} y={101} tone="muted">
        now
      </Say>
      <Say x={206} y={130} tone="amber">
        wins most, balance lower
      </Say>
    </>
  );
}

/** Zoe's twenty results as bars on a zero line, wins up and losses down at 0.3 a unit, each with its figure */
function TwentyTrades() {
  const results = [
    38, -25, -22.5, 51, -25, -18, 27.5, -25, -24, 70, -25, 62.5, -20, -25, 33, -23, 41, -19.5, 44,
    -21,
  ];
  const fmt = (r: number) => `${r > 0 ? '+' : '−'}${Math.abs(r).toFixed(2)}`;
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={19} tone="muted">
        SunCoin, made up, after fees
      </Say>
      <line x1="106" x2="306" y1="88" y2="88" className={`${styles.stroke} ${styles.muted}`} />
      {results.map((r, i) => {
        const x = 112 + i * 10;
        const h = Math.abs(r) * 0.3;
        return (
          <g key={i}>
            <rect
              x={x - 3}
              y={r > 0 ? 88 - h : 88}
              width="6"
              height={h}
              rx="1"
              className={`${styles.body} ${r > 0 ? styles.up : styles.down}`}
            />
            <text
              x={x}
              y={r > 0 ? 62 : 100}
              textAnchor={r > 0 ? 'start' : 'end'}
              transform={`rotate(-90 ${x} ${r > 0 ? 62 : 100})`}
              dy="3"
              className={`${styles.tiny} ${r > 0 ? styles.up : styles.down}`}
            >
              {fmt(r)}
            </text>
          </g>
        );
      })}
      <Say x={206} y={143} tone="white">
        8 wins 367.00 · 12 losses 273.00
      </Say>
      <Say x={206} y={154} tone="amber">
        net +94.00
      </Say>
    </>
  );
}

/** Two accounts, one bar a trade, wins up and losses down at 0.5 a unit: A wins often and is down, B wins less often and is up */
function WinRateTrap() {
  const a = [12, 12, -45, 12, 12, 12, -45, 12];
  // Account B: eight wins of the average size 45.875, twelve losses of the average size 22.75
  const b = [...Array(8).fill(45.875), ...Array(12).fill(-22.75)];
  const row = (xs: number[], x0: number, base: number) =>
    xs.map((v, i) => {
      const h = Math.abs(v) * 0.5;
      return (
        <rect
          key={i}
          x={x0 + i * 10}
          y={v > 0 ? base - h : base}
          width="8"
          height={h}
          rx="1"
          className={`${styles.body} ${v > 0 ? styles.up : styles.down}`}
        />
      );
    });
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={19} tone="muted">
        Made up
      </Say>
      <line x1="106" x2="306" y1="38" y2="38" className={`${styles.stroke} ${styles.muted}`} />
      {row(a, 166, 38)}
      <Say x={206} y={74} tone="white">
        A · 75% won · 6 of 8
      </Say>
      <Say x={206} y={86} tone="down">
        72.00 − 90.00 = −18.00
      </Say>
      <line x1="106" x2="306" y1="140" y2="140" className={`${styles.stroke} ${styles.muted}`} />
      {row(b, 106, 140)}
      <Say x={206} y={106} tone="white">
        B · 40% won · 8 of 20 · +94.00
      </Say>
    </>
  );
}

/** A ruler made from the planned loss of 25.00: 0 in the middle, a win above it and two losses below */
function RLadder() {
  const zero = 82;
  const unit = 28;
  const ticks: [number, string, string, 'up' | 'down' | 'white'][] = [
    [1.52, '+1.52R', '+38.00 win', 'up'],
    [0, '0', '', 'white'],
    [-1, '−1.00R', '−25.00 as planned', 'down'],
    [-1.5, '−1.50R', '−37.50 past the plan', 'down'],
  ];
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={20} tone="muted">
        1R = the loss planned, 25.00
      </Say>
      <line x1="150" x2="150" y1="32" y2="132" className={`${styles.stroke} ${styles.muted}`} />
      {ticks.map(([r, label, money, tone]) => {
        const y = zero - r * unit;
        return (
          <g key={label}>
            <circle cx="150" cy={y} r="4" className={`${styles.body} ${styles[tone]}`} />
            <Say x={140} y={y + 4} tone={tone} anchor="end">
              {label}
            </Say>
            {money && (
              <Say x={162} y={y + 4} tone={tone} anchor="start">
                {money}
              </Say>
            )}
          </g>
        );
      })}
      <Say x={206} y={150} tone="muted">
        Made up
      </Say>
    </>
  );
}

/** Win side against loss side, the 4.70 gap, and a strip of wins in 100: 33 to break even, 40 won */
function ExpectancyBars() {
  const base = 80;
  const x0 = 116;
  const per = 1.8; // wins in 100 on the strip
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={19} tone="muted">
        SunCoin, made up
      </Say>
      <rect
        x="130"
        y={base - 46}
        width="30"
        height="46"
        rx="2"
        className={`${styles.body} ${styles.up}`}
      />
      <rect
        x="176"
        y={base - 34}
        width="30"
        height="34"
        rx="2"
        className={`${styles.body} ${styles.down}`}
      />
      <line
        x1="212"
        x2="222"
        y1={base - 46}
        y2={base - 46}
        className={`${styles.stroke} ${styles.amber}`}
      />
      <line
        x1="212"
        x2="222"
        y1={base - 34}
        y2={base - 34}
        className={`${styles.stroke} ${styles.amber}`}
      />
      <line
        x1="222"
        x2="222"
        y1={base - 46}
        y2={base - 34}
        className={`${styles.stroke} ${styles.amber}`}
      />
      <Say x={230} y={base - 36} tone="amber" anchor="start">
        4.70 a trade
      </Say>
      <Say x={145} y={base + 12} tone="white">
        win side
      </Say>
      <Say x={145} y={base + 24} tone="up">
        18.35
      </Say>
      <Say x={191} y={base + 12} tone="white">
        loss side
      </Say>
      <Say x={191} y={base + 24} tone="down">
        13.65
      </Say>
      <line
        x1={x0}
        x2={x0 + 100 * per}
        y1="134"
        y2="134"
        className={`${styles.stroke} ${styles.muted}`}
      />
      <circle cx={x0 + 33 * per} cy="134" r="4" className={`${styles.body} ${styles.amber}`} />
      <circle cx={x0 + 40 * per} cy="134" r="4" className={`${styles.body} ${styles.white}`} />
      <Say x={206} y={124} tone="amber">
        33 in 100 to break even
      </Say>
      <Say x={206} y={152} tone="white">
        40 won
      </Say>
    </>
  );
}

// ─── Lesson 82 (chapter 23, 2026-12-22): pattern or luck ───
// Drawn, no chart data. Every figure is made up or counted exactly. A fair flipper's ranges (at least 95 in 100 lists): 10 trades 2 to 8
// wins, 20 trades 6 to 14, 50 trades 18 to 32, 100 trades 40 to 60, 400 trades 180 to 220; the rates a list cannot rule out (exact 95%
// range): 9 of 20 about 23% to 68%, 90 of 200 about 38% to 52%; streaks in 100 trades: 5 in a row at 50% wins 81.0%, 7 in a row 31.8%, 5
// in a row at 40% wins 97.6%. Lesson 81's 20 results on a 1,000.00 account: the line below. Zoe's tags: 5 of 6 against 7 of 18, then 25 of
// 30 against 35 of 90. Green and red only mark lost trades (red); no id is used, so no useId.

const PeekPatternLuck = peek([
  { Icon: Question, line1: 'Luck or', line2: 'skill' },
  { Icon: Stack, line1: 'How many', line2: 'trades' },
  { Icon: TrendDown, line1: 'Streaks', line2: 'and falls' },
  { Icon: PencilSimple, line1: 'Change', line2: 'one thing' },
]);

/** A fair flipper's win range by list length, on a line from 0% to 100% of the trades, and a dot for 12 wins in 20 */
function LuckBars() {
  const x0 = 158;
  const per = 1.44; // px a percent: 0% at 158, 100% at 302
  const rows: [string, number, number][] = [
    ['10 trades · 2 to 8 wins', 20, 80],
    ['20 trades · 6 to 14 wins', 30, 70],
    ['50 trades · 18 to 32 wins', 36, 64],
    ['100 trades · 40 to 60 wins', 40, 60],
    ['400 trades · 180 to 220 wins', 45, 55],
  ];
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={19} tone="muted">
        a fair flip, made up
      </Say>
      {rows.map(([label, lo, hi], i) => {
        const y = 38 + i * 20;
        return (
          <g key={label}>
            <Say x={104} y={y} anchor="start">
              {label}
            </Say>
            <line
              x1={x0 + 50 * per}
              x2={x0 + 50 * per}
              y1={y + 2}
              y2={y + 13}
              className={`${styles.stroke} ${styles.muted}`}
            />
            <rect
              x={x0 + lo * per}
              y={y + 4}
              width={(hi - lo) * per}
              height="7"
              rx="3"
              className={`${styles.body} ${styles.amber}`}
            />
          </g>
        );
      })}
      <circle
        cx={x0 + 60 * per}
        cy={38 + 20 + 7.5}
        r="3.5"
        className={`${styles.body} ${styles.white}`}
      />
      <Say x={x0 + 50 * per} y={141} tone="muted">
        half
      </Say>
      <Say x={206} y={153} tone="white">
        dot: 12 wins in 20
      </Say>
    </>
  );
}

/** The true rates a list cannot rule out: 9 of 20 and 90 of 200 (both 45%), on a line from 0% to 100% */
function TrueRates() {
  const x0 = 116;
  const per = 1.8; // 0% at 116, 100% at 296
  const rows: [string, number, number, number][] = [
    ['9 wins in 20 · about 23% to 68%', 46, 23.06, 68.47],
    ['90 wins in 200 · about 38% to 52%', 94, 37.98, 52.18],
  ];
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={19} tone="muted">
        what the list cannot rule out
      </Say>
      {rows.map(([label, y, lo, hi]) => (
        <g key={label}>
          <Say x={206} y={y} tone="white">
            {label}
          </Say>
          <line
            x1={x0 + 50 * per}
            x2={x0 + 50 * per}
            y1={y + 3}
            y2={y + 18}
            className={`${styles.stroke} ${styles.muted}`}
          />
          <rect
            x={x0 + lo * per}
            y={y + 6}
            width={(hi - lo) * per}
            height="9"
            rx="4"
            className={`${styles.body} ${styles.amber}`}
          />
          <circle
            cx={x0 + 45 * per}
            cy={y + 10.5}
            r="3.5"
            className={`${styles.body} ${styles.white}`}
          />
        </g>
      ))}
      <Say x={x0 + 50 * per} y={124} tone="muted">
        50%
      </Say>
      <Say x={206} y={148} tone="white">
        dot: the list’s 45%
      </Say>
    </>
  );
}

/** Three bars: the share of 100-trade lists with a run of losses, if trades are independent */
function LossRunBars() {
  const x0 = 110;
  const per = 1.5; // px a percent: the full track is 150 wide
  const rows: [string, number, string][] = [
    ['5 in a row · 50% wins', 81.0, '81.0%'],
    ['7 in a row · 50% wins', 31.8, '31.8%'],
    ['5 in a row · 40% wins', 97.6, '97.6%'],
  ];
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={19} tone="muted">
        lists of 100 trades with the run
      </Say>
      {rows.map(([label, pct, text], i) => {
        const y = 42 + i * 34;
        return (
          <g key={label}>
            <Say x={x0} y={y} anchor="start">
              {label}
            </Say>
            <rect
              x={x0}
              y={y + 5}
              width={100 * per}
              height="9"
              rx="4"
              className={`${styles.body} ${styles.muted}`}
            />
            <rect
              x={x0}
              y={y + 5}
              width={pct * per}
              height="9"
              rx="4"
              className={`${styles.body} ${styles.amber}`}
            />
            <Say x={x0 + 100 * per + 6} y={y + 14} anchor="start" tone="amber">
              {text}
            </Say>
          </g>
        );
      })}
      <Say x={206} y={148} tone="muted">
        if trades are independent
      </Say>
    </>
  );
}

/** Lesson 81's 20 results on a 1,000.00 account: the peak after trade 4, the low after trade 9, the fall between them */
function PeakAndLow() {
  const line = [
    1000, 1038, 1013, 990.5, 1041.5, 1016.5, 998.5, 1026, 1001, 977, 1047, 1022, 1084.5, 1064.5,
    1039.5, 1072.5, 1049.5, 1090.5, 1071, 1115, 1094,
  ];
  const px = (i: number) => 112 + i * 8.4;
  const py = (v: number) => 104 - (v - 977) * 0.4638;
  const d = line.map((v, i) => `${i === 0 ? 'M' : 'L'} ${px(i)} ${py(v)}`).join(' ');
  const peakY = py(1041.5);
  const lowY = py(977);
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={19} tone="muted">
        SunCoin, made up · 20 trades
      </Say>
      <Say x={300} y={32} anchor="end" tone="white">
        1,115.00 after trade 19
      </Say>
      <line
        x1={px(4)}
        x2="292"
        y1={peakY}
        y2={peakY}
        className={`${styles.stroke} ${styles.muted} ${styles.dashed}`}
      />
      <line
        x1={px(9)}
        x2="292"
        y1={lowY}
        y2={lowY}
        className={`${styles.stroke} ${styles.muted} ${styles.dashed}`}
      />
      <path d={d} className={`${styles.stroke} ${styles.white}`} />
      <line x1="292" x2="292" y1={peakY} y2={lowY} className={`${styles.stroke} ${styles.amber}`} />
      <circle cx={px(4)} cy={peakY} r="3.5" className={`${styles.body} ${styles.amber}`} />
      <circle cx={px(9)} cy={lowY} r="3.5" className={`${styles.body} ${styles.amber}`} />
      <circle cx={px(19)} cy={py(1115)} r="3" className={`${styles.body} ${styles.white}`} />
      <Say x={px(4)} y={53} tone="amber">
        Peak 1,041.50
      </Say>
      <Say x={px(4)} y={64} tone="amber">
        after trade 4
      </Say>
      <Say x={px(9)} y={118} tone="amber">
        Low 977.00
      </Say>
      <Say x={px(9)} y={129} tone="amber">
        after trade 9
      </Say>
      <Say x={206} y={143} tone="amber">
        Fall 64.50 = 6.19%
      </Say>
      <Say x={206} y={154} tone="muted">
        climb back 6.60%
      </Say>
    </>
  );
}

/** Zoe's two tables: the share of lost trades with the "chased" tag and without, in 24 trades and in 120 */
function TagTable() {
  const tables: [number, string, string, [string, number, string][], string][] = [
    [
      150,
      '24 trades',
      '15.5 in 100',
      [
        ['chased 5 of 6', 83.3, '83% lost'],
        ['others 7 of 18', 38.9, '39% lost'],
      ],
      'luck alone',
    ],
    [
      262,
      '120 trades',
      '4 in 100,000',
      [
        ['chased 25 of 30', 83.3, '83% lost'],
        ['others 35 of 90', 38.9, '39% lost'],
      ],
      'luck alone',
    ],
  ];
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <line x1="206" x2="206" y1="16" y2="148" className={`${styles.stroke} ${styles.muted}`} />
      {tables.map(([cx, head, luck, rows, label]) => (
        <g key={head}>
          <Say x={cx} y={24} tone="amber">
            {head}
          </Say>
          {rows.map(([name, pct, text], i) => {
            const y = 48 + i * 40;
            return (
              <g key={name}>
                <Say x={cx} y={y} tone="white">
                  {name}
                </Say>
                <rect
                  x={cx - 46}
                  y={y + 5}
                  width="92"
                  height="8"
                  rx="3"
                  className={`${styles.body} ${styles.muted}`}
                />
                <rect
                  x={cx - 46}
                  y={y + 5}
                  width={(pct / 100) * 92}
                  height="8"
                  rx="3"
                  className={`${styles.body} ${styles.down}`}
                />
                <Say x={cx} y={y + 25} tone="down">
                  {text}
                </Say>
              </g>
            );
          })}
          <Say x={cx} y={133} tone="muted">
            {label}
          </Say>
          <Say x={cx} y={145} tone="white">
            {luck}
          </Say>
        </g>
      ))}
    </>
  );
}

// ─── Lesson 83 (chapter 24, 2026-12-22): rules you can count ───
// Drawn. Made-up candles and SunCoin results; the July 2025 Bitcoin trade's prices are real (Bybit spot daily, read 2026-12-22): entry
// 111,256.30, stop 4% under = 106,806.05, target 8% over = 120,156.80, the target twice as far as the stop. Ten made-up trades in R:
// -1, +2, -1, -1, +2, -1, +1.5, -1, -1, +2 (wins +7.5R, losses -6.0R, total +1.5R). Green and red only mark wins and losses; no id is
// used, so no useId.

const PeekRuleSheet = peek([
  { Icon: ListChecks, line1: 'Rules', line2: 'to count' },
  { Icon: Ruler, line1: 'One trade', line2: 'in R' },
  { Icon: ChartLineUp, line1: 'Wins vs', line2: 'losses' },
  { Icon: Receipt, line1: 'Costs', line2: 'count' },
]);

/** The same five made-up candles twice: Zoe's plan leaves every day a question mark, Mia's has one clear buy day */
function RuleOrFeel() {
  const bars = fromCloses([10, 10.2, 9.8, 10.1, 11.6, 11.4]);
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <line x1="206" x2="206" y1="14" y2="132" className={`${styles.stroke} ${styles.muted}`} />
      <Say x={151} y={24} tone="amber">
        Zoe’s plan
      </Say>
      <Say x={151} y={39}>
        buy when it
      </Say>
      <Say x={151} y={51}>
        looks strong
      </Say>
      <Say x={261} y={24} tone="amber">
        Mia’s plan
      </Say>
      <Say x={261} y={39}>
        a close above the
      </Say>
      <Say x={261} y={51}>
        highest price of
      </Say>
      <Say x={261} y={63}>
        the 20 days before
      </Say>
      <Say x={261} y={75}>
        then buy at
      </Say>
      <Say x={261} y={87}>
        the next open
      </Say>
      <Candles bars={bars} x={104} y={108} width={96} height={26} />
      <Candles bars={bars} x={212} y={108} width={96} height={26} />
      {[0, 1, 2, 3, 4].map((i) => (
        <Say key={i} x={104 + 9.6 + i * 19.2} y={102} tone="amber">
          ?
        </Say>
      ))}
      <polygon points="293,93 303,93 298,102" className={`${styles.body} ${styles.amber}`} />
      <Say x={206} y={148} tone="muted">
        same chart, two plans
      </Say>
    </>
  );
}

/** A sheet of five ruled lines, each with the lesson it comes from, and two people who read it the same way */
function RuleSheet() {
  const lines = [
    '1 Trigger (Lesson 61)',
    '2 Stop (Lesson 65)',
    '3 Exit (Lesson 66)',
    '4 Size (Lesson 17)',
    '5 What I skip',
  ];
  return (
    <>
      <rect x="96" y="6" width="166" height="132" rx="8" className={styles.panel} />
      {lines.map((text, i) => (
        <g key={text}>
          <Say x={106} y={30 + i * 24} anchor="start">
            {text}
          </Say>
          <line
            x1="106"
            x2="252"
            y1={36 + i * 24}
            y2={36 + i * 24}
            className={`${styles.guideLine} ${styles.muted} ${styles.stroke}`}
          />
        </g>
      ))}
      <User weight={DUO} x={272} y={30} size={28} className={styles.white} />
      <Say x={286} y={76} tone="amber">
        =
      </Say>
      <User weight={DUO} x={272} y={84} size={28} className={styles.white} />
      <Say x={286} y={128}>
        same
      </Say>
      <Say x={286} y={140}>
        trades
      </Say>
      <Say x={179} y={152} tone="muted">
        one sheet, two readers
      </Say>
    </>
  );
}

/** Ten made-up trades in R: wins up, losses down, the running total as a line, and the two sums */
function TradeTally() {
  const rs = [-1, 2, -1, -1, 2, -1, 1.5, -1, -1, 2];
  const unit = 16;
  const base = 78;
  const x = (i: number) => 118 + i * 19;
  let total = 0;
  const pts = rs.map((r, i) => {
    total += r;
    return `${i === 0 ? 'M' : 'L'} ${x(i)} ${base - total * unit}`;
  });
  const fmt = (r: number) => `${r > 0 ? '+' : '−'}${Math.abs(r)}`;
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={19} tone="muted">
        SunCoin, made up, in R
      </Say>
      <line x1="106" x2="306" y1={base} y2={base} className={`${styles.stroke} ${styles.muted}`} />
      {rs.map((r, i) => {
        const h = Math.abs(r) * unit;
        return (
          <g key={i}>
            <rect
              x={x(i) - 5}
              y={r > 0 ? base - h : base}
              width="10"
              height={h}
              rx="1"
              className={`${styles.body} ${r > 0 ? styles.up : styles.down}`}
            />
            <text
              x={x(i)}
              y={r > 0 ? base - h - 3 : base + h + 10}
              textAnchor="middle"
              className={`${styles.tiny} ${r > 0 ? styles.up : styles.down}`}
            >
              {fmt(r)}
            </text>
          </g>
        );
      })}
      <path d={pts.join(' ')} className={`${styles.stroke} ${styles.white}`} />
      <Say x={206} y={126}>
        wins +7.5R · losses −6.0R
      </Say>
      <Say x={206} y={139} tone="amber">
        total +1.5R
      </Say>
      <Say x={206} y={152} tone="muted">
        line: the running total
      </Say>
    </>
  );
}

/** One Bitcoin trade of 10 July 2025 as three lines: the target twice as far above the entry as the stop is below */
function JulyTrade() {
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={19} tone="muted">
        Bitcoin, 10 July 2025, before fees
      </Say>
      <line
        x1="106"
        x2="306"
        y1="46"
        y2="46"
        className={`${styles.stroke} ${styles.up} ${styles.dashed}`}
      />
      <Say x={106} y={41} anchor="start">
        Target 120,156.80
      </Say>
      <line x1="106" x2="306" y1="86" y2="86" className={`${styles.stroke} ${styles.white}`} />
      <Say x={106} y={81} anchor="start">
        Entry 111,256.30
      </Say>
      <line
        x1="106"
        x2="306"
        y1="106"
        y2="106"
        className={`${styles.stroke} ${styles.down} ${styles.dashed}`}
      />
      <Say x={106} y={121} anchor="start">
        Stop 106,806.05
      </Say>
      <Say x={304} y={69} anchor="end" tone="up">
        +2.00R
      </Say>
      <Say x={304} y={101} anchor="end" tone="down">
        −1.00R
      </Say>
      <Say x={206} y={146} tone="muted">
        the target is twice as far as the stop
      </Say>
    </>
  );
}

// ─── Lesson 84 (chapter 24, 2026-12-22): test it on the past ───
// Drawn. Real figures from Bybit's spot daily candles (read 2026-12-22): the 10 July and 17 September 2025 trades, the four log rows,
// the 9 July close 735.50 (0.67%) over the 20-day high, and the Bitcoin log of 63 trades from 5 July 2021 to 20 December 2026 (27 up,
// 36 down, total +7.80R, peak +3.00R after trade 3, low −3.36R after trade 17). Green and red only mark wins and losses; no id is
// used, so no useId.

const PeekBacktest = peek([
  { Icon: Clock, line1: 'Test', line2: 'the past' },
  { Icon: Notebook, line1: 'Log', line2: 'each trade' },
  { Icon: CalendarBlank, line1: 'Next', line2: 'open' },
  { Icon: MagnifyingGlass, line1: 'Read', line2: 'the log' },
]);

/** The two real days of the hook, as lines: the same rule, a target hit and a stop hit */
function TwoTrades() {
  const trades = [
    { x: 100, date: '10 Jul 2025', target: '120,156.80', buy: '111,256.30', stop: '106,806.05' },
    { x: 208, date: '17 Sep 2025', target: '126,135.90', buy: '116,792.50', stop: '112,120.80' },
  ];
  return (
    <>
      {trades.map((t, i) => (
        <g key={t.date}>
          <rect x={t.x} y="6" width="106" height="132" rx="8" className={styles.panel} />
          <Say x={t.x + 53} y={22} tone="muted">
            {t.date}
          </Say>
          <line
            x1={t.x + 6}
            x2={t.x + 100}
            y1="50"
            y2="50"
            className={`${styles.stroke} ${styles.up} ${styles.dashed}`}
          />
          <text x={t.x + 6} y={44} className={`${styles.tiny} ${styles.white}`}>
            {`Target ${t.target}`}
          </text>
          <line
            x1={t.x + 6}
            x2={t.x + 100}
            y1="80"
            y2="80"
            className={`${styles.stroke} ${styles.white}`}
          />
          <text x={t.x + 6} y={74} className={`${styles.tiny} ${styles.white}`}>
            {`Buy ${t.buy}`}
          </text>
          <line
            x1={t.x + 6}
            x2={t.x + 100}
            y1="110"
            y2="110"
            className={`${styles.stroke} ${styles.down} ${styles.dashed}`}
          />
          <text x={t.x + 6} y={104} className={`${styles.tiny} ${styles.white}`}>
            {`Stop ${t.stop}`}
          </text>
          <text
            x={t.x + 53}
            y={129}
            textAnchor="middle"
            className={`${styles.tiny} ${i === 0 ? styles.up : styles.down}`}
          >
            {i === 0 ? 'target hit: +2.00R' : 'stop hit: −1.00R'}
          </text>
        </g>
      ))}
      <Say x={206} y={152} tone="muted">
        the same rule, two real days
      </Say>
    </>
  );
}

/** Four rows of Bitcoin's log, July to October 2025: one win, three stops, net −1.00R */
function TradeLog() {
  const head = ['Day in', 'Buy', 'Day out', 'Exit', 'R'];
  const cols = [104, 142, 202, 244];
  const rows: [string, string, string, string, string][] = [
    ['10 Jul', '111,256.30', '14 Jul', 'target', '+2.00'],
    ['14 Aug', '123,319.00', '14 Aug', 'stop', '−1.00'],
    ['17 Sep', '116,792.50', '22 Sep', 'stop', '−1.00'],
    ['2 Oct', '118,584.00', '10 Oct', 'stop', '−1.00'],
  ];
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={19} tone="muted">
        Bitcoin log, 2025, 4 of 63 trades
      </Say>
      {head.map((h, i) => (
        <text
          key={h}
          x={i < 4 ? cols[i] : 308}
          y={38}
          textAnchor={i < 4 ? 'start' : 'end'}
          className={`${styles.tiny} ${styles.muted}`}
        >
          {h}
        </text>
      ))}
      <line
        x1="104"
        x2="308"
        y1="43"
        y2="43"
        className={`${styles.guideLine} ${styles.muted} ${styles.stroke}`}
      />
      {rows.map((row, r) => (
        <g key={row[0] + row[2]}>
          {row.map((cell, i) => (
            <text
              key={i}
              x={i < 4 ? cols[i] : 308}
              y={62 + r * 20}
              textAnchor={i < 4 ? 'start' : 'end'}
              className={`${styles.tiny} ${i === 4 ? (r === 0 ? styles.up : styles.down) : styles.white}`}
            >
              {cell}
            </text>
          ))}
        </g>
      ))}
      <line
        x1="104"
        x2="308"
        y1="140"
        y2="140"
        className={`${styles.guideLine} ${styles.muted} ${styles.stroke}`}
      />
      <text x="104" y="152" className={`${styles.tiny} ${styles.muted}`}>
        Net, one win in four
      </text>
      <text x="308" y="152" textAnchor="end" className={`${styles.tiny} ${styles.down}`}>
        −1.00
      </text>
    </>
  );
}

/** The 20-day high as a flat line, the 9 July close over it and the gap between them */
function LevelGap() {
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={19} tone="muted">
        Bitcoin, 9 July 2025
      </Say>
      <line
        x1="106"
        x2="306"
        y1="104"
        y2="104"
        className={`${styles.stroke} ${styles.white} ${styles.dashed}`}
      />
      <Say x={106} y={120} anchor="start">
        Level 110,520.80
      </Say>
      <circle cx="224" cy="56" r="4" className={`${styles.body} ${styles.amber}`} />
      <Say x={214} y={51} anchor="end" tone="amber">
        Close 111,256.30
      </Say>
      <Say x={214} y={64} anchor="end" tone="amber">
        = next open
      </Say>
      <line x1="224" x2="224" y1="60" y2="104" className={`${styles.stroke} ${styles.amber}`} />
      <Say x={232} y={78} anchor="start" tone="amber">
        735.50
      </Say>
      <Say x={232} y={91} anchor="start" tone="amber">
        0.67%
      </Say>
      <Say x={206} y={146} tone="muted">
        a close is known only at the end
      </Say>
    </>
  );
}

/** Bitcoin's 63 trades in R, in order: wins up, losses down, the running total as a line to +7.80 */
const BT_RS = [
  2, -1, 2, -1, -1, -1, 2, -1, -1, -1, -1, -1, 2, -1, -1, 0.64, -1, 2, 2, 0.17, -1, 2, -1, -1, 2,
  -1, 2, -1, 2, -1, -1, -1, 2, 2, 2, -1, -1, 2, 0.42, -1, 1.65, -0.14, -1, 2, -1, 0.56, -1, -1,
  0.92, 0.77, -1, 2, -1, -1, -1, 1.48, -1, -1, 1.29, 0.39, -0.35, 2, -1,
];

/** The running total after each of the 63 trades */
const BT_TOTALS = BT_RS.reduce<number[]>((all, r) => [...all, (all[all.length - 1] ?? 0) + r], []);

function BtTally() {
  const unit = 6;
  const base = 104;
  const x = (i: number) => 107 + i * 3.1;
  const pts = BT_TOTALS.map((t, i) => `${i === 0 ? 'M' : 'L'} ${x(i)} ${base - t * unit}`);
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={19} tone="muted">
        Bitcoin, 5 Jul 2021 to 20 Dec 2026
      </Say>
      <line x1="104" x2="308" y1={base} y2={base} className={`${styles.stroke} ${styles.muted}`} />
      {BT_RS.map((r, i) => (
        <rect
          key={i}
          x={x(i) - 1.1}
          y={r > 0 ? base - r * unit : base}
          width="2.2"
          height={Math.abs(r) * unit}
          className={`${styles.body} ${r > 0 ? styles.up : styles.down}`}
        />
      ))}
      <path d={pts.join(' ')} className={`${styles.stroke} ${styles.white}`} />
      <Say x={300} y={42} anchor="end" tone="amber">
        +7.80R
      </Say>
      <Say x={206} y={140}>
        63 trades: 27 up, 36 down
      </Say>
      <Say x={206} y={152} tone="muted">
        line: the running total, our recipe
      </Say>
    </>
  );
}

/** Average R a trade before fees (solid) and after fees (faded): Bitcoin, Solana, Chainlink and all 195 together */
function CoinTally() {
  const groups: [string, number, number][] = [
    ['Bitcoin', 0.12, 0.07],
    ['Solana', 0.22, 0.17],
    ['Chainlink', -0.17, -0.22],
    ['all 195', 0.05, 0],
  ];
  const zero = 76;
  const unit = 150;
  const bar = (v: number, cx: number, faded: boolean) => {
    const h = Math.max(Math.abs(v) * unit, 1);
    const flat = Math.abs(v) < 0.005;
    return (
      <g key={`${cx}`}>
        <rect
          x={cx - 8}
          y={v >= 0 ? zero - h : zero}
          width="16"
          height={h}
          rx="1"
          fillOpacity={faded ? 0.5 : 1}
          className={`${styles.body} ${flat ? styles.white : v >= 0 ? styles.up : styles.down}`}
        />
        <text
          x={cx}
          y={v >= 0 ? zero - h - 3 : zero + h + 10}
          textAnchor="middle"
          className={`${styles.tiny} ${flat ? styles.muted : v >= 0 ? styles.up : styles.down}`}
        >
          {v === 0 ? '0.00' : `${v > 0 ? '+' : '−'}${Math.abs(v).toFixed(2)}`}
        </text>
      </g>
    );
  };
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={19} tone="muted">
        average R a trade
      </Say>
      <line x1="104" x2="308" y1={zero} y2={zero} className={`${styles.stroke} ${styles.muted}`} />
      {groups.map(([name, before, after], i) => {
        const cx = 128 + i * 52;
        return (
          <g key={name}>
            {bar(before, cx - 13, false)}
            {bar(after, cx + 13, true)}
            <Say x={cx} y={134}>
              {name}
            </Say>
          </g>
        );
      })}
      <Say x={206} y={150} tone="muted">
        solid: before fees · faded: after fees
      </Say>
    </>
  );
}

/** How far a result can swing: a win rate's exact range, and the ranges of 25-trade windows of the same log */
function WindowRange() {
  const px = (pct: number) => 110 + (pct - 25) * 5.4;
  const rx = (r: number) => 110 + (r + 0.1) * 316;
  const ticks = [30, 40, 50, 60];
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={19} tone="muted">
        Bitcoin log, how far it swings
      </Say>
      <Say x={110} y={38} anchor="start">
        63 trades: win rate 30% to 56%
      </Say>
      <rect
        x={px(30.46)}
        y="43"
        width={px(55.95) - px(30.46)}
        height="8"
        rx="2"
        className={`${styles.body} ${styles.amber}`}
      />
      <circle cx={px(42.9)} cy="47" r="3" className={`${styles.body} ${styles.white}`} />
      <Say x={110} y={72} anchor="start">
        windows of 25: win rate 36% to 52%
      </Say>
      <rect
        x={px(36)}
        y="77"
        width={px(52) - px(36)}
        height="8"
        rx="2"
        className={`${styles.body} ${styles.amber}`}
      />
      {ticks.map((t) => (
        <text
          key={t}
          x={px(t)}
          y="97"
          textAnchor="middle"
          className={`${styles.tiny} ${styles.muted}`}
        >
          {`${t}%`}
        </text>
      ))}
      <Say x={110} y={116} anchor="start">
        windows of 25: R −0.05 to +0.44
      </Say>
      <rect
        x={rx(-0.05)}
        y="121"
        width={rx(0.44) - rx(-0.05)}
        height="8"
        rx="2"
        className={`${styles.body} ${styles.amber}`}
      />
      <line
        x1={rx(0)}
        x2={rx(0)}
        y1="118"
        y2="133"
        className={`${styles.guideLine} ${styles.muted} ${styles.stroke}`}
      />
      <text x={rx(0)} y="143" textAnchor="middle" className={`${styles.tiny} ${styles.muted}`}>
        0 R
      </text>
      <Say x={206} y={153} tone="muted">
        one rule, 39 overlapping windows
      </Say>
    </>
  );
}

/** The 63 running totals of Bitcoin's log, with the peak, the low and the end marked */
function LogCurve() {
  const zero = 100;
  const unit = 6.2;
  const x = (i: number) => 108 + i * 3.25;
  const d = BT_TOTALS.map((t, i) => `${i === 0 ? 'M' : 'L'} ${x(i)} ${zero - t * unit}`).join(' ');
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={19} tone="muted">
        Bitcoin log, total in R
      </Say>
      <line
        x1="104"
        x2="308"
        y1={zero}
        y2={zero}
        className={`${styles.guideLine} ${styles.muted} ${styles.stroke}`}
      />
      <path d={d} className={`${styles.stroke} ${styles.white}`} />
      <circle cx={x(2)} cy={zero - 3 * unit} r="3.5" className={`${styles.body} ${styles.amber}`} />
      <circle
        cx={x(16)}
        cy={zero - -3.36 * unit}
        r="3.5"
        className={`${styles.body} ${styles.amber}`}
      />
      <circle
        cx={x(62)}
        cy={zero - 7.8 * unit}
        r="3"
        className={`${styles.body} ${styles.white}`}
      />
      <Say x={110} y={50} anchor="start" tone="amber">
        High +3.00R, trade 3
      </Say>
      <Say x={110} y={62} anchor="start" tone="amber">
        9 Aug 2021
      </Say>
      <Say x={x(16) + 24} y={138} tone="amber">
        Low −3.36R, trade 17
      </Say>
      <Say x={x(16) + 24} y={150} tone="amber">
        16 Dec 2022
      </Say>
      <Say x={308} y={34} anchor="end">
        End +7.80R
      </Say>
      <line
        x1={x(16) + 12}
        x2={x(16) + 12}
        y1={zero - 3 * unit}
        y2={zero + 3.36 * unit}
        className={`${styles.guideLine} ${styles.amber} ${styles.stroke}`}
      />
      <Say x={x(16) + 16} y={92} anchor="start" tone="amber">
        fall 6.36R
      </Say>
    </>
  );
}

// ─── Lesson 85 (chapter 24, 2026-12-22): will it hold up? ───
// Drawn. Made-up figures: the best of 200 no-edge systems (+0.62R on 30 trades, then +0.00R) and the ruin chances of a made-up system
// (about 0%, 0.1%, 14%, 50%). Real figures from Bybit's spot daily candles (read 2026-12-22, after fees): the stop sweep (-0.17, -0.08,
// 0.00, +0.10, +0.19, +0.09 on 237, 218, 195, 178, 169, 159 trades), the 504-setting split (best ten +0.24 then +0.14, the very best
// +0.25 then +0.07, 127th of 504), the entry years (-0.41, -0.43, +0.26, +0.21, -0.17, -0.03 on 14, 27, 49, 48, 28, 29 trades) and
// the nine worst five-day falls (six with no trade open, a +0.64R time exit, two stops at -1R). Green and red only mark profit and
// loss; no id is used, so no useId.

const PeekHoldUp = peek([
  { Icon: Stack, line1: 'Best', line2: 'of many' },
  { Icon: Tray, line1: 'Keep', line2: 'some aside' },
  { Icon: Question, line1: 'What', line2: 'if' },
  { Icon: Gauge, line1: 'Size', line2: 'decides' },
]);

/** The best of 200 made-up systems on its first 30 trades, and the same system on its next 30 */
function BestOfMany() {
  const zero = 112;
  const h = 0.62 * 120;
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={19} tone="muted">
        average R a trade, made up
      </Say>
      <line x1="104" x2="308" y1={zero} y2={zero} className={`${styles.stroke} ${styles.muted}`} />
      <rect
        x="132"
        y={zero - h}
        width="36"
        height={h}
        rx="1"
        className={`${styles.body} ${styles.up}`}
      />
      <Say x={150} y={zero - h - 5} tone="up">
        +0.62R
      </Say>
      <rect
        x="244"
        y={zero - 1}
        width="36"
        height="2"
        className={`${styles.body} ${styles.muted}`}
      />
      <Say x={262} y={zero - 7}>
        +0.00R
      </Say>
      <Say x={150} y={126}>
        best of 200,
      </Say>
      <Say x={150} y={138}>
        first 30 trades
      </Say>
      <Say x={262} y={126}>
        the same system,
      </Say>
      <Say x={262} y={138}>
        next 30 trades
      </Say>
      <Say x={206} y={152} tone="muted">
        1,000 repeats
      </Say>
    </>
  );
}

/** Six bars of average R after fees, one for each stop size, with the number of trades under each */
function StopSweep() {
  const rows: [string, number, number][] = [
    ['2%', -0.17, 237],
    ['3%', -0.08, 218],
    ['4%', -0.0007, 195],
    ['5%', 0.1, 178],
    ['6%', 0.19, 169],
    ['8%', 0.09, 159],
  ];
  const zero = 74;
  const unit = 180;
  const fmt = (v: number) =>
    Math.abs(v) < 0.005 ? '0.00' : `${v > 0 ? '+' : '−'}${Math.abs(v).toFixed(2)}`;
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={19} tone="muted">
        average R a trade, by stop
      </Say>
      <line x1="104" x2="308" y1={zero} y2={zero} className={`${styles.stroke} ${styles.muted}`} />
      {rows.map(([stop, v, n], i) => {
        const cx = 126 + i * 33;
        const flat = Math.abs(v) < 0.005;
        const hh = Math.max(Math.abs(v) * unit, 1.5);
        const tone = flat ? styles.muted : v > 0 ? styles.up : styles.down;
        return (
          <g key={stop}>
            <rect
              x={cx - 9}
              y={v > 0 ? zero - hh : zero}
              width="18"
              height={hh}
              rx="1"
              className={`${styles.body} ${tone}`}
            />
            <text
              x={cx}
              y={v > 0 ? zero - hh - 3 : zero + hh + 10}
              textAnchor="middle"
              className={`${styles.tiny} ${tone}`}
            >
              {fmt(v)}
            </text>
            <Say x={cx} y={128}>
              {stop}
            </Say>
            <text x={cx} y={139} textAnchor="middle" className={`${styles.tiny} ${styles.muted}`}>
              {String(n)}
            </text>
          </g>
        );
      })}
      <Say x={206} y={151} tone="muted">
        stop, then trades · after fees
      </Say>
    </>
  );
}

/** One stretch of candles split in two: the part we chose on and the part kept aside, with the averages on each */
function SplitHistory() {
  const first = 87;
  const second = 103;
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={19} tone="muted">
        504 settings, after fees
      </Say>
      <rect
        x="110"
        y="28"
        width={first}
        height="22"
        rx="2"
        fillOpacity="0.45"
        className={`${styles.body} ${styles.amber}`}
      />
      <rect
        x={110 + first}
        y="28"
        width={second}
        height="22"
        rx="2"
        fillOpacity="0.45"
        className={`${styles.body} ${styles.white}`}
      />
      <Say x={110 + first / 2} y={43}>
        choose
      </Say>
      <Say x={110 + first + second / 2} y={43}>
        kept aside
      </Say>
      <text x="110" y="62" textAnchor="start" className={`${styles.tiny} ${styles.muted}`}>
        5 Jul 2021
      </text>
      <text x={110 + first} y="62" textAnchor="middle" className={`${styles.tiny} ${styles.muted}`}>
        31 Dec 2023
      </text>
      <text x="300" y="62" textAnchor="end" className={`${styles.tiny} ${styles.muted}`}>
        20 Dec 2026
      </text>
      <Say x={206} y={82} tone="muted">
        best ten, average R
      </Say>
      <Say x={110 + first / 2} y={96} tone="up">
        +0.24R
      </Say>
      <Say x={110 + first + second / 2} y={96} tone="up">
        +0.14R
      </Say>
      <Say x={206} y={116} tone="muted">
        the very best one
      </Say>
      <Say x={110 + first / 2} y={130} tone="up">
        +0.25R
      </Say>
      <Say x={110 + first + second / 2} y={130} tone="up">
        +0.07R
      </Say>
      <Say x={206} y={151} tone="muted">
        ranked 127th of 504 there
      </Say>
    </>
  );
}

/** Six bars of average R after fees by the year each trade began, with the number of trades under each */
function YearBars() {
  const rows: [string, number, number][] = [
    ['2021', -0.41, 14],
    ['2022', -0.43, 27],
    ['2023', 0.26, 49],
    ['2024', 0.21, 48],
    ['2025', -0.17, 28],
    ['2026', -0.03, 29],
  ];
  const zero = 70;
  const unit = 90;
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={19} tone="muted">
        average R a trade, by year
      </Say>
      <line x1="104" x2="308" y1={zero} y2={zero} className={`${styles.stroke} ${styles.muted}`} />
      {rows.map(([year, v, n], i) => {
        const cx = 126 + i * 33;
        const hh = Math.max(Math.abs(v) * unit, 1.5);
        const tone = v > 0 ? styles.up : styles.down;
        return (
          <g key={year}>
            <rect
              x={cx - 9}
              y={v > 0 ? zero - hh : zero}
              width="18"
              height={hh}
              rx="1"
              className={`${styles.body} ${tone}`}
            />
            <text
              x={cx}
              y={v > 0 ? zero - hh - 3 : zero + hh + 10}
              textAnchor="middle"
              className={`${styles.tiny} ${tone}`}
            >
              {`${v > 0 ? '+' : '−'}${Math.abs(v).toFixed(2)}`}
            </text>
            <Say x={cx} y={128}>
              {year}
            </Say>
            <text x={cx} y={139} textAnchor="middle" className={`${styles.tiny} ${styles.muted}`}>
              {String(n)}
            </text>
          </g>
        );
      })}
      <Say x={206} y={151} tone="muted">
        year, then trades · after fees
      </Say>
    </>
  );
}

/** The nine worst five-day falls of three coins, one bar each, by what the rule had open at the time */
function FallBars() {
  const falls: [number, 'none' | 'win' | 'loss'][] = [
    [28.2, 'none'],
    [27.7, 'none'],
    [24.8, 'win'],
    [58.6, 'loss'],
    [42.9, 'none'],
    [32.4, 'none'],
    [35.7, 'none'],
    [33.3, 'none'],
    [31.8, 'loss'],
  ];
  const coins = ['Bitcoin', 'Solana', 'Chainlink'];
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={19} tone="muted">
        worst five-day falls, in %
      </Say>
      <line x1="104" x2="308" y1="28" y2="28" className={`${styles.stroke} ${styles.muted}`} />
      {falls.map(([pct, open], i) => {
        const g = Math.floor(i / 3);
        const x = 112 + g * 66 + (i % 3) * 20;
        const hh = pct * 1.05;
        const cls =
          open === 'none'
            ? styles.hollow
            : `${styles.body} ${open === 'win' ? styles.up : styles.down}`;
        return (
          <g key={i}>
            <rect x={x} y="28" width="14" height={hh} rx="1" className={cls} />
            <text
              x={x + 7}
              y={28 + hh + 9}
              textAnchor="middle"
              className={`${styles.tiny} ${styles.muted}`}
            >
              {`−${Math.round(pct)}`}
            </text>
          </g>
        );
      })}
      {coins.map((c, g) => (
        <Say key={c} x={112 + g * 66 + 24} y={116}>
          {c}
        </Say>
      ))}
      <Say x={206} y={134} tone="muted">
        hollow: no trade open
      </Say>
      <Say x={206} y={147} tone="muted">
        green +0.64R · red −1R stop
      </Say>
    </>
  );
}

/** How often a made-up system ever falls to half in 200 trades, at four sizes */
function RuinBars() {
  const rows: [string, number, string][] = [
    ['1%', 0, 'about 0%'],
    ['2%', 0.2, 'about 0.2%'],
    ['5%', 14, 'about 14%'],
    ['10%', 50, 'about 50%'],
  ];
  const base = 112;
  const unit = 1.6;
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={19} tone="muted">
        chance of falling to half
      </Say>
      <line x1="104" x2="308" y1={base} y2={base} className={`${styles.stroke} ${styles.muted}`} />
      {rows.map(([size, p, label], i) => {
        const cx = 132 + i * 50;
        const hh = Math.max(p * unit, 1.5);
        return (
          <g key={size}>
            <rect
              x={cx - 14}
              y={base - hh}
              width="28"
              height={hh}
              rx="1"
              className={`${styles.body} ${styles.amber}`}
            />
            <text
              x={cx}
              y={base - hh - 4}
              textAnchor="middle"
              className={`${styles.tiny} ${styles.white}`}
            >
              {label}
            </text>
            <Say x={cx} y={126}>
              {size}
            </Say>
          </g>
        );
      })}
      <Say x={206} y={140} tone="muted">
        share risked a trade
      </Say>
      <Say x={206} y={152} tone="muted">
        made up, worked out exactly
      </Say>
    </>
  );
}

// ─── Lesson 86 (chapter 24, 2026-12-22): paper first, rules fixed ───
// Drawn. Every figure is made up and rounded, fees in: eight trades (one +2R, seven -1R, total -5R) and Zoe's 25 (six +2.0R,
// three +1.5R, 16 -1.0R; the running total lows at -3.0R after trades 6 and 20 and ends at +0.5R). Green and red only mark profit
// and loss; no id is used, so no useId.

const PeekForward = peek([
  { Icon: Lock, line1: 'Rules', line2: 'frozen' },
  { Icon: Stack, line1: 'Read', line2: 'a batch' },
  { Icon: Eye, line1: 'Check', line2: 'first' },
  { Icon: Notebook, line1: 'Keep', line2: 'numbers' },
]);

/** Eight made-up trades: one win of +2R, then seven stops of -1R, -5R in all */
function OneInEight() {
  const zero = 66;
  const unit = 20;
  const rs = [2, -1, -1, -1, -1, -1, -1, -1];
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={19} tone="muted">
        Zoe’s first eight trades
      </Say>
      <line x1="104" x2="308" y1={zero} y2={zero} className={`${styles.stroke} ${styles.muted}`} />
      {rs.map((r, i) => (
        <rect
          key={i}
          x={112 + i * 24}
          y={r > 0 ? zero - r * unit : zero}
          width="14"
          height={Math.abs(r) * unit}
          rx="1"
          className={`${styles.body} ${r > 0 ? styles.up : styles.down}`}
        />
      ))}
      <Say x={119} y={zero - 2 * unit - 4} tone="up">
        +2R
      </Say>
      <Say x={191} y={zero + unit + 12} tone="down">
        seven stops, −1R each
      </Say>
      <Say x={206} y={128}>
        −5R in all
      </Say>
      <Say x={206} y={146} tone="muted">
        made up
      </Say>
    </>
  );
}

/** Zoe's 25 made-up trades in R, in order, and their running total */
const BATCH_RS = [
  -1, -1, 2, -1, -1, -1, 1.5, -1, 2, -1, -1, 2, -1, -1, 1.5, -1, 2, -1, -1, -1, 2, -1, 1.5, -1, 2,
];
const BATCH_TOTALS = BATCH_RS.reduce<number[]>(
  (all, r) => [...all, (all[all.length - 1] ?? 0) + r],
  []
);

function BatchBars() {
  const base = 66;
  const unit = 10;
  const x = (i: number) => 112 + i * 8;
  const d = BATCH_TOTALS.map((t, i) => `${i === 0 ? 'M' : 'L'} ${x(i)} ${base - t * unit}`).join(
    ' '
  );
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={19} tone="muted">
        one batch of 25 trades, in R
      </Say>
      <line x1="104" x2="308" y1={base} y2={base} className={`${styles.stroke} ${styles.muted}`} />
      {BATCH_RS.map((r, i) => (
        <rect
          key={i}
          x={x(i) - 2.5}
          y={r > 0 ? base - r * unit : base}
          width="5"
          height={Math.abs(r) * unit}
          className={`${styles.body} ${r > 0 ? styles.up : styles.down}`}
        />
      ))}
      <path d={d} className={`${styles.stroke} ${styles.white}`} />
      {[5, 19].map((i) => (
        <circle
          key={i}
          cx={x(i)}
          cy={base - BATCH_TOTALS[i] * unit}
          r="3"
          className={`${styles.body} ${styles.amber}`}
        />
      ))}
      <Say x={x(5)} y={base + 52} tone="amber">
        low −3.0R
      </Say>
      <Say x={x(19)} y={base + 52} tone="amber">
        low −3.0R
      </Say>
      <Say x={300} y={34} anchor="end" tone="amber">
        ends +0.5R
      </Say>
      <Say x={206} y={140}>
        9 wins, 16 losses
      </Say>
      <Say x={206} y={152} tone="muted">
        made up, rounded, fees in
      </Say>
    </>
  );
}

// ─── Lesson 87 (chapter 25, 2026-12-22): after a loss ───
// Drawn. Every figure is made up: a loss of 12.00; a coin of +100 against a coin of -100; the risks 100, 200, 400 and 800 on a
// 10,000 account (1,500 in all, 15%; four flat 1% bets, 400, 4%). Green and red mark profit and loss only (+100, -100, the 12.00 and
// the four losses); the urge's Buy button is amber, not green. No id is used, so no useId.

const PeekAfterLoss = peek([
  { Icon: TrendDown, line1: 'Loss', line2: 'pain' },
  { Icon: ArrowUUpLeft, line1: 'Win it', line2: 'back' },
  { Icon: PersonSimpleRun, line1: 'Chase', line2: 'a loss' },
  { Icon: Note, line1: 'First', line2: 'step' },
]);

/** The same stop, two rooms: the plan (a note, the loss) and the urge (a hand over a Buy button) */
function LossTwoRooms() {
  return (
    <>
      <rect x="96" y="6" width="104" height="150" rx="10" className={styles.panel} />
      <rect x="212" y="6" width="104" height="150" rx="10" className={styles.panel} />
      <Say x={148} y={24} tone="muted">
        Plan
      </Say>
      <Say x={264} y={24} tone="muted">
        Urge
      </Say>
      <Note weight={DUO} x={132} y={36} size={32} className={styles.white} />
      <Say x={148} y={86}>
        stop hit,
      </Say>
      <Say x={148} y={100}>
        plan kept
      </Say>
      <Say x={148} y={122} tone="down">
        −12.00
      </Say>
      <CursorClick weight={DUO} x={248} y={36} size={32} className={styles.white} />
      <rect
        x="236"
        y="78"
        width="56"
        height="28"
        rx="6"
        className={`${styles.stroke} ${styles.amber}`}
      />
      <Say x={264} y={96} tone="amber">
        Buy
      </Say>
      <Say x={206} y={150} tone="muted">
        made up
      </Say>
    </>
  );
}

/** A balance: the coin of +100 on the left, the coin of -100 on the right, the heavier pan lower */
function LossScale() {
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <line x1="206" x2="206" y1="38" y2="124" className={`${styles.stroke} ${styles.muted}`} />
      <line x1="184" x2="228" y1="124" y2="124" className={`${styles.stroke} ${styles.muted}`} />
      <line x1="146" x2="266" y1="28" y2="48" className={`${styles.stroke} ${styles.white}`} />
      <circle cx="206" cy="38" r="4" className={`${styles.body} ${styles.white}`} />
      <path
        d="M 146 28 L 128 66 M 146 28 L 164 66"
        className={`${styles.stroke} ${styles.muted}`}
      />
      <path
        d="M 266 48 L 248 90 M 266 48 L 284 90"
        className={`${styles.stroke} ${styles.muted}`}
      />
      <path d="M 124 66 L 168 66" className={`${styles.stroke} ${styles.white}`} />
      <path d="M 244 90 L 288 90" className={`${styles.stroke} ${styles.white}`} />
      <circle cx="146" cy="55" r="10" className={`${styles.body} ${styles.amber}`} />
      <circle cx="266" cy="79" r="10" className={`${styles.body} ${styles.amber}`} />
      <Say x={146} y={84} tone="up">
        +100
      </Say>
      <Say x={266} y={108} tone="down">
        −100
      </Say>
      <Say x={206} y={146} tone="muted">
        same size, different weight
      </Say>
    </>
  );
}

/** The risk doubled after each loss on a made-up 10,000 account: 100, 200, 400, 800 */
function DoubleBars() {
  const base = 40; // losses hang below the line (wins would sit above it)
  const unit = 0.07;
  const risks = [100, 200, 400, 800];
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={19} tone="muted">
        risk doubled after each loss
      </Say>
      <line x1="104" x2="308" y1={base} y2={base} className={`${styles.stroke} ${styles.muted}`} />
      {risks.map((r, i) => {
        const cx = 134 + i * 52;
        return (
          <g key={r}>
            <rect
              x={cx - 14}
              y={base}
              width="28"
              height={r * unit}
              rx="1"
              className={`${styles.body} ${styles.down}`}
            />
            <Say x={cx} y={base + r * unit + 11} tone="down">
              {String(r)}
            </Say>
            <Say x={cx} y={base - 6} tone="muted">
              {`loss ${i + 1}`}
            </Say>
          </g>
        );
      })}
      <Say x={206} y={127}>
        lost 1,500: 15% of 10,000
      </Say>
      <Say x={206} y={139}>
        four flat 1% bets: 400, 4%
      </Say>
      <Say x={206} y={151} tone="muted">
        made up, fees left out
      </Say>
    </>
  );
}

// ─── Lesson 88 (chapter 25, 2026-12-22): too sure, too busy ───
// Drawn. Every figure is made up: a list of 20 trades (nine wins up in green, eleven losses down in red, one run of three wins ringed:
// trades 5 to 7). Green and red mark up and down only. The door has no text (decorative): a queue of people at a door, the first
// of them wondering. Ids: none, so no useId.

const PeekTooSure = peek([
  { Icon: TrendUp, line1: 'Win', line2: 'streak' },
  { Icon: Receipt, line1: 'Busy', line2: 'week' },
  { Icon: PersonSimpleRun, line1: 'Hurry', line2: 'to join' },
  { Icon: ShieldCheck, line1: 'Steady', line2: 'size' },
]);

/** One made-up list of 20 trades: 1 is a win. Trades 5, 6 and 7 are the only run of three wins */
const STREAK_LIST = [0, 1, 0, 0, 1, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 0, 1, 0, 0];

function StreakBars() {
  const base = 78;
  const x = (i: number) => 112 + i * 10;
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={19} tone="muted">
        20 trades, in order
      </Say>
      <line x1="104" x2="308" y1={base} y2={base} className={`${styles.stroke} ${styles.muted}`} />
      {STREAK_LIST.map((w, i) => (
        <rect
          key={i}
          x={x(i) - 3}
          y={w ? base - 22 : base}
          width="6"
          height="22"
          rx="1"
          className={`${styles.body} ${w ? styles.up : styles.down}`}
        />
      ))}
      <rect
        x={x(4) - 6}
        y={base - 28}
        width="32"
        height="32"
        rx="4"
        className={`${styles.stroke} ${styles.amber} ${styles.dashed}`}
      />
      <Say x={x(5)} y={base - 34} tone="amber">
        three wins in a row
      </Say>
      <Say x={206} y={122}>
        9 wins up, 11 losses down
      </Say>
      <Say x={206} y={146} tone="muted">
        made up
      </Say>
    </>
  );
}

/** A queue at a door: the first person wonders, the rest are already in line */
function FomoDoor() {
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <rect
        x="262"
        y="40"
        width="38"
        height="84"
        rx="4"
        className={`${styles.stroke} ${styles.amber}`}
      />
      <circle cx="292" cy="84" r="2.5" className={`${styles.body} ${styles.amber}`} />
      {[170, 200, 230].map((cx) => (
        <User key={cx} weight={DUO} x={cx - 14} y={78} size={28} className={styles.white} />
      ))}
      <User weight={DUO} x={110} y={78} size={28} className={styles.amber} />
      <Question weight={DUO} x={113} y={46} size={22} className={styles.amber} />
      <PathArrow
        points={[
          [236, 100],
          [256, 100],
        ]}
        className={styles.muted}
      />
    </>
  );
}

// ─── Lesson 89 (chapter 25, 2026-12-22): stories we tell ourselves ───
// Drawn. Every figure is made up: 1,000 traders in a coin-flip game, 16 of them green six months in a row (15.625 rounded; 984 are
// not on the list); SunCoin bought at 10.00 and now 7.00, down 30%. The lit dots are amber, not green: they mark who is on the list,
// not a profit. Red only for the loss. No id is used, so no useId.

const PeekStories = peek([
  { Icon: Notebook, line1: 'Agree', line2: 'only' },
  { Icon: UsersThree, line1: 'Winners', line2: 'only' },
  { Icon: Receipt, line1: 'Price', line2: 'paid' },
  { Icon: MagnifyingGlass, line1: 'Own', line2: 'records' },
]);

/** 1,000 dots in 50 columns and 20 rows; 16 lit, spread by a step coprime to 1,000 (so none repeats) */
const LEADER_LIT = new Set(Array.from({ length: 16 }, (_, i) => (i * 61 + 7) % 1000));

/** A page of winners: 16 lit dots among 1,000, what luck alone gives in a coin-flip game */
function Leaderboard() {
  const dots = Array.from({ length: 1000 }, (_, i) => i);
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={19} tone="muted">
        1,000 traders
      </Say>
      {dots.map((i) => {
        const lit = LEADER_LIT.has(i);
        return (
          <circle
            key={i}
            cx={110 + (i % 50) * 3.9}
            cy={28 + Math.floor(i / 50) * 4.4}
            r={lit ? 1.9 : 1.2}
            className={`${styles.body} ${lit ? styles.amber : styles.muted}`}
          />
        );
      })}
      <Say x={206} y={125} tone="amber">
        16 green six months running
      </Say>
      <Say x={206} y={138}>
        984 are not on the list
      </Say>
      <Say x={206} y={151} tone="muted">
        made up: luck alone
      </Say>
    </>
  );
}

/** A price tag on a coin sinking under a wavy line: what she paid, what it is now */
function SunkTag() {
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <rect
        x="114"
        y="28"
        width="72"
        height="26"
        rx="4"
        className={`${styles.stroke} ${styles.white}`}
      />
      <Say x={150} y={45}>
        paid 10.00
      </Say>
      <line x1="150" x2="150" y1="54" y2="94" className={`${styles.stroke} ${styles.muted}`} />
      <circle cx="150" cy="108" r="16" className={`${styles.body} ${styles.amber}`} />
      <path
        d="M 104 100 q 12 -8 24 0 t 24 0 t 24 0 t 24 0 t 24 0 t 24 0 t 24 0 t 24 0"
        className={`${styles.stroke} ${styles.muted}`}
      />
      <Say x={248} y={50}>
        now 7.00
      </Say>
      <Say x={248} y={66} tone="down">
        down 30%
      </Say>
      <Say x={206} y={148} tone="muted">
        made up, fees left out
      </Say>
    </>
  );
}

// ─── Lesson 90 (chapter 25, 2026-12-22): staying steady ───
// Drawn. Every figure is made up: one tall red candle (a fall) over a Close button; an if-then card, "down 2% today" then "stop for
// the day" (the 2% a day example of Lesson 25), with a seat-belt strap along its bottom edge. Red marks only the falling candle; the
// tick, the arrow and the buckle are amber and white. No id is used, so no useId.

const PeekSteady = peek([
  { Icon: Eye, line1: 'Notice', line2: 'the urge' },
  { Icon: Clock, line1: 'Pause', line2: 'ten min' },
  { Icon: ListChecks, line1: 'If-then', line2: 'rule' },
  { Icon: Moon, line1: 'Rest', line2: 'a result' },
]);

/** A phone with one tall red candle, and a pointer hovering over its Close button */
function RedCandle() {
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <rect
        x="166"
        y="14"
        width="80"
        height="138"
        rx="12"
        className={`${styles.stroke} ${styles.white}`}
      />
      <line x1="206" x2="206" y1="30" y2="106" className={`${styles.stroke} ${styles.down}`} />
      <rect
        x="196"
        y="40"
        width="20"
        height="52"
        rx="1"
        className={`${styles.body} ${styles.down}`}
      />
      <rect
        x="178"
        y="116"
        width="56"
        height="22"
        rx="6"
        className={`${styles.stroke} ${styles.amber}`}
      />
      <Say x={206} y={131} tone="amber">
        Close
      </Say>
      <CursorClick weight={DUO} x={222} y={96} size={24} className={styles.white} />
      <Say x={131} y={66} tone="down">
        one tall
      </Say>
      <Say x={131} y={79} tone="down">
        red candle
      </Say>
      <Say x={282} y={84} tone="muted">
        made up
      </Say>
    </>
  );
}

/** One card: If (a visible trigger, with a tick) then Then (one action); a seat-belt strap under it */
function IfThenCard() {
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <rect
        x="116"
        y="22"
        width="78"
        height="64"
        rx="6"
        className={`${styles.stroke} ${styles.white}`}
      />
      <Say x={148} y={40} tone="amber">
        If
      </Say>
      <path d="M 160 33 l 4 4 l 8 -9" className={`${styles.stroke} ${styles.amber}`} />
      <Say x={155} y={62}>
        down 2%
      </Say>
      <Say x={155} y={75}>
        today
      </Say>
      <PathArrow
        points={[
          [198, 54],
          [214, 54],
        ]}
        className={styles.muted}
      />
      <rect
        x="218"
        y="22"
        width="78"
        height="64"
        rx="6"
        className={`${styles.stroke} ${styles.white}`}
      />
      <Say x={257} y={40} tone="amber">
        Then
      </Say>
      <Say x={257} y={62}>
        stop for
      </Say>
      <Say x={257} y={75}>
        the day
      </Say>
      <rect
        x="108"
        y="108"
        width="196"
        height="8"
        rx="3"
        className={`${styles.body} ${styles.muted}`}
      />
      <rect
        x="196"
        y="102"
        width="20"
        height="20"
        rx="3"
        className={`${styles.stroke} ${styles.amber}`}
      />
      <Say x={206} y={146} tone="muted">
        written before, like a belt
      </Say>
    </>
  );
}

// ─── Lesson 91 (chapter 26, 2026-12-22): practice money, real money ───
// Drawn. Two rooms with the same coin, Practice and Real (no figures); four bars for the real daily closes of 2 to 5 December 2026
// (Bybit v5 kline, BTCUSDT spot, UTC), each bar as tall as its close above a 30,000 floor, so the heights are in proportion; the first bar
// is the buy day (white), the three lower closes are the fall (red, a loss). No id is used, so no useId.

const PeekPracticeLive = peek([
  { Icon: Money, line1: 'Paper', line2: 'money' },
  { Icon: Prohibit, line1: 'What it', line2: 'leaves out' },
  { Icon: Gauge, line1: 'Heavier', line2: 'loss' },
  { Icon: MagnifyingGlass, line1: 'What it', line2: 'tells you' },
]);

/** Two rooms, the same coin and the same rules in each: practice and real */
function TwoRooms() {
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <rect
        x="108"
        y="16"
        width="92"
        height="100"
        rx="6"
        className={`${styles.stroke} ${styles.white}`}
      />
      <rect
        x="212"
        y="16"
        width="92"
        height="100"
        rx="6"
        className={`${styles.stroke} ${styles.amber}`}
      />
      <Say x={154} y={36}>
        Practice
      </Say>
      <Say x={258} y={36} tone="amber">
        Real
      </Say>
      <circle cx="154" cy="68" r="16" className={`${styles.body} ${styles.amber}`} />
      <circle cx="258" cy="68" r="16" className={`${styles.body} ${styles.amber}`} />
      <Say x={154} y={106}>
        same rules
      </Say>
      <Say x={258} y={106}>
        same rules
      </Say>
      <Say x={206} y={142} tone="muted">
        same coin, made up
      </Say>
    </>
  );
}

/** The real closes of 2 to 5 December 2026 as four bars, in proportion above a 30,000 floor */
function BtcFallBars() {
  const closes = [58934.2, 52851.1, 45490.8, 43081.3];
  const days = ['2 Dec', '3 Dec', '4 Dec', '5 Dec'];
  const labels = ['58,934.20', '52,851.10', '45,490.80', '43,081.30'];
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      {closes.map((close, i) => {
        const h = ((close - 30000) / 30000) * 100;
        const cx = 128 + i * 52;
        return (
          <g key={days[i]}>
            <rect
              x={cx - 15}
              y={132 - h}
              width="30"
              height={h}
              rx="2"
              className={`${styles.body} ${i === 0 ? styles.white : styles.down}`}
            />
            <Say x={cx} y={132 - h - 5}>
              {labels[i]}
            </Say>
            <Say x={cx} y={147} tone="muted">
              {days[i]}
            </Say>
          </g>
        );
      })}
      <Say x={262} y={22} tone="down">
        down 26.9%
      </Say>
    </>
  );
}

// ─── Lesson 92 (chapter 26, 2026-12-22): a fair check of your practice log ───
// Drawn. Made up: two accounts of six monthly results in percent, added, not compounded (Lena +2.0, +1.5, −0.5, +1.0, +1.8, +0.2;
// Zoe +8.0, −5.0, +7.0, −6.0, +4.0, −2.0, both +6.0); 24 trades of one account (9 wins of 32.00 = 288.00, 15 losses of 10.00 = 150.00,
// net 138.00); a pattern of lit dots, the same share on a short list and on a longer one (no figure). Real, as the fallback of the two
// chart scenes: Bitcoin's average daily range, 2.25% (5 Jul to 18 Aug 2026) against 6.56% (20 Nov to 20 Dec), moves +1.7% and −21.2%;
// the highest and lowest close of 20 Jun to 20 Dec, 86,616.30 (21 Sep) and 43,081.30 (5 Dec), a fall of 50.3% (Bybit v5 kline, BTCUSDT
// spot, UTC). Green and red mark gains and losses only; no id is used, so no useId.

const PeekReadyCheck = peek([
  { Icon: CalendarBlank, line1: 'What the', line2: 'weeks held' },
  { Icon: ListChecks, line1: 'Enough', line2: 'trades' },
  { Icon: Gauge, line1: 'Rate, size', line2: 'worst run' },
  { Icon: PencilSimple, line1: 'Write it', line2: 'down' },
]);

/** Two rows of six monthly bars, in percent added: the same total, a shallow worst month and a deep one */
function MonthBars() {
  const rows = [
    {
      name: 'Lena',
      base: 44,
      title: 'Lena · total +6.0 · worst −0.5',
      months: [2.0, 1.5, -0.5, 1.0, 1.8, 0.2],
    },
    {
      name: 'Zoe',
      base: 114,
      title: 'Zoe · total +6.0 · worst −6.0',
      months: [8.0, -5.0, 7.0, -6.0, 4.0, -2.0],
    },
  ];
  const unit = 2.5;
  const fmt = (v: number) => `${v < 0 ? '−' : '+'}${Math.abs(v).toFixed(1)}`;
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      {rows.map(({ name, base, title, months }, r) => (
        <g key={name}>
          <Say x={206} y={r === 0 ? 19 : 78}>
            {title}
          </Say>
          <line
            x1="104"
            x2="308"
            y1={base}
            y2={base}
            className={`${styles.stroke} ${styles.muted}`}
          />
          {months.map((m, i) => {
            const cx = 150 + i * 28;
            const h = Math.abs(m) * unit;
            return (
              <g key={i}>
                <rect
                  x={cx - 8}
                  y={m >= 0 ? base - h : base}
                  width="16"
                  height={h}
                  className={`${styles.body} ${m >= 0 ? styles.up : styles.down}`}
                />
                <Say x={cx} y={m >= 0 ? base - h - 3 : base + h + 11} tone={m >= 0 ? 'up' : 'down'}>
                  {fmt(m)}
                </Say>
                {m < 0 && (
                  <Say x={cx} y={base + h + 22} tone="down">
                    loss
                  </Say>
                )}
              </g>
            );
          })}
        </g>
      ))}
    </>
  );
}

/** A short list of dots and a longer one, the same share lit in each (no figure on it) */
function SampleDots() {
  const lit = (i: number) => i % 5 === 0 || i % 5 === 2;
  const dot = (key: string, cx: number, cy: number, on: boolean, r: number) => (
    <circle
      key={key}
      cx={cx}
      cy={cy}
      r={r}
      className={`${styles.body} ${on ? styles.white : styles.muted}`}
    />
  );
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      {Array.from({ length: 20 }, (_, i) =>
        dot(`s${i}`, 114 + (i % 5) * 12, 40 + Math.floor(i / 5) * 12, lit(i), 3.5)
      )}
      {Array.from({ length: 80 }, (_, i) =>
        dot(`l${i}`, 180 + (i % 20) * 6.5, 40 + Math.floor(i / 20) * 12, lit(i), 2.2)
      )}
      <Say x={138} y={104}>
        a short list
      </Say>
      <Say x={243} y={104}>
        a longer list
      </Say>
      <Say x={206} y={140} tone="muted">
        same pattern, made up
      </Say>
    </>
  );
}

/** One account's 24 trades: 9 wins of 32.00 up, 15 losses of 10.00 down, net 138.00 */
function WinLossBlocks() {
  const base = 76;
  const unit = 0.16;
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <line x1="104" x2="308" y1={base} y2={base} className={`${styles.stroke} ${styles.muted}`} />
      <rect
        x="135"
        y={base - 288 * unit}
        width="50"
        height={288 * unit}
        className={`${styles.body} ${styles.up}`}
      />
      <rect
        x="225"
        y={base}
        width="50"
        height={150 * unit}
        className={`${styles.body} ${styles.down}`}
      />
      <Say x={160} y={base - 288 * unit - 4} tone="up">
        wins 288.00
      </Say>
      <Say x={160} y={base + 13} tone="muted">
        9 × 32.00
      </Say>
      <Say x={250} y={base - 6} tone="muted">
        15 × 10.00
      </Say>
      <Say x={250} y={base + 150 * unit + 13} tone="down">
        losses 150.00
      </Say>
      <Say x={206} y={130}>
        net 138.00 over 24 trades
      </Say>
      <Say x={206} y={146} tone="muted">
        made up, after fees
      </Say>
    </>
  );
}

/** Bitcoin's average daily range in a quiet stretch and a fast one, and what each stretch did */
function TwoStretchBars() {
  const base = 112;
  const unit = 11;
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <line x1="104" x2="308" y1={base} y2={base} className={`${styles.stroke} ${styles.muted}`} />
      <rect
        x="130"
        y={base - 2.25 * unit}
        width="44"
        height={2.25 * unit}
        className={`${styles.body} ${styles.white}`}
      />
      <rect
        x="230"
        y={base - 6.56 * unit}
        width="44"
        height={6.56 * unit}
        className={`${styles.body} ${styles.amber}`}
      />
      <Say x={152} y={base - 2.25 * unit - 4}>
        2.25% a day
      </Say>
      <Say x={252} y={base - 6.56 * unit - 4} tone="amber">
        6.56% a day
      </Say>
      <Say x={152} y={base + 13} tone="muted">
        5 Jul to 18 Aug
      </Say>
      <Say x={252} y={base + 13} tone="muted">
        20 Nov to 20 Dec
      </Say>
      <Say x={152} y={base + 28} tone="up">
        moved +1.7%
      </Say>
      <Say x={252} y={base + 28} tone="down">
        moved −21.2%
      </Say>
    </>
  );
}

/** Bitcoin's highest close of six months and its lowest, as two bars in proportion: down 50.3% */
function HalfFallBars() {
  const base = 124;
  const peak = 100;
  const low = (43081.3 / 86616.3) * peak;
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <line x1="104" x2="308" y1={base} y2={base} className={`${styles.stroke} ${styles.muted}`} />
      <rect
        x="130"
        y={base - peak}
        width="44"
        height={peak}
        className={`${styles.body} ${styles.white}`}
      />
      <rect
        x="230"
        y={base - low}
        width="44"
        height={low}
        className={`${styles.body} ${styles.down}`}
      />
      <Say x={152} y={base - peak - 4}>
        86,616.30
      </Say>
      <Say x={252} y={base - low - 4} tone="down">
        43,081.30
      </Say>
      <Say x={152} y={base + 13} tone="muted">
        21 Sep, close
      </Say>
      <Say x={252} y={base + 13} tone="muted">
        5 Dec, close
      </Say>
      <Say x={206} y={34} tone="down">
        down 50.3%
      </Say>
      <Say x={206} y={150} tone="muted">
        20 Dec: still 46.4% under the peak
      </Say>
    </>
  );
}

// ─── Lesson 93 (chapter 26, 2026-12-22): money rules, written first ───
// Drawn, all made up. `twoSizes`: 1% of a 10,000.00 account (100.00) against 1% of a 750.00 account (7.50), two bars in proportion
// (the second is 13.3 times shorter); `flatCostBars`: the same flat 1.00 as 1% of 100.00 and 0.05% of 2,000.00, two bars in proportion
// (20 times); an envelope; a month with one circled day; a ladder of three steps; a jar with a coin sliding out (120.00 gain, 30.00 out,
// 90.00 stays). Amber and white only: green and red are for gains and losses, and nothing here is one. No id is used, so no useId.

const PeekMoneyRules = peek([
  { Icon: EnvelopeSimple, line1: 'Risk', line2: 'capital' },
  { Icon: Coins, line1: 'Small', line2: 'account' },
  { Icon: CalendarBlank, line1: 'Review and', line2: 'growth' },
  { Icon: PencilSimple, line1: 'Rule and', line2: 'reason' },
]);

/** Two bars for 1% of two accounts, in proportion: 100.00 of 10,000.00 and 7.50 of 750.00 */
function TwoSizes() {
  const full = 150;
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={108} y={24} anchor="start">
        practice, 10,000.00
      </Say>
      <rect
        x="108"
        y="30"
        width={full}
        height="14"
        rx="2"
        className={`${styles.body} ${styles.amber}`}
      />
      <Say x={264} y={42} anchor="start" tone="amber">
        100.00
      </Say>
      <Say x={108} y={74} anchor="start">
        small account, 750.00
      </Say>
      <rect
        x="108"
        y="80"
        width={full * 0.075}
        height="14"
        rx="2"
        className={`${styles.body} ${styles.amber}`}
      />
      <Say x={126} y={92} anchor="start" tone="amber">
        7.50
      </Say>
      <Say x={206} y={126} tone="muted">
        both are 1%, made up
      </Say>
      <Say x={206} y={144} tone="amber">
        same rule, a bar 13 times shorter
      </Say>
    </>
  );
}

/** An envelope with a bill and a coin: the money you could lose without touching the rent */
function RiskEnvelope() {
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={24}>
        a hobby envelope
      </Say>
      <rect
        x="150"
        y="40"
        width="112"
        height="68"
        rx="6"
        className={`${styles.stroke} ${styles.white}`}
      />
      <path
        d="M150 44 L206 82 L262 44"
        className={`${styles.stroke} ${styles.white}`}
        fill="none"
      />
      <Money weight={DUO} x={166} y={74} size={26} className={styles.amber} />
      <Coins weight={DUO} x={222} y={74} size={26} className={styles.amber} />
      <Say x={206} y={128} tone="muted">
        empty: the hobby pauses
      </Say>
      <Say x={206} y={146} tone="amber">
        the rent is still paid, made up
      </Say>
    </>
  );
}

/** The same flat 1.00 as a share of a small amount and of a large one, in proportion */
function FlatCostBars() {
  const full = 150;
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={108} y={24} anchor="start">
        a small amount, 100.00
      </Say>
      <rect
        x="108"
        y="30"
        width={full}
        height="14"
        rx="2"
        className={`${styles.body} ${styles.amber}`}
      />
      <Say x={264} y={42} anchor="start" tone="amber">
        1%
      </Say>
      <Say x={108} y={74} anchor="start">
        a large amount, 2,000.00
      </Say>
      <rect
        x="108"
        y="80"
        width={full * 0.05}
        height="14"
        rx="2"
        className={`${styles.body} ${styles.amber}`}
      />
      <Say x={122} y={92} anchor="start" tone="amber">
        0.05%
      </Say>
      <Say x={206} y={126} tone="muted">
        the same flat 1.00, made up
      </Say>
      <Say x={206} y={144} tone="amber">
        20 times the share
      </Say>
    </>
  );
}

/** A month of days with one circled as the review date */
function ReviewCalendar() {
  const days = Array.from({ length: 28 }, (_, i) => i);
  const at = (i: number) => ({ cx: 138 + (i % 7) * 24, cy: 40 + Math.floor(i / 7) * 20 });
  const mark = at(21);
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={22}>
        a month, made up
      </Say>
      {days.map((i) => (
        <circle
          key={i}
          cx={at(i).cx}
          cy={at(i).cy}
          r="3.5"
          className={`${styles.body} ${styles.muted}`}
        />
      ))}
      <circle
        cx={mark.cx}
        cy={mark.cy}
        r="10"
        className={`${styles.stroke} ${styles.amber}`}
        fill="none"
      />
      <Say x={206} y={126} tone="amber">
        review date: change a rule only here
      </Say>
      <Say x={206} y={144} tone="muted">
        not on a bad day
      </Say>
    </>
  );
}

/** A ladder of three steps: size 1 is the start, each higher one comes after a review */
function SizeSteps() {
  const base = 112;
  const steps = [
    { x: 122, h: 28, name: 'size 1', note: 'start' },
    { x: 180, h: 52, name: 'size 2', note: 'a review' },
    { x: 238, h: 76, name: 'size 3', note: 'a review' },
  ];
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      {steps.map((s) => (
        <g key={s.name}>
          <rect
            x={s.x}
            y={base - s.h}
            width="52"
            height={s.h}
            rx="2"
            className={`${styles.body} ${styles.amber}`}
          />
          <Say x={s.x + 26} y={base - s.h - 5}>
            {s.name}
          </Say>
          <Say x={s.x + 26} y={base + 13} tone="muted">
            {s.note}
          </Say>
        </g>
      ))}
      <Say x={206} y={146} tone="amber">
        one rung at a time, made up
      </Say>
    </>
  );
}

/** A jar with a gain of 120.00, one coin sliding out to a separate box: 30.00 out, 90.00 stays */
function MoneyOut() {
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={150} y={24}>
        gain 120.00
      </Say>
      <Jar weight={DUO} x={122} y={32} size={56} className={styles.amber} />
      <PathArrow
        points={[
          [184, 62],
          [236, 62],
        ]}
        className={styles.amber}
      />
      <Wallet weight={DUO} x={242} y={40} size={44} className={styles.white} />
      <Say x={264} y={34} tone="amber">
        30.00 out
      </Say>
      <Say x={150} y={104} tone="white">
        90.00 stays
      </Say>
      <Say x={206} y={130} tone="muted">
        decide before the gain exists
      </Say>
      <Say x={206} y={146} tone="muted">
        a made-up share, not advice
      </Say>
    </>
  );
}

// ─── Lesson 94 (chapter 26, 2026-12-22): check the place before the trade ───
// Drawn, all made up. `loginLocked` has no text; `placeChecklist` three checks that cost nothing; `lockCodes` a password and a code
// opening a lock, recovery codes kept on paper; `microTest` a coin, a fee slip and a stop line; `testFeeBars` the sums of card 8
// (10.00 at 0.1% each way: 0.01, 0.01, 0.02, 0.2%), words only, no bars, so nothing to be out of scale; `wayIn` four second ways in;
// `recordsSheet` five column heads over two empty rows; `neverGoLive` two signposts, not yet and never. Amber and white only: green and
// red are for gains and losses, and nothing here is one. No id is used, so no useId.

const PeekPlatformCheck = peek([
  { Icon: MagnifyingGlass, line1: 'Check the', line2: 'place' },
  { Icon: LockKey, line1: 'Lock the', line2: 'account' },
  { Icon: Coins, line1: 'A tiny', line2: 'test' },
  { Icon: Notebook, line1: 'Keep', line2: 'records' },
]);

/** A phone with a crossed-out message beside a locked door: the code went to the old phone */
function LoginLocked() {
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <DeviceMobile weight={DUO} x={116} y={52} size={52} className={styles.white} />
      <EnvelopeSimple weight={DUO} x={182} y={60} size={36} className={styles.muted} />
      <line x1="176" x2="224" y1="56" y2="104" className={`${styles.stroke} ${styles.amber}`} />
      <rect
        x="244"
        y="40"
        width="56"
        height="84"
        rx="6"
        className={`${styles.stroke} ${styles.white}`}
      />
      <Lock weight={DUO} x={252} y={64} size={40} className={styles.amber} />
    </>
  );
}

/** Three checks that cost no money, each with an empty tick box */
function PlaceChecklist() {
  const rows = ['licensed where you live?', 'fees easy to find?', 'how it handled trouble'];
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={24} tone="muted">
        three checks, no deposit
      </Say>
      {rows.map((text, i) => {
        const y = 52 + i * 30;
        return (
          <g key={text}>
            <rect
              x="112"
              y={y - 12}
              width="16"
              height="16"
              rx="3"
              className={`${styles.stroke} ${styles.amber}`}
            />
            <Say x={138} y={y} anchor="start">
              {text}
            </Say>
          </g>
        );
      })}
      <Say x={206} y={146} tone="muted">
        read first, pay nothing
      </Say>
    </>
  );
}

/** A password and a code from a phone open a lock; recovery codes sit on paper beside it */
function LockCodes() {
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Key weight={DUO} x={112} y={26} size={34} className={styles.amber} />
      <Say x={158} y={50} tone="muted">
        +
      </Say>
      <DeviceMobile weight={DUO} x={170} y={26} size={34} className={styles.white} />
      <PathArrow
        points={[
          [214, 43],
          [240, 43],
        ]}
        className={styles.muted}
      />
      <LockKey weight={DUO} x={248} y={22} size={44} className={styles.amber} />
      <Say x={129} y={78}>
        password
      </Say>
      <Say x={187} y={78}>
        a code
      </Say>
      <Say x={270} y={78}>
        locked
      </Say>
      <Note weight={DUO} x={114} y={98} size={32} className={styles.white} />
      <Say x={154} y={112} anchor="start">
        recovery codes
      </Say>
      <Say x={154} y={128} anchor="start" tone="amber">
        kept on paper, offline
      </Say>
    </>
  );
}

/** A small coin, a fee slip and a dashed stop line: what a tiny test order lets you watch */
function MicroTest() {
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Coins weight={DUO} x={122} y={32} size={36} className={styles.amber} />
      <Receipt weight={DUO} x={188} y={32} size={36} className={styles.white} />
      <line
        x1="252"
        x2="296"
        y1="52"
        y2="52"
        className={`${styles.stroke} ${styles.amber} ${styles.dashed}`}
      />
      <Say x={140} y={92}>
        tiny order
      </Say>
      <Say x={206} y={92}>
        fee line
      </Say>
      <Say x={274} y={92}>
        stop line
      </Say>
      <Say x={206} y={124} tone="amber">
        it waits and can be cancelled
      </Say>
      <Say x={206} y={144} tone="muted">
        made up
      </Say>
    </>
  );
}

/** The sums of a made-up 10.00 buy and sell at 0.1% each way, in words */
function TestFeeBars() {
  const rows: { name: string; value: string; y: number }[] = [
    { name: 'buy 10.00 USDT', value: 'fee 0.01', y: 28 },
    { name: 'sell 10.00 USDT', value: 'fee 0.01', y: 50 },
    { name: 'both fees', value: '0.02', y: 80 },
    { name: '0.02 of 10.00', value: '0.2%', y: 102 },
  ];
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      {rows.map((r) => (
        <g key={r.name}>
          <Say x={108} y={r.y} anchor="start">
            {r.name}
          </Say>
          <Say x={304} y={r.y} anchor="end" tone="amber">
            {r.value}
          </Say>
        </g>
      ))}
      <line x1="108" x2="304" y1="62" y2="62" className={`${styles.stroke} ${styles.muted}`} />
      <Say x={206} y={132} tone="muted">
        0.1% each way, made up
      </Say>
      <Say x={206} y={148} tone="muted">
        a real place’s rates are its own
      </Say>
    </>
  );
}

/** Four ways in when the usual one fails */
function WayIn() {
  const ways = [
    { Icon: DeviceMobile, line1: 'another', line2: 'device' },
    { Icon: Note, line1: 'codes on', line2: 'paper' },
    { Icon: Headset, line1: 'support', line2: 'route' },
    { Icon: WifiHigh, line1: 'phone', line2: 'hotspot' },
  ];
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={24} tone="muted">
        a second way in
      </Say>
      {ways.map(({ Icon, line1, line2 }, i) => {
        const cx = 134 + i * 50;
        return (
          <g key={line1}>
            <Icon weight={DUO} x={cx - 17} y={40} size={34} className={styles.amber} />
            <Say x={cx} y={98}>
              {line1}
            </Say>
            <Say x={cx} y={112}>
              {line2}
            </Say>
          </g>
        );
      })}
    </>
  );
}

/** A record sheet: five column heads over two empty rows */
function RecordsSheet() {
  const heads = ['Date', 'Coin', 'Amount', 'Price', 'Fee'];
  // Uneven columns: "Amount" is the widest head and must not touch the lines either side
  const widths = [36, 36, 56, 46, 30];
  const edges = widths.map((_, i) => widths.slice(0, i).reduce((a, b) => a + b, 0));
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <rect
        x="104"
        y="18"
        width="204"
        height="112"
        rx="4"
        className={`${styles.stroke} ${styles.white}`}
      />
      {heads.map((h, i) => (
        <Say key={h} x={104 + edges[i] + widths[i] / 2} y={40} tone="amber">
          {h}
        </Say>
      ))}
      {[48, 80, 112].map((y) => (
        <line
          key={y}
          x1="104"
          x2="308"
          y1={y}
          y2={y}
          className={`${styles.stroke} ${styles.muted}`}
        />
      ))}
      {[1, 2, 3, 4].map((i) => (
        <line
          key={i}
          x1={104 + edges[i]}
          x2={104 + edges[i]}
          y1="18"
          y2="130"
          className={`${styles.stroke} ${styles.muted}`}
        />
      ))}
      <Say x={206} y={148} tone="muted">
        one row for each real trade
      </Say>
    </>
  );
}

/** Two signposts: not yet, and never */
function NeverGoLive() {
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <rect
        x="118"
        y="32"
        width="84"
        height="38"
        rx="6"
        className={`${styles.stroke} ${styles.white}`}
      />
      <rect
        x="212"
        y="32"
        width="84"
        height="38"
        rx="6"
        className={`${styles.stroke} ${styles.white}`}
      />
      <Say x={160} y={56}>
        not yet
      </Say>
      <Say x={254} y={56}>
        never
      </Say>
      <line x1="160" x2="160" y1="70" y2="104" className={`${styles.stroke} ${styles.muted}`} />
      <line x1="254" x2="254" y1="70" y2="104" className={`${styles.stroke} ${styles.muted}`} />
      <Say x={206} y={128} tone="amber">
        both are fine answers
      </Say>
    </>
  );
}

// ─── Lesson 95 (chapter 27, 2026-12-23): one page, eight lines ───
// Drawn, all made up, amber and white only (nothing here is a gain or a loss, so no green or red). `scatteredNotes` eight loose notes,
// one holding only a question mark; `planPage` a card of eight numbered lines with two-word labels; `zoePage` the same card with Zoe's
// words (card 4, short forms of its text); `readInOut` lines 3 to 5 as three boxes; `clueList` two or three clues written, not a
// dozen. No number is a price or a sum, and no id is used, so no useId.

const PeekPlanPage = peek([
  { Icon: Note, line1: 'One page', line2: 'for all' },
  { Icon: ListChecks, line1: 'Eight', line2: 'lines' },
  { Icon: Gauge, line1: 'Size and', line2: 'limits' },
  { Icon: Notebook, line1: 'Keep', line2: 'a copy' },
]);

/** Eight loose paper notes in a pile; the one for a limit holds only a question mark */
function ScatteredNotes() {
  const notes = [
    'Stop idea',
    'Size sum',
    'Which coins',
    'Entry rule',
    'Exit rule',
    '?',
    'Journal tip',
    'Lost one',
  ];
  const tilt = [-3, 2, -2, 3, -2, 2, -3, 2];
  const col = [0, 1, 2, 0, 1, 2, 0, 1];
  const row = [0, 0, 0, 1, 1, 1, 2, 2];
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      {notes.map((text, i) => {
        const x = 108 + col[i] * 70;
        const y = 16 + row[i] * 38;
        return (
          <g key={i} transform={`rotate(${tilt[i]} ${x + 31} ${y + 15})`}>
            <rect
              x={x}
              y={y}
              width="62"
              height="30"
              rx="3"
              className={`${styles.stroke} ${text === '?' ? styles.amber : styles.white}`}
            />
            <Say x={x + 31} y={y + 19} tone={text === '?' ? 'amber' : 'white'}>
              {text}
            </Say>
          </g>
        );
      })}
      <Say x={206} y={146} tone="muted">
        made up
      </Say>
    </>
  );
}

const PAGE_LABELS = ['clock', 'coins', 'read', 'in', 'out', 'size', 'skip', 'record'];

/** A card with eight numbered ruled lines, each with a two-word label */
function PlanPage() {
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={22} tone="muted">
        one page, eight lines
      </Say>
      {PAGE_LABELS.map((label, i) => {
        const y = 40 + i * 14;
        return (
          <g key={label}>
            <Say x={108} y={y} anchor="start" tone="amber">
              {String(i + 1)}
            </Say>
            <Say x={124} y={y} anchor="start">
              {label}
            </Say>
            <line
              x1="172"
              x2="304"
              y1={y + 2}
              y2={y + 2}
              className={`${styles.stroke} ${styles.muted}`}
            />
          </g>
        );
      })}
    </>
  );
}

/** Zoe's page: the eight lines in short forms, made up */
function ZoePage() {
  const lines = [
    'daily candles, 20 min a night',
    'two coins, no thin hours',
    'daily chart first',
    'buy after a close above the zone',
    'stop under zone, sell at 2 to 1',
    'risk 1%, ceiling 5%, day stop 2%',
    'no clean stack, no trade',
    'one journal line a close',
  ];
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={22} tone="amber">
        Zoe’s page
      </Say>
      {lines.map((text, i) => (
        <g key={text}>
          <Say x={106} y={40 + i * 13} anchor="start" tone="amber">
            {String(i + 1)}
          </Say>
          <Say x={120} y={40 + i * 13} anchor="start">
            {text}
          </Say>
        </g>
      ))}
      <Say x={206} y={150} tone="muted">
        made up, not advice
      </Say>
    </>
  );
}

/** Lines 3 to 5 as three boxes: how I read, my way in, my ways out */
function ReadInOut() {
  const boxes = [
    { n: '3', name: 'read', note: 'one fixed order' },
    { n: '4', name: 'in', note: 'a trigger and an order' },
    { n: '5', name: 'out', note: 'a stop and a way out' },
  ];
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={24} tone="muted">
        lines 3 to 5 of your page
      </Say>
      {boxes.map((b, i) => {
        const y = 36 + i * 36;
        return (
          <g key={b.n}>
            <rect
              x="112"
              y={y}
              width="188"
              height="28"
              rx="5"
              className={`${styles.stroke} ${styles.white}`}
            />
            <Say x={126} y={y + 18} anchor="start" tone="amber">
              {b.n}
            </Say>
            <Say x={142} y={y + 18} anchor="start">
              {b.name}
            </Say>
            <Say x={290} y={y + 18} anchor="end" tone="muted">
              {b.note}
            </Say>
          </g>
        );
      })}
    </>
  );
}

/** A short clue list: two or three written, and a long list crossed out of the plan */
function ClueList() {
  const clues = ['a place on the chart', 'a candle', 'a reading'];
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={24} tone="muted">
        clue list
      </Say>
      {clues.map((text, i) => {
        const y = 52 + i * 26;
        return (
          <g key={text}>
            <rect
              x="118"
              y={y - 12}
              width="16"
              height="16"
              rx="3"
              className={`${styles.stroke} ${styles.amber}`}
            />
            <Say x={146} y={y} anchor="start">
              {text}
            </Say>
          </g>
        );
      })}
      <Say x={206} y={134} tone="amber">
        two or three, written
      </Say>
      <Say x={206} y={150} tone="muted">
        each extra rule is one more to follow
      </Say>
    </>
  );
}

// ─── Lesson 96 (chapter 27, 2026-12-23): rules for a bad day ───
// Drawn, made up, amber and white only (nothing here is a gain or a loss, so no green or red): `fourHardDays` is four tiles, one icon
// and a two-line caption each. No number is a price, and no id is used, so no useId.

const PeekBadDay = peek([
  { Icon: Warning, line1: 'Hard', line2: 'days' },
  { Icon: Note, line1: 'Read the', line2: 'page' },
  { Icon: Question, line1: 'Silent', line2: 'lines' },
  { Icon: CalendarBlank, line1: 'Change', line2: 'at review' },
]);

/** Four tiles: a stop fires, the price jumps past a trigger, losses reach the day limit, a winner passes its target */
function FourHardDays() {
  const tiles = [
    { Icon: HandPalm, line1: 'Stop', line2: 'fires' },
    { Icon: Lightning, line1: 'Jump', line2: 'past' },
    { Icon: Gauge, line1: 'Day', line2: 'limit' },
    { Icon: Target, line1: 'Target', line2: 'passed' },
  ];
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      {tiles.map(({ Icon, line1, line2 }, i) => {
        const x = 108 + (i % 2) * 100;
        const y = 16 + Math.floor(i / 2) * 68;
        return (
          <g key={line1}>
            <rect
              x={x}
              y={y}
              width="92"
              height="60"
              rx="6"
              className={`${styles.stroke} ${styles.white}`}
            />
            <Icon weight={DUO} x={x + 8} y={y + 12} size={32} className={styles.amber} />
            <Say x={x + 66} y={y + 27} anchor="middle">
              {line1}
            </Say>
            <Say x={x + 66} y={y + 40} anchor="middle" tone="muted">
              {line2}
            </Say>
          </g>
        );
      })}
    </>
  );
}

// ─── Lesson 97 (chapter 27, 2026-12-23): your first batch of trades ───
// Drawn, all made up except `fourRuns` (our counts of one rule on Bybit spot daily candles, three coins). Wins and targets hit first
// stand above a line in green, stops and losses below it in red (up is gain, down is loss); nothing else is green or red. No id is
// used, so no useId. `runStrip` 25 trades with five stops in a row outlined; `runSheet` 25 rows of five empty boxes; `fourRuns` four
// batches of 25; `lossRun` three strips with a stretch of five losses and the exact chance of one in 25 trades.

const PeekFirstRun = peek([
  { Icon: ListChecks, line1: 'A batch', line2: 'of 25' },
  { Icon: Target, line1: 'Score the', line2: 'following' },
  { Icon: Gauge, line1: 'What 25', line2: 'can show' },
  { Icon: Note, line1: 'Paper is', line2: 'not real' },
]);

/** One strip of trades on a line: a win a short bar above it, a stop one below; the first stretch of five stops outlined */
function TradeStrip({
  trades,
  x,
  base,
  pitch,
  half,
}: {
  trades: string;
  x: number;
  base: number;
  pitch: number;
  half: number;
}) {
  const start = trades.indexOf('LLLLL');
  return (
    <>
      <line
        x1={x - 2}
        x2={x + trades.length * pitch}
        y1={base}
        y2={base}
        className={`${styles.stroke} ${styles.muted}`}
      />
      {[...trades].map((t, i) => (
        <rect
          key={i}
          x={x + i * pitch}
          y={t === 'W' ? base - half - 1 : base + 1}
          width={pitch - 1.6}
          height={half}
          className={`${styles.body} ${t === 'W' ? styles.up : styles.down}`}
        />
      ))}
      {start >= 0 && (
        <rect
          x={x + start * pitch - 1.5}
          y={base - 0.5}
          width={5 * pitch - 1.6 + 3}
          height={half + 3}
          rx="2"
          className={`${styles.stroke} ${styles.amber}`}
          strokeWidth="1.2"
        />
      )}
    </>
  );
}

/** Zoe's 25 made-up trades: 13 wins above the line, 12 stops below, trades 14 to 18 five stops in a row */
function RunStrip() {
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={24} tone="muted">
        25 trades, made up
      </Say>
      <TradeStrip trades="WLWWLWLWWLWLWLLLLLWLWWLWW" x={108} base={74} pitch={8} half={26} />
      <Say x={206} y={116} tone="amber">
        trades 14 to 18: five stops in a row
      </Say>
      <Say x={206} y={134} tone="muted">
        13 wins above the line, 12 stops below
      </Say>
    </>
  );
}

/** 25 rows of five empty boxes under the five plan-check headings: one batch of 25 trades */
function RunSheet() {
  const heads = ['Entry', 'Stop', 'Size', 'Target', 'Exit'];
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      {heads.map((h, c) => (
        <Say key={h} x={140 + c * 34} y={22} tone="muted">
          {h}
        </Say>
      ))}
      {Array.from({ length: 25 }, (_, r) =>
        heads.map((h, c) => (
          <rect
            key={`${r}-${h}`}
            x={126 + c * 34}
            y={28 + r * 4.3}
            width="28"
            height="3"
            rx="0.8"
            className={`${styles.stroke} ${styles.white}`}
            strokeWidth="0.8"
          />
        ))
      )}
      <Say x={206} y={148} tone="amber">
        one batch: 25 trades, 5 boxes each
      </Say>
    </>
  );
}

/** Four batches of 25, one rule: targets first above the line, stops first below it, neither and the dates under */
function FourRuns() {
  const runs = [
    { t: 9, s: 14, n: 2, when: '2021–23' },
    { t: 11, s: 11, n: 3, when: '2023–24' },
    { t: 13, s: 7, n: 5, when: '2024' },
    { t: 9, s: 7, n: 9, when: '2024–26' },
  ];
  const base = 60;
  const unit = 2.9;
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <line x1="104" x2="308" y1={base} y2={base} className={`${styles.stroke} ${styles.muted}`} />
      {runs.map((r, i) => {
        const cx = 134 + i * 50;
        return (
          <g key={r.when}>
            <rect
              x={cx - 15}
              y={base - r.t * unit}
              width="30"
              height={r.t * unit}
              className={`${styles.body} ${styles.up}`}
            />
            <rect
              x={cx - 15}
              y={base}
              width="30"
              height={r.s * unit}
              className={`${styles.body} ${styles.down}`}
            />
            <Say x={cx} y={base - r.t * unit - 4} tone="up">
              {String(r.t)}
            </Say>
            <Say x={cx} y={base + r.s * unit + 12} tone="down">
              {String(r.s)}
            </Say>
            <Say x={cx} y={127} tone="muted">
              {`neither ${r.n}`}
            </Say>
            <Say x={cx} y={139} tone="muted">
              {r.when}
            </Say>
          </g>
        );
      })}
      <Say x={206} y={152} tone="amber">
        three coins, one rule, our recipe
      </Say>
    </>
  );
}

/** Three strips of 25 made-up trades with a stretch of five losses, and the exact chance of one: 12.8%, 31.2%, 56.9% */
function LossRun() {
  const strips = [
    { trades: 'WWLWWWLLLLLWWLWWLWWWLWWLW', label: '60% wins', share: '12.8%' },
    { trades: 'WLWWLWLLLLLWLWLWWLWLWWLWW', label: '50% wins', share: '31.2%' },
    { trades: 'LWLLWLLLLLWLWLLWWLWLLWLWW', label: '40% wins', share: '56.9%' },
  ];
  return (
    <>
      <rect x="96" y="6" width="220" height="150" rx="10" className={styles.panel} />
      <Say x={206} y={22} tone="muted">
        five losses in a row, 25 trades
      </Say>
      {strips.map((s, i) => (
        <g key={s.label}>
          <TradeStrip trades={s.trades} x={106} base={50 + i * 36} pitch={5.6} half={11} />
          <Say x={252} y={47 + i * 36} anchor="start" tone="muted">
            {s.label}
          </Say>
          <Say x={252} y={60 + i * 36} anchor="start" tone="amber">
            {s.share}
          </Say>
        </g>
      ))}
      <Say x={206} y={152} tone="muted">
        exact sums: a model
      </Say>
    </>
  );
}

const ART: Record<LessonArtId, () => JSX.Element> = {
  friends: Friends,
  lena: LenaAlone,
  zoe: ZoeAlone,
  ledger: WorldLedgers,
  bitcoin: BitcoinBirth,
  etf: Etf,
  flashCrash: FlashCrash,
  staircase: Staircase,
  deepThin: DeepThin,
  candleAnatomy: CandleAnatomy,
  swings: Swings,
  checkCoin: CheckCoin,
  twoStudies: TwoStudies,
  spreadCoins: SpreadCoins,
  twoFees: TwoFees,
  liquidityParts: LiquidityParts,
  practiceFill: PracticeFill,
  partFill: PartFill,
  makerTaker: MakerTaker,
  shortQueue: ShortQueue,
  limitCap: LimitCap,
  tightLoose: TightLoose,
  twoQuestions: TwoQuestions,
  practiceSwap: PracticeSwap,
  threePaths: ThreePaths,
  buySell: BuySellSwap,
  closeToKeep: CloseToKeep,
  shortGame: ShortGame,
  alwaysOpen: AlwaysOpen,
  hashChain: HashChain,
  sealBroken: SealBroken,
  twoRoads: TwoRoads,
  coinRoad: CoinRoad,
  tollBooth: TollBooth,
  tickerBadges: TickerBadges,
  shopRoad: ShopRoad,
  arcadeCredits: ArcadeCredits,
  shareCertificate: ShareCertificate,
  ballotBox: BallotBox,
  calmStormy: CalmStormy,
  stopCoin: StopCoin,
  wobbleSteady: WobbleSteady,
  steadyPeg: SteadyPeg,
  cloakroom: Cloakroom,
  vaultDollar: VaultDollar,
  vaultCrypto: VaultCrypto,
  vaultRule: VaultRule,
  vaultCheck: VaultCheck,
  usdtPair: UsdtPair,
  parkProfit: ParkProfit,
  pegDip: PegDip,
  tooSweet: TooSweet,
  mailboxWall: MailboxWall,
  keyRing: KeyRing,
  slotAndKey: SlotAndKey,
  walletJobs: WalletJobs,
  samGlass: SamGlass,
  phoneSea: PhoneSea,
  bankHolds: BankHolds,
  lockedCounter: LockedCounter,
  ownKeys: OwnKeys,
  noReset: NoReset,
  phraseCard: PhraseCard,
  phraseNever: PhraseNever,
  hotPhone: HotPhone,
  coldDevice: ColdDevice,
  purseSafe: PurseSafe,
  sendFee: SendFee,
  busBlock: BusBlock,
  waitingLine: WaitingLine,
  feeBids: FeeBids,
  feeSpike: FeeSpike,
  chainsCompare: ChainsCompare,
  simpleComplex: SimpleComplex,
  feeCheck: FeeCheck,
  cexMiddle: CexMiddle,
  handOver: HandOver,
  vending: Vending,
  dappParts: DappParts,
  webTwoThree: WebTwoThree,
  swapSteps: SwapSteps,
  twoJars: TwoJars,
  jarPrice: JarPrice,
  jarFillers: JarFillers,
  swapCosts: SwapCosts,
  otherChains: OtherChains,
  siteCheck: SiteCheck,
  approveAsk: ApproveAsk,
  peekOwnership: PeekOwnership,
  peekSwings: PeekSwings,
  peekStyle: PeekStyle,
  peekCoins: PeekCoins,
  peekStable: PeekStable,
  peekWallets: PeekWallets,
  peekFees: PeekFees,
  peekDapps: PeekDapps,
  buyRoute: BuyRoute,
  idCheck: IdCheck,
  payIn: PayIn,
  lastScreen: LastScreen,
  cashOut: CashOut,
  hurryTrap: HurryTrap,
  peekFirstBuy: PeekFirstBuy,
  pairParts: PairParts,
  pairArrows: PairArrows,
  quoteCoins: QuoteCoins,
  steadyPair: SteadyPair,
  twoHops: TwoHops,
  quoteTabs: QuoteTabs,
  peekPairs: PeekPairs,
  bookSides: BookSides,
  bidAsk: BidAsk,
  spreadGap: SpreadGap,
  matchMeet: MatchMeet,
  lastDeal: LastDeal,
  bookWalk: BookWalk,
  twoBooks: TwoBooks,
  peekBook: PeekBook,
  marketNow: MarketNow,
  limitLine: LimitLine,
  waitingOrder: WaitingOrder,
  roundTrip: RoundTrip,
  chartOrders: ChartOrders,
  peekOrders: PeekOrders,
  twoJarsAgain: TwoJarsAgain,
  quoteVsGot: QuoteVsGot,
  twoCauses: TwoCauses,
  bookLink: BookLink,
  quoteThenSwap: QuoteThenSwap,
  toleranceBar: ToleranceBar,
  jarsMoved: JarsMoved,
  peekSlippage: PeekSlippage,
  hypeSurge: HypeSurge,
  crowdLast: CrowdLast,
  pumpPlot: PumpPlot,
  fallClimb: FallClimb,
  checkTile1: CheckTile1,
  checkTile2: CheckTile2,
  checkTile3: CheckTile3,
  checkTile5: CheckTile5,
  checkTile6: CheckTile6,
  holdersBar: HoldersBar,
  peekHype: PeekHype,
  watchlist: Watchlist,
  feesStack: FeesStack,
  eggsBasket: EggsBasket,
  planCardThree: PlanCardThree,
  peekFocus: PeekFocus,
  sameDrop: SameDrop,
  badRun: BadRun,
  exitLine: ExitLine,
  peekSize: PeekSize,
  twoCharts: TwoCharts,
  fakeHeadline: FakeHeadline,
  peekPicture: PeekPicture,
  hoursBars: HoursBars,
  weekBars: WeekBars,
  quietCandle: QuietCandle,
  rangeBox: RangeBox,
  twoRanges: TwoRanges,
  peekQuiet: PeekQuiet,
  marginBar: MarginBar,
  forcedSell: ForcedSell,
  cascadeLoop: CascadeLoop,
  twoLeverageSizes: TwoLeverageSizes,
  peekChain: PeekChain,
  stopNight: StopNight,
  stopTrigger: StopTrigger,
  stopToMarket: StopToMarket,
  stopLossLine: StopLossLine,
  stopWhere: StopWhere,
  limitVsStop: LimitVsStop,
  stopGap: StopGap,
  gapCandle: GapCandle,
  stopLimitFork: StopLimitFork,
  peekStops: PeekStops,
  planThree: PlanThree,
  takeProfitLine: TakeProfitLine,
  sizeFromRisk: SizeFromRisk,
  rewardRisk: RewardRisk,
  rewardRiskZone: RewardRiskZone,
  rewardRiskLineUp: RewardRiskLineUp,
  exitPair: ExitPair,
  staleOrder: StaleOrder,
  peekOrderPlan: PeekOrderPlan,
  threeTrades: ThreeTrades,
  liqBeyondStop: LiqBeyondStop,
  peekExposure: PeekExposure,
  rangeBand: RangeBand,
  stopNoise: StopNoise,
  twoCoinSizes: TwoCoinSizes,
  quietThenWild: QuietThenWild,
  peekWildCoins: PeekWildCoins,
  sameWeek: SameWeek,
  togetherApart: TogetherApart,
  mixBars: MixBars,
  driftPie: DriftPie,
  peekSpreadRisk: PeekSpreadRisk,
  fourWindows: FourWindows,
  fares: Fares,
  peekSpeeds: PeekSpeeds,
  weekGrids: WeekGrids,
  pot: Pot,
  twoAccounts: TwoAccounts,
  desk: Desk,
  fourQuestions: FourQuestions,
  peekFit: PeekFit,
  twoReceipts: TwoReceipts,
  tradePlanCard: TradePlanCard,
  checklist: Checklist,
  journalTab: JournalTab,
  journalPattern: JournalPattern,
  peekTradePlan: PeekTradePlan,
  chartRecord: ChartRecord,
  peekChartIdeas: PeekChartIdeas,
  footprints: Footprints,
  knownNews: KnownNews,
  crowdSame: CrowdSame,
  chartStudy: ChartStudy,
  planFour: PlanFour,
  chartCannot: ChartCannot,
  peekReadCandle: PeekReadCandle,
  twoCandles: TwoCandles,
  bodyWick: BodyWick,
  candleShapes: CandleShapes,
  hoursToDay: HoursToDay,
  candleChain: CandleChain,
  peekSwingPoints: PeekSwingPoints,
  zigzag: Zigzag,
  swingLate: SwingLate,
  stairs: Stairs,
  peekReadChart: PeekReadChart,
  trendRamp: TrendRamp,
  stopFromLow: StopFromLow,
  stopUnderClimb: StopUnderClimb,
  fiveSteps: FiveSteps,
  peekDoji: PeekDoji,
  tugOfWar: TugOfWar,
  dojiFamily: DojiFamily,
  forming: Forming,
  peekHammer: PeekHammer,
  hammerShape: HammerShape,
  starShape: StarShape,
  threeCandles: ThreeCandles,
  placeMatters: PlaceMatters,
  confirmStep: ConfirmStep,
  hammerStop: HammerStop,
  countBars: CountBars,
  peekEngulf: PeekEngulf,
  bullEngulf: BullEngulf,
  bearEngulf: BearEngulf,
  engulfStop: EngulfStop,
  countBarsEngulf: CountBarsEngulf,
  peekVolume: PeekVolume,
  volumeBars: VolumeBars,
  volumeUsual: VolumeUsual,
  volumeColour: VolumeColour,
  volumeVsAverage: VolumeVsAverage,
  countBarsVolume: CountBarsVolume,
  venueBars: VenueBars,
  symbolBarStat: SymbolBarStat,
  peekFloors: PeekFloors,
  floorCeiling: FloorCeiling,
  memoryOrders: MemoryOrders,
  peekZones: PeekZones,
  levelBand: LevelBand,
  roundNumber: RoundNumber,
  flipZone: FlipZone,
  countBarsRound: CountBarsRound,
  countBarsHold: CountBarsHold,
  peekBreakouts: PeekBreakouts,
  closeAbove: CloseAbove,
  breakBack: BreakBack,
  breakRetest: BreakRetest,
  stopsBeyond: StopsBeyond,
  countBarsBreak: CountBarsBreak,
  volumeBreaks: VolumeBreaks,
  peekLevelPlan: PeekLevelPlan,
  levelTrade: LevelTrade,
  slopingFloor: SlopingFloor,
  peekDips: PeekDips,
  dipOrTurn: DipOrTurn,
  countBarsBounce: CountBarsBounce,
  peekCycle: PeekCycle,
  cycleLoop: CycleLoop,
  seasons: Seasons,
  cycleLengths: CycleLengths,
  peekLean: PeekLean,
  leanBend: LeanBend,
  flipSteps: FlipSteps,
  downLine: DownLine,
  countBarsLean: CountBarsLean,
  peekFullRead: PeekFullRead,
  addedThree: AddedThree,
  peekTurnShapes: PeekTurnShapes,
  measuredMove: MeasuredMove,
  measuredMoveUp: MeasuredMoveUp,
  headShoulders: HeadShoulders,
  countBarsNecklines: CountBarsNecklines,
  peekPauseShapes: PeekPauseShapes,
  pauseShapes: PauseShapes,
  channelFlag: ChannelFlag,
  countBarsPause: CountBarsPause,
  countBarsWedges: CountBarsWedges,
  peekTriangles: PeekTriangles,
  triangleTrio: TriangleTrio,
  triangleLines: TriangleLines,
  countBarsTriangles: CountBarsTriangles,
  peekPatternFails: PeekPatternFails,
  countBarsFailed: CountBarsFailed,
  countBarsShapeLean: CountBarsShapeLean,
  cloudFaces: CloudFaces,
  peekIndicators: PeekIndicators,
  fromCandles: FromCandles,
  windowSlide: WindowSlide,
  seasonLine: SeasonLine,
  indicatorKinds: IndicatorKinds,
  countBarsCross: CountBarsCross,
  peekEarlyLate: PeekEarlyLate,
  earlyLate: EarlyLate,
  windVanes: WindVanes,
  weightBars: WeightBars,
  lagBars: LagBars,
  peekPriceVolume: PeekPriceVolume,
  climbVolume: ClimbVolume,
  shopDoor: ShopDoor,
  obvSteps: ObvSteps,
  obvPanel: ObvPanel,
  vwapPull: VwapPull,
  oneOpinion: OneOpinion,
  countBarsCrowd: CountBarsCrowd,
  peekFibLevels: PeekFibLevels,
  ladderDip: LadderDip,
  fibNumbers: FibNumbers,
  legSplit: LegSplit,
  dipDepths: DipDepths,
  peekLineUp: PeekLineUp,
  lineUp: LineUp,
  lineBars: LineBars,
  peekFibTargets: PeekFibTargets,
  extProject: ExtProject,
  targetBars: TargetBars,
  scaleOut: ScaleOut,
  peekMomentumRsi: PeekMomentumRsi,
  pushGauge: PushGauge,
  speedometer: Speedometer,
  rsiGauge: RsiGauge,
  rsiMarks: RsiMarks,
  upDownBars: UpDownBars,
  countBarsRsi: CountBarsRsi,
  peekMacd: PeekMacd,
  macdParts: MacdParts,
  macdSignal: MacdSignal,
  twoRunners: TwoRunners,
  countBarsMacd: CountBarsMacd,
  peekSpeedPlan: PeekSpeedPlan,
  twoThermometers: TwoThermometers,
  clashPanes: ClashPanes,
  countBarsAgree: CountBarsAgree,
  peekBands: PeekBands,
  distanceBars: DistanceBars,
  bandLines: BandLines,
  bandsInside: BandsInside,
  countBarsBands: CountBarsBands,
  peekSqueeze: PeekSqueeze,
  countBarsSqueeze: CountBarsSqueeze,
  countBarsPoke: CountBarsPoke,
  squeezeExits: SqueezeExits,
  peekAtr: PeekAtr,
  fixedStops: FixedStops,
  trueRange: TrueRange,
  atrSmooth: AtrSmooth,
  atrStops: AtrStops,
  atrStopSum: AtrStopSum,
  countBarsTarget: CountBarsTarget,
  atrBars: AtrBars,
  peekEntryStyles: PeekEntryStyles,
  entryTrigger: EntryTrigger,
  countBarsReturn: CountBarsReturn,
  peekEarlyProof: PeekEarlyProof,
  earlyOrProof: EarlyOrProof,
  countBarsEarly: CountBarsEarly,
  splitEntry: SplitEntry,
  peekStyleOrder: PeekStyleOrder,
  orderMap: OrderMap,
  limitMiss: LimitMiss,
  cancelRule: CancelRule,
  peekEntryTraps: PeekEntryTraps,
  countBarsJumps: CountBarsJumps,
  clockFlips: ClockFlips,
  topDownMap: TopDownMap,
  countBarsMap: CountBarsMap,
  peekStopRoom: PeekStopRoom,
  stopRoom: StopRoom,
  countBarsRoom: CountBarsRoom,
  peekExitPlan: PeekExitPlan,
  exitFour: ExitFour,
  exitPairPlain: ExitPairPlain,
  countBarsExits: CountBarsExits,
  peekTrailStop: PeekTrailStop,
  ratchetStop: RatchetStop,
  countBarsTrail: CountBarsTrail,
  countBarsRuns: CountBarsRuns,
  countBarsEntry: CountBarsEntry,
  entryStop: EntryStop,
  moveStop: MoveStop,
  peekDivergence: PeekDivergence,
  divergenceOne: DivergenceOne,
  divergenceKinds: DivergenceKinds,
  countBarsDivergence: CountBarsDivergence,
  peekDivergencePlaces: PeekDivergencePlaces,
  placeNotOdds: PlaceNotOdds,
  countBarsPlace: CountBarsPlace,
  peekConfluence: PeekConfluence,
  clueSources: ClueSources,
  clueCount: ClueCount,
  countBarsStack: CountBarsStack,
  peekReadSetup: PeekReadSetup,
  peekBehindPrice: PeekBehindPrice,
  priceAndThing: PriceAndThing,
  chartVsFacts: ChartVsFacts,
  behindQuestions: BehindQuestions,
  sourceLadder: SourceLadder,
  canCannot: CanCannot,
  factNote: FactNote,
  peekSupply: PeekSupply,
  priceTags: PriceTags,
  threeCounts: ThreeCounts,
  supplyRules: SupplyRules,
  newCoinsFlow: NewCoinsFlow,
  supplyCurve: SupplyCurve,
  burnRule: BurnRule,
  oldNumbers: OldNumbers,
  capSizes: CapSizes,
  halfOut: HalfOut,
  peekUnlocks: PeekUnlocks,
  unlockCalendar: UnlockCalendar,
  vestingGrid: VestingGrid,
  splitBar: SplitBar,
  arbSplit: ArbSplit,
  unlockSize: UnlockSize,
  unlockDay: UnlockDay,
  unlockAfter: UnlockAfter,
  peekRealUse: PeekRealUse,
  usersBanner: UsersBanner,
  usageBars: UsageBars,
  sixBlocks: SixBlocks,
  addressVsPerson: AddressVsPerson,
  storyOrCount: StoryOrCount,
  factSheet: FactSheet,
  peekPublicLedger: PeekPublicLedger,
  flowPost: FlowPost,
  explorerPage: ExplorerPage,
  flowBars: FlowBars,
  exchangeShare: ExchangeShare,
  countBarsFlow: CountBarsFlow,
  peekHolderCosts: PeekHolderCosts,
  stickerBooks: StickerBooks,
  realizedCap: RealizedCap,
  mvrvLine: MvrvLine,
  nuplLine: NuplLine,
  twoGroups: TwoGroups,
  stretchBars: StretchBars,
  peekCoinProfit: PeekCoinProfit,
  threeCoins: ThreeCoins,
  soprTill: SoprTill,
  soprLine: SoprLine,
  ownRatio: OwnRatio,
  thinReading: ThinReading,
  chainRead: ChainRead,
  tvlBars: TvlBars,
  readOrder: ReadOrder,
  peekWhyJournal: PeekWhyJournal,
  twelveTrades: TwelveTrades,
  memoryScale: MemoryScale,
  lineAtTheTime: LineAtTheTime,
  journalMap: JournalMap,
  loopFour: LoopFour,
  peekWhatToWrite: PeekWhatToWrite,
  entryCard: EntryCard,
  appVsYou: AppVsYou,
  planCheck: PlanCheck,
  tagStrip: TagStrip,
  halfJournal: HalfJournal,
  markedChart: MarkedChart,
  peekYourNumbers: PeekYourNumbers,
  threeInFour: ThreeInFour,
  twentyTrades: TwentyTrades,
  winRateTrap: WinRateTrap,
  rLadder: RLadder,
  expectancyBars: ExpectancyBars,
  peekPatternLuck: PeekPatternLuck,
  luckBars: LuckBars,
  trueRates: TrueRates,
  lossRunBars: LossRunBars,
  peakAndLow: PeakAndLow,
  tagTable: TagTable,
  peekRuleSheet: PeekRuleSheet,
  ruleOrFeel: RuleOrFeel,
  ruleSheet: RuleSheet,
  tradeTally: TradeTally,
  julyTrade: JulyTrade,
  peekBacktest: PeekBacktest,
  twoTrades: TwoTrades,
  tradeLog: TradeLog,
  levelGap: LevelGap,
  btTally: BtTally,
  coinTally: CoinTally,
  windowRange: WindowRange,
  logCurve: LogCurve,
  peekHoldUp: PeekHoldUp,
  bestOfMany: BestOfMany,
  stopSweep: StopSweep,
  splitHistory: SplitHistory,
  yearBars: YearBars,
  fallBars: FallBars,
  ruinBars: RuinBars,
  peekForward: PeekForward,
  oneInEight: OneInEight,
  batchBars: BatchBars,
  peekAfterLoss: PeekAfterLoss,
  lossTwoRooms: LossTwoRooms,
  lossScale: LossScale,
  doubleBars: DoubleBars,
  peekTooSure: PeekTooSure,
  streakBars: StreakBars,
  fomoDoor: FomoDoor,
  peekStories: PeekStories,
  leaderboard: Leaderboard,
  sunkTag: SunkTag,
  peekSteady: PeekSteady,
  redCandle: RedCandle,
  ifThenCard: IfThenCard,
  peekPracticeLive: PeekPracticeLive,
  twoRooms: TwoRooms,
  btcFallBars: BtcFallBars,
  // Lesson 92 (2026-12-22)
  peekReadyCheck: PeekReadyCheck,
  monthBars: MonthBars,
  sampleDots: SampleDots,
  winLossBlocks: WinLossBlocks,
  twoStretchBars: TwoStretchBars,
  halfFallBars: HalfFallBars,
  // Lesson 93 (2026-12-22)
  peekMoneyRules: PeekMoneyRules,
  twoSizes: TwoSizes,
  riskEnvelope: RiskEnvelope,
  flatCostBars: FlatCostBars,
  reviewCalendar: ReviewCalendar,
  sizeSteps: SizeSteps,
  moneyOut: MoneyOut,
  // Lesson 94 (2026-12-22)
  peekPlatformCheck: PeekPlatformCheck,
  loginLocked: LoginLocked,
  placeChecklist: PlaceChecklist,
  lockCodes: LockCodes,
  microTest: MicroTest,
  testFeeBars: TestFeeBars,
  wayIn: WayIn,
  recordsSheet: RecordsSheet,
  neverGoLive: NeverGoLive,
  // Lesson 95 (2026-12-23)
  peekPlanPage: PeekPlanPage,
  scatteredNotes: ScatteredNotes,
  planPage: PlanPage,
  zoePage: ZoePage,
  readInOut: ReadInOut,
  clueList: ClueList,
  // Lesson 96 (2026-12-23)
  peekBadDay: PeekBadDay,
  fourHardDays: FourHardDays,
  // Lesson 97 (2026-12-23)
  peekFirstRun: PeekFirstRun,
  runStrip: RunStrip,
  runSheet: RunSheet,
  fourRuns: FourRuns,
  lossRun: LossRun,
};

/** A card's picture, with its presenting guide standing in the bottom-left corner */
export function LessonArt({
  id,
  presenter,
  center = false,
}: {
  id: LessonArtId;
  presenter?: Presenter;
  /** Slide the view so the drawing sits in the middle: the scenes leave room on the left for the
   *  presenting guide, so without one (a card preview) they look pushed to the right */
  center?: boolean;
}) {
  const Picture = ART[id];
  const label = ART_LABELS[id];
  const group = useRef<SVGGElement>(null);
  const [shift, setShift] = useState(0);
  useLayoutEffect(() => {
    const g = group.current;
    if (!center || !g) {
      setShift(0);
      return;
    }
    // Measure now, and again whenever the svg's size changes (a card mounted while hidden has an empty
    // box until it shows). jsdom has no getBBox or ResizeObserver: the view stays centred as drawn.
    const measure = () => {
      let next = 0;
      if (typeof g.getBBox === 'function') {
        try {
          const b = g.getBBox();
          if (b.width > 0) next = Math.max(-40, Math.min(60, b.x + b.width / 2 - 160));
        } catch {
          // not laid out yet
        }
      }
      setShift(next);
    };
    measure();
    const svg = g.ownerSVGElement;
    if (!svg || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(svg);
    return () => ro.disconnect();
  }, [center, id]);
  return (
    <svg
      viewBox={`${center ? shift : 0} 0 320 160`}
      className={styles.art}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
      focusable="false"
      data-lesson-art={id}
    >
      {center ? (
        <g ref={group}>
          <Picture />
        </g>
      ) : (
        <Picture />
      )}
      {presenter && (
        <g className={styles.presenter}>
          <Guide {...presenter} pose={presenter.pose ?? 'point'} x={0} y={56} scale={1.12} />
        </g>
      )}
    </svg>
  );
}
