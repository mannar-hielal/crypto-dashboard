# App Log — cryptopapertrade.com

> **How to use this file**
> This is your single source of truth for the entire project.
> **At the start of every new session**: attach this file — Copilot will load the full context instantly.
> **At the end of every session / after each feature is built**: Copilot updates this file automatically.
>
> ⛔ **Implementation rule**: No implementation is done unless the user explicitly instructs it.
> The agent **never** creates files, writes code snippets, or applies changes automatically.
> All code changes are made **only when the user directly asks for them**.
>
> 🎨 **Visual/UI rule**: Before implementing any UI change, always ask the user a Q&A to confirm
> visual decisions (spacing, colors, sizes, layout, etc.). Always refer to
> `apps/client/src/lib/tokens.ts` as the **primary** visual source of truth for all styling
> decisions (colors, spacing, sizes, layout). For anything not yet in `tokens.ts`, or for component
> structure/interaction patterns, fall back to the Figma file (see `.claude/skills/figma-theme-source`).
> (`docs/screenshots/theme/` and `docs/markup-reference/`, formerly cited here, never existed /
> have since been removed — see `.claude/rules/design.md`'s source-of-truth hierarchy.)
> Goal is **not** a 1:1 copy; take what makes sense and do it better where possible.
> Always ask clarifying questions when there is confusion or uncertainty before implementing.

---

## 🏗️ Architecture Decisions

### Stack

- **Monorepo**: `pnpm workspaces` — `apps/client` (React 19 + Vite + Tailwind) · `apps/server` (Fastify + Prisma +
  PostgreSQL)
- **Shared SDK**: `generated/CDSDK` — single source of truth for types + API functions. Import via
  `@crypto-dashboard/sdk`, never via relative path.
- **State**: Zustand (no persist except `paperStore` → `cd-paper-trading` localStorage key)
- **Auth**: JWT access token (15 min, Zustand memory only) + httpOnly refresh cookie (7 days, SHA-256 hash in DB)
- **WebSocket**: `BybitWebSocketManager` singleton on server → `/api/market/ws` on client via `usePriceFeed` hook

### Key library versions (client)

| Library            | Version  | Notes                       |
| ------------------ | -------- | --------------------------- |
| react              | ^19.2.4  |                             |
| zustand            | ^5.0.12  |                             |
| framer-motion      | ^12.38.0 | Animations throughout       |
| lightweight-charts | ^5.1.0   | TVP chart library           |
| @number-flow/react | ^0.6.0   | Animated number transitions |
| lucide-react       | ^1.7.0   | Icons                       |
| tailwindcss        | ^4.2.2   |                             |
| react-router       | ^7.14.0  |                             |
| vite               | ^8.0.1   |                             |
| vitest             | ^4.1.2   |                             |

### Code conventions

- Section dividers: `// ─── Section Name ──────────────`
- Security comments: `🔐` on every decision made for security reasons
- Commit prefixes: `feat:` `fix:` `security:` `chore:` `setup:` `docs:`
- ESLint + Prettier enforced in CI. `pnpm lint && pnpm type-check && pnpm test` must pass before every push.
- Background palette: `#0f0e29` (page bg), `#211e49` (panel/header bg), `#1e1d34` (footer bg), `#3e3c73` (input/card bg) — sampled from `docs/screenshots/theme/header.png` + `footer.png`
- Accent palette: `#a555e2`/`#695bec` (purple primary), `#4e3287` (purpleDeep), `#2ccd78` (green/profit), `#d5455c` (red/loss), `#e7ab33` (amber/warning), `#cac5d4` (muted text) — sampled from `docs/screenshots/theme/header.png`
- Visual source of truth: `apps/client/src/lib/tokens.ts` — always consult before making spacing, color, size, or layout decisions. Fall back to the Figma file (`.claude/skills/figma-theme-source`) for anything not yet in `tokens.ts`.
- **No hardcoded hex values, font strings, or font sizes in components** — always import from `@/lib/tokens`. Canvas/chart libs (lightweight-charts) must use `tokens.ts` directly (cannot read CSS vars). Tailwind pseudo-classes (`hover:`, `focus:`) use named brand utilities from `@theme inline` in `index.css`.
- Q&A required before any UI implementation — no visual assumptions

---

## 🔐 Security Hardening Plan

> Identified post-Phase-2 review. All checklist items added to the **`bug-sweep`** skill priorities P1–P12 (formerly `docs/REVIEW_CHECKLIST.md` Section 2; consolidated into the skill as the single source of truth).

### Phase 1 Retroactive — Fix Immediately (auth is already live)

| Item                                                                                                                          | File                   | Type            | Status   |
| ----------------------------------------------------------------------------------------------------------------------------- | ---------------------- | --------------- | -------- |
| `JWT_SECRET` entropy check — `Buffer.byteLength(secret) >= 32` at startup                                                     | `config.ts`            | Code change     | ✅ Done  |
| Explicit `algorithms: ['HS256']` on `@fastify/jwt` registration                                                               | `app.ts`               | Code change     | ✅ Done  |
| Token-theft full-revocation: when `/refresh` detects `count=0`, call `deleteMany({ where: { userId } })` to kill all sessions | `routes/auth/index.ts` | Code change     | ✅ Done  |
| `pnpm audit` added to pre-release CI gate                                                                                     | CI config              | Process change  | ✅ Done  |
| No JWT in URL params, CSRF docs, error-handler URL audit, HSTS/CSP/CORS wildcard check                                        | `bug-sweep` skill P2   | Checklist items | ✅ Added |

### Phase 2 — Current Sprint

| Item                                                                                 | File                 | Type           | Status   |
| ------------------------------------------------------------------------------------ | -------------------- | -------------- | -------- |
| `dangerouslySetInnerHTML` prohibition + user content as plain text                   | `bug-sweep` skill P2 | Checklist item | ✅ Added |
| `paperStore` `persist()` — add `version` + `migrate` for safe localStorage hydration | `paperStore.ts`      | Code change    | ✅ Done  |

### Phase 3+ — Future

| Item                                                                       | Notes                                                                                               |
| -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| ~~Authenticated WebSocket JWT via `Authorization` header (not `?token=`)~~ | ✅ BP-1: `/api/paper/ws` authenticates with a first `auth` message (and re-auth), never a URL token |
| WAF/CDN layer for distributed brute-force protection                       | IP rate limits alone are insufficient against botnets                                               |

### Key Decision: Token-Theft Full-Revocation (Option A chosen)

- **Option A (chosen)** 🔐: Revoke ALL refresh tokens for `userId` → forces re-login on all devices.
- **Option B (rejected)**: Log warning, block only current request → leaves attacker's stolen session alive.

---

## 📐 Design Agreements

### Dashboard Layout (DashboardPage.tsx)

```
┌──────────────────────────────────────────────────────┐
│              TopBar                    (h-12)        │
├──────────────────────────────────────────────────────┤
│              SymbolBar                 (h-11)        │
├──────┬─────────────────────────┬────────────────────┤
│      │                         │                    │
│ Left │  ChartPanel (flex-1)    │  TradingPanel      │
│ Tool │  [collapses when        │  (w-64, full       │
│ bar  │   maximized]            │   height, sibling  │
│(w-11)│                         │   of center col)   │
├──────┴─────────────────────────┴────────────────────┤
│  Order & Account Management (OrderAccountManagementPanel)      │
│  h-0 / h-9 / h-52 or full (maximize)                │
├──────────────────────────────────────────────────────┤
│   TickerBar                            (h-8)         │
├──────────────────────────────────────────────────────┤
│   Footer                               (h-7)         │
└──────────────────────────────────────────────────────┘
```

- `PanelSize = 'hidden' | 'collapsed' | 'open'` — exported from `DashboardPage.tsx`, used by `OrderAccountManagementPanel`
- `TradingPanel` uses `key={`${activePane}-${symbol}`}` — React remounts on active pane OR symbol change, resetting all local form state
- `TradingPanel` open/close: wrapper `motion.div` **always rendered** (never unmounted at close); `animate={{ width: 0, opacity: 0 }}` hides it. Component stays mounted so **form state (qty, price, TP/SL, tab, side) is fully preserved across close/reopen**; only a symbol/pane key change resets form inputs.
- `inert` attribute is applied to hidden wrappers (`OrderAccountManagementPanel` and right `TradingPanel`) to remove hidden content from keyboard/a11y interaction
- Current panel header UI exposes `open`/`collapsed` controls; no floating re-open pill is rendered for a `hidden` state

---

### Bottom Panel — `OrderAccountManagementPanel` ✅ (current implementation)

> **UI panel label**: "Order & Account Management" (displayed in the panel header bar). Component file: `OrderAccountManagementPanel.tsx`.

**Header bar (top strip):**

- Left: "Order & Account Management" label
- Right: Sound settings · ⚙️ Account Settings modal · Collapse/Expand · Maximize/Restore · Close

**Account Summary Bar** (below header, above tabs — horizontally scrollable):

| Field          | Formula                                                        | Color rule       |
| -------------- | -------------------------------------------------------------- | ---------------- |
| Balance        | `paperStore.balance` (free cash)                               | neutral          |
| Equity         | `balance + unrealizedPnl`                                      | neutral          |
| Unrealized P&L | sum of open position PnL at mark price                         | green / red      |
| Realized P&L   | `paperStore.realizedPnl`                                       | green / red      |
| Available      | `balance − reserved`                                           | neutral          |
| Reserved       | `sum(pendingOrders[].usdtAmount)` — shows `—` when 0           | neutral          |
| Win Rate       | `winningTrades / totalTrades × 100` — shows `—` when no trades | green ≥50% / red |

**Tabs** (5 total, purple animated underline):

1. **Positions** ✅ — columns: Symbol, Side, Qty, Entry, Mark, TP, SL, PnL (USDT) · optional: Order ID, Opened At, Leverage, Margin, Commission · sticky: Close (✕)
   - Side shown as colored LONG/SHORT with TrendingUp/TrendingDown icon
   - Last Price: uses `lastKnownPrices` (falls back from live pane price — correct for all symbols)
   - Empty state: "No open positions"
   - Row entrance: staggered framer-motion (`rowVariants`, 0.04 s delay per row)

2. **Orders** ✅ — unified order lifecycle table (market + parent pending + child TP/SL legs). Columns: Symbol, Status, Type, Side, Qty, Limit Price, Stop Price, Fill Price, TP, SL, Commission, Placing Time (on by default) · optional: Order ID, Leverage, Margin · sticky: Cancel (✕)
   - **Sub-tabs**: `All | Working | Inactive | Filled | Cancelled | Rejected` filter bar; each shows live count badge; animated purple underline indicator. Filled historical rows are visible in **Orders → Filled** (TV-style) **and** in the permanent Order History tab.
   - **Top Orders badge** counts **active rows only** (`pending` + `exit-order` kinds) — historical filled/cancelled/rejected rows do not inflate the headline count.
   - **Bracket lifecycle (TV-style)**: placing limit/stop with TP+SL creates 3 linked rows: parent order + TP child + SL child.
   - **Pre-fill/trigger**: parent row = Working, TP/SL child rows = Inactive; cancelling parent cancels all 3.
   - **Post-fill/trigger**: parent row moves to historical Filled (visible in Orders → Filled + Order History → Filled; non-cancellable); child exits become Working and can be cancelled individually.
   - **Position close — sibling cancel** ✅: `closePosition` builds a `siblingCancelOrders: HistoricalOrder[]` array at close time. Rules: if `closeType === 'take-profit'` → cancel SL; if `closeType === 'stop-loss'` → cancel TP; manual close (no closeType) → cancel both. Each cancelled record: `type = 'take-profit' | 'stop-loss'`, `status = 'cancelled'`, `commission = 0`, `placingTime = pos.openedAt`, `closingTime = now`, `limitPrice` or `stopPrice` filled with the exit level. They land in `orders[]` alongside the fill record, making them appear in **Order History → Cancelled** and **Orders → Cancelled** — mirrors TVP exactly. No journal note is added for auto-cancelled siblings (kept silent to avoid noise next to the main TP/SL close entry).
   - `OrderDisplayRow` union: `{ kind: 'pending'; data: PendingOrder } | { kind: 'historical'; data: HistoricalOrder } | { kind: 'exit-order'; data: SyntheticExitOrder }`.

3. **Order History** ✅ — TV-style order history table showing all `HistoricalOrder[]` records (market + limit + stop, all statuses). Columns: Symbol, Side, Type, Qty, Limit Price, Stop Price, Fill Price, Status, Commission, Placing Time, Closing Time (on by default) · optional: Order ID, Leverage, Margin
   - **Sub-tabs**: `All | Filled | Cancelled | Rejected` filter bar; each shows live count badge; animated purple underline indicator
   - Includes market order fills, limit/stop fills, cancellations, and rejected orders
   - Status badge: Filled = green, Cancelled = muted, Rejected = red with ⚠ icon + hover tooltip
   - Rejected orders live here (not in the Balance History / Trade History tab)

4. **Balance History** ✅ — balance change log (`BalanceEvent[]`). Columns: Time, Balance Before, Balance After, Realized P&L, Action
   - Every balance mutation (order placement, fill, close, reset) appends an event
   - PnL column coloured green (profit) / red (loss) / muted (zero or neutral events)
   - Column picker supported via `cd-paper-col-prefs` localStorage key

5. **Trading Journal** ✅ — 3 columns: Time, Text, Edit (pencil on hover for user notes)

Tab badge counts: purple pill for Positions count, amber pill for Orders count (**active rows only** — pending + exit-order; excludes filled/cancelled/rejected historical rows), gray pill for Order History / Balance History / Journal count

**Column picker** (⊟ SlidersHorizontal icon, top-right of tab bar for all data tabs): togglable non-sticky columns; preferences persisted to `localStorage` key `cd-paper-col-prefs`.

---

### Bottom Panel — `OrderAccountManagementPanel` ✅ (additional features — implemented)

- **⚙️ button → Account Settings modal** ✅:
  - Read-only account name field (shows `useAuthStore` username)
  - **Leverage · Crypto** — interactive **5-button selector** (`1×` · `2×` · `3×` · `5×` · `10×`); **max 10× cap** (learning-app safety); amber badge shows current multiplier. Persisted to `paperStore.leverage` on Save.
  - Commission: `0.07%` (0.0007) Fixed · Taker · Display only (read-only)
  - Footer: "Reset account" (2-click confirm, 3 s auto-cancel, closes modal on confirm) + **"Save"** (enabled — commits `draftLeverage` to `paperStore.leverage`)
  - Backdrop click or ✕ dismisses; confirming-reset state cleared on dismiss

- **Maximize button** (⤢/⤡) in header ✅:
  - Maximized: panel fills entire content area; chart area collapses (`flex: 0 0 0px` via framer-motion)
  - TradingPanel spans full height from SymbolBar to TickerBar (sibling of center column, not cut by bottom panel)
  - Local `useState` (`isMaximized`) in `DashboardPage` — not persisted
  - `Maximize2` / `Minimize2` lucide icons; Collapse/Expand buttons hidden while maximized
  - Panel content shown whenever `isMaximized`, regardless of `PanelSize` state

- **`bottom-widgetbar-handle` drag-to-resize** ✅ (TV-style):
  - A 12 px absolutely-positioned strip lives at the chart/panel boundary in `DashboardPage`, centred via `useTransform(panelHeightMV, h => h - 6)` — zero React re-renders while dragging
  - `touch-action: none; cursor: ns-resize; aria-hidden="true"` — matches TV `bottom-widgetbar-handle` exactly
  - Drag uses `setPointerCapture` for reliable tracking outside the element
  - `panelHeightMV` (Framer `MotionValue`) drives `style.height` directly during drag; `panelHeightPx` state commits on `pointerup`
  - Spring transitions (open ↔ collapsed ↔ hidden ↔ maximize/restore) handled by imperative `animate(panelHeightMV, target, spring)` in `useEffect`
  - Bounds: **min 80 px** (useful minimum) · **max 85% of center column height** (chart always visible)
  - Thin purple accent line (2 px) fades in on hover to confirm the drag zone
  - Hidden when `isMaximized` or `panelSize !== 'open'`; existing open/collapsed/hidden/maximize behaviour **unchanged**

- **`ordersMargin` stat** ✅: `sum(pendingOrders[].usdtAmount)` (live now that pendingOrders is implemented)

- **Last Price column** ✅: `lastKnownPrices` map in `paneStore` — updated on every WS snapshot/bar, never cleared on reset. `getPriceForSymbol()` helper in `OrderAccountManagementPanel` tries live pane price first, falls back to `lastKnownPrices` so positions in non-active symbols retain correct mark price and PnL.

- **Symbol pair icons** (`SymbolPair`) in Positions / Orders / History symbol column ✅: stacked base + quote coin icons (base 16 px front, quote 10 px overlapping bottom-right with panel-colour ring separator) in the TVP style. Also applied to the `SymbolBar` symbol picker — both the trigger button (18 px base) and every dropdown row (20 px base). `SymbolPair` is exported from `CryptoIcon.tsx`; `USDT` added to `CRYPTO_ICON_URLS` (falls back to text badge gracefully). `cryptoIcons.test.ts` updated: count 9 → 10, USDT mock + expected entry added.

### Bottom Panel — `OrderAccountManagementPanel` ⏳ (still planned)

- No remaining panel items — all implemented.

---

### Multi-Chart Layout System ✅ (current implementation)

**Layout IDs and pane counts:**

| ID   | Grid      | Panes |
| ---- | --------- | ----- |
| `1`  | 1×1       | 1     |
| `2h` | 2 columns | 2     |
| `2v` | 2 rows    | 2     |
| `3h` | 3 columns | 3     |
| `4`  | 2×2 grid  | 4     |

**`layoutStore`** (persisted `cd-layout` v2 — version 1→2 migration adds `indicators` to each `PaneConfig`):

- `layout: LayoutId` — active layout ID
- `activePane: number` — pane that receives SymbolBar controls + TradingPanel focus
- `panes: PaneConfig[]` — 4 entries; each now has `indicators: IndicatorInstance[]` (defaults: EMA9/EMA20/EMA200/VWAP)
- `syncOptions: SyncOptions` — defaults: `crosshair: true, timeRange: true, symbol: false, interval: false`
- `paneSizes: Record<LayoutId, PaneSizes>` — per-layout `{ colFracs: number[]; rowFracs: number[] }` (fractions sum to 1.0 per axis). Persisted. Defaults: equal splits. Hydration guard in `merge()` ensures all layout IDs present even when loading old localStorage snapshots.
- `setLayout()` clamps `activePane` to `paneCount − 1` when switching to a smaller layout
- `setPaneSymbol()` / `setPaneInterval()` propagate to all panes when the matching sync flag is on
- `setPaneSizes(layout, sizes)` — updates column/row fracs for a specific layout ID

**`paneStores[0..3]`** — vanilla `createStore()` instances (NOT `create()`), one per pane slot:

- Each holds `bars`, `indicators`, `latestPrice`, `priceChange`, `isConnected`
- `reset()` wipes all data — called before connecting to a new symbol/interval
- Read in React via `useStore(paneStores[i], selector)` — always called unconditionally (hook-count stable)

**`usePaneFeeds`** — always mounts 4 `useSinglePaneFeed` calls (hook-count never changes):

- Inactive panes (outside current layout) → WS closed, store reset immediately
- Active panes → REST fetch `INTERVAL_FETCH_LIMIT[interval]` bars (1 000, server max) first, then WebSocket live feed
- WebSocket auto-reconnects after `3 000 ms` on close; blocked when component unmounts
- Re-runs when `symbol`, `interval`, or `isActive` changes

**`ChartLayoutPicker`** (rendered inside `SymbolBar`, right side):

- Trigger: 7×7 icon reflecting active layout; highlights purple + border when popover is open
- Popover (w-56): "Layout" row with 5 SVG icons (paths match TVP `chart-layout.html`) + "Sync across panes" section
- Sync section: 4 animated pill toggles (spring 600/35) — Sync Symbol / Sync Interval / Sync Crosshair / Sync Time Range
- Selecting a layout closes the popover; sync toggles keep popover open until backdrop click

**`MultiChartArea`:**

- CSS `grid` element — `gridTemplateColumns` / `gridTemplateRows` inline styles driven by `paneSizes[layout].colFracs` / `rowFracs` (replaced static Tailwind `grid-cols-*` classes)
- **`ResizeSplitter`** absolutely-positioned overlays (matching TV `chartsSplitter` pattern): 12 px hit zone, `aria-hidden`, `touch-action: none`. Thin purple accent line appears on hover. Zero React re-renders during drag — direct DOM mutation of `style.gridTemplateColumns`/`Rows` + splitter `style.left`/`top` via `setPointerCapture`. Zustand `setPaneSizes` called once on `pointerup` to commit + persist.
  - Col splitters: `cursor: ew-resize` — rendered for `2h`, `3h`, `4` layouts
  - Row splitters: `cursor: ns-resize` — rendered for `2v`, `4` layouts
  - Each splitter only redistributes its two adjacent panes (min 10% each); other panes untouched
- `PaneHeader` is only rendered when `paneCount > 1` (hidden in single-chart mode)
- Click anywhere on a pane area → `setActivePane(i)`; active pane gets animated purple border + inner glow
- `chartRefs[0..3]` — `IChartApi | null`, registered via `ChartPanel.onChartReady` callback
- **Crosshair sync**: `subscribeCrosshairMove` → `setCrosshairPosition(price, time, series)` on each follower (v5 API); `clearCrosshairPosition()` when cursor leaves source chart. Echo loop broken by `param.sourceEvent` check — `sourceEvent` is only set on real pointer events, undefined on programmatic calls. **Y-sync**: `price` is derived via `otherSeries.coordinateToPrice(param.point.y)` which maps the source cursor's Y pixel to the equivalent price on the follower's price scale, landing the horizontal line at the same relative height. **Guards**: (1) skip entirely if `followerLatest === null` (data not loaded); (2) discard `coordinateToPrice` result if it deviates >50% from `followerLatest` (stale scale after symbol change) and fall back to `bar.close`.
- **Time range sync**: `subscribeVisibleTimeRangeChange` → `setVisibleRange(range)` on each follower
- Guard ref `isSyncingTimeRange` breaks circular time-range loop; crosshair uses `sourceEvent` instead
- Sync options + pane count read via refs so event handlers stay up-to-date without re-registration
- **Snap-on-enable (symbol / interval)**: `toggleSync('symbol' | 'interval')` — when the flag transitions from OFF → ON, all panes are immediately snapped to the **active pane's** current symbol/interval. Active pane is the source of truth (mirrors TVP/Bookmap convention: the chart the user is focused on wins). Toggling OFF only flips the flag; panes retain their (now-uniform) values. Crosshair has no snap (event-driven pointer only).
- **Snap-on-enable (timeRange)**: a `useEffect` in `MultiChartArea` watches `syncOptions.timeRange`; on OFF → ON it reads `chartRefs[activePane].timeScale().getVisibleRange()` and calls `setVisibleRange(range)` on all other active chart refs. Active pane wins. Uses the same `isSyncingTimeRange` guard to prevent cascade. Crosshair has no snap — it is purely pointer-driven.
- **Interval-aware initial view** (TVP-matched): `INTERVAL_BAR_SPACING` in `markets.ts` maps each interval to an initial px/bar spacing targeting ~160–200 visible candles at a ~1 200 px viewport (same visual density as TVP). Applied in `ChartPanel` on `isFirstLoad || isOutOfRange` via `timeScale().applyOptions({ barSpacing })` before `scrollToRealTime()`. Fetch limit bumped to `INTERVAL_FETCH_LIMIT` (1 000 bars = server max) for deep scrollback buffer. `MAX_BARS` in `paneStore` raised to 1 000 to match.

**`PaneHeader`** (h-7, rendered only in multi-pane mode):

- Animated left stripe (`layoutId="active-pane-stripe"`, spring 500/35) marks active pane
- Symbol picker: `CryptoIcon` (13 px) · base name · `/USDT` · `ChevronDown` → popover with search input + scrollable list
- Interval quick-switch: all 6 `INTERVALS` as 9 px buttons; active interval highlighted purple
- Right side: live price (green/red) + `±x.xx%` change badge; connection dot (5 px, green pulse when connected)
- Clicking the header row itself activates the pane (calls `onActivate`)

**`markets.ts`** — shared constants (used by SymbolBar, PaneHeader, layoutStore defaults):

- `SYMBOLS` (9): BTC, ETH, SOL, BNB, XRP, DOGE, ADA, AVAX, LINK — all vs USDT
- `INTERVALS` (6): `1m · 5m · 15m · 1h · 4h · 1d`
- `INTERVAL_LABELS` record maps each interval to its display name

---

### Sound Alert System ✅ (current implementation)

**Files:** `useTradingSound.ts`, `TradingSoundContext.tsx`, `SoundSettings.tsx`

- Built on the **Web Audio API** (`AudioContext`) — no external audio files required; all sounds are synthesised programmatically.
- `useTradingSound` hook generates distinct tones for: order placed, TP hit, SL hit, limit/stop order filled, order cancelled.
- `TradingSoundContext` (React context + provider) wraps the hook so any component can call `playSound(event)` without prop-drilling.
- `SoundSettings` component (rendered in TradingPanel or settings area): toggle sound on/off, volume slider.
- Sound events: `ORDER_PLACED`, `TP_HIT`, `SL_HIT`, `ORDER_FILLED`, `ORDER_CANCELLED`.

---

### Right Panel — `TradingPanel` ✅ (current implementation)

Based on TVP markup reference. Not a 1:1 copy.

**Header:** Symbol name (e.g. `BTCUSDT`) + ✕ close (hides panel only, component stays mounted, **all form state preserved** — qty, price, TP/SL, tab, side). Resets **form inputs** (qty, price, TP, SL) on symbol or active pane change via ``key={`${activePane}-${symbol}`}`` in `DashboardPage`. **Tab selection (Market/Limit/Stop) and side (Buy/Sell) survive symbol changes** — `tradingTab` and `tradingSide` are lifted state in `DashboardPage`, passed as `initialTab`/`initialSide` props; `OrderTab` is exported from `TradingPanel.tsx`.

**Side selector (always visible below header):**

- Split button: `Sell {bid ?? latestPrice}` (left) | `Buy {ask ?? latestPrice}` (right)
- Spread badge centered: live `ask − bid` when bid/ask are present (`4 dp` if spread < 1, else `2 dp`); shows `—` while ticker bid/ask are unavailable
- Active side: colored bottom border + tinted background (green Buy / red Sell)

**Order type tabs:** `Market` | `Limit` | `Stop` — spring animated purple underline (framer-motion `layoutId="tab-underline"`)

- **Market**: no price input; executes at `latestPrice`
- **Limit**: price input defaults to the pending side of market (Buy → bid / fallback `latest×0.9999`, Sell → ask / fallback `latest×1.0001`); dispatches `placeLimitOrder`
- **Stop**: price input defaults to the pending side of market (Buy → ask / fallback `latest×1.0001`, Sell → bid / fallback `latest×0.9999`); dispatches `placeStopOrder`

**Quantity input:**

- Primary mode toggle: `USD` ↔ `Units` (swap button top-right of input)
- In USD mode: user enters USDT amount; shows equivalent base-asset units below
- In Units mode: user enters base-asset quantity; shows equivalent USD below
- Conversion uses `execPrice` (market = `latestPrice`, limit/stop = price input)
- Value is converted numerically when swapping modes (no reset)
- Available balance shown below input

**Exits section** (collapsible ▲/▼, default expanded, all tabs):

- `Take profit, price` — toggle switch; price input appears when enabled (green border); input hidden + cleared when disabled
- `Stop loss, price` — toggle switch; price input appears when enabled (red border); input hidden + cleared when disabled
- Directional validation: TP above entry price for Long / below for Short; SL the reverse

**Order info section** (all tabs, updates live as qty changes):

| Field       | Formula                                                                                             |
| ----------- | --------------------------------------------------------------------------------------------------- |
| Margin      | `usdtAmount` shown as `{margin} / {balance}` with animated progress bar (red when margin > balance) |
| Leverage    | `${leverage}:1` — reads `paperStore.leverage` live (reflects Account Settings selection)            |
| Trade value | `usdtAmount × leverage` (notional exposure)                                                         |
| Commission  | `usdtAmount × 0.0007` USD                                                                           |

**Submit button** (full-width, sticky bottom, colored by side):

- Primary line: `Buy` / `Sell` (large)
- Secondary line: `{qty} {baseAsset} · MARKET` | `{qty} {baseAsset} @ {price} LIMIT` | `{qty} {baseAsset} @ {price} STOP`

**Intentionally skipped vs TVP:** DOM tab, Risk USD / Risk % balance, Tick value, Time in force

---

### `paperStore` — current state ✅

Persisted to `localStorage` key `cd-paper-trading`. Version `1` with `migrate` guard ✅.

```typescript
interface PaperState {
  balance: number; // free cash (entryUsdtAmount deducted at open)
  positions: Position[]; // open positions
  pendingOrders: PendingOrder[]; // limit/stop orders awaiting execution
  history: ClosedTrade[]; // closed trades (MAX_HISTORY = 100)
  orders: HistoricalOrder[]; // all order history (MAX_HISTORY * 2)
  realizedPnl: number; // net of all commissions
  balanceLog: BalanceEvent[]; // balance change log (MAX_HISTORY * 2)
  journal: JournalEntry[]; // trading journal (MAX_JOURNAL = 200)
}

interface JournalEntry {
  id: string;
  time: number;
  text: string;
  isUserNote?: boolean; // true = user-added/editable; false = system-generated (read-only)
  pnl?: number; // net PnL (USDT) on close entries only — gross PnL − exit commission
  // undefined on open/pending entries and user notes
}

interface PendingOrder {
  id;
  symbol;
  side: 'buy' | 'sell';
  type: 'limit' | 'stop';
  usdtAmount; // reserved at placement (deducted from balance)
  triggerPrice; // limit or stop trigger price
  qty; // pre-calculated: usdtAmount / triggerPrice
  takeProfit?;
  stopLoss?;
  placedAt;
}
```

Actions: `placeOrder`, `placeLimitOrder`, `placeStopOrder`, `cancelPendingOrder`, `cancelExitOrder`, `closePosition`, `addJournalNote(text, isUserNote?, pnl?)`, `editJournalEntry`, `reset`

**`placeLimitOrder` / `placeStopOrder`**: deducts `usdtAmount + commission` from balance immediately; adds to `pendingOrders` (no historical fill row yet).  
**`cancelPendingOrder`**: removes from `pendingOrders`; refunds `usdtAmount + commission`; writes cancelled parent `HistoricalOrder` and cancelled child TP/SL rows when present.  
**`cancelExitOrder`**: cancels one active exit leg (`take-profit` or `stop-loss`) for an open position; writes cancelled `HistoricalOrder`; keeps the sibling leg active.  
**`closePosition`**: writes filled close order and cancelled sibling exit rows (or both remaining exit rows on manual close).  
Actual execution (converting pending → open position) is handled by `usePendingOrderMonitor` ✅ (implemented).

---

### `marketStore` — current state ✅

```typescript
interface MarketState {
  bars: CandleBar[]; // up to MAX_BARS = 500
  indicators: IndicatorSnapshot | null;
  latestPrice: number | null;
  priceChange: number | null;
  symbol: string; // default 'BTCUSDT'
  interval: string; // default '1m'
  isConnected: boolean;
  // Actions: setSnapshot, addBar, setConnected, setSymbol, setInterval
}
```

`setSymbol()` / `setInterval()` wipe `bars`, `indicators`, `latestPrice`, `priceChange`.

---

### `marketStore` — bid/ask additions ✅ (implemented in `paneStore` instead)

> Originally planned on `marketStore`, but `marketStore` is retired at runtime. Fields added to `paneStore.PaneMarketState`:

```typescript
bid: number | null; // best bid from Bybit orderbook.1
ask: number | null; // best ask from Bybit orderbook.1
// Action: setBidAsk(bid, ask) — reset() clears them
```

- Updated on every `ticker` WS message via `usePaneFeeds` handler
- `TradingPanel` reads from active pane store unconditionally (4 `useStore` calls — `latestPrice`, `isConnected`, `bid`, `ask`; no selector gating)

---

## 🔢 Business Logic Rules

### Fees (BP-2 — Bybit VIP-0; the server charges, `apps/server/src/trading/bybitSpec.ts`)

- **USDT Perpetual:** taker 0.055% / maker 0.02%, on notional (`qty × price`). Market, stop, TP/SL and a limit that
  crosses the book are taker; a resting limit that later fills is maker.
  - **Open:** `balance -= IM + openFee + estCloseFee` (IM = `qty × price / leverage`; the close-fee estimate is taker,
    priced at the bankruptcy price `price × (1 ∓ 1/leverage)` since BP-3, and stays with the position as
    `closeFeeReserve`).
  - **Close:** `balance += IM + closeFeeReserve + pnl − closeFee`; `realizedPnl += pnl − closeFee − entryFee` (the
    stored `entryFee`, never a recomputation).
  - **Resting order:** reserves IM + taker open + taker close at its trigger (`Order.reserved`); cancel / edit / fill
    refund exactly that.
- **Spot:** 0.1% in the asset received — a buy pays in the coin, a sell in USDT. Realized PnL = `(price − avgCost) ×
qty − fee`.
- `BalanceEvent.pnl` = `pnl − closeFee` (net impact on balance at close).
- Rows from before BP-2 keep the flat 0.07% they were charged (migration backfill); the client's estimates use the
  SDK's copy of the rates (`FEE_RATES`), kept identical to the server's by a test.

### Isolated margin & liquidation (BP-3 — the server decides, `apps/server/src/trading/bybitSpec.ts`)

- One position per USDT Perpetual symbol (one-way mode): same-side fills merge at the qty-weighted entry.
- Perp positions are valued at the **mark** price (PnL, equity, MMR); TP / SL / stops still trigger on the last price.
- Liquidation price, bankruptcy price, IM and MM follow Bybit's UTA isolated-mode formulas with the risk-limit tier
  of the position's value; they are derived, not stored.
- When the mark reaches the liquidation price: the symbol's active orders are cancelled and refunded, the position
  closes at the bankruptcy price, its whole margin is lost (execType `BustTrade`, createType `CreateByLiq`).
- Leverage changes re-margin an open position and the symbol's orders (refused without the balance for it, or when a
  raise would put the position past its liquidation price at the current mark).

### Funding (BP-4 — the server settles, `engine/actions.ts` `settleFunding`)

- At each USDT Perpetual symbol's funding timestamp, every position held then pays or receives
  `size × mark × rate` (positive rate: longs pay, shorts receive), at Bybit's settled rate for that timestamp.
- Paid from the balance, any shortfall from that position's margin (its liquidation price moves); received to the
  balance. Booked in realized PnL at settlement; a later close carries its share for Closed P&L (not charged twice).
- Settled once per account and symbol and timestamp (`SymbolSetting.lastFundingAt`); a server gap is backfilled from
  Bybit's funding history in time order with the candle sweep.

### Cross margin, risk tiers, order flags (BP-5 — `bybitSpec.ts`, `engine/cross.ts`, `engine/orderRules.ts`)

- Margin mode is account-wide (Bybit UTA): new accounts cross, pre-BP-5 accounts isolated until switched. Cross values
  every position at mark (margin balance, IM / MM rates, available balance); an order needs the available balance;
  the account is liquidated when its MM rate reaches 100% (orders cancelled, positions stepped down in contract order).
- Isolated: add / reduce margin per position; a higher-tier position is liquidated tier by tier.
- An order, edit or leverage change may not pass the risk-limit cap of the leverage (110090).
- TP / SL / stops trigger on Last (default), Mark or Index; a new TP / SL must be on the right side of the base price
  (Bybit's wording); an SL past liquidation is allowed. Reduce-only / close-on-trigger only shrink a position.

### TP/SL rules (implemented in `checkTPSL()` + bracket lifecycle)

- **Long**: TP when `price >= takeProfit`; SL when `price <= stopLoss`
- **Short**: TP when `price <= takeProfit`; SL when `price >= stopLoss`
- `checkTPSL` is a pure exported function — unit-tested
- `useTPSLMonitor` scoped to active symbol only
- Auto-close journal entries: `isUserNote: false` (read-only)
- Bracket exits are first-class child orders: pre-fill/trigger children are Inactive; post-fill children are Working and independently cancellable
- Manual position close cancels any remaining child exits

### Journal system

- `isUserNote: true` = user-added/editable
- `isUserNote: false` = system-generated — read-only (`editJournalEntry` guards this at store level)

### State reset pattern

- Use `key={prop}` on parent to reset child state on prop change (`TradingPanel` uses ``key={`${activePane}-${category}-${symbol}`}``)
- Never use during-render `setState`, never use `useEffect` + `setState` for reset

---

## 🔁 Bybit Parity (BP-0 … BP-5) — reference

> **Status:** all six phases shipped (BP-0 … BP-5, 2026-09-26 … 2026-09-27; changelog entries below under
> "feat: Bybit Parity BP-n"). This section replaces `docs/BYBIT_PARITY_PLAN.md`, retired on 2026-09-28. Code
> comments cite it as "APP_LOG Bybit Parity BP-n" (the phase that introduced the rule). The full plan (per-step
> checklists, Bybit research notes, the BP-4 integration audit) is in git history:
> `git show 8d40f88:docs/BYBIT_PARITY_PLAN.md`.

**Goal:** paper trading behaves like a Bybit **Unified Trading Account (UTA), VIP 0, one-way position mode**, so what
a user learns here transfers 1:1 to Bybit, and the engine can be tested against Bybit's v5 APIs (standing owner
direction: mimic Bybit's behaviour and v5 field names). Phases are numbered BP-n so they don't collide with the
roadmap's Phase 5 (live Bybit) and Phase 6 (AI bot).

**Naming:** Bybit's product names, not its brand — **Spot** | **USDT Perpetual** (header **Trade ▾** menu + tabs on
the trading panel), URLs `/dashboard/spot/BTC/USDT` and `/dashboard/usdt/BTCUSDT`, `BTCUSDT` + a small **Perpetual**
tag. Keep the "market data: Bybit" attribution; never "Bybit Perps" or Bybit's logo (Legal & Compliance only covers
use of the public API).

### Phases

| Phase | What shipped                                                                                                                                                                                                                              | Findings closed |
| ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- |
| BP-0  | Per-market data feed: spot + linear WS, `orderbook.1` bid/ask, `category` on history / WS / instruments / risk-limit endpoints                                                                                                            | F1, F2, F9      |
| BP-1  | Server trading engine (24/7, D9): the browser sends intents, the server fills, triggers and persists                                                                                                                                      | F10, F11        |
| BP-2  | Spot and USDT Perpetual markets, Bybit VIP-0 fees, Bybit fill prices, size rules, per-symbol leverage, D7 migration                                                                                                                       | F3–F6, F8, F9   |
| BP-3  | Mark price, one-way positions (merge), isolated liquidation at bankruptcy, re-margining, chart lines                                                                                                                                      | F6, F7          |
| BP-4  | Funding at Bybit's settled rate, backfill, Balance History / journal rows                                                                                                                                                                 | F7 (funding)    |
| BP-5  | Add / reduce margin (A), trigger-by + reduce-only + close-on-trigger + TP / SL side check (B), risk-limit cap + partial liquidation (C), Closed P&L (D), cross margin (E), engine refinements (F), v5 adapter + testnet parity script (G) | —               |

**Findings (the gaps that started the work, all closed):** F1 chart history and live feed came from different
markets · F2 spot bid/ask never arrived · F3 market orders filled at last, not best bid/ask · F4 resting limits
filled better than their limit · F5 one flat 0.07% fee · F6 account-wide leverage · F7 no liquidation / mark /
funding · F8 shorting on spot · F9 hard-coded lot / tick sizes · F10 nothing monitored with the tab closed · F11 the
browser decided fills and PnL.

### Decisions

| #   | Decision (agreed 2026-09-25)                                                                                       |
| --- | ------------------------------------------------------------------------------------------------------------------ |
| D1  | Two markets: **Spot** (1×) and **USDT Perpetual** (leverage, long + short)                                         |
| D2  | Spot is a normal spot market: buy with USDT, sell only what you hold, no shorting                                  |
| D3  | The old leveraged behaviour becomes USDT Perpetual, with Bybit's naming                                            |
| D4  | Bybit's real fees (VIP 0); the flat 0.07% is dropped                                                               |
| D5  | Order: data → server engine → markets + fees + fills → mark + isolated liquidation → funding → cross + refinements |
| D6  | Follow Bybit as closely as possible; every deliberate difference is written down (Known gaps)                      |
| D7  | New users start on Spot; existing positions migrated to USDT Perpetual                                             |
| D8  | One shared USDT wallet for Spot and Perpetual (UTA)                                                                |
| D9  | The server executes and checks all trades 24/7; the browser sends requests and shows server state                  |

| #   | BP-5 owner decision (answered 2026-09-27)                                                                       |
| --- | --------------------------------------------------------------------------------------------------------------- |
| O1  | Offer cross margin                                                                                              |
| O2  | New accounts start in **Cross**; accounts from before BP-5 stay Isolated with a one-time notice                 |
| O3  | Bybit's mode-switch rules (allowed with open positions when the checks pass; else `3400045` with reasons)       |
| O4  | One BP-5 release (not split)                                                                                    |
| O5  | Cross unrealised profit counts towards the available balance (Bybit's API formula) — **to confirm on testnet**  |
| O6  | Tier info in the leverage modal, plus the tier on hover in the Positions row                                    |
| O7  | Partial liquidation of higher-tier positions                                                                    |
| O8  | TP / SL / stops trigger on Last / Mark / Index                                                                  |
| O9  | Bybit's TP / SL validation (side vs the base price); a stop-loss past liquidation is accepted with a UI warning |
| O10 | No auto-add margin                                                                                              |
| O11 | Remove the pre-BP-2 API after one release that logs any call — **done 2026-09-28**                              |
| O12 | Full TP / SL only (Partial mode left out)                                                                       |

Also settled for BP-3: mimic Bybit as closely as possible — merge same-side fills, re-margin on a leverage change,
draw every chart line Bybit draws, no grace period at deploy.

### Bybit reference values

The single source is `apps/server/src/trading/bybitSpec.ts` (each constant carries `// source: <Bybit URL>, checked
<date>`); the client gets display copies through the SDK (`generated/CDSDK/spec/bybit.ts`), kept equal by a parity
test. **Re-verify against Bybit before changing any of them — Bybit changes these.**

| Item                   | Spot                               | USDT Perpetual (linear)                                                             |
| ---------------------- | ---------------------------------- | ----------------------------------------------------------------------------------- |
| Fee taker / maker      | 0.1% / 0.1%, in the asset received | 0.055% / 0.02%, in USDT, on qty × fill price                                        |
| Leverage               | 1×                                 | Per symbol, one-way; **capped at 10×** (`MAX_LEVERAGE`; Bybit allows ≥ 25×)         |
| Short selling          | No                                 | Yes                                                                                 |
| TP / SL / stop trigger | Last price                         | Last (default), Mark or Index                                                       |
| Unrealised PnL         | Last vs average cost               | Mark price                                                                          |
| Liquidation            | —                                  | Mark reaches the liquidation price → settled at the bankruptcy price                |
| Funding                | —                                  | Every `fundingIntervalHour`: `qty × mark × fundingRate`                             |
| Precision / minimums   | `instruments-info?category=spot`   | `instruments-info?category=linear`                                                  |
| Maintenance margin     | —                                  | Risk-limit tier from `/v5/market/risk-limit` (BTCUSDT tier 1 MMR 0.33%, 2026-09-26) |

Isolated liquidation price (Bybit UTA):

```
IM  = qty × entry / leverage
MM  = qty × entry × MMR − mmDeduction + estFeeToClose
Long  LP = entry − (IM − MM) / qty − extraMargin / qty
Short LP = entry + (IM − MM) / qty + extraMargin / qty
```

The liquidation price is then rounded to the symbol's price tick on the safe side — a long's up, a short's down — as
Bybit reports it; `positionIM` = IM + fee to close + extra margin (both confirmed by the testnet parity run,
2026-09-28).

Cross (UTA, `accountFigures`): margin balance = wallet + perpetual unrealised PnL; total IM covers positions **and
active orders**, at mark; IM / MM rate = total IM / MM ÷ margin balance; available = margin balance − total IM; the
account is liquidated when the MM rate reaches 100% (orders cancelled, then positions stepped down tier by tier in
contract order, BTCUSDT first). Closed P&L = position P&L − open fee − close fee − funding, prorated on a partial
close. Refusals copy Bybit's retCodes: `110014` / `110078` / `110011` / `110033` (margin), `110017` (reduce-only),
`110090` (risk-limit cap), `3400045` (mode switch).

### Data model added by the parity work

- `Position`: `category`, `leverage`, `marginMode`, `entryFee`, `closeFeeReserve` (BP-2), `extraMargin` (BP-3),
  `cumFunding` (BP-4), `tpTriggerBy` / `slTriggerBy` (BP-5). Liquidation / bankruptcy prices are derived, not stored.
- `Order`: `category`, `reserved`, `feeRate`, `feeAsset`, `isMaker`, `ocoGroup` (BP-2), `createType` (BP-3),
  `triggerBy` / `tpTriggerBy` / `slTriggerBy`, `reduceOnly`, `closeOnTrigger` (BP-5).
- `Trade`: `category` (BP-2; the fee is `commission`, always USDT on linear), `execType` (`Trade` | `BustTrade` |
  `Funding`, BP-3 / BP-4), `feeRate`, `funding` (BP-4), `openFee` (BP-5).
- `Account`: `version` (optimistic concurrency, BP-1), `marginMode` (`REGULAR_MARGIN` = cross | `ISOLATED_MARGIN`)
  and `marginModeNotice` (BP-5).
- New tables: `SymbolSetting` (per-symbol leverage, `leveragePinned`, funding marker `lastFundingAt`), `SpotBalance`
  (`free`, `locked`, `avgCost`, non-negative CHECK), `JournalEntry`, `EngineLease`.
- Client `paperStore` (`cd-paper-trading`) is only a cache since BP-1: a version bump drops the old shape and the
  server hydrates. Legacy rows keep the fee they were charged (`LEGACY_FEE_RATE`).

### Out of scope (deliberately not copying Bybit)

Hedge mode (one-way only) · spot margin, borrowing and interest · order-book depth, slippage beyond best bid/ask,
partial fills, ADL, insurance fund · VIP tiers, fee coupons, USDC / inverse contracts, options · auto-add margin
(O10) · Partial-mode TP / SL (O12) · portfolio margin.

### Known deliberate gaps vs Bybit

| Gap                                                                                                               | Why                                                                          |
| ----------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Leverage capped at 10× (Bybit allows far more)                                                                    | Safety cap for a learning app                                                |
| Fills at top of book only, no depth                                                                               | Simplicity; fine for small orders                                            |
| Liquidation settles instantly at the bankruptcy price                                                             | No liquidation engine / insurance fund                                       |
| Limits trigger on the last price, not the book                                                                    | No order-book simulation                                                     |
| A backfilled trigger (server was down) fills at the level it crossed, with the taker fee                          | There is no quote for the past                                               |
| Spot TP / SL are placed or cancelled, not edited                                                                  | Cancel and place again                                                       |
| A TP / SL pair attached to a spot buy uses the exact coins received (net of the fee), not floored to the qty step | Engine triggers have no instrument rules; the pair still sells correctly     |
| Cross liquidation closes each step at an estimated bankruptcy price (the account's equity share)                  | No liquidation engine / order book; Bybit takes positions over at bankruptcy |
| A cross account's backfill uses the other symbols' last live marks, not their mark candles for that minute        | One market's gap replays that market only                                    |
| A late funding fee for a closed position reaches its Closed P&L row after the next snapshot, not live             | The closed row isn't re-sent in a delta                                      |

### Open items

- ~~O11 — remove the pre-BP-2 API~~ — **done 2026-09-28** (changelog "fix: remove the pre-BP-2 paper API").
- **Bybit testnet parity run (BP-5 G).** `pnpm --filter @crypto-dashboard/server parity:testnet` replays a fixed
  scenario on Bybit testnet and on the paper engine and diffs `position/list`, `execution/list`,
  `position/closed-pnl` and `account/wallet-balance` (maths given the same fills; tolerance 0.01). Testnet only, keys
  never logged. **Runs in CI since 2026-09-28** (`.github/workflows/parity.yml`: nightly and on demand, never on
  PRs). The runner builds the commit's server image and runs the script on a one-off Fly Machine in `sin` in its own
  app, `crypto-dashboard-parity` (Bybit geo-blocks GitHub's US runners with 403), then removes it. Secrets, in the
  `bybit-testnet` environment (usable from `main` only): `BYBIT_TESTNET_KEY` / `BYBIT_TESTNET_SECRET` (a Read-Write
  testnet key with Unified Trading → Contract Orders + Positions; without an IP allow-list it expires after ~3 months —
  renew when a run fails with `33004`) and `FLY_PARITY_API_TOKEN` (a deploy token scoped to the parity app, expires
  2027-09-28). The testnet account needs USDT in its Unified Trading account (`110007` otherwise). A failure opens a
  `parity` issue.
  - **First runs (2026-09-28, runs 36417777245 and after):** they settled that Bybit's `positionIM` **includes the
    margin added by hand** (8.43 + 10 = 18.43), that Bybit **rounds the liquidation price to the tick** on the safe
    side (75,742.94 → 75,743), and that under UTA `bustPrice` is reported blank and `slTriggerBy` is not on
    `position/list` (it's on the StopLoss order). The engine and the adapter follow since
    `fix/bybit-parity-first-run`.
  - **Still open (green runs since 2026-09-28 don't reach them):** O5 (cross unrealised profit funds orders), the
    max-reducible margin formula,
    the retCode of a risk-limit refusal, and whether Bybit's `positionValue` is size × mark (the first run's 83.8569
    vs 0.001 × entry 83,881.1 suggests so; the runs now log Bybit's mark with each position check). The tier is
    chosen by value, so a mark-based value would change tiers near a boundary.
  - **Also open (M7 finding, 2026-09-30):** a liquidation after an Add Margin charges the close-fee reserve set
    aside at open (Bybit's fee to close at entry × (1 ∓ 1/leverage)) but records the bankruptcy price as its fill
    price, so its fee is added margin × 0.055% below qty × fill price × taker. The money is conserved; only the split
    between the Closed P&L row's fee and its PnL differs. Which one is Bybit's `execFee` on a liquidation after an
    Add Margin? A testnet check settles it: open at 10×, add margin, let it liquidate, read `execution/list`. Until
    then `invariants.prop.test` skips the fee identity for liquidation fills.
- ~~**Manual browser checks** still ⬜ in `TRADING_TEST_PLAN.md`~~ — converted to Playwright (roadmap P2, M5,
  2026-09-29); no ⬜ row is left.
- Low: editable spot TP / SL (Known gaps) — only if users ask.

### Sources

- Fees: [Trading Fee Structure](https://www.bybit.com/en/help-center/article/Trading-Fee-Structure) ·
  [Spot fees](https://www.bybit.com/en/help-center/article/Bybit-Spot-Fees-Explained) ·
  [Futures fees](https://www.bybit.com/en/help-center/article/Perpetual-Futures-Contract-Fees-Explained)
- Margin and liquidation:
  [Liquidation price, isolated (UTA)](https://www.bybit.com/en/help-center/article/Liquidation-Price-Calculation-under-Isolated-Mode-Unified-Trading-Account) ·
  [Maintenance margin](https://www.bybit.com/en/help-center/article/Maintenance-Margin-USDT-Contract) ·
  [Bankruptcy price](https://www.bybit.com/en/help-center/article/Bankruptcy-Price-Perpetual-and-Expiry-Contracts) ·
  [Margin modes (UTA)](https://www.bybit.com/en/help-center/article/Differences-Between-the-Margin-Modes-Under-the-Unified-Trading-Account) ·
  [Margin calculations](https://www.bybit.com/en/help-center/article/Margin-Calculations-Under-Different-Margin-Modes) ·
  [UTA liquidation process](https://www.bybit.com/en/help-center/article/UTA-Trading-Rules) ·
  [Risk limit](https://www.bybit.com/en/help-center/article/Risk-Limit-Perpetual-and-Futures)
- Orders and P&L: [TP / SL](https://www.bybit.com/en/help-center/article/Introduction-to-Take-Profit-Stop-Loss-Perpetual-Futures-Contracts) ·
  [Reduce-only](https://www.bybit.com/en/help-center/article/Reduce-Only-Order) ·
  [Close-on-trigger](https://www.bybit.com/en/help-center/article/Close-On-Trigger-Order) ·
  [P&L (USDT contract)](https://www.bybit.com/en/help-center/article/Profit-Loss-calculations-USDT-Contract) ·
  [Funding rate](https://www.bybit.com/en/help-center/article/Introduction-to-Funding-Rate)
- API v5: [ticker stream](https://bybit-exchange.github.io/docs/v5/websocket/public/ticker) ·
  [funding history](https://bybit-exchange.github.io/docs/v5/market/history-fund-rate) ·
  [set margin mode](https://bybit-exchange.github.io/docs/v5/account/set-margin-mode) ·
  [wallet balance](https://bybit-exchange.github.io/docs/v5/account/wallet-balance) ·
  [add / reduce margin](https://bybit-exchange.github.io/docs/v5/position/manual-add-margin) ·
  [risk limit](https://bybit-exchange.github.io/docs/v5/market/risk-limit) ·
  [create order](https://bybit-exchange.github.io/docs/v5/order/create-order) ·
  [closed P&L](https://bybit-exchange.github.io/docs/v5/position/close-pnl) ·
  [error codes](https://bybit-exchange.github.io/docs/v5/error)

---

## 📁 Key Files

| File                                                                                       | Purpose                                                                                                                                                                |
| ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `apps/client/src/lib/indicators/types.ts`                                                  | User-selectable indicator types (`IndicatorMeta`, `IndicatorInstance`, `IndicatorPrimitive`)                                                                           |
| `apps/client/src/lib/indicators/catalog.ts`                                                | Catalog of 9 indicators with param defs + inline factory functions                                                                                                     |
| `apps/client/src/lib/indicators/primitives/`                                               | Custom `ISeriesPrimitive` implementations (ema, vwap, macd) + 6 LH calculation files                                                                                   |
| `apps/client/src/components/indicators/IndicatorDropdown.tsx`                              | Portal dropdown in SymbolBar — add indicators grouped by category                                                                                                      |
| `apps/client/src/components/indicators/IndicatorLegends.tsx`                               | TradingView-style legend rows: a header per indicator pane, overlay rows under the price legend (replaced the floating widgets, 2026-10-03)                            |
| `apps/client/src/lib/indicators/paneLayout.ts`                                             | Indicator pane sizing (equal panes, price pane ≥ 50%) and order                                                                                                        |
| `apps/client/src/components/indicators/IndicatorSettings.tsx`                              | Portal popover for params/style editing                                                                                                                                |
| `apps/client/src/lib/tokens.ts`                                                            | **Design tokens** — single source of truth for all colors, fonts, sizes (JS/TS side)                                                                                   |
| `apps/client/src/index.css`                                                                | Tailwind v4 theme — `@theme inline` generates brand color utilities from tokens                                                                                        |
| `apps/client/src/store/paperStore.ts`                                                      | Read model of the server engine: hydrated by snapshot, updated by deltas over the private WS; order actions call the SDK                                               |
| `apps/client/src/store/authStore.ts`                                                       | Auth token + user (in-memory, no persist)                                                                                                                              |
| `apps/client/src/components/dashboard/OrderAccountManagementPanel.tsx`                     | **"Order & Account Management"** bottom panel — Positions · Orders · Order History · Balance History · Trading Journal; Account Settings modal                         |
| `apps/client/src/components/dashboard/TradingPanel.tsx`                                    | Right sidebar order entry                                                                                                                                              |
| `apps/server/src/routes/auth/index.ts`                                                     | All auth routes (register/login/logout/refresh/me/reset-password),                                                                                                     |
| `apps/server/src/routes/paper/index.ts` · `ws.ts`                                          | Paper trading API (intent only) and the private account WebSocket `/api/paper/ws`                                                                                      |
| `apps/server/src/trading/engine/`                                                          | Pure Decimal trading engine (Draft / Delta): actions, triggers, spot, cross, margin, order rules                                                                       |
| `apps/server/src/trading/MatchingEngine.ts` · `TradingService.ts` · `AccountRepository.ts` | 24/7 trigger / liquidation / funding loop with an engine lease; per-user action queue; Prisma persistence                                                              |
| `apps/server/src/trading/bybitSpec.ts`                                                     | Every Bybit constant and formula (fees, tiers, liquidation, account figures), each with its source; SDK copy in `generated/CDSDK/spec/bybit.ts`                        |
| `apps/server/src/trading/bybitParity.ts` · `tools/bybitParity.ts`                          | v5 field adapter and the Bybit testnet parity run (`parity:testnet`)                                                                                                   |
| `.github/workflows/parity.yml`                                                             | Nightly testnet parity run on a one-off Fly Machine (`crypto-dashboard-parity`), secrets in the `bybit-testnet` environment                                            |
| `apps/server/src/lib/clientIp.ts`                                                          | The visitor's IP (`Fly-Client-IP` from Fly's proxy link only) for rate limits, WS caps and stored IPs                                                                  |
| `apps/client/src/hooks/usePaperFeed.ts`                                                    | Private paper WebSocket: auth message, snapshot + deltas, re-auth on token refresh                                                                                     |
| `docs/TRADING_TEST_PLAN.md`                                                                | Test strategy (Part A) and case catalogue (Part B)                                                                                                                     |
| `docs/UI_REPRODUCTIONS.md`                                                                 | Step-by-step manual reproduction of each Part B section (the source of the guided tours); the manual (M) checks                                                        |
| `docs/GUIDED_TRADE_MVP.md`                                                                 | Guided-trade overlay plan: MVP scope (two tours), overlay design, the tour catalogue per section, open questions                                                       |
| `docs/HARDENING_PLAN.md`                                                                   | Security scans, load and performance: every-PR checks, the heavy run before a major release, no staging (was M9 / P6)                                                  |
| `docs/SMART_WATCHER_BOT.md`                                                                | Admin-only smart watcher bot: market sweep (competitors, frameworks, free data), owner decisions, proposed design, open questions                                      |
| `apps/client/src/lib/guideAnchors.ts` · `src/guide/`                                       | `data-guide` anchor registry + `guide()`; shared scenario steps (`defineScenario`, builders, scenarios) for Playwright, the manual UI reproduction and the guided tour |
| `apps/server/src/routes/market/index.ts`                                                   | REST + WebSocket market data routes                                                                                                                                    |
| `apps/server/src/services/BybitWebSocketManager.ts`                                        | Bybit WS connection singleton                                                                                                                                          |
| `apps/server/src/constants.ts`                                                             | `ALLOWED_SYMBOLS` — source of truth for WS subscriptions + routes                                                                                                      |
| `generated/CDSDK/types/index.ts`                                                           | Shared types (User, Account, CandleBar, WsMessage, etc.)                                                                                                               |
| `generated/CDSDK/api/auth.ts`                                                              | Client-side auth API calls                                                                                                                                             |
| `generated/CDSDK/api/market.ts`                                                            | Client-side market API + WS URL                                                                                                                                        |
| `apps/client/src/lib/markets.ts`                                                           | Shared `SYMBOLS` (9 coins), `INTERVALS` (6), `INTERVAL_LABELS`, `SymbolEntry` type — imported by SymbolBar, PaneHeader, layoutStore defaults                           |
| `apps/client/src/store/layoutStore.ts`                                                     | Layout config — layout ID, activePane, per-pane symbol/interval, sync options                                                                                          |
| `apps/client/src/store/paneStore.ts`                                                       | 4 independent vanilla Zustand stores (bars/price/connection per pane)                                                                                                  |
| `apps/client/src/hooks/usePaneFeeds.ts`                                                    | Manages 4 WS+REST connections (one per active pane) — replaces `usePriceFeed`                                                                                          |
| `apps/client/src/components/dashboard/ChartLayoutPicker.tsx`                               | Layout picker popover (5 SVG icons) + sync option toggles                                                                                                              |
| `apps/client/src/components/dashboard/PaneHeader.tsx`                                      | Per-pane mini header (symbol picker, interval buttons, live price, connection dot)                                                                                     |
| `apps/client/src/components/dashboard/MultiChartArea.tsx`                                  | CSS grid renderer for all layouts; wires crosshair + time-range sync                                                                                                   |
| `apps/client/src/lib/tokens.ts`                                                            | Visual source of truth — spacing, colors, sizes, layout (fallback: Figma via `.claude/skills/figma-theme-source`)                                                      |
| `apps/client/src/vendor/lightweight-charts-drawing/`                                       | Forked drawing library 0.4.0 (MIT, maintained here only) — imported by name via an alias; its README lists local changes                                               |
| `apps/client/src/lib/drawingManager.ts`                                                    | Drawing storage per symbol (`cd-drawings-v2-<SYMBOL>`, cap 200); 0.1 saves converted once by `drawingMigration.ts`                                                     |
| `apps/client/src/lib/cursors.tsx`                                                          | Cursor variant icons + data-URI CSS map for chart cursor overrides                                                                                                     |
| `.claude/skills/bug-sweep/SKILL.md`                                                        | Pre-commit / proactive-audit checklist (138 items, priorities P1–P12) — single source of truth. Was `docs/REVIEW_CHECKLIST.md` — consolidated.                         |
| `docs/APP_LOG.md`                                                                          | This file — full project context, attach at start of every session                                                                                                     |

---

### 2026-12-22 — Chapter 15 opens with Lesson 52 "How deep was the dip?"

First lesson of chapter 15, "Fibonacci levels" (outline notes 194, fact-checked text note 202, built from that text). Adds the chapter itself: its title, its band colour
(amber, the cycle after chapter 14's green) and its row on the map and on the landing walk. Teaches a dip's depth as a share of the climb, the five usual marks (23.6, 38.2, 50, 61.8
and 78.6 percent) as a `fibonacci-retracement`, the Fibonacci row as plain arithmetic (not a term), how to draw the ladder in the app, "a mark is a place to look, not a cause", and
our count of how deep dips went.

- **Lesson:** `lesson-fib-retracement`, 12 min, 16 cards plus the Your call, the summary and the close (19 screens; the draft's Try it card is left out), step base 60; first step 61.
  Hook (Bitcoin, 3 to 15 August 2025, frozen on 15 August); the sneak peek; a dip is a share of the climb (`pullback` from Lesson 41, `fibonacci-retracement`); **Do the math**
  (5 steps, SunCoin ladder 52.36 and 50.00); **multiple choice** (where is the 61.8% line: third); the Fibonacci row; draw it in two clicks (the chart with five dashed lines);
  **multiple choice** (which two candles mark the climb: third); marks, not magnets (Berwyn in glasses, the one analogy: pencil marks on a door frame); two real dips (2025 beside 2026,
  `hindsight` from Lesson 15); **multiple choice** (which sentence is fair: second); we counted climbs; did dips stop at the marks; **Pick three of six** (first tile wrong);
  **Do the math** (6 steps, the stop under the swing low, 2 coins); **Match boxes** (four pairs); **Your call** ("it touched 61.8%": third); summary ("Next up: Lesson 53, “When a level
  lines up”") and close with the note sheet. 11 teaching screens, 6 questions, `checks` stays empty. Every card at most 80 words (test-held), at most two terms, math labels at most 24
  characters, no worried mood, no "guaranteed", no three-digit percent (the tool's level names stay under 100 percent; Lesson 54 owns the long ones).
- **Practice tour pending** (`draw-fib-retracement`: Fib & Gann group, Fib Retracement, click a swing low then a swing high on the 1d chart, read the 61.8% label; no order; phone path
  unverified): no Fibonacci tour exists, so the draft's Try it card is left out of the build. What the lesson says the app does is read from the code: `lib/libraryTools.ts` (group
  "Fib & Gann", category "Fibonacci", item "Fib Retracement") and the vendored `fib.ts` (two clicks, the second click on the 0 line, defaults 0 to 1 plus the long lines past the low). The tool
  was not clicked in a running app in this build: to check at the next manual run (the order of clicks, the pill "61.8% · price").
- **Chart scenes** (no new field: `ChartScene.levels`, built with Lesson 38, draws the dashed lines): `BTC_DIP_AUG2025` (28 July to 22 August 2025, 26 bars, frozen on 15 August on card 1),
  the same unfrozen with five `levels` (card 7), with markers A to D and no lines (the quiz), and with a marker on 18 August beside `BTC_DIP_AUG2026` (14 August to 6 September 2026, 24 bars,
  four `levels`) on card 10. Fallback for every scene: the drawn `ladderDip`.
- **Figures** (recomputed this build by script from the saved Bybit spot daily candles, closed days to 20 December 2026, not copied from the note): 3 August 2025 low 111,915.70, 14 August high
  124,494.10 (+11.2%), 15 August dip low 116,795.10 (0.612 of the climb; 74.45 above the 61.8% line, 0.06%), 18 August close 116,229.40 (under the line); lines 121,525.60, 119,689.15, 118,204.90,
  116,720.65, 114,607.48. 2026: low 62,532.80 (14 August), high 81,463.20 (28 August, +30.3%; the outline's 25 August high 81,272.00 was wrong, note 202), lines 76,995.63, 74,231.79, 71,998.00,
  69,764.21, dip low 76,257.40 (738.23 under the 23.6% line, 2,025.61 above the 38.2% line), new high 82,280.10 on 3 September. Our count (Bitcoin, Solana, Chainlink; climbs of at least 10% from a
  swing low to the next swing high by Lesson 31's two-candles-each-side rule; recomputed: **411** climbs, **129** (31%) fell under the low, **282** held; of those 194 (69%) gave back at least half, 153
  (54%) at least 61.8%, 67 (24%) at least 78.6%; 105 (37%) ended within 3 points of a mark against 94, 108, 96 and 105 (33% to 38%) for a ladder moved 6 and 4 points down and up; tenths 1, 2, 12, 32, 41,
  35, 43, 54, 31, 31). In-sample, three coins, overlapping legs, no costs, shallow dips missing; the cards say "our count", "a count, not a law" and "no sign that dips favour the marks", never
  "studies show" (no peer-reviewed test of Fibonacci levels was found). Held by `lessons.test.ts` (the sums, lines, shares, scenes and callbacks).
- **Concepts:** one new (`concepts.ts`, `// Chapter 15, Lesson 52`): `fibonacci-retracement`, FREE. Reused with their lesson named, each checked against the built text: `pullback` and its 26.9% given
  back (Lesson 41), swing high and low and "a swing is known late" (Lesson 31), the stop just beyond the swing point (Lesson 32), "a level is a band, not a line" (Lesson 38), the size from the loss you
  accept divided by the stop distance (Lesson 17), compare the gap from entry to target with the gap to the stop (Lesson 22), and `hindsight` (Lesson 15, never Lesson 3).
- **Pictures** (the UX role's decisions): five flat drawings, 320 x 160, guide corner free, tokens only, white, muted and amber (no green or red), every caption inside its frame: `peekFibLevels`
  (Fib/numbers, Share/given back, Two/clicks, Just a/mark), `ladderDip` (a made-up climb and dip with five dashed lines), `fibNumbers` (the row and the sums), `legSplit` (one bar of 411 split 129 and 282)
  and `dipDepths` (the ten counts, the five marks and a faint moved ladder; axis words "none" and "all", never a three-digit percent). `stopFromLow` is reused from Lesson 32 (its prices differ from the
  card's, so the card says "The picture shows other prices"). Guides: Pulin `tick`, Berwyn `tock`.
- **Delegated decisions** (category, role, answer, why): (1) Chapter 15 is built lesson by lesson: the map's and the walk's row show one built stop and three locked "coming soon" titles (Lessons 53 and 54
  and the checkpoint); workflow role. (2) Chapter 14's checkpoint now opens a chapter, so its result says "the next chapter is open" (its test changed); code role. (3) The landing test that every open
  chapter has a checkpoint counts a checkpoint still to write; code role. (4) The pick's tiles are shuffled so no right tile leads; content role. (5) Chart labels read "23.6%" (no price): the axis tag
  shows the price. (6) The Your call's Why says "a sure thing" for the draft's "guarantee"; content role. (7) The lesson count reads "Fifty-two lessons in fifteen chapters". (8) Outline note 194's decision 1
  (three-digit percent names) does not bite in Lesson 52: no extension level is named. (9) No commit, push or PR from this build; workflow role.
- **Lesson 53 follow-up:** its anchors move with the corrected 2026 high 81,463.20 (61.8% lines 66,840.70 and 69,764.21, 2,923.51 apart; 50% lines 69,632.70 and 71,998.00), as note 202 says.
- **Ids:** `lesson-fib-retracement` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and `LESSON_FIRST_STEP`, and the SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`. `ch15` in
  `learn/path.ts` and the landing walk. No migration.
- **Percent:** a new built stop lowers the map's percent for everyone who had finished what was there.
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-22 — Lesson 53 "When a level lines up" (chapter 15)

Second lesson of chapter 15 (outline notes 194, fact-checked text note 203, built from that text). No new term and no practice. Teaches what it means when a Fibonacci line falls inside an old floor or
ceiling ("lines up", no term: chapter 20 gives it a name), our count of lined-up levels, that the two points chosen move every level, that five levels from one move are one opinion, and the order to work in.

- **Lesson:** `lesson-fib-lineup`, 11 min, 13 cards plus the Your call, the summary and the close (16 screens), step base 60; first step 61. Hook (Bitcoin, 3 to 28 September 2026, frozen on 28 September, one
  38.2% line); the sneak peek; a line beside an old line (`price-zone` from Lesson 38, `fibonacci-retracement` from Lesson 52); **multiple choice** (spot the one that lines up: third); we counted lined-up levels;
  **multiple choice** (which reading is fair: second); one real case to its end (`hindsight` from Lesson 15); your two points matter (Berwyn in glasses, the one analogy: two people measuring one hill from two spots);
  **multiple choice** (two traders, two ladders: fourth); five lines, one opinion (`moving-average` from Lesson 49); **Drag and drop** (five steps; the plan before the act, as Lesson 32 orders it); **Do the math**
  (5 steps, the plan at a line-up, 3 wins in 10 to break even); **Pick three of six** (first tile wrong); **Your call** ("three lines meet": third); summary ("Next up: Lesson 54, “Aiming past the old high”") and
  close. 7 teaching screens, 6 questions, `checks` stays empty. Every card at most 80 words (test-held), at most two terms, math labels at most 24 characters, no worried mood, no "guaranteed", no three-digit percent.
- **Practice tour pending:** the app's Fib Retracement tool exists (`lib/libraryTools.ts`, Fib & Gann group), but this lesson asks for no drawing and says "you can do X here" about nothing; no Try it, no tour.
- **Chart scenes** (`ChartScene.levels` reused, no new field): `BTC_ZONE_2026` (3 September to 8 October 2026, 36 bars, one level 82,649.55 "38.2%", frozen on 28 September on card 1, unfrozen with three markers on
  card 7; fallback `lineUp`) and `BTC_ANCHORS_2026` (1 July to 31 August 2026, 62 bars, two levels "61.8% from 1 Jul" and "61.8% from 14 Aug"; fallback `ladderDip`). The 6 and 10 May highs lie left of the picture:
  they are in the text only.
- **Figures** (recomputed this build by script from the saved Bybit spot daily candles, closed days to 20 December 2026): 15 September low 74,961.20, 21 September high 87,401.90 (+16.6%), 38.2% line 82,649.55, 28 September
  dip low 82,539.10 (110.45 under it); older highs 82,853.00 (6 May), 82,478.10 (10 May), 82,280.10 (3 September); lows 29 September to 7 October all above 82,539.10; 2 October high 87,256.30; 8 October close
  81,753.40; anchors 28 August high 81,463.20, lows 57,802.20 and 62,532.80, 61.8% lines 66,840.70 and 69,764.21 (2,923.51 apart, 4.4%). Our count (Bitcoin, Solana, Chainlink; the 282 dips of Lesson 52 at the 38.2, 50 and
  61.8 lines; lined up = a swing point from the 150 days before the climb within 1%): **59 of 289 (20.4%)** against **53 of 360 (14.7%)**; at the 38.2% line alone 14 of 124 against 14 of 132 (no gap). Trend lines were
  not tested, and the cards say so. Held by `lessons.test.ts`. Open item: 39 candles are both swing high and low under Lesson 31's rule, left as is (owner's call, would move Lesson 52's counts too).
- **Callbacks checked against the built text:** Lessons 15, 17, 22, 28, 31, 32 (stop before the act), 36 ("did not sort"), 37, 38 (a band; levels held about as often as ordinary prices), 40 (target just short),
  42 (the 37-day stall from 22 September), 49, 51 ("one opinion said three times"), 52. Lesson 52's "keep the size small" in its Your call is a wording the owner may want changed (Lesson 53 says "size it by her plan").
- **Pictures:** three flat drawings, 320 x 160, tokens only, amber, white and grey (no green or red): `peekLineUp` (Lines up/with old, Which/points?, One/opinion, Look,/plan, wait), `lineUp` (a band with a dashed line
  inside it and one far from it), `lineBars` (the two bars of the count). `ladderDip` and `rewardRisk` are reused. Guides: Pulin `tick`, Berwyn `tock`.
- **Chapter 15 on the map and the walk:** the lesson joins its built stops; "When a level lines up" leaves the locked titles (two remain). The landing FAQ says "Fifty-three lessons in fifteen chapters".
- **Ids:** `lesson-fib-lineup` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and `LESSON_FIRST_STEP`, and the SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`. No migration.
- **Percent:** a new built stop lowers the map's percent for everyone who had finished what was there.
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-22 — Lesson 54 "Aiming past the old high" (chapter 15)

Third lesson of chapter 15 (outline notes 194, fact-checked text note 204, built from that text). Two new terms, `fibonacci-extension` and `scale-out`, and no practice. Teaches copying the first move up from the dip
low into three targets (1.0, 1.272, 1.618), the app's three-click tool, our count of how often each target came before the stop (and what the count leaves out), a miss with a target that came too late, and selling in
two pieces.

- **Lesson:** `lesson-fib-targets`, 13 min, 17 cards plus the Your call, the summary and the close (20 screens), step base 60; first step 61. Hook (Bitcoin, 16 April to 7 May 2025, frozen on 7 May; the draft's 8 May
  was moved because 8 May's close was already past the old high); the sneak peek; copy the first move (`fibonacci-extension`); **Do the math** (6 steps, SunCoin 70.00, 75.44, 82.36); **multiple choice** (where is the
  1.0 target: third); three clicks in the app; the same move on a real chart (`hindsight`, Lesson 15); **multiple choice** (what did price do: first); we counted how often; what the count leaves out; a miss, and a
  target that came too late; **Pick three of six** (first tile wrong); selling in pieces (`scale-out`, Pulin in glasses, the one analogy: half the fruit); **Do the math** (6 steps, one exit or two); **multiple choice**
  (which statement is fair: second); **multiple choice** (what the plan does at 70.00: first); the mirror in a fall; **Your call** ("1.618 is where it always stops": third); summary ("Next up: the Fibonacci levels
  checkpoint") and close. 12 teaching screens, 6 questions, `checks` stays empty. Every card at most 80 words (test-held), at most two terms, math labels at most 24 characters, no worried mood, no "guaranteed", no
  three-digit percent (the tool's pill labels are named as "labelled 100.0" and "labelled 161.8", "each with a percent sign").
  Second fact check and review fixes applied 2026-12-22 (notes 333 and 334, text only, no screen moved, 19, 16 and 20 screens as before): the ladder named on Lesson 52's card 3 and the five words
  for one thing said once; "Where the numbers come from" cut to 34 ÷ 55 and 21 ÷ 55 (the art too); the busiest-tenth sentence cut; Lesson 52's stop sum ends "Not a good plan" (22.00 against 20.00); Lesson 53's
  count card says what is counted (lines, not dips) and its Why gives the three levels (uneven gap); its stop rule and break-even card reworded (3 ÷ 10 = 30%); Lesson 54's count card leaves the 129 out in words,
  its tool card says nothing is drawn yet, its scale-out Why compares with selling all six at one target; the Your calls of Lessons 52 and 53 each hold a believable middle option.
- **Delegated decisions:** (1) The draft's Buy or sell (card 16) is a multiple choice: `BuySellView` needs a real chart with a freeze day (test-held) and SunCoin has none (the draft's own VERIFY 3 fallback); content
  role. (2) `LessonChart` widens the price range to hold a flat level beyond the candles (a new `autoscaleInfoProvider` on the levels effect, tested): price lines never move the autoscale, and the 1.618 line
  (117,325.10) and the 2026 line (87,096.20) lie above the candles; code role. (3) New art ids `extProject`, `extMirror` (the mirror for a fall), `targetBars`, `scaleOut`, `peekFibTargets`; `ChartScene.levels` reused,
  no new field. (4) Level labels are "1.0", "1.272", "1.618" (the axis tag shows the price). (5) The lesson count reads "Fifty-four lessons in fifteen chapters". (6) No commit, push or PR; workflow role.
- **Practice tour pending** (`draw-fib-extension` and `practice-scale-out`): the draft's Try it card and scale-out practice are left out until their tours exist. What the lesson says the app does is read from the code:
  `lib/libraryTools.ts` (group "Fib & Gann", category "Fibonacci", item "Trend-Based Fib Extension"), the vendored `fib.ts` (three clicks: low, high, dip low; a line = third click + coefficient × (second − first);
  1.272 hidden by default) and the pill text (`100 × coefficient` with one decimal, then the price). The tool was not clicked in a running app in this build, and two TP/SL pairs on one holding were not clicked
  (the code accepts a quantity up to the free balance, `placeSpotExits` refuses only more than the free balance): to check at the next manual run.
- **Chart scenes:** `BTC_EXT_2025` (16 April to 30 May 2025, 45 bars; frozen on 7 May on card 1; three `levels` and three click markers on card 6; the same lines with markers on 21 and 22 May on cards 7 and 8) and
  `BTC_EXT_2026` (24 April to 18 May 2026, 25 bars, one level 87,096.20). Fallback for every scene: the drawn `extProject`.
- **Figures** (recomputed this build by script from the saved Bybit spot daily candles, closed days to 20 December 2026): 16 April 2025 low 83,102.70, 2 May high 97,895.90 (+17.8%, move 14,793.20), 6 May dip low 93,389.70
  (confirmed 8 May); lines 108,182.90, 112,206.65, 117,325.10; 7 May close 97,033.50 (862.40, 0.9%, under the old high), 8 May close 103,264.90; 21 May first high over the 1.0 line, 22 May high 111,999.00 (207.65, 0.19%,
  under the 1.272 line, reached 10 July at 117,491.40); no close under the dip low from 7 to 30 May (the first on 17 November 2025). 2026: low 74,936.60 (29 April), high 82,853.00 (6 May), dip low 79,179.80 (8 May), close
  79,110.40 (15 May), 1.0 line 87,096.20 first reached 21 September, 129 days later. Our count (Bitcoin, Solana, Chainlink; climbs of at least 10% by Lesson 31's rule; 411 climbs, 129 undone, **282** held; recomputed):
  a target one first move above the dip low came, within 120 days, before a daily close under the dip low **135 (48%)**, **116 (41%)**, **89 (32%)** times for 1.0, 1.272 and 1.618; with a stop on a touch 119 (42%), 102
  (36%), 78 (28%); the next swing high within 0.05 of a line 27 of 282 (9.6%) against 6.0% to 11.7% for lines moved. In-sample, three coins that move together, overlapping climbs, no costs, the exact low unknown; the cards
  say "our count" and "not a win rate", never "studies show" (no test of extension levels was found). Held by `lessons.test.ts`.
- **Callbacks checked against the built text:** Lessons 1 (a short sale on a perpetual), 15, 22 ("a pair can cover only part"), 31 (a swing is known two days late), 39 (what counts as a break), 45 (the measured-move
  distance again from the neckline), 52 (the ratio 34 ÷ 55 and the 411 / 129 / 282 split).
- **Concepts:** two new (`concepts.ts`, `// Chapter 15, Lesson 54`): `fibonacci-extension` and `scale-out`, FREE. Reused: `hindsight` (Lesson 15).
- **Pictures** (the UX role's decisions): five flat drawings, 320 x 160, guide corner free, tokens only, white, muted and amber (no green or red), every caption inside its frame: `peekFibTargets` (Copy the/move, Three/clicks,
  How often/reached, Sell in/pieces), `extProject` (a climb, a dip, the first move copied up as three dashed lines), `extMirror` (the same upside down, for a fall), `targetBars` (the three bars with a tick each) and
  `scaleOut` (six coins in two rows, one stop line). Guides: Pulin `tick`, Berwyn `tock`.
- **Chapter 15 on the map and the walk:** the lesson joins its built stops; "Aiming past the old high" leaves the locked titles (one remains: the checkpoint). The landing FAQ says "Fifty-four lessons in fifteen chapters".
- **Ids:** `lesson-fib-targets` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and `LESSON_FIRST_STEP`, and the SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`. No migration.
- **Percent:** a new built stop lowers the map's percent for everyone who had finished what was there.
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-22 — Chapter 15's checkpoint "Checkpoint: Fibonacci levels"

`checkpoint-ch15`: ten multiple-choice questions across Lessons 52 to 54 (4, 3 and 3), pass at eight, question-set **version 1**, no context blocks, four options each,
no right-answer position over three (0 x3, 1 x2, 2 x3, 3 x2). Text from note 208, built in the shape of chapter 14's checkpoint. No question has a chart: every number is made up.

- **Questions** (`learn/checkpoints.ts`): a 61.8% line counted down from the high (115.28), what the level marks, how the 282 dips' depths looked (spread, no bunching), why orders
  might bunch (an idea, not a rule) (52); a line inside an old floor, two ladders from two lows (102.92 and 109.10), five lines as one opinion (53); the 1.0 target (98.00), what a
  scale-out trades, how often the 1.0 line came before a close under the dip low (a little under half) (54).
- **Checked against the built lessons:** Lesson 52's ladder, "a mark, not a force", 282 dips, 33% to 38% against 37%; Lesson 53's 20.4% against 14.7%, "stop beyond both lines",
  "a level is a band (Lesson 38)", "write the points first", "five lines, one opinion"; Lesson 54's first move copied from the dip low, "never removes the stop", 135 of 282 (48%), 42% on a touch.
  Nothing differed from the note. **Trims:** the right options of Questions 3, 4, 5 and 6 were the longest, so each is shortened and its distractors lengthened. No question repeats a
  lesson quiz (the test passes). No three-digit percent anywhere (the 1.0 line is named "1.0", never as a percent).
- **Ids:** `checkpoint-ch15` in the client's `CHECKPOINT_IDS`, the map, the landing walk, the server's `LEARN_ITEM_IDS`, `LEARN_CHECKPOINT_IDS` and `CHECKPOINT_VERSION`,
  and the SDK's `LEARN_ITEM_IDS` and `CHECKPOINT_VERSIONS`. No migration.
- **The map and the pages:** the checkpoint closes chapter 15 and no stop is "coming soon"; the walk's fifteenth card reads "Chapter 15 · 4 of 4 done" and is ticked (all
  fifteen cards carry the check). Passing it opened no chapter when it was built, so its result said "More chapters are on the way"; since Lesson 55 (2026-12-22) chapter 16 follows, so it says "the next chapter is open". The lesson count stayed
  "Fifty-four lessons in fifteen chapters".
- **Delegated decisions:** (1) The trims above. (2) Version 1, as the other chapters. (3) No new chart field: no chart. (4) No commit, push or PR from this build; workflow role.
- **Percent:** the map's percent moves down by a point for everyone who had finished what was there (a new counted stop).
- **Rollback:** the web app alone may be rolled back. The API alone may not: an older API refuses the new checkpoint's pass (400), which the app keeps on the
  device and sends again once the API is back.

### 2026-12-22 — Chapter 16 opens with Lesson 55 "How hard is price pushing?"

First lesson of chapter 16, "How fast is price moving?" (outline notes 195, fact-checked text note 205, built from that text). Adds the chapter itself: its title, its band colour
(purple, the cycle after chapter 15's amber) and its row on the map and on the landing walk. Teaches momentum as a gap over N candles (the Indicators menu's Momentum, and ROC in one clause),
RSI in plain words as the share of the last 14 days' movement that went up (**RSI is not in the app**, said plainly on the card and drawn from a sum and pictures), the 70 and 30 marks as a
habit (`overbought`, `oversold`), "a stretch can last" and "oversold is no floor" from our counts, and one unnamed reading: a higher price with a weaker push (the name is left to a later lesson).

- **Lesson:** `lesson-momentum-rsi`, 11 min, 17 cards plus the Your call, the summary and the close (20 screens; the draft's Try it card is left out), step base 60; first step 61. Hook (Bitcoin,
  31 July to 10 September 2026, a Momentum pane under the candles); the sneak peek; how far in how many days (`momentum`; ROC in one clause, no length); Pulin's speedometer (the one analogy);
  **multiple choice** (what a smaller number says: second); **Do the math** (4 steps, Momentum 15,713.40 and 2,278.20); squeezed into 0 to 100 (`rsi`); the marks at 70 and 30 (`overbought`,
  `oversold`); **Match boxes** (four pairs); **Do the math** (5 steps, 14 real daily changes, 74.5); stretched and still going (RSI pane); we counted; **multiple choice** (a sixth day at 78:
  third); oversold is no floor; higher price, lower reading (frozen on 3 September); **multiple choice** (the honest reading: first, with the two later days revealed after the answer);
  **Pick three of six** (first three tiles right); **Your call** ("RSI is 85, sell it all": second); summary ("Next up: Lesson 56, “Two averages and the gap between them”") and close with the note
  sheet. 11 teaching screens, 6 questions, `checks` stays empty. Every card at most 80 words (test-held), at most two terms, math labels at most 24 characters, no worried mood, no "guaranteed",
  no three-digit percent, no "divergence" or "confluence" (chapter 20's). Statistics cards say plainly that the tool did not predict: "A mark is not a switch", "a tendency, not a rule", "mixed",
  "the first day under 30 was no floor", "one case, picked afterwards".
- **Practice tour pending** (`add-momentum-line`: Indicators button, pick Momentum, hover 27 August and 3 September on the Spot 1d chart for 15,713.40 and 2,278.20; no order; phone path unverified):
  no tour adds an indicator (`tours.ts`), so the draft's Try it card is left out of the build. RSI has no practice at all (it is not in the app). Checked against the code, not by hand in a running app:
  `lib/indicators/catalog.ts` (Momentum, defaults Length 10 and Source Close; ROC, Length 9; no RSI) and `momentum-calculation.ts` (`close[i] - close[i - length]`).
- **New chart field, `ChartScene.panes`** (outline notes 195 section 2.1; the outline's alternative, drawn art, was not needed): `panes?: { kind: 'momentum' | 'rsi' }[]`, at most two, each in a pane of
  its own under the candles (`LessonChart.tsx`: `chart.addSeries(LineSeries, options, paneIndex)`, the candles keep a 2 to 1 stretch, the chart is 250 px high instead of 160). Momentum is worked out
  by the app's own `calculateMomentumIndicatorValues` (Length 10, a zero line); RSI by the new pure `calcRsi` in `lessonChartData.ts` (Wilder: the first value from plain 14-day averages, then
  `(previous x 13 + now) / 14`, `RSI = 100 - 100 / (1 + RS)`; its 30, 50 and 70 lines, a fixed 0 to 100 scale). `loadScenePanes` asks for `bars + 400` candles (at most 1,000) so the smoothing has settled
  (the note checked that seeding from the last 1,000 candles, what the chart holds, gives the same values to 10 decimals). Each pane is a series removed on cleanup, one `removeSeries` each, and
  drawn only up to the last candle shown, so a frozen scene hides its outcome in the pane too. Tokens only (`chartColors`); a failed load keeps the card's drawn picture. Tested in
  `lessonChartData.test.ts` (`calcRsi`, `scenePanes`, the warm-up) and `LessonChart.test.tsx` (pane index, zero and 30/50/70 lines, 0 to 100 scale, removal on a change and on unmount, frozen, failed load).
  Phone (390 px): to check by eye at the next manual run (250 px high, the legend titles "Momentum (10)" and "RSI (14)" sit in each pane).
- **Chart scenes** (all Bybit spot daily candles; fallbacks match the scene): `BTC_PUSH_2026` (31 July to 10 September 2026, 42 bars, Momentum pane, cards 1 and 6, fallback `pushGauge`), the same with an
  RSI pane (card 11, `rsiGauge`), `BTC_PUSH_FROZEN_2026` (to 22 September, 54 bars, frozen on 3 September, card 15) and `BTC_PUSH_REVEAL_2026` (the same with markers 13 September "−5.5%" and
  21 September "+6.6%", hidden until the answer; labels never give the outcome away), `BTC_STRETCH_DOWN_2026` (26 October to 10 December 2026, 46 bars, RSI pane, card 14).
- **Figures** (recomputed this build by script from the saved Bybit spot daily candles, closed days to 20 December 2026, not copied from the note; Decimal sums): closes 17 Aug 64,533.20, 24 Aug 78,986.40,
  27 Aug 80,246.60, 3 Sep 81,264.60; Momentum(10) 15,713.40 and 2,278.20 (gaps 1,018.00 and 13,435.20); 14 changes 5 to 19 Aug: seven ups 7,122.10, seven downs 2,438.70, total 9,560.80, share 0.7449,
  74.5, full RSI 73.5; RSI over 70 on 19 to 29 Aug (11 days), peak 85.99 on 21 Aug, close 69,338.40 to 78,235.80 (+12.8%); 6 May 81,435.00 with RSI 69.0; the 27-day stay under 30 (12 Nov to 8 Dec),
  RSI 29.6 to a low 11.4 on 5 Dec, close 71,463.60 to 43,081.30 (−39.7%); RSI 82.0 (27 Aug), 73.0 (3 Sep, 72.95); 13 Sep 76,834.40 (−5.5%), 21 Sep 86,616.30 (+6.6%). Our count (Bitcoin, Solana, Chainlink,
  from each coin's 100th candle, days overlap): higher 10 days after RSI over 70 in 110 of 162 (67.9%) against 953 of 1,885 (50.6%) for Bitcoin, 70 of 121 (57.9%) against 847 of 1,777 (47.7%) Solana,
  46 of 81 (56.8%) against 852 of 1,806 (47.2%) LINK; 123 of 162 Bitcoin days (76%) in stays of 5 days or more; after RSI under 30: 43 of 99 (43%), 43 of 84 (51%, the outline's 51.8% was an edge
  convention), 34 of 58 (59%). The exact formulas are held by `lessons.test.ts`; the saved candles and the script live in the git-ignored scratchpad. In-sample, three coins, overlapping days, no costs.
- **Concepts:** four new (`concepts.ts`, `// Chapter 16, Lesson 55`): `momentum`, `rsi`, `overbought`, `oversold`, FREE. Reused with their lesson named, each checked against the built text:
  "Momentum: how fast is it moving?" and "the others come in later lessons" (Lesson 49), "every line is worked out from past prices" (Lesson 50; the draft's "leading" callback was untrue and is cut), "add up the
  last 14 daily ranges and divide by 14" (Lesson 24), a tendency is not a promise (Lesson 29), the 6 May swing high 82,853.00 (Lesson 31), a plan sets the exit (Lesson 28), size from the stop (Lesson 17),
  and the same picked-afterwards caution as Lesson 15.
- **Pictures** (the UX role's decisions): seven flat drawings, 320 x 160, guide corner free, tokens only, every caption inside its frame: `peekMomentumRsi` (Speed/of price, RSI/0 to 100, 70 and/30,
  Weaker/push), `pushGauge` (eleven made-up candles, a bracket from the oldest close to the newest, "now minus 10 ago"), `speedometer` (a dial, a needle "now", a road arrow running off the side),
  `rsiGauge` and `rsiMarks` (a half-dial 0 to 100 with the needle at 50, the second with 30 and 70 lit in amber), `upDownBars` (the 14 real daily changes, seven up days in green above the line and
  seven down days in red below it, each marked in dollars; green and red only for up and down days) and `countBarsRsi` (three pairs of bars, amber after RSI over 70, grey any day). A new 9 px text class
  (`.tiny`) holds the bars' figures. Guides: Pulin `tick`, Berwyn `tock`.
- **Delegated decisions** (category, role, answer, why): (1) Chapter 16 is built lesson by lesson: the map's and the walk's row show one built stop and three locked "coming soon" titles (Lessons 56 and 57
  and the checkpoint); workflow role. (2) Chapter 15's checkpoint now opens a chapter, so its result says "the next chapter is open" (its test changed); code role. (3) The landing test that every open chapter
  has a checkpoint counts one still to write (chapter 16's); code role. (4) The pane is a real chart pane, not drawn art, because the lesson's words ("the line under the chart") are about a chart the learner
  can compare with the app's own Momentum; code role. (5) Only `momentum` and `rsi` panes exist; `macd` comes with Lesson 56; code role. (6) The lesson count reads "Fifty-five lessons in sixteen chapters"
  with two clauses added (momentum, RSI); content role. (7) The quiz and Your call keep the draft's right-answer positions (second, third, first, second). (8) No commit, push or PR from this build; workflow role.
- **Ids:** `lesson-momentum-rsi` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and `LESSON_FIRST_STEP`, and the SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`. `ch16` in
  `learn/path.ts` and the landing walk. No migration.
- **Percent:** a new built stop (and three locked ones after it) lowers the map's percent for everyone who had finished what was there.
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-22 — Lesson 56 "Two averages and the gap between them" (chapter 16)

Second lesson of chapter 16 (outline notes 195, fact-checked text note 206, built from that text). Teaches MACD as a fast EMA minus a slow one, the signal line (a 9-day EMA of the MACD line) and the gap bars
(the histogram), the zero line, what a cross does and does not say, and a whipsaw on MACD. Our counts say plainly that a cross up was not followed by a rise more often than a cross down.

- **Lesson:** `lesson-macd`, 11 min, 16 cards plus the Your call, the summary and the close (19 screens; the draft's Try it card is left out), step base 60; first step 61. Hook (an 8.10 gap, Bitcoin 1 April to
  12 May 2026, a MACD pane); the sneak peek; fast minus slow (`macd`, `exponential-moving-average` from Lesson 50); Berwyn's two runners (the one analogy); **multiple choice** (+0.30 on SunCoin: second); **Do the math**
  (3 steps, 1,862.40, 2.3% of the close); signal line and gap bars (`signal-line`, `macd-histogram`); **Do the math** (3 steps, −8.10, 0.4%); **Match boxes** (four pairs); strong and pale colours; three crosses in
  two weeks (`hindsight`, Lesson 15); **multiple choice** (18 August: third, frozen on the day, the rise shown after the answer); zero is slower; four crosses in five days (`whipsaw`, Lesson 50); we counted;
  **multiple choice** (a friend says "it crossed up": first); **Your call** ("a thin cross on SunCoin": second); summary ("Next up: Lesson 57, “Speed lines in a plan”") and close with the note sheet. 11 teaching
  screens, 5 questions, `checks` stays empty. Every card at most 80 words (test-held), at most two terms, math labels at most 24 characters, no worried mood, no "guaranteed", no three-digit percent. "Divergence"
  appears once, inside the name MACD (chapter 20 owns the price-against-a-line sense).
- **Practice tour pending** (`add-macd-pane`: Indicators button, pick MACD, open its settings for Fast, Slow and Signal length 12, 26 and 9, hover 12 May 2026 on the Spot 1d chart; no order; phone path unverified): no
  tour adds an indicator (`tours.ts`), so the draft's Try it card is left out. Checked against the code, not by hand in a running app: `lib/indicators/catalog.ts` (MACD, defaults 12, 26, 9, Source Close),
  `macd-calculation.ts` and `tokens.ts` (the bar colours).
- **Chart field, `ChartScene.panes`, now with `macd`** (the Lesson 55 field; drawn art was not needed): `{ kind: 'macd' }` is one pane holding the gap bars (a `HistogramSeries`), the MACD line (`macdLine` blue) and
  the signal line (`macdSignal` orange, titled "Signal"), with a dashed zero. It is worked out by the app's own `calculateMacd` (Fast 12, Slow 26, Signal 9, on the closes, each EMA seeded with the first loaded
  candle) and each bar is coloured by the app's own `macdHistogramColor`, judged against the day before even for the first shown bar (the loader's `bars + 400` warm-up). Cleanup removes all three series (one
  `removeSeries` each, no stale series under StrictMode), the pane shows only up to the last candle shown (a frozen scene hides its outcome), tokens only, a failed load keeps the card's drawn picture. Tested in
  `lessonChartData.test.ts` (the line, the signal and the bars equal the app's, the bar colours, a short history stays blank) and `LessonChart.test.tsx` (pane index, titles, the dashed zero, the colours, removal on a
  change and on unmount). Phone (390 px): to check by eye at the next manual run (250 px high; the legend titles "MACD (12, 26, 9)" and "Signal").
- **Chart scenes** (Bybit spot daily candles; every fallback is the drawn `macdParts`): `BTC_MACD_MAY_2026` (1 April to 12 May 2026, 42 bars, cards 1, 6 and 8), the same with four bar arrows (card 10),
  `BTC_MACD_CROSSES_2026` (20 April to 22 May, 33 bars, exactly the three crosses), `BTC_MACD_ZERO_2026` (1 April to 22 May, 52 bars), `BTC_MACD_AUG_2026` (31 July to 28 August, 29 bars, frozen on 18 August; its label
  and question never give the rise away, "+20.3% (hindsight)" is a marker that appears after the answer), `BTC_MACD_CHOP_2026` (17 June to 6 July, 20 bars).
- **Figures** (recomputed this build by script from the saved Bybit spot daily candles, closed days to 20 December 2026, with the app's formula; not copied from the note): 12 May 2026 close 80,496.40, EMA 12 80,131.66,
  EMA 26 78,269.26, MACD 1,862.40 (2.31% of the close), signal 1,870.50, bar −8.10 (−0.43%); bars 6 to 12 May 197.59, 128.97, 74.64, 50.36, 114.67, 101.73, −8.10; crosses under 28 April (+5.1% ten days on), over 4 May (+1.5%),
  under 12 May (−6.2%, −24.1% by 5 June); zero cross 22 May; 27 June to 1 July four crosses at 60,023.70, 60,259.60, 58,631.00, 60,027.70; 18 August close 64,726.00, 28 August 77,841.30 (+20.3%), the 11 August cross under
  +23.2% ten days on. Our count (Bitcoin, Solana, Chainlink, from each coin's 151st candle, closes ten days on, days overlap): after a cross up 36 of 69 (52.2%), 30 of 56 (53.6%), 27 of 65 (41.5%); after a cross down
  38 of 69 (55.1%), 33 of 57 (57.9%), 32 of 66 (48.5%); any day 934 of 1,835 (50.9%), 823 of 1,727, 835 of 1,756; Bitcoin 139 signal crosses (138 with ten days after) and 30 of 139 undone within 3 days (one in five);
  58 zero crosses; a cross up under zero then higher 25 of 43, 18 of 34, 19 of 43, over zero 11 of 26, 12 of 22, 8 of 22. A re-fetch on 22 December only added one candle to the end, with no change to any figure.
  In-sample, three coins, overlapping days, no costs.
- **Concepts:** three new (`concepts.ts`, `// Chapter 16, Lesson 56`): `macd`, `signal-line`, `macd-histogram`, FREE. Reused with their lesson named, each checked against the built text: the EMA "gives the newest close
  more say", "every line is worked out from past prices" and a whipsaw is "the cross that flip undoes" (Lesson 50; the draft's "momentum" callback was cut), hindsight (Lesson 15), size from the stop (Lesson 17), a plan sets
  the stop (Lesson 28). "Both lines are late" matches Lesson 50 (EMAs are lagging); the card does not call MACD faster than an average.
- **Pictures** (the UX role's decisions): four flat drawings, 320 x 160, guide corner free, tokens only, every caption inside its frame: `peekMacd` (Fast/minus slow, Signal/line, Gap/bars, Cross/and zero), `macdParts`
  (an amber fast line over a white slow one, a bracket "fast minus slow", under it the gap as one line round a dashed zero), `twoRunners` (an amber sprinter ahead of a white jogger on one oval track, a bracket "the gap")
  and `countBarsMacd` (Cross up 52.2, Cross down 55.1, Any day 50.9). Guides: Pulin `tick`, Berwyn `tock`.
- **Delegated decisions** (category, role, answer, why): (1) The map's and the walk's chapter 16 row show two built stops and two locked "coming soon" titles (Lesson 57 and the checkpoint); workflow role. (2) The
  pane kind `macd` joins `momentum` and `rsi` in one field, with at most two panes per scene as before; code role. (3) The lesson count reads "Fifty-six lessons in sixteen chapters" with one clause added; content role.
  (4) The quiz and Your call keep the draft's right-answer positions (second, third, first, second). (5) No commit, push or PR from this build; workflow role.
- **Ids:** `lesson-macd` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and `LESSON_FIRST_STEP`, and the SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`. No migration.
- **Percent:** a new built stop lowers the map's percent for everyone who had finished what was there.
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-22 — Lesson 57 "Speed lines in a plan" (chapter 16)

Third lesson of chapter 16 (outline notes 195, fact-checked text note 207, built from that text). Teaches what it means when RSI and MACD agree or clash, why two lines worked out from the same closes are
largely one opinion (they matched on 69% of days; unrelated lines would match about half), which market each suits (a flat stretch keeps the 70 and 30 marks quiet and the crosses flip back and forth, a
trend can keep a line at one end), and why the plan, not a line, sets the size. Our counts say plainly that agreeing lines barely separated the next ten days. It owns no new concept.

- **Lesson:** `lesson-speed-together`, 10 min, 14 cards plus the Your call, the summary and the close (17 screens; the draft's Try it card is left out), step base 60; first step 61. Hook (Bitcoin 11 to 22 August
  2026, RSI and MACD panes); the sneak peek; one set of closes (`rsi`, `macd`; "from Lesson 51" three lines of one kind); Pulin's two thermometers (the one analogy); **Match boxes** (four pairs, clash defined in the
  question); we counted; **multiple choice** (what the counts say: second); a flat stretch, a quiet line (Lesson 31's sideways scene with two panes); a mixed message, then nothing (`hindsight`); **Do the
  math** (4 steps, 5 coins, 20.00); **multiple choice** (both lines agree, how many coins: third); a winner you hold (`trade-plan`, `take-profit`); **Drag and drop** (a chart read, five steps); **Pick three of six**
  (first three tiles right); **Your call** ("RSI 74 and MACD over its signal, buy big": first); summary ("Next up: the checkpoint, “Checkpoint: how fast is price moving?”") and close with the note sheet. 9 teaching
  screens, 5 questions and the Your call, `checks` stays empty. Every card at most 80 words (test-held), at most two terms, math labels at most 24 characters, no worried mood, no "guaranteed", no three-digit
  percent, no "divergence" or "confluence".
- **Practice tour pending** (`read-speed-lines`: Indicators button, pick Momentum then MACD, hover 22 August 2026 on the Spot 1d chart for Momentum 13,584.30 and MACD 2,503.70 over its signal 937.58; RSI is not in
  the app; no order; phone path unverified): no tour adds an indicator (`tours.ts`), so the draft's Try it card is left out of the build. Checked against the code, not by hand in a running app.
- **Chart field:** no new field. Two panes at once (`panes: [{ kind: 'rsi' }, { kind: 'macd' }]`, the field's limit of two) are the new use: RSI in pane 1, then the gap bars, the MACD line and the signal line in pane 2.
  A new `LessonChart.test.tsx` case holds the pane indexes (`[undefined, 1, 2, 2, 2]`), the 30, 50, 70 and zero lines and the removal of every series on a change and on unmount (no stale series under StrictMode).
  Phone (390 px): to check by eye at the next manual run (the chart is 250 px high with three panes of candles, RSI and MACD).
- **Chart scenes** (Bybit spot daily candles; fallbacks match the scene, the drawn `clashPanes`): `BTC_CLASH_2026` (11 to 22 August 2026, 12 bars, marker "RSI 80.1"; the draft's `freezeAt` on the last day is left
  out, as it has no effect with no question), the same to 1 September (22 bars, markers "Mixed" and "+0.5%"), and `BTC_SIDE_PANES_2026` (Lesson 31's 5 July to 16 August 2026, 43 bars, three "Cross" markers, with the
  two panes the draft asks for; the plain `BTC_SIDE_2026` of Lesson 31 stays as it was).
- **Figures** (recomputed this build by script from the saved Bybit spot daily candles, closed days to 20 December 2026, RSI by Wilder, MACD as the app's `calculateMacd`; not copied from the note): 21 August close
  78,344.80, RSI 85.99, bar 1,369.24; 22 August close 77,067.20, RSI 80.06 (80.1), MACD 2,503.70, signal 937.58, bar 1,566.12; Momentum(10) 13,584.30 (77,067.20 − 63,482.90); path 80,246.60 on 27 August (+4.1%),
  77,432.10 on 1 September (+0.47%, "0.5% higher", 364.90); sideways 5 July to 16 August: RSI 41.95 to 61.52, three crosses (27 July, 7 August, 11 August), 63,642.50 to 62,900.50 (−1.17%); RSI over 70 on 19 to 29
  August (11 days; 30 August 69.0). The two lines' match (RSI over 50 with the bar over zero, or both under), from each coin's 200th candle: 3,592 of 5,201 days (69.1%; Bitcoin 67.7%, Solana 67.5%, LINK 72.0%;
  unrelated lines about 50%). Our count (Bitcoin from 20 January 2022, LINK 9 April, Solana 8 May, closes ten days on, days overlap): both lean up 331 of 600 (55%), 280 of 557 (50%), 254 of 572 (44%); both lean
  down 297 of 615 (48%), 279 of 581 (48%), 314 of 658 (48%); mixed (a clash) 297 of 571 (52%), 254 of 540 (47%), 241 of 477 (51%); any day 925 of 1,786 (52%), 813 of 1,678 (48%), 809 of 1,707 (47%). Crashes were
  not measured, and the lesson says so. In-sample, three coins, overlapping days, no costs. The exact sums are held by `lessons.test.ts`.
- **Concepts:** none new. Reused with their lesson named, each checked against the built text: `rsi` (Lesson 55: "a stretch can last", the 11-day stay over 70), `macd` (Lesson 56), `hindsight` (Lesson 15), `trade-plan`
  (Lesson 28), `take-profit` (Lesson 22), size from the stop (Lesson 17), a confirming sign (Lesson 32), the clock (Lesson 26), swing points and the sideways stretch (Lesson 31), "one opinion said three times"
  (Lesson 51). The draft's "from Lesson 51, lines of one kind overlap" is reworded to what Lesson 51 says (three lines of one kind, one opinion said three times), and "wait for a close (Lesson 32)" to "wait for a sign".
- **Pictures** (the UX role's decisions): four flat drawings, 320 x 160, guide corner free, tokens only, every caption inside its frame: `peekSpeedPlan` (Agree/or clash, Same/closes, Flat or/trend, Plan/sets size),
  `twoThermometers` (two thermometers on one wall, a window between them, 22 and 24, "same air", "one room"), `clashPanes` (rising candles, an amber RSI line above its dashed 70 line marked "RSI 80.1", white gap
  bars still growing, "two lines, two readings"; the fallback of the two-pane scenes) and `countBarsAgree` (nine bars: both up amber, both down white, any day grey, for Bitcoin, Solana and LINK; the draft's reused
  `countBars` could not hold the new figures). Card 3 reuses `oneOpinion` and cards 9 and 12 reuse `planThree`. Guides: Pulin `tick`, Berwyn `tock`.
- **Delegated decisions** (category, role, answer, why): (1) The map's and the walk's chapter 16 row show three built stops and one locked "coming soon" title (the checkpoint); workflow role. (2) The lesson count
  reads "Fifty-seven lessons in sixteen chapters" with one clause added; content role. (3) Card 5's pair 3 and the Why keep the draft's "shrinking but over zero" wording. (4) The quiz and Your call keep the draft's
  right-answer positions (second, third, first). (5) No commit, push or PR from this build; workflow role.
- **Ids:** `lesson-speed-together` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and `LESSON_FIRST_STEP`, and the SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`. No migration.
- **Percent:** a new built stop lowers the map's percent for everyone who had finished what was there.
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-22 — Chapter 16's checkpoint "Checkpoint: how fast is price moving?"

`checkpoint-ch16`: ten multiple-choice questions across Lessons 55 to 57 (5, 3 and 2), pass at eight, question-set **version 1**, no context blocks, four options each,
no right-answer position over three (0 x2, 1 x3, 2 x2, 3 x3; order 2 0 3 1 3 0 2 1 3 1). Text from note 209, built in the shape of chapter 15's checkpoint. No question has a chart: every
number is made up or a count the lessons already print.

- **Questions** (`learn/checkpoints.ts`): Momentum today (54 − 46 = 8), what an RSI of 70 says, the RSI sum (30 up, 10 down: 75), the count after RSI over 70 (higher more often on all three coins, a tendency),
  what a reading of 22 does and does not say (55); the MACD line's formula, what the gap bars show, the cross count on Bitcoin (52% and 55%, about as often) (56); a clash of RSI 41 with MACD over its
  signal, a stop-based size (50.00, 45.00, 30.00: 6 coins) (57).
- **Checked against the built lessons:** Lesson 55's "today's close minus the close N candles ago", Length 10, RSI as the share of the last 14 days' movement that went up, 110 of 162 (68%) against 51%,
  Solana 58%, LINK 57%, 27 days under 30; Lesson 56's 12-day EMA minus 26-day EMA, the 9-day signal line, the bars as MACD line minus signal line, 36 of 69 (52%) and 38 of 69 (55%) against 51%, "Solana and LINK
  also rose after a cross down at least as often"; Lesson 57's clash (one line up, one down, RSI under 50 against MACD over its signal) and its stop-based sum. Nothing differed from the note, and RSI is
  named only as a reading, never as something to add (it is not in the app; Momentum, ROC and MACD are). The "no volume bars" aside of the draft's Whys is dropped (the lessons' charts have none, but the
  checkpoint makes no claim about the app's volume). **Trims:** the right options of Questions 4, 5, 8 and 9 were the longest, so each is shortened (the note's wording) and its distractors lengthened.
  No question repeats a lesson quiz (the test passes). No three-digit percent anywhere. A test checks the sums and counts against the lessons' text.
- **Second fact check and review applied (note 335, note 336, 2026-12-22; no screen moved, no number changed).** Pictures need no new field: the lower panes are the existing `ChartScene.panes`
  (real chart panes, Momentum, RSI and MACD computed by the app's own functions and Wilder's RSI, series removed on cleanup). Text changes: L55 "the newest days counting most" is out of the RSI card (the answer card now says the
  full line "weighs the newest days a little more", 73.5 against 74.5); ROC loses "Length 9"; the Momentum card names "a gap in dollars"; "Overbought and oversold" say "one-sided, not too high"; the 6 May clause is cut; the
  count card drops "Bitcoin 76%" for "not 162 separate tests" and adds "Not a buy signal"; "the first day under 30 was no floor"; the sum labels read "Price gain, 3 Sep" and "Push lost since 27 Aug"; the Your call says Zoe "holds" the coin.
  L56: "the third cross in 12 days (7, 11 and 18 August)"; "the bars change sign" at a cross; the EMA is reminded on the first card; the signal line is "to see a cross"; the match says "over the zero line";
  the bar-colour card keeps 197.59, 50.36 and the 12 May cross (the 114.67 marker is gone); the zero-cross card leads with the verdict and prints Bitcoin's 25 of 43 and 11 of 26 against "any day 51%"; the count card ends "Little to lean on"
  (no "A tilt, not a rule"). L57: the match question defines a clash in words; "RSI 74" alone is "Stretched: over the 70 mark" (no overlap with "both lean up"); "signal line" in full; the count card names the coins in the picture;
  a stretched line with a pull still going is "a mixed message, not a clash"; "ten days on" before 1 September; "separated" for "sorted"; the Pick three tile reads "It describes what the last days did"; the winner card lists the
  choices as one sentence (Lessons 22 and 54). The F7 comment counts are fixed (32 of 65, 279 of 580, 314 of 657, 297 of 570, 1,785). Charts (visual check, 390 and 1280 wide): chart marker overlaps fixed (the close markers, the RSI 82.0 and 73.0 pair, "27th day", the bar and cross markers, the crosses of Lessons 56 and 57 now numbered 1 to 4); `entireTextOnly` on the lesson charts' price scale (half-cut tick labels); the candles take three shares to one each when a scene has two panes; long math sums wrap on a phone; the speedometer "now" and the runners' captions moved. Not done: the reorder of each lesson's first quiz (finding 13) and the longest-right-option
  rebalance (finding 14), kept as they are; the practice cards wait for their tours (finding 15).
- **Ids:** `checkpoint-ch16` in the client's `CHECKPOINT_IDS`, the map, the landing walk, the server's `LEARN_ITEM_IDS`, `LEARN_CHECKPOINT_IDS` and `CHECKPOINT_VERSION`,
  and the SDK's `LEARN_ITEM_IDS` and `CHECKPOINT_VERSIONS`. No migration.
- **The map and the pages:** the checkpoint closes chapter 16 and no stop is "coming soon"; the walk's sixteenth card reads "Chapter 16 · 4 of 4 done" and is ticked (all sixteen cards carry the check).
  It is the last chapter, so passing it says "More chapters are on the way" (no next chapter yet). The lesson count stays "Fifty-seven lessons in sixteen chapters".
- **Delegated decisions** (category, role, answer, why): (1) The trims above; content role. (2) Version 1, as the other chapters; code role. (3) No new chart field: no chart; code role. (4) No commit, push or PR from this build; workflow role.
- **Percent:** the map's percent moves down by a point for everyone who had finished what was there (a new counted stop).
- **Rollback:** the web app alone may be rolled back. The API alone may not: an older API refuses the new checkpoint's pass (400), which the app keeps on the
  device and sends again once the API is back.

### 2026-12-22 — Chapter 17 opens with Lesson 58 "Two lines round the average"

First lesson of chapter 17, "How wide are the swings?" (outline notes 214, fact-checked text note 223, built from that text). Adds the chapter itself: its title, its band colour (green, the
cycle after chapter 16's purple) and its row on the map and on the landing walk. Teaches the standard deviation as "a usual gap from the average" (a sum worked once on made-up closes), Bollinger Bands as
the 20-day average with two usual gaps above and below (**Bollinger Bands are not in the app**, said plainly on the card; the middle line is the Indicators menu's SMA at Length 20), the bandwidth as
the width over the middle line, and three honest counts: about 87 closes in 100 sat inside (not 95), a close beyond a line came back to the middle within 10 days less than half the time, and a strong move
can ride a line for days (a band walk). The lesson says that no touch is a signal, and the statistics cards say plainly that the tool did not predict.

- **Lesson:** `lesson-bollinger-bands`, 11 min, 16 cards plus the Your call, the summary and the close (19 screens; the draft's Try it card is left out), step base 60; first step 61. Hook (two Bitcoin charts
  side by side, 15 August and 15 December 2026, three lines round the price, 4.2% against 49.2%, both picked afterwards: hindsight, Lesson 15); the sneak peek; a usual gap from the average
  (`standard-deviation`); **multiple choice** (which coin has the larger usual gap: second); **Do the math** (6 steps on four made-up SunCoin closes, the usual gap 4); the three lines with Pulin's dog on
  a lead (`bollinger-bands`, the one analogy); **multiple choice** (where is the upper line: third, 86); **Do the math** (6 steps, real Bitcoin 15 August 2026, to the nearest coin, 4.2%); wide or narrow
  (`bandwidth`); **multiple choice** (what narrow lines say: first); not a fence (87.4% inside); a touch is not a bounce (our count after a first close beyond a line); riding the band (`band-walk`);
  **Pick three of six** (first three tiles right); **Match boxes** (four pairs); the lines open with the move; **Your call** ("it touched the top line, so it must come back": second); summary
  ("Next up: Lesson 59, “After the calm”") and close with the note sheet. 10 teaching cards and the sneak peek, 6 questions, `checks` stays empty. Every card at most 80 words (test-held; the three-lines card is at 80), at most two terms (one
  a card), math labels at most 24 characters, no worried mood, no "guaranteed", no three-digit percent.
- **Practice tour pending** (`add-sma-line`: Indicators button, pick SMA, Length 20 and Source Close are the start, hover the 15 August 2026 candle on the Spot 1d chart with normal candles for about 63,888;
  the legend decimals 63,888.23 or .22 and the phone path unchecked; no order): no tour adds an indicator (`tours.ts`), so the draft's Try it card is left out of the build. The two outer lines have no
  practice at all (they are not in the app).
- **New chart field, `ChartScene.bands`** (outline notes 214 section 2.1): `bands?: { length: 20; mult: 2 }`. The pure `calcBollinger` (`lessonChartData.ts`) works the middle line with the app's own
  `simpleMovingAverage` and the outer ones as plus and minus two **population** standard deviations (the squares divided by 20, as Bollinger's own default and TradingView's `ta.bb` do; 19 would give
  689.08 on 15 August, not 671.63). `loadSceneBands` (`lessonChartLoader.ts`) asks for `bars + 19` candles in **one** request and returns the bars and the three lines from it, so the candles and the lines
  load or fail together: a failed request keeps the card's drawn picture, and the lines never fail alone (the earlier chapters' lines and panes are two requests). `LessonChart.tsx` draws three
  line series (upper and lower in `chartColors.ema200`, one pixel wide; the middle in `chartColors.ema20`, the SMA's own blue, two wide), their prices to the nearest coin (`priceFormat` on those series
  only: no chart-wide option changes), removed one by one on cleanup and on a change (no stale series under StrictMode's second mount), drawn only up to the last candle shown. Half a chart (a pair)
  shows no price tags on them. Two charts of one coin (the hook) get a caption with the last day ("Bitcoin, to 15 Aug 2026") and a distinct React key, since a pair used to be told apart by the coin
  alone. The outline's `atr` pane is Lesson 60's and was not built here. Phone (390 px): to check by eye at the next manual run (a pair is two 175 px charts; the lines hug the candles).
- **Chart scenes** (all Bybit spot daily candles; fallback `bandLines`, a drawn picture of three lines round made-up candles): `BTC_QUIET_2026` (5 July to 15 August 2026, 42 bars, marker "4.2%"),
  `BTC_WILD_2026` (24 November to 15 December 2026, 22 bars, marker "49.2%", beside the quiet one in the hook and on the width card) and `BTC_WALK_2026` (12 July to 30 August 2026, 50 bars, markers
  "First close over" on 19 August and "Fifth" on 23 August).
- **Figures** (recomputed this build by script from the saved Bybit spot daily candles, closed days to 20 December 2026, not copied from the note): 15 Aug 2026 the 20 closes (27 July to 15 August) add up to
  1,277,764.50, middle 63,888.225, usual gap 671.63, upper 65,231.48, lower 62,544.97, bandwidth 4.21%, the lowest of the 125 days (12 Aug was 4.22%); 15 Dec middle 51,516.72, upper 64,183.22, lower
  38,850.23, bandwidth 49.17%; closes inside the lines (from each coin's 20th candle) Bitcoin 1,739 of 1,976, Solana 1,620 of 1,868, LINK 1,658 of 1,897, pooled 5,017 of 5,741 = 87.4%; after a first close beyond a line
  (none in the 5 days before, 3 coins): above 132 events, next close also above 82 (62.1%), back at or under the middle within 10 days 59 (44.7%), higher 10 days later 63 (47.7%) against 2,757 of 5,687
  (48.5%) on any day; below 121 events, next close also below 65 (53.7%), back in 10 days 41 (33.9%); 18 Aug close 64,726.00 (bandwidth 4.66%), 19 Aug 69,338.40 over 66,923.77 (8.68%), five closes over the top
  line 19 to 23 Aug (77,733.20 on the 23rd, +12.1% from the 19th), 29 Aug 39.85%; 165 of 412 closes over the top line also had an RSI over 70 (40%). The exact formulas and the 15 August closes are held by
  `lessons.test.ts` and `lessonChartData.test.ts`. In-sample, three coins, overlapping events, no costs. Bollinger's own "88 to 89%" stays off the card (no primary source found).
- **Concepts:** four new (`concepts.ts`, `// Chapter 17, Lesson 58`): `standard-deviation`, `bollinger-bands`, `bandwidth`, `band-walk`, FREE (the outline's `band-squeeze` is Lesson 59's; Lessons 46 and 47 use
  "squeeze" as a plain verb). Reused with their lesson named, each checked against the built text: "add up the last 14 daily ranges and divide by 14 ... a usual swing, not a limit" (Lesson 24), "add the
  last 20 closes and divide by 20", "the Indicators menu starts at Length 20" (Lesson 49), "every line runs late" (Lesson 50), "one opinion said three times" (Lesson 51), "RSI over 70 for 11 days in a row, 19 to 29
  August" (Lesson 55), hindsight (Lesson 15), volatility (Lesson 1), the stop and the plan (Lessons 17 and 28).
- **Pictures** (the UX role's decisions): five flat drawings, 320 x 160, guide corner free, tokens only, every caption inside its frame: `peekBands` (Average/and a gap, Wide or/narrow, Not a/fence, Touch is/no
  signal), `distanceBars` (four made-up closes round a dashed average of 100, each with a bar), `bandLines` (the scenes' fallback), `bandsInside` (100 squares, 87 amber) and `countBarsBands` (two pairs of bars). The outline listed
  `countBars` as reused with new figures; its bars are fixed to the hammer count, so a new picture draws these figures. Green and red appear only as an up or a down candle in `bandLines`. Guides: Pulin `tick`,
  Berwyn `tock`.
- **Delegated decisions** (category, role, answer, why): (1) Chapter 17 is built lesson by lesson: the map's and the walk's row show one built stop and three locked "coming soon" titles (Lessons 59 and 60 and the
  checkpoint); workflow role. (2) Chapter 16's checkpoint now opens a chapter, so its result says "the next chapter is open" (its test changed); code role. (3) The step-6 sum of the first math card is
  `4 × 4 = 16, so 4` under "Square root of 16" (it read `16 ÷ 4 = 4` at the build, wrong: second fact check F1, 2026-12-22), because the sum format needs one operator and the answer says the root is the number that times itself makes 16; code role. (4) The lesson count reads "Fifty-eight lessons
  in seventeen chapters" with one clause added; content role. (5) The quiz and Your call keep the draft's right-answer positions (second, third, first, second). (6) No commit, push or PR from this build; workflow role.
- **Ids:** `lesson-bollinger-bands` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and `LESSON_FIRST_STEP`, and the SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`. `ch17` in
  `learn/path.ts` and the landing walk. No migration.
- **Percent:** a new built stop (and three locked ones after it) lowers the map's percent for everyone who had finished what was there.
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-22 — Lesson 59 "After the calm" (chapter 17)

Second lesson of chapter 17 (outline notes 214, fact-checked text note 224, built from that text). Teaches the **band squeeze** (the bandwidth at its lowest in 125 days: swings have been small for a while;
it says nothing about the direction), one worked sum (the first wide day, 5.7 times the usual swing of the 14 days before it), and four honest counts: a calm gave way to wider swings 74.5% of the time after a
squeeze, but 80.4% after any very calm stretch (so a squeeze is a way to spot a calm, not a special one); the first close beyond a band was above 26 times and below 19; the bands open with the move, not before; and
a first close beyond a band after a squeeze carried on 66.7% against 50.2% for any first close (a small lean on overlapping events). The statistics cards say plainly that the tool did not predict. No new chart
code: the lines are Lesson 58's `ChartScene.bands`.

- **Lesson:** `lesson-squeeze`, 11 min, 13 cards (the sneak peek, 8 teaching cards, 4 questions) plus the Your call, the summary and the close (16 screens; no Try it), step base 60; first step 61. Hook (Bitcoin 5
  July to 18 August 2026, no lines, 45 closes, 6.8%); the sneak peek; the narrowest bands in 125 days (`band-squeeze`, Berwyn's quiet classroom, the one analogy; says the app has no Bollinger Bands); **Do the
  math** (4 steps, the 19 August range against the 14 ranges of 5 to 18 August, 5.68 times); **multiple choice** (what does a squeeze tell you: second); we counted (74.5, 80.4, 48.5); which way (two squeezes side
  by side, 2026 up and 2025 down); **multiple choice** (up or down: third); the bands open with the move; a close, not a poke; **multiple choice** with a chart that plays on once answered (real move or false
  alarm, 29 May 2023: first); **drag and drop** (four steps after a squeeze); **Pick three of six**; **Your call** ("the bands are squeezed, go all in": first); summary ("Next up: Lesson 60, “How far a day usually
  travels”") and the close with the note sheet. 7 teaching cards and the sneak peek, 6 questions, `checks` stays empty; the three multiple choices are never in a row. Every card at most 80 words (test-held; the
  narrowest-bands card is at 80 with its analogy), at most two terms a card, math labels at most 24 characters, no worried mood, no "guaranteed", no three-digit percent, no "entry" or "trigger".
- **Practice:** none is possible (the lines are not in the app, and the lesson never asks for one), so no tour is pending for this lesson.
- **Chart scenes** (Bybit spot daily candles; fallback `chartRecord` (no lines), `bandLines` (lines) or the new `squeezeExits`): `BTC_SQUEEZE_PLAIN_2026` (5 July to 30 August, 57 bars, stopped on 18 August; no
  lines), `BTC_SQUEEZE_BANDS_2026` (the same with the lines, markers "12.6%" and "4.21%"), `BTC_SQUEEZE_RANGE_2026` (no lines, played on; its description lists the 14 ranges so a learner can add them, since
  the app cannot show the list), `BTC_SQUEEZE_UP_2026` beside `BTC_SQUEEZE_DOWN_2025` (8 February to 6 March 2025, 27 bars) as one pair, `BTC_OPEN_2026` (Lesson 58's walk dates, the width markers) and
  `BTC_FALSE_ALARM_2023` (8 May to 10 June 2023, 34 bars, stopped on 29 May, plays on to 10 June once answered). One marker moved from the draft: 23 February 2025 "3.07%" sits above the candle, not below, so it
  does not collide with "Close 91,514.37" on the next day in a half-width chart.
- **Figures** (recomputed this build by script from the saved Bybit spot daily candles, closed days to 20 December 2026; `calc.py`, `counts.py` and `ep.py` reproduce note 224 to the digit): 45 closes 5 July to 18
  August between 62,290.30 and 66,556.30 (6.85%); bandwidth 12.60% on 5 July and 4.21% on 15 August (the lowest of 125 days), 4.66% on 18 August and 8.68% on 19 August (the jump day itself widened the lines),
  14.57%, 33.88% on 24 August, 39.85% on 29 August; 19 August range 5,895.30, the 14 ranges sum to 14,534.10, mean 1,038.15, 5.68 times; 29 August close 78,235.80 = +12.8% from 19 August; 2025: 23 February 3.07%,
  24 February close 91,514.37 under the lower line 93,759.32, 2 March +9.56%, 3 March −8.57%, 6 March 89,931.67 = −1.7%; 2023: 27 May 5.25%, 28 May close 28,064.09 over 27,815.44, 29 May 27,737.11 under
  27,838.18, 7 June 26,343.37 = −6.1%. Counts (125-day line, one squeeze a stretch, up to 30 days before the end; Bitcoin 17, Solana 15, LINK 15): 47 squeezes, wider next 10 days in 35 (74.5%); any day 2,615 of
  5,390 (48.5%); any very calm stretch (the quietest 8%) 341 of 424 (80.4%); first close beyond a band within 20 days 26 above, 19 below, 2 none; higher 10 days after the squeeze day 23 of 47 (48.9%); after the
  first close beyond a band the next close back inside 16 of 45 (35.6%) and further the same way 10 days later 30 of 45 (66.7%) against 127 of 253 (50.2%) for any first close beyond a band; mean daily range
  5.13% against 5.94% for all days (not on a card). The 60- and 180-day lines give the same picture (72.4% and 73.5% wider; 57.5% and 62.5% carried on). 25 of the 47 squeezes had another coin's squeeze within
  10 days, so they are not 47 tests. In-sample, three coins, no costs. "Six months" (Bollinger's own rule) stays off the card: no primary source found; the 125 days is "our line, not a law".
  `lessonChartData.test.ts` holds the band figures of 19 August 2026 and 28 and 29 May 2023 to the cent; `lessons.test.ts` holds every sum, count and scene.
- **Concepts:** one new (`concepts.ts`, `// Chapter 17, Lesson 59`): `band-squeeze`, FREE (Lessons 46 and 47 keep "squeeze" as a plain verb). Reused with their lesson named, each checked against the built text:
  bandwidth and "the app has no Bollinger Bands" (Lesson 58), the stop is the price where the idea has failed (Lesson 28), "a wick is not a close" and the stop just under the last swing low (Lesson 32), a
  breakout is a close beyond the zone, and a false breakout (Lesson 39), "every line runs late" (Lesson 50), "add up the last 14 daily ranges and divide by 14 ... a usual swing, not a limit" (Lesson 24), sideways
  Bitcoin 5 July to 16 August 2026 (Lesson 31), floors and ceilings (Lesson 37), the stop sets the size (Lesson 17), hindsight (Lesson 15).
- **Pictures** (the UX role's decisions): four flat drawings, 320 x 160, guide corner free, tokens only, every caption inside its frame: `peekSqueeze` (Calm,/then? · Which/way? · Close,/not poke · Plan/first),
  `countBarsSqueeze` (three bars), `countBarsPoke` (three bars) and `squeezeExits` (made-up candles and three lines, the same calm and two ways out; the pair's fallback). The outline listed `countBars` as reused with
  new figures; its bars are fixed to the hammer count (the same as Lesson 58's `countBarsBands`), so new pictures draw these figures. Green and red appear only as an up or a down candle in `squeezeExits`. Guides:
  Pulin `tick`, Berwyn `tock`.
- **Delegated decisions** (category, role, answer, why): (1) The analogy says "Where it stops matching:" (the course's wording) in place of the draft's "It stops matching here:"; same word count; content role. (2)
  Question 11's reveal is the Why plus the chart playing on (its description says so); there is no separate caption under the chart, which the player does not have; code role. (3) Card 4's 14 ranges are in the
  chart's description (read out to screen readers), not in a strip, since a card cannot show a chart and a list; the sum card keeps the draft's "… " step; code role. (4) The lesson count reads "Fifty-nine lessons in seventeen
  chapters" with one clause added; content role. (5) The quiz and Your call keep the draft's right-answer positions (second, third, first, first). (6) No commit, push or PR from this build; workflow role.
- **Note for Lesson 58 (closed 2026-12-22):** its summary and its last card said "the lines open after the move"; they now say "with the move", as this lesson (and the fact check, correction 1) says "with the move, not before", because the 19 August jump day
  itself widened the lines.
- **Ids:** `lesson-squeeze` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and `LESSON_FIRST_STEP`, and the SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`. In `learn/path.ts` and
  the landing walk, Lesson 59 moves from the locked "coming soon" titles to a built stop. No migration.
- **Percent:** a new built stop lowers the map's percent for everyone who had finished what was there.
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-22 — Lesson 60 "How far a day usually travels" (chapter 17)

Third lesson of chapter 17 (outline notes 214, fact-checked text note 225, built from that text). Teaches **true range** (the biggest of three distances in a day; on Bybit's daily candles it equals the plain range, 0
differences in 5,798 days) and **ATR** (the 14-day smoothed average of true range, in coins or as a share of the price), a stop set in ATRs and the size it gives, and what carries on and what does not. Two worked sums
(one wild day moving the ATR; a SunCoin stop, its price and its size) and four honest counts: a flat 3% stop was reached within five days on 54% of Bitcoin's days against 75% of Solana's and LINK's, while a stop 1, 2
or 3 ATRs below was reached on 44.4%, 15.7% and 6.0% on all three coins; a target the same distance above was touched about as often as the stop below (16.6% against 15.7% at 2 ATRs: a distance is a measure, not
an edge); and the size of swings carried on, then drifted back toward usual, with no direction in it. The lesson says plainly that ATR says how far, never which way, and that no stop distance is safe on every day.

- **Lesson:** `lesson-atr`, 12 min, 16 cards (the sneak peek, 10 teaching cards, 5 questions) plus the Your call, the summary and the close (19 screens; no Try it), step base 60; first step 61. One stop on three
  coins (the hook); the sneak peek; three distances (`true-range`); **multiple choice** (which distance is biggest: second); fourteen days smoothed (`atr`, Pulin's river, the one analogy); **Do the math** (3 steps,
  Bitcoin 3 December: 2,765.59 to 3,196.65); in coins and in percent; **multiple choice** (what a high ATR says: third); a stop in ATRs (44.4, 15.7, 6.0 against 54 and 75); **Do the math** (5 steps, SunCoin: 8.72,
  91.28, 2.29 coins, 229.00, about 20); **multiple choice** (which stop costs what: first); a day that beat the stop (3 and 4 December); a target the same distance up; **drag and drop** (five steps of an ATR stop);
  the size of swings carries on; **Pick three of six**; **Your call** ("The ATR climbed": second); summary ("Next up: the checkpoint, “Checkpoint: how wide are the swings?”") and the close with the note sheet. 10
  teaching cards and the sneak peek, 6 questions, `checks` stays empty; the three multiple choices are never in a row. Every card at most 80 words (test-held; the smoothing card is at exactly 80 with its analogy),
  at most two terms a card, math labels at most 24 characters, no worried mood, no "guaranteed", no three-digit percent.
- **Practice:** none is possible (ATR is not in the app, and the lesson says so), so no tour is pending for this lesson. The Indicators menu still has no ATR and no Bollinger Bands (`lib/indicators/catalog.ts`).
- **New chart code:** `ChartScene.panes` takes a fourth kind, `atr` (`lessonChartData.ts`: `calcAtr`, Wilder 14, true range from highs, lows and closes; `scenePanes` gives the pane `ATR (14)` and a scale in whole
  coins for a price in the hundreds). The loader's 400-candle warm-up settles it (the 2 December 2026 value is 2,765.5927 with or without it). `LessonChart.tsx` draws it as one line in a pane of its own with no
  dashed line, removed on cleanup with the other pane series (no stale series under StrictMode; tested). Weighed against a known nit of earlier chapters (an extra request failing sends the whole card to its drawn
  picture): when the **only** panes of a scene are `atr` and that request fails, the candles and their markers stay and the pane is left out, because the markers carry its figures and the card text never leans on
  the pane; any other pane kind still sends the card to the picture. No new chart-wide option.
- **Chart scenes** (Bybit spot daily candles, BTCUSDT, an ATR pane each; fallback the new `atrBars`): `BTC_ATR_BUILD_2026` (1 November to 3 December, 33 bars; markers "ATR 2,766" and "ATR 3,197"),
  `BTC_ATR_SHARE_2026` (to 6 December, 36 bars, frozen at 2 December, "ATR 2,766 = 4.7%"), `BTC_ATR_STOP_2026` (the line at 53,403 and the closes and lows of 2, 3 and 4 December) and `BTC_ATR_AFTER_2026` ("ATR
  3,940" on 6 December). Prices to the whole coin.
- **Figures** (recomputed this build by script from the saved Bybit spot daily candles, closed days to 20 December 2026; `calc.py` and `fifth.py` reproduce note 225 to the digit): true range differs from high minus
  low on 0 of 5,798 days (Bitcoin 1,995, Solana 1,887, LINK 1,916) and no candle opens off the last close; a flat 3% stop reached within 5 days: Bitcoin 1,033 of 1,930 (53.5%), Solana 1,360 of 1,822 (74.6%), LINK
  1,379 of 1,851 (74.5003%, shown 75); a stop 1, 2, 3 ATRs below, 5,603 days from each coin's 61st candle: 2,486 (44.4%; 44.0, 43.6, 45.5), 878 (15.7%; 16.3, 15.2, 15.5), 334 (6.0%; 6.5, 5.7, 5.7); a target the
  same distance above: 2,434 (43.4%), 928 (16.6%), 386 (6.9%); Bitcoin 2 December 2026 close 58,934.20, ATR 2,765.59 (4.69%); 3 December true range 8,800.40, ATR 3,196.65 (+15.6%), low 50,848.00; 4 December true
  range 11,798.70, ATR 3,811.08, low 41,858.00; 6 December ATR 3,939.60 (42% over 2 December); stops from the 2 December close 56,168.61, 53,403.01 and 50,637.42 (the cards say "about 53,403" and "about 50,637",
  the whole-coin figures a learner gets from the shown ATR); ATR share of the close on 15 August and 2 December: Bitcoin 2.00% and 4.69%, Solana 2.81% and 5.81%, LINK 3.49% and 6.21%; fifths by ATR share and the
  mean daily range of the next 10 days: Bitcoin 2.50 to 2.87 (bottom), 5.89 to 5.04 (top), all days 3.94 (from the 61st candle, as every other L60 count); Solana 8.69 and 5.37; LINK 8.71 and 5.42. Every real scene was picked afterwards (hindsight,
  Lesson 15); no cause is named for the falls. In-sample, three coins, no costs, windows overlap and the coins move together, so these are not 5,603 independent tests. `lessonChartData.test.ts` holds `calcAtr`
  (including a jump over yesterday's close) and `lessons.test.ts` every sum, count, scene and callback.
- **Concepts:** two new (`concepts.ts`, `// Chapter 17, Lesson 60`): `true-range` and `atr`, FREE. Reused with their lesson named, each checked against the built text: the plain daily range (Lesson 19), "average
  range ... a usual swing, not a limit", "measure again now and then" and "a quick move can fill below your stop" (Lesson 24 and 21), the stop distance sets the size (Lessons 17 and 28), reward against risk
  (Lesson 22), "each one opened at exactly the price the last one closed at" (Lesson 30), the weighting of the newest days (Lesson 55), the calm that gave way to wider swings (Lesson 59), hindsight (Lesson 15).
  Draft wording changed to match the built text: step 1 of the drag and drop reads "Write the trade’s idea down as a plan (Lesson 28)" (Lesson 28 calls the stop the price where "the idea has failed"; it has no
  "plan idea").
- **Pictures** (the UX role's decisions): eight flat drawings, 320 x 160, guide corner free, tokens only, every caption inside its frame: `peekAtr` (True/range · 14-day/ATR · Stop at/k × ATR · Swings/carry on),
  `fixedStops` and `atrStops` (three bars each, one shared drawing function), `trueRange` (one made-up candle after a jump, three distances, the longest lit), `atrSmooth` (14 short bars and a tall one), `atrStopSum`
  (entry, two ATR brackets, the stop line), `countBarsTarget` (target against stop at 1 and 2 ATRs; the outline listed `countBars` as reused, but its bars are fixed to the hammer count) and `atrBars` (Bitcoin's real
  days of 1 to 6 December, true range bars under the candles and the ATR line: the four scenes' fallback). Green and red appear only as an up or a down candle. Guides: Pulin `tick`, Berwyn `tock`.
- **Delegated decisions** (category, role, answer, why): (1) Card 7 (in coins and in percent) says "On the app’s chart, hover a candle to read its high and low": the readout is the main chart's, and the lesson
  charts hide the crosshair; same card, 76 words; content role. (2) Card 13 adds "in our count" after "about equally likely" (the count shows no difference at these distances over five days, nothing wider);
  content role. (3) The ATR pane degrades to candles and markers on a failed request, see New chart code; code role. (4) The lesson count reads "Sixty lessons in seventeen chapters" with one clause added; content
  role. (5) The quizzes and Your call keep the draft's right-answer positions (second, third, first, second). (6) No commit, push or PR from this build; workflow role.
- **Ids:** `lesson-atr` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and `LESSON_FIRST_STEP`, and the SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`. In `learn/path.ts` and the
  landing walk, Lesson 60 moves from the locked "coming soon" titles to a built stop; only the checkpoint stays locked. No migration.
- **Percent:** a new built stop lowers the map's percent for everyone who had finished what was there.
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-22 — Chapter 17's checkpoint "Checkpoint: how wide are the swings?"

`checkpoint-ch17`: ten multiple-choice questions across Lessons 58 to 60 (4, 3 and 3), pass at eight, question-set **version 1**, no context blocks, four options each,
no right-answer position over three (0 x3, 1 x2, 2 x2, 3 x3; order 2 0 3 1 3 0 2 1 3 0). Text from note 230, built in the shape of chapter 16's checkpoint. No question has a chart: every number is made up or
a count the lessons already print.

- **Questions** (`learn/checkpoints.ts`): the Bollinger middle line (20-day simple average of closes), the usual gap of 47, 53, 47, 53 (3), what a close above the upper line says, a bandwidth of 18% falling to 6% (closes closer to their average) (58);
  what a band squeeze is (125 days), the fairest reading after one (usually wider swings, no direction), a high of 82 with a close of 79 under a line of 80 (a close counts, a poke does not) (59); true range
  (36.00, 33.00, closed 30.00 yesterday: 6.00), the stop-based size with 2 x ATR (80.00, ATR 2.50, loss 30.00: 6 coins), a doubling of ATR as a share of price (no direction) (60).
- **Checked against the built lessons:** Lesson 58's "20-day average of closes", "its SMA at Length 20 is the middle line", "not in the app", the population-style sum (divide by the number of closes), 44.7% back at the middle,
  the five closes over the top line from 19 to 23 August 2026; Lesson 59's 125 days, 35 of 47 (74.5%) against 48.5%, 341 of 424 (80.4%), 26 above and 19 below, "count a close beyond a band, not a wick (Lesson 32)";
  Lesson 60's biggest of three distances, size = loss accepted over stop distance (Lesson 17). **Changed from the note:** Question 5's Why drops "the chart draws no volume bars" (Lesson 59 makes no volume claim);
  Question 8 says "its market shuts overnight" (Lesson 60 explains that a gap only shows on such a market, and that Bybit's daily candles open at the last close). **Trims:** the right options of Questions 3, 4, 6 and 10
  are shortened to the note's wording. No question repeats a lesson quiz (the test passes). No three-digit percent anywhere. A test checks the sums and counts against the lessons' text.
- **Ids:** `checkpoint-ch17` in the client's `CHECKPOINT_IDS`, the map, the landing walk, the server's `LEARN_ITEM_IDS`, `LEARN_CHECKPOINT_IDS` and `CHECKPOINT_VERSION`,
  and the SDK's `LEARN_ITEM_IDS` and `CHECKPOINT_VERSIONS`. No migration.
- **The map and the pages:** the checkpoint closes chapter 17 and no stop is "coming soon"; the walk's seventeenth card reads "Chapter 17 · 4 of 4 done" and is ticked (all seventeen cards carry the check).
  When it was built it was the last chapter, so passing it said "More chapters are on the way"; since Lesson 61 (2026-12-22) chapter 18 follows, so it says "the next chapter is open". The lesson count read "Sixty lessons in seventeen chapters" then ("Sixty-one lessons in eighteen chapters" since Lesson 61). Chapter 16's pass now opens chapter 17 (unchanged, already so).
- **Delegated decisions** (category, role, answer, why): (1) The trims and the two text changes above; content role. (2) Version 1, as the other chapters; code role. (3) No new chart field: no chart; code role. (4) No commit, push or PR from this build; workflow role.
- **Percent:** the map's percent moves down by a point for everyone who had finished what was there (a new counted stop).
- **Rollback:** the web app alone may be rolled back. The API alone may not: an older API refuses the new checkpoint's pass (400), which the app keeps on the device and sends again once the API is back.

### 2026-12-22 — Chapter 18 opens with Lesson 61 "Four ways to get in"

First lesson of chapter 18, "Choosing your entry" (outline notes 215, fact-checked text note 226, built from that text). Teaches the **entry trigger** (the one event a plan waits for before buying, written before it
happens: a price or a candle, never a feeling) and a map of four ways to get in, each tied to the lesson that owns its idea: the break (Lesson 39), the return (Lesson 39's retest), the floor (Lesson 40) and the turn
(Lesson 34's hammer). Each way fixes what you wait for and where its stop sits; none says anything about the order, which is Lesson 63's. One worked sum (the same stop and the same 14.00 USDT loss accepted give 7
coins at the return entry and 1.93 at the break entry, before fees, with the honest note that a 2.00 stop is under half of Solana's usual day) and one honest count: of 167 pushes above a 20-day high on Bitcoin, Solana
and LINK, 124 closed above it; a limit 1% over the old high filled in 106 and never in 18; with no fill counted as zero, waiting earned about +1.1% a break and buying at the close +1.8%, and 17 of the 18 never filled
rose in 10 days. The card says it is before fees, our recipe and no rule.

- **Lesson:** `lesson-entry-styles`, 9 min, 13 cards (the sneak peek, 8 teaching cards, 4 questions) plus the Your call, the summary and the close (16 screens; no Try it), step base 60; first step 61. Hook (Solana,
  18 September 2026); the sneak peek; an entry is one event (`entry-trigger`, Berwyn's starting-gun analogy); **multiple choice** (which is a trigger: third); way 1, the break; way 2, the return; **Do the math** (4 steps);
  **multiple choice** (which stop goes with it: first); way 3, the floor; way 4, the turn (the one worried card: a stop fires); **match boxes** (four ways to four triggers); we counted; **Pick three of six**; **Your call**
  ("just buy it": second); summary ("Next up: Lesson 62, “Go early, or wait for proof”") and the close with the note sheet. `checks` stays empty; no two multiple choices in a row. Every card at most 80 words
  (test-held), at most two terms a card, math labels at most 24 characters, one operation a step, no "guaranteed", no three-digit percent.
- **Practice:** none (no trade is taught here; Lesson 63 holds the order). No tour is pending for this lesson.
- **Chart scenes** (Bybit spot daily candles; no new chart code): Solana from 31 August to 18 September 2026 (19 bars, a dashed line at 107.37) and to 20 September (21 bars; markers "Close 112.74", "Low 107.42",
  "Zone bottom 105.78"); Bitcoin 8 July to 2 August 2025 (26 bars; "Filled 116,000.00", "Target 119,500.00", "Stop 114,500.00"); Bitcoin 14 November to 3 December 2026 (20 bars; "Hammer", "Close 61,273.70", "Stop
  hit, low 50,848.00"). Fallbacks match each scene's shape: `breakRetest`, `floorCeiling`, `hammerShape`. **Conflict resolved:** note 226 asks for the Solana scene from 1 September (27 bars), but built Lessons 39 and 40
  draw it from 31 August (28 bars), so this lesson uses 31 August too (one scene for the chapter's lessons on it); the zone's three highs and the first close over it are all inside it, and no figure changes.
  The BTC floor scene is 26 bars from 8 July (note 226 correction 4), as Lesson 40.
- **Figures** (recomputed by note 226 from Bybit spot daily candles, closed days to 20 December 2026, 1,995 / 1,887 / 1,916 days; the draft's scripts reproduce 167, 124, 106 and 18): Solana 18 September 2026
  close 112.74 (open 101.63, +10.93%, 5.0014% over 107.37), zone 105.78 to 107.37, 20 September low 107.42 and close 111.17, 14-day average range to 17 September 4.225; a limit 1% over the level filled 106 of 124
  (the app fills a limit that crosses the book at once, at the close), waiting +1.07%, buying at the close +1.84%, the 18 never filled +12.64% on average; Bitcoin 15 July 2025 low 115,735.50, 16 July high
  120,076.50, 1 August low 112,731.30; 21 November 2026 hammer (high 61,000.00, low 55,120.00), 22 November close 61,273.70, stop 55,000.00 6,273.70 away (10.2%), 3 December low 50,848.00. `lessons.test.ts` holds the sums and the scenes.
  A daily candle hides the order inside a day (15 July's high, 3 December's low): the cards say "traded by" and "the low was".
- **Callbacks checked against the built lessons:** Lesson 39 (a break is a close beyond the zone; its plan puts the stop back inside it; the zone 105.78 to 107.37; the retest), Lesson 40 (the stop just beyond the zone's far
  edge; 116,000.00 / 114,500.00 / 119,500.00), Lesson 34 (a hammer is a clue, wait for the next candle), Lessons 13, 15, 17, 21, 24, 28 and 38. No term of chapters 14 to 17 or 20 is taught or named.
- **Concepts:** one new (`concepts.ts`, `// Chapter 18, Lesson 61`): `entry-trigger`, FREE. `breakout`, `retest` and `hammer` are linked once each, with their lesson named.
- **Pictures** (the UX role's decisions): three flat drawings, 320 x 160, guide corner free, tokens only, every caption inside its frame: `peekEntryStyles` (Entry/trigger · Break/or return · Floor/or turn · Our/count),
  `entryTrigger` (a dashed zone top, a candle that closes over it, a candle that only pokes a wick over it) and `countBarsReturn` (two bars, +1.1 and +1.8; the outline listed `countBars` as reused, but that
  picture's bars are fixed to the hammer count). Green appears only on the up candles. Guides: Pulin `tick`, Berwyn `tock`.
- **Delegated decisions** (category, role, answer, why): (1) The Solana scene starts 31 August, see above; content role. (2) New chapter 18, band `amber`, title "Choosing your entry", the four lesson titles of
  outline note 215 and the checkpoint "Checkpoint: choosing your entry" as locked "coming soon" titles (`soon` in `learn/path.ts` and the landing walk); content role. (3) The lesson count reads "Sixty-one lessons in
  eighteen chapters" with one clause added; content role. (4) The Your call and the quizzes keep the draft's right-answer positions. (5) No commit, push or PR from this build; workflow role.
- **Ids:** `lesson-entry-styles` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and `LESSON_FIRST_STEP`, and the SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`; chapter `ch18` in
  `learn/path.ts` and the landing walk. No migration.
- **The map and the pages:** chapter 17's checkpoint now opens chapter 18 ("the next chapter is open"). On the landing walk chapter 18 reads "Chapter 18 · 1 of 5 done" and is not ticked.
- **Percent:** a new built stop (with four locked) lowers the map's percent for everyone who had finished what was there.
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-22 — Lesson 62 "Go early, or wait for proof"

Second lesson of chapter 18, "Choosing your entry" (outline notes 215, fact-checked text note 227, built from that text). Sets the cost of going early against the cost of waiting for the close, and ends on a
two-piece entry. Two new terms: **early entry** (buying before the sign you would wait for) and **scale-in** (buying in two pieces that share one average cost and one stop price). Three worked sums and one honest
count. The lesson never says which way to pick: the count found no clear winner and the plan decides.

- **Lesson:** `lesson-early-or-proof`, 11 min, 14 cards (the sneak peek, 9 teaching cards, 4 questions) plus the Your call, the summary and the close (17 screens; no Try it), step base 60; first step 61. Hook (Bitcoin,
  4 March 2026: Lena buys as price crosses the zone, Zoe waits for the close); the sneak peek; boarding before the gate (`early-entry`, Berwyn's analogy); waiting for the close (Solana); **Do the math** (3 steps);
  **multiple choice** (what waiting costs: third); the other side (the one worried card: a stop fires); **Do the math** (4 steps); **multiple choice** (who can hold more: second); we counted; **Pick three of six**;
  two pieces (`scale-in`); **Do the math** (6 steps); **drag and drop** (a two-piece plan, 5 steps); **Your call** (it fell back under the level: first); summary ("Next up: Lesson 63, “From a way to an order”")
  and the close with the note sheet. `checks` stays empty; no two multiple choices in a row. Every card at most 80 words (test-held), at most two terms a card, math labels at most 24 characters, one operation a
  step, no "guaranteed", no three-digit percent.
- **Practice:** **practice tour pending** (`scale-in-two-buys`: buy a little twice on Spot, open Assets, read Avg cost). No tour does it today, so the Try it offer is left out until one exists.
- **Chart scenes** (Bybit spot daily candles; no new chart code): Bitcoin from 10 February to 4 March 2026 (23 bars, a dashed line at the zone's top, 70,973.40; markers "70,973.40", "70,000.90", "Close 72,668.20") and
  to 6 March (25 bars, a dashed line "Stop 69,900.00"; markers "Close 72,668.20", "Close 70,879.20", "Low 67,744.90"); Solana from 31 August to 27 September 2026 (28 bars; markers "Close 112.74", "121.99"). Fallbacks:
  `chartRecord`, `chartRecord`, `floorCeiling`. **Conflicts resolved:** note 227 asks for the Solana scene from 1 September (27 bars), but built Lessons 39, 40 and 61 draw it from 31 August (28 bars), so this lesson
  uses 31 August too, and no figure changes (the three zone highs are 3, 6 and 11 September); note 227 freezes the hook at 4 March, so the scene simply ends on 4 March (a frozen chart plays on only after a
  question), 23 bars from 10 February, as note 215's start date asks. The BTC level is a zone, as the outline requires.
- **Figures** (recomputed from the saved Bybit candles and the draft's scripts, which reproduce to the digit): Bitcoin zone highs 10 Feb 70,525.90, 14 Feb 70,584.90, 15 Feb 70,973.40, 16 Feb 70,121.30, 25 Feb 70,000.90,
  2 Mar 70,100.60 (highest close before 4 March 69,826.20); 4 March close 72,668.20 (+2.39% over 70,973.40); 5 March close 70,879.20 (94.20 under the top); 6 March low 67,744.90 under a stop at 69,900.00; losses
  1,075.00 (1.51%) and 2,768.20 (3.81%); sizes 0.0930 and 0.0361 BTC for 100.00 accepted. Solana 18 September close 112.74, 5.37 over 107.37 (5.0%); 27 September close 121.99 (+13.6% from 107.37, +8.2% from 112.74).
  The count (BTC 66, SOL 45, LINK 56 = 167 breaks; a day whose high is above the highest high of the 20 days before, none in the 5 days before; stop 4% under, target 8% over, 10 days, read on closes): going early at the
  level (a best case) +1.483% a break; waiting for a close above within 3 days +1.362% with no trade counted as zero (124 confirmed, 43 never, 39 of those 43 stopped the early buyer, 50 of the 124 still hit the
  stop); the gap 0.121 point against a spread of 0.300; early buyers stopped on 76 of 167. SunCoin sums: 10 ÷ (50 − 48) = 5 and 10 ÷ (53 − 48) = 2 coins; 1,000.00 + 1,040.00 = 2,040.00, 2,040.00 ÷ 20 = 102.00,
  (102.00 − 96.00) × 20 = 120.00. `lessons.test.ts` holds the sums and the scenes.
- **Callbacks checked against the built lessons:** Lesson 61 (entry trigger), Lesson 32 (a close counts and a wick does not; 4 March's close of 72,668.20 as confirmation of a turn), Lesson 39 (a break that closes back under the top within
  three days is a false breakout; the Solana zone), Lesson 21 (no stop buy on Spot: the Stop tab is Perpetual only; a stop sells a little below), Lesson 22 (a buy's Exits cover the whole purchase), Lesson 54 ("Selling
  in pieces"), Lesson 34 (buying more adds to a loss with no sign), Lessons 15 and 17. No term of chapters 14 to 17 or 20 is taught or named.
- **Concepts:** two new (`concepts.ts`, `// Chapter 18, Lesson 62`): `early-entry` and `scale-in`, FREE. Each is linked once.
- **Pictures** (the UX role's decisions): four flat drawings, 320 x 160, guide corner free, tokens only, every caption inside its frame: `peekEarlyProof` (Early/entry · Stop/and size · Our/count · Two/pieces),
  `earlyOrProof` (a candle still forming above a dashed level, an arrow "early: before the close" and one "proof: after the close"), `countBarsEarly` (two bars, +1.5 and +1.4; the outline listed `countBars` as
  reused, but that picture's bars are fixed to the hammer count) and `splitEntry` (two rows of three coins, one average cost line between them, one stop line under both). Green appears only on the up candle.
- **Delegated decisions** (category, role, answer, why): (1) Both Solana and Bitcoin scenes as above; content role. (2) The quiz tiles' icons come from the existing set (coins, pin, calendar, safe, note, gear), since
  the draft's icons are not in it; UX role. (3) The two-piece card gives one way to stop both buys (the same price on each buy's Exits): the outline's second way leaves the first piece unprotected; content role. (4) The
  lesson says what each way costs and never which to pick; content role. (5) No commit, push or PR from this build; workflow role.
- **Ids:** `lesson-early-or-proof` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and `LESSON_FIRST_STEP`, and the SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`; the chapter 18 row
  in `learn/path.ts` and the landing walk. No migration.
- **The map and the pages:** chapter 18 now has Lessons 61 and 62 built and three locked "coming soon" titles. On the landing walk it reads "Chapter 18 · 2 of 5 done". The FAQ says "Sixty-two lessons in eighteen
  chapters".
- **Percent:** a new built stop lowers the map's percent for everyone who had finished what was there.
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-22 — Lesson 63 "From a way to an order"

Third lesson of chapter 18, "Choosing your entry" (outline notes 215, fact-checked text note 228, built from that text). Ties each of Lesson 61's four ways to the order that carries it out in this app: the break and
the turn use a market buy after the close, the return and the floor rest a limit buy below the price, and a stop buy (early, on a touch) lives on Perpetual only. Shows that a limit set at the exact level can miss by a
hair (Solana's 20 September low, 107.42, against a limit at 107.37), that a missed order keeps waiting until it is cancelled, and teaches the cancel line (by days and by price) and the entry note. No new term.

- **Lesson:** `lesson-style-to-order`, 10 min, 13 cards (the sneak peek, 7 teaching cards, 5 questions) plus the Your call (after card 12), a practice card, the summary and the close (16 screens; no Try it screen), step base
  60; first step 61. Hook (Solana, 20 September 2026); the sneak peek; one order for each way (`market-order`, `limit-order`); **match boxes** (four SunCoin plans to four orders); a limit can miss; **Do the math** (3
  steps); it kept waiting (the one worried card: a stop fires); **multiple choice** (the order did not fill: second); put the stop in the same step (Pulin's seat-belt analogy, the one analogy); cancel if it fails;
  **drag and drop** (the entry note, 5 lines); **Pick three of six**; **Your call** (it ran away: third); the practice card; summary ("Next up: Lesson 64, “Traps before you buy”") and the close. `checks` stays empty.
  Every card at most 80 words (test-held), at most two terms a card, math labels at most 24 characters, one operation a step, no "guaranteed", no three-digit percent.
- **Practice:** the last card offers `practice-buy` (a $100 Bitcoin market buy on Spot, then the Assets look); it says plainly the guided buy has no stop step. The owner's 2026-12-19 note (Lesson 16's comment) says
  `practice-buy` stays in Lesson 13, so the card is optional and the owner may drop it. **Practice tour pending:** `practice-limit-at-level` (a limit buy just over a level, then see it waiting), so no limit-at-a-level
  practice is offered.
- **Chart scenes** (Bybit spot daily candles; no new chart code): Solana from 31 August to 20 September 2026 (21 bars, a dashed line "Zoe's limit" at 107.37; markers "Close 112.74", "Low 107.42"), to 27 September (28
  bars; "Low 107.42", "Close 121.99") and to 12 October (43 bars; "High 124.96", "Order fills", "Stop fires"). Fallbacks: `breakRetest` for the first two, `floorCeiling` for the fall. **Conflict resolved:** note 228 asks
  for the scene from 1 September (27 and 42 bars), but built Lessons 39, 40, 61 and 62 draw it from 31 August, so this lesson uses 31 August too (21, 28 and 43 bars); no figure changes. The outline's LINK "other
  ending" stays dropped (a limit at 12.610 does fill), as note 228 decides.
- **Figures** (recomputed by note 228 from re-fetched Bybit spot daily candles, UTC, closed days): zone 105.78 to 107.37; 18 September close 112.74; 20 September high 111.47, low 107.42, close 111.17 (gap 0.05); a
  limit at 107.50 fills on 20 September, one at 107.37 first on 8 October (low 105.72); 27 September high 124.96 and close 121.99, 121.99 − 107.37 = 14.62, 14.62 ÷ 107.37 = 0.13616, about 13.6% on paper; a stop at 105.50
  first hit on 12 October (low 105.40), a loss of 1.87 a coin (1.74%); 107.50 × 1.10 = 118.25, first reached on 21 September; 14.00 ÷ 2.00 = 7 coins. SunCoin (made up): 52.00 − 49.50 = 2.50, 59.00 − 49.50 = 9.50,
  52.00 × 1.10 = 57.20. The two cancel numbers (5 days, 10%) are our examples: no count backs them, and the card says so. "Filled" and "fired" are daily-candle readings: the live engine fills a resting limit when the
  last price reaches it, a stop sells at the live bid, and a real exchange may not fill an order the price only touches. `lessons.test.ts` holds the sums and the scenes.
- **Callbacks checked against the built lessons:** Lesson 61 (the four ways, "Lesson 63 shows how to place it", 7 coins at 107.50), Lesson 62, Lesson 38 (a level is a band), Lesson 39 (the zone), Lesson 13 (a limit buy
  above the price trades at once; a waiting order stays until it fills or you cancel it; cancelling costs nothing), Lesson 21 (the Stop tab is Perpetual only; a stop sells a little below), Lesson 22 (a buy's Exits; a
  limit buy attaches its exits when it fills), Lessons 15, 17 and 28. No term of chapters 14 to 17 or 20 is taught or named.
- **Concepts:** none new (`market-order`, `limit-order` reused and linked once, on one card).
- **Pictures** (the UX role's decisions): four flat drawings, 320 x 160, guide corner free, tokens only, every caption inside its frame: `peekStyleOrder` (Pick the/order · Inside/the band · Cancel/rule · Write/it down),
  `orderMap` (four ways joined to their orders, a faint line to the Perpetual-only stop buy), `limitMiss` (a magnified strip with the gap enlarged) and `cancelRule` (five day boxes and a price line); `planThree` is
  reused from Lesson 22. Red appears only on the down candle of `limitMiss` (20 September closed under its open).
- **Delegated decisions** (category, role, answer, why): (1) Scenes from 31 August, see above; content role. (2) The multiple choice sits on a card, between the math and the stop card, as the draft orders them
  (`checks` stays empty, as Lessons 61 and 62); content role. (3) Card 7 ends "Fills and stops are daily-candle readings" in place of the draft's separate note, and card 10 ends "Both numbers are our examples" in place of
  "Cancelling is free (Lesson 13)", to hold 80 words; the free cancel is in Lesson 13 and card 11's Why; content role. (4) The 107.50 order's loss (2.00) is left out of card 7 for the same reason; content role. (5)
  The lesson count reads "Sixty-three lessons in eighteen chapters" with one clause added; content role. (6) No commit, push or PR from this build; workflow role.
- **Ids:** `lesson-style-to-order` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and `LESSON_FIRST_STEP`, and the SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`; the chapter 18 row in
  `learn/path.ts` and the landing walk. No migration.
- **The map and the pages:** chapter 18 now has Lessons 61 to 63 built and two locked "coming soon" titles. On the landing walk it reads "Chapter 18 · 3 of 5 done".
- **Percent:** a new built stop lowers the map's percent for everyone who had finished what was there.
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-22 — Lesson 64 "Traps before you buy"

Fourth and last lesson of chapter 18, "Choosing your entry" (outline notes 215, fact-checked text note 229, built from that text; the screens note 229 leaves unchanged come from note 222). Two traps at the door and one
habit. **Chasing** a big jump (in our count of 184 jumps of 8% or more, a close bought was no likelier to be higher ten days later than on any day, 44.0% against 48.4%, and the gap is small enough to be luck; two Solana jumps
of about 11% in 2026 ended 5.5% down and 23.7% up); a limit order that waits has its own cost (it filled on 143 of 184 jumps, and the 41 that never dipped mostly climbed); **small clocks** fire many more break signals
(75.4, 18.4 and 2.9 per 100 coin-days, hourly, 4-hour and daily) with a few more flip-backs; and **top-down** reading (the bigger clock first for the levels and swings, the smaller one for the entry), with a count that
tilted on one look (an hourly break already over the daily 20-day high flipped back 39.7% against 48.3%) and not on the other (the daily 50-day line, 48.1% and 47.2%): "a map, not a filter".

- **Lesson:** `lesson-entry-traps`, 11 min, 15 cards (the sneak peek, 10 teaching cards, 4 questions) plus the Your call (after card 15; 5 questions in all), the summary and the close (18 screens; no Try it screen), step base 60; first step 61. Hook (the two jumps, frozen side by side); the sneak peek; chasing (`chasing`); the other ending; **multiple choice** (what the size of a jump tells you: third); **We counted: jumps**; waiting has a cost too;
  **Do the math** (4 steps, real Solana); **Pick three of six**; small clocks, more signals; the map (`top-down`, Pulin's analogy, the one analogy); **match boxes** (clock to job, four pairs); **We counted: the
  bigger clock**; **Do the math** (4 steps, SunCoin); **drag and drop** (a top-down read, 5 steps); **Your call** (a five-minute break: second); summary ("Next up: the checkpoint, “Checkpoint: choosing your entry”") and
  the close. `checks` stays empty. Every card at most 80 words (test-held), at most one term a card, math labels at most 24 characters, one operation a step, no worried mood, no "guaranteed", no three-digit percent,
  "bigger clock" everywhere and never "bigger picture" (Lessons 18 and 28 use that for the market and the news).
- **Practice:** none. **Practice tour pending:** `read-candle-clocks` (pick 1h, then 1d, hover the newest candle); the close's note ("open its 1d chart, then its 1h chart") stands in. No `practice-buy` card here.
- **Chart scenes** (Bybit spot daily candles; no new chart code): Solana 6 February to 7 March 2026 (30 bars) and 2 to 29 August 2026 (28 bars), the pair `beside` (the same coin twice, so each caption carries its end
  day: "Solana, to 7 Mar", "Solana, to 29 Aug"). The hook freezes both on the jump (`freezeAt` 25 February and 19 August); the Chasing, Other ending and Math cards play one pane on, with arrows; the waiting card draws a
  limit line in each pane (85.42 filled on 26 February, 82.83 never reached). Fallbacks: `twoCharts` for the pairs, `chartRecord` for the single charts. **Conflict resolved:** the outline's "two panes on card 1 with
  two limit lines" is on card 7 only; card 1 has no line.
- **Figures** (note 229, recomputed 2026-12-22 by the l64v2 scripts from the Bybit spot daily, 4-hour and hourly candles for Bitcoin, Solana and LINK, closed periods to 20 Dec 2026, and every one reproduced): SOL 25
  February O 78.98 H 92.15 L 78.73 C 88.06 (+11.50% on 78.98); 26 February low 84.32; 28 February low 77.09 (12.46% under 88.06); 7 March close 83.22 (5.50% under); 83.22 − 88.06 = −4.84, ÷ 88.06 = −0.0550;
  limit 88.06 × 0.97 = 85.42, 83.22 − 85.42 = −2.20, ÷ 85.42 = −0.0258; 19 August close 85.39 (+10.82% on 77.05); lows 20 to 24 August never under 84.02, limit 82.83; 29 August close 105.60 (+23.67%). Jumps (a close 8%
  or more over the day before; bought at that close; the close ten days later): 184 (Bitcoin 21, Solana 86, LINK 77), higher 81 (44.0%); any day 2,706 of 5,588 (48.4%); 5%: 225 of 475 (47.4%); 10%: 44 of 98 (44.9%).
  A limit 3% under, open 5 days: 143 of 184 filled (77.7%); never dipped 41, 30 closed higher (73.2%). Clocks (the 20 candles before; a close back at or under within 3 candles): 4,373, 1,064 and 171 signals in about
  5,800 coin-days each, 1,497 of 3,130 (47.8%), 354 of 788 (44.9%) and 51 of 127 (40.2%) flipped back; 75.4 ÷ 2.9 = 26 times. Bigger clock: 3,092 hourly breaks; already over the daily 20-day high 131 of 330 (39.7%);
  more than 3% under it 1,109 of 2,296 (48.3%); by coin Bitcoin 36.8% against 46.4%, Solana 34.5% against 47.8%, LINK 50.6% against 50.4% (no gap); the daily 50-day average over 700 of 1,454 (48.1%), under 747 of
  1,581 (47.2%). SunCoin (made up): 104.00 − 100.00 = 4.00, 104.00 − 103.00 = 1.00, 20.00 ÷ 4.00 = 5, 20.00 ÷ 1.00 = 20; fees at 0.1% each way, 2,080 × 0.1% + 2,060 × 0.1% = 4.14 and 520 × 0.1% + 500 × 0.1% =
  1.02. The data runs to 20 December, one day behind the date of the build. No cause is named for any move. A "fill" is a daily-candle reading (the live engine fills a resting limit when the last price reaches it).
  `lessons.test.ts` holds the sums and the scenes.
- **Honest reading, said on the cards:** no count is a rule. Chasing: "no better a day to buy than any other, and the gap is small enough to be luck" (the 4.4-point gap against a standard error of about 3.7). Waiting:
  "avoids the chase and misses some climbs"; the 41 never-dipped are a selection effect, as Lesson 61's never-filled. Clocks: "a tilt, not a law". The bigger clock: the 8.6-point gap held on Bitcoin and Solana, not on
  LINK, and not in every year (it reverses in 2022), so "luck is a fair reading" was removed from the draft (fact check C1) and the card says "a map, not a filter".
- **Callbacks checked against the built lessons:** Lesson 13 (chasing is "paying more than the price you chose, usually because of a feeling"; a limit order waits), Lesson 15 (hindsight), Lesson 17 (size is the loss
  accepted over the stop distance), Lesson 18 ("worried they will miss out"), Lessons 26 and 30 (the clock; the time menu), Lessons 28 and 32 (the price that proves you wrong), Lessons 31, 37 and 38 (swings, levels, zones),
  Lesson 39 (a close back under the top within three days is the flip-back test), Lesson 49 (the moving average; the 50-day line is drawn in Lesson 50, so the card says "the daily 50-day line (Lesson 49)"), Lesson
  61 ("a price that never returns was rising", the entry trigger). No term of chapters 14 to 17 is named beyond those, and `whipsaw` is not used.
- **Concepts:** `chasing` (the word first appears in Lesson 13's Why; this entry owns the concept and keeps that sentence's meaning) and `top-down`, both free, each linked once (cards 3 and 11).
- **Pictures** (the UX role's decisions): five flat drawings, 320 x 160, guide corner free, tokens only, every caption inside its frame: `peekEntryTraps` (Chasing/a jump · Small/clocks · Bigger/clock · Check/the map),
  `countBarsJumps` (three bars under a dashed "any day" line), `clockFlips` (three rows: signals per 100 days and the share that flipped back; drawn from counts because lesson charts load daily candles only),
  `topDownMap` (a made-up daily chart with a zone and a swing low, and a small hourly window with the entry) and `countBarsMap` (two bars, 39.7 and 48.3). The draft reused `countBars` for the jumps and `topDownMap` for
  card 13; both got their own drawing (as Lessons 61 and 62's count cards did) because the fixed `countBars` and the map would not carry those numbers. Green and red appear only on the map's candles.
- **Delegated decisions** (category, role, answer, why): (1) The count cards get their own drawings, see above; UX role. (2) Card 13 says "50-day line (Lesson 49)", as the draft (note 339 F5: Lessons 49 and 50 call it a line); content role. (3) The `chartRecord` fallback for the single charts, `twoCharts` for the pairs; UX role. (4) Math answers use "≈" on the two
  division steps (−0.055, −0.026 are rounded), as Lesson 61 does; content role. (5) The lesson count reads "Sixty-four lessons in eighteen chapters" with one clause added; content role. (6) No commit, push or PR from
  this build; workflow role.
- **Ids:** `lesson-entry-traps` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and `LESSON_FIRST_STEP`, and the SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`; the chapter 18 row in
  `learn/path.ts` and the landing walk. No migration.
- **The map and the pages:** chapter 18 now has Lessons 61 to 64 built and one locked "coming soon" title (the checkpoint). On the landing walk it reads "Chapter 18 · 4 of 5 done".
- **Percent:** a new built stop lowers the map's percent for everyone who had finished what was there.
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-22 — Lesson 65 "Room behind the stop" (chapter 19, "Choosing your exit", opened)

First lesson of chapter 19 (outline notes 236, fact-checked text note 245, built from that text). A **stop buffer** is the room between the level your idea depends on and your stop, sized by the coin's usual swing
(Lesson 24's average range): a stop exactly on the level is easy for an ordinary day to reach (Zoe's Solana stop at 159.80 fired on an 11 July 2025 low of 159.55, 0.41 under the old high), more room means fewer coins for the
same loss you accept (Lesson 17), and in our count **no room was clearly best**. Chapter 19 is a new chapter built lesson by lesson: Lesson 65 is on the path, Lessons 66 and 67 and the checkpoint show as "coming soon" titles.

- **Chapter:** `ch19`, "Choosing your exit", band colour `purple` (the cycle green, amber, purple: chapter 18 amber), no new `ChapterTone`; `learn/path.ts` holds `lesson-stop-room` as its one node and three `soon` titles (Four ways out, Moving the stop up, Checkpoint: choosing your exit); the landing walk (`lib/pathWalk.ts`) has the same nineteenth card (it is not ticked: a stop is still to write). The lesson-count answer reads "Sixty-five lessons in nineteen chapters" and ends with "and why a stop needs room past its level".
- **Lesson:** `lesson-stop-room`, 10 min, 13 cards (the hook, the sneak peek, 7 teaching cards in all, 5 question cards) plus the Your call (after card 13; 6 questions in all), the summary and the close (16 screens; no Try it screen), step base 60; first step 61. Hook (Zoe's stop at 159.80, frozen on 11 July 2025); the sneak peek; **room past the level** (`stop-buffer`, Berwyn's analogy, the one analogy); **multiple choice** (which stop fits, SunCoin: second); the same wick with room; **Do the math** (6 steps, real Solana, a made-up 20.00 loss: 1.66 coins with room, 4.58 on the old high); a second Solana break (frozen 13 August 2025, three stops); **multiple choice on the chart** (which stop is still standing: third, the chart plays on after the answer); **We counted: stop room**; **multiple choice** (what can you say: first); where the room comes from (a callback card); **Pick three of six**; **drag and drop** (set the stop, 5 steps); **Your call** (a friend says "stop on the level": third, stop 76.00 and 3 coins); summary ("Next up: Lesson 66, “Four ways out”") and the close. `checks` stays empty. Every card at most 80 words (test-held), at most one term a card, math labels at most 24 characters, one operation a step, no worried mood, no "guaranteed", no three-digit percent.
- **Data (Bybit spot daily candles, UTC, recomputed 2026-12-22):** SOL old high 159.96 (30 June 2025), 10 July close 164.33, 11 July low 159.55, 14 ranges ending 10 July add to 107.79 (average 7.70), stop one range under 152.26, lowest low 11 to 20 July 157.24, 21 July close 195.70 (+19.1%); old high 195.28 (28 July), 13 August close 201.52, average range 10.44, stops 195.28, 184.84 and 174.39, lows 186.54 (14 August) and 183.32 (15 August), lowest low 14 to 23 August 175.70, 23 August close 204.15. **The count** (Bitcoin, Solana, LINK from 2021 to 20 December 2026, rerun from fresh candles: 172 breaks, 125 entries): a stop at the old high minus 0, 0.5, 1 and 2 average ranges, read for 10 days on daily lows, filled at its price (a best case; a gap fills at the open), touched on **93, 76, 55 and 32** of 125 (74%, 61%, 44%, 26%); 36 of the 93 on the level ended day 10 above the buy; mean result +2.16%, +1.82%, +2.01% and +1.53% (standard errors 0.82 to 1.03: **no clear winner, said on the cards**); any day, a stop 1.7% under the close was touched in 86.0% of 10-day windows (4,807 of 5,588). Before fees, overlapping days, three coins: a tilt, not a rule. The draft's "the coins mostly rose" is false for two of three coins (Solana and LINK fell over the data) and is not used.
- **Scenes:** two single-pane Solana charts (July from 24 June, 31 bars; August from 28 July, 31 bars), so a card never shows the other pane's later candles; `levels` hold the stop lines. **New pictures (3):** `peekStopRoom`, `stopRoom` (also the fallback of both scenes), `countBarsRoom` (four bars, in place of the draft's reused `countBars`, whose numbers are Lesson 34's). The draft's reused `stopNoise` on the callback card is left out (its numbers are Lesson 24's StormCoin); that card has no picture. One new term: `stop-buffer`.
- **Checked against the built lessons:** Zoe "from Lesson 16" (Lesson 32 says the same); Lesson 17 (size = loss ÷ distance; a wider stop, a smaller size); Lesson 21 (a stop wakes on a touch and sells at the bid, usually near; on Spot "those coins are locked"; the Exits section of the buy form); Lesson 24 (average range = the last 14 daily ranges added and divided by 14; "too tight: a stop inside the usual swing"); Lesson 32 ("leave a little room"); Lesson 39 (the stop just back inside the zone); Lesson 60 (ATR "is not in the app": the card says so); **Lesson 61's return entry has a stop 2.00 away, under half a usual day, "too tight"** (the draft's "stops about 0.28 under the level" was from a note, not the built text, so card 11 now says that). The engine says the same about the pair and the lock (`engine/spot.ts`: a spot take-profit and stop-loss share one lock on the bought coins; they trigger on the last price and sell at the bid). The Horizontal Line clause of the draft is left out (its use on a phone inside the lesson sheet is unverified).
- **Practice tour pending:** `practice-stop-with-room` (a spot buy, open the Exits, write a stop under a level); none of the three tours in `tours.ts` places a stop, so the close's note stands in and the lesson has no practice card.
- **Ids:** `lesson-stop-room` in the client's `LESSON_IDS`, the server's `LEARN_ITEM_IDS`, `LEARN_LESSON_IDS` and `LESSON_FIRST_STEP`, and the SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS` (61). No migration. Rollback: as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-22 — Lesson 66 "Four ways out" (chapter 19)

Second lesson of chapter 19 (outline notes 236, fact-checked text note 246, built from that text). An **exit trigger** is the one event your plan waits for before selling, written before you buy (the twin of Lesson 61's entry trigger); there are **four ways out**: a stop and a target (orders: the exchange sells when the price reaches one) and a sign (a close back under the old high) and a clock (a **time stop**, day 10) (you sell by hand). On Spot a waiting stop and target lock the coins, so a hand sale on a sign or clock needs both cancelled first (Lesson 22; the engine, `engine/spot.ts`, refuses a sell over the free coins). In our count **no way out was clearly ahead**; they differed in the worst trade and in how often a trade ended up.

- **Chapter:** `ch19` now holds `lesson-stop-room` and `lesson-exit-plan` and two `soon` titles (Moving the stop up, Checkpoint: choosing your exit); the landing walk (`lib/pathWalk.ts`) has the same two stops. The lesson-count answer reads "Sixty-six lessons in nineteen chapters" and ends with "and the four ways out of a trade and who sells for each".
- **Lesson:** `lesson-exit-plan`, 11 min, 15 cards (the hook, the sneak peek, 8 more teaching cards, 5 question cards: **multiple choice** (an exit trigger: third), **match boxes** (way and seller, 4 pairs), **multiple choice** (what can you say: first), **pick three of six**, **drag and drop** (the exit note, 5 steps)) plus the Your call (6 questions in all) (the sign has fired and a friend says wait: second), the summary and the close (18 screens in all; no Try it screen), step base 60; first step 61. Two terms: `exit-trigger` and `time-stop`, one a card, Berwyn's fire-exit analogy the one analogy; **Do the math** (6 steps, real Solana 13 to 23 January 2026: −3.10, −5.82, −18.09, as shares −0.021, −0.040, −0.124). `checks` stays empty. Every card at most 80 words (test-held), math labels at most 24 characters, one operation a step, no worried mood, no "guaranteed", no three-digit percent.
- **Data (Bybit spot daily candles, UTC, recomputed 2026-12-22):** BTC old high 95,781.74 (25 April 2025, the highest high of the 20 days before 1 May), 1 May close 96,477.30, 3 May close 95,855.90 (still over by 74.16), 4 May close 94,273.20 (first close under; −2.28%), stop 92,618.21 and target 104,195.48 (96,477.30 × 0.96 and × 1.08), lowest low 2 to 7 May 93,389.70, 8 May high 104,222.00 (+8.0%, +7,718.18 a coin). SOL 6 January 2026 high 143.46 (the 12 January wick to 144.38 closed at 139.21, so the cards say "the 6 January high"), 13 January close 145.52, 15 January close 142.42 (the sign), 4% stop 139.70 (touched 18 January, low 137.77), 23 January (day 10) close 127.43. **The count** (Bitcoin, Solana, LINK to 20 December 2026, rerun: 172 breaks, 125 entries at the first close over the old high within 3 days: 53, 33, 39), held up to 10 days, stop 4% under and target 8% over read on daily lows and highs (stop first on a day with both; a stop fills at its price, a best case): stop and target +0.6458% (SE 0.50), with the sign +0.3419% (0.46), stop only +1.2865% (0.81), clock only +1.7207% (1.09); worst −4.0, −4.0, −4.0, −33.5; wins 41.6%, 32.8%, 33.6%, 52.0%; the sign fired on 32 and 15 closed higher on day 10 than its close; the clock had 19 trades lose more than 10%. Paired gaps between the ways are 0.3 to 1.4 points, none above 1.6 standard errors. **Draft correction:** the draft said "+0.7% a trade" for the stop and target; 0.6458 rounds to **+0.6%**, so the card says +0.6% and the bar +0.65.
- **Scenes:** Bitcoin (15 April to 15 May 2025, 31 bars; frozen on 4 May for the hook and the sign card, played on to 15 May for "The other side" with the stop and target lines) and Solana (29 December 2025 to 28 January 2026, 31 bars), all single-pane; the fallback of every scene is `exitFour`. Same Bitcoin weeks as Lessons 45 and 54 with other markers and another story.
- **New pictures (4):** `peekExitPlan`, `exitFour` (one buy, four ways out, who sells), `exitPairPlain` (a stop and a target with no prices, in place of Lesson 22's `exitPair`, whose 88.00, 76.00 and 2.5 SunCoin the card does not mention) and `countBarsExits` (four bars with each worst trade, a new drawing, not Lesson 34's `countBars`).
- **Checked against the built lessons:** Lesson 13 (market order), 15 (hindsight), 17 (size from the stop), 18 (fear and greed), 21 ("until the last price reaches a level you pick"; "It limits a loss. It does not remove one"; a stop sells at the live bid), 22 (a pair: one cancels the other; "you cannot sell them by hand until the pair fires or you cancel both orders"), 28 (the plan), 32 ("the price that proves you wrong"), 34 ("a clue, not a promise"), 35 (bearish engulfing), 39 (a close back under the top within three days is a false breakout: the card says "a close back under the old level marked a false breakout", not the draft's "the warning"), 40, 45, 54 (extension, selling in pieces), 55 and 56 (the Indicators menu has Momentum and MACD; **RSI is not in the app**), 61 (the entry trigger wording) and 62 ("closes only": the count card says so). Not in the app: RSI, a time stop order, a trailing stop, a close-based order.
- **Practice tour pending:** `practice-exit-pair` (a spot buy, then take profit and stop loss from the Assets row); none of the three tours in `tours.ts` places one, so the lesson has no practice card.
- **Ids:** `lesson-exit-plan` in the client's `LESSON_IDS`, the server's `LEARN_ITEM_IDS`, `LEARN_LESSON_IDS` and `LESSON_FIRST_STEP`, and the SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS` (61). No migration. Rollback: as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-22 — Lesson 67 "Moving the stop up" (chapter 19)

Third lesson of chapter 19 (outline notes 236, fact-checked text note 247, built from that text). A **trailing stop** is a stop raised to each new swing low as the price climbs, never lowered; **in this app you raise it by hand** (no trailing order exists: not in the engine, not in the Stop tab). A stop at your entry price is not free (both fees can still come out; Lesson 26's break-even, about 0.2% on spot). In our count **no way to exit was clearly ahead and five big runs carried every average**.

- **Chapter:** `ch19` now holds `lesson-stop-room`, `lesson-exit-plan` and `lesson-trailing-stop` and one `soon` title (Checkpoint: choosing your exit); the landing walk has the same three stops. The lesson-count answer reads "Sixty-seven lessons in nineteen chapters" and ends with "and how a stop is raised under each new swing low, and what a stop at your entry price costs".
- **Lesson:** `lesson-trailing-stop`, 12 min, 16 cards (hook, sneak peek, 8 more teaching cards, 5 question cards: **multiple choice** x3 (which way: third; what can you say: first; what carried it: fourth), **drag and drop** (a trailing routine, 5 steps), **pick three of six**) plus the Your call (6 questions in all; lower it for room: second), the summary and the close (19 screens; no Try it screen), step base 60; first step 61. One term, `trailing-stop`, Berwyn's ratchet the one analogy; two **Do the math** cards (4 steps, real Bitcoin: 6,511.00, 0.059, 7,160.10, 0.058; 6 steps, made-up SunCoin: 0.50, 500.00, 0.00, 0.50, 1.00, -1.00). `checks` stays empty. Every card at most 80 words (test-held), math labels at most 24 characters, one operation a step, no worried mood, no "guaranteed", no three-digit percent.
- **Data (Bybit spot daily candles, UTC, to 20 December 2026, recomputed 2026-12-22 with the draft's scripts from fresh candle files):** every figure of the draft held: BTC buy 3 July 2025 109,589.10, stop 105,205.54, 14 July high 123,260.20 (+12.5%), swing lows 107,434.30 / 115,735.50 / 116,100.10 (known 10 / 17 / 24 July), sold 25 July at 116,100.10 (+5.94%, 5.81% under the high), plain stop held to 2 August (112,568.50, +2.72%); LINK 14.249, 13.679, 17.156, out 30 July +20.40%, plain stop 19.895 on 8 August +39.62%. **The count** (125 buys: BTC 53, SOL 33, LINK 39; 30 days; 4% stop; daily lows): stop only +3.45% / 23%, swing low +2.21% / 28%, 10-day low +2.68% / 27%, to entry +3.31% / 19%, stop and 8% target +0.70% / 39%; without the top five runs +0.75, +0.37, +0.46, +1.14, +0.40; any day (5,525 buys) +1.08, +0.82, +0.99, +1.07, -0.06; of 53 buys that closed 4% up first, plain +13.56% (median +3.72), to entry +13.25% (median 0.00); 29 stopped at the entry, 11 closed above the buy at day 30, **a plain stop was hit on 23 of the 29** (re-run: the draft's "extra run" figure held).
- **Draft corrections made at the build:** (1) the draft said "Lesson 25's break-even"; the concept is Lesson 26's (`lesson-trading-speeds`), so cards 12 and 13 say Lesson 26. (2) The count card's caption "three coins that mostly rose" is false (Solana and LINK ended under their first close; Lesson 65's entry says the same) and is dropped: "125 buys, three coins, 30 days". (3) Card 12 says "closed 4% up before any stop" and "Some move the stop..." to fit 80 words. (4) Card 5's BTC chart shows three stop lines (first stop, 107,434.30, 116,100.10), not four: 115,735.50 and 116,100.10 are 0.3% apart and their labels would overlap; the 115,735.50 raise is a marker. (5) Card 7 says price "fell through" 17.156 and "a best case" (the practice market sells a woken stop at the bid, Lesson 21).
- **Scenes:** `BTC_TRAIL_2025` (28 June to 2 August 2025, 36 bars, frozen on 14 July for the hook), `LINK_TRAIL_2025` (9 July to 8 August, 31 bars, Bitcoin beside it); fallback `ratchetStop`. Bitcoin 14 July is the wick of Lessons 37 and 38.
- **New pictures (7):** `peekTrailStop`, `ratchetStop` (no prices: the card has none), `countBarsTrail` and `countBarsRuns` (new drawings, not Lesson 34's `countBars`), `countBarsEntry`, `entryStop` (SunCoin 100.00, fees, -1.00: the math card's numbers) and `moveStop` (in place of `planThree`, whose 80.00 / 88.00 / 76.00 the card does not mention).
- **Checked against the built lessons:** 15 (hindsight), 17 (a wider stop at the same size raises the loss), 21 (the Assets-list TP/SL button, a woken stop sells at the bid, "often a little below"), 22 (cancel both orders to free the coins), 26 (break-even), 28 (the plan), 31 (a swing low is known two days late), 65 (the buffer). Code: a spot TP / SL leg is placed or cancelled, never edited (`lib/tradeLines.ts`, `engine/spot.ts`); a perpetual SL line drags (`tradeLines.ts`) and the position panel has Enable stop loss and a Confirm button (`PositionEditPanel.tsx`). Not in the app: a trailing stop order, RSI, Bollinger Bands, ATR. A 0.5% pad on the swing rule gave +2.49% against +2.21% (not on a card; the 25 July low is 1.2% under 116,100.10, so a pad would not have saved the Bitcoin trade).
- **Practice tour pending:** `practice-raise-stop` (a spot buy, place TP/SL from Assets, cancel both, place a higher stop); none of the tours in `tours.ts` places a stop, so the close's note stands in. Open: phone use of the Orders-tab cancel is unverified.
- **Ids:** `lesson-trailing-stop` in the client's `LESSON_IDS`, the server's `LEARN_ITEM_IDS`, `LEARN_LESSON_IDS` and `LESSON_FIRST_STEP`, and the SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS` (61). No migration. Rollback: as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-22 — Chapter 19 review pass: notes 341 (second fact check) and 342 (lesson review), Lessons 65 to 67

Strings only; no screen moved, so every screen number, `stepBase` and total is unchanged (no card added or cut; the cards stay at 80 words or fewer).

- **Fact check (341), all five applied:** Lesson 67 card 1 "Say her stop still sat where she first put it" (the stop is raised on 10 July, before 14 July); Lesson 67 cards 5 and 7 say each stop sits exactly on the low to keep the sums plain, and that Lesson 65 leaves room; Lesson 66's count card says "172, a little more than Lesson 62's 167" and "124" for Lesson 62's closes; Lesson 65's "Which stop is still standing?" Why now says more room means fewer coins for the same loss; Lesson 66's order stem says the stop comes first, because it sets where the idea fails and the size.
- **Review (342) applied without moving screens:** Lesson 65 (the average range explained on card 3, "was reached" for "woke", the door analogy, "How much room is enough?", "Tap or hover", "the app does not add them for you", a SunCoin fallback in the note prompt); Lesson 66 (a plain 4% stop in the hook, the exit trigger glossed, the stop written first on the stop and target card, a sign defined, "a stop starts when the price touches it", "hold your coins", a closing line that neither exit was wrong); Lesson 67 (the swing low and the ratchet in plain words, "at best" for "a best case", "the typical trade, the middle one of 125", the fee sentence, "TP/SL (take profit and stop loss)", the idioms, a Bitcoin fallback in the note prompt).
- **Not applied (would move screens or need new content):** 7 (a stop-move practice: **practice tour pending**, `practice-raise-stop`), 8 and 20 (split the count cards), 10 (cut "Other signs people use"), 13, 22 (reorder or cut), 9's measured-move pointers kept out of the card but not replaced by a new one.
- **Tests:** `lessons.test.ts` (the count card regex) and `CheckpointSheet.test.tsx` (the TP/SL wording).

### 2026-12-22 — Chapter 18 review pass: notes 339 (second fact check) and 340 (lesson review), Lessons 61 to 64 and the checkpoint

Applied before the PR; unreleased lessons, so wording moved freely, but **no card was added, removed or moved** (screen counts and step ids stay: 16, 17, 16 and 18 screens). Every card is still at most 80 words (a test counts them).

- **Fact check 339, all seven (string changes only; no answer, figure or sum changed):** F1 the 167 are "pushes above a 20-day high" (a wick counts) in Lesson 62's count card, its art (`countBarsEarly`: "average 10-day return a push, in %", "167 pushes"), its Your call Why and the checkpoint's Question 5 (Lesson 39 owns "break", a close beyond the zone); F2 Lesson 61's count says "+1.1% a confirmed break" and its bar chart "10-day return a confirmed break, in %" (124 confirmed, no fill counts as zero; Lesson 62's +1.4% divides by all 167); F3 the fee option reads "A higher fee rate, because she traded later" and the tile "It charges a higher fee rate" (the rate is the same 0.1%); F4 "buying at 104.00 and selling at the stop" after 4.14 and 1.02; F5 "50-day line"; F6 the floor pair reads "a zone that held it up before" and Question 2's Why "buys near a zone that held price up before, with no close beyond it first"; F7 "that day or within 3 days".
- **Review 340 applied (no screen moved):** 1 the closer stop is consistent (Lesson 61's math answer and recap say an ordinary day can reach 2.00; Lesson 62's answer says it is reached sooner; Lesson 63's note names its 2.00 stop as tight, as Lesson 61 said); 2 "money needed" clauses (7 coins cost 752.50; 0.093 BTC about 6,600 USDT; 20 coins cost 2,080.00); 3 Lesson 61's count card loses a clause; 4 its Why no longer says "no clear winner" (the return earned less than buying at the close in our count: one sample, not a rule; **the 0.7-point gap is not "inside the noise"**, the paired spread is 0.28, so the review's suggested wording was not used); 5 Lesson 62's Solana cards open "Same idea on another break, with Zoe on Solana" and the Bitcoin pair "Back to Bitcoin"; 7 "the highest second price you accept: here 104.00" on the sum card; 8 the fee clause moved to the order quiz's Why and "Lesson 54's mirror" is cut; 9 the 43 and the 39 moved to the pick's Why; 10 "Zoe's order on card 7 filled 18 days late" (the close-under sentence cut); 11 Lesson 63's order Why trimmed (the cancel line step reads "once the order is sized"); 12 Lesson 61 Way 1 has one stop, Way 3 "a second order at the same price filled on 30 July", Way 4 "Hindsight (Lesson 15) shows a stop can fill worse"; 13 the practice card says the stop and cancel lines wait for the next real order; 14 "a later chapter gives it a name" cut; 15 the title is "From a way to an order"; 16 and 17 Way 2 no longer tells the miss early (the trigger is "the price back near 107.37", the order a limit at 107.50) and Way 3's order is "100.10 under" the top; 18 Lesson 64's small-clocks card gives one result per clock (hourly and daily), names the flip-back where it is first met and says "signalled", and the bigger-clock card leads with "fewer flipped back"; 19 "A break you wrote down first (Lesson 61) is a plan, not a chase"; 20 "our recipe is the rule we tested" and the overlap said once; 21 hedged ("usually") wrong options, a real belief for the invented one, shorter right answers; 23 idioms (rests, wakes on a touch, a hair, greed whispers, fired) and the title "Traps before you buy"; 24 each close's note has a fallback; 25 Perpetual and Exits glossed; 26 the miss card points to the next card; 27 the waiting buyer's stop named, the 76 split (39 and 37), and the filled side of the limit count added.
- **One new count** (script, note 339's data): of the 143 jumps whose limit filled, 66 closed above the limit ten days later (46.2%); the card says so.
- **Not applied:** 6 (a swap of Lesson 62's cards 5 and 6) and 22 (leave); a limit-and-cancel practice tour (the owner's call; only `practice-buy` exists). Chapter 17's 48.5% and this chapter's 48.4% "higher ten days later" baselines were not reconciled here.
  - **Pictures and scenes checked** (every new picture and chart scene of Lessons 61 to 64 at 390 x 844, most at 1280 x 800; method of note 144b): fixed the Lesson 61 count caption striking the +1.8 label (shorter bars), the Lesson 62 "other side" scene (the 5 March close and the 6 March low overlapped: the 4 March close is no longer labelled there), the Lesson 63 "It kept waiting" scene (Order fills and Stop fires overlapped: the stop label sits above), the `limitMiss` gap caption struck by its dashed line (now "gap 0.05"), the Lesson 64 August limit label clipped in the half chart ("Never filled") and the `clockFlips` bottom caption touching its frame.

### 2026-12-22 — Chapter 18's checkpoint "Checkpoint: choosing your entry"

`checkpoint-ch18`: ten multiple-choice questions across Lessons 61 to 64 (3, 3, 2 and 2), pass at eight, question-set **version 1**, no context blocks, four options each,
no right-answer position over three (0 x3, 1 x2, 2 x2, 3 x3; order 1 3 0 2 0 2 3 1 3 0). Text from note 231, built in the shape of chapter 17's checkpoint. No question has a chart: every number is made up or
a count the lessons already print.

- **Questions** (`learn/checkpoints.ts`): which line is an entry trigger (a price), which way of getting in a limit buy at an old ceiling is (the return), where the stop of a hammer entry sits (just under its low) (61);
  the size after waiting (loss 16.00, stop 70.00, buy 78.00: 2 coins), the 167-push count (about the same), the average cost of 5 at 40.00 and 15 at 44.00 (43.00) (62); how to buy only if a Spot price rises to a level
  (watch, then a market buy: Spot has no Stop tab), where a resting limit buy stands when the day's low stops 0.04 short (waiting) (63); the 184 jumps of 8% or more (not more often higher), what a daily ceiling 1.5% above an hourly break adds (a map) (64).
- **Checked against the built lessons:** Lesson 61's trigger, return, floor and turn, and the hammer stop just under its low (Lesson 34); Lesson 62's 167 pushes, +1.5% and +1.4%, 43 never closed above, 39 stopped, 50 of the 124 (and the size rule of Lesson 17);
  Lesson 63's "Spot has a Market tab and a Limit tab, and no Stop tab", the stop buy on Perpetual only (Lesson 21), a waiting order's money stays reserved (Lesson 13); Lesson 64's 184 jumps, 81 (44.0%), 48.4%, 47.4% and 44.9%, and "the daily chart is a map".
  **Changed from the note:** the ids of Lessons 63 and 64 are the built ones (`lesson-style-to-order`, `lesson-entry-traps`); Question 2's option reads "Buying the break" (Lesson 61's word, not "breakout"); Question 4 adds "before fees" to the stem;
  Question 6's stem reads "SunCoin is made up." first; the Whys of Questions 5, 8, 9 and 10 are trimmed (no "Our recipe, overlapping days", no daily-candle reading) and every Why is at most 80 words (a test counts them). **Trims:** the right options of Questions 9 and 10 are shortened.
  No question repeats a lesson quiz (the test passes). No three-digit percent anywhere. A test checks the sums and counts against the lessons' text.
- **Ids:** `checkpoint-ch18` in the client's `CHECKPOINT_IDS`, the map, the landing walk, the server's `LEARN_ITEM_IDS`, `LEARN_CHECKPOINT_IDS` and `CHECKPOINT_VERSION`,
  and the SDK's `LEARN_ITEM_IDS` and `CHECKPOINT_VERSIONS`. No migration.
- **The map and the pages:** the checkpoint closes chapter 18 and no stop is "coming soon"; the walk's eighteenth card reads "Chapter 18 · 5 of 5 done" and is ticked (all eighteen cards carry the check). It is the last chapter, so passing it says "More chapters are on the way". The lesson count is unchanged ("Sixty-four lessons in eighteen chapters").
- **Delegated decisions** (category, role, answer, why): (1) The id corrections, trims and text changes above; content role. (2) Version 1, as the other chapters; code role. (3) No new chart field: no chart; code role. (4) No commit, push or PR from this build; workflow role.
- **Percent:** unchanged for a learner with the lessons done (the checkpoint is a counted stop that was already a "coming soon" title).
- **Rollback:** the web app alone may be rolled back. The API alone may not: an older API refuses the new checkpoint's pass (400), which the app keeps on the device and sends again once the API is back.

### 2026-12-22 — Chapter 19's checkpoint "Checkpoint: choosing your exit"

`checkpoint-ch19`: ten multiple-choice questions across Lessons 65 to 67 (3, 3 and 4), pass at eight, question-set **version 1**, no context blocks, four options each,
no right-answer position over three (0 x3, 1 x2, 2 x3, 3 x2; order 2 0 3 1 2 0 3 1 2 0). Text from note 252, built in the shape of chapter 18's checkpoint. No question has a chart: every number is made up or
a count the lessons already print.

- **Questions** (`learn/checkpoints.ts`): why a buffer sits between a level and a stop, the stop one average range under 60.00 with a range of 4.00 (56.00), the size for a 30.00 loss with a 6.00 distance (5 coins) (65);
  which line is an exit trigger (day 10), what to do on day 10 with a stop and target waiting (cancel both, then sell by hand), what a best average with the worst single trade shows (a good average can hide one very bad trade) (66);
  what a trailing stop is in this app (raised by hand under new swing lows, never lowered), how to raise a stop on held Spot coins (cancel both waiting sells, then place new exits from Assets), what a stop at the entry price still costs (about both fees), what happens to the averages without the five biggest runs (all fall, no way clearly out) (67).
- **Checked against the built lessons:** Lesson 65's buffer, the 26 in 100 for two ranges under, and fewer coins for the same loss (Lesson 17); Lesson 66's trigger ("a price, a close or a day"), the clock sold by hand after cancelling waiting exits (Lesson 22), +1.7% best average and -33.5% worst trade against -4.0% with a stop;
  Lesson 67's "raised under each new swing low and never lowered", "no trailing order", Spot: cancel both waiting sells in the Orders tab then TP/SL in Assets, the Stop tab being Perpetual only, five runs of 54% to 97% and +0.4% to +1.1% without them.
  **Changed from the note:** the break-even reference in Question 9's Why is Lesson 26 (the built Lesson 67 says Lesson 26 owns it, not 25); the right options of Questions 5 and 8 and several wrong options are shortened (the right option is never the longest of its four); stems of Questions 5 and 6 are trimmed; every Why is at most 80 words (a test counts them).
  No question repeats a lesson quiz (the test passes). No three-digit percent anywhere. A test checks the sums and counts against the lessons' text.
- **Ids:** `checkpoint-ch19` in the client's `CHECKPOINT_IDS`, the map, the landing walk, the server's `LEARN_ITEM_IDS`, `LEARN_CHECKPOINT_IDS` and `CHECKPOINT_VERSION`,
  and the SDK's `LEARN_ITEM_IDS` and `CHECKPOINT_VERSIONS`. No migration.
- **The map and the pages:** the checkpoint closes chapter 19 and no stop is "coming soon"; the walk's nineteenth card reads "Chapter 19 · 4 of 4 done" and is ticked (all nineteen cards carry the check). It is the last chapter, so passing it says "More chapters are on the way". The lesson count is unchanged ("Sixty-seven lessons in nineteen chapters").
- **Delegated decisions** (category, role, answer, why): (1) The reference fix and trims above; content role. (2) Version 1, as the other chapters; code role. (3) No new chart field: no chart; code role. (4) No commit, push or PR from this build; workflow role.
- **Percent:** unchanged for a learner with the lessons done (the checkpoint was already a "coming soon" title).
- **Rollback:** the web app alone may be rolled back. The API alone may not: an older API refuses the new checkpoint's pass (400), which the app keeps on the device and sends again once the API is back.

## 🎓 Guided learning path — progress tracker

The one place to see what is done, pending and not yet built. **Update it in the same change** whenever a lesson,
stop or checkpoint moves a stage. Last updated 2026-12-22 (chapter 19's checkpoint built): chapters 3 to 8 (Lessons 10 to 28) released to production 2026-12-19 (release #365); picture and funnel fixes merged to `develop` 2026-12-21 (#366, #367), unreleased. Chapters 9 to 12 (Lessons 29 to 44) released to production 2026-12-22 (release #373, with the `mysql2` and `parse5` advisory floors); chapter 13 is merged to `develop` (#374) and chapters 14 to 16 and Lessons 58 to 60 are built, all unreleased.

**Stages:** Planned → Outlined → Drafted → Fact-checked → Owner OK → Built → Reviewed (`/code-review`, second fact check,
coverage) → PR → Released. The per-lesson detail (what was built, the owner's decisions) is in the dated entries
further down this file, and the working notes are in the git-ignored `guided-learning-topics/notes/`.

| Chapter | Stop                                                 | id                                  | Status                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ------- | ---------------------------------------------------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1       | Lessons 1–4 and `checkpoint-ch1`                     | `lesson-01` … `lesson-04`           | Released                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| 2       | Lessons 5–9, two practical stops, `checkpoint-ch2`   | `lesson-coins` … `lesson-dapps`     | Released                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| 3       | L10 "Your first buy, from cash to coin"              | `lesson-first-buy`                  | Released 2026-12-19 (PR #353, release #357)                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| 3       | L11 "BTC/USDT: what the slash tells you"             | `lesson-pairs`                      | Released 2026-12-19 (PR #355, release #357)                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| 3       | L12 "Two queues and a price"                         | `lesson-order-book`                 | Released 2026-12-19 (PR #356, release #357)                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| 3       | L13 "Now, or at your price?"                         | `lesson-orders`                     | Released 2026-12-19 (release #365) (19 screens, fact-checked text).                                                                                                                                                                                                                                                                                                                                                                                                            |
| 3       | Practical stop "Name your price" (drag a limit)      | tour `name-your-price` + 3 chapters | Released 2026-12-19 (release #365) (UX spec note 68, owner questions at the spec's defaults).                                                                                                                                                                                                                                                                                                                                                                                  |
| 3       | L14 "The price you saw, the price you got"           | `lesson-slippage`                   | Released 2026-12-19 (release #365) (19 screens, fact-checked text, rewrites the `slippage` concept).                                                                                                                                                                                                                                                                                                                                                                           |
| 3       | Checkpoint: pairs, orders and prices                 | `checkpoint-ch3`                    | Released 2026-12-19 (release #365) (ten questions, version 1, fact-checked note 69).                                                                                                                                                                                                                                                                                                                                                                                           |
| 4       | L15 "The coin everyone is talking about"             | `lesson-hype-trap`                  | Released 2026-12-19 (release #365) (22 screens, fact-checked text, notes 74).                                                                                                                                                                                                                                                                                                                                                                                                  |
| 4       | L16 "Ten coins, no plan"                             | `lesson-too-many-coins`             | Released 2026-12-19 (release #365) (16 screens, fact-checked text, notes 75).                                                                                                                                                                                                                                                                                                                                                                                                  |
| 4       | L17 "How much to put in"                             | `lesson-position-size`              | Released 2026-12-19 (release #365) (20 screens, fact-checked text, notes 76).                                                                                                                                                                                                                                                                                                                                                                                                  |
| 4       | L18 "One chart is not the whole story"               | `lesson-bigger-picture`             | Released 2026-12-19 (release #365) (17 screens, fact-checked text, notes 77).                                                                                                                                                                                                                                                                                                                                                                                                  |
| 4       | Checkpoint: beginner traps                           | `checkpoint-ch4`                    | Released 2026-12-19 (release #365) (ten questions, version 1, fact-checked note 98). Chapter 4 complete.                                                                                                                                                                                                                                                                                                                                                                       |
| 5       | L19 "When the crowd goes home"                       | `lesson-quiet-hours`                | Released 2026-12-19 (release #365) (19 screens, fact-checked text, notes 82).                                                                                                                                                                                                                                                                                                                                                                                                  |
| 5       | L20 "When selling feeds selling"                     | `lesson-chain-reaction`             | Released 2026-12-19 (release #365) (17 screens, fact-checked text, notes 83).                                                                                                                                                                                                                                                                                                                                                                                                  |
| 5       | Checkpoint: quiet hours and chain reactions          | `checkpoint-ch5`                    | Released 2026-12-19 (release #365) (ten questions, version 1, fact-checked note 107). Chapter 5 complete.                                                                                                                                                                                                                                                                                                                                                                      |
| 6       | L21 "A trigger, not a price"                         | `lesson-stop-orders`                | Released 2026-12-19 (release #365) (20 screens, fact-checked text, notes 84). **Open: practice tour pending** (`practice-stop-loss`, card 19 left out).                                                                                                                                                                                                                                                                                                                        |
| 6       | L22 "In, out with a gain, out with a loss"           | `lesson-order-plan`                 | Released 2026-12-19 (release #365) (17 screens, fact-checked text, notes 85). **Open: practice tour pending** (`practice-plan`, card 17 left out).                                                                                                                                                                                                                                                                                                                             |
| 6       | Checkpoint: orders and plans                         | `checkpoint-ch6`                    | Released 2026-12-19 (release #365) (ten questions, version 1, fact-checked note 110). Chapter 6's built stops complete.                                                                                                                                                                                                                                                                                                                                                        |
| 7       | L23 "Several trades, one account"                    | `lesson-total-exposure`             | Released 2026-12-19 (release #365) (16 screens, fact-checked text, notes 92). **Practice tour pending** (none in the draft; no perpetual stop practice is built).                                                                                                                                                                                                                                                                                                              |
| 7       | L24 "Wild coins, smaller bets"                       | `lesson-volatility-sizing`          | Released 2026-12-19 (release #365) (17 screens, fact-checked text, notes 93). **Practice tour pending** (none in the draft).                                                                                                                                                                                                                                                                                                                                                   |
| 7       | L25 "Many bets, one storm"                           | `lesson-spread-risk`                | Released 2026-12-19 (release #365) (17 screens, fact-checked text, notes 94). **Practice tour pending** (none in the draft).                                                                                                                                                                                                                                                                                                                                                   |
| 7       | Checkpoint: risk and your account                    | `checkpoint-ch7`                    | Released 2026-12-19 (release #365) (ten questions, version 1, fact-checked note 113). Chapter 7's built stops complete.                                                                                                                                                                                                                                                                                                                                                        |
| 8       | L26 "Four speeds of trading"                         | `lesson-trading-speeds`             | Released 2026-12-19 (release #365) (19 screens, fact-checked text, notes 95). **Practice tour pending** (none in the draft; the chapter offers no practice trade).                                                                                                                                                                                                                                                                                                             |
| 8       | L27 "Which speed fits your life?"                    | `lesson-style-fit`                  | Released 2026-12-19 (release #365) (20 screens, fact-checked text, notes 96). **Practice tour pending** (none in the draft; no practice offer, note 62).                                                                                                                                                                                                                                                                                                                       |
| 8       | L28 "Plan the trade, then trade the plan"            | `lesson-trade-plan`                 | Released 2026-12-19 (release #365) (17 screens, fact-checked text, notes 97). **Practice tour pending** (none in the draft; "do it again in Lesson 22" is text only).                                                                                                                                                                                                                                                                                                          |
| 8       | Checkpoint: trading styles and planning              | `checkpoint-ch8`                    | Released 2026-12-19 (release #365) (ten questions, version 1, fact-checked note 116). Chapter 8 complete: Lessons 1–28 of the guided path are built.                                                                                                                                                                                                                                                                                                                           |
| 9       | L29 "What a chart can and cannot tell you"           | `lesson-chart-ideas`                | **Released** 2026-12-22 (#373) (20 screens, fact-checked text, notes 132). **Practice tour pending** (none in the draft; no trade action is taught).                                                                                                                                                                                                                                                                                                                           |
| 9       | L30 "Reading one candle"                             | `lesson-read-candle`                | **Released** 2026-12-22 (#373) (19 screens, 18 built, fact-checked text, notes 133). **Practice tour pending** (`read-candle-clocks`: card 15 left out until it exists).                                                                                                                                                                                                                                                                                                       |
| 9       | L31 "Highs, lows and which way it is going"          | `lesson-swings-trends`              | **Released** 2026-12-22 (#373) (19 screens, fact-checked text, notes 134). **Practice tour pending** (none in the draft; no practice offer).                                                                                                                                                                                                                                                                                                                                   |
| 9       | L32 "Read first, then act"                           | `lesson-read-chart`                 | **Released** 2026-12-22 (#373) (16 screens, fact-checked text, notes 135). **Practice tour pending** (`draw-trend-line`: card 13 left out until it exists).                                                                                                                                                                                                                                                                                                                    |
| 9       | Checkpoint: reading the chart                        | `checkpoint-ch9`                    | **Released** 2026-12-22 (#373) (ten questions, version 1, fact-checked note 140). Chapter 9 complete: Lessons 1–32 of the guided path are built.                                                                                                                                                                                                                                                                                                                               |
| 10      | L33 "When a candle stands still"                     | `lesson-doji-pause`                 | **Released** 2026-12-22 (#373) (15 screens, fact-checked text, notes 136, outline notes 123). **Practice tour pending** (none in the draft; no practice offer). Chapter 10 opens with it.                                                                                                                                                                                                                                                                                      |
| 10      | L34 "Long tails at a turn"                           | `lesson-hammer-star`                | **Released** 2026-12-22 (#373) (19 screens, fact-checked text, notes 137, outline notes 123). **Practice tour pending** (none in the draft; no practice offer).                                                                                                                                                                                                                                                                                                                |
| 10      | L35 "Two candles, one story"                         | `lesson-engulfing`                  | **Released** 2026-12-22 (#373) (17 screens, fact-checked text, notes 138, outline notes 123). **Practice tour pending** (none in the draft; no practice offer).                                                                                                                                                                                                                                                                                                                |
| 10      | L36 "Did the crowd show up?"                         | `lesson-volume-check`               | **Released** 2026-12-22 (#373) (19 screens, fact-checked text, notes 139, outline notes 123). **Practice tour pending** (none in the draft; no practice offer). The app has no volume bars: its pictures are drawn.                                                                                                                                                                                                                                                            |
| 10      | Checkpoint: candle patterns                          | `checkpoint-ch10`                   | **Released** 2026-12-22 (#373) (ten questions, version 1, fact-checked note 141). Chapter 10 complete: Lessons 1–36 of the guided path are built.                                                                                                                                                                                                                                                                                                                              |
| 11      | L37 "Where price keeps turning back"                 | `lesson-floors-ceilings`            | **Released** 2026-12-22 (#373) (17 screens, fact-checked text, notes 156, outline notes 146). **Practice tour pending** (`mark-levels`: the draft's card 18 left out until it exists). Chapter 11 opens with it; L39, L40 and its checkpoint were locked "coming soon" titles.                                                                                                                                                                                                 |
| 11      | L38 "A level is a band, not a line"                  | `lesson-level-bands`                | **Released** 2026-12-22 (#373) (16 screens, fact-checked text, notes 157, outline notes 146). **Practice tour pending** (`mark-a-zone`: the draft's card 17 left out until it exists). Adds `ChartScene.levels`. Chapter 11 now shows two built stops and three locked titles.                                                                                                                                                                                                 |
| 11      | L39 "Through the level, or back again?"              | `lesson-breakouts`                  | **Released** 2026-12-22 (#373) (17 screens, fact-checked text, notes 158, outline notes 146). **Practice tour pending** (none in the draft; no practice offer). Chapter 11 now shows three built stops and two locked titles (L40 and its checkpoint).                                                                                                                                                                                                                         |
| 11      | L40 "A plan built on a level"                        | `lesson-level-plan`                 | **Released** 2026-12-22 (#373) (16 screens, fact-checked text, notes 159, outline notes 146). **Practice tour pending** (none in the draft; no practice offer). Chapter 11 is closed by its checkpoint.                                                                                                                                                                                                                                                                        |
| 11      | Checkpoint: floors and ceilings                      | `checkpoint-ch11`                   | **Released** 2026-12-22 (#373) (ten questions, version 1, fact-checked note 164). Chapter 11 complete: Lessons 1–40 of the guided path are built.                                                                                                                                                                                                                                                                                                                              |
| 12      | L41 "Dips in a climb, bounces in a fall"             | `lesson-dip-bounce`                 | **Released** 2026-12-22 (#373) (17 screens, fact-checked text, notes 160, outline notes 147). **Practice tour pending** (none in the draft; no practice offer). Chapter 12 opens with it;                                                                                                                                                                                                                                                                                      |
| 12      | L42 "Four seasons of a market"                       | `lesson-market-cycle`               | **Released** 2026-12-22 (#373) (17 screens, fact-checked text, notes 161, outline notes 147). **Practice tour pending** (none in the draft; no practice offer).                                                                                                                                                                                                                                                                                                                |
| 12      | L43 "Which way do you lean?"                         | `lesson-lean`                       | **Released** 2026-12-22 (#373) (17 screens, fact-checked text, notes 162, outline notes 147). **Practice tour pending** (`draw-trend-line`: the draft's on-chart Try it left out until it exists; the draw card stays).                                                                                                                                                                                                                                                        |
| 12      | L44 "Three charts, one read"                         | `lesson-three-charts`               | **Released** 2026-12-22 (#373) (16 screens, fact-checked text, notes 163, outline notes 147). **Practice tour pending**: none needed (a practice lesson; no trade action, no Try it, no practice offer).                                                                                                                                                                                                                                                                       |
| 12      | Checkpoint: dips, bounces and cycles                 | `checkpoint-ch12`                   | **Released** 2026-12-22 (#373) (ten questions, version 1, fact-checked note 165). Chapter 12 complete: Lessons 1–44 of the guided path are built.                                                                                                                                                                                                                                                                                                                              |
| 13      | L45 "Tops, bottoms and shoulders"                    | `lesson-turn-shapes`                | **Built** 2026-12-21, merged to `develop` (#374), not yet released (19 screens, fact-checked text, notes 180, outline notes 168). **Practice tour pending** (`draw-neckline`: the draft's Try it card is left out until the tour exists). Chapter 13 opens with it;                                                                                                                                                                                                            |
| 13      | L46 "Boxes and wedges: a pause in the move"          | `lesson-pause-shapes`               | **Built** 2026-12-21, merged to `develop` (#374), not yet released (17 screens, fact-checked text, notes 181, outline notes 168). **Practice tour pending** (`draw-trend-line`, the Lesson 32 tour shared: the draft's Try it card is left out until a tour for drawing a box or a wedge exists).                                                                                                                                                                              |
| 13      | L47 "Squeezed between two lines"                     | `lesson-triangles`                  | **Built** 2026-12-21, merged to `develop` (#374), not yet released (16 screens, fact-checked text, notes 182, outline notes 168). **Practice tour pending** (`draw-trend-line`, the Lesson 32 tour shared: the draft's Try it card is left out until a tour for drawing a triangle's lines exists).                                                                                                                                                                            |
| 13      | L48 "When a shape does not play out"                 | `lesson-pattern-fails`              | **Built** 2026-12-21, merged to `develop` (#374), not yet released (19 screens, fact-checked text, notes 183, outline notes 168). **Practice tour pending**: none needed (no practice and no Try it in the draft).                                                                                                                                                                                                                                                             |
| 13      | Checkpoint: chart patterns                           | `checkpoint-ch13`                   | **Built** 2026-12-21, merged to `develop` (#374), not yet released (ten questions, version 1, fact-checked note 190). Chapter 13 complete: Lessons 1–48 of the guided path are built.                                                                                                                                                                                                                                                                                          |
| 14      | L49 "Lines worked out from the chart"                | `lesson-indicators`                 | **Built** 2026-12-22, not yet released (18 screens, fact-checked text, notes 184, outline notes 169). **Practice tour pending** (`add-sma-line`: the draft's card 16, Try it on the chart, is left out until the tour exists). Adds `ChartScene.lines` (the app's own SMA drawn over the candles). Chapter 14 opens with it;                                                                                                                                                   |
| 14      | L50 "Early, late or noisy"                           | `lesson-early-late`                 | **Built** 2026-12-22, not yet released (18 screens, fact-checked text, notes 185, outline notes 169). **Practice tour pending** (`two-line-lengths`: the draft's card 16, Try it on the chart, is left out until the tour exists). `ChartScene.lines` now draws up to three lines. Chapter 14 shows two built stops;                                                                                                                                                           |
| 14      | L51 "Price and the crowd, together"                  | `lesson-price-volume`               | **Built** 2026-12-22, not yet released (17 screens, fact-checked text, notes 186, outline notes 169). **Practice tour pending** (`add-vwap-line`: the draft's card 17, Try it on the chart, is left out until the tour exists). Adds `on-balance-volume` and `vwap`; eight pictures.                                                                                                                                                                                           |
| 14      | Checkpoint: indicators in plain words                | `checkpoint-ch14`                   | **Built** 2026-12-22, not yet released (ten questions, version 1, fact-checked note 191). Chapter 14 complete: Lessons 1–51 of the guided path are built.                                                                                                                                                                                                                                                                                                                      |
| 15      | L52 "How deep was the dip?"                          | `lesson-fib-retracement`            | **Built** 2026-12-22, not yet released (19 screens, fact-checked text, notes 202, outline notes 194). **Practice tour pending** (`draw-fib-retracement`: the draft's Try it card is left out until the tour exists). Adds `fibonacci-retracement`; five pictures. Chapter 15 opens with it;                                                                                                                                                                                    |
| 15      | L53 "When a level lines up"                          | `lesson-fib-lineup`                 | **Built** 2026-12-22, not yet released (16 screens, fact-checked text, notes 203, outline notes 194). **Practice tour pending** (no drawing practice is offered). No new term; three pictures.                                                                                                                                                                                                                                                                                 |
| 15      | L54 "Aiming past the old high"                       | `lesson-fib-targets`                | **Built** 2026-12-22, not yet released (20 screens, fact-checked text, notes 204, outline notes 194). **Practice tour pending** (`draw-fib-extension` and `practice-scale-out`: the draft's Try it card and scale-out practice are left out until the tours exist). Adds `fibonacci-extension` and `scale-out`; five pictures.                                                                                                                                                 |
| 15      | Checkpoint: Fibonacci levels                         | `checkpoint-ch15`                   | **Built** 2026-12-22, not yet released (ten questions, version 1, fact-checked note 208). Chapter 15 complete: Lessons 1–54 of the guided path are built.                                                                                                                                                                                                                                                                                                                      |
| 16      | L55 "How hard is price pushing?"                     | `lesson-momentum-rsi`               | **Built** 2026-12-22, not yet released (20 screens, fact-checked text, notes 205, outline notes 195). **Practice tour pending** (`add-momentum-line`: the draft's Try it card is left out until a tour adds an indicator; RSI is not in the app and has no practice). Adds `momentum`, `rsi`, `overbought`, `oversold`; seven pictures; the new `ChartScene.panes` (Momentum and RSI panes under the candles).                                                                 |
| 16      | L56 "Two averages and the gap between them"          | `lesson-macd`                       | **Built** 2026-12-22, not yet released (19 screens, fact-checked text, notes 206, outline notes 195). **Practice tour pending** (`add-macd-pane`: the draft's Try it card is left out until a tour adds an indicator). Adds `macd`, `signal-line`, `macd-histogram`; four pictures; the `macd` kind of `ChartScene.panes` (bars, MACD line and signal line in one pane).                                                                                                       |
| 16      | L57 "Speed lines in a plan"                          | `lesson-speed-together`             | **Built** 2026-12-22, not yet released (17 screens, fact-checked text, notes 207, outline notes 195). **Practice tour pending** (`read-speed-lines`: the draft's Try it card is left out until a tour adds an indicator). No new term; four pictures; two panes at once (RSI and MACD). The checkpoint follows (built).                                                                                                                                                        |
| 16      | Checkpoint: how fast is price moving?                | `checkpoint-ch16`                   | **Built** 2026-12-22, not yet released (ten questions, version 1, fact-checked note 209). Chapter 16 complete: Lessons 1–57 of the guided path are built.                                                                                                                                                                                                                                                                                                                      |
| 17      | L58 "Two lines round the average"                    | `lesson-bollinger-bands`            | **Built** 2026-12-22, not yet released (19 screens, fact-checked text, notes 223, outline notes 214). **Practice tour pending** (`add-sma-line`: the draft's Try it card is left out until a tour adds an indicator; the two outer lines are not in the app and have no practice). Adds `standard-deviation`, `bollinger-bands`, `bandwidth`, `band-walk`; five pictures; the new `ChartScene.bands` (three lines over the candles). Chapter 17 opens (L59 is built after it). |
| 17      | L59 "After the calm"                                 | `lesson-squeeze`                    | **Built** 2026-12-22, not yet released (16 screens, fact-checked text, notes 224, outline notes 214). No practice is possible (the lines are not in the app), so no tour is pending. Adds `band-squeeze`; four pictures; uses `ChartScene.bands` of Lesson 58.                                                                                                                                                                                                                 |
| 17      | L60 "How far a day usually travels"                  | `lesson-atr`                        | **Built** 2026-12-22, not yet released (19 screens, fact-checked text, notes 225, outline notes 214). No practice is possible (ATR is not in the app), so no tour is pending. Adds `true-range` and `atr`; eight pictures; the new `atr` kind of `ChartScene.panes`. The checkpoint follows (built).                                                                                                                                                                           |
| 17      | Checkpoint: how wide are the swings?                 | `checkpoint-ch17`                   | **Built** 2026-12-22, not yet released (ten questions, version 1, fact-checked note 230). Chapter 17 complete: Lessons 1–60 of the guided path are built.                                                                                                                                                                                                                                                                                                                      |
| 18      | L61 "Four ways to get in"                            | `lesson-entry-styles`               | **Built** 2026-12-22, not yet released (16 screens, fact-checked text, notes 226, outline notes 215). No practice (no trade is taught; Lesson 63 holds the order), so no tour is pending. Adds `entry-trigger`; three pictures. Chapter 18 opens with it.                                                                                                                                                                                                                      |
| 18      | L62 "Go early, or wait for proof"                    | `lesson-early-or-proof`             | **Built** 2026-12-22, not yet released (17 screens, fact-checked text, notes 227, outline notes 215). **Practice tour pending** (`scale-in-two-buys`: the draft's Try it card is left out until the tour exists). Adds `early-entry` and `scale-in`; four pictures. Lessons 63 and 64 follow (built); the checkpoint follows (built).                                                                                                                                          |
| 18      | L63 "From a way to an order"                         | `lesson-style-to-order`             | **Built** 2026-12-22, not yet released (16 screens, fact-checked text, notes 228, outline notes 215). **Practice tour pending** (`practice-limit-at-level`; the card offers `practice-buy`, optional, and says it has no stop step). No new term; four pictures. Lesson 64 follows (built); the checkpoint follows (built).                                                                                                                                                    |
| 18      | L64 "Traps before you buy"                           | `lesson-entry-traps`                | **Built** 2026-12-22, not yet released (18 screens, fact-checked text, notes 229 and 222, outline notes 215). **Practice tour pending** (`read-candle-clocks`; the close's note stands in, no practice card). Adds `chasing` and `top-down`; five pictures. The checkpoint follows (built).                                                                                                                                                                                    |
| 18      | Checkpoint: choosing your entry                      | `checkpoint-ch18`                   | **Built** 2026-12-22, not yet released (ten questions, version 1, fact-checked note 231). Chapter 18 complete: Lessons 1–64 of the guided path are built.                                                                                                                                                                                                                                                                                                                      |
| 19      | L65 "Room behind the stop"                           | `lesson-stop-room`                  | **Built** 2026-12-22, not yet released (16 screens, fact-checked text, notes 245, outline notes 236). **Practice tour pending** (`practice-stop-with-room`; the close's note stands in, no practice card). Adds `stop-buffer`; three pictures.                                                                                                                                                                                                                                 |
| 19      | L66 "Four ways out"                                  | `lesson-exit-plan`                  | **Built** 2026-12-22, not yet released (18 screens, fact-checked text, notes 246, outline notes 236). **Practice tour pending** (`practice-exit-pair`; no practice card). Adds `exit-trigger` and `time-stop`; four pictures.                                                                                                                                                                                                                                                  |
| 19      | L67 "Moving the stop up"                             | `lesson-trailing-stop`              | **Built** 2026-12-22, not yet released (19 screens, fact-checked text, notes 247, outline notes 236). **Practice tour pending** (`practice-raise-stop`; the close's note stands in, no practice card). Adds `trailing-stop`; seven pictures.                                                                                                                                                                                                                                   |
| 19      | Checkpoint: choosing your exit                       | `checkpoint-ch19`                   | **Built** 2026-12-22, not yet released (ten questions, version 1, fact-checked note 252). Chapter 19 complete: Lessons 1–67 of the guided path are built.                                                                                                                                                                                                                                                                                                                      |
| 20      | Lessons 68–71 and checkpoint (When clues agree)      | not assigned yet                    | **Fact-checked text**, not built (Lesson 71 draft in notes).                                                                                                                                                                                                                                                                                                                                                                                                                   |
| 21      | Lessons 72–75 and checkpoint (Crypto fundamentals)   | not assigned yet                    | **Text in progress.**                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| 22      | Lessons 76–78 and checkpoint (On-chain)              | not assigned yet                    | **Text in progress.**                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| 23      | Lessons 79–82 and checkpoint (Journaling and review) | not assigned yet                    | **Planned**, not started (4 lessons).                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| 24      | Lessons 83–86 and checkpoint (Build your system)     | not assigned yet                    | **Planned**, not started (4 lessons).                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| 25      | Lessons 87–90 and checkpoint (Trade psychology)      | not assigned yet                    | **Planned**, not started (4 lessons).                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| 26      | Lessons 91–94 and checkpoint (Live readiness)        | not assigned yet                    | **Planned**, not started (4 lessons).                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| 27      | Lessons 95–97 and final challenge                    | not assigned yet                    | **Planned**, not started (3 lessons). Last chapter of the path.                                                                                                                                                                                                                                                                                                                                                                                                                |

- **Next steps (2026-12-21):** merge #371, finish chapter 12, then build chapters 13 to 20 (text is fact-checked), finish the text of chapters 21 and 22, start 23 to 27. **Daily release rule:** release `develop` to `main` at the end of each day, so chapters 9 to 12 go out tonight if they are merged.
- **Sprint (owner, 2026-12-19, until 31 Dec):** standing go-ahead to commit, push, merge to `develop` and release for
  lesson work (`.claude/rules/git.md`; "Who decides what" in `lesson-authoring`). Gates and review threads still apply.
- **Open questions for the owner** (L13 outline, defaults in brackets): build partial fills into the paper engine later
  [no, not this sprint]; keep the 0.1% maker fee or add a maker discount [keep].
- **Reference captures:** the benchmark course's chapters 1–26 are captured as screenshots (coverage reference only,
  git-ignored, never committed); chapter 27 is in progress. Some drag-to-order screens are missing from them.
- **Not built, listed so nobody assumes it exists:** the `read-candle-clocks` practice tour (Lesson 30's left-out Try it card), the `draw-trend-line` practice tour (Lesson 32's) and every chapter after it; the
  `practice-stop-loss` tour and its review (Lesson 21's card 19) and the `practice-plan` tour and its `review-plan` (Lesson 22's
  card 17). The `mark-levels` practice tour (Lesson 37's left-out Try it card) and the `mark-a-zone` practice tour (Lesson 38's). The landing page's path walk shows chapters 1 to 11 (chapter 8 with Lessons 26 to 28 and its checkpoint; chapter 9 with Lessons 29 to 32 and its checkpoint; chapter 10 with Lessons 33 to 36 and its checkpoint; chapter 11 with Lessons 37 to 40 and its checkpoint) and the "More chapters" dots.

---

## 🗺️ Phase Roadmap

### ✅ Completed

- **Phase 1**: Auth (register/login/logout/refresh/forgot+reset password), JWT + httpOnly cookie rotation, Prisma schema, email service, Swagger docs
- **Phase 1**: Market data — Bybit WebSocket, CandleAggregator, IndicatorCalculator, REST history endpoint
- **Phase 1**: Client scaffold — React 19, Vite, Tailwind, PWA, React Router, Zustand
- **Phase 2**: Live price feed (WebSocket → `usePriceFeed` → `marketStore`)
- **Phase 2**: Paper trading v1 — `paperStore` (market orders), `TradingPanel` (market-only), `OrderAccountManagementPanel` (Positions + Order History + Balance History + Journal tabs), TP/SL monitor, commission accounting
- **Phase 2**: Review infrastructure — `APP_LOG.md`, CI-passing tests (421 total: 321 client + 100 server). (Formerly included `REVIEW_CHECKLIST.md`; consolidated into `.claude/skills/bug-sweep/SKILL.md` as the single source of truth.)

### ✅ Completed (added 2026-04-12)

- **Multi-chart split layout** — `layoutStore`, `paneStore` (4 vanilla Zustand stores), `usePaneFeeds` (4 independent WS+REST connections), `ChartLayoutPicker`, `PaneHeader`, `MultiChartArea`
- Supported layouts: `1` (single), `2h` (side-by-side), `2v` (stacked), `3h` (3 columns), `4` (2×2 grid)
- Per-pane symbol + interval selection (each pane has its own `PaneHeader` with mini symbol picker + interval quick-switch)
- Cross-pane sync options (toggleable per-session): symbol, interval, crosshair (time axis via `timeToCoordinate`), time range (`setVisibleRange`) — all with circular-event guard refs
- Layout + sync options persisted to `localStorage` (`cd-layout`)
- `SymbolBar` now reads from `layoutStore.panes[activePane]` + `paneStores[activePane]` (4 unconditional `useStore` calls, picks active)
- `TradingPanel` + `useTPSLMonitor` migrated to `layoutStore` + `paneStores` (TP/SL monitors pane 0 — primary trading pane)
- `src/lib/markets.ts` — shared `SYMBOLS`, `INTERVALS`, `INTERVAL_LABELS` constants (previously duplicated in `SymbolBar`)
- Commit: `7dfd54a`

### ✅ Completed (added 2026-07-19 — Phase 1 Drawing Refactoring)

- **Phase 1 — Per-shape renderer classes** — extracted the monolithic `DrawingPrimitive.ts` (1278 lines) into 11 new files following TVP's `BitmapCoordinatesPaneRenderer` + `CompositeRenderer` + `HitTarget` patterns:
  - `BitmapCoordinatesPaneRenderer.ts` — abstract base with `draw(scope)` + `hitTest(x,y)`
  - `CompositeRenderer.ts` — ordered renderer list matching TV's module 789190
  - 6 per-shape renderers: TrendLineRenderer, HorizontalLineRenderer, VerticalLineRenderer, ParallelChannelRenderer, PolylineRenderer, TextLabelRenderer
  - `HitTarget.ts` — enum + `HitTestResult` interface matching TV's module 763
  - `interactionTolerance.ts` — centralized thresholds matching TV's module 604214
  - `sharedDrawing.ts` — `drawHandles()` + `applyLineStyle()` utilities
  - `DrawingPrimitive.ts` rewritten to ~550 lines using `CompositeRenderer` composition
  - `coordinates.ts` deprecated annotations on old hit-test functions (kept for backward compat)
  - Verification: `tsc -b` clean, ESLint 0 errors, Prettier clean, all 506 tests pass

### ✅ Completed (added 2026-06-14 — Paper Trading Phase 3 Sync)

> **Superseded 2026-09-26 by BP-1** (below): the server executes every trade; `syncWithServer`, the client-computed `/paper` endpoints and "client is source of truth" are gone.

- **End-to-end synchronization (Phase 3)** — `paperStore.ts` now fully synchronizes its state (Account, Orders, Trades, Positions) with the PostgreSQL database via `paperApi`.
- **Netting synchronization** — client-side position netting logic now triggers explicit server updates (`recordTrade`, `updatePosition`, `deletePosition`) to keep the database in lock-step.
- **Reconciliation & Hydration** — `syncWithServer` hydration uses `refId || id` mapping to ensure local IDs are correctly matched to server records after page refresh, maintaining UI stability.
- **Legacy ID removal** — removed heuristic checks (`!id.includes('-')`) that previously blocked sync for local IDs. Both CUIDs and local random-string IDs are now handled.
- **Order-to-Position hardening** — simplified server-side `PATCH /orders/:id` to remove side-effect position creation, preventing duplicate positions. Client remains source-of-truth for the position transition after a fill.
- **Fixed Position ID consistency** — server now stores raw client IDs in `refId` without prefixing, ensuring 1:1 matching.

### ✅ Completed (added 2026-04-19 — bid/ask feed + account settings modal)

- **Account Settings modal** — replaces 2-click reset on ⚙️ gear button in `OrderAccountManagementPanel` header. Read-only fields: account name (username from `useAuthStore`), Leverage (`10:1`, Crypto), Commission (`0.07% / 0.0007`, Fixed · Taker). Footer: "Reset account" (2-click confirm, 3 s auto-cancel, closes modal on confirm) + "Save" (disabled — read-only). Backdrop click or ✕ dismisses; confirm state cleared on dismiss.
- **Bid/Ask real-time feed** — end-to-end:
  - **Server `bybit.ts`**: subscribes `orderbook.1.{symbol}` for all `ALLOWED_SYMBOLS`. Processes `orderBook` stream data, extracts `bids[0][0]`/`asks[0][0]`, throttles to 500 ms per symbol, broadcasts `TickerUpdate { symbol, bid, ask }` to a separate `tickerListeners` set. `BybitService` gains `subscribeTicker(listener)` method.
  - **Server `market/index.ts`**: WS handler subscribes to `subscribeTicker` filtered by symbol, forwards `{ type: 'ticker', symbol, bid, ask }` JSON to the client WebSocket.
  - **Client `paneStore.ts`**: `PaneMarketState` gains `bid: number | null`, `ask: number | null`, `setBidAsk(bid, ask)`. `reset()` clears bid/ask.
  - **Client `usePaneFeeds.ts`**: `onmessage` handles `type === 'ticker'` → `store.getState().setBidAsk(msg.bid, msg.ask)`.
  - **SDK `types/index.ts`**: `WsMessage` union extended with `{ type: 'ticker'; symbol: string; bid: number; ask: number }`.
  - **Client `TradingPanel.tsx`**: reads `bid`/`ask` from active pane store (8 unconditional `useStore` calls — 4 bid + 4 ask, picks `[activePane]`). Spread badge shows live `ask − bid` value (4 decimal places if < 1, 2 otherwise), tooltip shows raw bid/ask. Sell button price shows `bid ?? latestPrice`; Buy button shows `ask ?? latestPrice`.

- **`usePendingOrderMonitor`** — limit/stop order execution on price trigger; 16 unit tests; mounted in `DashboardPage` alongside `useTPSLMonitor`
- **Orders tab** in `OrderAccountManagementPanel` — unified order lifecycle table; pending limit/stop orders (Working/Inactive) and historical records; filled rows visible in Orders → Filled and Order History → Filled. Sub-tabs: `All | Working | Inactive | Filled | Cancelled | Rejected` with live count badges. Cancel button refunds reserved balance; top Orders badge counts active rows only (pending + exit-order, excludes historical).
- **Sound alert system** — Web Audio API (`useTradingSound` + `TradingSoundContext` + `SoundSettings`): synthesised tones for order placed, TP/SL hit, limit/stop filled, cancelled
- **TradingPanel full-height layout** — `TradingPanel` is now a sibling of the center column (chart + bottom panel) so it spans from SymbolBar to TickerBar without being cut by the bottom panel
- **OrderAccountManagementPanel maximize/restore** — `Maximize2`/`Minimize2` button; chart area collapses via framer-motion `flex: 0 0 0px`; panel content shown when maximized regardless of `PanelSize`
- **`lastKnownPrices` in `paneStore`** — persists mark prices across symbol switches; fixes PnL display for non-active-symbol positions (test 2.5.3)
- **Crypto icons** in Positions / Orders / History tables — 16 px `CryptoIcon` beside symbol text
- **`useShallow` selectors** — `paneSymbols` object selector wrapped in `useShallow` to prevent `getSnapshot` infinite loop
- **Journal PnL badge** — `JournalEntry.pnl?: number` (net = gross − exit commission); `closePosition` attaches it to the exec entry; `useTPSLMonitor` passes it via `addJournalNote(text, false, netPnl)`; `JournalRow` renders a colored `+$X.XX` / `−$X.XX` pill inline after the text (green/red tint). Only close entries carry the badge; open and user-note entries do not.
- **Tab persistence across symbol changes** — `OrderTab` exported from `TradingPanel.tsx`; `tradingTab` lifted to `DashboardPage`; passed as `initialTab` + `onTabChange` props so Market/Limit/Stop selection survives the `key`-reset remount. Price input lazily initialised to new symbol's `latestPrice` when mounting on Limit/Stop.

### ✅ Completed (added 2026-07-27 — User-Selectable Indicators)

- **User-selectable indicators** — replaced 5 hardcoded always-on indicators (EMA9/20/200, VWAP, MACD) with a fully user-configurable `ISeriesPrimitive` system.
- **Indicator catalog** (`lib/indicators/catalog.ts`): 9 indicators — EMA, SMA, AvgPrice, MedianPrice, WeightedClose, VWAP, MACD, Momentum, PercentChange — each with typed param defs, default params/style, and an inline factory returning an `IndicatorPrimitive`.
- **Custom primitives**: `primitives/ema.ts` (recursive EMA via LH `exponentialMovingAverage`), `primitives/vwap.ts` (daily-reset sparse dotted line reading volume from source data), `primitives/macd.ts` (compound 3-series: MACD line + signal line + color-coded histogram bars on a sub-pane).
- **LH calculation files ported**: 6 LH calculation functions extracted and standalone (SMA, AvgPrice, MedianPrice, WeightedClose, Momentum, PercentChange).
- **layoutStore**: `PaneConfig.indicators: IndicatorInstance[]` with `addIndicator`/`removeIndicator`/`updateIndicator`/`setIndicatorPosition` actions; version 1→2 with migration.
- **UI components**: `IndicatorDropdown.tsx` (portal dropdown in SymbolBar, grouped by category), `IndicatorSettings.tsx` (portal popover for params/style/color/lineWidth), `IndicatorWidget.tsx` (Framer Motion draggable widget with eye/settings/remove + latest value), `IndicatorWidgets.tsx` (container with ResizeObserver, 1 s refresh poll).
- **SymbolBar**: "Indicators" button before ChartLayoutPicker.
- **ChartPanel**: removed ema9Ref/ema20Ref/ema200Ref/vwapRef/macdHistRef/macdLineRef/signalRef refs + series creation + data push; added primitive lifecycle effect (attach/detach/update via Map); renders `IndicatorWidgets`.

### ✅ Completed (added 2026-09-27 — Bybit Parity BP-0 … BP-5)

- **Bybit parity — Spot + USDT Perpetual**: two markets with one shared USDT wallet, a 24/7 server trading engine (the
  browser is a view), Bybit VIP-0 fees and fill prices, mark price, isolated and cross margin, liquidation, funding,
  risk tiers, Closed P&L. Decisions, reference values, known gaps and open items →
  [Bybit Parity (BP-0 … BP-5) — reference](#-bybit-parity-bp-0--bp-5--reference).

### ✅ Completed (added 2026-11-13 — Guided learning, PWA, sessions)

Details in the dated entries further down (2026-10-22 → 2026-11-14). Everything below is in production; the last
of it shipped in release #289 on 2026-11-14.

- **Guided learning path**: three lessons, presented by the guides Pulin and Berwyn. Lesson 1 is "What is the
  problem?", Lesson 2 is "What is Bitcoin?" and Lesson 3 is "Who sets the price?" (price swings, and checking before
  you trust). A zig-zag path, Duolingo-style, has progress rings synced to the server (`LearningProgress.step`), a
  dumbbell icon for the lessons done on the chart, a checkpoint, and knowledge-base articles with interactive
  widgets.
- **Lesson 1's friendlier copy** (#286): shorter sentences, the guides' double act, new Whys. The tone for lessons is
  now the beginner tone in `.claude/skills/lesson-authoring` (owner 2026-11-16).
- **Lesson screens** (#291, #292): a question's Why opens on Right. or Not quite. with no "You picked" line; every
  screen's main button is full width; the guides' hellos wrap instead of being cropped.
- **PWA readiness**: the home-screen name "CryptoPaperTrade", install steps for every browser, safe-area insets,
  offline handling with a `/health` probe, and a same-origin-only service-worker cache (#284).
- **Session resilience**: a 30 s reuse window for rotated refresh tokens, token families, a reuse cap of 4, the
  theft signal after the window, and the client's reconnect deadline with Try again (#288, #290, #293, #296,
  #297).
- **Accessibility** (#298): the order form's Buy / Sell button and the leverage chip are named by their visible text
  (axe 4.14).
- **Dependencies** (#295): every package on its newest minor or patch, and most majors; TypeScript 7 and Prisma 8
  held back.
- **Test automation (`TRADING_TEST_PLAN.md` A8) P1–P5**: Postgres integration tests and coverage floors (P1),
  Playwright on the fake feed (P2), testnet parity plus feed parity and spec drift (P3), fast-check and Stryker
  (P4), the prod smoke and log alerts (P5).

### 📋 Planned (Next)

- **Lessons 1–3 makeover** (owner 2026-11-16, `.claude/skills/lesson-authoring`; not built yet). Plan in the
  git-ignored `guided-learning-topics/notes/11-lessons-1-3-makeover-plan.md`.
  - New concepts for Lessons 1–3 as set out in the owner's notes, at a longer length, in our beginner tone with our own wording
    and examples (never their text). The lesson caps are raised to fit.
  - Our extras move to later lessons: money and trust (Nora's notebook), keys and custody (Sneaky Sam), the order
    book's two queues.
  - New quiz types: choose buy or sell, drag and drop, match boxes.
  - Practice paper trades from a card, with a guided arrow and resume.
  - A streak screen on the lesson close, with the Learn panel's counter refreshed after a lesson. A lesson
    already counts as a learning day: it sends `tour_started` (and `tour_completed`), which `Habits` counts
    (since 2026-11-17 any learning event but a rating counts a day, all read at once: a learner holds at most 500).
  - Learners part-way through a lesson have their progress reset. The new Lesson 1 ships as soon as it's written,
    which ends the pilot's 4-week measurement early.
  - The path follows the topic order with our own titles and look; the owner places the practice (dumbbell) lessons
    later. Every unit and lesson title is rewritten in our own words, including today's unit 1 title. Illustrations
    are decided per lesson (no library chosen yet).
- **Lesson 4** of the guided path.
- **Hardening** (`docs/HARDENING_PLAN.md`): H0 done; H1–H11 deferred by the owner (2026-09-30).
- **Phase 2 — Pane view layer**: Extract point→pixel conversion from `DrawingPrimitive` into per-shape `PaneView` classes, decoupling chart-coordinate conversion from canvas rendering. Phase 1 (renderer classes) is complete; Phase 2 would also wire in-progress preview through per-shape renderers and add `SelectionRenderer`.
- **Phase 3–4**: Tool descriptor system + tool variants via property overrides.
- **Additional drawing tools**: Wire remaining placement (polyline, freehand) — Phase 1 refactoring laid per-shape renderer foundation, but polyline and freehand still need placement state machine support.
- **Test automation** (`docs/TRADING_TEST_PLAN.md` A8): P1–P5 done (see Completed above); P6 moved to
  `docs/HARDENING_PLAN.md` (no staging app, 2026-09-30).
- **Phase 4**: Advanced indicators, alerts, multi-symbol watchlist
- **Phase 5**: Live broker integration — Bybit real-money trading (see full spec below)
- **Phase 6**: AI trading bot — 3-role system: Scanner + Analyst + Executor, paper mode only (see full spec below)
- **Phase 6b**: AI bot connected to Bybit live trading — bot places real orders autonomously (requires Phase 5 + Phase 6 proven; see full spec below)

---

## ⚖️ Legal & Compliance Status

> Full code-level legal scan performed: **May 5, 2026**
> Updated for free-only launch: **June 13, 2026**
> Newsletter + CFWA legal sweep: **June 27, 2026**
> Snapshot is self-contained in this section for review portability.

### ✅ Legal Clearances

- **FINMA / Swiss financial regulation**: Not applicable. No real money, no financial intermediation. FinIA, FinSA, AMLA, Banking Act — all N/A for a pure paper trading simulator.
- **Contact email**: `info@cryptopapertrade.com` — set in `TermsPage.tsx` and `PrivacyPage.tsx`.
- **Privacy Policy §11**: GDPR user rights (Art. 15–22) fully enumerated.
- **Privacy Policy §5**: Legal bases for each processing type documented.
- **Tax (current)**: App is free — no Swiss MWST or EU VAT obligations.
- **Consent Audit Trail**: Capture of `termsAcceptedAt` and `termsAcceptedIp` fully implemented in `RegisterPage.tsx` and `schema.prisma`. 🔐
- **Cookie & Storage Notice**: `<CookieBanner />` implemented in `App.tsx`; explicitly discloses `localStorage` and session cookie usage.
- **Terms & Termination**: Force Majeure, Account Termination, and Anti-Scraping clauses added to `TermsPage.tsx`.
- **Data Retention & Removal**: GDPR-compliant "Delete my account" flow and "Data export" (portability) implemented in `SettingsModal.tsx`. Concrete retention periods (30 days purge) documented in `PrivacyPage.tsx`.
- **Third-Party / Data Processing**: DPAs signed with Fly.io, Resend, and Cloudflare. ✅
- **Trademark**: Search performed on swissreg.ch and EUIPO; no conflicting marks for "cryptopapertrade.com". ✅

### 🔴 Blocking — Resolved

| #   | Issue                                          | File(s)          | Priority | Status  |
| --- | ---------------------------------------------- | ---------------- | -------- | ------- |
| 1   | No DPAs signed with Fly.io, Resend, Cloudflare | — (legal action) | Critical | ✅ Done |
| 2   | Bybit API terms for non-commercial use         | — (verification) | Critical | ✅ Done |

### 🟡 Important — Pending Phase 5

| #   | Issue                                                    | File(s)          | Priority  | Status     |
| --- | -------------------------------------------------------- | ---------------- | --------- | ---------- |
| 3   | No legal entity registered (personal liability exposure) | — (legal action) | Important | ⬜ Pending |

---

## 🔌 Phase 5 — Live Broker Integration (Bybit)

> **Status**: Planned · Not started · No implementation until explicitly instructed.

### Summary

Enable users to connect their personal Bybit account via API keys and execute real trades directly from cryptopapertrade.com. The app acts purely as a UI client — it never holds funds. All money stays in the user's own Bybit account. The architecture mirrors how TVP's broker bridge works: Client → cryptopapertrade.com server (signs + validates) → Bybit REST API → user's account.

### Cost Model

- **Bybit API access**: free (public API, no partnership required).
- **Trading fees**: paid by the user to Bybit directly (~0.055% taker / ~0.01% maker) — same as on Bybit.com. cryptopapertrade.com charges nothing.

### Legal / Compliance Position

- Building on Bybit's public API does **not** require a broker-dealer license — the app is a UI, not a money transmitter. Identical legal position to 3Commas, Altrady, and other third-party terminals.
- Bybit ToS explicitly permits third-party API clients.
- Users in jurisdictions where Bybit is restricted (e.g. the US) use the platform at their own legal risk — ToS disclaimer required.
- GDPR / data privacy: API keys are sensitive personal data — encrypted storage + clear privacy policy mandatory.
- A **ToS / liability disclaimer** must gate Live mode activation (user acknowledges real-money risk).

### Architecture

```
User clicks "Buy" (Live mode)
        ↓
cryptopapertrade.com client → POST /api/trading/order (authenticated)
        ↓
Fastify server: validates symbol, looks up encrypted API key, signs request (HMAC-SHA256)
        ↓
Bybit REST API v5 (/v5/order/create)
        ↓
Bybit executes in user's account → response returned to client
        ↓
liveStore updated; positions polled / streamed via Bybit private WebSocket
```

### Steps to Implement

| #   | Task                                                                                                              | Files                               |
| --- | ----------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| 1   | `BybitApiKey` Prisma model — encrypted `apiKey` + `apiSecret` (AES-256-GCM), `testnet: boolean`, linked to `User` | `prisma/schema.prisma`, `config.ts` |
| 2   | `/api/account/api-keys` CRUD routes — save, delete, verify (ping `/v5/account/info`)                              | `routes/account/index.ts`           |
| 3   | `BybitRestClient.ts` — HMAC-SHA256 signing, place/cancel order, fetch positions                                   | `services/BybitRestClient.ts`       |
| 4   | `BrokerAdapter` interface — abstraction layer for Bybit; enables future Binance/OKX support                       | `services/BrokerAdapter.ts`         |
| 5   | Live trading routes — `POST /api/trading/order`, `DELETE /api/trading/order`, `GET /api/trading/positions`        | `routes/trading/index.ts`           |
| 6   | SDK types for live orders + positions                                                                             | `generated/CDSDK/types/index.ts`    |
| 7   | `liveStore.ts` (Zustand, mirrors `paperStore` shape) — holds live positions/orders                                | `store/liveStore.ts`                |
| 8   | Paper ↔ Live mode toggle pill in `TradingPanel` — "LIVE — Real Money" warning banner                              | `TradingPanel.tsx`                  |
| 9   | API Key settings page / modal — paste keys, pick testnet vs mainnet, verify connectivity                          | new settings page                   |

### Key Design Decisions (to confirm before implementation)

| Decision     | Options                                                                        |
| ------------ | ------------------------------------------------------------------------------ |
| Default mode | Testnet (safe default) vs. mainnet opt-in                                      |
| Key storage  | Encrypted in DB (convenient) vs. session-only in memory (safer, more friction) |

### Risks

| Risk                                                      | Severity    | Mitigation                                                          |
| --------------------------------------------------------- | ----------- | ------------------------------------------------------------------- |
| Bug places wrong order                                    | 🔴 Critical | Server validation + order preview confirmation modal                |
| API key leaked in a breach                                | 🔴 Critical | AES-256-GCM at rest, never logged, HTTPS only                       |
| User loses money due to a bug                             | 🔴 Critical | Clear ToS disclaimer; no liability assumed by cryptopapertrade.com  |
| Rate limit exceeded                                       | 🟡 Medium   | Respect Bybit rate limits (10 req/s), queue with backpressure       |
| Stale positions (user trades on Bybit.com simultaneously) | 🟡 Medium   | Poll positions every 5–10 s or subscribe to Bybit private WebSocket |
| Double order on network retry                             | 🟡 Medium   | `orderLinkId` idempotency key per order                             |

---

## 🤖 Phase 6 — AI Trading Bot (3-Role System, Paper Only)

> **Status**: Planned · Not started · No implementation until explicitly instructed.
> **Prerequisite**: Paper trading (Phase 2) ✅ complete — bot trades paper only in Phase 6. Live bot execution requires Phase 5 first.

### Summary

An intelligent, communicative trading bot in two modes — **Supervised** (alerts + awaits approval) and **Autonomous** (full self-execution). Three simultaneous roles: **Scanner** (news + sentiment), **Analyst** (technicals + LLM reasoning in plain English), and **Executor** (order placement, TP/SL, trailing stop, exit logic). Explains every decision like a senior trader.

### Agreed Design Decisions

| Decision                   | Choice                                                    | Rationale                                                                                           |
| -------------------------- | --------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| Trading mode               | **Paper trading only** (Phase 6)                          | Prove bot before touching real money                                                                |
| Bot modes                  | **Supervised** + **Autonomous**                           | User picks per-session or per-symbol                                                                |
| Primary test timeframe     | **15m**                                                   | ~10 clear signals/day; patterns reliable; commission-safe; LLM has time to reason                   |
| Secondary timeframe        | **1h swing** (added once 15m is proven)                   | Cleaner signals, fewer trades, better R:R                                                           |
| Why not 1m scalping        | **Skipped**                                               | 0.07% commission requires >0.14% move to break even — statistically unfavourable; too noisy for LLM |
| News sources (start)       | **CryptoPanic free + CoinDesk/CoinTelegraph RSS = $0/mo** | Free tier sufficient to validate the pipeline                                                       |
| LLM — sentiment pre-filter | **GLM-4-Flash (free)**                                    | Genuinely $0; filters irrelevant headlines before spending a DeepSeek call                          |
| LLM — analysis loop        | **DeepSeek-V3** (~$0.60/mo)                               | GPT-4o-class quality; cheapest frontier model                                                       |
| LLM — final trade decision | **DeepSeek-R1** (~$0.30/mo)                               | Chain-of-thought — shows reasoning step by step; ideal for trade rationale                          |
| Total LLM cost             | **~$0.90/mo** (9 symbols, 24/7)                           | Two-stage pipeline keeps costs minimal                                                              |

### Two-Stage LLM Pipeline

```
News headlines arrive
        ↓
GLM-4-Flash (free): "Is this headline relevant to {symbol}? Yes/No"
        ↓ only if Yes
DeepSeek-V3: full sentiment + market state analysis
        ↓ only when confidence threshold met
DeepSeek-R1: final trade decision (chain-of-thought)
```

### Indicators Already on Server (reusable ✅)

- EMA 9, 21, 200 · MACD 12/26/9 · VWAP — all in `IndicatorCalculator.ts`

### New Indicators to Add

| Indicator                | Purpose                                     |
| ------------------------ | ------------------------------------------- |
| RSI (14)                 | Overbought/oversold detection               |
| Bollinger Bands (20, 2σ) | Volatility squeeze + breakout               |
| ATR (14)                 | Dynamic TP/SL sizing (TP = entry ± 1.5×ATR) |
| Volume MA (20)           | Conviction confirmation                     |
| Swing High/Low detector  | Support/resistance levels                   |

### Candlestick Patterns (`PatternAnalyzer` — new)

Doji · Hammer · Inverted Hammer · Shooting Star · Bullish/Bearish Engulfing · Morning/Evening Star · Marubozu · Inside Bar

### What Needs to Be Built

| Component                            | Location                            | Purpose                                                                              |
| ------------------------------------ | ----------------------------------- | ------------------------------------------------------------------------------------ |
| `BotOrchestrator`                    | `services/BotOrchestrator.ts`       | Scheduler — coordinates all 3 roles on candle close                                  |
| `NewsScanner`                        | `services/NewsScanner.ts`           | Polls CryptoPanic / RSS; 5 min TTL cache                                             |
| `PatternAnalyzer`                    | `services/PatternAnalyzer.ts`       | 8-pattern candlestick detection                                                      |
| Extended `IndicatorCalculator`       | `services/IndicatorCalculator.ts`   | Add RSI, BB, ATR, Volume MA, Swing H/L                                               |
| `LLMReasoner`                        | `services/LLMReasoner.ts`           | Provider-agnostic wrapper (DeepSeek / GLM / OpenAI / Ollama)                         |
| `BotExecutor`                        | `services/BotExecutor.ts`           | Applies decisions to paperStore; trailing stop; exit conditions                      |
| `BotConfig` + `BotLog` Prisma models | `prisma/schema.prisma`              | Per-user config + full reasoning log                                                 |
| Bot WebSocket channel                | `routes/market/index.ts`            | Streams `BotLogEntry` to client in real time                                         |
| `botStore`                           | `store/botStore.ts`                 | Client: running/stopped, reasoning log, pending approvals                            |
| `BotPanel` component                 | `components/dashboard/BotPanel.tsx` | Live reasoning feed, enable/disable, Approve/Reject buttons                          |
| Bot API routes                       | `routes/bot/index.ts`               | `POST /bot/config`, `GET /bot/logs`, `POST /bot/approve/:id`, `POST /bot/reject/:id` |
| SDK types                            | `generated/CDSDK/types/index.ts`    | `BotConfig`, `BotLogEntry`, `TradeRecommendation`, `SentimentSignal`                 |

### Risks

| Risk                           | Severity    | Mitigation                                                               |
| ------------------------------ | ----------- | ------------------------------------------------------------------------ |
| Bot loses large paper balance  | 🟡 Medium   | Max 1% risk/trade; max 3 open positions; auto-pause at 5% daily loss     |
| LLM returns invalid JSON       | 🔴 Critical | Strict JSON schema validation; parse failure → WAIT, never force a trade |
| LLM provider outage            | 🟡 Medium   | Bot pauses gracefully; retries after 5 min                               |
| News API down                  | 🟢 Low      | Analyst proceeds on technicals only                                      |
| Prompt injection via headlines | 🟡 Medium   | Headlines as JSON data only; system prompt immutable                     |
| GLM-5/5.1 adopted prematurely  | 🟢 Low      | Deferred — pricing/API stability not confirmed as of 2026-04-20          |

---

## 🤖 Phase 6b — AI Bot Connected to Bybit Live Trading

> **Status**: Planned · Not started · No implementation until explicitly instructed.
> **Prerequisites**: Phase 5 (Bybit live trading) ✅ + Phase 6 (bot paper-proven, positive results over ≥7 days / ≥50 trades) ✅

### Summary

The paper-proven 15m bot switches its Executor target from `paperStore` to the `BrokerAdapter` (Phase 5), placing real orders in the user's Bybit account. The Scanner, Analyst, LLM pipeline, reasoning log, and BotPanel UI are **identical to Phase 6** — only the Executor's final action changes. This is ~20% additional work on top of Phase 6.

### What Changes vs Phase 6 (Very Little)

| Component               | Phase 6 (paper)                    | Phase 6b (live)                                    |
| ----------------------- | ---------------------------------- | -------------------------------------------------- |
| `BotExecutor.execute()` | calls `paperStore.placeOrder()`    | calls `BrokerAdapter.placeOrder()` → Bybit REST    |
| Trailing stop           | modifies `paperStore` position     | polls Bybit position + amends SL via REST          |
| Exit                    | calls `paperStore.closePosition()` | calls `BrokerAdapter.closePosition()` → Bybit REST |
| Everything else         | identical                          | identical                                          |

### Architecture (full chain)

```
Phase 2 ✅         Phase 5             Phase 6             Phase 6b
Paper trading  →  Real order      →  Proven bot      →  Full autonomous
(paperStore)      routing             logic               live trading
                  (BrokerAdapter)     (paper only)        (BrokerAdapter)
```

### Safety Gates — All Required Before Live Bot Activation

| Gate                        | Detail                                                                                                                                                |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Phase 5 prerequisite        | User must have connected + verified Bybit API keys — enforced in code, not just UI                                                                    |
| Paper mode proven           | Bot must have run paper mode for configurable minimum (default: 7 days + 50 trades) with positive results — stats summary shown before upgrade prompt |
| Explicit confirmation modal | Multi-step: "This bot will place REAL orders with REAL money. Your losses are your own." — user must type confirmation phrase                         |
| Hard daily loss limit       | Bot auto-kills + sends alert if real account drops >X% in a day — cannot be disabled                                                                  |
| Max position size cap       | Never risk more than Y% per trade or Z USDT total across open positions — requires re-confirmation to increase                                        |
| Supervised mode warm-up     | When first switching paper→live, Supervised mode is forced for a configurable warm-up period before Autonomous is unlocked                            |

### Risks

| Risk                                    | Severity    | Mitigation                                                          |
| --------------------------------------- | ----------- | ------------------------------------------------------------------- |
| Bot loses real money due to bad signal  | 🔴 Critical | All Phase 6 safeguards + hard daily loss limit + supervised warm-up |
| Bug in BrokerAdapter routes wrong order | 🔴 Critical | End-to-end tested on testnet first; order preview confirmation      |
| User disables safety gates              | 🔴 Critical | Hard limits enforced server-side — client cannot bypass them        |
| Bybit API outage mid-trade              | 🟡 Medium   | Bot pauses; open positions monitored via polling; user alerted      |
| Phase 6 bot not actually proven         | 🟡 Medium   | Minimum paper period enforced in code before upgrade is offered     |

_Last updated: 2026-05-05 (fixed production API URL baked into client bundle)_

- **Public URL**: **https://cryptopapertrade.com/** (Cloudflare Pages, custom domain, production)
  - API: `https://api.cryptopapertrade.com` → `crypto-dashboard-api.fly.dev` (Fly.io, Singapore region)
  - Client env var: `VITE_API_URL=https://api.cryptopapertrade.com` (set in Cloudflare Pages → Settings → Variables)

- **fix: production API URL now correctly baked into client bundle (05.05.2026)** ✅
  - **Root cause**: Cloudflare Pages "Create deployment" UI button was **redeploying the last build artifact** (same asset hash `b6siP-Yt`) rather than triggering a fresh build. The previous artifact had `https://crypto-dashboard-api.fly.dev` baked in from an older CI run.
  - **Fix**: Created `apps/client/.env.production` with `VITE_API_URL=https://api.cryptopapertrade.com`. Vite automatically loads `.env.production` for every production build — the correct URL is now baked in at the source level regardless of what CI env vars are set. No more dependency on Cloudflare Pages → Settings → Variables being configured correctly.
  - **Deployment**: Clean local build (`pnpm --filter client build`) + direct deploy via `wrangler pages deploy` CLI, bypassing the Pages UI redeploy trap entirely.
  - **Verification**: New asset hash `D0pj68RE` deployed to `cryptopapertrade.com`. Network requests for `/api/auth/refresh`, `/api/auth/me`, `/api/auth/login`, and `/api/market/candles` all resolve to `https://api.cryptopapertrade.com`. `fly.dev` no longer appears anywhere in the live bundle.

- **feat: under construction landing page (04.05.2026)** ✅
  - Added `apps/client/src/pages/UnderConstructionPage.tsx` — uses `AuthLayout` (same deep-navy bg + ambient glow blobs + grid overlay as login page), design tokens from `@/lib/tokens` (no hardcoded hex values), `bg.panel` card, gradient text heading, `color.muted` subtext, brand `CD` mark.
  - `AuthLayout` gained optional `hideFooter?: boolean` prop — under construction page passes `hideFooter` so the footer is suppressed; all other auth pages (Login, Register, etc.) remain unaffected (footer on by default).
  - `App.tsx` — added `/` route pointing to `UnderConstructionPage` so visitors landing on `cryptopapertrade.com` see the page immediately; `*` catch-all also shows it. `Navigate` import removed (no longer used).
  - No call-to-action, no links — intentionally minimal.

- **feat: edit panels for open positions and pending orders (26.04.2026)**
  - **`paperStore.ts`** — two new store actions:
    - `updatePositionExits(positionId, takeProfit | null, stopLoss | null)`: mutates position TP/SL in-place; writes `HistoricalOrder` `'cancelled'` records for any leg being removed or replaced; journal entry _"Updated exits for LONG BTCUSDT — TP: $X / SL: $Y"_.
    - `editPendingOrder(orderId, newTriggerPrice, newUsdtAmount, newTakeProfit, newStopLoss)`: refunds old reserved margin to a scratch balance, recomputes new cost; **insufficient funds path** → moves order to `HistoricalOrder` as `'rejected'` + child TP/SL as `'cancelled'`, journal entries, balance refunded; **valid path** → updates `PendingOrder` in-place, settles balance delta, journal entry.
  - **`PositionEditPanel.tsx`** — new right-column TV-style panel for editing open position TP/SL; header (symbol + "Long 0.0037 @ $77,440"), Exits section (TP/SL toggles + price inputs, direction-aware `AlertTriangle` warnings), Position info block (Leverage, Trade value, Reward, Risk), Confirm + Discard buttons.
  - **`PendingOrderEditPanel.tsx`** — new right-column TV-style panel for editing pending limit/stop orders; header ("BTCUSDT, order …{id}" + "Buy Limit 2 @ 77,500.0"), Price input, Quantity input (units + live USD equivalent), Exits section (TP/SL toggles + inputs), Order info block, inline insufficient-funds `AlertTriangle` banner, Confirm + Discard buttons.
  - **`DashboardPage.tsx`** — new `editTarget` state (`null | { kind: 'position'; positionId } | { kind: 'pending'; orderId }`); right column conditionally renders `PositionEditPanel` or `PendingOrderEditPanel` instead of `TradingPanel` using the same width-spring `AnimatePresence` pattern; `onEditPosition` / `onEditPendingOrder` callbacks passed to `OrderAccountManagementPanel`; Discard/close restores prior state.
  - **`OrderAccountManagementPanel.tsx`** — new optional props `onEditPosition` / `onEditPendingOrder`; hover-reveal `Pencil` icons added to **TP** and **SL** cells in the Positions table (calls `onEditPosition`); hover-reveal `Pencil` added to the limit/stop-price cell for `kind === 'pending'` rows in the Orders table (calls `onEditPendingOrder`).

- **fix: bracket Orders badge + TV-style activation journal entries** ✅
  - `OrderAccountManagementPanel` — Orders tab badge now counts **all** active order rows:
    `pendingOrders.length + inactivePendingExitRows.length + exitOrderRows.length`
    (previously `inactivePendingExitRows` was excluded — badge showed 1 instead of 3 for a bracket).
  - `usePendingOrderMonitor` — after a bracket limit/stop order fills, two additional system
    journal notes are appended (one per activated exit leg):
    `Take-Profit order activated — {sideLabel} {symbol} @ ${price}`
    `Stop-Loss order activated — {sideLabel} {symbol} @ ${price}`
    These are read-only system entries (isUserNote: false), mirroring TVP's activation log.
    Journal order: fill entry first, then TP activation, then SL activation (newest-first in view).

- **feat: drag-to-resize bottom panel + chart pane splitters**
  - Added TV-style `bottom-widgetbar-handle` resize for `OrderAccountManagementPanel` via Framer `MotionValue`.
  - Added `ResizeSplitter` overlays for `2h`, `2v`, `3h`, and `4` layouts.
  - Persisted per-layout pane sizes in `layoutStore.paneSizes`.

- **fix: Orders tab — TV-style immediate archive (25.04.2026)**
  - Removed `ORDER_FILLED_ARCHIVE_MS` constant and the 60 s `now` ticker (`setInterval`).
  - Filled rows are no longer delayed — they move to `status === 'filled'` immediately on execution.
  - Removed the time-delay archive path entirely (no `setInterval`, no `ORDER_FILLED_ARCHIVE_MS`).
  - `OrderSubTab` type initially had `'filled'` removed (reverted in a later pass — see 01.05.2026 Orders Filled sub-tab entry).
  - **Current state (post-revert)**: Orders → Filled sub-tab restored; filled rows are visible in both Orders → Filled and Order History → Filled. Orders top-level badge counts active rows only (pending + exit-order).
  - Dead `setInterval` ticker removed permanently; the `'filled'` filter logic is immediate and synchronous.

- **fix: PR code review issues (25.04.2026)** ✅
  - `BybitWebSocketManager.ts` — `unsubscribe()` now calls `sendUnsubscription(key)` **before** `this.subscriptions.delete(key)`. Previously the key was removed from the map first, causing `sendUnsubscription` to no-op (it reads from the map) — Bybit would never receive the unsubscribe message.
  - `paperStore.ts` — `leverage` in the `fresh` fallback object and the v0→v1 migration both corrected from `10` to `1`, matching the store's initial state (`leverage: 1`) and the interface docs ("Default 1 = no leverage"). Previously users migrating from v0 or falling back to `fresh` would unexpectedly get 10× leverage.
  - `OrderAccountManagementPanel.tsx` — Collapse/Expand button gate changed from `size !== 'collapsed'` to `size !== 'hidden'`. The old condition hid the button exactly when the panel was collapsed, making it impossible to re-expand without another UI path. Now the Expand button is visible when collapsed.
  - `vite.config.ts` — `unsafe-inline` in `script-src` is intentional and required: `@vitejs/plugin-react` injects an inline `<script type="module">` preamble for React Fast Refresh globals; removing it breaks HMR entirely with "can't detect preamble". The existing comment already documents this accurately. Dev CSP is served only by the Vite dev server — never in production.

- **feat: TV-style edit pencils — pre-fill & post-fill orders (30.04.2026)** ✅
  - `OrderAccountManagementPanel.tsx` — added `group` class to `motion.tr` elements in both the Positions table and Orders table so `group-hover:opacity-100` transitions work correctly on hover.
  - **Post-fill (open positions)**: pencil icons on the **Take Profit** and **Stop Loss** columns in the Positions tab call `onEditPosition(pos.id)` to open `PositionEditPanel` (TP/SL edit for that position).
  - **Orders tab — Working exit rows** (synthetic TP/SL rows from open positions): pencils on the **Limit Price** cell (TP row) and **Stop Price** cell (SL row) also call `onEditPosition(ex.positionId)` → same `PositionEditPanel`.
  - **Pre-fill (pending orders)**: pencils added to the **TP** and **SL** columns for pending order rows (call `onEditPendingOrder(orderId)` → `PendingOrderEditPanel` to edit price, qty, and exits).
  - **Orders tab — Inactive exit rows** (pre-fill TP/SL attached to pending orders): pencils on the **Limit Price** cell (TP row) and **Stop Price** cell (SL row) call `onEditPendingOrder(ex.positionId)` (positionId stores the parent pending order ID), opening the same `PendingOrderEditPanel`.
  - Result: every editable row type — pending main orders, their inactive TP/SL pre-fills, and Working TP/SL rows from open positions — now has a hover-reveal pencil that routes to the correct edit panel.

- **fix: edit panel UX — pre-fill, toggle direction, qty mode, cancel records (30.04.2026)** ✅
  - **Pre-filled inputs** — `PositionEditPanel` and `PendingOrderEditPanel` price/qty inputs changed from `type="number"` to `type="text"` + `inputMode="decimal"`. Root cause: `fmtMktPrice` uses `toLocaleString` which produces comma-formatted strings like `"77,495"` — `type="number"` inputs reject the comma and show blank. The existing `.replace(/,/g, '')` parse already handled commas, so switching to `type="text"` was the only fix needed.
  - **Toggle direction** — `Toggle` component `<span>` thumb anchor changed to `right: '2px'` with `transform: translateX(-12px)` when ON (green visible, thumb slides left) and `transform: translateX(0px)` when OFF (gray visible, thumb sits right). Previously `left`-anchored with `translateX(12px)`/`translateX(2px)` — visually reversed from the intended green-left/gray-right pattern.
  - **USD ↔ Units mode in `PendingOrderEditPanel`** — added `qtyMode: 'units' | 'usd'` state and `usdInput` state (initialised from `order.usdtAmount`). `ArrowLeftRight` swap button converts the current value numerically to the other unit on click (no reset). Derived `newQty` / `newUsdtAmount` computed from whichever mode is active; the equivalent in the other unit is shown below the input as a hint.
  - **Cancel records on TP/SL removal** (`paperStore.ts`, `updatePositionExits` + `editPendingOrder`):
    - Changed condition from `pos.takeProfit != null` (loose equality — fails when value is `undefined` because `undefined == null` is `true` in JS) to `!!pos.takeProfit` (strict truthy check handles both `undefined` and `null`).
    - This fixes: toggling the TP or SL off in the edit panel and confirming now correctly writes a `'cancelled'` `HistoricalOrder` record, making it appear in **Orders → Cancelled** and **Order History → Cancelled**.
    - Same fix applied to the `editPendingOrder` path for pending orders.
    - Net rule: cancel record is written **only when a leg is explicitly removed** (toggle off → `null`). Editing to a new price is a silent in-place update — no cancel record written.

- **test: Section 2 (Limit Orders) — full manual pass complete (01.05.2026)** ✅
  - All 19 limit-order test cases (2.1–2.5) now marked ✅ in `TRADING_TEST_PLAN.md`.
  - **2.4.6** — Cancel Working TP after fill: TP moved to Cancelled; SL remains Working; Journal logs `Take-Profit cancelled for LONG BTCUSDT @ $X`. ✅
  - **2.4.7** — Cancel Working SL after fill: SL moved to Cancelled; TP remains Working; Journal logs `Stop-Loss cancelled for LONG BTCUSDT @ $X`. ✅
  - **2.4.8** — Filled parent row absent from Orders tab immediately after fill; visible only in Order History → Filled. ✅ (TV cross-check ✅)
  - **2.4.9** — TP triggers: position closed, SL sibling-cancelled in Order History → Cancelled (commission = 0), Journal shows auto-close PnL badge. ✅ (TV cross-check ✅)
  - **2.4.11** — Manual close with both TP + SL active: position closed, **two** sibling cancel rows (TP + SL) appear in Order History → Cancelled; TV Trading Journal confirms matching TP + SL cancel confirmations; Balance History shows correct close entry. ✅ (TV cross-check ✅)
  - **2.5.1** — TP below limit trigger price: inline error `"Take-Profit must be above entry price for Long"` shown; submit blocked. ✅ (TV cross-check ✅)
  - **2.5.2** — SL above limit trigger price: inline error `"Stop-Loss must be below entry price for Long"` shown. ✅ (TV cross-check ✅)
  - **2.5.3** — Symbol switch after placing limit: existing order stays correctly symbol-scoped; multi-symbol positions (BTCUSDT + ETHUSDT) render independently in Positions tab. ✅
  - **2.5.4** — Limit order exceeding balance: `"Insufficient balance"` inline error + red margin-over-balance state. ✅

- **fix: PR code review issues — Bybit params error, TS18048, linting, a11y, UX guards (01.05.2026)** ✅

  ### Bybit `/market/kline` params error (`apps/server/src/routes/market/index.ts`)
  - `BYBIT_INTERVAL_MAP` converted to a `const` object so TypeScript can narrow its value type.
  - `AllowedInterval` = `keyof typeof BYBIT_INTERVAL_MAP`; `ALLOWED_INTERVALS_SET` and `isAllowedInterval()` type-guard derived from the map — single source of truth, no drift between validation and upstream values.
  - **Category fallback retry**: `fetchHistoricalCandles` iterates `['linear', 'spot']`. If Bybit returns `retCode 10001` (`params error`) for `linear` it retries with `category=spot`, logs a warning, and returns the successful result. Any other error or exhausted retries throws as before, resulting in a `502` to the client.
  - `BybitKlineResponse.result` typed as optional to match actual Bybit error payloads.
  - URL built with `URLSearchParams` (safer query construction).
  - Two new tests added to `market.test.ts`: interval mapping + `category=linear` first; fallback to `category=spot` on params error.

  ### TypeScript TS18048 (`apps/client/src/components/dashboard/PendingOrderEditPanel.tsx`)
  - After the existing `if (!order) return ...` guard, a `const activeOrder = order` binding is introduced. All closure-based and derived references (swap-mode handler, qty/margin calculations, desc label) now use `activeOrder` — TypeScript can prove non-null without additional assertions.

  ### ESLint ignore patterns (`eslint.config.js`)
  - Changed bare-string patterns (`'dist'`, `'node_modules'`) to glob patterns (`'**/dist/**'`, `'**/node_modules/**'`) so they match nested paths (e.g. `apps/server/dist/`).
  - Added `'generated/**'` to ignore the workspace-root `generated/CDSDK/` directory.
  - Eliminates all 219 false-positive lint errors in `apps/server/dist/` and the Prisma-generated type declarations.

  ### `PositionEditPanel.tsx` — accessibility, `inputMode`, Confirm guard
  - `Toggle` component: added `label: string` prop wired to `aria-label`; caller passes `"Enable take profit"` / `"Enable stop loss"` so screen readers can distinguish the two switches.
  - TP and SL `<input>` elements: added `inputMode="decimal"` for correct mobile numeric keyboard (was missing unlike other fields in the app).
  - `confirmDisabled` derived value: `true` when `tpWarning || slWarning || (tpEnabled && !tpVal) || (slEnabled && !slVal)`. Confirm button wired to `disabled={confirmDisabled}` — prevents silently removing a leg when the toggle is ON but the input is empty/zero, and blocks submission when a direction warning is active.

  ### `PendingOrderEditPanel.tsx` — accessibility, dynamic labels, Confirm guard
  - `Toggle` component: same `aria-label` fix as `PositionEditPanel`.
  - TP/SL warning messages: replaced hardcoded `"limit price"` with `priceReferenceLabel = activeOrder.type === 'stop' ? 'stop price' : 'limit price'` so stop orders show the correct field name in the error text.
  - `confirmDisabled` guard: covers `insufficientFunds || tpWarning || slWarning || (tpEnabled && !tpVal) || (slEnabled && !slVal)`. Replaces the old `disabled={insufficientFunds}`-only check.

  ### `OrderAccountManagementPanel.tsx` — duplicate pencils, phantom buttons
  - **Duplicate pencil on STOP rows**: `limitPrice` column pencil was rendered for all pending orders (`isPending`). STOP orders have their trigger price in the `stopPrice` column, which already had its own pencil. Fixed: `limitPrice` pencil now only renders when `isPending && type === 'limit'`; `stopPrice` pencil unchanged at `isPending && type === 'stop'`.
  - **Phantom buttons when callbacks undefined**: all `onEditPosition?.(...)` and `onEditPendingOrder?.(...)` optional-chain patterns replaced by explicit `onEditPosition && <button onClick={() => onEditPosition(...)} ...>` guards. Pencil buttons are not rendered at all when the parent has not wired up the edit callbacks — no focusable controls that silently do nothing.

- **docs: test automation tier mapping — full test plan annotated (01.05.2026)** ✅
  - **Decision: three-tier test pyramid adopted for all current and future test plan sections.**
  - **T1 · Vitest** (`paperStore.test.ts` / `layoutStore.test.ts`): pure Zustand store unit tests — Vitest + jsdom, no DOM rendering. Covers all business logic: balance math, order lifecycle, TP/SL triggers, bracket cancellations, cancel records, journal content, sibling-cancel logic, pending order fills, localStorage hydration. Approx. 80% of test cases across Sections 1–4, 7, 10 (store sync), 11.
  - **T2 · RTL** (new file `components/__tests__/*.test.tsx`): component integration tests — Vitest + `@testing-library/react` (already installed as dev dep). Renders components in jsdom and asserts rendered HTML / simulates events. Covers: form validation error messages, toggle label changes, badge counts, sub-tab filtering, modal open/close, button disabled states, column picker localStorage pref. Uses `vi.useFakeTimers()` for the 3 s reset-confirm auto-cancel (Section 8.7).
  - **T3 · Playwright** (install with `pnpm dlx create-playwright` scoped to `apps/client` when Section 5+ is ready): real Chromium against the running dev server. Covers: live WebSocket price feed (Sections 6, 9.1–9.4, 9.6–9.8), network offline states (1.7.8, 9.6), CSS animations / maximize-restore (4.12–4.13), Web Audio API sounds (4.14–4.16), visual regression for icon sizes and pixel layout (Section 5), chart crosshair / time-range sync (10.4.4–10.4.7), PaneHeader live price (10.5.1–10.5.2), browser tab title (6.9).
  - **Workflow** (repeating after each manually-passed section): map each test case to T1/T2/T3; write all T1 cases as new `describe('Section N ...')` blocks in `paperStore.test.ts`; write T2 cases in `components/__tests__/TradingPanel.test.tsx` or `OrderAccountManagementPanel.test.tsx`; mark T3 as `// TODO: Playwright` until the framework is set up; run `pnpm test` — all tests must be green before moving to the next section.
  - **Test plan updated**: `Tier` column added to every table across all 11 sections + tier legend added to file header. Also corrected stale 7.2.3 wording to reflect current behavior: filled rows are visible in **Orders → Filled** and **Order History → Filled** while the top Orders badge remains active-only.
  - **Files changed**: `docs/TRADING_TEST_PLAN.md`, `docs/APP_LOG.md`

- **test: T1 (Vitest) + T2 (RTL) automated tests for Sections 1 & 2 — 277 tests green (01.05.2026)** ✅
  - **Scope**: Sections 1 (Market Orders) and 2 (Limit Orders) of `TRADING_TEST_PLAN.md` — all T1 and T2 cases automated; T3 cases remain as `// TODO: Playwright`.
  - **`paperStore.test.ts`** extended with two new `describe` blocks totalling ~40 new T1 unit tests:
    - Section 1: journal entry format, SHORT sell, qty calculation, TP-only / SL-only auto-close, both-legs manual close
    - Section 2: `placeLimitOrder` balance reservation, fill sequence, cancel refund, sell-limit SHORT, full bracket lifecycle (pre-fill leg cancels, parent cancel, post-fill activation, TP/SL auto-close, manual close with 2 sibling cancels), symbol-scope isolation
  - **`TradingPanel.test.tsx`** (new file) with ~20 T2 RTL component tests:
    - Section 1: Margin/Commission preview, Buy clears input, Sell side, Units toggle, TP/SL toggle reveals bordered input, button disabled when qty empty, Insufficient balance error, all four TP/SL directional validation errors, qty=0 keeps button disabled
    - Section 2: Limit tab shows pre-filled price, TP below/above trigger validation, limit > balance error
  - **All 277 tests pass** (188 client + 89 server); lint clean after removing unused helpers.
  - **Behaviour clarification captured**: 1.7.1 — the app disables the submit button when qty is empty (no inline error text); test plan Notes updated to reflect this.
  - **Files changed**: `apps/client/src/store/__tests__/paperStore.test.ts`, `apps/client/src/components/dashboard/__tests__/TradingPanel.test.tsx`, `docs/TRADING_TEST_PLAN.md`, `docs/APP_LOG.md`

- **feat: TVP-style journal detail for edited parent/child orders (01.05.2026)** ✅
  - **`paperStore.ts`** — replaced the single generic edit journal line with **delta-aware multi-entry logs** for both `updatePositionExits()` and `editPendingOrder()`.
  - **Open position exit edits** now produce:
    - a summary entry describing exactly what changed, e.g. `Modified LONG BTCUSDT exits — TP $55,000.00 → $56,000.00, SL $48,000.00 → $47,000.00`
    - per-leg confirmation entries for changed children, e.g. `Take-Profit modification confirmed — LONG BTCUSDT @ $56,000.00`
    - cancel-style entries when a leg is removed, e.g. `Stop-Loss cancelled for LONG BTCUSDT @ $47,000.00`
  - **Pending parent-order edits** now produce the same richer structure:
    - parent summary includes **price / qty / reserved margin / TP / SL** deltas
    - child TP/SL legs get their own **added / modification confirmed / cancelled** entries when changed
    - if the edit is a true no-op (no numeric changes), no extra journal noise is written
  - **Helper functions** added in `paperStore.ts`:
    - optional-number equality guards to avoid floating-point noise
    - shared formatters for pending side/type labels and exit labels
    - small journal builders for position-exit edits and pending-order edits
  - **Tests** — `paperStore.test.ts` now covers:
    - editing TP/SL on an open position
    - removing a TP child from an open position
    - editing a pending order's parent + child exits together
    - removing a pending TP child
    - confirming that no-op pending edits do **not** add journal noise

- **feat: Orders Filled sub-tab parity + active Orders badge count (01.05.2026)** ✅
  - **`OrderAccountManagementPanel.tsx`**
    - Added `filled` back to `OrderSubTab` so filled historical rows are visible in **Orders → Filled** (while still present in **Order History**).
    - Updated Orders data composition to include all historical statuses (`filled` / `cancelled` / `rejected`) together with pending + synthetic exit rows.
    - Added `activeOrdersBadgeCount` for the top Orders tab badge so it counts **active rows only** (`pending` + `exit-order`), excluding historical rows.
  - **Behavior parity verified**
    - Post-fill bracket state now mirrors TV expectation shown in screenshots: parent is historical filled, only TP/SL children remain active, and top badge shows **Orders 2** (not 3).
  - **Tests**
    - Added `apps/client/src/components/dashboard/__tests__/OrderAccountManagementPanel.test.tsx` with RTL coverage for:
      - Orders sub-tab counts including `Filled`
      - filled row visibility in both Orders and Order History
      - top Orders badge staying at `2` when parent is filled and only TP/SL children remain active
    - Local run: `pnpm --filter client test -- OrderAccountManagementPanel.test.tsx` passed.
  - **Docs**
    - Updated `docs/TRADING_TEST_PLAN.md` Section 3 manual status and marked **3.4.1 / 3.4.2** as ✅ with screenshot-backed notes.

- **docs: consistency sweep — APP_LOG + TRADING_TEST_PLAN alignment (01.05.2026)** ✅
  - **APP_LOG.md — Design Agreements corrected to match current code:**
    - `OrderAccountManagementPanel` tab count corrected from **4** to **5** (Positions · Orders · Order History · Balance History · Trading Journal).
    - Tab #4 renamed from `History (ClosedTrade)` to **Balance History** (`BalanceEvent[]`). The ClosedTrade `history` array exists in `paperStore` state but has no dedicated UI tab; the Balance History tab (`balancehistory`) shows `balanceLog` events (Time · Balance Before · Balance After · Realized P&L · Action).
    - Orders sub-tabs updated to `All | Working | Inactive | Filled | Cancelled | Rejected` — `Filled` was restored in the 01.05.2026 Orders parity feature, but the design section still listed the old 25.04.2026 set.
    - Removed the stale "**`Filled` sub-tab has been removed**" and "**excluded from the Orders tab entirely**" bullet (superseded by the Orders Filled sub-tab parity entry).
    - Added **Top Orders badge** clarification: counts active rows only (`pending` + `exit-order`); historical filled/cancelled/rejected rows do not inflate the headline count.
    - Fixed the **fix: Orders tab — TV-style immediate archive (25.04.2026)** history entry to accurately describe the intermediate state and note the subsequent revert.
    - Tab badge counts line updated to replace "working only" with "active rows only (pending + exit-order)".
  - **TRADING_TEST_PLAN.md — test cases updated:**
    - **7.1.4** — expected result and notes updated: Orders tab **does** have a `Filled` sub-tab; market fill appears in Orders → Filled + Order History → Filled; Orders top badge = 0.
    - **7.2.3** — heading and expected result updated: verify filled limit row appears in both Orders → Filled and Order History → Filled; Orders badge = 0 after fill.
  - **Total tests: 280 green** (191 client · 89 server — incremented from 277 by the 3 OrderAccountManagementPanel RTL tests).

- **fix: review follow-ups — shared UI typing + SymbolBar trade toggle semantics (01.05.2026)** ✅
  - `WarningText.tsx`, `NumericInput.tsx`, `FieldLabel.tsx`, and `SoundSettings.tsx` now use explicit `import type` React types instead of `React.*` namespace references, avoiding TS namespace errors under the automatic JSX runtime.
  - `FieldLabel.tsx` now renders dedicated `label` / `p` / `span` branches so `htmlFor` is only ever passed to a real `<label>` element.
  - `SymbolBar.tsx` — the **Trade** pill now uses native `disabled` semantics when the trading panel is already open, instead of remaining a focusable clickable no-op. Result: cleaner keyboard/screen-reader behavior and clearer reopen semantics.
  - Added `apps/client/src/components/dashboard/__tests__/SymbolBar.test.tsx` (2 RTL tests):
    - Trade button is disabled (and does not call `onToggleTrading`) when the panel is already open.
    - Trade button is enabled and calls `onToggleTrading` when the panel is closed.
  - Local verification run after these fixes:
    - `pnpm --filter client build` ✅
    - `pnpm --filter client test --run` ✅ (**266/266 client tests green**)

---

### test: automate Section 3 stop-order tests — T1 + T2 (01.05.2026)

**Context:** All Section 3 stop-order test cases were previously manually verified. This session writes the T1 + T2 automation layer, bringing the full test suite to **211 client tests (all green)**.

**New tests added:**

#### `paperStore.test.ts` — `Section 3 — Stop Orders` describe block (15 T1 tests)

| Group                            | Tests | What they cover                                                                                                                                                                                                                                |
| -------------------------------- | ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 3.1 Stop Buy placement and fill  | 4     | `placeStopOrder` creates correct pending order + debits balance; fill flow → Long position + empty pendingOrders + journal entry; Order History entry has `status=filled`, `type=market`, `commission>0`; slippage fill at price above trigger |
| 3.2 Stop Sell placement and fill | 3     | Pending stop sell (`side=sell`, `type=stop`, correct `triggerPrice`); fill opens Short; journal "Stop order filled — Short…"; slippage fill at price below trigger                                                                             |
| 3.3 Cancel stop order            | 2     | `cancelPendingOrder` fully refunds balance, clears `pendingOrders`, journal "Cancelled STOP…"; cancelled order entry has `stopPrice` preserved + timestamps                                                                                    |
| 3.4 Stop with TP+SL bracket      | 4     | `pendingOrder.takeProfit`/`.stopLoss` stored; fill → position has both + pendingOrders empty; activation journal entries written; cancel bracket → 3 Cancelled rows + full balance refund                                                      |
| 3.5 Multiple stops coexist       | 2     | 4 concurrent `placeStopOrder` calls → all 4 in `pendingOrders`, balance = `10000 − 4×(margin+commission)`, 4 "Placed STOP…" journal entries; insufficient-balance guard returns `null` without adding to `pendingOrders`                       |

**Helper:** `fillStop(orderId, fillPrice)` extracted inside the describe block — mirrors `usePendingOrderMonitor` fill sequence (`fillPendingOrder` → `placeOrder(skipJournal=true)` → `addJournalNote` + TP/SL activation entries).

#### `TradingPanel.test.tsx` — `Section 3 — Stop Orders (T2 · RTL)` describe block (5 T2 tests)

| Test                        | What it covers                                                                                                            |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| 3.5.1 warning               | Switch to Stop tab, Buy side, type price below market → amber banner contains "will fill immediately" + "Use a Limit Buy" |
| 3.5.2 warning               | Switch to Stop tab, Sell side, type price above market → banner contains "will fill immediately" + "Use a Limit Sell"     |
| 3.5.1 no-warning            | Stop Buy above market (correct direction) → `queryByText(/will fill immediately/)` returns null                           |
| 3.5.2 no-warning            | Stop Sell below market (correct direction) → no warning banner                                                            |
| Insufficient balance (stop) | Enter 20000 USD on Stop tab → "Insufficient balance" validation error                                                     |

**TRADING_TEST_PLAN.md updated:** Section 3 preamble note changed from "automation not yet written" to automation status summary with file names and test counts.

**Total client tests: 211 green** (up from 196 before this session).

---

### feat: preserve all form state (amount, price, TP/SL) across TradingPanel close/reopen (01.05.2026)

**Context:** Closing the TradingPanel (✕) then reopening it caused all form inputs — amount, price, TP, SL and their toggles — to reset, forcing the user to re-enter their order setup. Tab and side were already preserved (lifted state), but the form fields lived in local component state and were lost on unmount.

**Root cause:** `TradingPanel` was rendered inside `AnimatePresence` and fully unmounted when `tradingPanelOpen` became `false`. Every reopen was a fresh mount with empty initial state.

**Fix (`DashboardPage.tsx`):**

- Removed `TradingPanel` from the `AnimatePresence`/conditional-render block
- `TradingPanel` is now **always mounted** (when `!editTarget`) in a standalone `motion.div`
- The wrapper animates `width` and `opacity` between `256/1` (open) and `0/0` (closed) — identical visual transition, no unmount
- Edit panels (PositionEditPanel / PendingOrderEditPanel) remain in their own separate `AnimatePresence` block, unchanged
- The `key={`${activePane}-${symbol}`}` prop on `TradingPanel` itself is untouched — a symbol or pane switch still triggers React to unmount + remount, resetting all form inputs as intended

**What is preserved across close/reopen (same symbol):**

- Amount / qty and qty mode (USD vs units)
- Price input (Limit/Stop orders)
- TP and SL values + their enabled/disabled toggle state
- Tab (Market / Limit / Stop) and Side (Buy / Sell)

**What still resets on symbol change:** Everything (key remount).

**TRADING_TEST_PLAN.md:** 4.4 expected result updated — "form inputs (qty/price/TP/SL) are empty" corrected to "all form inputs preserved exactly as left".

**Tests: 211/211 green** (no new tests written — behaviour is a mount/unmount architectural change; existing T2 tests verify the rendered state).

**Note:** Side persistence (`initialSide`/`onSideChange`) landed in the same 01.05.2026 pass. Combined with the always-mounted TradingPanel wrapper, close/reopen now preserves tab + side + form inputs; symbol change still resets via `key={`${activePane}-${symbol}`}`.

---

### fix: PR code review issues — TradingPanel isVisible selector gating removed (02.05.2026) ✅

**Issue 1 — `OrderAccountManagementPanel.tsx` JSDoc comment:** The JSDoc block above the `fmtMktPrice` usage was already correctly worded — no code change needed (confirmed correct in consistency sweep).

**Issue 2 — `TradingPanel.tsx` `isVisible` selector gating:**

- **Root cause**: the `isVisible` prop (passed from `DashboardPage`) was used to gate four pane-store selectors, returning `null`/`false` when the panel was hidden. Because the parent `motion.div` animates `width`/`opacity` over ~0.2 s, flipping `isVisible` to `false` at the moment of close caused `latestPrice`, `isConnected`, `bid`, and `ask` to blank out mid-animation — visually resetting prices and spread in the fade-out.
- **Fix**:
  - Removed `useRef` import (was only used for the `lastVisibleMarketRef` cache).
  - Replaced the four gated `useStore` calls + the `lastVisibleMarketRef` cache pattern with four simple, unconditional `useStore` calls (`latestPrice`, `isConnected`, `bid`, `ask`). The panel is always mounted (never unmounted on close), so there is no reason to gate subscriptions.
  - Removed the `isVisible` prop entirely from `TradingPanelProps` and the component destructuring — it served no purpose beyond the now-deleted selector gating.
- **`DashboardPage.tsx`**: removed the `isVisible={isTradingPanelVisible}` prop from the `<TradingPanel>` call site. `isTradingPanelVisible` is still used for the wrapper `motion.div` animation and the `inert`/`aria-hidden` attributes.
- **Result**: prices, spread badge, and order-info fields remain stable throughout the entire open/close animation.
- **Tests**: 266/266 client tests green; `pnpm --filter client build` ✅.

---

### docs: consistency sweep — panel rename + stale info (02.05.2026) ✅

- **Panel header label updated throughout**: `OrderAccountManagementPanel` UI label corrected from `"Paper Trading"` to `"Order & Account Management"` in all APP_LOG design-agreement sections. Note added: component file/code references remain `OrderAccountManagementPanel.tsx` / `OrderAccountManagementPanel`.
- **Account Settings modal**: leverage field updated from `"Display only"` to **interactive 12-button selector** (1x–125x, Bybit style); amber badge shows current multiplier; high-leverage warning (>25x); **"Save" button is now functional** (commits `draftLeverage` to `paperStore.leverage`). Commission: read-only display only.
- **Key Files table**: `OrderAccountManagementPanel.tsx` description updated to reflect the renamed panel label and full tab list.
- **ASCII layout diagram**: updated to show `Order & Account Management (OrderAccountManagementPanel)`.
- **marketStore bid/ask section note**: updated — `TradingPanel.tsx` now reads `bid`/`ask` unconditionally (no `isVisible` gating; 2 `useStore` calls, not 8).

---

### fix: wrong-symbol SL closure prevention — 4.18 incident safety hardening (02.05.2026) ✅

**Incident summary (4.18):**
During testing, a BTC LONG position with a manually typed SL of `7800` (intended `78000`) was incorrectly auto-closed. Root cause was two bugs compounding:

1. **Symbol-switch bug** — `useTPSLMonitor` subscribed only to `paneStores[0]`. After switching pane 0 to ETHUSDT, BTC positions were evaluated against the ETH price feed instead of a BTC feed. An ETH price near `7500` satisfied the typo SL of `7800` and triggered a spurious close.
2. **Typo guard absent** — there was no input-level check to block or warn when an SL/TP value was an order of magnitude away from the live price.

**Fix 1 — `useTPSLMonitor.ts` (per-symbol feeds):**

- Refactored from a single `paneStores[0]` subscription to **4 independent subscriptions** — one per pane store.
- Each subscription reads `layoutStore.panes[i].symbol` and filters positions by that symbol only.
- Extracted `evaluatePanePositions(paneIndex, latestPrice, bars, onClosed?)` as an **exported** pure helper for direct unit testing without mounting the hook.
- `paneStores.map((store, i) => store.subscribe(...))` returns 4 unsubscribers, all cleaned up on unmount.

**Fix 2 — `sltpSanity.ts` (new file — pure helper):**

- `src/lib/sltpSanity.ts` — exports `computeSLTPWarnings(value, execPrice, livePrice, field)`.
- **Typo guard**: flags when `|value − livePrice| / livePrice > TYPO_DEVIATION_THRESHOLD` (default `0.8` = 80%).
- **Large-distance guard**: flags when `|execPrice − value| / execPrice > SL_MAX_DISTANCE` (default `0.1` = 10%, SL only).
- Returns `{ typoWarning: string | null, largeDistanceWarning: string | null }`.
- Guard for `livePrice ≤ 0`, `execPrice ≤ 0`, `NaN` and non-finite inputs — returns both null.

**Fix 3 — `TradingPanel.tsx` (blocking confirm modal — Option B):**

- Added import: `computeSLTPWarnings` from `@/lib/sltpSanity`.
- Added state: `slConfirmPending` / `slConfirmBypassed`.
- Added derived block: `slSanity`, `tpSanity`, `hasSanityWarning` (computed after `formatPnl`, before handlers).
- `handleExecute` now gates on `hasSanityWarning && !slConfirmBypassed` — sets `slConfirmPending = true` and returns early on first click.
- Confirm modal (`data-testid="sl-confirm-modal"`) renders inside `AnimatePresence` below the immediate-fill warning. Shows `typoWarning` and/or `largeDistanceWarning` text. "Confirm SL/TP anyway" button (`data-testid="sl-confirm-anyway"`) sets `slConfirmBypassed = true` and re-runs execute inline.
- "Cancel" button sets `slConfirmPending = false` and `slConfirmBypassed = false` — resubmitting shows the modal again.
- `handleSideChange` and `handleTabChange` reset both confirm state flags.

**New files:**

- `src/lib/sltpSanity.ts` — pure sanity helper (102 lines)
- `src/lib/__tests__/sltpSanity.test.ts` — 21 unit tests, all green

**Modified files:**

- `src/hooks/useTPSLMonitor.ts` — full rewrite, per-symbol multi-pane subscriptions, `evaluatePanePositions` exported
- `src/hooks/__tests__/useTPSLMonitor.test.ts` — extended with multi-pane isolation + 4.18 regression blocks (7 new tests)
- `src/components/dashboard/TradingPanel.tsx` — SL/TP sanity gate + confirm modal added
- `src/components/dashboard/__tests__/TradingPanel.test.tsx` — Section 1.7.11 block (7 new tests)

**Tests: 317/317 green** (`pnpm --filter client test --run`).

**TRADING_TEST_PLAN.md:** 1.7.11, 1.7.12, 4.19, 4.20 added.

---

### refactor: rename slSanity → sltpSanity for clarity (02.05.2026) ✅

The helper and test file introduced in the 4.18 safety-hardening fix were renamed to better reflect their scope — the module guards **both** SL and TP inputs, not just SL.

**Renamed files:**

- `src/lib/slSanity.ts` → `src/lib/sltpSanity.ts`
- `src/lib/__tests__/slSanity.test.ts` → `src/lib/__tests__/sltpSanity.test.ts`

**Updated references:**

- `src/components/dashboard/TradingPanel.tsx`: import path updated to `@/lib/sltpSanity`; no logic changes.
- `sltpSanity.test.ts`: describe-block title updated from `slSanity unit tests` to `sltpSanity unit tests`.

**Tests: 317/317 green** (`pnpm --filter client test --run`); lint clean.

---

### test: automate Section 5.6 — unknown symbol fallback for CryptoIcon + SymbolPair (02.05.2026) ✅

**Context:** Test plan case 5.6 was ⬜ — the expected outcome also contained a stale claim ("USDT shows text badge 'US'") because USDT was added to `CRYPTO_ICON_URLS` after the row was written.

**Changes:**

- **`CryptoIcon.test.tsx`**: added USDT `?url` mock (was missing — needed for `SymbolPair` tests that render `<SymbolPair base="BTC" quote="USDT">`). Added `SymbolPair` to the import. Added a new `SymbolPair — unknown symbol fallback (5.6)` describe block with 7 tests:
  - Both base and quote unknown → no `<img>` rendered
  - Both unknown → 'FO' and 'NE' text badges both present
  - Unknown base (lowercase) → uppercased to 'FO'
  - Unknown quote (lowercase) → uppercased to 'NE'
  - Known base + unknown quote → 1 `<img>` (BTC) + 1 text badge ('NE')
  - 1-letter symbol → doesn't crash, renders single-char badge
  - USDT renders as `<img>` (real icon in map, not a text badge) — corrects the stale plan note

**TRADING_TEST_PLAN.md:**

- 5.6 expected outcome corrected (removed stale "USDT shows text badge 'US'" claim; noted USDT has a real icon).
- 5.6 status updated to ✅ with result note pointing to both existing `CryptoIcon.test.tsx > unknown symbol` coverage and the new `SymbolPair` describe block.
- Preamble updated: "5.1–5.6 manually verified — all ✅. 5.7 still pending."

**Tests: 324/324 green** (`pnpm --filter client test --run`).

---

### test: automate Section 5 symbol pair icons — 5.1–5.5 + 5.7 (T2 · RTL) (02.05.2026) ✅

**Context:** Sections 5.1–5.5 and 5.7 were marked T3 · Playwright (pixel-level) with no automated structural coverage. Now supplemented by T2 · RTL tests that verify the correct `base`/`quote` props are passed to `SymbolPair` across all rendering contexts.

**New file:** `src/components/dashboard/__tests__/Section5SymbolPairIcons.test.tsx` (16 tests)

**Mock strategy:** `@/components/ui/CryptoIcon` is mocked entirely — `SymbolPair` renders as `<span data-testid="symbol-pair" data-base={base} data-quote={quote} />`. This avoids framer-motion/SVG complexity in jsdom while still asserting the correct structural prop values.

**Key fix during implementation:** 5.2 initial test set `paneStores[0].setState({ symbol: 'ETHUSDT' })` but `SymbolBar` reads symbol from `layoutStore.panes[activePane].symbol`, not paneStore. Fixed by using `useLayoutStore.setState((s) => ({ panes: s.panes.map((p, i) => i === 0 ? { ...p, symbol: 'ETHUSDT' } : p) }))`.

**Coverage by sub-section:**

- **5.1** — SymbolBar trigger renders `SymbolPair`, dropdown has one row per `SYMBOLS` entry, all use `quote="USDT"` (3 tests)
- **5.2** — trigger shows `base="BTC"` for BTCUSDT; shows `base="ETH"` after `layoutStore` symbol change (2 tests)
- **5.3** — Positions tab: BTC position shows `base="BTC"` + `quote="USDT"`, empty state doesn't crash (3 tests)
- **5.4** — Orders tab: pending order row shows `base="BTC"` + `quote="USDT"` (2 tests)
- **5.5** �� Order History tab: filled order shows `SymbolPair`, `quote="USDT"`, cancelled row also renders it (3 tests)
- **5.7** — BTC + ETH both present in Positions, BTC still shows `base="BTC"` when active pane is ETH, exactly 2 `SymbolPair`s for 2 positions (3 tests)

**TRADING_TEST_PLAN.md + APP_LOG.md:** Section 5 preamble updated to "5.1–5.7 manually verified — all ✅". Rows 5.1–5.7 note T2 · RTL structural coverage via `Section5SymbolPairIcons.test.tsx`.

**Tests: 340/340 green** (`pnpm --filter client test --run`).

---

### feat: TV-style Orders bench lifecycle — session-scoped TTL cleanup (02.05.2026) ✅

**Context:** The Orders tab was showing all historical `filled`/`cancelled`/`rejected` records indefinitely — identical to Order History. TVP treats Orders as a temporary working bench: terminal rows appear briefly after the event, then auto-evict. On page refresh the bench resets entirely.

**Behaviour implemented (mirrors TV):**

- **Working / Inactive** rows: always on the bench, never auto-expire.
- **Filled / Cancelled / Rejected** rows: appear in Orders immediately after the event; auto-evict after **120 seconds (2 minutes)** measured from the row's `closingTime`.
- **Page refresh**: bench resets entirely — terminal rows are gone from Orders but permanently visible in Order History.
- **All sub-tab in Orders**: live reflection of the current bench (working + inactive + any terminal rows still within TTL). Count drops as rows expire.
- **Main Orders badge** (tab bar): counts working + inactive only — never includes terminal bench rows.
- **Order History tab**: completely unchanged — always shows the full persistent `orders` array.

**Changes — `OrderAccountManagementPanel.tsx` only. Zero store changes.**

- Added module-level constants: `SESSION_START = Date.now()` (session anchor; resets on every page load — gives the refresh-clean behaviour for free) and `BENCH_TTL_MS = 120_000`.
- Added `now` clock state + 30-second `setInterval` inside the component to drive reactive expiry mid-session.
- Added `isBenchHistoricalOrder(o: HistoricalOrder): boolean` helper: `o.closingTime >= SESSION_START && o.closingTime + BENCH_TTL_MS > now`.
- `allOrderDisplayRows`: historical rows pre-filtered through `isBenchHistoricalOrder` — terminal rows outside the TTL window are simply not in the bench array, so all sub-tab counts are automatically correct.
- `activeOrdersBadgeCount` on the main tab bar: unchanged — already counted only `pending` + `exit-order` kinds (working + inactive).
- **Visual treatment for bench terminal rows**: row rendered at `opacity-60` + small amber `Clock` icon alongside the status pill — signals "this row is temporary and will clear shortly".

---

### `fix: persist bottom-panel drag height across page refresh (02.05.2026)` ✅

**Problem:** The drag-to-resize handle position reset to the default 208 px height on every page refresh because `panelHeightPx` was plain `useState(PANEL_HEIGHTS.open)` — never written to storage.

**Solution:** Piggybacked on the existing `cd-layout` localStorage key (Zustand `layoutStore` with `persist` middleware — same store that already holds pane sizes).

**Changes:**

- **`layoutStore.ts`**
  - Added `bottomPanelHeight: number` field (default `208`) to `LayoutState`.
  - Added `setBottomPanelHeight(height: number)` action.
  - Added merge guard in `persist.merge`: if `bottomPanelHeight` is missing or `< 80` (old `cd-layout` payload without this field), it falls back to `208` — safe zero-migration hydration.

- **`DashboardPage.tsx`**
  - Added `const setBottomPanelHeight = useLayoutStore((s) => s.setBottomPanelHeight)`.
  - `panelHeightPx` `useState` initializer changed from `PANEL_HEIGHTS.open` to `() => useLayoutStore.getState().bottomPanelHeight` — reads the persisted value once at mount.
  - `panelHeightMV` `useMotionValue` seed changed from `PANEL_HEIGHTS.open` to `useLayoutStore.getState().bottomPanelHeight` — panel opens at its last-used height immediately, before any spring animation fires.
  - `handlePanelHandlePointerUp`: extracts committed height into `const committed = Math.round(panelHeightMV.get())`, passes it to both `setPanelHeightPx(committed)` and `setBottomPanelHeight(committed)`.

**Result:** Drag the handle, refresh — panel reopens at exactly where it was left. 340/340 tests green (no test changes needed — no new user-visible branch, store change is additive).

---

### docs: TRADING_TEST_PLAN SELL/BUY terminology alignment (03.05.2026) ✅

- Updated `docs/TRADING_TEST_PLAN.md` wording to prioritize **user-facing** labels (`Sell` / `Buy`, `TV SELL` / `TV BUY`) in test execution steps and expectations.
- Kept technical `bid`/`ask` terms only where they are explicitly helpful (quote mapping notes and spread tooltip context), so testers can match on-screen labels without losing precision.
- Key sections aligned:
  - **Dual-platform setup** + **Setup checklist** tolerance/parity language
  - **Section 6** price-parity wording (`Sell/Buy` vs TVP `SELL/BUY` at same timestamp)
  - **Section 9** renamed to `Sell/Buy Prices & Spread in TradingPanel` with row wording updated to on-screen labels
  - Minor consistency updates in regression notes where wording previously led with `bid/ask`
- Scope: **documentation only** (no runtime logic change, no API/store changes, no behavior change).

---

### feat: cap leverage at 10× for learning-app safety (04.05.2026) ✅

- **`paperStore.ts`**
  - Added `export const MAX_LEVERAGE = 10` constant.
  - `CRYPTO_LEVERAGE_OPTIONS` trimmed from `[1,2,3,5,10,15,20,25,50,75,100,125]` → `[1,2,3,5,10]`; `CryptoLeverage` union type updated automatically.
  - Persist version bumped `1` → `2`; new `v1 → v2` migration clamps any stored `leverage > 10` to `Math.min(leverage, MAX_LEVERAGE)` on hydration — old snapshots with high leverage are silently corrected without data loss.
- **`OrderAccountManagementPanel.tsx`**
  - Button grid changed from 12-button `grid-cols-6` to 5-button `grid-cols-5`.
  - Removed the `draftLeverage > 25` high-leverage warning block (unreachable with the new cap).
- **`docs/TRADING_TEST_PLAN.md`** — row 8.3 updated to describe the 5-button selector with max 10×; row 8.5 rewritten to test leverage button selection (old "Save disabled" assertion no longer applies).
- **`docs/APP_LOG.md`** — Design Agreements updated to reflect the 5-button selector and 10× cap.

---

### fix: code-review hardening — leverage validation & test-plan corrections (04.05.2026) ✅

Four issues surfaced in a Copilot PR review and are now resolved.

#### `apps/client/src/store/paperStore.ts`

- **`CRYPTO_LEVERAGE_OPTIONS` single source of truth** — last element changed from the hardcoded literal `10` to `MAX_LEVERAGE`. If `MAX_LEVERAGE` is ever updated the options array updates automatically, eliminating the risk of the cap and the selector drifting apart.
- **`setLeverage` runtime cap** — `setLeverage: (v) => set({ leverage: v })` replaced with a guarded version that clamps the incoming value to `[1, MAX_LEVERAGE]` and rejects non-finite inputs (`NaN`, `Infinity`, negative). The cap can no longer be bypassed via direct store calls at runtime.
- **v1→v2 migration defensive validation** — the previous migration used `...p` spread, which silently preserved any corrupted field from the stored snapshot (e.g. `balance: -Infinity`, `positions: "broken"`). Replaced with the same field-by-field defensive validation pattern already used in the v0→v1 path:
  - `balance` — validated `>= 0` finite number; falls back to `STARTING_BALANCE`.
  - `positions` / `history` — filtered through `isPositionSnapshot` / `isClosedTradeSnapshot` guards.
  - `pendingOrders` / `orders` / `balanceLog` / `journal` — Array check; falls back to `[]`.
  - `realizedPnl` — `Number.isFinite` guard; falls back to `0`.
  - `leverage` — `Number.isFinite && >= 1` guard + `Math.min(round(v), MAX_LEVERAGE)` clamp; falls back to `1`. Prevents 0, negative, NaN, and Infinity from corrupted snapshots reaching qty calculations.

#### `docs/TRADING_TEST_PLAN.md`

- **Section 2.1 table malformed** — a stray `1.1.2` row from Section 1.1 had leaked into the Section 2.1 table as its header row, making the separator row (`| ----- | ...`) be treated as the first data row. Removed the stray row and added the correct `| # | Action | Expected | Status | TV ✓ | Tier | Notes |` header.
- **Section 2.1.5 tolerance `$1` → `$5`** — the "Within $1" claim in the Notes column and the `TV cross-check 2.1.5` callout were internally inconsistent with the example values shown ($77,673.8 vs $77,677.4 ≈ $3.6 apart). Updated to `Within $5` / `within $5` to match the observed data.

---

### security: audit hardening P0/P1/P2 — all 11 findings implemented (2026-06-28) ✅

- **P0 — Shadow DB URL**: hardcoded string → `SHADOW_DATABASE_URL` env var
- **P0 — Rate limit**: 20/15m added to `/api/auth/refresh`
- **P0 — HSTS**: `max-age=63072000; includeSubDomains; preload` in Helmet
- **P0 — Zod schemas**: `SettingsModal` username/email/password validation
- **P0 — .gitignore**: `.env` added to `apps/client/.gitignore`
- **P1 — CSP**: custom directives per-app, `POST /api/csp-violation` endpoint, CSP meta tag in `index.html`
- **P2 — Admin newsletter**: email masking with "Show emails" toggle
- **P2 — Password maxLength**: 72→256 across all server (4) + client (3) schemas
- **P2 — .gitignore**: `.env.*` pattern in root
- **Admin email gating**: `/admin/newsletter` restricted to `ADMIN_EMAIL` on server (403) + client redirect; `ADMIN_EMAIL` env var in config.ts with no default

### feat: admin menu item in TopBar (2026-06-28) ✅

- ShieldCheck icon + "Admin" label in user dropdown, visible only when `user.email === VITE_ADMIN_EMAIL` (the owner's address)
- Navigates to `/admin/newsletter` on click

### fix: duplicate verification email — root cause found and fixed (2026-06-28) ✅

**Root cause:** After successful registration, the user was redirected to `/unverified` (via `ProtectedRoute` → `emailVerifiedAt` null check). The "Resend verification email" button on that page triggered a second email via `POST /api/auth/resend-verification` ~2 seconds after registration.

**Changes to `apps/server/src/routes/auth/index.ts`:**

- **In-memory dedup lock** (`registrationLocks` Set) — rejects concurrent requests for the same email with 429
- **Prisma `$transaction`** — user + verification token created atomically; token creation failure rolls back user creation
- **Delete-then-create** — `deleteMany` stale tokens before `create`, guaranteeing exactly one valid token per registration
- **Shared email-sent guard** (`emailSentGuard` Set with 5-minute TTL) — both `/register` and `/resend-verification` check this guard before sending. Resend within the TTL window returns a success message but skips the actual email send
- **Structured logging** with `correlationId` (`randomUUID()`) at every handler step — lock check, DB transaction, email send — for debugging duplicate-request issues

**Changes to `apps/client/src/pages/RegisterPage.tsx`:**

- Removed `useRef` + `useCallback` double-submit guard — protection is now fully server-side (simpler, more reliable)

**Server logs confirm single request, single email per registration.** 1 email received in final test (a `+test` alias of the owner's mailbox).

---

### feat: drawing tools — trendline system (2026-07-11) ✅

Completed the MVP trendline drawing system with full interaction lifecycle and TV-style toolbar.

**Architecture:**

- `DrawingPrimitive` — `ISeriesPrimitive` implementation for canvas rendering via `TrendlineRenderer` + `hitTest`
- `useDrawingInteraction` — state machine (`IDLE` → `DRAWING` → `PLACING_A` + pointer capture for drag/resize)
- `drawingStore` — Zustand w/ `persist` (`cd-drawings` localStorage key) — drawings survive page refresh

**Implemented:**

- Trendline placement: click A → preview via crosshair move → click B to commit
- Selection via `hoveredObjectId`, click-on-handle, click-on-body
- Handle drag to resize endpoint, body drag to translate entire line
- Properties toolbar (`DrawingPropertiesMenu`) at trendline midpoint with drag-to-reposition
- Line color, text color, label, line width (1/2/3/4 px), line style (solid/dashed/dotted)
- Dash/dot gap spacing scales with `lineWidth`
- Lock drawing (prevents move/resize)
- Delete via keyboard (`Delete`/`Backspace`) and toolbar button
- Clone with 32px downward offset (computes price delta via `priceToCoordinate`/`coordinateToPrice`)
- Visual order (z-index reorder: front/back/forward/backward)
- Right-click exits drawing mode and restores previous tool
- Escape cancels in-progress placement or deselects
- Only user-set label renders on canvas (auto price-change pill removed)
- Hover legend hidden during active drawing placement
- All popups (color picker, width, style, label, kebab) positioned inside toolbar (`absolute left-0 top-12`)
- `data-drawing-hover`/`data-drawing-active` attributes on chart div
- TV-style line style dropdown (solid/dashed/dotted SVG previews in `<table>`)
- KebabMenu with Clone + Visual Order submenu (TVP `<table>`)
- Cursor variant submenu + line tool submenu in LeftToolbar (right-click)
- Crosshair, Rectangle, Fibonacci toolbar buttons removed (UI-only with no implementation)

**New files:**

- `apps/client/src/lib/drawing/types.ts`
- `apps/client/src/lib/drawing/DrawingPrimitive.ts`
- `apps/client/src/lib/lineTools.tsx`
- `apps/client/src/store/drawingStore.ts`
- `apps/client/src/hooks/useDrawingInteraction.ts`
- `apps/client/src/components/drawing/DrawingPropertiesMenu.tsx`
- `apps/client/src/components/drawing/KebabMenu.tsx`
- `apps/client/src/components/drawing/ColorPicker.tsx`
- `apps/client/src/lib/cursors.tsx`
- `docs/DRAWING_TOOLS.md`

**All checks pass:** server + client type-check, lint, 490 tests.

---

## 🔭 Future Release Ideas

### idea: ATM-style bracket strategies — research (04.05.2026) ⬜

> **Status: research only — no implementation planned yet.**

#### Background

NinjaTrader's ATM (Advanced Trade Management) is a bracket-template system. Before entry the user selects a named strategy; the moment the fill happens, the full exit plan (multiple profit targets + stop management) fires automatically.

#### What cryptopapertrade.com currently has vs. ATM

| Feature                             | cryptopapertrade.com now                       |
| ----------------------------------- | ---------------------------------------------- |
| Single TP per position              | ✅ `position.takeProfit`                       |
| Single SL per position              | ✅ `position.stopLoss`                         |
| OCO sibling-cancel when TP/SL hits  | ✅ `closePosition` + `siblingCancelOrders`     |
| Full 100% close when TP/SL triggers | ✅ `useTPSLMonitor`                            |
| Partial close (netting path)        | ✅ exists when user places opposite-side order |
| Multiple profit targets             | ❌ `Position` holds only one `takeProfit`      |
| Trailing stop                       | ❌ not supported                               |
| Auto Break-Even (ABE)               | ❌ not supported                               |
| Named strategy templates            | ❌ not supported                               |
| Scale-out by qty per target         | ❌ not supported                               |

#### Proposed scoped version for a future release

1. **Multiple profit targets (up to 3)** — replace `takeProfit?: number` on `Position` with `targets: { price: number; pct: number }[]`; `useTPSLMonitor` evaluates each target independently and calls a partial close for each hit.
2. **Auto Break-Even (ABE)** — simple toggle on `Position`: after TP1 fires, stop auto-moves to `entryPrice + offset` (one-shot, then removes itself). Teaches the "risk-free trade" concept visually.
3. **Named strategy templates** — a separate `strategyTemplatesStore` (Zustand + persist, key `cd-strategy-templates`); does NOT reset when the paper account resets. Stores named sets of targets + SL + ABE toggle. Template selector dropdown in `TradingPanel` pre-fills the exit section.

#### Explicitly out of scope (defer or skip)

- Trailing stop — complex monitor math, defer to a later iteration.
- NinjaTrader tick/contract quantity model — not applicable; cryptopapertrade.com is USDT-denominated.
- ATM strategy nesting / parent-child inheritance — too complex for a learning-app context.

#### Open questions before planning

1. **Max targets** — 3 enough, or N?
2. **Trailing stop** — same as ABE, or later?

---

### idea: real Bybit account integration (live trading milestone) — research (04.05.2026) ⬜

> **Status: research only — no implementation planned yet.**

#### What this milestone is

Allow users to connect their own Bybit API key and place **real orders with real money** directly from cryptopapertrade.com, using the same TradingPanel UI they already know from paper trading.

#### Required features (all must ship together as an atomic milestone)

| Feature                                             | Notes                                                                                                                                                                        |
| --------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **API key management**                              | Encrypted storage server-side (never in `localStorage`); user can add/revoke keys; scoped to `order` + `position` permissions only — no withdrawal permission ever requested |
| **Bybit REST API — place / cancel real orders**     | `POST /v5/order/create`, `POST /v5/order/cancel`; map to existing `placeOrder` / `cancelPendingOrder` abstractions                                                           |
| **Bybit WebSocket — live position & order updates** | `private` channel: `order`, `position`, `execution`; replaces `paperStore` state for live mode                                                                               |
| **Separate live-mode state**                        | A new `liveStore` (or adapter layer) isolated from `paperStore` — paper and live accounts must never mix                                                                     |
| **Real balance feed**                               | Bybit `wallet` WebSocket channel; replaces the paper `$10,000` starting balance                                                                                              |
| **Real commission tiers**                           | Maker/taker rates from user's Bybit VIP level, not the fixed `0.07%` paper rate                                                                                              |
| **Order book (depth ladder)**                       | See section below — becomes essential for real trading; tied to this milestone                                                                                               |
| **Risk warnings & real-money disclaimers**          | Legal requirement before any real order can be placed; modal confirmation on first live order                                                                                |
| **"Live mode" indicator**                           | Persistent badge in the UI so the user always knows they are in live mode, not paper mode                                                                                    |

#### Order book — dependency of this milestone

The order book is **not needed for paper trading** (fills are instant, no real liquidity), but becomes **essential for live trading**:

- **Slippage visibility** — market orders fill through multiple price levels; depth shows the effective fill price before submission.
- **Limit order placement** — users need to see stacked bids/asks to decide where to place TP/SL levels intelligently.
- **Spread at size** — the current SELL/BUY widget shows top-of-book only; real orders larger than the top-of-book quantity face a wider effective spread.
- **Stop-hunt zones** — thin areas in the book show where price is likely to spike and reverse; core educational value for real trading.

**Implementation notes when the time comes:**

- Bybit WebSocket topic: `orderbook.50.{symbol}` (50 levels) — sufficient for display; `orderbook.200` for deeper analysis.
- Render as a depth ladder (price levels + cumulative volume bars) in a resizable panel, consistent with the existing panel system.
- Add to `BybitWebSocketManager` as an opt-in subscription (only active in live mode or when the panel is visible) to avoid unnecessary bandwidth.

#### Open questions before planning

1. **API key security** — server-side encrypted storage (AES-256 + user-specific key derived from JWT) vs. user-managed (user stores key themselves, enters on each session)?
2. **Scope of live mode** — full parity with paper (all order types) on day 1, or market orders only to start?
3. **Paper + live simultaneously** — can a user run both accounts side-by-side (split panels), or is it one mode at a time?

---

## 📋 Planned — Not Yet Implemented

---

### plan: user settings modal + account deletion lifecycle (06.05.2026) ✅

### plan: sync paper trading state to DB (14.06.2026) 🔄

- **Goal**: Move paper trading state from `localStorage`-only to server-side persistence in PostgreSQL.
- **Progress**:
  - [x] Server: Updated `schema.prisma` with `stopPrice`, `takeProfit`, `stopLoss`, `commission`, `margin`, `rejectionReason` on `Order` and `Trade`.
  - [x] Server: Created `apps/server/src/routes/paper/index.ts` with Account/Order/Trade CRUD.
  - [x] SDK: Added `SyncAccountResponse`, `SyncOrderResponse`, `SyncTradeResponse` to types.
  - [x] SDK: Created `paperApi` for server-side interaction.
  - [x] Client: Integrate `paperApi` into `paperStore.ts` (netting sync, order sync, position sync).
  - [x] Client: Implement initial migration from `localStorage` to DB for existing users.
  - [x] Client: Sync reconciliation via `refId` for UI stability.
  - [x] Client: Add "Syncing..." status indicator in the UI.

> **Session context**: Completed Paper Trading Phase 3 synchronization core architecture. Implemented
> end-to-end sync for netting, removed legacy ID filters, and unified the Order-to-Position lifecycle.

---

### feat: Exgen-themed landing page + features page + CTA section (2026-06-17) ✅

**Files created:**

- `apps/client/src/pages/LandingPage.tsx` — hero with glow blobs, laptop mockup, stats strip, 3 alternating feature highlights, learning path, dashboard preview, CTA
- `apps/client/src/pages/FeaturesPage.tsx` — sticky anchor nav, 5 detail sections (Charts, Trading, Account, Real-time Data, Cross-platform), Why CPT section, CTA
- `apps/client/src/components/CtaSection.tsx` — shared floating-illustration component used by both pages
- `apps/client/src/assets/home-bg.svg` — 2.2 MB background ambient pattern (1920×3985)
- `apps/client/src/assets/cta-illustration.svg` — 12.7 kB vector illustration (1392×340)

**Files modified:**

- `apps/client/src/components/AuthLayout.tsx` — added `home-bg.svg` overlay, ambient glow blobs, removed `overflow-hidden` from wrapper
- `apps/client/src/components/Footer.tsx` — changed from normal flow to `position: absolute; bottom: 0` to stick to viewport bottom
- `apps/client/src/App.tsx` — registered `/` → LandingPage, `/features` → FeaturesPage; removed old under-construction placeholder
- `apps/client/src/index.css` — Exgen palette: `bg.deep`, `bg.page`, `bg.navy`, `bg.panel`, `color.glow`, `color.white` CSS custom properties; `html`/`body` height fix
- `apps/client/src/lib/tokens.ts` — matching JS token map
- `apps/client/vite.config.ts` — Workbox `maximumFileSizeToCacheInBytes` → 4 MiB to precache home-bg.svg

**Refactored to Exgen tokens:** Auth pages (Login, Register, ForgotPassword, ResetPassword, Unverified, VerifyEmail, VerifyEmailChange), LegalLayout, dashboard components (OrderAccountManagementPanel, PendingOrderEditPanel, PositionEditPanel, SettingsModal, SoundSettings, SymbolBar, TickerBar, TopBar, PaneHeader, ChartLayoutPicker, LeftToolbar)

**Session fixes:**

- Footer `bottom: -8.5rem` → `bottom: 0` (was pushing footer below viewport)
- LandingPage hero wrapper dropped `overflow-hidden` (was clipping ambient glow blobs)
- FeaturesPage Account / Real-time Data / Cross-platform sections reformatted from single-line to multi-line style objects

### feat: landing page stats strip + hero refinements (2026-06-26) ✅

**Hero section:**

- Left column (tagline "Paper trade crypto, FREE") — `gap-6` → `gap-4` (1rem), `items-center` → `items-start`
- Outer flex row — added `overflow: hidden` inline style
- Hero image switched from `complete-mac-removed-bg.png` → `hero-mac.png` → `hero-mac-app.png`
- Hero image wrapper: `width: 68rem` → `55rem` → `36rem`, `height: auto`, `overflow-hidden` retained

**Stats strip (3 cards):**

- All three stat icons replaced with `<img>` tags — `9crypto.svg`, `realtime-data.svg`, `visual-balance.svg`
- Wrapper gradient background removed (transparent) for all three; wrapper sized to `width: 12rem; height: auto`
- Ambient glow blob (`absolute -right-8 -top-8 ...`) removed from each card
- Removed unused `group` class from stat cards
- Removed unused lucide imports (`BarChart3`, `Zap`, `Wallet`)
- "Crypto Pairs" stat: value changed from `"9"` to `"9 crypto pairs"`, label changed from `"Crypto Pairs"` to `"more are being added"`
- `9crypto.svg` image gets `margin-bottom: 1rem`

**Footer:**

- Copyright text color: `${color.muted}60` → `color.muted` (full opacity, matching other footer links)

**Files modified:**

- `apps/client/src/pages/LandingPage.tsx`
- `apps/client/src/components/Footer.tsx`

---

### feat: Tier 3 — Performance (2026-06-26) ✅

**Code splitting:**

- Replaced all 14 static page imports in `App.tsx` with `React.lazy()` — each page is now its own chunk, loaded only on navigation
- DashboardPage chunk reduced from 356 KB → 398 KB separate chunk (no longer in main bundle)
- Wrapped `<AnimatePresence>` in `<Suspense fallback={<PageFallback />}>`
- Created `PageFallback.tsx` — branded loading spinner (matches AuthLayout background, purple spinning Loader2 icon)

**Lazy-loaded images:**

- Added `loading="lazy"` to 5 below-the-fold images in `LandingPage.tsx`: `chartImg`, `papertradingImg`, `cryptoPairsImg`, `realtimeDataImg`, `visualBalanceImg`
- Added `loading="lazy"` to `ctaIllustration` in `CtaSection.tsx`

**Files created:**

- `apps/client/src/components/PageFallback.tsx`

**Files modified:**

- `apps/client/src/App.tsx`
- `apps/client/src/pages/LandingPage.tsx`
- `apps/client/src/components/CtaSection.tsx`

---

### feat: Tier 2 — Trust & Conversion (2026-06-26) ✅

**Privacy Policy link in CookieBanner:**

- Added `<Link to="/privacy">Privacy Policy</Link>` to the cookie notice text in `apps/client/src/components/CookieBanner.tsx`

**Trust badges in Footer:**

- Created `apps/client/src/components/TrustBadges.tsx` — 3 trust badges (256-bit Encryption, No Real Money, Bybit Live Data) using custom SVG icons
- Placed in `apps/client/src/components/Footer.tsx` before the nav links
- Footer background changed from gradient to `bg.panel` (`#25234e`), added `zIndex: 1`

**PWAInstallBanner layout restructure:**

- Moved title "Install cryptopapertrade.com" inside platform branches
- Android branch: restructured to `flex items-center justify-between` — title + description in one div, Install button as sibling
- Removed `mt-3` from Install button for tighter spacing

**Files created:**

- `apps/client/src/components/TrustBadges.tsx`

**Files modified:**

- `apps/client/src/components/CookieBanner.tsx`
- `apps/client/src/components/Footer.tsx`
- `apps/client/src/components/PWAInstallBanner.tsx`

---

### infra: Cloudflare Web Analytics — cookieless analytics (2026-06-26) ✅

- Enabled Real User Measurements (RUM) via Cloudflare Dashboard for `cryptopapertrade.com`
- Beacon auto-injected at the edge — no code changes needed
- Confirmed beacon firing on production site (`static.cloudflareinsights.com`, 200 OK in incognito)
- CFWA is cookieless — no cookie banner or Privacy Policy changes required
- GA4 deferred until post-launch conversion tracking is needed

**No files changed.**

---

### docs: legal page updates for newsletter + CFWA (2026-06-27) ✅

**PrivacyPage** — full sweep for newsletter waitlist and CFWA disclosures:

- **§3 — What We Collect**: Added newsletter subscription data row (email, SHA-256 token hash, consent IP + timestamp, GDPR Art. 7)
- **§5 — Legal Basis**: Added `Consent (Art. 6(1)(a) GDPR)` for newsletter with withdrawal via unsubscribe link
- **§6 — How We Use Data**: "password reset only" → "password reset and newsletter confirmation/verification"
- **§7 — Data Retention**: Added newsletter subscriber retention (pending → 30-day purge, verified → until unsubscribe)
- **§8 — Cookies**: Added CFWA disclosure (cookieless, `cf` query param, respects DNT)
- **§9 — Third-Party Processors**: Resend now includes "newsletter confirmation"; Cloudflare includes "Cloudflare Web Analytics"
- `lastUpdated` bumped to June 27, 2026, version 1.1

**TermsPage** — minor updates:

- **§10 — Third-Party Services**: Resend includes "newsletter confirmation"; Cloudflare includes "Cloudflare Web Analytics"
- `lastUpdated` bumped to June 27, 2026, version 1.1

**Other fixes:**

- `index.html` — extended `data-rh="true"` to all OG/Twitter/description/canonical fallback tags so react-helmet-async replaces them in-place (not true on React 19, where it only appends: fixed 2026-11-26, see that entry)
- `TermsPage.tsx` — fixed period spacing ("purposes . Simulated" → "purposes. Simulated")

**Back link**: LegalLayout uses `navigate(-1)` — verified correct for all navigation flows (Footer → legal page, cross-links between legal pages, direct visits).

**Files modified:**

- `apps/client/index.html`
- `apps/client/src/pages/PrivacyPage.tsx`
- `apps/client/src/pages/TermsPage.tsx`

---

### feat: replace custom drawing system with lightweight-charts-drawing library (2026-07-21) ✅

Replaced the fragile custom `ISeriesPrimitive` drawing system (~3,500+ lines) with `lightweight-charts-drawing` v0.1.1 (MIT, 68 tools). The library plugs directly into lightweight-charts v5 via the same `ISeriesPrimitive` API.

**Key changes:**

- `ChartPanel.tsx` — removed `DrawingPrimitive` + `useDrawingInteraction` hook + `drawingStore` usage. Added `DrawingManager` creation per pane with `attach()`, persistence via `exportDrawings()`/`importDrawings()`, symbol-based localStorage keys (`cd-drawings-{symbol}`).
- `drawingManager.ts` — thin wrapper with `TOOL_MAP` (tool ID translation), `restoreDrawings()`, `persistDrawings()`, `getPersistenceKey()`.
- `MultiChartArea.tsx` — removed drawing-related props; added `onDrawingManagerReady` callback per pane.
- `DashboardPage.tsx` — `handleToolChange` now calls `manager.setActiveTool(TOOL_MAP[toolId])` on the active pane's manager. `handleBinAction` calls `manager.clearAll()`. Removed `handleExitDrawingMode`, `handleEraserExit`, `useDrawingStore`.
- `LeftToolbar.tsx` — removed `BinToolMenu` import and bin context menu (bin click still calls `clearAll`).

**Deleted files (~3,500+ lines):**

- `apps/client/src/lib/drawing/` (entire directory: types, DrawingPrimitive, HitTarget, coordinates, renderers, textLayout, interactionTolerance)
- `apps/client/src/components/drawing/` (entire directory: DrawingPropertiesMenu, KebabMenu, ColorPicker, TextDrawingEditor, BinToolMenu)
- `apps/client/src/hooks/useDrawingInteraction.ts`
- `apps/client/src/store/drawingStore.ts`
- `apps/client/src/store/__tests__/drawingStore.test.ts`
- `apps/client/src/lib/__tests__/drawingCoordinates.test.ts`
- `apps/client/src/lib/__tests__/drawingTextLayout.test.ts`

**Known gap:** Existing persisted drawings in `localStorage['cd-drawings']` are lost (schema change). Acceptable at early stage.

**Files created:**

- `apps/client/src/lib/drawingManager.ts`

**Gates:** lint ✅, type-check ✅, test (490) ✅, format ✅

---

### feat: mobile/tablet responsive layout — panel defaults, overlays, toolbar toggle, scroll fixes (2026-07-22) ✅

**Problem:** The dashboard was desktop-only — fixed at 152px chrome, 256px sidebar, no breakpoint handling. On mobile/tablet (< 1024px) the chart had ~223px of usable space and panels overflowed or clipped.

**Changes — `useMediaQuery` hook (new):**

- `apps/client/src/hooks/useMediaQuery.ts` — generic `matchMedia` hook used by `DashboardPage` for mobile breakpoint detection.

**Changes — `DashboardPage.tsx` (layout orchestration):**

- **TradingPanel starts closed on mobile**: `useState` seeded with `matchMedia('(max-width: 1023px)')` — defaults `tradingPanelOpen = false`.
- **OrderAccountMgmt starts collapsed on mobile**: `panelSize` seeded as `'collapsed'` (36px header) instead of `'open'` (208px).
- **LeftToolbar starts collapsed on mobile**: `leftToolbarOpen` defaults to `false`.
- **TradingPanel full-width overlay on mobile**: uses `x` translation (`0 → '100%'`) with `absolute inset-0 w-full` so the panel slides in from the right at full viewport width. Desktop unchanged (`width: 0 → 256`).
- **LeftToolbar collapsible**: wrapped in `motion.div` with `width: 44 ↔ 0` animation. Toggle controlled by hamburger button in SymbolBar.
- **Footer**: on mobile (`< 640px`) — `flex-col` with `flex-wrap` links (2-column layout). Desktop unchanged — single-row `h-7`.

**Changes — `SymbolBar.tsx`:**

- Added `leftToolbarOpen` / `onToggleLeftToolbar` props + hamburger `Menu` button (visible on `< lg`, `lg:hidden`).
- Added `overflow-x-auto scrollbar-none` to SymbolBar outer div — all items (Trade button, timeframe picker, etc.) scrollable on mobile.

**Changes — `LeftToolbar.tsx`:**

- Arrow dropdown indicators: converted from inert `<span>` to `<button>` with `onClick` + `e.stopPropagation()` — left-click opens tool submenu (no right-click required). Cursor variant arrow similarly wired. Right-click still works as fallback.

**Changes — `OrderAccountManagementPanel.tsx`:**

- **Tab bar**: added `overflow-x-auto scrollbar-none` — tabs scroll horizontally when they overflow.
- **Content area**: both outer wrapper (line 1105) and motion wrapper (line 1113) changed from `overflow-hidden` to `overflow-x-auto overflow-y-hidden` — enables horizontal scroll for table content on narrow viewports.

**Gates:** type-check ✅, lint ✅, test (371) ✅, format ✅

---

### feat: launch content sweep — live mode, copy reconciliation, live-chart CTA, legal rewrites (2026-09-24) ✅

**Problem:** The app was live in production but the site didn't reflect it — `VITE_IS_LIVE` was never set in `.env.production`, Landing/Features copy undersold the indicator system (only named EMA9/20/200, VWAP, MACD when the catalog had grown to 9) and still called drawing tools "under active development" despite them shipping, the public `/chart` demo wasn't linked from anywhere on the marketing site, and the Privacy Policy still described paper-trading data as browser-only when server-side sync had shipped weeks earlier.

**Changes:**

- `apps/client/.env.production` — added `VITE_IS_LIVE=true`.
- `LandingPage.tsx` / `FeaturesPage.tsx` — reconciled indicator/drawing-tools copy with what's actually shipped; added a "Try it live, no signup" sticky banner on Landing linking to `/chart`.
- `robots.txt`, `sitemap.xml`, `ChartPage.tsx` `SeoHead` — surfaced `/chart` for crawlers with accurate title/description.
- `PrivacyPage.tsx` — rewrote the "Paper trade history" data-storage section (now correctly describes server-side Postgres sync, not browser-only) and the Section 8 localStorage description that contradicted it. Version 1.1 → 1.2.
- `SecurityPage.tsx` — added a Database Security paragraph (Postgres + Prisma parameterized queries; no network-isolation claim, since that couldn't be verified). Version 1.0 → 1.1.
- `AcceptableUsePolicyPage.tsx` — version/date synced to 1.1 (no content changes needed).
- `LegalLayout.tsx` — removed the "Phase 1 active development" banner from all 4 legal pages.
- `README.md`, `docs/SEO_READINESS.md` — refreshed stale claims (root `/` still described as `UnderConstructionPage`; newsletter CTA marked not-done despite being wired).

**Gates:** type-check ✅, lint ✅, format ✅, test (510) ✅, both builds ✅

---

### fix: 8 correctness bugs found via independent code review (2026-09-24) ✅

An independent-reviewer pass (`/code-review`, later formalized as the `code-reviewer` subagent) over the accumulated diff surfaced 8 real bugs, none previously caught:

- **Auth refresh-token race** (`apps/server/src/routes/auth/index.ts`) — `wasRecentlyRotated()`'s grace-window entry was only set after the winning `deleteMany` resolved, but two concurrent `/refresh` requests' promises resolve independently — no guarantee the winner's continuation ran before the loser's check. Could misclassify a benign double-tab race as a replay and revoke every session. Fixed by serializing same-token requests through an in-process lock. Added a genuine-concurrency regression test (existing tests only simulated the race sequentially).
- **Drawing-persistence data loss on symbol switch** (`ChartPanel.tsx`) — `prevSymbolRef` wasn't updated until after `clearAll()`/`restoreDrawings()` fired their save events, so a debounced save could overwrite the just-saved backup with the wrong symbol's data.
- **Multi-pane debounce collision** (`drawingManager.ts`) — `persistTimers` was keyed by symbol string, shared across all panes; two panes on the same symbol would cancel each other's pending save. Rekeyed to the `DrawingManager` instance.
- **Time-range preset fights live ticks** (`ChartPanel.tsx`) — the preset effect depended on `bars` (new reference every tick) and re-applied `setVisibleRange` unconditionally, yanking the view back to "now" and undoing any manual pan. Now respects `userZoomedRef` like the sibling autoscale effect, only forcing the snap when the preset/interval itself changes.
- **One corrupted drawing wiped the whole saved set** (`drawingManager.ts`) — `restoreDrawings` imported the whole batch in one try/catch; now imports entries individually and skips only the bad one.
- **4 indicator primitives always left the newest bar blank** (`median-price-calculation.ts`, `average-price-calculation.ts`, `percent-change-calculation.ts`, `weighted-close-calculation.ts`) — off-by-one in `endIndex` (`data.length - 1` instead of `data.length` for non-negative offset). Also removed a leftover `console.log` firing on every tick in `average-price-calculation.ts`. Added regression tests for all 4.
- **MACD widget badge always showed "9"** (`IndicatorWidget.tsx`) — read `params.signal`, catalog's actual key is `signalLength`.
- **Candlesticks corrupt after a symbol switch once a pane has full history** (`ChartPanel.tsx`) — the bars-push effect's `.update()` vs `.setData()` decision compared bar-array length to the previous render's length, reset on interval change but not symbol change. Since history is capped at 1000 bars for every symbol, a post-switch array commonly lands at the same length as the old one — a coincidence, not an edge case — wrongly taking the `.update()` splice path and corrupting the chart until the interval changed or the page reloaded. Fixed by tracking the symbol separately and forcing a full `setData()` on a symbol change too.

**Gates:** type-check ✅, lint ✅, format ✅, test (510, +11 new regression tests) ✅, both builds ✅

---

### feat: persistent chart/dashboard nav on Landing/Features (2026-09-24) ✅

**Problem:** No way to jump straight to `/chart` (or `/dashboard` if logged in) from the marketing pages short of scrolling to a CTA button.

**Changes:** Extended `TopBar.tsx` (the dashboard header) with a `marketing` prop instead of building a parallel component — same visual shell (logo, wordmark, Beta badge), but sticky, and the right side swaps the account menu for a single "Live Chart" / "Dashboard" CTA driven by `accessToken` presence. Rendered as a sibling above `AuthLayout` in `LandingPage.tsx` and `FeaturesPage.tsx` (not inside `AuthLayout`, which is also shared by the 4 auth pages that shouldn't get this nav). `FeaturesPage.tsx`'s own sticky anchor sub-nav moved from `top-0` to `top-12` to dock below the new bar instead of overlapping it.

**Gates:** type-check ✅, lint ✅, format ✅, test (510) ✅

---

### chore: TVP rename, code-reviewer subagent, obsolete plan-doc cleanup (2026-09-24) ✅

- **TradingView → TVP**: replaced all literal "TradingView" mentions in comments/docs/skill files with "TVP" (internal shorthand) across 27 files. The 3 real external references in `docs/TV_LICENSE_MIGRATION_PLAN.md` (actual tradingview.com URLs and the `tradingview/charting_library` GitHub repo path) were left untouched, since rewriting them would point to nonexistent resources.
- **`code-reviewer` subagent**: added `.claude/agents/code-reviewer.md` — an independent reviewer scoped to bugs/security/regressions, no context on how the code was written. Updated `claude-code-review.yml` to run the same persona in CI instead of the broader `/code-review` plugin checklist; switched to `gh pr diff` for the diff itself (works regardless of checkout fetch-depth).
- **Removed 3 fully-implemented/obsolete plan docs**: `docs/LANDING_FEATURES_PLAN.md` (Landing + Features pages fully shipped, including past what the plan specified), `docs/INDICATORS_PLAN.md` (doc's own Status line already said "Done"), `docs/TV_SWEEP_PLAN.md` (no longer needed). Cleaned up the now-dangling `LANDING_FEATURES_PLAN.md` reference in the `launch-readiness-audit` skill.

**Gates:** type-check ✅, lint ✅, format ✅, test (510) ✅

---

### fix: Cloudflare Web Analytics reporting 0 visits — CSP connect-src (2026-09-25) ✅

**Problem:** CFWA dashboard showed 0 visits / 0 page views. Two causes:

1. **CSP blocked the beacon's reports.** `script-src` allowed `static.cloudflareinsights.com` (so the beacon _loaded_ — which is what the 2026-06-26 "200 OK" check confirmed), but `connect-src` only allowed `'self'` + the API, so the beacon's POST to `https://cloudflareinsights.com/cdn-cgi/rum` was silently blocked. No data ever reached CFWA.
2. **Beacon not injected on the live site.** `curl https://cryptopapertrade.com/` shows no `beacon.min.js` tag. The frontend is Cloudflare Pages (deployed via `wrangler pages deploy`); Pages only injects the beacon into deployments made _after_ Web Analytics is enabled on the Pages project itself (Workers & Pages → project → Metrics → Web Analytics). Dashboard action, no code.

**Changes:** `cspConnectSrcPlugin` (`apps/client/vite.config.ts`) now appends `https://cloudflareinsights.com` to `connect-src` — exact origin, no wildcard. Comments updated in `vite.config.ts` and `index.html`. No legal-page change: CFWA was already disclosed (Privacy §8–9, Terms §10).

**Note:** the Analytics → Dashboards "Traffic overview" view is edge HTTP request data (bots, crawlers, asset requests, own traffic), not visitors — use Web Analytics for human-visitor numbers.

**Fallback if Pages injection doesn't appear after redeploy:** add CFWA's manual JS snippet (site token from Web Analytics → Manage site) to `index.html`; CSP already covers it.

**Gates:** audit ✅, type-check ✅, lint ✅, format ✅, test (510) ✅, client build ✅ (`dist/index.html` connect-src verified)

---

### infra: CFWA enabled on Pages, www → apex redirect, Search Console + Bing (2026-09-25) ✅

Dashboard-only changes following the CFWA CSP fix (#121/#122):

- **CFWA enabled on the Pages project** (Workers & Pages → project → Metrics → Web Analytics). Pages only injects the beacon into deployments made _after_ enabling. Verified live after the #122 deploy: `beacon.min.js` + `data-cf-beacon` token present, browser shows `rum` OPTIONS 200 + POST 204, no CSP violations.
- **Redirect Rule: www → apex (301)** — Rules → Redirect Rules, template "Redirect from WWW to root": `https://www.*` → `https://${1}`, 301, **Preserve query string ON** (keeps UTM params). The "DNS may not be proxying www" deploy warning was a false positive (www is a Pages custom domain, resolves to Cloudflare IPs) — deployed anyway; do **not** create a second www record. Verified: `https://www.…/features?utm_source=test` → 301 → `https://cryptopapertrade.com/features?utm_source=test`; apex 200; `api.` unaffected. `http://www` takes 2 hops (Always Use HTTPS → then this rule) — acceptable.
- **Google Search Console** — Domain property `cryptopapertrade.com`, verified via DNS TXT in Cloudflare. **Keep the `google-site-verification` TXT record** — removing it revokes access. Sitemap must be submitted as the **full URL** `https://cryptopapertrade.com/sitemap.xml` (Domain properties have no path prefix; `sitemap.xml` alone is rejected).
- **Bing Webmaster Tools** — _pending_: import from Search Console (covers DuckDuckGo/Yahoo/Ecosia/ChatGPT search). Optional: Caching → Configuration → Crawler Hints ON for IndexNow.
- **Reminder:** Analytics → Dashboards "Traffic overview" is edge request data (bots, assets, own traffic), not visitors — use Web Analytics for human numbers.

**No files changed.**

---

### chore: `add-page` skill + move project skills to `.claude/skills/` (2026-09-25) ✅

**Problem:** Adding a page has several easy-to-forget manual steps (static `sitemap.xml`, `SeoHead` canonical/`noIndex`, internal links, CSP/legal impact, Search Console indexing request). Separately, project skills lived in `.agents/skills/` (a cross-tool location for ZCode/Codex), which Claude Code doesn't scan — it only auto-loads `.claude/skills/`. Claude Code is the only tool in use.

**Changes:**

- **New skill `.claude/skills/add-page/SKILL.md`** — 9-step checklist: classify the page (public-indexable / transactional / authenticated / admin), process gates, route + lazy import + layout + `SeoHead`, sitemap/robots/internal links, legal & CSP impact, tests, APP_LOG/SEO_READINESS + PR, post-deploy indexing (Search Console URL Inspection, Bing/IndexNow), and rename/remove via `_redirects` 301. Includes a "known site-wide gaps" list (no prerendering, SVG `og:image`, soft-404 catch-all) to delete items from as they're fixed.
- **Moved all 16 existing skills `.agents/skills/` → `.claude/skills/`** (`git mv`, history preserved) and removed `.agents/`. Claude Code now auto-loads all 17 project skills, each invocable as `/<name>`.
- **All path references updated** (`.agents/skills` → `.claude/skills`): `CLAUDE.md`, `AGENTS.md` (merged into `CLAUDE.md` and deleted 2026-11-16), all `.claude/conventions/*.md` (since moved to `.claude/rules/*.md`), `.claude/hooks/session-start-context.py` (SessionStart context), `.husky/pre-commit` (bug-sweep hint), skills cross-references, and current-state lines in this log. Historical log entries that mention the old path describe past state and were updated too, so the log has no dead paths.
- `session-bootstrap` task-specific list and `.claude/conventions/README.md` now point to `add-page`.

---

### fix: candlesticks rendered as full-height vertical bars — frozen price scale (2026-09-25) ✅

**Symptom:** Sometimes, and on every pane at once, each candle and indicator line (EMA/VWAP)
filled the full pane height. The price axis had collapsed to a window of about 0.1 USDT around
the last price. It was most common in split layouts and after switching symbol or interval. A
page refresh fixed it.

**Root cause** (`ChartPanel.tsx`). Two defects combined:

1. **The view opened on empty future space.** After a data load the chart called
   `timeScale().scrollToRealTime()`. The time scale's "real time" end is the last bar of the
   invisible 200-bar padding `LineSeries`, not the newest candle. When the pane is narrower than
   about 200 bars (split layouts, higher intervals), the view held only padding and zero
   candles.
2. **The price axis froze on whatever one frame saw.** The right price scale was created with
   `autoScale: false`. After a load, autoscale was turned on for a single
   `requestAnimationFrame` and then off again. With (1), that frame saw only the flat padding
   line (all at `lastClose`), so the axis collapsed to `lastClose ± ~0.06` and stayed there.
   Scrolling back to the candles showed them as full-height bars. The WebSocket's 2–9-bar
   startup snapshot (1m bars are often O=H=L=C) arriving before REST history could produce the
   same flat frame.

Autoscale had been turned off in `2e91530` because drawings were stretching the axis. The base
drawing class in `lightweight-charts-drawing` implements `autoscaleInfo()` from its anchor prices,
whatever time range is visible.

**Fix:**

- **Scroll to the newest candle.** `scrollToRealTime()` is replaced with
  `scrollToPosition(RIGHT_GAP_BARS - PADDING_BARS)`, which puts the newest candle 5 bars from
  the right edge.
- **Autoscale stays on.** The one-frame pulse is removed. Dragging the price axis turns autoscale
  off (built into lightweight-charts), and double-clicking the axis turns it back on. First load,
  reload and out-of-range still re-apply `autoScale: true`.
- **Padding line excluded.** The padding series has `autoscaleInfoProvider: () => null`.
- **Drawings excluded.** Every drawing is opted out of autoscale by overriding `autoscaleInfo`
  on `drawing:added`. The listener is subscribed before `restoreDrawings`, so persisted drawings
  are covered too.
- **Time-range sync is limited to panes on the same interval** (`lib/chartSync.ts`
  `isTimeSyncPeer`, used by `MultiChartArea.tsx`). A cross-interval matrix test found a second giant-candle path: sync copied a
  1m/30m pane's few-hour window onto a 4h/1D/1W/1M pane, which then showed 0–1 candles stretched
  across the whole pane. Panes on different intervals now keep their own zoom. This was the
  owner's decision (the alternative was capping bar spacing).
- **Only a pane whose history has loaded may drive time-range sync** (`lib/chartSync.ts`
  `canDriveTimeSync`, new `paneStore.historyLoaded` set by `usePaneFeeds` on REST success).
  Right after a pane mounts (layout change) or switches symbol or interval, it briefly shows the
  WebSocket startup snapshot or the previous symbol's bars. Its visible time range is then a few
  minutes wide, a single instant, or entirely in the future padding. Sync broadcast that range,
  and the async echo (which lands after the `isSyncingTimeRange` guard has reset) zoomed every
  peer, including fully loaded ones, into a handful of giant candles (50–100px per bar),
  permanently. Two reproductions:
  - switching 3 same-interval panes 2h → 4h
  - the owner's report: changing layout 1 → 2h with two 1m panes

  The first version of this guard used a bar-count threshold (at least 10 bars). It passed on a
  fresh server but failed in the owner's session: the startup snapshot keeps growing with server
  uptime (12 bars after 12 minutes, about 60 after an hour), so no count can tell it apart from
  real history. The rule is now:
  - the pane's REST history has loaded (`historyLoaded`)
  - the chart series has caught up with the store (store updates first)
  - the range is non-degenerate and overlaps the pane's candles

- **No sync broadcasts from a pane mid data-push** (`lib/chartSync.ts` `runPaneDataPush`,
  wrapping `ChartPanel`'s setData → padding → restore/anchor block). Found by a transition
  matrix over all 20 ordered layout pairs × 10 intervals: 9 of 200 transitions (1m and 5m)
  still ended at 40–50px per bar. A trace of every time-scale call showed the cause.
  lightweight-charts fires visible-range events synchronously inside `setData()`. When REST
  history replaced a few-bar snapshot, that event carried the transitional ~16-bar view, and by
  then the pane already passed every source check. It was broadcast, and peer echoes overwrote
  the pane's own anchor before it was painted.
- **MACD sub-pane.** `macd.ts` used the same pulse-and-freeze pattern on its own price scale.
  The rAF that turned autoscale off is removed.
- **Regression tests:** `components/dashboard/__tests__/ChartPanel.priceScale.test.tsx`
  (5 tests), `lib/__tests__/chartSync.test.ts` (13 tests) and
  `store/__tests__/paneStore.test.ts` (4 tests).

**Verification:** a Playwright harness (Chromium, scratch script, not committed) drove the
running dev app through every layout (1, 2h, 2v, 3h, 4) × interval (10) × symbol (9). Each pane
got a different symbol, and runs covered both all panes on the same interval and mixed intervals
with time-range sync on: 900 combos. For every pane it checked that the price axis contains its
visible candles without collapsing (at least 90% of the candle range), that at least 2 candles
are in view, and that the pane shows the requested symbol's data.

- **Final code:** 0 axis failures and 0 zoom failures across all 900 combos. 39 combos first
  failed on 429s from the 100 req/min rate limit (stale data); all 39 passed on a slow-paced
  re-run.
- **Old code (negative control):** 36/36 of a 2h/3h × 1m/4h slice failed. Panes were parked on
  the padding with 0 candles, and the axis covered only 17–35% of the candle range: the reported
  full-height bars. The same slice on the fixed code: 0/36.
- **Drawings:** saved trendlines at 3× and 0.2× the price stretched the old axis to 155× the
  candle range. After the fix it's 1.00×.

**Layout-change verification** (added after the owner reported giant candles when changing
layout; the first matrix changed layout together with symbol/interval, which reloaded every pane
and hid this path). Every ordered layout-to-layout transition (20 pairs, as a single sequence)
× 10 intervals, with layout the only change:

- **Final code:** 0/200 transitions with giant candles (>25px per bar) or an empty pane.
- **Old code:** 22/40 (1m and 5m).

The symbol × interval matrix was re-run on the final code: 900 combos, 0 axis or zoom failures.
All 38 rate-limit failures passed on a slow re-run.

**Follow-up (separate issue, not fixed here):** when a symbol switch's REST history call gets a
429 (100 req/min per IP, reachable by switching quickly across 4 panes), the pane keeps showing
the previous symbol's candles under the new symbol's header until a retry succeeds.

**Gates:** type-check ✅, lint ✅, format ✅, test ✅

---

### feat: chart candles match Bybit — Spot history, wider candles, Heikin Ashi chart type (2026-09-25) ✅

**Trigger:** the owner compared CPT with Bybit (BTC/USDT, 1m, same layout). Bybit's candles
looked cleaner and more solid, with longer wicks and no gaps. Analysis found three causes:

1. **Bybit's chart was set to Heikin Ashi** (its legend reads "Heikin Ashi"). That's a smoothed
   candle type: 43 colour flips per 200 bars against 89 raw, with a larger wick share (50% vs
   40%). CPT only drew raw candles.
2. **History came from the perpetual market.** `BYBIT_KLINE_CATEGORY_ORDER` was
   `['linear', 'spot']`, while the live WebSocket is spot. CPT history equalled Bybit linear
   exactly and was about $39 per candle off Bybit **Spot** (Bybit Parity finding F1).
3. **Thin candles.** 1m and 5m used 3px bar spacing (about 2px bodies) against about 8px on
   Bybit. Raw 1m data has no real gaps (open = previous close for 199/199 bars); the "gaps" were
   horizontal spacing.

**Changes:**

- **Server** `routes/market/index.ts`: history category order is now `['spot', 'linear']`. The
  tests were flipped to "spot first, linear fallback". The full Spot/Perp switch stays in BP-0.
- **`lib/markets.ts` `INTERVAL_BAR_SPACING`:** 1m through 2h go to 7px, 4h 8, 1d 9, 1w/1M 8
  (Bybit-like density, the owner's choice). They are still applied only on
  load/reload/out-of-range, so user zoom is kept.
- **Heikin Ashi chart type:**
  - `lib/heikinAshi.ts` is a pure `toHeikinAshi()`, converting the whole series, since each HA
    bar depends on the previous one.
  - Per-pane `chartType: 'candles' | 'heikinAshi'` in `layoutStore`. Persist v2 → v3 migration;
    `merge` rejects unknown values.
  - New `ChartTypeDropdown` in the top bar, beside the interval dropdown, bound to the active
    pane.
  - `ChartPanel` feeds HA bars to the candle series. Switching type forces a full `setData` and
    keeps the zoom.
  - Indicators compute on HA prices, as on Bybit/TradingView (the owner's choice). They read
    `source.data()`.
  - **The real price stays visible:** in HA mode the series' own last-value label (which would
    show the HA close) is hidden, and a price line shows the real last close. Orders, fills and
    PnL are unchanged; they use store prices.
  - The legend shows "· Heikin Ashi".
- **Tests:**
  - `heikinAshi.test.ts` (5)
  - `layoutStore.test.ts` (+4: action, v3 migration, merge validation)
  - `ChartPanel.priceScale.test.tsx` (+2: HA series values, real price line / default candles)
  - server `market.test.ts` (2 flipped)

**Verification (running app vs Bybit's public API):**

- **Spot match:** CPT history equals Bybit Spot (max |Δclose| 0.000000) for BTC, ETH, SOL, LINK
  and DOGE at 1m/5m/1h/1d.
- **HA match:** the chart's HA series equals HA computed independently from Bybit Spot klines
  (max |Δ| 0.000000 over 50 bars).
- **Real price:** in HA mode the price line shows the real live price, and switching back
  restores the real candles and the series label.
- **Spacing:** first load gives 7/7/7/8/9px for 1m/5m/1h/4h/1d.- **Regression check with the new spacing and chart type:**
  - layout-transition matrix: 0/200 transitions with giant candles or an empty pane
  - symbol × interval matrix with every pane in Heikin Ashi: 450 combos, 0 axis or zoom
    failures. The 21 rate-limit failures all passed on a slow re-run.

---

### feat: Bybit Parity BP-0 — per-market data feed (Spot + USDT Perpetual) (2026-09-26) ✅

**Context:** phase 1 of the Bybit parity work ([reference](#-bybit-parity-bp-0--bp-5--reference)). Each market now reads history, live candles and
quotes from its own Bybit category (`spot` / `linear`). The BP-1 server engine needs this feed. No
market switch yet (BP-2), so every pane is `spot` and trading is unchanged.

**Findings closed:**

- **F1:** history no longer falls back from one category to the other. `/candles` takes
  `category` (schema enum, default `spot` for old cached clients) and makes one upstream call.
- **F2 (confirmed live):** spot `tickers` has no `bid1Price`/`ask1Price`, so `parseTicker` dropped every
  spot update and no `ticker` message ever reached the client. The Sell/Buy buttons were running on
  `latestPrice` and the spread badge showed `—`.
  - The `orderbook.1` feed described in the 2026-04-19 entry had since been replaced by `tickers`.
  - Spot now subscribes `orderbook.1` again and merges its best level into the ticker state.

**Changes:**

- **Server**
  - `BybitWebSocketManager(useTestnet, category)`: builds the `/v5/public/{category}` URL.
  - `subscribeMany()` sends ≤10 args per request. Bybit spot rejects more ("args size >10",
    checked live).
  - Ticker state is merged per field, so linear deltas that carry only bid/ask keep mark/funding.
  - A ticker is emitted as soon as `lastPrice` is known, with `bid`/`ask` null until the first quote.
    Updates that change no price (most book-size pushes) are dropped.
  - `plugins/bybit.ts`: one manager + `CandleAggregator` per category. Snapshot and indicator keys
    are `category:symbol:interval`, and `LiveBar`/`TickerUpdate` carry `category`.
  - `getTicker()` returns the latest quote, which `/ws` sends on connect. It is cleared when the
    category's stream disconnects.
  - `/ws` takes an allow-listed `category` (1008 otherwise).
  - New `services/BybitMarketInfo.ts` backs `GET /api/market/instruments?category=` (tick size, qty
    step, min qty/notional, max leverage, funding interval) and `GET /api/market/risk-limit?symbol=`
    (linear tiers).
    - Both cache 6 h and coalesce concurrent requests.
    - A failed refresh serves the stale value when one exists; with no value, the route returns 502
      with no upstream text.
- **SDK**
  - New `MarketCategory`, `TickerMessage` (nullable bid/ask plus optional mark/index/funding),
    `Instrument`, `RiskLimitTier` and their response types.
  - `getCandles` and `wsUrl` take `category` (default `spot`); new `getInstruments` and `getRiskLimit`.
- **Client**
  - `PaneConfig.category`, with `cd-layout` v3 → v4 migration; `merge` rejects unknown values.
  - Symbol sync (`setPaneSymbol`, `toggleSync`) also syncs category. New `setPaneCategory`, not
    wired to any UI yet.
  - `paneStore.setTicker` replaces `setBidAsk`: a null side keeps the last value, and it stores
    `markPrice`/`indexPrice`/`fundingRate`/`nextFundingTime`.
  - `lastKnownPrices` is keyed `category:symbol` through `setLastKnownPrice`/`getLastKnownPrice`
    (default spot).

**Deliberate deviation from the plan:** D7 says existing layouts move to `linear`. That move is
deferred to BP-2 (see the plan's BP-0 notes). Without a switch, returning users would silently get
perp charts with no way back.

**Tests:**

- server: `BybitWebSocketManager.test.ts` +13, `market.test.ts` +16 (the fallback test replaced)
- client: `layoutStore.test.ts` +9, `paneStore.test.ts` +8
- `TRADING_TEST_PLAN.md` gains Section 12

**Verification (running app vs live Bybit, 2026-09-26):**

- **Spot WS:** tickers now carry bid/ask (83969.9 / 83970).
- **Linear WS:** carries mark/index/funding (`fundingIntervalHour` 8).
- **Invalid category:** closed with 1008.
- **History:** linear and spot 1m history differ by the expected basis (~$40).
- **Instruments and risk-limit:** match Bybit. BTCUSDT tier-1 MMR is **0.33%**, not the plan's 0.5%.

**Gates:** type-check ✅ (server + client), lint ✅, format ✅, test ✅ (154 server + 435 client),
audit ✅ (11 moderate, none high)

---

### feat: Bybit Parity BP-1 — server trading engine (2026-09-26) ✅

**Context:** phase 2 of the Bybit parity work (D9, F10, F11). Before this, every trade ran in the browser
(`paperStore.ts` + `useTPSLMonitor` / `usePendingOrderMonitor`) and the server stored whatever the browser sent,
including balances, fill prices and PnL. As a result:

- nothing was watched while the tab was closed;
- only symbols open in a pane were checked;
- persisted local state leaked into the next user's account after logout.

**Agreed:** port the engine plus four safety fixes (S1–S4), one PR with no fallback flag, and start fresh (the
browser-only journal, balance history and leverage are not imported). Details → the retired parity plan in git history (`8d40f88:docs/BYBIT_PARITY_PLAN.md`), BP-1.

**Server** (`apps/server/src/trading/`):

- **`engine/`:** a pure port using Decimal; the same ids, journal text and balance-history text.
  - Covers market with netting and flip, close, limit / stop, cancel / edit / exit legs, fills, notes and reset.
  - `evaluateTick` (live: tick price, S3) and `evaluateCandle` (backfill: candle sweep that skips pre-placement
    candles).
- **Changes to the DB** (`AccountRepository`):
  - One transaction per action, with an optimistic `Account.version` guard and up to 3 retries.
  - Legacy rows are addressed by `refId`.
- **`TradingService`:**
  - Intent → server live price (spot) → engine → persist → `PaperEventBus`.
  - A per-user queue, and triggers re-validated before they execute.
- **`MatchingEngine`:**
  - A per-symbol index of accounts with open triggers, kept current from committed deltas.
  - A single executor via the `EngineLease` row (no raw SQL).
  - Gap and downtime backfill from spot 1m klines.
- **Routes** (`routes/paper`):
  - Intent-only endpoints, `GET /state`, and the private WS `/api/paper/ws`.
  - The WS uses first-message JWT auth, caps, a size guard, an Origin check and ping/pong. Every delta carries the
    account version.
  - The client-computed endpoints are removed.
- **Prisma migration** `20260926090000_bp1_server_engine`:
  - `Account.leverage` / `version`, `Order.leverage`, and `seq` ordering columns.
  - `Trade.grossPnl`, and `pnlPercent` widened to `Decimal(12,4)` (S4).
  - New `JournalEntry`, `BalanceEvent` and `EngineLease` tables.

**Client:**

- **`paperStore`:** now a read model — `hydrate`, `applyDelta` (version-gated, idempotent) and `clear`.
  - Actions send intent and never throw into the UI.
  - No persistence: `cd-paper-trading` is deleted, and the store is cleared on logout, user change, password change
    and deletion.
- **New hooks:**
  - `usePaperFeed`: the private WS; plays the server-decided sounds once.
  - `useSessionRefresh` + `lib/session.ts`: the access token was only refreshed at boot, so authenticated calls failed
    after 15 minutes. It now refreshes 60 s before expiry and after a 4401.
- **Removed:** the two monitors.
- **Component changes:**
  - `TradingPanel`: one async submit shared with the SL/TP confirm modal, with a double-submit ref guard. No price is
    sent for a market order, and server errors are shown.
  - `OrderAccountManagementPanel` / edit panels: await the calls; sounds now come from the server.

**Found along the way:** `app.ts` set the sanitizing error handler after registering the routes, so any route that let
an error escape answered 500s with the raw `err.message`. It now comes before every route, and a test covers it.

**Not done (needs the visual Q&A gate):** a visible "Placing…" state on the submit button.

**Tests:**

- **Server:** 164 engine tests (100 ported store cases plus the monitor cases, with the duplicates removed, plus S1–S3,
  netting and backfill), 23 service tests and 49 route / WS tests.
- **Client:** store and feed tests rewritten; the component tests mock `paperApi` (`src/test/fakePaperApi.ts`).
- **Plan:** `TRADING_TEST_PLAN.md` has a new Section 13.

**Code review (10 findings, all fixed):**

- **Client:** a delta that skips a version resyncs from `GET /state`, instead of leaving a missed change on screen.
- **Engine index:**
  - It subscribes before loading, buffering changes made during the load, and is rebuilt every 30 s, which also picks
    up changes made on another machine.
  - A trigger that didn't execute is refreshed from the DB, or evicted for a deleted account, instead of re-firing on
    every tick.
- **Lease:** renewal is armed before activation, and the downtime backfill runs off the heartbeat path.
- **Backfill:** fetches Bybit's newest-first pages backwards, up to 7 days.
- **Session:** only a 401 / 403 from `/refresh` signs the user out; a network blip or a 5xx retries every 10 s.
- **Migration:** backfills `leverage` for pre-BP-1 pending orders (`round(qty × trigger / margin)`).
- **Actions:** they return their error. A failed note keeps its draft, and a failed pending edit keeps the panel open.
- **First account creation:** an `upsert`, so two tabs opening at once no longer race into a unique-key error.
- **No-op actions** (not found / nothing to change): no write, no version bump, no push.

**Also caught:** the generated `migration.sql` contained two dotenv log lines, which would have failed `migrate deploy`
in production. They're removed.

**Live verification** (running dev server + dev DB + live Bybit feed, throwaway users, now deleted) — 13 of 13
checks pass:

- market fill at the server price, with a forged `price` ignored;
- both tabs get each delta;
- a crossed limit is filled by the engine;
- a crossed TP is auto-closed with the right journal line and sound;
- a fill made while no tab was open appears on reconnect;
- `/state` history;
- manual close;
- another user sees nothing and gets 404 on the first user's ids;
- an invalid WS token closes with 4401.

**Gates:** type-check ✅ (server + client), lint ✅, format ✅, test ✅ (395 server + 293 client + 57 hook), audit ✅
(11 moderate, none high)

### feat: Bybit Parity BP-2 — Spot and USDT Perpetual, Bybit fees and fill prices (2026-09-26) ✅

**Context:** phase 3 of the Bybit parity work (D1–D8, F3–F9). All leveraged trading was one flat-fee market
filled at the last price, with account-wide leverage and shorting on everything. Planned with a subagent, then the
owner answered 15 planning questions and a 10-question visual gate (plan and answers in
`~/.claude/plans/bp2-market-split.md`; decisions in the Bybit Parity reference section). One PR.

**Two markets:**

- **Spot:** a coin balance per asset next to the one USDT wallet; 1×, no shorting (F8); market and limit orders; TP /
  SL as an OCO pair of conditional sells that lock the coins (on a buy, or on coins held).
- **USDT Perpetual:** what all pre-BP-2 trading became (D7 — column default `linear`); per-symbol leverage, locked
  while the symbol has open trades; isolated margin.

**Server:**

- `bybitSpec.ts`: VIP-0 fee rates, Bybit's documented rejection wording, qty-step / tick / minimum checks, and a
  dated fallback of mainnet instrument rules.
- **Engine:** `draft.ts` (shared working copy — now tracks coin balances), `actions.ts` (USDT Perpetual: fees on
  notional, stored entry fees and reserves, crossing limits fill now as taker, per-symbol leverage), `spot.ts`
  (spot accounting, fees in the received asset, average cost, OCO legs), `triggers.ts` (per market; last-price
  triggers, fill decided by `executeTrigger`: resting limit at its price, stop / TP / SL at the ask / bid).
- **TradingService:** fills on the server's live quote — buys at the ask, sells at the bid — and refuses a quote
  older than 10 s. The Bybit manager now records when each market's quote was last _seen_.
- **MatchingEngine:** indexed by `category:symbol`; linear ticks now drive USDT Perpetual; gap detection and backfill
  per market.
- **Routes:** `category` + size (`qty` / `value`, or a pre-BP-2 `usdtAmount`) on orders and edits, `PATCH
/symbols/:symbol/leverage`, `POST /spot/exits`; Bybit-rule refusals answer 422 and write nothing. The private WS
  also pushes live prices of the markets an account holds (≤ 1/s, changes only).
- **Migrations:** `bp2_linear_fees` (categories, stored fees / reserves backfilled at 0.07%, position leverage from
  qty × entry / margin, `SymbolSetting`) and `bp2_spot` (`SpotBalance` with a non-negative CHECK, `Order.ocoGroup`).
  Verified on a scratch DB with pre-BP-2 rows.

**Client:**

- **Market URLs** (`lib/marketRoutes.ts`, `hooks/useMarketUrlSync.ts`): `/dashboard/spot/BTC/USDT`,
  `/dashboard/usdt/BTCUSDT`; bare `/dashboard` redirects. The URL follows the active pane both ways, deep links
  survive sign-in (allow-listed 🔐), and the page-transition key groups every dashboard URL so switching market or
  symbol never remounts the dashboard. Authenticated + noindex; `robots.txt` already disallows `/dashboard`.
- **Header Trade ▾ menu** (`TradeMenu.tsx`) and in-panel Spot | USDT Perpetual tabs; "Spot" / "Perpetual" subtitle
  on the pair.
- **TradingPanel:** Amount as BTC or USDT with a 0–Max quick fill, per-market summary rows (perps: value, margin,
  open / close fee estimates, cost; spot: value, fee in the received coin), `1x ▾` leverage chip + modal
  (`LeverageChip.tsx`), no Stop tab or sell TP / SL on spot, Bybit minimum checks from the instruments cache.
- **Bottom panel:** Assets tab on Spot (`AssetsTable.tsx`, with Sell prefill and a TP / SL modal), Positions on USDT
  Perpetual; Orders / Order History filtered to the active market; fee + rate / liquidity per fill; leverage removed
  from Account Settings.
- **Stores:** `paperStore` gains spot balances, per-symbol leverage and a size-based `placeOrder(OrderRequest)`;
  `layoutStore` v5 (`setPaneMarket`, the one-time D7 hand-off); `COMMISSION_RATE` and the hard-coded lot steps are gone.

**Found along the way:**

- A navigation from a component's first layout effect is lost (the router listens in its own, later layout effect),
  so a lowercase deep link would never have been normalised — moved to a passive effect, covered by a test.
- Spot TP / SL legs showed "—" as their price in the Orders tab.
- The 256px panel can't fit "Isolated · 1x" next to both tabs — the owner chose the short `1x ▾` chip.

**Code review** (independent subagent over the whole diff — no money leaks found; 9 findings, all fixed):

- the pre-BP-2 account-leverage route could change the leverage of a symbol with open trades — changing the default
  now pins the current leverage of every busy symbol, and an edit keeps the order's own leverage;
- a 100% market buy in coin mode was sized at the last price but fills at the ask — previews and Max now use ask / bid;
- a removed TP / SL of a resting spot buy was tagged USDT Perpetual; spot TP / SL placed SL before TP (SL won a
  backfilled candle spanning both, unlike perpetual); a spot sell's proceeds / fee weren't on the 8-decimal grid;
  a resting spot buy's TP / SL skipped the tick check;
- TP / SL edit pencils showed on orders the server won't edit; default limit prices were rounded to 2 decimals
  (DOGE / XRP / ADA limits crossed the book); server price pushes didn't re-render the account panel.

**Tests:** server 508 (engine: `fees.test` and `spot.test` worked-number tables, per-market triggers; services;
routes / WS), client 370 (market URLs and sync, Trade menu, order maths, layout v5, Spot form, Assets tab, login return
path). `TRADING_TEST_PLAN.md` has a new Section 14.

**Live verification** (running dev server + dev DB + live Bybit feed, throwaway users, now deleted) — 22 of 22:
perp fills at the ask / bid; taker 0.055% on notional with the entry fee and close reserve stored; leverage locked by an
open position and set per symbol; resting-limit reserve and exact refund; crossing limit fills now; minimum qty and
off-tick rejections; spot buy at the ask with the fee in BTC; no spot shorting; no spot stops; spot TP / SL OCO lock;
spot sell fee in USDT; snapshot carries spot and leverage; WS prices for held markets only; a pre-BP-2 intent still
trades USDT Perpetual.

**Not in BP-2 (see Bybit Parity known gaps):** same-side positions stay separate; leverage changes wait for BP-3's re-margining;
the ticker bar's static placeholder prices are unchanged.

**Gates:** type-check ✅ (server + client), lint ✅, format ✅, test ✅ (508 server + 370 client), server + client
build ✅, audit ✅ (11 moderate, none high)

### feat: Bybit Parity BP-3 — mark price, one-way positions, isolated liquidation, re-margining, chart lines (2026-09-27) ✅

**Context:** phase 4 of the Bybit parity work (F6, F7). Leveraged positions had no mark price, no liquidation
and no re-margining, same-side fills stayed separate, and the chart drew no trade lines. Owner direction: **mimic
Bybit as closely as possible** (the app will later be tested against Bybit's APIs) — merge same-side fills, re-margin
on leverage change, draw every line Bybit draws (draggable), no grace period at deploy. Visual gate: 8 questions.

**Server:**

- `bybitSpec.ts`: Bybit's UTA isolated-mode maths — fee to close at the bankruptcy price, positionIM / MM, liquidation
  and bankruptcy prices (reproduces Bybit's worked example 36,380.25 exactly), risk-limit tier by position value, and
  a dated tier snapshot (the SDK copy is parity-tested).
- **Engine:** same-side fills merge (one-way mode); `liquidatePosition` (cancel the symbol's orders, close at the
  bankruptcy price, whole margin lost, `BustTrade` / `CreateByLiq`, `'liquidation'` sound); `setSymbolLeverage`
  re-margins the position and the symbol's orders; `evaluateTick` / `evaluateCandle` check liquidation on the mark.
- **MatchingEngine** indexes every open position (not only TP/SL ones), reads the mark from linear ticks, and
  backfills gaps with mark-price klines too. **TradingService** re-checks a liquidation on a fresh (≤ 10 s) mark and
  passes the live mark to re-margining. Risk tiers refresh hourly with the instrument rules.
- Liquidation / bankruptcy prices, positionIM / MM and MMR are derived and sent with every position — not stored.
- **Migration** `bp3_liquidation`: `Position.extraMargin`, `Trade.execType`, `Order.createType`; merges existing
  same-side positions (stored values only, newest TP/SL) and sets each symbol's leverage to its position's. Dry-run on
  real Postgres in a rolled-back transaction.
- **`lib/fetchWithRetry.ts`** (BP-0 follow-up): timeout + bounded retry (network / 429 / 5xx) + a circuit breaker
  per Bybit upstream, on every Bybit REST call.

**Client:**

- Perp PnL / equity at the **mark** price (`lastKnownMarkPrices`, pane mark, server push); Positions tab: Mark Price,
  amber Liq. Price and a Bybit-style **MMR meter** (Last Price / IM / MM opt-in; saved column layouts migrated once,
  `lib/columnPrefs.ts`); Order History labels a liquidation close.
- Order form: **Est. liq. price** (includes the open position, one-way), fee to close at the bankruptcy price,
  "Placing…" submit state. Leverage modal unlocked with a margin / liq-price preview and inline refusals.
- One-time "Positions can now be liquidated" banner with the explainer, a liquidation notice until dismissed,
  ⓘ tooltips, a distinct liquidation sound (Sound Settings entry).
- **Chart lines** (`lib/tradeLines.ts`, `hooks/useTradeLines.ts`): entry with live PnL, TP / SL, liquidation, orders
  and their TP / SL, mark (toggle in the Chart type menu). TP / SL / order lines drag to amend, tick-rounded, sent only
  after a confirm; lines don't take the pointer while a drawing tool is active.

**Live verification** (running dev server + live Bybit feed, throwaway user, deleted after): 10× long 0.01 BTC @ 84,466
→ liq 76,271.09 / bust 76,019.4 / fee to close 0.418 (formula-exact); a second buy merged; 10× → 5× re-margined
(liq 67,796.53, same as the modal's preview) and back to 10× on the live mark; journal and Balance History lines; UI
screenshots of the Positions columns, MMR meter, notice banner, Est. liq. price, leverage preview; a real mouse drag of
the TP line → confirm → server TP 84,600 → 84,635.3. Fixed from the screenshots: the confirm popover clipped at the
chart's top edge; 1 px dashed lines looked dotted (now large dashes).

**Not in BP-3 (Bybit Parity known gaps / follow-ups):** a stop-loss past the liquidation price is accepted (Bybit refuses it);
higher-tier positions liquidate in full; the pre-BP-2 account-leverage route is still served; the API-parity test
against Bybit testnet.

**Tests:** server 545 (Bybit worked example, liquidation, re-margining, merge, mark-candle backfill, engine index,
retry / breaker), client 402 (mark PnL, columns + prefs migration, MMR meter, order-form estimate, notices, Placing…,
leverage preview, chart lines + drag hook). `TRADING_TEST_PLAN.md` Section 15.

**Gates:** type-check ✅ (server + client), lint ✅, format ✅, test ✅ (545 server + 402 client), server + client
build ✅, audit ✅ (11 moderate, none high)

### feat: Bybit Parity BP-4 — funding (2026-09-27) ✅

**Context:** phase 5 of the Bybit parity work (F7's last part). Perpetual positions never paid or received
funding. Bybit's rules checked (help centre, API v5, live endpoints) and copied — owner direction "mimic Bybit".
Visual gate: 4 questions.

**Server:**

- `settleFunding` (pure): fee = size × mark × rate per position held at the timestamp, signed as Bybit (+ = paid);
  paid from the balance, shortfall from the position's margin; realized PnL + position `cumFunding`; a `Funding`
  execution row, journal line and Balance History row; once per account/symbol/timestamp (`SymbolSetting.lastFundingAt`).
- **MatchingEngine funding clock:** per linear symbol from the ticker's `nextFundingTime`; at the timestamp it
  snapshots the positions and the mark, reads Bybit's settled rate from `/v5/market/funding/history` (the ticker's
  announced rate as a fallback), then settles each account through `TradingService.runFunding`. Gap backfill replays
  missed timestamps at the mark-candle open, interleaved with the candle sweep.
- Closes carry their funding share (`Trade.funding`, Closed P&L net of it); funding rows are excluded from the
  closed-trade history and sent as their own list.
- Migration `bp4_funding`: `Position.cumFunding`, `SymbolSetting.lastFundingAt`, `Trade.feeRate` / `funding`, an
  index on `(userId, execType, seq)`. Additive only.

**Client:** MARK · INDEX · FUNDING / COUNTDOWN in the perpetual symbol header (live countdown, rate coloured by who
pays, explanation tooltip); a Funding column in the Positions tab (default on, saved layouts migrated); funding in the
store (`fundings`, `cumFunding`, a close's `funding`). New SDK fields are optional (a pre-BP-4 server sends none).

**Live verification:** the 2026-09-27 08:00 UTC settlement (rate 0.00002285, mark 84,755.02) against the dev DB through
the real service + repository: fee 0.01936652 (exact), second run settled nothing, row out of the closed-trade
history, marker set; header + Funding column screenshotted on the running app (fixed: stat labels wrapped, the ⓘ was
clipped — now a tooltip on the stat). Throwaway users deleted.

**Not in BP-4:** a position closed while the engine was down isn't charged (§8); the app has no closed-trade tab to show
a close's funding share (it's in the data and the export); no est.-funding row in the order form (Bybit has none).

**Tests:** server 563 (settlement maths, idempotency, margin shortfall, closed-after-timestamp, funding share, clock at
the timestamp, rate fallback, backfill ordering, repository rows, history paging), client 412. `TRADING_TEST_PLAN.md`
Section 16.

**Gates:** type-check ✅, lint ✅, format ✅, test ✅ (563 server + 412 client)

### feat: Bybit Parity BP-5 — cross margin, risk tiers, refinements (2026-09-27) ✅

**Context:** phase 6 of the Bybit parity work, one release (O4). Owner decisions O1–O12 answered 2026-09-27;
visual gate answered (all recommended). Bybit's rules checked in the help centre, API v5 and live endpoints.

**Server (engine):**

- **A — add / reduce margin** (isolated): `POST /paper/positions/:id/margin`, signed like Bybit's add-margin;
  leverage unchanged, liq price moves; released on a leverage change, pro rata on a partial close; Bybit's refusals.
- **B — trigger source + order flags:** TP / SL and stops trigger on Last / Mark / Index (live and backfill,
  index-price candles when needed); reduce-only / close-on-trigger (capped, no margin, trimmed furthest-first,
  cancelled with nothing to reduce); TP / SL side check vs the order price or the leg source's live price (O9).
- **C — risk tiers:** 110090 cap on orders / edits / leverage (effective value per Bybit); partial liquidation steps
  a position down the tiers at the bankruptcy price (live and backfill).
- **D — Closed P&L:** `Trade.openFee`; DTO `openFee` / `closeFee` / `closedPnl` + v5 aliases.
- **E — cross margin:** `Account.marginMode` (new accounts cross; existing isolated + `marginModeNotice`); account
  figures (`bybitSpec.accountFigures`, parity-tested with the SDK); orders accepted against the available balance
  (unrealised profit counts, O5); losses and funding from the wallet; account liquidation at a 100% MM rate in
  contract order; `POST /paper/account/margin-mode` with Bybit's switch checks (O3).
- **F — refinements:** funding at a mark within 10 s of the timestamp (else the candle); a late fee lands on the
  closed trade; isolated realized PnL books only what was lost; the backfill charges positions closed during a gap.
- **G — parity:** `trading/bybitParity.ts` adapter + diff; `tools/bybitParity.ts` manual testnet run
  (`parity:testnet`, testnet only, keys never logged) — not run at BP-5; runs nightly in CI since 2026-09-28 (see
  Bybit Parity → Open items).
- **Step 0:** risk tiers carry IMR / max leverage; the pre-BP-2 API logs every call (removal next release, O11).
- Migrations: `bp5_trigger_by_reduce_only`, `bp5_trade_open_fee`, `bp5_cross_margin` (additive; the last sets
  existing accounts to isolated).

**Client:** `Cross 10x` / `Isolated 10x` chip with a mode + leverage modal (tabs, explainer, tier line); cross
figures in the summary bar (Margin balance, IM rate, MM meter), cross liq estimates per position and in the order
form; add / reduce margin dialog (isolated); Last ▾ beside TP and SL, Reduce-only / Close-on-trigger; position TP / SL
checked against the live price with an amber past-liquidation warning; Closed P&L tab; one-time cross notice.

**Live verification (dev, 2026-09-27):** new account = cross; order, cross add-margin refusal, switch to isolated,
add margin, O9 refusal text, SL by mark, reduce-only close (closedPnl −0.3741 = PnL − fees), close-on-trigger capped
with 0 reserved, wrong-side reduce-only refused, switch back (journal line), invalid mode 400. Browser: chip, modal,
summary bar, Closed P&L tab screenshotted; the only console line was the signed-out `/refresh` 401 that
`fix/auth-flow-console-errors` removes. Found and fixed: the order form's cross liq estimate (d9d5420).

**Tests:** server 679, client 439. `TRADING_TEST_PLAN.md` Section 17.

**Gates:** type-check ✅, lint ✅, format ✅, test ✅ (679 server + 439 client)

### fix: zero console errors across register, sign-in, reset and settings flows (2026-09-27) ✅

**Context:** PR #147, released with BP-5 (#148). Every account flow was driven end to end in a browser, with
DevTools open, and each console error was fixed at its source.

- **Register:** `@hookform/resolvers` v5 (zod 4). Before, a validation error was thrown uncaught and the button stuck
  on "Creating account…"; now the field errors show on the form.
- **Signed-out page load:** `/api/auth/refresh` without a cookie answers **204** instead of 401, and these probes get
  their own rate-limit bucket.
- **Email verification and email change:** the tokens are consumed atomically, so a double click or a second tab gets
  400, not 500. The email-change link is posted once under React StrictMode, and only one security-alert email is
  sent.
- **Reset password:** revokes every session and clears this browser's dead refresh cookie, so the next load has no 401.
- **Sign-out on the unverified page:** a network failure no longer escapes as an uncaught error.
- **Kept on purpose:** a wrong password (sign-in, change email / password, delete account) still logs one 401.
  Answering a failed login with a 2xx would hide brute-force signals.

### security: per-visitor IP from `Fly-Client-IP` for rate limits and stored IPs (2026-09-27) ✅

**Context:** PRs #147 and #149–#153 (released in #148 and #150). `fly logs` showed every request coming from a Fly
proxy address. That meant one shared rate-limit bucket for all visitors, and `termsAcceptedIp` stored Fly's address.

- `apps/server/src/lib/clientIp.ts` — `clientIp(request)` reads Fly's `Fly-Client-IP` header only when all of these
  hold:
  - in production;
  - on a Fly Machine (`FLY_APP_NAME` set, `config.onFly`);
  - from a socket on Fly's proxy link (172.16.0.0/12, **not** the org-wide 6PN `fdaa::/16`, which the organisation's
    other apps, e.g. `crypto-dashboard-db`, can use);
  - when the header holds exactly one valid IP.

  Otherwise it falls back to the socket address, with a throttled warning. Used by:
  - the global and per-route rate limits;
  - the market and paper WebSocket caps;
  - `termsAcceptedIp`, the newsletter;
  - the request log serializer.

- Fastify `trustProxy` is **not** set: the hop count varies by Fly edge. A first `trustProxy: 1` attempt (#147) still
  logged edge IPs. Consequence, documented in `.claude/rules/web.md`: in production `request.protocol` is always
  `'http'` and `request.host` is the `Host` header, so absolute URLs come from `config.clientUrl`.
- Verified in production: laptop (IPv6 + IPv4) and phone show their real IPs; a forged `Fly-Client-IP` from outside
  the proxy link is ignored. Signups before this stored the proxy address, which can't be corrected.
- Tests: `clientIp.test.ts` (21).

### fix: tie WebSocket connect / close log lines to their request and visitor (2026-09-27) ✅

**Context:** PR #154, released in #155. The WS log lines couldn't be matched to a visitor or a request.

- **Market feed:** "Client connected to live feed" carries:
  - `reqId`, `clientIp`, `category`, `symbol`, `interval`;

  The disconnect adds `code` and `durationMs`; an error logs the same context.

- **Private paper WS:**
  - "Paper WS connected" names the `userId`.
  - Every socket logs one "Paper WS closed" line, from the close event, with `authenticated`, `userId`, `code`,
    `reason` and `durationMs`.
  - Server-initiated closes (unauthorized, too many tabs, 1008 / 1009 / 1011) go through `closeWith`, so their real
    code and reason are logged. A tab-cap refusal names the refused user.
- Tests: `wsLogging.test.ts` (6).

### fix: remove the pre-BP-2 paper API (O11) (2026-09-28) ✅

**Context:** owner decision O11 — remove the pre-BP-2 surface one release after it was logged. BP-5 (release #148)
logged every call as `paper-legacy-api`; `fly logs` showed none on 2026-09-28, and the client hasn't called it since
BP-2.

- **Removed:** `PATCH /api/paper/account/leverage` (now 404), SDK `paperApi.setLeverage`,
  `TradingService.setLeverage`, the engine action `setLeverage`, and `usdtAmount` as an order / edit size — the route
  schemas no longer list it, so it is stripped and an order sized only by it answers 400. Sizes are `qty` or `value`
  (orders), `qty` (edits). The `paper-legacy-api` logger is gone.
- **Kept:** `Account.leverage` as the default for symbols without their own setting (only reset changes it now); the
  engine's internal `{ margin }` order size, which the engine tests' worked numbers are written in (185 harness calls)
  — it is no longer reachable from the API. The `usdtAmount` field on a pending order's DTO (its initial margin) is
  unrelated and stays.
- **Tests:** the removed route answers 404; `usdtAmount`-only bodies answer 400; route tests size by `value` / `qty`;
  the tests of the removed action's pinning logic are dropped; S2 (a pending order keeps its own leverage) now sets
  the default through a test fixture. Server 710, client 451.
- **Refactor checklist:** no route lost its `app.authenticate`; `sizeOf` still validates before the engine; error
  mapping unchanged; no new logging or dependency.

### docs: retire the Bybit parity plan; TRADING_TEST_PLAN becomes a test strategy (2026-09-28) ✅

**Context:** PR #156, released in #157. BP-0 … BP-5 had shipped.

- **APP_LOG gains "Bybit Parity (BP-0 … BP-5) — reference"**, with:
  - decisions, Bybit values and formulas, the data model;
  - out of scope, known gaps, open items, sources.
- **`docs/BYBIT_PARITY_PLAN.md` is deleted.** It's in git history at `8d40f88`, and about 70 code comments now cite
  "APP_LOG Bybit Parity BP-n".
- **`docs/TRADING_TEST_PLAN.md` gains Part A, a strategy**, covering:
  - quality goals, the measured state and test levels T1–T5 plus M;
  - tools per kind of testing;
  - environments, entry / exit criteria and defect severity;
  - the automation roadmap P1–P6 and the owner's one-time actions.

  Part B (the case catalogue) gains Section 18 (cross-phase regression suite) and Section 19 (account flows).

### feat: nightly Bybit testnet parity run in CI (test plan P3) (2026-09-28) ✅

**Context:** PR #159. The BP-5 G parity script (`parity:testnet`) had never run.

- **`.github/workflows/parity.yml`** runs nightly at 03:17 UTC and on demand, never on pull requests. One run at a
  time, since every run trades on the same testnet account.
  1. The runner builds the commit's server image (the production Dockerfile) into a separate Fly app,
     `crypto-dashboard-parity`.
  2. It starts a one-off machine in `sin`, retrying while the new image propagates; a half-launched machine is
     adopted by name.
  3. It waits for the machine to stop, reads its logs, then removes it.
  - **Why Fly:** Bybit geo-blocks GitHub's US runners (HTTP 403).
  - **Pass** = the machine exited 0 and logged that every step matches Bybit.
  - **Failure:** the log is an artifact, and one `parity` issue is opened or commented on.
- 🔐 **Secrets** (`BYBIT_TESTNET_KEY`, `BYBIT_TESTNET_SECRET`, `FLY_PARITY_API_TOKEN`) live in the `bybit-testnet`
  GitHub environment, which only `main` may use. So a branch can't run a changed script with the keys. The Fly token
  is a deploy token scoped to the parity app (it expires 2027-09-28), so it can't touch production.
- **Script safety** (`tools/bybitParity.ts`):
  - every Bybit call times out after 10 s;
  - at 8 minutes the scenario aborts, and its `finally` closes what it opened (either side) and restores isolated
    mode;
  - a stuck run is cleaned up from the deadline after a 30 s grace, with a hard exit 60 s later.
- **Testnet account setup**, done by the owner:
  - a Read-Write key with Unified Trading → Contract Orders + Positions, no IP restriction, so it expires after about
    3 months;
  - the account left Isolated;
  - test USDT from Assets → Assets Overview → Request Test Coins.
- **Errors met while setting it up, now documented in TRADING_TEST_PLAN A9:**
  - `33004`: expired key;
  - `10005`: read-only key;
  - `110007`: no test USDT.
- **Also in this PR:**
  - The **TradingView cross-checks are retired.** TradingView's paper trading has its own fees and fills and no
    perpetual mark, liquidation or funding, so Bybit itself is now the reference. Test plan Section 6 now compares
    our quotes, candles, mark / funding and feed freshness with Bybit's public API.
  - `README.md` brought up to the Bybit-parity app.
  - This log's Key Files table updated: the server engine files added; the drawing files removed with the
    2026-07-21 library switch and the old browser-side trading hooks dropped.

### fix: first testnet parity run — positionIM with added margin, liquidation price on the tick (2026-09-28) ✅

**Context:** the first nightly parity runs on `main` (after release #160) got through three steps of the scenario
against real Bybit testnet data and reported what differs.

- **Engine** (`bybitSpec.positionRisk`, `engine/margin.riskOf`, the SDK estimate):
  - `positionIM` now counts the margin added by hand, as Bybit's does (18.43 = 8.43 + 10).
  - The liquidation price is rounded to the symbol's tick on the safe side (long up, short down), in the DTO and in
    every liquidation check. The tick comes from the dated instrument snapshot. The worked long 0.1 BTC @ 50,000 10×
    is now liq **45,149.0** (was 45,148.99), the short **54,819.0**. The bankruptcy price is unchanged.
  - The client's MM-rate equity is built from its parts, so it counts added margin once from an old or new server.
- **Parity adapter / scenario** (`trading/bybitParity.ts`, `tools/bybitParity.ts`):
  - A field Bybit leaves blank (`bustPrice` under UTA) is not compared.
  - The stop-loss trigger source is read from Bybit's StopLoss order (`position/list` has no `slTriggerBy`).
  - The scenario trades 0.002 BTC, so the reduce-only half close (0.001) meets Bybit's minimum. The 0.0005 close was
    refused with `10001`.
  - Each position check logs Bybit's mark and average price, to settle whether `positionValue` is mark-based.
- **Still open:** `positionValue`'s basis, O5, the max-reducible formula, the 110090 retCode — see Bybit Parity →
  Open items. The test plan's worked numbers (45,148.99) are updated after the learning-path reorder (#161) lands.

### feat: guide anchor registry and scenario-step types (2026-09-28) ✅

**Context:** step 3 of the agreed test-automation sequence (the test implementation plan's F1, F5, R2 #1; retired
2026-09-30).

- `apps/client/src/lib/guideAnchors.ts`:
  - a typed registry of 165 `data-guide` names (`<area>.<control>[.<variant>]`, the plan's starter list for Stages
    0–3);
  - `guide(anchor, key?)` to spread onto a control, and `guideSelector()`;
  - `isGuideAnchor()` for data read at runtime.
- `apps/client/src/guide/`:
  - `scenario.ts`: the `Scenario` / `ScenarioStep` / `Expectation` types, and `defineScenario`, which numbers the
    steps;
  - `steps.ts`: builders (open market, side, type, amount, TP / SL, submit, open tab, set isolated);
  - `scenarios/spotMarketBuy.ts`: the first scenario, "Your first Spot market order" (14.6.1, 14.6.8).
- `src/test/guide.ts`: `getByGuide` / `queryByGuide` for RTL.
- **Tests (13):** unique, well-formed names; the helper and the selector; every scenario uses registered anchors,
  numbers its steps, explains each step, and cites case IDs that exist in `TRADING_TEST_PLAN.md` (read with
  `?raw`).
- **No UI change:** no component carries an anchor yet — they are added as M1 touches each component.

### test: P1a — integration tests on a real Postgres, coverage thresholds in CI (2026-09-28) ✅

**Context:** test plan roadmap P1, first slice. Every server test mocked Prisma, so no migration or repository write
had ever run against a database outside production.

- **`test:int`** (`apps/server/vitest.int.config.ts`, files `src/__tests__/int/*.int.test.ts`, excluded from
  `pnpm test`):
  - global setup runs `prisma migrate deploy` on a throwaway database (🔐 its name must end in `_int` / `_test`;
    never a destructive reset);
  - `migrations.int.test.ts`: status up to date, **no drift** (`prisma migrate diff --from-config-datasource
--to-schema --exit-code`), a table for every model;
  - `accountRepository.int.test.ts`: every action type (leverage, isolated / cross switch, market with TP on mark /
    SL on index, limit, reduce-only close-on-trigger stop, add margin, SL edit, funding, spot buy, note, close)
    through `repo.mutate`; after each, `repo.load` must equal `applyDelta(before, delta)`; the Closed P&L row
    carries open fee 2.75, close fee 2.805, funding 0.5, closed P&L 93.945.
  - Proven to fail on purpose: an unmigrated schema column (`[+] Added column`), and a mapper that drops
    `slTriggerBy`.
- **CI:** a new job, "Integration (Postgres)", with a `postgres:16-alpine` service. The test step now runs
  `test:coverage` with thresholds just under today's numbers (server 82% lines, engine 97% lines / 85% branches,
  client 46% lines) — raised as tests land, never lowered.
- `.claude/rules/testing.md` carves out `*.int.test.ts` from "tests never depend on a real database".
- **Next slices:** P1b migration replay from a pre-BP-2 fixture (14.7.1, 15.2.3, 17.5.1) — done, see below; P1c the
  18.x regression suite and concurrency races on the real database; P1d the SDK ↔ server contract test.

### test: M1 — account panel tests and guide anchors (#169, 2026-09-28) ✅

**Context:** test plan milestone M1 ("no-infra tests"), first half.

- **Section 8** (`OrderAccountManagementPanel.test`, 12 tests): the Account Settings modal, including the 3 s
  two-step reset on fake timers.
- **Section 7:** T1 `actions.test` "Section 7 — Order History records" (5 tests) and T2 "Section 7 — Order History tab"
  (9 tests).
- **14.6.7:** `SpotExitsModal.test` (6 tests). **4.23:** journal notes with `<img onerror>` / `<script>` render as
  literal text.
- `data-guide` anchors (registry names only) on the panel, Assets rows and the Spot exits modal; no visible change.
- Client coverage floors raised to 48 / 47 / 51 / 45 (lines / statements / branches / functions).
- Found a silent failed reset (S3), fixed in #172.

### test: M1 — layouts, multi-symbol PnL, spread, stale market info, size rules (#170, 2026-09-28) ✅

- Tests for multi-chart layouts (10.1–10.5, 10.4.8), multi-symbol PnL (Section 11), the Sell / Buy spread (9.5), Bybit
  size rules in the order form (14.4) and the stale-on-error market-info cache (12.3.5).
- The `data-guide` anchors they use: attributes only, no behaviour or visible change.

### fix: order-form prices at the instrument's tick (NEW-9-2); TP / SL exit label pinned (SC-1-6) (#171, 2026-09-28) ✅

- `TradingPanel.tsx`: Sell, Buy, the spread badge and tooltip, and the submit label's price use the tick's decimals
  (`fmtTickPrice`). DOGEUSDT read `0.12`; it now reads `0.12345` / `0.12346`, spread `0.00001`. BTC stays one decimal.
- Before the instrument rules load, the SDK's tick snapshot for the pane's market is used (`priceTickSize(category,
symbol)` in `generated/CDSDK/spec/bybit.ts`, Spot and USDT Perpetual). With no tick at all: 5 decimals under 1, else 2.
- `bybitSpec.test` holds the SDK tick tables equal to the server's instrument snapshot.
- Visual Q&A gate passed 2026-09-28. Verified live after release #174 (BTC perp `83,577.5 / 83,577.6`, DOGE Spot
  `0.09402 / 0.09403`).

### fix: a failed account reset keeps the modal open and says so (NEW-8-1) (#172, 2026-09-28) ✅

- "Confirm reset?" now awaits the server: **Resetting…** (disabled) while in flight, the modal closes on success.
- On failure it stays open with **⚠ Reset failed — your account is unchanged. Try again.** (`role="alert"`, anchor
  `acct-settings.error`), and "Reset account" is offered again.
- Tests [8.8], [8.12] (fails on the old code), [8.13]. Verified live after release #174 with the reset request blocked.

### test: P1b — migration replay from a pre-BP-1 database (2026-09-29) ✅

**Context:** test plan roadmap P1, second slice. The data migrations (BP-1 … BP-5 backfills) had only been checked by
hand on a scratch or dev database.

- **`migrationReplay.int.test.ts`** (`test:int`):
  - creates a second throwaway database next to the integration one (`crypto_dashboard_replay_int`; 🔐 both names
    must end in `_int` / `_test`) and drops it afterwards;
  - applies the migrations before BP-1 as SQL and records them applied (`prisma migrate resolve`);
  - loads `src/__tests__/int/fixtures/pre-bp1.sql`: three same-side BTC longs, an ETH short, a pending limit and a
    pending stop, a filled and a cancelled order, a closed trade, and an account that never traded;
  - runs `prisma migrate deploy` for the rest.
- **What it asserts:**
  - no drift after the replay;
  - D7: every row is `linear`;
  - BP-1: pending leverage recovered from qty × price / margin;
  - BP-2: pending reserve = margin × 1.0007, filled rows taker at 0.07% USDT, entry fee 0.07% of margin;
  - BP-3: the three longs merged into the oldest (qty 0.4, entry 50,750, margin 2,550, leverage 8, newest TP and SL,
    one journal line, `SymbolSetting` pinned at the position's leverage);
  - BP-5: existing accounts `ISOLATED_MARGIN` with the notice, and a new account after the migration is cross;
  - the migrated account then loads, cancels a pending order (full reserve back) and closes the merged position
    through `AccountRepository`.
- **Why its own database, not a Postgres schema:** the BP-2 migration's foreign-key guard reads `pg_constraint`
  across the whole database. In a second schema it saw `public`'s constraint and skipped its own, and the replay's
  drift check caught that. Production has one schema, so this doesn't affect it; the applied migration can't be
  edited (its checksum is recorded).
- Rows 14.7.1, 15.2.3 and 17.5.1 are now T2i, and the A10 item is ticked.

### test: P1c — the Section 18 regression suite on Postgres (18.7); fix ids colliding across accounts (18.8) (2026-09-29) ✅

**Context:** test plan roadmap P1, third slice. 18.1–18.6 were pinned only with in-memory fakes.

- **`regression.int.test.ts`** (`test:int`, 8 tests): 18.1–18.6 through the production objects (TradingService →
  AccountRepository → Postgres, the MatchingEngine on the Prisma `EngineLease` row), with only the market faked
  (quotes, 1m and mark candles, Bybit's funding history). `Date` is faked so fills and funding land on exact minutes;
  timers stay real.
  - 18.1: a backfilled limit fill is stamped in its minute, and the next minute's TP closes it (`LIMIT` then
    `TAKE_PROFIT` both `FILLED`).
  - 18.2: a takeover from an expired lease 3 s after a funding timestamp settles it once (0.1 × 49,990 × 0.01% =
    0.4999), even though Bybit's history listed it late; a timestamp the history never lists is given up, not
    retried forever.
  - 18.3: an account deleted between the timestamp and its settlement is dropped, the other account is settled, and
    the lease's `lastTickAt` moves past the timestamp.
  - 18.4: a minute that crosses both a stop-loss set past the liquidation price and the liquidation price leaves one
    `BustTrade` at the bankruptcy price (45,000), with no stop-loss fill.
  - 18.5: a reset between the timestamp and its settlement is not charged (`lastReset` round-trips); a reset before
    it still is.
  - 18.6: a position closed in two parts while the engine was down is charged 0.5 on takeover, split 0.125 / 0.375
    over the two close rows.
- **Fix (18.8):** the leverage-change and margin-mode journal / balance ids were built from the symbol and the time
  alone (`j-leverage-BTCUSDT-<ms>`, `j-mode-<ms>`). Ids are primary keys shared by every account, so two users doing
  the same in the same millisecond collided, and the second request failed with a unique-constraint error (a 500). They
  now take `ctx.newId()`. Two `cross.test` cases fail on the old code.
- Rows 18.7 and 18.8 ✅, and the A10 item is ticked. Still in P1: the route races (NEW-1-2, NEW-13-2, NEW-18-2,
  NEW-18-3) and the SDK ↔ server contract test (P1d).

### test: P1c (second part) — races and a failed write on a real Postgres (2026-09-29) ✅

**Context:** test plan roadmap P1. Concurrency and atomicity only show up with real transactions: the unit tests mock
what Prisma returns.

- **`paperRoutes.int.test.ts`**: two app instances on one database stand in for two Fly machines (their per-user
  queues are separate, so only `Account.version` keeps them apart).
  - [13.3.8] Two orders at once both apply, a version each. A burst of six loses no update: each accepted order
    applies once, and one refused after its retries (409 "Account changed — please retry") leaves nothing.
  - [1.7.13] A manual close on one machine and the TP firing on the other: closed once, one Closed P&L row, realised
    P&L counted once; the loser gets a 404 or no trigger.
  - [18.9] The close's last write (the journal line) throws inside the transaction: every write rolls back
    (position, trade, order, balance, version), the client gets only `{ error: 'Internal Server Error' }`, and the
    retry succeeds.
- **`regression.int.test.ts`** [18.10]: two engines on one lease row. Only the holder listens to the feed; the other
  can't take an unexpired lease, then takes it and replays the gap over the same fill and funding minutes without a
  second fill or charge.
- **`authRoutes.int.test.ts`**: [19.11] two tabs refreshing the same token at once give one rotation (200 plus 401), one
  live token row, and the new session keeps working with nothing revoked; [19.12] two logouts at once are both 204,
  with no P2025.
- Rows 1.7.13, 13.3.8, 18.9, 18.10, 19.11 and 19.12 are added (they were NEW-1-2, NEW-13-2, NEW-18-2 and NEW-18-3 in the
  implementation plan), and the A10 route-test item is ticked. What's left in P1 is the SDK ↔ server contract test
  (P1d).

### test: P1d — SDK ↔ server contract test; fix three auth responses the serializer emptied (2026-09-29) ✅

**Context:** test plan roadmap P1, last slice (F9). The rule in `web.md` that "an SDK change is never backend-only"
was enforced only by review.

- **`apps/server/src/__tests__/contract/sdkContract.test.ts`** (43 cases, in `pnpm test`): every SDK function in
  `authApi`, `marketApi`, `newsletterApi` and `paperApi` is called for real with `fetch` stubbed. Its request is matched
  to the OpenAPI document the app generates (`app.swagger()`):
  - the route exists for the method;
  - the query and body send only declared fields, and every field the route requires is required by the SDK type;
  - the success status is declared, and every field of the SDK-typed response fixture is in the response schema, with
    a matching JSON type (fast-json-stringify silently drops the rest).

  A "covers every SDK function" case fails on an SDK function with no call. The fixtures (`fixtures.ts`) are typed as
  the SDK types and type-checked by `apps/server/tsconfig.contract.json`, now part of the server's `type-check`.

- **Found and fixed:**
  - PATCH `/api/auth/username` and PATCH `/api/auth/email` had each other's response schema, so both answered `{}`. The
    Settings modal reads `res.user.username`, so a successful rename showed an error (row 19.14).
  - No auth response declared `deletionRequestedAt`, and `/login` and `/me` never set it. A user who asked for deletion
    and signed back in never saw the "scheduled for deletion" banner or its Cancel (row 19.13).
  - One `publicUser()` now builds the user for register, login, `/me` and `/username`, from explicit fields (the
    password is never selected).
  - The SDK's `authApi.register` body type lacked `acceptedTerms`, which the server requires. The Register page sent
    it anyway (it passes the whole form).
- The paper state and delta schemas are open (`additionalProperties: true`). `trading/mappers.ts` builds them from the
  SDK types, so `tsc` holds that half.
- With this, roadmap P1 and milestone M2 are complete.

### feat: M3a — test hooks and the fake-feed URL seam, both refused in production (2026-09-29) ✅

**Context:** test plan milestone M3 (F2, F3). Browser tests need seeded users, the links in "sent" emails, and a
deterministic market feed.

- **Seam.** `BYBIT_REST_URL` / `BYBIT_WS_URL` redirect the only two places the server reaches Bybit's public API
  (`bybitRestBaseUrl()`, `BybitWebSocketManager`) to a local fake feed.
- **Test hooks.** `ENABLE_TEST_HOOKS=1` + `TEST_HOOKS_SECRET` register `/api/test/*`:
  - `POST /users` creates a user through the real `/register` and `/verify-email` handlers, optionally unverified,
    with a margin mode and per-symbol leverage, and returns its generated password;
  - `GET /outbox?to=` lists the emails "sent" to an address, newest first (`services/emailOutbox.ts`, ring of 100);
  - `POST /users/:id/reset` resets an account without a session.
- 🔐 **Guards:**
  - `config.ts` exits at boot if any of the four variables is set in production (checked by name, so an empty value
    counts);
  - the URLs must be http(s) / ws(s);
  - the hooks need a 16+ character secret, sent as `x-test-hooks-secret` and compared in constant time;
  - with the hooks off, the routes aren't registered (404), and the outbox keeps nothing.
- **Tests:**
  - `configGuards.test` (13), including production starting normally without the variables;
  - `testHooksOff.test` (5);
  - `testHooks.int.test` (7, real Postgres).
- `.env.example` lists the four variables, commented out and marked test-only.
- Next: M3b, the fake Bybit server and its price controls.

### feat: M3b — the fake Bybit feed, its price controls and `pnpm dev:e2e` (2026-09-29) ✅

**Context:** test plan milestone M3 (F3). Browser tests and hand reproductions need prices that move only when told
to.

- **`apps/server/src/tools/fakeBybit/`:** Bybit v5's public REST (`kline`, `mark-price-kline`,
  `index-price-kline`, `instruments-info`, `risk-limit`, `funding/history`) and WebSocket (`/v5/public/{spot,linear}`:
  subscribe, ping, a snapshot on subscribe, pushes every second), in Bybit's shapes. It listens on 127.0.0.1 only.
- **Controls** (`/__control/*`, `pnpm feed …`):
  - `quote` sets bid, ask, last, mark and index;
  - `path` walks the price;
  - `funding` sets the next funding timestamp and rate, and its history row appears once it passes;
  - `klines` puts chosen candles in the history;
  - `drop` closes the sockets;
  - `stall` stops the pushes;
  - `reset` goes back to the recorded prices.
- **Fixtures:** `pnpm --filter @crypto-dashboard/server record:bybit` records instruments, risk tiers, tickers, the best
  level, funding rows, one page of each kline source and one WS message per topic from Bybit mainnet
  (`fixtures/bybit/recorded.json`). The fake warns when they are over 180 days old. Kline history is generated
  deterministically around the current price, so there are no megabytes of candles.
- **`pnpm dev:e2e`:** starts the fake feed, the server pointed at it (with the test hooks when `TEST_HOOKS_SECRET` is
  set) and Vite. Smoke-tested: the server connects on both markets (27 and 18 topics), the engine starts, and
  `pnpm feed quote linear BTCUSDT last=50000` shows up as the latest candle's close.
- **Tests:** `fakeBybit.test.ts` (9) runs the app's own clients against it: the WebSocket manager (linear tickers,
  Spot bid / ask from the order book, stall, drop and reconnect), instruments and risk tiers, the engine's candle and
  funding-history reads, and `/api/market/candles`. It also compares the pushes with the recorded Bybit messages.
- **Parity:** the first scheduled nightly (2026-09-29, run 36517770455) matched every step, so rows 6.5 and 17.6.4 are
  ✅. It doesn't settle the open questions (O5, max-reducible margin, 110090, `positionValue`'s basis): at open, mark and
  entry differ by $0.68 on 0.002 BTC, well inside the 0.01 tolerance.

### feat: M6 — nightly feed parity against Bybit, weekly spec-drift check (2026-09-29) ✅

**Context:** test plan milestone M6 (roadmap P3). These replace the TradingView side-by-side checks (Section 6) and
catch a Bybit change to the rules the engine snapshots.

- **`tools/feedParity.ts`** (rows 6.1–6.4) opens production's market WebSocket, the one the dashboard uses, for all
  18 markets, and samples Bybit mainnet's public REST at the same moments.
  - Checks:
    - last, bid and ask within 0.1 %, and bid ≤ ask;
    - mark and index within 0.1 %;
    - funding rate and next funding time equal;
    - every 1m candle production closes during the run has exactly Bybit's OHLC.
  - A market fails a check when more than 20 % of its samples miss, and at once if it never sends a ticker.
  - The first version also failed a market that sent no ticker for over 10 s, which gave false alarms. The server only
    forwards a ticker when a value changes, so a quiet Spot market stays silent.
  - First run (2026-09-29, from a Mac against production): 18 markets × 5 samples and 36 closed candles, all
    matching.
- **`tools/specDrift.ts`** compares `bybitSpec.ts`'s dated snapshots (instrument rules for both markets, and the
  risk tiers up to the first below our 10× cap, which is all the snapshot keeps) with Bybit's live public API. First
  run: no drift. Fee rates aren't compared, because Bybit serves them only to a signed-in account.
- **`.github/workflows/feed-parity.yml`:**
  - feed parity nightly at 04:47 UTC, spec drift on Sundays, both on demand;
  - both run on a one-off Fly Machine in `sin` in the parity app (Bybit geo-blocks GitHub's runners), with only the
    app-scoped Fly token, main only;
  - it opens or comments an issue labelled `feed-parity` or `spec-drift` on a failure.
- **Owner question (Q7):** the job reads production's public market API from the parity machine. It makes 18
  WebSocket connections for about 5 minutes a night, under the 20-per-IP cap.

### chore: local pre-commit hook found disabled since 2026-04-02; ESLint skips `.claude/worktrees` (2026-09-29) ✅

- **Hook.** On the main development machine, `.husky/_/pre-commit` (the per-machine shim git runs, git-ignored and
  generated by husky) held only `chmod +x .husky/pre-commit` from 2026-04-02. So the pre-commit gates (audit,
  type-check, tests with coverage floors, lint) had not run locally since. CI's identical job caught what mattered;
  for example #181's coverage drop, which the "local gates" had seemingly passed.
  - Restored to husky's standard shim.
  - Check on any machine: `cat .husky/_/pre-commit` must be the two-line `. "$(dirname "$0")/h"` shim.
  - Don't run `husky --version`: husky v9 reads it as a directory, installs hooks into `./--version/_` and repoints
    `core.hooksPath`.
- **Dependencies.** The same machine's `node_modules` had `@hookform/resolvers` 3.10.0 against the lockfile's 5.9.1,
  which made `authFormValidation.test` fail locally only. Fixed with `pnpm install --frozen-lockfile`.
- **ESLint.** It now ignores `.claude/worktrees/**`: 10 agent git worktrees, whole repo copies, 13 GB, ran `pnpm lint`
  out of memory. They are on merged branches and can be removed with `git worktree remove` when no longer needed.

### test: M4 — Playwright smoke on the fake feed, on every PR (2026-09-29) ✅

**Context:** test plan milestone M4 (F4, F5). The owner approved `@playwright/test` and `@axe-core/playwright` (Q5,
2026-09-29), but not `fast-check` or Stryker, so M7 is deferred. Staging (M9) is deferred too.

- **`apps/e2e`** (new workspace package, dev dependencies only, no install scripts):
  - `playwright.config.ts` starts three web servers: the fake feed; the API through `scripts/startServer.mjs`, which
    creates and migrates the throwaway `…_test` database and runs with the test hooks; and Vite.
  - Fixtures: `seededUser` (a verified user per test through `/api/test/users`), `feed` (the fake feed's controls),
    `hooks` (account reset, email outbox), and a `page` with the cookie notice already dismissed.
  - `steps/runScenario.ts` runs a guide scenario (`apps/client/src/guide`): quotes, account reset and sign-in
    through the login form, then each step and its expectations on the `data-guide` anchors.
- **The smoke set** (3 tests, ~9 s locally, stable over repeated runs):
  - `spot-market-buy`: USDT 5,000.00, BTC 0.0999, avg cost 50,050.05;
  - `perp-market-long`: isolated 10× through the leverage modal, long 0.1 at 50,000, liq $45,149, closed at 51,000,
    Closed P&L 94.44;
  - register → verify from the outbox → a second use of the link shows the error page, never a 5xx → sign in, reload,
    sign out.
- **CI:** a new job, "E2E smoke (Playwright)", on every PR. It runs Postgres 16 and Chromium, and uploads the
  report and traces on failure. `pnpm type-check` and the pre-commit hook include the e2e package.
- **Anchors added (attributes only):**
  - the order form's TP / SL toggles and prices, and the cost / fee / liquidation preview;
  - the leverage chip and modal (each preset keyed by its value);
  - the login and register forms (new `auth.register.terms`), and the verify page's status keyed by state;
  - the user menu, and the Assets USDT row.
- **Found while calibrating:**
  - The scenario text in the plan expected `5,000.00` and `45,149.0`; the app shows `$5000.00 / $10000.00` and
    `$45,149`. The scenarios follow the app. A formatting change would go through the visual gate.
  - The `setIsolated` builder typed into a leverage input, but the modal has preset buttons.
- **Next (M5):** the nightly set, with WebKit, mobile, visual baselines and axe.

### test: M8 — production smoke after every deploy and hourly (2026-09-29) ✅

**Context:** test plan milestone M8 (T5). Nothing checked the live site after a deploy, or between deploys.

- **`apps/e2e/tests-prod/prod.spec.ts`** (`playwright.prod.config.ts`, no web servers, read-only):
  - API `/health` is 200 in production;
  - [19.3] a signed-out visit loads cleanly: `/api/auth/refresh` returns 204, with no console errors;
  - the dashboard sends a signed-out visitor to the login page, which renders its form;
  - the market feed is live: the newest 1m candle is under 3 minutes old, and a ticker arrives on the market
    WebSocket within 15 s.
  - First run against production: 4 passed in 3.3 s.
- **`deploy.yml`:** after the server and client deploys, installs Chromium and runs the smoke. A failure marks the
  deploy red.
- **`prod-smoke.yml`:** hourly at :23, and on demand. A failure opens or comments an issue labelled `prod-smoke`.
- **Still open (owner):** the log-based alert on `error` lines needs a log sink the owner chooses.

### test: M5a — nightly Playwright set (auth, settings, axe, WebKit, phones) (2026-09-29) ✅

**Context:** test plan milestone M5, first batch (Stage 0: account flows).

- **Nightly** (`e2e-nightly.yml`, 02:30 UTC on develop): every Playwright project:
  - Chromium runs `@smoke`, `@full` and `@a11y`;
  - WebKit desktop runs `@smoke` and `@full`;
  - iPhone 14 and Pixel 7 run `@mobile`.

  A failure opens or comments an `e2e` issue. PRs still run the Chromium smoke.

- **New specs:**
  - `auth/session` ([19.4], `@smoke @mobile`);
  - `auth/passwordReset` ([19.5]): the same answer for any email; the outbox link resets the password and ends the
    other session;
  - `auth/settings`: [19.7] rename and password change; [19.8] export (no password field), then cancel and
    delete; [19.13] the pending-deletion banner and its Cancel, through the new `request-deletion` test hook,
    because the dev server deletes at once;
  - `auth/unverified` ([19.18]);
  - [19.1] the short-username case in `auth/register`;
  - `a11y/auth`: axe, and keyboard-only sign-in.
- **Server:**
  - `loginRateLimit.test` ([19.17]; `LOGIN_RATE_LIMIT` is exported);
  - the global rate limit is skipped when the test hooks are on (one browser run is one IP). Production
    rate-limits, because it refuses the hooks.
- **Found, and left for the visual gate:**
  - **19.15**: `OfflineBanner` (`fixed top-0 z-50`) covers the top bar while offline, so Sign out can't be reached.
  - **19.16**: brand-purple links (#695bec on #25234e, ~3:1), the 10 px disclaimer at 60 % opacity, and Terms /
    Privacy links told apart by colour only fail WCAG AA on /login, /register and /forgot-password.
  - Both are `test.fail` in the suite, so they flip red when fixed.
  - Phones (Q3): at 412 px the top bar overflows (the username is clipped), and the order form is off-screen behind
    the Trade toggle.
- **Calibrated:** an immediate "Resend verification email" is confirmed on screen, but held back server-side for 5
  minutes (anti-spam, by design).
- **Anchors added (attributes only):** forgot / reset / unverified pages, the settings modal (username, password with
  toggle and success, export, delete), and the pending-deletion banner.

### fix: offline sign-out actually signs out; the offline notice no longer hides the top bar; auth-page contrast (2026-09-29) ✅

**Context:** defects 19.15 and 19.16, found by the M5a Playwright set. The visual design was approved in the visual
Q&A gate on 2026-09-29: a bottom toast, and lighter purple with underlined links.

- **19.15, offline**
  - `OfflineBanner` was `fixed top-0 z-50` across the top bar, which hid the user menu and Sign out. It is now a
    bottom-centre amber toast ("⚠ Offline — data paused until you're back online").
  - Signing out offline only cleared the local session. The server never received the logout, so the next page
    load traded the still-valid refresh cookie for a new session, and the user was signed back in. That matters on a
    shared computer.
  - The fix is `signOutOnServer()` (`lib/session.ts`, used by the top bar and the /unverified page). It remembers a
    sign-out the server didn't get (`cd-pending-sign-out`), and `restoreSession()` finishes it before anything else
    and stays signed out. The flag can only cause a sign-out.
- **19.16, contrast (WCAG AA)**
  - The links on /login, /register and /forgot-password use a new `purpleLight` token (#a99cff, 6.2:1 on the auth
    card; `purpleDark` was ~3:1), and are underlined, so they don't rely on colour.
  - The Register disclaimer is 11 px at full muted colour (it was 10 px at 60 %).
- **Tests:** three `session.test` cases for the pending sign-out. The e2e `test.fail` markers are removed:
  `session.spec` [19.15] and `a11y/auth.spec` now pass outright on Chromium and WebKit.

### security: deploy only a push to main in this repository (public repo) (2026-09-29) ✅

**Context:** the owner made the repository public on 2026-09-29, because Actions minutes are free for public
repositories and the included 2,000 were used up.

- **Risk:** `deploy.yml` runs on `workflow_run` of CI with `branches: [main]` and checked only
  `conclusion == 'success'`. The branch filter matches the head branch _name_. A fork's PR from a branch called
  `main` (to `develop`) would pass CI and fire Deploy, which checks out `workflow_run.head_sha`, the fork's commit.
  That would ship it to production with the Fly and Cloudflare secrets. An environment branch policy doesn't help,
  because `workflow_run` runs in the default branch's context.
- **Fix:** the deploy job also requires:
  - `workflow_run.event == 'push'`;
  - `head_branch == 'main'`;
  - `head_repository.full_name == github.repository`.
- **Rule:** added to `.claude/rules/security.md` ("Public repository — workflow triggers").
- **Owner settings to confirm:** Settings → Actions → General → "Require approval for all external contributors" for
  fork PR workflows; secret scanning / push protection (free on public repos).

### chore: the GitHub Actions budget — 2,000 minutes a month, one CI job, docs skip CI (2026-09-29) ✅

**Context:** the 2,000 included minutes were used up in 6 days (Sep 24–29, 80 PRs). Measured split: Claude review 940,
CI 789, `claude.yml` 157, Deploy 80. Without changes, a normal month with the new scheduled jobs would cost about
4,100 minutes. The owner first chose to cut minutes (options 3, 4, 5 and 7), then asked for a plan that uses the
2,000 well. The agreed plan is in `.claude/rules/git.md` "Actions budget".

- **CI:**
  - It is one job: checks → `test:int` on Postgres → build → Playwright smoke. That is one checkout, install and
    Postgres per run instead of three.
  - Later steps run after a failure (`!cancelled()`), so every failure is still reported.
  - A 30-minute timeout replaces the 360-minute default.
  - Docs-only changes (`docs/**`, `**/*.md`) skip CI, so a docs-only release doesn't deploy.
- **E2E full set** (`e2e-nightly.yml`):
  - nightly on `develop`, plus every push to the `develop → main` release PR (the pre-release run; review #192);
  - a release merges only with it green, and `deploy.yml`'s first step refuses to deploy unless that check is
    green on the merged release PR's head (fails closed; review #192).
- **Prod smoke:** every 6 hours (was hourly), and after every deploy. Between runs, a free external monitor
  (UptimeRobot, set up by the owner) checks `/api/health` every 5 minutes.
- **Parity:** feed parity nightly and testnet parity daily (unchanged).
- **`claude.yml` deleted:** it ran `/code-review` on every push into the job log only, repeating claude-review.
- **Bigger PRs** (`git.md` Branching step 4):
  - One PR per chunk of work, e.g. the end of a day or a milestone. Commits stay one unit each.
  - Release when a meaningful set has landed.
  - A security fix still goes out alone and at once.
- **Budget:** about 1,780 minutes planned plus about 220 in reserve, for about 25 PRs and 8 releases a month.
  - Brake at GitHub's 75 % email: prod smoke every 12 h, nightly e2e only if `develop` changed, parity weekly.
  - At 90 %: one PR and one release at most.

### security: e2e runs never send real email (2026-09-29) ✅

**Context:** Resend reported the team's daily quota (100 emails) exceeded 200 % on 2026-09-29. Cause: the e2e
server (`apps/e2e/scripts/startServer.mjs`) loads `apps/server/.env` through dotenv. On a developer machine that file
holds the real `RESEND_API_KEY`, so every local Playwright run mailed its made-up `e2e-…@test.local` addresses
(register, verify, resend, reset, deletion). CI was never affected, because it has no key.

- **Server:** `EmailService` sends nothing through Resend while `ENABLE_TEST_HOOKS=1`. Emails go only to the test
  outbox, whatever key is in the environment (🔐 comment). `services/__tests__/EmailService.test.ts` fails without the
  guard.
- **e2e config:** `RESEND_API_KEY: ''` in the api web server's env, so dotenv can't fill it in.
- **Owner note:**
  - If production uses the same Resend team, its verification and reset emails were refused until the daily quota
    reset.
  - The bounced `@test.local` sends may show in Resend's suppression list and deliverability stats.

### test: M5b — Spot and USDT Perpetual trading in the browser (2026-09-29) ✅

**Context:** test plan milestone M5, second batch (Stages 1–3).

- **Specs:**
  - `trade/quotes` [9.1][9.5];
  - `spot/spotRoundTrip` [14.6.2] and `spot/spotTpSl` [14.6.6];
  - `account/reset` [8.8];
  - `perp/perpShort` [1.2.x];
  - `perp/perpTpSl` [1.4.3][1.5.3];
  - `perp/limitBracket` [2.4.1][2.4.5][2.4.9];
  - `perp/editOrders` [4.17][4.18];
  - `perp/offline` [1.7.8].

  The expected numbers were computed by hand from the fee rules first, and the app matched them. `placeOrder()`
  drives the order form through its anchors.

- **Isolation:**
  - The fake feed's prices are global per market, so each spec owns its markets (a map in `apps/e2e/helpers.ts`).
  - The Playwright projects run one after another (`dependencies`), so two browsers never move a market at once.
  - `startServer.mjs` clears a stale engine lease left by a killed earlier run. Otherwise the new engine waits 30 s
    and misses the first price moves; this showed up as a stop-loss that "didn't fire".
- **Anchors (attributes only):**
  - position TP / SL cells and their edit buttons;
  - the order row's edit and cancel;
  - the pending-order and position-exits edit panels (price, qty, TP / SL toggles and prices, confirm);
  - the Spot / Perp order form's TP / SL enable.
- **Found:**
  - P&L with a negative value is written `$-10.12` (journal badge, account bar), while a gain is `+$10.12`. Row
    1.5.3 expects `−$10.12`. This is a format change for the visual gate.
  - Row 1.7.8's wording is aligned with the app, which disables the market button offline.
- 53 tests pass over every project, twice in a row; one WebKit load flake is covered by the CI retry.

### test: M5c — risk in the browser: mark price, liquidation, re-margin, add margin, funding, margin mode, two symbols (2026-09-29) ✅

**Context:** the test implementation plan's M5, third batch (SC-15.1-1, SC-15.4-1, SC-15.5-2, SC-17.1-1, SC-17.1-3,
SC-16-1, SC-17.5-2, SC-11-1, SC-11-3). The expected numbers were hand-checked where they are simple (P&L on the mark,
funding, margin + close-fee reserve), and pinned from the engine where it is the Bybit-checked source (the
isolated liquidation price, T1 `margin.test`).

- **Specs:**
  - `e2e/tests/risk/risk.spec` on linear LINKUSDT: P&L on the mark and TP on the last price; liquidation at `$18.122`,
    with the notice, Closed P&L and Order History; 10× → 5× preview and confirm; add 1,000 margin.
  - `e2e/tests/advanced/advanced.spec` on linear ADAUSDT:
    - funding `−0.51`, and the same timestamp again changes nothing;
    - isolated → cross releases the added margin, and back to isolated is refused with the reason when the long
      would be liquidated;
    - ADA and BTC positions: closing ADA from the BTC page closes only ADA.
  - Each file owns one market and runs serially.
- **Fake feed:** it announces no funding timestamp until a test sets one. The recorded `nextFundingTime` was long
  past, and the engine held it as due for its 60 s grace, so a timestamp set by a test wasn't settled. Bybit always
  announces a future timestamp, so this was a fake-only artefact. `fakeBybit.test` covers it.
- **Anchors (attributes only):**
  - the positions liq, funding and adjust-margin cells;
  - the Closed P&L exit type;
  - the liquidation and cross-margin notices and their dismiss buttons;
  - the leverage preview;
  - every control of the Adjust margin dialog.
- **Findings for the visual gate (cosmetic):**
  - a zero P&L shows `+0.00` (Bybit shows no sign);
  - the leverage preview shows `$1002.20` without the thousands separator;
  - a negative P&L shows as `$-10.12` (from M5b).
- **Calibrated:** cross → isolated is allowed for a healthy position, as on Bybit, and refused only with a reason.
  Row 17.5.6 already said so; the SC text read as if it were always refused.
- **Results:** 67 tests pass on every project locally.

### test: M5d — the feed, charts, engine and a crash restart in the browser; fix: the crosshair clears on every pane (2026-09-29) ✅

**Context:** the test implementation plan's M5, fourth batch. 106 tests pass on every project locally.

- **Feed and UI** (`feed/feedUi.spec`, Spot ETHUSDT, serial):
  - Spot Sell / Buy from `orderbook.1`;
  - the cached quote after a reload;
  - quotes following the active pane in 2h;
  - the pane header price and connection dot (this page's socket cut with `routeWebSocket`, never the feed's global
    `drop` / `stall`);
  - the tab title (▲ / ▼).
- **Charts and panels** (`chart/chart.spec`): the public `/chart` market switch, the mark-price-line toggle
  (remembered, absent on Spot), and maximize / restore.
- **Chart sync** (`chart/chartSync.spec`): crosshair and zoom sync, and history meeting live candles at 60 s steps.
  - It reads the charts through `window.__cdCharts` (`apps/client/src/lib/e2eProbe.ts`): each pane's visible range,
    crosshair time and candle times.
  - 🔐 The probe exists only when the dev server runs with `VITE_E2E=1` (set by the e2e config). In any other build the
    check is false at build time and the code is dropped.
- **Engine** (`engine/*.spec`, one Spot market each):
  - a limit fill and a take-profit while no tab is open;
  - two tabs in sync, the reset included;
  - a session refreshed after 20 minutes on the page clock;
  - Order History (market, filled limit, cancelled limit);
  - a reduce-only half close (`+47.2225 USDT`, in `advanced.spec`).
- **Crash and restart** (`resilience/restart.spec`, project `resilience`, last):
  - `restartableServer.ts` starts a second API server on port 3002 with its own `_restart_test` database, so the main
    server's engine keeps its lease. It is killed with `kill -9` on its whole process tree.
  - A candle 0.49 – 0.72 goes in the gap, and the server restarts with the lease kept (`E2E_KEEP_ENGINE_LEASE=1` in
    `startServer.mjs`).
  - The backfill fills the limit @ 0.5 once and sells the TP @ 0.7 once (rows 13.2.4, 18.1).
  - Calibrated: the engine ignores a candle older than an order (`triggers.ts`, `candle.start < placedAt`), so the gap
    candle goes in the next minute. The fake feed only pushes on a control call, so the spec pushes a changed tick for
    the lease to record.
- **Fix (10.4.5):** after the mouse left a pane, the other panes kept their crosshair and OHLC tooltip. The leave event
  has no `sourceEvent`, and the sync handler skipped every event without one. `MultiChartArea` now clears the
  followers when the crosshair leaves; a programmatic clear fires no event, so nothing echoes. The e2e test failed
  before the fix. Screenshots before and after confirmed it.
- **Findings, not changed:** row 9.6. With the feed gone, Market submit is disabled, but Sell / Buy keep the last
  bid / ask and the spread its number. That is a UI change, so it waits for the visual Q&A gate; a spec asserts the
  finding is still there, so it goes red once fixed (review #196).
- **Re-tiered:** row 15.4.5, stale mark, stays T1. The server stamps each quote on arrival, so a mark is stale only
  when no ticker arrives, and then nothing triggers a check.
- **Anchors (attributes only):** the trade menu and its options, the chart-type menu and the mark-line item, maximize,
  and the Reduce-only / Close-on-trigger boxes.
- **Fixture:** the cookie-notice flag is set on the browser context, so pages opened with `context.newPage()` start
  without the notice too.

### test: M5e — visual baselines, dashboard accessibility, the case-ID coverage gate, 10.4.7; fix: two axe violations (2026-09-29) ✅

**Context:** the test implementation plan's F10, F11 and F12, plus the last ⬜ row of the test plan (10.4.7). No ⬜
row is left in Part B.

- **F12, case-ID coverage:** `scripts/caseCoverage.mjs` (`pnpm case-coverage`), with `node:test` tests
  (`pnpm test:scripts`).
  - It reads `[x.y.z]` tags from every test title, plus older `(x.y.z)` IDs when they are real rows.
  - It is a gate (`--strict`) in CI and the pre-commit hook: a tag citing no row, or a ⬜ row with a test, fails. Its
    first catch was 10.4.7, flipped in the same commit.
- **10.4.7** (`chart/chartSyncToggle.spec`): with time sync off, zoom only the active pane; switching sync on snaps
  the other pane to its range. A pane the user zoomed by hand is left alone by design.
- **F11** (`a11y/dashboard.spec`): axe on Spot and USDT Perpetual with every bottom tab, and on the settings modal.
  - **Fixed:** the Market `tablist` held the leverage chip (it now wraps only its tabs, `display: contents`; the
    screenshot of the row is byte-identical before and after), and the settings close button has a name.
  - **Waiting for the visual Q&A gate** (a separate spec asserts they are still there, so it goes red once fixed; review #196):
    - contrast of the Beta badge, red % changes and two muted settings labels;
    - the drawing toolbar's nested buttons;
    - a scroll region without keyboard access.
- **F10** (`visual/visual.spec`, project `visual`, local only):
  - It captures the order forms, the leverage modal, adjust margin, the summary bar, the BTC / ETH Positions rows
    and a Closed P&L row.
  - macOS and CI Linux render fonts differently, and a baseline changes only through the visual gate, so CI doesn't
    run it (`CI` drops the project).
  - Masked: the username, the close time, and the order form where it overlaps wide rows. The viewport is 1440 × 1400,
    so the order form needs no scrolling.

### fix: the visual gate, second round — no stale quote offline, numbers like Bybit, WCAG AA contrast, toolbar and table keyboard access (2026-09-29) ✅

**Context:** the owner approved the M5d / M5e findings in the visual Q&A gate: 9.6 → `—` while disconnected; a lighter
red and purple (as in 19.16); the toolbar's nested buttons made siblings; keyboard focus on the scrolling tables;
number formats "just like Bybit".

- **9.6:** while the feed is disconnected (or offline), Sell, Buy and the spread show `—` rather than the last quote;
  Market submit stays disabled as before. `TradingPanel.test` and `feedUi.spec` [9.6].
- **Numbers** (`lib/format.ts`, `format.test`):
  - the sign comes first as a plain hyphen, and zero is unsigned: `-$10.12` (was `$-10.12`), `$0.00` / `0.00` (was
    `+0.00`), `+$47.22`;
  - thousands are grouped everywhere: `$5,000.00`, `$1,002.20`, `+2,842.78%`;
  - funding paid now reads `-0.51` (was `−0.51`).
  - Applied to the journal badge, the summary bar, the Positions P&L / % / funding, Closed P&L, the Assets P&L, the
    order form (TP / SL previews, cost, order info), the leverage and adjust-margin previews, the liquidation notice,
    chart trade lines and the tab title.
- **Contrast (WCAG AA 4.5:1):**
  - `red` token #d5455c → #ff6b7c (≥4.7:1 on every panel);
  - `purpleLight` for text on dark: the Beta badge, the active account tab and the Orders / Order History sub-tabs;
  - brighter range buttons (white 45 % → 55 %), footer disclaimer (muted 50 % → 100 %) and footer links (≈40 % → 70 %);
  - settings "Forgotten password?" (white 30 % → 60 %) and the danger heading (red-400 60 % → 100 %).
- **Toolbar:** each submenu caret is now its button's sibling in a `.toolbar-slot`, colored by CSS (`.toolbar-btn.active +
.toolbar-caret`). The toolbar screenshot is byte-identical before and after.
- **Tables:** the account tables' scroll regions are `tabIndex=0` regions with a name, and show an outline on keyboard
  focus only (`.scroll-region:focus-visible`).
- **Tests:**
  - `a11y/dashboard.spec` now blocks on every serious / critical axe rule;
  - the visual baselines were regenerated and made exact (no pixel tolerance): a 1 % tolerance had let the new number
    formats pass unseen;
  - UptimeRobot (the owner's, every 5 min) and the $0 Actions budget are noted in `git.md`.

### feat: phone trading — responsive phones and tablets, a Buy / Sell bar, the order form full screen or as a sheet (2026-09-29) ✅

**Context:** owner, 2026-09-29: "phone trading is go ahead, also make sure UI is responsive in small phones and tablets
… keep logo CP but hide the cryptopapertrade.com wording … be smart in the layout". The layout was delegated. The
rules are in `design.md` "Responsive layout".

- **Phones (below 640 px):**
  - the top bar keeps the CPT logo and the avatar (the wordmark and the username show from `sm`);
  - the layout picker and sync status are hidden (one pane fits);
  - no ticker tape;
  - the account panel is titled "Orders & Account";
  - the footer is compact, keeping the disclaimer and the legal links.
- **Phones and tablets (below 1024 px):**
  - `MobileTradeBar` (Buy / Long, Sell / Short, dark text on the fills) opens the order form on that side;
  - the form is full screen on phones and a 320 px right-hand sheet on tablets (from 768 px);
  - once an order is in, the form closes and the account panel opens on the result;
  - the order form follows a side chosen from outside (`initialSide`), and reports a placed order (`onPlaced`);
  - the Trade toggle in the symbol bar shows from `lg` only.
- **Tests:** Section 20 of the test plan (rows 20.1–20.4).
  - `e2e/tests/mobile/layout.spec`: phones have no sideways scroll, the logo without the wordmark, and Sell opens a
    full-width form; tablets get the sheet beside the chart.
  - The Spot buy and perp long smoke scenarios now also run on both phones (`@mobile`); `runScenario` opens the form
    from the bar.
  - The e2e fixtures pre-dismiss the PWA install banner, which covers the bar on phones.
  - The dialog baselines clip inside the dialog's rounded corners, which show whatever changes behind them.

### feat: M8 — the owner's error digest by email (2026-09-29) ✅

**Context:** the owner asked where M8's alerts go: email the owner's mailbox for now. These alerts are for
the owner, not the users. Outages are covered by UptimeRobot (the owner's, `/health` every 5 min); the prod smoke and
nightly e2e open GitHub issues. What was missing: server errors while the site is up.

- **`lib/errorAlerts.ts`:** a Pino `logMethod` hook on both loggers (the shared one and Fastify's, so the 5xx handler's
  line counts). It counts error and fatal lines by source (`service` / `route`) and message.
- **Delivery:** every 30 minutes, if anything was counted, one digest goes to `ALERT_EMAIL` through Resend
  (`EmailService.sendErrorDigest`, every value HTML-escaped).
- **Bounds:**
  - at most 50 kinds per window (the rest counted together);
  - at most 10 digests a day, since the Resend quota of 100 a day is shared with the users' emails;
  - EmailService's own errors aren't counted, so a failing send can't alert about itself.
- 🔐 **Privacy:** only the source, a sanitised message and a count are kept, never the line's objects (a request,
  a token, the error's details). A line whose message is its error's own `err.message` (Fastify's, a driver's) is
  reported by the error's name and code; numbers, ids and emails are masked (review #201).
- **Nothing dropped silently:** the counts clear only after a successful send; at the daily cap they keep counting
  into the next day's first digest; a failed send keeps them and doesn't use the cap (review #201).
- **When it runs:** only in production, with `ALERT_EMAIL` set and the test hooks off. `ALERT_EMAIL` is optional and
  kept out of the repository (it is public): it is a Fly secret, and `.env.example` documents it.
- **Tests:** `errorAlerts.test` (counting and the levels, no objects kept, the EmailService exclusion, windows, the
  50-kind cap, the daily cap and the next day, a failed send) and `EmailService.test` (the digest escaped, the subject
  count).

### chore: quieter logs — no info lines for health checks; the last F10 baselines; R3 closed (2026-09-29) ✅

- **`/health` logs at `warn` and above only** (Fastify `logLevel` on the route). Fly checks it every 30 s and UptimeRobot
  every 5 minutes: that was about 2,900 info lines an hour, burying the real events in `fly logs`. Any non-2xx
  answer (a 429 from the rate limiter, a degraded reply, a throw) is logged as a warning by the route's `onResponse`
  hook (review #203). Trade-off: a successful check leaves no line, so Fly's checks reaching the app no longer show in
  the log; Fly's machine status and UptimeRobot show that. Checked on a local server: 3 health calls → 0 lines; another route still logs.
- **F10:** the liquidation notice after a real liquidation (LINKUSDT, the visual project runs alone), and both pane
  headers in a 2h layout with the active pane's stripe (the left 220 px; the live price on the right moves by a pixel
  from run to run). The cross-margin notice stays out: it only shows for accounts migrated from before cross margin.
- **R3 (M0) closed:** "History tab" wording → Balance History / Closed P&L, and `TradingPanel.test`'s Stop Sell tests
  now cite row 3.5.4, the Stop Sell mirror (they said 3.5.2). The rest of R3 was already done.

### fix: Q4 — no spread for a crossed book, a letter circle for an icon that fails to load (2026-09-30) ✅

**Context:** the owner answered Q4 on 2026-09-29: "1 — `—`", "2 — letter circle".

- **Crossed or locked book** (bid ≥ ask for a moment): the spread shows `—` until the quote is valid again (row 9.10,
  `TradingPanel.test`).
- **An icon that fails to load:** `CryptoIcon` falls back to the same letter circle it already uses for a coin it has
  no icon for, instead of a broken image (row 5.8, `CryptoIcon.test`). A new symbol gets its own try.

### test: M7 — engine invariants over random action sequences (fast-check) and weekly mutation testing (Stryker) (2026-09-30) ✅

**Context:** the owner approved `fast-check` and Stryker on 2026-09-30 (Q5 had deferred them on 2026-09-29). Both are
dev dependencies of `apps/server` with no install scripts (MIT, Apache-2.0). Stryker's `typed-rest-client` pulled in a
`qs` with three moderate advisories: `pnpm.overrides` pins `qs@<6.16.0` to `^6.16.0`.

- **Properties** (`invariants.prop.test.ts`, rows 18.11–18.13 and 14.2.7): random sequences of engine actions over
  two symbols and both markets, the triggers run on every price move as `TradingService` does. After every engine
  result: what the account holds changes by exactly its records (trade PnL − fees − funding), every fee is its
  maker / taker rate, a refused action changes nothing, nothing goes negative, reduce-only never opens, grows or
  flips a position, a cross account ends ≥ 0; plus liquidation price vs leverage and replay determinism. 200 runs
  with a fixed seed on every PR, 5,000 with a fresh seed weekly. Checked by planting five engine bugs: each is
  caught.
- **Mutation testing** (`stryker.config.json`, `pnpm --filter @crypto-dashboard/server test:mutation`) on
  `src/trading/engine`: first score 69.12%, floor 67%. `cross.ts` (55%), `margin.ts` (57%) and `spot.ts` (59%)
  assert the least.
- **`engine-depth.yml`**, Sundays: both, on `develop`; a failure opens an `engine-depth` issue. Weekly rather than
  nightly for the Actions budget (`git.md`: ~60 minutes a month, reserve now ≈ 160).
- **Finding (Q8):** a liquidation after an Add Margin charges the close-fee reserve but records the bankruptcy price
  as its fill price, so the fee is added margin × 0.055% below qty × price × rate. The money is right; which of the
  two Bybit's `execFee` is needs a testnet check (was Q8; now under Bybit Parity → Open items).

### docs: the test implementation plan retired — every item done; UI reproductions in their own file (2026-09-30) ✅

**Context:** owner, 2026-09-30: "clean up the test implementation plan (remove if all is done)". Audited against the
code, the tests and the catalogue first: every Part B row is ✅ / ➖ / M, milestones M0–M8 are done and M9 is
`docs/HARDENING_PLAN.md`.

- **`docs/UI_REPRODUCTIONS.md`** (new): the per-section manual reproductions, in Part B's stage order, with the
  manual (M) checks; the `pnpm feed` commands corrected to the CLI's syntax (`in=`, `ms=`). The guided tours point
  there.
- **Living conventions** → `.claude/rules/testing.md` ("End-to-end tests and the catalogue": anchors, scenario steps,
  case IDs, keeping the statuses true) and `TRADING_TEST_PLAN.md` A4 / A5 (the `apps/e2e` layout, the test hooks, the
  fake Bybit feed); A8 keeps what the milestones M0–M9 were.
- **Open items moved:** Q8 (the liquidation fee after an Add Margin) → Bybit Parity → Open items above; Q6 was
  answered (client-side expiry, row 13.3.3). The 13 "NEW-…" scenarios never built are A10 "Proposed, not built";
  six more are dropped as already covered.
- **Catalogue:** the A10 items whose rows are ✅ ticked; 4.14–4.16 re-tiered M (checked by ear, no automated test).
- Every reference to the old file (workflows, `dependabot.yml`, scripts, source and test comments, docs) points at
  the new home of what it cited.

### security: the web app sends HSTS and refuses to be framed (2026-09-30) ✅

**Context:** found while writing `docs/HARDENING_PLAN.md` (H0); the owner approved the fix on 2026-09-30.

- **The gap:** `cryptopapertrade.com` (Cloudflare Pages) sent no HSTS and no framing protection. Helmet's headers
  only reach API responses, the page's CSP is a `<meta>` tag (which can't carry `frame-ancestors`), and a comment in
  `index.html` said the opposite. Another site could frame the dashboard (clickjacking); a first visit wasn't forced
  onto HTTPS.
- **The fix:** `apps/client/public/_headers` sends, for every path, `Strict-Transport-Security: max-age=63072000;
includeSubDomains; preload` (all three hosts serve HTTPS and redirect HTTP), `X-Frame-Options: DENY` and
  `Content-Security-Policy: frame-ancestors 'none'` (a header policy with only that directive; the `<meta>` policy
  still sets the rest). Not submitted to the HSTS preload list — that stays a separate decision.
- **Kept true by:** `scripts/securityHeaders.test.mjs` (`pnpm test:scripts`, every PR) and a `@prod` smoke test
  after every deploy and every 8 h.

### chore: the owner's hardening decisions — prod smoke every 8 h, no log sink, thresholds measured first (2026-09-30) ✅

- **Q1 thresholds:** the load / page-load checks (H7–H9) start report-only; numbers are proposed from the first
  measured run and confirmed by the owner before they gate.
- **Q2:** the `heavy-release` label stays the owner's call per release (suggested, never forced).
- **Q3:** no log sink — the M8 error digest covers it; the P5 log-shipping items are closed as not needed.
- **Q4:** `prod-smoke.yml` runs every 8 h instead of 6 h (≈ 60 Actions minutes a month back; UptimeRobot still checks
  `/health` every 5 minutes). `git.md`: planned ≈ 1,770 (recomputed from its rows), reserve ≈ 230 until the hardening checks add their rows.
- **Guided trade:** deferred again (owner, 2026-09-30); its questions wait in `docs/GUIDED_TRADE_MVP.md`.

### docs: smart watcher bot — market sweep, owner decisions, proposed design (2026-09-30) 🔎

**Context:** owner, 2026-09-30: a private, admin-only bot that watches the app's spot coins, detects swing uptrends
from news, market data, world events and sentiment / on-chain data, trades on its own and journals a reason with a
source link. Research only; nothing built.

- **`docs/SMART_WATCHER_BOT.md`** (new): the owner's decisions (auto on paper, owner approval with real money; swing,
  spot only; the 9 coins; free data for the pilot; EU / Bybit EU), the combined success bar, the market sweep, reuse
  vs build, the free data stack, EU / legal, the proposed rules-first design, the risk walls, phases P0–P4, security,
  and the open questions.
- **Sweep result:** no product combines all four factors with Bybit spot execution and a reason per trade; the Python
  frameworks would duplicate our order state; published LLM trading edges vanish after the training cutoff — so the
  AI is a filter, never the trigger, and only live paper results count.
- **Refined (owner's sources, 2026-09-30):** prediction markets (Polymarket, Kalshi; read-only, free) added as
  event-risk context in §6.1: a coin-flip or fast-swinging big event shrinks or blocks new entries, never triggers
  one. TradingView's screener (its terms ban automated use), CoinMarketCap's gainers (small caps outside our 9 coins)
  and altFINS (unaudited signals, paid) were reviewed and left out.
- **Real-money feasibility (§10, 2026-09-30):** conditional GO — no legal blocker for a private spot bot on Bybit EU.
  Gate 0 (owner, no code): a personal API key with an own IP whitelist, Bybit EU support's written OK for API bot
  trading (General Terms §9.2.2 bans "bots… algorithms"), exchange-side spot stops via the API. Bybit EU has no USDT
  (USDC / EUR pairs) and changes its fees on 5 Oct 2026; MiCA market-abuse rules apply to individuals; paper fills are
  optimistic; eight software rules added (§9.1).
- **Revised for Switzerland + KuCoin (2026-09-30):** the owner lives in Switzerland (canton Zurich), so Bybit EU
  (EEA only) and MiCA don't apply. The real-money venue is the owner's verified **global KuCoin** account: USDT pairs
  for all 9 coins, a real order book, stop / OCO / trailing orders, trade-only IP-restricted keys, sub-accounts, and no
  terms clause against bots. Verdict: GO; Gate 0 cleared except **tax** — a bot fails ESTV Circular 36's safe harbour
  (≥ 6-month holding, ≤ 5× volume), so canton Zurich is asked before P4. Owner answers: a separate bot account, the
  walls approved, admin by an env allowlist of user ids (`ADMIN_USER_IDS`), email alerts, USDT quote. No Anthropic API
  key for now (a Claude Max plan doesn't cover a server's calls) — §11.1 lists when to raise it with the owner. Real
  capital: Stage A 100 USDT, Stage B 1,000 USDT, a hard ceiling of 1,000 CHF, a 10% loss acceptable (§11.2).
  Proposed, owner to confirm: shorter result-based stages (a 1–3 day plumbing check, then 10 live trades mirrored
  during the paper pilot) and a halt at −8% so a gap stays within 10%.
- **Next:** the owner refines the document and answers its §11 questions; no implementation until then.
- **Hardening plan:** deferred by the owner (2026-09-30); H0 is done and live, H1–H11 wait.

### feat: `/chart` visitors — trading locked behind "Sign in to trade" (2026-10-02) ✅

**Context:** owner, 2026-10-02: a signed-out visitor on `/chart` could fill the whole order form and open the account
settings, and only learned at the end that trading needs an account ("Not signed in", "Reset failed — your account is
unchanged. Try again.", or nothing at all for a journal note). Goal: "give user good experience and communicate well
that they need to be authorized". Visual Q&A answers: an overlay with one line and one **Sign in to trade** button over
the order form and the Orders & Account panel; after sign-in, the dashboard on the same market; the sync icon hidden
for visitors, with a tooltip for signed-in users; removing the overlay in DevTools must not be a way around it.

- **`SignInLock`** (`components/dashboard/SignInLock.tsx`) wraps both panels in `DashboardPage`. Signed in, it renders
  them untouched. Signed out: the panel is `inert` + `aria-hidden` under a dim overlay ("Paper trading needs a free
  account." + **Sign in to trade**). While the session is restored on boot it dims without a prompt (no flash for a
  returning user). A collapsed account panel gets a one-row version (container query). On phones the order sheet's own
  close sits under the lock, so the lock carries a ✕. On phones the Buy / Sell bar is dimmed and inert too, with no
  prompt of its own (`prompt={false}`): the account panel's one-row "Sign in to trade" sits right above it. The
  overlay is see-through (`bg.page` at 50 %, 1.5 px blur, owner 2026-10-02) so a visitor sees what an account unlocks.
- 🔐 **Layers:** the server is the boundary — every paper route has `app.authenticate` and the paper WS needs an auth
  message; `paperStore.token()` throws before any request. In the browser the panel itself is `inert` (deleting the
  overlay alone leaves it dead) and a `MutationObserver` remounts the lock if the overlay is removed, hidden or
  restyled, or `inert` is stripped. If all of that is bypassed, a submit sends nothing and the form shows "Paper
  trading needs a free account. Sign in to trade" (`NOT_SIGNED_IN` → `SignInToTradeLink`), never a raw error.
- **Return path:** "Sign in to trade" and the top bar's **Sign in** pass the market on screen as `state.from`;
  `RegisterPage` now honours it like `LoginPage`, and the Login ⇄ Register links carry it. 🔐 Both accept only an
  allow-listed market URL (`safeReturnPath`, unchanged).
- **Sync icon:** hidden for visitors (no account to sync); for signed-in users a `data-tooltip` explains it and its
  state. The `data-tooltip` mechanism moved from `LeftToolbar` into `hooks/useDataTooltip.tsx` (placement `right` or
  `bottom-end`), used by both.
- **Tests:** rows 14.1.11–14.1.15. `SignInLock.test` (guest, user, loading, close, three tampering cases),
  `RegisterPage.returnTo.test`, `useDataTooltip.test`, `SymbolBar.test` and `TradingPanel.test` additions;
  `e2e/tests/chart/chart.spec` [14.1.11]–[14.1.13]. Locally the seeded-user e2e cases need ports 3001 / 5173 free (the
  dev CSP allows only `:3001`).
- **Not in this change:** the Account Settings "Fees" row that overflows at narrow widths (left for later).

### feat: indicator panes and TradingView-style legends (2026-10-03) ✅

**Context:** a read-only audit found every sub-pane indicator (Momentum, Percent Change, MACD) — and every instance of
each — sharing one pane and one price scale (`ChartPanel`: `meta.category === 'sub-pane' ? 1 : 0`); settings that
applied only after a reload; legends as floating pills showing one last-bar value; and the MACD zero line drawn as a
full-length series. The owner passed the visual Q&A on 2026-10-03 with decisions A–J, implemented as given.

- **Panes (A):** each shown sub-pane instance gets its own lightweight-charts pane (`chart.addPane(true)`), kept as
  `Map<instanceId, IPaneApi>` — never numeric indices, which shift on removal. Remove or hide → series removed, then
  `chart.removePane(pane.paneIndex())`. Pane order = add order (a re-shown indicator moves back to its slot). Sizes: see
  "Pane sizes" below. Separators drag (`layout.panes.enableResize`, `border.default` / `border.hover`).
- **Zero lines (B):** Momentum, ROC and MACD get a dashed `createPriceLine` at 0 in the new `chart.zeroLine` token
  (the grey the old MACD zero series used). A price line isn't in the autoscale or the crosshair; `zeroSeries` is gone.
- **MACD (C):** the histogram's "grow" colour needs `hist[1] < hist` (TradingView); equal or first bar → "fall".
  `macd-calculation.ts` is pure and unit-tested. Colours unchanged (D).
- **ROC / Typical Price (E–F):** their own `refactor:` commit on this branch, with the `cd-layout` v7 migration (G).
- **Legends (H):** `IndicatorLegends` (CSS Module) replaces `IndicatorWidget(s)`. A row reads `Mom 10 close`,
  `ROC 9 close`, `MACD 12 26 close 9 EMA EMA` (`legendTitle`), then the values in their series' colours — MACD:
  histogram, MACD, signal. Values follow the crosshair (`param.seriesData`), the last bar's off the chart. Settings ⚙,
  hide 👁 and remove ✕ show on hover or focus (always on touch screens), as labelled buttons with the focus ring. Each
  header sits at its pane's top (`pane.getHTMLElement()` + a ResizeObserver: a separator drag fires no chart event);
  overlay rows stack under the OHLC legend. A hidden sub-pane indicator loses its pane and its row waits there,
  dimmed, with its eye to bring it back — the owner's decision after review (2026-10-03). The legacy `position`
  field is dropped. Anchors: `indicator.menu`, `.option`, `.pane-legend`, `.legend`, `.toggle`, `.settings`,
  `.remove`, `toolbar.tool`.
- **Stale settings (I):** shipped first, as `fix:` — every primitive copies its params and reads them at compute time.
- **Guards (J):** drawing tools clamp to and only start in the price pane (`chart.paneSize(0).height`): placement,
  preview, body drag, double-click edit, and the library's own click-to-select (wrapped before `attach`, private API).
  🔐 `MouseEventParams.point` **is pane-relative** in 5.2.0 — checked at runtime (`point.y` 25 with `paneIndex` 1, 25
  px into the MACD pane), so crosshair sync from an indicator pane uses the follower's bar close
  (`followerCrosshairPrice`, `lib/chartSync.ts`). `hooks/useDrawingInteraction.ts` no longer exists (drawings moved to
  `lightweight-charts-drawing` in ChartPanel), so the guards live there.
- **Tests:** rows 10.6.1–10.6.13 (new Section 10.6). Unit: `macd.test`, `legend.test`, `paneLayout.test`,
  `zeroLines.test`, `IndicatorLegends.test`, `ChartPanel.indicatorPanes.test` (a fake chart with a real pane list),
  `chartSync.test`. E2E: `e2e/tests/chart/indicatorPanes.spec` — 2× Momentum → 3 panes, 2× MACD → 5, remove one → 4
  and its legend gone, reload → 4; no drawing from a sub-pane. Run locally on spare ports (E2E_API_PORT=3101,
  E2E_WEB_PORT=5183, E2E_FEED_PORT=4110) with a throwaway config setting `bypassCSP` (the dev server's header CSP
  hard-codes `:3001`), along with the rest of `tests/chart` and `tests/a11y`: all green.
- **Pane sizes (owner, after review, 2026-10-03):** equal indicator panes; the price pane keeps at least half.
  `paneHeights` (`lib/indicators/paneLayout.ts`): each indicator pane aims for 20% of the chart (decision A), at least
  60 px; when that would leave the price pane under half, they shrink and split the other half equally — below 60 px
  when they must (many panes, a 4-chart cell, a phone), which the owner accepted. ChartPanel re-applies the heights
  as stretch factors to every pane on each add, remove, hide or show (before the first layout it waits for a height:
  one-shot ResizeObserver); a separator drag stays until the next one, and a layout switch keeps the ratios.
  Measured at 1440×900 with 2× Momentum, 2× MACD and ROC: price 240 px, each indicator pane 48 px; in the 4-chart
  layout (a ~196 px cell) price 98 px, panes ~20 px. Overlay rows sit over the candles with no background
  (TradingView-style) and move down while the OHLC legend shows.

### fix: a range preset follows interval sync to every pane (10.4.9) (2026-10-03) ✅

**Context:** owner, 2026-10-03: with interval sync on and the same symbol on 3 (or 4) panes, clicking 1D / 5D updated
only some panes; the top-left one often stayed different.

- **Cause:** a range preset sets two things — the preset and its interval. `setPaneInterval` already pushed the
  interval to every pane under interval sync, but `setPaneTimeRangePreset` changed only the active pane. A pane still
  holding an older preset then drew that range at the new interval. Pane 0 (active by default) was the likeliest.
- **Fix (`store/layoutStore.ts`):** `setPaneTimeRangePreset` follows `syncOptions.interval` (presets and the clear to
  null from the interval pickers); turning interval sync on copies the active pane's preset with its interval.
- **Tests:** row 10.4.9 — `layoutStore.test` "range presets with sync.interval" (7 cases across the 3- and 4-pane
  layouts plus sync-off and sync-on-toggle cases; 9 failed before the fix).

### feat: landing page — try the chart first, then the account (2026-10-03) ✅

**Context:** owner, 2026-10-03 (visual Q&A passed): the landing page led with "register" while `/chart` already works
without an account. The page now leads with the live chart and shows what a free account adds, and its feature
claims were checked against the code.

- **Hero (live state):** badge "Live charts · No signup", headline "Live crypto charts." (gradient) / "No signup."
  (white), subline "Open it. Draw on it. Decide later.", primary **Open the Live Chart** → `/chart`, secondary
  **Create Free Account** → `/register`. The pre-launch hero is unchanged except its body loses "register in 20
  seconds".
- **Band under the hero:** `components/landing/AccountUnlocksTerminal` (CSS Module, `font.mono`) replaces the "See it
  before you sign up" banner: "The chart's free. So is the trading desk." over a terminal card listing what an account
  unlocks (orders, exits, perps, spot, history, journal, engine) as a `<dl>`, with **Create free account →** →
  `/register` and "$10,000 virtual balance". Below 640 px each value wraps under its key and the button is full width.
- **Fact fixes (landing):** "6 timeframes" → 10 (`lib/markets.ts` `INTERVALS`); the ticker and preview graphics say
  USDT pairs with round, illustrative numbers; the preview's "Try It Now" → `/register` and its "log in to see live
  charts" caption are gone; `CtaSection` (live) is now "Ready to trade? Create your free account" / **Create Free
  Account** instead of "Start trading in 20 seconds".
- **Fact fixes (`/features`):** 10 timeframes; the five real layouts (`ChartLayoutPicker` `LAYOUT_ORDER`: single, 2
  columns, 2 rows, 3 columns, 2×2 — no "1+3"); pairs DOT → BNB (`ALLOWED_SYMBOLS`); leverage set per symbol, USDT
  Perpetual only, up to 10× (`leverageFor` in `paperStore`, `MAX_LEVERAGE`); journal = text notes; order history =
  filled, cancelled, rejected (`PaperOrderStatus`). Removed as unverified: "Sub-100ms latency", "Market Overview",
  "OHLCV History … backtesting". Kept: "Offline Support" — the Workbox service worker precaches the app's assets
  (`vite.config.ts` `VitePWA` `workbox.globPatterns` / `navigateFallback`).
- **SEO:** landing title "Free Live Crypto Charts & Paper Trading" (Bybit only as "live market data from Bybit" in the
  description); `/chart` description: live charts, indicators and drawing tools with no signup, trading with a free
  account.
- **Anchors:** `landing.hero.chart`, `landing.hero.register`, `landing.unlocks.register`.
- **Tests:** `AccountUnlocksTerminal.test` (every row, decorative ✓ hidden, `/register` link), `LandingPage.test` (hero
  links in the live state, the band, the removed claims, the pre-launch hero), `FeaturesPage.test` (each fact fix),
  `CtaSection.test` updated for the new copy.
- **Owner's follow-up decisions (2026-10-03):** the live headline steps down to `lg:text-5xl` so "Live crypto charts."
  stays on one line in the 480 px desktop column (461 px wide at 48 px, 576 px at 60 px; pre-launch keeps
  `lg:text-7xl`); the account-unlocks band shows only when live (no sign-up offer beside "Launching soon"); the
  CtaSection live copy "Ready to trade? Create your free account" approved; the Paper Trading picture's 40 px shift
  right now starts at `md`, which ends a 24 px sideways scroll on phones (375 px) that predates this change.

### feat: drawing tools on a fork of lightweight-charts-drawing 0.4.0 (2026-10-04) ✅

**Context:** owner, 2026-10-04: the drawing tools need fixes inside the library, so it is forked into the repo, based on
upstream's TradingView-faithful rewrite (0.4.0), not the 0.1.1 the app used. The fork stays here only: no issues or PRs
upstream. Phase A of the drawing-tools plan (`.claude/skills/drawing-tools` has the roadmap).

- **Fork:** `deepentropy/lightweight-charts-drawing` tag `v0.4.0` (commit `6bebe05`, 2026-10-02) →
  `apps/client/src/vendor/lightweight-charts-drawing/` with its MIT `LICENSE`, an attribution header and a `README.md`
  (source, local changes). An alias keeps `from 'lightweight-charts-drawing'`; the npm dependency is gone; `fancy-canvas`
  2.1.0 is a type-only devDependency. Upstream's peer is lightweight-charts `^5.0.0` (built on 5.2.1; we run 5.2.0).
- **What the library now does for us (TradingView behaviour):** placement with a live preview, then back to the cursor
  with the new drawing selected; hover with anchors; selection and Ctrl multi-select; anchor and body drags that hold the
  chart still; magnet and Shift rules; Delete (locked drawings skipped) and Escape; price / time axis labels; 86 tools
  with TradingView defaults. Removed as redundant: our click-to-place handlers, the `__preview__` drawing, the time
  extrapolation, the body drag, our Delete handler, the click guard and the autoscale opt-out (the library ignores
  presses outside the price pane and its primitive has no `autoscaleInfo`).
- **Menu:** ids are the library's kinds, the renamed ones with TradingView names (Pitchfork, Trend-Based Fib Extension,
  Fib Speed Resistance Fan / Arcs, Trend-Based Fib Time, Date and Price Range; Forecast, Bars Pattern and Projection
  keep their labels); Anchored Text is gone (TradingView retired it).
- **Storage:** `cd-drawings-v2-<SYMBOL>` (0.4 JSON), cap 200 on load and save, schema-checked, storage errors caught. The
  0.1 key `cd-drawings-<SYMBOL>` is converted once (`lib/drawingMigration.ts`) and left in place for a rollback; arc,
  curves, bars pattern, projection, Gann square fixed, arrow marker, disjoint channel and table don't convert.
- **Fixed with the switch (drawing plan, Phase B):** edited text is saved; drawings survive an interval change and
  off-bar times; the preview can't be saved; the Eraser removes the drawing clicked (`lib/drawingTools.ts`); the text
  editor's Cancel discards (`DrawingTextEditor.tsx`); an anchor drag no longer pans; no placement on the axes; Delete
  only in the pane last clicked; no zero-length drawing from a double-click (a fork change, in its README).
- **Still open:** two panes on one symbol overwrite each other's saves; anchor drags aren't clamped to the price pane;
  right-click during a drag; listener / manager-ref cleanup in DashboardPage; the old `cd-drawings` key; Table cell
  editing.
- **Look:** the drawings now use the library's TradingView defaults and labels (e.g. Fib levels and fills, position
  zones, axis pills, Geist text); converted 0.1 drawings keep their colour and width. Any further visual change waits
  for the owner's visual Q&A (Phase C).
- **Tests:** `drawingLibrary.test` (the fork on a fake chart), `drawingManager.test`, `drawingMigration.test`,
  `drawingTools.test`, `DrawingTextEditor.test`; e2e `chart/drawingTools.spec` `[10.7.2]` and `[10.6.5]`.
  TRADING_TEST_PLAN section 10.7.

### fix: drawing tools — the owner's visual Q&A follow-ups (2026-10-04) ✅

**Context:** owner, 2026-10-04 (visual Q&A on the 0.4 screenshots): new drawings take the library's TradingView
defaults (converted 0.1 drawings keep their colours); positions keep 0.4's behaviour; Fib levels keep our pill labels.

- **Fib pill labels** (fork change, `setFibLabelMode('pill')` set in ChartPanel): `61.8% · price`, white on the level
  colour at the level's right end, for the retracement and the trend-based extension; TradingView's ordering, level
  colours and fills stay.
- **Converted positions** keep 0.1's 200 px box width (the converter gets the pane's bar length and default spacing).
  The converted parallel channel was checked: both edges and the middle line are there; 0.4 draws the band with
  vertical ends.
- **One drawing set per symbol** across panes (`attachDrawings`): a drawing in pane B no longer erases pane A's, and
  both panes show both.
- **Drags stay in the price pane** (fork change): anchors and bodies stop at its edges.
- **Cleanup:** a pane's `tool` / `selection` listeners and its manager ref go with its chart (`connectPaneManager`).
- **Text editor** on a CSS Module with tokens (bg.modal, bg.panel, color.purple, …).
- **Tests:** `drawingFibLabels.test` [10.7.10], `drawingManager.test` [10.7.11], `drawingLibrary.test` [10.7.7],
  `drawingMigration.test` (box width), `drawingTools.test` (connectPaneManager).

### feat: drawing tools — "Stay in drawing mode" (2026-10-04) ✅

**Context:** plan Phase D. Owner visual Q&A, 2026-10-04: the button sits above Remove All, TradingView style (pencil
with a small lock, the active purple state when on, tooltip "Stay in drawing mode: on"), and the switch is remembered.

- **LeftToolbar** `stay-mode` button (`aria-pressed`), a switch: it never arms or disarms a tool.
- **`lib/drawingTools.ts`:** `applyStayInDrawingMode` sets the library's `setStayInDrawingMode` on every pane and saves
  `cd-drawing-stay-mode` (`'1'`/`'0'`; blocked storage reads as off); `connectPaneManager` gives a pane mounted later
  the current switch. On, a placed drawing leaves its tool armed and unselected; Esc or the cursor ends it.
- **Tests:** `drawingTools.test` and `LeftToolbar.test` [10.7.12]; UI_REPRODUCTIONS 10.7 step 9.

### feat: drawing tools like TradingView — round 2 (2026-10-04) ✅

**Context:** the owner's goal, 2026-10-04: a TradingView user should use our drawing tools with almost no learning
curve. Plan phases B–G in one PR (owner: "finish phases a-g in one big PR"). Visual Q&A answers: TradingView layouts
for the floating toolbar, the Remove dropdown (with a confirm), the magnet (Weak / Strong), the right-click menu,
shortcuts in menus and tooltips; flyout headers readable, a full-height caret, tooltips after 400 ms, TradingView's
group order, the last tool per group remembered.

- **Toolbar:** Forecast & Measure before Shapes, Gann as Box, Square Fixed, Square, Fan; magnet, Stay in drawing mode
  and Remove at the bottom; menus keyboard-accessible (`DrawingMenu`); the cursor menu's Eraser now erases (it only
  changed the pointer before).
- **Undo / redo, clone, copy / paste, shortcuts:** `drawingHistory`, `drawingClipboard`, `drawingShortcuts`, wired in
  `useDrawingSession` (the drawing state moved out of DashboardPage).
- **Selection:** floating toolbar, right-click menu, settings dialog, table cell editor (`components/drawing/`).
- **Fork changes:** `busy()`, `insertCopies()`, `tableCells` exported (README).
- **Phase B leftovers:** the pre-July `cd-drawings` store removed once; a right-click mid-drag does nothing.
- **Tests:** TRADING_TEST_PLAN 10.7.12–10.7.22; UI_REPRODUCTIONS 10.7 steps 9–17.
- **Later (not in this PR):** touch editing, patterns / Elliott / icons, drawings in indicator panes, templates,
  hide / lock all, per-interval visibility.

### feat: drawing toolbar at TradingView's sizes (2026-10-04) ✅

**Context:** owner, 2026-10-04, from a TradingView screenshot; visual Q&A answers "Exact TradingView" and "the arrow on hover, outside".

- **Sizes** (measured from the screenshot at 2×):
  - the bar is 52 px wide (was 44);
  - buttons are 34 × 34 px with 6 px corners (were 40 × 40), 38 px apart (4 px gaps);
  - icons are 22 px with 1 px strokes;
  - dividers are 34 px.
- **Arrow:** each group's menu arrow sits in the 9 px gutter right of the button. It shows while the button is hovered, the arrow has keyboard focus, or the menu is open. On touch screens (no hover) it stays visible. Right-click still opens the menu.
- **Files:** `index.css` (`.toolbar-btn`, `.toolbar-caret`, `.toolbar-divider`), `LeftToolbar.tsx` (`w-13`, icon sizes), DashboardPage (the toolbar's open width).

### fix: Fly parity jobs wait for their machine by polling (2026-10-04) ✅

**Context:** "Feed parity and spec drift" failed every night from at least 2026-09-30. Each time, the job reported "machine did not reach stopped within 15m0s" one minute after starting the feed check.

`flyctl machine wait --wait-timeout 15m` gives up after about 60 s, whatever the timeout. The job then read the logs of a check that was still running (it takes about 5 minutes), found no "exited normally", and failed. The spec-drift check passed only because it takes about 2 s.

- **`feed-parity.yml`:** `wait_stopped` polls the machine's state every 15 s. The deadline is 15 minutes; when it passes, the job reports "did not stop within 15 minutes".
- **`parity.yml`:** the same loop, with a 12-minute deadline. It passed only while its run fit inside the one minute.
- **Schedule:** every other day instead of nightly (owner, 2026-10-04: no extra cost). A full run takes about 8 Actions minutes, so nightly would have been about 240 a month against the ~120 budgeted. Spec drift runs weekly, on the Sunday or Monday run.
- **Fly cost:** unchanged, at a few cents a month. The machine runs about 6 minutes every other day.

### feat: "Create limit order…" and the settings of the Long / Short Position tools (2026-10-04) ✅

**Context:** TradingView parity — TradingView's right-click on a Long or Short Position drawing offers "Create limit
order…", which opens its order panel filled in from the drawing. Only those two tools have it (TradingView's own
announcement); its "+" on the price scale and the chart's Trade menu belong to no drawing and are out of scope. Owner
answers 2026-10-04: the position tools only; prefill the form, never place directly; the drawing's own qty; the item in
its own group in the middle of the menu.

- **Menu** (`DrawingControls`): "Create limit order…" after Copy, between separators, only for one selected Long /
  Short Position (`capabilitiesOf(kind).limitOrder`).
- **The order** (`lib/positionOrder.ts`, fork exports `positionLevels` / `positionQty`): long → Buy, short → Sell; the
  entry is the limit price, the target the TP, the stop the SL, all on the tick; the qty is the tool's (risk ÷ stop
  distance, capped by its leverage), in coins, floored to the step. The market is the pane's (drawings are per symbol).
- **The form** (`orderPrefillStore` gains `type: 'limit'`, `price`, `takeProfit`, `stopLoss`): TradingPanel opens on
  Limit with all of it, set without the side / tab handlers that clear a typed price; DashboardPage opens the form at
  every width for a limit request. A position in another pane activates that pane first; the old form leaves the
  request to the new one. Nothing is placed until Buy / Sell, and the form's checks still apply.
- **Position settings** (same PR, owner 2026-10-04: "both work in same PR", TradingView's Inputs and Style tabs, no
  Visibility or Template): Settings… on a position opens on **Inputs** (`PositionSettings`): account size (USDT),
  risk in % or USDT (switching converts it), entry price, leverage, profit and stop level as ticks or a price (linked;
  `levelFromPrice` keeps a level a tick on its side), qty precision. Left out: the account currency (always USDT) and
  lot size (a USDT contract is one coin). **Style** adds stop / target colours with opacity, text colour and size,
  and Info: the stats, compact mode, always show stats. No Coordinates tab: the entry is in Inputs. Ticks count the
  chart's price step (the candles keep lightweight-charts' 0.01), the same as the drawing's own labels.
- **Defaults** (`lib/positionDefaults.ts`, `setDefaultStyleOverride` in ChartPanel): a new position takes the paper
  balance as its account, the symbol's leverage (Spot 1×) and the qty step's decimals, not TradingView's stock
  1000 / 10000× / whole units, so its Qty — and the order "Create limit order…" fills in — fits the account. Risk
  stays TradingView's 25 %.
- **Found in the browser check and fixed here:**
  - **Phone Limit / Stop price field:** the order form's scrolling column squeezed the price box (`overflow-hidden`,
    for its open animation) to nothing on a phone, leaving the field under the Amount row — the order still used the
    price, unseen. `shrink-0` on it (TradingPanel); e2e [20.5].
  - **Touch path:** a phone has no right-click, and a long-press opens no menu (touch editing is still "later"), so
    "Create limit order…" is also in the floating toolbar's More menu on a position.
  - **The candles' price step:** ChartPanel never set the series' `priceFormat`, so every symbol showed 2 decimals
    (DOGE at 0.18) and the drawings counted ticks of 0.01 (953,256 "ticks" on a BTC position). The candles now take
    the symbol's tick and its decimals for the pane's market (`lib/priceFormat.ts`, the SDK's tick table): BTCUSDT
    1 decimal, DOGEUSDT 5. The price axis, the drawing labels and the position Inputs' ticks follow. [10.3.4]
- **Tests:** TRADING_TEST_PLAN 10.3.4, 10.7.23–10.7.26, 20.5; UI_REPRODUCTIONS 10.7 steps 18–19.

### feat: admin retention metrics — weekly signup cohorts from the tables we already keep (2026-10-11) ✅

**Context:** `reports/` (education + business strategy) found that most users leave within days and that the app
has no product analytics, so nothing says whether activation, week-1 return or the first-order funnel is the leak.
Owner answers 2026-10-11: start with the cheapest option (numbers from existing tables, no schema change, no
privacy change), read on an admin page. A daily activity record and funnel events come later, with the guided
trade.

- **Endpoint** `GET /api/admin/metrics/retention` (`routes/admin`, `services/RetentionMetrics.ts`): admin only
  (`lib/requireAdmin.ts` — the same `config.adminEmail` check the newsletter list used, now one hook; the
  newsletter route uses it too, same order: JWT, then 403). Aggregates only — no id, e-mail or username leaves the
  server. Typed Prisma only, every query bounded by the 12-week window and a row cap (`truncated` flag when it
  bites), one cached report for 10 minutes.
- **What it counts:** weekly signup cohorts (Monday 00:00 UTC): signups, verified, **activated** (a user-placed
  order within 7 days — `createType` null and `orderType` MARKET / LIMIT / STOP, so engine TP / SL legs and
  liquidations don't count), median hours to the first order, **return** in weeks 1 / 2 / 4 (activity on a later
  UTC day: a user-placed order, a user-written note, or a reset), reset users, and the share of first orders with a
  stop-loss. A rate is `count / eligible`: a user counts in the denominator only once the window has fully passed.
  The admin and `cpt_qa_test` accounts are left out (e2e runs on its own database).
- **Blind spots, written on the page:** a user who only watches charts leaves no row; visitors who never register;
  no tour data; only the last reset is stored.
- **Client:** `/admin/metrics` (`AdminMetricsPage`, CSS Module on tokens): a four-figure strip and the cohort
  table, "count / eligible" with the percentage beneath (owner's visual Q&A 2026-10-11); a "Metrics" entry in the
  user menu next to Admin, visible to the admin only. Gated like the newsletter page: the server's 403 is the real
  check, the client redirect only hides it. Not in `robots.txt` (listing it would advertise the path); `noIndex`.
- **SDK:** `adminApi.getRetentionMetrics`, `RetentionMetricsResponse` / `RetentionCohort` / `MetricsRate`;
  contract fixture added.
- **Tests:** `retentionMetrics.test.ts` (week boundaries, activation window, return windows, engine rows,
  truncation, no identifiers), `adminMetrics.test.ts` (401 / 403 / 200, exclusions, cache), newsletter 403,
  `AdminMetricsPage.test.tsx`; contract case.
- **Next:** a once-a-day `UserActivity` row so watchers count (migration + privacy-policy line), then an
  allowlisted event table for the tour funnel; then the opt-in "order filled while you were away" e-mail.

### feat: activity days — a daily sign-in record so the retention report sees people who only watch charts (2026-10-11) ✅

**Context:** unit U4 of the retention plan. The metrics page (above) could only see a user who placed an order,
wrote a note or reset — a visitor who just looks at charts left no row. Owner answers 2026-10-11: count a sign-in or
session restore; keep 180 days; the privacy policy is updated and the change is treated as **material**, so
registered users are to be told by e-mail (not sent from code; see below).

- **Table** `UserActivity` (migration `20261011140000_user_activity_days`): `userId` + UTC `day` (`@db.Date`),
  primary key `(userId, day)`, `@@index([day])`, `onDelete: Cascade` — one row per user per day, no time, IP or
  device.
- **Write** (`services/UserActivity.ts`): `trackActivity(app, userId)` on `POST /login` (after a successful
  password check) and `POST /refresh` (after the new token is issued) — the app's boot probe plus each token
  renewal. One `createMany({ skipDuplicates })` (`ON CONFLICT DO NOTHING`), fire-and-forget; a failure is logged
  with `{ err }` and never fails the login or refresh. No signed-out visitor, no 401, no failed login records a day.
- **Purge:** a third pass in the existing daily job (`index.ts`, its own try) deletes `day < today − 180`. Account
  deletion cascades.
- **Report:** the retention report counts activity days as activity and returns `activityTrackedSince` (the oldest
  recorded day): cohorts older than that under-count return, and the page says so with the date. The previous
  "can't see people who only watch charts" blind spot is closed from that date on.
- **Privacy policy** v1.2 → **1.3** (October 11, 2026): "Activity days" row in §3, a bullet in §6 and §7, and
  legitimate interest (Art. 6(1)(f), right to object in §11) named in §5.
- **Not done here:** the notice e-mail to registered users (§13 says material changes are e-mailed). Nothing in the
  code sends it; it is a separate, deliberate step. **Do not release this unit until the owner has sent the notice**
  (or decided the change is non-material), because the policy page and the recording go live together.
- **Tests:** `userActivity.test.ts` (UTC day, idempotent insert, never throws, purge cutoff), auth `login` /
  `refresh` (records, not on failure, not for a signed-out probe, a failing write doesn't fail the login),
  `adminMetrics` mock, the page note; `userActivity.int.test.ts` on Postgres (one row per day, the purge keeps the
  boundary day, cascade on user delete, the report reads sign-in days, `activityTrackedSince`).

### feat: guided tours — the overlay, a primer and a first trade in three short chapters (2026-10-11) ✅

**Context:** unit U5 of the retention plan; docs/GUIDED_TRADE_MVP.md reshaped (concepts before buttons, dollars not
coins, no leverage in the first session, at most five steps a tour — completion falls fast past five). Owner's
visual Q&A 2026-10-11: ring + bubble on the real control with the page left undimmed, a bubble of "Step n of N",
text, "You should see", Back / Skip, and `bg.tooltip` on a new `zIndex.tour` (250).

- **Tours** (`guide/tours.ts`, pure data): `primer` ("What you're looking at": price, pair, a bar, the practice
  balance, hand-off), `buy-first-coin` (spot: Buy vs Sell price, Market, USDT, type 100, place the order) and
  `sell-and-review` (Assets → Sell → place it → the fee debrief → one check question: "price rose 0.05% — in profit
  after fees?"). Steps that repeat a scenario action reuse the shared builders in `guide/steps.ts` (`chooseType`,
  `submit`, `openTab`), so the form's controls read the same in a test, the manual steps and a bubble.
- **Overlay** (`guide/GuideOverlay.tsx`, `bubblePlacement.ts`, `tourStore.ts`): follows the control every frame
  (the form animates open); a `click` step moves on when the learner clicks the control, a `type` step enables Next
  once the field has a value, a reading step has Next, and the submit steps wait for the form's own signal — the
  amount field emptied — so a refused order does not move the tour on. A control that is not on screen gets a
  line saying what to open, never a state change. Esc / ✕ / Skip close it; it changes nothing in the app.
- **Anchors:** `symbolbar.price` (new, on the live price readout) and `tour.*` for the bubble. `zIndex.tour` added.
- **Tests:** `bubblePlacement`, `tours` (≤ 5 steps, registered anchors, numbering, chaining), `tourStore`,
  `GuideOverlay` (rendering, Next / Back, missing control, click and type rules, refused vs accepted order, quiz,
  hand-off, cleanup).
- **Wiring:** the card, the Learn menu and saving progress are U6; nothing starts a tour until then.

### feat: tours are reachable — the welcome card, the Learn panel and progress saved on the account (2026-10-11) ✅

**Context:** unit U6. Owner's answers 2026-10-11: a small card bottom-left of the chart, a "Learn" entry in the user
menu opening a side panel, progress on the account (server), desktop first, tours re-runnable on any account.

- **Server:** table `LearningProgress` (migration `20261011150000_learning_progress`, key `(userId, itemId)`,
  cascade on user delete); `GET /api/learn/progress` and `PUT /api/learn/progress/:itemId` (`routes/learn`).
  🔐 The item id is an allowlist (`LEARN_ITEM_IDS`, three tours + `welcome-card`), so a user holds at most four rows;
  body `{ status: completed | dismissed }`; `completed` is never downgraded (a dismissal only creates the row). The
  allowlist is duplicated in `constants.ts` because the built server can't import the SDK's TypeScript at runtime;
  `learn.test.ts` checks the two lists are equal.
- **SDK:** `learnApi`, `LearnItemId`, `LearnStatus`, `LearnProgressResponse`; contract fixtures.
- **Client:** `useTourProgress` reads the account's progress once signed in and writes each new finish / dismissal
  (a failed write is dropped: progress then lives only in the session); `LearnCard` (offered once, waits for the
  progress so it never flashes, gone once dismissed or the primer is finished, "larger screen" on phones, no Start
  there); `LearnPanel` (tick + Start / Repeat per tour, disabled below lg); a "Learn" entry in the user menu.
- **Anchors:** `nav.learn`, `learn.card*`, `learn.panel*`, `learn.tour*`.
- **Privacy policy 1.3:** a "Learning progress" row in §3 (with the activity-days row of U4).
- **Tests:** `learn.test.ts` (auth, allowlist, never downgraded, strips extra fields), contract, Postgres
  `learningProgress.int.test.ts`; client `useTourProgress`, `LearnCard`, `LearnPanel`.

### feat: tour funnel — where people stop in the guided tours, from an allowlisted event table (2026-10-11) ✅

**Context:** unit U7 (option C of the analytics plan). The tours exist to get people to a first trade; this says which
step loses them, without recording anything the learner typed.

- **Table** `LearningEvent` (migration `20261011160000_learning_events`): `userId`, `name`, `itemId` (the tour),
  optional `stepId`, `at`; cascade on user delete; indexed by user and by time.
- **Write** `POST /api/learn/events` (`routes/learn`, `services/LearningEvents.ts`): 🔐 an allowlist — name ∈
  `tour_started | tour_step | tour_completed | tour_closed`, tour ∈ the three tours (never the welcome card), step
  matching `<tour>.<n>` and belonging to the tour it names; 204 once accepted; **at most 500 rows a user**
  — a `tour_step` already recorded for that tour and step is not stored again, and past the cap the oldest rows
  are pruned (never the new event), in a transaction that first locks the user row so it holds under parallel
  requests; 120 / min rate limit; fire-and-forget on the client.
- **Client** (`guide/useTourProgress.ts`): from the tour store — a start with its first step, each step moved to
  (Back included), a finish, a close on the step it was on. The server's own progress answer is not reported.
- **Report:** `tourFunnel` on the retention response: per tour the people who started and finished it, and per step
  the people who saw it and those who left on it (a person whose last event in the tour was a close). People, never
  events. Over the 180-day period, the admin and QA accounts left out. Shown as a "Guided tours" table on
  `/admin/metrics`.
- **Retention:** the daily job also purges events older than 180 days. **Privacy policy 1.3:** a "Learning events"
  row in §3, §5 and §7 updated.
- **Tests:** route (allowlist, tour-owns-the-step, cap, 401), funnel builder (people not events, last-event close,
  numeric step order), client event emission, page table; Postgres: cap, purge boundary, cascade, report.

### feat: opt-in "your order filled while you were away" e-mail (2026-10-11) ✅

**Context:** unit U8. The strategy report's natural comeback hook for a 24/7 engine; owner's answer 2026-10-11:
opt-in, about the user's own order only, one-click unsubscribe. Consent, not legitimate interest (privacy policy
§5).

- **Opt-in** (`User.fillEmailOptIn`, `fillEmailOptInAt`, migration `20261011170000_fill_email_opt_in`): off by
  default; turning it on records when (the proof of consent) and needs a verified address (403 otherwise).
  `GET` / `PUT /api/notifications` (`routes/notifications`). In the app: a toggle in Settings → Notifications, and
  a one-time card (`FillEmailOffer`, same card as the welcome card, never at the same time) once the account has a
  resting order — answered either way it is retired (`fill-email-offer` in `LEARN_ITEM_IDS`).
- **Send** (`services/FillNotifier.ts`, wired in `plugins/trading.ts`): listens to the committed deltas the sockets
  get; only a resting limit / stop order that left the pending list filled (never a market order, an exit leg or a
  liquidation) and only when the user has no open private socket (`PaperEventBus.hasListeners`) — they would have
  seen it. Opted in, verified, not deleting the account. 🔐 At most 20 e-mails per user per UTC day (a bounded
  counter map). `EmailService.sendOrderFilledEmail` escapes every field and states only the order.
- **Unsubscribe:** every e-mail carries `/notifications/unsubscribe?token=…`. 🔐 The token is `<userId>.<HMAC>`
  (`lib/unsubscribeToken.ts`), **not a JWT**: it shares the signing secret, and a JWT-shaped token would pass
  `app.authenticate` as an access token. It can only switch that user's e-mail off; `POST /api/notifications/
unsubscribe` answers the same for any account state (`updateMany`), a forged token is a 400.
- **Known gap:** "Export My Data" is built in the browser and does not include activity days, learning events or
  tour progress (available on request, privacy policy §11) — a server-side export is the follow-up.
- **Privacy policy 1.3:** a row in §3, a consent bullet in §5, the transactional-e-mail bullet in §6.
- **Tests:** token (round trip, tampering, not JWT-shaped), routes (verified requirement, consent time, forged
  token), notifier (which fills count, presence, opt-in / verified / deleting, daily cap, never throws into the
  bus), event bus presence, contract; client offer / page / (Settings toggle); Postgres: defaults, consent time,
  unsubscribe of a deleted account.

### feat: habit badges and the learning streak in the Learn panel (2026-10-11) ✅

**Context:** unit U9, the last of the retention plan. Owner's answer 2026-10-11: inside the Learn panel only — no
trading streak, no confetti, no sound, nothing on the trading screen. The education report's rule: reward careful
habits, never profits or how often someone trades.

- **Badges** (`services/Habits.ts`, `GET /api/learn/habits`): `first-stop-loss` and `ten-stop-losses` (user-placed
  orders that carried a stop-loss — never an engine exit leg, a liquidation or another user's), `journal-week`
  (notes on seven different days, not seven notes), `first-tour` and `all-tours`. All counted from rows the app
  already keeps; nothing new is stored. A test pins that no badge id names profit, winning or trading often.
- **Streak:** a _learning day_ is a day the account moved through a guided-tour step or wrote a journal note
  (placing a trade is never one). The streak is the run of consecutive days ending today or yesterday, so it
  survives until midnight.
- **Panel:** "Your habits" under the tours — the streak line, then each badge with a tick or `n / target`, and a
  line saying habits are never about profit or how often you trade. Read when the panel opens and again after a
  tour is finished; a failed read says so and leaves the tours usable (`guide/habits.ts` holds the wording).
- **Privacy policy 1.3:** a §6 line (the numbers are counted from existing data).
- **Tests:** pure `computeHabits` / `streakEndingAt`, route (401, own rows only), SDK contract, wording guard,
  panel rendering and failure; Postgres: stop-loss counting, notes vs automatic lines, tour events and progress.

### fix: the welcome card no longer sits over the phone order form (2026-10-12) ✅

Found by the release PR's E2E full set (`[20.5]`, mobile-safari, both tries): the welcome / e-mail-offer card was
`z-index: 100`, above the phone and tablet order-form sheet (`z-30`), so on a short phone screen (iPhone, ~390 × 664)
its text covered the Limit / Stop price field. Now `z-index: 20`: above the chart, below the sheet. Verified in a
browser at 390 × 664 — before: the hit element at the field's centre is the card's paragraph; after: the field.
The existing `[20.5]` is the regression test (a fresh seeded account shows the card).

### fix: the order-fill e-mail's consent time is kept when the same yes is sent again (2026-10-12) ✅

Review of the release PR: `PUT /api/notifications` ran an unconditional update, so a repeated `{ fillEmail: true }`
(a double click, a retry) overwrote `fillEmailOptInAt`, the proof of consent. It is now an `updateMany` with the
current state in the `where` — only a change matches, so a repeat is a no-op and the first time stays; it is also
race-safe. Tests: route (the `where` carries the opposite state), Postgres (a repeated yes leaves the time).

### fix: the welcome / e-mail-offer card lets the pointer through to the chart (2026-10-12) ✅

Release PR E2E (`[10.4.6]`, chromium, both tries): the card floats over the bottom-left of the chart area and, in a
two-pane layout at 1280 × 720, sat on the centre of pane 0 — the wheel went to the card, not the chart. A card that
blocks charting until it is dismissed is a defect, not only a test problem. `pointer-events: none` on the card, `auto`
on its buttons: the card looks as approved and only its buttons take the pointer. Verified in a browser at 1280 × 720:
over the card's text the element under the pointer is the chart canvas; Start / Not now / ✕ still work.

### fix: the admin check reads the account, and the fill e-mail's daily slot is charged only for a send that happened (2026-10-12) ✅

Review of the release PR.

- **`requireAdmin`** no longer trusts the token's `email` claim alone: the claim is compared with the configured
  address the way registration stores addresses (trimmed, lower-cased), and a claim that matches is then checked
  against the account — read by `userId`, it must have that address _now_ and a verified one. A claim that is not
  the admin address never reaches the database. A stale claim (the address changed since the token was signed) or an
  unverified registration of the admin address (verification is not needed to obtain a token) no longer passes.
  Used by `/api/admin/*` and the newsletter list. The client's "hide the admin menu" check compares the same way
  (`lib/adminEmail.ts`); the server stays the real check.
- **`FillNotifier`** takes the daily slot before the send (so parallel events can't both pass the cap) and gives it
  back if the send throws; a failed send (a mail-provider outage) is caught and logged per order, so it neither
  costs a slot nor drops the other fills of that change.

Follow-up on the same review (FillNotifier): the refund of a failed send is day-aware — `reserve` returns the UTC
day it took the slot on and `refund` only gives it back if that is still today (a send that began before midnight
and failed after it must not touch the new day's counter) — and a user whose sends fail five times in a UTC day
is not tried again until the next day, so a provider outage can't make every fill retry it all day.

Follow-up (review of the admin check): `requireAdmin` also refuses an admin account that has asked to be deleted,
and the retention report excludes the admin the way the check matches it — trimmed and case-insensitive — in both
queries (users, and the funnel's events), so a differently-cased `ADMIN_EMAIL` no longer counts the admin in.

### docs: Bybit testnet parity — a known gap since 2026-10-10 (issue #219) ✅

The nightly testnet parity job (`parity.yml`) passed on 2026-10-09 and has failed on 2026-10-10, -11 and -12, with the
**same engine commit** (`fb12e16`, then `11be569`): the engine did not change, Bybit's testnet data did. It is not
caused by the 2026-10-11/12 release (activity days, tours, e-mail, habits touch no engine code). The step log of
2026-10-12 (`parity-log`) shows four of five steps differing in fields that depend on testnet market data:

- **`avgPrice` / `avgEntryPrice`:** Bybit 83003.95, paper 83004 — the testnet filled a market order at a price off the
  0.1 grid the paper ask snapshot is on, i.e. a thin, finer-grained testnet book at fill time.
- **`positionValue`:** Bybit 166.02938, paper 166.008 — 0.002 BTC × mark 83014.7 vs × entry 83004 (a mark-vs-entry
  basis; passed before, so it follows a testnet mark moving away from the fill).
- **`liqPrice`:** 74950.9 vs 74951, 69931.6 vs 69931.7 — one tick, a consequence of the entry price above.
- **cross account figures:** `totalInitialMargin` 8.3324 vs 8.3425, `totalAvailableBalance` 9977.3058 vs 9977.2957 —
  the same 0.01 USDT, again from the entry-price difference.

`stop-loss by mark` matches. No production behaviour is involved (a scheduled comparison against a public testnet).
Left as is rather than loosening the job's tolerances to make it green; revisit when the testnet book is stable, or
decide on a one-tick tolerance for `avgPrice` explicitly.

### fix: BNBUSDT's price tick is 0.01 on Bybit, spot and USDT Perpetual (2026-10-12) ✅

The weekly spec-drift check (run 38238513965, the manual re-run after the audit fix) found Bybit changed BNBUSDT's
`tickSize` from 0.1 to 0.01 on both categories. Updated in the server's dated snapshot (`bybitSpec.ts` FALLBACK) and
the SDK's tick tables (`generated/CDSDK/spec/bybit.ts`, which a parity test holds equal). The live instrument cache
already served the new tick; the snapshot is the fallback when Bybit is unreachable and what the chart's price format
reads before the market loads. A finer tick only accepts more prices, so no existing order or drawing is affected.

### fix: the order-fill e-mail never matched a fill — found by a real test on production (2026-10-12) ✅

The opt-in "your order filled while you were away" e-mail was shipped in the 2026-10-12 release and **never sent
one**. A contained test on production (opt in, a tiny resting Spot limit buy that filled with no socket open) sent
nothing, and the owner confirmed no e-mail arrived. Cause: `filledRestingOrders` looked for the pending order's id in
the delta's `orders`, but the engine writes the history row of a filled resting order as `o-<pending id>`
(`engine/spot.ts` `historyRow`, `engine/actions.ts` `pendingFillRecord`) while `pendingRemove` holds the bare id — so
no fill ever matched. The unit tests built their events by hand with the same id on both sides, so they passed.

- **Fix:** match `o-<pendingRemove id>`.
- **Regression test** (`fillNotifier.engine.test.ts`): the delta comes from the engine's own functions —
  `placeSpotLimit` / `placePending` → `executeTrigger` → `deltaDTO` — for a Spot and a USDT Perpetual limit fill,
  plus a market buy and a cancel (neither matches), and the notifier end to end. With the old matcher three of its
  four tests fail. The hand-made unit tests now use the engine's id shape too.
- **Lesson:** a check built from fixtures that mirror the code under test cannot catch a wrong assumption about the
  data; the first live fill is the test that mattered.

### security: floors for six new high advisories (follow-redirects, vite, zod, undici, body-parser) (2026-10-24) ✅

**Context:** `pnpm audit --audit-level=high` (the preinstall and pre-commit gate) failed on advisories published
1–23 October, blocking every install. Fixed the `security.md` way, never bypassed:

- `pnpm.overrides`: `follow-redirects >=1.16.1` (new; via `bybit-api` → `axios`), `undici ^7.30.1` (via `jsdom`),
  `body-parser >=2.4.0` (via the Figma MCP server's `express`);
- `vite ^8.1.6` (client dev server), `zod ^4.6.6` (client and `mcp-servers/figma`). (The Figma MCP server and the
  `body-parser` override were deleted on 2026-11-16.)
- the lockfile was re-resolved with `--lockfile-only --ignore-scripts`, then a normal install ran the audit gate green
  (no high or critical findings). All suites pass and the client builds; the lockfile resolves `vite` to 8.3.5 within the range.

### feat: Lesson 1 "Who sets the price?" — the first lesson of the beginner path, presented by Tick & Tock (2026-10-22) ✅

**Context:** the guided-learning plan (owner, 2026-10-22; working notes kept outside the repo). Each lesson is short
illustrated cards, a short tour on the real screen, two or three questions with a "why", and one journal line. The
lessons follow the education report: reward the plan, never the guess, and no hype. Visual Q&A answers: a centred
sheet (full screen on phones), the lesson wraps the primer, guides named Tick (green, curious) and Tock (red, calm),
phones get the cards, a journal line and an optional 1–5 rating. There is no narration yet.

- **Content** (`guide/lessons.ts`, pure data):
  - five cards: who decides the price, what crypto is, what a price is, Tesla 2021 up and down, and the January 2024
    fund approval followed by a fall;
  - a mid-lesson "what happened next?" question where _No one could know in advance_ is the praised answer;
  - three checks, a note prompt, and the rule "A price is people, not a prediction";
  - every dated price checked against Bybit BTCUSDT daily candles (noted beside it).
- **Sheet** (`guide/LessonSheet.tsx`, `lessonStore.ts`, `LessonArt.tsx`):
  - it steps aside while the primer runs as "Try it" and comes back on the questions however the tour ends;
  - phones skip "Try it" with a note;
  - the note goes to the journal (`addJournalNote`, so it counts as a learning day);
  - the close offers "Buy your first coin";
  - the art is inline SVG from our own tokens; the guides carry a shape cue (wick up / wick down), not only a colour.
- **Primer:** rewritten as the lesson's three steps (price, candle, balance). It no longer hands over to the buy
  tour; the lesson's close does.
- **Welcome card and Learn panel:**
  - the card's Start opens Lesson 1 on every screen size;
  - the panel lists "Lessons" above the tours;
  - lesson completion is saved as `lesson-01`.
- **Server:**
  - `lesson-01` joins `LEARN_ITEM_IDS` and the events allowlist (`LEARN_EVENT_ITEM_IDS`);
  - the screens are reported as `tour_*` steps (`lesson-01.<n>`);
  - a new `lesson_rated` event accepts only a lesson and 1–5;
  - the admin funnel lists the lesson first, names its screens and shows the average rating (each person's latest).
- **Privacy policy:** the "Learning events" row now names lessons and the optional rating. Version **1.4**, dated
  24 Oct 2026 (review on #262). The owner treats it as **not material**: an optional, learner-given rating inside the
  existing category, with the same retention, legal basis and recipients, so no notice e-mail (§13).
- **Tests:**
  - lesson rules: at most five cards of 50 words (80 since 2026-11-12), 2–3 questions, an honest praised answer, a hype guard;
  - the store, the sheet's full walk, progress and events, the route's rating validation, the funnel rating, the
    admin page;
  - a throwaway Playwright run screenshotted every screen at 1440 px and on a Pixel 7.

### feat: a knowledge base linked both ways with the lessons; Lesson 1 v2 with a real history chart and checked tasks (2026-10-23) ✅

**Context:** the knowledge-base plan (owner, 2026-10-23; working notes kept outside the repo). Lessons stay short and
about trading; the depth lives in articles, rewritten in our voice from the owner's notes. A **concept** is the unit:
each one has a peek (one sentence and a "Think of it as…" line), the article that explains it, and the tours that
practise it. Visual Q&A answers: an inline peek inside the lesson sheet, articles in a 440 px right-hand drawer (full
screen on phones), the real mini chart in the picture's slot, and terms marked with a dotted purple underline.

- **Content** (`learn/`, pure data):
  - `concepts.ts`: 15 Stage 0 concepts (ledger, blockchain, exchange, last price, spread, candle, private key…);
  - `articles.ts`: three articles: _SunCoin: money in a notebook_, _How an exchange sets the price_, _Mailboxes and
    keys_. Each has sources (in a folded list, so the reading never leaves the app), a self-test and a checked date;
  - `graph.ts`: the links both ways are worked out from what lessons and concepts declare, never hand-kept;
  - one metaphor per idea: SunCoin and Nora's notebook for the ledger, the mailbox for addresses and keys.
- **Built for paid tiers later** (`learn/access.ts`): code asks for a capability key, never a plan name; every
  lesson, concept and article carries `access` (all `learn.core`, free). A test holds "a free item never links to a
  paid one". No payments, no entitlements endpoint: paid content, if it ever exists, is served by the server, never
  bundled.
- **Lesson 1 v2** (`guide/lessons.ts`, `LessonSheet.tsx`):
  - cards 2 and 3 mark four terms (`[[ledger]]`, `[[last deal|last-price]]`); a tap opens the peek, "Read more"
    opens the article while the lesson waits hidden, and "Back to Lesson 1" returns to the same card;
  - the Tesla and ETF cards show a real mini chart (`LessonChart.tsx`): Bybit USDT-perpetual daily candles (spot has
    no 2021 history) with dated markers, falling back to the drawn picture if history can't load;
  - **fix:** v1's ETF card said the price fell before the question asked what happened next. The card's chart now
    stops on 10 January 2024 and plays on to the 23rd only after the learner answers;
  - the close lists three "You can now…" lines, each opening its article at the section.
- **Try it: checked tasks** (`tours.ts`, `GuideOverlay.tsx`, `chartHover.ts`): the primer is now tap the live price,
  rest the pointer on the newest candle, then find a red one. ChartPanel reports the hovered candle only while a
  tour listens (read only). "Done ✓" shows, then the tour moves on; "Skip this step" for keyboard and touch users.
- **Article widgets** (`ArticleWidgets.tsx`): the SunCoin notebook a line at a time, "Nora cheats" (edit line 4: the
  total stays 15, so nothing gives the edit away, until four other notebooks outvote it), an order book, a payment
  in three mailbox steps.
- **Learn panel:** a "Library" section opens any article.
- **Server:** `/api/market/candles` takes an optional `end` (digits only, 2017 to now, else 400), passed to Bybit and
  part of the coalescing key; the SDK's `getCandles` takes it as a fifth argument.
- **No new learning events** and no privacy change: opening terms and articles isn't tracked yet.
- **Tests:** the graph rules, terms, SunCoin sums, the chart (freeze, reveal, fallback, cache), the drawer, the sheet's
  peek and article round trip, hover tasks, the route's `end` validation; a throwaway Playwright walk at 1440 px and
  on a Pixel 7.

### feat: two lessons — Lesson 1 "What is Bitcoin?" from the owner's notes, Lesson 2 "Who sets the price?" (2026-10-23) ✅

**Context:** the owner found one lesson mixing two sources messy. Lesson 1 now draws on the owner's notes from Kevin
and Colt's lectures (the Drive docs), each card's terms opening the matching article; Lesson 2 is the price lesson,
modelled on the benchmark's concise style, with what Lesson 1 covers stripped out. Owner answers: a Pizza Day hook, one
bridge sentence back to Lesson 1, "Nora cheats" as Lesson 1's "Try it", one article per Drive doc. Unreleased, so
the ids were renumbered freely (`lesson-01` = Bitcoin, `lesson-02` = price).

- **Lesson 1** (`guide/lessons.ts`): two pizzas (22 May 2010) → money runs on trust (2008, Satoshi Nakamoto) → a
  notebook, not coins → many notebooks, no Nora → a mailbox and a key. The moment asks what happens when Nora edits
  line 4; "Try it" is the Nora-cheats widget inside the sheet, on every screen size (`tryWidget`); the checks cover
  where a balance lives, a recovery-phrase scam and Mt. Gox. Rule: "Bitcoin replaces 'trust me' with 'check it'."
  Its close opens Lesson 2 on any screen (`next: { kind: 'lesson' }`).
- **Lesson 2:** "What crypto is" removed; "What a price is" gains one bridge sentence; a new card, "A market that
  never closes" (24/7, liquidity, spread, from the benchmark's Lesson 2 without its hype); Tesla and ETF charts unchanged.
- **Articles:** three new ones, one per Drive doc: _Money 101_ (02), _Bitcoin's story, and its plan in plain words_
  (04: timeline, the whitepaper in six steps, mining, satoshis), _Getting bitcoin: three ways_ (05; the custody,
  Mt. Gox and Bybit section moved here from _Mailboxes and keys_). New concepts: money, Satoshi Nakamoto, satoshi,
  mining.
- **Pictures** (`LessonArt.tsx`): pizza, money, notebook, mailbox, a 24/7 market, from our tokens.
- **Server/SDK:** `lesson-02` joins `LEARN_ITEM_IDS` / `LEARN_LESSON_IDS`; the admin funnel names a widget try
  "Try it (in the lesson)".
- **Tests:** both lessons' rules (one "Try it" each, a real next step, Lesson 1 free of prices, Lesson 2 free of
  Lesson 1's terms), the new graph links, the in-sheet try and lesson-to-lesson close; a throwaway Playwright walk
  through both lessons at 1440 px and on a Pixel 7.

### feat: lesson visuals — Phosphor duotone icons, Tick and Tock presenting every card with moods, a dotted world map (2026-10-24) ✅

**Context:** the owner found the hand-drawn shapes too primitive and wanted each card presented by a guide, as
the benchmark's mascot points at its scene. Visual Q&A: Phosphor duotone, the guide inside the scene pointing, a dotted
world map, eight moods (`worried` for warnings only).

- **New dependency:** `@phosphor-icons/react` 2.1.10 (MIT, no install scripts, no dependencies, exact pin), for
  lesson and article illustrations only; Lucide stays for interface controls; the BTC mark is the real logo from
  `cryptocurrency-icons`.
- **The guides** (`guide/art/Guide.tsx`): faces for `smile`, `grin`, `wink`, `surprised`, `curious`, `thinking`,
  `worried`, `calm`, and arms (`stand`, `point`, `wave`); Tick keeps the top wick, Tock the bottom one. Every card
  has a `presenter`; on a chart card the guide stands beside the chart. Questions react: the right answer gets
  Tick's grin, "Not quite" gets Tock, calm (`questionGuide` in `lessons.ts`); only the scam question shows Tock
  worried.
- **Scenes** (`guide/LessonArt.tsx`): pizzas → the BTC mark; a bank, a state and a game maker, each with coins;
  Nora's notebook; the dotted world map with seven linked ledger nodes; a mailbox with the BTC mark dropping in and a
  key; buyers and sellers meeting at a price tag; a globe and a clock for the 24/7 market.
- **World map data** (`guide/art/worldDots.ts`): 1,010 dots generated once with `dotted-map` (MIT; Natural Earth,
  public domain). No runtime dependency.
- **Drawer:** the mailbox steps use the Phosphor mailbox, the BTC mark, a lock and a key; the SunCoin widgets have
  notebook headers.
- **Tests:** every mood and pose for both guides, every scene with its presenter, the map's dots and nodes (they
  caught an encoding bug), the reaction rule, and "worried only for a warning"; a throwaway Playwright run
  screenshotted every card at 1440 px and on a Pixel 7.

**Review on #262 (Claude review, all threads fixed):**

- `/api/market/candles?end=`:
  - `end` is snapped to its candle's open time (`lib/candleEnd.ts`) and closed history is cached (64 windows, 6 h,
    least recently used out);
  - `end` is taken only with `1d`, `1w` or `1M` candles;
  - requests with it get their own bucket of 20 a minute per visitor (`CANDLES_RATE_LIMIT`).
- Learning events:
  - a rating replaces the person's earlier ones for that lesson;
  - the funnel skips ratings when finding where someone left.
- Finishing a replayed tour or lesson is reported as completed, not closed. Both stores count their finishes. This
  also stops the server's progress load from re-sending `tour_completed` for lessons. The tour half of the bug was
  already in production.
- A hover task hears when the pointer leaves the chart (`crosshairHover`), so a "rest on it" timer can't finish after
  the pointer moved away.
- Privacy policy 1.4 (see the Lesson 1 entry).

### 2026-10-24 — The learning map: its own Route button, chapters, locks and a checkpoint

**Context:** the owner liked the Learn panel but wanted the user menu kept for settings and auth, and the learning
content shown as a map, unlocked lesson by lesson. Phones first, and ready for a future
paid tier. Visual Q&A: lucide `Route` with an amber dot; a 400 px right drawer, full screen on phones; strict locks
plus "test out"; the built chapter plus the next one as "Coming soon".

- **Top bar:** a Route button left of the avatar (`nav.learn` moved onto it). The menu's Learn item is gone. The dot
  shows when a stop opened since the map was last opened (`learn/pathSeen.ts`: open stop keys in localStorage,
  bounded and validated; only a convenience).
- **The map** (`learn/path.ts`, pure): chapter 1 is Lesson 1 → Lesson 2 → Buy your first coin → Sell it and read
  the result → the Foundations checkpoint; chapter 2 "Trade with a plan" (limit orders, stop-loss / take-profit,
  risk 1–2 %, scams) is titles only. `pathState()` gives each stop `done | current | open | skipped | locked | pro`:
  - a stop opens when the one before it is done, or skipped (a tour on a phone);
  - the checkpoint is always open; passing it (4 of 5) opens the rest of the chapter and the next one, and never
    ticks what was skipped;
  - `pro` (a gem, never a padlock) is for content outside the learner's entitlements; nothing is paid today, and a
    Pro stop never blocks the free path.
- **Drawer** (`learn/PathDrawer.tsx`, `PathNode.tsx`): progress %, streak chip, tabs Path | Library (articles and
  habits, moved from `LearnPanel`, which is deleted), sticky chapter bands with a book button for the chapter's
  stops and can-do lines, a zig-zag of 3D stops with dashed links, **Start/Continue** with Tick on the next one,
  and a note instead of nothing on a locked, Pro or phone-tour stop. Esc, the backdrop and ✕ close it; focus stays
  inside.
- **Checkpoint** (`learn/checkpoints.ts`, `CheckpointSheet.tsx`, `pathStore.ts`): five interleaved questions in the
  lesson sheet's frame (its `QuestionView` is now exported), each pointing back to where it was taught. No lives,
  timers or prizes. Copy awaits the owner's review.
- **Server/SDK:** `checkpoint-ch1` joins `LEARN_ITEM_IDS` (new `LEARN_CHECKPOINT_IDS`, never an event item). A tour
  skipped on a phone is saved as `dismissed`, which the route already never lets overwrite a completion. No
  migration.
- **Locks are client-side** because every piece of content is free and already in the bundle; paid content, when it
  exists, is served and checked by the server (`learn/access.ts`).
- **Tests:** `path.test`, `pathStore.test`, `PathDrawer.test`, `CheckpointSheet.test`, the top bar's signed-in
  cases, `useTourProgress` (load and save of skips and checkpoints), server `learn.test`. Screenshots at 1440 px and
  390 × 844 against the local dev server. UI reproduction: "Learning path — the learning map".

### 2026-10-25 — Lesson 1's cold open, and a Next button that names what comes next

**Context:** the owner wanted Lesson 1 to open as dramatically as the Bitcoin Pizza Day posts do, not as a Q&A, a
Next button that is very clickable, and Tick and Tock saying what's ahead. Visual Q&A: a cold open revealed beat by
beat, then "Meet your guides"; the 2025 number shown, then twisted into hindsight; a full-width 3D pill on every
card; each card's button names the question the next card answers.

- **Cold open** (`guide/CardBeats.tsx`, `beats.ts`): a card's `beats` (kicker, headline, fact, counter, a guide's
  line) come in one by one on a dark stage (`data-tone="cinema"`), and Next shows only once they're in. A tap on the
  lines or Enter shows them all; it never skips the card. Back to it doesn't replay it. Every line is always in the
  page (only transparent while hidden) and the counter's finished words are there for screen readers; reduced
  motion shows everything at once.
- **The number, honestly:** "Back then, they cost him $41.", then a plain last line with the billion in large
  amber (owner 2026-10-28: no counter, no Tock line): "Nobody in that room knew those pizzas would one day be worth
  over $1 billion!" Next reads "Unlock your learning journey →". The `counter` beat kind stays in `CardBeats` for a
  later card. This replaces the "no
  worth $X today" rule (from the owner's session-3 plan note, deleted 2026-11-16); no other dollar figure is in the
  lesson, and a test holds both.
- **Meet your guides** (`guide/GuidesMeet.tsx`, the owner's own staging): Tick slides in from the left with "Hi,
  I'm Tick.", Tock from the right with "Hi, I'm Tock.", they meet in the middle with a small lean, then "In the next
  7 minutes you'll learn:" and three ✓ lines fade in. Same rules as the cold open: Next waits, a tap or Enter shows
  it all, Back doesn't replay, reduced motion shows the end at once, every word stays in the page. The stage is
  clipped, so a slide never scrolls the page sideways. Lesson 1 is 7 minutes and 13 screens; the opening cards
  (`beats`, `meet`) don't count toward the five teaching cards.
- **Next button** (`LessonSheet.module.css`): `gradient.brand`, 48 px, full width with ← Back under it, on a darker
  4 px ledge it sinks onto when pressed, one shine sweep when it appears. Its words come from the card's
  `nextLabel` (≤ 40 characters, tested), else "Continue". Enter or → moves on from anywhere but a control. The other
  primary buttons in the sheet get the same gradient and ledge.
- **Art:** `pizzaNight` (no words, a slow push in, still with reduced motion); the old `pizza` art is gone.
- **"Money runs on trust"** (card 3): the bank, state and game-maker tiles drop in from above one after another
  (CSS, still with reduced motion); Tock presents with a new `frank` face (eyes straight at the learner, a level
  mouth). The text drops Satoshi (owner: not before the learner has seen what goes wrong with someone in charge):
  "…Handy, until they print more or change the rules overnight, and your money quietly buys less. To see why that
  matters, shrink it down to three friends and one notebook." The _Bitcoin's story_ article now says it's practised
  in a later lesson (`practiceSoon`) until a card names Satoshi again.
- **Nora's problem before Bitcoin's answer** (owner 2026-10-25):
  - Card 4 names Emi, Leo and Sofia (the art's notebook now has their four lines) and drops "Bitcoin keeps one too".
  - New card 5, **What can go wrong with one Nora?**: four tiles (print, move, rewrite, lose) drop in, with four
    bold points (`LessonCard.points`) trimmed to the 50-word rule from the owner's text, which the SunCoin article
    keeps word for word. Its Next asks "What if everyone kept a copy?", answered by "Many notebooks, no Nora".
    Lesson 1 is now 14 screens and five teaching cards.
  - The _SunCoin_ article lays out only the problem: it opens straight on the story (no summary line, no
    callout, owner 2026-10-28; "pretend money" says it isn't real), never names Bitcoin, and ends on
    "what would you fix?". Its Bitcoin sections moved to a new article, _Many notebooks, no Nora: how Bitcoin keeps
    the record_ (`bitcoin-network`), retold from the owner's mining page with the SunCoin cast (Sofia pays, Sneaky Sam
    cheats), nodes and miners kept apart, the 2018 numbers replaced by ones that don't date, and a table answering
    Nora's four problems. `node`, `blockchain`, `mining` and `decentralized` now open it.
- **Tests:** `CardBeats.test`, `GuidesMeet.test`, four new `LessonSheet` cases, the lesson rules; screenshots at 1440 px and 390 × 844,
  with and without reduced motion. Copy awaits the owner's review.

### 2026-11-08 — "Many notebooks, no Nora" in 3 minutes, a graphic for every process

The owner found the article too long (8 min, 13 sections). Their visual Q&A: the bare essentials, a tap-to-try
stamp, and graphics for gossip, the sealed blocks, the balance and Nora's four problems. They review screenshots
before anything ships.

- **Four sections** (`bitcoin-network`, `learn/articles.ts`): three jobs, two checks, pages that seal each other,
  Nora's four problems answered. Section ids `three-jobs`, `checks`, `blocks` and `answered` are kept, and the
  same four terms still open it. Gone: the clerks intro, the double-spend paragraph, halvings, ASICs; pools are
  one closing callout. Self-test 3 items; the "Controlled supply" source left with the halving figure.
- **Six widgets** (`learn/ArticleWidgets.tsx`): `node-jobs` (Store, Relay, Verify tiles; icon beside the words
  on a phone), `gossip` (1 → 8 → 64 dots, "Send a payment"), `balance-history` (+5 +3 −2 = 6, sending 9 is
  rejected), `stamp-check` (from the owner's sketch: the stamp, her private key, is a solid amber shape and the checker, her
  public key, the same shape in outline; Sofia's stamp seats in it ✓, Sam's has other notches and jams ✗, and an
  edited message leaves her mark out of line ✗; the mark is printed small on the payment slip),
  `block-chain` (four blocks, top to bottom at every width; changing block 2 breaks 3 and 4) and
  `nora-answered` (the four lesson tiles flip to the network's answer; both faces always in the page).
- **Colour:** green and red stay for money in and out (+/−); a passed check is purple with ✓ and a failed one
  amber with ✗, as the Nora widget's warnings.
- **Tests:** `ArticleWidgets.test` (each widget, reduced motion), the drawer test; screenshots at 390 × 844 and
  1440 px, with and without reduced motion.

### 2026-11-08 — "A mailbox and a key", and its article, in the same style

The owner liked the new _Many notebooks_ and asked for the same treatment on the card after it and on its article.
Their visual Q&A: about 3 minutes in four graphic-led parts, the private key drawn as the same stamp, and the card
as two points with drop-in tiles.

- **The card** (`guide/lessons.ts`, `LessonArt` `mailbox`): one line keeps the `address` and `private-key` terms,
  then two points (Address, Private key); the picture is two tiles, a mailbox and a key, dropping in as the Nora
  card's.
- **The article** (`mailboxes-keys`, 7 min → 3): _Two things, two rules_ (`address-key`: two tiles, ✓ share it,
  ✗ never share it; section id `key` kept for the lesson's link), _A payment, step by step_ (`mailbox-steps`; step
  2 now shows the stamp seated in its checker), _Your coins aren't in your phone_ (`key-scenarios`: phone, recovery
  words, coins; losing the phone ✓, losing both ✗ locked forever, "support" asking ✗ a scam) and _Public, but not
  named_ (`public-ledger`: three lines of addresses; an exchange checking Leo's ID names every line with his).
  Cut: the fresh-address paragraph, the table and the pointer to _Getting bitcoin_. "On this app" is the closing
  callout.
- **One picture for the private key** (owner, the same day): the stamp from _Many notebooks_ replaces the key icon
  on the card's tile, the article's private-key tile and payment step 3 (step 2 already had it). The shapes moved
  to `learn/stamp.ts` and one `learn/StampShape.tsx` draws them, in HTML or inside a scene's SVG. The words keep the
  mailbox metaphor ("the only key that opens it"). In the payment steps Leo signs with his own stamp (`leo`: a
  peak, a round bump, a tall tooth) and the box answers only to Emi's, each named under it.
- **Tests:** three new widget tests and the stamp in step 2 (`ArticleWidgets.test`), the card's points and terms
  (`lessons.test`). `LessonArt.test` checks the stamp on the card.

### 2026-11-08 — Lesson 1 split in two: "What is Bitcoin?" and "Who owns a bitcoin?"

The owner found Lesson 1 too packed (7 minutes: money and trust, Nora's notebook, Bitcoin's many notebooks, and
address and key, with two of its three checks on keys). As agreed in their Q&A, it is now split after "What can go
wrong with one Nora?": one big idea per lesson, each ending on the question the next answers.

- **Lesson 1 · What is Bitcoin?** (`lesson-01`, 4 min): the pizzas, the guides ("In the next 4 minutes"), money
  runs on trust, the notebook, one Nora, whose button now asks "Could money work with no Nora?". New moment (Nora
  writes herself 50: nobody can stop her), the "be Nora" try kept as the cliffhanger, checks on where a balance
  lives, the risk of one keeper and printed money. Rule: "Money with one keeper is only as honest as the keeper."
- **Lesson 2 · Who owns a bitcoin?** (new, `lesson-ownership`, 6 min): a true cold open (2013, Newport: a hard
  drive holding the key to 8,000 bitcoin James Howells mined in 2009, thrown out by mistake; Decrypt and DL News,
  January 2025, in a code comment; no dollar figure), then Many notebooks, no Nora (moved, "In Lesson 1, Nora's
  ledger…"), A mailbox and a key (moved), A stamp only you hold, Your coins aren't in your phone and Who holds your
  key? (custody, Mt. Gox). Four new pictures (`hardDrive`, `stamp`, `keyHolders`, `custody`). Moment: a phone lost,
  the words safe. Try: the stamp widget ("be Sneaky Sam"). Checks: the "support" scam and Mt. Gox (moved), what a
  stranger can do with your address. Rule: "Whoever holds the key holds the coins."
- **Lesson 3 · Who sets the price?** (`lesson-02`, renumbered): its bridge reads "The ledger from Lessons 1 and 2".
- **Ids kept:** accounts already store `lesson-01` and `lesson-02`, so the new lesson has its own id and `number`
  sets the order. It is in the client `LESSON_IDS`, the server's `LEARN_ITEM_IDS` / `LEARN_LESSON_IDS` and the SDK.
  People who finished the old Lesson 1 see Lesson 2 as open, not done. The admin funnel labels old `lesson-01.<n>`
  steps with today's shorter screen list, so steps above 5 recorded before today read wrong; no migration.
- **Linking back:** a lesson that reuses an earlier lesson's term says so in the words (a test holds it), and the
  term's peek shows "From Lesson 1: A notebook, not coins →" (`lesson.peek.from`, first place from
  `lessonPlacesOf`). It opens that card; "← Back to Lesson 2" (`lesson.return`, `lessonStore.returnTo`) returns to
  the exact card.
- **On the way:** the map has six stops; both chapter-1 checkpoint questions on the record and the recovery phrase
  point to Lesson 2; _Getting bitcoin_ is practised now (Lesson 2's custody card), so its "coming in a later lesson"
  went; the welcome card's copy described the price lesson but opened Lesson 1, and now describes Lesson 1.
- **Tests:** the lesson rules for three lessons (numbers, the new lesson's cards, "Lesson N" wherever an earlier
  term returns), the sheet (Lesson 1's close to Lesson 2, the stamp try, the peek's way back and return), the map,
  the graph, the drawer, the checkpoint, the server's new id.

### 2026-11-08 — The guides are Pulin and Berwyn, and the one who asks stays for the answer

- **New names:** Tick is now **Pulin** and Tock **Berwyn**, wherever a learner sees a name: the guides' meeting
  ("Hi, I'm Pulin." / "Hi, I'm Berwyn."), the dialogue lines and the cold open's lines. One map,
  `GUIDE_NAMES` in `guide/lessons.ts`, holds them; the ids stay `tick` and `tock` in the code, so nothing stored or
  drawn changes. Older entries in this log keep the old names.
- **The same guide through a question:** `questionGuide` used to swap to Tick's grin for a right answer and Tock's
  calm for a wrong one. Now the guide who asks reacts: a grin when right, calm when not, never worried. A question
  with no presenter is Berwyn's, thinking.
- **Tests:** the reaction rule for both guides (`lessons.test`), the sheet's praise and the names in the meeting.

### 2026-11-08 — Lesson 1 closes on the problem, a finish ribbon and an invitation

The owner wanted "What is Bitcoin?" to end on what led to Bitcoin, with an outro that pulls the learner on and an
animated finish that isn't the benchmark's cup. Their Q&A: a finish ribbon, Satoshi named here, the recap in place of
"You can now", and the ribbon on every lesson.

- **The finish ribbon** (`guide/FinishLine.tsx`): Pulin and Berwyn run in and break a ribbon; its halves swing
  forward from their knots, the checkered flag waves and confetti falls in brand colours. About 1.5 s; a tap shows
  the end and reduced motion shows it at once. Decorative (`aria-hidden`); anchor `lesson.finish-line`.
- **"The problem, in three lines"** (`Lesson.recap`, optional): trust in a record keeper (`money-101#weakness`),
  what one keeper can do (`suncoin#one-nora`), and 2008, when Satoshi Nakamoto proposed money with no one holding
  the pen (`bitcoin-story#timeline`, a new section id). The first time Lesson 1 names Satoshi. Each line has its Read
  more (`lesson.recap`). A lesson without a recap still lists "You can now"; `canDo` stays for the map.
- **The outro:** the teaser is now Berwyn's line, with his face (`lesson.teaser`); Lesson 1's reads "So who owns a
  bitcoin, if nobody holds the pen? Six minutes to find out."
- **The buttons:** every close stacks the way on first, as a full-width pill, with "Finish for now" under it.
- **Tests:** `FinishLine.test` (the run, a tap, reduced motion), the sheet (Lesson 1's close, a close with no
  recap, the button order), the lesson rules (recap lines open real sections; Satoshi only in the recap).

### 2026-11-14 — Release #289 in production

The `develop → main` release #289 deployed on 2026-11-14, and the prod smoke passed (7 of 7). It carried:

- **Session resilience:** the refresh-token reuse window (30 s), token families, the reuse cap of 4 and the theft
  signal after the window (#288); a reuse whose user lookup fails gives its cap slot back (#293); the client's
  reconnect deadline and Try again (#290), counted from the reconnect cycle's first refresh, dropped once the latest
  send is past the window, with send times merged (#296); the family migration sets its default before the backfill
  (#297).
- **Lessons:** Lesson 1's friendlier copy, the pilot (#286); questions say Right. or Not quite. with no "You picked"
  line, and full-width buttons (#291); the guides' hellos wrap (#292).
- **Accessibility:** the order form's Buy / Sell button and the leverage chip are named by their visible text, as
  axe 4.14's `label-content-name-mismatch` asks (#298). The Buy / Sell button has no `aria-label` any more (it was
  "Execute buy market order"); the chip reads "Cross 10x leverage" (was "Leverage 10x, cross margin").
- **Tests:** the e2e `resetAccount` helper retries the account reset's two-step confirm when its 3 s window runs
  out on a slow WebKit runner (#294).
- **Dependencies:** minor and patch updates, and most majors; TypeScript 7 and Prisma 8 held back (#295).

### 2026-11-19 — Chapter 2 starts: "Your crypto toolbox", and Lesson 5 "Coins and tokens: who has their own road"

The learning map's chapter 2 stops being the "Trade with a plan" placeholder (owner, 2026-11-19: follow the benchmark course's topic
order, even where that rewrites an earlier plan of ours; its topics, limit orders, stop-loss and take-profit, risk and scams, move to
a later chapter). Chapter 2 is **Your crypto toolbox: coins, wallets and the networks behind them**, built lesson by lesson, one PR
each (owner 2026-11-19); the five lessons and the checkpoint, with our own titles: Coins and tokens, Stablecoins, Your wallet your
keys, Why sending crypto costs a fee, Trading without a middleman, and the checkpoint. This PR is the first.

- **The map:** an open chapter may now carry `soon`, the titles of its stops still to write, shown after the built ones as the same
  locked "coming soon" stops (`learn/path.ts`, `PathDrawer.tsx`). Chapter 2 opens once chapter 1's checkpoint is passed.
- **Lesson 5, `lesson-coins`** (8 min, 18 screens, step base 60 like the other lessons' current versions): one metaphor, roads. A coin
  has its own road (its own blockchain); a token is a shop built along someone else's road (Berwyn's analogy, with where it stops
  matching). Cards: the cold open, the coin and its road, the road's upkeep (fees, staking), the eight coins of our market as ticker
  badges (LINK set apart as the token), a **Pick the right ones** (a coin's three traits), the token and a real LINK chart, the three
  common token jobs (utility, security, governance) with a **Match boxes** quiz, altcoins with the calm and stormy lines, a **Do the
  math** card on real closes (bitcoin −19.1%, LINK −29.9%, 29 Jul to 5 Aug 2024, Bybit USDT perpetual), two multiple-choice questions,
  **Your call** (a token that promises "triple in a week": find out who made it), the summary and the journal. No practice trade (the
  stablecoin lesson offers the USDT buy).
- **Text:** fact checked by a technical-writer agent (2026-11-19): the regulation wording softened, the altcoin and stablecoin
  contradiction removed, "no owner" dropped from the road analogy, the van replaced by a shop (a token is a record of balances, not
  something that moves), a quiz option made unambiguous. Still to re-check before a release: LINK's other chains (Chainlink docs) and
  BNB Chain's history.
- **Process rules added to the lesson-authoring skill** (owner, 2026-11-19): after a lesson is built it gets a `/code-review` and a
  second technical-writer fact check on the built text, before the coverage check and the PR; a Pulin and Berwyn chat doesn't name
  them on every line.
- **Pictures** (visual Q&A, owner): flat side-view road scenes, plain ticker badges (one colour, LINK in an amber ring, never a
  project's logo), Phosphor duotone icons for the token jobs (`LessonArt.tsx`, ten new `LessonArtId`s).
- **Concepts:** `coin`, `staking`, `token`, `altcoin` (peeks, no article). **Ids:** `lesson-coins` in the client's `LESSON_IDS`, the server's
  `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and `LESSON_FIRST_STEP` (61), and the SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`.
  `ChartScene.symbol` accepts `LINKUSDT`; the Pick quiz has five more tile icons.

### 2026-11-19 — Chapter 2, Lesson 6 "Stablecoins: the coins that try to sit still"

The second lesson of chapter 2 (its own PR, owner 2026-11-19). `lesson-stablecoins`, 8 min, 17 screens, step base 60; first step 61.

- **One metaphor, the cloakroom ticket:** you hand in a dollar, you get a ticket. One flat counter, a different vault behind it for
  each kind: dollar-backed (real money), crypto-backed (extra crypto), rule-based (a rule only). Berwyn's analogy says where it stops
  matching (most people sell the ticket on an exchange instead of handing it back).
- **Cards:** the cold open, what a stablecoin is, the ticket, the three kinds, **Match boxes** on what stands behind each, why
  traders keep them (a BTC / USDT tag; **one practice buy**, the Lesson 1 spot buy paid in USDT, with its review), a **Do the math**
  card (a $200 coin now $300: 50%, parked in USDT), **Drag and drop** (the steps of parking a profit), the peg slipping (a **drawn**
  dip to about $0.87, never a chart: a stablecoin priced in another would confuse a beginner), "stable is a goal, not a promise",
  two multiple-choice questions, **Your call** (a "stablecoin" paying 20% a year: check what stands behind it), summary, close.
- **Text:** fact checked by a technical-writer agent (2026-11-19). Applied: "mostly cash and short-term US government debt"
  instead of "very safe" (Tether also holds gold and bitcoin); the rule-based kind is "no vault of dollars" and "also called
  algorithmic"; the March 2023 USDC dip is about 87 cents over a weekend after a bank holding part of its cash failed, and it
  recovered when the US government protected that bank's depositors; stablecoins are tokens on someone else's road (consistent with
  Lesson 5). To re-check before a release: Tether's reserves on its own site, the Sky/Maker docs on crypto-backed rules, Bybit's own
  page on USDT-quoted markets.
- **Real coin logos in the lessons** (owner 2026-11-20): the market card (Lesson 5: eight coins, each with its ticker, LINK in an amber
  ring as the token), the BTC / USDT tag and the parked profit (Lesson 6) draw the real logos from `cryptocurrency-icons` (CC0, already
  used by `CryptoIcon`; `USDC` added to `lib/cryptoIcons.ts`), through `CoinLogo` in `LessonArt.tsx`. The lesson-authoring skill says: a
  demo of a coin, token or exchange uses as close a symbol as we may use, never a plain circle with text.
- **Chat lines show no speaker name** (owner 2026-11-20, all lessons): `LessonSheet` shows a guide's line by the avatar alone; the
  name stays as visually hidden text for screen readers (`.srOnly`).
- **Drag and drop was already built** (`OrderQuiz`, 2026-11-16): the lesson-authoring skill's format table now says so (Match boxes
  and Choose buy or sell too).
- **Concepts:** `stablecoin`, `peg` (peeks, no article). **Pictures:** eleven new `LessonArtId`s (`LessonArt.tsx`). **Ids:**
  `lesson-stablecoins` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and `LESSON_FIRST_STEP`, the
  SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`. The map's chapter 2 lists it as a built lesson; three lessons and the checkpoint stay
  "coming soon" titles.

### 2026-11-29 — About page: the four promises as post-it notes

Owner, 2026-11-29, picked "two ticked lines" from two mockups "because it doesn't require much reading".

- **Notes:** four taped, slightly tilted post-its (yellow, pink, mint, blue), the promise in a bold marker, two short
  ticked lines in handwriting. Four across from 1040 px, two from 560 px, then one. The earlier sentences are gone, so
  "It does not prove you would do well with real money" is now "Practice is not proof of real results."
- **Writing:** each note is written once when 40 % of it is on screen, in turn for those that arrive together, all
  within five seconds. With reduced motion, or without `IntersectionObserver`, the notes are simply written.
- **New dependencies** (owner approved): `@fontsource/permanent-marker` (Apache-2.0) and `@fontsource/kalam` (OFL-1.1),
  the Latin subset only, served by the site itself and loaded with the About page's code.
- **Code:** `components/PromiseNotes.tsx` (+ CSS and test), `ABOUT.beliefs[].lines`, `postIt` and `font.marker` /
  `font.hand` in `tokens.ts`.

### 2026-11-29 — The tip becomes a little café

Owner, 2026-11-29, picked from four mockups. Replaces the look, words and place described in the 2026-11-28 entry
below; what it says about PayPal, the legal pages and stored data still holds.

- **About page:** the two sign-up buttons, the "Paper trading only…" line with "See how it works" and the "Ready to
  trade?" newsletter block are gone, so the page ends with the tip. The page has no sign-up link of its own: a visitor
  reaches it from the learning path's card (the top bar's button, same release) or through sign-in. The footer keeps the
  paper-trading line, and "nothing here is financial advice" stays under "Honest limits".
- **The café:** "The café is open.", three choices (Coffee 7 CHF, + Croissant 12 CHF, picked at first, and Surprise
  me), a drawing that follows the choice, one button, and "A voluntary, one-time tip. Nothing is sold, and everything
  here stays free." A choice only changes the PayPal.Me address (`/7CHF`, `/12CHF`, or none); the owner checked that
  `/12CHF` opens with CHF 12.00.
- **Footer:** "Support the app" became a pill with a cup, "Buy me a coffee", to the same `/about#tip`. It is on every
  page that has the footer, sign-in, register, the legal pages and the blog included (owner, 2026-11-29); those keep
  only the legal links beside it. The chart, the dashboard and the e-mail confirmation pages have no footer.
- **Sizes:** from 1024 px the photo is 17rem (was 168 px) and the row 56rem wide, so the words keep their line
  length; from 768 px photo and words are 48 px apart (was 24). The café drawing is at most 210 px high.
- **Motion:** the steam rises for under five seconds and rests (it moves again on a new choice or under the pointer);
  still with reduced motion.
- **Removable as one piece:** `lib/tipContent.ts`, `components/TipSection.tsx` and `TipCafeArt.tsx` (+ CSS and test),
  the line in `AboutPage`, the footer pill and `Footer.module.css`, the `about.tip` anchor, `cafe` in `tokens.ts` and
  `index.css`, and the Terms and Privacy sentences. The sign-up blocks do not come back with that removal.

### 2026-11-28 — A voluntary tip through PayPal

Owner, 2026-11-28: people who enjoy the app can leave a one-time tip. It unlocks nothing and the app stays free.

- **Where:** a section on `/about`, between "Who is behind it" and the sign-up buttons ("Enjoying the app?", one
  sentence, the outline button "Leave a tip with PayPal"), and "Support the app" in the public pages' footer
  (landing, How it works, About), which jumps to it (`/about#tip`). Sign-in, register and the legal pages keep their
  footer.
- **How:** a plain link to the owner's PayPal.Me page in a new tab (`rel="noopener noreferrer"`). No script, widget or
  request to PayPal, so the security headers are unchanged. No money passes through the app and nothing about a tip is
  stored in it.
- **Legal pages:** Terms 1.2 (a tip buys nothing; PayPal listed) and Privacy 1.8 (what happens when you tip, the legal
  basis, and the "payment information" line of Section 4).
- **Removable as one piece:** `lib/tipContent.ts`, `components/TipSection.tsx` (+ CSS and test), the line in
  `AboutPage`, the footer link, the `about.tip` anchor, and those Terms and Privacy sentences.

### 2026-11-22 — About us page (first person, with the photo and the contact line)

Owner: "use I", the name Mannar Hielal, the contact info@cryptopapertrade.com, the LinkedIn photo (`assets/landing/about-photo.webp`, 480 px square crop, 14 KB, sized, lazy, round on the page). `AboutPage` replaces the "coming soon" placeholder (`ComingSoonPage` is Support only now); copy in `lib/aboutContent.ts` states only what the project itself says (no personal history invented; no ads, no push to real money, independent of Bybit). Sections: why I built it, four promises, who is behind it, sign-up and chart links. **`noindex` and out of the sitemap** until the owner says otherwise. Anchors `about.register`, `about.chart`. Tests: `AboutPage.test` (one h1, first person and no "we", the mailto, photo size and alt, noindex, links), `BlogPages.test` (Support only).

**Owner, 2026-11-28:** the header link and the browser tab title read **About** (was "About us"), and the owner's own
introduction is the first paragraph under their name: frontend developer, living and working in Switzerland, out in nature
or inline skating in their free time.

### 2026-11-23 — How it works: the visual redesign (accordion, post-its, tours, blueprint)

Owner requests, with his answers in the visual Q&A (the picture of a layered "full-stack" poster as the style idea for the blueprint; clips of 10–20 s, good quality, small). **Why** is a vertical picture accordion (`PictureAccordion`: five panels over real captures of the app, the open one grows and its picture zooms; hover for a mouse, tap or focus otherwise; closed panels' text is `inert` but in the page). **One picture** is `PictureCallouts`: the lesson screenshot with two big arrows to two post-its (the learning path and the live chart and practice desk). **A day in the life** became **Tours** (`TourPlayer`, `TOURS` in `howItWorksContent.ts`): five Playwright recordings of the running app on a throwaway account, 2026-11-23, H.264 mp4 plus a webp poster in `assets/landing/tours/` (a lesson, re-recorded 2026-11-24: Lesson 2 "Money nobody controls" on the path, two cards, then the drag-and-drop order quiz and a match-boxes quiz, 28 s, the quizzes at 1.6×; a practice buy with the account panel; a journal note on a phone; a trend line, an indicator and a timeframe; price and profit or loss on a phone). Each loads when it nears the screen and pauses when it leaves; no audio. **Behind the scenes** is `StackDiagram`: four colour-coded layers (browser, server, database, price feed) with "Does" and "Without it" lines, the six word pictures pinned to their layer or to the road between, and a quick-guide strip. **Removed:** "What is a candle?", "Three words, kept short" and the whole "Four flows" section (`CANDLE`, `THREE_WORDS`, `FLOWS`, the `flows` nav link); the sections renumber to eight. **Click zoom (2026-11-24):** each clip eases in on its clicks and pans to put them in the middle of the view (`zoom` list per tour in `howItWorksContent.ts`: `at` seconds, `x`/`y` as 0–1 fractions, optional `hold`, default 1.4 s; scale 1.8 on a desktop clip, 1.4 on a phone one). `TourPlayer` reads the clip's time in a `requestAnimationFrame` loop and sets the video's `transform` directly (no re-render); none with reduced motion, and a pause shows the clip unzoomed. Positions were read from frames at 1 fps, so re-check them after a re-record. To re-record a clip when the UI changes: the scripts were not kept in the repo; drive the same steps with Playwright at 1280x800 (desktop) or 390x844 (phone) and encode with ffmpeg to the same file names.

### 2026-11-22 — "How it works" replaces the Features page; the Crypto path menu item; the path in the screenshots

Owner requests (visual Q&A answers: "rebuild as a real React page", "remove Features from the menu and completely, How it works serves the features page's purpose", "dashboard with the path drawer open"). **Page** `/how-it-works` (`HowItWorksPage`, copy in `lib/howItWorksContent.ts`), built from his tour page `CPT-how-it-works.html`: nine sections (why; one picture; a day in the life; behind the scenes with the restaurant picture, the words in pictures, the candle and three words; four flows step by step; what you can do on the chart, with the desk, the account and the phone; the learning path; what it is not; remember 5 things with the word list and the eight self-check questions) plus the FAQ accordion with FAQPage data (live only). It keeps what the Features page had (chart cards with screenshots, `PretendMoney`, the desk, account and phone cards, the coin ribbon) and drops the tour page's pause-animation and animated dot (nothing moves). Indexable only when live (`noIndex` and a "launching soon" line before). **Removed with it:** the `/features` route, `FeaturesPage` and its test, the footer and landing links, the sitemap and robots entries, the `features.*` guide anchors (now `how.*`) and `LEARN_TOPICS` (the chapter list replaced it). An old `/features` link falls to the catch-all, the landing page. **Menu:** Product ▾ is Chart, then Crypto path; "How it works" sits between Product and Blog (`nav.how`). **Crypto path** (`/path`, `OpenPathPage`, behind the sign-in guard): signed in it opens the learning map (`useTourStore.openPanel()`) and goes to the dashboard; signed out it goes to `/login` remembering `/path`, and `safeReturnPath` allows exactly `/path` (no query, no sub-path), so after sign-in the visitor lands on the dashboard with the map open. `/path` is `Disallow`ed in robots. **Screenshots** ("See it for real"): the Crypto path open at the side of the chart (desktop, 1100 px) and on a phone (390 px wide capture, shown narrow in a phone frame), real captures of a throwaway account (no name shown). Delete-account button label fixed in the same PR (white on the red button, `SettingsModal`). Tests: `HowItWorksPage`, `OpenPathPage` (signed in and out), `howItWorksContent` (counts and lessons pinned to the app), `SiteNav`, `Footer`, `marketRoutes`, `landingParts`, `SettingsModalDelete`. Review items kept from the draft below.

> **Superseded 2026-11-28** ("The learning path for visitors"): a signed-out visitor is no longer sent from the menu's
> **Crypto path** to `/login`; the link opens the learning map over the page, behind a sign-in card. `/path` opened itself
> still goes to `/login`.

#### Earlier the same day: Features page extras (now part of How it works)

Owner requests, visual Q&A answers "faded background on the right" and "the five chart cards". **Learn steps** (`StepFlow`): four boxes in one row from 768 px with an arrow between each; two rows of two on a phone, with an arrow after the first box of a row and a bend where row one ends (arrows are `aria-hidden`; the ordered list and numbers carry the sequence). **Chart cards:** `Feature.shot` puts a cropped real capture (Playwright, signed in, 720 px WebP, 11–19 KB, sized, lazy, `alt=""`) behind the card's right side at low opacity fading toward the text; on a phone it sits behind the lower half. **Practice desk** (`PretendMoney`): a coin stamped PRETEND, the Order & Account panel crop with a "Your $10,000 of pretend money" callout (a narrower crop on a phone via `<picture>`), and the Account Settings dialog crop with the two-step Reset account. The dialog capture's account name was replaced with "trader" in the image (the field is read-only). Tests: `landingParts.test.tsx`.

### 2026-11-22 — The landing and features pages rewritten for a beginner: learning app and real chart

Owner's brief: whoever lands should see within seconds that this is BOTH a learning app (lessons on a real-data chart) and an
advanced real-data chart with account management, drawing tools and virtual money. Plain, fun English for people with zero trading
knowledge; no hype, no profit promises, paper trading only. Branch `feat/landing-features-rewrite`.

**Landing page (live), in order:** hero (one h1, two path cards: "Open the live chart", no sign up, and "Start learning", free
account); "Questions every beginner asks" (accessible accordion, each answer ends in "Start here"); a coin ribbon of the 9 pairs;
"From your first click to your first trade" (a timeline of 8 milestones, in place of the terminal band "The chart's free. So is the
trading desk"); "Learn it. Then try it on real candles." (eight lesson cards drawn with the lessons' own `LessonArt`, in place of
"Advanced Charts"); three real screenshots in device frames; six "where we do better" sections, one per competitor group, each with
an honest "where they are better"; one comparison table. **Pre-launch (`VITE_IS_LIVE` not true):** the Launching Soon hero, the coin
ribbon and the newsletter form only (no sign-up, chart, FAQ or table, because none exists before launch); still `noindex`.

**Features page:** learning first (how a lesson works, the lesson cards, what is covered today), then the chart, the practice desk,
the account, real data, phone, and an accordion of six questions with FAQPage JSON-LD (`SeoHead` gained an optional `jsonLd` prop,
escaped for `<`). Links to `/blog`, `/register`, `/chart`. Footer: Features, Live chart and Blog added beside the legal links, **on the landing and features pages only** (`AuthLayout marketingFooter`); sign-in, register and the legal pages keep their footer.
Titles (about 35 characters, so the search result is not cut): landing "Learn Crypto Trading Free", features "Features: Learn Crypto by Doing". **Pre-launch indexing:** the features page is `noindex` with no FAQ data and says "launching soon" (production is live, so only a pre-launch build is affected); its questions section is hidden then, as on the landing page. `sitemap.xml` deliberately lists `/features` and `/`: a pre-launch build is never deployed to the production domain, so the mismatch exists only in a preview. **CSS tokens (a review finding, fixed 2026-11-22):** the landing, features, accordion and site-nav modules carry no raw colour: borders use the theme variables `--color-border-divider`, `--color-border-card`, `--color-border-hover` (mirrors of `border.*` in `tokens.ts`, added to `index.css` in this change) and `--color-border-input` (already there), and tints are `color-mix` on the brand variables. **Lesson previews:** a failed import or a render error shows one plain, polite status message, "Refresh the page to try again" (no button: a second import of a file a deploy removed would fail the same way, and a reload is the visitor's to do; the error boundary logs both to the console; a failed load stays failed until a refresh, a deliberate trade-off); the new `color-mix` and `--color-border-*` variables follow Tailwind v4's own baseline (Safari 16.4+), which already needs `color-mix`; **supported floor, decided:** Safari 16.4 / Chrome 111 / Firefox 128, with no `rgba()` fallback lines (the app itself already needs them: Tailwind v4's utilities fail below that floor, so a fallback on these pages alone would protect nothing); the scroller is a labelled region only where it scrolls (a phone), and the list carries the name elsewhere. Shadows stay pure black via `color-mix(... black ...)`. **Group cells and their sources:** exchange demos, charting sites, simulator games, journals, bot platforms and prop-firm sims each come from the matching section of the business-strategy report ("Competitive landscape": the group's own heading), read against public pages in November 2026; where a counter-example is likely the cell is a tilde, not a cross. **One inline style, on purpose:** each hero candle carries `style={{ '--i': index }}`, the index its draw-in delay is worked out from in the CSS (a per-element count, not a token value, and fewer lines than 24 `nth-of-type` rules): a documented exception to the inline-style rule. **Comparison table:** each cell rests on the business-strategy report's group-level findings and a read of public pages in November 2026; the owner signs it off before launch and re-reads it each quarter.

**Decisions.** Competitors are groups, never brands, and the page names no brand (a test checks). The blurred "logos" are made-up
CSS shapes with a heavy blur (`BrandMark`), no real logo files. The page's words live in `lib/landingContent.ts` (pages, tests and
JSON-LD read the same text). Graphics: the candle sequence is plain SVG + CSS, drawn once, then the last candle breathes (the motion
sits inside `prefers-reduced-motion: no-preference`); the coin ribbon uses the bundled cryptocurrency-icons (CC0) already in
`lib/cryptoIcons.ts`; screenshots are real Playwright captures of a throwaway account (name scrubbed), 1100 px WebP of 30-48 KB in
`assets/landing/`, lazy with width and height; the lesson row loads late (`LessonPreviewsLazy`: IntersectionObserver plus
`React.lazy`, so the lessons' picture module is off the first load). No third-party illustration library was added and no npm
dependency. Removed with the old page: `AccountUnlocksTerminal` (+ test, + anchor `landing.unlocks.register`) and the unused
`chart.svg`, `papertrading.svg`, `9crypto.svg`, `realtime-data.svg`, `visual-balance.svg`, `hero-mac-app.png`, `hero.png`. New anchors:
`landing.faq.start`, `features.hero.chart`, `features.hero.register`, `features.faq.start`.

**The claims table (what each tick, tilde or cross rests on).** A cell is what most of the group does ("some" = it varies); the
groups' columns come from `reports/Paper trading app business strategy.md` ("Competitive landscape", "Why a user would pick this
app"), read November 2026. Our column, each verified here:

| Row                                  | Us  | Verified against                                                                                    |
| ------------------------------------ | --- | --------------------------------------------------------------------------------------------------- |
| Open the chart with no sign up       | yes | `/chart` is a public route (`App.tsx`); trading there asks to sign in                               |
| No exchange account or ID needed     | yes | Sign-up is email + password only (`RegisterPage.tsx`)                                               |
| Free to practise, no card            | yes | No payment code; Terms: free service                                                                |
| Lessons that end in a practice trade | yes | `learn/path.ts`: lesson 1 ends on the buy practice, then Buy / Sell stops with "what just happened" |
| Crypto futures rules                 | yes | Bybit Parity BP-3 (mark price, liquidation), BP-4 (funding), BP-5 (cross / isolated), this log      |
| Drawing tools and indicators         | yes | `lib/libraryTools.ts`, `lib/indicators/catalog.ts` (9), `INTERVALS` (10)                            |
| Saved record with notes              | yes | Account tabs: Order History, Balance History, Journal (`isUserNote` notes)                          |
| No ads, no push to deposit           | yes | No ad code or affiliate link anywhere in `apps/client`                                              |
| Balance above $10,000 (we: no)       | no  | `STARTING_BALANCE = 10_000` (`engine/types.ts`)                                                     |
| Hundreds of coins (we: no)           | no  | `ALLOWED_SYMBOLS`: 9                                                                                |
| Leverage above 10x (we: no)          | no  | `MAX_LEVERAGE` 10 (2026-05-04 entry)                                                                |

**Refused claims:** a record that helps anyone get funded (the page says the opposite); free replay, a journal with R-multiples and
prop-firm rehearsal (roadmap, not built); "works where exchange demos are blocked" (the Terms exclude some jurisdictions); "history is
never wiped" (not verified); any price, profit or win-rate promise. The lessons row says "as far as we could find": exchange, charting-site and game groups show a tilde (academies, courses and tutorials exist), the others a cross.

**Tests:** `LandingPage.test` (both states), `FeaturesPage.test`, `Accordion.test` (ARIA wiring, keys), `landingParts.test` (table
rows and marks, the three deliberate crosses, path-card links, FAQ buttons, ribbon, candles, timeline, screenshots),
`LessonPreviews.test`, `SeoHead.test`. Checked at 375 / 412 / 820 / 1440 px: no sideways scroll.

### 2026-11-22 — The sneak peek gets its own graphic, and the first cards stop announcing it

Owner, 2026-11-22: the picture on a "What you will learn" card (a road scene, the friends) was drawn for another card and says little
there. Each peek now has **its own graphic, derived from the lesson's topics**, with Pulin or Berwyn pointing at it.

- **The graphic:** `PeekMap` in `LessonArt.tsx`: a numbered path through the lesson's 3 or 4 topics, an icon and a two-line label each,
  in the order of the lines below it. One template, seven art ids (`peekOwnership`, `peekSwings`, `peekStyle`, `peekCoins`,
  `peekStable`, `peekWallets`, `peekFees`); a guide stands in the picture, pointing (they alternate by lesson). Lesson 1's "Meet your
  guides" card is its own peek and is unchanged.
- **The sweep:** the first cards of Lessons 2 and 3 ended on "In the next 9 minutes: …", and Lesson 4's opening text on "Today you'll
  see the difference and find the style that fits you": all three said what the peek says next, so they are gone. Lessons 5 to 8 open
  on the peek itself.
- **Rule:** the lesson-authoring skill's "The opening" section says it; the lesson rules test checks the `peek…` graphic, the pointing
  guide and that no cold open announces the lesson.

### 2026-11-22 — Chapter 2, Lesson 8 "Why sending crypto costs a fee"

The fourth lesson of chapter 2 (its own PR, owner 2026-11-19), built on the owner's goal of 2026-11-22 ("implemented, code-reviewed,
committed and pushed to develop"): the outline, the text and the pictures were drafted and fact checked without a round of owner
approvals, so the owner reads them on the PR. `lesson-fees`, 8 min, 20 screens, step base 60; first step 61.

- **One metaphor, carried from Lesson 5's toll booth:** a block is a bus with limited seats, and the fee is what a payment offers for a
  seat. Berwyn's analogy says where it stops matching (the bus leaves on the network's schedule).
- **Cards:** the sneak peek (card 1), sending has a price, a block is a bus, who picks the passengers (validators; miners on Bitcoin,
  Lesson 2), **Drag and drop** (send to confirmed), why a fee exists (pay for upkeep, stop spam), why it moves (limited seats, demand),
  **Match boxes**, **a real fee spike** (our example: bitcoin's average fee, April 2024), **Do the math** (a $200 send: 2% on a quiet
  day, 64% on the spike day), cheap and pricey chains, a plain send or a swap, **Pick the right ones** (what makes a fee higher), a
  multiple-choice question, plan before you send, then **Your call** ($40 to a friend, a $12 fee: check whether waiting or a cheaper
  chain costs less), two different fees (the practice account's Commission is the exchange's; no practice trade has a network fee), a
  multiple-choice question (which costs the most), summary, close. No practice trade.
- **Text:** fact checked by a technical-writer agent (2026-11-22). Applied: early April's fee is "a few dollars, about $4" (The Block
  gives a 7-day average of $4.11 earlier in April, and a review caught the card rounding it up to $5; the $128 and $35 figures are confirmed); the validator "picks and adds" payments,
  and Bitcoin's nodes check them (Lesson 2); the Commission is simulated here, a real exchange charges it; the second "big fee on a
  small send" question became "which costs the most?", so it no longer repeats Your call. To re-check before a release: the
  "often a few cents a send" line on cheap chains.
- **Our example:** bitcoin's average transaction fee was about $4 in early April 2024, about $128 on 20 April (halving day and the
  launch of Runes) and about $35 on 21 April (The Block and YCharts reports; sources differ by cents with the day's time base). Drawn,
  never a chart, and labelled "drawn from reported averages". The $200 payment is ours.
- **Pictures:** eight new flat drawings in the Lesson 7 style (`LessonArt.tsx`), and two Pick tile icons (`gear`, `moon`). The visual
  Q&A of Lesson 7 stands: no new widget, no new layout.
- **Concepts:** `validator`, `network-fee` (peeks, no article). **Ids:** `lesson-fees` in the client's `LESSON_IDS`, the server's
  `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and `LESSON_FIRST_STEP` (61), and the SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`. It leaves
  the map's "coming soon" list: chapter 2 now shows one lesson and the checkpoint still to write.

### 2026-11-22 — A sneak peek opens every lesson, in place of the guides' chat

Owner, 2026-11-22: the chat between the two guides on the first card told the learner little. A lesson now opens with what the
learner will know by the end.

- **The card:** `preview` on a `LessonCard`: title "What you will learn", the lesson's picture on top, then 3 or 4 short numbered
  lines in the summary's style (visual Q&A, owner 2026-11-22: picture and list, no guide, no paragraph). Drawn from each lesson's own
  recap, so the promise and the summary match. `LessonSheet` renders it; `lesson.preview` is a new guide anchor.
- **Where:** card 1 in Lessons 5, 6 and 7 (it replaces their chat, keeping its picture; none of the three had been released). Card 2 in
  Lessons 2, 3 and 4, after their cold open or opening text (owner's choice). Lesson 1's "Meet your guides" card already lists what the
  learner will learn, so it is its peek and gets no second card.
- **Released lessons 2 to 4 moved:** every screen after card 2 is one place on, so their `stepBase` went from 60 to 100 (the SDK's
  `LESSON_FIRST_STEPS` and the server's `LESSON_FIRST_STEP` 61 to 101), `momentAfter` moved by one, and the replaced versions are
  recorded in the lesson rules test. **Learner impact:** migration `20261122120000_reset_lessons_2_4` deletes every learner's progress
  on Lessons 2, 3 and 4, begun and finished alike, as the 2026-11-16 rewrite did for Lessons 1 to 3. Lesson 1 and the checkpoint are
  untouched, and a passed chapter 1 checkpoint still opens chapter 2. It reaches production with the next release.
- **Rollback:** the API alone may be rolled back (an older API accepts the old steps; the new app's saves for Lessons 2 to 4 above step
  100 are then refused as out of range and the app keeps them on the device). The web app alone may **not**: the new API refuses the
  previous app's lesson saves for Lessons 2 to 4 (steps 61 to 100) as an earlier version, so roll back both, or the API only.
- **Rule:** the lesson-authoring skill has a new section, "The opening: a sneak peek, not a chat", and the lesson rules test checks it
  for every lesson. The chat (`lines`) stays for mid-lesson exchanges; it is never card 1.
- **Tests that named screens:** the sheet tests that point at Lessons 2 and 3 by screen number moved one on; the progress-hook tests
  that used those lessons for their own step maths now use Lessons 5 and 6, whose first step is unchanged.

### 2026-11-22 — Chapter 2, Lesson 7 "Your wallet, your keys: who holds them?"

The third lesson of chapter 2 (its own PR, owner 2026-11-19). `lesson-wallets`, 10 min, 25 screens, step base 60; first step 61. Outline
and text approved by the owner 2026-11-22 (drafts in the git-ignored `guided-learning-topics/notes/`, files 20 to 22).

- **One metaphor, the mailbox and its key** (Lesson 2 taught the private key and signing; the address and the mailbox are introduced here, a built-text review finding): a wallet is a key ring, a custodial wallet is a bank holding your key, a
  hardware wallet is a signing room. Berwyn's analogies each say where they stop matching. Our own characters: **Mira** and
  **Sneaky Sam** (flat pictures, no faces): Sam sees her address and balance but cannot spend without her signature; then her
  phone falls in the sea with no backup of her recovery phrase. Lena and Zoe answer the two wallet-choice questions.
- **Cards:** where your crypto is, a wallet holds keys, address and private key, **Match boxes** (address, private key, wallet,
  signature), what a wallet is for, Mira and Sam, the phone in the sea, custodial and its trade-off (FTX, Lesson 3), non-custodial,
  control and no reset button, then **Your call** (two people forgot their login: only the exchange user can reset), the recovery
  phrase and its three rules, a **Pick the right ones** (where to keep it) and a **Drag and drop** (setting up safely), hot and cold
  wallets, **Match boxes** (wallet for the job), Lena and Zoe, a purse and a safe, a phrase check (a "support" asking for the 12
  words), summary, close. No practice trade: a wallet has no trade, and a card says the paper account is not a wallet.
- **Caps:** this lesson asks eight questions (owner 2026-11-22; the lesson rules test allows eight for it, six elsewhere). Teaching
  cards stay within 16 and 80 words.
- **Pictures** (visual Q&A, owner 2026-11-22): flat shapes, 15 new `LessonArtId`s in `LessonArt.tsx`. Hot wallets are amber with
  signal bars and an "online" tag, cold are purple with a padlock and an "offline" tag (the tags carry it, never colour alone). The
  recovery phrase card shows twelve numbered slots, never real words. **The hardware wallet is generic** (a rounded slab with a
  screen and two buttons): no licence covers a real maker's shape, name or logo (Ledger's marks are Ledger SAS's, its public brand
  terms cover partners and resellers; Trezor's manual was only reached second-hand and its model names are registered). The owner
  chose generic over asking the makers, 2026-11-22; written permission would allow a swap later.
- **Text:** fact checked twice by a technical-writer agent (the draft, then the built lesson). Applied from the first: the
  safe-deposit-box analogy replaced by a bank account (a real box needs the customer's own key and deposit insurance does not cover
  its contents); "no company can stop you signing" plus the stablecoin-issuer freeze (ties to Lesson 6); the recovery phrase "rebuilds
  that wallet's keys in a compatible wallet" and may be typed to restore your own wallet; cold wallets "keep the key away from the
  internet, usually a hardware wallet"; FTX "froze withdrawals and went bankrupt"; balances are public and linkable.
- **Concepts:** `wallet`, `recovery-phrase`, `hardware-wallet` (peeks, no article); the Pick quiz has six more tile icons.
  Proposed Blog posts (not linked from the lesson): "Custodial or self-custody: choosing a wallet" and "Your recovery phrase, safely".
- **Ids:** `lesson-wallets` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and `LESSON_FIRST_STEP`
  (61), and the SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`. It leaves the map's "coming soon" list: chapter 2 now shows two
  stops and the checkpoint still to write.

### 2026-11-18 — The Blog: the articles leave the lessons, and the public header gets Product, Blog, About us, Support

Plan: `docs/BLOG_PLAN.md`; built in one PR on `feat/knowledge-base`. The nine articles (the old knowledge base)
moved to a public **Blog** and are **no longer linked from any lesson, card, summary, panel or path**.

- **The Blog** (`blog/posts.ts`, `ArticleBody`, `pages/BlogIndexPage`, `BlogPostPage`): `/blog` is a card grid
  (three columns, one on phones); `/blog/<id>` is a 720 px column with the article, a quick self-test, folded sources,
  "← Blog" and two more articles. The id is the URL (kebab-case). An unknown id goes back to `/blog`. `SeoHead` per
  page; **no sitemap entries yet** (a second PR: sitemap, structured data, prerendering decision).
- **The header** (`components/SiteNav.tsx`, in the marketing `TopBar` only): **Product ▾** (Chart, Features), **Blog**,
  **About us**, **Support**; text links from md up, one menu button and a full-width sheet below it; Esc and a press
  outside close what is open. `/about` and `/support` are `ComingSoonPage` (noindex) until written. The dashboard bar
  has no nav; legal and auth pages keep their own chrome.
- **Shared widgets** (`components/widgets/`): the interactive pieces (SunCoin notebook, order book, block chain …) are
  rendered by the Blog's articles and by lessons' Try it, one component each.
- **Lessons without articles:** `LessonCard.more`, the `article` / `section` fields of `CanDo` and the recap
  highlight, and every "Read more" are gone. **`[[term]]` peeks stay** (definition and "think of it as"), with no
  article behind them: `Concept.article` and `practisedIn` are removed, `graph.ts` keeps concept ↔ lesson.
- **Removed:** `ArticleDrawer`, `articleStore`, the Library tab (its habit badges are now the **Habits** tab,
  `learn/HabitsTab.tsx`), the article drawer / library anchors, and their tests. New anchors: `nav.product(.item)`,
  `nav.blog`, `nav.about`, `nav.support`, `nav.menu(.sheet)`, `blog.list`, `blog.card`, `blog.back`, `blog.more`,
  `page.coming-soon`.
- **Docs:** `UI_REPRODUCTIONS.md` (the Library steps are the Habits and Blog steps; the header check),
  `SEO_READINESS.md`, the lesson-authoring skill ("Terms and peeks").
- **Known gaps:** the articles were written beside the lessons and read oddly alone in places (a standalone editing
  pass is a later PR); no e2e test walks `/blog` or the header yet; About us and Support content.

### 2026-11-18 — Chapter 1 finished: four lessons, two practice stops and a ten-question checkpoint

Chapter 1, "Start here: crypto and trading basics", is done. New chapters are made fresh from the benchmark's next
unit, with this one as the working pattern (the lesson-authoring skill holds the rules).

**What ships (the map's seven stops, `learn/path.ts`):**

| Stop                                    | Id                                  | Notes                                                                  |
| --------------------------------------- | ----------------------------------- | ---------------------------------------------------------------------- |
| Lesson 1, Up, down and your first trade | `lesson-01`                         | Buy / Sell, long and short, 24/7, risk; ends on the buy practice       |
| Lesson 2, Money nobody controls         | `lesson-ownership`                  | The ledger, nodes, blocks, no one in charge                            |
| Lesson 3, News, swings and traps        | `lesson-02`                         | Why prices swing, thin and deep markets, scams (id kept as stored)     |
| Buy your first coin / Sell it           | `buy-first-coin`, `sell-and-review` | One job each; Sell needs Buy done                                      |
| Lesson 4, Trader or investor?           | `lesson-04`                         | Draw a line, Pick the right ones, Lena and Zoe; no practice, no Try it |
| Chapter 1 checkpoint                    | `checkpoint-ch1`                    | See below                                                              |

- **The checkpoint** (`learn/checkpoints.ts`) was cross-checked with the benchmark's (10 multiple-choice questions, no
  stated pass mark, no explanations, all about trading mindset). Now **ten questions, pass at eight (80%, as the old
  four of five), version 3**: our five (the ledger, a plan's rule, what sets the price, a forecast isn't a fact,
  fees on a round trip) plus five new, in our own wording: going short, the market that never closes, a thin market,
  a "can't lose" coin, investor versus trader. Dropped from the benchmark: take-profit and "why a plan" (covered by our
  plan question), liquidity's definition (we ask it as the thin-market case), a bare definition of trading and "low
  volatility" (our fees question covers a flat price). **Version 3** is raised in the SDK's `CHECKPOINT_VERSIONS`
  and the server's `CHECKPOINT_VERSION`, so a pass of the five-question set no longer counts, and the server refuses
  an earlier version with a 409. Each question names the lesson it was taught in, for the Review button.
- **Cleanup:** the chapter's working notes (comparisons, outlines, drafts) in the git-ignored
  `guided-learning-topics/notes/` were deleted; the screenshot folders stay until the owner says they can go.
  `docs/` was reviewed: `GUIDED_TRADE_MVP.md` stays (`guide/tours.ts` and `UI_REPRODUCTIONS.md` still point at its
  anchors and scenario format; its two MVP tours are marked superseded), `PRIVACY_NOTICE_1_3.md` is the owner's
  unsent draft, and the other plans are not about chapter 1. `UI_REPRODUCTIONS.md` now says seven stops, 14%, and
  the checkpoint's eight of ten.
- **Known gaps:** no e2e test walks Lesson 4 or the full checkpoint; the checkpoint's draw and tile formats are not
  used (multiple choice only, as the benchmark's).

### 2026-11-18 — Lesson 4 "Trader or investor? Find your style", Draw a line, Pick the right ones, Lena and Zoe

The fourth lesson (`lesson-04`), on trading versus investing, written from the owner's Lesson 6 folder of
screenshots (concepts only: our own wording, examples, pictures and data). Owner decisions this day: take concepts
1–14, no reward / XP / leaderboard screens and no streak goal picker; the lesson sits **after the practical stops**
in chapter 1 (`learn/path.ts`); no practice trade, so **no Try it screen** (`tour`, `tryWidget` and `tryIntro` are
all absent and `lessonScreens` leaves the screen out). Ids added everywhere a lesson id is checked: client
`LESSON_IDS`, server `LEARN_ITEM_IDS` / `LEARN_LESSON_IDS` / `LESSON_FIRST_STEP`, the SDK's `LEARN_ITEM_IDS` /
`LESSON_FIRST_STEPS` (first step 61, `stepBase` 60).

- **Draw a line** (`format: 'draw'`, `DrawQuiz.tsx`, `drawGrade.ts`): one freehand line over a dated chart, a trash
  button that clears it, "Stuck? Use a hint", Check. Graded against the buy and the sell (their dated closes, in
  pixels) and, for a freehand line, against the closes between (mean distance within 15% of the height); "Right."
  shows the answer path, "Not quite." offers Try again. After the **third** "Not quite." the card shows the answer for them: **a solid green line from the Buy to the Sell with a dot and a label on each, over a dark halo, the learner's own line dimmed to 35%** (it was a thin dotted line that nobody could see, 2026-11-18) ("That's three tries. Here's the answer."), offers no more tries and lets them on (`MAX_MISSES`, `AnswerResult`'s `revealed`); only this board has it so far. Keyboard and screen readers: Left / Right move a marker over
  the days, Enter places the buy and then the sell (graded on the two ends). A resize clears the line; a line holds at
  most 600 points. `LessonChart` takes `tall` and `onReady`.
- **Pick the right ones** (`format: 'pick'`, `PickQuiz.tsx`): a 2 × 3 grid of icon tiles (Phosphor duotone), pick
  exactly the number marked right, ✓ / ✕ with words, Try again. Right when every pick is a right tile.
- **Lena and Zoe** (`LessonArtId` `friends`, `lena`, `zoe`; `LessonQuestion.art`): our human pair, Open Peeps (Pablo
  Stanley, CC0, read 2026-11-18) peeps 38 and 67 recoloured by role with natural colours (a real skin tone, dark ink, sage and amber clothes; the first white-line-on-purple version was redone 2026-11-18), each on a pastel disc
  an accent halo (Lena green, Zoe amber). Files and licence in `assets/illustrations/open-peeps/README.md`.
- **Our own data** (Bybit BTCUSDT perpetual daily closes, fetched and fact-checked 2026-11-18): the traced trade
  8 → 22 Apr 2025 (+22%), a trader's day 22 Apr 2025 (+8.03% low to high) and an investor's year 1 Nov 2024 → 1 Nov
  2025 (+58.35%), all flagged as hindsight. The sums are pinned in `lessons.test.ts`. Terms on cards 6–8 stay
  unlinked: there is no article on technical or fundamental analysis or diversification yet (a later job).
- **Skill** (`.claude/skills/lesson-authoring`): the draw-a-line design, Pulin = the bull and Berwyn = the bear, the
  fresh human pair with its IP guard, and the library choice are recorded there.
- **Known gaps:** the e2e smoke doesn't walk Lesson 4; the benchmark's recap quiz after the lesson was not in the
  screenshots, so none is written.

### 2026-11-17 — Lessons 1–3 after release: one label set, Try again, the math, the glasses, what just happened

The owner's ten tasks after the Lessons 1–3 release (screenshots; the new rules are in
`.claude/skills/lesson-authoring` and hold for every future lesson). **No screen added or removed:** `stepBase` and
`LESSON_FIRST_STEP` stay, nobody's progress resets. Ships with the other fixes on `fix/lessons-after-release`.

- **Bold and italic render** (`learn/RichText.tsx` over `parseInline` in `learn/terms.ts`): `**word**` and `*word*`
  showed their asterisks on 80+ lesson lines; a `[[term]]` in a guide's line showed its brackets. One renderer now
  serves the articles, card text, the guides' lines (their terms open the peek; `cardTermIds` counts them for the
  two-terms rule and the graph), points, recaps, quiz context, plans and Whys, and the cold open's facts. Never HTML.
- **One label set** (`LESSON_LABELS`): Continue, ← Back, and Finish lesson on the summary, in every lesson. The 51
  per-card labels and `LessonCard.nextLabel` are gone. The close keeps its way on (the next lesson, Finish for now)
  and the Try screen its Show me / Skip this part.
- **Lesson 2's summary** shows its three points plainly; the staged birth of Bitcoin is dropped (2008 and Lehman
  stay on the lesson's own card). `GenesisReveal`, `BirthStory`, `BITCOIN_BIRTH` and `lesson.genesis` are deleted.
- **Try again until right**, on every lesson question: after "Not quite." and the Why, Try again
  (`lesson.retry`) clears the answer and empties the board; Continue waits for a right answer; Back off a wrong
  answer clears it. Checkpoints are unchanged (scored, one go).
- **The math** (`LessonCard.math`, `MathBreakdownView`): a guide in glasses says "Let's do the math", then numbered
  steps, one operation each with its result, then the answer set apart. On Lesson 1's The result (rewritten around
  it; the hindsight line dropped: 166%, $2,656 after two 0.1% fees, $1,656 profit), The catch (the 0.01 BTC short:
  $648.94 → $189.65, $459.29, 70.8%) and Smaller coins (SOL −29.0%), and Lesson 3's Big swings (−32.9%), A market
  shock (−22.8%) and Up, then down (−53.2%). Every figure recomputed from the cards' candles (noted beside each).
- **The glasses** (`Guide` / `GuideFigure` `glasses`): thin round frames in the face's line colour, on either
  guide, per card. **The analogy** (`LessonCard.analogy`): Lesson 1's Going short now explains shorting as
  borrowing a game, selling it, buying one back cheaper, returning it and keeping the difference, told by Berwyn in
  glasses in place of the guides' exchange; it says a perpetual borrows nothing.
- **What just happened** after every practice trade: `practice-buy` → `review-buy` (Assets, Bitcoin's row, its
  Unrealized PnL), `practice-long` → `review-long` and `practice-short` → `review-short` (Positions, the position's
  row), each ending "Back to the lesson"; the lesson resumes one screen on. Chained chapters (each ≤ 5 steps),
  existing anchors, phone-ready, not saved or reported.
- **Pictures on top, text below**, already the sheet's layout: a test now checks every card. New illustrations are
  candidates for the owner, not drawn.
- **Later the same day (owner's decisions, 2026-11-17).** Still no screen added or removed.
  - **Lesson 3's math, reviewed:** kept on Big swings (the text gives no percent; the sum is where "a third", the
    sizing rule's number, comes from) and on Up, then down (the text says only "more than half"; the sum proves
    53%). Removed from A market shock: its text already states "down about 23%", it was the third identical sum in a
    row, and the card's point is one company shaking the market. `lessons.test` holds which are kept and why.
  - **Lesson 3's close** (no way on) says **Finish lesson** (`LESSON_LABELS.finish`), not "Finish". A close with a way
    on keeps "Lesson N: …" and "Finish for now"; the Try screen keeps Show me / Skip this part.
  - **Lesson 2's plain ending** (no highlight) stays as it is.
  - **Pictures that tell the card:** seven new `LessonArt` drawings, our own shapes in the existing style, token
    colours only, no new library, asset or animation. Lesson 1: Up or down (`threePaths`: climbs, slides,
    sideways), Buy and Sell (`buySell`: money for a coin and back), Close it to keep it (`closeToKeep`: +$120 on
    paper, then locked in), Going short (`shortGame`: the analogy's $60 → $40, $20 kept), The market never sleeps
    (`alwaysOpen`: a shop's week of hours against 24/7). Lesson 2: The hash links the chain (`hashChain`) and Sealed
    by hard work (`sealBroken`: one number changed, every later block broken). These are announced to screen
    readers (`role="img"` with their `ART_LABELS` line); the older decorative pictures stay hidden. The benchmark
    course's screenshots were looked at only for which kinds of cards get a picture, never for its drawings.
- **Fact check applied (2026-11-17, a technical writer's review; the owner decided each item).** Still no screen
  added or removed, nobody's progress resets.
  - **Lesson 1's worked long is a spot buy, so it quotes Bybit BTCUSDT spot closes** (it quoted the perpetual's):
    2 Oct 2023 $27,499.97 (written $27,500), 13 Mar 2024 $73,079.40 ($73,079). The math, recomputed: 73,079 −
    27,500 = 45,579; ÷ 27,500 = 1.657; 165.7% ("about 166%"); $1,657 gain, $2,657 before fees, × 0.998 ≈ **$2,652**,
    about **$1,652 profit**. A `ChartScene` may name its Bybit `category` (`spot` | `linear`, default `linear`, so
    every other scene is unchanged); `lessonChartLoader` passes it to `getCandles` and keys its cache by it.
    `LONG_2023` reads spot, its markers "Buy $27,500" and "Sell $73,079".
  - **Going short:** the analogy ends "Our perpetual borrows nothing: you put up USDT as margin, the contract
    settles the difference in USDT, and while it's open you pay or receive a small funding fee." The card's text
    and analogy were trimmed to stay within 80 words. **The catch:** "the exchange closes a losing short before your
    margin runs out (liquidation), and that margin is lost".
  - **One phrase for closing a position:** "the ✕ (Close) at the end of your position row" (Lesson 1's Close it to
    keep it), "of the row" in `review-long` / `review-short`.
  - **`review-buy`:** you paid $100 and hold about $99.90 of Bitcoin (Spot's 0.1% fee is taken in the coin); Avg cost
    is what you paid per coin, fee included; Unrealized PnL is before the selling fee. **`review-long`:** Unrealized
    P&L moves with the Mark Price (not "every tick").
  - **Lesson 2's summary, Why Bitcoin exists,** now opens with the why: "Bitcoin was made so people can pay each
    other online without trusting a bank in the middle." (Read more: `bitcoin-story#plan`, a new section id). "No
    one is in charge: the network agrees." opens `bitcoin-network#answered` (it opened the story's timeline). Four
    points on the same one screen.
  - **Lesson 3:** Bitcoin with a capital B throughout (the cold open: "One Bitcoin for $8,200"); Big swings, both
    ways: "as low as $28,800 on Bybit's perpetual chart", and "It can swing up just as hard, often without warning,
    so no one can reliably time it."

### 2026-11-16 — Lessons 1–3 rewrite: new quiz formats, practice trades, the streak screen, and Lesson 1

The owner's makeover of Lessons 1–3 (`.claude/skills/lesson-authoring`; plan and drafts in the git-ignored
`guided-learning-topics/notes/`): the same concepts and length as the benchmark course, in our words and examples.

- **Quiz formats** (visual Q&A, owner): **Choose buy or sell** (the chart with the plan's price as a dashed line,
  the plan, Buy and Sell filled like the phone trade bar; the Why points at the plan; a frozen chart then plays on,
  "What happened next (the plan doesn't depend on it)"), **Drag and drop** (numbered slots; drag, or tap a step then
  a slot) and **Match boxes** (two columns, tap to pair, numbered chips). Quizzes can sit between cards
  (`LessonCard.quiz`). Each format's rules are in `lessons.test`.
- **The caps are raised** (owner): up to 16 teaching cards and 2–6 questions a lesson (were 6 and 2–3).
- **Practice trades from a card** (owner): a Buy, Long or Short card offers a guided paper trade on the real chart
  (`practice-buy` on spot, `practice-long` / `practice-short` on the USDT Perpetual); the lesson waits and then goes on
  at the next screen. Not saved or reported as tours of their own. The lesson waits through a tour chain
  (buy → sell) too.
- **Tours on phones** (owner): steps can be phone- or desktop-only; phone-ready tours open the form from the
  bottom bar, so a lesson's Try is offered on phones; the primer (hover steps) still needs a larger screen. An order
  step counts as done when the phone's order sheet closes after the submit.
- **The streak screen** (visual Q&A, owner): after a signed-in learner presses the close's button: a flame, the
  streak counting up, this week's days (`GET /api/learn/habits` adds `thisWeek`), then Continue. Not a screen of its
  own (the funnel's steps don't move). Once per lesson run; ✕ or Esc on it only finish. The days are the learner's
  own: the client sends its IANA time zone (an `X-Time-Zone: Europe/Zurich` header, the SDK's default), so the dots, the streak and
  the learning days follow the learner's calendar, each day with its own date's offset (a daylight-saving change
  moves nothing). A day counts with any learning event on it but a rating (a start, a step, a close, a finish; all read in one
  query, as a learner never holds more than 500 events). The streak screen reads the habits at once: the lesson's own start already counted today (only a run
  carried past midnight shows its new day on the next read). UTC when absent or unknown (an odd device zone never fails
  the request), and the zone is never logged: a header, never the URL, which the request log records (privacy
  policy 1.6 says so; every authenticated read already makes a CORS preflight, so the header costs
  no extra request). Formatters are kept for zone names Intl returns (capped at 1,000; other text is worked out once into a
  capped map and never kept as a zone), and each quarter hour is
  formatted once per request (every zone's offset is a whole number of quarter hours). `thisWeek` is optional
  in the SDK: an API rolled back on its own doesn't send it, and the dots then show no days.
- **Everyone's progress on Lessons 1–3 is reset** (owner: begun and finished alike), by the data migration
  `20261116200000_reset_lessons_1_3`; the ids stay. So that a tab or a cached PWA still on the old lessons can't undo
  it, a lesson's start and finish carry the funnel step (a finish: its last screen's, kept in the row as its
  version), and the server answers 409 to one below the current version's first step (`LESSON_FIRST_STEP`, 61 for
  all three; the SDK's `LESSON_FIRST_STEPS` holds the client and server copies together). Fly runs the migration
  before the old API machines are gone, so the reads guard it too: `GET /progress` leaves out a lesson row with no
  step or an earlier one, and a start replaces such a row (only once a start neither creates nor raises a row, so
  the write every screen makes costs no extra query). A lesson can't be dismissed (such a row would have no
  version). An old-version Lesson 1 finish that lands after the migration still keeps the welcome card shut (GET
  answers a dismissal for it, as the migration does for earlier finishes). **Rolling this release back: the API alone, or both** (`git.md`'s emergency
  playbook). The previous API refuses the new app's lesson finishes and checkpoint passes (they carry a step): the
  app keeps such a refused one on the device per account (`learn/pendingDone.ts`, validated and capped) and sends
  it again each time the progress loads, until it lands (a 409, told apart by status, drops it; it shows as done
  once saved). A lesson's steps stay within one version's span (`LESSON_VERSION_SPAN`, 40), which the server
  refuses past, and a rebuild raises `stepBase` by at least that; every Lesson 1 finish saves the welcome card's
  dismissal with it. A learning day is one with any learning event but a rating (closes count too: a run carried on
  past midnight marks its second day when it ends). The web app alone is not safe: the new API
  refuses the previous app's lesson saves as an earlier version. A normal release deploys the API just before the
  web app; the old app's saves in between are the ones the reset was made to refuse.
- **Lesson 1, "Up, down and your first trade"** (owner-approved outline and draft, fact-checked by a technical
  writer against our Bybit candles): profit up or down, Buy and Sell, two Choose buy or sell quizzes, a worked long
  (BTC 2 Oct 2023 → 13 Mar 2024, spot) and short (10 Nov 2021 → 18 Jun 2022, perpetual: a contract, with
  liquidation), closing a position, long/short/stay out, Your call "decide when and why before you click", 24/7, BTC
  vs SOL (−19% vs −29%), risks and scams, a Try it that opens and closes a paper trade. `stepBase` 60. Its money and
  trust cards (Nora's notebook) move to a later lesson; their articles stay (`money-101` says so). Four summary lines
  have no article yet (plain text, owner). Unit 1 is now **"Start here: crypto and trading basics"**.
- **Lesson 2, "Money nobody controls"** (owner-approved outline and draft, fact-checked): the genesis block's
  headline as the cold open, 2008, the white paper and block 0, one ledger with many copies (a class score sheet),
  sending, the two checks, blocks, proof of work, the hash, a Drag and drop (a payment's journey), decentralized
  (21 million, an open ledger), Match boxes (network parts; Bitcoin's features), borderless, liquidity, programmable
  networks, NFTs, Your call (one copy against thousands), the `block-chain` Try it, and the birth story staged in the
  summary. `stepBase` 60. Its keys and custody cards (James Howells, Sneaky Sam, the phone in the sea) move to a
  later lesson; `mailboxes-keys` and `getting-bitcoin` say so; the Howells photo and the drawings only those cards
  used are deleted (git keeps them).
- **Lesson 3, "News, swings and traps"** (owner-approved, fact-checked against our candles): the $8,200 cold open
  and the volatility card kept; news, the April 2024 halving both ways, the ETF Your call kept, hype, candles, FTX
  (November 2022, −23%), a plan beats panic, April → July 2021 (−53%), thin or deep, the $8,200 moment explained,
  Bitcoin is deep, Match boxes (situations), a rug pull told generally, the checklist, and a Drag and drop (a rug
  pull's steps). `stepBase` 60. The benchmark's company and token examples are gone; the two-queues card moves to a
  later lesson (the order-book widget and its article stay). **No way on from its close** (review): Lesson 1's Try
  already runs the buy and sell tours, so the close just finishes and the path shows what's next. A lesson's way on
  is now only ever the next lesson (`next: LessonId`); the close's tour way on and `lesson.next-tour` are deleted.
- **The Chapter 1 checkpoint** (was "Foundations checkpoint"): its recovery-phrase question went with keys and
  custody to a later lesson; in its place, "your plan says sell below $50,000" (taught in Lesson 1). **Earlier passes
  are cleared** (owner 2026-11-17, migration `20261117090000_reset_checkpoint_ch1`): every learner takes it again,
  and a learner already in chapter 2 finds it closed until they pass. A pass carries its question set's version as
  `step` (the client's `version`, the SDK's `CHECKPOINT_VERSIONS`, the server's `CHECKPOINT_VERSION`); the server
  refuses one from an earlier set with 409 and ignores such a row on reads, as it does a lesson's.
- **The admin funnel**: a tour's steps in the order it runs them, phone-only and desktop-only steps marked; a
  rewritten lesson's started / finished totals are labelled "(totals: all versions)", since those events carry no
  step (the old versions' events are kept, as they were for the pilot).
- **The path's chapter overview** lists each lesson's summary lines ("What you'll learn").
- **Release** (owner): the new Lesson 1 ships as soon as it's written, which ends the voice-pilot measurement early;
  the funnel before and after still shows the pilot's first days.

### 2026-11-16 — The benchmark-name check: local git hooks; CI test steps

🔐 IP: nothing committed or pushed may name the benchmark course (owner 2026-11-16: git checks only).

- **`scripts/denylist-check.sh`** reads the owner's git-ignored list (`guided-learning-topics/notes/denylist.txt`;
  a worktree falls back to the main checkout's). The hooks call it through `.husky/denylist.sh`, which runs the copy
  in the checkout being committed in:
  - `pre-commit` (`staged`): added lines and new file names; during a merge, only the person's resolution;
  - `commit-msg` (`msg`): an early check that skips comment lines;
  - `pre-push` (`push`), the authority: every new commit's stored message, added lines and new file names, an
    annotated tag's message, and a new ref's name. What `origin` (and the remote pushed to) already has isn't new; a
    rebased copy of a public commit (the same verbatim patch id) isn't rescanned.
  - Not covered: what `gh` publishes, `--no-verify`, the web editor, a clone without the list. The lesson-authoring
    skill says how to write that text.
  - Tests: `scripts/denylistCheck.test.mjs` (`pnpm test:scripts`).
- **Hook setup unchanged:** the hooks run where husky is set up (`core.hooksPath`). A `prepare` installer was tried
  and dropped: rewriting a path that every worktree shares caused more failures than it fixed.
- **CI:** the type-check is a step per package (server, e2e; the client's runs in its build), and `test:coverage`,
  `test:hooks` and `test:scripts` are separate steps, so one failing never hides another.
- **Overrides:** `pnpm-workspace.yaml`'s `overrides:` block was deleted. pnpm used `package.json`'s list (the
  lockfile matched it, not the block), so it pinned nothing.

### 2026-11-16 — Claude Code only: AGENTS.md merged into CLAUDE.md; the opencode leftovers deleted

The owner develops with Claude Code only, so the cross-tool and opencode files went (owner's rule: delete what we
drop):

- **`CLAUDE.md` is the one entry point.** It now holds `AGENTS.md`'s quick commands, monorepo layout, chart and
  drawing architecture, and chart and environment quirks, refreshed (the CI line, the skill count). What the rules in
  `.claude/rules/` already load (TypeScript strict mode, code style, Zustand, tests, design tokens) isn't repeated.
  `AGENTS.md` is deleted, and every reference to it updated (`CONVENTIONS.md`, `git.md`, `design.md`, the
  session-start hook, the skills, `TV_LICENSE_MIGRATION_PLAN.md`).
- **Deleted:** `opencode.json`, and `mcp-servers/figma`, the local Figma MCP server only opencode started (its
  workspace entry, and the overrides that existed only for its dependencies: `@modelcontextprotocol/sdk`, `hono`,
  `@hono/node-server`, and `body-parser` and `proxy-addr` for its `express`). The `js-yaml` override went too: it
  already pinned nothing (no package in the lockfile). The audit stays clean.
- **Figma:** `design.md` and `figma-theme-source` now use Claude Code's Figma connector (`create_session`, then
  `get_metadata` / `get_screenshot` / `get_design_context` / `get_variable_defs`).
- **`technical-analyst`** reads a pasted chart directly (it routed images through an opencode plugin and a Grok
  sub-agent). **`session-bootstrap`** names Claude Code's tools and points at `CLAUDE.md` for the quick commands.

### 2026-11-17 — One job per practical lesson: Buy buys, Sell sells, each ends with a walkthrough

The owner's request ("single responsibility practical lesson"). Tour ids are unchanged (`buy-first-coin`,
`sell-and-review`), so nobody's progress resets; no lesson screen is added or removed.

- **Buy no longer hands over to Sell.** `buy-first-coin` places the order, then chains to `review-first-coin`, a look
  at the coin bought in the account panel: the Assets tab, Bitcoin's row (the fee taken in the coin, Avg cost) and
  its Unrealized PnL. Its steps come from the same builder as the card's practice buy (`review-buy`, one wording);
  only the last button differs (Finish, not "Back to the lesson"). The Place step now ends "…until you close it by
  selling. Next, a quick look at where it shows up." (it said "in the next tour"). Lesson 1's Try runs this alone; its
  intro now says selling is its own practice on the map.
- **Sell is its own map stop**, locked until Buy is done (`NEEDS_DONE` in `learn/path.ts`), even with Buy skipped or
  the chapter tested out; its locked note names Buy. The stops after it aren't held up. A learner who reaches it with
  no Bitcoin (sold elsewhere, or from a failed checkpoint's Review) sees, on the Sell-button step, "None there? You
  need some to sell: do “Buy your first coin” on the learning map first…". A hint, not a button: a tour step has no
  action of its own, and adding one would be a UI change for the visual gate.
- **Sell's walkthrough**, in two chained chapters after the sell (five steps at most each):
  `review-sell` (Assets: the Bitcoin row gone, USDT back; Order History: the sell's Side, Type, Qty, Fill Price,
  Status and Commission) and `review-sell-result` (the account summary's Realized P&L, fees included and now real;
  Balance History: Balance Before, Balance After, Realized P&L and Action; the fees card and the "Check yourself"
  quiz, unchanged). The Realized P&L figure got its anchor, `account.summary.realized-pnl`.
- **Saved and reported as before:** each lesson is marked done (and counted in the funnel) when its own tour ends, at
  the order; the walkthrough chapters, like a practice trade's, are neither saved nor reported. The quiz's steps
  (`sell-and-review.4`, `.5`) are no longer in the funnel.
- **The rule for every future lesson** is in `.claude/skills/lesson-authoring` (Practice trades): every practical
  lesson and every card's practice trade ends with a walkthrough of what it changed, pointing at the important rows
  and columns, and no hand-over chains two practical lessons.

### 2026-11-17 — A picomatch advisory accepted (no fixed version)

On 2026-11-17 `pnpm audit --audit-level=high` began to fail on GHSA-fc5q-39xc-vjpf: a ReDoS in `picomatch` with
every version up to 4.0.7 (the latest) vulnerable and no fixed one. Every commit hook and CI run in the repo stopped.

- **Reached only through tooling:** its consumers in the lockfile are `vite`, `vitest`, `lint-staged`, `tinyglobby`,
  `fdir` and `@rollup/pluginutils` (via `vite-plugin-pwa` → `workbox-build`), all dev or build tooling, with
  patterns from config. `pnpm why picomatch -r --prod` finds no production path. The latest releases still depend
  on it, so no upgrade or override could clear it.
- **Kept honest:** the ignore is by advisory id, so `security.md` asks for `pnpm why picomatch -r --prod` to be
  re-checked whenever a production dependency changes.
- **Owner's decision:** accept this one advisory. It is listed in `package.json`, `pnpm.auditConfig.ignoreGhsas`,
  and `.claude/rules/security.md` (Supply-chain) records the exception and its terms.
- **To undo:** once a fixed `picomatch` exists, delete the entry and add an override floor.

### 2026-11-17 — The Playwright jobs pinned to Ubuntu 24.04

`ubuntu-latest` moved from Ubuntu 24.04 to 26.04 on 2026-11-17. On release #302 (Lessons 1–3), the "E2E full set"
failed `[13.3.1][4.6]` on WebKit twice: every click took seconds and the reset's 3 s confirm window ran out.

- **The cause was the image, not the release.** Every WebKit test ran 2–4× slower than on the last green run (median
  2.2×; Chromium about 1.35×).
- **Checked locally:** on macOS, the release and `main` ran at the same speed, test for test, in WebKit and in Chromium.
- **What changed:** every workflow that runs Playwright is on `ubuntu-24.04`: `ci.yml`, `e2e-nightly.yml`,
  `prod-smoke.yml` and `deploy.yml` (its post-deploy smoke; a smoke timing out on a slower image would block a
  deploy). The rest run no browser. Moving to 26.04 is a deliberate change later, with a full-set run to compare.
- **Reverted:** a first guess (#303: WebKit holding back a background tab's frames, so the test brought tab A to the
  front) didn't help and has been undone.

### 2026-11-13 — Housekeeping: the TradingView mirror deleted, dependencies updated

- **`tv-website-full/` deleted** (owner). It was a 15 MB local copy of tradingview.com, git-ignored and used by no
  code. The sale-readiness report had flagged it as an IP risk. Its entries are gone from `.gitignore`,
  `.prettierignore` and `eslint.config.js`. The 27 MB `www.tradingview.com.har` recording of its network traffic,
  which the same report flagged, was deleted on 2026-11-16 (owner), with its `.prettierignore` and `eslint.config.js`
  entries. `*.har` stays git-ignored as a safeguard: a HAR recording captures cookies and tokens.
- **Dependencies:** every package moved to its newest minor or patch version (`pnpm update -r`), skipping releases
  younger than 7 days (`--config.minimum-release-age=10080`, a guard against a freshly compromised version). The
  audit shows no high or critical findings.
  - `ws` 8.21 → 8.22 now completes the close itself right after a protocol error. `wsLogging.test` no longer
    assumes the close waits for a terminate. Its real check is unchanged: exactly one error line and one close
    line, with the real close code.
  - Prettier 3.8 → 3.10 puts short union types on one line. 17 tracked files were reformatted, in a commit of their
    own.
  - **Major versions** (owner: "do d", one commit per group, each run against the full gates):
    - server: `@fastify/rate-limit` 11, `@fastify/swagger-ui` 6, fastify-plugin 6, dotenv 18, ioredis 6, uuid 14.
      A boot on a spare port showed `/health`, Swagger UI, and the global (100/min) and per-route (20/min) limits
      still applied. ioredis and uuid aren't imported anywhere: candidates for removal.
    - test tooling: Vitest 5 with coverage-v8 5, jsdom 31, lint-staged 17. `@types/node` is 24 everywhere, matching
      the Node 24 runtime (Vitest 5 wants 22+). jsdom 31 serializes a third as `0.333333fr`, like a browser, so the
      layout test expects that.
    - client: framer-motion 14, `@hookform/resolvers` 7, vite-plugin-pwa 2. The PWA build still precaches 84 files,
      and a lesson's animations run with no console errors.
    - **Held back:** TypeScript 7 (`typescript-eslint` supports up to TS 6.0) and Prisma 8 (still a release
      candidate).
    - Local note: a Stryker dry run fails on `bybitSpec.test.ts`, which imports `generated/` from outside the
      sandbox. The failure is the same on Vitest 4, so it predates these updates. The weekly job's last two failures
      were an audit finding at the time, not this.
- **Local dev after switching branches:** a branch that adds migrations needs `npx prisma migrate deploy` (in
  `apps/server`) on the dev database. The owner's login answered 500 ("column `reuseCount` does not exist") until
  the three new migrations were applied. Production is unaffected: Fly runs the migrations before each deploy.
  - **Update 2026-11-16:** run Prisma from `apps/server`, or as
    `pnpm --filter @crypto-dashboard/server exec prisma migrate deploy` from the root. Never `npx prisma` from the
    repo root: there is no local Prisma there, so npx fetches the newest one (Prisma 8).

### 2026-11-13 — Meet your guides: the hellos wrap instead of being cropped

Owner's report: Lesson 1's longer pilot hellos ("Hi, I’m Pulin. I ask the questions you’re too polite to ask.")
didn't fit side by side, so the clipped stage cut them off. The bubbles no longer use `nowrap`: each guide takes
half the stage (at most 220 px), and the bubble wraps, centred, with `text-wrap: balance` (`GuidesMeet.module.css`).
Checked at 390 and 1280 px.

### 2026-11-13 — Questions say Right or Not quite, without repeating the pick; full-width buttons everywhere

Owner's request:

- **No "You picked …" line.** The line under a question's answer (added 2026-11-12 from the benchmark review) is gone.
  The Why opens on **Right.** or **Not quite.**, since the chosen option is already marked. This covers every
  lesson's questions, the "Your call" moment and the checkpoint, which share `QuestionView`. The `lesson.picked`
  anchor and the `.picked` style are removed.
- **Full-width main button on every screen.** The "Try it" screens (Lesson 1's notebook, Lesson 2's Sneaky Sam) had an
  inline Continue in the body. The real-chart "Try it" (Lesson 3) had an inline Show me. Both now use the footer's
  full-width button, with Skip this part and ← Back under it, like every card. The checkpoint's Next / See the
  result and Back to the path are full width too, with Try again under it.

### 2026-11-13 — A reuse that fails before its session is minted gives its cap slot back (reviews on #289, #293)

The reuse cap (4) was counted before the fresh session was minted. A transient DB error after the count answered
500, and the client's retry of that 500 found one slot fewer: on a flaky link the last retry could get a 401 and sign
the learner out. Now a reuse whose **user lookup** fails gives its slot back (`reuseCount` decrement, never below 0),
and the error still answers the generic 500. The lookup is the one step known to come before any token exists. From
the token insert on, the slot stays spent: a failure there (even a connection reset after the insert committed) may
have left a live token, and refunding it would let a run of failures mint more than the cap (reviews on #293). A first
rotation never touches the count. Best effort: if the refund itself fails it's logged and the cap stays on the strict
side. Tests in `auth.test.ts`: "should give the cap slot back…", "should keep the cap slot spent when a reuse fails
after its session was minted", "…when the token insert fails", "should not touch the reuse count…".

### 2026-11-13 — A lost session-refresh reply recovers: the server's reuse window

Reviews of the PWA work kept trading two risks: retrying a session refresh after reconnecting
might resend a rotated token, and not retrying signed learners out on a flaky link. Reading the
route settled it. A resent consumed token was never "revoke every session" (that only hit a narrow
two-request race); it was a plain 401 for that browser. But a reply lost after rotation still
signed that device out. The owner approved a server fix:

- **Server** (`routes/auth/index.ts`): `/refresh` no longer deletes the token it rotates.
  - An atomic `updateMany` stamps `RefreshToken.rotatedAt` (new column, migration
    `20261113120000_refresh_token_rotated_at`), and one request wins it.
  - The same token inside the 30 s window (`REFRESH_REUSE_WINDOW_MS`) gets a fresh token, logged as
    a warning. The one already issued stays valid: replies can land in either order, so deleting it
    could leave a browser holding a dead cookie.
  - After the window: a replay reads as theft (see the reviews below). Rotated rows are kept until they
    expire (the theft signal needs them; review on #288), and the daily job purges expired rows.
  - **Reviews on #288:**
    - Reuse is capped at 4 per rotated token (the client's 3 reconnect retries and a tab; a test keeps it above `SESSION_RECONNECT_TRIES`) (`reuseCount`, an atomic increment, so every machine
      agrees).
    - Every token carries its sign-in's `familyId` (migration `20261113140000_refresh_token_family`; tokens issued before it were backfilled as their own family, and the column is required, so no token is ever without one).
      A logout deletes the family, so a token rotated just before it can't revive the session, and
      the user's other devices stay signed in.
    - A refresh that finds its rotated token gone after minting (a logout landed meanwhile) takes
      the new token back and answers 401.
    - A token that vanished between the read and the stamp fails closed.
    - Refusing an already-rotated token leaves the cookie alone (a faster tab may hold a newer one),
      except for the theft signal: a replay after the window deletes that sign-in's family and logs
      a warning.
    - The family column has a database default (`gen_random_uuid()`), so the previous build, still
      serving while the migration runs, never fails a login.
      **Update 2026-11-14 (#297):** the migration now adds the column bare, sets the default with `ALTER COLUMN`
      (no table rewrite) _before_ the backfill, backfills only the rows still empty, then sets NOT NULL. A token the
      previous build inserts mid-migration gets its own family instead of failing the NOT NULL.
    - The trade-off is recorded in `security.md`.
    - The client's reconnect retries stop at a deadline (window − one request timeout − 2 s, counted from the reconnect cycle's first refresh), so an honest late retry rarely reads as theft. The count starts at that first refresh, which the server may have rotated before its reply was lost, not when the connection came back: slow `/health` probes (up to ~31 s) can't push a retry past the window (review on #289). The window starts at whichever refresh rotated, possibly a later one, so the cycle keeps its first and latest send times. Once even the latest send is past the window, the count starts afresh: a rotation by any of them would already be refused (a 401, never retried), and otherwise retries are safe, so a 502 after a long offline gap is still retried. Send times from a second offline wait are merged, not dropped (reviews on #296). A learner's Try again starts a new cycle. Running out of retries, or the API not answering, doesn't send the learner straight to /login: protected pages offer **Try again**. It's honest about the outcome: if the original reply was lost, a tap after the window reads as theft and ends that sign-in (this device only), so the screen says they may be asked to sign in (owner 2026-11-13, reviews on #289/#290). The window and the request timeout are SDK constants (`SESSION_REUSE_WINDOW_MS`, `SDK_REQUEST_TIMEOUT_MS`), and a server test keeps `REFRESH_REUSE_WINDOW_MS` equal (review on #289).
  - It lives in the database, so every Fly machine agrees. The per-process 5 s
    `recentlyRotatedTokens` map is gone.
- **Client** (`lib/session.ts`): after the `/health` probe, the refresh retries three times (1, 2,
  4 s) on anything but a 401 or 403. That's inside the window, so a lost reply now recovers.
- **Rules:** `web.md`'s reuse rule now describes the reuse window. Mass revocation stays for the
  explicit flows: password change or reset, email change, deletion.
- **Tests:**
  - `auth.test`: reuse inside the window gets a fresh token; after it, a 401; concurrent requests
    are serialized and both served.
  - `authRoutes.int.test` [19.11] on Postgres: two tabs both served, both sessions work, the old
    token refused past the window, cleanup.
  - `session.test`: retries.
  - Test plan row 19.11 updated.

### 2026-11-13 — Lesson 1's friendlier copy (the pilot)

Lesson 1's copy was rewritten to be friendlier, with no new components and the same screens (#286):

- **"Money runs on trust"** opens on a question, then Pulin and Berwyn act it out in four lines: the first double
  act.
- **Meet your guides:** new hellos for both guides.
- **The notebook and Nora cards:** shorter sentences, the term after the idea ("That list has a name: a ledger").
- **The moment's and questions' Whys,** the try-it intro, the teaser, and the first lines of _Money 101_ and
  _SunCoin_.

**Updates:**

- **2026-11-16 (owner):** the tone guide written for this pilot, and its plan, are retired and deleted. Lessons now
  follow the beginner tone in `.claude/skills/lesson-authoring` (simple English, fun, friendly, analogies welcome).
- **2026-11-16 (owner), a reversed rule:** the retired guide also ruled out streaks, guilt and fake urgency. The owner
  reversed the streak part: the Lessons 1–3 makeover adds a streak screen on the lesson close and a working streak
  counter. Guilt, fake urgency and rewards tied to trading results stay out. The guide's copyright rule
  stays too, now in the skill: from a reference book or course, techniques and facts only, never its text,
  pictures or characters.
- **The measurement** (Lesson 1's funnel and rating, 4 weeks before and after) ends early: the new Lesson 1 from the
  makeover ships as soon as it's written.

### 2026-11-13 — PWA readiness: the name, every browser's install steps, the notch and home bar, offline

From the readiness review in `reports/pwa-readiness-2026-11-13.md` (owner's untracked folder). The owner chose the name
and approved the review's top five to-dos.

- **The name:** the installed app is **CryptoPaperTrade**, in the manifest's `short_name` and iOS's
  `apple-mobile-web-app-title`. It was "CP Trade". The manifest's `name` is "Crypto Paper Trade". At 16 characters,
  home screens may cut it to about 12 ("CryptoPaperT…"); the owner chose it knowing that.
- **The install banner** (`PWAInstallBanner.tsx`, wording in `lib/pwaInstall.ts`):
  - Chrome, Edge and Firefox on iOS are no longer sent to Safari. Since iOS 16.4 they add to the Home Screen from
    their own Share menu, so they get the same three steps, with the Share button where that browser keeps it.
  - Firefox on Android, which has no install prompt event, gets its menu steps.
  - The banner names the app and sits clear of the home bar.
- **The notch and the home bar** (`viewport-fit=cover` + `black-translucent` had nothing handling them):
  - The dashboard root pads all four `env(safe-area-inset-*)`, and the auth and legal layouts pad top and bottom.
  - The full-screen sheets on phones (lesson, path, article) pad top and bottom.
  - The cookie banner, the install banner, the footer and the offline notice keep clear of the home bar.
- **The visible height:** `h-screen` / `100vh` → `h-dvh` / `100dvh` (with a `100vh` fallback in CSS). iOS Safari's
  `100vh` ran behind its toolbar, hiding the Buy / Sell bar.
- **No zoom on inputs:** an iOS-only rule (`@supports (-webkit-touch-callout: none)`) sets inputs to at least 16 px.
  Desktops and Android keep the dense panel text. `NumericInput` asks for the decimal keypad.
- **Offline:**
  - A launch with no connection keeps the session. When the browser reports no connection (`navigator.onLine` false),
    `restoreSession` stays loading and retries once on `online`. An online browser that can't reach the API still
    signs out as before, so an outage never leaves a spinner for ever (review on #283). The wait is its own flag (`authStore.awaitingNetwork`), not `isLoading`, so public pages (the `/chart` sign-in lock) show a guest meanwhile; after the `online` event the app probes `GET /health` (idempotent, `authApi.health`) until it answers, 1, 2, 4, 8 and 16 s apart, then sends `/refresh` exactly once; if the API never answers, it signs out as an outage would. Only a 429 is retried (up to three times): the rate limit answers before the handler, so only a 429 proves the refresh token wasn't rotated. Anything else, a failed fetch included (a connection can drop mid-reply), signs out as before rather than resend a possibly consumed token, which would read as reuse and revoke every session (reviews on #284, #285, #287). A server-side grace window for a just-rotated token would let those retry too: proposed to the owner. The iOS 16 px rule covers text-like inputs only. `ProtectedRoute` says
    "You're offline. You'll be signed back in as soon as you're online." It used to land on /login, signed out.
  - The offline notice stays bottom-centre (the 2026-09-29 gate) but is raised above the Buy / Sell bar and drawn
    above the cookie banner.
- **Tests:**
  - `PWAInstallBanner.test`, and `session.test` (offline launch, a refusal still signs out);
  - the production smoke's new `tests-prod/pwa.spec.ts`: installable manifest and icons, the service worker in
    control, an offline reload. The service-worker test passed against today's live site; the name test passes once
    this deploys.
  - A device checklist is in `UI_REPRODUCTIONS.md` (PWA).

### 2026-11-12 — The zig-zag back, Duolingo-style: progress rings, a practice dumbbell, synced lesson progress

The owner reversed the vertical rail (entry below) the same day: "the zig-zag broke the monotony". It's back, closer
to Duolingo's path. Kept from the rail: the "Crypto trading path" title, the hands-on mode (`nodeMode`) and the arrow
on the newest candle.

- **The map** (`learn/PathNode.tsx`, `PathDrawer.tsx`): the zig-zag of 3D round stops, the dashed links, and the
  Start/Continue bubble with Pulin, as before the rail.
  - **Icons:** a lesson is a **book**; what's done **on the real chart** is a **dumbbell** (was a target): the buy and
    sell practice, and Lesson 3, whose "Try it" is a tour there (`onChart` in `learn/path.ts`). The checkpoint keeps
    the crown.
  - **No "Hands-on" tag or badge** (owner, the same evening): they were tried and removed. The legend names the book
    and "Practice on the real chart" only.
- **Progress ring:** a lesson begun and not finished is ringed from 12 o'clock in the chapter's colour, for the share
  of its screens reached (`lessonFraction` in `learn/path.ts`). Its label adds ", 5 of 14 screens". The ring replaces
  the next step's breathing outline, and the bubble says Continue once any lesson is begun.
- **Synced** (owner's choice: on the server, not the device):
  - **Schema:** `LearningProgress` gains a nullable `step` (migration `20261112220000_learning_progress_step`) and the
    status `started`.
  - **Route:** `PUT /api/learn/progress/:itemId` takes `{ status: 'started', step }`, for a lesson only, with `step`
    1–99, which is the funnel's step number including `stepBase`.
  - 🔐 **Never downgrades:** the row is created if missing, and its step only rises while the lesson is unfinished. A
    completed row is never touched.
  - **SDK:** `LearnStatus` adds `started`, `LearnProgressItem.step`, and `setProgress(…, step?)`.
  - **Client:** `lessonStore.reached` holds the furthest screen per lesson. It rises with every screen of the learner's
    own lesson, never for a look back, and the server's answer is merged in. `useTourProgress` reads it (a step from an
    earlier version of a lesson names no screen and is ignored) and writes one `started` per new furthest screen.
- **Code review fixes (same day):**
  - **Sign-out:** the furthest screens are cleared on sign-out, so the next account on the tab never sees them.
  - **Sync on load:** screens reached before the server answered (or before signing in) are sent once it has.
  - **Replays:** a replay of a finished lesson sends nothing.
  - **The last screen:** a lesson left there without Finish keeps a full ring and **Continue**.
  - **`step` range:** 1–999, leaving room for many `stepBase` rebuilds (each adds 20).
  - **Only a start takes a step:** a finish or a dismissal with one is a 400, and a finish clears the stored step.
  - **Fewer queries:** a new row or a raised step is answered without a read back.
  - **The store:** `reached` is raised inside the actions that change the screen, not by a store subscriber.
  - **The arrow:** a candle scrolled above the pane falls back to the whole chart.
  - **Cleanup:** the unused stop modes (`StopMode`, `nodeMode`, `MODE_LABEL`) are gone (`onChart` drives the
    dumbbell). The red-flag sorter counts its flags.
- **Privacy policy 1.5** (12 Nov 2026): the "Learning progress" row now names lessons and the furthest screen of a
  begun lesson. It's treated as **not material**, like 1.4: the same category, retention, legal basis and recipients.
  Owner to confirm.
- **Tests:**
  - server: `learn.test` (started, never lower, a finished lesson untouched, refusals);
  - the contract fixtures;
  - `learningProgress.int.test` (the two writes on Postgres);
  - client: `path.test` (zig-zag, `lessonFraction`), `PathDrawer.test` (ring, dumbbell, badge, label),
    `lessonStore.test` (`reached`), `useTourProgress.test` (read, stale step, one write per screen).

### 2026-11-12 — Lesson 3 rebuilt: who sets the price, why it swings, and check before you trust

The owner's brief: cover the benchmark's Lesson 3 and top it, with an attractive intro and 3–4-minute articles with
something to do. The plan (revision 2026-11-12) was the owner's working note, deleted 2026-11-16; the owner took its
recommendations, and chose our own drawing over a photo for the cold open.

- **Cold open, "One bitcoin for $8,200":** the Binance.US flash crash (21 Oct 2021, 11:34 UTC, a trader's algorithm
  bug, back within the minute; CoinDesk, The Block). The picture (`flashCrash`) is Bybit's own 31 one-minute candles
  for 11:20–11:50, barely moving, with a dashed wick drawn to "Binance.US: $8,200, off the scale". A cold open with a
  drawing stands alone like a photo (the lesson rule allows `beats` + `art` without a presenter).
- **Six cards, 69–77 words, each button naming the next step:** Two queues meet (Leo and Sofia, from Lesson 2), When
  the queue runs thin (liquidity; Dogecoin's typical 2025 day ≈2.2× Bitcoin's, Bybit), Thousands of deals, one candle,
  Same company, opposite moves (Tesla), then **the moment** (the ETF, its set-up now in the question's context), then
  **Big swings, both ways** (the volatility card postponed earlier today: 19 May 2021, $100 → $67 at the low, "size for
  the fall") and **Check before you trust** (the Squid Game rug pull, three checks, no price quoted). The "Who decides?"
  and "Good news…" cards and the `hook`/`busy` drawings are gone; the spread lives in the article and the buy tour.
- **`momentAfter`** (new on `Lesson`): the card the moment follows, so a lesson can go on teaching after it.
  `lessonScreens()` splits there. Lesson 3: after card 4. **`stepBase` 40** (14 screens: steps 41–54).
- **Questions:** a thin queue, sizing for the fall, the 2%-a-day coin. **Recap** with four lines (each opening its
  article section) and the highlight "The price is people, trading every second." **Teaser** before a tour is now
  allowed (the rule: a teaser names what the close offers). `minutes: 8`.
- **Concepts:** `volatility`, `rug-pull` and `slippage` (new); `candle` and `hindsight` now open `price-swings`.
- **Articles (3–4 min, each with something to do):**
  - `exchange-price` rewritten: liquidity with the Binance.US story, slippage, small coins, limit orders, and the new
    **`eat-the-queue`** widget (sell 1–10 coins into a busy and a thin queue; a limit at 97).
  - `price-swings` (new): candles (moved, with the **`candle-builder`**: a candle drawn deal by deal), 24/7, news (China
    24 Sep 2021 told correctly: −9.3% low, −4.5% close), volatility, and size for the fall with the **`swing-sizer`**
    (19 May 2021 at $50–$1,000; losses always with a − sign, no gain in money).
  - `spot-a-scam` (new): the Squid Game token, how a rug pull works, three checks with the **`scam-check`** sorter
    (PupCoin, made up; wrong picks shown calmly), other costumes, why careful people fall for it, and what to do if
    caught (stop paying, keep records, report, beware "recovery" services).
- **Honest reading times:** a new test holds every article's `minutes` within one of its length (≈200 words a minute,
  half a minute a widget). Relabelled: Money 101 5 → 2, SunCoin 5 → 3, Bitcoin's story 4 → 3, Getting bitcoin 6 → 3,
  How Bitcoin's network works 3 → 4.
- **Tests:** `lessons.test` (the new card list, the moment's place, card 5's both-ways and sizing, no price on the scam
  card, the recap's articles, the teaser rule, `stepBase` 40), `LessonArt.test`, `LessonSheet.test` (new screen order,
  the recap, teaching after the moment), `learnGraph.test`, `ArticleWidgets.test` (the four widgets),
  `articleMinutes.test`, `useTourProgress.test` (step ids).

### 2026-11-12 — Crypto trading path: our own rail, hands-on stops, and the arrow on the newest candle

- **Renamed** the path to **"Crypto trading path"** (owner).
- **Our own look, not the benchmark's** (owner's visual Q&A): the zig-zag of 3D stops, the dashed links and Tick over the next
  stop are gone. Each chapter is a straight vertical **rail**: a marker on the rail and a card beside it (title, kind,
  minutes), one button per stop, a **Start/Continue** chip on the next one. Notes and "Take the checkpoint" sit under
  the cards.
- **Hands-on vs reading** (owner: "any lesson with an exercise"): `nodeMode` in `learn/path.ts` marks a stop
  `hands-on` when the learner does something (a lesson with `tryWidget` or `tour`, and every practice tour), `read` for
  cards and articles only, `check` for a checkpoint. Hands-on markers are green rounded squares (a pointing hand on a
  lesson, the target on a tour) with a "● Hands-on" tag; reading markers stay round in the chapter's colour; the
  checkpoint is a diamond. A legend under the intro names both. Today every lesson has a "Now you try it", so all
  five are hands-on; a reading-only lesson will show round.
- **The primer's step 2 arrow** ("Hover the newest candle") now rings **the newest candle** and points down at it, not
  at the whole chart (owner). ChartPanel registers a locator (`registerNewestCandle` in `guide/chartHover.ts`) that the
  overlay reads every frame while a `hover: 'last'` step is open, so the ring follows the candle as it grows or the
  chart scrolls; with the candle off screen it falls back to the whole chart.
- **Tests:** `chartHover.test` (the candle box, the locator), `GuideOverlay.test` (ring on the candle, arrow above, the
  fallback), `path.test` (`nodeMode`), `PathDrawer.test` (the title, the legend, the mode).

### 2026-11-12 — Lesson photos at one height

- Every lesson photo now shows at the Pizza Day photo's shape (1200 × 736, `aspect-ratio` + `object-fit: cover`), so
  Lesson 2's landfill photo is as tall as Lesson 1's (owner). A taller photo is cropped from the bottom
  (`object-position: center top`), which keeps the digger and James Howells' portrait.
- The **node** peek's analogy is now the sceptical office worker (owner): "a sceptical office worker who checks every
  payment against the rules before filing it, and keeps their own copy of every page" (was "one of thousands of
  Noras"). The **ledger** peek, which Lesson 2's ledger card also opens, drops Nora too ("a notebook with one new
  line per payment, and nothing ever erased"); a test keeps Nora out of every peek Lesson 2 opens.
- **Mining moves to the ledger card** (owner): "Each page, called a block, is added by miners and sealed to the one
  before…", with a Read more that opens _Bitcoin's story_ at **Mining: how a new block is added**. The card already
  has its two tappable terms, so "miners" is plain text there; the stamp card is about sending again. A test checks
  that a card's Read more section is a real heading of its article.
- Code review (no security findings: copy, one CSS rule, tests): the stamp card names [[miners]] again ("once the nodes
  accept it, miners add it to a new block"), so the mining peek opens from a lesson; the landfill photo's alt no
  longer mentions the workers the new crop hides; the node analogy is shortened to fit a phone peek ("a sceptical
  office worker who checks every payment before filing it").

### 2026-11-12 — Bitcoin's story: mining in depth, with the mining race

- The owner asked to elaborate on mining in _Bitcoin's story, and its plan in plain words_:
  - **The plan, in six steps** is now six one-liners.
  - **"Why a payment isn't instant"** and **"Satoshis: you never need a whole coin"** are gone.
  - **Mining: how a new block is added** is the last section:
    - blocks, and the hash that must start with zeros;
    - hard to find, easy to check;
    - a block about every 10 minutes, with the difficulty retargeted every 2,016 blocks;
    - the reward (new bitcoin plus fees) halving every 210,000 blocks: 50 → 3.125 since April 2024;
    - 21 million in all, the last around 2140;
    - why it keeps the record honest;
    - an honest note on electricity and specialised machines.
  - The article now reads in about 4 minutes (was 7).
- **The mining race** (`mining-race` widget, the owner's pick in the visual Q&A):
  - four miners guess, and fingerprints miss until Miner C's starts 0000 on round 3;
  - the block seals onto the chain and the reward shows;
  - **Start over** resets it.
    It's a sketch: the fingerprints are shortened, and real miners make trillions of guesses a second.
- The `mining` concept now opens this article (Lesson 2's "miners" term leads to it). The self-test swaps the satoshis
  question for two on mining. Review #278: the `satoshi` concept now opens _Getting bitcoin_, which gained one line
  ("one bitcoin splits into 100,000,000 satoshis… $100 simply buys a fraction"), and a test checks that every
  concept's article really mentions its term.

### 2026-11-12 — The benchmark content gaps closed

- The owner's choices on what the benchmark's first two lessons teach and ours didn't:
  - **Trading basics in the buy/sell tours:** "Buy your first coin" now opens on the two choices (Buy if you expect
    a rise, Sell to get out) and names buying for a rise **going long**; its last step says you now hold a
    **position**, $100 of Bitcoin long, only on paper until you **close** it by selling. "Sell it and read the result"
    says selling everything **closes your position**, and its result step that the result is now real and when you'd
    have **taken a profit**. Spot is long-only, so going short stays for a later lesson. No step was added (tours stay
    at five steps), so the funnel's step ids don't move.
  - **Lesson 2 words:** **decentralized** (tappable) on the Bitcoin card; **block** and **hash** in plain words on
    the ledger card ("Each page, called a block, is sealed … with a fingerprint called a hash"); **mining** (tappable,
    "miners") on the stamp card. _Many notebooks, no Nora_ (the network article) now links back to the Bitcoin card too.
  - **Beyond Bitcoin** was planned, not built. Its plan was deleted 2026-11-16: the next lessons follow the
    topic order (`.claude/skills/lesson-authoring`).

### 2026-11-12 — The benchmark review's small wins (S items)

- Lesson 1's 2008 line names Lehman Brothers; Lesson 2's cold open ends on its objective ("In the next 8 minutes: …",
  from the lesson's own length); one payment, Sofia → Leo 2 bitcoin, runs through the mailbox, stamp and phone cards;
  the custody card says the app's bitcoin is practice money it holds; each close has a teaser above the way on
  (`lesson.teaser`, not on a look back); every Why opens with "You picked “…”." (`lesson.picked`).
- Review: the owner's senior-educator comparison note (git-ignored; deleted 2026-11-16, replaced by the Lessons 1–3
  side-by-side comparison).
- Code review of #275: the custody line no longer says the app holds your bitcoin (it holds none; the balance is
  virtual, as the Terms say): "Here, nothing is real bitcoin: your balance is virtual practice money…"; "You picked"
  is set apart in italics (its muted colour matched the Why around it); a test keeps every teaser on a lesson whose
  way on is a lesson; the checkpoint test checks "You picked" too (it shares the question view); the manual steps
  follow the new copy.

### 2026-11-12 — Lesson 2 opens on the real photo

- Lesson 2's cold open ("A hard drive in the bin") now shows the real photo the owner sent, in place of the drawing
  (a hard drive, a bin and Tock): the Newport landfill with a digger, and an inset portrait of James Howells. No
  drawing and no guide, as Lesson 1. The owner confirmed on 2026-11-12 that they hold the rights to publish it and
  gave no credit line, so none is shown: `photo.credit` is now optional and the caption renders only when given.
  It ships as `src/assets/lessons/howells-landfill.jpg` (884 px, about 165 kB), with alt text. (Deleted
  2026-11-16 with Lesson 2's keys and custody cards, which move to a later lesson; git keeps it.) The `hardDrive`
  drawing is gone.
- Tests: Lesson 2's cold open has the photo with no credit, drawing or guide (`lessons.test`, `LessonSheet.test`).
- **No Nora in Lesson 2** (owner, same day): a learner may come back days later and not remember her. Card 2 is now
  **One ledger, thousands of copies** and recalls Lesson 1's point instead (one record keeper can change the ledger
  or lose it).
- **The buttons walk the process**: How do I receive bitcoin? (the mailbox and the key) → How do I send it? (the
  stamp, and the nodes checking it before it goes into the ledger) → So where is my bitcoin? → Can someone hold my
  key for me?
- **No coins**: bitcoin has no coins anywhere; a balance is the payments to an address, added up from the ledger.
  Card 5 is **Your bitcoin isn't in your phone**; its picture's coins tile became the ledger notebook (Lesson 1's
  picture of the ledger), captioned "your balance = the ledger, added up" (owner's choice in the visual Q&A). The
  custody card, the moment's answer and the article section of the same name say "bitcoin", not "the coins".
- Tests: no Nora, the button order, "no coins anywhere" (`lessons.test`); the ledger tile, no coins (`LessonArt.test`).
- **"Unlock" buttons** (owner, same day): every lesson's first card ends on a button starting with "Unlock": Lesson 1
  **Unlock the story of Bitcoin**, Lesson 2 **Unlock who really owns bitcoin**, Lesson 3 **Unlock who sets the price**
  (it showed "Continue" before). A test holds every lesson to it.
- **Fuller cards in Lessons 1 and 2** (owner: the 50-word cards read compressed): each teaching card now walks the
  idea through in 50–80 words, with a line that leads into the next card. The lesson rule is now **at most 80 words a
  card** (`lessons.test`). Lesson 1 takes 5 minutes (was 4; the meet card and the dashboard's welcome card say so,
  the welcome card now reading it from the lesson), Lesson 2 takes 7 (was 6). Lesson 1's notebook card still names no
  Bitcoin (the problem comes first). The drawer articles are unchanged.
- **Lesson 1's summary is a story now** (owner, same day; visual Q&A): the two problems come in, then fade away as
  the stage darkens; four lines fade in and out one at a time ("However, for most people there was no other
  choice." → "In 2008, that trust broke." → "Banks failed, and governments rushed to rescue them with newly printed
  money." → "Then someone called Satoshi Nakamoto proposed money that no one holds or controls."); then the Bitcoin
  mark rises in the middle with its burst, and "That was the birth of Bitcoin." lands under it.
  That is also the end state (a tap, Enter, reduced motion, Back). The typed Times headline and block 0 left the
  summary: `recap.genesis` is now `{ lines }` (`BirthStory`), and each line's hold follows its length.
- **The story article's timeline is a picture** (`bitcoin-timeline` widget): a rail with a dot per date, each with
  its tile (the paper; block 0 with the Bitcoin mark, now carrying the real Times headline; the Pizza Day photo),
  dropping in one after another (still with reduced motion).
- Tests: the story's order and one line at a time, the end state, reduced motion (`GenesisReveal.test`); the story
  and the end line (`lessons.test`, `LessonSheet.test`); the timeline's dates, headline and pictures
  (`ArticleWidgets.test`).
- **New lesson titles** (owner, same day): Lesson 1 is **What is the problem?** (was "What is Bitcoin?") and Lesson
  2 is **What is Bitcoin?** (was "Who owns a bitcoin?"). The welcome card now says Lesson 1 is about why money needs
  someone you trust and what goes wrong with one keeper.
- **Lesson 2 gets a Bitcoin card** after its cold open: **Money that no one controls**, with Pulin beside the mark
  from Lesson 1's ending rising with its amber burst (CSS, still for reduced motion), four points (no one in charge;
  a fixed supply, 21 million; open to check; yours, with a key) and a Read more to _Bitcoin's story_ (cards can now
  carry `more`, anchor `lesson.more`). Its button leads on to **One ledger, thousands of copies**; the cold open's
  button is now **Unlock what Bitcoin really is**. Lesson 2 has six teaching cards, so the rule is now at most six,
  and it takes 8 minutes.
- **Lesson 1 ends with no Read more**: "That was the birth of Bitcoin." stands alone (Lesson 2 picks the story up);
  a highlight's article is now optional.
- **Funnel:** Lesson 2's screens moved by one card, so it gets `stepBase: 20` like Lessons 1 and 3: today's steps are
  21 on and the admin funnel labels the earlier ones as an earlier version.
- **Code review fixes** (same day):
  - With reduced motion the summary now shows the problems, the four story lines and the end at once, still and in
    reading order (it showed only the end, so the story was never on screen); the problems' Read more stay reachable.
  - Hidden story lines take no clicks (`pointer-events: none`), so a tap on a problem's Read more can't be swallowed
    by an invisible line stacked over it; the end is hidden from screen readers until it is shown.
  - Story lines carry their own `emphasis` (Satoshi's name), set apart by one helper shared with the cold open's
    headlines (`guide/emphasize.tsx`).
  - A photo's `credit` is required again, as `string | null`: `null` records the owner's "no credit line" (the
    landfill photo), so a forgotten credit still fails type-check.
  - No coins in Lesson 2's world: the try intro is "try to spend Sofia's bitcoin", the support-scam answer says
    "controls your bitcoin", and the phone-loss widget's third tile is **Your bitcoin**, "entries in the ledger"
    (notebook icon), with its results reworded.
  - The timeline's pizza tile loads a 192 px thumbnail (13 kB, lazy) instead of the 1200 px photo; the lesson rules'
    comments say six cards and 80 words.
  - Second pass: the two problems are held by their length like the story lines (they had a fixed 0.9 s and 1.6 s,
    less than the shorter lines after them); the screen-reader copy of the story now follows the problems; the
    timeline credits the Pizza Day photo as Lesson 1 does; Lesson 1's meeting reads its minutes from the lesson; and a
    card's Read more counts as practice, so _Bitcoin's story_ now sends readers to **Lesson 2: Money that no one
    controls** (its "Coming in a later lesson" placeholder is gone). Once the story has played, the problems stay off
    the summary's end, as the owner chose (Lesson 1 ends on the mark with no Read more).
  - Third pass: a skip (tap, Enter, a problem's Read more) or a revisit now shows the whole summary, still and in
    reading order, like reduced motion, so nobody loses the problems or the 2008 story; only a run that played to
    its end rests on the mark alone. The steps are worked out from the number of problems (a third problem gets its
    own turn), each problem's hold comes from its own text (`points: { text, node }`), and the practice graph walks
    the lesson cards once (`cardPlaces`).
  - Fourth pass: no "coins" left where Lesson 2 leads (the private-key peek, the support-scam checkpoint, the
    _Mailboxes and keys_ summary; a test checks every peek its cards open); the free-content test now covers a card's
    Read more and the recap's links; the Bitcoin card's burst no longer shows a still ring during its delay
    (`forwards`) and reuses `BtcMark`; the timeline credit uses the 11 px token; the scene computes its steps once.
    Kept as decided: a run played to its end rests on the mark alone (owner), and a card's Read more counts as a
    place to practise its article (third pass).
  - Fifth pass: the stamp card no longer says every node holds your public key (the payment carries it); a balance
    is "what the payments to and from your address add up to" (not only those to it); "no more than 21 million";
    focus on a problem's Read more moves to the scene when the problems clear, instead of dropping to the page; the
    _Bitcoin's story_ and _Mailboxes and keys_ articles are dated checked 2026-11-12. Kept as decided: the landfill
    photo's `credit: null` (the owner confirmed the rights and chose no credit line).

### 2026-11-08 — Lesson 1 opens on the real photo

- The cold open's drawing (two pizzas, the BTC mark and Berwyn) gave way to the real photo of Laszlo Hanyecz with
  the two pizzas, as the owner asked: no drawing, no guide. The owner confirmed they hold the rights to publish it;
  it is credited "Photo: Laszlo Hanyecz" under the image. It ships as `src/assets/lessons/pizza-day.jpg` (1200 px,
  about 150 kB), with alt text, and a slow push in that reduced motion turns off.
- Cards can now carry `photo` (`src`, `alt`, `credit`) in place of `art`, and `presenter` is optional for a photo
  card only (the lesson rules hold every other card to a guide). The `pizzaNight` drawing is gone.
- Tests: the cold open has the credited photo and no guide (`lessons.test`, `LessonSheet.test`).

### 2026-11-08 — The end of a lesson: a summary, then the journal, the rating and the way on

- **Lesson 1's summary** is now **The problem**: two lines on what a government or central bank can do with money
  (print more so yours buys less; freeze accounts, block payments, change the rules), and the 2008 line in a
  highlighted box ("…proposed money that no one holds or controls. That was the birth of Bitcoin."). The rule and
  Berwyn's teaser are gone from every lesson (the `rule` and `teaser` fields went with them).
- **New order, every lesson:** … the questions, then the **summary** (the recap, or "You can now" for a lesson
  without one) with Continue, then the **last screen**: the finish ribbon, "One line for your journal" (saving shows
  "✓ Saved to your journal" and stays; no Skip, the buttons below go on), the optional rating, and the way on
  ("Lesson 2: Who owns a bitcoin?") with "Finish for now". The number of screens is unchanged, so the funnel's step
  numbers still line up; the step before the end was the journal and is now the summary (the admin page names it
  "Summary", and the last one "Journal line and rating").
- **Tests:** the summary (heading, two lines, the highlight and its link, no stars or ribbon there), the last screen
  (ribbon, journal, five stars, the way on last), the journal saving in place and failing without trapping.

### 2026-11-08 — "The problem": the birth of Bitcoin, staged as the genesis block

The owner wanted Lesson 1's summary, the card the whole lesson builds to, to feel like the birth of something
huge. Their Q&A: the genesis block, beat by beat with Continue held, as the pizza cold open.

- **The scene** (`guide/GenesisReveal.tsx`, about 9 s): the two problems come in, then fade back as the stage goes
  dark (the old world); the real headline types in, in a newspaper's italic serif: "The Times 03/Jan/2009 —
  Chancellor on brink of second bailout for banks"; a block appears, beats twice, an amber ring bursts and the
  Bitcoin mark rises in it; "Block 0 · 3 January 2009 · Satoshi Nakamoto wrote that headline into Bitcoin's very
  first block."; then the owner's highlight, "…That was the birth of Bitcoin." True: block 0 carries that headline
  in its first transaction (Bitcoin Wiki "Genesis block", now in _Bitcoin's story_'s sources, beside block 0 on
  mempool.space).
- **How it plays:** `recap.genesis` (kicker, headline, caption) turns a summary into the scene. The sheet's reveal
  gate covers it like a cold open: Continue shows at the end; Enter or a tap shows it all; Back to it doesn't
  replay it; reduced motion shows the end at once. Every word is always in the page, the full headline in a
  screen-reader span while it types. Anchor `lesson.genesis`.
- **Tests:** `GenesisReveal.test` (all words present, the run to its end, a tap, reduced motion), the sheet (held
  Continue, Enter, no replay; a summary without genesis shows Continue at once), the lesson rules (the headline as
  written into block 0).

### 2026-11-08 — Review fixes for the lesson split, the close and the genesis block

Fourteen code-review passes over the branch: the first thirteen found 76 issues, all fixed or shown unreachable, with tests; the last found none.

- **Looking back at Lesson 1 from Lesson 2** (`lessonStore.visit` / `returnBack`): the visit no longer restarts a lesson.
  - `returnTo` keeps the lesson the learner came from as they left it: its screen, answers and rating.
  - During a visit, ✕/Esc, Finish and the close's main button ("Back to Lesson 2: …") all return there. "Finish for
    now" and the rating are hidden: the lesson was rated when it was taken.
  - `start(id, screen?)` (an article's "Learn it in Lesson N", the map's node):
    - the lesson already on screen (a visit's own lesson included) keeps its run: at its own screen when none is
      given, at the card asked for otherwise, and untouched while its tour runs;
    - during a visit, the lesson the visit came from is the way home (`returnBack`), at the card asked for, if any;
    - any other lesson is a fresh run, and ends a visit.
  - Every lesson or tour started from the sheet, an article, the map or a checkpoint's Review goes through
    `guide/afterNote.ts` (`startLesson`, `startTour`): one lesson or tour on screen.
    - The lesson's own tour is handed over: the lesson waits where it is, and moves on after the tour only if it was
      started from Try (`leaveTour`). A looked-back lesson's own tour is handed to the look back; from a look back,
      the home lesson's own tour returns home first.
    - Any other tour ends the lesson on screen first, so the sheet doesn't come back over it.
    - Another lesson ends any running tour (a lesson's or one of its own).
    - An article opened from a lesson, linking back to that same lesson, just shows it again where it was left.
  - A term's open peek belongs to its run (`run`), so it closes when the lesson changes under it. Esc closes an open
    peek first, and the lesson on the next press.
  - The funnel (`useTourProgress`) sends nothing for a visit, nor for the way back. A `starts` counter tells a real
    start from the way back. A start closes (`tour_closed`) the run it replaces if that wasn't finished: during a
    visit, the lesson the learner came from. A reset during a visit closes that lesson too. Opening the lesson
    already on screen is the same run carrying on: a step, not a close and a start. A reset (finishes back to 0) is
    no finish, for lessons and tours alike.
  - Ratings are sent only in a lesson's own run, never during a visit; `finish()` no longer keeps the rating.
  - Every lesson run starts from one `freshRun()`. A `run` counter changes with each run (a reset included: it never
    counts back), so a save that lands after the learner moved on changes nothing.
- **Lessons 1 and 3's funnel steps:** both have `stepBase: 20`, so their screens are now reported as `lesson-01.21` /
  `lesson-02.21` onwards (`lessonStepId`). Lesson 3's note screen became the summary, so its old step names were
  wrong too.
  - Steps stored before these changes (1–20) show in Admin metrics as "Screen n (an earlier version of the lesson)",
    instead of under today's screen names.
  - No server change: the step pattern and the per-user dedup are unchanged. This replaces the known issue noted
    with the split.
  - A start now reports the screen the lesson opened on, not always step 1.
- **Journal line:** the draft and its status (`draft` / `saving` / `saved`) live in the lesson store, and
  `saveNote(write)` sends it once.
  - Every way off a run (Finish, "Finish for now", the next-lesson button, "← Back to Lesson N", ✕, Esc, an
    article's practice link) first saves a line typed but not saved, and waits for it (`guide/afterNote.ts`).
  - While a save is under way (Save to journal, or an earlier press), one move waits for it: a finishing one (Finish,
    the way on) over a closing one (✕, Esc), else the first asked. A learner who pressed Finish always finishes. The Save button says "Saving your line…" meanwhile.
    The buttons stay in place and enabled, so the focus never falls out of the sheet. The save on its way is tracked
    in one place (`saveJournalLine`, `saveNote`'s only caller). The lesson sheet hands `afterNote` its journal writer (`setJournalWrite`),
    which keeps the module free of the paper store for the drawers.
    The line itself is locked too, so what's saved is what the learner sees.
  - The rule that keeps it small: a journal line exists only on the last screen, which has no Back, no terms and no
    Read more (a test holds it). So the line never travels with a look back, and the only ways off are the ones
    above.
- **The sheet is a real modal:** Tab stays inside it (`lib/trapFocus.ts`), so the page behind it can't be reached
  from the keyboard.
  - The trap counts only what Tab can reach: no `tabIndex -1`, hidden or inert controls, such as a Next still
    waiting for its cold open. Text fields count too.
  - The map's drawer and the drawing settings dialog use the same helper.
  - While the map is open over the sheet, the sheet's Esc and Enter / → stand aside. When the map closes, the sheet
    takes the focus back, unless what the map opened (a checkpoint) has it.
  - The trap looks only for the first and last controls, and skips `display: none` ones too (`checkVisibility`).
  - On a failure the learner stays and reads why; the next press goes on without it, and "Save to journal" tries
    again.
- **Lesson 1's "Try it"** is the new `nora-edits` widget: Nora's edit with nobody to check it. The copies that
  outvote her (`nora-cheats`, still in the SunCoin article) are Lesson 2's answer.
- **Genesis block:** a part not shown yet is `inert`, so its hidden Read more can't be tabbed to or clicked.
- **Smaller fixes:**
  - a `photo` now shows on any card, not only cards with beats;
  - `lessonPlaceLabel` (`learn/graph.ts`) is shared by the term peek's "From Lesson 1: …" and the articles' practice
    links;
  - the sheet builds the screen list once per render.

### 2026-11-24 — How it works: flip cards, carousel, stop signs, glass accordion, fewer boxes

Owner requests (answers in the visual Q&A: reset post-it beside the reset window, flip cards for the five stats plus Drawing tools, logos pinned on each layer, red stop signs on the cards). **Behind the scenes:** the "Saves and reads" and "Prices come in" roads animate like the dashed road (arrows nudge the way they point; the price road streams upward, one arrow), and each layer carries floating logo tiles (`TechLogos`, `STACK_TECH`: simple one-colour drawings, no logo files, no icon package). **On the chart:** the five stat boxes and the five text cards became six two-faced cards (`FlipCards`, `FLIP_CARDS`): the figure in front, the explanation on the back over a faded capture; hover (mouse), focus (keyboard) or a tap turns it over, reduced motion cross-fades. **Pretend money:** a post-it with an arrow beside the reset window says what a reset deletes (open trades and orders, trade history and journal notes, balance history, the coins held and the per-coin leverage settings; balance back to $10,000) and keeps (lessons and progress, the account and sign-in), read from `AccountRepository.applyDelta` (`delta.reset`). **Lessons:** `LessonCarousel` (arrows, a dot per lesson, one card on a phone, two from 768 px, three from 1100 px); a card opens `/path`; `LessonArt` takes `center` so a scene without its presenting guide sits in the middle. **What it is not:** `NotCards`, a red stop sign on each. **Why:** see the slider entry below (it replaced the picture accordion). **Closing:** the e-mail sign-up (`CtaSection newsletterOnly`) replaces the account button, also when live. **Deleted:** the data-feature boxes, the practice-desk heading and screenshot, the desk and account feature grids, the phone boxes, the guides, chapters, quiz types and checkpoint boxes, the recap ("Remember 5 things"), `FeatureGrid` and the content behind them. **Merged:** the "Check yourself" questions are in the "Quick answers" accordion (before launch the section holds only them, titled "Check yourself"; none carries a "Start here" button). The word list stays, as its own section.

#### Later the same day: the Why slider, the phone, responsive fixes

The Why section is a vertical slider (`WhySlider`, after the mouse-wheel demo on splidejs.com; it replaced `PictureAccordion`, deleted with its tests). **Gestures:** the mouse wheel, a mouse drag, a touch swipe, the arrows, the dots and the keyboard (arrows, Home, End) change the slide. The wheel and the swipe take the gesture only while a slide lies in that direction, so the first slide scrolling up and the last scrolling down belong to the page (a zoom gesture, a pinch and a sideways drag are never taken; inside the slider a vertical swipe moves the slides, so a phone visitor scrolls past it from its edge, with the arrows, or from the last slide). Every slide's text stays in the page (the others are `inert`). **Look:** five slide colours (`tint.*` in `tokens.ts`, mirrored in `index.css`, white text at 7:1 or more), a dark glass card with three short bullets (`WHY_SLIDES`), a big number, and a phone: a real phone capture (`assets/landing/phone-*.webp`, a throwaway account, 390 x 844 at 2x scaled to 540 wide) in a CSS phone with real depth (12 stacked slices of the rounded frame, the side keys, a gloss), turned 32 degrees toward the words. Below 900 px the phone stands under the words and the number is hidden. **Fixes from a sweep at 375, 412, 768, 820 and 1024 px (no sideways overflow left):** the sign-up form stacks its field and button on a phone, and the closing illustration's coins are faint under 640 px so they stay off the text.

**Colour exception (owner, 2026-11-24):** the "What it is not" stop signs use `color.red`, a decoration that is not profit, loss or buy and sell; `design.md` reserves red for those, and the owner chose red stop signs in the visual Q&A, so this is the one accepted exception.
**Focus exception (2026-11-24):** the Why slider's arrows and dots draw a white focus ring, not the purple `focusRing`, because the purple vanishes on the violet and blue slide colours. **Pictures:** the first Why capture loads normally and the other four with `fetchPriority="low"` (no `loading="lazy"`: inside the clipped, translated track a lazy image can arrive after its slide is moving in).

### fix: one canonical per page, and the Blog in the sitemap (2026-11-26) ✅

**Problem (Search Console, export of 2026-11-26: 3 pages indexed, 11 not).** `/how-it-works` and `/register` were
"Alternate page with proper canonical tag": `index.html`, which answers every address, named the homepage as the
canonical, and on React 19 `react-helmet-async` 3 only appends a page's own tags. So every page carried two
canonicals (the homepage first), two descriptions and two sets of social tags. That Google chose the homepage one is
inferred from the report. `SeoHead.test` missed it: its document had no static tags.

**Changes.** `index.html` has no static canonical or `og:url`. Its other `data-rh` tags stay for readers that run no
JavaScript, and `main.tsx` removes them before the first render (`lib/staticHeadTags.ts`); a new static tag that
`SeoHead` also writes needs `data-rh`. The sitemap gained `/blog` and the nine articles and lost `/login` (18
addresses). Tests: `SeoHead.test` renders over the real `index.html`; `blog/__tests__/sitemap.test` holds the sitemap
to `ARTICLE_IDS`.

**The report's other reasons need no change:** "Page with redirect" is the `http` and `www` addresses redirecting to
the apex; "Not found (404)" is the API's root, which has no page; "Discovered - currently not indexed" (the legal pages
and `/login`) had never been crawled.

**Still open:** no prerendering; unknown addresses and `/features/` answer 200.

### 2026-11-28 — Chapter 2's first practical stop: "Find the fee on your trade"

Owner, 2026-11-28: chapter 2 gets two practical stops; the first, right after Lesson 8, is reading the Commission in Order
History. Built on the existing tours and screens, to be reviewed by the owner afterwards. Chapter 2's order is now: Lessons 5
to 8, this stop, Lesson 9, a practice wallet and swap, the checkpoint.

- **The tour** (`find-the-fee`, `guide/tours.ts`): one job, a $100 Spot market buy of Bitcoin (five steps on a phone and on a
  larger screen), saved and counted when the order is placed. The order's step says what to do if the form refuses it (read its
  message; with too little USDT, Skip tour, sell some coin and start the stop again).
- **What just happened** (`review-fee`): Order History, the newest row, its **Commission** (on a Spot buy it is taken in the
  coin: 0.1%, about 10 cents, with the rate and "taker" under it), then the contrast: the exchange's fee is simulated here, a
  network fee (Lesson 8) pays for moving crypto on a blockchain and a practice order moves nothing there; one question closes
  it. A hidden Commission column is named in the step's missing hint (the Customize columns button).
- **Shared steps:** `tradeSteps` builds the $100 trade for this stop and for the lessons' practice trades.
- **Ids:** `find-the-fee` in the client's `TOUR_IDS`, the map (`learn/path.ts`), the landing path walk (`lib/pathWalk.ts`), the
  server's `LEARN_TOUR_IDS` and `LEARN_ITEM_IDS`, and the SDK's `LEARN_ITEM_IDS`. No migration: progress is stored by id.
- **Habit badges, unchanged:** "The whole path" (`all-tours`) still asks for the first three tours only (new constant
  `ALL_TOURS_BADGE_IDS`), so nobody loses an earned badge. Whether the practical stops should count is the owner's open call.
  "First guided practice" counts any path tour, this one included.
- **Landing walk:** its columns follow the longest chapter, with one kept free for the "more chapters" dots.
- **Phone fix (all tours):** the tour bubble covered a phone's full-width Buy button on the order step (the Buy lesson too).
  `placeBubble` now sits inside a control by its height only; a wide, short one gets the bubble above or below.
- **Checks:** fact checked twice by a technical-writer agent (the draft, then the built text) and `/code-review high`. Applied:
  no reset advice on a refused order (a reset deletes history), the All filter named, the columns button's icon named, the
  exchange's withdrawal fee told apart from the network's cost.
- **Rollback:** the web app alone may be rolled back (an older app ignores the new item's progress). The API alone may not: an
  older API refuses `find-the-fee` (400) and a tour's finish is not queued, so the stop shows undone again. Roll back both, or
  the web app only.

### 2026-11-28 — Chapter 2, Lesson 9 "Trading without a middleman: DApps and pools"

The chapter's fifth and last lesson (owner 2026-11-28: build now, review the outline, text and pictures later; its own PR).
`lesson-dapps`, 9 min, 22 screens, step base 60; first step 61. Comparison rows T17 to T21, all taken.

- **One metaphor:** a smart contract is a vending machine, and a pool is two jars inside it. Berwyn's two analogies say where
  they stop matching.
- **Cards:** the sneak peek, the exchange in the middle, what you hand over (custody, Lesson 7), a multiple-choice question
  (withdrawals paused), smart contracts, DApps, Web2 and Web3, a swap on a DEX, **Drag and drop** (a swap in order), two jars
  (the pool and the automated market maker), **Do the math** (10 ETH and 20,000 USDC; taking 1 ETH costs about 2,222 USDC),
  liquidity providers (impermanent loss), what a swap costs (pool fee, network fee, price impact, slippage), **Match boxes**,
  a multiple-choice question (a big and a tiny pool), other chains and bridges, no help desk (the address, never the
  phrase), read before you sign (approvals, permits, revoking), then **Your call** (free tokens for an approval: close it and
  check the official site), **Pick the right ones** (what should make you stop), summary, close. No practice trade on a card:
  the paper account has no wallet or swap (the practical stop after this lesson).
- **Text:** fact checked twice by a technical-writer agent. From the draft: tokens (not coins) go in pools; "usually two
  tokens held in a smart contract", not "locked"; no website needs a recovery phrase (a wallet app takes it only to restore);
  a free signature (permit) can give the same power as an approval; the swap's first approval and a failed swap's fee; pool
  fees "often between 0.01% and 1%"; impermanent loss explained and fees may not cover it; price impact told apart from
  slippage; moving tokens between chains "usually" needs a bridge. From the built text: not every pool wraps ETH; slippage
  as a gap that opens, not the price move itself; an exchange holds your keys (custody, Lesson 7); the approval comes before
  the swap's signature; the pool fee goes "mostly" to providers.
- **Pictures:** thirteen new flat drawings in the Lesson 7 and 8 style, and the sneak peek's graphic (`LessonArt.tsx`); the
  jars carry the real ETH and USDC logos (cryptocurrency-icons, CC0). The two web addresses end in `.example`, so neither can
  be a real site; no app or wallet is named.
- **Concepts:** `smart-contract`, `dapp`, `liquidity-pool`, `liquidity-provider` (peeks, no article). Proposed Blog posts (not
  linked from the lesson): "Swapping without an order book" and "Before you sign: approvals".
- **Ids:** `lesson-dapps` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and
  `LESSON_FIRST_STEP` (61), and the SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`. The public FAQ says nine lessons. The
  map's chapter 2 now has only the checkpoint still "coming soon".
- **Review:** `/code-review high` found no logic or id fault; its text points were applied. The summary's "Next up" names
  what the map shows next (the checkpoint); the practice swap's change brings its own line. Left for the owner: Lesson 8
  (approved) still says "Next up: trading without a middleman", though the fee practice now sits between.
- **Rollback:** the web app alone may be rolled back. The API alone may not: an older API refuses the new lesson's saves
  (400). A finish is kept on the device and sent again once the API is back; part-way progress can be lost on a reload.

### 2026-11-28 — Chapter 2's checkpoint "Checkpoint: wallets, fees and the networks"

The chapter's last stop (owner 2026-11-28: build now, review later; its own PR). `checkpoint-ch2`: ten multiple-choice
questions, pass at eight, question-set **version 1**. Comparison row T22.

- **Questions** (`learn/checkpoints.ts`), our own order, words and situations: coin or token (Lesson 5), an exchange account's
  risk (7), what a stablecoin is built to do (6), why a network fee (8), what pays a token's fee (5, a made-up token), what a
  private key allows (7), what a liquidity provider does (9), a utility token (5), why a trader waits in a stablecoin (6), a
  web address with a wrong letter (9). No question uses a lesson question's words (several test the same idea
  in a new form, as a checkpoint should). A miss offers **Review Lesson N**.
- **Text:** fact checked by a technical-writer agent. Applied from the draft: the fee answer no longer says every fee pays
  somebody (some chains burn it all); the token question asks who pays the fee, so it no longer gives away the first one.
  From the built text: the token send is from the learner's own wallet (an exchange can take its fee from the token); no
  answer given away by a pattern or an earlier question; every question stands alone, because the result lists a missed one
  without its context.
- **Ids:** `checkpoint-ch2` in the client's `CHECKPOINT_IDS`, the map, the landing walk, the server's `LEARN_ITEM_IDS`,
  `LEARN_CHECKPOINT_IDS` and `CHECKPOINT_VERSION`, and the SDK's `LEARN_ITEM_IDS` and `CHECKPOINT_VERSIONS`;
  `LearnEventRequest` excludes every checkpoint by that list. No migration.
- **The map and the pages:** chapter 2 has nothing left "coming soon"; the public FAQ says each chapter ends with a checkpoint.
- **Two older lines fixed (code review):** a pass now says whether a next chapter is open (it always said "opens as soon as
  it's ready"), and a locked chapter's checkpoint says to pass the one before (it named the lesson above it). Left for the
  owner: the result lists a missed question without its context, so a few of chapter 1's read oddly there.
- **Rollback:** the web app alone may be rolled back. The API alone may not: an older API refuses the new checkpoint's pass
  (400), which the app keeps on the device and sends again once the API is back.

### 2026-11-28 — Chapter 2's second practical stop: "Try a swap with a practice wallet"

Owner, 2026-11-28: "practice wallet and swap including building the widget", designed in a visual Q&A the same day: docked where
the order form sits and guided by the tour (full screen on a phone), two tabs **App** and **Wallet** with a dot on Wallet when it
wants an answer, the wallet's request as a sheet that rises at once over the dimmed app, and the flow swap then revoke. Between
Lesson 9 and the checkpoint. Its own PR.

- **Simulation only** (`apps/client/src/practice/`): no wallet connection, no network call, no keys, and no field that takes
  text, so nothing asks for or accepts an address or a recovery phrase (a test holds this). In memory only, reset each time;
  the paper account is untouched. The numbers are Lesson 9's pool (10 ETH, 20,000 USDC, x × y = k, fee 0.3% from the input),
  start 500 USDC and 0.02 ETH, a pretend network fee of 0.0001 ETH a signature.
- **USDC, not the paper account's USDT (owner, 2026-11-28):** kept so the wallet's money isn't mixed up with the practice
  money, and the panel's warning line also says "Separate from your paper account."
- **The panel** (`SwapPanel`, docked by `SwapDock` in place of the order form and edit panels): the App tab (connect, 100 or 200
  USDC, the quote, Review swap), the Wallet tab (balances, the swap's costs, permissions with Revoke), the request sheet (its own
  dialog: focus inside, Tab kept, Esc rejects and the guide stays; "Rejected" offers the request again). Focus goes back to the
  button that asked, or the panel's heading. The dot comes with words for screen readers.
- **The tour:** `try-a-swap` (four steps; saved and counted when the swap is signed), then `review-swap` (the Wallet tab,
  balances, costs, permissions, Revoke) and `review-swap-clean`. New step field `clickAnchor`: the ring goes round the request
  or the permissions card while the step ends on Sign, Review or Revoke, so the bubble never covers what it asks about.
- **Choices made without a question to the owner, for review:** an old no-limit permission ("Practice Game") is in the wallet
  from the start, so Revoke always has something to do (an "only this amount" permission is used up by the swap); the made-up
  names "Practice Swap" and "Practice Game"; "Show the request again" after a rejection; the amount and Review swap are one step.
- **Ids:** `try-a-swap` in the client's `TOUR_IDS`, the map, the landing walk, the server's `LEARN_TOUR_IDS` and
  `LEARN_ITEM_IDS`, and the SDK's `LEARN_ITEM_IDS`. New anchors `swap.*`. The `all-tours` badge is unchanged (open call). The
  stop is not read out as "on the real chart". Lesson 9's summary now says it comes next. No migration.
- **Checks:** fact checked by a technical-writer agent on the built text, then `/code-review high`. Applied: a refused request
  says only that it did nothing (a permission already signed stays); "transaction", not "signature", pays the fee; the swap's
  receipt keeps its own fees; a minimum you get (0.5% under the quote); what connecting does; "cannot take your USDC"; the old
  permission named; practice fees said to be equal. From the review: no Back onto a done action; a fresh wallet at each start of
  the stop only; "Open the App tab" hints; Tab leaves a refused request, and a refused revoke can be closed; focus stays in the
  dialog; the bubble stands beside a docked panel's control when there is no room above or below; the order form's controls end
  the guide; the dock's styles in a CSS module and its width a token (`sidePanel`). Left for the owner: the map still gives the
  swap the dumbbell, which the legend calls "Practice on the real chart" (an icon or legend change is a visual decision).
- **Guide overlay (all tours):** a control cut off by a box that scrolls up and down is now scrolled into view, as one cut off
  sideways already was.
- **Landing walk:** with eight stops in chapter 2, labels wrap to their narrower column (they ran into each other around
  800 px), and "More chapters on the way" sits further left, clear of the guides, who now end the walk beside it.
- **Rollback:** the web app alone may be rolled back. The API alone may not: an older API refuses `try-a-swap` (400) and a tour's
  finish is not queued. Roll back both, or the web app only.

### 2026-11-28 — Fix: lesson progress on `/chart`

`useTourProgress()` was called only by `DashboardPage`, so a signed-in learner on `/chart` had no progress loaded or
saved. `ChartPage` calls it too (`ChartPage.progress.test`; row 14.1.20).

### 2026-11-28 — The learning path for visitors: the button, and the map behind a sign-in card

**Context:** owner, 2026-11-28: a visitor should see that there is a learning path, and what is on it, before having an
account. Visual Q&A answers, built as given. **Replaces** the 2026-11-22 "Crypto path sends a visitor to log in".

- **Where:** the learning path button (`nav.learn`) shows to visitors on `/chart`, left of **Sign in**, and in the public
  pages' top bar, left of **Live Chart**. A plain icon, no dot. Not while the session is being restored. The public bar
  draws the drawer itself (`TopBar marketing`); the dashboard's is `DashboardInner`'s, as before.
- **Menu:** **Product ▾ → Crypto path** opens the same drawer over the page for a visitor (a plain click; a new-tab press
  stays a link to `/path`). Signed in it still goes to `/path`.
- **The drawer without an account:** an untouched map (0%, Lesson 1 next, no habits), dimmed (`bg.page` 50%, 1.5 px
  blur) and inert under a solid card: "Learn to trade, step by step", "Lessons need a free account, so your progress is
  saved.", **Sign in to start learning** (solid `color.purpleDark`; white on the brand gradient fails AA) and **Create a
  free account**. The heading and ✕ stay live, Tab goes round ✕ and the card, Esc and the backdrop close. It is
  `SignInLock`, extended with its words, destination, second link and a `card` variant; the trading locks are unchanged.
- **Way back:** both card controls close the map and pass `state.from: '/path'` (`useSignInToLearn`), which
  `safeReturnPath` already allows: after signing in, the dashboard with the map open. A new account verifies its e-mail
  first, as everywhere.
- 🔐 **No lesson without an account:** the drawer's start and skip actions do nothing for a visitor (also with the lock
  tampered with), and the dashboard draws no tour, lesson, checkpoint, welcome card, e-mail offer or practice swap for
  one. A session that expired keeps its progress in the stores for the account's return; the visitor's map is drawn
  empty without resetting them. No account API is called.
- **Public header, 768–899 px:** tighter link padding and no wrapping, so the row still fits beside the button.
- **While open:** the page behind doesn't scroll; closing it returns the focus to what opened it (else the bar's button).
  A map opened over a public page closes when that page is left, Back included. If the map fails on a public
  page, the page stays; when its code couldn't be fetched, it also reloads if online (`MapLoadBoundary`). A session still waiting for the server
  gets no visitor's button, and follows Crypto path to `/path` (Reconnecting / Try again).
- **Tests:** rows 14.1.16–14.1.21.
- **Choices made without a question to the owner** (listed for review; released as built on the owner's instruction of
  2026-11-29): the button sits left of **Live Chart** on the public pages (they have no Sign in); signed-in visitors of
  those pages get no button, as before; the card is at most 300 px wide with 20 px padding and 12 px gaps, its words
  centred, the link semibold and underlined as on the sign-in pages; `/path` opened itself still goes to `/login`; the
  tighter header above.

### 2026-11-30 — Chapter 3 opens: Lesson 10 "Your first buy, from cash to coin"

Owner, 2026-11-30: chapter 3, "From your money to your order", follows the topic order; one PR a stop. Planned: five
lessons (a first buy, trading pairs, the order book, market and limit orders, slippage), a limit-order practical stop moved
by dragging its chart line, and a checkpoint. Order book, spread, depth, market and limit orders, partial fills, costs and
slippage are taught in full here; stop orders stay for a later chapter. This entry is the first stop.

- **Lesson:** `lesson-first-buy`, 7 min, 16 screens, step base 60; first step 61. Cards: the sneak peek; five stops from
  cash to coin (key, place, ID, money, order); who holds the key; picking an exchange (none recommended); the ID check;
  paying and ordering; multiple choice (two ways to pay); the swap app route; **Do the math** ($200 by card at an example
  $60,000: a $6 card fee, about $0.19 trading fee, about 0.00323 BTC); the way back; **Drag and drop** (Zoe cashes out); a
  warning on hurry and copied sites; **Your call** (a countdown: leave it); **Pick the right ones**; summary and close.
  No practice trade: chapter 1's Buy stop covers it.
- **Title:** changed from the planned "Zoe's first buy", as Lessons 4 and 7 already show Zoe trading every week.
- **Text:** approved by the owner after a technical-writer fact check: a loss warning; coins are often bought and then moved
  to a wallet; registration is not protection; send from a wallet to an exchange before cashing out; selling or swapping
  may be taxed; approve only what you understand.
- **Chapter on the map:** amber with dark ink (owner's visual Q&A). The five lessons and stops still to write show as
  "coming soon". It opens on chapter 2's checkpoint, whose result now says the next chapter is open.
- **Landing walk:** a third row, left to right, with the "more chapters" dots after its last stop (they now follow the
  last row's direction). A chapter with stops still to write counts them on its card ("1 of 7 done") and is never ticked
  or flashed as passed.
- **FAQ:** "Ten lessons in three chapters"; the first two chapters end with a checkpoint, chapter 3 is being written.
- **Pictures:** six new flat drawings and the sneak peek's graphic (`LessonArt.tsx`); `walletJobs`, `cexMiddle` and
  `swapSteps` reused. No new concept.
- **Ids:** `lesson-first-buy` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and
  `LESSON_FIRST_STEP`, and the SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`. No migration.
- **Percent:** a new built stop lowers the map's percent for everyone who had finished what was there.
- **Rollback:** the web app alone may be rolled back. The API alone may not: an older API refuses the new lesson's saves
  (400). A finish is kept on the device and sent again once the API is back; part-way progress can be lost on a reload.
- **Review:** the built text was fact checked again, and `/code-review high` run. Applied: a second backup besides the
  recovery phrase; send coins over on the right network; a real app's price timer told apart from a countdown in a
  message; the cash-out picture shows the exchange before the sale; the order summary names its price; the warning picture
  carries no advice, as Your call shows it too; one exclamation mark on the warning card; and on the landing walk, a
  card starts under the row above's lowest label (at 820 px a long title ran into the third card).

### 2026-12-02 — Chapter 3, Lesson 11 "BTC/USDT: what the slash tells you"

Second stop of chapter 3 (owner: "start with lesson 11 all the way to PR to develop"; text and pictures approved
2026-12-02 after a technical-writer fact check).

- **Lesson:** `lesson-pairs`, 8 min, 18 screens, step base 60; first step 61. The sneak peek; two names, one market (a
  stall-sign analogy); one price, read it right; what moves on Buy and Sell (said to be spot: on the perpetual no coins
  change hands); multiple choice (selling LINK/USDT gets USDT); **Choose buy or sell** (Zoe's plan on real SOL/USDT
  spot candles, close 152.72 on 24 Sep 2024); what a pair is priced in; two steady coins; every coin has its own story;
  no direct pair; **Do the math** (ADA to LINK by USDT: two 0.1% fees, about 0.40 in all); **Drag and drop** (four
  steps); **Do the math** (2.5 × 152.72 = 381.80; 100 ÷ 152.72 ≈ 0.655); finding a market; **Match boxes** (pair to
  quote group); **Your call** (the one-tap "no fee" swap); summary and close. No practice trade.
- **Chart:** SOL/USDT on the spot market (the default candles are the perpetual, which closed 152.70), 8 Sep to 7 Oct
  2024, frozen at 24 Sep with a plan line at 150. Verified closes: none above 150 from 8 to 23 Sep; 25 Sep 147.96; 26 Sep
  155.54; 7 Oct 143.97. Its Why says the price went both ways.
- **Concepts:** `trading-pair`, `base-currency`, `quote-currency`.
- **Pictures:** six new flat drawings (`pairParts`, `pairArrows`, `quoteCoins`, `steadyPair`, `twoHops`, `quoteTabs`)
  and the opening graphic `peekPairs`, with real coin logos; `usdtPair` and `tickerBadges` reused.
- **Map and landing:** a second stop in chapter 3 ("1 of 7" becomes "2 of 7" on the walk's card); the FAQ says "Eleven
  lessons in three chapters".
- **Ids:** `lesson-pairs` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and
  `LESSON_FIRST_STEP`, and the SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`. No migration.
- **Percent:** a new built stop lowers the map's percent for everyone who had finished what was there.
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not (an older API refuses the
  new lesson's saves with a 400; a finish is kept on the device and sent again once the API is back).

### 2026-12-03 — Chapter 3, Lesson 12 "Two queues and a price"

Third stop of chapter 3 (owner: "start lesson 12"; outline and text approved 2026-12-03 after a technical-writer
fact check; visual Q&A: side-by-side bid and ask columns, green bids and red asks, the slider widget).

- **Lesson:** `lesson-order-book`, 9 min, 21 screens, step base 60; first step 61. The sneak peek; someone in the
  middle (the exchange is the venue, not the other side); the order book (two queues, analogy); bids and asks;
  multiple choice (an ask at 15.10 waits among the asks); **Do the math** (spread 15.00 − 14.98 = 0.02, about 0.13%);
  the first cost of a trade; multiple choice (spread of 59,990 / 60,010 = 20); when two offers meet; the last deal is
  the price; best price first; **Drag and drop** (the asks in the order a buyer meets them); how deep is the queue;
  **Do the math** (buying 12 LINK walks three prices: 180.22, average about 15.018); depth is one part of liquidity;
  same coin, different queues (says our practice market fills in full at the best price and has no depth panel);
  **Your call** (3,000 USDT into a thin book); **Pick three** (signs of a thin market); **Try it** (the existing
  `eat-the-queue` widget); summary and close. No practice trade.
- **The book:** one made-up LINK/USDT book on every card: bids 14.98 × 5, 14.96 × 8, 14.92 × 12; asks 15.00 × 4,
  15.02 × 6, 15.05 × 10.
- **Widget change:** `eat-the-queue`'s slippage figure now measures the average price against the start, not the worst
  deal (the Blog's definition: the gap between the price you expected and the price you got). Its test and numbers
  moved (thin queue, 6 coins: −3.17%, was −6.00%).
- **Concepts:** `bid`, `ask`, `market-depth`, `price-discovery`.
- **Pictures:** seven new flat drawings (`bookSides`, `bidAsk`, `spreadGap`, `matchMeet`, `lastDeal`, `bookWalk`,
  `twoBooks`) and the opening graphic `peekBook`; `deepThin` and `cexMiddle` reused.
- **Map and landing:** a third stop in chapter 3 ("2 of 7" becomes "3 of 7" on the walk's card, four stops "coming
  soon"); the FAQ says "Twelve lessons in three chapters".
- **Ids:** `lesson-order-book` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and
  `LESSON_FIRST_STEP`, and the SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`. No migration.
- **Percent:** a new built stop lowers the map's percent for everyone who had finished what was there.
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-19 — Lesson 28 "Plan the trade, then trade the plan" (chapter 8, third stop)

Built from the fact-checked text note 97 (outline notes 61 with the changes of note 62). Owns the routine around the plan: the checklist,
the review after the close, patterns and small samples. Plan parts are Lesson 22's, size Lesson 17's, market first Lesson 18's (callbacks
only). LINK at a made-up 15.00; Zoe is the learner of Lessons 21 to 23.

- **Lesson:** `lesson-trade-plan`, 8 min, 13 cards plus the Your call, the summary and the close (the note sheet is the 17th screen),
  step base 60; first step 61. The sneak peek; two trades, one result; the plan and the checklist (`trade-plan`, `pre-trade-checklist`
  new); **Match boxes** (four plan parts); Pulin's pre-flight analogy; multiple choice (no stop, do not trade); **Drag and drop** (five
  steps); the Journal tab; after the close (`trade-journal` new); multiple choice (the win that broke the plan); the pattern in your
  records; **Pick three of six** (five trades); keep it small; **Your call** (the perfect setup); summary ("Next up: the chapter
  checkpoint") and close. No "Try it" screen, no practice offer, no sum card.
- **Concepts:** `trade-plan`, `pre-trade-checklist`, `trade-journal` new, free. Reused: none as a link.
- **Chapter 8:** Lesson 28 is the third open stop; only the checkpoint stays a locked "coming soon" title. The walk reads "Chapter 8 · 3
  of 4 done". The FAQ says "Twenty-eight lessons in eight chapters".
- **Pictures** (the UX role's decisions, in place of the owner's visual Q&A): six flat drawings, 320 x 160, guide corner free, our tokens
  only: `peekTradePlan` (Trade/plan, Ask/first, Review/it, Few/trades), `twoReceipts` (Mia's and Leo's receipts, both about $10 lost),
  `tradePlanCard` (four numbered lines: entry, stop, target, size), `checklist` (five questions, "one no means wait"), `journalTab` (a drawn
  Journal tab: Time and Text, a pencil, three lines; not a screenshot), `journalPattern` (five days, the repeated slip in amber).
  Guides: Pulin `tick`, Berwyn `tock`; no worried mood.
- **Delegated decisions** (category, role, answer, why): (1) **Practice tour pending:** none in the draft; workflow role. (2) The draft's
  "Your call" is the moment, after the last card; the questions sit in cards, so `checks` stays empty; answer positions as in the draft
  (card 6 second, card 10 third, Your call first, pick tiles 1, 3, 6). (3) The journal-tab picture is drawn, not a real screen capture;
  UX. (4) The draft's journal-line and can-do lines are not shown (no such field; the close shows the recap and the note sheet);
  content. (5) Callbacks checked against built lessons: 17, 18, 21, 22; "Next up" names the checkpoint, a coming-soon title. (6) No cap
  violations. (7) No commit, push or PR from this build; workflow role.
- **Ids:** `lesson-trade-plan` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and `LESSON_FIRST_STEP`, and
  the SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`. No migration.
- **Percent:** a new built stop lowers the map's percent for everyone who had finished what was there.
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-19 — A learning review for written lessons

- **New skill** `.claude/skills/lesson-review` (owner 2026-12-19): five checks on a written lesson (concept breakdown,
  sequence of delivery, engagement, language and terms, and a blind beginner simulation run by a separate agent). It
  reports only, into the git-ignored `guided-learning-topics/notes/`; fixes go through `lesson-authoring`.
- **lesson-authoring:** a concept and sequence review of the outline (step 2), and a new step 8, the learning review of
  the built lesson, before the coverage check (now step 9).
- **Honest limit:** the simulated beginner is an AI, so its findings count most when checks 1–4 agree; the learn funnel
  and real beginners are the real test.

### 2026-12-19 — Chapter 3, Lesson 13 "Now, or at your price?"

Fourth stop of chapter 3 (sprint day 1, "Who decides what" in `lesson-authoring`: outline notes 45, fact-checked text
notes 53, built from that text).

- **Lesson:** `lesson-orders`, 9 min, 19 screens, step base 60; first step 61. The sneak peek; **market order: now**
  (offers the existing `practice-buy` tour, 100 USDT, "Try it on the chart"); our practice market is simpler (a market
  order fills whole at the best ask or bid); **limit order: your price** (Berwyn's note-at-a-shop analogy); below to buy,
  above to sell; multiple choice (a limit buy at 14.90 waits); it may never fill; part now, part later (partial fills
  are not simulated, the card says so); it stays until you cancel; **Match boxes** (market order, limit buy, limit
  sell); maker and taker (0.1% both ways here, like Bybit's standard spot rate); **Do the math** (200 USDT there and
  back: 0.27 spread plus 0.40 fees, 0.67 in all); a big order, a short queue (points to Lesson 14 for slippage);
  multiple choice (a market buy of 3 LINK fills at 15.00); where it sits on screen (no order-book panel; a waiting
  order is a labelled line on the chart and a Working row in the Orders tab); **Your call** (the price runs away from a
  limit buy at 14.92: leave it waiting); **Drag and drop** (the order panel from the Limit tab to Buy); summary and
  close. No Try it screen.
- **Same book as Lesson 12:** LINK/USDT bids 14.98 × 5, 14.96 × 8, 14.92 × 12; asks 15.00 × 4, 15.02 × 6, 15.05 × 10.
- **Concepts:** `market-order`, `limit-order`, `partial-fill`, `maker-taker`, all free.
- **Pictures** (the UX role's decisions, in place of the owner's visual Q&A): six new flat drawings in the Lesson 12
  style, always on top of the text, 320 × 160, guide corner left free: `peekOrders` (the opening path), `marketNow`
  (Buy now arrowing to the best ask), `limitLine` (a candle chart with a white line for the price now and a dashed
  amber line at 14.90), `waitingOrder` (the price climbing away from that line: never reached), `roundTrip` (buy 15.00,
  sell 14.98, 0.27 + 0.40 = 0.67), `chartOrders` (the chart with the labelled Limit line beside the panel's Market and
  Limit tabs, the Limit tab lit). The candles and lines are the real chart's look, not a stand-in; the colours are the
  tokens, green and red only where they mean a bid and an ask. The book card on the "which price" quiz reuses
  `bidAsk`. The outline's `waitingLine` is `waitingOrder`, because Lesson 8 already owns `waitingLine`.
- **Delegated decisions** (category, role, answer, why): (1) the math's seven steps became six, because the skill caps a
  sum at six: the two fees are one step, "Both fees, same size, 0.20 × 2 = 0.40", and the answer notes that the sell fee
  (0.1% of 199.73) rounds to 0.20 too; content, `lesson-review` role. (2) Picture layout, tabs and colours as above; UX
  role. (3) Partial fills stay unbuilt and 0.1% both ways stays, as the draft's defaults; open for the owner. (4) No
  commit, push or PR from this build; workflow role.
- **Map and landing:** a fourth stop in chapter 3 ("3 of 7" becomes "4 of 7" on the walk's card, three stops "coming
  soon"); the FAQ says "Thirteen lessons in three chapters".
- **Ids:** `lesson-orders` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and
  `LESSON_FIRST_STEP`, and the SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`. No migration.
- **Percent:** a new built stop lowers the map's percent for everyone who had finished what was there.
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-19 — Chapter 3, Lesson 14 "The price you saw, the price you got"

Fifth stop of chapter 3 (sprint day 1, "Who decides what" in `lesson-authoring`: outline notes 47, fact-checked text
notes 55, built from that text).

- **Lesson:** `lesson-slippage`, 10 min, 19 screens, step base 60; first step 61. The sneak peek; back to the two jars
  (Lesson 9; Berwyn's photo-of-a-price-tag analogy); expected, then received (`slippage` defined: a gap in price, not a
  fee, and it can help you); two causes, time and size; **Match boxes** (which cause: time, size, time); **Do the math**
  on the Lesson 12 book (buy 12 LINK: 180.22, not 180.00, about 0.12% as 0.22 ÷ 180.00); a limit caps it, with a catch (a partial fill);
  on a swap, in the quote or after it; the tolerance setting (Pulin's taxi-driver analogy); **Do the math** (200 USDC in
  the 10 ETH and 20,000 USDC pool: quote 0.09901 ETH, 1% floor 0.09802); multiple choice (a floor is a minimum, not a
  target), asked before the reveal (review 2026-12-19, so a response breaks the run of cards); someone swaps first
  (50 USDC: completed at 0.09852; 500 USDC: refused at 0.09426); too tight, too loose (a
  sandwich bot); choosing a number (about 0.1% to 5%); here, in practice (no depth in the practice market; the practice
  swap has a fixed 0.5% floor, "Minimum you get", no setting); **Your call** ("set it to 49%": keep a small number);
  **Pick three** (what makes slippage bigger); summary and close. No Try it screen and no practice trade.
- **Concepts:** `slippage` rewritten (time and size, the price-tag-at-the-till thought); `slippage-tolerance` new, free.
- **Pictures** (the UX role's decisions, in place of the owner's visual Q&A): eight flat drawings in the Lesson 12
  style, always on top of the text, 320 × 160, guide corner left free: `peekSlippage` (the opening path),
  `twoJarsAgain` (the Lesson 9 jars with 10 ETH and 20,000 USDC), `quoteVsGot` (15.00 beside 15.02 and an amber "the
  gap: slippage" pill), `twoCauses` (Time and Size panels), `bookLink` (the Lesson 12 book, a buy of 12), `quoteThenSwap`
  (quote, others, yours), `toleranceBar` (a number line: the floor 0.09802 under the quote 0.09901, "refused" on the
  muted side, "goes through" in amber), `jarsMoved` (the pool before and after a 500 USDC swap, 9.76 ETH and 20,500
  USDC). Amber marks the gap and the floor, white the quote; green and red stay with bids and asks (the book).
  Coin symbols are text or the existing coin logos, no brand.
- **Delegated decisions** (category, role, answer, why): (1) the match boxes need one meaning per story, so the draft's
  Time / Time / Size became "Time: the price moved", "Size: it used the next prices", "Time: someone swapped first";
  content, `lesson-review` role. (2) Card 13's "Worried" mood became "thinking": the lesson test keeps worried for a
  scam or a stop, and the sandwich warning has neither word. (3) "Set 100%" became "Set the maximum": the no-hype test
  rejects a three-digit percent. (4) "Lesson 1" and "Lesson 13" were added where the cards reuse a term an earlier
  lesson taught (`slippage`, `market-order`); the test requires it. (5) The close says "Next up: the chapter 3
  checkpoint" (the draft's placeholder). (6) No commit, push or PR from this build; workflow role.
- **Map and landing:** a fifth stop in chapter 3 ("4 of 7" becomes "5 of 7" on the walk's card, two stops "coming
  soon"); the FAQ says "Fourteen lessons in three chapters".
- **Ids:** `lesson-slippage` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and
  `LESSON_FIRST_STEP`, and the SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`. No migration.
- **Percent:** a new built stop lowers the map's percent for everyone who had finished what was there.
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-19 — Chapter 3's checkpoint "Checkpoint: pairs, orders and prices"

`checkpoint-ch3`: ten multiple-choice questions across Lessons 10 to 14 (two each), pass at eight, question-set **version 1**,
built from the fact-checked note 69. Four options a question (chapters 1 and 2 use three), which the sheet already handles.

- **Questions** (`learn/checkpoints.ts`), our own situations: what to check before a buy and a "hurry" message (10), what
  Sell gives and gets, and the cost of two trades ADA to LINK (11), the spread and a market buy walking the book (12), a
  limit buy that never fills and a partial fill (13), which cause of slippage and a swap under its tolerance's floor (14).
  Each stands alone. Where a real exchange and our practice market differ the stem says which ("On a real exchange",
  "On our practice market"); the partial-fill question says "ordinary limit buy", as an exchange also offers fill-or-kill
  and immediate-or-cancel. Right answers by position: 0 x3, 1 x3, 2 x2, 3 x2.
- **Ids:** `checkpoint-ch3` in the client's `CHECKPOINT_IDS`, the map, the landing walk, the server's `LEARN_ITEM_IDS`,
  `LEARN_CHECKPOINT_IDS` and `CHECKPOINT_VERSION`, and the SDK's `LEARN_ITEM_IDS` and `CHECKPOINT_VERSIONS`. No migration.
- **The map and the pages:** the checkpoint is a built stop of chapter 3. The "Name your price" tour is still a "coming
  soon" title, so it shows after the checkpoint until the tour is built and moved into `nodes` ahead of it
  (`path.test.ts` holds the checkpoint last among the built stops). Passing it opens no chapter (none is written after
  it). The FAQ now says each chapter ends with a checkpoint.
- **Rollback:** the web app alone may be rolled back. The API alone may not: an older API refuses the new checkpoint's pass
  (400), which the app keeps on the device and sends again once the API is back.

### 2026-12-19 — Chapter 4 opens with Lesson 15 "The coin everyone is talking about"

First stop of chapter 4, "Avoiding beginner traps" (sprint day 1, "Who decides what" in `lesson-authoring`: outline notes 57
and 62, fact-checked text note 74, built from that text).

- **Lesson:** `lesson-hype-trap`, 11 min, 22 screens, step base 60; first step 61. The sneak peek; a made-up coin that rose
  tenfold (SunCoin, "made-up example"); rising is not worth (Berwyn's auction analogy); pump-and-dump (`pump-and-dump`
  new); **Drag and drop** (the six steps of the plot); **Do the math** by Pulin (Zoe buys at 8.00, the price falls to 1.00:
  87.5% lost, 700% to win back; the path's one owner of the first recovery sum); pump-and-dump or rug pull (they overlap);
  a real case (the 30 March 2026 US indictment of ten people at four market-making firms, worded as an accusation);
  multiple choice (which trick); six check cards (what does it do, who is behind it, does it work today, who holds the
  coins, is the pool locked, how do they treat questions) with a multiple choice after check 3 (MoonPaw fails checks 2 and 3);
  **Pick three** safer signs; checks do not prove safety (Berwyn frank); multiple choice (spot the trap); **Your call**
  (SunCoin passes all six checks and still rises: put in only what you could lose; review 2026-12-19, was the group-chat tip); summary and close. No Try it screen and no practice trade.
- **Concepts:** `pump-and-dump` new, free. Reused: `rug-pull`, `liquidity-pool`, `hindsight`.
- **Pictures** (the UX role's decisions, in place of the owner's visual Q&A): seven flat drawings in the Lesson 12 style,
  always on top of the text, 320 × 160, guide corner left free: `peekHype` (the opening path), `hypeSurge` (a steep green
  climb from 1.00 to 10.00, "SunCoin · made-up example", no logo), `crowdLast` (a few early buyers low, the crowd in amber at
  the top), `pumpPlot` (a grey price line in four beats, the top marked amber, "crash" in red), `fallClimb` (two bars: 8.00
  down to 1.00, "lost 87.5%", back up needs "+700%"), `checkTile` (six numbered tiles, shared by the check cards 1, 2, 3, 5
  and 6), `holdersBar` (one bar: three wallets with 30%, 30% and 20%, the rest 20%). Amber marks the crowd, the group and the
  top, green and red keep to up and down.
- **Delegated decisions** (category, role, answer, why): (1) the lesson test refuses three-digit percents, so "up 900%"
  (card 2, now "ten times the price", title "Up ten times in a week"), "up 2,000%" (card 19, "twenty times") and "up 300%"
  (Your call, "has quadrupled") are worded as multiples; the maths card keeps its 700% (sums are exempt); content,
  `lesson-review` role. (2) The test wants "Lesson 1" wherever a term taught earlier comes back, so the rug pull callback
  reads "from Lessons 1 and 3" (the term first appears in Lesson 1's swings card); content. (3) The questions sit inside
  cards as quizzes, so `checks` stays empty, as in Lessons 13 and 14; 6 questions in all (5, 9, 13, 17, 19 and the moment).
  (4) The worried mood stays unused (UX, the owner may overturn it for card 16). (5) Chapter 4's colour is
  `color.purple` with dark text (about 4.9:1 on `bg.page`), the landing walk's `violet` card; the chapter's title is the
  outline's "Avoiding beginner traps"; the stops still to write are titled from note 57 (Lessons 16 to 18 and "Checkpoint:
  beginner traps"). (6) Lessons 1 and 3 say a rug pull is hype, then creators sell everything, which blurs into card 7;
  left alone here, flagged for `lesson-review`. (7) No commit, push or PR from this build; workflow role.
- **Review round, 2026-12-19** (notes 99 and 103; screens still 22): the real-case card says two defendants already pleaded
  guilty (IRS-CI release) and "anyone not yet convicted is presumed innocent"; title "Rising is not value"; the maths card has
  5 steps (adds "0.875 × 100 = 87.5%"); check 5 says "a program" and what to look for (who, how much, until when); the
  recap's third point lists the six checks; Your call changed to the gray case (right answer: an amount you could lose).
- **Map and landing:** chapter 4 on the map after chapter 3 (locked until `checkpoint-ch3` is passed, which now says "and
  the next chapter is open"), Lesson 15 open and four stops "coming soon"; the walk gets a fourth row (violet card, "Chapter
  4 · 1 of 5 done", no check), the last row runs back so the dots and caption sit left of it; the FAQ says "Fifteen lessons
  in four chapters" and "The first three chapters each end with a checkpoint".
- **Ids:** `lesson-hype-trap` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and
  `LESSON_FIRST_STEP`, and the SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`. No migration.
- **Percent:** a new built stop lowers the map's percent for everyone who had finished what was there.
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-19 — Chapter 4's Lesson 16 "Ten coins, no plan"

Second stop of chapter 4 (outline notes 57 with the changes of note 62, fact-checked text note 75, built from that text).

- **Lesson:** `lesson-too-many-coins`, 8 min, 16 screens, step base 60; first step 61. The sneak peek; Zoe's watchlist of ten
  (coins are letters, made up, no logos); one week with two of the ten coins in focus; the panic sale; **Pick three** real problems; **Do the
  math** by Berwyn (the fee follows the money: $500 in one coin and $500 in five coins of $100 both cost about $1.00, the
  answer says "(Rounded.)"); costs you do not see (thin-coin spread, round trips, time, records); **Match boxes**
  (four habits and their costs); spreading, honestly (Pulin's eggs-in-two-baskets analogy); multiple choice (eight coins, one
  bad week, with Lesson 1's week to 5 August 2024 as the one dated case, no figure repeated); fewer coins, understood; a plan of
  three lines; **Drag and drop** (the plan before the click); **Your call** (a coin is trending); summary and close. No Try it
  screen and no practice trade (note 62 row 25; the owner can restore `practice-buy` on the plan card).
- **Concepts:** `diversification` new, free. Reused: `volatility`, `hindsight`. Review pass 2026-12-19 (notes 104, fact check 100): title of screen 3 now "One week, two coins in focus" (the art draws ten); a filled example on the plan card; card 7 cut to spread, round trips, time, records; one added tile ("The more coins you hold, the safer you are") replaces "Your coins stop moving..."; no screen moved.
- **Pictures** (the UX role's decisions, in place of the owner's visual Q&A): five flat drawings in the Lesson 12 style, on top
  of the text, 320 × 160, guide corner free: `peekFocus` (the opening path), `watchlist` (ten letter tiles A to J with small
  lines, one pair of eyes; no coin names or logos), `feesStack` (one $500 block beside five $100 blocks, both tagged "fee about
  $1.00" in amber), `eggsBasket` (two baskets: one crossed out in red, the other whole, "a flood wets both"), `planCardThree`
  (a card with three numbered lines). Guides unchanged (Pulin `tick`, Berwyn `tock`).
- **Delegated decisions** (category, role, answer, why): (1) the draft's card 15 "Write your three lines" is folded into the
  close's note prompt (no card type takes a note; the draft's own recommendation; 16 screens as note 62 counts); UX role. (2) The
  eight-coins question sits in a card as a quiz, so `checks` stays empty, as in Lessons 13 to 15; content. (3) The lesson test
  wants "Lesson N" where a term taught earlier returns, so `hindsight` on card 4 reads "(Lesson 15)"; content. (4) Card 5 tile
  icons: eye, lightning, calendar for the three right ones; coins, moon and safe for the wrong ones; UX. (5) Worried mood
  unused; UX. (6) No commit, push or PR from this build; workflow role.
- **Map and landing:** chapter 4 on the map now has Lessons 15 and 16 open and three stops "coming soon" (Lessons 17 and 18,
  the checkpoint); the walk's chapter 4 card reads "Chapter 4 · 2 of 5 done"; the FAQ says "Sixteen lessons in four chapters".
- **Ids:** `lesson-too-many-coins` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and
  `LESSON_FIRST_STEP`, and the SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`. No migration.
- **Percent:** a new built stop lowers the map's percent for everyone who had finished what was there.
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-19 — Chapter 4's Lesson 17 "How much to put in"

Third stop of chapter 4, and the lesson that **owns sizing** for the path (outline notes 57 with the changes of note 62,
fact-checked text note 76, built from that text). Later lessons call back to it and never repeat the formula.

- **Lesson:** `lesson-position-size`, 11 min, 20 screens, step base 60; first step 61. The sneak peek; one drop, two accounts
  (Bybit's BTCUSDT daily closes of 7 and 9 Nov 2022, $20,583 to $15,892, as Lesson 3, on a real chart); position size
  (`position-size` new; Pulin's ladder analogy); **Do the math** by Berwyn (22.8%, so $45.60 on $200 and $456 on $2,000);
  multiple choice (6% on $1,000 and on $100); too much, all in; **Do the math** by Pulin (five losses of 10% leave about 59,
  a gain of about 69% to get back, "as in Lesson 15"); **Pick three** signs of too big; too little (one 50-cent example and the flat network fee; the perpetual line is cut); decide the loss first (`risk-per-trade` new; Berwyn's budget analogy);
  **Do the math** ($1,000 x 1% = $10); multiple choice (risk or size); where the exit goes (`stop-loss` new; ends "Lesson 21 lets you place one"; the Fees card says to find Exits, which has a Stop loss field); **Do the math** by Pulin (size = $10 ÷ 0.05 = $200); **Match boxes** (stop 2%, 5%,
  10% against $500, $200, $100); multiple choice (which size: $500); **Do the math** (fees come on top: about $10.40; the
  order form's stop estimate leaves fees out, the one settled answer Lesson 22 copies); **Your call** (size up after two wins:
  keep the plan's size; option C "Move the stop wider and keep the bigger size"); summary and close. Review fixes 2026-12-19: card 6 defines an exit before it is used, card 9 cut to the 50-cent and flat-fee lines, card 13 simplified, card 14 shortened, Your call option C and Why reworded. No Try it screen and no practice trade (Lesson 21 owns `practice-stop-loss`).
- **Concepts:** `position-size`, `risk-per-trade` and `stop-loss` new, free (the ids every later chapter reuses). Reused: none
  as tappable terms.
- **Pictures** (the UX role's decisions, in place of the owner's visual Q&A): four flat drawings in the Lesson 12 style, on top
  of the text, 320 x 160, guide corner free: `peekSize` (the opening path), `sameDrop` (two bars, Lena's $200 and Zoe's
  $2,000, each with its red 22.8% slice, "same percent, ten times the money"; the fall of card 2 is a real chart, `sameDrop` is
  its fallback and card 4's picture), `badRun` (six shrinking bars from 100 to 59, the last in amber, "back to 100 needs +69%"),
  `exitLine` (a price line falling to a dashed red stop 5% under a dashed amber buy line, "risk $10 ÷ 0.05 = $200"; cards 13
  and 14). Amber marks the buy line, the end of the run and the result; green and red keep to up and down. Guides unchanged
  (Pulin `tick`, Berwyn `tock`), analogies by Pulin (card 3) and Berwyn (card 10), the worried mood unused.
- **Delegated decisions** (category, role, answer, why): (1) the draft's closing line "Next up: Lesson 18" reads "Next up: why
  one chart is not the whole story", as Lesson 16's close names its next lesson by topic; content. (2) The questions sit inside
  cards as quizzes, so `checks` stays empty, as in Lessons 13 to 16; 6 questions in all (5, 8, 12, 15, 16 and the moment).
  (3) Card 8's tile icons: coins, lightning, eye for the three right ones; pie, pin, note for the wrong ones; UX. (4) The
  draft's "Close" prompt is the close's note prompt, as in Lesson 16. (5) The card "as in Lesson 15" is true: Lesson 15's
  "What a late buyer loses" holds the first recovery sum; "as Lesson 1 said" is true: Lesson 1's "The market never sleeps" card says a
  fast move can fill a stop a little worse than its price. (6) No commit, push or PR from this build; workflow role.
- **Map and landing:** chapter 4 on the map now has Lessons 15 to 17 open and two stops "coming soon" (Lesson 18 and the
  checkpoint); the walk's chapter 4 card reads "Chapter 4 · 3 of 5 done"; the FAQ says "Seventeen lessons in four chapters".
- **Ids:** `lesson-position-size` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and
  `LESSON_FIRST_STEP`, and the SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`. No migration.
- **Percent:** a new built stop lowers the map's percent for everyone who had finished what was there.
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-19 — Chapter 4's Lesson 18 "One chart is not the whole story"

Fourth stop of chapter 4, and the lesson that **owns "market first"** for the path (outline notes 57 with the changes of note
62, fact-checked text note 77, built from that text). Lesson 28's checklist only points here.

- **Lesson:** `lesson-bigger-picture`, 9 min, 17 screens, step base 60; first step 61. The sneak peek; **two charts, one week**
  (Bybit spot closes, Solana beside Bitcoin, 6 and 11 Oct 2025, on real charts); the bigger picture ("often, never always",
  "as Lesson 4 said"); **Do the math** by Berwyn (Bitcoin about 11.3%, Solana about 23.6%, about twice, "as in Lesson 1"; six steps, the last two turn the parts into percents);
  multiple choice (look at the market first); fear and greed (`fear-and-greed` new); notice, then pause (Pulin's smoke-alarm
  analogy); **Choose buy or sell** (a made-up plan line at 115,000 on a frozen real Bitcoin chart of 10 Oct 2025: Sell, the
  plan decides, and the next days show the price back near the line); news or buzz; a headline that was not true (the 9 Jan
  2024 takeover of the US SEC's X account, worried mood for a scam); **Drag and drop** (pause, who posted, a second source,
  decide); news that lasts (the Ethereum Merge of Sep 2022 as a bare example; the 99.95% and the faster/fees lines were cut after the review of 2026-12-19); multiple choice (lasts or fades);
  **Pick three** hype headlines of six (one hype tile is now a sourceless prediction); **Your call** ("country to ban crypto": check, then stay with the plan); summary
  and close. No Try it screen and no practice trade; nothing touches the engine.
- **Two charts side by side** (new, `guide/LessonChart.tsx`): a `ChartScene` can carry a `beside` scene; the card then draws
  both charts in the one picture slot, each with its coin's name under it. Either history failing keeps the drawn `twoCharts`
  picture. One request each, through the loader's cache. No new anchor.
- **Concepts:** `fear-and-greed` new, free. Reused as callbacks only: `hindsight`, `volatility` are not marked on a card.
- **Pictures** (the UX role's decisions, in place of the owner's visual Q&A): three flat drawings in the Lesson 12 style,
  320 x 160, guide corner free: `peekPicture` (the opening path), `twoCharts` (two panels, Bitcoin and Solana, both falling
  over 6 to 11 Oct, no figures so card 3 and card 4's sum give nothing away; the fallback of card 2's real charts), and
  `fakeHeadline` (a generic post card from an "official" account saying "Funds approved!", stamped "not true", "the account
  was hacked": no logo, no real name). Amber marks the warning; green and red keep to up and down. Guides unchanged (Pulin
  `tick`, Berwyn `tock`), analogy by Pulin (card 7), math by Berwyn (card 4), worried only on the scam card (card 10).
- **Delegated decisions** (category, role, answer, why): (1) The draft's "red line, 115,000" reads "dashed line": the plan
  line is drawn dashed amber, as in every Choose buy or sell; UX. (2) The pick tile "Guaranteed 10x by Friday!" reads "Sure 10x
  by Friday!", because the tests ban the word "guaranteed" from lesson copy; content. (3) The question context of card 8 sits in
  the plan line under the chart, the one place Choose buy or sell shows text; UX. (4) The questions sit inside cards as
  quizzes, so `checks` stays empty, as in Lessons 13 to 17; 6 questions in all. (5) Tile icons of card 14: coins, lightning,
  people for the three hype ones; note, certificate, calendar for the news; UX. (6) The chart ends on 14 Oct as the draft says,
  so the rebound shows after the answer on card 8 only; card 2 shows 5 to 14 Oct (ten candles) under "the same six days" with
  the two marked days. (7) The callbacks are true: Lesson 4 says coins often move together, Lesson 1's Solana card says smaller
  coins swing harder, Lesson 3 holds hype, shock and the ETF hindsight card, Lesson 9 warns of copied looks. (8) No commit, push
  or PR from this build; workflow role.
- **Map and landing:** chapter 4 on the map now has Lessons 15 to 18 open and one stop "coming soon" (the checkpoint); the
  walk's chapter 4 card reads "Chapter 4 · 4 of 5 done"; the FAQ says "Eighteen lessons in four chapters".
- **Ids:** `lesson-bigger-picture` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and
  `LESSON_FIRST_STEP`, and the SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`. No migration.
- **Percent:** a new built stop lowers the map's percent for everyone who had finished what was there.
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-19 — Chapter 3's practical stop "Name your price" (drag a limit order)

Built to the UX spec (`guided-learning-topics/notes/68-name-your-price-spec.md`, role: senior UX designer, which replaces the
owner's visual Q&A for lesson work). One saved, reported stop, `name-your-price`, that chains three more chapters never
started alone: `name-your-price-see`, `-move`, `-cancel` (`PATH_REVIEW_IDS`, as `review-swap`). Spot BTC/USDT, phones too.
Place a limit buy of $100 about 3% under the price, see it wait as a line on the chart and as Locked USDT, move it, cancel
it, and end on "waiting is normal". It sits between Lesson 13 and Lesson 14 on the map, minutes 4.

- **The tour** (`guide/tours.ts`): a new step kind `drag` and the fields `valid`, `placesOrder`, `skipIf`, `doneWhenVisible`,
  `doneWhenOrderMoved`, `doneWhenOrderGone`, `touchText`, `alt`; the `ORDER_KEY` sentinel (`'@order'`), resolved by `stepKey`
  only. The guide changes nothing in the app. **Place** takes the resting order ids first, then keys only the order made in
  this run (`guide/tourOrder.ts`): an older resting order stays an ordinary line, never ringed. `tourOrder` is in memory,
  cleared by start, close and the end of the stop.
- **The line's marker** (`lib/orderLineMarker.ts`, `hooks/useTradeLines.ts`): the order's line is a canvas price line, so an
  invisible `chart.order-line` box (key = the order id, `pointer-events: none`, `aria-hidden`) sits on the last 140 px of it,
  by plain DOM writes (no React render), at most 5, one animation-frame loop only while one exists, cleared on cleanup
  (StrictMode safe). It hides when the line is off the visible range: the step then shows its hint.
- **Touch, and a bug fixed first:** `pointercancel` used to run `pointerup`, so a browser takeover (a scroll) opened a Confirm
  box at a random price; it now drops the drag and puts the line back. Grab tolerance by pointer: mouse 6, pen 12, touch 22 px,
  cut to half the gap to a neighbouring draggable line. The chart container gets `touch-action: none` while any draggable line
  exists (an order price or a TP/SL; it must be set before a touch starts, so it cannot wait for the hit; the trade-off is no page
  scroll by swiping on the chart then, and a chart with none still scrolls). The amend box's buttons are 36 px tall on a coarse
  pointer; the Orders pencil and cross show on touch (`pointer-coarse`) and are bigger.
- **Price guard** (`guide/priceGuard.ts`): Next waits until the limit price is 1% to 10% under the last price (the form's
  prefilled bid is never accepted) and the amount step has USDT pressed and 100. The suggestion (about 3% under, to the tick) is
  shown as digits to type, never filled in; the price field takes no thousands separators. `trade.warning` now sits on the
  form's amber box.
- **Edge cases:** order refused (the step stays, its note says what to do); filled at once (the stop counts as done and a card
  offers Start again); an edit refused (Confirm does not advance on the click, only when the price changed); filled mid-tour
  (a card: "Your order filled…", Done); gone another way (a card, or in the last chapter the cancel step passes); restart with
  an older order (`start()` forgets the old one; only the new order is keyed); closed or reloaded mid-chain (the order stays
  waiting, the learner cancels it by hand).
- **Always a second route:** the drag step always shows "Use the pencil instead" (the chart line is a canvas, so a keyboard or a
  screen reader cannot reach it): the ring goes to the edit panel, else the pencil, else the Orders tab. "Order moved." is
  announced politely.
- **Time frame:** a short time frame can hide the line, so chapter 2 opens the time menu and picks 1d (skipped when already on
  1d). The tour found there is **no pane header in a single-chart layout** (the spec's `pane.header.interval*` anchors exist
  only with two or more panes), so the symbol bar's dropdown got `symbolbar.interval-picker` and `symbolbar.interval` (key = 1d).
- **Review fixes (2026-12-19):** the marker cap keeps the tour's order (`pickMarkerIds`: it first, then newest first); the move
  chapter's baseline price is taken when its drag step mounts (a pencil move in "see" no longer finishes it); the filled-at-once
  card says "Choose Start again" and closes on Escape; `symbolNow` is a selector, not a `getState()` read in render.
- **Second review fixes (2026-12-19):** the line markers and their frame loop exist only while a Name your price chapter runs
  (and in the `VITE_E2E` build, whose scenario drags with no tour) and only on the active pane, so two panes on one symbol never
  duplicate the anchor; a rotation never lands on a `skipIf` step; the price guard takes plain decimals only (`4.9e4`, `0x10`,
  `Infinity` are refused); a missing order counts as "filled at once" only when a new filled history row shows, otherwise a
  neutral "could not see your order" card shows and the stop is not counted; Lesson 18's pair keeps a stable left scene and
  retries after a failed pair when the scene changes.
- **Ids:** `name-your-price` in the client's `TOUR_IDS`, the server's `LEARN_ITEM_IDS` and `LEARN_TOUR_IDS`, and the SDK's
  `LEARN_ITEM_IDS`; the chapters in `PATH_REVIEW_IDS` only. `ALL_TOURS_BADGE_IDS` unchanged. No migration. New anchors:
  `chart.order-line`, `chart.amend`, `.confirm`, `.cancel`, `tour.alt`, `tour.moved`, `symbolbar.interval-picker`,
  `symbolbar.interval`; `orders.row.edit` and `orders.row.cancel` are keyed by the order id.
- **Map and landing:** the stop is a built node of chapter 3 after Lesson 13 (the path's own order holds it until Lesson 13 is
  done; `NEEDS_DONE` is tour-to-tour only, so no extra lock); chapter 3 has no "coming soon" stop now, so the landing walk
  shows 7 of 7 and all three chapters flash a check; the FAQ says chapter 3 has a practice stop where you place a limit order,
  move it and cancel it.
- **Owner questions, answered with the spec's defaults (UX role):** Q1 does not count toward the "all tours" or "whole path"
  badge (`ALL_TOURS_BADGE_IDS` unchanged). Q2 band 1% to 10% under the last price, suggestion 3%. Q3 a learner whose order filled
  mid-tour counts as finished (completed is set at the end of chapter 1; the card says it worked). Q4 "Use the pencil instead"
  is always shown. Q5 the line is not offset above the finger on touch (decide after the M-7 check). Q6 the stop is locked
  until Lesson 13 by its place on the path, no separate rule. Q7 chapter 4 says nothing about an older order.
- **Tests:** Vitest for the tolerance helpers, marker, hook (touch, cancel, marker lifecycle), guard, order tracking, tours,
  store (skip, order, interrupt), the overlay (drag, pencil route, guard, cards, cancel) and the map and landing counts; the
  scenario `spot-limit-name-your-price` with a new `drag` step action in the Playwright runner covers rows 14.6.11 to 14.6.13
  (the run places at 49,900, since the fake feed's daily candles span only about 49,880 to 50,120, so a line 3% under is off
  its chart). 14.6.14 (a feed-driven fill) and 14.6.17 (a real phone) stay ⬜: the card is unit-tested, the phone is by hand.
- **Deviations from the spec:** the interval anchors above; the cancel step is done by the order leaving the waiting list, not
  the click; the Confirm step is done by the price changing, not the click; a fill of the tour's order is told apart by the
  engine's `o-<order id>` history row.
- **Risks:** a real-phone drag (browser takeover, a finger over the line) is settled only by the manual checks in
  `UI_REPRODUCTIONS.md`; on the real feed a line 3% under on 1d is expected on the chart but has not been seen there; the
  suggestion falls back to 2% if not.
- **Rollback:** the web app alone may be rolled back; the API alone may not (an older API refuses the new tour id's progress, 400,
  which the app keeps and sends again once the API is back).

### 2026-12-19 — Chapter 4's checkpoint "Checkpoint: beginner traps"

`checkpoint-ch4`: ten multiple-choice questions across Lessons 15 to 18 (3, 2, 3 and 2), pass at eight, question-set **version 1**,
built from the fact-checked note 98. Four options a question. Chapter 4 is now complete.

- **Questions** (`learn/checkpoints.ts`), our own situations (Zoe, a made-up token, a $3,000 account): the two checks a hidden
  team fails, who pays in a pump-and-dump, what a lock does (15); the cost of watching ten coins and coins falling together
  (16); the danger of a whole-account trade, the size sum 3,000 × 2% ÷ 5% = $1,200, a stop filling worse than its price (17);
  two charts, 11% and 24% (checked by script), and what to do first with a headline (18). Right answers by position: 0 x2,
  1 x3, 2 x3, 3 x2. Question 5's stem is "Then the whole market falls for a week" (Lesson 16 asks the same words, and a test keeps
  checkpoint stems apart from lesson questions).
- **Ids:** `checkpoint-ch4` in the client's `CHECKPOINT_IDS`, the map, the landing walk, the server's `LEARN_ITEM_IDS`,
  `LEARN_CHECKPOINT_IDS` and `CHECKPOINT_VERSION`, and the SDK's `LEARN_ITEM_IDS` and `CHECKPOINT_VERSIONS`. No migration.
- **The map and the pages:** the checkpoint closes chapter 4's built stops and no stop is "coming soon" there; the walk's
  chapter 4 card reads "Chapter 4 · 5 of 5 done" and is ticked. Passing it opens no chapter (none is written after it). The
  FAQ now says each chapter ends with a checkpoint.
- **Rollback:** the web app alone may be rolled back. The API alone may not: an older API refuses the new checkpoint's pass
  (400), which the app keeps on the device and sends again once the API is back.

### 2026-12-19 — Chapter 5 opens with Lesson 19 "When the crowd goes home"

First stop of chapter 5, "Market mechanics" (outline notes 58 with the changes of note 62, fact-checked text note 82, built
from that text).

- **Lesson:** `lesson-quiet-hours`, 10 min, 19 screens, step base 60; first step 61. The sneak peek; busy and quiet hours
  (`thin-hours` new; Bitcoin's average volume by UTC hour, Bybit spot, 3 to 30 Nov 2025: 14:00 about 740 BTC, 22:00 about 330);
  fewer people, thinner queues (Berwyn's 3 a.m. market-stall analogy); thin queue, bigger jump, wider gap ("Lesson 12");
  multiple choice (which hour costs more: 150.30 for 10 coins, 15.03 a coin, made-up books); weekends (13,500 against 7,800
  BTC, about 42% less); quiet hours are not safe hours (the 20 Nov 2025 23:00 hour, 1.6% lower, "an extreme case");
  **Match boxes** (cause to effect); the daily range (`daily-range` new); **Do the math** by Berwyn (104,205 − 100,289 = 3,916, 3.9%, 6 Nov
  2025); Dogecoin against Bitcoin (6.7% against 3.9%, 28-day averages 7.5% and 4.3%); multiple choice (which coin hits a 3%
  stop); **Your call** (the 3 a.m. alert, after that question: stay with the plan); costs counted again ("Lesson 13"); **Do
  the math** by Pulin (ten round trips: 0.67 x 10 = 6.70, 3.35%); **Try it: there and back** (the one practice offer,
  `practice-buy`, then the Assets sell-back as text; about $0.20 on Bitcoin); **Pick three** habits that cost less; summary
  and close. The lesson never says quiet hours swing more: the 28 days show the opposite for the hourly range (0.67% against 1.20%).
- **Concepts:** `thin-hours` and `daily-range` new, free. Reused: `spread` (Lesson 12).
- **Chapter 5:** title "Market mechanics" (the sprint plan's name), the green band (the tones cycle after chapter 4's violet;
  green sits furthest from it, and its walk card and ink exist), Lesson 19 open and "When selling feeds selling" and "Checkpoint:
  quiet hours and chain reactions" shown as locked "coming soon" titles. Chapter 4's checkpoint now opens it. The walk gets a
  fifth row ("Chapter 5 · 1 of 3 done", no check, it runs left to right so the dots sit right of it); the FAQ says "Nineteen
  lessons in five chapters" and "The first four chapters each end with a checkpoint".
- **Pictures** (the UX role's decisions, in place of the owner's visual Q&A): six flat drawings in the Lesson 12 style, on top of
  the text, 320 x 160, guide corner free: `peekQuiet` (the opening path: Busy/quiet hours, Thin queues, Daily range, Costs add
  up; "Busy/quiet" keeps the 10-character line), `hoursBars` (24 bars from our own hourly volume, 14:00 and 22:00 amber; cards 2
  and 3), `weekBars` (two bars, a weekday and a weekend day), `quietCandle` (one red hourly candle with open, close and low),
  `rangeBox` (a candle with its high, low and the range between; cards 9 and 10), `twoRanges` (3.9% and 6.7%). Reused: `deepThin`
  (card 4), `roundTrip` (cards 14 and 15). Amber marks what the card points at; green and red keep to up and down. Guides
  unchanged (Pulin `tick`, Berwyn `tock`), analogy by Berwyn (card 3), math by Berwyn (card 10) and Pulin (card 15), the worried
  mood unused.
- **Delegated decisions** (category, role, answer, why): (1) Card 7's picture is a drawn candle, not a `ChartScene`: the lesson
  charts read daily candles only (`loadScene` asks for `1d`), and a one-hour candle needs a new interval; the figures are the
  draft's, checked by script; UX. (2) The hour bars and the two weekday bars hold figures re-fetched from the public Bybit v5
  kline API on 2026-12-19 (hourly averages by script; 739.2 and 327.2 match the draft); content. (3) The questions sit inside
  cards as quizzes, so `checks` stays empty, as in Lessons 13 to 18; 5 questions in all (5, 8, 12, 17 and the moment). (4) The
  draft's "Next up: Lesson 20" reads "Next up: when selling feeds selling", as Lesson 17's close names its next by topic; content.
  (5) The pick tiles' icons: repeat, eye, lightning for the three costly habits; calendar, pin, calm for the three that cost less;
  UX. (6) Lesson 14's pick tile "Swapping at a quiet hour in a big pool" now reads "Swapping in a big pool when prices are steady"
  (icon calm) and its Why "A steady market and a big pool make slippage smaller, not bigger", so it does not clash with Lesson 19's
  thin hour (answer unchanged: still not a cause of slippage); content, technical-writer role (recommended in note 82). (7) Callbacks
  checked: Lesson 1 "smaller coins swing harder", Lesson 12 queues, thin book and spread, Lesson 13 round trip 0.67, Lesson 17
  stop-loss and a smaller size. (8) No commit, push or PR from this build; workflow role.
- **Ids:** `lesson-quiet-hours` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and
  `LESSON_FIRST_STEP`, and the SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`. No migration.
- **Percent:** a new built stop lowers the map's percent for everyone who had finished what was there.
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-19 — Lesson 20 "When selling feeds selling" (chapter 5)

Second stop of chapter 5, "Market mechanics" (outline notes 58 with the changes of note 62, fact-checked text note 83, built
from that text). Owns liquidation for the path.

- **Lesson:** `lesson-chain-reaction`, 10 min, 17 screens, step base 60; first step 61. The sneak peek; bigger size, thin cushion
  (a made-up $100 margin, 10x holds $1,000, "Lesson 1"); when the exchange closes you (`liquidation` new, Berwyn's rental-deposit
  analogy, isolated margin and our cross-margin start, the mark price); **Do the math** by Pulin (100 x 10 = 1,000, 100 / 1,000 = 0.1, 10%; about 9.7% on
  Bitcoin in isolated margin; cross margin sits further out); multiple choice (at 5x, about 20%); a forced close goes to market (`forced-sell` new, "Lesson 12" and "Lesson 13");
  one falls, the next follows (the loop); **Drag and drop** (the chain, five steps); multiple choice (what a forced sell does to the
  price); thin queues speed it up ("Lesson 12", our feed is Bybit's price so our orders never move it); a real day (**chart**,
  Bybit's BTCUSDT perpetual daily candles, 10 Oct 2025: open $121,603, low $101,046, close $112,733; CoinGlass's total above $19
  billion, no cause named); **Match boxes** (liquidation, margin, forced sell, chain reaction); what brakes exist (insurance fund,
  mark price; our engine has no fund and closes at the bankruptcy price); what you control ("Lesson 17" stop; Est. liq. price on the
  perpetual order form above 1x); **Do the math** by Pulin (a 6% fall on 2x against 10x: $12 against $60, 60% of the margin);
  **Choose buy or sell** (Zoe's plan, the 16 Jun 2022 close of $20,385 under 21,000: Sell); **Your call** (everyone is long: keep the
  plan's size and stop); summary and close. No practice offer (below).
- **Concepts:** `liquidation` and `forced-sell` new, free. The `peek` of each is the draft's line; the `think` lines are the rental
  deposit and the pawn shop. Reused without a term: leverage (explained in plain words on card 2, no `leverage` concept yet: the
  owner may want one for Lessons 21 and 23), `market-depth`, `stop-loss`.
- **Chapter 5:** Lesson 20 added to the open stops; "Chapter 5 · 2 of 3 done" on the walk; only the checkpoint shows as a locked
  "coming soon" title. The FAQ says "Twenty lessons in five chapters".
- **Pictures** (the UX role's decisions, in place of the owner's visual Q&A): five flat drawings in the same style, on top of the
  text, 320 x 160, guide corner free, our tokens only: `peekChain` (Big size, small margin; Forced close; Chain reaction; Your
  limits), `marginBar` (a wide $1,000 position bar over a small $100 margin bar; cards 2 to 4), `forcedSell` (a queue of buyers, the
  two nearest dashed as taken, a red forced-sell arrow), `cascadeLoop` (four boxes in a loop with arrows, "and round again"),
  `twoLeverageSizes` (the same 6% fall: 2x loses $12, 10x loses $60). Reused: `deepThin` (card 10). Red marks a sale or a loss, amber
  what the card points at. Guides unchanged (Pulin `tick`, Berwyn `tock`); the worried mood unused (no scam, no stop).
- **Delegated decisions** (category, role, answer, why): (1) The draft's practice long offer on card 3 is dropped: the
  `practice-long` tour sets no leverage (default 1x) and a 1x long has no liquidation price; a later tour with a leverage step and a
  `positions.row.liq` anchor is an owner/UX decision; UX. (2) The questions sit inside cards, so `checks` stays empty, as in
  Lessons 13 to 19; six questions in all (5, 8, 9, 12, 16, and the moment); content. (3) The real-day card is a `ChartScene` on the
  default `linear` candles (the text says "Bybit's chart" and "Bitcoin's contract"); the buy-or-sell chart is frozen at 16 Jun 2022
  and runs to 20 Jun after the answer; UX. (4) Right-answer positions: card 5 third, card 9 fourth, buy-or-sell second, Your call
  first; content. (5) Lesson 14's pick tile "Swapping at a quiet hour in a big pool" was already reworded when Lesson 19 was built; no
  change. (6) Callbacks checked against built lessons: Lesson 1 (margin, USDT, the perpetual borrows nothing), Lesson 12 (a seller
  meets the highest bid first; a thin book), Lesson 13 (market order), Lesson 17 (stop-loss, same move on two sizes). (7) No cap
  violations found (longest teaching card 78 words with its analogy; longest math label 24 characters). (8) No commit, push or PR
  from this build; workflow role.
- **Ids:** `lesson-chain-reaction` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and
  `LESSON_FIRST_STEP`, and the SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`. No migration.
- **Percent:** a new built stop lowers the map's percent for everyone who had finished what was there.
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-19 — Chapter 5's checkpoint "Checkpoint: quiet hours and chain reactions"

`checkpoint-ch5`: ten multiple-choice questions across Lessons 19 and 20 (5 and 5), pass at eight, question-set **version 1**,
built from the fact-checked note 107. Four options a question. Chapter 5 is now complete.

- **Questions** (`learn/checkpoints.ts`), our own numbers and made-up books: why a big buy costs more in a thin hour, which hour
  is thinner (Bybit spot, Nov 2025, "usually"), a daily range as a share of the close (20 ÷ 110 = 18.2%), big and small coins'
  ranges, twelve round trips (0.45 x 12 = 5.40) (19); what a liquidation is, what feeds a chain reaction, the same 5% fall on
  2x and 10x ($20 and $100), what lowers the chance of liquidation, the fall at 4x (100 ÷ 400 = 25%) (20). All sums rechecked by
  script. Right answers by position: 0 x2, 1 x3, 2 x3, 3 x2.
- **Ids:** `checkpoint-ch5` in the client's `CHECKPOINT_IDS`, the map, the landing walk, the server's `LEARN_ITEM_IDS`,
  `LEARN_CHECKPOINT_IDS` and `CHECKPOINT_VERSION`, and the SDK's `LEARN_ITEM_IDS` and `CHECKPOINT_VERSIONS`. No migration.
- **The map and the pages:** the checkpoint closes chapter 5's built stops and none is "coming soon"; the walk's chapter 5 card
  reads "Chapter 5 · 3 of 3 done" and is ticked. Passing it opens no chapter (none is written after it). The FAQ says
  "Twenty lessons in five chapters" and "Each chapter ends with a checkpoint" again.
- **Rollback:** the web app alone may be rolled back. The API alone may not: an older API refuses the new checkpoint's pass
  (400), which the app keeps on the device and sends again once the API is back.

### 2026-12-19 — Chapter 6 opens with Lesson 21 "A trigger, not a price"

First stop of chapter 6, "Order types" (outline notes 59 with the changes of note 62, fact-checked text note 84, built from
that text). Owns the stop order, its trigger and "a stop is not a promise".

- **Lesson:** `lesson-stop-orders`, 11 min, 20 screens, step base 60; first step 61. The sneak peek; a plan for when you are away
  (Zoe from Lesson 17 sleeps, "Lesson 17"); the stop price is a trigger (`stop-order` and `trigger-price` new, Berwyn's alarm-clock
  analogy); a stop turns into a market order ("Lesson 13"); multiple choice (a last price of 76.50 against a stop at 76.00: nothing
  yet); stop-loss, the one you will use most (`stop-loss` reused, "Lesson 17"); where to find it here (Spot: the Exits section and its
  Enable stop loss toggle, the TP/SL button in Assets, coins locked, "Balance insufficient"; USDT Perpetual: the Stop tab; Spot has no
  Stop tab); **Do the math** by Berwyn (5 ÷ 100 = 0.05, 80.00 × 0.05 = 4.00, 80.00 − 4.00 = 76.00); which side of the price (Sell);
  limit against stop ("Lesson 13"); **Match boxes** (market, limit, stop sell, stop buy on Perpetual); a stop is not a promise
  (Berwyn, worried: a stop, "Lesson 14"); what our practice market does (fills at the live bid, a quote up to 10 s old counts, no book
  depth, "Lesson 12"); multiple choice (why a stop sell at 76.00 fills at 75.60); **Do the math** by Pulin (2.5 × 76.00 = 190.00,
  2.5 × 75.60 = 189.00, gap 1.00, a made-up real-exchange case); a jump past the stop (Bybit's BTCUSDT perpetual hour of 8 Nov 2022,
  19:00 UTC: open 18,591.5, high 18,712.5, low 16,800, close 18,250.5, about 9.6%; a stop at 18,000); the other kind, stop-limit
  (`stop-limit` new, "you cannot place one here"); **Your call** (a stop-loss at the level your plan gave you); summary and close.
- **Concepts:** `stop-order`, `trigger-price` and `stop-limit` new, free; the `peek` of each is the draft's line. Reused: `stop-loss`
  (Lesson 17, card 6 only).
- **Chapter 6:** title "Order types" (the outline's name), the amber band again (the tones cycle after chapter 5's green; amber
  sits furthest from it), Lesson 21 open and "In, out with a gain, out with a loss" and "Checkpoint: orders and plans" shown as
  locked "coming soon" titles. Chapter 5's checkpoint now opens it. The walk gets a sixth row ("Chapter 6 · 1 of 3 done", no check,
  it runs right to left so the dots sit left of its last stop); the FAQ says "Twenty-one lessons in six chapters" and "The first five
  chapters each end with a checkpoint".
- **Pictures** (the UX role's decisions, in place of the owner's visual Q&A): ten flat drawings in the Lesson 12 style, on top of the
  text, 320 x 160, guide corner free, our tokens only: `peekStops` (Trigger/not price, Stop/loss, Jump/past it, Where to/find it),
  `stopNight` (a moon, a sliding price), `stopTrigger` (the price falls to a dashed stop line, a bell), `stopToMarket` (three boxes:
  stop waits, price hits, market sale), `stopLossLine` (80.00 and a dashed 76.00, 5% apart; cards 6 and 8), `stopWhere` (Spot's Exits
  and TP/SL against the Perpetual Stop tab), `limitVsStop` (a limit sell waits above, a stop sell below), `stopGap` (a fast fall
  through 76.00 to 75.60, made-up numbers; cards 12 and 15), `gapCandle` (the one real hour, drawn), `stopLimitFork` (a trigger forking to
  stop-market and stop-limit). Amber marks the stop line and what the card points at; red marks a sale or a fall. Guides: Pulin
  `tick`, Berwyn `tock`; analogy by Berwyn (card 3), math by Berwyn (card 8) and Pulin (card 15); the worried mood on card 12 only.
- **Delegated decisions** (category, role, answer, why): (1) **Practice tour pending:** card 19 (Try it, `practice-stop-loss` and
  `review-stop-loss`) is left out, because the tour is new and not built; the lesson is complete without it, the peek's fourth line
  reads "Where to find a stop-loss here" (not "Try it on the chart"), and the open item is in the tracker; workflow role. (2) Card 16's
  picture is a drawn candle, not a `ChartScene`: the lesson charts read daily candles only (`loadScene` asks for `1d`), and a one-hour
  candle needs a new interval; the figures are the draft's, checked against the fact check table; UX. (3) The card 6 chart of the
  outline is the drawn `stopLossLine` (SunCoin at 80.00 is made up, so no real chart can carry its numbers); UX. (4) Card 9
  ("Which side of the price?") is a plain two-option question (Buy, Sell), not the "Choose buy or sell" format: that format needs a real
  chart that freezes and then plays on, and the sum's coin is made up; the answer is still Sell; UX. (5) Card 12 says "a promised
  price", not "a guaranteed price" (a banned word in lessons); content. (6) The questions sit inside cards as quizzes, so `checks`
  stays empty, as in Lessons 13 to 20; five questions in all (5, 9, 11, 14 and the moment); right-answer positions as in the draft
  (card 5 second, card 9 second, card 14 third, Your call first). (7) Callbacks checked against built lessons: Lesson 12 (spread),
  Lesson 13 (market and limit order), Lesson 14 (slippage), Lesson 17 (Zoe, the stop-loss, which says "Lesson 21 lets you place one").
  (8) No cap violations (longest teaching card 79 words; longest math label 14 characters). (9) No commit, push or PR from this
  build; workflow role.
- **Ids:** `lesson-stop-orders` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and
  `LESSON_FIRST_STEP`, and the SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`. No migration.
- **Percent:** a new built stop lowers the map's percent for everyone who had finished what was there.
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not.
- **Review and second fact check, 2026-12-19 (notes 111, 112):** card 7 now says a sell of locked coins is refused ("Not enough BTC available", the form's text; "Balance insufficient" is only the server fallback) and drops the Perpetual stop-buy detail; the stop buy is explained on the limit-against-stop card; the practice-market card drops the 10-second quote and depth detail; the FTX card leads with "almost 10%" and drops Spot's low; the peek's third line reads "Why the price you get can differ from the stop"; quiz and Your call distractors made plausible. Screens unchanged (20).

### 2026-12-19 — Lesson 22 "In, out with a gain, out with a loss"

Second stop of chapter 6, "Order types" (outline notes 59 with the changes of note 62, fact-checked text note 85, built from that
text). Owns the three order decisions, take-profit, reward against risk, the linked pair (OCO) and stale orders.

- **Lesson:** `lesson-order-plan`, 10 min, 17 screens, step base 60; first step 61. The sneak peek; three decisions before you
  click (Zoe's note, SunCoin at 80.00, "Lesson 13"); take-profit (`take-profit` new); the stop-loss ("Lesson 21", "Lesson 17";
  `stop-loss` and `stop-order` reused); **Drag and drop** (put the plan in order: way in, stop, amount, take-profit and estimates,
  place); how much to buy ("Lesson 17", picture only, no sum; the estimates leave fees out); reward against risk (`risk-reward` new,
  "check which comes first"); **Do the math** by Berwyn (80.00 − 76.00 = 4.00, 88.00 − 80.00 = 8.00, 8.00 ÷ 4.00 = 2, 4.00 × 2.5 =
  10.00, 8.00 × 2.5 = 20.00; "2 to 1", about $19.56 against $10.38 with 0.1% fees); multiple choice (a plan risking 4.00 to gain
  2.00); two exits, one coin (`oco-pair` new, Berwyn's parcel-and-two-doors analogy); our exits attach to the buy (Exits fields,
  two rows in Orders, coins Locked in Assets); multiple choice (which exit fired: the stop is cancelled); exits cover all the coins
  they lock (not a partial fill, "Lesson 13"; TP/SL in Assets can cover part of held coins); a waiting order does not retire
  ("Lesson 13"); **Your call** after it (a made-up report in 20 minutes: keep the plan, "Lesson 21"); **Pick three** (the note
  has); summary ("Next up: the chapter 6 checkpoint") and close.
- **Concepts:** `take-profit`, `risk-reward` and `oco-pair` new, free; the `peek` and `think` of each is the draft's. Reused:
  `stop-loss`, `stop-order`.
- **Chapter 6:** Lesson 22 is open after Lesson 21; "Checkpoint: orders and plans" stays a locked "coming soon" title. The walk's
  chapter 6 card reads "Chapter 6 · 2 of 3 done"; the FAQ says "Twenty-two lessons in six chapters".
- **Pictures** (the UX role's decisions, in place of the owner's visual Q&A): seven new flat drawings in the Lesson 12 style, on top
  of the text, 320 x 160, guide corner free, our tokens only: `peekOrderPlan` (Three/parts, Worth/the risk?, Exits/together,
  Plan/and buy), `planThree` (Zoe's note: In, Out up, Out down), `takeProfitLine` (80.00 and a dashed 88.00, 10% apart),
  `sizeFromRisk` (the loss you accept ÷ the stop distance = how much to buy), `rewardRisk` (entry, a dashed target 8.00 above, a
  dashed stop 4.00 below; cards 7 and 8), `exitPair` (take-profit or stop-loss on one lock), `staleOrder` (a clock, two waiting
  sells weeks later). `stopLossLine` is reused from Lesson 21. Amber marks the exit lines and what the card points at, green a
  gain, red a loss. Guides: Pulin `tick`, Berwyn `tock`; analogy by Berwyn (card 10), math by Berwyn (card 8); no worried mood.
- **Delegated decisions** (category, role, answer, why): (1) **Practice tour pending:** card 17 (Try it, `practice-plan` and
  `review-plan`) is left out, because the tour is new and not built; the lesson is complete without it, the peek's fourth line stays
  "Placing a plan in one go", and the open item is in the tracker; workflow role. (2) No real chart or candle is used, so no
  `ChartScene` was needed. (3) Answer positions as in the draft (card 5 order, card 9 second, card 12 first, Your call third, pick
  tiles 2, 3 and 6); the questions sit inside cards, so `checks` stays empty; the Your call follows card 14
  (`momentAfter` 13). (4) Card 4 reads "From Lesson 21, and Lesson 17 before it", so the "Lesson N" test finds both lessons that
  taught its terms; content. (5) Card 9's second option reads "must win twice as often as it loses just to break even" (the draft's
  "more than twice" is not the break-even point); content. (6) The summary's "Next up" is the chapter 6 checkpoint, not Lesson 23
  (the checkpoint comes first on the path); content. (7) Callbacks checked against built lessons: Lesson 13 (limit order,
  partial fill, waiting order), Lesson 17 (size), Lesson 21 (stop-loss, a stop is a trigger, the fill below the stop). (8) No cap
  violations (longest card 80 words or under; longest math label 20 characters). (9) No commit, push or PR from this build;
  workflow role.
- **Review and second fact check, 2026-12-19 (notes 111, 112):** card 5 and the quiz swapped (**How much to buy** now comes before **Put the plan in order**; same screens, `momentAfter` unchanged); card 5 gives Zoe's sum (10 ÷ 4 = 2.5 coins); titles "The way out up: take-profit" and "The way out down: stop-loss"; "here the reward comes first"; a 1 to 2 plan "must win more often than it loses to break even" (option B and Why reworded, "two times in three" stays in the Why); the fee figures ($19.56 against $10.38) dropped from the math answer; card 13 cut to the lock rule; the Your call Why in plain sentences.
- **Ids:** `lesson-order-plan` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and
  `LESSON_FIRST_STEP`, and the SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`. No migration.
- **Percent:** a new built stop lowers the map's percent for everyone who had finished what was there.
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-19 — Chapter 6's checkpoint "Checkpoint: orders and plans"

`checkpoint-ch6`: ten multiple-choice questions across Lessons 21 and 22 (5 and 5), pass at eight, question-set **version 1**,
no context blocks, four options each, no right-answer position over three (0 x2, 1 x3, 2 x2, 3 x3). Text from note 110 (fact
checked by the technical-writer role), used as written; built in the shape of chapters 4 and 5's checkpoints.

- **Questions** (`learn/checkpoints.ts`): what a stop price means (a trigger, not the price you get), which order sells coins you
  hold if the price falls (a stop sell, the stop-loss), what a plain stop becomes (a market order), what makes a woken stop fill
  well under its price (a fast fall), which market has a Stop tab (USDT Perpetual only) (21); the three decisions of a plan, what
  happens to the take-profit when the stop-loss sells (cancelled), the target against the stop (15.00 ÷ 5.00 = 3), size from a
  loss (12.00 ÷ 4.00 = 3 coins), what frees locked coins (cancel both waiting sells) (22). Sums rechecked by script in the note.
- **Ids:** `checkpoint-ch6` in the client's `CHECKPOINT_IDS`, the map, the landing walk, the server's `LEARN_ITEM_IDS`,
  `LEARN_CHECKPOINT_IDS` and `CHECKPOINT_VERSION`, and the SDK's `LEARN_ITEM_IDS` and `CHECKPOINT_VERSIONS`. No migration.
- **The map and the pages:** the checkpoint closes chapter 6's built stops and none is "coming soon"; the walk's chapter 6 card
  reads "Chapter 6 · 3 of 3 done" and is ticked. Passing it opens no chapter (none is written after it). The FAQ says
  "Each chapter ends with a checkpoint" again (the "first five chapters" wording is gone).
- **Open:** the `practice-stop-loss` and `practice-plan` tours stay pending, as logged under Lessons 21 and 22.
- **Percent:** a new built stop lowers the map's percent for everyone who had finished what was there.
- **Rollback:** the web app alone may be rolled back. The API alone may not: an older API refuses the new checkpoint's pass
  (400), which the app keeps on the device and sends again once the API is back.

### 2026-12-19 — Chapter 7 opens with Lesson 23 "Several trades, one account"

First stop of chapter 7, "Risk and your account" (outline notes 60 with the changes of note 62, fact-checked text note 92, built
from that text). Owns total exposure, the ceiling for it, and leverage against the stop. Sizing stays Lesson 17's (callbacks only).

- **Lesson:** `lesson-total-exposure` (the outline renamed the old `lesson-risk-per-trade`), 8 min, 16 screens, step base 60; first
  step 61. The sneak peek; three trades, one account (Zoe, $2,000, 1% habit, "Lesson 17"); add the risks (`total-exposure` new,
  Berwyn's bag-of-stones analogy); **Do the math** by Pulin (3 × 20 = 60, 60 ÷ 2,000 = 0.03); multiple choice (four trades of $15
  on $1,500: $60, 4%); when they lose together ("Lesson 4", "Lesson 16"); a ceiling for the account (3% to 6%, a rule of thumb,
  Zoe picks 5%, room for two more trades); **Drag and drop** (list, add, compare, cut); leverage does not set your risk ("Lesson 20",
  "Lesson 17"); the stop must come first (`liquidation` reused, "Lesson 20", "Lesson 21"; says the order form shows the line as Est. liq. price in isolated margin, cross, our default, puts it further out); **Do the math** by Berwyn (1 ÷ 10 = 0.1,
  80.00 × 0.1 = 8.00, 80.00 − 8.00 = 72.00); multiple choice (which stop is safe at 10x: 76.00); **Match boxes** (four words);
  **Your call** ("just this once, 10%": take it at 1%); summary ("Next up: Lesson 24") and close.
- **Concepts:** `total-exposure` new, free. Reused: `liquidation` (Lesson 20, card 10 only).
- **Chapter 7:** title "Risk and your account" (our own; the outline's working name is "Risk and capital management"), the
  purple band (the violet card on the landing walk): the tones cycle, and purple sits furthest from chapter 6's amber. Lesson 23 is
  open; "Wild coins, smaller bets", "Many bets, one storm" and "Checkpoint: risk and your account" show as locked "coming soon"
  titles (the outline's titles for Lessons 24 and 25; the checkpoint's is ours). Chapter 6's checkpoint now opens it. The walk gets
  a seventh row ("Chapter 7 · 1 of 4 done", no check; it runs left to right, so the dots sit right of its last stop). The FAQ says
  "Twenty-three lessons in seven chapters" and "The first six chapters each end with a checkpoint; chapter 7 is being written".
- **Pictures** (the UX role's decisions, in place of the owner's visual Q&A): three flat drawings in the Lesson 21 style, on top of
  the text, 320 x 160, guide corner free, our tokens only: `peekExposure` (Trades/add up, Total/at risk, Stop vs/liq. price,
  Cut/back), `threeTrades` (three boxes of $20, $60 at risk, 3%; cards 2 to 4), `liqBeyondStop` (SunCoin 80.00, a dashed amber stop
  at 76.00, a dashed red liquidation line at about 72.00; cards 10 and 11). Guides: Pulin `tick`, Berwyn `tock`; analogy by Berwyn
  (card 3), math by Pulin (card 4) and Berwyn (card 11); no worried mood.
- **Delegated decisions** (category, role, answer, why): (1) **Practice tour pending:** the draft offers none (the `practice-long` tour
  has a fixed $100 and no stop); a perpetual stop practice stays unbuilt and is in the tracker; workflow role. (2) **Isolated
  margin named:** the fact check said the default is isolated, but the built Lesson 20 says our practice account starts in cross
  margin, where the liquidation line sits further out. Cards 10 and 11 therefore say "in isolated margin" before the 10% and the
  72.00 (a stop before the isolated line is before the cross line too); to keep card 10 at 80 words, "a little less in practice"
  moved out of it (card 11's answer still says the real line is a little closer); content. (3) The ids: the task named
  `lesson-risk-per-trade`, the outline and the draft say `lesson-total-exposure`; the outline's rename is used; workflow. (4) No
  real candle or dated case, so no `ChartScene`. (5) Answer positions as in the draft (card 5 third, card 12 first, Your call
  second); the questions sit inside cards, so `checks` stays empty. (6) Callbacks checked against built lessons: Lesson 4 and
  Lesson 16 (coins move together), Lesson 17 (1% habit, Zoe, sizing), Lesson 20 (margin, liquidation), Lesson 21 (a stop is not a
  promise); "Next up: Lesson 24" is a coming-soon title on the map. (7) No cap violations (longest card 80 words; longest math
  label 23 characters). (8) No commit, push or PR from this build; workflow role.
- **Second fact check and review (notes 114, 115, 2026-12-19; content role):** card 10 no longer says the form always shows Est.
  liq. price (new accounts start in cross, where it can read "—"); card 9 shows $20 ÷ 5% = $400 and "about $40 / about $200";
  card 7 adds "If the total goes over, cut a trade or lower a size"; card 11 gives the reason for the line (a small safety margin);
  card 6 and the Your call say "can ignore" and "trade idea", and card 6 points to Lesson 25 for counting such trades as one bet.
  No screen moved (16 screens). Left for the owner: a quiz on leverage against loss (23.3), a practice trade (23.9).
- **Ids:** `lesson-total-exposure` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and
  `LESSON_FIRST_STEP`, and the SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`. No migration.
- **Percent:** a new built stop lowers the map's percent for everyone who had finished what was there.
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-19 — Lesson 24 "Wild coins, smaller bets"

Second stop of chapter 7, "Risk and your account" (outline notes 60 with the changes of note 62, fact-checked text note 93, built
from that text). Starts from Lesson 19's daily range and teaches only the new step: average it, put the stop past it, size from the
gap (Lesson 17's rule, a callback).

- **Lesson:** `lesson-volatility-sizing`, 9 min, 17 screens, step base 60; first step 61. The sneak peek; two weeks, two coins
  (made-up CalmCoin and StormCoin, both at 100); the usual swing (`average-range` new, `daily-range` reused, Bitcoin's real
  ranges); multiple choice (which coin swings more); a stop beyond the noise (`stop-loss` reused, Berwyn's sandcastle analogy);
  too tight, too wide; multiple choice (which stop fits: 88); same risk, different size ("Lesson 17"); **Do the math** by Berwyn
  (six steps: gap 4, 5 coins, $500; gap 12, 1.67 coins, $167); **Match boxes** (four pairs); **Drag and drop** (average, stop, gap,
  divide); the range changes (Bitcoin 11 to 13 December about 3.2%, 14 to 18 December about 5.9%); a tight stop with a big size;
  multiple choice (widen it: 2 coins); **Your call** ("it keeps stopping me out": move the stop to 88 and cut the size);
  summary ("Next up: Lesson 25") and close.
- **Concepts:** `average-range` new, free. Reused: `daily-range` (Lesson 19), `stop-loss` (Lesson 17).
- **Chapter 7:** Lesson 24 is open after Lesson 23 (the walk's card reads "Chapter 7 · 2 of 4 done"); "Many bets, one storm" and
  "Checkpoint: risk and your account" stay locked "coming soon" titles. The FAQ says "Twenty-four lessons in seven chapters".
- **Pictures** (the UX role's decisions, in place of the owner's visual Q&A): five flat drawings in the Lesson 23 style, 320 x 160,
  guide corner free, our tokens only, drawn to scale from the real figures: `peekWildCoins` (Swings/differ, Stop past/the noise,
  Wilder,/smaller, Re-check/it), `rangeBand` (five short bands against five tall ones, about 3 and about 9; cards 2 and 3),
  `stopNoise` (the shaded usual day of 9, a red dashed stop at 95 inside it, an amber dashed stop at 88 past it; cards 5 and 6),
  `twoCoinSizes` (5 coins against 1.67 coins for the same $20; cards 8 and 9), `quietThenWild` (Bitcoin's eight real daily
  ranges as bars, 11 to 13 and 14 to 18 December; card 12). Guides: Pulin `tick`, Berwyn `tock`; no worried mood.
- **Delegated decisions** (category, role, answer, why): (1) **Practice tour pending:** the draft offers none; workflow role.
  (2) **Real candles re-read** from Bybit's public spot daily kline on 2026-12-19 (BTCUSDT, 14 full UTC days 5 to 18 December 2026):
  mean 6.22% of the close, lowest 2.76%, highest 11.79%; 11 to 13 December 3.86, 2.86, 2.76; 14 to 18 December 6.50, 5.70, 6.21,
  5.85, 5.26; all match the fact-checked text; content. (3) **Drawn pictures, no `ChartScene`:** the real figures are ranges as a
  share of the close, not candles, so `rangeBand` and `quietThenWild` are drawn to scale; content. (4) **Average range** is named
  as the plain mean of high minus low; on this market each daily open equals the prior close, so it equals Wilder's version
  (fact check, note 93); content. (5) Answer positions as in the draft (card 4 first, card 7 third, card 14 second, Your call third);
  the match pairs are listed in a shuffled order; the questions sit inside cards, so `checks` stays empty. (6) Callbacks checked
  against built lessons: Lesson 17 (size from risk, a wider stop and a smaller size), Lesson 19 (daily range, costs), Lesson 21
  (a quick move can fill below a stop); "Next up: Lesson 25" is a coming-soon title on the map. (7) No cap violations. (8) No
  commit, push or PR from this build; workflow role.
- **Second fact check and review (notes 114, 115, 2026-12-19; content role):** the match quiz moved after "The range changes"
  (screens 10 to 12 are now order, range changes, match; still 17 screens, no id change); card 3 gives Bitcoin's range plainly
  (about 6% of the price, about 3% to about 12% on single days, rounded from 6.2, 2.8 and 11.8); "band", "noise", "wobble" and
  "mood" replaced by range and swing; the "two or three times" sentence is gone, and card 6 says that with leverage the stop must
  sit before the liquidation price (Lesson 23); "money put in" for "cost"; re-measure "for example every week". Left: merge of
  cards 6 and 13 (24.8), trim of card 8 (24.7), a practice trade (24.11).
- **Ids:** `lesson-volatility-sizing` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and
  `LESSON_FIRST_STEP`, and the SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`. No migration.
- **Percent:** a new built stop lowers the map's percent for everyone who had finished what was there.
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-19 — Lesson 25 "Many bets, one storm"

Third stop of chapter 7, "Risk and your account" (outline notes 60 with the changes of note 62, fact-checked text note 94, built
from that text). Owns correlation, what a stablecoin share does and does not do, correlated trades counting as one (Lesson 23's
total), the drift of a mix, and the brakes for a bad day and week. Sizing stays Lesson 17's (callback only).

- **Lesson:** `lesson-spread-risk`, 9 min, 17 screens, step base 60; first step 61. The sneak peek; one red week, nine coins (real
  Bybit spot daily closes, 29 July to 5 August 2024, all nine of our markets down 18.8% to 29.9%); moving together (`correlation`
  new, Pulin's two-boats analogy, "Lesson 16"); storms pull coins together (no figure given); multiple choice (which holding
  spreads it: half in a stablecoin); **Match boxes** (three pairs); **Do the math** by Berwyn (six steps, the 50 / 30 / 20 mix, 11%,
  $110); multiple choice (14%, $140); a stablecoin cushion (`stablecoin` reused, "Lesson 6"); correlated trades count as one
  ("Lesson 17", "Lesson 21", "Lesson 23"); **Pick two of five**; the mix drifts (`rebalancing` new, sell $210, fee $0.21);
  multiple choice (trim or hold); brakes for a bad week ("Lesson 15"); **Your call** ("double up to win it back": stop, review, keep
  the size); summary ("Next up: the chapter check") and close.
- **Concepts:** `correlation` and `rebalancing` new, free. Reused: `stablecoin` (Lesson 6).
- **Chapter 7:** Lesson 25 is open after Lesson 24 (the walk's card reads "Chapter 7 · 3 of 4 done"); only "Checkpoint: risk and
  your account" stays a locked "coming soon" title. The FAQ says "Twenty-five lessons in seven chapters".
- **Pictures** (the UX role's decisions, in place of the owner's visual Q&A): five flat drawings in the Lesson 24 style, 320 x 160,
  guide corner free, our tokens only, drawn to scale from the real figures; `threeTrades` is reused from Lesson 23 (card 10):
  `peekSpreadRisk` (Coins fall/alone?, Spread/your risk, Stable/cushion, Brakes/for a week), `sameWeek` (nine red bars, BTC
  −19.1% to LINK −29.9%; cards 2 and 4), `togetherApart` (two pairs of lines, together and apart; card 3), `mixBars` (one bar of
  50 / 30 / 20, the falls under it, 11%, $110; card 7), `driftPie` (the mix before and after, $1,000 then $1,300, about 46%;
  card 12). Guides: Pulin `tick`, Berwyn `tock`; no worried mood.
- **Delegated decisions** (category, role, answer, why): (1) **Practice tour pending:** the draft offers none; workflow role.
  (2) **Drawn pictures, no `ChartScene`:** the red week is nine daily closes as a percent change, so `sameWeek` is a drawn bar
  picture with the draft's real figures; content. (3) The two limits (2% a day, 5% a week) stay "an example, not advice": the
  fact check found no source; content. (4) The "Reports on past crypto slumps" line gives no figure, as the fact check decided;
  content. (5) Answer positions as in the draft (card 5 fourth, card 8 second, card 11 tiles 2 and 3, card 13 first, Your call
  third); the questions sit inside cards, so `checks` stays empty. (6) Callbacks checked against built lessons: Lesson 1 (SOL 29%,
  BTC 19%), Lesson 4 and 16 (coins move together, eggs), Lesson 6 (USDC about 87 cents), Lesson 15, 17, 21 and 23. (7) No cap
  violations. (8) No commit, push or PR from this build; workflow role.
- **Second fact check and review (notes 114, 115, 2026-12-19; content role):** Dogecoin is −26.5% (was −26.6%) in the picture
  and its alt text; the match explain cites Lesson 1 for smaller coins and Lesson 4 for the market fall; the stablecoin cushion
  card moved up to follow "Storms pull coins together" (before the first quiz; it now ends "There is no right size"); the math
  is four steps; "Correlated trades count as one" became "Moving together is one bet" (Lesson 23's sum already counts all
  three; the recap says "Coins that move together are one bet, not several"); the pick tile is shorter; quiz 13's wrong options
  are plain; the example limits are 2% a day and 4% a week; "trimming" defined. Still 17 screens. Left: cutting the rebalancing
  cards (25.3).
- **Ids:** `lesson-spread-risk` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and
  `LESSON_FIRST_STEP`, and the SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`. No migration.
- **Percent:** a new built stop lowers the map's percent for everyone who had finished what was there.
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-19 — Chapter 7's checkpoint "Checkpoint: risk and your account"

`checkpoint-ch7`: ten multiple-choice questions across Lessons 23 to 25 (4, 3 and 3), pass at eight, question-set **version 1**,
no context blocks, four options each, no right-answer position over three (0 x3, 1 x2, 2 x3, 3 x2). Text from note 113 (fact
checked by the technical-writer role), used as written; built in the shape of chapter 6's checkpoint.

- **Questions** (`learn/checkpoints.ts`): total at risk on two trades ($30 + $50 on $4,000, 2%), the room under a 5% ceiling ($150
  less $90 is $60), leverage sets the margin and not the loss, a stop below the liquidation price may never act (23); what an
  average range of 6 says, which stop gives an ordinary day room (42 for a buy at 50), the size for a wilder coin (30 ÷ 15 = 2
  coins) (24); why ten coins can all fall in a storm, what a mix with a flat stablecoin share loses (1,500 × 0.20 = 300, 15% of
  $2,000), what a written daily limit says (stop and review) (25). Sums rechecked by script in the note.
- **Ids:** `checkpoint-ch7` in the client's `CHECKPOINT_IDS`, the map, the landing walk, the server's `LEARN_ITEM_IDS`,
  `LEARN_CHECKPOINT_IDS` and `CHECKPOINT_VERSION`, and the SDK's `LEARN_ITEM_IDS` and `CHECKPOINT_VERSIONS`. No migration.
- **The map and the pages:** the checkpoint closes chapter 7's built stops and none is "coming soon"; the walk's chapter 7 card
  reads "Chapter 7 · 4 of 4 done" and is ticked (all seven cards carry the check). Passing it opens no chapter (none is written
  after it). The FAQ says "Each chapter ends with a checkpoint" again (the "first six chapters" wording is gone).
- **Delegated decisions:** (1) Q3 and Q4 are true in cross and isolated margin (the note's open item); Q4's explanation now says "In isolated margin the order form shows an Est. liq. price" (note 114: in cross the form can read "—").
  (2) The test that no question repeats a lesson quiz passes. (3) No commit, push or PR from this build; workflow role.
- **Percent:** the map's percent does not move (the checkpoint replaces its locked "coming soon" title in the count).
- **Rollback:** the web app alone may be rolled back. The API alone may not: an older API refuses the new checkpoint's pass
  (400), which the app keeps on the device and sends again once the API is back.

### 2026-12-19 — Chapter 8 opens with Lesson 26 "Four speeds of trading"

First stop of chapter 8, "Trading styles and planning" (outline notes 61 with the changes of note 62, fact-checked text note 95,
built from that text). Owns the four speeds by hold time, the time-frame, what each speed costs and the risk that grows with time.
Its sums are Lessons 13 and 19's (callbacks only, no Do-the-math card).

- **Lesson:** `lesson-trading-speeds`, 9 min, 16 cards plus the Your call, the summary and the close (19 screens), step base 60; first step 61.
  The sneak peek; one chart, four ways (`time-frame` new); position trading and swing trading (real Bitcoin spot daily charts);
  **Draw a line** (a swing, 22 Sep to 4 Oct 2025, Bybit spot closes 112,650.9 and 122,397.8, +8.65%, fetched 2026-12-19); day
  trading; scalping (`scalping`, `break-even`); multiple choice (break-even about 0.2%, "ignore the spread"); perpetual fees
  (0.02% maker, 0.055% taker, `FEE_RATES`); Berwyn's bus-fare analogy; **Match boxes** (four pairs); **Drag and drop** (shortest
  to longest); news while you are away; funding on a held perpetual (one short card, outside the quiz; owner may drop it);
  multiple choice (the risk that grows with a long hold: news); styles are not boxes; **Your call** (Zoe and Lena, the busy trader
  does not earn more by itself); summary ("Next up: Lesson 27") and close. No "Try it" screen.
- **Concepts:** `time-frame`, `position-trading`, `swing-trading`, `day-trading`, `scalping`, `break-even` new, free. Reused (not
  marked): spread, stop-loss.
- **Chapter 8:** a new chapter, title "Trading styles and planning" (the outline's), the green band (the tones cycle after chapter
  7's purple, as chapter 5's green followed chapter 4's). Lesson 26 is open; "Which speed fits your life?", "Plan the trade, then
  trade the plan" and "Checkpoint: trading styles and planning" show as locked "coming soon" titles (the outline's titles for
  Lessons 27 and 28; the checkpoint's is ours). Chapter 7's checkpoint now opens it (its pass screen reads "the next chapter is
  open"). The walk gets an eighth row ("Chapter 8 · 1 of 4 done", no check; it runs right to left, so the dots sit left of its
  last stop). The FAQ says "Twenty-six lessons in eight chapters"; "Each chapter ends with a checkpoint" holds in the plan
  (chapter 8's is a coming-soon stop).
- **Pictures** (the UX role's decisions, in place of the owner's visual Q&A): three flat drawings in the Lesson 25 style, 320 x 160,
  guide corner free, our tokens only: `peekSpeeds` (Four/speeds, Hold/time, Costs/each, Risks/of time), `fourWindows` (one price
  line through four nested dashed amber windows: Months/position, Days/swing, Hours/day, Minutes/scalp; card 2), `fares` (two
  rows of tickets, 40 rides a day against 2 a week; card 10). The cards 3 and 4 show real Bitcoin spot daily candles
  (`ChartScene`, no markers). Guides: Pulin `tick`, Berwyn `tock`; analogy by Berwyn; no worried mood.
- **Delegated decisions** (category, role, answer, why): (1) **Practice tour pending:** the draft offers none (note 62 removed
  the old practice-buy offers on Lessons 27 and 28); workflow role. (2) The outline's "hourly or minute chart" for the four
  windows is a drawn picture, not a `ChartScene` (daily only); UX role. (3) The hype rule `\d{3,}%` matched the tail of "0.055%"
  (the fee the draft needs); the test's pattern now skips a digit run that follows a decimal point; workflow role. (4) The fares
  card has a one-line text ("A fee comes with every trade, big or small.") because a card must have a text, lines, a quiz or a
  peek; content. (5) Answer positions as in the draft (card 8 second, card 15 fourth, Your call third); the questions sit inside
  cards, so `checks` stays empty. (6) Callbacks checked against built lessons: Lesson 4 (investing: months or years), Lesson 12
  (spread), Lesson 13 (round trip), Lesson 19 (costs on every trade), Lesson 21 (a stop can fill below its price); "Next up: Lesson
  27" is a coming-soon title on the map. (7) No cap violations (longest card 80 words, two terms a card at most). (8) The chapter
  checkpoint test now counts a coming-soon checkpoint; the path walk tests take eight rows. (9) No commit, push or PR from this
  build; workflow role.
- **Ids:** `lesson-trading-speeds` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and
  `LESSON_FIRST_STEP`, and the SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`. No migration.
- **Percent:** a new built stop lowers the map's percent for everyone who had finished what was there.
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-19 — Lesson 27 "Which speed fits your life?" (chapter 8, second stop)

Built from the fact-checked text note 96 (outline notes 61 with the changes of note 62). Owns fit by hours, nerves, money and tools,
and the one sum, a 2% gain on $500 and on $5,000. Lena (a nurse) and Zoe (designs apps) are Lesson 4's; every figure is made up.

- **Lesson:** `lesson-style-fit`, 10 min, 16 cards plus the Your call, the summary and the close (the note sheet is the 20th screen),
  step base 60; first step 61. The sneak peek; two weeks on one page; hours you can give; multiple choice (short looks); Berwyn's
  pot-on-the-stove analogy (`risk-tolerance` new); multiple choice (a 2% move in an hour); **Do the math** (four steps, `account-size` new);
  a small account and big hopes (Lesson 17 callback, spot fee 0.1%: $0.50 and $5); multiple choice (the goal does not set your
  risk); the desk; **Match boxes** (three pairs); what you will keep doing; test a speed on paper (text only, Lesson 13's buy);
  multiple choice (the hard-to-move limit: free hours); life changes; four questions; **Your call** (the video that quit a job);
  summary ("Next up: Lesson 28") and close. No "Try it" screen and no practice offer.
- **Concepts:** `risk-tolerance`, `account-size` new, free. Reused: `risk-per-trade`.
- **Chapter 8:** Lesson 27 is the second open stop; "Plan the trade, then trade the plan" and the checkpoint stay locked "coming soon"
  titles. The walk reads "Chapter 8 · 2 of 4 done". The FAQ says "Twenty-seven lessons in eight chapters".
- **Pictures** (the UX role's decisions, in place of the owner's visual Q&A): six flat drawings in the Lesson 26 style, 320 x 160, guide
  corner free, our tokens only: `peekFit` (Your/hours, Your/nerves, Your/money, Test/on paper), `weekGrids` (Lena's and Zoe's weeks as
  7 x 4 grids, dark busy, amber free; cards 2 and 3), `pot` (a simmer and a fast boil; card 5), `twoAccounts` ($10 and $100 bars, ten
  times the length; card 7), `desk` (screen and link against phone and alarm; card 10), `fourQuestions` (hours, nerves, money, tools;
  card 16). Guides: Pulin `tick`, Berwyn `tock`; analogy by Berwyn; no worried mood.
- **Delegated decisions** (category, role, answer, why): (1) **Practice tour pending:** none in the draft; workflow role. (2) The
  Do-the-math card is built as the draft's four `label | sum` steps. (3) Explanation of card 9 said "100% a month"; the hype test
  bars three-digit percents, so it reads "the whole account every month: 300 ÷ 300 = 1"; workflow role. (4) The outline's "journal line"
  has no field in `lessons.ts` (lessons since Lesson 23 keep `canDo` empty and use the recap and `notePrompt`), so the close shows the recap
  and the note sheet; the draft's journal line and can-do lines are not shown; content. (5) Answer positions as in the draft (card 4
  third, card 6 first, card 9 second, card 14 fourth, Your call second); the questions sit in cards, so `checks` stays empty. (6)
  Callbacks checked against built lessons: Lesson 4 (Lena, Zoe), 13 (the practice buy), 17 (risk first, size from the stop), 26 (news
  while you are away); "Next up: Lesson 28" is a coming-soon title. (7) No cap violations. (8) No commit, push or PR from this build;
  workflow role.
- **Ids:** `lesson-style-fit` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and `LESSON_FIRST_STEP`, and
  the SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`. No migration.
- **Percent:** a new built stop lowers the map's percent for everyone who had finished what was there.
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-19 — Chapter 8's checkpoint "Checkpoint: trading styles and planning"

`checkpoint-ch8`: ten multiple-choice questions across Lessons 26 to 28 (4, 3 and 3), pass at eight, question-set **version 1**,
no context blocks, four options each, no right-answer position over three (0 x3, 1 x2, 2 x3, 3 x2). Text from note 116 (fact
checked by the technical-writer role), used as written; built in the shape of chapter 7's checkpoint.

- **Questions** (`learn/checkpoints.ts`): which style is many trades within minutes (scalping), the dollar break-even of 0.1% a
  side on a coin at 200 ($0.40), the extra risk of a slow style (news while you are away), what a perpetual taker order costs on
  $1,000 at 0.055% ($0.55) (26); which time the faster and slower speeds ask for, 2% of $800 and $8,000 ($16 and $160), what a
  $500-a-month goal changes about risk per trade (nothing: it is a wish of 50%) (27); which plan part is the stop, how to score a
  loss that followed the plan, what five trades can tell you (28). Sums rechecked by script in the note.
- **Ids:** `checkpoint-ch8` in the client's `CHECKPOINT_IDS`, the map, the landing walk, the server's `LEARN_ITEM_IDS`,
  `LEARN_CHECKPOINT_IDS` and `CHECKPOINT_VERSION`, and the SDK's `LEARN_ITEM_IDS` and `CHECKPOINT_VERSIONS`. No migration.
- **The map and the pages:** the checkpoint closes chapter 8 and no stop is "coming soon" on the whole path; the walk's chapter 8
  card reads "Chapter 8 · 4 of 4 done" and is ticked (all eight cards carry the check). Passing it opens no chapter (none is
  written after it), so its result says "More chapters are on the way". The FAQ says "Twenty-eight lessons in eight chapters"
  and "Each chapter ends with a checkpoint" holds; its list of lessons got its comma fixed (the speeds and planning lessons are
  separate items now).
- **Delegated decisions:** (1) Q4 keeps the perpetual fee (Lesson 26 card 9 is built), so no replacement question was needed.
  (2) The test that no question repeats a lesson quiz passes (Q8 and Q10 are new stems). (3) The note's "Q8 shares the idea of
  the match pair" is accepted as written. (4) Version 1, as the other chapters. (5) No commit, push or PR from this build;
  workflow role.
- **Percent:** the map's percent moves down by a point for everyone who had finished what was there (the checkpoint is a new
  counted stop; chapter 8 had it as a locked title before, which does not count).
- **Rollback:** the web app alone may be rolled back. The API alone may not: an older API refuses the new checkpoint's pass
  (400), which the app keeps on the device and sends again once the API is back.

### 2026-12-19 — Chapter 8 second fact check and review applied (Lessons 26 to 28)

Notes 117 (second fact check) and 118 (review) applied as string changes; no screen moved, so no step count, `stepBase` or
checkpoint question changed, and no quiz answer changed (right answers and positions as before).

- **Fixed (117):** L26 funding card lost "Not in the quiz."; L28 Your call and the code comment no longer say Lesson 22 has a
  practice tour ("Write your own plan the same way, as Lesson 22 showed"); the Journal tab picture lists newest first (11:30,
  10:44, 10:42); L28 Journal card: pencil in the header, or the Add a note link on an empty journal, row pencil on hover; the
  fares picture says "many rides a day: many tickets" (it drew 19, not 40); the `position-trading` peek no longer says exits are
  written in advance; the L28 checklist asks about "the bigger picture" (Lesson 18) in the card, the order quiz, the picture and
  the alt text.
- **Applied (118):** L26: math (1,000 x 0.00055 = 0.55; 0.55 x 2 = 1.10) on the perpetual card, "flat" explained, "close"
  explained in the draw stem, position trader "plans each trade with a target and an exit", "four speeds, or styles", the fares
  analogy split. L27: fast and slow speeds named on card 3, the match pair "no trade open by night", peek line 3 "How a percent
  turns into dollars", math without the "percent as a number" step, quiz 4 option D "because she can watch on her phone", quiz 14
  option C "How much money she has to trade with" (explain: money can be added; free hours cannot be bought), "the percent does
  not change", plainer idioms, card 13 points to Lesson 28. L28: the order quiz Why (the stop sets the size, the target is
  weighed against the stop), one lesson number on card 3, the loss-that-followed-the-plan sentence on the review card, "a few
  trades prove little", "trade records", "her stop was hit", Your call option B more tempting, Journal card shortened.
- **Not applied:** funding stays on card 14 (moving it breaks the Why of card 15); 26.6, 27.2 practice offer, 27.4 merges, 27.6,
  28.8 (they move or add screens or need a tour); 28.3 as a points list.

### 2026-12-21 — Chapter 9 opens with Lesson 29 "What a chart can and cannot tell you"

First stop of chapter 9, "Reading the chart" (outline notes 122, fact-checked text note 132, built from that text). Owns
`technical-analysis`, `priced-in` and `trend` as ideas: a chart describes what price did, traders use it to weigh what may come
next, and it cannot promise it. Lesson 4's technical against fundamental stays plain text ("From Lesson 4").

- **Lesson:** `lesson-chart-ideas`, 10 min, 17 cards plus the Your call, the summary and the close (20 screens), step base 60; first
  step 61. A record, not a crystal ball (hook); the sneak peek; reading what price did (`technical-analysis`, `checkCoin` reused);
  Berwyn's footprints analogy; multiple choice (what it studies); idea 1, known news is in the price (`priced-in`); **Do the math**
  (SunCoin, made up, says so: 80.40 − 80.00 = 0.40, 0.005, 0.5%, a 10% surprise, 72.36); multiple choice (a quiet day); idea 2,
  trends tend to carry on (`trend`, real SOL chart); **Do the math** (121.99 − 77.05 = 44.94, 0.5833, 58.3%); trends end too (real SOL
  chart to 20 November, with a three-step sum: −53.12, −0.4354, −43.5%); multiple choice (which sentence is honest); idea 3, people
  react alike (Lesson 18); **Match boxes** (four pairs); what a chart cannot show (Lesson 3); **Pick three of six**; where the chart
  fits your plan (Lesson 28, `planThree` reused, the Indicators button above the chart); **Your call** (a shape that "always works":
  a tendency, keep the size small and the stop in place); summary ("Next up: Lesson 30") and close with the note sheet. No "Try it"
  screen.
- **Real charts** (`ChartScene`, Bybit spot SOLUSDT daily candles, UTC, refetched and checked 2026-12-21): `SOL_CLIMB_2026` (end 27 Sep
  2026, 41 bars; close 18 Aug 77.05, close 27 Sep 121.99) and `SOL_TURN_2026` (end 20 Nov 2026, 95 bars; markers 27 Sep and 20 Nov, close
  68.87). The 27 Sep high 124.96 is the highest of the stretch; the highest close is 25 Sep (122.14), so card 11 says "highest price".
  No cause is given for the fall. Both fall back to `swings` if the history cannot load.
- **Concepts:** `technical-analysis`, `priced-in`, `trend` new, free. Reused (not marked): `hindsight`, `fear-and-greed`.
- **Chapter 9:** a new chapter, title "Reading the chart" (the outline's), the amber band (the tones cycle after chapter 8's green, as
  chapter 6's amber followed chapter 5's green). Lesson 29 is open; "Reading one candle", "Highs, lows and which way it is going",
  "Read first, then act" and "Checkpoint: reading the chart" show as locked "coming soon" titles. Chapter 8's checkpoint now opens
  it (its pass screen reads "the next chapter is open"). The walk gets a ninth row ("Chapter 9 · 1 of 5 done", no check; it runs left
  to right, so the dots sit right of its last stop). The FAQ says "Twenty-nine lessons in nine chapters" and "The first eight chapters
  each end with a checkpoint" (chapter 9's is a coming-soon stop, as chapter 3's was).
- **Pictures** (the UX role's decisions, in place of the owner's visual Q&A): six flat drawings in the Lesson 28 style, 320 x 160, guide
  corner free, our tokens only, every caption short enough to sit inside the frame: `chartRecord` (a page of candles and a "?" tag;
  card 1), `peekChartIdeas` (Chart/reading, Known/news, Trends/carry on, Not a/promise), `footprints` (footprints in sand, the last
  fading, a "?"; card 4), `knownNews` (a price line bending toward a circled calendar date; cards 6 and 7), `crowdSame` (three
  people, a similar fall-pause-bounce curve each; card 13), `chartCannot` (a candle and three faded tags: why, what next, how
  much; card 15). `checkCoin` (Lesson 4) and `planThree` (Lesson 22) are reused. Guides: Pulin `tick`, Berwyn `tock`; analogy by
  Berwyn; no worried mood.
- **Delegated decisions** (category, role, answer, why): (1) **Practice tour pending:** the draft offers none; workflow role. (2) The
  FAQ's checkpoint sentence names the first eight chapters, as it did for chapter 3, and its test pins that; workflow role. (3)
  Answer positions as in the draft (card 5 second, card 8 third, card 12 first, Your call second); the questions sit in cards, so
  `checks` stays empty. (4) Callbacks checked against built lessons: Lesson 1 (climbs, slides, sideways), 3 (candle, "never what comes
  next"), 4 (traders and investors), 15 (hindsight), 18 (fear and greed), 22 (`planThree`), 28 (a plan has an entry, a stop, a target and
  a size); "Next up: Lesson 30" is a coming-soon title. (5) No cap violations (checked by the lessons test). (6) The Lesson 29 card
  that says "a later chapter teaches them" does not name RSI or Bollinger (the app has neither). (7) No commit, push or PR from
  this build; workflow role.
- **Ids:** `lesson-chart-ideas` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and `LESSON_FIRST_STEP`, and
  the SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`. No migration.
- **Percent:** a new built stop lowers the map's percent for everyone who had finished what was there.
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-21 — Lesson 30 "Reading one candle" (chapter 9)

Second stop of chapter 9 (outline notes 122, fact-checked text note 133, built from that text). Owns `candle-body` and `wick` as
reading entries: Lesson 3 names the parts of a candle, this lesson teaches what their lengths say, how 24 hourly candles make
one daily candle, and that on Bybit's daily candles each one opens at the previous close.

- **Lesson:** `lesson-read-candle`, 10 min, 15 cards plus the Your call, the summary and the close (18 screens built, the draft's
  19th, "Try it: one move, two clocks", left out), step base 60; first step 61. Two days, two stories (hook, real 20 Aug and
  23 Jan 2026 candles); the sneak peek; the body; the wicks (Pulin's thrown-ball analogy, with where it stops matching); multiple
  choice (read a made-up SunCoin candle); **Do the math** (SunCoin, 8.00, 4.00, 2.00, 2.00, 0.5, 50); **Match boxes** (four
  shapes); a long body (20 Aug); a long wick (21 Nov, low in the 06:00 UTC hour); **Do the math** (the lower wick, 5,880.00,
  3,831.60, 0.6516, 65.16); multiple choice (which day travelled further: 21 Nov by its high-to-low gap); hours build the day;
  multiple choice (the daily high is the highest hourly high); candles join up (real chart); **Pick three of six**; **Your
  call** (three green days: a colour records the day that is over); summary ("Next up: Lesson 31") and a one-line note sheet.
- **Real chart** (`ChartScene`, Bybit spot BTCUSDT daily candles, UTC, refetched and checked 2026-12-21): `CANDLE_CHAIN_2026`,
  17 to 23 Nov 2026, 7 bars, one marker (20 Nov closed 58,951.60; 21 Nov opened there). It falls back to the drawn
  `candleChain` if the history cannot load. "Open equals the previous close" holds for 353 of 353 day pairs in 2026 for BTCUSDT,
  SOLUSDT and LINKUSDT spot (script), so the card says it for Bybit's daily candles only. Every other figure recomputed:
  20 Aug body 3,683.70 of a 4,499.20 range (81.9%, close at 91.5% of the range), 21 Nov range 5,880.00 and body 1,263.10, and the 24 hourly candles
  of 21 Nov aggregate exactly to the daily one (high 61,000.00 in the 14:00 UTC hour, low 55,120.00 in the 06:00 UTC hour).
- **Concepts:** `candle-body`, `wick` new, free. Reused (not marked): `candle` (Lesson 3), `daily-range` and the UTC day (Lesson 19),
  `time-frame` (Lesson 26, marked on its card with "From Lesson 26").
- **Chapter 9:** Lesson 30 opens after Lesson 29; "Highs, lows and which way it is going", "Read first, then act" and the
  checkpoint stay locked "coming soon" titles. The walk's ninth row reads "Chapter 9 · 2 of 5 done". The FAQ says "Thirty lessons in
  nine chapters". The landing walk test now lets the walk play 90 s (the longer last row needed more than 60 s).
- **Pictures** (the UX role's decisions, in place of the owner's visual Q&A): six flat drawings in the Lesson 29 style, 320 x 160,
  guide corner free, our tokens only, every caption short enough to sit inside the frame and every pair of labels kept apart:
  `peekReadCandle` (Body/size, Wick/reach, Candle/lengths, Close/in range), `twoCandles` (the real 20 Aug and 23 Jan candles, each
  to its own range), `bodyWick` (one candle with upper wick, body and lower wick named), `candleShapes` (four real days: 20 Aug,
  21 Nov, 23 Jan, 14 Apr, each to its own range), `hoursToDay` (the 24 hourly candles of 21 Nov on one scale, an arrow, the daily
  candle), `candleChain` (seven real days with a dashed amber line from each close to the next open; the real chart's fallback).
  Guides: Pulin `tick`, Berwyn `tock`; the analogy is Pulin's; no worried mood.
- **Delegated decisions** (category, role, answer, why): (1) **Practice tour pending:** `read-candle-clocks` does not exist, so the
  Try it card is left out (the peek and the recap promise no practice); workflow role. (2) The close uses the recap and the note
  prompt only (`canDo` empty), as Lesson 29; the draft's three "can do" lines are covered by the four recap lines; workflow role.
  (3) Answer positions as in the draft (card 5 second, card 11 third, card 13 first, Your call second); the questions sit in
  cards, so `checks` stays empty. (4) Callbacks checked against built lessons: Lesson 1 (crypto never closes), 3, 19, 26, 28.
  "Next up: Lesson 31" is a coming-soon title. (5) No cap violations (checked by the lessons test). (6) No commit, push or PR from
  this build; workflow role.
- **Ids:** `lesson-read-candle` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and
  `LESSON_FIRST_STEP`, and the SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`. No migration.
- **Percent:** a new built stop lowers the map's percent for everyone who had finished what was there.
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-21 — Lesson 31 "Highs, lows and which way it is going" (chapter 9)

Third stop of chapter 9 (outline notes 122, fact-checked text note 134, built from that text). Owns `swing-high`, `swing-low`,
`uptrend`, `downtrend` and `sideways`: our rule (a candle's high is above the highs of the two candles on each side; a low likewise),
that a swing is only known two days late, and the first warnings of a broken climb. "Swing" in Lessons 3 and 26 stays informal; card 3
says in one clause that here it is a turning point.

- **Lesson:** `lesson-swings-trends`, 10 min, 16 cards plus the Your call, the summary and the close (19 screens), step base 60; first
  step 61. Zigs and zags (hook); the sneak peek; swing highs and lows (real chart, two terms); a swing is known late; multiple choice
  (which marked candle is a swing high: C); the uptrend (Berwyn's staircase analogy with where it stops matching); **Do the math**
  (SunCoin, 74.00 − 70.00 = 4.00 and 65.00 − 62.00 = 3.00); multiple choice (label four numbered points: second option); the
  downtrend; sideways; **Match boxes** (four pairs); the first sign, a lower high; the break; **Drag and drop** (the four warnings in
  order); same coin, two clocks (two panes); multiple choice (who is right: fourth option); **Your call** (the first lower high:
  keep the plan); summary ("Next up: Lesson 32") and the note sheet. No "Try it" screen.
- **Real charts** (`ChartScene`, Bybit spot BTCUSDT daily candles, UTC): all 354 bars of 2026 were refetched 2026-12-21 and every swing
  point, bar count and percent recomputed by script (no difference from the fact check): `BTC_SWING_A` (14 to 23 Apr, 10 bars),
  `BTC_SWING_B_LETTERS` and `BTC_SWING_B_NUMBERS` (12 to 22 Apr, 11 bars), `BTC_UP_2026` (10 Apr to 10 May, 31), `BTC_DOWN_2026`
  (12 Jan to 2 Feb, 22), `BTC_SIDE_2026` (5 Jul to 16 Aug, 43), `BTC_BREAK_FIRST` (to 12 May, 33), `BTC_BREAK_2026` (to 18 May, 39) and
  `BTC_CLOCKS_2026` (45 bars from 4 Apr and, beside it, 7 bars from 12 May, both to 18 May); each falls back to `zigzag`. Figures: swing
  highs 76,050.00, 78,347.90, 79,472.20, 79,500.00, 82,853.00, then 82,478.10 (374.90, 0.452% lower, known 12 May) and 82,056.20;
  swing lows 70,504.40, 73,292.00, 73,711.30, 74,936.60, 79,179.80, then 76,028.10; the 15 May close 79,110.40 is 69.40 under 79,179.80
  (the 13 May wick, 78,759.10, closed at 79,322.00); the 5 Jun close 61,060.80 is 22.8% under it; 45-day +14.41%, 7-day −4.34%. The
  panes of the last scene carry the coin's name and no "45 days" or "7 days" caption (the existing `beside` layout), so card 15 and
  its alt text name the two clocks.
- **Concepts:** `swing-high`, `swing-low`, `uptrend`, `downtrend`, `sideways` new, free. `trend` (Lesson 29) and `time-frame`
  (Lesson 26) are named in plain text, not marked (two terms a card at most).
- **Chapter 9:** Lesson 31 opens after Lesson 30; "Read first, then act" and the checkpoint stay locked "coming soon" titles. The
  walk's ninth row reads "Chapter 9 · 3 of 5 done". The FAQ says "Thirty-one lessons in nine chapters".
- **Pictures** (the UX role's decisions, in place of the owner's visual Q&A): four flat drawings in the Lesson 30 style, tokens only,
  every caption inside its frame, labels kept apart: `peekSwingPoints` (Swing/points, Higher/or lower, Up, down/sideways, Late/signs;
  not `peekSwings`, which is Lesson 3's), `zigzag` (made-up line, dotted tops and bottoms, two dashed rising guides), `swingLate` (the
  real 15 to 19 Apr days, the 17 Apr candle ringed, "stay lower", an empty "Today: not yet" slot), `stairs` (two made-up staircases,
  +4.00 and +3.00). Guides: Pulin `tick`, Berwyn `tock`; no worried mood.
- **Delegated decisions** (category, role, answer, why): (1) **Practice tour pending:** the draft offers none; workflow role. (2) The
  close uses the recap and the note prompt only (`canDo` empty, no `teaser`), as Lessons 29 and 30; workflow role. (3) Answer positions
  as in the draft (card 5 third, card 8 second, card 16 fourth, Your call first); the questions sit in cards, so `checks` stays empty.
  (4) Callbacks checked against built lessons: Lesson 1 (drifts sideways), 3 (hindsight), 26 (time-frame, swing trader), 29 ("a trend
  (Lesson 29)"); "Next up: Lesson 32" is a coming-soon title. (5) No cap violations (checked by the lessons test). (6) No commit, push
  or PR from this build; workflow role.
- **Ids:** `lesson-swings-trends` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and
  `LESSON_FIRST_STEP`, and the SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`. No migration.
- **Percent:** a new built stop lowers the map's percent for everyone who had finished what was there.
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-21 — Lesson 32 "Read first, then act" (chapter 9)

Fourth stop of chapter 9 (outline notes 122, fact-checked text note 135, built from that text). Owns `trend-line` and
`confirmation`, a stop from the chart ("just under the last swing low, a little room") and the five-step read. Lesson 17 still owns
size = loss ÷ stop distance, Lesson 21 the stop as a trigger, Lesson 28 the plan; all are called back, not re-taught.

- **Lesson:** `lesson-read-chart`, 11 min, 13 cards plus the Your call, the summary and the close (16 screens), step base 60; first
  step 61. It looks cheap (hook, real chart frozen at 25 Jan); the sneak peek; draw a trend line (Pulin's ramp analogy); **Draw a
  line** (the lows of 16 and 29 Apr); when the line breaks (the line over the chart, three marked days); **Choose buy or sell** (the
  plan sells under the 8 May swing low: Sell); wait for a sign (`confirmation`, chart to 4 Mar); a stop from the chart; **Do the math**
  (SunCoin, made up: 75.50, 4.50, 2, 160.00, 9.00); multiple choice (where the stop goes: the third option, 75.50); the five steps;
  **Drag and drop** (the five steps in order); **Pick three of six** (the right three are tiles 2, 4 and 6); **Your call** (the
  cheap-looking fall: wait for a sign and write the stop; the chart plays on to 6 Feb); summary ("Next up: the chapter checkpoint") and
  the note sheet. The questions sit in cards, so `checks` stays empty. No "Try it" screen.
- **Real charts** (`ChartScene`, Bybit spot BTCUSDT daily candles, UTC): 12 Jan to 4 Mar 2026 refetched 2026-12-21 and every figure
  recomputed by script (no difference from the fact check): the fall (end 6 Feb, 26 bars, `freezeAt` 25 Jan, shared by card 1 and the
  Your call), the climb (10 Apr to 10 May, 31 bars), the break (to 18 May, 39), the plan chart (same, `freezeAt` 15 May, dashed line at
  79,179.80) and the sign chart (to 4 Mar, 52 bars). Each falls back to `zigzag`. Line: 1,644.60 ÷ 13 = 126.5077 a day, 77,340.25 on
  18 May, close 76,999.40 is 340.85 (0.44%) under it; the 17 May wick went 500.64 under and closed 246.96 above; the 20 Apr wick 86.73
  under; 15 May closed 69.40 (0.09%) under 79,179.80; 4 Mar closed 72,668.20, 21.1% over the 6 Feb low; the 6 Feb low is 30.3% under the
  25 Jan low. No cause is given for the fall.
- **Concepts:** `trend-line`, `confirmation` new, free. Reused (not marked): `swing-low`, `trend`, `time-frame`, `stop-loss`,
  `position-size`, `stop-order`, `trade-plan`, `hindsight`.
- **Chapter 9:** Lesson 32 opens after Lesson 31; only "Checkpoint: reading the chart" stays a locked "coming soon" title. The walk's
  ninth row reads "Chapter 9 · 4 of 5 done". The FAQ says "Thirty-two lessons in nine chapters".
- **Two UI additions the draft's build notes called for** (the UX role's decisions, in place of the owner's visual Q&A):
  (1) `ChartScene.trendLine` (two dated prices): a straight green line series over the candles, used by card 5 to draw the line the
  learner drew on card 4, from 16 Apr to 18 May. (2) `draw.straight`: a Draw a line card whose two points are **lows**, not closes.
  The freehand grader measured a line against the closes between the points, and those sit about 20% of the price range above a line
  through the lows, so a correct line could have failed. With `straight` the line is graded against the straight line between the two
  points (sampled at each candle), and the green model line is that straight line. Keyboard placement and the end tolerance are
  unchanged. Tests: `DrawQuiz.test`, `LessonChart.test`, the lesson's figures in `lessons.test`.
- **Pictures** (the UX role's decisions): four flat drawings in the Lesson 31 style, 320 x 160, guide corner free, tokens only, every
  caption inside its frame and labels kept apart: `peekReadChart` (Trend/line, Wait for/a sign, Stop/from chart, Five/steps),
  `trendRamp` (a price line above an amber ramp joining two dots, "16 Apr low" and "29 Apr low"), `stopFromLow` (made-up SunCoin levels:
  bought 80.00, swing low 76.00, stop 75.50 with a small "room" arrow) and `fiveSteps` (five numbered icons: clock, swings, direction,
  stop, act or wait). Guides: Pulin `tick`, Berwyn `tock`; no worried mood.
- **Delegated decisions** (category, role, answer, why): (1) **Practice tour pending:** the draft's card 13 needs the new tour
  `draw-trend-line`, so it is left out; workflow role. (2) The draw card's question and hint drop "and on toward 10 May" and "keep
  going in the same direction": the grader's end tolerance (2.5 candles) would mark a line pushed on to 10 May wrong; workflow role.
  (3) The buy-or-sell card keeps no reveal caption (the draft's note 8 allows dropping it): the card has no place for one and the
  chart plays on by itself; workflow role. (4) Answer positions as in the draft (card 6 second, card 10 third, Your call second); the
  pick's tiles are shuffled so the right ones are 2, 4 and 6. (5) Callbacks checked against built lessons: Lessons 3 (hindsight), 16
  (a trending coin is a reason to look), 17, 21, 26, 28, 31; "Next up: the chapter checkpoint" is a coming-soon title. (6) No cap
  violations (checked by the lessons test). (7) No commit, push or PR from this build; workflow role.
- **Ids:** `lesson-read-chart` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and
  `LESSON_FIRST_STEP`, and the SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`. No migration.
- **Percent:** a new built stop lowers the map's percent for everyone who had finished what was there.
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-21 — Chapter 9's checkpoint "Checkpoint: reading the chart"

`checkpoint-ch9`: ten multiple-choice questions across Lessons 29 to 32 (2, 3, 3 and 2), pass at eight, question-set **version 1**,
no context blocks, four options each, no right-answer position over three (0 x3, 1 x2, 2 x2, 3 x3). Text from note 140 (fact
checked by the technical-writer role), used as written; built in the shape of chapter 8's checkpoint. No question has a chart: every
number is made up.

- **Questions** (`learn/checkpoints.ts`): which news moves a price at once (a surprise), a "never fails" pattern (a tendency: keep a
  stop and a small size) (29); a candle's body (68.00 − 60.00 = 8.00), what a long lower wick with a close near the high shows, where a
  daily close comes from (the last hourly close) (30); what makes a swing high on our rule, which name fits falling highs and lows,
  why the newest candle is never a swing high yet (31); a close just under a trend line (a warning, not proof), the size from a stop
  under the swing low (150.00 − 1.00 = 149.00, 11.00 away, 22.00 ÷ 11.00 = 2 coins) (32). Sums rechecked by script in the note.
- **Checked against the built lessons** (as the note asked): Lesson 31 card 3 states the two-candles-each-side rule as "our rule"
  and card 4 "the newest two candles are never swing points yet"; Lesson 30 states the daily close as the last hour's close; Lesson 32
  calls a close beyond a line "a warning and not proof"; Lesson 29 calls priced in and a trend "a tendency, never a law". No change
  to the note's text was needed.
- **Ids:** `checkpoint-ch9` in the client's `CHECKPOINT_IDS`, the map, the landing walk, the server's `LEARN_ITEM_IDS`,
  `LEARN_CHECKPOINT_IDS` and `CHECKPOINT_VERSION`, and the SDK's `LEARN_ITEM_IDS` and `CHECKPOINT_VERSIONS`. No migration.
- **The map and the pages:** the checkpoint closes chapter 9 and no stop is "coming soon" on the whole path; the walk's chapter 9 card
  reads "Chapter 9 · 5 of 5 done" and is ticked (all nine cards carry the check). Passing it opens no chapter (none is written after
  it), so its result says "More chapters are on the way". The FAQ says "Each chapter ends with a checkpoint" again (the "first eight
  chapters" wording is gone); the lesson count stays "Thirty-two lessons in nine chapters".
- **Delegated decisions:** (1) Q5 asks for the daily close, as the note changed it from the outline's high; kept. (2) The test that no
  question repeats a lesson quiz passes. (3) Version 1, as the other chapters. (4) No commit, push or PR from this build; workflow
  role.
- **Percent:** the map's percent moves down by a point for everyone who had finished what was there (the checkpoint is a new counted
  stop; chapter 9 had it as a locked title before, which does not count).
- **Rollback:** the web app alone may be rolled back. The API alone may not: an older API refuses the new checkpoint's pass (400),
  which the app keeps on the device and sends again once the API is back.

### 2026-12-21 — Chapter 10 second fact check and review applied (Lessons 33 to 36, checkpoint)

Notes 210 (second fact check of the built text) and 211 (review) applied; no screens added, moved or cut, so the screen counts above
(15, 19, 17, 19) and every `stepBase` stand. Changed strings and facts:

- **L33:** "tiny body in a big range" now reads "price travelled far and ended near where it began" (a dragonfly or gravestone goes far one
  way only); the doji card says "wicks (the lines above and below)" and gives a rule of thumb, a body of about 5% of the day's range or
  less (the dragonfly's is 5.3%); the gravestone is said to be only a shape name; the Heikin Ashi sentence is gone (the 1-hour candle
  stays, checkpoint question 3 relies on it); the place card says a pause after a fall is a place to wait for a sign (Lesson 34).
- **L34:** "the kind Lesson 31's downtrend begins with"; hindsight points to Lesson 15 (as Lessons 31 and 32 do); the stop card no
  longer names the Horizontal Line tool; the Your call option reads "with a stop in mind", so it no longer clashes with the order quiz;
  the count says it tested the next close, not the wait, and that a hammer is a place to look, then wait, set a stop, size small. The
  window ends 19 December 2026 ("each judged by the next close"; 20 December is only an outcome day).
- **L35:** the bearish engulfing gets its action (next close below its low, stop just above its high); the Pick 3 option reads "A clear
  run of falls or rises before it" and its Why names the 7%-in-five-days move of the count; the count has the same bridge and date.
- **L36:** "crowd" means 1.5 times its usual or more (stated once); the count card is one set with the 24 in between named, the bearish
  figures in one line and the same bridge; hindsight points to Lesson 15; the biggest-moves sentence is split in two; the last card
  says the chart draws no volume bars, that the wide-screen stat is hidden on a phone, and drops "hover" and "legend"; "loud/quiet"
  gone from the text and from the count picture (labels now "crowd" and "thin"). Wash-trading source (Cong, Li, Tang and Yang, 2023)
  recorded in the code comment, not re-read.
- **Checkpoint ch10:** question 2's right option "Price travelled far and came back near its start" (and the `indecision` peek); question
  9's Why drops the clumsy "4 is the difference" clause.
- **Not done:** practice offers (no tour is built), splitting L34's stop card, and a decision on drawing volume bars (owner's).

### 2026-12-21 — Lesson 36 "Did the crowd show up?" (chapter 10)

Fourth stop of chapter 10, "Candle patterns" (outline notes 123, fact-checked text note 139, built from that text). Owns `volume` and
`relative-volume`. Callbacks were checked against the built Lessons 3, 12, 13, 19, 26, 34 and 35, not the drafts: Lesson 34's hammer on
10 March 2023 (Bitcoin only, so "Bitcoin's, from Lesson 34" holds and LINK's is new here); Lesson 34's rule as built (a close above the
hammer's high) for the Your call; Lesson 35's count of 101 bullish engulfings on Bitcoin, Solana and LINK; Lesson 19's volume by the hour;
Lesson 26's time frame; Lessons 12 and 13 (a buyer meets a seller); Lesson 3's hindsight and its open, high, low and close.

- **Lesson:** `lesson-volume-check`, 11 min, 16 cards plus the Your call, the summary and the close (19 screens), step base 60; first
  step 61. The sneak peek; same shape, a different crowd (a four-line chat); volume (`volume`); the bar's colour follows the candle;
  **multiple choice** (a tall green bar: the second option); high compared with what (`relative-volume`, the corner-shop analogy by
  Berwyn in glasses); **Do the math** (19,120 from the five days rounded, 3,824, 3.07); **multiple choice** (which candle had a crowd: the third option);
  big moves bring a crowd (real, 4 and 13 Mar 2023); two hammers, two crowds (real, two charts side by side); **match** (four pairs);
  a busy day is not a verdict (real, 5 Feb 2026); we counted; **Pick 3** (tiles 2, 4 and 5); whose volume is it; where to look here;
  **Your call** (a hammer on a quiet day: wait for a close above its high and size from the stop, the first option; shown after the
  last card, `momentAfter` 15); summary ("Next up: the Candle patterns checkpoint") and the note sheet. The questions sit in cards, so
  `checks` stays empty. The draft's four "can do" lines are the recap's four points (a lesson with a recap keeps `canDo` empty). No
  "Try it" screen.
- **Real charts** (`ChartScene`, Bybit spot daily candles, UTC, every figure in the draft's "Numbers" table recomputed in the test):
  BTCUSDT to 14 Mar 2023 (14 bars; "0.36x usual" below 4 Mar, "1.76x usual" above 13 Mar; fallback `volumeBars`); card 10: the same
  Bitcoin window ("3.07x usual" below 10 Mar) beside LINKUSDT to 4 Mar 2025 (12 bars; "0.77x usual" below 28 Feb); BTCUSDT to 9 Feb 2026
  (12 bars; "2.3x usual" above 5 Feb, "Next day" below 6 Feb). Fallbacks are volume pictures, the only kind this lesson draws, and do
  not show a price direction. Test: `lessons.test` ("Lesson 36's volume figures").
- **The clock for "usual":** the mean of the same coin's five closed days before, everywhere in the lesson. The count: bullish
  engulfings, 17 at 1.5 times usual or more (10 higher, 58.8%), 60 under 1 times (31, 51.7%); bearish, 15 (5 lower, 33.3%), 54 (23,
  42.6%); all days 2,654 of 5,382 higher (**49.3%**, the same as Lessons 34 and 35) and 2,715 lower (50.4%; 13 days closed flat). The bearish bars are
  read against the days-lower line, so the picture draws two dashed lines. The draft said 50.7% (one minus 49.3%); 13 days closed flat, so days lower are 2,715, 50.4%, as in the two older count pictures.
- **Concepts:** `volume` and `relative-volume` new, free; `thin-hours` (Lesson 19) is not marked again.
- **Chapter 10:** Lesson 36 moves from a locked "coming soon" title to a built stop; one title stays locked ("Checkpoint: candle
  patterns"). The walk's tenth row reads "Chapter 10 · 4 of 5 done". The FAQ says "Thirty-six lessons in ten chapters" and still "The
  first nine chapters each end with a checkpoint".
- **Pictures** (the UX role's decisions, in place of the owner's visual Q&A): eight flat drawings in the Lesson 32 style, 320 x 160,
  guide corner free, tokens only, every caption inside its frame, labels kept apart. Green and red only for an up or down candle's
  bar; everything else white, grey or amber: `peekVolume`; `volumeBars` (twelve real bars, Bitcoin 3 to 14 Mar 2023, the 10 March bar
  ringed, caption "real numbers; the app draws no bars"); `volumeUsual` (the same bars with the five days before 10 March bracketed
  under a dashed line at 3,824; one more id than the draft, since a picture has no props); `volumeColour`; `volumeVsAverage` (made
  up, 800 and 8,000, each at about twice its own usual); `countBarsVolume` (draft name `countBars`, taken by Lesson 34); `venueBars`
  (made up) and `symbolBarStat` (a made-up total, 12,345). Guides: Pulin `tick`, Berwyn `tock`; no worried mood.
- **Delegated decisions** (category, role, answer, why): (1) **Practice tour pending:** the draft has no practice offer, so no Try it;
  workflow role. (2) `countBarsVolume` and `volumeUsual` as new ids; UX role. (3) The count picture labels its bars "loud" and
  "quiet" as the card does (not "busy"); content. (4) The draft's "checks 5 and 8" do not apply: the questions sit in cards, as
  everywhere since chapter 1; workflow role. (5) No cap violations (checked by the lessons test); no commit, push or PR from this
  build; workflow role.
- **Ids:** `lesson-volume-check` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and
  `LESSON_FIRST_STEP`, and the SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`. No migration. The int test's id list and the learn
  test's old-step list carry it.
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-21 — Lesson 35 "Two candles, one story" (chapter 10)

Third stop of chapter 10, "Candle patterns" (outline notes 123, fact-checked text note 138, built from that text). Owns `engulfing`.
Callbacks were checked against the built Lessons 30 to 34, not the draft: Lesson 30's "each day opens where the last closed" on Bybit
(the card says "On Bybit a candle opens where the last one closed (Lesson 30)"); Lesson 31's run of falls and rises as the place; Lesson
32's `confirmation` ("a second sign you wait for") and its stop a little under a low; Lesson 34's rule as built, "a close above its
high" for a hammer, "below its low" for a star (the card says "one common, strict rule (Lesson 34) ... as for a hammer"); Lessons 17
(size from the stop distance, Zoe's $2,000), 21 (Stop loss field on Spot), 28 (decide the exit before the click) as in the draft. The
draft's "from Lesson 32" sentence on the stop was dropped: Lesson 32 says "a little under a low", not "under the pair's low", so the
card says what the pair's low is itself.

- **Lesson:** `lesson-engulfing`, 10 min, 14 cards plus the Your call, the summary and the close (17 screens), step base 60; first step 61. The sneak peek (card 1); a small red day, then a big green one (a two-line chat, Bitcoin frozen at 27 Jul 2022); the bullish
  engulfing (`engulfing`, the wave analogy by Berwyn in glasses); **multiple choice** (does it cover: Pair A only, the second option);
  the real one (26 and 27 Jul 2022); **Do the math** (26.4 times, three steps); the bearish engulfing (26 Aug 2024); **Pick 3** (what
  deserves attention: tiles 1, 3 and 5); confirm, then place the stop (`confirmation` and `stop-loss`, reused); **Do the math** (a wide
  stop, a small size: 3,145.75, 0.1319, about $152); **drag and drop** (five steps); two that did not follow through (29 Aug 2022 and
  23 May 2025 side by side); **multiple choice** (what the plan says on 30 August: the third option); we counted; **Your call** (a clean
  engulfing, a far stop: size from the stop distance, the first option; shown after the count, `momentAfter` 13); summary ("Next up:
  Lesson 36, whether a crowd traded behind a candle") and the note sheet. The questions sit in cards, so `checks` stays empty. No "Try
  it" screen.
- **Real charts** (`ChartScene`, Bybit spot daily candles, UTC, re-fetched 2026-12-21 and recomputed by script; every figure in the
  draft's "Numbers" table reproduces): BTCUSDT to 31 Jul 2022 (14 bars): 26 Jul open 21,312.66, close 21,248.22 (body 64.44), 27 Jul
  open 21,248.22, close 22,950.43 (body 1,702.21, 26.4 times), the close of 21 Jul 23,147.78 so 8.2% under; 28 Jul close 23,845.75 passes
  the 27 Jul high 23,100.00. Card 2 freezes at 27 Jul with no markers; card 5 marks "21,248" and "22,950"; card 10 adds "23,846" on
  28 Jul and a plan line "Stop" at 20,700 (just under the pair's low, 20,710.36). BTCUSDT to 30 Aug 2024 (14 bars, "64.2k" above 25
  Aug, "62.8k" below 26 Aug; up 8.8% in five days from 59,007.92). Card 12: BTCUSDT to 2 Sep 2022 (12 bars; 29 Aug, ratio 1.51, next
  close 19,811.52 under the high 20,427.41) beside BTCUSDT to 27 May 2025 (12 bars; 23 May, ratio 2.13, next close 107,763.10 over the
  low 106,796.70). Fallbacks match the scene's shape: `bullEngulf` for the rising pairs, `bearEngulf` for the falling ones,
  `engulfStop` for the stop card; never a rising picture for a falling scene. Test: `lessons.test` ("Lesson 35's candle figures").
- **The count (our own rule, stated on the card):** daily candles of Bitcoin, Solana and Chainlink, 21 Jan 2022 to 20 Dec 2026, closed
  days only, after a move of 7% or more in five days, a second body at least 1.5 times the first: 101 bullish engulfings, 52 closed
  higher the next day (51.5%, shown 51%); 106 bearish, 44 closed lower (41.5%, shown 42%); any day, 2,654 of 5,382 higher (**49.3%**,
  as Lessons 34 and 36) and 2,715 lower (50.4%). The draft said "to 19 December"; the card says "20 December", as Lesson 34's built
  card does, so the two cards state one window.
- **Concepts:** `engulfing` new, free; its "think" names where the wave picture stops matching. Reused (not marked in new places):
  `candle`, `position-size`; `confirmation` and `stop-loss` are marked once, on the stop card.
- **Chapter 10:** Lesson 35 moves from a locked "coming soon" title to a built stop; two titles stay locked ("Did the crowd show
  up?", "Checkpoint: candle patterns"). The walk's tenth row reads "Chapter 10 · 3 of 5 done". The FAQ says "Thirty-five lessons in
  ten chapters" and still "The first nine chapters each end with a checkpoint".
- **Pictures** (the UX role's decisions, in place of the owner's visual Q&A): five flat drawings in the Lesson 32 style, 320 x 160,
  guide corner free, tokens only, every caption inside its frame, labels kept apart; green and red only for up and down candles, the
  lines amber and the count's bars amber and grey: `peekEngulf` (Two/candles, Body/covered, Wait/and plan, Not/a promise),
  `bullEngulf` (two falling candles, a small red one, a green body that covers it; "old open 100", "new close 101", "new open 96"; a
  dashed line at the old open), `bearEngulf` (its mirror), `engulfStop` (a pair, a dashed line at its high, the next close above it, a
  stop line just under the pair's low; no numbers) and `countBarsEngulf` (bullish 51.5% against any day 49.3%, bearish 41.5% against
  any day 50.4%). The draft reused `countBars`; its data set is fixed in the picture, so the new data got its own id on the same
  drawing (one shared component, `CountPairs`). The app has no volume bars, so nothing here is drawn as volume. Guides: Pulin `tick`,
  Berwyn `tock`; no worried mood.
- **Delegated decisions** (category, role, answer, why): (1) **Practice tour pending:** the draft has no practice offer, so no Try it;
  workflow role. (2) `countBarsEngulf` instead of a reused `countBars` (above); UX role. (3) Card 9 marks `confirmation` and
  `stop-loss` in the sentence itself (the draft named the two terms but not the words); content. (4) The draft's "checks 4 and 13" do
  not apply: every lesson since chapter 1 keeps its questions in cards and `checks: []`; workflow role. (5) Pick card title
  shortened to "Pick 3: what deserves attention" (the six tiles are on the card); content. (6) No cap violations (checked by the
  lessons test); the near-doji candles of 26 Jul and 25 Aug are called "small", never dojis. (7) No commit, push or PR from this
  build; workflow role.
- **Ids:** `lesson-engulfing` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and `LESSON_FIRST_STEP`,
  and the SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`. No migration. The int test's id list and the learn test's old-step list carry it.
- **Percent:** the map's percent is unchanged by a built stop that replaces a locked one (the total stays the same).
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-21 — Lesson 34 "Long tails at a turn" (chapter 10)

Second stop of chapter 10, "Candle patterns" (outline notes 123, fact-checked text note 137, built from that text). Owns `hammer` and
`shooting-star`; the hanging man is named once, not a term. Callbacks were checked against the built Lessons 29 to 33, not the draft:
Lesson 30 owns the wick and the "went there and came back" story; Lesson 31's downtrend is the "run of falls" (the card says "a
downtrend from Lesson 31"); Lesson 32's `confirmation` is "a second sign you wait for" and its stop sits a little under a low, so the
card says "a little under the low the idea relies on" (not "the pattern's low", which Lesson 32 does not say); Lesson 33's doji is the
match card's "Tiny body, wicks both ways". Lessons 3 (hindsight), 8 (payment confirmation), 17 (size from the stop distance), 21 (Stop
loss field on Spot) and 28 (decide the exit before the click) are called back as in the draft, each true against `lessons.ts`.

- **Lesson:** `lesson-hammer-star`, 11 min, 16 cards plus the Your call, the summary and the close (19 screens), step base 60; first
  step 61. The sneak peek (card 1); a fall, then a candle with a long tail (a four-line chat on Bitcoin, 15 Jun 2022); the hammer (`hammer`);
  **multiple choice** (which of three made-up candles is the hammer: the third option); **Do the math** (Bitcoin, 10 Mar 2023: body
  215.41, lower wick 595.39, 2.76 times the body; three steps, labels at most 20 characters); the story in one candle; the mirror
  (`shooting-star`, Bitcoin 14 Jul 2025); **Match boxes** (four descriptions to Hammer, Shooting star, Doji, Neither); the same shape in
  another place; wait for the next candle (`confirmation`, reused); two hammers, two endings (15 Jun 2022 and 10 Mar 2023, side by
  side); **multiple choice** (was it confirmed: the first option); where the stop goes (19,500.00, 957.85, 4.7%); **multiple choice**
  (a guess before the count: 8, the second option); we counted; **Your call** (a hammer on a coin held at a loss: wait for the close
  above the high and write the stop first, the first option; shown after card 15, `momentAfter` 14); **drag and drop** (five steps in
  order); summary ("Next up: Lesson 35, two candles, one story") and the note sheet. The questions sit in cards, so `checks` stays
  empty. No "Try it" screen.
- **Real charts** (`ChartScene`, Bybit spot daily candles, UTC, fetched 2026-12-21 and recomputed by script; the draft's numbers
  reproduce): BTCUSDT 15 Jun 2022 open 22,150.09, high 22,804.62, low 20,104.50, close 22,582.72 (end 2022-06-19, 14 bars, frozen at
  the 15th with the marker "Today", so the later days are not shown; closes 30,102.09 on 9 Jun and 22,150.09 on 14 Jun, down 26.4%; next
  close 20,401.20; 18 Jun 18,980.40); BTCUSDT 10 Mar 2023 open 20,365.80, high 20,365.81, low 19,555.00, close 20,150.39 (end
  2023-03-14, 14 bars, "Hammer" below; next close 20,457.85; 13 Mar 24,104.02); BTCUSDT 14 Jul 2025 open 119,094.00, high 123,260.20,
  low 118,909.00, close 119,844.50 (end 2025-07-18, 14 bars, "Shooting star" above; up 9.3% in five days). The two-hammers card is the
  2022 scene with the 2023 one beside it (12 bars each). Fallbacks match the shape: `hammerShape` (falls then a hammer) for the two
  hammers, `starShape` (rises then a star) for the star, `placeMatters` for the pair; never a rising picture for a falling scene. Test:
  `lessons.test` ("Lesson 34's candle figures").
- **The count (our own rule, stated on the card):** daily candles of Bitcoin, Solana and Chainlink, 21 Jan 2022 to 20 Dec 2026, closed
  days only, after a move of 7% or more in five days: 19 hammers, 8 closed higher the next day (42.1%); 18 shooting stars, 11 closed
  lower (61.1%); any day, 2,654 of 5,382 higher (49.3%) and 2,715 lower (50.4%). Lesson 35's draft baseline must read 49.3%.
- **Concepts:** `hammer` and `shooting-star` new, free; each "think" names where the picture stops matching. Reused (not marked in new
  places): `candle`, `wick`, `hindsight`, `stop-loss`, `position-size`, `stop-order`, `trade-plan`; `confirmation` is marked once.
- **Chapter 10:** Lesson 34 moves from a locked "coming soon" title to a built stop; three titles stay locked ("Two candles, one
  story", "Did the crowd show up?", "Checkpoint: candle patterns"). The walk's tenth row reads "Chapter 10 · 2 of 5 done". The FAQ says
  "Thirty-four lessons in ten chapters" and still "The first nine chapters each end with a checkpoint".
- **Pictures** (the UX role's decisions, in place of the owner's visual Q&A): eight flat drawings in the Lesson 32 style, 320 x 160,
  guide corner free, tokens only, every caption inside its frame (captions kept near 30 characters) and labels kept apart; green and red
  only for up and down candles, the count's bars amber and grey: `peekHammer` (Hammer/star, Place/matters, Wait/for next, Stop/beyond),
  `hammerShape` (three falling candles and a hammer, labelled), `starShape` (its mirror), `threeCandles` (A, B and C on one scale),
  `placeMatters` (the same candle after falls and after rises), `confirmStep` (a hammer, a dashed line at its high, the next candle
  closing above it), `hammerStop` (the same with a stop line a little under the low) and `countBars` (hammers 42.1% against any day 49.3%,
  stars 61.1% against any day 50.4%). Guides: Pulin `tick`, Berwyn `tock`; no worried mood.
- **Delegated decisions** (category, role, answer, why): (1) **Practice tour pending:** the draft has no practice offer, so no Try it;
  workflow role. (2) The draft's `end` 2022-06-19 with `freezeAt` 2022-06-15 is kept (the freeze only unlocks on a buy-or-sell
  card, so on this card the chart stays stopped on the 15th); workflow role. (3) Card 3 and card 13 wording follows the built Lessons 31
  and 32 (see above); content. (4) The draft's "checks 4 and 12" and "not a check" do not apply: every lesson since chapter 1 keeps
  its questions in cards and `checks: []`; workflow role. (5) No cap violations (checked by the lessons test). (6) No commit, push or
  PR from this build; workflow role.
- **Ids:** `lesson-hammer-star` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and `LESSON_FIRST_STEP`,
  and the SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`. No migration. The int test's id list and the learn test's old-step list carry it.
- **Percent:** the map's percent is unchanged by a built stop that replaces a locked one (the total stays the same).
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-21 — Lesson 33 "When a candle stands still" (chapter 10)

First stop of chapter 10, "Candle patterns" (outline notes 123, fact-checked text note 136, built from that text). Owns `indecision`,
`doji` and `closed-candle`. Lesson 30 still owns the body and the wick ("From Lesson 30" is a call-back, not re-taught); the card that
names Lesson 30's long body was checked against its built text ("A long body means price ended a long way from where it opened").
Lessons 3, 12, 17, 19 and 26 are called back as in the draft, each checked against `lessons.ts` (Lesson 17's Lena and Zoe, Lesson 12's
buyer and seller, Lesson 19's 00:00 to 24:00 UTC day, Lesson 26's time-frame).

- **Lesson:** `lesson-doji-pause`, 8 min, 12 cards plus the Your call, the summary and the close (15 screens), step base 60; first step 61. The sneak peek (card 1); a busy day that went nowhere (Zoe's 23 Jan 2025 candle); small body (`indecision`); the rope analogy
  (Berwyn in glasses); **multiple choice** (a made-up coin: 40.00, 46.00, 34.00, 40.50; the third option); the doji (`doji`, a plus, a
  "T", an upside-down "T"); two odd shapes, two real days (Bitcoin 28 Feb and Chainlink 14 Apr 2025, side by side); **multiple choice**
  (what the long line below reported: the first option); **Match boxes** (four shapes to four stories); a shape counts once it has
  closed (`closed-candle`); the same shape in two places (23 Jan after a sideways stretch, 28 Feb after a fall); **Your call** (the day
  is half over at 10:00 UTC: wait for the close; shown after card 11, `momentAfter` 10); **Pick 2** (true of a doji); summary ("Next up:
  Lesson 34") and the note sheet. The questions sit in cards, so `checks` stays empty. No "Try it" screen.
- **Real charts** (`ChartScene`, Bybit spot daily candles, UTC): BTCUSDT 14 to 27 Jan 2025 (end 2025-01-27, 14 bars, marker "Zoe's
  candle" on 23 Jan), BTCUSDT to 3 Mar 2025 (12 bars, "Long line below" under 28 Feb), LINKUSDT to 17 Apr 2025 (12 bars, "Long line
  above" over 14 Apr). Re-fetched 2026-12-21 and recomputed by script (no difference from the fact check): 23 Jan open 103,708.04, high
  106,885.83, low 101,251.41, close 103,906.68, range 5,634.42, body 198.64 = 3.5%, the five days before 0.4% lower (close 22 Jan
  against 17 Jan); 28 Feb open 84,711.75, high 85,155.39, low 78,259.60, close 84,348.33, range 6,895.79, close 6,088.73 over the low
  = 88%, body 5.3%, the five days before 12.2% lower (27 Feb against 22 Feb: 84,711.75 against 96,524.54); LINK 14 Apr 12.62, 13.2463,
  12.58, 12.63, range 0.6663, upper line 92.5%, body 1.5%. Every scene falls back to `dojiFamily`, a drawing of three doji shapes, never
  a rising picture. Test: `lessons.test` ("Lesson 33's candle figures").
- **Concepts:** `indecision`, `doji`, `closed-candle` new, free. Reused (not marked): `candle`, `candle-body`, `wick`, `daily-range`,
  `time-frame`.
- **Chapter 10:** a new chapter, "Candle patterns" (id `ch10`, purple: the tones cycle after chapter 9's amber, as chapter 7's purple
  followed chapter 6's), opens on chapter 9's checkpoint. Lesson 33 is its one built stop; "Long tails at a turn", "Two candles, one
  story", "Did the crowd show up?" and "Checkpoint: candle patterns" are locked "coming soon" titles, so the chapter is never ticked
  as complete. The walk's tenth row reads "Chapter 10 · 1 of 5 done". The FAQ says "Thirty-three lessons in ten chapters" and, as
  chapter 10 has no checkpoint yet, "The first nine chapters each end with a checkpoint". Passing chapter 9's checkpoint now says "the
  next chapter is open".
- **Pictures** (the UX role's decisions, in place of the owner's visual Q&A): four flat drawings in the Lesson 32 style, 320 x 160, guide
  corner free, tokens only, every caption inside its frame and labels kept apart, green and red only for up and down candles:
  `peekDoji` (Small/body, Doji/shapes, Place/matters, Wait/for close), `tugOfWar` (a rope, a flag in the middle, an arrow far each
  way: "a lot of effort, no winner"; amber and white only), `dojiFamily` (a plus, a T and a flipped T, each to its own range) and
  `forming` (one made-up candle at 06:00, 14:00 and 24:00). Guides: Pulin `tick`, Berwyn `tock`; no worried mood.
- **Delegated decisions** (category, role, answer, why): (1) **Practice tour pending:** the draft has no practice offer, so no Try it;
  workflow role. (2) **`forming` fixed, a draft correction:** the draft's caption said "a long body, then a plus, then a T". A day's
  high never falls and its low never rises, so a candle cannot turn from a plus into a T. The drawing shows a long red body at 06:00, a
  longer one with a low at 14:00, and a T at 24:00 (the price climbs back to the open), which every real day can do; UX role. (3) The
  pick's tile icons reuse the existing set (`link`, `repeat`, `moon`, `eye`, `image`) rather than add five new icons; UX role. (4)
  Answer positions as in the draft (card 5 third, card 8 first, Your call second); the pick's right tiles are 1 and 4; workflow role.
  (5) No cap violations (checked by the lessons test); card 10 keeps the Heikin Ashi sentence. (6) Lesson 35's draft baseline must read
  49.3%, matching Lessons 34 and 36 (a note for its build). (7) No commit, push or PR from this build; workflow role.
- **Ids:** `lesson-doji-pause` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and `LESSON_FIRST_STEP`,
  and the SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`. No migration. The int test's id list and the learn test's old-step list carry it.
- **Percent:** a new chapter with four locked stops lowers the map's percent for everyone who had finished what was there.
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-21 — Chapter 9 second fact check and review applied (Lessons 29 to 32)

Notes 142 (second fact check, six string edits) and 143 (review) applied to the built, unreleased lessons. No screen moved, so the
screen counts and `stepBase` are unchanged. Changed facts and wording:

- **Lesson 29:** card 7 says the price is "still 80.40" a week later; card 11 drops the 124.96 high ("closed at 121.99, the top of the
  climb") and its fall sum is now 121.99 − 68.87 = 53.12, 0.4354, 43.5 (no minus signs); card 6 "software upgrade", card 9 "Solana
  (SOL)"; card 3 gives "tendency" in plain words; card 13 "a shape is a reason to look, never a reason to trade"; card 17 drops the
  Indicators button and narrows to the stop (Lesson 32); quiz 12 option D is now "A climb this long is due to fall"; the peek and the
  recap now carry idea 3 (people feel alike). The "highest price" remark in the Lesson 29 entry above no longer applies.
- **Lesson 30:** analogy "buyers and sellers change their minds"; card 8 says the close sits near the top (91%) and names 23 January;
  card 9 gives the 61,000.00 high (14:00 UTC hour); card 10's answer says what 65% means; card 12 drops the time-frame sentence and
  calls UTC "the world clock"; card 14 reads "From 1 January to 20 December 2026 ... 353 of 353 ... Chainlink", no "hole"; peek item 4
  reworded; Why 11 says the share is a fairer comparison.
- **Lesson 31:** "swing point" is the turn (the Lesson 26 move sentence is gone from card 1); card 10 says level means the tops return to
  one zone, lower means a top stops short, neither has an exact size; card 13 reworded ("just under", "known on 20 May"); hindsight is
  Lesson 15 (also in Lesson 32); "known" replaces "confirmed" and "became"; card 15 says "view" not "clock" (quiz 16 likewise); Your
  call options B and A reworded. Answers unchanged.
- **Lesson 32:** the sign card now reads "bounces stayed under the first, 72,268.80 (then 70,973.40, 68,705.80, 70,000.90)", drops
  90,611.10 and the higher low; its chart marker is "First top 72,268.80" (8 February) instead of 28 January. Card 5 says a trend line
  and a swing low are two rules; trend-line card adds "in a fall, join two swing highs"; stop card says "open Exits on the buy form,
  switch on stop loss and fill in Stop loss, price" and drops the Lesson 21 fill sentence; "dipped" for "wicked", the per-day slope
  and the 69.40 and 420.70 figures are gone from the Whys; "price jump", "a coin on the move"; step 1 is "Zoe's first check"; recap
  point 3 adds the size rule. Answers unchanged. The checkpoint is unchanged.
- **Not done (owner's pick or needs a screen move):** splits of Lesson 30 card 12 and Lesson 31 card 13, the Lesson 31 match/teach swap,
  the time-frame word (X.1, Lesson 32 keeps "clock"), rounding prices, practice tours.

### 2026-12-21 — Chapter 10's checkpoint "Checkpoint: candle patterns"

`checkpoint-ch10`: ten multiple-choice questions across Lessons 33 to 36 (3, 3, 2 and 2), pass at eight, question-set **version 1**, no
context blocks, four options each, no right-answer position over three (0 x2, 1 x3, 2 x2, 3 x3). Text from note 141 (fact checked by the
technical-writer role), used as written; built in the shape of chapter 9's checkpoint. No question has a chart: every number is made up.

- **Questions** (`learn/checkpoints.ts`): a 50.00 to 50.10 day in a 4.00 range (a doji), what a tiny body in a big range says, when a
  1-hour candle's shape is final (14:00 UTC) (33); which description fits a hammer, a shooting star after five rises (body 1.60 in a
  10.10 range, upper wick 8.40), which next close meets the strict rule for a hammer (above its high, 41.00) (34); which close makes a
  bullish engulfing when the red open is 70 (71), the size from a $20 loss and a 5% stop (20 ÷ 0.05 = $400) (35); how many times its
  usual a 6,000 day is against 10,000 over five days (3), what a red volume bar tells (the candle closed below its open, nothing more)
  (36). Sums rechecked by script in the note.
- **Checked against the built lessons** (as the note asked): Lesson 33 gives the doji as open and close equal or very close and a 1-hour
  candle closing every hour (Lesson 26); Lesson 34 gives the hammer and shooting star by the two-times wick rule and the strict rule "a
  close above its high"; Lesson 35 gives the Bybit open-at-previous-close rule, the cover as a close past the old open, and the size from
  the stop distance (Lesson 17); Lesson 36 gives relative volume as a day over the average of the five days before, and the bar's colour as
  the candle's, red when below its open. The built lessons' wording held, so the note's text needed no change except Question 8's stem,
  which now says "how many dollars of coin" so the options read as dollars. The baseline in the lessons reads 49.3% throughout.
- **Ids:** `checkpoint-ch10` in the client's `CHECKPOINT_IDS`, the map, the landing walk, the server's `LEARN_ITEM_IDS`,
  `LEARN_CHECKPOINT_IDS` and `CHECKPOINT_VERSION`, and the SDK's `LEARN_ITEM_IDS` and `CHECKPOINT_VERSIONS`. No migration.
- **The map and the pages:** the checkpoint closes chapter 10 and no stop is "coming soon" on the whole path; the walk's tenth card reads
  "Chapter 10 · 5 of 5 done" and is ticked (all ten cards carry the check). Passing it opens no chapter (none is written after it), so
  its result says "More chapters are on the way". The FAQ says "Each chapter ends with a checkpoint" again ("The first nine chapters"
  is gone); the lesson count stays "Thirty-six lessons in ten chapters".
- **Delegated decisions:** (1) Q8's stem wording as above; kept the answers' positions. (2) The test that no question repeats a lesson quiz
  passes. (3) Version 1, as the other chapters. (4) No commit, push or PR from this build; workflow role.
- **Percent:** the map's percent moves down by a point for everyone who had finished what was there (the checkpoint is a new counted
  stop; chapter 10 had it as a locked title before, which does not count).
- **Rollback:** the web app alone may be rolled back. The API alone may not: an older API refuses the new checkpoint's pass (400),
  which the app keeps on the device and sends again once the API is back.

### 2026-12-21 — Chapter 11 opens with Lesson 37 "Where price keeps turning back"

First stop of chapter 11, "Floors and ceilings" (outline notes 146, fact-checked text note 156, built from that text). Owns `support` and
`resistance`: a level is a price where it has turned before, a tendency and not a promise. Lesson 31 keeps swing points, "sideways" and
"a close under the last swing low"; Lessons 12, 13, 21, 32 and 7 are called back as "from Lesson N".

- **Lesson:** `lesson-floors-ceilings`, 10 min, 14 cards plus the Your call, the summary and the close (17 screens), step base 60; first
  step 61. Hook (Zoe, real July 2025 candles, no marks); the sneak peek; a ceiling (`resistance`; three swing highs); a floor (`support`;
  three swing lows, one clause that it is not Lesson 7's fake "wallet support"); **multiple choice** (which marked candle is a swing high
  at the ceiling: second, B); the room analogy (Berwyn in glasses); why price turns in one place (orders wait there: Lessons 13, 12, 21;
  "not about crypto"); **Match boxes** (four pairs); finding one (Horizontal Line tool, "on a computer"); **Do the math** (how much room,
  3 steps); **Pick three of six**; a floor can give way (1 Aug 2025); **multiple choice** (what did that close tell you: third);
  **drag and drop** (five steps); **Your call** (a friend says it always holds: a small buy with a stop under the floor, second); summary
  ("Next up: Lesson 38") and close with the note sheet. No "Try it" screen; the questions sit in cards, so `checks` stays empty.
- **Real charts** (`ChartScene`, Bybit spot BTCUSDT daily candles, UTC, refetched and recomputed 2026-12-21 with the two-each-side swing
  rule; script in the scratchpad, not tracked): `BTC_RANGE_2025` (end 31 Jul 2025, 24 bars) with marker variants, and `BTC_FLIP_2025`
  (end 1 Aug, 25 bars; markers 25 Jul 114,711.90 and 1 Aug 113,296.40). Figures: swing highs 17, 22, 28 Jul 120,957.70, 120,236.80,
  119,800.00 (spread 0.97%); swing lows 15, 22, 25 Jul 115,735.50, 116,100.10, 114,711.90 (1.21%); no July close at or above 120,000
  (highest 119,950.50, 22 Jul); 14 Jul high 123,260.20, close 119,844.50; the room 120,957.70 − 114,711.90 = 6,245.80, 0.0544, 5.44%;
  the 1 Aug close is 1,415.50 (1.23%) under the floor's low. No cause is given for the fall. Both fall back to `floorCeiling` (a bounce
  between two lines: sideways, never a rise). The ceiling and floor are carried by markers on the swing points: **no `levels` field was
  added to `ChartScene`** (Lesson 37 needs none). Lesson 38 needs flat lines: build `levels?: { price: number; label: string }[]`
  (horizontal prices, at most 6, a generalisation of `planLine`; chapter 15's note 194 names the same field).
- **Concepts:** `resistance` and `support`, new, free. Reused (not marked as new): `swing-high`, `swing-low`, `sideways`, `limit-order`,
  `order-book`, `stop-order` (the last in plain text).
- **Chapter 11:** a new chapter, title "Floors and ceilings" (the outline's), the green band (the tones cycle after chapter 10's purple, as
  chapter 8's green followed chapter 7's purple). Lesson 37 is open; "A level is a band, not a line", "Through the level, or back again?",
  "A plan built on a level" and "Checkpoint: floors and ceilings" show as locked "coming soon" titles. Chapter 10's checkpoint now opens
  it (its pass screen reads "the next chapter is open"). The walk gets an eleventh row ("Chapter 11 · 1 of 5 done", no check; it runs left
  to right, so the dots sit right of its last stop). The FAQ says "Thirty-seven lessons in eleven chapters" and "The first ten chapters
  each end with a checkpoint" (chapter 11's is a coming-soon stop, as chapter 9's was while it was built).
- **Pictures** (the UX role's decisions, in place of the owner's visual Q&A): three flat drawings, 320 x 160, guide corner free, our
  tokens only, white, muted and amber (no green or red: neither is a candle or a profit), every caption short enough for its frame:
  `peekFloors` (Floors/ceilings, Why it/forms, Find it/on chart, Levels/can break), `floorCeiling` (a made-up price bouncing between a
  dashed floor and a dashed ceiling, three bounce marks on each; card 6 and both scenes' fallback) and `memoryOrders` (a price turning at a
  dashed ceiling, order tags stacked at the line and just above it, a thought bubble of that price; card 7). Guides: Pulin `tick`,
  Berwyn `tock`; analogy by Berwyn; no worried mood.
- **Delegated decisions** (category, role, answer, why): (1) **Practice tour pending:** `mark-levels` (the draft's card 18, "Try it on
  the chart", a flat line with the Horizontal Line tool) is left out until the tour exists; workflow role. (2) The `stage` reads
  "Floors and ceilings", the chapter's title, as chapters 10's lessons do (the draft's "Reading the chart" is chapter 9's). (3) The pick's
  tile icons come from the icons the quiz can draw (`repeat`, `pin`, `eye`; wrong: `calendar`, `vote`, `people`): the draft's arrows,
  target, mountains, hourglass, heart and chat do not exist there. (4) The landing FAQ names the first ten chapters for the checkpoint
  sentence, and its test pins that. (5) Callbacks checked against the built text: Lesson 31 (swing highs and lows by two candles each side,
  sure two days later, sideways as level highs and lows, a close under the last swing low is a break), Lesson 32 (the stop just under the
  last swing low, a little room), Lesson 21 (a stop order), Lessons 12 and 13 (order book, limit orders), Lesson 7 (the fake "wallet
  support" message). Hindsight is not used here. (6) No cap violations (checked by the lessons test). (7) No commit, push or PR from this
  build; workflow role.
- **Ids:** `lesson-floors-ceilings` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and
  `LESSON_FIRST_STEP`, and the SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`. No migration.
- **Percent:** a new built stop lowers the map's percent for everyone who had finished what was there.
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-21 — Lesson 38 "A level is a band, not a line" (chapter 11)

Second stop of chapter 11 (outline notes 146, fact-checked text note 157, built from that text). Owns `price-zone`, `role-flip` and
`round-number`. Lesson 37 is called back for the touch, `resistance`/`support`, the 14 July wick and "one touch is too early to call";
Lesson 30 for the wick, Lesson 32 for "a wick under a line was no break; a close was" and the stop just beyond a swing point, Lesson 15
for hindsight (plain words, not a link).

- **Lesson:** `lesson-level-bands`, 10 min, 13 cards plus the Your call, the summary and the close (16 screens), step base 60; first step 61.
  Hook (Zoe's thin line at 120,000); the sneak peek; a band (`price-zone`); **Do the math** (band width, 3 steps, about 1%); **multiple
  choice** (which zone holds all three: third); wicks cross, closes decide; one striking round-number case (`round-number`); **our count**
  of round numbers (525 swing points: 12.2% and 9.9% against 10.0% luck); **multiple choice** (second); a floor becomes a ceiling
  (`role-flip`, analogy by Pulin); **Match boxes** (four pairs); **drag and drop** (five steps); **our count** of holds (92 tests, 53% and
  37% against 52% and 44% at spots 3% away); **Your call** (it must bounce at exactly 60.00: first); summary ("Next up: Lesson 39") and
  close. No "Try it": **practice tour pending** (`mark-a-zone`, the draft's card 17, Rectangle tool), omitted until it exists. `checks` empty.
- **Flat levels:** `ChartScene` gets `levels?: { price: number; label: string }[]` (at most 6 dashed horizontal lines with a label each,
  a generalisation of `planLine`, which stays). Chapter 15's note 194 names the same field. Two levels make a band. Tested in
  `LessonChart.test.tsx` (each line drawn, the cap of six).
- **Real charts** (Bybit spot BTCUSDT daily, UTC, refetched 2026-12-21 and every figure recomputed; counts from the fact check's scripts
  the same day): `BTC_HAIR_2025` and `BTC_BAND_2025` (the Lesson 37 scene with `planLine` 120,000 / `levels` 120,957.70 and 119,800.00),
  `BTC_WICK_2025` (14 July wick 123,260.20, 1.90% over the band's top, close 119,844.50), `BTC_60K_2026` (28 May to 2 Jul 2026, 36 bars,
  `planLine` 60,000; the 6 Feb low is exactly 60,000.00; five of seven closes 25 Jun to 1 Jul within 0.5%) and `BTC_FLIP_FULL_2025`
  (8 Jul to 8 Aug 2025, 32 bars, zone 114,711.90 to 116,100.10; 1 Aug close 113,296.40; highs 4, 5, 6 Aug 115,715.10, 115,125.30,
  115,708.70, all under 116,100.10; 7 Aug close 117,456.70). Lesson 37's own `BTC_FLIP_2025` (to 1 Aug) is unchanged. Fallbacks match the
  shape: `levelBand` (flat highs), `roundNumber` (a fall that hovers at a line), `flipZone` (fall under, climb back, rise over).
  No cause is named for any move. The 60,000 case is said to be picked because it looked striking.
- **Pictures** (the UX role's decisions): six flat drawings, 320 x 160, guide corner free, tokens only, white, muted and amber, no green or
  red outside a candle's own colour: `peekZones`, `levelBand`, `roundNumber`, `flipZone`, and two count pictures with their own ids,
  `countBarsRound` (two bars against a dashed 10.0% line) and `countBarsHold` (two pairs, no dashed line: each real bar beside its own
  baseline bar). Guides: Pulin `tick`, Berwyn `tock`; no worried mood.
- **Chapter 11:** Lessons 37 and 38 are open; "Through the level, or back again?", "A plan built on a level" and "Checkpoint: floors and
  ceilings" show as locked titles. The walk's card reads "Chapter 11 · 2 of 5 done"; the FAQ says "Thirty-eight lessons in eleven chapters".
- **Delegated decisions:** (1) the draft's `check` marking is not used (no lesson sets it; `checks` stays empty, as Lesson 37). (2) Card 6
  says "In Lesson 32 a wick under a line was no break; a close was", because the built Lesson 32 does not say "many traders wait for a
  close". (3) The marker labels after the first on the 60,000 chart are empty so five labels do not collide. (4) `stage` reads "Floors and
  ceilings", as Lesson 37. (5) `canDo` is empty and the summary's highlight carries it, as Lessons 33 to 37. (6) No commit, push or PR.
- **Ids:** `lesson-level-bands` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and `LESSON_FIRST_STEP`, and
  the SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`. No migration.
- **Percent:** a new built stop lowers the map's percent for everyone who had finished what was there.
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-21 — Lesson 39 "Through the level, or back again?" (chapter 11)

Third stop of chapter 11 (outline notes 146, fact-checked text note 158, built from that text). Owns `breakout` (a breakdown is named
in plain words), `false-breakout` and `retest`. Callbacks checked against the built text: Lesson 38 (the zone 119,800.00 to 120,957.70,
Zoe's line at 120,000, a close not a wick, hindsight in plain words), Lesson 32 (an act-on-a-sign-you-wrote-first rule; a stop just
beyond), Lesson 36 (relative volume against the five days before; a bar's colour copies its candle), Lessons 17, 19, 20, 21 (size from
the stop distance; thinner weekends; a forced-sell loop; a stop is a trigger) and Lesson 15 (hindsight).

- **Lesson:** `lesson-breakouts`, 11 min, 14 cards plus the Your call, the summary and the close (17 screens), step base 60; first step 61. Hook (12 Aug 2025 closes 120,146.40, 0.12% over Zoe's line); the sneak peek; what counts as a break (`breakout`); why a break can run
  (stops past a level; Osler 2003 on currency orders); **multiple choice** (SunCoin, made up: a close at 40.90, third); through the door
  and back (`false-breakout`, analogy by Berwyn); **Do the math** (4 steps: 2,361.30, 0.0195, 1.95%, -2,664.90); **Buy or sell** twice
  (13 August: Buy; 14 August: Sell, the chart frozen on each day and playing on after the answer); **our count** (95 breakouts, 45 false;
  25 of 40 under 1% beyond, 20 of 55 the rest; "we tried several cuts, so a gap this size can be luck"); the retest on Solana (`retest`); a loud
  candle is one input (`relative-volume`, from Lesson 36; 19 of 53 against 26 of 42 for the rest); **pick three** (signs of a believable break);
  **drag and drop** (five steps); **Your call** (a thin Sunday break and a friend who says buy everything: second); summary ("Next up: a
  plan built on a level (Lesson 40)") and close. No "Try it": **practice tour pending** (none in the draft). `checks` empty.
- **Real charts** (Bybit spot daily, UTC, refetched 2026-12-21; every figure recomputed): `BTC_FAKE_2025` (28 Jul to 12/14/22 Aug 2025,
  `planLine` 120,000 then 120,957.70; 13 Aug close 123,319.00, 14 Aug 118,292.80) and `SOL_RETEST_2026` (**31 Aug** to 21 Sep 2026, 22
  bars, `planLine` 107.37; 18 Sep close 112.74, 20 Sep low 107.42 close 111.17, 21 Sep 118.92). The Solana scene starts on 31 August, as
  Lesson 40 will share it: its high that day, 104.99, is under the ceiling's top, so no earlier high misleads (the draft's 1 Sep start
  would also have worked; 28 and 30 Aug would not). No `levels` field is used (one plan line a card); the field exists from Lesson 38.
  Fallbacks match each scene's shape: `closeAbove` (climb to a line), `breakBack` (through and back, for the frozen and the full BTC
  scenes), `breakRetest` (break, return, rise).
- **Pictures** (UX role's decisions, as chapter 11 so far): flat drawings, 320 x 160, tokens only, white, muted and amber: `peekBreakouts`,
  `stopsBeyond`, `closeAbove`, `breakBack`, `breakRetest`, `countBarsBreak` (two bars and a dashed line at all: 45 of 95 (47%); the bars carry
  the counts, not rounded percents) and `volumeBreaks` (new: the card's two volumes, 2.60x and 1.42x, against one dashed "usual: 1x"; Lesson
  36's `volumeVsAverage` said "both about 2x", which would not match the card's numbers). Guides: Pulin `tick`, Berwyn `tock`; no worried
  mood; the exit card is `frank`.
- **Chapter 11:** Lessons 37 to 39 are open; "A plan built on a level" and "Checkpoint: floors and ceilings" show as locked titles. The
  walk's card reads "Chapter 11 · 3 of 5 done"; the FAQ says "Thirty-nine lessons in eleven chapters".
- **Delegated decisions:** (1) peek order follows the teaching order (close, false, count, retest). (2) `canDo` is empty and the summary's
  highlight carries it, as Lessons 33 to 38. (3) The draft's `check` marking is not used. (4) A new `volumeBreaks` picture on the volume card
  instead of re-using `volumeVsAverage`. (5) The SOL 18 Sep 2026 break is not claimed to be inside the count (its cluster is 1.503% wide).
  (6) The p-values stay in note 158. (7) No commit, push or PR.
- **Ids:** `lesson-breakouts` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and `LESSON_FIRST_STEP`, and
  the SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`. No migration.
- **Percent:** a new built stop lowers the map's percent for everyone who had finished what was there.
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-21 — Lesson 40 "A plan built on a level" (chapter 11)

Fourth stop of chapter 11 (outline notes 146, fact-checked text note 159, built from that text). Adds **no new term**. Callbacks checked
against the built text: Lessons 13 (limit order), 15 (hindsight), 17 (size from the stop distance), 21 (the Exits section holds the stop on
Spot), 22 (take-profit, reward against risk), 28 (a plan is entry, stop, target and size), 31, 32 (a stop just beyond; the Trend Line tool in
the left toolbar), 37 (the floor gave way on 1 August), 38 (a flip, "for a while") and 39 (breakout, retest, small margins failed more
often).

- **Lesson:** `lesson-level-plan`, 11 min, 13 cards plus the Your call, the summary and the close (16 screens), step base 60; first step 61.
  Between the two zones (21 Jul 2025 closes 117,373.80); the sneak peek; two plans for one level (bounce or break, never both on the same
  coins); build the bounce plan (entry 116,000.00, stop 114,500.00, target 119,500.00, all read off the zones); **match boxes** (four
  pairs); **Do the math** (6 steps: reward against risk 2.33 at the floor, 0.67 in the middle); **multiple choice** (SunCoin, made up:
  enter at 40.00, third); the same plan on three real days (+3,500.00, +3,500.00, -1,500.00 a coin, before fees; the first two fills came
  before both zones could be drawn); a level that slopes (`trend-line` linked, analogy by Berwyn); **multiple choice** (what 107.37 is
  now: a floor for a while, first); **Buy or sell** (the Solana retest: Buy); two breaks, two endings (13 Dec 2022 and 8 Jan 2023, side by
  side, "one pair is not a test"); **drag and drop** (five steps); **Your call** (a 1 to 1 trade with an old ceiling just above: second);
  summary ("Next up: the checkpoint on floors and ceilings") and close. No "Try it": **practice tour pending**. `checks` empty.
- **Real charts** (Bybit spot daily, UTC, refetched 2026-12-21): `BTC_TWO_ZONES_2025` (8 to 31 Jul, four `levels`: the floor zone 114,711.90
  to 116,100.10 and the ceiling zone 119,800.00 to 120,957.70; marker 21 Jul), `BTC_PLAN_2025` (to 2 Aug, 26 bars, the same four levels,
  markers for the three fills and the stop), `SOL_BREAK_2026` and `SOL_RETEST_PLAN_2026` (**31 Aug** to 27 Sep 2026, 28 bars, `planLine`
  107.37, frozen on 18 and 20 Sep; the start day matches Lesson 39's scene) and `BTC_DEC_2022` (1 to 17 Dec 2022 with `beside` 18 Dec to 14
  Jan 2023, `planLine` on each; arrows only, as the half-width charts cut a price label). Fallbacks match each shape: `levelTrade` (two
  zones), `breakRetest` (Solana's break and return), `breakBack` and `closeAbove` (the two Bitcoin breaks). The plan's three dashed prices
  are in the text, not drawn: seven lines would be more than `levels` allows (six) and the scene already draws two zones.
- **Pictures:** flat drawings, 320 x 160, tokens only, white, muted and amber: `peekLevelPlan`, `levelTrade` (two zone bands, dashed in, stop
  and out lines, a faded "?") and `slopingFloor` (a rising band under a staircase of candles, the last closing under it); `rewardRisk` is
  reused from Lesson 22. No count picture: this lesson has no count. Guides: Pulin `tick`, Berwyn `tock`; no worried mood.
- **Chapter 11:** Lessons 37 to 40 are open; "Checkpoint: floors and ceilings" shows as a locked title. The walk's card reads "Chapter 11 · 4
  of 5 done"; the FAQ says "Forty lessons in eleven chapters".
- **Delegated decisions:** (1) the draft's "Reveal caption" has no field, so the next-day close sits in the Why. (2) `canDo` is empty and the summary's
  highlight carries it, as Lessons 33 to 39. (3) The draft's `check` marking is not used. (4) Step
  base 60 and first step 61, as every lesson. (5) Card 4 names the Exits section, as Lesson 21 teaches Spot's stop, rather than only the Stop
  loss field. (6) No commit, push or PR.
- **Ids:** `lesson-level-plan` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and `LESSON_FIRST_STEP`, and the
  SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`. No migration.
- **Percent:** a new built stop lowers the map's percent for everyone who had finished what was there.
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-21 — Chapter 11, second fact check and review applied (Lessons 37 to 40, `false-breakout` peek)

Notes 232 (fact check) and 233 (review) applied to the built text. No screen moved, none added or cut: every lesson keeps its screen count
(17, 16, 17, 16), so `stepBase`, the SDK step counts and the path's totals are unchanged. Every card stays at 80 words or fewer.

- **Facts changed (232):** (F1) 14 August's close, 118,292.80, is "back under the whole zone", and a false breakout is a close "back under the
  top" (for a floor, back over the bottom) within three days: Lesson 39 cards "Through the door, and back" and "We counted: breakouts", its
  recap, the `false-breakout` peek, the two `back inside` picture captions (`breakBack`, `countBarsBreak`), the Dec 2022 chart label and the
  Lesson 40 card "Two breaks, two endings" ("back under the top two days later"). The checkpoint's Tuesday question is unchanged (made-up
  numbers). (F2) "After a spike in late August" before Solana's September highs. (F3) the third fill "came on the day the second zone was
  confirmed". (F4) "7.0% above that day's close". (F5) Lesson 38: the floor "closed under on 1 August", not "broke". Nit N2 and N3 applied
  (the 17 July high is "the highest of the three"; "Chainlink", not "LINK").
- **Review (233) applied, text only:** (1) Lesson 37 says the 14 July high is a lone peak 3% above the others, left out; its "No day in
  July closed at 120,000 or more" sentence was cut for the cap. (2) Lesson 39: the stops above a ceiling are buys (a short seller's way out);
  "wake" is "trigger". (3) the stop-fires-on-a-touch fact now also sits on the 14 August plan line; the stop goes "just back inside" the zone.
  (4) volume: loud breaks 19 of 53 (36%) against all the rest 26 of 42 (62%), read like the size-of-close gap: a clue, one input (the 9 of 15
  and 17 of 27 split stays in the notes). (5) Lesson 38: the off-grid check (7% to 12%) moved into the round-number count card; "spots"
  became "ordinary prices"; the card ends on "a place to look and plan from", and a fifth recap point says levels held about as often as ordinary
  prices. (6, 7) Lesson 40: "for one whole Bitcoin. Three fills: not a test"; "A daily candle hides the order" cut; the two-breaks card ends
  "Neither ending could be read in advance"; weekday and Sunday dropped. (8) the break plan's stop and "start with the bounce plan" on card 3.
  (9) "splits" and "recipe" words simplified, percents given. (10) the stop for a buy at a floor is "just under its band". (12) Lesson 37's note
  box asks about a close under a floor. (14) order step "Count the new touches after your line is drawn". (15) "hair-line" is "thin line"
  everywhere; "poke" became "cross" or "go"; "tops out", "wake", "busy", "feels the pull" replaced. (17) "within 1%" and "Sell (close your
  coins)". (18) SunCoin's zone is 59.50 to 60.50. (19) the 6 February sentence dropped. (20) the recap's "and a ceiling a floor" cut. (21) "Use
  one plan for each sum you set aside". Card "Wicks poke, closes decide" is now "Wicks cross, closes decide".
- **Not done (owner's call):** findings 11 and 13 (cut the sloping-level card, the room card) and 16 (practice offers): a cut would drop a
  screen and the `slopingFloor` picture, which the owner has not asked for; 16 needs the owner's go.

### 2026-12-21 — Chapter 11's checkpoint "Checkpoint: floors and ceilings"

`checkpoint-ch11`: ten multiple-choice questions across Lessons 37 to 40 (2, 3, 3 and 2), pass at eight, question-set **version 1**, no
context blocks, four options each, no right-answer position over three (0 x2, 1 x3, 2 x2, 3 x3). Text from note 164 (fact checked by the
technical-writer role), used as written; built in the shape of chapter 10's checkpoint. No question has a chart: every number is made up.

- **Questions** (`learn/checkpoints.ts`): SunCoin's 30.00 as resistance, why price turns at the same place (37); a ceiling band from 40.00 to
  41.00 (2.5% of the lowest touch), a floor that flips to a ceiling after a week under, the fairest reply on a round number (38); a close back
  inside the zone the next day (a false breakout), the better sign a break may hold, a dip to 31.10 after a close at 33.00 (a retest) (39);
  reward over risk for 62.00, 59.00 and 71.00 (3 to 1), a plan with price at 25.50 between two zones (wait or skip) (40). Sums rechecked by
  script in the note.
- **Checked against the built lessons** (as the note asked): Lesson 37 gives resistance as a price where it has turned down before and the
  orders-bunch studies as a tendency not shown for crypto; Lesson 38 gives the zone as lowest to highest touch, the flip (a ceiling for three
  days in its one case), and round numbers about as often as luck gives; Lesson 39 gives a close beyond the zone as a break, a close back
  inside within three days as a false breakout, and the retest; Lesson 40 gives the stop just beyond the zone, the target just short of the
  other zone and the poor ratio in the middle. The built wording held, so the note's text needed no change except Question 10's why, which now
  says the stop at 25.00 "sits only 0.50 from the entry" (the note's "inside the normal moves" was not a claim the lesson makes). No
  question repeats a lesson quiz (the test passes).
- **Ids:** `checkpoint-ch11` in the client's `CHECKPOINT_IDS`, the map, the landing walk, the server's `LEARN_ITEM_IDS`,
  `LEARN_CHECKPOINT_IDS` and `CHECKPOINT_VERSION`, and the SDK's `LEARN_ITEM_IDS` and `CHECKPOINT_VERSIONS`. No migration.
- **The map and the pages:** the checkpoint closes chapter 11 and no stop is "coming soon" on the whole path; the walk's eleventh card reads
  "Chapter 11 · 5 of 5 done" and is ticked (all eleven cards carry the check). Passing it opens no chapter (none is written after it), so
  its result says "More chapters are on the way". The FAQ says "Each chapter ends with a checkpoint" again ("The first ten chapters" is
  gone); the lesson count stays "Forty lessons in eleven chapters".
- **Delegated decisions:** (1) Q10's why as above. (2) Version 1, as the other chapters. (3) No commit, push or PR from this build; workflow
  role.
- **Percent:** the map's percent moves down by a point for everyone who had finished what was there (the checkpoint is a new counted stop).
- **Rollback:** the web app alone may be rolled back. The API alone may not: an older API refuses the new checkpoint's pass (400), which the
  app keeps on the device and sends again once the API is back.

### 2026-12-21 — Chapter 12 opens with Lesson 41 "Dips in a climb, bounces in a fall"

First stop of chapter 12, "Dips, bounces and cycles" (outline notes 147, fact-checked text note 160, built from that text). Owns `pullback`
and `relief-rally`: the last swing point, not the size, tells a dip from a turn. The market cycle (the Wyckoff-style four
phases) is not taught here: it belongs to Lesson 42, hedged there, and nothing in this lesson names it.

- **Lesson:** `lesson-dip-bounce`, 10 min, 14 cards plus the Your call, the summary and the close (17 screens), step base 60; first step 61.
  Hook (Zoe, real November 2026 candles frozen on 25 November: "Is the fall over?"); the sneak peek; a dip inside a climb (`pullback`, Bitcoin
  November 2024); **Do the math** (how much the dip gave back, 4 steps, about 27%); **multiple choice** (dip or turn, SunCoin: third);
  a bounce inside a fall (`relief-rally`); the fence (Berwyn in glasses, one analogy); **multiple choice** (which one is the bounce: first);
  **Do the math** (how much of the fall came back, 4 steps, about 36%); what happened next (hindsight, Lesson 15); **Match boxes** (four
  pairs); **Pick three of six**; **multiple choice** (a guess before the count: second); our count (19 of 40); **Your call** (it bounced 17%:
  third); summary ("Next up: Lesson 42") and close with the note sheet. No "Try it" screen and no practice offer (no trade action is
  taught), so **practice tour pending** does not apply; `checks` stays empty.
- **Real charts** (Bybit spot BTCUSDT daily, UTC, to 20 December 2026; every figure recomputed by the fact check's scripts): `BTC_DIP_2024`
  (4 November to 10 December 2024, 37 bars; low 66,830.44, high 99,593.20, dip low 90,777.61, new high 104,285.37; the climb 32,762.76, the
  dip 8,815.59, 0.269) and `BTC_BOUNCE_2026` (28 October to 5 December 2026, 39 bars, frozen on 25 November on cards 1, 6, 9 and the Your
  call; 81,195.70 to 55,120.00 is 26,075.70, 32.1%; the bounce 9,473.00, 17.2%, 0.363 of the fall; 64,593.00 is 20.4% under the 4 November
  high). "What happened next" plays the same scene unfrozen: no close above 64,593.00, 3 December close 52,851.10 under 55,120.00. Markers
  sit on 4 Nov, 21 Nov and 23 Nov only (15 November's spike is not a swing high). Both fall back to `dipOrTurn`, a climb with a dip beside a
  fall with a bounce. No cause is named for any move; the fall is "so far".
- **Our count** (card 14): 40 events on Bitcoin, Solana and Chainlink daily closes (4, 18, 18), 19 closed under the low close again within 60
  days (48%), 9 passed the old peak, 12 neither; the recipe and the window's effect (30 days 30%, 60 days 48%, 90 days 55%) are in note 160.
  The card says "a clue, not a rule".
- **Concepts:** `pullback` and `relief-rally`, new, free. Reused (not new): `swing-high`, `swing-low`, `uptrend`, `downtrend`, `hindsight`.
- **Chapter 12:** a new chapter, title "Dips, bounces and cycles" (the outline's), the amber band (the tones cycle after chapter 11's green).
  Lesson 41 is open; "Four seasons of a market", "Which way do you lean?", "Three charts, one read" and "Checkpoint: dips, bounces and
  cycles" show as locked "coming soon" titles. Chapter 11's checkpoint now opens it (its pass screen reads "the next chapter is open"). The
  walk gets a twelfth row ("Chapter 12 · 1 of 5 done", no check; it runs right to left, so the dots sit left of its last stop). The FAQ says
  "Forty-one lessons in twelve chapters" and "The first eleven chapters each end with a checkpoint" (chapter 12's is a coming-soon stop).
- **Pictures** (the UX role's decisions): three flat drawings, 320 x 160, guide corner free, tokens only, white, muted and amber (no green or
  red), every caption inside its frame: `peekDips` (Dip/or turn, Bounce/in a fall, Last/swing, Not an/all clear), `dipOrTurn` (two panels,
  a dashed fence in each, an arrow "a close beyond"; card 7 and both scenes' fallback) and `countBarsBounce` (19, 9 and 12 of 40). Guides:
  Pulin `tick`, Berwyn `tock`; no worried mood.
- **Delegated decisions** (category, role, answer, why): (1) **Callbacks checked against the built text, and the draft corrected:** Lesson 32
  built defines confirmation as "a close above the last top that held price down", not "a higher low, then a close above" as the draft said,
  so the Your call option and its why drop "a higher low, then"; and the stop "where the idea has failed" is credited to Lesson 28 (where it
  is taught), not Lesson 17 (sizing from the stop). Lessons 30 (the 21 November wick), 31 (staircase, lower high as first sign, a close
  under the last swing low), 32 (a line over swing highs in a fall; a close, not a wick), 39 (retest) and 15 (hindsight) hold; content role.
  (2) The `stage` reads "Dips, bounces and cycles", the chapter's title (the draft's "Reading the chart" is chapter 9's). (3) The pick's tile
  icons come from the icons the quiz can draw (`road`, `pin`, `link`; wrong: `lightning`, `eye`, `people`), with the right ones spread
  between the wrong. (4) The landing FAQ names the first eleven chapters for the checkpoint sentence, and its test pins that. (5) The
  Wyckoff-style cycle is Lesson 42's and stays hedged there. (6) No commit, push or PR from this build; workflow role.
- **Ids:** `lesson-dip-bounce` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and `LESSON_FIRST_STEP`, and
  the SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`. No migration.
- **Percent:** a new built stop lowers the map's percent for everyone who had finished what was there.
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-21 — Lesson 42 "Four seasons of a market"

Second stop of chapter 12 (outline notes 147, fact-checked text note 161, built from that text). Owns `market-cycle`, `accumulation`, `markup`,
`distribution` and `markdown`: a four-part map (a base, a climb, a stall, a fall) that describes what price did and cannot promise what comes
next. The Wyckoff-style names stay hedged: `accumulation` and `distribution` guess at who buys or sells, which a chart cannot show, and the
cards say so; no "smart money" story, and "range" is never used for the sideways stretch (Lessons 19 and 24 own it).

- **Lesson:** `lesson-market-cycle`, 11 min, 14 cards plus the Your call, the summary and the close (17 screens), step base 60; first step 61.
  Hook (unmarked Bitcoin chart, "what would you call each part?"); the sneak peek; a map in four parts (`market-cycle`, `accumulation`); the
  seasons (Pulin in glasses, one analogy, says where it stops matching); **multiple choice** (what follows a base: third); leaving the base
  upward (`breakout`, `markup`); **Do the math** (how far it climbed, 3 steps, about 34%); a stall after a climb (`distribution`);
  **multiple choice** (SunCoin, a stall or only a pause: first); leaving the stall downward (`markdown`, hindsight, Lesson 15); **Match
  boxes** (four pairs); how busy was each part (volume, Lesson 36); not on a calendar; **Pick three of six**; **Your call** (a friend says
  "sell everything": second); summary ("Next up: Lesson 43") and close with the note sheet. No "Try it" screen and no practice offer (no
  trade action is taught), so **practice tour pending** does not apply; `checks` stays empty.
- **Real chart** (Bybit spot BTCUSDT daily, UTC, to 20 December 2026; the open 21 December candle left out; every figure recomputed 2026-12-21):
  one scene, `BTC_CYCLE_2026`, cut with `end` and `bars` (169 from 5 July; 79 to 21 September; 116 to 28 October). Base 5 July to 18 August,
  45 bars, 61,308.80 to 66,968.50, after a fall of 28.7% (10 May close 82,215.50 to 30 June close 58,631.00). First close above 66,968.50:
  19 August, 69,338.40. Climb 34 bars; 86,616.30 - 64,726.00 = 21,890.30, / 64,726.00 = 0.3382, 33.8%. Pullback 28 August to 2 September
  -6.4% (no close under the 28 August low 76,856.50). Stall 22 September to 28 October, 37 bars, top 87,401.90, floor 79,217.90 (swing lows
  of 8, 15 and 24 October within 1.48%). First close under it 29 October, 77,984.20; 20 December close 46,444.30, -40.4% from it, 53 bars so
  far. Median day 6,938 / 7,236 / 7,308 / 14,490 Bitcoin (1.98 times in coins, 1.44 in money). Fallback art `cycleLoop`, drawn for the
  base. No cause is named for any move; the fall is "so far".
- **Concepts:** `market-cycle`, `accumulation`, `markup`, `distribution` and `markdown`, new, free. Reused (not new): `breakout`, `hindsight`.
- **Chapter 12:** Lesson 42 is open after Lesson 41; "Which way do you lean?", "Three charts, one read" and "Checkpoint: dips, bounces and
  cycles" stay locked "coming soon" titles. The walk's twelfth row reads "Chapter 12 · 2 of 5 done" (no tick). The FAQ says "Forty-two
  lessons in twelve chapters".
- **Pictures** (the UX role's decisions): five flat drawings, 320 x 160, guide corner free, tokens only, white, muted and amber (no green or
  red), every caption inside its frame: `peekCycle` (Four/phases, Base/and climb, Stall/and fall, Labels/come late), `cycleLoop` (four
  parts in a loop, the base lit, with the real base figures), `seasons` (winter to base, spring to climb, summer to stall, autumn to fall,
  each with a small line of its shape), `phaseBars` (the four medians, drawn from the real numbers; the app draws no volume bars) and
  `cycleLengths` (45, 34, 37 and "53 so far" days). Guides: Pulin `tick`, Berwyn `tock`; no worried mood.
- **Delegated decisions** (category, role, answer, why): (1) **Callbacks checked against the built text, and the draft corrected:** the
  draft credited the stop-loss to Lesson 17, which is sizing; the stop under the floor is credited to Lesson 28 (as Lesson 41 does).
  Lessons 29 (a map describes, cannot promise), 31 (sideways, staircase, swing highs), 36 (volume, one exchange), 37 (floor), 39 (breakout and
  breakdown, a close beyond), 41 (pullback) and 15 (hindsight) hold; content role. (2) The close uses the recap, as chapters 9 to 12's
  lessons do, so the draft's `canDo` list is not shown (`canDo` stays empty); content role. (3) The `stage` reads "Dips, bounces and
  cycles", the chapter's title. (4) The seasons card's analogy says "autumn", never "fall", so "the fall" always means the market part.
  (5) No commit, push or PR from this build; workflow role.
- **Ids:** `lesson-market-cycle` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and `LESSON_FIRST_STEP`, and
  the SDK's `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`. No migration.
- **Percent:** a new built stop lowers the map's percent for everyone who had finished what was there.
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-21 — Lesson 43 "Which way do you lean?"

Third stop of chapter 12 (outline notes 147, fact-checked text note 162, built from that text). Owns `bias`: the way you lean while the swing
points say so (up, down or neutral) with one flip price, a way of looking and not a forecast. The neutral-first rule is ours and the cards say
"traders use other rules": in a climb, a first close under the last swing low turns the lean neutral, not down (down needs Lesson 31's lower
high and lower low); in a fall, a first close above the last lower high turns it neutral, not up.

- **Lesson:** `lesson-lean`, 11 min, 15 cards plus the Your call, the summary and the close (17 screens), step base 60; first step 61. Hook
  (Bitcoin frozen on 1 October 2024, "up" or "down?"; a text card, not a chat); the sneak peek; a lean, not a forecast (`bias`); a bend in the
  road (Berwyn in glasses, one analogy, says where it stops matching); **multiple choice** (SunCoin highs 50, 52, 54 and lows 44, 46, 48:
  second); three leans and the step between; a false alarm (1 October 2024); **multiple choice** (a close at 47.50: third); a real one
  (16 November 2021, hindsight, Lesson 15); **Do the math** (how far under, 6 steps, 3.53% and 2.97%); **multiple choice** (same rule, two
  endings: first); we counted; a downtrend line; **Draw a line** (straight, the two highs); **Pick three of six** (what changes a lean); **Your
  call** (a close under the flip price, a friend says "sell it all and short it": second); summary ("Next up: Lesson 44") and close with the
  note sheet. No "Try it" screen and no practice offer: the draft's on-chart Try it needs the tour `draw-trend-line`, which does not exist, so it
  is left out (**practice tour pending**, shared with Lesson 32). `checks` stays empty.
- **Real charts** (Bybit spot BTCUSDT daily, UTC, to 20 December 2026; the open 21 December candle left out; every figure recomputed
  2026-12-21 from the fetched candles): `BTC_FALSE_2024` (5 September to 25 October 2024, 51 bars; frozen on 1 October, 27 bars, with the plan
  line at 62,676.36): close 60,812.41, 1,863.95 under the 26 September swing low, 0.0297, 2.97%, volume 1.69 times its five days before; first
  close back over the low 6 October (62,824.80); lower low 3 October (59,861.28), lower high 7 October (64,470.19), a down pair by 9 October;
  15 October close 67,071.48 over the old high 66,586.26. `BTC_REAL_2021` (1 November to 31 December 2021, 61 bars, plan line 62,304.06): close
  60,104.47 on 16 November, 2,199.59 under, 0.0353, 3.53%, volume 2.80 times; lower high 15 November 66,293.41, lower low 19 November 55,637.60;
  no close over 62,304.06 until 28 February 2024 (62,424.12). `BTC_DOWNLINE_2026` (28 September to 4 November 2026, 38 bars, no marks, for
  the draw card): highs 5 October 86,996.90 and 21 October 84,906.10, 2,090.80 over 16 days, 130.675 a day; 2 October high 0.15% and 12 October
  2.0% under the line; no high on or over it from 22 October to 20 December. The draw card is `straight: 'high'` and graded between the two highs
  (tolerance 2.5 candles by 18% of the chart's height; the keyboard way places the ends on the days' highs, since the lows sit 17.5% and 19.7% of the chart's price range under them). Fallback art `swings`
  for the two climbs and `downLine` for the line. No cause is named for any move.
- **Count** (our rule, a small overlapping sample, said so on the card; recipe fixed in the note): BTC, SOL and LINK daily closes to 20 December
  2026; state = the last three swing highs and lows each rising; event = the first close under the last swing low, at least 15 bars after the
  coin's last event; outcome = the first close 5% over or under that close within 30 days. Re-run 2026-12-21: **32 events, 14 up first, 18
  down first, 0 neither**; with the last two highs and lows, **73: 37 up, 35 down, 1 neither**. Close to half and half.
- **Concepts:** `bias`, new, free. Reused (not new): `hindsight` (linked, Lesson 15) and, as plain "from Lesson N" callbacks, Lessons 28, 31, 32,
  36, 37, 39 and 40, each checked against the built text (Lesson 28's "which price proves me wrong", Lesson 32's 0.44% thin break, Lesson 36's
  "five days before", Lesson 39's false breakout).
- **Chapter 12:** Lesson 43 is open after Lesson 42; "Three charts, one read" and "Checkpoint: dips, bounces and cycles" stay locked
  "coming soon" titles. The walk's twelfth row reads "Chapter 12 · 3 of 5 done" (no tick). The FAQ says "Forty-three lessons in twelve
  chapters".
- **Pictures** (the UX role's decisions): five flat drawings, 320 x 160, guide corner free, tokens only, white, muted and amber (no green or red),
  every caption inside its frame: `peekLean` (Your/lean, Set by/swings, Flip/price, A line/helps), `leanBend` (a road with one bend, a figure
  leaning into it, a dotted "flip price" mark where it straightens; used on two cards), `flipSteps` (Up, Neutral and Down with what moves the
  lean between them), `downLine` (a falling zigzag with a dashed line over two tops and a third top just under it) and `countBarsLean` (14 and
  18 of 32, the thin pair 37 and 35 of 73). Guides: Pulin `tick`, Berwyn `tock`; no worried mood.
- **Delegated decisions** (category, role, answer, why): (1) The count picture is its own id, `countBarsLean`, as Lessons 34 to 41 each have one,
  not the draft's reuse of `countBars` (its caption belongs to hammers); UX role. (2) The draw card's on-chart answer comes from the quiz's own
  model line, so the scene carries no `trendLine` (it would show the answer first); content role. (3) The close uses the recap, as chapters 9 to
  12's lessons do, so the draft's `canDo` list is not shown; content role. (4) Hindsight is linked once, on the real-break card; the quiz
  and draw Whys say it as plain text; content role. (5) No commit, push or PR from this build; workflow role.
- **Ids:** `lesson-lean` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and `LESSON_FIRST_STEP`, and the SDK's
  `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`. No migration.
- **Percent:** a new built stop lowers the map's percent for everyone who had finished what was there.
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-21 — Lesson 44 "Three charts, one read"

Fourth stop of chapter 12 (outline notes 147, fact-checked text note 163, built from that text). A practice lesson: it owns only the extended
read, Lesson 32's five steps plus the three questions the chapter added (which part is it in, dip or turn, what is my lean; the flip price stays
Lesson 32's step 4 and Lesson 28's). No new term and no new rule. Each of three real cases is a frozen chart, one question and a hindsight
reveal; no cause is named for any move.

- **Lesson:** `lesson-three-charts`, 10 min, 13 cards plus the Your call, the summary and the close (16 screens), step base 60; first step 61.
  Hook (three charts, no labels; a text card); the sneak peek; case 1 (LINK frozen on 19 November 2026) and **multiple choice** (name the part:
  fourth, "A fall"); the reveal with **Do the math** (49%); case 2 (SOL frozen on 2 October 2025) with **Do the math** (23%) and **multiple
  choice** (bounce or turn: second); the reveal with **Do the math** (34%); **Your call** (the evening of 2 October, two friends texting
  "Load up!" and "Short it now!": third, neutral with the plan first); case 3 (LINK frozen on 31 July 2026) and **multiple choice** (what does your
  lean say: first, neutral); the reveal with **Do the math** (54%); the read, three questions longer; **Pick three of six** (the questions this
  chapter added); summary ("Next up: the chapter checkpoint") and close with the note sheet. No "Try it" screen and no practice offer: no trade
  action is taught, so none is owed. `checks` stays empty. The Your call comes after the second reveal (`momentAfter` 7), so its chart is
  frozen again on 2 October: the learner has seen what came next on card 8, and the context says so ("Go back to the evening of 2 October").
- **Real charts** (Bybit spot daily candles, UTC days, to 20 December 2026; the open 21 December candle left out; every figure recomputed
  2026-12-21 from the fetched candles, and the swing points checked with Lesson 31's five-candle rule): `LINK_FALL_2026` (LINKUSDT, 21 September
  to 5 December 2026, 76 bars; frozen on 19 November): swing highs 15.77 (29 September), 13.51, 12.81, 12.01, 11.80, 9.41 (17 November), lows
  13.20 down to 8.58 (14 November) with one higher low, 10.50 on 5 November (over 10.27); 21 November low 7.97, 15.77 - 7.97 = 7.80, 0.4946,
  about 49%; 5 December low 6.87. `SOL_BOUNCE_2025` (SOLUSDT, 1 September to 21 November 2025, 82 bars, started on 1 September so the staircase
  before the top is on screen; frozen on 2 October; plan line 253.49 "Top of the climb"): swing low 230.15 (15 September), top 253.49 (18
  September), close 220.38 on 22 September (under 230.15), low 190.83 (26 September), 2 October high 235.00 and close 234.74 (18.75 under the
  top); 235.00 - 190.83 = 44.17, 0.2315, 23%. After: 6 October high 237.81 and close 232.39 (Lesson 18's figure), 10 October low 157.00 (a wick;
  the day closed 187.87; 80.81, 0.3398, 34%), 21 November low 121.63; no close above 253.49 from 3 October 2025 to 20 December 2026 (highest close
  232.82; the card says so, and the sentence goes if that stops being true). `LINK_FALSE_2026` (LINKUSDT, 1 July to 31 August 2026, 62 bars; frozen
  on 31 July; plan line 8.265 "Swing low, 25 Jul"): lows 7.795, 8.007, 8.265, highs 8.630, 8.758, 8.914; 31 July close 8.173, 0.092 (1.11%)
  under 8.265, relative volume 0.97 (0.969, Lesson 36's definition). After: lower high 30 July 8.531, lower low 1 August 7.89 (the down pair by 3
  August), 22 August high 12.61; 12.61 - 8.17 = 4.44, 0.5435, 54%. Fallback art, each matching its scene's shape: `downLine` (a fall),
  `dipOrTurn` (a bounce under a fence), `zigzag` (rising highs and lows). Markers after a frozen day stay hidden until the reveal.
- **Concepts:** none new. Reused: `hindsight` (linked once, on case 1's reveal, Lesson 15) and `relative-volume` (linked once, on case 3, Lesson
  36); everything else is a plain "from Lesson N" callback (swing points 31, the sign and the five steps 32, the dip and the last swing point
  41, the four parts 42, the lean 43), each checked against the built text. `false-breakout` is not named (case 3 closed back over its low on 2
  August and under it again on 3 August: not Lesson 39's clean case).
- **Wording:** the draft's "phase" reads "part" in learner text, as the built Lesson 42 says "part" (its peek picture says "phases"; left as
  it is, an art-only word); the draft's tile "Which candle is the greenest?" is "What colour is the last candle?" (note 163).
- **Chapter 12:** Lesson 44 is open after Lesson 43; only "Checkpoint: dips, bounces and cycles" stays a locked "coming soon" title. The walk's
  twelfth row reads "Chapter 12 · 4 of 5 done" (no tick). The FAQ says "Forty-four lessons in twelve chapters" and adds the lesson to its list.
- **Pictures** (the UX role's decisions): two flat drawings, 320 x 160, guide corner free, tokens only, white, muted and amber (no green or red),
  every caption inside its frame: `peekFullRead` (Three/charts, Name/the part, Dip or/turn, Your/lean) and `addedThree` (three small charts, a
  falling staircase, a bounce under a flat dashed line and a small dip above a dashed floor, each with its question under it in two short lines:
  Which part? / Dip or turn? / My lean?; used on cards 1 and 13; caption "the same read, three times"). Open item: the question tags on card 1
  hint at the three questions (note 163 offers "?" tags for card 1 only); kept, since the card's text never announces them. Guides: Pulin `tick`,
  Berwyn `tock`; no worried mood.
- **Delegated decisions** (category, role, answer, why): (1) The Your call stays after the second reveal (the draft's proposed swap of cards 8 and
  9 was declined in note 163); content role. (2) The close uses the recap, as chapters 9 to 12's lessons do, so the draft's `canDo` is not shown;
  content role. (3) Four Do the math cards (note 163 keeps them: three steps each, one operation each); content role. (4) No commit, push or PR
  from this build; workflow role.
- **Ids:** `lesson-three-charts` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and `LESSON_FIRST_STEP`, and the SDK's
  `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`. No migration.
- **Percent:** a new built stop lowers the map's percent for everyone who had finished what was there.
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-21 — Chapter 12's checkpoint "Checkpoint: dips, bounces and cycles"

`checkpoint-ch12`: ten multiple-choice questions across Lessons 41 to 44 (3, 2, 3 and 2), pass at eight, question-set **version 1**, no
context blocks, four options each, no right-answer position over three (0 x3, 1 x2, 2 x2, 3 x3). Text from note 165 (fact checked by the
technical-writer role), built in the shape of chapter 11's checkpoint. No question has a chart: every number is made up.

- **Questions** (`learn/checkpoints.ts`): a dip above the last swing low (a pullback), a 15% bounce under the last lower high, the share of a
  climb a dip gave back (30%) (41); what a first close above a base's top starts, a sideways stretch after a climb (stall or pause) (42); the
  lean on falling swing points, the lean after a first close under the last swing low (neutral), 80.00 against 78.40 (2%) (43); one of the three
  questions Lesson 44 adds, a false alarm after a first close under a low (44). Sums rechecked by script in the note.
- **Checked against the built lessons** (as the note asked): Lesson 41 gives the pullback, the relief rally decided by the last swing point and
  the 19 of 40 count; Lesson 42 gives a climb starting at the first close above the base's top, "the usual order, not a promise", and a stall or
  a pause until it breaks; Lesson 43 gives the neutral step, the flip price and "close to half and half"; Lesson 44 adds three questions to the read.
  One correction: the note's "phase" is the built lessons' "part" (Lesson 42), so Question 9's right option reads "Which part of the cycle is it
  in?" and its why says "the part". Question 10's right option is trimmed to "A rule can give a false alarm, so the lean goes neutral first" (the
  note's own suggestion, so it is no longer the only long option). Question 2's why now says "about half of the big bounces fell again" (the count).
  No question repeats a lesson quiz (the test passes).
- **Ids:** `checkpoint-ch12` in the client's `CHECKPOINT_IDS`, the map, the landing walk, the server's `LEARN_ITEM_IDS`,
  `LEARN_CHECKPOINT_IDS` and `CHECKPOINT_VERSION`, and the SDK's `LEARN_ITEM_IDS` and `CHECKPOINT_VERSIONS`. No migration.
- **The map and the pages:** the checkpoint closes chapter 12 and no stop is "coming soon" on the whole path; the walk's twelfth card reads
  "Chapter 12 · 5 of 5 done" and is ticked (all twelve cards carry the check). Passing it opens no chapter (none is written after it), so its
  result says "More chapters are on the way". The FAQ says "Each chapter ends with a checkpoint" again ("The first eleven chapters" is gone);
  the lesson count stays "Forty-four lessons in twelve chapters".
- **Delegated decisions:** (1) "phase" to "part", Q10's trimmed option and Q2's why, as above. (2) Version 1, as the other chapters. (3) No
  commit, push or PR from this build; workflow role.
- **Percent:** the map's percent moves down by a point for everyone who had finished what was there (the checkpoint is a new counted stop).
- **Rollback:** the web app alone may be rolled back. The API alone may not: an older API refuses the new checkpoint's pass (400), which the
  app keeps on the device and sends again once the API is back.

### 2026-12-21 — Chapter 12, second fact check and review applied (Lessons 41 to 44, `checkpoint-ch12`)

Notes 274 (fact check) and 275 (review) applied to the built text. No card added or cut: every lesson keeps its screen count, so `stepBase`, the SDK
step counts and the path's totals are unchanged. Two screens moved inside Lesson 44, below. Every card stays at 80 words or fewer (the lessons test).
Not applied, the owner's calls: the four silent opening cards (finding 11, needs a card added or moved in each lesson), a separate flip-price quiz
(finding 6, folded into Lesson 43's Your call instead), Lesson 43's second topic (finding 12, only linked), the maths blocks of Lesson 44 (16), the
Wyckoff names (9) and "thin" (20).

- **Facts changed (274):** (F1) Lesson 42 "Leaving the base upward": "The highs mostly stepped up (Lesson 31); the lows jumped once, then slipped for
  three weeks", and the 6.4% dip's closes stayed above the 28 August low; the match pair and the `markup` peek say "highs", not "highs and lows". (F2)
  Lesson 43's Your call: the stop is 46.00, not "a little under" 48.00. (F3, F4) Lesson 44: "On 2 October it closed at 234.74" and "From 3 October
  2025 to 20 December 2026". (F5) checkpoint Question 1: a false breakout "closes back under the top". (N1, N2) Lesson 41: the bounce's top "now the last
  lower high" in the Your call; the guess question counts "within 60 days of the bounce's top". Unchanged: N3.
- **Review changes (275), text only:** Lesson 41 card 6 says "bounce" first and drops the retest sentence, math card 9 says which percent is which, the
  count card adds "12 did neither"; Lesson 42 card 12 names the middle day in words and says the gap in money is smaller, "Autumn is the price fall";
  Lesson 43 "Neutral is not a sell: a held coin keeps its plan and stop" (and "like a base or stall"), bias introduced as "your lean (traders call it
  bias)", the volume figures cut from the two cards (the closes were loud, "volume did not settle it"), the 0.44% bracket cut, "the three right tiles",
  "one stayed undecided", the downtrend-line card opens with its link to the lean, the Your call's option names the flip price and the stop; Lesson 44
  Why and case 3 say a swing point is known only after later candles, case 2 says "the lower low made 190.83 the last swing low", the Lesson 18 pointer
  is gone, "Look first, then decide"; the routine says the lean changes only when swing points do; the note boxes say "on the Dashboard".
- **Screens moved (275, findings 2 and 18), Lesson 44 only:** "The read, three questions longer" is now screen 3, right after "What you will learn" (it
  was screen 13), so the routine comes before the cases; screen 1 lost its picture (the same three small charts sit on screen 3). The Your call now
  comes after the "Bounce or turn?" quiz and before case 2's reveal (`momentAfter: 7`, the same number on the new order), as in cases 1 and 3; its
  context reads "It is the evening of 2 October 2025" and its Why no longer says what happened next.
- **Visual check (390x844 and 1280x800, every picture and chart scene of Lessons 41 to 44; Lesson 40's four-level chart at 360 px):** marker labels
  that overlapped or were cut off were fixed in the scenes: Lesson 41 (the 2024 highs are bare numbers, "High 81,977.30" sits below its candle, the
  last lower high is a dashed line in the hindsight chart), Lesson 42 (the floor's 79,217.90 above, the last 46,444.30 no longer cut at the right), Lesson 43 (the
  swing low is the dashed line, not a marker, in both 2024 and 2021; the 2021 close above), Lesson 44 (case 1 drops "Low 8.58" and shortens the two
  last lows to numbers; case 2's chart before the reveal keeps three arrows and the reveal three others; case 3 drops "Low 8.265", which the dashed
  line says) and Lesson 40 (the four level tags read "Ceiling" and "Floor", the lower tag of each zone showing only its price; "Stop" sits above its
  candle). `LessonChart` gives more room on the left when a label sits on one of the first candles, on the right when one sits on the last candles of
  a long scene, and on the right when a scene has more than two flat levels (their axis tags no longer cover the newest candles).
- **Rollback:** unchanged: unreleased, no progress exists yet.

### 2026-12-21 — Chapter 13 opens with Lesson 45 "Tops, bottoms and shoulders"

First stop of chapter 13, "Chart patterns" (outline notes 168, fact-checked text note 180, built from that text). Owns `double-top`,
`double-bottom`, `neckline`, `head-and-shoulders` and `measured-move`: a shape is two peaks until a day closes beyond its neckline (a wick is no
break, Lesson 39), the measured target is a rule of thumb, and in our count a close beyond a neckline did not beat a random day.

- **Lesson:** `lesson-turn-shapes`, 11 min, 16 cards plus the Your call, the summary and the close (19 screens), step base 60; first step 61.
  Hook (SOL frozen on 3 April 2024: "the same height twice, sell"); the sneak peek; two tops and a dip (`double-top`, `neckline`); the close that
  matters (Berwyn in glasses, one analogy: a shelf); **multiple choice** (which close counts, SunCoin: second); how far might it go
  (`measured-move`, drawn); **Do the math** (the SOL target, 2 steps); **Pick three of six** (what a close under the neckline tells you); turned
  upside down (`double-bottom`, Bitcoin 2025); where the stop goes with **Do the math** (5 steps: 0.51 against 2.06); three peaks
  (`head-and-shoulders`, drawn); **Match boxes** (four pairs); a real one and a catch (SOL 2026); we counted; **multiple choice** (what does the
  count say: third); **Choose buy or sell** (22 April, Buy); **Your call** (a friend says sell on the second top: second); summary ("Next up:
  Lesson 46") and close with the note sheet. 11 teaching screens (the peek and ten cards), 6 questions, `checks` stays empty (the quizzes sit
  between the cards, as in chapters 9 to 12). The draft's Try it card (draw a neckline, tour `draw-neckline`) is **left out: practice tour
  pending**; no other practice offer is owed (no trade action is taught).
- **Real charts** (Bybit spot daily candles, UTC days, re-fetched 2026-12-21 for the build: every high, low and close named below matched the
  draft; the open 21 December candle left out): `SOL_DTOP_2024` (SOLUSDT, 1 February to 20 April 2024, 80 bars; cut by `end` on cards 1, 3, 4 and
  7: 63, 63, 72 and 74 bars): tops 210.25 (18 March) and 204.51 (1 April), 2.73% apart; neckline 162.39 (20 March low); 10 April low 162.35 and
  close 173.34 (a wick); 12 April close 153.19, 5.67% under; 210.25 - 162.39 = 47.86; 162.39 - 47.86 = 114.53; 13 April low 113.00.
  `BTC_DBOT_2025` (BTCUSDT, 1 March to 15 May 2025, 76 bars; 69 on card 10; frozen on 22 April in the buy-or-sell): lows 76,589.78 (11 March) and
  74,500.00 (7 April), 2.73% apart; neckline 88,773.50 (24 March high); 21 April close 87,514.40; 22 April close 93,444.20, 5.26% over; target
  103,047.00 first reached 8 May (high 104,222.00); the sums 18,944.20, 9,602.80, 0.51, 4,670.70 (5.0% of the close) and 2.06. `SOL_HS_2026`
  (SOLUSDT, 1 April to 10 June 2026, 71 bars): shoulders 88.10 and 88.00, head 98.39 (11.7% higher), neckline flat at 81.40, first close under it
  81.27 on 1 June (0.16%), target 64.41, low 61.47 on 5 June; SOL had not climbed first, which the card says. Every sum and share is held by
  `lessons.test.ts`. No cause is named for any move.
- **Our count** (card 14; three coins, our recipe, overlapping days, not a test): 85 closes beyond a neckline after a clear climb or fall; the
  target reached within 40 days 47 times (55%) against 56% from random days; back across within five days 35 (41%); 20 days later the way the shape
  pointed 41 of 85 (48%) against 50%. The card says plainly that a close beyond a neckline did not beat a random day, and the question's why says
  it is no sure sign.
- **Concepts:** `double-top`, `double-bottom`, `neckline`, `head-and-shoulders` and `measured-move`, new, free (two terms on card 3, one on
  each of cards 6, 9 and 11). Reused as plain "Lesson N" callbacks, checked against the built text: swing points (31), the confirming close and
  the stop just beyond the swing point (32), the price that proves the plan wrong (28), reward against risk (22), a wide stop means a small size
  (35), volume as one input (36 and 39), a close, not a wick (39), hindsight (15).
- **Chapter 13:** a new chapter, title "Chart patterns" (the outline's), the purple band (the tones cycle after chapter 12's amber). Lesson 45 is
  open; "Boxes and wedges: a pause in the move", "Squeezed between two lines", "When a shape does not play out" and "Checkpoint: chart patterns"
  show as locked "coming soon" titles. Chapter 12's checkpoint now opens it (its pass screen reads "the next chapter is open"). The walk gets a
  thirteenth row ("Chapter 13 · 1 of 5 done", no check; it runs left to right, so the dots sit right of its last stop, a stop still to write). The
  FAQ says "Forty-five lessons in thirteen chapters" and adds the lesson to its list; its "Each chapter ends with a checkpoint" sentence stays
  (chapter 13's checkpoint is a coming-soon stop, and the landing test pins that).
- **Chart scene:** `ChartScene` gains `trendLines` (an array of dated two-point lines, drawn after `trendLine`, at most two sloped lines in all),
  for the wedges and triangles of Lessons 46 and 47; `trendLine` works as before. The one effect draws each as a line series and takes both off
  the live chart in its cleanup (no stale series under StrictMode); tested for two lines, the cap, a change and unmount. Lesson 45 uses
  none of it (its one neckline is the flat `planLine`).
- **Pictures** (the UX role's decisions): five flat drawings, 320 x 160, guide corner free, tokens only, white, muted and amber (no green or
  red), every caption inside its frame: `peekTurnShapes` (Double/tops, Head and/shoulders, The/neckline, Measured/target), `measuredMove` (a
  made-up SunCoin double top, a dashed neckline, the 8.00 height measured twice, a dotted target at 44.00; card 6 and the double top scene's
  fallback), `measuredMoveUp` (the same shape upside down, as the double bottom scene's fallback: lows 44.00 and 45.00, target 60.00),
  `headShoulders` (SunCoin: the three peaks over a flat neckline at 36.00; card 11 and the head-and-shoulders scene's fallback) and
  `countBarsNecklines` (47 of 85 against 56%, 41 of 85 against 50%; card 14). Guides: Pulin `tick`, Berwyn `tock`; no worried mood.
- **Delegated decisions** (category, role, answer, why): (1) **A card's chart cannot play on:** a card chart is never revealed, so card 4's "frozen
  on 11 April, then 12 April" is one scene ending on 12 April; only the buy-or-sell freezes and reveals (its `freezeAt` is 22 April, the scene's
  `end` 15 May); content role. (2) **Card 10's fallback is `measuredMoveUp`, not `rewardRisk`** (the draft's; its drawn 88, 80 and 76 would not
  match a Bitcoin double bottom), and the draft's "VERIFY the drawn double top reads for the double bottom" ended in a mirrored picture; UX
  role. (3) **The count's picture is a new id `countBarsNecklines`**, not `countBars` with new data (each chapter's count has its own id);
  UX role. (4) The pick's tile icons come from the icons the quiz can draw (right: `pin`, `note`, `certificate`; wrong: `repeat`, `eye`,
  `vote`), the right three not first; UX role. (5) The match's pairs name the shape as the term and the description as the meaning, as the
  question reads; content role. (6) The path walk's chapter 13 tone is `purple`, as chapter 10's (the walk's palette is its own); UX role.
  (7) The chapter 13 row is open with four "coming soon" titles until the later lessons land; the landing tests were adjusted for the one chapter
  without a checkpoint yet; workflow role. (8) No commit, push or PR from this build; workflow role.
- **Ids:** `lesson-turn-shapes` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and `LESSON_FIRST_STEP`, and the SDK's
  `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`. No migration.
- **Percent:** a new built stop lowers the map's percent for everyone who had finished what was there.
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-21 — Chapter 13, Lesson 46 "Boxes and wedges: a pause in the move"

Second stop of chapter 13, "Chart patterns" (outline notes 168, fact-checked text note 181, built from that text). Owns `rectangle`,
`rising-wedge` and `falling-wedge`: a box is a sideways stretch with its floor and ceiling drawn, a wedge is two lines that squeeze, the same
measured-move rule (Lesson 45) gives a target, and in our count a pause did not carry the move on more than chance. Channel and flag are one plain
clause (card 8), no term.

- **Lesson:** `lesson-pause-shapes`, 10 min, 14 cards plus the Your call, the summary and the close (17 screens), step base 60; first step 61.
  Hook (Bitcoin from 5 July to 18 August 2026, "six weeks going nowhere"); the sneak peek; draw the box (`rectangle`, the ceiling and floor as two
  flat lines); the way out and a measure (`measured-move` and `hindsight`, **Do the math** 5 steps); **multiple choice** (where is the target,
  SunCoin: third); the rising wedge (`rising-wedge`, Pulin in glasses, one analogy: shorter steps); the falling wedge (`falling-wedge`); two lines side
  by side (channel and flag, drawn, no term); **Match boxes** (four pairs); we counted pauses; we counted wedges; **multiple choice** (what does the
  count say: fourth); **Pick three of six** (what a pause can tell you); **Drag and drop** (five steps); **Your call** (a friend says sell it all on
  a rising wedge: second); summary ("Next up: Lesson 47") and close with the note sheet. 11 teaching screens (the peek and ten cards), 6 questions,
  `checks` stays empty. The draft's Try it card (draw a box or a wedge, tour `draw-trend-line`) is **left out: practice tour pending**; no peek line
  promises a practice. The close uses the recap (`canDo` stays empty, as chapters 9 to 13); the draft's four "can do" lines are its four points.
- **Real charts** (Bybit spot daily candles, UTC days, re-fetched 2026-12-21 for the build: every marker date and price matched the draft; the open 21
  December candle left out): `BTC_BOX_2026` (BTCUSDT, 5 July to 18 August 2026, 45 bars; 48 to 21 August): ceiling 66,968.50 (21 July high), floor
  61,308.80 (6 July low), height 5,659.70; 19 August close 69,338.40, 2,369.90 (3.54%) over the top; target 72,628.20; 20 August high 73,406.50.
  `BTC_RWEDGE_2024` (25 August to 10 October 2024, 47 bars): highs 60,628.71, 64,144.41, 66,586.26 (13, 20, 27 September), lows 57,471.20 and
  62,676.36 (16 and 26 September), the lines pushed on to 30 September (67,862.88 and 64,758.42); that day's close 63,309.05, 2.24% under. `BTC_FWEDGE_2026`
  (1 March to 20 April 2026, 51 bars): highs 76,030.00, 72,033.07, 69,335.10, lows 67,350.00, 64,978.50 (a poke 1.995% under its line) and 65,702.10, the
  lines on to 5 April (67,549.79 and 65,252.67); that day's close 69,035.30, 2.20% over. Every sum and line is held by `lessons.test.ts`. No cause
  is named for any move.
- **Our counts** (cards 10 and 11; three coins, our recipe, overlapping days, not a test): 42 pauses after a move of 10% or more, 22 (52%) broke the
  same way, against 1,802 of 3,390 (53%) for any day after such a move; wedges 12 to 80 days long: rising broke down 17 of 22 (77%) against 65%,
  falling broke up 12 of 18 (67%) against 60%, the target reached within 40 days 23 of 40 (57.5%) against 63%, 20 days later the textbook way 15 of 40
  (37.5%) against 50%; rectangles only 4 breaks, too few to say. Both cards say plainly that none of it beat luck; question 12 and the pick say a
  count is a tendency, not a promise. The draft's counts were not re-run in this build (scripts in the scratchpad); only the candle figures were.
- **Concepts:** `rectangle` ("from Lessons 31 and 37": a name, not an idea), `rising-wedge` and `falling-wedge`, new, free (one term on each of cards 3,
  6 and 7; card 4 reuses `measured-move` and `hindsight`). Reused as "Lesson N" callbacks, checked against the built text: sideways (31), trend line
  (32), a floor and a ceiling (37, 38), a close, not a wick (39), a pullback (41), the base after a fall of about 29% (42), the plan and its price (28),
  the measured move (45), hindsight (15).
- **Chart scene:** the wedges use `trendLines` (two lines, added with Lesson 45), no new field.
- **Pictures** (the UX role's decisions): five flat drawings, 320 x 160, guide corner free, tokens only, white, muted and amber (no green or red),
  every caption inside its frame: `peekPauseShapes` (The/box, Rising/wedge, Falling/wedge, Do pauses/go on?), `pauseShapes` (a made-up box and
  both wedges side by side, caption "SunCoin, made up"; the fallback of all three real scenes, the draft's `swings` showing no wedge), `channelFlag`
  (a channel and a flag, "drawn, not a real chart"), `countBarsPause` (22 of 42 against 1,802 of 3,390) and `countBarsWedges` (four rows, ours amber
  against a random day grey, the percentages rounded: 58% and 38%). Guides: Pulin `tick`, Berwyn `tock`; no worried mood.
- **Delegated decisions** (category, role, answer, why): (1) **Card 3 draws both lines** (`levels` "Ceiling" and "Floor"), not only the ceiling the
  draft's `planLine` gave: the text says "draw both as flat lines"; card 4 keeps the ceiling `planLine`; UX role. (2) **Card 1 has no `freezeAt`:** a freeze
  on the scene's last day is no freeze (the chart test refuses it); the scene simply ends on 18 August; content role. (3) **The count pictures are new
  ids** (`countBarsPause`, `countBarsWedges`), the draft's "`countBars` with new data", as in Lesson 45; the wedge count is four horizontal pairs
  because eight upright bars could not carry their labels apart; UX role. (4) Question 5's and 12's stems are a context line (SunCoin, or the friend's
  words) and a short question; content role. (5) The pick's tiles are shuffled so one right tile is in the first three; UX role. (6) The path walk's
  chapter 13 row now has two built stops and three locked ones ("Chapter 13 · 2 of 5 done"); workflow role. (7) No commit, push or PR from this
  build; workflow role.
- **Ids:** `lesson-pause-shapes` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and `LESSON_FIRST_STEP`, and the SDK's
  `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`. No migration. The FAQ says "Forty-six lessons in thirteen chapters".
- **Percent:** a new built stop lowers the map's percent for everyone who had finished what was there.
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-21 — Chapter 13, Lesson 47 "Squeezed between two lines"

Third stop of chapter 13, "Chart patterns" (outline notes 168, fact-checked text note 182, built from that text). Owns `ascending-triangle`,
`descending-triangle` and `symmetrical-triangle`: a triangle is two lines squeezing price, the same measured-move rule (Lesson 45) gives a target from
its widest part, and in our count a triangle's name did not give the way out.

- **Lesson:** `lesson-triangles`, 9 min, 13 cards plus the Your call, the summary and the close (16 screens), step base 60; first step 61. Hook
  (Bitcoin from 20 October to 30 November 2023, "is the friend right?"); the sneak peek; a flat ceiling and rising lows (`ascending-triangle`); the way out
  and a target (`breakout`, `measured-move`, **Do the math** 5 steps); **multiple choice** (name this triangle, SunCoin: third); a flat floor and falling
  tops (`descending-triangle`, Solana 2026); both lines lean in (`symmetrical-triangle`, drawn, Berwyn in glasses, one analogy: a spring); **Match
  boxes** (four pairs); two lines you already know (a callback card, drawn); we counted; **multiple choice** (what does the count say: first); **Draw a
  line** (the rising line through the lows of 14 and 27 November, straight); **Pick three of six** (what makes a triangle usable); **Your call** ("it breaks
  up, buy now": second); summary ("Next up: Lesson 48") and close with the note sheet. 8 teaching screens (the peek and seven cards), 6 questions, `checks` stays
  empty. The draft's Try it card (draw the lines of a triangle, tour `draw-trend-line`) is **left out: practice tour pending**; no peek line promises a
  practice. The close uses the recap (`canDo` stays empty, as chapters 9 to 13).
- **Real charts** (Bybit spot daily candles, UTC days, re-fetched 2026-12-21 for the build, closed days only: every marker date and price matched the
  draft): `BTC_TRI_2023` (BTCUSDT, 20 October to 30 November 2023, 42 bars; 46 to 4 December): touches 37,960.09 (15 November), 38,413.00 (24 November) and
  38,470.71 (29 November, not a swing high: 1 December went higher), within 1.33%; swing lows 34,601.00 (14 November), 35,617.00 (22 November) and 36,704.02
  (27 November); the line through the lows of 14 and 27 November climbs 2,103.02 over 13 days (161.77 a day), 37,189.33 on 30 November, the 22 November low
  278.17 under it; 1 December close 38,685.00, 214.29 (0.56%) over the ceiling; height 3,869.71, target 42,340.42, first passed on 4 December (high
  42,418.42). `SOL_DTRI_2026` (SOLUSDT, 1 April to 15 May 2026, 45 bars): floor 81.29 and 81.40, tops 90.74, 89.32 and 88.10, the falling line (-0.264 a day)
  at 85.99 on 5 May; that day's close 86.31; 96.89 on 10 May. Every sum and line is held by `lessons.test.ts`. No cause is named for any move.
- **Our count** (card 10; three coins, our recipe, overlapping days, not a test; the detector, the swing-point checks and every figure re-run on the
  re-fetched candles, the same result): 36 triangle breaks (ascending 19, descending 10, symmetrical 7), both lesson triangles among them; ascending went
  up 8 of 19 (42%) against 46% for a random day (p = 0.82), descending went down 4 of 10 (40%) against 49% (p = 0.75), symmetrical up 5 of 7 (random day
  54%, p = 0.46), the measured target reached 23 of 36 (64%) against 56% (two-sided p = 0.40, on the question's Why as "about four in ten"). Every split
  tried is in the notes (about 30 looks on this family; with ETH added the descending ones went the wrong way round, not significant, notes only). The
  card says plainly that the name did not give the way out and that the count is small and overlapping.
- **Concepts:** `ascending-triangle`, `descending-triangle` and `symmetrical-triangle`, new, free (one term on each of cards 3, 6 and 7; card 4 reuses
  `breakout` and `measured-move`, card 9 `trend-line` and `breakout`). Reused as "Lesson N" callbacks, checked against the built text: swing points and
  "known two days later" (31), the trend line, a wick is not a close and the straight draw (32), a floor, a ceiling and a touch (37, 38), a close beyond
  and the thin-break count 25 of 40 against 20 of 55 (39), the measured move (45), a wedge (46), the bar's colour copies its candle (36), the stop and the
  size (17, 28), hindsight (15). **Corrected against the built text:** the draft said Lesson 39's volume count "found no clean pattern"; the built Lesson 39 says louder
  breaks failed less often, on a small sample, so card 9 says that.
- **Chart scene:** the lesson uses the existing flat `planLine` with one sloped `trendLine` (no new field; `trendLines` from Lesson 45's build is for
  Lesson 46).
- **Pictures** (the UX role's decisions): four flat drawings, 320 x 160, guide corner free, tokens only, white, muted and amber (no green or red), every
  caption inside its frame: `peekTriangles` (Three/triangles, Measure/the target, Which way?/our count, A usable/triangle), `triangleTrio` (three made-up
  triangles with solid amber lines, "Made up: the lines decide the name"; card 7 and the fallback of every real scene here), `triangleLines` (one
  triangle with its flat side, its sloped side and the way out marked with the lessons that taught them; card 9) and `countBarsTriangles` (three rows,
  ours amber against a random day grey; card 10). Guides: Pulin `tick`, Berwyn `tock`; no worried mood.
- **Delegated decisions** (category, role, answer, why): (1) **The count's picture is a new id `countBarsTriangles`**, not `countBars` with new data, as in
  Lessons 45 and 46; UX role. (2) **The count's picture is horizontal rows**, as Lesson 46's wedges, so the long labels stay apart; UX role. (3) **The
  four scenes are separate constants** (the draft's decision 8): `freezeAt` only plays on after an answer, and a plain card has none; code role. (4) Question
  5's stem is a context line (SunCoin) and a short question; the pick's tiles are shuffled so one right tile is in the first three; content and UX roles.
  (5) The Your call's context says "from the first question" in place of the draft's "from card 5", since cards are not numbered for learners;
  content role. (6) The path walk's chapter 13 row now has three built stops and two locked ones ("Chapter 13 · 3 of 5 done"); workflow role. (7) No commit,
  push or PR from this build; workflow role.
- **Ids:** `lesson-triangles` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and `LESSON_FIRST_STEP`, and the SDK's
  `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`. No migration. The FAQ says "Forty-seven lessons in thirteen chapters".
- **Percent:** a new built stop lowers the map's percent for everyone who had finished what was there.
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-21 — Chapter 13, Lesson 48 "When a shape does not play out"

Fourth and last lesson of chapter 13, "Chart patterns" (outline notes 168, fact-checked text note 183, built from that text). No new term (as Lesson 40).
Teaches that a break which closes back inside has failed (`false-breakout`, reused from Lesson 39), that every shape has a price that proves it wrong (ours,
written before you act), that a break with the bigger move did little better in our count, and that one chart can hold two shapes and two coins one event.

- **Lesson:** `lesson-pattern-fails`, 9 min, 16 cards plus the Your call, the summary and the close (19 screens), step base 60; first step 61. Hook (LINK, a
  friend's head and shoulders, a close just under the neckline on 15 September 2026); the sneak peek; it came back (`false-breakout`, "Lesson 39"); the
  price that proves it wrong (`hindsight`, "Lesson 15"); **multiple choice** (which close proves it wrong: fourth); **Do the math** (3 steps, 9.9%); we
  counted (165 breaks); **multiple choice** (what does the count say: first); with or against the bigger move; **Pick three of six** (signs a shape may be
  failing); same candles, two readings (Solana); faces in the clouds (Berwyn in glasses, one analogy, drawn); **Match boxes** (four pairs); one event, not three
  (LINK beside Solana); **multiple choice** (what was it: third); a shape is one input (`addedThree`, reused); **Your call** (a thin break on made-up SunCoin and
  a sure friend: second); summary ("Next up: Checkpoint: chart patterns") and close with the note sheet. 10 teaching screens, 6 questions, `checks` stays empty.
  No Try it screen and no practice offer; no peek line promises one. The close uses the recap (`canDo` stays empty, as chapters 9 to 13).
- **Real charts** (Bybit spot daily candles, UTC days, re-fetched 2026-12-21 for the build, closed days only; every price checked): `LINK_HS_2026` (LINKUSDT,
  24 August to 28 September 2026, 36 bars): shoulders 12.057 (28 August) and 11.967 (14 September), head 13.679 (7 September), flat neckline 10.91 (2 September
  low); closes 10.886 (15 September, 0.22% under), 11.059 (16 September, 1.37% over), 11.388, 12.230 (18 September) and 15.446 (28 September). `SOL_WIDE_2026`
  (SOLUSDT, 15 August to 30 September 2026, 47 bars; the cards cut it at 16 and 18 September): tops 110.58 (27 August) and 107.37 (6 September), low 97.39
  (2 September), closes 96.89 (0.51% under, 15 September), 98.65 and 112.74. The four coins' 15 September moves (-3.26%, -4.67%, -5.53%, -5.50%) and 16 September
  moves (+0.74%, +0.85%, +1.82%, +1.59%) recomputed. Held by `lessons.test.ts`. No cause is named for any move.
- **Our count** (cards 7 and 9; three coins, our recipe, overlapping days, not a test; the counts are the fact check's, the price figures re-run here, the
  count scripts were not re-run in this build): 165 shape breaks, 65 (39%) closed back inside within five days (Lesson 39 counted three days and a zone, so the
  two do not compare); under 1% beyond the line 26 of 43 (60%), otherwise 39 of 122 (32%); with the 90 days before 31 of 87 (36%), against them 33 of 75 (44%),
  three breaks left out; a plain 20-day close break came back across 723 of 1,304 times (55%): a cruder recipe, not a fair race. About 25 looks across the chapter,
  so no p-value is on a card; the cards say plainly that the gap is small and that a count is not a rule.
- **Concepts:** none new (the outline's `concepts` stays at the eleven of Lessons 45 to 47). `false-breakout` and `hindsight` reused with "Lesson 39" and "Lesson 15".
  Callbacks checked against the built text: swing point known two days late (31), a wick is not a close (32, "Lesson 32"), the price that proves you wrong (28),
  size from the stop (17), the market before the coin (18), the bar's colour copies its candle (36), the lean (43), the three added questions (44, 42, 41, 43),
  double top and head and shoulders and the stop that can sit nearer (45), a name gave no way out (46, 47). **Corrected against the built text:** the draft said
  Lesson 39 began its Solana chart "on 1 September"; the built scene starts 31 August (28 and 30 August had higher highs), so card 11 says 31 August.
- **Chart scene:** no change (`trendLines` from Lesson 45's build is not used here; the flat `planLine` and `beside` carry the lesson).
- **Pictures** (the UX role's decisions): four flat drawings, 320 x 160, guide corner free, tokens only, white, muted and amber (no green or red), every caption
  inside its frame: `peekPatternFails` (Back/inside, Rules/first, With or/against, One chart,/two shapes), `countBarsFailed` (two bars, 26 of 43 and 39 of 122, a
  dashed line at 65 of 165, the plain 20-day figure and "ours: small, overlapping days"), `countBarsShapeLean` (two bars, 31 of 87 and 33 of 75, "a small gap: a
  question, not a rule") and `cloudFaces` (three clouds, the middle one with a face, a "?" above). The count pictures are new ids, not `countBars` with new data, as
  Lessons 45 to 47. Guides: Pulin `tick`, Berwyn `tock`; no worried mood.
- **Delegated decisions** (category, role, answer, why): (1) The fallbacks are `headShoulders` (Lesson 45) for the LINK scenes and `floorCeiling` (Lesson 37) for
  the Solana scene; UX role. (2) The LINK hook is frozen at 15 September with `freezeAt`, kept for good on a card; code role. (3) The pick's tiles are shuffled
  so one right tile is in the first three; content and UX roles. (4) The path walk's tests now run the walk to its end in 120 s of fake time (it was 90 s):
  the thirteenth row has one more stop; code role. (5) The path walk's chapter 13 row reads "Chapter 13 · 4 of 5 done"; workflow role. (6) No commit, push or
  PR from this build; workflow role.
- **Ids:** `lesson-pattern-fails` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and `LESSON_FIRST_STEP`, and the SDK's
  `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`. No migration. The FAQ says "Forty-eight lessons in thirteen chapters".
- **Percent:** a new built stop lowers the map's percent for everyone who had finished what was there.
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-21 — Chapter 13's checkpoint "Checkpoint: chart patterns"

`checkpoint-ch13`: ten multiple-choice questions across Lessons 45 to 48 (3, 2, 3 and 2), pass at eight, question-set **version 1**, no context blocks,
four options each, no right-answer position over three (0 x3, 1 x2, 2 x2, 3 x3). Text from note 190, built in the shape of chapter 12's checkpoint. No
question has a chart: every number is made up.

- **Questions** (`learn/checkpoints.ts`): the neckline, the target of a double top (20.00), the middle peak of a head and shoulders (45); a rising wedge,
  Lesson 46's count of pauses after a 10% move (about half) (46); an ascending triangle, a symmetrical triangle's way out, a triangle's target (28.00) (47);
  a false breakout, the price that proves a shape wrong first (48). Sums rechecked by script in the note.
- **Checked against the built lessons:** Lesson 45 gives the neckline at the dip's low and the measured move; Lesson 46 the rising wedge and "22 of 42 (52%)";
  Lesson 47 the widest height added to the ceiling and a name that gave no way out; Lesson 48 the false breakout (Lesson 39, three days) and the price that
  proves a shape wrong. **Corrections:** Question 5's why said the next big exit went the same way "53%"; the built card says "about half the time too", so the
  why does too. Question 7's why says "a triangle's name did not give the way out" (the built wording). Question 8's stem cites Lesson 47's rule (where the
  triangle's target is taught). No question repeats a lesson quiz (the test passes).
- **Ids:** `checkpoint-ch13` in the client's `CHECKPOINT_IDS`, the map, the landing walk, the server's `LEARN_ITEM_IDS`, `LEARN_CHECKPOINT_IDS` and
  `CHECKPOINT_VERSION`, and the SDK's `LEARN_ITEM_IDS` and `CHECKPOINT_VERSIONS`. No migration.
- **The map and the pages:** the checkpoint closes chapter 13 and no stop is "coming soon"; the walk's thirteenth card reads "Chapter 13 · 5 of 5 done" and is
  ticked (all thirteen cards carry the check). Passing it opens no chapter (none is written after it), so its result says "More chapters are on the way".
  The lesson count stays "Forty-eight lessons in thirteen chapters".
- **Delegated decisions:** (1) The corrections above. (2) Version 1, as the other chapters. (3) No new chart field: the checkpoint has no chart. (4) No commit,
  push or PR from this build; workflow role.
- **Percent:** the map's percent moves down by a point for everyone who had finished what was there (the checkpoint is a new counted stop).
- **Rollback:** the web app alone may be rolled back. The API alone may not: an older API refuses the new checkpoint's pass (400), which the app keeps on the
  device and sends again once the API is back.

### 2026-12-22 — Chapter 14 opens with Lesson 49 "Lines worked out from the chart"

First lesson of chapter 14, "Indicators in plain words" (outline notes 169, fact-checked text note 184, built from that text). Adds the chapter itself: its
title, its band colour (green, the cycle after chapter 13's purple) and its row on the map and on the landing walk. Teaches what an `indicator` is, how a
simple `moving-average` is worked out (the last N closes added and divided by N), what a `crossover` is and how crosses did in our count, the four jobs of an
indicator by name, and why no indicator forecasts.

- **Lesson:** `lesson-indicators`, 10 min, 15 cards plus the Your call, the summary and the close (18 screens), step base 60; first step 61. Hook (a friend's
  Bitcoin chart with one smooth line); the sneak peek; a sum drawn as a line (`indicator`, "Lesson 29"); the simple moving average (`moving-average`, "Lesson
  24"); **multiple choice** (what does the line use: second; moved before the math in the 2026-12-22 review); **Do the math** (3 steps, 226.34; the percent steps were cut); a season (Berwyn in glasses, one analogy, drawn); a close across
  the line (`crossover` and `hindsight`, "Lesson 15"); **multiple choice** (what does a close under the line say: first); two lines (10 and 20, "golden" and
  "death" named as plain words); we counted; four jobs; **Match boxes** (four pairs); they describe, they do not forecast (the drawn `chartCannot`, reused);
  **Pick three of six**; **Your call** ("the 50 crossed over the 200": third); summary ("Next up: Lesson 50, “Early, late or noisy”") and close with the note
  sheet. 12 teaching screens, 5 questions, `checks` stays empty. No Try it screen and no practice offer.
- **Practice tour pending** (`add-sma-line`: Indicators button, pick SMA, open its settings, set Length 10, hover the newest candle on the 1d chart; phone path
  unverified): the draft's card 16 is left out of the build until the tour exists. No peek line promises it.
- **Chart scene, a new field:** `ChartScene.lines` (`{ kind: 'sma'; length; label }`, at most two here, three from Lesson 50). The loader asks for `bars + the longest length - 1` candles
  (a second request, cached apart from the scene's own), works each line out with the app's own `simpleMovingAverage` (the mean of the last `length` closes,
  today's included, no point before `length` candles) and keeps the last `bars` days, so a line is full from the first candle shown; `LessonChart` draws each as a
  `LineSeries` in the indicator tokens (`chart.ema20` blue, then `chart.vwap` orange), titled by its label, never past the last candle shown, and removes it
  with `removeSeries` when the scene changes (no stale series under StrictMode). If the lines cannot load, the card keeps its drawn picture. Held by
  `lessonChartData.test.ts` and `LessonChart.test.tsx`.
- **Real charts** (Bybit spot daily candles, BTCUSDT, UTC days, re-fetched 2026-12-22 for the build, the open 21 December candle left out; every figure
  recomputed): `BTC_LINE_2026` (22 March to 20 May 2026, 60 bars, line SMA 20) and `BTC_WINDOW_2026` (17 March to 5 April, 20 bars). The 20 closes of 17 March to
  5 April add to 1,376,179.20; line 68,808.96; the 5 April close 69,035.30 is 226.34 (0.33%) above it, the first close above after 10 under; 40 closes above from
  5 April to 14 May; the 23 and 26 March crossings at the left edge (three days; the card says so); 15 May close 79,110.40 under the line (79,352.085); 19 May the 10-day line 79,341.44 under the 20-day 79,416.45, four days after the price
  crossed. Held by `lessons.test.ts` (sum, line, distance, share, the sides, the dates). The Spot market's 1d chart with normal candles shows the same figure
  (Indicators menu, SMA, Length 20, Close).
- **Our count** (card 11; Bitcoin spot daily candles since 5 July 2021, our recipe, overlapping days, not a test; recomputed by script this build, same as the
  fact check): the 10-day line over the 20-day line 52 times, the price higher 10 days later 28 (53.8%); under it 52 times, higher 30 (57.7%); any day 1,010 of
  1,966 (51.4%); 50-day over 200-day five times (7 February 2023, 30 October 2023, 28 October 2024, 22 May 2025, 8 September 2026), higher 90 days later in four;
  the newest, close 78,455.00, was 47,426.60 on 7 December 2026, 39.5% lower. The card says plainly that after the cross down price rose more often, so a cross
  was no warning, and that five events are only five. The studies sentence (card 14) says only that the best rules on nearly 90 years of Dow prices did not carry
  over into the next ten years (the card now says "US share prices", not "Dow", and no longer adds that Bitcoin studies disagree); the original papers were not opened in this build.
- **Concepts:** three new (`concepts.ts`, `// Chapter 14, Lesson 49`): `indicator`, `moving-average`, `crossover`, each FREE. Reused with their lesson named:
  `hindsight` ("Lesson 15", not Lesson 3, which shows the idea but does not link the term), `average-range` (Lesson 24), `technical-analysis` (Lesson 29),
  `closed-candle` (Lesson 33), `trade-plan` (Lesson 28). Callbacks checked against the built text: "Add up the last 14 daily ranges and divide by 14" (24), "A chart
  is a record" and tendency (29), Lesson 32's plan "Sell if a day closes under the last swing low, 79,179.80" (the 15 May close 79,110.40), "A candle is a draft
  until it closes" (33), volume (36) and volatility (1). Golden and death cross stay plain words.
- **Pictures** (the UX role's decisions): six flat drawings, 320 x 160, guide corner free, tokens only, white, muted and amber (green and red only on the
  made-up candles), every caption inside its frame: `peekIndicators` (Lines/from math, Averages/of closes, Crosses/counted, Not a/forecast), `fromCandles` (candles
  into a "sum" box into one line), `windowSlide` (20 close tags, the oldest out, the newest in), `seasonLine` (jagged dots, one smooth curve), `indicatorKinds`
  (trend, momentum, volume, volatility; trend marked) and `countBarsCross` (three bars, 53.8%, 57.7%, 51.4%, a dashed 50% line). The count picture is a new id,
  not `countBars` with new data, as chapters 11 to 13. Guides: Pulin `tick`, Berwyn `tock`; no worried mood.
- **Second fact check and review (2026-12-22, notes 331 and 332), applied to Lessons 49 to 51 and the checkpoint.** Changed facts and answers: none of the lessons' quiz
  answers changed. Lesson 49: card 5 (now the math, after the quiz) drops the 0.33% steps (226.34 stays); card 11 now says "of 5 golden crosses, 4 were higher 90 days on, the newest
  fell 39.5%" (golden and death cross named there, not on card 10), "54%"/"58%" instead of "28 times"/"30 times" (the picture keeps 28 of 52 and 30 of 52); card 8 credits hindsight
  to Lesson 15 only (the Lesson 32 plan clause is gone); card 14 says "US shares"; one wrong option of the Your call and a tile of the pick changed. Lesson 50: "On Bitcoin in our
  count" on the EMA card (SOL and LINK differ); "the lines in this lesson are lagging"; the big low is "nothing beat for 20 days either side" (41 days) and only 28% and 45% are said
  on card 8; 60% against 45% and 43% on card 10; starting lengths (hours 5, days 10, weeks 20) on card 13, "a start, not a rule" (a proposal, not a count); "predicted" for "called"
  (note 332). Lesson 51: title "Up 16%, on a thinner crowd"; "running total" for "tally" on cards and pictures; VWAP is one price average weighted by the crowd on every screen, and
  the math card comes before the settings card (a swap); the reading "price above VWAP is above what the week's crowd paid on average" is new (derived from `vwap.ts`).
- **Delegated decisions** (category, role, answer, why): (1) The map's and the walk's chapter 14 row show one built stop and three locked "coming soon" titles
  (Lessons 50 and 51 and the checkpoint), as chapters 9 to 13 were built lesson by lesson; workflow role. (2) Chapter 13's checkpoint now opens a chapter, so its
  result says "the next chapter is open" (its test changed); code role. (3) The landing test that every open chapter has a checkpoint counts a checkpoint still to
  write; code role. (4) The pick's tiles are shuffled so one right tile is in the first three; content and UX roles. (5) The lines' colours are the indicator
  tokens `chart.ema20` and `chart.vwap`, in order (blue, then orange), never green or red; UX role. (6) Card 5's step 1 keeps the draft's ellipsis
  (`73,906.30 + … + 69,035.30`); the rules test accepts it. (7) No commit, push or PR from this build; workflow role.
- **Ids:** `lesson-indicators` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and `LESSON_FIRST_STEP`, and the SDK's
  `LEARN_ITEM_IDS` and `LESSON_FIRST_STEPS`. `ch14` in `learn/path.ts` and the landing walk. No migration. The FAQ says "Forty-nine lessons in fourteen chapters".
- **Percent:** a new built stop lowers the map's percent for everyone who had finished what was there.
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-22 — Lesson 50 "Early, late or noisy" (chapter 14)

Second lesson of chapter 14, "Indicators in plain words" (outline notes 169, fact-checked text note 185, built from that text). Teaches why every line runs late
(`lagging-indicator`, `leading-indicator`), how a line's length changes it (weight 1 ÷ N, the price of waiting, the price of false alarms: `whipsaw`), the
`exponential-moving-average`, and how to pick a length from how long you plan to hold.

- **Lesson:** `lesson-early-late`, 11 min, 15 cards plus the Your call, the summary and the close (18 screens), step base 60; first step 61. Hook (three lines, 8 flips
  against none); the sneak peek; late by design (two terms); a weather vane and a windmill (Pulin in glasses, one analogy, drawn); **multiple choice** (which line
  moves most: second); **Do the math** (4 steps, SunCoin, 4 times as far); a fall and a line that barely noticed (real); the price of waiting (drawn from the count);
  **multiple choice** (which line gave the first sign: third); the cost of being early (`whipsaw`, real); the EMA; **Match boxes** (four pairs); a clock for your plan;
  **multiple choice** (which line fits: first); **Order** (four steps); **Your call** ("my 5-day line called the low": second); summary ("Next up: Lesson 51") and close.
  10 teaching screens, 6 questions, `checks` stays empty. The draft moved the first multiple choice before the math (note 185, decision 1) so no run of non-questions
  passes four.
- **Practice tour pending** (`two-line-lengths`: Indicators, SMA Length 5, SMA again Length 50, the legend, hover a candle; no order; phone path unverified): the
  draft's card 16 is left out of the build until the tour exists. No peek line promises it.
- **Chart scenes** (Bybit spot daily candles, BTCUSDT, UTC; last complete day 20 December 2026; each line is the app's own `simpleMovingAverage`):
  `BTC_HOOK_2026` (20 April to 19 May, 30 bars, SMA 5, 20, 50: the close crossed the 5-day line 8 times, the 20-day once, the 50-day never), `BTC_FALL_2026` (12 April
  to 10 June, 60 bars, SMA 20, marker 2 June) and `BTC_WHIPSAW_2026` (5 July to 16 August, 43 bars, SMA 5 and 20: 13 and 9 crosses; closes 62,290.30 to 66,556.30).
  `ChartScene.lines` now takes up to three lines (`MAX_SCENE_LINES`), the third in `chart.ema200` (purple) after `chart.ema20` (blue) and `chart.vwap` (orange); the
  series are removed on cleanup as before. Fallback for all three: the drawn `earlyLate`. Held by `lessonChartData.test.ts` and `LessonChart.test.tsx`.
- **Figures** (recomputed this build from the 1,995 candles, 5 July 2021 to 20 December 2026): 2 June close 66,754.80 from 71,407.50 (-4,652.70, -6.5%); the 20-day
  line 76,362.96 to 75,734.60 (-628.36, -0.8%; the dropped close of 13 May was 79,322.00 and all 19 older closes in the window were higher); the close 8,979.80
  (11.9%) under the line; the EMA about 75,701.33 to 74,849.28 (-1.1%; seeded with the first loaded close, so every EMA number says "about"; a 2 / 21 weight is
  0.095). Our count (from the 61st candle, 3 September 2021 to 20 December 2026, 1,935 days, overlapping, not a test): a major low is the lowest low of 41 days
  (33 on Bitcoin, known 20 days late); after one whose own close was under the line, the first later close above it came a median 2 days (28 lows), 7 (33) and
  11 (30) later for the 5-, 20- and 50-day line, by when about 28%, 40% and 45% of the climb to the next major high was gone; closes crossing the line per 100 days
  27.8, 11.2 and 5.6; crosses undone within 3 days 323 of 537 (60%), 97 of 217 (45%), 47 of 109 (43%); EMA 20 and SMA 20 both crossed 11.2 times per 100 days and
  turned a median 7 days late. Held by `lessons.test.ts` (the sums and the percents).
- **Concepts:** four new (`concepts.ts`, `// Chapter 14, Lesson 50`): `lagging-indicator`, `leading-indicator`, `exponential-moving-average`, `whipsaw`, each FREE.
  Reused with their lesson named, each checked against the built text: `hindsight` ("Lesson 15", never Lesson 3), `time-frame` ("the clock a trader works by", Lesson
  26), `trade-plan` (Lesson 28; its plan is entry, stop, target and size, so the card says "add how long you plan to hold to your plan" rather than that Lesson 28
  already says it), swings known late and sideways (Lesson 31), a close and not a wick (Lesson 32), false breakout (Lesson 39), the simple line (Lesson 49).
- **Pictures** (the UX role's decisions): five flat drawings, 320 x 160, guide corner free, tokens only, white, muted and amber (no green or red), every caption inside
  its frame: `peekEarlyLate` (Always/late, Short/or long, Noisy/or slow, Fit your/plan), `earlyLate` (a made-up price path, a lagging line with the gap marked "late",
  a dashed leading line), `windVanes` (a vane tagged 5 and a windmill tagged 50), `weightBars` (0.2 x 5, 0.05 x 20, an EMA from 0.095 to 0.014; reused on the math
  card and the EMA card) and `lagBars` (2, 7, 11 days; 28%, 40%, 45%). `fourWindows` is reused from Lesson 26. Guides: Pulin `tick`, Berwyn `tock`; no worried mood.
- **Delegated decisions:** (1) Card 13 says "Add how long you plan to hold to your plan (Lesson 28)" in place of the draft's "From Lesson 28, your plan says how
  long you hold": the built Lesson 28 plan does not name a hold time; content role. (2) The first scene needs three lines, so the cap rose from two to three; code role.
  (3) The map's and the walk's chapter 14 row now show two built stops and two locked titles (Lesson 51 and the checkpoint); workflow role. (4) The lesson count
  reads "Fifty lessons in fourteen chapters". (5) No commit, push or PR from this build; workflow role.
- **Ids:** `lesson-early-late` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and `LESSON_FIRST_STEP`, and the SDK's `LEARN_ITEM_IDS`
  and `LESSON_FIRST_STEPS`. No migration.
- **Percent:** a new built stop lowers the map's percent for everyone who had finished what was there.
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-22 — Lesson 51 "Price and the crowd, together" (chapter 14)

Third lesson of chapter 14, "Indicators in plain words" (outline notes 169, fact-checked text note 186, built from that text). Teaches price-based against
volume-based lines, `on-balance-volume` (a running total of volume), `vwap` (the one volume-weighted line in the Indicators menu), agree or disagree between price and
the crowd as a clue, and why several lines of one kind are one opinion.

- **Lesson:** `lesson-price-volume`, 11 min, 16 cards plus the Your call, the summary and the close (19 screens; the draft's Try it card is left out), step base 60; first
  step 61. Hook (Bitcoin up 16.2% on a thinner crowd); the sneak peek; two kinds of input (`volume`, Berwyn in glasses, a shop: the one analogy); a running total of the
  crowd (`on-balance-volume`); **Do the math** (5 steps, real 4 to 8 May 2026); **multiple choice** (a lower close on 9,000 coins: second); two readings of one climb;
  **multiple choice** (thinner, yet still leaning up: third); when they disagree (two real charts side by side, `hindsight` from Lesson 15); we counted;
  **Match boxes** (four pairs); **Do the math** (6 steps, SunCoin, VWAP 11.33 against 11, `vwap`; first since the 2026-12-22 review); VWAP's settings and reading; one view is not a system; **Order** (five steps); **Pick three
  of six**; **Your call** (three lines, all up: first); summary ("Next up: the Indicators in plain words checkpoint") and close. 11 teaching screens, 6 questions,
  `checks` stays empty (the quizzes sit among the cards, as in Lessons 49 and 50). Formats never three alike in a row. Every card at most 80 words (recounted after the
  last edit; the longest is 79), at most two terms, math labels at most 24 characters, no worried mood, no "guaranteed", no three-digit percent.
- **Practice tour pending** (`add-vwap-line`: Indicators, pick VWAP, settings, Anchor Period Week, hover a candle; no order; phone path unverified): the draft's card 17 is
  left out of the build until the tour exists. No peek line promises it.
- **Chart scene** (Bybit spot daily candles, UTC; v5 kline re-fetched 2026-12-22, the open 21 December candle left out): `BTC_OBV_AGREE_2025` (24 July to 22 August 2025,
  30 bars, markers on the 20-day high close of 12 August and the close ten days later) beside LINK (20 July to 18 August 2025, 8 August and 18 August). No lines are drawn
  (the chart has no volume or on-balance line), so `ChartScene.lines` is untouched. Fallback for both: the drawn `obvPanel`, which shows the same two coins.
- **Figures** (recomputed this build by script from the fresh candles, not copied from the note): close 12 April 70,742.70 and 10 May 82,215.50 (+16.2%); mean daily volume
  9 to 15 April 11,439.58 BTC and 4 to 10 May 7,379.56 (-35.5%); the tally from 0 at the 3 May close 78,570.40: 11,030.35, 18,041.48, 26,032.09, 17,738.94 (7 May closed
  down), 25,372.92 (volumes rounded to 2 decimals so every line adds up on its face; unrounded volumes differ by 0.01 in three lines); counted from 8 April the tally stood
  at its window high on 10 May, 119,616.84, with 35,070.63 added over 4 to 10 May. 12 August 2025: Bitcoin closed 120,146.40, the highest close of 20, its tally 55,515.8 under
  its 24 July level, 22 August 116,935.10 (-2.7%); 8 August 2025: LINK 19.895, the highest of 20, 2,634,286 under its 22 July level, 18 August 25.782 (+29.6%). Our count
  (1,816 closed days a coin from 31 December 2021; 20-day high closes from the 60th day; usual = the five days before; days overlap, so a tilt, not a test): Bitcoin
  5 days later higher 39 of 68 (57.4%) at 1.5 times usual or more against 32 of 81 (39.5%) under 1 times; Solana 47 of 70 (67.1%) against 38 of 64 (59.4%); LINK 34 of 68
  (50.0%) against 23 of 50 (46.0%); all 20-day high closes 49.4%, 56.6%, 47.0%. Of the 12 comparisons (volume or on-balance volume, 5 or 10 days) **10** lean toward the
  crowd agreeing (the outline said 11; its sample differed). VWAP, week of 4 to 10 May 2026, on 10 May: 80,592.12 (cumulative (high + low + close) ÷ 3 times volume over
  cumulative volume, as `vwap.ts` works it; 51,656.93 BTC). Held by `lessons.test.ts` (the sums, percents and callbacks) and `LessonArt.test.tsx` (the pictures' words).
  Not seen in the running app: VWAP's 80,592 on the live 1d chart, to check at the next manual run.
- **Concepts:** two new (`concepts.ts`, `// Chapter 14, Lesson 51`): `on-balance-volume`, `vwap`, each FREE. Reused with their lesson named, each checked against the built
  text: `volume` and the five-days-before usual and "this chart draws no volume bars" (Lesson 36), `hindsight` (Lesson 15, never Lesson 3), the size from the loss you accept and
  the stop distance (Lesson 17, as Lesson 24 quotes it), the clock (Lesson 26), the plan (Lesson 28), swing points (Lesson 31), "a wick is not a close" (Lesson 32), the simple
  and exponential lines (Lessons 49 and 50). `divergence` and `confluence` stay unnamed (a later chapter owns them).
- **Pictures** (the UX role's decisions): eight flat drawings, 320 x 160, guide corner free, tokens only, white, muted and amber (no green or red), every caption inside its
  frame: `peekPriceVolume` (Price/lines, Crowd/lines, Running/total, Agree/or not), `climbVolume` (Bitcoin's real closes and daily volume, 8 April to 10 May, the two weeks'
  averages dashed; drawn from the real numbers because the app draws no volume bars), `shopDoor`, `obvSteps` (the five real days, a close, an arrow, the volume and the tally),
  `obvPanel` (each coin's real close and tally under it, the gap marked in coins), `vwapPull` (made-up candles and volume bars, a plain average and a VWAP pulled to the
  biggest crowd), `oneOpinion` (three amber lines on one path, beside a price line and a crowd line) and `countBarsCrowd` (our count in bars). Guides: Pulin `tick`, Berwyn
  `tock`.
- **Delegated decisions:** (1) The draft's card 9 lists a chart and `obvPanel`; a chart card shows the chart, so `obvPanel` is the fallback of both scenes and is not on a
  card in its own right; content role. (2) The pick's tiles are reordered so no right tile leads (the draft listed the three right ones first); content role. (3) The map's and
  the walk's chapter 14 row now show three built stops and one locked title (the checkpoint); workflow role. (4) The lesson count reads "Fifty-one lessons in fourteen
  chapters". (5) No commit, push or PR from this build; workflow role.
- **Ids:** `lesson-price-volume` in the client's `LESSON_IDS`, the server's `LEARN_LESSON_IDS`, `LEARN_ITEM_IDS` and `LESSON_FIRST_STEP`, and the SDK's `LEARN_ITEM_IDS` and
  `LESSON_FIRST_STEPS`. No migration.
- **Percent:** a new built stop lowers the map's percent for everyone who had finished what was there.
- **Rollback:** as Lesson 10: the web app alone may be rolled back; the API alone may not.

### 2026-12-22 — Chapter 14's checkpoint "Checkpoint: indicators in plain words"

`checkpoint-ch14`: ten multiple-choice questions across Lessons 49 to 51 (3, 4 and 3), pass at eight, question-set **version 1**, no context blocks, four options each,
no right-answer position over three (0 x2, 1 x3, 2 x2, 3 x3). Text from note 191, built in the shape of chapter 13's checkpoint. No question has a chart: every number is made up.

- **Questions** (`learn/checkpoints.ts`): what an indicator is, a 4-day line (45), a close above a 20-day line (49); why a 50-day line turns later than a 5-day line, the
  move of a 20-day line for a jump of 12 (0.6), a length for a three-month hold, "leading indicator" (50); an on-balance volume tally (+5,000), price and the crowd
  disagreeing, the one line in the Indicators menu that uses volume (VWAP) (51). Sums rechecked by script in the note.
- **Checked against the built lessons:** Lesson 49's card 3 (a sum drawn from candles, the same line for the same candles and settings), its 20-day sum and "a cross was no
  forecast"; Lesson 50's "each close is one twentieth", "a line far shorter than your hold mostly shows noise", "sooner tends to mean more false alarms"; Lesson 51's up adds,
  down takes off, level changes nothing, "less crowd behind it" and VWAP as the Indicators menu's one volume line (`catalog.ts` has no other volume line and no on-balance
  volume). **Corrections:** Question 9's option 1 said "she" with no one in the stem, so it reads "so it is safe to size up"; Questions 6 and 7's right options were the
  longest, so they are trimmed and a distractor each is lengthened. No question repeats a lesson quiz (the test passes). The draft's "Lesson 3" credit for hindsight
  is not used (no question names it).
- **Ids:** `checkpoint-ch14` in the client's `CHECKPOINT_IDS`, the map, the landing walk, the server's `LEARN_ITEM_IDS`, `LEARN_CHECKPOINT_IDS` and `CHECKPOINT_VERSION`,
  and the SDK's `LEARN_ITEM_IDS` and `CHECKPOINT_VERSIONS`. No migration.
- **The map and the pages:** the checkpoint closes chapter 14 and no stop is "coming soon"; the walk's fourteenth card reads "Chapter 14 · 4 of 4 done" and is ticked (all
  fourteen cards carry the check). Passing it opens no chapter (none is written after it), so its result says "More chapters are on the way". The lesson count stays
  "Fifty-one lessons in fourteen chapters".
- **Delegated decisions:** (1) The corrections above. (2) Version 1, as the other chapters. (3) No new chart field: the checkpoint has no chart (`ChartScene.lines` came
  with Lesson 49). (4) No commit, push or PR from this build; workflow role.
- **Percent:** the map's percent moves down by a point for everyone who had finished what was there (the checkpoint is a new counted stop).
- **Rollback:** the web app alone may be rolled back. The API alone may not: an older API refuses the new checkpoint's pass (400), which the app keeps on the
  device and sends again once the API is back.
