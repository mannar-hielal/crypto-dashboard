# UI Reproductions

> **Owner:** Mannar Hielal · **Written:** 2026-09-28 (in the test implementation plan) · **Own file since:**
> 2026-09-30, when that plan was retired with every item done.
>
> The step-by-step way to reproduce each Part B section of `docs/TRADING_TEST_PLAN.md` by hand in the app, in
> Part B's learning-path order (Stage 0 → Stage 6). Testers follow them; the guided tours
> (`docs/GUIDED_TRADE_MVP.md`) take their steps from them. Where a section has a scenario in code
> (`apps/client/src/guide/scenarios/`), the scenario is the reference and Playwright runs it.

## Conventions

- **Where.** Local dev `http://localhost:5173/…` (server on `:3001`) or production `https://cryptopapertrade.com/…`.
  Exact numbers need the local fake feed; on live prices each step gives the formula or the tolerance ("Live: …").
- **The fake feed.** `pnpm dev:e2e` starts the fake Bybit feed (`:4010`), the server pointed at it and Vite
  (`scripts/devE2e.mjs`; the test hooks are on only with `TEST_HOOKS_SECRET` set). In the steps,
  `feed quote spot BTCUSDT bid=49999.9 ask=50000` is shorthand for `pnpm feed quote …`;
  `apps/server/src/tools/feedCtl.ts` lists every control (`quote`, `path`, `funding`, `klines`, `drop`, `stall`,
  `reset`). Steps that use it are marked **(fake feed)** and are skipped by the guided tour.
- **A step** reads `n. [anchor] action → Expect …`, followed by _Explain_ — the learner bubble text. `[anchor]` is
  the control's `data-guide` name (`apps/client/src/lib/guideAnchors.ts`); a backticked word after it is the
  anchor's key, as in [account.tab `assets`].
- **Rounding.** Worked numbers with a third decimal (94.445, 505.225) show rounded by the display formatter, so they
  are written "≈". Tests assert the exact Decimal from `GET /api/paper/state` and the screen with a one-cent
  tolerance.
- **"Isolated 10×"** as a precondition: open the leverage chip (`Cross 10x ▾` / `Isolated 10x ▾`) → **Isolated** tab
  → leverage 10 → **Confirm**. New accounts start in **Cross** (BP-5); every worked number of Sections 1–4, 14 and 15
  assumes Isolated.
- **Manual check (M)** under a section is what no test can judge (sound, feel, email rendering): re-run it on a
  release that touches the files it names, and date it in the row's notes.

## Stage 0 — Getting in

### 19 — Account flows (19.1–19.8, 19.13–19.19)

**Manual check (M).** The email itself (Resend delivery, how the message renders in Gmail / Outlook). Manual option:
one real sign-up on production per auth release with a personal address — check the verify and reset emails
arrive, render, and their links open the right page. Frequency: per release touching `EmailService.ts` or the auth
pages.

**UI reproduction** — start `http://localhost:5173/register` (local dev) or `https://cryptopapertrade.com/register`.
Preconditions: signed out; on local dev without `RESEND_API_KEY` the verify link is in the server log line
`📧 [DEV] …` (or, with the test hooks on, `GET /api/test/outbox?to=<email>` with the `x-test-hooks-secret` header).

1. [auth.register.username] type `ab` → Expect a field error under Username ("at least 3 characters"); the button is
   not stuck on "Creating account…". _Explain: "Usernames need 3–20 letters, numbers or underscores."_
2. [auth.register.username] type a valid name, [auth.register.email] your email, [auth.register.password] a password
   → [auth.register.submit] click → Expect the "check your email" page (`/unverified`). _Explain: "We send a link to
   prove the email is yours."_
3. Open the verify link → Expect "verified". Open the same link again → Expect an "invalid or already used" message,
   not an error page. _Explain: "Each link works once."_
4. [auth.login.email] / [auth.login.password] → [auth.login.submit] → Expect the dashboard. Reload → Expect you are
   still signed in. _Explain: "Your session survives a reload."_
5. [nav.user-menu] → [nav.settings] → change the username → [settings.username.save] → Expect the new name in the
   menu. _Explain: "Settings holds your profile, password, export and deletion."_
6. [settings.export] → Expect a `.json` download. [settings.delete] → [settings.delete.cancel] → Expect nothing
   changed. _Explain: "Export gives you a copy of your data; deletion is permanent."_
7. [nav.sign-out] with the network off (devtools → Offline) → Expect the signed-out page. _Explain: "Signing out
   works even without a connection."_
8. `/forgot-password` → [auth.forgot.email] an address that has no account → [auth.forgot.submit] → Expect the same
   message as for your real address. _Explain: "We never reveal whether an email has an account."_

### 8 — Account Settings modal (8.1–8.13)

**UI reproduction** — `http://localhost:5173/dashboard/usdt/BTCUSDT`, signed in.

1. [account.settings] click (⚙️ in the Order & Account Management header) → Expect "Account Settings". _Explain:
   "Account settings holds your paper account's name, fees and the reset."_
2. [acct-settings.name] try to type → Expect nothing changes (read-only). [acct-settings.fees] → Expect `Spot 0.1%`
   and `Perpetual 0.055% taker · 0.02% maker`; no leverage field. _Explain: "These are Bybit's VIP-0 fees. Leverage is
   set per symbol on the order form."_
3. [acct-settings.reset] click once → Expect "Confirm reset?". Wait 3 s → Expect "Reset account" again, nothing reset.
   _Explain: "Reset needs a second click within 3 seconds, so it can't happen by accident."_
4. [acct-settings.reset] twice within 3 s → Expect the modal closes; balance `10,000.00`; Positions, Orders and
   Journal empty. _Explain: "A reset gives you a fresh 10,000 USDT account."_
5. Reopen, click reset once, click outside the modal, reopen → Expect "Reset account" (confirm cleared).
   [acct-settings.done] → Expect it closes.

### 14.1 — Market URLs and the Trade menu (14.1.1–14.1.10)

**UI reproduction** — signed in, `http://localhost:5173/dashboard`.

1. Open `/dashboard` → Expect the address bar becomes `/dashboard/spot/BTC/USDT` (or your last market). _Explain: "The
   address always names the market you are looking at, so you can bookmark it."_
2. [nav.trade-menu] → option **USDT Perpetual** → Expect `/dashboard/usdt/BTCUSDT`, a ✓ on the current market.
   _Explain: "Spot trades the coin; USDT Perpetual trades a contract with leverage."_
3. Browser **Back** → Expect Spot again, without a page reload (the chart doesn't flash). _Explain: "Back and forward
   move between markets."_
4. Type `/dashboard/spot/btc/usdt` → Expect `/dashboard/spot/BTC/USDT`. Type `/dashboard/spot/PEPE/USDT` → Expect your
   active pane's market.
5. Sign out, open `/dashboard/usdt/ETHUSDT`, sign in → Expect you land on `/dashboard/usdt/ETHUSDT`.
6. Open `/chart` signed out → [nav.trade-menu] → USDT Perpetual → Expect the chart switches, the address stays
   `/chart`.

### 10.1, 10.2, 10.3, 10.5 — Multi-chart layout

**Manual check (M).** The feel of the animated border and glow (smoothness) — M, eyeballed per UI release; the
static result is in the visual baseline.

**UI reproduction** — signed in, `http://localhost:5173/dashboard/spot/BTC/USDT`.

1. [layout.picker] (grid icon, right side of the symbol bar) → Expect 5 layout icons. _Explain: "You can watch up to
   four charts at once."_
2. [layout.option `2h`] → Expect two side-by-side charts, each with its own header. _Explain: "Each pane has its own
   symbol and interval."_
3. Click the right [pane `1`] → Expect a purple border on it; the order form's symbol follows it. _Explain: "The
   order form always trades the active pane's symbol."_
4. [pane.header.symbol] on the left pane → ETH → Expect only the left pane changes. [pane.header.interval `5m`] on
   the right pane → only the right pane changes.
5. Watch [pane.header.price] and [pane.header.dot] → Expect a live price and a green dot; switch devtools to Offline
   → Expect the dot turns grey.
6. [layout.option `4`], click pane 4, then [layout.option `2h`] → Expect pane 2 active, no error. Reload → Expect the
   2h layout is still there. [layout.option `1`] → Expect no pane header.

### 10.6 — Indicator panes and legends (10.6.1–10.6.13)

**Manual check (M).** How the panes share the height on a phone (375 px) and in the 4-chart layout, and whether the
overlay legend rows stay readable over the candles — M, eyeballed per UI release that touches
`components/indicators/` or `ChartPanel.tsx`.

**UI reproduction** — signed out is fine, `http://localhost:5173/chart`.

1. [indicator.menu] → [indicator.option `momentum`], twice → Expect two panes under the price pane, each with its
   own price scale and a dashed zero line, and a `Mom 10 close` header at its top-left. _Explain: "Each oscillator
   gets a pane of its own, so its scale never squashes another one."_
2. [indicator.menu] → [indicator.option `macd`], twice → Expect two more panes; each header reads
   `MACD 12 26 close 9 EMA EMA` then three values — histogram, MACD, signal — in their colours.
3. Move the mouse across the bars → Expect every header's values follow the bar under the crosshair; move it off the
   chart → Expect the newest bar's values. _Explain: "The legend reads the bar you point at."_
4. Hover the first MACD header → Expect ⚙, 👁 and ✕ to appear. [indicator.settings] → fast 5, Apply → Expect the line
   and the header (`MACD 5 26 …`) change at once, no reload.
5. [indicator.toggle] on a Momentum header → Expect its pane goes and its row waits, dimmed, under the price legend;
   click the eye there → Expect the pane comes back in the same place.
6. [indicator.remove] on the first MACD header → Expect its pane and header are gone. Reload → Expect the same panes.
7. Drag a pane separator → Expect the panes resize and every header stays at its pane's top. Add another indicator
   → Expect the drag is undone: the price pane at least half, the indicator panes all the same height.
8. [toolbar.tool `trend-lines`], click twice inside a Momentum pane → Expect nothing is drawn; click twice in the price
   pane → Expect a trend line, selected, and the toolbar back on the cursor.

### 10.7 — Drawing tools (10.7.1–10.7.22)

**UI reproduction** — `/chart`, no sign-in, 1m. The library is the fork in `apps/client/src/vendor/` (0.4.0).

1. [toolbar.tool `trend-lines`], click twice in the price pane → Expect the line while you move to the second point,
   then the line placed and selected (anchors shown) and the cursor tool active again. _Explain: "Like TradingView:
   one drawing, then back to the cursor."_
2. Same tool, double-click on one spot, then click elsewhere → Expect the line from the first spot to the second, none
   of zero length.
3. With a tool, click on the price axis → Expect nothing placed.
4. Drag an anchor of the line → Expect it moves and the chart doesn't scroll while you drag.
5. Right-click [toolbar.tool `annotations`] → [toolbar.subtool `text`], click in the price pane → Expect the editor;
   type, **Cancel** → Expect the old text ("Add text"); double-click the text, type, **Save** → Expect the new text;
   reload → Expect it is still there.
6. Switch the interval to 5m and back → Expect the drawings stay where they were in time.
7. Right-click [toolbar.tool `bin`] → [toolbar.subtool `eraser`], click a drawing → Expect it is gone; a locked one
   stays.
8. 2-chart layout, same or another symbol: select a drawing in each pane in turn, press Delete → Expect only the pane
   clicked last loses its drawing.
9. Click [toolbar.tool `stay-mode`] (pencil with a lock, above Remove) → Expect it turns purple, tooltip "Stay in drawing
   mode: on". Draw two trend lines in a row → Expect the tool stays armed after each, nothing selected; reload → Expect
   the switch still on. Click it again, draw a line → Expect back to the cursor with the line selected. _Explain:
   "TradingView's lock for drawing many lines without re-picking the tool."_
10. Draw two lines, drag one, then Ctrl/Cmd+Z three times and Ctrl/Cmd+Y → Expect the drag, then each line taken back
    one at a time, then put back. _Explain: "One undo per thing you did, as in TradingView."_
11. Select a line, Ctrl/Cmd+C, Ctrl/Cmd+V → Expect a copy a little right of and below it, selected.
12. Press Alt+H (⌥H on a Mac) → Expect the horizontal line tool armed and shown on the Trend Lines button; open
    [toolbar.tool `trend-lines`]'s caret → Expect "⌥H" / "Alt+H" dimmed on its row.
13. Click [toolbar.tool `magnet`]'s caret → Strong magnet; place a horizontal line near a candle → Expect it on the
    candle's open, high, low or close.
14. Click [toolbar.tool `bin`] → Expect "Remove N drawings", "Eraser"; pick Remove → Expect a confirm; Cancel → nothing
    removed; again → Remove → all gone; Ctrl/Cmd+Z → all back.
15. Select a line → Expect [drawing.toolbar] at the top of the chart: colour, width, style, settings, lock, remove,
    More. Pick red, 3px, dashed → Expect the line changes. Drag the toolbar by its handle, reload, select → Expect it
    where you left it.
16. Right-click the line → Expect Settings…, Clone, Copy, Bring to front, Send to back, Lock, Hide, Remove. Settings…
    → Expect Style and Coordinates tabs; tick Extend Right, Ok → Expect the line runs to the right edge.
17. Draw a Table, click it, click a cell → Expect a text field over the cell; type, Enter → Expect the text in the
    cell; click it again, type, Esc → Expect the old text.
18. Draw a Long Position, right-click it → Expect "Create limit order…" after Copy, in its own group (not on the
    line from step 16). Pick it → Expect the order form on Limit, Buy, the entry as the price, the target as TP, the
    stop as SL and the tool's qty in coins; nothing placed. Repeat with a Short Position → Expect Sell. On a phone,
    tap the position, More → Create limit order… → Expect the form sheet to open filled in, its Price field showing.
19. Signed in, draw a Long Position, Settings… → Expect Inputs first: account size = your balance, the symbol's
    leverage. Change the Profit level ticks → Expect its price to follow; switch Risk to USDT → Expect the same risk
    in USDT; Ok → Expect the box and the Qty label to follow. Style → untick Qty, tick Always show stats, Ok → Expect
    the stats without hovering, with no Qty.

### 5 — Symbol pair icons (5.1–5.8)

**UI reproduction** — signed in, `/dashboard/usdt/BTCUSDT`, one BTC and one ETH position open (Stage 3 shows how).

1. [symbolbar.symbol-picker] → Expect each row shows the coin icon with a small USDT badge. _Explain: "Every pair is
   a coin quoted in USDT."_
2. [account.tab `positions`] → Expect the BTC row shows the BTC icon and the ETH row the ETH icon, whichever pane is
   active.

### 9 — Sell / Buy prices and spread (9.1–9.10)

**UI reproduction** — local dev with the fake feed (`pnpm dev:e2e`), signed in, `/dashboard/spot/BTC/USDT`.

1. `feed quote spot BTCUSDT bid=49999.9 ask=50000` **(fake feed)**.
2. [trade.side.sell] → Expect `49,999.9`. [trade.side.buy] → Expect `50,000.0`. _Explain: "Sell shows the best bid —
   what a buyer pays you now. Buy shows the best ask — what a seller asks."_
3. [trade.spread] hover → Expect `0.1` and the tooltip `Bid: 49,999.9 · Ask: 50,000.0` (every price at the coin's tick). _Explain: "The spread is the
   gap between them — the cost of trading at market both ways."_
4. `feed stall spot ms=40000` **(fake feed)**, wait 30 s → Expect `—` in the spread and the Market button disabled.
   On live prices: devtools → Offline instead.
5. Two panes, right pane ETHUSDT; click it → Expect Sell / Buy switch to ETH's prices at once.

Live prices: Sell < Buy, usually one tick apart (BTC tick 0.1); the tooltip values must equal the two buttons.

### 14.1.11–14.1.15 — A visitor on `/chart`: trading needs an account

**UI reproduction** — start `http://localhost:5173/chart` (local dev) or `https://cryptopapertrade.com/chart`.
Preconditions: signed out (a private window).

1. Look at the order form and the Orders & Account panel → Expect both dimmed under "Paper trading needs a free
   account." and a **Sign in to trade** button; nothing under them reacts to clicks or Tab; no sync icon after the
   layout picker. _Explain: "Charts are free for everyone; trading needs a free account so your trades are saved."_
2. DevTools → delete a `[data-guide="lock.overlay"]` node, or remove `inert` from the panel → Expect the lock back at
   once. Network tab → Expect no `/api/paper` request. _(testers only)_
3. [nav.trade-menu] → USDT Perpetual → [lock.sign-in] → Expect `/login`. Sign in → Expect
   `/dashboard/usdt/BTCUSDT`, the panels usable. _Explain: "You come back to the market you were looking at."_
4. Hover the sync icon (cloud) after the layout picker → Expect a tooltip on the account sync and its state.
5. Phone width → Expect [trade.mobile.buy] / [trade.mobile.sell] dimmed and not tappable, with the account panel's
   one-row **Sign in to trade** just above them.

### 14.1.16–14.1.19, 14.1.21 — A visitor and the learning path: the map behind a sign-in card

**UI reproduction** — start `http://localhost:5173/chart`, signed out (a private window).

1. Look left of **Sign in** → Expect the learning path button [nav.learn], with no dot. _Explain: "Anyone can see
   what the lessons cover."_
2. [nav.learn] → Expect the drawer "Crypto trading path", the map dimmed under a card [lock.prompt]: "Learn to trade,
   step by step", "Lessons need a free account, so your progress is saved.", **Sign in to start learning** and
   **Create a free account**. A click on the map does nothing; Tab goes round ✕ and the card's two controls; Esc or a
   click beside the drawer closes it.
3. Network tab → Expect no `/api/learn` request and no 401. Remove `inert` or the overlay in DevTools → the lock
   comes back. _(testers only)_
4. Open `/blog` → [nav.learn] sits left of **Live Chart** and opens the same drawer over the page; so does
   [nav.product] → **Crypto path** (a phone: [nav.menu] → Product → Crypto path). The address doesn't change. The page
   behind doesn't scroll, Esc returns the focus to the bar's button, and the browser's Back closes the map.
5. [lock.sign-in] in the drawer → sign in → Expect the dashboard with the map open, unlocked. Signed out again:
   [lock.secondary] → `/register`; its **Sign in** link → sign in → the same.
6. Signed in on `/chart` (14.1.20) → Expect the map to show the account's own progress, and the welcome card on a new
   account.

**Manual check (M).** At 375, 412, 768, 820 and 1440 px, and a phone held sideways: the public header's links stay on
one line beside the button, the card is whole in the drawer and no page scrolls sideways. Frequency: per release
touching `components/dashboard/SignInLock*`, `learn/PathDrawer*` or the public header.

### Learning path — Lessons 1, 2 and 3, and the Blog (no Part B rows yet)

**UI reproduction** — a new account on `http://localhost:5173/dashboard/spot/BTC/USDT` (local dev; the history
charts need the real Bybit feed, the fake feed draws its own candles) or production. The content is
`apps/client/src/guide/lessons.ts`; the Blog's articles are `apps/client/src/blog/posts.ts`. The unit tests hold their rules.

1. [learn.card.start] → Expect **Lesson 1 · Up, down and your first trade**, screen 1 of 22 (rewritten 2026-11-16): the
   dark stage, the real photo of Laszlo Hanyecz with the two pizzas ([lesson.photo], credited "Photo: Laszlo
   Hanyecz", no guide), and the lines one by one ("22 May 2010 · Florida" … "Back then, those coins were worth about
   $41." … "Those same coins later passed $1 billion. Prices move. A lot."). [lesson.next] stays hidden until the
   last line is in, then shows full width as **Continue →** with one shine. Enter (or a tap on
   [lesson.beats]) during the reveal → every line at once, still on screen 1; reduced motion → every line at once,
   no shine (M). → **Meet your guides** (Pulin from the left, Berwyn from the right; "In the next 9 minutes you'll
   learn:" and three ✓ lines), then **Continue →**. On every card and question of Lessons 1–3 the main button
   says **Continue →** and the link under it **← Back**; the summary's button says **Finish lesson** (2026-11-17).
   No `**` or `*` shows anywhere: those words are bold or italic (**Buy**, **Sell**, **long** …).
   - Screens 3–4: **Up or down, you can win** (the picture on top, 2026-11-17: three panels, a green line that
     climbs "▲ up wins", a red one that slides "▼ down wins", a grey one sideways "≈ flat"), then **Buy and Sell** (the
     picture: a coin and a banknote, a green arrow "Buy: pay $, get coin" and a red one "Sell: hand coin, get $") with
     [lesson.practice `practice-buy`] **Try a
     buy on the real chart** → Expect the sheet to step aside, `/dashboard/spot/BTC/USDT`, the tour ring on the
     form's Buy (a phone: on the bottom bar's **Buy / Long**), Market, USDT, 100, Place; after the order → Expect
     **What just happened** (2026-11-17): the ring on the account panel's [account.tab `assets`], then on Bitcoin's
     [assets.row `BTC`] ("You paid $100; you hold a hair less (about $99.90 of Bitcoin)…", Avg cost "fee included") and
     its [assets.row.upnl `BTC`] ("…if you sold right now, before the selling fee."), the last bubble's button
     **Back to the lesson** → Expect
     the lesson back on screen 5. ✕ / Skip at any point → the lesson back on screen 5 as well.
   - Screens 5–6: **Quick check** (Choose buy or sell): the BTC chart frozen on 23 Oct 2023 under a dashed
     "Your plan" line at $31,000, the plan line under it, then Buy (green) and Sell (red) side by side. ← / → move
     between them. Pick Buy → Expect ✓ on Buy, "Right." and the Why (the plan, not the price), then the candles
     play on to 9 Nov with "What happened next (the plan doesn't depend on it)". Pick Sell instead → ✕, "Not
     quite." and the Why, Continue disabled, and [lesson.retry] **Try again** → the pick cleared and the chart
     frozen again; Buy then → Continue enabled. Screen 6: the 5 Aug 2024 exit at $58,000 ("Your exit line") → Sell.
   - Screens 7–14: **Going long** (practice-long on `/dashboard/usdt/BTCUSDT`, then **What just happened**:
     [account.tab `positions`], the [positions.row `linear:BTCUSDT`] row: "…Unrealized P&L moves with the Mark
     Price. It becomes real when you close the position with the ✕ (Close) at the end of the row.", **Back to the
     lesson**), **A real long** (spot candles since 2026-11-17: markers "Buy $27,500" 2 Oct 2023, "Sell $73,079" 13
     Mar 2024), **The result**: the text, then [lesson.math]: Pulin in round glasses says "Let's do the math.", six
     numbered steps ("1. Price rise 73,079 − 27,500 = 45,579" … "6. Keep 99.8% after fees $2,657 × 0.998 ≈ $2,652")
     and [lesson.math.answer] "➜ Bitcoin rose about 166%. After fees, your $1,000 became about **$2,652**: about
     **$1,652 profit**." (no hindsight line), **Close it to keep it** ("…the ✕ (Close) at the end of your position
     row."; the picture: "open: on paper" +$120? over a dashed wobble, **Close** →, "closed: real" +$120 framed in
     green with a lock), **Going short** (the picture: a price falling from "1. sell the borrowed game: $60" to "2. buy
     one back: $40, return it", the gap "you keep $20"): the text, then [lesson.analogy] Berwyn in glasses ("Think of it as borrowing. A friend
     lends you a $60 game…", with "Here nothing is borrowed: a perpetual is a contract that follows the price. You put up a deposit,
     called margin…", ending "While open, you pay or receive a small funding fee."), no exchange between the guides, then practice-short on `/dashboard/usdt/ETHUSDT` (the
     form's Sell / Short, a phone's **Sell / Short**; then **What just happened** on [positions.row
     `linear:ETHUSDT`], "…close it with the ✕ (Close) at the end of the row."), screen 12 **Quick check** (what opens a trade that wins if the price falls) → **Sell, which opens a short**, **A real short** (10 Nov 2021 → 18 Jun 2022), **The catch**: Berwyn in glasses works out
     the 0.01 BTC short in five steps ($648.94 → $189.65, $459.29, 70.8%), "➜ Bitcoin fell about 71%…", then
     Berwyn's line "Now the catch: …" (no ceiling; the exchange closes a losing short before your margin runs out
     (liquidation), and that margin is lost).
   - Screen 15: **Quick check** (long, short or stay out) → "Stay out for now" is right; screen 16: **Your call**.
   - Screens 17–19: **The market never sleeps** (the picture: a moon, a week of day bars, the shop's filled only by
     day and empty on Sunday, crypto's full every day, "crypto: open 24/7"; Berwyn's line: [lesson.term `slippage`] is a button that opens
     its peek; Read more → _Price swings_, always open), **Smaller coins swing harder** (the SOL chart above the
     text, "−29%"; then Pulin's math: "182.57 − 129.70 = 52.87" … "29.0%"), **Big swings, big risks**
     ([lesson.term `rug-pull`]).
   - Screen 20: **Try it on the real screen** (on a phone too; "…buy a little Bitcoin on the live chart, then show
     you what changed in your account. Selling it is its own practice on the learning map.") → [lesson.try] → the
     buy tour, then its **What just happened** (the same three bubbles as the practice buy, the last one's button
     **Finish**), the lesson waiting through both → back on screen 21. No sell tour follows (2026-11-17).
   - Screen 21: **What you learned**: five lines, only the last with [lesson.recap] Read more, and the highlight
     "Decide when and why before you click." with no Read more. **Finish lesson** → screen 22, **Lesson 1 done**: the
     ribbon, the journal line, the rating, [lesson.teaser] "Next: where Bitcoin came from…", and
     [lesson.next-lesson] **Lesson 2: Money nobody controls** with "Finish for now". Signed in, either button → Expect
     the streak screen first ([lesson.streak]: the flame, "N-day streak" counting up, this week's dots, "Come back
     tomorrow to keep it going"), then [lesson.streak.continue] does what was pressed (M). A guest goes straight on.
2. Lesson 2 · **Money nobody controls** (rewritten 2026-11-16; a sneak peek card added 2026-11-22), 22 screens → Expect the cold open drawn, no photo
   and no guide: the Bitcoin mark and the beats ("3 January 2009 · The first block" … the Times headline … "Someone wrote it into the record on purpose. Why?"; it no longer announces the lesson, 2026-11-22), then **Continue →**. Then **What you will learn** (a numbered path of four stops: Why it exists, One ledger copied, Nodes and blocks, No one in charge, Berwyn pointing; then four numbered lines), then **From the price to the
   thing** (Pulin and Berwyn), **2008: trust broke**, **A paper, then a block**, **One record, many copies** (the dotted world map; [lesson.term `ledger`] → a peek with no
   "From" line; [lesson.term `node`] → "A computer that keeps a full copy…", no Read more: since 2026-11-18 a peek has
   no article behind it), **Your call** (one copy disagrees with thousands; screen 7) → "The thousands of copies that agree" is right, and the Why says nobody accepts a copy that doesn't match the others; **Sending bitcoin**, **Two checks, then a block**, **Sealed by hard
   work** (the picture, 2026-11-17: three blocks, Block 1's "pays 5 → 9" and its fingerprint changed, red, the links
   after it crossed out ✕, "change one: redo every block after"), **The hash links the chain** (the picture: three
   blocks, each one's "prev" the fingerprint of the block before, amber arrows, "# = a block's fingerprint").
   - Screen 12, **Quick check** (Drag and drop): numbered slots 1–5, the steps below. Tap a step → it's ringed
     ([lesson.step], aria-pressed); tap [lesson.slot `0`] → it lands there; tap a filled slot → it goes back. With a
     mouse, drag a step onto a slot. [lesson.check] stays off until all five are placed; then ✓ / ✕ per slot,
     "Right." / "Not quite." and the Why (sign, check, bundle, seal, share). Not quite → [lesson.retry] **Try
     again** empties every slot; Continue stays off until the order is right. ← Back off a wrong board and
     Continue again → the board empty, never showing the right order.
   - Screen 14, **Quick check** (Match boxes): two columns; tap [lesson.match-term `0`] then a meaning → both show
     ①; tap a paired box → the pair undone. [lesson.check] → ✓ / ✕ per pair and the Why; not quite →
     [lesson.retry] **Try again** undoes every pair (2026-11-17).
   - **No borders**, **Liquidity, briefly**, **Money that runs code**, **NFTs, briefly**, then the features **Quick
     check** (Match boxes: Decentralized, Fixed supply, Open to check, Borderless).
   - Screen 20, **Try it** (any screen size): the blockchain piece in the sheet; [article.chain.change] → the later
     blocks break, [article.chain.reset] mends them; [lesson.try] Continue.
   - Screen 21, **Why Bitcoin exists**: four plain numbered lines, the first "Bitcoin was made so people
     can pay each other online without trusting a bank in the middle.", the last "No one is
     in charge: the network agrees." (no Read more since 2026-11-18), shown at once (no story, no Bitcoin
     mark: dropped 2026-11-17), and **Finish lesson** ready straight away. Screen 22: the close,
     [lesson.teaser] "Next: why prices swing so hard…", [lesson.next-lesson] **Lesson 3: News, swings and traps**.
3. The interactive pieces, now on the Blog (`/blog/bitcoin-network`) and as Lesson 2's Try it: in _Many notebooks, no Nora_, [article.gossip.send] → the
   dots light ring by ring (1, 8, 64), all at once with reduced motion; [article.balance.try] → "✗ Rejected by every
   node: 9 is more than 6."; [article.stamp.try `sofia`] → the amber stamp rises into the checker's outline, ✓;
   [`sam`] → ✗; [article.chain.change] → the later blocks break; [article.answer.tile `lose`] → its answer shown. In
   _Mailboxes and keys_ (now "practised in a later lesson on keys and custody"): [article.mailbox.step `2`] → the
   stamp seated, ✓; [article.scenario.try `phone`] → "✓ Type your recovery words…".
4. Lesson 3 · **News, swings and traps** (rewritten 2026-11-16; a sneak peek card added 2026-11-22), 25 screens → Expect the cold open **One Bitcoin for
   $8,200** (kept) and **Continue →**; **What you will learn** (a numbered path of four stops: Swings both ways, News and hype, Thin or deep, Check the coin, Pulin pointing; then four numbered lines); **Why so much?**; **Big swings, both ways** (May 2021, "as low as $28,800 on Bybit's perpetual chart", "It can swing up just as
   hard, often without warning, so no one can reliably time it.", then Berwyn's math in
   glasses, "42,900 − 28,800 = 14,100" … "32.9%", "➜ … about **33%**: a third.", Read more → `price-swings#size`); **News moves it, fast**; **Same news, either way** (the halving chart: "Halving"
   20 Apr 2024, "$58,299", "$71,437"); then **Your call**: the ETF chart stopping on 10 Jan 2024, answer → it plays on
   to 23 Jan, "−14.5%", and the Why names the halving.
   - Then **The power of hype** (Berwyn worried: a warning), **Thousands of deals, one candle** (the body, open and close, green or red), **Wicks: the highest and lowest**, **Quick check** (opened $100, reached $120, closed $90) → **Red: it closed below where it opened**, **A market shock**
     (FTX: "FTX in trouble" 8 Nov 2022, "$15,892"; no math since 2026-11-17: the text gives the 23%), **A plan beats panic**, **Quick check** (a shock after you bought with a plan) → **Get out where your plan said you would**, **Up, then down**
     ("$63,588" 13 Apr 2021, "$29,765" 20 Jul; Berwyn's math, "53.2%"), **Thin or deep** (Read more → `exchange-price#liquidity`), **The $8,200 moment**,
     **Bitcoin is deep**.
   - **Quick check** (Match boxes: four situations to what usually happens), **A rug pull** (worried, no named
     token), **Check before you trust** (Read more → `spot-a-scam#checklist`), **Quick check** (Drag and drop: a rug
     pull's five steps in order).
   - Desktop: **Try it** → [lesson.try] Show me → the primer's three tasks, then the summary. A phone gets Continue
     and "needs a larger screen" (the primer's hover steps).
   - **What moves a price**: four plain lines and "Your plan decides, not the headline."; the close with no
     teaser and one button, [lesson.finish] **Finish lesson** (2026-11-17; the map's practice stops, buy then sell, come next).
5. [nav.learn] (the Route icon beside the avatar) → Expect two tabs, **Path** and **Habits** (the old Library tab
   went to the Blog on 2026-11-18); [path.tab `habits`] → the habit badges. Open the Blog at `/blog` (the header's
   [nav.blog]) → Expect nine cards ([blog.card]), each with its reading time; [blog.card `exchange-price`] → the article
   in a readable column with [blog.back] "← Blog", the sources folded, two [blog.more] cards.
   On the article page, in **When the queue runs thin**, [article.queue.size] to 10 → Expect the thin queue down to 90; [article.queue.limit]
   → Expect "6 wait unsold". In _Candles, news and big swings_, [article.candle.next] ×5 → Expect "▲ Closed higher…
   green"; [article.swing.size `1000`] → Expect "$1,000.00 became $671.30 at the low: −$328.70 (−32.9%)". In
   _Check before you trust_, the red-flag sorter → Expect a Why after every pick and "3 red flags…" once all six are in.

**Manual check (M).** The pictures and the guides' faces at 375, 412, 820 and 1440 px (nothing clipped, the
presenter never over the scene); every picture above its card's text; the guides' round glasses on the math and
the analogy, and the math's steps (a sum wraps under its label on a narrow phone, never a sideways scroll). Frequency: per release touching `guide/LessonArt.tsx`, `guide/art/` or the lessons.

### Learning path — Chapter 2, Lesson 5 "Coins and tokens: who has their own road" (no Part B rows yet)

**UI reproduction** — as for Lessons 1–3 (a new account on `http://localhost:5173/dashboard/spot/BTC/USDT`, local dev with the real
Bybit feed for the LINK charts). Pass chapter 1's checkpoint first, or open the map's chapter 2 after testing out.

1. Open the map ([nav.learn]) → Expect chapter 2 **Your crypto toolbox: coins, wallets and the networks behind them**: the
   lessons **Coins and tokens: who has their own road** and **Stablecoins: the coins that try to sit still** (open after the
   checkpoint, one after the other), then the chapter's later stops, ending on its checkpoint.
2. [learn.card.start] the lesson → Expect screen 1 of 17, **What you will learn**: a numbered path of four stops (Coin or token, Token kinds, Altcoins and swings, Check fast gains), Pulin pointing, and four numbered lines (since 2026-11-22; it was the guides' chat). Continue → **A coin has its own road** (a coin on a road, a signpost "Its blockchain"; the
   word _coin_ is a tappable term opening a peek), **The road needs upkeep** (a coin at a toll booth, "paid in the coin"),
   **The coins in our market** (eight purple ticker badges BTC ETH SOL BNB XRP ADA AVAX DOGE; LINK in an amber ring, "a token").
3. **What does a coin have?** (Pick the right ones, six tiles): pick the three right ones (**Its own blockchain**, **Pays for its
   road's upkeep**, **Pays the people who keep the road running**) → Check → "Right." Picking a wrong tile → ✕ on it, "Not quite.",
   Try again.
4. **A token uses a road that exists** (Berwyn in glasses, "Think of it as a shop built along an existing road…"), **A token you
   can trade here** (LINK's daily candles), the three jobs (**utility** arcade credits, **security** a share certificate,
   **governance** a vote), then **Match each token to its job** (Match boxes, three pairs).
5. **Altcoins** (a steady green line and a swinging red one), **Two assets, one week** (LINK's candles 29 Jul to 5 Aug 2024 with
   "$13.524" and "−29.9%"; Pulin's six numbered steps ending "LINK fell more than bitcoin. One week is only one example.").
6. **What is LINK?** → **A token**. **Who pays the fee?** → **In ETH, the road's own coin**. **Your call** (a hand-and-coins
   picture) → **Find out who made it and what it is for** (the praised answer); the other two answers give "Not quite." and a
   Why. Then the summary ("Coins and tokens", four points and "You can now…"), the journal line, the rating.
7. Phone (390 px): no sideways scroll; the badges and roads sit inside the picture box.

### Learning path — Chapter 2, Lesson 6 "Stablecoins: the coins that try to sit still" (no Part B rows yet)

**UI reproduction** — as for Lesson 5 (a new account, chapter 1 passed, Lesson 5 done: Lesson 6 opens after it). Local dev with the
real feed for the practice buy.

1. Open the map → Expect Lesson 6 next after Lesson 5. [learn.card.start] it → Expect screen 1 of 17, **What you will learn**: a numbered path of four stops (Steady coins, Three kinds, Park and pay, Not a promise), Berwyn pointing, and four numbered lines (since 2026-11-22).
2. **The steady coin** (a line on a dashed $1.00, the word _stablecoin_ a tappable term), **A ticket for a dollar** (a dollar
   becoming a ticket at a cloakroom counter; Berwyn in glasses: "Think of it as a cloakroom ticket…").
3. The three kinds, one counter each: **Kind 1: dollar-backed** (a vault of money), **Kind 2: crypto-backed** (a vault of coins),
   **Kind 3: rule-based** (an empty shelf and a note), then **What stands behind the ticket?** (Match boxes, three pairs).
4. **Why traders keep them** (a **BTC / USDT** tag with USDT lit up) → the button **Try a buy, paid in USDT, on the real chart** starts the
   spot buy tour; the lesson comes back on the next screen after the review ("Back to the lesson"). **Skip** moves on.
5. **Park your profit** (Pulin in glasses, three numbered steps: 300 − 200 = 100, 100 ÷ 200 = 0.5, 0.5 × 100 = 50%), then
   **Parking a profit, in order** (Drag and drop, four steps: gone up, sold for USDT, price moves, USDT steady).
6. **The catch: the peg can slip** (a drawn line dipping from the $1.00 peg to about $0.87 and back, labelled "drawn example"),
   **"Stable" is a goal** (a vault under a magnifying glass), **A stablecoin at $0.92** → **People doubt it is fully backed**,
   **A key advantage** → **Its value stays steady while you wait for your next move**. **Your call** (a ticket with "+20% a year")
   → **What stands behind it, and who checks** (the praised answer). Then the summary, the journal line and the rating.
7. Phone (390 px): no sideways scroll; the counters and vaults sit inside the picture box.

### Learning path — Chapter 2, Lesson 7 "Your wallet, your keys: who holds them?" (no Part B rows yet)

**UI reproduction** — as for Lesson 6 (a new account, chapter 1 passed, Lessons 5 and 6 done: Lesson 7 opens after them). No practice
trade: nothing here starts a tour.

1. Open the map → Expect Lesson 7 next after Lesson 6.
   [learn.card.start] it → Expect screen 1 of 25, **What you will learn**: a numbered path of four stops (Keys not coins, Who holds the key, Recovery phrase, Hot and cold), Pulin pointing, and four numbered lines (the
   recovery phrase line comes second, before custodial or non-custodial).
2. **A wallet holds keys, not coins** (a key ring beside mailboxes; the word _wallet_ a tappable term; Berwyn in glasses: "Think of it
   as a key ring…"), **Address and private key** (an address panel and a private key panel), **Who is who?** (Match boxes, four pairs).
3. **What a wallet is for** (see, receive, sign), **Mira and Sneaky Sam** (Sam behind glass: 2 BTC and a lock), **The phone in the sea** (ending "Next: how a backup could have saved her.").
4. **The recovery phrase** (twelve numbered slots, no words; "a wallet where you hold the key yourself"), **Three rules for the phrase** (a camera, a cloud and an envelope crossed
   out; the guide looks worried), **Where would you keep it?** (Pick, six tiles, pick three: the paper in a locked drawer, the metal in
   a safe, a second paper copy in a different safe place), **Setting up safely, in order** (Drag and drop, five steps).
5. **Custodial** (a bank holding the key; analogy "a bank account"), **The trade-off** (a locked counter: withdrawals frozen; FTX),
   **Non-custodial**, **Control, privacy, no reset button** ("If you lose the key and its recovery phrase…"). Then **Your call** (two people forgot their login) → **Only the exchange
   user**.
6. **Hot wallets** (a phone with signal bars, tagged _online_), **Cold wallets** (a generic hardware wallet with a screen and two
   buttons, tagged _offline_; a tappable _hardware wallet_ term), **Which wallet for which job?** (Match boxes, three pairs), **Lena**
   → **A hardware wallet, with the recovery phrase written on paper**, **Zoe** → **An exchange account holding only what she trades**,
   **A purse and a safe**.
7. The phrase check (a "wallet support" asking for 12 words) → **Never share them: no real support asks**. Then the summary, the
   journal line and the rating.
8. After three wrong tries on any question the right answer is shown. Phone (390 px): no sideways scroll; the pictures and tags sit
   inside the picture box.

### Learning path — Chapter 2, Lesson 8 "Why sending crypto costs a fee" (no Part B rows yet)

**UI reproduction** — as for Lesson 7 (a new account, chapter 1 passed, Lessons 5 to 7 done: Lesson 8 opens after them). No practice trade.

1. Open the map → Expect Lesson 8 next after Lesson 7.
   [learn.card.start] it → Expect screen 1 of 20, **What you will learn**: a numbered path of four stops (Send to confirmed, Why fees move, A real fee spike, Check the fee), Berwyn pointing, and four numbered lines.
2. **Sending has a price** (coins to a mailbox with a "+ fee" tag; the words _network fee_ a tappable term), **A block is a bus** (a bus
   with six seats, five taken; Berwyn in glasses: "Think of it as a bus with limited seats…"), **Who picks the passengers?** (payments
   in line, each with a "high", "mid" or "low" fee; the words _validator_ and _miners_ tappable), **From send to confirmed** (Drag and
   drop, four steps).
3. **Why a fee exists** (the toll booth again), **Why the fee moves** (five rising bars, "quiet" to "busy"), **Who is who?** (Match boxes,
   four pairs).
4. **A real fee spike** (a line: early April ≈ $4, 20 Apr ≈ $128, 21 Apr ≈ $35, "drawn from reported averages"), **Is it worth it?**
   (Pulin in glasses, four steps: 4 ÷ 200 = 0.02, 0.02 × 100 = 2%, 128 ÷ 200 = 0.64, 0.64 × 100 = 64%).
5. **Cheap chains and pricey chains** (two panels), **A plain send or a swap** (a plain send beside a swap), **What makes a fee higher?**
   (Pick, six tiles, pick three: many people sending, a swap or complex action, asking to be faster), **Busy days** → **Seats in a block are
   limited, so people offer more to get one**.
6. **Plan before you send** (a $40 send with a $12 fee and a magnifying glass), then **Your call** → **Check whether waiting, or a cheaper
   chain, would cost less**. **Two different fees**, **Which costs the most?** → **A swap, sent in a busy hour**. Then the
   summary, the journal line and the rating.
7. After three wrong tries on any question the right answer is shown. Phone (390 px): no sideways scroll; the pictures sit inside
   the picture box.

### Learning path — Chapter 2, practical stop "Find the fee on your trade" (no Part B rows yet)

**UI reproduction** — as for Lesson 8 (a new account, chapter 1 passed, Lessons 5 to 8 done: the stop opens after them), with
the real feed. Also at 390 px. Since 2026-11-28.

1. Open the map → Expect the dumbbell stop **Find the fee on your trade** next after Lesson 8, and Lesson 9 "Trading without a
   middleman: DApps and pools" locked under it. [path.node `tour:find-the-fee`] → Expect the Spot BTC/USDT page and the
   first bubble (a phone: **Buy / Long**; a larger screen: the form's Buy).
2. [trade.type.market] → [trade.amount-unit `usdt`] → type 100 in [trade.amount] → [trade.submit] (the bubble ends "Next, we find
   what it cost you."; under it, what to do when the order is refused: Skip tour, free some USDT, start the stop again).
3. Expect **What just happened**: [account.tab `orderhistory`] → the top [order-history.row] (Side, Type, Fill Price, Status) → its
   [order-history.row.commission] (a Bitcoin amount, "0.1% taker" under it) → the card comparing it with a network fee
   (**One quick question**) → **Check yourself** → **A trading fee for the buy, and a network fee for the send** → **Finish** →
   Expect the stop ticked on the map.
   (On a short phone the Order History table shows one row: the cell's last line can sit partly under the Buy / Sell bar until
   the table is scrolled or the panel dragged up.)
4. Hide Commission with [account.columns] and replay the stop → the Commission step shows "…No Commission column? Turn it on with
   the Customize columns button." and no ring. Phone: the ring brings the Commission cell into view inside the table, with no
   sideways page scroll.

### Learning path — Chapter 2, Lesson 9 "Trading without a middleman: DApps and pools" (no Part B rows yet)

**UI reproduction** — as for Lesson 8 (a new account, chapter 1 passed, Lessons 5 to 8 and "Find the fee on your trade" done:
Lesson 9 opens after them). No practice trade. Since 2026-11-28.

1. Open the map → Expect Lesson 9 next after the fee practice. [learn.card.start] it → Expect screen 1 of 23, **What you will
   learn**: a numbered path of four stops (Using an exchange, DApps and swaps, Pools set prices, Stay safe), Pulin pointing, and
   four numbered lines.
2. **The exchange in the middle** (a company between "you buy" and "they sell"), **What you hand over** (two panels; the word
   _custody_ tappable), **Withdrawals paused** → **No: the company holds the keys, so she cannot for now**.
3. **A machine with no shopkeeper** (a vending machine; _smart contract_ tappable; Berwyn in glasses: "Think of it as a vending
   machine…"), **What is a DApp?** (wallet, website, contract; _DApp_ and _wallet_ tappable), **Web2 and Web3** (two panels),
   **A swap with no order desk** (connect, check, sign), **Your swap, in order** (Drag and drop, four steps).
4. **Two jars instead of a queue** (jars with the ETH and USDC logos; _liquidity pool_ tappable), **Scoop a token, move the
   price** (before 10 and 20,000, after 9 and 22,222; Pulin's four steps: 10 × 20,000 = 200,000, 10 − 1 = 9,
   200,000 ÷ 9 ≈ 22,222, 22,222 − 20,000 = 2,222), **Big pool, tiny pool** → **The
   tiny pool moves your price more**, **Who fills the jars?** (_liquidity provider_ tappable), **What a swap
   costs** (pool fee, network fee, price impact), **Who does what?** (Match boxes, four pairs).
5. **Same app, other chains** (two roads and a bridge), **No help desk** (swapdesk.example ✓ and swapdesc.example ✕; the guide
   looks worried), **Read before you sign** (a wallet asking for "no limit"), **Signatures and revoking** (a permit, disconnecting, **revoke**). Then **Your call** → **Close it, and check on the
   project's official site**, **What should make you stop?** (Pick, six tiles, pick three: the changed address, the recovery
   phrase, the unknown site asking for all of a token), the summary, the journal line and the rating.
6. Phone (390 px): no sideways scroll; the pictures sit inside the picture box.

### Learning path — Chapter 2, practical stop "Try a swap with a practice wallet" (no Part B rows yet)

**UI reproduction** — as for Lesson 9 (a new account, chapter 1 passed, Lesson 9 done: the stop opens after it). Simulated: no
wallet, chain or paper account is touched. At 390, 820 and 1280 px. Since 2026-11-28.

1. Open the map → Expect the dumbbell stop **Try a swap with a practice wallet** between Lesson 9 and the checkpoint, read out as
   "Practice" (not "on the real chart"). [path.node `tour:try-a-swap`] → Expect [swap.panel] where the order form sits (a phone:
   full screen; a tablet: a right-hand sheet), "Practice only: nothing here is real. Separate from your paper account.",
   tabs **App** and **Wallet**, and no field that takes text. The Buy / Sell bar is hidden on a phone.
2. [swap.connect] → [swap.amount `100` or `200`], read You get, Pool fee (0.30%), Price impact (0.50% / 0.99%), Minimum you get,
   Network fees (2 × 0.0001 ETH) →
   [swap.review] → Expect the sheet **Your wallet asks** rising at once over the dimmed app, a dot on **Wallet** ("wants an
   answer" to a screen reader), and the guide's bubble above the sheet.
3. [swap.reject] (or Esc) → "Rejected: this request did nothing. Saying no is always allowed." (after the permission was signed,
   also "The permission you signed before is still there."), the dot gone, the guide still on its step → [swap.ask-again]. Tab
   stays inside the sheet while it asks (from either radio, and after a click on its words); once refused, Tab leaves it. A
   refused revoke also offers [swap.dismiss] **Close**.
4. Pick [swap.limit `unlimited`] (or `exact`) → [swap.sign] → the swap's own request → [swap.sign] → "Waiting for a block…", then
   "Confirmed" → **What just happened**: [swap.tab `wallet`] → [swap.balances] (USDC 400.00, ETH 0.0694 for 100) →
   [swap.receipt] → [swap.permissions] → [swap.revoke] on an open permission (with "only this amount", **Practice Game**'s old one).
5. **Clean up**: [swap.sign] → "Revoked: it can take nothing" → **Finish** → the panel closes, the order form comes back, and the
   stop is ticked on the map (it is ticked once the swap is signed, even if the look is skipped).
6. [swap.close] mid-way → the guide and the panel close; starting the stop again gives a fresh wallet (500 USDC, 0.02 ETH),
   from the map during a run too. Another page and back keeps the wallet.
7. The guide offers no **← Back** onto a connection or a signature already done. On a laptop, the Trade toggle, a position's or
   order's edit pencil and Assets → Sell end the swap guide and do their own job.
8. At 844 × 390 (a phone on its side) the panel scrolls as a whole and the bubble stands beside it, never over the button.

### Learning path — Chapter 2's checkpoint "Checkpoint: wallets, fees and the networks" (no Part B rows yet)

**UI reproduction** — as for Lesson 9 (a new account, chapter 1's checkpoint passed). Since 2026-11-28.

1. Open the map → Expect the crown **Checkpoint: wallets, fees and the networks** at the end of chapter 2, open to test out (no
   chapter 2 stop shows "coming soon" for it any more), and "Chapter 2 · 0 of 8 done" on a fresh chapter.
2. [path.test-out] under chapter 2's first locked stop, or the crown → Expect 10 questions, "1 / 10", each explained once
   answered, no second try.
3. Answer three wrong, seven right → [checkpoint.result] "Not yet", "7 of 10 right", a **Review Lesson N →** button for each
   lesson missed (Lessons 5 to 9; a second miss from the same lesson says "Taught in Lesson N"). [checkpoint.retry] starts again.
4. Answer two wrong, eight right → "Checkpoint passed · 8 of 10 right"; [checkpoint.done] → the map with the crown ticked and the
   rest of chapter 2 open but not ticked; the result says "…and the next chapter is open." (2026-11-30). Reload → still ticked (version 1 saved).
5. Phone (390 px): no sideways scroll.

### Learning path — Chapter 3, Lesson 10 "Your first buy, from cash to coin" (no Part B rows yet)

**UI reproduction** — a new account with chapter 1's and chapter 2's checkpoints passed. No practice trade. Since
2026-11-30.

1. Open the map → Expect chapter 3 **From your money to your order** in amber with dark text, "0 of 7 done", Lesson 10 open
   and six stops "coming soon" after it (with Lessons 11 to 14 built, they follow it and two are "coming soon"). [learn.card.start] it → Expect screen 1 of 17, **What you will learn**: a numbered
   path of four stops (Cash to coin, Check first, The way back, No hurry), Berwyn pointing, and four numbered lines.
2. **Five stops from cash to coin** (key, place, ID, money, order), **Stop 1** (_custody_ tappable), **A lost password** → **With a custodial account: the company holds the key**, **Stop 2** (_centralized
   exchange_ tappable), **Stop 3** (an ID document and a selfie), **Stops 4 and 5** (bank and card to a Buy button), **Two
   ways to pay** → **The bank transfer: $1 instead of $6**.
3. **The other door: a swap app** (_DApp_ tappable), **Read the last screen** (the order summary; Pulin's five steps ending
   193.81 ÷ 60,000 ≈ 0.00323), **The way back** (_stablecoin_ tappable), **Zoe cashes out** (Drag and drop, four steps).
4. **Hurry is the trick** (the guide looks worried), then **Your call** (the same picture, with no advice in it) → **Leave it, and check calmly, ignoring the timer**,
   **Before you press confirm** (Pick, six tiles, pick three: the real address, the total with every fee, the coin and
   amount), the summary, the journal line and the rating.
5. Phone (390 px): no sideways scroll; the pictures sit inside the picture box.
6. Signed out, the landing page's path walk → Expect a third row under chapter 2 running left to right, its amber card
   "Chapter 3 · 5 of 7 done" with no check, two locked stops, and "More chapters on the way" after them.

### Learning path — Chapter 3, Lesson 11 "BTC/USDT: what the slash tells you" (no Part B rows yet)

**UI reproduction** — a new account with chapter 2's checkpoint passed and Lesson 10 finished. No practice trade. Since
2026-12-02.

1. Open the map → Expect chapter 3 with Lesson 11 open after Lesson 10 and three stops "coming soon" (Lessons 12 and 13 follow it once Lesson 11 is done). [learn.card.start]
   it → Expect screen 1 of 20, **What you will learn**: a path of four stops (Two names, Give and get, Coin to coin, The
   price), Pulin pointing, four numbered lines.
2. **Two names, one market** (_trading pair_ and _base currency_ tappable; Berwyn's stall-sign analogy), **One price, read
   it right** (_quote currency_), **What moves on Buy and Sell** (Buy: USDT to BTC; Sell: BTC to USDT), **Which way does
   it go?** → **USDT**.
3. **Zoe's SOL plan** (real SOL/USDT candles up to 24 Sep 2024 under a dashed line at 150) → **Buy**; the chart plays on to
   7 Oct. **How much is that?** (the chart with 152.72 marked; 381.80 and 0.655), **Your turn to convert** (SOL/USDT at 150, 300 USDT) → **2 SOL**. **What a pair is priced in** (_stablecoin_), **Two steady coins**, **Every coin has its own story**.
4. **No direct pair**, **Two trades, two fees** (Pulin's four steps ending 199.80 − 0.20 = 199.60), **From ADA to LINK**
   (Drag and drop, four steps).
5. **Finding a market**, **Where would you find it?** (Match boxes: ETH/BTC to BTC, SOL/USDC to USDC, BTC/EUR to EUR,
   ADA/USDT to USDT), **Your call** → **Compare how much LINK each route would give you**, the summary, the journal line.
6. Phone (390 px): no sideways scroll; the pictures sit inside the picture box.

### Learning path — Chapter 3, Lesson 12 "Two queues and a price" (no Part B rows yet)

**UI reproduction** — a new account with chapter 2's checkpoint passed and Lessons 10 and 11 finished. No practice
trade. Since 2026-12-03.

1. Open the map → Expect chapter 3 with Lesson 12 open after Lesson 11 and three stops "coming soon" (Lesson 13 follows it). [learn.card.start]
   it → Expect screen 1 of 21, **What you will learn**: a path of four stops (The book shows, Work out the spread,
   Offers meet, Big orders cost more), Berwyn pointing, four numbered lines.
2. **Someone in the middle**, **The order book** (two columns: green bids, red asks, best price on top; Berwyn's
   two-queues analogy), **Bids and asks** (_bid_ and _ask_ tappable; the best bid and best ask ringed),
   **Which side is Berwyn on?** → **Among the asks**.
3. **The spread** (15.00 − 14.98 = 0.02; 0.02 ÷ 15.00 ≈ 0.00133), **The first cost of a trade**, **Work out the gap** →
   **20 USDT**.
4. **When two offers meet**, **The last deal is the price** (_price discovery_), **Best price first** (the asks greyed
   out for a buy of 12), **Which offer goes first?** (Drag and drop: 15.00, 15.02, 15.05).
5. **How deep is the queue?** (_market depth_), **Walking the book** (Berwyn's six steps ending 180.22 ÷ 12 ≈ 15.018),
   **Depth is one part of liquidity**, **Same coin, different queues**.
6. **Your call** → **Look at the depth first, then use a smaller order or a limit price**; **Signs of a thin market**
   (Pick, six tiles: a wide spread, few coins near the price, big jumps between levels).
7. **Try it** → Slide the sell size from 1 to 10: the thin queue is eaten down to 94 at 6 coins, and the figure
   reads "slippage −3.17%" (the average, not the worst deal), the busy queue "0.00%" (no minus when it rounds to zero). The summary and the journal
   line follow.
8. Phone (390 px): no sideways scroll; the pictures sit inside the picture box.

### Learning path — Chapter 3, Lesson 13 "Now, or at your price?" (no Part B rows yet)

**UI reproduction** — a new account with chapter 2's checkpoint passed and Lessons 10 to 12 finished, on
`http://localhost:5173`. One optional practice buy (paper money). Since 2026-12-19.

1. Open the map → Expect chapter 3 with Lesson 13 open after Lesson 12 and two stops "coming soon" after Lesson 14. [learn.card.start]
   it → Expect screen 1 of 19, **What you will learn**: a path of four stops (Market now, Limit your price, Costs on a
   trade, Try it on chart), Pulin pointing, four numbered lines.
2. **Market order: now** (_market order_ tappable; Buy now pointing at ask 15.00; **Try it on the chart** starts the
   practice buy of 100 USDT on BTC/USDT, then the walkthrough, then "Back to the lesson" lands on the next screen;
   Skip moves on), **Our practice market is simpler**.
3. **Limit order: your price** (_limit order_ tappable; a candle chart with a white line at 15.00 and a dashed amber
   line at 14.90; Berwyn's note-at-a-shop analogy), **Below to buy, above to sell**, **Does it fill?** → **It waits,
   and trades only if the price falls to 14.90 or lower**.
4. **It may never fill** (the price climbing away from the dashed line), **Part now, part later** (_partial fill_
   tappable), **It stays until you cancel**, **Order for the job** (Match boxes: market order, limit buy, limit sell).
5. **Maker and taker** (_maker and taker_ tappable), **Math: there and back** (Berwyn's six steps, 200 ÷ 15.00 ≈ 13.333
   LINK, 13.333 × 14.98 ≈ 199.73, 0.27, 0.20, 0.40, ending 0.27 + 0.40 = 0.67), **A big order, a short queue**
   (_slippage_ and _order book_ tappable), **Which price would I get?** → **15.00, the best ask**.
6. **Where it sits on screen** (a chart with the labelled Limit line and the panel's Market and Limit tabs), then
   **Your call** → **Leave it waiting: the plan said this price or not at all**.
7. **Place a waiting order** (Drag and drop: Limit tab, price, amount, Buy), the summary and the journal line.
8. Phone (390 px): no sideways scroll; the pictures sit inside the picture box.
9. Signed out, the landing page's path walk → Expect "Chapter 3 · 5 of 7 done" and two locked stops (with Lesson 14 built).

### Learning path — Chapter 3, Lesson 14 "The price you saw, the price you got" (no Part B rows yet)

**UI reproduction** — a new account with chapter 2's checkpoint passed and Lessons 10 to 13 finished, on
`http://localhost:5173`. No practice trade. Since 2026-12-19.

1. Open the map → Expect chapter 3 with Lesson 14 open after Lesson 13 and two stops "coming soon". [learn.card.start]
   it → Expect screen 1 of 20, **What you will learn**: a path of four stops (Why differs, On a book, Tolerance on a
   swap, Set it with care), Berwyn pointing, four numbered lines.
2. **Back to the two jars** (the ETH and USDC jars, 10 and 20,000; Berwyn's photo-of-a-price-tag analogy), **Expected,
   then received** (_slippage_ tappable; 15.00 beside 15.02 and the amber "the gap: slippage" pill), **Two causes: time
   and size** (a Time panel and a Size panel).
3. **Which cause?** (Match boxes: three stories to "Time: the price moved", "Size: it used the next prices", "Time:
   someone swapped first").
4. **Math: on an order book** (_market order_ tappable; the book with the buy of 12 marked; Berwyn's six steps, 4 × 15.00
   = 60.00 to 0.22 ÷ 180.00 ≈ 0.12%, the answer 180.22), **A limit caps it, with a catch** (_limit order_
   and _partial fill_ tappable), then **Does the limit fill it?** → **You buy 4 at 15.00, and the other 4 wait**.
5. **On a swap: in the quote or after it** (quote, others, yours), **The tolerance setting** (_slippage tolerance_
   tappable; the number line with the floor 0.09802 under the quote 0.09901; Pulin's taxi-driver analogy), **Math: the
   least you accept** (six steps, from 10 × 20,000 = 200,000 to 0.09901 × 0.99 ≈ 0.09802).
6. **Does it go through?** → **The swap is completed and you receive 0.09852 ETH**, then **Someone swaps first** (the pool
   before and after a 500 USDC swap).
7. **Too tight, too loose**, **Choosing a number**, **Here, in practice**, then **Your call** → **Keep a small number,
   and make the swap smaller or wait for a calmer moment**.
8. **What makes it bigger?** (Pick three: a small pool, a busy, fast-moving market, a bigger swap), the summary and the
   journal line.
9. Phone (390 px): no sideways scroll; the pictures sit inside the picture box.
10. Signed out, the landing page's path walk → Expect "Chapter 3 · 5 of 7 done" and two locked stops.

### Learning path — Chapter 3, practical stop "Name your price" (14.6.11–14.6.17)

**UI reproduction** — local dev with the fake feed, signed in, account reset, a chapter 3 reached (Lesson 13 done). Since 2026-12-19.
Steps 1–6 are the scenario `spot-limit-name-your-price` (`apps/client/src/guide/scenarios/spotLimitName.ts`, rows 14.6.11 to
14.6.13, `@full`); the code is the reference when the two differ. The fake feed's daily candles span only about 49,880 to
50,120, so the run places at 49,900, not 3% under.

1. `feed quote spot BTCUSDT bid=49999.9 ask=50000` **(fake feed)**. Open the map → Expect the stop **Name your price** after
   Lesson 13, read out as "on the real chart", about 4 minutes. [path.node `tour:name-your-price`].
2. Chapter 1: [trade.mobile.buy] (phone) or [trade.side.buy] → [trade.type.limit] → [trade.price] (Next is off for the prefilled
   bid, for the last price, for under 1% and over 10% below, each with its line; on at 3% under) → [trade.amount-unit `usdt`] and
   [trade.amount] `100` (Next is off until both hold) → [trade.submit] → Expect the amount field clears, and the order rests
   (Orders row). The guide hands over to chapter 2. (A price at or above the market buys at once: a card says so, with Start again.)
3. Chapter 2: [symbolbar.interval-picker] → [symbolbar.interval `1d`] (both skipped when the chart is already on 1d) → Expect
   the order's line (dotted purple) and [chart.order-line `<order id>`] ringed → [account.tab `assets`] → Expect USDT Locked about
   100 ([assets.row.locked `USDT`]).
4. Chapter 3: drag [chart.order-line] down (mouse, or a finger) and let go → Expect [chart.amend] with the new price → [chart.amend.confirm]
   → Expect the Orders row at the lower price, the same quantity. [chart.amend.cancel] instead → the line returns. "Use the pencil
   instead" is shown on the first step: the ring goes to the Orders tab, then the pencil [orders.row.edit `<order id>`], then the edit
   panel; confirming there passes the step ("Order moved.").
5. Chapter 4: [orders.row.cancel `<order id>`] → Expect the row gone → [account.tab `assets`] → Expect USDT Locked gone, Available
   back. The last card says waiting is normal; **Done** closes the stop.
6. Another order made before the tour (or by a previous run) is never ringed, keyed or cancelled by the guide.
7. `feed quote spot BTCUSDT bid=48400 ask=48500` during chapter 2 or 3 **(fake feed)** → Expect the card "Your order filled…" and the
   tour ends; Assets holds the BTC (14.6.14, by hand).
8. Phone (390 px) and desktop (1280 px): no sideways scroll; the bubble never covers the confirm box.

**Manual checks (M)**, undated until run; re-run on a release that touches `useTradeLines.ts`, `GuideOverlay.tsx` or
`TradeLineAmend.tsx`:

- M-1 (14.6.17) A real phone, iOS Safari and Android Chrome: touch, hold and drag the line; the page does not scroll and the chart
  does not pan; Confirm works.
- M-2 The pencil route with the keyboard only: Tab to "Use the pencil instead", the Orders tab, the pencil, the edit panel, Confirm.
- M-3 VoiceOver or TalkBack reads the bubble, the Done line and "Order moved."
- M-4 On 1d a line about 3% under the last price is on screen; on 1m it is hidden and the hint says the line is off the chart.
  (Not yet seen on the real feed.)
- M-5 Dev StrictMode: no second marker, and the ring lands on the line after a hot reload.
- M-6 Rotate a phone mid-tour on chapter 1 and on the drag step.
- M-7 The finger covers the line: the axis label and the popover's price stay readable.
- M-8 An edit the server refuses (a buy dragged above the market fills it on Confirm) shows its message, or fills, and the tour
  does not advance on a refusal.

### Learning path — Chapter 4, Lesson 15 "The coin everyone is talking about" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 3's checkpoints passed, on `http://localhost:5173`. No practice
trade. Since 2026-12-19.

1. Open the map → Expect chapter 4 **Avoiding beginner traps** in violet with dark text, "0 of 5 done", Lessons 15 and 16 open
   and three stops "coming soon". [learn.card.start] it → Expect screen 1 of 22, **What you will learn**: a path of four stops
   (Surge warning, Pump and dump, Six checks, Still no proof), Pulin pointing, four numbered lines.
2. **Up ten times in a week** (SunCoin, "made-up example", no logo), **Rising is not value** (Berwyn's auction analogy),
   **Pump-and-dump** (_pump-and-dump_ tappable; the plot in four beats).
3. **Put the plot in order** (Drag and drop, six steps), **What a late buyer loses** (Pulin's five steps, 8.00 − 1.00 =
   7.00 to 7.00 × 100 = 700%; the answer 87.5% lost and 700% to win back).
4. **Pump-and-dump or rug pull?** (_rug pull_ tappable), **It has happened for real** (the 30 March 2026 indictment,
   worded as an accusation; two have pleaded guilty), **Which trick is this?** → **A pump-and-dump**.
5. **Check 1**, **Check 2**, **Check 3** (the six numbered tiles), **Which checks does it fail?** → **Checks 2 and 3**.
6. **Check 4** (the bar with three wallets at 80%), **Check 5** (_liquidity pool_ tappable), **Check 6**, **Pick three
   safer signs** (a product you can use today, a team you can check, coins spread across many wallets).
7. **Checks do not prove safety** (_hindsight_ tappable), **Spot the trap** → **Run the checks first**, then **Your call**
   → **An amount you could lose without harm**, the summary and the journal line.
8. Phone (390 px): no sideways scroll; the pictures sit inside the picture box.
9. Signed out, the landing page's path walk → Expect a fourth row under chapter 3 running right to left, its violet card
   "Chapter 4 · 2 of 5 done" with no check, three locked stops, and "More chapters on the way" after them.

### Learning path — Chapter 4, Lesson 16 "Ten coins, no plan" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 3's checkpoints and Lesson 15 done, on `http://localhost:5173`. No
practice trade. Since 2026-12-19.

1. Open the map → Expect Lesson 16 next in chapter 4. [learn.card.start] it → Expect screen 1 of 16, **What you will learn**: a
   path of four stops (Split focus, Costs of trades, Spreading risk, A plan of three), Berwyn pointing.
2. **Zoe's watchlist of ten** and **One week, two coins in focus** (ten letter tiles A to J, no logos; _volatility_ tappable),
   **The panic sale** (_hindsight_ tappable).
3. **Pick three real problems** (six tiles; the right ones: missed move, hurried sale, less time to understand a coin).
4. **Fees follow the money, not the count** (Berwyn's five steps, 500 × 0.001 = 0.50 to 0.20 × 5 = 1.00; the answer says
   about $1.00 for one coin and for five), **Costs you do not see**.
5. **Match the habit and its cost** (four pairs), **Spreading, honestly** (_diversification_ tappable; Pulin's eggs analogy),
   **Eight coins, one bad week** → **Many of the eight fall at about the same time**.
6. **Fewer coins, understood**, **A plan of three lines**, **Plan before the click** (Drag and drop, four steps), then **Your
   call** → **Stay with your plan**, the summary, and the journal line asking for three lines for a coin.
7. Phone (390 px): no sideways scroll; the pictures sit inside the picture box.

### Learning path — Chapter 4, Lesson 17 "How much to put in" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 3's checkpoints and Lessons 15 and 16 done, on
`http://localhost:5173`. No practice trade. Since 2026-12-19.

1. Open the map → Expect Lesson 17 next in chapter 4, with one stop and the checkpoint "coming soon" after it. [learn.card.start]
   it → Expect screen 1 of 20, **What you will learn**: a path of four stops (Position size, Same move two sizes, Risk per
   trade, Size from exit), Pulin pointing, four numbered lines.
2. **One drop, two accounts** (a real Bitcoin chart of 1 to 14 November 2022 with $20,583 and $15,892 marked),
   **Position size, plainly** (_position size_ tappable; Pulin's ladder analogy), **Same move, two sizes** (Berwyn's four steps,
   20,583 − 15,892 = 4,691 to 2,000 × 0.228 ≈ 456; two bars, Lena's and Zoe's).
3. **Check the size** → **$60 and $6**. **Too much: all in**. **A bad run** (Pulin's six steps, 100 × 0.9 = 90 to 100 ÷ 59.05
   ≈ 1.69; six shrinking bars). **Pick the signs of too big** → the whole account with no exit, a single loss would cost
   most of the account, keeps checking the price and loses sleep.
4. **Too little, and borrowed size**, **Decide the loss first** (_risk per trade_ tappable; Berwyn's budget analogy),
   **One percent of $1,000** (1,000 × 0.01 = 10), **Risk or size?** → **The most you accept to lose if the trade fails**.
5. **Where the exit goes** (_stop-loss_ tappable; the dashed buy and stop lines; ends "Lesson 21 lets you place one"), **Size from your risk** (10 ÷ 0.05 = 200;
   the answer says $200 and $10), **Wider stop, smaller size** (Match boxes, three pairs), **Which size?** → **$500**.
6. **Fees come on top** (Berwyn's four steps; the answer says about $10.40), then **Your call** → **Keep the size the plan
   gives you**, the summary and the journal line asking for the loss, the exit and the size of the next trade.
7. The Fees card says to find **Exits**. In the order form of a spot buy, **Exits** holds a **Stop loss** field (the card's claim); its estimate leaves fees out.
8. Phone (390 px): no sideways scroll; the pictures sit inside the picture box.
9. Signed out, the landing page's path walk → Expect chapter 4's violet card "Chapter 4 · 3 of 5 done" with no check.

### Learning path — Chapter 4, Lesson 18 "One chart is not the whole story" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 3's checkpoints and Lessons 15 to 17 done, on
`http://localhost:5173`. No practice trade. Since 2026-12-19.

1. Open the map → Expect Lesson 18 next in chapter 4, with only the checkpoint "coming soon" after it. [learn.card.start] it →
   Expect screen 1 of 17, **What you will learn**: a path of four stops (Bigger picture, Fear and greed, Check a headline,
   Lasting news), Berwyn pointing, four numbered lines.
2. **Two charts, one week** → Expect two small charts side by side, Solana (left) and Bitcoin (right), each named under it, with
   $232.39 and $177.58, and $124,662 and $110,631 marked. With the network blocked → Expect the drawn picture of two falling
   lines instead.
3. **The bigger picture**, **Which fell more?** (Berwyn's six steps, 124,662.3 − 110,630.7 = 14,031.6 to 0.236 × 100 = 23.6%;
   the answer says 11.3% and 23.6%), then **Check first** → **Look at Bitcoin and a few other coins**.
4. **Fear and greed** (_fear and greed_ tappable), **Notice, then pause** (Pulin's smoke-alarm analogy), **Your plan or the
   headline?** → Expect a frozen Bitcoin chart under a dashed line at 115,000, the plan text, Buy and Sell; **Sell** → the chart
   plays on to 14 Oct, the price back near the line.
5. **News or buzz?**, **A headline that was not true** (Pulin worried, a generic post card stamped "not true", no logo),
   **Check a headline in order** (Drag and drop, four steps: pause, who posted, second source, decide).
6. **News that lasts**, **Lasts or fades?** → **A rule every exchange in a country must follow**, **Pick three hype headlines**
   → the three that promise or push (sure 10x, insider, next big coin), then **Your call** → **Check who reported it and what
   the text says, then stay with my plan until Sunday**, the summary and the journal line about the last headline.
7. Phone (390 px): no sideways scroll; the two charts and the pictures sit inside the picture box.
8. Signed out, the landing page's path walk → Expect chapter 4's violet card "Chapter 4 · 4 of 5 done" with no check.

### Learning path — Chapter 5, Lesson 19 "When the crowd goes home" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 4's checkpoints passed, on `http://localhost:5173/dashboard/spot/BTC/USDT`.
One practice trade (screen 15, paper money). Since 2026-12-19.

1. Open the map → Expect chapter 5 "Market mechanics" in green after chapter 4, "Chapter 5 · 0 of 3 done", Lesson 19 open and
   two stops "coming soon" (When selling feeds selling, Checkpoint: quiet hours and chain reactions). [learn.card.start] it →
   Expect screen 1 of 19, **What you will learn**: a path of four stops (Busy/quiet hours, Thin queues, Daily range, Costs add
   up), Pulin pointing, four numbered lines.
2. **Busy hours, quiet hours** (_thin hours_ tappable) → Expect 24 bars, 14:00 and 22:00 in amber, the line "busiest 14:00 about
   740 · quietest 22:00 about 330". **Fewer people, thinner queues** (Berwyn's market-stall analogy), **Thin queue: a bigger
   jump, a wider gap** (_spread_ tappable, "Lesson 12"), then **Which hour costs more?** → **The quiet hour** (the answer says
   60 + 90.30 = 150.30 and that the books are made up).
3. **Weekends: often quieter** (two bars, 13,500 and 7,800, about 42% less), **Quiet hours are not safe hours** (one red hourly candle,
   20 Nov 2025 23:00 UTC: open $88,071, close $86,629, low $86,550; the text says "an extreme case"),
   **Match: cause to effect** (three pairs).
4. **One number for a day's swing** (_daily range_ tappable), **Math: a day's range** (Berwyn's three steps, 104,205 − 100,289 =
   3,916 to 3.9%), **Big coins, small coins** (3.9% against 6.7%), **Which coin hits the stop?** → **The coin with the 7% range**.
5. **Costs, counted again**, **Math: ten round trips** (Pulin's four steps, 0.67 × 10 = 6.70, the answer says 6.70 USDT and
   3.35%), then **Try it: there and back** → [learn.card.practice] opens the practice buy on the chart; after the buy, open
   Assets, press Sell on the Bitcoin row and place the order, then read the fee on each order in Order History (about
   $0.20 in all).
6. **Which habits cost less?** (Pick three) → the plan with two trades a week, the limit buy waiting below the price, and
   skipping a trade with no reason.
7. **Your call: the 3 a.m. alert** (after the habits question) → **Stay with the plan: check that your exit is in place and do
   not chase**. The summary and the journal line about when the crowd is there.
8. Phone (390 px): no sideways scroll; the 24 bars and the pictures sit inside the picture box.
9. Signed out, the landing page's path walk → Expect a fifth row, green card "Chapter 5 · 2 of 3 done" with no check, one
   locked stop (the checkpoint) after the walked ones.

### Learning path — Chapter 5, Lesson 20 "When selling feeds selling" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 4's checkpoints passed, on `http://localhost:5173/dashboard/spot/BTC/USDT`.
No practice trade. Since 2026-12-19.

1. Open the map → Expect chapter 5 with Lessons 19 and 20 open and one stop "coming soon" (Checkpoint: quiet hours and chain
   reactions). [learn.card.start] Lesson 20 → Expect screen 1 of 20, **What you will learn**: a path of four stops (Big size, small
   margin; Forced close; Chain reaction; Your limits), Pulin pointing.
2. **Bigger size, thin cushion** (a $1,000 position bar over a $100 margin bar), **When the exchange closes you** (_liquidation_ tappable, Berwyn's rental-deposit analogy), **Isolated or cross margin** (isolated risks this trade's margin, cross all your USDT; the practice account starts in cross; the lesson's examples use isolated), **A real day** (the chart of Bitcoin's perpetual from 23 Sep to 12 Oct 2025 with the marker "10 Oct"; the text gives $121,603, $101,046 and $112,733 and CoinGlass's total, no cause named), **Math: how far can it fall?** (Pulin's three steps, 100 × 10 = 1,000, 10%, the
   answer names about 9.7% on Bitcoin in isolated margin; cross sits further out) → then **At 5x, about how far?** (a long at 5x in isolated margin) → **About 20%**.
3. **A forced close goes to market** (_forced sell_ tappable; a queue of buyers, a red arrow), **One falls, the next follows** (the
   four-box loop), **Put the chain in order** (five steps) → drag into order, then **What does a forced sell do to the price?** →
   **It pushes the price down**.
4. **Thin queues speed it up** (the thin book; the text says our orders never move the price). **Match: term to meaning** (four pairs, the last one Cross margin).
5. **What brakes exist**, **Math: same fall, two sizes** ($100 of isolated margin each; Pulin's five steps, $12 against $60, 60%), **What you control**.
6. **Buy or sell: the rule says exit** → the chart stops at 16 Jun 2022 under a dashed line at 21,000; **Sell**; after the answer
   the chart runs on to 20 Jun.
7. **Your call: everyone is long** → **Keep the size and the stop your plan set**. The summary ("Next up: the chapter 5 checkpoint") and the journal
   line about a leveraged trade.
8. Phone (390 px): no sideways scroll; the pictures and both charts sit inside the picture box.
9. Signed out, the landing page's path walk → Expect chapter 5's card "Chapter 5 · 2 of 3 done" with no check.

### Learning path — practice walkthroughs added on 2026-12-23 (no Part B rows yet)

**UI reproduction** — a signed-in account with practice USDT, desktop and phone. On each card, tap its button, follow
the ring to the end, then expect the lesson to reopen on the next screen; **Skip tour** returns the same way.

1. Lesson 21 "Where to find it here" and Lesson 32 "Math: stop, distance, size" → a $100 buy with a stop-loss.
2. Lesson 22 "Our exits attach to the buy" → a $100 buy with a take-profit and a stop-loss.
3. Lesson 27 "Test a speed with practice money" → the $100 market buy.
4. Lesson 28 "The Journal tab holds your plan" and Lesson 80 "Try it: write one line" → write a journal note.
5. Lesson 49 "The simple moving average" → add the 20-day SMA on the 1d chart.
6. Lesson 52 "Draw it in two clicks" → place a Fib Retracement.
7. Lesson 63 "Cancel if it fails" → place a limit buy, then cancel it.

### Learning path — the learning map (no Part B rows yet)

**UI reproduction** — a new account on `http://localhost:5173/dashboard/spot/BTC/USDT`. The map is
`apps/client/src/learn/path.ts` (rules) and `learn/PathDrawer.tsx`; the checkpoint is `learn/checkpoints.ts`.

1. Look at the top bar → Expect the Route icon left of the avatar with an amber dot; the user menu has Settings and
   Sign out but no Learn.
2. [nav.learn] → Expect **Crypto trading path** at 0 %, the legend (book = Lesson, dumbbell = Practice on the real
   chart), chapter 1 "Start here: crypto and trading basics" in purple with "0 of 7 done", the zig-zag with
   **Start** and Pulin over Lesson 1, padlocks on the next four stops, a dumbbell on Lesson 3, "Buy your first coin" and
   "Sell it and read the result", no "Hands-on" tag or badge anywhere, the crown open, and chapter 2 "Your crypto toolbox:
   coins, wallets and the networks behind them" locked, ending on its crown. Close and reopen → Expect no dot.
   Open Lesson 1 to its sixth screen, close it, reload → Expect a ring about half round Lesson 1 (read back from the
   server) and **Continue**.
3. Tap [path.node `lesson:lesson-ownership`] → Expect "Finish “Up, down and your first trade” first." and no lesson.
   [path.chapter.info `ch1`] → Expect the seven stops with minutes and "What you’ll learn" (each lesson's summary lines).
4. [path.node `lesson:lesson-01`] → finish the lesson → reopen → Expect it ticked, 7 %, **Continue** on Lesson 2,
   and the dot back on the Route icon before reopening.
5. [path.test-out] → answer two wrong, eight right → Expect "Checkpoint passed · 8 of 10 right";
   [checkpoint.done] → Expect the map with the crown ticked and the rest of chapter 1 open but not ticked, except
   "Sell it and read the result": still a padlock until "Buy your first coin" is done (2026-11-17).
6. A fresh account with Lessons 1–3 done: **Start** on "Buy your first coin" and a padlock on "Sell it and read the
   result"; [path.node `tour:sell-and-review`] → Expect "Finish “Buy your first coin” first." and no tour (2026-11-17:
   Sell needs Buy done, even when Buy was skipped or the chapter tested out).
   [path.node `tour:buy-first-coin`] (a phone too) → Expect the buy steps (a phone: **Buy / Long**, then Market, USDT,
   100, Place; a larger screen: the form's Buy, then the same), the Place bubble ending "…until you close it by
   selling. Next, a quick look at where it shows up."; then **What just happened**: [account.tab `assets`],
   [assets.row `BTC`] (the fee in the coin, Avg cost), [assets.row.upnl `BTC`] with **Finish** → Expect the tour
   closed (no sell tour), the stop ticked and **Start** on "Sell it and read the result".
7. [path.node `tour:sell-and-review`] → [account.tab `assets`] → [assets.row.sell `BTC`] → Place (the bubble ends
   "Next, a look at what changed.") → Expect **What just happened** in four bubbles: [assets.row `USDT`] ("Your Bitcoin
   row is gone…"), [account.tab `orderhistory`], the top [order-history.row] (Side, Type, Qty, Fill Price, Status),
   its [order-history.row.commission] (0.1% in USDT; the buy's in Bitcoin), the last button **Next →**; then **Your
   result** in five: [account.summary.realized-pnl] ("…fees included… it's real"), [account.tab `balancehistory`], the
   top [balance-history.row] (Balance Before, Balance After, Realized P&L, Action), the fees card **One quick
   question**, and **Check yourself** → **Finish** → Expect the tour closed and the stop ticked.
   With no Bitcoin held (sold from Assets first, or the tour started from a failed checkpoint's **Review**): the
   second bubble shows "Open the Assets tab to find your Bitcoin. None there? You need some to sell: do “Buy your
   first coin” on the learning map first, then come back to this lesson." and no ring.
8. A failed checkpoint (seven right or fewer) → Expect "Not yet", a **Review Lesson N →** per lesson missed (a tour's
   only on a larger screen), **Back to the path** full width and **Try again** under it.

**Manual check (M).** The landing and features pages (rewrite, 2026-11-22), signed out, at 375, 412, 820 and 1440 px, no
sideways scroll at any width:

1. `/` → Expect one h1 ("Learn crypto trading. Practise on a real chart."), then two path cards side by side from 768 px (stacked
   below): [landing.hero.chart] → `/chart`, [landing.hero.register] → `/register`; the candles draw themselves once behind the
   headline, then the last one breathes.
2. Under the cards (live): the **Why** slider, "What it is, in one picture" and "Little tours of the real app" (moved here from `/how-it-works`
   2026-11-25; see the three notes below), then "Questions every beginner asks": Tab to a question, Enter or Space opens it, Up / Down / Home / End move between
   questions; each answer ends in a [landing.faq.start] "Start here" link. Expect a visible focus ring on each.
   Notes on the three moved sections:
   - **Why** is a vertical slider of five slides, each on its own colour with a phone beside three short bullets. The mouse wheel, a
     mouse drag up or down, a swipe, the arrows, the dots and Up / Down / Home / End change the slide. On the first slide scrolling up,
     and on the last scrolling down, the page scrolls on; a pinch or a Ctrl + wheel zooms the page. Below 900 px the phone stands under
     the words.
   - **One picture** has two post-its with arrows (side by side from 900 px, under the picture on a phone).
   - **Tours** are five muted looping clips, one per tab: each zooms in on its clicks, then back out (none with reduced motion). The
     clips are loaded only near the screen and paused off it (a play button under reduced motion).
3. The coin ribbon slides slowly and pauses on hover; with the system's reduced-motion setting on, the candles are drawn still and
   the ribbon is a still, wrapped row.
4. Scroll down: the timeline (8 steps), "Short lessons, then practice, then a checkpoint" (the path walk, see below), six "where we do better"
   sections, and the table. The lesson cards and the three screenshots in frames are gone. The table scrolls inside
   its own box on a phone with the feature column pinned; every cell is a tick, a tilde or a cross with a word for screen readers; the
   three "small on purpose" rows show our crosses; the competitor columns carry blurred shapes, never a logo.
5. `/how-it-works` → h1 "How cryptopapertrade.com works", the sticky anchor nav from 768 px (each link scrolls to its section, the
   heading clear of the bars), eight numbered sections, the questions as an accordion (live), and the links to `/blog`, `/register` and
   `/chart`; no sideways scroll at 375 px. `/features` no longer exists (it lands on the landing page).
   **Visual sections (2026-11-24):**
   - **Behind the scenes** is the four-layer blueprint: logo tiles float on each layer, and the "Saves and reads" and "Prices come in"
     roads animate (the price road streams upward).
   - **On the chart** has six two-faced cards (hover or keyboard focus turns one over; a tap on a touch screen), then the coin ribbon
     and the pretend-money panel with the reset post-it ("You lose" and "You keep").
   - **What it is not** has four cards with a red stop sign. The word list follows. There is no recap and no "Check yourself" section:
     those questions are in "Quick answers" (live); before launch that section is titled "Check yourself" and holds only them.
   - The page ends on the e-mail sign-up (also when live). No candle, three-words or flows sections.
     **Crypto path (a check):** Product ▾ → Crypto path signed in opens the dashboard with the learning map open at the side (a full
     screen sheet on a phone); signed out it opens the locked map over the page (14.1.17), and signing in from its card lands on
     the dashboard with the map open.
     **Path walk (a check, on `/`, live):** "Short lessons, then practice, then a checkpoint" starts when it scrolls into view: Pulin and
     Berwyn walk the open stops in order, each stop turns into a check and its title goes from dim to full, a finished chapter's title
     flashes with a check at its last stop (one with stops still to write never does), and the road runs on as fading dots under "More chapters on the way". Pause / Play under the
     picture (Replay at the end). With reduced motion it is drawn finished and has no button. From 760 px: one row a chapter (three, 2026-11-30), snaking,
     the cards tilted 10 degrees (every second one the other way) and no label on the next card; below that one column with
     upright cards. At 375, 412, 820 and 1440 px: no sideways scroll and nothing cut off (the dots and their caption included).
6. With `VITE_IS_LIVE=false` the landing page is the Launching Soon hero, the coin ribbon and the newsletter form: no sign-up, chart,
   questions or table.

**Manual check (M).** The public header (2026-11-18): on `/`, `/how-it-works`, `/blog` and `/about` at 1440 px [nav.product]
opens Chart and Crypto path ([nav.how] sits between Product and Blog) (Esc closes it and the focus returns); [nav.blog], [nav.about] and [nav.support] link to
their pages, the current one underlined; at 375 px [nav.menu] opens a full-width sheet of 44 px rows with Product
expanding. [nav.about] reads **About** (since 2026-11-28); `/about` begins its "Hi, I am Mannar Hielal." part with "I am
a frontend developer, and I live and work in Switzerland.…". `/support` says "Coming soon."; neither is indexed. The map at 375, 412, 820 and 1440 px: the zig-zag inside the drawer, the sticky chapter band,
the bubble, Pulin and a progress ring never clipped. The Buy and Sell lessons' bubbles at 375 and 1440 px: each ring on its row or column, never under the
bubble (2026-11-17). Frequency: per release touching `learn/Path*`, `learn/CheckpointSheet.tsx` or `guide/tours.ts`.

### The promises on the About page (2026-11-29)

**Manual check (M).** On `/about` at 375, 412, 820 and 1440 px, "Four promises I keep" shows four tilted post-it notes
with tape: one across on a phone, two on a tablet, four on a desktop; nothing clipped, no sideways scroll. Each is
written as it scrolls into view (heading, then two ticks), once, and stays written. Pointing at a note straightens it.
With reduced motion the notes are written from the start. Frequency: per release touching `PromiseNotes` or
`aboutContent`.

### The voluntary tip (2026-11-28; the café since 2026-11-29)

**Manual check (M).** Every page with a footer has a **Buy me a coffee** pill with a cup in it (the cup steams on
hover): check `/`, `/about`, `/blog`, `/login`, `/register` and `/terms`. `/chart` and the dashboard have no footer.
At 375, 412, 820 and 1440 px:

1. Click it from the bottom of `/`: `/about` opens with the café card just below the top bar. Scroll away and click it
   again: the page returns there.
2. The card ends the page, after your introduction: no sign-up buttons or newsletter below it. It has the awning and
   mug drawing, "The café is open.", Coffee 7 CHF, + Croissant 12 CHF (picked) and Surprise me, the button [about.tip]
   and "A voluntary, one-time tip…". Side by side from 768 px, stacked below; nothing clipped, no sideways scroll.
3. Pick each choice, by click and with the arrow keys: the drawing shows the mug alone, mug and croissant, then mug and
   heart, and the button reads "Tip 7 CHF with PayPal", "Tip 12 CHF with PayPal" and "Choose the amount on PayPal".
4. The button opens `paypal.me/mannarhielal` in a new tab, with CHF 7.00, CHF 12.00 or no amount (check the name shown
   is the owner's; send nothing).
5. The steam stops after about five seconds; with reduced motion it never moves.
6. `/terms` reads version 1.2 and `/privacy` 1.8, each with its sentences about tips. Frequency: per release touching
   `TipSection`, `TipCafeArt`, `Footer`, `TermsPage` or `PrivacyPage`.

### Report a bug (2026-11-25)

**Manual check (M).** Signed in, on `/chart` or `/dashboard`: a bug icon [nav.report] sits in the top bar beside the learning-path icon
(signed out there is no icon). It opens "Found a bug?": a card under the top bar from 640 px, a sheet from the bottom on a phone
(375 and 412 px: nothing clipped, the keyboard does not hide Submit). Check, in order:

1. The e-mail is the account's own, shown read only (a dashed field, not editable) with "We will write to this address if we need more detail."; the cursor is in the description. "Sent with it:" names the page, the chart's
   symbol and interval, and, inside a lesson, its screen.
2. Submit with a description under 10 characters: a red line under it, nothing is sent.
3. [report.screenshot] picks up to three PNG, JPEG or WebP files, and a screenshot on the clipboard pastes in with Ctrl + V (⌘ V on a Mac) from
   anywhere in the panel, with the same limits (text pasted into a field still pastes as text) (a fourth is refused with "Three screenshots at most."; a GIF is refused
   in words); the chip shows the count and its x removes them all.
4. Submit: "Thanks, we got your report." and the owner's mailbox gets "[Bug report] ..." with Reply-To set to the account's own address (the request carries none), the
   screenshots attached as `screenshot-N.jpg`, and the context table. With the API offline: "Could not send the report. Check your
   connection and try again.", and what was typed is still there (close and reopen the panel to see).
5. The same icon is in the header of a lesson [lesson.report], a checkpoint [checkpoint.report] and the learning map [path.report]. Open
   it from a lesson: the report names that lesson and screen; Esc closes only the panel (the lesson stays open) and the focus returns
   to the icon. Tab stays inside the panel.
6. Limits: one account may send 3 reports in 10 minutes and 5 a day (then "Too many reports. Try again in a while."), and the site as a
   whole 8 an hour and 20 a day, so reports never use up the e-mail quota that sign-up and reset mail share. An account that has
   not verified its e-mail is told to verify it first. The subject of the e-mail the owner gets is "[Bug report] from" the account's own
   address, read from the database.

Frequency: per release touching `components/report/`, `routes/reports/` or `EmailService`.

### PWA — install, the notch and home bar, offline (no Part B rows yet)

**Automated:** `apps/e2e/tests-prod/pwa.spec.ts` runs in the production smoke (the only build with the service worker):
the manifest is installable under **CryptoPaperTrade** (standalone, 192 and 512 px icons, the iOS title tag), the
service worker takes control, and an offline reload still opens the app with the offline notice. Unit tests:
`PWAInstallBanner.test` (the steps for each browser), `session.test` (an offline launch keeps the session).

**Manual check (M), on real devices** after a release touching `vite.config.ts` (the manifest), `index.html`,
`PWAInstallBanner.tsx`, `lib/session.ts` or the layouts' safe-area padding:

| Device and browser                 | Expect                                                                                                                                                                                                                                                                                                      |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| iPhone, Safari                     | The banner's steps (Share at the bottom). Add to Home Screen offers **CryptoPaperTrade** with the CPT icon. The installed app opens full screen; the top bar sits below the notch / Dynamic Island, the Buy / Sell bar above the home bar; focusing Amount doesn't zoom the page; the decimal keypad shows. |
| iPhone, Chrome / Firefox / Edge    | The same steps, with the Share button where that browser keeps it (Chrome: right of the address bar; Firefox: ☰ menu). No "open in Safari".                                                                                                                                                                |
| iPad, Safari                       | Share in the top-right toolbar; landscape keeps the side insets.                                                                                                                                                                                                                                            |
| Android, Chrome / Samsung Internet | **Install** opens the native dialog; the app lands in the drawer as CryptoPaperTrade; the icon isn't cropped.                                                                                                                                                                                               |
| Android, Firefox                   | The banner's menu steps (⋮ → Install).                                                                                                                                                                                                                                                                      |
| Any, the installed app offline     | Signed in, turn on airplane mode, reopen: a spinner with "You're offline. You'll be signed back in as soon as you're online." (never /login); back online → the dashboard. The offline notice sits above the Buy / Sell bar and the cookie banner.                                                          |

## Stage 1 — Spot basics

### 14.6 — Spot (14.6.1–14.6.17)

**UI reproduction** — local dev with the fake feed, signed in, account reset, `/dashboard/spot/BTC/USDT`. Steps 1–6
are the scenario `spot-market-buy` (`apps/client/src/guide/scenarios/spotMarketBuy.ts`, the PR smoke and the first
Spot tour); the code is the reference when the two differ.

1. `feed quote spot BTCUSDT bid=49999.9 ask=50000` **(fake feed)**. [trade.market.spot] → Expect no leverage chip.
   _Explain: "Spot means you buy the coin itself. There is no leverage and no shorting."_
2. [trade.side.buy] → Expect `50,000`. _Explain: "Buy shows the best ask — the lowest price a seller accepts right
   now. A market buy fills there."_ Live: the Buy button shows the current ask, one tick above Sell most of the time.
3. [trade.type.market]. _Explain: "A market order fills immediately at the best price."_
4. [trade.amount-unit `coin`] → [trade.amount] `0.1` → Expect [trade.preview.cost] `$5,000.00 / $10,000.00`.
   _Explain: "Buy 0.1 BTC. The form shows what it costs before you commit."_ Live: cost ≈ 0.1 × the Buy price.
5. [trade.submit] → Expect the amount field clears. _Explain: "Send the order. The amount field clears when it is
   accepted."_
6. [account.tab `assets`] → Expect USDT free `5,000.00`, BTC free `0.0999`, BTC avg cost `50,050.05`. _Explain: "You
   received 0.0999 BTC: Spot takes its 0.1% fee in the coin you receive."_ Live: BTC received = 0.1 × 0.999; avg cost
   = USDT spent ÷ BTC received; USDT = 10,000 − 0.1 × ask.
7. Expect no [account.tab `positions`] on Spot: Assets replaces it.

8. `feed quote spot BTCUSDT bid=51000 ask=51000.1` **(fake feed)**. [trade.side.sell] → [trade.amount] `0.0999` →
   [trade.submit] → Expect USDT `10,089.81`, BTC `0`. _Explain: "Selling pays the 0.1% fee in USDT: 0.0999 × 51,000 ×
   0.1% = 5.09."_ Live: fee = qty × bid × 0.001.
9. [account.tab `orderhistory`] → Expect two Filled MARKET rows, Commission `0.0001 BTC` and `5.0949 USDT`.
10. [trade.type.limit] → [trade.side.buy] → [trade.price] `49000` → [trade.amount] `0.1` → [trade.submit] → Expect a
    working order and USDT available down by `4,900`. _Explain: "A limit order waits for your price and reserves the
    money now."_
11. [orders.row.cancel] → Expect the `4,900` back.
12. Market buy 0.1 with [trade.exits.toggle] → [trade.tp.enable] `52000` and [trade.sl.enable] `48000` → Expect two
    working orders and BTC locked `0.0999`. _Explain: "Take-profit and stop-loss are one pair: when one fills, the
    other is cancelled."_
13. [assets.row.tpsl `BTC`] → Expect the TP / SL modal with the free quantity. [assets.row.sell `BTC`] → Expect the
    form switches to Sell with the free quantity filled in.
14. Try [trade.side.sell] `1` BTC → Expect "Balance insufficient (… available)". _Explain: "On Spot you can only sell
    what you own."_

## Stage 2 — Reading your account

### 4 — Panels, persistence, journal, sounds, Orders bench (4.1–4.16, 4.21–4.23)

**Manual check (M).** Whether the sounds are audible and distinct (4.14–4.16): M. Checklist per UI release touching
`TradingSoundContext.tsx`: place market / limit, hit a TP and an SL on the fake feed, mute and unmute, on Chrome and
Safari with the volume at 50%.

**UI reproduction** — signed in, `/dashboard/usdt/BTCUSDT`, one open position.

1. [symbolbar.symbol-picker] → ETH while on [trade.type.limit] → Expect the Limit tab stays, the price field shows
   ETH's price. _Explain: "Changing the symbol clears the form but keeps your order type."_
2. [trade.close-panel] then [symbolbar.trade-toggle] → Expect the form comes back exactly as you left it.
3. [account.collapse] then expand; [account.maximize] → Expect the chart area disappears and the panel fills the
   column; again → Expect the chart returns. _Explain: "Maximize the panel when you review your trades."_
4. [account.tab `journal`] → Expect newest entries first; the close entry has a green `+$X.XX` or red `-$X.XX` pill.
   [journal.add-note] → type a note → Expect it saved without a pill. _Explain: "The journal records every action;
   add your own notes on why you traded."_
5. [account.sound] → mute → place an order → Expect silence; unmute → Expect the double tick.
6. Place and cancel a limit order → [account.tab `orders`] → Expect the Cancelled row at 65% opacity with a clock
   icon; after 2 minutes (or a reload) it's gone from Orders and still in Order History.

### 7 — Order History tab (7.1.1–7.6.2)

**UI reproduction** — signed in, account reset, `/dashboard/usdt/BTCUSDT`, Isolated 10×. Fake feed:
`feed quote linear BTCUSDT bid=49999.9 ask=50000 mark=50000`.

1. [trade.type.market] → [trade.side.buy] → [trade.amount] `0.01` BTC → [trade.submit].
2. [account.tab `orderhistory`] → Expect 1 row MARKET / BUY / Filled (green); [orders.subtab `filled`] count 1,
   Cancelled and Rejected empty. _Explain: "Order History keeps every order you ever placed, whatever happened to
   it."_
3. [account.tab `orders`] → Expect the same row in Filled with a clock icon; the top badge shows no number.
   _Explain: "The Orders tab shows what is still working; finished orders stay for 2 minutes."_
4. [trade.type.limit] → [trade.price] `49000` → [trade.amount] `0.1` → [trade.submit];
   `feed path linear BTCUSDT 50000,49000` **(fake feed)** → Expect Order History: LIMIT, Fill Price `49,000`,
   Commission `0.98` with "0.02% maker". _Explain: "A resting limit order fills at its own price and pays the lower maker fee."_ Live: place the
   limit a few $ under the Buy price and wait; commission = qty × limit × 0.0002.
5. Place a stop sell far below, then [orders.row.cancel] → Expect STOP / Cancelled (muted).
6. [account.columns] → turn off Closing Time → Expect the column disappears; reload → Expect it stays off.

## Stage 3 — USDT Perpetual basics

All worked numbers use **long 0.1 BTC @ 50,000, Isolated 10×**: IM 500, open fee 2.75, fee to close 2.475 → balance
−505.225; close at bid 51,000 → close fee 2.805, +599.67 back, realized +94.445; liq 45,149.0 (45,148.99
rounded up to the 0.1 tick), bankruptcy 45,000.
Fake feed for all of them: `feed quote linear BTCUSDT bid=49999.9 ask=50000 mark=50000`.

### 1 — Market orders (1.1.1–1.7.13)

**UI reproduction** — local dev with the fake feed, signed in, account reset, `/dashboard/usdt/BTCUSDT`, **Isolated
10×** (see Conventions).

1. [nav.trade-menu] → USDT Perpetual → Expect `/dashboard/usdt/BTCUSDT` and the leverage chip `Isolated 10x`.
   _Explain: "USDT Perpetual lets you go long or short with leverage."_
2. [trade.side.buy] → [trade.type.market] → [trade.amount-unit `coin`] → [trade.amount] `0.1` → Expect
   [trade.preview.cost] ≈ `505.23` (margin 500 + fees) and [trade.preview.liq] `$45,158.1` with the ask at 50,010,
   `$45,149.0` at 50,000. _Explain: "At 10× you put up 500 USDT of margin for a 5,000 USDT position."_
3. [trade.submit] → Expect the amount clears and a LONG row: qty `0.100`, entry `50,000`, TP `—`, SL `—`. _Explain:
   "A market buy opens a long at the ask."_
4. Expect the available balance `9,494.78`. _Explain: "Margin plus the opening fee and the fee reserved to close are
   set aside."_ Live: 10,000 − qty × ask × (1/10 + 0.00055) − fee to close.
5. `feed quote linear BTCUSDT bid=51000 ask=51000.1 mark=51000` **(fake feed)** → Expect PnL `+100` (at mark
   51,000). [positions.row.close] → Expect the row gone, balance ≈ `10,094.45`, [account.tab `closedpnl`] ≈ `+94.45`.
   _Explain: "The profit is 100, minus 2.75 to open and 2.81 to close."_
6. [trade.side.sell] 0.1 → Expect a SHORT row; its PnL turns green when the price falls.
7. Buy with [trade.tp.enable] a price **below** the entry → Expect "Take-Profit must be above entry price for Long";
   [trade.sl.price] `5000` (a typo for 50,000) → Expect the blocking typo warning ([trade.sl-confirm]).
8. Devtools → Offline → Expect the Market button disabled.

Live prices: entry = the Buy price at the click; PnL uses the **mark** (Positions "Mark Price" column); tolerance =
one tick × qty.

### 2 — Limit orders (2.1.1–2.5.5)

**UI reproduction** — as Section 1 (fake feed, Isolated 10×).

1. [trade.type.limit] → Expect [trade.price] pre-filled just under the Buy price, no warning. _Explain: "A limit order
   sets the worst price you accept."_
2. [trade.price] `49000`, [trade.amount] `0.1`, [trade.exits.toggle] → [trade.tp.enable] `51000`,
   [trade.sl.enable] `47000` → [trade.submit] → Expect [account.tab `orders`] Working 1 (LIMIT BUY) and Inactive 2
   (TP, SL); available down by `495.12`. _Explain: "The TP and SL wait until the entry fills."_
3. [orders.row.cancel] on the SL row → Expect only the SL cancelled, balance unchanged. Re-add it via
   [orders.row.edit].
4. `feed path linear BTCUSDT 50000,49000` **(fake feed)** → Expect the parent Filled at `49,000` (maker `0.98`), TP
   and SL Working, a LONG row with both. Live: wait for the price to reach your limit.
5. `feed path linear BTCUSDT 49000,51000` → Expect the position closed by the TP, the SL row Cancelled with no
   commission, a green journal pill.
6. A limit buy **above** the Buy price → Expect the warning that it fills now at the ask as a taker.

### 3 — Stop orders (3.1.1–3.5.4)

**UI reproduction** — fake feed, Isolated 10×.

1. [trade.type.stop] → [trade.side.buy] → [trade.price] `50500` → [trade.amount] `0.1` → [trade.submit] → Expect
   Working: STOP / BUY. _Explain: "A stop buy waits for a breakout above the price, then buys at market."_
2. `feed quote linear BTCUSDT bid=50500 ask=50510 last=50500` **(fake feed)** → Expect a LONG filled at `50,510`
   (the ask, taker). _Explain: "When the stop triggers it becomes a market order, so it fills at the ask."_
3. A stop buy **below** the Buy price → Expect the "will fill immediately — Use a Limit Buy" warning.
4. Place a stop far away, [orders.row.cancel] → Expect the reserve refunded in full.

### 4.17–4.18 — Editing an order or a position's TP / SL

**UI reproduction** — one pending limit with TP / SL and one open position.

1. [orders.row.edit] (pencil) → [order-edit.price] +100 → [order-edit.confirm] → Expect a journal summary line with
   the old → new price and reserve. _Explain: "You can move a waiting order instead of cancelling it."_
2. [positions.row.edit-exits] → [pos-edit.tp] a new price → [pos-edit.confirm] → Expect the new TP in the row and two
   journal lines. Turn the SL off → Expect a Cancelled SL row in Order History.

### 14.5 — Per-symbol leverage

**UI reproduction.**

1. On ETHUSDT, [trade.leverage-chip] → [leverage.input] `5` → [leverage.confirm] → Expect the chip `… 5x`.
2. Switch to BTCUSDT → Expect BTC keeps its own leverage. _Explain: "Leverage is set per symbol, like on Bybit."_

### 14.2, 14.3, 14.4 — Fees, fill prices, size rules

**UI reproduction** — fake feed, Isolated 10×.

1. [trade.amount] `0.1` → Expect [trade.preview.fees] "taker 0.055% · maker 0.02%" and a cost that includes both fee
   estimates. _Explain: "Market orders pay the taker fee; resting limit orders pay the lower maker fee."_
2. Market buy → [account.tab `orderhistory`] → Expect commission `2.75` "0.055% taker".
3. [trade.amount] `0.0001` → [trade.submit] → Expect "Order quantity lower than the minimum (0.001)". [trade.price]
   `10000.05` on a limit → Expect "Order price decimal too long (tick size 0.1)".
4. `feed stall linear ms=15000` **(fake feed)** → market buy → Expect "Waiting for live price…".

### 15.2 — One-way mode

**UI reproduction.**

1. Buy 0.01 at 50,000, then `feed quote … ask=60000`, buy 0.005 → Expect **one** LONG row qty `0.015`, entry
   `53,333.33`, journal "Added to LONG …". _Explain: "One position per symbol: a second buy adds to it and averages
   the entry."_

## Stage 4 — Risk management

Worked position again: **long 0.1 BTC @ 50,000, Isolated 10×** — IM 500, fee to close 2.475, BTCUSDT tier-1 MMR
0.33% → liq **45,149.0**, bankruptcy **45,000** (the short mirror: **54,819.0**). Since PR #163 the liquidation
price is rounded to the 0.1 tick on the safe side (long up, short down), and IM includes margin added by hand.
The price-control endpoint is what makes this stage testable end to end: on live prices nobody waits for a 10% move.

### 15.1 — Mark price

**UI reproduction** — fake feed, the worked long open.

1. `feed quote linear BTCUSDT bid=50499.9 ask=50500 last=50500 mark=50000` **(fake feed)** → Expect
   [positions.row.mark] `50,000` and PnL `0.00`, although the last price is 50,500. _Explain: "Perpetual PnL uses the
   mark price — a fair price that one big trade can't move — so a spike can't liquidate you."_
2. [symbolbar.mark] and [symbolbar.index] → Expect MARK 50,000. Live: MARK and the last price differ by a few dollars.

### 15.3 — Liquidation and bankruptcy prices

**UI reproduction.**

1. `feed quote linear BTCUSDT bid=50009.9 ask=50010 mark=50010` → [trade.amount] `0.1` → Expect [trade.preview.liq]
   `$45,158.1` in amber with an ⓘ. _Explain: "If the mark price falls to this level, the position is closed and you
   lose its margin."_
2. Open it → Expect [positions.row.liq] ≈ `45,158` and the MMR meter.
3. Leverage 1× → Expect liq `—`. Live: liq ≈ entry × (1 − 1/leverage + MMR) for a long, rounded up to the
   tick (the form's number is the reference).

### 15.4 — Liquidation in the engine

**UI reproduction** — fake feed, worked long open. On live prices a liquidation can't be produced on demand; the
fake feed is the intended route (a tour explains the numbers instead — `docs/GUIDED_TRADE_MVP.md`).

1. `feed quote linear BTCUSDT bid=45100 ask=45100.1 mark=45140` **(fake feed)** → Expect the position disappears, the
   liquidation sound, [notice.liquidation]. _Explain: "The mark crossed the liquidation price, so the whole position
   closed at the bankruptcy price 45,000."_
2. [account.tab `closedpnl`] → Expect Exit Type "Liquidation", ≈ `−505.23`. _Explain: "You lose the margin (500), the
   fee to close (2.475) and the opening fee (2.75)."_
3. [account.tab `orderhistory`] → Expect a "Liquidation" row; the TP / SL were cancelled.

### 15.5 — Re-margining on a leverage change

**UI reproduction.**

1. With the worked long, [trade.leverage-chip] → [leverage.input] `5` → Expect [leverage.preview] "Position margin
   $500 → $1,000" and a lower liq price. _Explain: "Lower leverage puts more margin behind the position and moves the
   liquidation price away."_
2. [leverage.confirm] → Expect the row updated and the balance down `499.73`.
3. With too little balance → Expect "Insufficient available balance to change leverage …" inline.

### 15.6 — Chart lines

**Manual check (M).** 15.6.6 (ns-resize cursor, no chart pan while dragging, label legibility): M, per UI release
touching `useTradeLines.ts` / `TradeLineAmend.tsx`. Checklist: drag a TP line up and down on Chrome and Safari with a
mouse and a trackpad; Cancel restores it; Confirm moves it by whole ticks. A screen recording attached to the release
PR is the evidence.

**UI reproduction.**

1. Perp pane with the worked long + a limit order → Expect entry, TP / SL (dashed), Liq. (amber dashed), the order
   (dotted) and Mark lines.
2. Drag the TP line → Expect a Confirm / Cancel prompt; Confirm → the TP moves by whole ticks.
3. [chart.type-menu] → [chart.mark-line] → Expect the Mark line hides.

### 17.1 — Add / reduce margin (isolated)

**UI reproduction.**

1. Worked long, Isolated → [positions.row.adjust-margin] → [margin.mode `add`] → [margin.amount] `1000` → Expect
   [margin.preview] a new liq ≈ `35,110`. _Explain: "Adding margin pushes the liquidation price further away without
   changing the position size."_
2. [margin.confirm] → Expect the row's Liq. Price updated and the balance −1,000.
3. [margin.mode `reduce`] → Expect "Max reducible (margin you added)".

### 17.2 — Trigger source, reduce-only, TP / SL side

**UI reproduction.**

1. [trade.tp.source] → Mark → Expect the TP labelled "Mark". _Explain: "Choose which price triggers your TP / SL: Last
   (default), Mark or Index."_
2. [trade.reduce-only] with no position → Expect "Reduce-only needs an open position on this symbol to reduce".
3. [trade.type.stop] → Expect [trade.close-on-trigger] offered.
4. [positions.row.edit-exits] → SL below the liq price → Expect the amber warning ([pos-edit.warning]).

### 17.3 — Risk tiers

**UI reproduction.**

1. [trade.leverage-chip] → Expect tier, MMR and the max position value at the chosen leverage ([leverage.tier-info]).
   _Explain: "Bigger positions need more maintenance margin, so the maximum leverage falls as size grows."_
2. Hover the MMR meter in a Positions row → Expect the same tier.

### 17.4 — Closed P&L

**UI reproduction.**

1. Worked long; `feed quote linear BTCUSDT bid=51000 ask=51000.1 mark=51000` **(fake feed)**.
2. [trade.side.sell] → [trade.reduce-only] → [trade.amount] `0.05` → [trade.submit] → [account.tab `closedpnl`] →
   Expect a row qty `0.05`, `+47.22`; hover → PnL 50.00, open fee −1.375, close fee −1.4025. _Explain: "Closed P&L is
   what a close really made, after both fees and any funding."_ Live: closedPnl = (exit − entry) × qty − open fee ×
   share − qty × exit × 0.00055 − funding.

## Stage 5 — Advanced

### 16 — Funding

**UI reproduction** — fake feed, worked long open.

1. [symbolbar.funding] → Expect "0.0100% / 00:00:05" counting down (fake feed) — live: the current rate and the time to
   the next 00:00 / 08:00 / 16:00 UTC. _Explain: "Every 8 hours longs pay shorts (or the reverse when the rate is
   negative) to keep the perpetual close to spot."_
2. `feed funding BTCUSDT rate=0.0001 in=5` **(fake feed)**, wait 6 s → Expect [positions.row.funding] `−0.51`
   and a Balance History line. _Explain: "0.1 BTC × 51,000 × 0.01% = 0.51 USDT."_ Live: fee = qty × mark at the
   timestamp × rate.
3. Switch the pane to Spot → Expect no MARK / INDEX / FUNDING stats.

### 17.5 — Cross margin

**UI reproduction** — signed in as a **new** account (starts in Cross).

1. [trade.leverage-chip] → Expect `Cross 10x`; the modal shows **Cross | Isolated** tabs with an explainer. _Explain:
   "Cross shares your whole balance between positions; Isolated limits each position's loss to its own margin."_
2. Open the worked long → Expect [account.summary.mm-rate] and an estimated cross liq price; no Add margin pencil.
3. Switch to [leverage.mode `isolated`] with the position open → Expect the refusal listing the reasons.
4. Old account: Expect the one-time [notice.cross-margin] with "How it works" / "Switch to Cross".

### 11 — Multi-symbol PnL

**UI reproduction** — fake feed with BTC and ETH quotes (`feed quote linear ETHUSDT bid=2999.9 ask=3000 mark=3000`).

1. [layout.option `2h`]; pane 0 BTCUSDT, pane 1 ETHUSDT; click pane 0 → Expect the order form on BTCUSDT.
2. Buy 0.01 BTC; click pane 1; buy 0.1 ETH → Expect two Positions rows. _Explain: "You can hold positions in several
   symbols; each has its own row and PnL."_
3. Click pane 0; `feed quote linear ETHUSDT … mark=3100` **(fake feed)** → Expect the ETH row PnL `+10.00` although
   ETH isn't the active pane; [account.summary.upnl] = BTC PnL + 10.
4. [layout.option `1`] (BTC only); move ETH again → Expect the ETH row still updates.
5. [positions.row.close `linear:ETHUSDT`] → Expect a Closed P&L row for ETHUSDT.

### 10.4 — Sync options

**Manual check (M).** The feel of synced panning (lag, jitter) on a slow laptop: M, per release touching
`MultiChartArea.tsx` / `chartSync.ts`.

**UI reproduction.**

1. [layout.option `4`] → [layout.picker] → [layout.sync `symbol`] → Expect every pane shows the active pane's symbol.
   _Explain: "Sync Symbol keeps all panes on one coin, e.g. to compare timeframes."_
2. [layout.sync `interval`] off, change one pane's interval → Expect only it changes.
3. [layout.sync `crosshair`] → hover a pane → Expect the crosshair on all panes at the same time.
4. [layout.sync `timeRange`] → zoom one pane → Expect all follow.
5. Reload → Expect the toggles as you left them.

### 4.19–4.20 — Multi-pane TP / SL incidents

**UI reproduction:** not reproducible on purpose — the typo SL of 7,800 is now stopped by
the SL typo guard (1.7.11) and triggers run on the server per symbol. To see the guard: [trade.sl.price] `7800` on a
BTC order → Expect [trade.sl-confirm].

## Stage 6 — Under the hood (for testers)

These sections are not learning steps; their UI reproductions are tester
procedures.

### 12 — Market data per category

**UI / tester reproduction.**

1. `curl 'http://localhost:3001/api/market/instruments?category=linear' | jq '.[] | select(.symbol=="BTCUSDT")'` →
   Expect `tickSize 0.1`, `qtyStep 0.001`, `minOrderQty 0.001`, `minNotional 5`, `maxLeverage 150`,
   `fundingIntervalMin 480`.
2. `curl 'http://localhost:3001/api/market/candles?category=inverse&symbol=BTCUSDT&interval=1m'` → Expect 400.
3. `/dashboard/spot/BTC/USDT` → [trade.spread] a number; reload in a quiet market → Expect it at once.
4. `wscat -c 'ws://localhost:3001/api/market/ws?category=linear&symbol=BTCUSDT&interval=1m'` → Expect `ticker`
   messages with `markPrice`, `fundingRate`, `nextFundingTime`.

### 13 — Server trading engine (24/7)

**Monitoring, not a test.** (Long real-time soak — the engine running days with live prices — is a monitoring
concern: the T5 scheduled check (every 8 h) plus the error digest by email.)

**Tester reproduction.** 1. Place a limit a few $ past the price, close the tab, wait for the price, reopen → Expect
the fill. 2. Local: stop the server (`Ctrl-C`), let the price cross, start it → Expect "Backfilling price gap" in the
log and one fill. 3. Two tabs side by side → act in one, Expect the other within ~1 s. 4. Leave the dashboard open 25
minutes, then trade → Expect it works.

### 14.7 — Migration (D7) and deploy safety

**Tester reproduction.** `pnpm --filter @crypto-dashboard/server test:int` against a throwaway Postgres (README
"Testing"); `migrationReplay.int.test.ts` replays every migration over `fixtures/pre-bp1.sql`.

### 6 — Price parity against Bybit

**Tester reproduction.** Open Bybit's BTCUSDT Perpetual page and `/dashboard/usdt/BTCUSDT` side by side: Sell / Buy
equal Bybit's best bid / ask or one tick apart; MARK and FUNDING equal; the countdown ends at the same time.

### 17.6 — Refinements and parity

**Tester reproduction** (fake feed): open the worked long, `feed funding BTCUSDT rate=0.0001 in=10`, close the position at second 5 → after the timestamp the fee lands on that close's Closed
P&L row (17.6.2); `feed stall linear ms=60000` across the timestamp → settled at the mark candle (17.6.1).

### 18 — Cross-phase regression suite

**Manual check (M).** None. **Tester reproduction:** these are engine interactions no UI shows directly; run
`pnpm --filter @crypto-dashboard/server test -- services liquidation funding` (T1) and
`pnpm --filter @crypto-dashboard/server test:int` (T2i, a throwaway Postgres). The
restart cases can be seen locally: open a position with a TP near the price, stop the server, let the fake feed cross
the TP, start it → one "Auto-closed" journal line.

### 19 — Account flows (19.9–19.12)

**Manual check (M).** Only in production, behind Fly's proxy: the real client IP. **Tester reproduction:**
`fly logs -a <app>` while opening the dashboard → connect / close lines carry `reqId`, `clientIp` (your IP, not a Fly
address), `userId` on the private WS, close code and duration; a forged `Fly-Client-IP` header from outside is
ignored.

### Learning path — Chapter 3's checkpoint "Checkpoint: pairs, orders and prices" (no Part B rows yet)

**UI reproduction** — a new account with chapter 2's checkpoint passed, on `http://localhost:5173`. Since 2026-12-19.

1. Open the map → Expect the crown **Checkpoint: pairs, orders and prices** after Lesson 14 in chapter 3, open to test out, and
   "Chapter 3 · 0 of 7 done" on a fresh chapter (since "Name your price", 2026-12-19: no stop is "coming soon").
2. Open the crown → Expect 10 questions, "1 / 10", four options each, each explained once answered, no second try.
3. Answer three wrong, seven right → "Not yet", "7 of 10 right", a **Review Lesson N →** button for each lesson missed (Lessons
   10 to 14). [checkpoint.retry] starts again.
4. Answer two wrong, eight right → "Checkpoint passed · 8 of 10 right", with no "next chapter is open" line (none is written
   after chapter 3); [checkpoint.done] → the map with the crown ticked. Reload → still ticked (version 1 saved).
5. Signed out, the landing page's path walk → Expect chapter 3 with its checkpoint as a built stop and no locked stop.
6. Phone (390 px): no sideways scroll.

### Learning path — Chapter 4's checkpoint "Checkpoint: beginner traps" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 3's checkpoints passed, on `http://localhost:5173`. Since 2026-12-19.

1. Open the map → Expect the crown **Checkpoint: beginner traps** after Lesson 18 in chapter 4, open to test out, and
   "Chapter 4 · 0 of 5 done" on a fresh chapter (no stop is "coming soon").
2. Open the crown → Expect 10 questions, "1 / 10", four options each, each explained once answered, no second try.
3. Answer three wrong, seven right → "Not yet", "7 of 10 right", a **Review Lesson N →** button for each lesson missed (Lessons
   15 to 18). [checkpoint.retry] starts again.
4. Answer two wrong, eight right → "Checkpoint passed · 8 of 10 right", with the "next chapter is open" line (chapter 5 is
   written since Lesson 19, 2026-12-19); [checkpoint.done] → the map with the crown ticked, chapter 5 open. Reload → still
   ticked (version 1 saved).
5. Signed out, the landing page's path walk → Expect chapter 4 with its checkpoint as a built stop, no locked stop, and the
   card ticked.
6. Phone (390 px): no sideways scroll.

### Learning path — Chapter 5's checkpoint "Checkpoint: quiet hours and chain reactions" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 4's checkpoints passed, on `http://localhost:5173`. Since 2026-12-19.

1. Open the map → Expect the crown **Checkpoint: quiet hours and chain reactions** after Lesson 20 in chapter 5, open to test
   out, and "Chapter 5 · 0 of 3 done" on a fresh chapter (no stop is "coming soon"; this replaces the locked title in the
   Lesson 19 and 20 steps above).
2. Open the crown → Expect 10 questions, "1 / 10", four options each, each explained once answered, no second try.
3. Answer three wrong, seven right → "Not yet", "7 of 10 right", a **Review Lesson N →** button for each lesson missed (Lessons
   19 and 20). [checkpoint.retry] starts again.
4. Answer two wrong, eight right → "Checkpoint passed · 8 of 10 right", with the "next chapter is open" line (chapter 6 is
   written since Lesson 21, 2026-12-19); [checkpoint.done] → the map with the crown ticked, chapter 6 open. Reload → still
   ticked (version 1 saved).
5. Signed out, the landing page's path walk → Expect chapter 5 with its checkpoint as a built stop, no locked stop, and the
   card ticked ("Chapter 5 · 3 of 3 done").
6. Phone (390 px): no sideways scroll.

### Learning path — Chapter 6, Lesson 21 "A trigger, not a price" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 5's checkpoints passed, on `http://localhost:5173/dashboard/spot/BTC/USDT`.
No practice trade (the `practice-stop-loss` tour is pending). Since 2026-12-19.

1. Open the map → Expect chapter 6 "Order types" in amber after chapter 5, "Chapter 6 · 0 of 3 done", Lesson 21 open and two
   stops "coming soon" (In, out with a gain, out with a loss; Checkpoint: orders and plans). [learn.card.start] Lesson 21 → Expect
   screen 1 of 20, **What you will learn**: a path of four stops (Trigger/not price, Stop/loss, Jump/past it, Where to/find it),
   Pulin pointing, four numbered lines.
2. **A plan for when you are away** (a moon and a sliding price), **The stop price is a trigger** (_stop order_ and _trigger price_
   tappable, Berwyn's alarm-clock analogy), **A stop turns into a market order** → then **Does it wake up?** → **Nothing yet: the
   price has not reached 76.00**.
3. **Stop-loss: the one you will use most** (_stop-loss_ tappable, "Lesson 17"), **Where to find it here** (Exits and Enable stop
   loss on a Spot buy, the TP/SL button in Assets, the Stop tab on USDT Perpetual), **Math: where a 5% stop sits** (Berwyn's three
   steps, 5 ÷ 100 = 0.05, 4.00, 76.00) → then **Which side of the price?** → **Sell**.
4. **Limit against stop**, then **Match: the order for the job** (four pairs: market, limit, stop sell, stop buy on Perpetual).
5. **A stop is not a promise** (Berwyn worried, "Lesson 14"), **What our practice market does** (live bid, the spread, a jump lands well below) → then **Why can the fill be lower?** → **The price fell fast, so the market sale met only lower bids**.
6. **Math: a real-exchange case** (Pulin's three steps, 190.00, 189.00, 1.00, made-up), **A jump past the stop** (the drawn hour
   of 8 Nov 2022, 19:00 UTC, open 18,591.5, low 16,800, close 18,250.5; the text says "a market sale can land well under it"),
   **The other kind: stop-limit** (_stop-limit_ tappable, "You cannot place a stop-limit here").
7. **Your call: how will you cover the night?** → **Set a stop-loss at the level your plan gave you**. The summary ("Next up:
   Lesson 22") and the journal line about a coin held overnight. No "Try it" screen.
8. Phone (390 px): no sideways scroll; the pictures sit inside the picture box.
9. Signed out, the landing page's path walk → Expect a sixth row, amber card "Chapter 6 · 1 of 3 done" with no check, two locked
   stops after the walked one (since Lesson 22: "2 of 3 done", one locked stop).

### Learning path — Chapter 6, Lesson 22 "In, out with a gain, out with a loss" (no Part B rows yet)

**UI reproduction** — the same account as Lesson 21, after finishing it, on `http://localhost:5173/dashboard/spot/BTC/USDT`.
Since 2026-12-19.

1. Open the map → Expect chapter 6 "Order types" with Lessons 21 and 22 open and one stop "coming soon" (Checkpoint: orders and
   plans); "Chapter 6 · 0 of 3 done" until Lesson 21 is done. [learn.card.start] Lesson 22 → Expect screen 1 of 19, **What you will
   learn**: a path of four stops (Three/parts, Worth/the risk?, Exits/together, Plan/and buy), four numbered lines.
2. **Three decisions before you click** (Zoe's note: In, Out up, Out down), **The way out up: take-profit** (_take-profit_ tappable),
   **The way out down: stop-loss** (_stop-loss_ and _stop order_ tappable, "Lesson 21" and "Lesson 17") → **Which one is the stop-loss?** → **How much to buy**
   ("Lesson 17", 10 ÷ 4 = 2.5 coins, estimates leave fees out) → then **Put the plan in order**
   (drag five steps: the way in, the stop, the amount, the take-profit with the estimates, place the order).
3. **Reward against risk** (_reward against risk_
   tappable), **Math: 2 to 1** (Berwyn's five steps: 4.00, 8.00, 2, 10.00, 20.00; the answer "2 to 1", $20 for each $10 risked, before fees), **Math: breaking even** (two wins of 2.00 against one loss of 4.00 = 0.00; "Two wins and one loss break even…") → then **Is it worth it?** → **It aims for half of what it risks, so it must win twice as often as it loses just to break
   even**.
4. **Two exits, one coin** (_linked exits_ tappable, Berwyn's parcel-and-two-doors analogy), **Our exits attach to the buy**
   (its button starts a guided $100 buy with both exits on practice money, then comes back) → then **Which exit fired?** → **It is cancelled, because the pair is linked and the coins are gone**.
5. **Exits cover all the coins they lock**, **A waiting order does not retire** → **Your call: the report is in 20 minutes** →
   **Keep the plan as set** → **Pick three: the note has** (way in, a price for the gain, a price for the loss).
6. The summary ("Next up: the chapter 6 checkpoint") and the journal line about a coin you might buy. No "Try it" screen.
7. Phone (390 px): no sideways scroll; the pictures sit inside the picture box.
8. Signed out, the landing page's path walk → Expect chapter 6 "Chapter 6 · 2 of 3 done" with no check and one locked stop after
   the walked ones.

### Learning path — Chapter 6's checkpoint "Checkpoint: orders and plans" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 5's checkpoints passed, on `http://localhost:5173`. Since 2026-12-19.

1. Open the map → Expect the crown **Checkpoint: orders and plans** after Lesson 22 in chapter 6, open to test out, and
   "Chapter 6 · 0 of 3 done" on a fresh chapter (no stop is "coming soon"; this replaces the locked title in the Lesson 21 and 22
   steps above).
2. Open the crown → Expect 10 questions, "1 / 10", four options each, each explained once answered, no second try.
3. Answer three wrong, seven right → "Not yet", "7 of 10 right", a **Review Lesson N →** button for each lesson missed (Lessons
   21 and 22). [checkpoint.retry] starts again.
4. Answer two wrong, eight right → "Checkpoint passed · 8 of 10 right", with the "next chapter is open" line (chapter 7 is
   written since Lesson 23, 2026-12-19); [checkpoint.done] → the map with the crown ticked, chapter 7 open. Reload → still
   ticked (version 1 saved).
5. Signed out, the landing page's path walk → Expect chapter 6 with its checkpoint as a built stop, no locked stop, and the
   card ticked ("Chapter 6 · 3 of 3 done"); the first six cards ticked (since Lesson 23 a seventh row follows).
6. Phone (390 px): no sideways scroll.

### Learning path — Chapter 7, Lesson 23 "Several trades, one account" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 6's checkpoints passed, on `http://localhost:5173/dashboard/spot/BTC/USDT`.
No practice trade (no perpetual stop practice is built). Since 2026-12-19.

1. Open the map → Expect chapter 7 "Risk and your account" in purple after chapter 6, "Chapter 7 · 0 of 4 done", Lesson 23 open
   and three stops "coming soon" (Wild coins, smaller bets; Many bets, one storm; Checkpoint: risk and your account).
   [learn.card.start] Lesson 23 → Expect screen 1 of 17, **What you will learn**: a path of four stops (Trades/add up, Total/at
   risk, Stop vs/liq. price, Cut/back), Berwyn pointing, four numbered lines.
2. **Three trades, one account** (three boxes "Trade 1, 2, 3, risks $20", $60 at risk, 3%), **Add the risks** (_total exposure_
   tappable, Berwyn's bag-of-stones analogy) → **What is your total risk?** → **$60, which is 4% of the account**, **Math: total at risk** (Pulin's two steps, 3 × 20 = 60, 60 ÷ 2,000 = 0.03; "$60,
   3%").
3. **When they lose together** ("Lesson 4", "Lesson 16"), **A ceiling for the account** (3% to 6%, Zoe picks 5%, room for two
   more trades) → then **Put the steps in order** (drag four steps: list, add, compare, cut).
4. **Leverage does not set your risk** ("Lesson 20", "Lesson 17") → **What changes at 10x?** → **The cash locked as margin drops from $200 to $40**, **The stop must come first** (_liquidation price_ tappable,
   "Lesson 20", "Lesson 21"; entry 80.00, stop 76.00, liquidation about 72.00), **Math: is the liquidation past the stop?**
   (Berwyn's three steps, 1 ÷ 10 = 0.1, 8.00, 72.00) → then **Which stop is safe at 10x?** → **76.00** → **Match: four words**
   (four pairs).
5. **Your call: "just this once, 10%"** → **Take it at 1% by her habit: the total becomes $80, under her ceiling**. The summary
   ("Next up: Lesson 24") and the journal line about the trades you might hold at once. No "Try it" screen.
6. Phone (390 px): no sideways scroll; the pictures sit inside the picture box.
7. Signed out, the landing page's path walk → Expect a seventh row, violet card "Chapter 7 · 1 of 4 done" with no check, three
   locked stops after the walked one; the FAQ says "Twenty-three lessons in seven chapters".

### Learning path — Chapter 7, Lesson 24 "Wild coins, smaller bets" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 6's checkpoints passed and Lesson 23 done, on
`http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade (the draft offers none). Since 2026-12-19.

1. Open the map → Expect chapter 7 "Risk and your account" with Lessons 23 and 24 open, "Chapter 7 · 0 of 4 done" until Lesson 23
   is finished, and two stops "coming soon" (Many bets, one storm; Checkpoint: risk and your account).
   [learn.card.start] Lesson 24 → Expect screen 1 of 17, **What you will learn**: a path of four stops (Swings/differ, Stop past/the
   noise, Wilder,/smaller, Re-check/it), Pulin pointing, four numbered lines.
2. **Two weeks, two coins** (five short ranges, "CalmCoin about 3 a day", five tall ones, "StormCoin about 9 a day"), **The usual
   swing** (_average range_ and _daily range_ tappable; Bitcoin about 6% on average, about 3% to about 12%) → then **Which coin swings more?**
   → **Coin B**.
3. **A stop beyond the usual swing** (_stop-loss_ tappable, Berwyn's sandcastle analogy; a shaded band with a red stop at 95 inside it and
   an amber stop at 88 past it), **Too tight, too wide** → then **Which stop fits this coin?** → **88, 12 below**.
4. **Same risk, different size** ("Lesson 17"), **Math: the two sizes** (Berwyn's six steps, 5 coins, $500; 1.67 coins, $167; "about
   a third of the size") → then **Put the steps in order** (drag four steps).
5. **The range changes** (eight bars, 11 to 13 December about 3.2%, 14 to 18 December about 5.9%) → then **Match: coin type, what
   you do** (four pairs); **A tight stop with a big size** → then **Widen it, then what?** → **2 coins**.
6. **Your call: "it keeps stopping me out"** → **Move the stop to 88 and cut the size so the loss stays about $20**. The summary
   ("Next up: Lesson 25") and the journal line about the coin you might trade. No "Try it" screen.
7. Phone (390 px): no sideways scroll; the pictures sit inside the picture box.
8. Signed out, the landing page's path walk → Expect chapter 7's violet card "Chapter 7 · 2 of 4 done" with no check, two locked stops
   after the walked ones; the FAQ says "Twenty-four lessons in seven chapters".

### Learning path — Chapter 7, Lesson 25 "Many bets, one storm" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 6's checkpoints passed and Lessons 23 and 24 done, on
`http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade (the draft offers none). Since 2026-12-19.

1. Open the map → Expect chapter 7 "Risk and your account" with Lessons 23 to 25 open and one stop "coming soon" (Checkpoint: risk
   and your account). [learn.card.start] Lesson 25 → Expect screen 1 of 18, **What you will learn**: a path of four stops (Coins
   fall/alone?, Spread/your risk, Stable/cushion, Brakes/for a week), Pulin pointing, four numbered lines.
2. **One red week, nine coins** (nine red bars, BTC −19.1% to LINK −29.9%, "29 July to 5 August 2024"), **Moving together**
   (_correlated_ tappable, Pulin's two-boats analogy; two pairs of lines), **Storms pull coins together** → **Match: kind of holding, how it behaves** (three pairs), **A stablecoin cushion**
   (_stablecoin_ tappable, "Lesson 6") → then **Which holding really spreads it?** → **Half in five coins, half in a stablecoin**.
3. **Math: a bad day for the mix** (Berwyn's four steps; the bar of 50 / 30 / 20 and "−10%, −20%, 0%"; "11%, $110") → then **What did the mix lose?** → **14%, which is $140**.
4. **Moving together is one bet** (the three $20 boxes, "Lesson 23") → then **Pick the two that lower risk** (five tiles; pick the stablecoin share and the small, counted risks).
5. **The mix drifts** (_rebalancing_ tappable; $1,000 then $1,300, about 46%, sell $210, fee $0.21) → then **Trim or hold?** → the
   first option; **Brakes for a bad week** ("Lesson 15", 2% a day and 4% a week, an example, not advice) → **At the day limit** (today's losses reach 2%) → "Stop for today and
   review what happened".
6. **Your call: "double up to win it back"** → **Stop trading, review the trades, and keep her size**. The summary ("Next up:
   the chapter check") and the journal line about coins that fall together. No "Try it" screen.
7. Phone (390 px): no sideways scroll; the pictures sit inside the picture box.
8. Signed out, the landing page's path walk → Expect chapter 7's violet card "Chapter 7 · 3 of 4 done" with no check, one locked stop
   after the walked ones; the FAQ says "Twenty-five lessons in seven chapters".

### Learning path — Chapter 7's checkpoint "Checkpoint: risk and your account" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 6's checkpoints passed and Lessons 23 to 25 done, on
`http://localhost:5173`. Since 2026-12-19.

1. Open the map → Expect the crown **Checkpoint: risk and your account** after Lesson 25 in chapter 7, open to test out, and
   "Chapter 7 · 3 of 4 done" (no stop is "coming soon"; this replaces the locked title in the Lesson 23 to 25 steps above).
2. Open the crown → Expect 10 questions, "1 / 10", four options each, each explained once answered, no second try.
3. Answer three wrong, seven right → "Not yet", "7 of 10 right", a **Review Lesson N →** button for each lesson missed (Lessons
   23 to 25). [checkpoint.retry] starts again.
4. Answer two wrong, eight right → "Checkpoint passed · 8 of 10 right", with the "next chapter is open" line (chapter 8 is
   open since Lesson 26, 2026-12-19); [checkpoint.done] → the map with the crown ticked, chapter 8 open. Reload → still ticked
   (version 1 saved).
5. Signed out, the landing page's path walk → Expect chapter 7 with its checkpoint as a built stop, no locked stop, and the
   card ticked ("Chapter 7 · 4 of 4 done"); the FAQ says "Each chapter ends with a checkpoint".
6. Phone (390 px): no sideways scroll.

### Learning path — Chapter 8, Lesson 26 "Four speeds of trading" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 7's checkpoints passed, on `http://localhost:5173/dashboard/spot/BTC/USDT`.
No practice trade (the chapter offers none). Since 2026-12-19.

1. Open the map → Expect chapter 8 "Trading styles and planning" in green after chapter 7, "Chapter 8 · 0 of 4 done", Lesson 26
   open and three stops "coming soon" (Which speed fits your life?; Plan the trade, then trade the plan; Checkpoint: trading styles
   and planning). [learn.card.start] Lesson 26 → Expect screen 1 of 19, **What you will learn**: a path of four stops (Four/speeds,
   Hold/time, Costs/each, Risks/of time), Pulin pointing, four numbered lines.
2. **One chart, four ways to trade it** (one price line through four nested dashed windows: Months, Days, Hours, Minutes; _time-frame_
   tappable), **Position trading** → **Which one is a position trade?** → **She holds for months, with a target and an exit planned**, then **Swing trading** (real Bitcoin spot daily candles; _position trader_, _swing trader_
   tappable) → then **Trace a swing**: draw one line from the candle for 22 September 2025 to the one for 4 October 2025; a
   line that follows the price is right and the dotted model path shows the closes.
3. **Day trading** (_day trader_ tappable), **Scalping** (_scalping_ and _break-even_ tappable) → then **What did the round trip cost?** → **About $1, a fee on the buy and one on the sell**; **Perpetuals: cheaper, not free** (0.02% maker, 0.055% taker, about 0.11% for two market orders, with a two-step sum: 1,000 × 0.00055 = 0.55; 0.55 × 2 = 1.10).
4. **Think of it as fares** (Berwyn's bus-ticket analogy, two rows of tickets: "many rides a day: many tickets" and "2 rides a week: 2 tickets") → then **Match: speed and hold time** (four pairs).
5. **News while you are away**, **Holding a perpetual for days** (funding), then **Which risk fits the long hold?** → **News lands
   while they are not watching**, and **Styles are not boxes**.
6. **Your call: the busy trader earns more** → **Not by itself: every trade pays fees, and no speed promises a result**. The
   summary ("Next up: Lesson 27") and the journal line about a trade you might make. No "Try it" screen.
7. Phone (390 px): no sideways scroll; the pictures sit inside the picture box and the charts fit the card.
8. Signed out, the landing page's path walk → Expect an eighth row, green card "Chapter 8 · 1 of 4 done" with no check, three
   locked stops after the walked one; the FAQ says "Twenty-six lessons in eight chapters".

### Learning path — Chapter 8, Lesson 27 "Which speed fits your life?" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 7's checkpoints passed and Lesson 26 finished, on
`http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade (no offer). Since 2026-12-19.

1. Open the map → Expect chapter 8 "Trading styles and planning" with Lessons 26 and 27 open, "Chapter 8 · 1 of 4 done", and two stops
   "coming soon". [learn.card.start] Lesson 27 → Expect **What you will learn**: a path of four stops (Your/hours, Your/nerves,
   Your/money, Test/on paper), Pulin pointing, four numbered lines.
2. **Two weeks on one page** and **Hours you can really give** (two week grids, Lena's with a few amber gaps, Zoe's with a block of
   amber mornings) → **Which speed fits short looks?** → the swing or position answer.
3. **Think of it as a pot on the stove** (two pots, _risk tolerance_ tappable; Berwyn's analogy) → **The price moves 2% in an hour**
   → the plan-led answer.
4. **Math: the same goal on two account sizes** (_account size_ tappable; three steps: 500 × 2 ÷ 100 = 10; 5,000 × 2 ÷ 100 =
   100; 100 ÷ 10 = 10; two bars, $10 and $100) → **A small account and big hopes** (_risk per trade_ tappable; fee $0.50 and $5) →
   **The goal does not set your risk** → "Nothing: the risk per trade still follows the rule, and a smaller goal fits".
5. **What each speed needs on your desk**, then **Match: person and fitting speed** (three pairs), **What you will keep doing**, **Four questions to ask yourself** (four tiles), **Test a
   speed on paper first** (text only, no button), **Which limit is hard to move?** → the free hours, **Your life changes, so can your
   style**.
6. **Your call: the video that quit a job** → "Judge a speed by your own hours, nerves and money, and promise yourself no result". The
   summary ("Next up: Lesson 28") and the one-line note sheet. No "Try it" screen.
7. Phone (390 px): no sideways scroll; the pictures sit inside the picture box.
8. Signed out, the landing page's path walk → Expect chapter 8 "Chapter 8 · 2 of 4 done" with two locked stops after the walked ones; the
   FAQ says "Twenty-seven lessons in eight chapters".

### Learning path — Chapter 8, Lesson 28 "Plan the trade, then trade the plan" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 7's checkpoints passed and Lessons 26 and 27 finished, on
`http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade (no offer). Since 2026-12-19.

1. Open the map → Expect chapter 8 with Lessons 26 to 28 open, "Chapter 8 · 2 of 4 done", and the checkpoint after them (see the next section; it was "coming soon" before 2026-12-19). [learn.card.start]
   Lesson 28 → Expect **What you will learn**: a path of four stops (Trade/plan, Ask/first, Review/it, Few/trades), Pulin pointing.
2. **Two trades, one result** (two trade records, both about $10 lost), **The plan and the checklist** (_trade plan_ and _pre-trade
   checklist_ tappable) → **Match: plan part and its question** (four pairs).
3. **Think of it as a pre-flight check** (Pulin's analogy, the five-question list) → **Which answer says "do not trade"?** → "Do not
   place it yet: the stop is missing" → **The order of things** (drag five steps).
4. **The Journal tab holds your plan** (the drawn Journal tab, newest line first: 11:30, 10:44, 10:42; open the real tab under the chart to compare), **After the close: review**
   (_trade journal_ tappable) → **The win that broke the plan** → "A win, but it broke the plan".
5. **Find the pattern in your own records**, **What can five trades tell you?** (pick three: tiles 1, 3 and 6), **Keep it small, keep it
   going**.
6. **Your call: the perfect setup** → "Write the plan first, even a short one". The summary ("Next up: the chapter checkpoint") and the
   one-line note sheet ("What is the first line of my plan?"). No "Try it" screen.
7. Phone (390 px): no sideways scroll; the pictures sit inside the picture box.
8. Signed out, the landing page's path walk → Expect chapter 8 "Chapter 8 · 3 of 4 done", ticked once the checkpoint is built (see the next section); the FAQ says
   "Twenty-eight lessons in eight chapters".

### Learning path — Chapter 8's checkpoint "Checkpoint: trading styles and planning" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 7's checkpoints passed and Lessons 26 to 28 done, on
`http://localhost:5173`. Since 2026-12-19.

1. Open the map → Expect the crown **Checkpoint: trading styles and planning** after Lesson 28 in chapter 8, open to test out, and
   "Chapter 8 · 3 of 4 done" (no stop is "coming soon" anywhere on the path).
2. Open the crown → Expect 10 questions, "1 / 10", four options each, each explained once answered, no second try.
3. Answer three wrong, seven right → "Not yet", "7 of 10 right", a **Review Lesson N →** button for each lesson missed (Lessons
   26 to 28). [checkpoint.retry] starts again.
4. Answer two wrong, eight right → "Checkpoint passed · 8 of 10 right", with "the next chapter is open." (chapter 9 opens, since
   2026-12-21; it said "More chapters are on the way." before); [checkpoint.done] → the map with the crown ticked. Reload → still ticked (version 1 saved).
5. Signed out, the landing page's path walk → Expect chapter 8 with its checkpoint as a built stop, no locked stop, and the card
   ticked ("Chapter 8 · 4 of 4 done"); all eight cards ticked; the FAQ says "Twenty-eight lessons in eight chapters" and "Each
   chapter ends with a checkpoint".
6. Phone (390 px): no sideways scroll.

### Learning path — Chapter 9, Lesson 29 "What a chart can and cannot tell you" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 8's checkpoints passed, on `http://localhost:5173/dashboard/spot/BTC/USDT`.
No practice trade (no offer). Since 2026-12-21.

1. Open the map → Expect chapter 9 "Reading the chart" in amber after chapter 8, "Chapter 9 · 0 of 5 done", Lesson 29 open and (before Lesson 30's
   build) four stops "coming soon" (Reading one candle; Highs, lows and which way it is going; Read first, then act; Checkpoint: reading the
   chart). [learn.card.start] Lesson 29 → Expect screen 1 of 20, **A record, not a crystal ball** (a page of candles and a "?" tag),
   then **What you will learn**: a path of four stops (Chart/reading, Known/news, Trends/carry on, Not a/promise), Pulin pointing.
2. **Reading what price did** (_technical analysis_ tappable) → **What does it study?** → "The past prices on a chart", **Think of it as footprints** (Berwyn's analogy, footprints fading
   toward a "?").
3. **Idea 1: known news is in the price** (_priced in_ tappable), **Math: expected, then a surprise** (made-up SunCoin, five steps,
   0.5% and 10%) → **What does a quiet day say?** → "Many people expected it, so it was mostly in the price already".
4. **Idea 2: trends tend to carry on** (real Solana spot candles, 18 August to 27 September 2026, markers $77.05 and $121.99; _trend_
   tappable), **Math: how far did it climb** (about 58%) → **Which sentence is honest?** → the first, **Trends end too** (the same coin to 20 November, marker $68.87; _hindsight_
   tappable; a three-step sum, about 43.5%).
5. **Idea 3: people react alike** (_fear and greed_ tappable) → **Match: idea to meaning** (four pairs), **What a chart cannot show**
   (a candle with three faded tags) → **What can a chart show?** (pick three: tiles 1, 2 and 3), **Where the chart fits your plan**
   (Lesson 22's three-box note; the card now points to the stop, Lesson 32, and names no button).
6. **Your call: a shape that always works** → "Treat it as a tendency: keep her size small and her stop in place". The summary ("Next up:
   Lesson 30") and the one-line note sheet. No "Try it" screen.
7. Phone (390 px): no sideways scroll; the pictures sit inside the picture box and the charts fit the card.
8. Signed out, the landing page's path walk → Expect a ninth row, amber card "Chapter 9 · 2 of 5 done" with no check, three locked
   stops after the walked ones; the FAQ says "Thirty lessons in nine chapters".

### Learning path — Chapter 9, Lesson 30 "Reading one candle" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 8's checkpoints passed and Lesson 29 finished, on
`http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade (the "Try it" card is left out: practice tour pending). Since 2026-12-21.

1. Open the map → Expect chapter 9 "Reading the chart" with Lessons 29 and 30 open and three stops "coming soon", "Chapter 9 · 1 of 5
   done" after Lesson 29. [learn.card.start] Lesson 30 → Expect screen 1 of 19, **Two days, two stories** (two real candles, 20 Aug
   and 23 Jan), then **What you will learn**: a path of four stops (Body/size, Wick/reach, Candle/lengths, Close/in range).
2. **The body: how far, which way** (_candle body_ tappable) → **What does the body say?** → "Price closed well above where it opened that day", **The wicks** (_wicks_ tappable, Pulin's thrown-ball analogy), **Math: body and wicks** (six steps, ends 50).
3. **Match: shape to reading** (four pairs), **A long body** (20 Aug, about 82% and 91%), **A long wick** (21 Nov, 06:00 UTC),
   **Math: the wick as a share** (about 65%) → **Which day travelled further?** → the third option (21 November).
4. **Hours build the day** (24 hourly candles, an arrow, one daily candle; no tappable term) → **Which hour is the daily
   high?** → "61,000.00, the highest of the 24 hourly highs". **Candles join up**: a real Bitcoin chart, 17 to 23 November 2026, marker
   "closed $58,951.60" on 20 November (with no history, the drawn chain) → **Where does a jump show?** → "In a long body or a long wick".
5. **Pick 3: what a long upper wick tells** (tiles 1, 2 and 3), then **Your call: three green in a row** → "A colour records the day
   that is over; it does not promise the next one". The summary ("Next up: Lesson 31") and the one-line note sheet. No "Try it" screen.
6. Phone (390 px): no sideways scroll; the pictures sit inside the picture box and the chart fits the card.
7. Signed out, the landing page's path walk → Expect the ninth row's card "Chapter 9 · 2 of 5 done" with three locked stops; the FAQ
   says "Thirty lessons in nine chapters".

### Learning path — Chapter 9, Lesson 31 "Highs, lows and which way it is going" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 8's checkpoints passed and Lessons 29 and 30 finished, on
`http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade (no offer). Since 2026-12-21.

1. Open the map → Expect chapter 9 "Reading the chart" with Lessons 29 to 31 open and two stops "coming soon", "Chapter 9 · 2 of 5
   done" after Lesson 30. [learn.card.start] Lesson 31 → Expect screen 1 of 21, **Zigs and zags** (a zigzag whose tops and bottoms
   climb, two dashed guides), then **What you will learn**: a path of four stops (Swing/points, Higher/or lower, Up, down/sideways,
   Late/signs).
2. **Swing highs and swing lows** (a real Bitcoin chart, 14 to 23 April 2026, markers "Swing high" on 17 April and "Swing low" on 20
   April; _swing high_ and _swing low_ tappable) → **Which marked candle is a swing high?** (chart with A to D) → C, then **A swing is known late** (five real candles, "stay lower", "Today: not yet").
3. **Higher highs, higher lows: an uptrend** (10 April to 10 May, six High/Low markers; _uptrend_ tappable, Berwyn's staircase
   analogy), **Math: is each step higher?** (4.00 and 3.00) → **Label the points** (numbers 1 to 4) → the second option.
4. **Lower highs, lower lows: a downtrend** (12 January to 2 February 2026; _downtrend_ tappable), **Level highs and lows: sideways**
   (5 July to 16 August; _sideways_ tappable) → **Match: pattern to name** (four pairs).
5. **The first sign: a lower high** (to 12 May), **The break** (to 20 May, so the 18 May swing low has two later candles; markers "Lower high" and "Lower swing low"; the labels are kept apart so none overlaps) → **A dip or a close?** (SunCoin, made up: last swing low 50.00, low 49.50, close 50.80) → "No: it only dipped
   under, and closed back above" → **Then a lower swing low** (the 18 May low, known on 20 May; "22.8%") →
   **Put the warnings in order** (drag and drop: climb, lower high, close under, lower swing low).
6. **Same coin, two stretches of time** (two charts side by side, both ending 18 May: 45 bars and 7 bars) → **Who is right?** → the fourth option.
   **Your call: the first lower high** → "Keep the plan and watch: your sell sign has not come". The summary ("Next up: Lesson 32") and the one-line note
   sheet. No "Try it" screen.
7. Phone (390 px): no sideways scroll; the pictures sit inside the picture box, the charts and the two-chart pair fit the card.
8. Signed out, the landing page's path walk → Expect the ninth row's card "Chapter 9 · 3 of 5 done" with two locked stops; the FAQ
   says "Thirty-one lessons in nine chapters".

### Learning path — Chapter 9, Lesson 32 "Read first, then act" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 8's checkpoints passed and Lessons 29 to 31 finished, on
`http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade (the "Try it" card is left out: practice tour pending). Since 2026-12-21.

1. Open the map → Expect chapter 9 "Reading the chart" with Lessons 29 to 32 open and the checkpoint after them (see the next section; it was "coming soon" before 2026-12-21), "Chapter 9 · 3 of 5
   done" after Lesson 31. [learn.card.start] Lesson 32 → Expect screen 1 of 17, **It looks cheap** (a real Bitcoin chart that stops on 25
   January), then **What you will learn**: a path of four stops (Trend/line, Wait for/a sign, Stop/from chart, Five/steps).
2. **Draw a trend line** (_trend line_ tappable; a ramp under a price line, Pulin's analogy) → **Draw the line**: draw one straight line
   from the low of 16 April to the low of 29 April (10 April to 10 May) → "Right." with a straight green line; a bowed line is "Not quite."
3. **What does the plan say?** (a dashed line at 79,179.80; the chart stops on 15 May) → Sell;
   the chart plays on to 18 May. Then **When the line breaks** (10 April to 18 May with a green line through the two lows; markers "73,292.00", "74,936.60", "Wick
   under", "Close 76,999.40"; the text starts "Three days later, on 18 May").
4. **Wait for a sign** (_confirmation_ tappable; 12 January to 4 March, three markers) → **Is this the sign?** (SunCoin, made up: last top 70.00, close 68.00) → "Not yet: there is no close above
   70.00" → **A stop from the chart** (three levels, 80.00,
   76.00, 75.50) → **Math: stop, distance, size** (five steps, ends "2 coins" and "9.00") → **Where does the stop go?** → the third
   option (75.50).
5. **Five steps to read a chart** (five numbered icons) → **Put the steps in order** (drag and drop) → **Ready to act when** (pick tiles
   2, 4 and 6) → **Your call: the cheap-looking fall** → "Wait for a sign, and write the stop before any buy"; the chart plays on to 6
   February. The summary ("Next up: the chapter checkpoint") and the one-line note sheet. No "Try it" screen.
6. Phone (390 px): no sideways scroll; the pictures sit inside the picture box, the charts fit the card, and a finger can draw the line.
7. Signed out, the landing page's path walk → Expect the ninth row's card "Chapter 9 · 4 of 5 done" with one locked stop; the FAQ said
   "Thirty-two lessons in nine chapters" (it says "Thirty-three lessons in ten chapters" since Lesson 33, "Thirty-four" since Lesson 34, "Thirty-five" since Lesson 35).

### Learning path — Chapter 10, Lesson 33 "When a candle stands still" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 9's checkpoints passed, on
`http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade (practice tour pending). Since 2026-12-21.

1. Open the map → Expect chapter 10 "Candle patterns" (purple) with Lesson 33 open and four "coming soon" titles ("Long tails at a
   turn", "Two candles, one story", "Did the crowd show up?", "Checkpoint: candle patterns"). [learn.card.start] Lesson 33 → Expect
   screen 1 of 16, **What you will learn**: a path of four stops (Small/body, Doji/shapes, Place/matters, Wait/for close) and the four
   lines "What a small body says about a day" to "Why you wait for the candle to close".
2. **A busy day that went nowhere** (a real Bitcoin chart, 14 to 27 January 2025, the 23 January candle marked "Zoe's candle") →
   **Small body: nobody got their way** (_indecision_ tappable; "the body is only 3.5% of the range") → **Analogy: a rope that went
   nowhere** (a rope, a flag in the middle, arrows "far this way" and "far that way").
3. **Read the numbers** → pick "Price went far both ways and ended near its start" → "Right." and the Why ("about 4% of it"); any other
   option → "Not quite." and **Try again**.
4. **The doji** (_doji_ tappable; three drawn shapes: plus, T, flipped T) → **Two odd shapes, two real days** (two charts side by side:
   Bitcoin to 3 March 2025 with "Long line below" on 28 February, Chainlink to 17 April 2025 with "Long line above" on 14 April).
5. **What did the long line below report?** (the Bitcoin chart again) → "Price traded far lower during the day, then came back by the
   close" → "Right." ("6,088.73 above the low, about 88%").
6. **Match: shape to story** → tap a shape then a story, four times → each pair shows ✓ or ✕, then "Right." or "Not quite." and the Why; **Try again** after a wrong one.
7. **A shape counts once it has closed** (_closes_ tappable; one candle at 06:00, 14:00 and 24:00) → **The same shape in two places**
   (two Bitcoin charts: "23 Jan" and "28 Feb"; "0.4% lower", "a fall of 12.2% in five days").
8. **Which place do traders watch?** → "Coin A's, because the fall has paused and they wait for a sign" → then **Your call: the day is half over** → "Wait for the 00:00 UTC close, then read it" → "Right." and the Why ("a clue, just not a
   promise") → **Pick 2: true of a doji** (the right two are "Open and close are about equal" and "It says nothing sure about what
   comes next") → the summary ("Next up: Lesson 34") and the one-line note sheet. No "Try it" screen.
9. Phone (390 px): no sideways scroll; the pictures sit inside the picture box, the two side-by-side charts fit the card and their
   marker labels are not clipped.
10. Signed out, the landing page's path walk → Expect a tenth row, "Chapter 10 · 1 of 5 done", one built stop and four locked ones; the
    FAQ says "Thirty-three lessons in ten chapters" (since Lesson 34: "Chapter 10 · 2 of 5 done" and "Thirty-four lessons in ten chapters"; since Lesson 35: "3 of 5" and "Thirty-five").

### Learning path — Chapter 10, Lesson 34 "Long tails at a turn" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 9's checkpoints passed and Lesson 33 done, on
`http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade (practice tour pending). Since 2026-12-21.

1. Open the map → Expect chapter 10 "Candle patterns" with Lessons 33 and 34 open and three "coming soon" titles ("Two candles, one
   story", "Did the crowd show up?", "Checkpoint: candle patterns"). [learn.card.start] Lesson 34 → Expect screen 1 of 19, **What you
   will learn**: a path of four stops (Hammer / star, Place / matters, Wait / for next, Stop / beyond) and the four lines "The hammer
   and the shooting star" to "Where a stop goes".
2. **A fall, then a candle with a long tail below** (a real Bitcoin chart, 6 to 15 June 2022, the 15 June candle marked "Today", nothing
   after it; four chat lines, "down 26.4% in five days") → **The hammer: shape and place** (_hammer_ tappable; three falling candles and
   a hammer, labelled "little or no wick above", "small body", "lower wick at least 2x the body").
3. **Math: is the tail long enough?** (the 10 March 2023 chart, "Hammer" below 10 March; three steps: 215.41, 595.39, 2.76; ends
   "about 2.8 times the body").
4. **Which one is the hammer?** (three drawn candles A, B, C) → the third option ("C: open 50.00, high 50.30, low 44.00, close 49.00") →
   "Right." and the Why ("five times the body"); any other option → "Not quite." and **Try again**. Then **The story in one candle** (the same chart; "price went down to 19,555.00, then came back up to close
   at 20,150.39").
5. **The mirror: the shooting star** (_shooting star_ tappable; Bitcoin to 18 July 2025, "Shooting star" above 14 July, "a rise of
   9.3% in five days") → **Match: shape and place to name** (four descriptions to Hammer, Shooting star, Doji, Neither; ✓ or ✕ for each
   pair, then "Right." or "Not quite.").
6. **Same shape, another place** (two small charts, "after falls" and "after rises", the same candle) → **Wait for the next candle**
   (_confirmation_ tappable; a hammer, a dashed line "its high", the next candle closing above).
7. **Was it confirmed?** → "No: the close, 20,401.20, is under the high, 22,804.62" → "Right." ("a plan that waited for one would
   not have bought") → **Two hammers, two endings** (two Bitcoin charts, 15 June 2022 and 10 March 2023, each with "Hammer" below its candle; "20,401.20", "22,804.62", "20,457.85", "20,365.81") →
   **Where the stop goes** (a hammer, the confirming close and a stop line a little under the low; "19,500.00",
   "957.85", "4.7%").
8. **Before the count: a guess** → "8" → "Right." ("It was 8 of the 19") → **We counted** (four bars: hammers 42.1% and any day 49.3%
   next close higher, stars 61.1% and any day 50.4% next close lower; the text says 42%, 61%, 49%, 50%).
9. **Your call: a hammer on a coin you hold at a loss** → "Set a stop under today's low, and add nothing before a close above its high" →
   "Right." and the Why ("A hammer is a clue, not a sign") → **Put the steps in order** (drag and drop, five steps from "See the run of falls" to
   "Work out the size from the stop distance") → the summary ("Next up: Lesson 35, two candles, one story") and the one-line note
   sheet. No "Try it" screen.
10. Phone (390 px): no sideways scroll; the pictures sit inside the picture box with every caption inside its frame, the two
    side-by-side charts fit the card and their marker labels are not clipped.
11. Signed out, the landing page's path walk → Expect the tenth row, "Chapter 10 · 2 of 5 done", two built stops and three locked
    ones; the FAQ says "Thirty-four lessons in ten chapters".

### Learning path — Chapter 10, Lesson 35 "Two candles, one story" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 9's checkpoints passed and Lessons 33 and 34 done, on
`http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade (practice tour pending). Since 2026-12-21.

1. Open the map → Expect chapter 10 "Candle patterns" with Lessons 33 to 35 open and two "coming soon" titles ("Did the crowd show
   up?", "Checkpoint: candle patterns"). [learn.card.start] Lesson 35 → Expect screen 1 of 17, **What you will learn**: a path of
   four stops (Two / candles, Body / covered, Wait / and plan, Not / a promise) and the four lines "What an engulfing pair is" to "Why
   it is a clue, not a promise".
2. **A small red day, then a big green one** (a real Bitcoin chart, 18 to 27 July 2022, nothing after 27 July and no markers; text
   "Zoe, from Lesson 17, studies Bitcoin on 27 July 2022", two chat lines) → **The bullish engulfing** (_engulfing_ tappable; two
   falling candles, a small red one and a green one covering it, labels "new close 101", "old open 100", "new open 96"; the wave
   analogy "Think of it as a big wave washing over a small one").
3. **Does it cover?** → "Pair A only" → "Right." and the Why ("Pair A closes at 101"); any other option → "Not quite." and **Try
   again**.
4. **The real one** (the Bitcoin chart to 31 July with "21,248" below 26 July and "22,950" above 27 July; "21,312.66", "22,950.43",
   "8.2% under the close of 21 July") → **Math: how much bigger** (three steps: 64.44, 1,702.21, 26.4; ends "about 26 times the red
   one").
5. **The bearish engulfing** (Bitcoin to 30 August 2024, "64.2k" above 25 August and "62.8k" below 26 August; "64,153.50",
   "62,834.75", "a rise of 8.8% in five days") → **Confirm, then place the stop** (_confirmation_ and _stop_ tappable; a pair, a dashed line "its high", the next close above it,
   a stop line "stop, just under the pair's low") → **Pick 3: what deserves attention** (the right three are "A clear run before it",
   "The second body is much bigger than the first" and "The next close goes beyond it"; any other pick set → "Not quite." and **Try
   again**).
6. **Math: a wide stop, a small size** (the Bitcoin chart with "23,846" above 28 July
   and a dashed "Stop" line at 20,700; three steps: 3,145.75, 0.1319, 152; ends "About $152 of coin, not $2,000").
7. **Put the steps in order** (drag and drop, five steps from "See the small candle and the covering candle after a clear run" to
   "Size the trade from the stop distance") → **What does the plan say on 30 August?** → "Do not buy: the close is under 20,427.41" → "Right." and the Why ("A rule decided
   beforehand beats a feeling").
8. **Two that did not follow through** (two Bitcoin charts side by side: 29 August 2022
   with "20,293" and "19,812", 23 May 2025 with "107,313" and "107,763"; "19,811.52", "20,427.41", "107,763.10", "106,796.70").
9. **We counted, with a bigger sample** (four bars: bullish 51.5% and any day 49.3% next close higher, bearish 41.5% and any day
   50.4% next close lower; the text says 51%, 42%, 49%, 50% and "to 19 December 2026") → **Your call: a clean engulfing, a far stop**
   → "Size the trade from the stop distance, which gives a smaller position" → "Right." and the Why ("about $150") → the summary
   ("Next up: Lesson 36, whether a crowd traded behind a candle") and the one-line note sheet. No "Try it" screen.
10. Phone (390 px): no sideways scroll; the pictures sit inside the picture box with every caption inside its frame, the two
    side-by-side charts fit the card and their marker labels are not clipped.
11. Signed out, the landing page's path walk → Expect the tenth row, "Chapter 10 · 3 of 5 done", three built stops and two locked
    ones; the FAQ says "Thirty-five lessons in ten chapters".

### Learning path — Chapter 10, Lesson 36 "Did the crowd show up?" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 9's checkpoints passed and Lessons 33 to 35 done, on
`http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade (practice tour pending). Since 2026-12-21.

1. Open the map → Expect chapter 10 "Candle patterns" with Lessons 33 to 36 open and one "coming soon" title ("Checkpoint: candle
   patterns"). [learn.card.start] Lesson 36 → Expect screen 1 of 19, **What you will learn**: a path of four stops (Volume / is crowd,
   Compare / to usual, Moves / and crowd, One / exchange) and the four lines "What volume is" to "Why it is one exchange's number".
2. **Same shape, a different crowd** (a four-line chat; twelve bars of Bitcoin's daily volume, 10 Mar ringed, caption "real numbers;
   the app draws no bars") → **Volume: how much traded** (_volume_ tappable; "11,758 BTC", "Lesson 19 showed volume by the hour").
3. **The bar's colour follows the candle** (two bars of one height, one green "up candle", one red "down candle") → **What does a tall
   green bar say?** → "A lot traded, and the candle closed at or above its open" → "Right." and the Why ("Green copies the candle");
   any other option → "Not quite." and **Try again**.
4. **High compared with what?** (_relative volume_ tappable; 800 against 8,000, each "usual" dashed; the analogy "Think of it as a
   corner shop's busy day") → **Math: how many times its usual** (the bars with the five days bracketed, "the five days: usual
   3,824"; three steps: 19,120 (the five days rounded so the sum fits a phone), 3,824, 3.07; ends "About 3 times its recent usual: a crowd").
5. **Which candle had a crowd behind it?** → "Day A: 2.1 times its usual is a crowd" → "Right." and the Why ("Day B traded less than
   half").
6. **Big moves bring a crowd** (Bitcoin to 14 March 2023, "0.36x usual" below 4 March and "1.76x usual" above 13 March; "1,331 BTC",
   "9.6%", "about 1.6 to 1.8 times") → **Two hammers, two crowds** (two charts side by side, Bitcoin "3.07x usual" below 10 March and
   LINK "0.77x usual" below 28 February; "19.6% higher", "2.5% lower").
7. **Match: reading to meaning** (four pairs; any wrong pairing → "Not quite." and **Try again**) → **A busy day is not a verdict**
   (Bitcoin to 9 February 2026, "2.3x usual" above 5 February and "Next day" below 6 February; "14.0%", "73,158.60", "62,899.00",
   "70,561.80", "12.2%").
8. **We counted** (four bars: crowd 58.8% and thin 51.7% next close higher, crowd 33.3% and thin 42.6% next close lower, two dashed
   lines, "dashed: any day, 49.3% and 50.4%"; the text says 59%, 52%, 33% and 43%) → **Before you trust a shape** (Pick 3: the right
   three are "Where it sits: after a run or in the middle of nowhere", "Did the candle close yet?" and "Its volume against the coin's
   usual"; any other pick set → "Not quite." and **Try again**).
9. **Whose volume is it?** (three made-up bars, Exchange A, B and C, "made up: each place counts its own") → **Where to look here**
   (a drawn "Volume (base)" stat with "12,345" and an arrow from a row of candles; on a screen 1024 px or wider the real symbol bar
   shows the same stat) → **Your call: a hammer on a quiet day** → "Wait for a close above the hammer's high and size from the stop,
   as with any hammer" → "Right." and the Why ("Quiet volume is one more fact, not a verdict") → the summary ("Next up: the
   Candle patterns checkpoint") and the one-line note sheet. No "Try it" screen.
10. Phone (390 px): no sideways scroll; the pictures sit inside the picture box with every caption inside its frame, the two
    side-by-side charts fit the card and their marker labels are not clipped.
11. Signed out, the landing page's path walk → Expect the tenth row, "Chapter 10 · 4 of 5 done", four built stops and one locked one;
    the FAQ says "Thirty-six lessons in ten chapters".

### Learning path — Chapter 9's checkpoint "Checkpoint: reading the chart" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 8's checkpoints passed and Lessons 29 to 32 done, on
`http://localhost:5173`. Since 2026-12-21.

1. Open the map → Expect the crown **Checkpoint: reading the chart** after Lesson 32 in chapter 9, open to test out, and
   "Chapter 9 · 4 of 5 done" (chapter 10's four unwritten stops are "coming soon" titles since 2026-12-21).
2. Open the crown → Expect 10 questions, "1 / 10", four options each, each explained once answered, no second try, and no chart.
3. Answer three wrong, seven right → "Not yet", "7 of 10 right", a **Review Lesson N →** button for each lesson missed (Lessons
   29 to 32). [checkpoint.retry] starts again.
4. Answer two wrong, eight right → "Checkpoint passed · 8 of 10 right", with "…to revisit, and the next chapter is open." (chapter 10 opens
   since 2026-12-21); [checkpoint.done] → the map with the crown ticked. Reload → still ticked (version 1 saved).
5. Signed out, the landing page's path walk → Expect chapter 9 with its checkpoint as a built stop, no locked stop, and the card
   ticked ("Chapter 9 · 5 of 5 done"); the nine finished cards ticked, chapter 10's not; the FAQ says "Thirty-three lessons in ten
   chapters" (since Lesson 34: "Thirty-four") and "The first nine chapters each end with a checkpoint".
6. Phone (390 px): no sideways scroll.

### Learning path — Chapter 10's checkpoint "Checkpoint: candle patterns" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 9's checkpoints passed and Lessons 33 to 36 done, on
`http://localhost:5173`. Since 2026-12-21.

1. Open the map → Expect the crown **Checkpoint: candle patterns** after Lesson 36 in chapter 10, open to test out ("coming soon" titles
   were chapter 11's unwritten stops from Lesson 37 to its checkpoint, 2026-12-21; none remain).
2. Open the crown → Expect 10 questions, "1 / 10", four options each, each explained once answered, no second try, and no chart.
3. Answer three wrong, seven right → "Not yet", "7 of 10 right", a **Review Lesson N →** button for each lesson missed (Lessons
   33 to 36). [checkpoint.retry] starts again.
4. Answer two wrong, eight right → "Checkpoint passed · 8 of 10 right", with "…to revisit, and the next chapter is open." (chapter 11 opens
   since Lesson 37, 2026-12-21; before it there was no such line); [checkpoint.done] → the map with the crown ticked. Reload → still ticked (version 1 saved).
5. Signed out, the landing page's path walk → Expect chapter 10 with its checkpoint as a built stop, no locked stop, and the card
   ticked ("Chapter 10 · 5 of 5 done"); all ten cards ticked; the FAQ said "Thirty-six lessons in ten chapters" and "Each chapter
   ends with a checkpoint" (Lessons 37 to 40 changed the count; "The first ten chapters each end with a checkpoint" read until
   chapter 11's checkpoint, 2026-12-21).
6. Phone (390 px): no sideways scroll.

### Learning path — Chapter 11, Lesson 37 "Where price keeps turning back" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 10's checkpoints passed, on
`http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade (practice tour pending: `mark-levels`). Since 2026-12-21.

1. Open the map → Expect chapter 11 "Floors and ceilings" (green band) with Lesson 37 open and four "coming soon" titles at the time (since Lesson 38: three; "A level is a
   band, not a line", "Through the level, or back again?", "A plan built on a level", "Checkpoint: floors and ceilings").
   [learn.card.start] Lesson 37 → Expect screen 1 of 17, **Three weeks, two prices**: Bitcoin's daily candles for July 2025, no markers,
   and the text "Why would a price keep turning back at the same two places?"
2. **What you will learn** (a path of four stops: Floors / ceilings, Why it / forms, Find it / on chart, Levels / can break; the four lines
   "What a floor and a ceiling are on a chart" to "Why a level can still give way") → **A ceiling** (_resistance_ tappable; three arrows
   above 17, 22 and 28 July, "120,957.70", "120,236.80", "119,800.00"; "within 1%", "123,260.20", "119,844.50") → **A floor** (_support_
   tappable; three arrows below 15, 22 and 25 July, "115,735.50", "116,100.10", "114,711.90"; "within about 1.2%").
3. **Which candle is it?** (four marked candles A to D) → "B (17 July)" → "Right." and the Why ("B is the 17 July candle"); any other option
   → "Not quite." and **Try again**.
4. **Think of it as a room** (a price bouncing between a dashed floor and a dashed ceiling, labels "ceiling" and "floor", caption
   "bounces, but a level can break"; the analogy "Think of it as a ball bouncing in a room") → **Why does price turn in the same place?**
   (_limit orders_ and _order book_ tappable; order tags at a dashed ceiling, a bubble "that price", caption "orders often wait near it";
   "not about crypto").
5. **Match: word to meaning** (four pairs: Resistance, Support, Sideways, One touch; any wrong pairing → "Not quite." and **Try again**) →
   **Finding one** (the swing highs "High" above 17, 22 and 28 July and the swing lows "Low" below 15, 22 and 25 July; "On a computer, the
   Horizontal Line tool in the left toolbar's Trend Lines group draws a flat line").
6. **Math: how much room** (arrows "Ceiling top" above 17 July and "Floor bottom" below 25 July; three steps: 120,957.70 − 114,711.90 =
   6,245.80; 6,245.80 ÷ 114,711.90 ≈ 0.0544; 0.0544 × 100 = 5.44; ends "about 5.4% of the floor's price").
7. **What is worth marking?** (Pick 3: the right three are "Price turned there at least twice", "The turns sit at about the same price"
   and "The turns were swing points"; any other pick set → "Not quite." and **Try again**).
8. **A floor can give way** (Bitcoin to 1 August 2025, "114,711.90" below 25 July and "113,296.40" below 1 August; "1,415.50", "1.23%")
   → **What did that close tell you?** → "This floor failed this time, and nothing more" → "Right." and the Why ("One close under the
   floor says this floor failed this time").
9. **Put the steps in order** (drag five steps: find the swing highs (or lows), look for two at about the same price, draw a flat line,
   watch whether price turns there again, count how many times it turned; a wrong order → "Not quite." and **Try again**) → **Your
   call: "it always turns here"** → "Buy a small amount and set a stop just under the floor first" → "Right." and the Why ("Three turns
   are a hint, not a law") → the summary ("Next up: Lesson 38") and the one-line note sheet. No "Try it" screen.
10. Phone (390 px): no sideways scroll; the three pictures sit inside the picture box with every caption inside its frame, and the
    marker labels on the July charts are not clipped.
11. Signed out, the landing page's path walk → Expect the eleventh row, "Chapter 11 · 1 of 5 done", one built stop and four locked ones, no
    check on its card; the FAQ says "Thirty-seven lessons in eleven chapters".

### Learning path — Chapter 11, Lesson 38 "A level is a band, not a line" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 10's checkpoints passed and Lesson 37 done, on
`http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade (practice tour pending: `mark-a-zone`). Since 2026-12-21.

1. Open the map → Expect chapter 11 "Floors and ceilings" with Lessons 37 and 38 built and three "coming soon" titles ("Through the
   level, or back again?", "A plan built on a level", "Checkpoint: floors and ceilings"). [learn.card.start] Lesson 38 → Expect screen 1
   of 16, **Exactly 120,000?**: July 2025's candles, a dashed line "Zoe's line" at 120,000, arrows "120,957.70", "120,236.80", "119,800.00"
   above 17, 22 and 28 July; "Two went over her line and one fell short."
2. **What you will learn** (four stops: Band, not / a line · Round / numbers · Roles / can flip · Did it / hold?; the four lines "Why a level
   is a band, not a line" to "How often a level held in our count") → **A band, not a line** (two dashed lines "Zone top" 120,957.70 and
   "Zone bottom" 119,800.00; _zone_ tappable; "This is our rule, one of several").
3. **Math: how wide is the band** (three steps: 120,957.70 − 119,800.00 = 1,157.70; 1,157.70 ÷ 119,800.00 ≈ 0.0097; 0.0097 × 100 = 0.97;
   ends "about 1% of the price wide", "a stop (Lesson 32) sits just beyond the band", "just under its band").
4. **Which zone holds all three?** (SunCoin, made up: 49.60, 50.40, 50.10) → "A band from 49.60 to 50.40" → "Right." and the Why ("It is 0.80
   wide"); any other option → "Not quite." and **Try again**.
5. **Wicks cross, closes decide** (the band and an arrow "Wick 123,260.20" above 14 July; "1.9% over the band's top", "119,844.50, inside
   it") → **Round numbers: one striking case** (a dashed line "Round number" at 60,000 over 28 May to 2 July 2026, an arrow "Near 60,000"
   under 25 June and unlabelled arrows under 26, 27, 29 June and 1 July; _round number_ tappable; "We picked this case because it looked
   striking").
6. **We counted: round numbers** (two amber bars, 12.2% "within 50 of a 1,000 multiple" and 9.9% "within 250 of a 5,000 multiple", a dashed
   line at 10.0%, caption "dashed: what luck gives, 10.0%"; "525 swing points") → **What does the count say?** → "About as often as
   luck gives" → "Right." and the Why ("Grids moved off the round numbers gave between 7% and 12%"; the count card says it too).
7. **A floor becomes a ceiling** (8 July to 8 August 2025; dashed "Zone top" 116,100.10 and "Zone bottom" 114,711.90; arrows "Close
   113,296.40" below 1 August, "High 115,715.10", "High 115,125.30", "High 115,708.70" above 4, 5, 6 August, "Close 117,456.70" above 7
   August; _flip_ tappable; the analogy "Think of it as one slab"; "One case, seen in hindsight (Lesson 15)").
8. **Match: description to name** (four pairs: Zone, Round number, Flip, Too early to call; a wrong pairing → "Not quite." and **Try
   again**) → **Draw a zone, in order** (drag five steps: list the prices of every touch, find the lowest and the highest, draw the band,
   watch where each day closes, call it broken only after a close beyond the band; a wrong order → "Not quite." and **Try again**).
9. **We counted: did the level hold?** (two pairs of bars: held three days, Levels 53% beside Spots 3% away 52%; held five days, Levels 37%
   beside Spots 3% away 44%; caption "a small, overlapping sample"; "92 times"; the card ends "a place to look and plan from, not a promise (Lessons 39 and 40)") → **Your call: "it must bounce at exactly 60.00"** →
   "Treat 60.00 as a place to watch, with a small size and a stop beyond the zone" → "Right." and the Why ("inside that zone, only 0.17% from 60.00"; the context gives the zone 59.50 to 60.50) → the
   summary ("Next up: Lesson 39") and the one-line note sheet. No "Try it" screen.
10. Phone (390 px): no sideways scroll; the six pictures sit inside the picture box with every caption inside its frame; the marker labels
    on the 8 July to 8 August chart may crowd (five labels): note it, and report it.
11. Signed out, the landing page's path walk → Expect the eleventh row, "Chapter 11 · 2 of 5 done" (since Lesson 39: "3 of 5 done"), two
    built stops and three locked ones; the FAQ says "Thirty-eight lessons in eleven chapters" (since Lesson 39: "Thirty-nine"; since Lesson 40: "Forty").

### Learning path — Chapter 11, Lesson 39 "Through the level, or back again?" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 10's checkpoints passed and Lessons 37 and 38 done, on
`http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade (practice tour pending: none in the draft). Since 2026-12-21.

1. Open the map → Expect chapter 11 "Floors and ceilings" with Lessons 37, 38 and 39 built and two "coming soon" titles ("A plan built on
   a level", "Checkpoint: floors and ceilings"). [learn.card.start] Lesson 39 → Expect screen 1 of 17, **A close above the line**: Bitcoin's
   daily candles from 28 July to 12 August 2025, a dashed line "Zoe's line" at 120,000, an arrow "Close 120,146.40" above 12 August;
   "the first daily close above 120,000 in our data".
2. **What you will learn** (four stops: Close / beyond · False / breaks · Our / count · Retest / holds; the four lines "What counts as a
   break through a level" to "What a retest shows") → **What counts as a break** (the dashed line is now "Top of the zone" at 120,957.70;
   _breakout_ tappable; "only 0.12% over Zoe's line and still inside the zone"; "a breakdown").
3. **Why a break can run** (a flat dashed line, stop tags above it, an arrow of price, caption "made up: stops wait past a level"; "a loop
   like Lesson 20's"; "It is not crypto, and it is a tendency").
4. **Which day is a break?** (SunCoin, made up: zone 39.60 to 40.40) → "A close at 40.90" → "Right." and the Why ("Only 40.90 is over
   it"); any other option → "Not quite." and **Try again**.
5. **Buy or sell: 13 August** (the chart stops at 13 August under the plan "buy on the first close above 120,957.70") → **Buy** → "Right."
   and the Why ("the rule was written before today"); the chart plays on to 22 August; **Sell** → "Not quite." and **Try again**. **Buy or
   sell: 14 August** (stops at 14 August; "Today, 14 August, closed at 118,292.80") → **Sell** → "Right." and the Why ("a loss of about
   5,026.20 a coin, 4.1%, before fees"; "hindsight (Lesson 15)").
6. **Through the door, and back** (to 14 August; arrows "Close 123,319.00" above 13 August and "Close 118,292.80" below 14 August; _false
   breakout_ tappable; the analogy "Think of it as a swing door") → **Math: how far, and back** (four steps: 123,319.00 − 120,957.70 =
   2,361.30; 2,361.30 ÷ 120,957.70 ≈ 0.0195; 0.0195 × 100 ≈ 1.95; 118,292.80 − 120,957.70 = −2,664.90; ends "about 1.95% over the top",
   "2,664.90 back under it").
7. **We counted: breakouts** (two amber bars "25 of 40 false" under 1% beyond and "20 of 55 false" 1% or more beyond, a dashed line "All:
   45 of 95 (47%)", caption "our recipe: small, overlapping"; "a gap this size can be luck") → **The retest** (Solana from 31 August to
   21 September 2026, "Top of the zone" 107.37; arrows "Close 112.74" above 18 September, "Retest" below 20 September, "Close 118.92"
   above 21 September; _retest_ tappable; "low 107.42, only 0.05 over the top").
8. **A loud candle: one input** (two bars, Solana, 18 Sep 2.60x and Bitcoin, 13 Aug 1.42x, a dashed line "usual: 1x", caption "usual =
   the five days before"; _relative volume_ tappable; "all the rest, 26 of 42 (62%)", "volume is a clue, one input") → **Which signs make a break more believable?** (six
   tiles; pick "A close well beyond the zone", "Later closes stayed beyond", "A retest held the old level" → "Right."; any other mix → "Not
   quite." and **Try again**).
9. **Handle a break, in order** (drag five steps: write your rule before the break, wait for a close beyond the zone, put the stop back
   inside the zone, size the trade from that stop distance, place the order only if your rule says go; a wrong order → "Not quite." and
   **Try again**).
10. **Your call: a thin Sunday break** (SunCoin, made up, zone top 52.00, close 52.16, "0.3% over the top", a friend's text) → "Wait for later
    closes beyond the zone, put the stop back inside it, and size small from that distance" → "Right." and the Why ("a clue, not proof") →
    the summary ("Next up: a plan built on a level (Lesson 40)") and the one-line note sheet. No "Try it" screen.
11. Phone (390 px): no sideways scroll; the five new pictures sit inside the picture box with every caption inside its frame; the two
    Buy or sell charts and the retest chart show their arrows without crowding (note it, and report it, if they do).
12. Signed out, the landing page's path walk → Expect the eleventh row, "Chapter 11 · 3 of 5 done", three built stops and two locked ones;
    the FAQ says "Thirty-nine lessons in eleven chapters".

### Learning path — Chapter 11, Lesson 40 "A plan built on a level" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 10's checkpoints passed and Lessons 37 to 39 done, on
`http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade (practice tour pending: none in the draft). Since 2026-12-21.

1. Open the map → Expect chapter 11 "Floors and ceilings" with Lessons 37 to 40 built and, since its checkpoint (2026-12-21), the
   crown **Checkpoint: floors and ceilings** after them; before it, one "coming soon" title. [learn.card.start] Lesson 40 → Expect screen 1 of 16, **Between the two zones**: Bitcoin's daily candles from 8 to 31 July
   2025 with four dashed lines (tags "Ceiling" 120957, 119800, "Floor" 116100 and 114711: the lower tag of each zone carries only its price, so the stack stays narrow at 360 px; the right side of the chart has extra room, so the tags never cover candles) and an
   arrow "Close 117,373.80" below 21 July; "in the open space between them".
2. **What you will learn** (four stops: Bounce / or break · Stop / beyond · Target / at next · Skip / the middle; the four lines "Two plans
   for one level" to "Why the middle of the room is a poor place") → **Two plans for one level** (two zone bands, three dashed lines "out",
   "in", "stop", a faded "?", caption "in, stop and out from the zones"; "Never both on the same coins") → **Build the bounce plan** (the same
   picture; "116,000.00", "114,500.00", "119,500.00").
3. **Match: job to place** (four terms, the meanings shuffled; match Entry to "A limit buy near the floor", Stop to "Just beyond the zone's far
   edge", Target to "Just short of the next ceiling", "Price in the middle of the room" to "Wait for a better price, or skip" → "Right." and
   the Why; a wrong pairing → "Not quite." and **Try again**).
4. **Math: floor against middle** (the Lesson 22 picture; six steps: 116,000.00 − 114,500.00 = 1,500.00; 119,500.00 − 116,000.00 = 3,500.00;
   3,500.00 ÷ 1,500.00 ≈ 2.33; 117,500.00 − 114,500.00 = 3,000.00; 119,500.00 − 117,500.00 = 2,000.00; 2,000.00 ÷ 3,000.00 ≈ 0.67; ends
   "**2.33 to 1** at the floor, **0.67 to 1** in the middle").
5. **Where would you rather buy?** (SunCoin, made up) → "40.00, with a limit order at the top of the floor zone" → "Right." and the Why
   ("about 5.7 to 1"); any other option → "Not quite." and **Try again**.
6. **The same plan on three real days** (8 July to 2 August 2025 with the four lines and four arrows below the candles: "1st" 15 July,
   "2nd" 25 July, "3rd" 30 July, "Stop" 1 August; _hindsight_ tappable; "+3,500.00", "−1,500.00"; "The third came on the day the second zone was confirmed, and it
   lost") → **A level that slopes** (a rising band under a staircase of candles, the last closing under it, caption "a rising floor is still a
   band"; _trend line_ tappable; the analogy "Think of it as the floor of a rising elevator").
7. **What is 107.37 now?** (Solana from 31 August to 18 September 2026, "Old ceiling top" 107.37, arrow "Close 112.74" above 18 September)
   → "A floor, for a while" → "Right." and the Why ("that is a flip"); the chart plays on to 27 September; any other option → "Not quite."
   and **Try again**.
8. **Buy or sell: the retest** (stops at 20 September; arrows "Close 112.74" above 18 September and "Low 107.42" below 20 September; the plan
   "buy when a day's low comes within 1% of the old ceiling's top and it still closes above 107.37") → **Buy** → "Right." and the Why ("within 0.05",
   "21 September closed at 118.92, 7.0% above that day's close"); **Sell** → "Not quite." and **Try again**.
9. **Two breaks, two endings** (two charts side by side: 1 to 17 December 2022 with "Ceiling top" 17,415.91 and an arrow on 13 December;
   18 December 2022 to 14 January 2023 with "Ceiling top" 17,054.50 and an arrow on 8 January; "not a test", "2.08%", "0.42%",
   "22.3% higher in six days").
10. **Put the plan together** (drag five steps: find the level, draw it as a zone, pick bounce or break, write entry, stop, target and size,
    check reward against risk; a wrong order → "Not quite." and **Try again**).
11. **Your call: only 1 to 1** (SunCoin, made up, floor zone 39.00 to 40.00, an old ceiling at 41.50, "It always bounces here, buy.") →
    "Wait for a better price, or skip this one" → "Right." and the Why ("half the time just to break even") → the summary ("Next up: the
    checkpoint on floors and ceilings") and the one-line note sheet. No "Try it" screen.
12. Phone (390 px): no sideways scroll; the three new pictures sit inside the picture box with every caption inside its frame; the chart
    with six marker and level labels (card 6) and the side-by-side pair may crowd: note it, and report it.
13. Signed out, the landing page's path walk → Expect the eleventh row, "Chapter 11 · 5 of 5 done" since its checkpoint (it read "4 of 5" with one
    locked stop before); the FAQ says "Forty lessons in eleven chapters".

### Learning path — Chapter 11's checkpoint "Checkpoint: floors and ceilings" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 10's checkpoints passed and Lessons 37 to 40 done, on
`http://localhost:5173`. Since 2026-12-21.

1. Open the map → Expect the crown **Checkpoint: floors and ceilings** after Lesson 40 in chapter 11, open to test out; no "coming soon"
   title anywhere on the path.
2. Open the crown → Expect 10 questions, "1 / 10", four options each, each explained once answered, no second try, and no chart.
3. Answer three wrong, seven right → "Not yet", "7 of 10 right", a **Review Lesson N →** button for each lesson missed (Lessons
   37 to 40). [checkpoint.retry] starts again.
4. Answer two wrong, eight right → "Checkpoint passed · 8 of 10 right", with "…to revisit, and the next chapter is open." (chapter 12, since
   Lesson 41, 2026-12-21; before it, "More chapters are on the way"); [checkpoint.done] → the map with the crown ticked. Reload → still ticked (version 1
   saved).
5. Signed out, the landing page's path walk → Expect chapter 11 with its checkpoint as a built stop, no locked stop, and the card ticked
   ("Chapter 11 · 5 of 5 done"); all eleven cards ticked, and a twelfth card, "Chapter 12 · 5 of 5 done", ticked too (since its checkpoint, 2026-12-21; "4 of 5" and no tick before it); the FAQ
   says "Forty-four lessons in twelve chapters" (since Lesson 44; "Forty-three" before it) and "Each chapter ends with a checkpoint" (from 2026-12-21; "The first eleven chapters each end with a checkpoint" until chapter 12's checkpoint; before Lesson 41: "Forty lessons in
   eleven chapters" and "Each chapter ends with a checkpoint").
6. Phone (390 px): no sideways scroll.

### Learning path — Chapter 12, Lesson 41 "Dips in a climb, bounces in a fall" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 11's checkpoints passed, on `http://localhost:5173/dashboard/spot/BTC/USDT`. No
practice trade (none in the draft; no trade action is taught). Since 2026-12-21.

1. Open the map → Expect chapter 12 "Dips, bounces and cycles" (amber band, opened by chapter 11's checkpoint) with Lessons 41 and 42 built and three
   "coming soon" titles after them ("Which way do you lean?", "Three charts, one read", "Checkpoint: dips, bounces
   and cycles"). [learn.card.start] Lesson 41 → Expect screen 1 of 17, **The long line, then a bounce**: Bitcoin's daily candles from 28 October to
   25 November 2026 (the chart stops there) with arrows "High 81,195.70" above 4 November, "Low 55,120.00" below 21 November and "High 64,593.00"
   above 23 November; "fell 32.1%", "17.2% above that low", "Is the fall over?".
2. **What you will learn** (four stops: Dip / or turn · Bounce / in a fall · Last / swing · Not an / all clear; the four lines "How to tell a dip
   in a climb from a turn" to "Why a big bounce is no all clear") → **A dip inside a climb** (Bitcoin from 4 November to 10 December 2024 with arrows
   "Low 66,830.44", "99,593.20", "Dip low 90,777.61" and "104,285.37"; _pullback_ tappable; "habit, not law") → **Math: how much it
   gave back** (four steps: 99,593.20 − 66,830.44 = 32,762.76; 99,593.20 − 90,777.61 = 8,815.59; 8,815.59 ÷ 32,762.76 ≈ 0.269; 0.269 × 100 = 26.9;
   ends "about **27%** of the climb").
3. **Dip or turn?** (SunCoin, made up, last swing low 62.00) → "Day A, closing at 65.00" → "Right." and the Why ("a warning, not proof"); any other
   option → "Not quite." and **Try again**.
4. **A bounce inside a fall** (the 2026 chart frozen on 25 November with a fourth arrow "High 81,977.30" below 29 October; _relief rally_ tappable;
   "any rise inside it is a bounce", "20.4% under the 4 November high") → **The fence** (two panels, "a dip in a climb" and "a bounce in a fall", a dashed "fence" in each, an arrow
   "a close beyond", caption "the fence: the last swing point"; the analogy "Think of it as a fence at that price").
5. **Which one is the bounce?** (two weeks of SunCoin) → "The rise in Week P" → "Right." and the Why; any other → "Not quite." and **Try again**.
6. **Math: how much of the fall came back** (four steps: 81,195.70 − 55,120.00 = 26,075.70; 64,593.00 − 55,120.00 = 9,473.00; 9,473.00 ÷ 26,075.70
   ≈ 0.363; 0.363 × 100 = 36.3; ends "About **36%** of the fall came back").
7. **Match: name to scene** (four terms, the meanings shuffled: Pullback, Relief rally, a close under the last swing low in a climb, a close above
   the last lower high in a fall; a wrong pairing → "Not quite." and **Try again**).
8. **Which signs say "bounce"?** (six tiles; pick "The highs before it were each lower", "It stops under the last lower high" and "It stays
   under a line over the swing highs, from Lesson 32" → "Right."; any other three → "Not quite." and **Try again**).
9. **Before the count: a guess** (not graded as a trap: "About 1 in 2" → "Right." and "19 of 40") → **We counted** (three bars "19 of 40
   under again", "9 of 40 past peak", "12 of 40 neither", caption "our recipe: small, overlapping"; "a clue, not a rule").
10. **Your call: it bounced 17%** (25 November 2026, the frozen chart; "Paper money only") → "Waits for a close above 64,593.00, and writes the stop
    under 55,120.00 first" → "Right." and the Why (Lessons 32 and 28; "The plan decides, not the bounce") → **What happened next** (the same chart to 5 December, no longer
    frozen, a dashed line "Last lower high" at 64,593.00, arrows "Low 55,120.00" below 21 November and "Close 52,851.10" above 3 December; _hindsight_ tappable; "one chart, not a rule") → the summary ("Next up: Lesson 42,
    “Four seasons of a market”") and the one-line note sheet. No "Try it" screen.
11. Phone (390 px): no sideways scroll; the three new pictures sit inside the picture box with every caption inside its frame; the chart with four
    marker labels (card 4) may crowd: note it, and report it.
12. Signed out, the landing page's path walk → Expect a twelfth row, "Chapter 12 · 2 of 5 done", two built stops and three locked ones, no tick; the
    FAQ says "Forty-two lessons in twelve chapters".

### Learning path — Chapter 12, Lesson 42 "Four seasons of a market" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 11's checkpoints passed and Lesson 41 finished, on
`http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade (none in the draft; no trade action is taught). Since 2026-12-21.

1. Open the map → Expect chapter 12 "Dips, bounces and cycles" with Lessons 41 and 42 built and three "coming soon" titles after them. [learn.card.start]
   Lesson 42 → Expect screen 1 of 16, **One chart, four moods**: Bitcoin's daily candles from 5 July to 20 December 2026 with no arrows, and "what would
   you call it?".
2. **What you will learn** (four stops: Four / phases · Base / and climb · Stall / and fall · Labels / come late; the four lines "The four parts a
   market often moves through" to "Why the names come late, and no part has a fixed length") → **A map in four parts** (a loop of four parts with
   arrows, "base" lit, caption "Bitcoin, 5 July to 18 August 2026:" and "61,308.80 to 66,968.50"; _market cycle_ and _accumulation_ tappable; "which a chart
   cannot show").
3. **Think of it as seasons** (winter to base, spring to climb, summer to stall, autumn to fall, caption "a map, not a calendar"; the analogy
   "Think of it as the four seasons" ends "It stops matching here") → **What comes after a base?** → "A climb" → "Right." and the Why; any other option
   → "Not quite." and **Try again**.
4. **Leaving the base upward** (the chart to 21 September with arrows "66,968.50" above 21 July and "69,338.40" below 19 August; _breakout_ and
   _markup_ tappable; "(a pullback, Lesson 41)") → **Math: how far it climbed** (arrows "64,726.00" below 18 August and "86,616.30" above 21 September;
   three steps: 86,616.30 − 64,726.00 = 21,890.30; 21,890.30 ÷ 64,726.00 ≈ 0.3382; 0.3382 × 100 ≈ 33.8; ends "about **34%**").
5. **A stall after a climb** (the chart to 28 October with arrows "87,401.90" above 21 September and "79,217.90" below 24 October; _distribution_
   tappable) → **A stall, or only a pause?** (SunCoin, made up) → "A stall or a pause: only the break will tell" → "Right." and the Why; any other
   option → "Not quite." and **Try again**.
6. **Leaving the stall downward** (the whole chart with arrows "79,217.90" above 24 October, "77,984.20" below 29 October and "46,444.30" below
   20 December; _markdown_ and _hindsight_ tappable; "the fall may not be over") → **Match: look to part** (four terms, the meanings shuffled;
   a wrong pairing → "Not quite." and **Try again**).
7. **Not on a calendar** (four bars "45", "34", "37" and "53 so far", caption "no calendar, no fixed length").
8. **What can you check to name a part?** (six tiles; pick "Where price came from", "Sideways, or stepping up or down" and "Where the last swing low
   sits" → "Right."; any other three → "Not quite." and **Try again**).
9. **Your call: quiet at the top** (Zoe, a friend says "Sell everything now") → "Keeps her plan: a stop-loss under the floor (Lesson 28), and decides when
   price closes beyond the edge" → "Right." and the Why ("Quiet is not a signal to buy") → the summary ("Next up: Lesson 43, which way you lean
   when the chart is not sure") and the one-line note sheet. No "Try it" screen.
10. Phone (390 px): no sideways scroll; the four new pictures sit inside the picture box with every caption inside its frame, labels well apart.
11. Signed out, the landing page's path walk → Expect the twelfth row, "Chapter 12 · 2 of 5 done", two built stops and three locked ones, no tick; the FAQ
    says "Forty-two lessons in twelve chapters".

### Learning path — Chapter 12, Lesson 43 "Which way do you lean?" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 11's checkpoints passed and Lessons 41 and 42 finished, on
`http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade (none in the draft; no trade action is taught) and no Try it (**practice tour
pending**: `draw-trend-line`). Since 2026-12-21.

1. Open the map → Expect chapter 12 "Dips, bounces and cycles" with Lessons 41 to 43 built and two "coming soon" titles after them. [learn.card.start]
   Lesson 43 → Expect screen 1 of 17, **Same chart, two answers**: Bitcoin's daily candles from 5 September to 1 October 2024, a line labelled "Last swing
   low, 26 Sep" at 62,676.36 and the last candle under it; "Lena ... says “up”. Zoe ... says “down”. ... Who is right?"
2. **What you will learn** (four stops: Your / lean · Set by / swings · Flip / price · A line / helps; the four lines "What a lean is, and why it is not a
   forecast" to "What a line over the highs can and cannot do") → **A lean, not a forecast** (a road with one bend, a figure leaning in, a dotted
   "flip price" mark, caption "a lean, until the flip price"; _bias_ tappable).
3. **A bend in the road** (the same picture; the analogy "Think of it as leaning into a bend in the road" ends "chosen in advance") → **Name the lean**
   (SunCoin, made up) → "Up" → "Right." and the Why; any other option → "Not quite." and **Try again**.
4. **Three leans, and the step between** (Up, Neutral and Down boxes with arrows, "up to neutral: first close under the last low", "neutral to down: a
   lower high and a lower low", "down to neutral: close over the last lower high") → **A false alarm** (the chart to 25 October 2024 with a line "Last swing low, 26 Sep" at 62,676.36 and arrows "Close 60,812.41" below 1 October and "Close 67,071.48" above 15 October; "2.97%", "loud volume", "A rule can be wrong"; the three-leans card says "Neutral is not a sell: a held coin keeps its plan and stop").
5. **Name the lean after a close** (a close at 47.50) → "Neutral" → "Right." and the Why; any other option → "Not quite." and **Try again**.
6. **A real one** (Bitcoin 1 November to 31 December 2021, a line at 62,304.06 "Last swing low, 12 Nov", arrows "Close
   60,104.47" above 16 November and "Low 55,637.60"; _hindsight_ tappable; "(Lesson 15)") → **Math: how far under** (six steps: 62,304.06 − 60,104.47 = 2,199.59;
   2,199.59 ÷ 62,304.06 ≈ 0.0353; 0.0353 × 100 ≈ 3.53; 62,676.36 − 60,812.41 = 1,863.95; 1,863.95 ÷ 62,676.36 ≈ 0.0297; 0.0297 × 100 ≈ 2.97; ends
   "**3.53%** ... **2.97%**").
7. **Same rule, two endings** → "Neutral both times" → "Right." and the Why; any other option → "Not quite." and **Try again**. → **We counted** (two big bars
   "14 of 32" "5% up first" and "18 of 32" "5% down first", a thin pair "37, 35 of 73" "last two", caption "small, overlapping sample"; "Close to half and half").
8. **A downtrend line** (a falling zigzag with a dashed line over "first high" and "second high", caption "two highs draw the line"; "The Trend Line tool in the
   left toolbar draws one") → **Draw it** (five weeks of Bitcoin, 28 September to 4 November 2026, no marks): draw one straight line from the top of 5 October
   to the top of 21 October and on; a line that starts and ends within about two and a half candles of those tops → "Right." and the Why ("130.68 a day"; "0.15%";
   "2.0%"); a wrong line → "Not quite." and **Try again**; three misses show the answer. Keyboard: place the two ends with Enter on the two days.
9. **What changes a lean?** (six tiles; pick "A close under the last swing low", "A lower high and a lower low" and "A close above the last lower high in a fall" →
   "Right."; any other three → "Not quite." and **Try again**).
10. **Your call: one close under the flip price** (a coin held from a climb, flip price 48.00, today's close 47.50, a friend texts "Sell it all and short it!") →
    "Go neutral: 47.50 closed under your flip price, 48.00, so hold on the plan, stop at 46.00, add nothing, and look again as the next candles close" → "Right." and the Why → the summary ("A lean with a flip price"; "Next up:
    Lesson 44") and the one-line note sheet. No "Try it" screen.
11. Phone (390 px): no sideways scroll; the five new pictures sit inside the picture box with every caption inside its frame, labels well apart; the chart with
    three marker labels (cards 7 and 9) may crowd: note it, and report it.
12. Signed out, the landing page's path walk → Expect the twelfth row, "Chapter 12 · 3 of 5 done", three built stops and two locked ones, no tick; the FAQ
    says "Forty-three lessons in twelve chapters".

### Learning path — Chapter 12, Lesson 44 "Three charts, one read" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 11's checkpoints passed and Lessons 41 to 43 finished, on
`http://localhost:5173/dashboard/spot/BTC/USDT`. A practice lesson: no practice trade, no Try it (no trade action is taught). Since 2026-12-21.

1. Open the map → Expect chapter 12 "Dips, bounces and cycles" with Lessons 41 to 44 built and the crown **Checkpoint: dips, bounces and cycles** after them (one "coming soon" title before it). [learn.card.start]
   Lesson 44 → Expect screen 1 of 17, **Three charts, no labels** (a guide and text, no picture, since the review of 2026-12-21: the three small charts moved to screen 3): "Zoe
   lays three real daily charts on the table ... Look first, then decide. What do you see?".
2. **What you will learn** (four stops: Three / charts · Name / the part · Dip or / turn · Your / lean; the four lines "How to read three real charts
   with one routine" to "How to state your lean, and plan for being wrong") → **The read, three questions longer** (screen 3, moved up from screen 13 on 2026-12-21 so
   the routine comes before the cases: the three small charts, a falling staircase, a bounce under a dashed flat line and a dip above a dashed floor, with "Which part?", "Dip or
   turn?" and "My lean?" under them, caption "the same read, three times"; "After step 3, add three questions", "changing only when swing points do").
3. **Case 1: which part?** (LINK daily candles from 21 September to 19 November 2026, stopping on the 19th, with arrows "High 15.77" above 29 September, "Higher low 10.50"
   below 5 November and "High 9.41" above 17 November; no arrow after the 19th) → **Name the part** ("Lesson 42 named four parts: a base,
   a climb, a stall and a fall. Which one is LINK in on 19 November?") → "A fall" → "Right." and the Why ("The one higher low, on 5 November, does not make a base");
   any other option → "Not quite." and **Try again**. Then **Which price changes it?** ("Zoe’s lean on LINK is down on 19 November…") → "A close above 9.41, the last swing high" → "Right." and the Why ("a wick is not a close"); any other option → "Not quite." and **Try again**.
4. **Case 1: what came next** (the chart now to 5 December, with "7.97" below 21 November and "6.87" below 5 December; _hindsight_ tappable,
   "from Lesson 15"; Do the math, three steps: 15.77 − 7.97 = 7.80; 7.80 ÷ 15.77 ≈ 0.4946; 0.4946 × 100 ≈ 49.46; ends "about **49%**").
5. **Case 2: a 23% bounce** (Solana daily candles from 1 September to 2 October 2025, stopping on the 2nd, a dashed line "Top of the climb" at 253.49 and
   arrows "Low 230.15", "Low 190.83" and "Close 234.74"; "On 2 October it closed at 234.74", "The lower low made 190.83 the last swing low"; Do the math:
   235.00 − 190.83 = 44.17; 44.17 ÷ 190.83 ≈ 0.2315; 0.2315 × 100 ≈ 23.15; ends "about **23%**").
6. **Bounce or turn?** ("It is the evening of 2 October 2025 ...") → "A bounce, not yet a turn: the highs have not risen again" → "Right." and the Why ("230.15
   stopped being the line to watch when the lower low formed"); any other option → "Not quite." and **Try again**.
7. **Your call** (now before the hindsight, since 2026-12-21; "It is the evening of 2 October 2025 ...", the Solana chart stopped on the 2nd, with its line and four arrows) →
   "Stays neutral, writes the plan first, and acts only on a sign" → "Right." and the Why ("The next card shows what came next; one case does not make it a rule"); any
   other option → "Not quite." and **Try again**.
8. **Case 2: what came next** (the chart to 21 November, arrows "High 237.81", "Low 157.00" and "Low 121.63" instead of the earlier ones; "a wick", "From 3 October 2025 to 20 December 2026",
   "We name no cause"; Do the math: 237.81 − 157.00 = 80.81; 80.81 ÷ 237.81 ≈ 0.3398; 0.3398 × 100 ≈ 33.98; ends "about **34%**").
9. **Case 3: a thin break** (LINK daily candles from 1 July to 31 July 2026, a dashed line "Swing low, 25 Jul" at 8.265, an arrow "Close
   8.173" above 31 July; _relative volume_ tappable, "Lesson 36", "0.97") → **What does your lean say?** ("Lesson 43’s rule, on the evening of 31 July 2026 ...") → "Neutral: the
   climb is on hold, look again" → "Right." and the Why ("on 31 July neither was known yet"; "Neutral commits you to nothing"); any other option → "Not quite." and **Try again**.
10. **Case 3: what came next** (the chart to 31 August, arrows "Low 7.89" and "High 12.61" added; "By 3 August Lesson 31’s down pair was known, since a swing point shows
    only after later candles"; Do the math: 12.61 − 8.17 = 4.44; 4.44 ÷ 8.17 ≈ 0.5435; 0.5435 × 100 ≈ 54.35; ends "about **54%**").
11. **The questions this chapter added** (six tiles; pick "Which part is it in?", "Is it a dip or a turn?" and "What is my lean?" → "Right."; any other three → "Not
    quite." and **Try again**) → the summary ("One read, three questions longer"; "Next up: the chapter checkpoint") and the one-line note sheet. No "Try it" screen.
12. Phone (390 px): no sideways scroll; the two new pictures sit inside the picture box with every caption inside its frame, labels well apart; the Solana charts
    (cards 5, 8 and the Your call) carry a line and up to three arrow labels each, well apart: note it, and report it if they crowd.
13. Signed out, the landing page's path walk → Expect the twelfth row, "Chapter 12 · 4 of 5 done" until its checkpoint is built (since then "5 of 5 done" and a tick); the FAQ
    says "Forty-four lessons in twelve chapters".

### Learning path — Chapter 12's checkpoint "Checkpoint: dips, bounces and cycles" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 11's checkpoints passed and Lessons 41 to 44 done, on
`http://localhost:5173`. Since 2026-12-21.

1. Open the map → Expect the crown **Checkpoint: dips, bounces and cycles** after Lesson 44 in chapter 12, open to test out; no "coming soon"
   title anywhere on the path.
2. Open the crown → Expect 10 questions, "1 / 10", four options each, each explained once answered, no second try, and no chart.
3. Answer three wrong, seven right → "Not yet", "7 of 10 right", a **Review Lesson N →** button for each lesson missed (Lessons
   41 to 44). [checkpoint.retry] starts again.
4. Answer two wrong, eight right → "Checkpoint passed · 8 of 10 right", with "…to revisit, and the next chapter is open." (chapter 13, since
   Lesson 45, 2026-12-21; before it, "More chapters are on the way."); [checkpoint.done] → the map with the crown ticked. Reload → still ticked
   (version 1 saved).
5. Signed out, the landing page's path walk → Expect chapter 12 with its checkpoint as a built stop, no locked stop, and the card ticked
   ("Chapter 12 · 5 of 5 done"); twelve cards ticked, and a thirteenth, "Chapter 13 · 4 of 5 done", not ticked (since Lesson 48; "3 of 5" with Lesson 47; "2 of 5" with Lesson 46, "1 of 5" with Lesson 45 alone); the FAQ says
   "Forty-eight lessons in thirteen chapters" (since Lesson 48; "Forty-seven" with Lesson 47; "Forty-six" with Lesson 46; "Forty-five" with Lesson 45; "Forty-four lessons in twelve chapters" before it) and "Each chapter ends with a
   checkpoint".
6. Phone (390 px): no sideways scroll.

### Learning path — Chapter 13, Lesson 45 "Tops, bottoms and shoulders" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 12's checkpoints passed, on `http://localhost:5173/dashboard/spot/BTC/USDT`. No practice
trade and no Try it (the draft's "draw a neckline" card is left out: **practice tour pending**, `draw-neckline`). Since 2026-12-21.

1. Open the map → Expect chapter 13 "Chart patterns" (purple band, opened by chapter 12's checkpoint) with Lesson 45 built and four "coming soon"
   titles after it ("Boxes and wedges: a pause in the move", "Squeezed between two lines", "When a shape does not play out", "Checkpoint: chart
   patterns"). [learn.card.start] Lesson 45 → Expect screen 1 of 20, **Twice at the same height**: Solana's daily candles from 1 February to 3 April
   2024 (the chart stops there) with arrows "210.25" above 18 March and "204.51" above 1 April; "Is he right?".
2. **What you will learn** (four stops: Double / tops · Head and / shoulders · The / neckline · Measured / target; the four lines "How double tops and
   double bottoms look on a chart" to "How a measured target works, and how often it was reached") → **Two tops and a dip** (the chart to 3 April with
   arrows "Top 210.25", "Top 204.51" above and "Low 162.39" below 20 March, a dashed line "Neckline" at 162.39; _double top_ and _neckline_ tappable;
   "within 3%", "Our rule: until a day closes under the neckline, this is only two peaks").
3. **The close that matters** (to 12 April, a dashed "Neckline" at 162.39, arrows "Low 162.35" below 10 April and "Close 153.19" below 12 April; "a wick,
   not a break (Lesson 39)", "5.67% under"; the analogy "Think of it as a shelf the price stands on", ending "a price can stand back up through the
   shelf") → **Which close counts?** (SunCoin, made up, tops 60.00 and 59.00, neckline 52.00; pick "A close at 51.50" → "Right." and the Why; any
   other option → "Not quite." and **Try again**).
4. **How far might it go?** (a drawn double top: "top 60.00", "top 59.00", a dashed "neckline 52.00", two "8.00" arrows, a dotted "target 44.00",
   caption "SunCoin, made up"; _measured move_ tappable) → **Math: the SOL target** (the chart to 14 April, arrows "Close 153.19" above 12 April and "Low
   113.00" below 13 April; two steps: 210.25 − 162.39 = 47.86; 162.39 − 47.86 = 114.53; ends "The rule’s target was **114.53**", "hindsight (Lesson
   15), and one case, not proof").
5. **What a close under the neckline tells you** (six tiles; pick "The shape’s target now comes into play", "The price that proves it wrong can be written
   down" and "Our rule now treats the shape as confirmed" → "Right."; any other mix → "Not quite." and **Try again**; the Why names Lessons 32, 28, 36 and
   39).
6. **Turned upside down** (Bitcoin from 1 March to 15 May 2025, a dashed "Neckline" at 88,773.50, arrows "Low 76,589.78" and "Low 74,500.00" below and "Close
   93,444.20" above 22 April; _double bottom_ tappable; "2.73% lower", "5.26% over", "first reached on 8 May") → **Where the stop goes** (to 8 May, arrows "Low
   74,500.00", "Close 93,444.20" and "High 104,222.00"; Do the math, three steps: 93,444.20 − 74,500.00 = 18,944.20; 103,047.00 − 93,444.20 = 9,602.80;
   9,602.80 ÷ 18,944.20 ≈ 0.51; ends "1 for every 2 risked: Lesson 22’s “1 to 2”. A far stop means a small size") → **A nearer stop** (the same chart; Do the math, two steps: 93,444.20 − 88,773.50 = 4,670.70; 9,602.80 ÷ 4,670.70 ≈ 2.06; ends "about **2** for every 1 risked").
7. **Three peaks** (a drawn head and shoulders: "left shoulder", "head", "right shoulder", a dashed "neckline", caption "SunCoin, made up"; _head and
   shoulders_ tappable; "inverse head and shoulders") → **Match: shape to words** (four pairs: Double top, Double bottom, Head and shoulders, Inverse head
   and shoulders against their descriptions; a wrong pairing → "Not quite." and **Try again**).
8. **A real one, and a catch** (Solana from 1 April to 10 June 2026, a dashed "Neckline" at 81.40, arrows "88.10", "98.39" and "88.00" above and "Close
   81.27" below 1 June; "11.7% higher", "only 0.16% under", "A catch: SOL had not climbed first", "One case proves nothing") → **We counted: necklines**
   (four bars: "47 of 85" against "56%", "41 of 85" against "50%", under "reached the target" and "20 days later", caption "our recipe: small, overlapping";
   "85 closes", "47 times (55%)", "35 times (41%)", "did not beat a random day").
9. **What does the count say?** ("About as well as a random day, so a break is no sure sign" → "Right." and the Why ("55% … 56% … 48% against 50%"); any other
   option → "Not quite." and **Try again**) → **Buy or sell: 22 April** (Bitcoin stops at 22 April under a dashed "Neckline" at 88,773.50; the plan "buy on
   the first close above the neckline, 88,773.50 … 21 April closed at 87,514.40. 22 April closed at 93,444.20") → **Buy** → "Right." and the Why ("5.26% over
   it", "about 2 to 1 before fees", "hindsight (Lesson 15)"); the chart plays on to 15 May; **Sell** → "Not quite." and **Try again**.
10. **Your call: "sell on the second top"** (SunCoin, made up, a friend's text "Two tops. Sell it all now.") → "Wait for a close under the neckline, and keep the
    plan she wrote" → "Right." and the Why ("nothing is confirmed"; "Lesson 28") → the summary ("Tops, bottoms and shoulders", four lines; "A shape is a
    story told after the fact, not a promise. Your plan decides. Next up: Lesson 46.") and the one-line note sheet. No "Try it" screen.
11. Phone (390 px): no sideways scroll; the four new pictures sit inside the picture box with every caption inside its frame, labels well apart; the five
    real charts carry up to four arrow labels each (the 2026 Solana chart has four plus the neckline): note it, and report it if they crowd.
12. Signed out, the landing page's path walk → Expect the thirteenth row, "Chapter 13 · 1 of 5 done" (one built stop, four locked, no tick); the FAQ says
    "Forty-five lessons in thirteen chapters".

### Learning path — Chapter 13, Lesson 46 "Boxes and wedges: a pause in the move" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 12's checkpoints passed, on `http://localhost:5173/dashboard/spot/BTC/USDT`. No practice
trade and no Try it (the draft's "draw a box or a wedge" card is left out: **practice tour pending**, `draw-trend-line`). Since 2026-12-21.

1. Open the map → Expect chapter 13 "Chart patterns" with Lessons 45 and 46 built and three "coming soon" titles after them ("Squeezed between two
   lines", "When a shape does not play out", "Checkpoint: chart patterns"). [learn.card.start] Lesson 46 → Expect screen 1 of 18, **Six weeks going
   nowhere**: Bitcoin's daily candles from 5 July to 18 August 2026, no arrows or lines; "63,642.50 on 5 July, 64,726.00 on 18 August", "Lesson 31",
   "Lesson 42".
2. **What you will learn** (four stops: The / box · Rising / wedge · Falling / wedge · Do pauses / go on?; the four lines "How a sideways box is drawn,
   and what its break can measure" to "How to name a pause without promising where it goes") → **Draw the box** (the same candles with two dashed
   lines, "Ceiling" at 66,968.50 and "Floor" at 61,308.80, arrows "66,968.50" above 21 July and "61,308.80" below 6 July; _rectangle_ tappable; "the
   Horizontal Line tool and the Rectangle tool").
3. **The way out, and a measure** (to 21 August, a dashed "Ceiling" at 66,968.50, arrows "Close 69,338.40" above 19 August and "High 73,406.50" above
   20 August; _measured move_ and _hindsight_ tappable; "Lesson 39", "about 29% (Lesson 42)"; Do the math, five steps: 66,968.50 − 61,308.80 = 5,659.70;
   66,968.50 + 5,659.70 = 72,628.20; 69,338.40 − 66,968.50 = 2,369.90; 2,369.90 ÷ 66,968.50 ≈ 0.0354; 0.0354 × 100 ≈ 3.54; ends "The rule’s target was
   **72,628.20**" and "about **3.54%** over the top") → **Where is the target?** (SunCoin, made up, ceiling 40.00, floor 34.00, a close at 41.20;
   pick "46.00" → "Right." and the Why; any other option → "Not quite." and **Try again**).
4. **Both lines rise: a rising wedge** (Bitcoin from 25 August to 10 October 2024: two green lines, the upper through the 13 and 27 September highs and
   the lower through the 16 and 26 September lows, both pushed on to 30 September; arrows "60,628.71", "64,144.41" and "66,586.26" above, "57,471.20",
   "62,676.36" and "Close 63,309.05" below; _rising wedge_ tappable; the analogy "Think of it as climbing steps that get shorter", ending "a price has no
   legs to tire") → **Both lines fall: a falling wedge** (Bitcoin from 1 March to 20 April 2026: two green lines closing in, arrows "76,030.00",
   "72,033.07", "69,335.10" and "Close 69,035.30" above and "67,350.00", "64,978.50" and "65,702.10" below; _falling wedge_ tappable; "poked under the
   lower line", "Textbooks read this as a hint of a rise; their wedges run longer").
5. **Two lines side by side** (a drawn channel and flag, captions "channel", "flag" and "drawn, not a real chart"; no tappable term; "The Parallel
   Channel tool in the left toolbar") → **Match: shape to words** (four pairs: Rectangle, Rising wedge, Falling wedge, Measured move against their
   descriptions; a wrong pairing → "Not quite." and **Try again**) → **How to read a pause** (one order: find the swing highs and lows, join each side, check level or squeezing, note the price that would prove the reading wrong, then wait for a close outside).
6. **We counted: do pauses carry on?** (two bars, "22 of 42" under "a pause" and "1,802 of 3,390" under "any day", "52%" and "53%", caption "our
   recipe, overlapping days"; "42 followed a move of 10%", "22 of them (52%)", "did not carry the move on more than chance") → **We counted: wedges**
   (four rows of two bars, "Rising wedge broke down: 17 of 22" 77% against 65%, "Falling wedge broke up: 12 of 18" 67% against 60%, "Reached the target:
   23 of 40" 58% against 63%, "20 days on, textbook way: 15 of 40" 38% against 50%, caption "ours amber, a random day grey"; the card says 57.5%
   and 37.5%, "All inside luck"; the text says "A wedge’s target was reached 23 of 40 times, no more than from a random day").
7. **What does the count say?** ("It leaned that way, 17 in 22, but not always, and not by more than luck" → "Right." and the Why; any other option →
   "Not quite." and **Try again**) → **What a pause can tell you** (six tiles; pick "The two lines it sits between", "Where a close beyond them would
   be news" and "How tall it is, to measure a target" → "Right."; any other mix → "Not quite." and **Try again**).
8. **Put the steps in order** (five steps shown shuffled: swing highs and lows, join each side, check the lines squeeze or run level, note the price that
   would prove your reading wrong, wait for a close outside the lines; the right order → "Right."; any other → "Not quite." and **Try again**; the
   Why names Lessons 31, 32, 28 and 39).
9. **Your call: the wedge on a coin you hold** (SunCoin, made up, a friend's text "Sell it all now, wedges always fall.") → "Follow the plan she wrote,
   which says what a close under the lower line means" → "Right." and the Why ("a lean as a law"; "a name as a promise") → the summary ("A pause is a name,
   not a forecast", four lines; "Next up: Lesson 47.") and the one-line note sheet. No "Try it" screen.
10. Phone (390 px): no sideways scroll; the five new pictures sit inside the picture box with every caption inside its frame, labels well apart; the
    two wedge charts carry six or seven arrow labels each, with two green lines: note it, and report it if they crowd.
11. Chart offline (or the history failing) → each of the three real charts shows the drawn `pauseShapes` instead (a box and both wedges, "SunCoin, made up").
12. Signed out, the landing page's path walk → Expect the thirteenth row, "Chapter 13 · 2 of 5 done" (two built stops, three locked, no tick; "3 of 5" since
    Lesson 47); the FAQ says "Forty-six lessons in thirteen chapters" (since Lesson 47: "Forty-seven").

### Learning path — Chapter 13, Lesson 47 "Squeezed between two lines" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 12's checkpoints passed, on `http://localhost:5173/dashboard/spot/BTC/USDT`. No practice
trade and no Try it (the draft's "draw the lines of a triangle" card is left out: **practice tour pending**, `draw-trend-line`). Since 2026-12-21.

1. Open the map → Expect chapter 13 "Chart patterns" with Lessons 45, 46 and 47 built and two "coming soon" titles after them ("When a shape does not
   play out", "Checkpoint: chart patterns"). [learn.card.start] Lesson 47 → Expect screen 1 of 16, **Two weeks of narrowing**: Bitcoin's daily candles from
   20 October to 30 November 2023, no arrows or lines; "Is the friend right?".
2. **What you will learn** (four stops: Three / triangles · Measure / the target · Which way? / our count · A usable / triangle; the four lines "How ascending,
   descending and symmetrical triangles differ" to "What makes a triangle usable, and what does not") → **A flat ceiling, rising lows** (the same candles
   with a dashed "Ceiling 38,470.71" and one green rising line from 14 to 30 November; arrows "37,960.09", "38,413.00" and "Touch 38,470.71" above and
   "34,601.00", "35,617.00" and "36,704.02" below; _ascending triangle_ tappable; "within 1.33%", "chart books read as bullish", "too new to be a swing high").
3. **The way out, and a target** (to 4 December, the same two lines, arrows "Close 38,685.00" and "High 42,418.42" above; _breakout_ and _measured move_
   tappable; "only 0.56% over", "1 December went higher"; Do the math, five steps: 38,470.71 − 34,601.00 = 3,869.71; 38,470.71 + 3,869.71 = 42,340.42;
   38,685.00 − 38,470.71 = 214.29; 214.29 ÷ 38,470.71 ≈ 0.0056; 0.0056 × 100 ≈ 0.56; ends "The rule’s target is **42,340.42**" and "**0.56%** over the
   ceiling", "hindsight (Lesson 15)") → **Name this triangle** (SunCoin, made up, highs 50.00, 50.50 and 50.10, lows 42.00, 44.00 and 46.00; pick "An
   ascending triangle" → "Right." and the Why; any other option → "Not quite." and **Try again**).
4. **A flat floor, falling tops** (Solana from 1 April to 15 May 2026: a dashed "Floor 81.40" and one green falling line from 17 April to 5 May; arrows
   "90.74", "89.32", "88.10" and "Close 86.31" above and "81.29" and "81.40" below; _descending triangle_ tappable; "Solana had been flat", "It broke
   up", "Lesson 45’s head and shoulders") → **Both lines lean in** (the drawn three triangles, captions "Ascending", "Descending", "Symmetrical" and "Made
   up: the lines decide the name"; _symmetrical triangle_ tappable; Berwyn's analogy "Think of it as a spring pressed from both sides", ending "with no big
   move").
5. **Match: shape to lines** (four pairs: Ascending triangle, Descending triangle, Symmetrical triangle and "Rectangle" (two flat lines, Lesson 46) against their
   descriptions; a wrong pairing → "Not quite." and **Try again**) → **Two lines you already know** (a drawn triangle with "floor or ceiling · Lessons 37
   and 38", "trend line · Lesson 32" and "a close beyond · Lesson 39", each as two lines of text; _trend line_ and _breakout_ tappable; "The Horizontal Line and
   Trend Line tools in the left toolbar", "louder breaks failed less often, but the sample was small").
6. **We counted: triangles** (three rows of two bars, "Ascending went up: 8 of 19" 42% against 46%, "Descending went down: 4 of 10" 40% against 49%,
   "Target reached: 23 of 36" 64% against 56%, caption "our rule, three coins: small, overlapping samples"; "36 triangle breaks", "Symmetrical ones
   broke up 5 in 7") → **What does the count say?** ("It did not: the name was no guide to the direction" → "Right." and the Why; any other option → "Not
   quite." and **Try again**).
7. **Draw the rising line** (Bitcoin from 20 October to 30 November 2023, no lines; draw one straight line from the low of 14 November to the low of 27
   November → "Right." with a straight green line; a bowed line is "Not quite."; the Why ends "(Lesson 15)") → **Which three make a triangle usable?** (six
   tiles; pick "Two lines drawn from swing points", "A close outside a line" and "A stop and a size written before" → "Right."; any other mix → "Not quite." and
   **Try again**).
8. **Your call: "it breaks up, buy now"** (SunCoin, made up, closes at 49.90; a friend's text "Ascending triangles break up. Buy now, before everyone else
   does."; three options) → "Wait for a close above 50.50, with her stop and size written first" → "Right." and the Why ("treats a name as a promise") → the summary
   ("Squeezed between two lines", four lines; "Next up: Lesson 48.") and the one-line note sheet. No "Try it" screen.
9. Phone (390 px): no sideways scroll; the four new pictures sit inside the picture box with every caption inside its frame, labels well apart; the
   two real charts with a dashed line and a green line carry six or seven arrow labels: note it, and report it if they crowd.
10. Chart offline (or the history failing) → each of the real charts shows the drawn `triangleTrio` instead (three triangles, "Made up: the lines decide the
    name").
11. Signed out, the landing page's path walk → Expect the thirteenth row, "Chapter 13 · 3 of 5 done" (three built stops, two locked, no tick); the FAQ says
    "Forty-seven lessons in thirteen chapters".

### Learning path — Chapter 13, Lesson 48 "When a shape does not play out" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 12's checkpoints passed, on `http://localhost:5173/dashboard/spot/BTC/USDT`. No practice
trade and no Try it. Since 2026-12-21.

1. Open the map → Expect chapter 13 "Chart patterns" with Lessons 45 to 48 built and one "coming soon" title after them ("Checkpoint: chart patterns").
   [learn.card.start] Lesson 48 → Expect screen 1 of 19, **Barely under the line**: LINK's daily candles from 24 August to 15 September 2026 with a dashed
   "Neckline" at 10.91; arrows "Shoulder 12.057", "Head 13.679" and "Shoulder 11.967" above and "Close 10.886" below; "Is a close this thin a signal?".
2. **What you will learn** (four stops: Back / inside · Rules / first · With or / against · One chart, / two shapes; the four lines "How to tell a break that fails
   from one that holds" to "Why one chart can hold two shapes, and two coins one event") → **It came back** (to 16 September, arrows "Close 10.886" below and
   "Close 11.059" above; _false breakout_ tappable; "From Lesson 39", "two days later (Lesson 31)").
3. **The price that proves it wrong** (to 28 September, a dashed "Right shoulder’s high" at 11.967, arrows "Shoulder 11.967", "Close 12.230" and "Close 15.446"
   above; _hindsight_ tappable; "(Lesson 28)", "(Lesson 15)") → **Each shape has a wrong price** (Solana from 15 August to 18 September 2026, a dashed "Neckline" at
   97.39, arrows "110.58", "107.37", "Close 112.74" above and "Low 97.39", "Close 96.89" below; "the wrong price lies past the far side of the shape") → **Which close proves it wrong?** (pick "The 18 September close, 12.230" →
   "Right." and the Why; any other option → "Not quite." and **Try again**).
4. **Math: how far was the wrong price?** (three steps: 11.967 − 10.886 = 1.081; 1.081 ÷ 10.886 ≈ 0.0993; 0.0993 × 100 ≈ 9.9; ends "about **9.9%** above that
   close" and "(Lesson 17)") → **We counted: did the breaks hold?** (two bars "26 of 43 · under 1% beyond" and "39 of 122 · 1% or more beyond", a dashed line "All:
   65 of 165 (39%)", the lines "plain 20-day: 723 of 1,304 back inside" and "ours: small, overlapping days"; "Of 165 breaks, 65 (39%)", "Our own recipe: not a
   rule").
5. **What does the count say?** ("A break is a clue: a fair share of them came back" → "Right." and the Why; any other option → "Not quite." and **Try again**) →
   **With or against the bigger move?** (two bars "31 of 87 · with the 90 days" and "33 of 75 · against them", caption "a small gap: a question, not a rule"; "Three
   breaks came too early").
6. **Signs a shape may be failing** (six tiles; pick "A close back inside within days", "A break by only a sliver" and "A close beyond the shape’s wrong price" →
   "Right."; any other mix → "Not quite." and **Try again**).
7. **Faces in the clouds** (the drawn three clouds, the middle one with a face, a "?" above, "the cloud never promised one"; Berwyn's analogy "Think of it as seeing
   faces in clouds", ending "a crowd that draws the same line can act on it"; the text says Lesson 39 began a Solana chart on 31 August and saw a ceiling, "Same candles, two readings") → **Match: shape to wrong price** (four pairs: Double top, Double bottom, Head and
   shoulders top, Ascending triangle that broke up against their closes; a wrong pairing → "Not quite." and **Try again**).
8. **Two shapes, one market day** (two charts side by side, LINK and Solana to 16 September, each with its dashed line and arrows "Close 10.886" / "Close 96.89" below
   and "Close 11.059" / "Close 98.65" above; "Bitcoin fell 3.3%, Ether (ETH) 4.7%, SOL 5.5% and LINK 5.5%") → **What was it?** ("Look at the whole market first: it may
   be one event" → "Right."; any other option → "Not quite." and **Try again**) → **A shape is one input** (the drawn three small charts of Lesson 44).
9. **Your call: a thin break and a sure friend** (SunCoin, made up, box 20.00 to 24.00, closes at 24.07; four options) → "Wait for a second close beyond the
   ceiling, write the price that proves her wrong, and size from that distance" → "Right." and the Why ("All in treats a clue as a promise") → the summary ("A break is
   a clue, a shape is one input", four lines; "Next up: Checkpoint: chart patterns.") and the one-line note sheet. No "Try it" screen.
10. Phone (390 px): no sideways scroll; the four new pictures sit inside the picture box with every caption inside its frame, labels well apart; the side-by-side
    charts (screen 14 of 19) carry two arrow labels each: note it, and report it if they crowd.
11. Chart offline (or the history failing) → the LINK charts show the drawn head and shoulders, the Solana chart the drawn floor and ceiling.
12. Signed out, the landing page's path walk → Expect the thirteenth row, "Chapter 13 · 4 of 5 done" until its checkpoint is built (since then "5 of 5 done" and ticked); the FAQ says
    "Forty-eight lessons in thirteen chapters".

### Learning path — Chapter 13's checkpoint "Checkpoint: chart patterns" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 12's checkpoints passed and Lessons 45 to 48 done, on
`http://localhost:5173`. Since 2026-12-21.

1. Open the map → Expect the crown **Checkpoint: chart patterns** after Lesson 48 in chapter 13, open to test out; no "coming soon" title in chapter 14 (since Lesson 52, 2026-12-22, chapter 15 after it shows three).
2. Open the crown → Expect 10 questions, "1 / 10", four options each, each explained once answered, no second try, and no chart.
3. Answer three wrong, seven right → "Not yet", "7 of 10 right", a **Review Lesson N →** button for each lesson missed (Lessons 45 to 48). [checkpoint.retry]
   starts again.
4. Answer two wrong, eight right → "Checkpoint passed · 8 of 10 right", with "…to revisit, and the next chapter is open." (chapter 14, since Lesson 49, 2026-12-22; before it,
   "More chapters are on the way."); [checkpoint.done] → the map with the crown ticked. Reload → still ticked (version 1 saved).
5. Signed out, the landing page's path walk → Expect chapter 13 with its checkpoint as a built stop, no locked stop, and the card ticked ("Chapter 13 · 5 of 5
   done"); thirteen cards ticked (and, since Lesson 49, a fourteenth, "Chapter 14 · 1 of 4 done", not ticked; "2 of 4 done" since Lesson 50, "3 of 4 done" since Lesson 51); the FAQ says "Forty-eight lessons in thirteen chapters" ("Forty-nine lessons in fourteen chapters" since Lesson 49, "Fifty lessons in fourteen chapters" since Lesson 50, "Fifty-one lessons in fourteen chapters" since Lesson 51) and "Each chapter ends with a checkpoint".
6. Phone (390 px): no sideways scroll.

### Learning path — Chapter 14, Lesson 49 "Lines worked out from the chart" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 13's checkpoints passed, on `http://localhost:5173/dashboard/spot/BTC/USDT`. No practice
trade and no Try it (the draft's "add a line" card is left out: **practice tour pending**, `add-sma-line`). Since 2026-12-22.

1. Open the map → Expect chapter 14 "Indicators in plain words" (green band) with Lesson 49 built and three "coming soon" titles after it (before Lesson 50: "Early, late or
   noisy", "Price and the crowd, together", "Checkpoint: indicators in plain words"). [learn.card.start] Lesson 49 → Expect screen 1 of 19, **A chart with a line
   on it**: Bitcoin's daily candles from 22 March to 20 May 2026 with one smooth blue line over them, labelled "20-day line" on the price axis; no arrows; "Nobody
   drew it by hand."
2. **What you will learn** (four stops: Lines / from math · Averages / of closes · Crosses / counted · Not a / forecast; the four lines "What an indicator is" to
   "Why no indicator can forecast") → **A sum, drawn as a line** (the drawn candles into a "sum" box into one line, "same candles, same settings, same line";
   _indicator_ tappable; "From Lesson 29, a chart is a record").
3. **The simple moving average** (the drawn strip of 20 closes, "oldest out", "newest in", "add the 20, divide by 20"; _moving average_ tappable; "From Lesson 24,
   you added 14 daily ranges", "or SMA", "The Indicators menu starts at Length 20.") → **What does the line use?** (pick "The last 20 daily closes: the newest in, the oldest
   out" → "Right." and the Why; any other option → "Not quite." and **Try again**).
4. **Math: one day’s line** (Bitcoin from 17 March to 5 April 2026, arrows "$73,906.30" and "$69,035.30" above, no line; three steps: 73,906.30 + … + 69,035.30 =
   1,376,179.20; 1,376,179.20 ÷ 20 = 68,808.96; 69,035.30 − 68,808.96 = 226.34; ends "**226.34** above its 20-day line" and "after 10 closes under it") → **Think of it as a season** (the drawn jagged dots with one smooth curve, "season"; Berwyn's analogy "Think of it as the average temperature of the
   last 20 days", ending "a price follows people").
5. **A close across the line** (the 22 March to 20 May chart with the blue line, arrows "Close above" below on 5 April and "Close under" above on 15 May; _crossover_
   and _hindsight_ tappable; "above its line (68,808.96), and stayed above for 40 days", "under the line (about 79,352)", "The two crossings at the left edge lasted three days", "We chose these two days afterwards", "hindsight (Lesson 15)") → **What does a close under the line say?** (pick "It ended the day weaker than its recent average: a warning, not a forecast" → "Right." and the Why; any
   other option → "Not quite." and **Try again**).
6. **Two lines** (the same candles with a blue "20-day line" and an orange "10-day line" hugging the price, one arrow "10 under 20" below on 19 May; "79,341.44",
   "79,416.45", "four days after the price itself crossed"; no golden or death cross yet) → **We counted: lines crossing** (three bars:
   "Cross up" 53.8% "28 of 52", "Cross down" 57.7% "30 of 52", "Any day" 51.4% "1,010 of 1,966", a dashed 50% line, "our count, overlapping days"; "(52 times)",
   "58%", "On an ordinary day: 51%", "So a cross down was no warning") → **The golden cross** (the same two-line chart; "the 50-day line crosses up over the 200-day line", "we found 5 on Bitcoin. After 4, price was higher 90 days later. After the newest, it was 39.5% lower").
7. **Four jobs** (the drawn four icons: Trend which way? · Momentum how fast? · Volume how many? · Volatility how wide?, trend marked, "this lesson’s lines: trend"; "do the trend job";
   "Lesson 36", "Lesson 1", "Lesson 24") → **Match: job to question** (four pairs: Trend, Momentum, Volume, Volatility against their questions; a wrong pairing → "Not
   quite." and **Try again**).
8. **They describe, they do not forecast** (the drawn one candle with its three faded tags; "Lesson 33", "Lesson 29", "never a promise", "nearly 90 years of US share
   prices"; "which side of its average the price is on") → **Which three things can a line do?** (six tiles, one of them "Show which coin to buy"; pick "Sum up the last closes in one line", "Show which side of its recent average the price is on" and "Give
   everyone the same numbers from the same candles" → "Right."; any other mix → "Not quite." and **Try again**).
9. **Your call: "the 50 crossed over the 200"** (three options, the first "Wait for one more close above the line, then buy with everything") → "Treat it as one clue: keep her plan, her stop and a size she can afford" → "Right." and the Why ("five
   golden crosses, four higher 90 days on, but the newest fell 39.5%", "Lesson 28") → the summary ("What a line can and cannot tell you", four lines, the second "A 20-day moving average adds the last 20 closes and divides by 20."; "Next up: Lesson
   50, “Early, late or noisy”.") and the one-line note sheet. No "Try it" screen.
10. Phone (390 px): no sideways scroll; the six new pictures sit inside the picture box with every caption inside its frame; the chart's two line tags sit on the price
    axis without covering the candles' arrows.
11. Chart offline (or the history failing, or the second, longer request for the line failing) → the charts show the drawn strip of 20 closes instead; no half-drawn line.
12. Signed out, the landing page's path walk → Expect a fourteenth row, "Chapter 14 · 1 of 4 done" (one built stop, three locked, no tick); the FAQ says
    "Forty-nine lessons in fourteen chapters".

### Learning path — Chapter 14, Lesson 50 "Early, late or noisy" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 13's checkpoints passed and Lesson 49 finished, on `http://localhost:5173/dashboard/spot/BTC/USDT`. No practice
trade and no Try it (the draft's "two lengths" card is left out: **practice tour pending**, `two-line-lengths`). Since 2026-12-22.

1. Open the map → Expect chapter 14 "Indicators in plain words" (green band) with Lessons 49 and 50 built and two "coming soon" titles after them ("Price and the
   crowd, together", "Checkpoint: indicators in plain words"). [learn.card.start] Lesson 50 → Expect screen 1 of 18, **Eight flips against none**: Bitcoin's daily
   candles from 20 April to 19 May 2026 with three lines over them, labelled "5-day line" (blue), "20-day line" (orange) and "50-day line" (purple) on the price axis;
   "crossed the 5-day line 8 times, the 20-day line once and the 50-day line never", "Which one is right?".
2. **What you will learn** (four stops: Always / late · Short / or long · Noisy / or slow · Fit your / plan; the four lines "Why every indicator line runs late" to
   "How to pick a length that fits your plan") → **Late by design** (the drawn price path, a lagging line with "late" marked, a dashed leading line, "leading line: more
   false alarms"; _lagging indicator_ and _leading indicator_ tappable; "always runs behind price", "The lines in this lesson are lagging").
3. **Think of it as a weather vane** (the drawn vane tagged 5 beside a windmill tagged 50, "a line’s length is its weight"; "From Lesson 49"; Pulin's analogy "Think
   of it as a little weather vane and a heavy windmill", "every puff of wind", ending "you choose a line’s length").
4. **Math: one day’s pull** (the drawn bars: 5-day line at 0.2 each, 20-day line at 0.05 each, 20-day EMA from 0.095 to 0.014; four steps: 1 ÷ 20 = 0.05; 1 ÷ 5 =
   0.2; 10 × 0.05 = 0.50; 10 × 0.2 = 2.00; ends "**4 times** as far: 2.00 against 0.50") → **Which line moves most?** (SunCoin, made up; pick "The 5-day line,
   because each close is a bigger share of it" → "Right." and the Why "30 ÷ 5 = 6, 30 ÷ 20 = 1.5 and 30 ÷ 50 = 0.6"; any other option → "Not quite." and **Try again**).
5. **A fall, and a line that barely noticed** (Bitcoin from 12 April to 10 June 2026 with the blue "20-day line" and an arrow "close 66,754.80" below on 2 June;
   "down 6.5%", "76,362.96 to 75,734.60", "11.9% under the line", "a slow witness") → **The price of waiting** (the drawn three bars: 5-day line 2 days, 28%; 20-day
   line 7 days, 40%; 50-day line 11 days, 45%; "Bitcoin, about 30 lows, hindsight"; _hindsight_ tappable; "(Lesson 31)", "(Lesson 15)", "a typical 2 days later", "28% ... for the 5-day line, 45% for the 50-day").
6. **Which line gave the first sign?** ("After a major low, price closed back above which line first?"; pick "The 5-day line, at a median of 2 days" → "Right." and the Why; any other option → "Not quite." and **Try again**) → **The
   cost of being early** (Bitcoin from 5 July to 16 August 2026 with the blue "5-day line" and the orange "20-day line"; _whipsaw_ tappable; "(Lesson 39)",
   "sideways (Lesson 31)", "9 times", "13", "60%", "45% and 43%", "those two are alike").
7. **Heavier at the end: the EMA** (the same drawn bars; _exponential moving average_ tappable; "about 0.095 of the line (nearly a tenth)", "0.05", "1.1%", "0.8%", "On Bitcoin in our count", "a median 7 days late", "The
   length mattered more than the type") → **Match each word to what it means** (four pairs: 5-day line, Whipsaw, EMA, Lagging indicator against their meanings; a wrong
   pairing → "Not quite." and **Try again**).
8. **A clock for your plan** (the drawn four windows from Lesson 26; "From Lesson 26, a time-frame is a clock", "(Lesson 28)", "A start, not a rule: on the 1-day chart Length 10 for days, 20 for weeks; for hours, Length 5 on the 1-hour chart") → **Which line
   fits?** (SunCoin, made up; pick "As noise for her plan, so she watches the longer line" → "Right." and the Why; any other → "Not quite." and **Try again**).
9. **Order: use a line sensibly** (four steps shown shuffled: pick how long you plan to hold, choose a Length that fits that time, note which side of the line the close
   is on, if you act, act on a close past the line with the stop already written; the right order → "Right."; any other → "Not quite." and **Try again**; the Why names Lessons
   26, 32 and 28).
10. **Your call: "my 5-day line predicted the low"** (a friend; three options, the first "Trust the line and buy a large size, because it predicted the low") → "Treat one hit as little proof: pick the length from her hold, and size from her stop" →
    "Right." and the Why ("the same line flipped 8 times in a month") → the summary ("Early, late or noisy", four lines, the last "The EMA moves a little more on a big day"; "Next up: Lesson 51, “Price and the crowd, together”.") and the one-line
    note sheet. No "Try it" screen.
11. Phone (390 px): no sideways scroll; the five new pictures sit inside the picture box with every caption inside its frame; the hook chart's three line tags sit on the
    price axis.
12. Chart offline (or the history or the longer line request failing) → the charts show the drawn price path and lines (`earlyLate`) instead; no half-drawn line.
13. Signed out, the landing page's path walk → Expect "Chapter 14 · 2 of 4 done" (two built stops, two locked, no tick); the FAQ says "Fifty lessons in fourteen chapters".

### Learning path — Chapter 14, Lesson 51 "Price and the crowd, together" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 13's checkpoints passed and Lessons 49 and 50 finished, on `http://localhost:5173/dashboard/spot/BTC/USDT`. No
practice trade and no Try it (the draft's "add VWAP" card is left out: **practice tour pending**, `add-vwap-line`). Since 2026-12-22.

1. Open the map → Expect chapter 14 "Indicators in plain words" (green band) with Lessons 49, 50 and 51 built and, until its checkpoint was built, one "coming soon" title after them ("Checkpoint:
   indicators in plain words"). [learn.card.start] Lesson 51 → Expect screen 1 of 19, **Up 16%, on a thinner crowd**: the drawn Bitcoin closes with a volume bar a day under
   them and two dashed averages ("avg 11,440", "avg 7,380"; "drawn from real numbers; the app draws no volume bars"); "70,742.70", "82,215.50", "up 16.2%", "down 35.5%",
   "Does a thinner crowd matter?".
2. **What you will learn** (four stops: Price / lines · Crowd / lines · Running / total · Agree / or not; the four lines "How price lines differ from crowd lines, VWAP included" to "Why one
   view is never a system") → **Two kinds of input** (the drawn shop shelf, a price tag "price, what one pays" and a crate "volume, how much leaves"; _volume_ tappable; "Lesson
   36"; Berwyn's analogy "Think of it as a shop", ending "one big pile").
3. **A running total of the crowd** (the drawn five-day table, "up adds, down takes away"; _on-balance volume_ tappable; "the chart draws no volume bars (Lesson 36)"; "you can start it anywhere"; the picture's last column reads "total") →
   **Math: five days of the running total** (five steps: 0 + 11,030.35 = 11,030.35; 11,030.35 + 7,011.13 = 18,041.48; 18,041.48 + 7,990.61 = 26,032.09; 26,032.09 − 8,293.15 =
   17,738.94; 17,738.94 + 7,633.98 = 25,372.92; ends "**25,372.92 BTC**").
4. **A lower close on 9,000 coins** (pick "It goes down by 9,000" → "Right." and the Why; any other → "Not quite." and **Try again**) → **Two readings of one climb** (the
   drawn climb again; "another start than before", "about 35,071 BTC") → **Thinner, yet still leaning up?** (pick "The crowd was thinner, but its up days still outweighed its down days" →
   "Right.").
5. **When they disagree** (Bitcoin from 24 July to 22 August 2025 beside LINK from 20 July to 18 August, each with an arrow "20-day high" above and "−2.7%" /
   "+29.6%" below; _hindsight_ tappable; "from Lesson 15"; "55,500 BTC", "2.6 million LINK"; "a reason to look again, not a verdict") → **We counted** (the drawn
   bars: 57.4 against 39.5, 67.1 against 59.4, 50.0 against 46.0, dashed lines, "12 comparisons, 10 lean this way"; "was the crowd big or small that day", "57%", "(39 of 68)", "40%", "(32 of 81)", "a tilt, not a rule").
6. **Match: reading to meaning** (four pairs, the readings against "The crowd agrees", "Caution: less crowd behind it", "A thin move: hold it loosely", "A lot is trading and
   price is not moving: look again"; a wrong pairing → "Not quite." and **Try again**) → **Math: VWAP against a plain average** (the drawn candles with volume bars and an amber
   VWAP line, _VWAP_ tappable, "The picture uses other made-up days"; six steps: 10 × 1 = 10; 12 × 3 = 36; 11 × 2 = 22; 10 + 36 + 22 = 68; 1 + 3 + 2 = 6; 68 ÷ 6 ≈ 11.33; ends "**11.33**,
   above the plain average of 11").
7. **A price line weighted by the crowd** (the same picture; "still an average of price", "Anchor Period", "pick Week: it restarts each Monday, UTC", "about 80,592", "above
   what that week’s crowd paid on average") → **One view is not a system** (the drawn three amber lines, "3 lines, 1 opinion"; "like the crowd (on-balance volume)", "clock first, then
   swing points, one line, the crowd, and last the stop", "plan from Lesson 28").
8. **Order: a read, step by step** (five steps shown shuffled: pick the clock, mark the swing highs and lows, add one moving average, check the crowd, write your stop and plan; the right
   order → "Right."; any other → "Not quite." and **Try again**) → **A second line adds something when** (six tiles; the right three are "It measures something else, like the
   crowd", "She can say what job it does in her plan", "It answers a question the first cannot"; a wrong pick → "Not quite.").
9. **Your call: three lines, all up** (an SMA, an EMA and VWAP; three options) → "Treat them as mostly one price view, and size the trade from her stop and the loss she accepts"
   → "Right." and the Why ("not a size") → the summary ("Two kinds of lines, one plan", four lines, the first "On-balance volume measures the crowd, and VWAP weights price by it."; "Next up: the Indicators in plain words checkpoint.") and the one-line note
   sheet. No "Try it" screen.
10. Phone (390 px): no sideways scroll; the eight new pictures sit inside the picture box with every caption inside its frame.
11. Chart offline (or the history request failing) → the two charts show the drawn `obvPanel` instead; no half-drawn chart.
12. Signed out, the landing page's path walk → Expect "Chapter 14 · 3 of 4 done" until its checkpoint is built (since then "4 of 4 done"); the FAQ says "Fifty-one lessons in fourteen chapters".

### Learning path — Chapter 14's checkpoint "Checkpoint: indicators in plain words" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 13's checkpoints passed and Lessons 49 to 51 done, on
`http://localhost:5173`. Since 2026-12-22.

1. Open the map → Expect the crown **Checkpoint: indicators in plain words** after Lesson 51 in chapter 14, open to test out; no "coming soon" title anywhere on the path.
2. Open the crown → Expect 10 questions, "1 / 10", four options each, each explained once answered, no second try, and no chart.
3. Answer three wrong, seven right → "Not yet", "7 of 10 right", a **Review Lesson N →** button for each lesson missed (Lessons 49 to 51). [checkpoint.retry] starts again.
4. Answer two wrong, eight right → "Checkpoint passed · 8 of 10 right", with "the next chapter is open." (since Lesson 52, 2026-12-22, chapter 15 follows it; before, "More chapters are on the way."); [checkpoint.done] → the map with the
   crown ticked. Reload → still ticked (version 1 saved).
5. Signed out, the landing page's path walk → Expect chapter 14 with its checkpoint as a built stop, no locked stop, and the card ticked ("Chapter 14 · 4 of 4 done"); all fourteen
   cards ticked ("Fifty-two lessons in fifteen chapters" since Lesson 52, "Fifty-one lessons in fourteen chapters" before).
6. Phone (390 px): no sideways scroll.

### Learning path — Chapter 15, Lesson 52 "How deep was the dip?" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 14's checkpoints passed, on `http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade and no Try it (the draft's
"draw a Fibonacci ladder" card is left out: **practice tour pending**, `draw-fib-retracement`; no Fibonacci tour exists). Since 2026-12-22.

1. Open the map → Expect chapter 15 "Fibonacci levels" (amber band) with Lesson 52 "How deep was the dip?" built and the "coming soon" titles after it (since Lesson 53, 2026-12-22: Lesson 53 is built and two remain, "Aiming past the old high", "Checkpoint: Fibonacci levels"; since Lesson 54, one remains, the checkpoint; before, three, the first "When a level lines up"). [learn.card.start] Lesson 52 → Expect screen 1 of 19, **Where will the dip stop?**: Bitcoin's daily candles from 28 July to
   15 August 2025, stopping on 15 August, with arrows "Low 111,915.70" below 3 August and "High 124,494.10" above 14 August; no dashed lines; "11.2%", "116,795.10", "As in Lesson 15,
   nobody knew what came next."
2. **What you will learn** (four stops: Fib / numbers · Share / given back · Two / clicks · Just a / mark; the four lines "Where the Fibonacci numbers come from" to "What our count says
   about whether dips stop there") → **A dip is a share of the climb** (the drawn climb, dip and five dashed lines "23.6%", "38.2%", "50%", "61.8%", "78.6%", "lines at shares of the
   climb"; _pullback_ and _Fibonacci retracement_ tappable; "In Lesson 41, a pullback gave back 26.9%", "Charting tools, ours too, mark five shares", "swing low to a swing high (Lesson 31)").
3. **Math: the ladder** (the same drawing; "SunCoin is made up"; five steps: 60.00 − 40.00 = 20.00; 20.00 × 0.382 = 7.64; 60.00 − 7.64 = 52.36; 20.00 × 0.5 = 10.00; 60.00 − 10.00 = 50.00;
   ends "the 38.2% line is **52.36** and the 50% line **50.00**") → **Where is the 61.8% line?** (options 161.80, 130.90, 119.10, 61.80; pick "119.10" → "Right." and the Why "130.90 slip adds
   30.90 to the low; that dip would have given back only 38.2%"; any other → "Not quite." and **Try again**).
4. **Where the numbers come from** (the drawn row 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89 with an arrow from 34 to 55, "34 ÷ 55 ≈ 0.618", "21 ÷ 55 ≈ 0.382", "0.5 is just half",
   "arithmetic, not a law of markets"; "whether prices respect them is a question for data") → **Draw it in two clicks** (Bitcoin from 28 July to 22 August 2025 with five dashed lines
   tagged "23.6%", "38.2%", "50%", "61.8%", "78.6%" on the price axis and arrows "Low 111,915.70", "High 124,494.10", "Dip low 116,795.10"; "In the Fib & Gann group, pick Fib Retracement",
   "click the low first, then the high: the high sits on the 0 line", "ignore those", "You need not draw yet", "A swing is known late (Lesson 31)"). In the app, the left toolbar's Fib & Gann group has
   Fib Retracement (two clicks, low then high); try it on a 1d chart and read each line's percent and price.
5. **Which two candles mark the climb?** (the chart with arrows A (3 August), B (14 August), C (15 August), D (18 August), no dashed lines; pick "A, then B" → "Right." and the Why "The dip (C) is what
   you read against the ladder, so it is not a click"; any other → "Not quite." and **Try again**) → **Marks, not magnets** (the drawn ladder again; "an idea, not a proven rule", "Lesson 38: a level
   is a band"; Berwyn's analogy "Think of it as pencil marks on a door frame", ending "when you pick other points").
6. **Two real dips** (Bitcoin 2025 beside Bitcoin 2026, each with its dashed lines; 2025 arrow "Close" below 18 August; 2026 arrows "Low", "Dip low",
   "New high"; the five price tags stay off the half-width charts; _hindsight_ tappable; "74.45 above the 61.8% line, 0.06%", "30.3%", "738.23 under the 23.6% line", "2,025.61 above the 38.2% line", "(Lesson 15)") → **Which sentence is fair?**
   (pick "Two dips are two cases: neither proves or disproves a mark" → "Right."; any other → "Not quite." and **Try again**).
7. **We counted climbs** (the drawn bar of 411 split "129" and "282", "129 (31%): the low broke", "282 (69%): the low held", "BTC, SOL, LINK, daily, since 2021"; "411 climbs of at least 10%", "69%",
   "54%", "24%", "Shallow dips are not counted") → **Did dips stop at the marks?** (the drawn ten bars 1, 2, 12, 32, 41, 35, 43, 54, 31, 31, the five amber dashed marks, "five marks", "moved 4 points";
   "105 (37%)", "33% to 38%", "Depths were spread out", "a count, not a law").
8. **What the count supports** (six tiles; the right three are "Of the dips that held the low, over half gave back at least half", "Depths were spread out, not bunched at the marks" and "Marks moved a few
   points caught about as many dips"; a wrong pick, such as "Dips stop at 61.8%", → "Not quite." and **Try again**) → **Math: where to put the stop** (the drawn Lesson 32 picture, "The picture shows other prices";
   six steps: 50.00 − 39.00 = 11.00; 22.00 ÷ 11.00 = 2; 2 × 50.00 = 100.00; 2 × 11.00 = 22.00; 60.00 − 50.00 = 10.00; 2 × 10.00 = 20.00; ends "Buy **2 coins**" and "here the target is closer than the stop").
9. **Match: term to meaning** (four pairs: Depth of a dip, First click, Second click, The 50% line against their meanings; a wrong pairing → "Not quite." and **Try again**) → **Your call: "it touched 61.8%"**
   (three options; pick "Keep the size small, put the stop just under the swing low, and wait for a sign" → "Right." and the Why "a place to look, not a promise", "54% of the dips that kept the low", "about three in ten
   climbs were undone") → the summary ("What a retracement can and cannot tell you", four lines, the third "about three in ten undid the whole climb"; "Next up: Lesson 53, “When a level lines up”.") and the one-line
   note sheet. No "Try it" screen.
10. Phone (390 px): no sideways scroll; the five new pictures sit inside the picture box with every caption inside its frame; the two side-by-side charts show their five and four dashed lines without hiding the arrows.
11. Chart offline (or the history request failing) → each chart shows the drawn ladder instead; no half-drawn chart.
12. Signed out, the landing page's path walk → Expect a fifteenth row, "Chapter 15 · 1 of 4 done" (one built stop, three locked, no tick); fourteen cards ticked; the FAQ says
    "Fifty-two lessons in fifteen chapters".

### Learning path — Chapter 15, Lesson 53 "When a level lines up" (no Part B rows yet)

**UI reproduction** — the same account as Lesson 52's, on `http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade and no Try it (**practice tour pending**: no Fibonacci tour exists; the
lesson sends the learner to no tool). Since 2026-12-22.

1. Open the map → Expect chapter 15 "Fibonacci levels" with Lessons 52 and 53 built ("When a level lines up" after "How deep was the dip?") and two "coming soon" titles ("Aiming past the old high",
   "Checkpoint: Fibonacci levels"). [learn.card.start] Lesson 53 → Expect screen 1 of 17, **Three old highs, one new line**: Bitcoin's daily candles from 3 to 28 September 2026, stopping on 28 September,
   one dashed line tagged "38.2%" on the price axis, arrows "82,280.10" (3 September), "74,961.20" (15 September), "87,401.90" (21 September), "82,539.10" (28 September); the text "16.6% in six days",
   "82,649.55", "82,853.00 on 6 May", "82,478.10 on 10 May", "does a line beside old highs mean more than a line alone?".
2. **What you will learn** (four stops: Lines up / with old · Which / points? · One / opinion · Look, / plan, wait; the four lines "What it means when a level lines up with an old floor or ceiling" to "The order
   to work in: look, plan, then wait for your sign") → **A line beside an old line** (the drawn band with a dashed line inside it, "lines up", "old floor, a band", "far from it", "a line beside an old line";
   _price zone_ and _Fibonacci retracement_ tappable; no teaser sentence at the end).
3. **Spot the one that lines up** (the same picture above the question; options "The 23.6% line, 55.28", "The 38.2% line, 52.36", "The 50% line, 50.00", "The 61.8% line, 47.64"; pick the third → "Right." and the Why
   "50.00 sits inside it", "1.96 above the band", "1.96 below it"; any other → "Not quite." and **Try again**).
4. **We counted lined-up levels** (two drawn bars "Lined up: 59 of 289" 20.4% and "Not lined up: 53 of 360" 14.7%, "most dips ended elsewhere: 80% and 85%"; "the 282 dips of Lesson 52", "150 days", "A small tilt, not
   proof. Most dips ended elsewhere.") → **Which reading is fair?** (pick the second, "A small tilt: …" → "Right." and the Why "the gap was uneven across the three lines (38.2%: 14 of 124 against 14 of 132; …)", "Lesson 38 counted
   plain levels and found no gap"; any other → "Not quite." and **Try again**).
5. **One real case, to its end** (Bitcoin from 3 September to 8 October 2026, the same dashed line "38.2%", arrows "Dip low" (28 September), "87,256.30" (2 October), "Close" (8 October); _hindsight_ tappable;
   "held through 7 October", "two days after it (Lesson 31)", "145.60 under the 21 September high", "Lesson 42 names this stretch a stall") → **Your two points matter** (Bitcoin from 1 July to 31 August 2026 with
   two dashed lines tagged "61.8% from 1 Jul" and "61.8% from 14 Aug", arrows "57,802.20", "62,532.80", "81,463.20"; "66,840.70", "69,764.21", "2,923.51 apart, 4.4%"; Berwyn's analogy "Think of it as two people measuring one hill
   from two spots", ending "a chart has no one true spot").
6. **Two traders, two ladders** (pick the fourth, "Both starts are fair, so a level is a band, and you write your two points down before the trade" → "Right." and the Why "that is why a level is a band (Lesson 38)",
   "hindsight (Lesson 15)"; any other → "Not quite." and **Try again**) → **Look, plan, then wait** (swing points, ladder, old floors or ceilings, the written plan, then the sign) → **Five lines, one opinion** (the Lesson 52 ladder picture; _moving average_ tappable; "From Lesson 51", "an old floor or ceiling (Lesson 37) is a place where price turned before", "A trend line (Lesson 32) or a
   moving average (Lesson 49) is read from the same prices", "None promise.").
7. **Put the steps in order** (five steps, shown shuffled: "Find the swing points (Lesson 31)", "Draw the ladder between them", "Look for old floors or ceilings near a line", "Write your plan: stop, target, size
   and sign (Lessons 28, 17, 32)", "Act only if your sign shows, or wait"; drag into that order → "Right."; a wrong order → "Not quite." and **Try again**).
8. **Math: the plan at a line-up** (the Lesson 22 picture; "SunCoin is made up, and fees are left out"; five steps: 50.00 − 47.00 = 3.00; 57.00 − 50.00 = 7.00; 7.00 ÷ 3.00 ≈ 2.33; 3.00 + 7.00 = 10.00; 3.00 ÷ 10.00 =
   30%; ends "this plan comes out even if it wins **3 trades in 10**" and "Our count says nothing about how often it would") → **Pick three: when a level lines up** (six tiles; the right three are
   "Look closer at the floor and the line", "Wait for the sign she wrote down first", "Put the stop beyond both lines"; a wrong pick, such as "Buy at once, because two lines agree", → "Not quite." and **Try again**).
9. **Your call: "three lines meet, so it must hold"** (three options; pick "Treat it as a reason to look: wait for her sign, size it by her plan, put the stop beyond all three" → "Right." and the Why "Trend lines were
   not tested", "20.4% against 14.7%") → the summary ("When a level lines up", four lines; "Next up: Lesson 54, “Aiming past the old high”.") and the one-line note sheet. No "Try it" screen.
10. Phone (390 px): no sideways scroll; the three new pictures sit inside the picture box with every caption inside its frame; the "61.8% from 14 Aug" axis tag stays readable beside its line.
11. Chart offline (or the history request failing) → the first, fifth and sixth cards show the drawn picture instead (the band and line; the ladder for the two-point chart); no half-drawn chart.
12. Signed out, the landing page's path walk → Expect "Chapter 15 · 2 of 4 done" (two built stops, two locked); the FAQ says "Fifty-three lessons in fifteen chapters" (since Lesson 54, 2026-12-22: "Chapter 15 · 3 of 4 done" and "Fifty-four lessons in fifteen chapters").

### Learning path — Chapter 15, Lesson 54 "Aiming past the old high" (no Part B rows yet)

**UI reproduction** — the same account as Lesson 52's, on `http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade and no Try it (**practice tour pending**: no extension or scale-out tour exists, so
the draft's "draw the extension" card and the scale-out practice are left out). Since 2026-12-22.

1. Open the map → Expect chapter 15 "Fibonacci levels" with Lessons 52 to 54 built ("Aiming past the old high" after "When a level lines up") and one "coming soon" title ("Checkpoint: Fibonacci levels").
   [learn.card.start] Lesson 54 → Expect screen 1 of 19, **Sell at the old high?**: Bitcoin's daily candles from 16 April to 7 May 2025, stopping on 7 May, arrows "Low 83,102.70" (16 April),
   (2 May), "Dip low" (6 May), "Buy" (7 May); no dashed lines; "862.40 (0.9%)", "Where could she put a target: at the old high, or higher?"
2. **What you will learn** (four stops: Copy the / move · Three / clicks · How often / reached · Sell in / pieces; the four lines "How the first move is copied up from the dip low" to "How to take profit in
   pieces") → **Copy the first move** (the drawn climb, dip and three dashed lines "1.0", "1.272", "1.618" above the old high, a bracket "copy", "first move, copied up"; _Fibonacci extension_ tappable;
   "Like the measured move from Lesson 45", "what a break above the old high means is in Lesson 39").
3. **Math: three targets** (the same drawing; "SunCoin is made up"; six steps: 60.00 − 40.00 = 20.00; 50.00 + 20.00 = 70.00; 20.00 × 1.272 = 25.44; 50.00 + 25.44 = 75.44; 20.00 × 1.618 = 32.36;
   50.00 + 32.36 = 82.36; ends "The targets are **70.00, 75.44 and 82.36**, all above the old high of 60.00") → **Where is the 1.0 target?** (options 130.00, 160.00, 148.00, 156.16; pick "148.00" → "Right." and the Why
   "The 160.00 starts the copy at the old high", "The 156.16 is the 1.272 line"; any other → "Not quite." and **Try again**).
4. **Three clicks in the app** (Bitcoin from 16 April to 30 May 2025 with three dashed lines tagged "1.0", "1.272", "1.618" on the price axis (108,182.90, 112,206.65, 117,325.10; the chart widens to hold the top
   one) and arrows "Click 1", "Click 2", "Click 3"; "Open the Fib & Gann group in the left toolbar and pick Trend-Based Fib Extension. Click the low, the high, then the dip low", "labelled 100.0", "161.8", "each with a percent sign", "Nothing to draw yet",
   "The 1.272 line is off until you switch it on"). In the app, the left toolbar's Fib & Gann group has Trend-Based Fib Extension (three clicks); try it on the 1d chart: the pills read "100.0%" and "161.8%" with
   the price, and 1.272 appears once its "Level shown" box is ticked in the drawing's settings.
5. **The same move on a real chart** (the same lines; arrows "1.0 line passed" (21 May) and "Top 111,999.00" (22 May); _hindsight_ tappable; "(Lesson 15)", "207.65 (0.19%) under the second", "reached later, on 10
   July") → **What did price do?** (the chart again; options "It passed the 1.0 line and stopped short of the 1.272 line", "It never reached the 1.0 line", "It passed both lines", "It closed under the dip low
   first"; pick the first → "Right." and the Why "No day closed under the dip low, 93,389.70"; any other → "Not quite." and **Try again**).
6. **We counted how often** (the drawn three bars "1.0" 48%, "1.272" 41%, "1.618" 32% with a white tick each, "white tick: a stop that sells on a touch", "of 282 dips, within 120 days", "how often reached, not a win
   rate"; "135 times (48%)", "116 (41%)", "89 (32%)", "42%, 36% and 28%") → **What the count leaves out** (the same bars; "known two days late (Lesson 31)", "0.1% each way on spot", "not 282 tests",
   "27 of 282 times (10%), against 6% to 12%", "Nothing here says price will reach one.").
7. **A miss, and a target that came too late** (Bitcoin from 24 April to 18 May 2026, one dashed line tagged "1.0" far above the candles (87,096.20), arrows "Low 74,936.60", "High 82,853.00", "Dip low",
   "Close"; "129 days after that close", "A target that comes after the stop does not count.") → **Pick three: what the counts support** (six tiles; the right three are "Nearer targets came first more
   often than far ones", "A target that comes after the stop does not count" and "The count shows how often a line was reached, not a win rate"; a wrong pick, such as "Price always stops at the 1.618 line", →
   "Not quite." and **Try again**).
8. **Selling in pieces** (the drawn six coins in two rows "sell at 70.00" and "sell at 75.44", the dashed line "one stop at 47.00 under both", "two pieces, two targets"; _scale-out_ tappable; Pulin's analogy "Think of
   it as picking half the fruit today", ending "a target may never come") → **Math: one exit or two** (the same drawing; "SunCoin is made up, before fees and any worse fill"; six steps: 3 × 20.00 = 60.00;
   3 × 25.44 = 76.32; 60.00 + 76.32 = 136.32; 3 × 3.00 = 9.00; 60.00 − 9.00 = 51.00; 6 × 20.00 = 120.00; ends "Neither is better in every case" and "both plans lose 18.00").
9. **Which statement is fair?** (the same picture; pick the second, "It keeps part of the gain if price turns, and sells half before a big run if price keeps going" → "Right." and the Why "both halves can use the same
   stop price"; any other → "Not quite." and **Try again**) → **What the plan does at 70.00** (the same picture; pick the first, "Sells the first 3 coins at their target and keeps the other 3 waiting" → "Right." and
   the Why "A pair does this by itself once it is set"; any other → "Not quite." and **Try again**). In the app, a spot holding takes two TP/SL pairs only if each asks for an amount in Assets (Lesson 22): to check
   once by hand with a real holding.
10. **Your call: "1.618 is where it always stops"** (three options; pick "Keep her plan: a line is a place to look, and in our count 32% reached it before the stop" → "Right." and the Why "89 of 282
    climbs (32%)", "dropping the stop can turn a small loss into a bigger one") → the summary ("What a target can and cannot tell you", four lines; "Next up: the Fibonacci levels checkpoint.") and the one-line note
    sheet. No "Try it" screen.
11. Phone (390 px): no sideways scroll; the four new pictures sit inside the picture box with every caption inside its frame; the three dashed lines and their axis tags stay readable beside the arrows.
12. Chart offline (or the history request failing) → each chart shows the drawn climb and three lines instead; no half-drawn chart.
13. Signed out, the landing page's path walk → Expect "Chapter 15 · 3 of 4 done" (three built stops, one locked); the FAQ says "Fifty-four lessons in fifteen chapters".

### Learning path — Chapter 15's checkpoint "Checkpoint: Fibonacci levels" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 14's checkpoints passed and Lessons 52 to 54 done, on
`http://localhost:5173`. Since 2026-12-22.

1. Open the map → Expect the crown **Checkpoint: Fibonacci levels** after Lesson 54 in chapter 15, open to test out; no "coming soon" title anywhere on the path.
2. Open the crown → Expect 10 questions, "1 / 10", four options each, each explained once answered, no second try, and no chart.
3. Answer three wrong, seven right → "Not yet", "7 of 10 right", a **Review Lesson N →** button for each lesson missed (Lessons 52 to 54). [checkpoint.retry] starts again.
4. Answer two wrong, eight right → "Checkpoint passed · 8 of 10 right", with "the next chapter is open." (since Lesson 55, 2026-12-22, chapter 16 follows it; before, "More chapters are on the way."); [checkpoint.done] → the map with the
   crown ticked. Reload → still ticked (version 1 saved).
5. Signed out, the landing page's path walk → Expect chapter 15 with its checkpoint as a built stop, no locked stop, and the card ticked ("Chapter 15 · 4 of 4 done"); all fifteen
   cards ticked; the FAQ says "Fifty-four lessons in fifteen chapters".
6. Phone (390 px): no sideways scroll.

### Learning path — Chapter 16, Lesson 55 "How hard is price pushing?" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 15's checkpoints passed, on `http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade and no Try it (**practice tour pending**: no tour adds an
indicator, so the draft's "add the Momentum line" card is left out; RSI is not in the app and has no practice). Since 2026-12-22.

1. Open the map → Expect chapter 16 "How fast is price moving?" (purple band) with Lesson 55 "How hard is price pushing?" built and, since Lesson 56 (2026-12-22), Lesson 56 beside it and two locked "coming soon" titles after
   ("Speed lines in a plan", "Checkpoint: how fast is price moving?"). [learn.card.start] Lesson 55 → Expect screen 1 of 20, **A higher price, a weaker push**: Bitcoin's daily candles from 31 July to 10
   September 2026 with a second pane under them titled "Momentum (10)" and a dashed zero line, arrows "Close 80,246.60" (27 August) and "Close 81,264.60" (3 September); the text never says RSI; "How can both be true?"
2. **What you will learn** (four stops: Speed / of price · RSI / 0 to 100 · 70 and / 30 · Weaker / push; the four lines "What momentum shows about a move" to "What a higher price with a weaker push says") →
   **How far, in how many days** (eleven drawn candles, a dashed line at the oldest close, a bracket "gap" and "now minus 10 ago"; _Momentum_ tappable; "From Lesson 49", "Length 10 to start", "ROC (rate of change)",
   "Like the lines of Lesson 50").
3. **Think of it as a speedometer** (the drawn dial, an amber needle "now", the arrow "the road ahead is not on the dial", "how fast now"; Pulin in glasses; "Think of it as a speedometer ... Where it stops matching")
   → **What does a smaller number say?** (SunCoin 12.00 then 3.00; options "The price fell over the last ten days", "The price is still higher than ten candles ago, but by less than before", "The climb is over for good",
   "The line is broken"; pick the second → "Right." and the Why "Plus 3.00 means today's close is 3.00 above"; any other → "Not quite." and **Try again**).
4. **Math: two days, one coin** (the chart of step 1 again; four steps: 80,246.60 − 64,533.20 = 15,713.40; 81,264.60 − 78,986.40 = 2,278.20; 81,264.60 − 80,246.60 = 1,018.00; 15,713.40 − 2,278.20 = 13,435.20; ends
   "the price was **1,018.00** higher, yet its 10-day push was **13,435.20** smaller"). In the app, on the Spot 1d chart with normal candles, the Indicators menu's Momentum (Length 10) reads 15,713.40 on 27 August and
   2,278.20 on 3 September when hovered; Heikin Ashi candles would compute on their own prices and differ.
5. **Squeezed into 0 to 100** (the drawn half-dial, needle at 50, "all down", "even", "all up", "0 = all down, 100 = all up"; _RSI_ tappable; "RSI is not in the Indicators menu: here you work it out and see it in pictures";
   "Lesson 24 also looked back 14 days") → **The marks at 70 and 30** (the same dial with 0 to 30 and 70 to 100 in amber, labelled 30 and 70; _Overbought_ and _Oversold_ tappable; "a habit set by the line's inventor, not a
   law of the market").
6. **Match: reading to meaning** (four pairs: Near 100, Near 50, Near 0, Around 65 to "Nearly all the movement lately was up", "Ups and downs about equal", "Nearly all the movement lately was down", "More up than down,
   but not one-sided"; a wrong board → "Not quite." and **Try again**; all four right → "Right." and the Why "Around 65 sits between the even mix and the 70 mark").
7. **Math: 14 days of Bitcoin** (fourteen bars, seven up in green above a line and seven down in red below it, each with its dollars, "Bitcoin, 14 daily changes"; five steps: 595.60 + 40.10 + 2.60 + 45.90 + 1,632.70 + 192.80 +
   4,612.40 = 7,122.10; 334.60 + 55.10 + 929.10 + 376.70 + 112.30 + 446.30 + 184.60 = 2,438.70; 7,122.10 + 2,438.70 = 9,560.80; 7,122.10 ÷ 9,560.80 = 0.7449; 0.7449 × 100 = 74.5; ends "About **74.5**" and "The full RSI line
   read **73.5** that day").
8. **Stretched, and still going** (Bitcoin from 31 July to 10 September 2026 with an RSI pane titled "RSI (14)" and dashed lines at 30, 50 and 70; arrows "RSI 73.5" (19 August), "RSI 86.0" (21 August), "11th day" (29 August);
   "11 days in a row", "12.8%", "A mark is not a switch", "Lesson 31's swing high", "RSI read 69.0, under the mark") → **We counted** (three pairs of bars: BTC 67.9 and 50.6, SOL 57.9 and 47.7, LINK 56.8 and 47.2, "amber: after
   RSI over 70, grey: any day", "days overlap: a tendency, not a rule"; "68% of the time (110 of 162), against 51% on any day", "not 162 separate tests", "After a reading under 30: mixed", "Not a buy signal", "A tendency (Lesson 29), not a rule").
9. **A sixth day at 78** (options "Sell now: anything over 70 must fall", "RSI is broken, so ignore it", "The last 14 days were one-sided and a stretch can last: look at your plan again", "It will fall tomorrow"; pick the
   third → "Right." and the Why "not a sell order"; any other → "Not quite." and **Try again**) → **Oversold is no floor** (Bitcoin from 26 October to 10 December 2026 with the RSI pane; arrows "RSI 29.6" (12 November),
   "RSI 11.4" (5 December), "27th day" (8 December); "27 days in a row", "39.7%", "the first day under 30 was no floor", "43% of the time for Bitcoin, 51% Solana, 59% LINK").
10. **Higher price, lower reading** (Bitcoin to 3 September 2026 only, stopped there, with the RSI pane and arrows "RSI 82.0" (27 August) and "RSI 73.0" (3 September); "A later lesson gives this pattern a name") →
    **What is the honest reading?** (the same frozen chart; options "The push is weaker: a reason to look again, and it could go either way", "The price must fall now", "RSI under 80 means it is safe", "The chart is
    wrong"; pick the first → "Right.", the chart plays on to 22 September and shows "−5.5%" (13 September) and "+6.6%" (21 September), and the Why "one case, picked afterwards (as in Lesson 15)"; any other → "Not quite." and
    **Try again**, the chart back on 3 September with the later arrows hidden, the RSI pane stopped there too).
11. **Pick three: what an RSI reading can tell you** (six tiles; the right three are "How one-sided the last 14 days were", "How far it sits from the 30 and 70 marks" and "Whether the push is weaker than it was"; a wrong pick,
    such as "That a trade is safe", → "Not quite." and **Try again**) → **Your call: "RSI is 85, sell it all"** (three options; pick "Treat it as one clue: decide from her plan and her stop, and size from the stop" →
    "Right." and the Why "a clue, not an order", "Lesson 28", "Lesson 17") → the summary ("How hard is price pushing?", four lines; "Next up: Lesson 56, “Two averages and the gap between them”.") and the one-line note
    sheet. No "Try it" screen.
12. Phone (390 px): no sideways scroll; each chart with a pane is 250 px high with the candles taking the larger share, the pane's title and last value readable, the arrows' labels not clipped; the seven new pictures sit
    inside the picture box with every caption inside its frame, the 14 bars' figures readable at 9 px.
13. Chart offline (or the history request failing) → each chart shows the drawn picture instead (the dial for the RSI scenes, the candles with the bracket for the Momentum ones); no half-drawn chart. Leave and re-enter
    a chart card quickly (React StrictMode in dev) → no second pane left under the candles.
14. Signed out, the landing page's path walk → Expect "Chapter 16 · 2 of 4 done" (two built stops, two locked, the card not ticked; "1 of 4" before Lesson 56); the FAQ says "Fifty-six lessons in sixteen chapters" ("Fifty-five" before Lesson 56).

### Learning path — Chapter 16, Lesson 56 "Two averages and the gap between them" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 15's checkpoints passed, on `http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade and no Try it (**practice tour pending**: no tour adds an
indicator, so the draft's "add MACD" card is left out). Since 2026-12-22.

1. Open the map → Expect chapter 16 "How fast is price moving?" with Lessons 55 and 56 built and two locked "coming soon" titles after them ("Speed lines in a plan", "Checkpoint: how fast is price moving?").
   [learn.card.start] Lesson 56 → Expect screen 1 of 19, **An 8.10 gap**: Bitcoin's daily candles from 1 April to 12 May 2026 with a pane under them titled "MACD (12, 26, 9)" holding gap bars (teal or pale teal above
   zero, red or pale red below), a blue MACD line, an orange line titled "Signal" and a dashed zero line, and the arrow "8.10 under" on 12 May; the text never says "signal" or "MACD" (it says "two lines").
2. **What you will learn** (four stops: Fast / minus slow · Signal / line · Gap / bars · Cross / and zero; the four lines "How two EMAs make the MACD line" to "What our count says about a cross") → **Fast average
   minus slow average** (two smooth lines, amber "fast" over white "slow", the bracket "fast minus slow", under them one amber line round a dashed 0, "the gap, drawn as one line"; _EMA_ and _MACD_ tappable; "From Lesson 50",
   "Both lines are late (Lesson 50)", "moving average convergence divergence", "The Indicators menu has MACD").
3. **Think of it as two runners** (an oval track with an amber sprinter ahead of a white jogger, a bracket "the gap", "one track, one gap"; Berwyn in glasses; "Think of it as a sprinter and a jogger ... Where it stops
   matching") → **Which sign means fast over slow?** (SunCoin +0.30, "Made up"; options "The price will rise from here", "The 12-day EMA is over the 26-day EMA", "The price is high", "The 26-day EMA is over the
   12-day EMA"; pick the second → "Right." and the Why "it compares two averages with each other"; any other → "Not quite." and **Try again**).
4. **Math: fast minus slow** (the chart of step 1 again; three steps: 80,131.66 − 78,269.26 = 1,862.40; 1,862.40 ÷ 80,496.40 ≈ 0.0231; 0.0231 × 100 = 2.31; ends "The MACD line read **1,862.40** on 12 May, about 2.3% of
   that day's close ... it grows with the coin's price"). In the app, on the Spot 1d chart with the Candles chart type, Indicators → MACD with its defaults (Fast length 12, Slow length 26, Signal length 9) reads
   1,862.40 on 12 May when hovered; Heikin Ashi candles compute on their own prices and differ.
5. **A signal line and gap bars** (the same picture; _Signal line_ and _Histogram_ tappable) → **Math: the 12 May gap** (the same chart; three steps: 1,862.40 − 1,870.50 = −8.10; −8.10 ÷ 1,862.40 ≈ −0.0043; −0.0043 × 100 = −0.43;
   ends "**8.10 under** its signal, **0.4%** of its own size: a hairline"; hovered in the app: MACD 1,862.40, signal 1,870.50, histogram −8.10).
6. **Strong colour, pale colour** (the chart with arrows "197.59" (6 May), "50.36" (9 May); "full teal bar", "pale", "full red", "Three days later it was 50.36", "Shrinking bars show a slowing gap,
   not a turn"; the bars read full teal on 6 May, pale teal on 9 May, and full red below zero on 12 May: check each against its day before) →
   **Match: reading to meaning** (four pairs: MACD line over its signal line to "The bars are above zero", under to "The bars are below zero", "Bars shrinking toward zero" to "The MACD line and its signal line
   are closing in", "MACD line over the zero line" to "The 12-day EMA is over the 26-day EMA"; a wrong board → "Not quite." and **Try again**; all four right → "Right.").
7. **Three crosses in two weeks** (Bitcoin from 20 April to 22 May with arrows
   "under" (28 April), "over" (4 May), "under" (12 May); "5.1% higher", "1.5% higher", "6.2% lower", "24.1% lower by 5 June"; _Hindsight_ tappable, "from Lesson 15").
8. **What happened next?** (Bitcoin from 31 July to 18 August 2026 only, stopped there, the arrow "crossed over" on 18 August, the MACD pane stopped too; three options "It will rise: a cross over always means that",
   "Ignore it: crosses never matter", "A reason to look closer: price may go either way, and your stop still sets the size"; pick the third → "Right.", the chart plays on to 28 August with "+20.3% (hindsight)", and the Why
   "The cross under on 11 August was followed by a rise too: 23.2% in ten days", "Lesson 17"; any other → "Not quite." and **Try again**, the chart back on 18 August with the later arrow hidden).
9. **Zero is slower** (Bitcoin from 1 April to 22 May with arrows "crossed under signal" (12 May) and "under zero" (22 May); "58 zero crosses, 139 signal crosses", "25 of 43", "11 of 26", "Solana and LINK split differently", "Any day: 51%", "No steady tilt") → **Four crosses in five days** (Bitcoin from 17 June to 6 July with arrows "1", "2", "3", "4" on 27 and 29 and 30 June and 1 July; "60,023.70 ... 60,027.70", "within 4.00";
   _Whipsaw_ tappable, "from Lesson 50").
10. **We counted** (three bars: Cross up 52.2, Cross down 55.1, Any day 50.9, "higher 10 days later", "Bitcoin, daily closes, Bybit spot", "days overlap: a tendency, not a rule"; "139 signal crosses, 138 with ten days
    after", "36 times in 69 (52%)", "38 of 69 (55%)", "any day: 51%", "Gaps this small can be chance", "Little to lean on") → **A friend says “it crossed up”** (three options; pick the first, "A cross up only says two
    averages changed sides ...", → "Right." and the Why "52% of the time, and after a cross down 55%"; any other → "Not quite." and **Try again**).
11. **Your call** (SunCoin bought at 40.00, stop at 37.00 from Lesson 28, close 41.50, MACD 0.04 under its signal; options "Sell everything now: a cross under means a fall", "Look again, and keep your plan and stop: a
    thin cross is not a sell order", "Switch MACD off for good: it is never right"; pick the second → "Right." and the Why "a hint as an order", "37.00") → the summary ("Two averages, one gap", four lines; "Next up: Lesson
    57, “Speed lines in a plan”.") and the one-line note sheet. No "Try it" screen.
12. Phone (390 px): no sideways scroll; each chart with the MACD pane is 250 px high with the candles taking the larger share, the legend "MACD (12, 26, 9)" and "Signal" readable and the arrows' labels not clipped
    (the longest, "crossed under signal", sits on 12 May with room either side); the four new pictures sit inside the picture box with every caption inside its frame.
13. Chart offline (or the history request failing) → each chart shows the drawn two-lines picture instead; no half-drawn chart. Leave and re-enter a chart card quickly (React StrictMode in dev) → no second
    set of bars and lines left under the candles.
14. Signed out, the landing page's path walk → Expect "Chapter 16 · 2 of 4 done" (before Lesson 57; "3 of 4" since); the FAQ says "Fifty-six lessons in sixteen chapters" ("Fifty-seven" since Lesson 57).

### Learning path — Chapter 16, Lesson 57 "Speed lines in a plan" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 15's checkpoints passed, on `http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade and no Try it (**practice tour pending**: no tour adds an
indicator, so the draft's "read two lines on one day" card is left out; RSI is not in the app). Since 2026-12-22.

1. Open the map → Expect chapter 16 "How fast is price moving?" with Lessons 55, 56 and 57 built and one locked "coming soon" title after them ("Checkpoint: how fast is price moving?"). [learn.card.start]
   Lesson 57 → Expect screen 1 of 17, **Two lines, two readings**: Bitcoin's daily candles from 11 to 22 August 2026 with two panes under them, "RSI (14)" with dashed lines at 30, 50 and 70 and, under it, the
   "MACD (12, 26, 9)" pane with gap bars, a blue line, an orange "Signal" line and a dashed zero, and the arrow "RSI 80.1" on 22 August; "77,067.20", "80.1: stretched", "1,566.12 today, 1,369.24 yesterday", "Which one
   should Zoe trust?".
2. **What you will learn** (four stops: Agree / or clash · Same / closes · Flat or / trend · Plan / sets size; the four lines "What it means when RSI and MACD agree or clash" to "Why your plan sets the size, not the
   lines") → **One set of closes** (the Lesson 51 picture, "3 lines, 1 opinion"; _RSI_ and _MACD_ tappable; "from Lesson 55", "from Lesson 56", "both lean up", "69% of days", "From Lesson 51, lines of one kind overlap").
3. **Think of it as two thermometers** (two thermometers on one wall with a window between them, reading 22 and 24, "same air", "one room"; Pulin in glasses; "Think of it as two thermometers in one room ... Where it
   stops matching") → **Match: reading to name** (four pairs: "RSI 62, MACD over its signal line" to "Both lean up", "RSI 38, MACD under its signal line" to "Both lean down", "RSI 74" to
   "Stretched: over the 70 mark", "RSI 45, MACD over its signal line" to "A clash: they disagree"; a wrong board → "Not quite." and **Try again**; all four right → "Right." and the Why "A clash names the disagreement, it does
   not pick a winner").
4. **We counted** (three groups of three bars: Bitcoin 55, 48, 52; Solana 50, 48, 48; LINK 44, 48, 47; "amber: both up, white: both down", "grey: any day", "days overlap: a tendency, not a rule"; "331 of 600", "Any day:
   52%", "A small lean in Bitcoin, almost none in Solana, the other way in LINK") → **What do the counts say?** (four options "When both lean up, the price rises", "It barely separated them: a clue, not a promise", "When they
   clash, a crash follows", "RSI and MACD are useless"; pick the second → "Right." and the Why "(52%, 47%, 51% against 52%, 48%, 47%)", "we did not measure crashes at all"; any other → "Not quite." and **Try again**).
5. **A flat stretch, a quiet line** (Bitcoin from 5 July to 16 August 2026 with the RSI and MACD panes and three arrows "1", "2", "3" on 27 July, 7 August and 11 August; "41.9 and 61.5", "3 times in 43 days", "1.2% under") →
   **A mixed message, then nothing** (the same chart as step 1 to 1 September with arrows "Mixed" (22 August) and "+0.5%" (1 September); "80,246.60 on 27 August", "On 1 September, ten days on, it closed at 77,432.10, 0.5% higher", "a mixed message, not a clash";
   _Hindsight_ tappable, "Lesson 15", "wait for a sign (Lesson 32)").
6. **Math: the size does not change** (the Lesson 22 picture; four steps: 80.00 − 76.00 = 4.00; 20.00 ÷ 4.00 = 5; 5 × 80.00 = 400.00; 5 × 4.00 = 20.00; ends "**5 coins**, and a loss of 20.00 at the stop") →
   **Both lines agree. How many coins?** (options "10 coins, because two lines agree", "8 coins, a little more than usual", "5 coins, the same as when they clash"; pick the third → "Right." and the Why "20.00 ÷ 4.00 = 5",
   "Lesson 17"; any other → "Not quite." and **Try again**).
7. **A winner you hold** (the Lesson 22 picture; _Trade plan_ and _Take-profit_ tappable; "Lesson 28", "Lesson 22", "From Lesson 55, a stretch can last") → **Order: a read, step by step** (five steps shown shuffled: pick the
   clock (Lesson 26), mark the swing highs and lows (Lesson 31), read the speed lines as one clue, write your entry, stop and target (Lesson 28), size from the stop (Lesson 17); in that order → "Right."; any other order →
   "Not quite." and **Try again**).
8. **Pick three: a speed line helps when** (six tiles; the right three are "It describes what the last days did", "It makes me look at my plan" and "I read it with the swing points"; a wrong pick, such as "It lets me
   size up", → "Not quite." and **Try again**) → **Your call** (a friend says RSI reads 74 and the MACD line is over its signal, so buy big; options "Treat it as one clue: both lines come from the same closes, so she keeps
   her plan and sizes from her stop", "Buy big, because two lines agree", "Sell, because RSI over 70 always means a fall"; pick the first → "Right." and the Why "11 days in a row, 19 to 29 August 2026", "Lesson 17") → the
   summary ("Two lines, one plan", four lines; "Next up: the checkpoint, “Checkpoint: how fast is price moving?”.") and the one-line note sheet. No "Try it" screen.
9. Phone (390 px): no sideways scroll; each chart with two panes is 250 px high (to check by eye: the candles, the RSI pane and the MACD pane all readable, the legend titles and the arrows' labels not clipped); the four
   new pictures sit inside the picture box with every caption inside its frame.
10. Chart offline (or the history request failing) → each chart shows the drawn "two lines, two readings" picture instead; no half-drawn chart. Leave and re-enter a chart card quickly (React StrictMode in dev) → no second
    set of panes, bars or lines left under the candles.
11. Signed out, the landing page's path walk → Expect "Chapter 16 · 3 of 4 done"; the FAQ says "Fifty-seven lessons in sixteen chapters".

### Learning path — Chapter 16's checkpoint "Checkpoint: how fast is price moving?" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 15's checkpoints passed and Lessons 55 to 57 done, on
`http://localhost:5173`. Since 2026-12-22.

1. Open the map → Expect the crown **Checkpoint: how fast is price moving?** after Lesson 57 in chapter 16, open to test out; no "coming soon" title in chapter 16 (chapter 17's last stop was locked until its checkpoint, 2026-12-22).
2. Open the crown → Expect 10 questions, "1 / 10", four options each, each explained once answered, no second try, and no chart.
3. Answer three wrong, seven right → "Not yet", "7 of 10 right", a **Review Lesson N →** button for each lesson missed (Lessons 55 to 57). [checkpoint.retry] starts again.
4. Answer two wrong, eight right → "Checkpoint passed · 8 of 10 right", with "the next chapter is open." (chapter 17, since Lesson 58, 2026-12-22; "More chapters are on the way." before); [checkpoint.done] → the map with the
   crown ticked. Reload → still ticked (version 1 saved).
5. Signed out, the landing page's path walk → Expect chapter 16 with its checkpoint as a built stop, no locked stop, and the card ticked ("Chapter 16 · 4 of 4 done"); the first sixteen
   cards ticked (chapter 17's is not: its checkpoint is locked); the FAQ says "Sixty lessons in seventeen chapters" ("Fifty-nine" before Lesson 60, "Fifty-eight" before Lesson 59, "Fifty-seven lessons in sixteen chapters" before Lesson 58).
6. Phone (390 px): no sideways scroll.

### Learning path — Chapter 17, Lesson 58 "Two lines round the average" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 16's checkpoints passed, on `http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade and no Try it (**practice tour pending**: no tour adds an
indicator, so the draft's "add the SMA" card is left out; the two outer lines are not in the app and have no practice). Since 2026-12-22.

1. Open the map → Expect chapter 17 "How wide are the swings?" (green band) with Lesson 58 "Two lines round the average" built and, until Lesson 59 (2026-12-22), three locked "coming soon" titles after it ("After the calm", "How far a day usually
   travels", "Checkpoint: how wide are the swings?"). [learn.card.start] Lesson 58 → Expect screen 1 of 19, **Same coin, two months**: two Bitcoin charts side by side, each with three lines round the candles (the
   outer two purple and thin, the middle blue), the left one under the caption "Bitcoin, to 15 Aug 2026" with the lines close together and an arrow "4.2%", the right one "Bitcoin, to 15 Dec 2026" with the
   lines far apart and an arrow "49.2%"; the text says "Zoe draws two lines", "4.2% of the middle line", "49.2%", "(We picked both months afterwards: hindsight, Lesson 15.)" and never "bands".
2. **What you will learn** (four stops: Average / and a gap · Wide or / narrow · Not a / fence · Touch is / no signal; the four lines "How a standard deviation measures a usual gap from the average" to "Why a close
   beyond a line is not a sell or a buy") → **A usual gap from the average** (four close tags round a dashed average line at 100, each with a bar, "SunCoin, made up", "average 100: every close is 4 away"; _Standard
   deviation_ tappable; "In Lesson 24 you averaged daily ranges", "never smaller than the plain average of the gaps, and never a limit").
3. **Which coin has the larger usual gap?** (four options; pick "Coin B" → "Right." and the Why "Every A close sits 1 from the average, every B close 10"; any other → "Not quite." and **Try again**).
4. **Math: one usual gap** (the same picture; six steps: 400 ÷ 4 = 100; 104 − 100 = 4; 4 × 4 = 16; 16 + 16 + 16 + 16 = 64; 64 ÷ 4 = 16; 4 × 4 = 16, so 4 under "Square root of 16"; ends "The usual gap is **4**" and "Two
   usual gaps are 8, how far each outer line sits from the average").
5. **Three lines round the average** (the quiet Bitcoin chart, 5 July to 15 August 2026, with the arrow "4.2%" and the price tags 65231, 63888 and 62545 at the right edge, to the whole coin (the axis prints no thousands comma); _Bollinger Bands_ tappable;
   "They are not in the app; its SMA at Length 20 is the middle line"; Pulin in glasses: "Think of it as a dog on a long lead ... Where it stops matching: this lead changes length with the swings"). In the app, on the
   Spot 1d chart with normal candles, the Indicators menu's SMA (Length 20, Source Close) reads about 63,888 on the 15 August candle; the two outer lines cannot be added.
6. **Where is the upper line?** (SunCoin: average 80, usual gap 3; options 83, 74, 86, 89; pick 86 → "Right." and the Why "80 + 2 × 3 = 86"; any other → "Not quite." and **Try again**) → **Math: the lines on 15 August**
   (the quiet chart again; six steps: 1,277,764.50 ÷ 20 ≈ 63,888; 2 × 671.63 ≈ 1,343; 63,888 + 1,343 = 65,231; 63,888 − 1,343 = 62,545; 65,231 − 62,545 = 2,686; 2,686 ÷ 63,888 ≈ 0.042; ends "The lines were **4.2%** apart,
   the narrowest of the last 125 days (Lesson 59 puts a name on that)").
7. **Wide or narrow** (the pair of step 1 again; _Bandwidth_ tappable; "4.2% on 15 August, 49.2% on 15 December", "volatility, from Lesson 1", "Lesson 24's average range", "Lesson 50") → **What do narrow lines say?**
   (options "Price has swung less lately", "A fall is coming", "A rise is coming", "Price cannot move now"; pick the first → "Right." and the Why "smaller swings lately"; any other → "Not quite." and **Try again**).
8. **Not a fence** (100 squares, 87 amber and 13 grey, "87 inside", "13 outside", "of 100 closes", "3 coins, daily closes, Bybit spot"; "5,017 of 5,741 days: 87.4% (Bitcoin 88.0, Solana 86.7, LINK 87.4)", "about 95%",
   "About one close in eight sat outside") → **A touch is not a bounce** (two pairs of bars: back to the middle in 10 days 44.7 over the top line and 33.9 under the bottom one, the next close also beyond 62.1 and 53.7,
   "amber: over the top line", "white: under the bottom line", "132 and 121 events, Bybit spot"; "132 above the top line, 121 below", "47.7%, against 48.5% on any day", "A slow pull, under half").
9. **Riding the band** (Bitcoin from 12 July to 30 August 2026 with the three lines opening up on the right; arrows "1st" (19 August) and "5th" (23 August); _Band walk_ tappable; "12.1%",
   "69,338.40 to 77,733.20", "In Lesson 55 the RSI also read over 70 for 11 days", "(hindsight, Lesson 15)") → **The lines open with the move** (the walk chart again;
   "Lesson 50: every line runs late", "4.66%", "8.68%", "39.85%") → **Pick three: what a close beyond a line can show** (six tiles; the right three are "Price is far from its
   recent average", "Today's move is big next to recent swings" and "A strong push may be under way"; a wrong pick, such as "It is a sell signal", → "Not quite." and **Try again**).
10. **Match: line to meaning** (four pairs: The middle line, The upper line, Lines close together, Lines far apart to "The average of the last 20 closes", "Two usual gaps above the average", "Swings were small lately",
    "Swings were wide lately"; a wrong board → "Not quite." and **Try again**; all four right → "Right." and the Why "The middle line is the SMA of Lesson 49").
11. **Your call: "it touched the top line, so it must come back"** (three options; pick "Treat it as one clue, keep her plan and stop, and size from the stop" → "Right." and the Why "44.7%", "62.1%", "Lessons 17 and 28",
    "“Always” is as certain as “never”") → the summary ("Two lines round the average", four lines; "Next up: Lesson 59, “After the calm”.") and the one-line note sheet. No "Try it" screen.
12. Phone (390 px): no sideways scroll; the hook's two charts are each half the picture's width with the lines readable and their captions ("Bitcoin, to 15 Aug 2026") on one or two lines inside the card, and no price tags
    on the half charts; the full-width chart keeps its three price tags clear of the arrow; the five new pictures sit inside the picture box with every caption inside its frame.
13. Chart offline (or the history request failing) → each chart shows the drawn picture instead (three lines round made-up candles); no half-drawn chart, and the candles never appear without their lines. Leave and
    re-enter a chart card quickly (React StrictMode in dev) → no second set of three lines left on the chart.
14. Signed out, the landing page's path walk → Expect "Chapter 17 · 1 of 4 done" (one built stop, three locked, the card not ticked; sixteen cards ticked before it; "2 of 4" since Lesson 59); the FAQ says "Fifty-eight lessons in seventeen
    chapters" ("Fifty-seven lessons in sixteen chapters" before; "Fifty-nine" since Lesson 59).

### Learning path — Chapter 17, Lesson 59 "After the calm" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 16's checkpoints passed and Lesson 58 done, on `http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade and no Try it (no practice is possible:
the three lines are not in the app). Since 2026-12-22.

1. Open the map → Expect chapter 17 "How wide are the swings?" (green band) with Lessons 58 and 59 built and, until Lesson 60 (2026-12-22), two locked "coming soon" titles after them ("How far a day usually travels", "Checkpoint: how wide are
   the swings?"). [learn.card.start] Lesson 59 "After the calm" → Expect screen 1 of 16, **More than six weeks of nothing**: Bitcoin from 5 July to 18 August 2026, no lines, stopped on 18 August with an arrow "Close
   64,726.00"; the text says "It is 18 August 2026", "(Lesson 31)", "45 daily closes, all between 62,290.30 and 66,556.30, a spread of 6.8%", "(hindsight, Lesson 15)".
2. **What you will learn** (four stops: Calm, / then? · Which / way? · Close, / not poke · Plan / first; the four lines "What a band squeeze is, and how long the calm lasted" to "Why a close beyond a band counts and
   a poke does not") → **The narrowest bands in 125 days** (the same chart with the three lines, the outer two purple and thin, the middle blue, still stopped on 18 August; arrows "12.6%" on 5 July and "4.21%" on 15
   August; _Bandwidth_ and _Band squeeze_ tappable; "(from Lesson 58)", "The 125 is our line, not a law", "The app has no Bollinger Bands; this chart draws them"; Berwyn in glasses: "Think of it as a long quiet in a
   classroom. Someone may speak, but the quiet cannot say who. Where it stops matching: a class ends at a bell, and a market keeps no timetable").
3. **What does a squeeze tell you?** (four options; pick "Swings have been small for a long time, and which way price goes next is not known" → "Right." and the Why "the day before the bands still read
   their narrowest"; any other → "Not quite." and **Try again**).
4. **We counted: calm, then wider** (three bars: after a squeeze 74.5, any very calm stretch 80.4, any day 48.5; "47 squeezes, 3 coins", "a squeeze spots a calm, not a special one"; "47 band squeezes", "35 (74.5%)",
   "341 of 424 (80.4%)", "not 47 separate tests") → **Which way? Two squeezes, two directions** (two Bitcoin charts side by side with the lines, captions "Bitcoin, to 30 Aug 2026" and "Bitcoin, to 6 Mar 2025"; left
   one arrow (19 August) and right one arrow (24 February), both without text because each chart is half the card; "Of 47 squeezes, 45 had a close beyond a band within 20 days: 26 times above first, 19 below").
5. **Up or down?** (three options; pick "Either: in our count it was close to a coin toss" → "Right." and the Why "26 went above first and 19 below", "23 of 47 (48.9%)"; any other → "Not quite." and **Try again**) →
   **Math: how big was the first big day?** (Bitcoin to 30 August 2026, no lines, stopped on 19 August after the jump, arrow "Range 5,895.30"; _Average range_ tappable; the chart's description lists the 14 ranges of 5 to 18 August;
   four steps: 70,059.30 − 64,164.00 = 5,895.30; 1,152.70 + 831.90 + … + 1,027.60 = 14,534.10; 14,534.10 ÷ 14 = 1,038.15; 5,895.30 ÷ 1,038.15 = 5.68; ends "about **5.7 times** the usual swing of the 14 days
   before it") →
   **The bands open with the move** (Bitcoin from 12 July to 30 August 2026 with the lines narrow, then opening; arrows "4.66%" (18 August), "8.68%" and "39.85%"; "they do not open before the move, only
   with it", "(Lesson 50)", "(Lesson 37)", "Lesson 39's breakout").
6. **A close, not a poke** (three bars: back inside next close 36, further the same way 66.7, any first close beyond a band 50.2; "(Lesson 32)", "30 of 45 (66.7%)", "127 of 253 (50.2%)", "16 of 45 (36%) had closed back inside",
   "overlap") → **Real move or false alarm?** (Bitcoin 8 to 29 May 2023 with the lines, stopped on 29 May; arrows "Narrowest 5.25%", "Close 28,064.09", "Close 27,737.11"; the plan in the context line; pick
   "It was not a break: the next close came back inside" → "Right.", the chart plays on to 10 June, and the Why "6.1% by 7 June", "26,343.37", "hindsight ... Lesson 15", "30 of our 45"; any other → "Not quite." and
   **Try again**).
7. **Put the reading in order** (drag four steps into order: mark the nearest floor and ceiling; write your plan; wait for a close beyond a band, not a poke; act only if the close fits your plan; a wrong board →
   "Not quite." and **Try again**) → **Pick three: what a squeeze can tell you** (six tiles; the right three are "Swings have been small for a long time", "A calm like this usually gave way to wider swings" and
   "Which way it goes next is not known"; "The way out is up" → "Not quite.").
8. **Your call: "the bands are squeezed, go all in"** (three options; pick the first, "Not on a squeeze alone ..." → "Right." and the Why "35 of 47", "26 times and below 19", "Lesson 17"; any other → "Not quite.") → the
   summary ("After the calm", four lines; "Next up: Lesson 60, “How far a day usually travels”.") and the close with five "You can now" lines and the note sheet. No "Try it" screen.
9. Phone (390 px): no sideways scroll; the pair's two charts are each half the picture's width with their captions on one or two lines and no price tags on them; the 2025 chart's five arrows stay readable; the four
   new pictures sit inside the picture box with every caption inside its frame.
10. Chart offline (or the history request failing) → each chart shows the drawn picture instead (the pair shows "same calm, two ways out"); no half-drawn chart. Leave and re-enter a chart card quickly (React
    StrictMode in dev) → no second set of three lines left on the chart.
11. Signed out, the landing page's path walk → Expect "Chapter 17 · 2 of 4 done" (two built stops, two locked; "3 of 4" since Lesson 60); the FAQ says "Fifty-nine lessons in seventeen chapters" ("Sixty" since Lesson 60) and ends its list with "what a band squeeze
    does and does not tell you".

### Learning path — Chapter 17, Lesson 60 "How far a day usually travels" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 16's checkpoints passed and Lesson 59 done, on `http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade and no Try it (no practice is possible:
ATR is not in the app). Since 2026-12-22.

1. Open the map → Expect chapter 17 "How wide are the swings?" (green band) with Lessons 58 to 60 built and, until its checkpoint (2026-12-22), one locked "coming soon" title after them ("Checkpoint: how wide are the swings?"). [learn.card.start]
   Lesson 60 "How far a day usually travels" → Expect screen 1 of 19, **One stop, three coins**: a drawing of three bars (Bitcoin 54, Solana 75, LINK 75; "a stop 3% under the close", "reached within 5 days",
   "the same 3%, three very different coins"); the text says "a stop 3% under the close on three coins", "54% of days", "Solana and LINK, about 75%".
2. **What you will learn** (four stops: True / range · 14-day / ATR · Stop at / k × ATR · Swings / carry on; the four lines "How one day’s true range is found" to "Why the size of swings carries on, but not the
   direction") → **Three distances, one day** (a drawing of one made-up candle after a jump with three dashed lines and three arrows: 4.00, 6.00 lit in amber, −2.00; "the biggest counts: 6.00"; _True range_
   tappable; "(Lesson 19)", "(Lesson 30)", "0 differences in 5,798 days").
3. **Which distance is biggest?** (three options; pick "7.00, today’s high minus yesterday’s close" → "Right." and the Why "47.00 − 43.00", "−3.00 ... below zero, so it cannot win"; any other → "Not quite." and **Try
   again**) → **Fourteen days, smoothed** (14 short bars and one tall amber bar with a line that steps up a little; _ATR_ tappable; "(Lesson 24)", "yesterday’s ATR × 13, plus today’s true range, divided by 14";
   Pulin in glasses: "Think of it as a river’s usual width. ... Where it stops matching: floods come on any day").
4. **Math: one day moves the line** (Bitcoin from 1 November to 3 December 2026 with an ATR pane under the candles; arrows "ATR 2,766" on 2 December and "ATR 3,197" on 3 December; "Real Bitcoin, picked
   afterwards (Lesson 15)"; three steps: 2,765.59 × 13 = 35,952.67; 35,952.67 + 8,800.40 = 44,753.07; 44,753.07 ÷ 14 = 3,196.65; ends "from 2,765.59 to **3,196.65**, about 16%", "3,811.08") → **In coins and in
   percent** (the same chart to 6 December, frozen at 2 December, arrow "ATR 2,766 = 4.7%"; "4.69% of that day’s close (58,934.20)", "5.81% on Solana and 6.21% on LINK", "2.00%, 2.81% and 3.49% on 15 August",
   "ATR is not in the app", "hover a candle to read its high and low").
5. **What does a high ATR say?** (four options; pick "The days have been travelling far lately, and it says nothing about direction" → "Right." and the Why "adds up distances, never directions"; any other → "Not
   quite." and **Try again**) → **A stop in ATRs** (three bars 44.4, 15.7 and 6.0; "reached within 5 days, 5,603 days"; "44.4% of days", "2 ×: 15.7%", "3 ×: 6.0%", "within two points", "54% from 75%",
   "(Lesson 24)").
6. **Math: stop, distance, size** (the SunCoin drawing: an entry line at 100.00, two brackets "ATR 4.36", an amber dashed line "stop 91.28"; five steps: 2 × 4.36 = 8.72; 100.00 − 8.72 = 91.28; 20.00 ÷ 8.72 ≈ 2.29;
   2.29 × 100.00 = 229.00; 2.29 × 8.72 ≈ 20; ends "Buy about **2.29 coins**, for about 229.00", "(Lesson 21)") → **Which stop costs what?** (four options; pick "The 3 × stop is hit less often and buys a third as
   many coins" → "Right." and the Why "20.00 ÷ 4.36 ≈ 4.59 coins", "20.00 ÷ 13.08 ≈ 1.53 coins", "Lesson 17"; any other → "Not quite." and **Try again**).
7. **A day that beat the stop** (Bitcoin to 6 December 2026 with the ATR pane and a dashed line "2 × ATR stop" at 53,403; arrows "Close 58,934", an arrow without text on 3 December and "Low 41,858"; "about 53,403", "50,848.00: reached",
   "about 50,637", "No distance is safe on every day", "No cause is given for the fall") → **A target the same distance up** (four bars: target 43.4 and stop 44.4 at 1 ×, target 16.6 and stop 15.7 at 2 ×; "a
   distance, not an edge"; "16.6% of days, the stop on 15.7%", "about equally likely in our count", "(Lesson 22)").
8. **Put the steps in order** (drag five steps into order: write the trade’s idea down as a plan; read the ATR; pick a multiple and find the stop price; compare the target’s distance with the stop’s, and stop
   there if it is too small; divide the loss you accept by the stop distance; a wrong board → "Not quite." and **Try again**) → **The size of swings carries on** (the same chart with the arrow "ATR 3,940" on 6
   December; "5.89%, then a daily range of 5.04%", "2.50%, then 2.87%", "All days: a range of 3.94%", "8.69% ... 5.37%", "8.71% and 5.42%", "(Lesson 59)", "(Lesson 24)").
9. **Pick three: what ATR can do** (six tiles; the right three are "Show how far a day usually travels", "Help set a stop past the usual noise" and "Compare coins by share of price"; "Say which way price will go"
   → "Not quite.") → **Your call: the ATR climbed** (three options; pick the second, "Move the stop to 88.00 and cut the size to about 1.67 coins, or wait for swings to settle" → "Right." and the Why "2.5 coins ×
   12.00 = 30.00", "20.00 ÷ 12.00 ≈ 1.67 coins", "Waiting is also a plan"; any other → "Not quite.") → the summary ("How far a day usually travels", four lines; "Next up: the checkpoint, “Checkpoint: how wide
   are the swings?”.") and the close with five "You can now" lines and the note sheet. No "Try it" screen.
10. Phone (390 px): no sideways scroll; the four charts keep their ATR pane readable (the pane's price tags in whole coins) and the two arrows on the first chart do not collide; the eight new pictures sit inside the
    picture box with every caption inside its frame.
11. Chart offline (or the history request failing) → each chart shows the drawn picture instead (Bitcoin's real days with the ATR line). Only the pane's request failing → the candles and their arrows stay, without
    the pane. Leave and re-enter a chart card quickly (React StrictMode in dev) → no second ATR pane left on the chart.
12. Signed out, the landing page's path walk → Expect "Chapter 17 · 3 of 4 done" ("4 of 4" since its checkpoint, 2026-12-22); the FAQ says "Sixty lessons in seventeen chapters" and ends its list with "what a stop set in ATRs
    does and does not give you".

### Learning path — Chapter 17's checkpoint "Checkpoint: how wide are the swings?" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 16's checkpoints passed and Lessons 58 to 60 done, on
`http://localhost:5173`. Since 2026-12-22.

1. Open the map → Expect the crown **Checkpoint: how wide are the swings?** after Lesson 60 in chapter 17, open to test out; no "coming soon" title in chapter 17.
2. Open the crown → Expect 10 questions, "1 / 10", four options each, each explained once answered, no second try, and no chart.
3. Answer three wrong, seven right → "Not yet", "7 of 10 right", a **Review Lesson N →** button for each lesson missed (Lessons 58 to 60). [checkpoint.retry] starts again.
4. Answer two wrong, eight right → "Checkpoint passed · 8 of 10 right", with "the next chapter is open." (chapter 18, since Lesson 61, 2026-12-22; "More chapters are on the way." before); [checkpoint.done] → the map with the crown ticked. Reload → still
   ticked (version 1 saved).
5. Signed out, the landing page's path walk → Expect chapter 17 with its checkpoint as a built stop, no locked stop, and the card ticked ("Chapter 17 · 4 of 4 done"); the seventeen cards before chapter 18 ticked;
   the FAQ said "Sixty lessons in seventeen chapters" ("Sixty-one lessons in eighteen chapters" since Lesson 61).
6. Phone (390 px): no sideways scroll.

### Learning path — Chapter 18, Lesson 61 "Four ways to get in" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 17's checkpoints passed, on `http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade and no Try it (no trade is taught; Lesson 63 holds the order).
Since 2026-12-22.

1. Open the map → Expect chapter 18 "Choosing your entry" (amber band) with Lesson 61 built and four locked "coming soon" titles after it ("Go early, or wait for proof", "From a way to an order", "Traps before you buy", "Checkpoint: choosing your entry"). [learn.card.start] Lesson 61 "Four ways to get in" → Expect screen 1 of 16, **Three ideas, one candle**: Solana's daily candles from 31 August to 18 September 2026
   with a dashed line "Top of the zone" at 107.37 and an arrow "Close 112.74"; the text says "up 10.9% on the day", "5.0% over the ceiling zone of Lessons 39 and 40", the three ideas "Buy now.", "Wait for it to
   come back.", "Skip it." and ends "What would make one of them a plan?".
2. **What you will learn** (four stops: Entry / trigger · Break / or return · Floor / or turn · Our / count; the four lines "What an entry trigger is, and why you write it first" to "What our count found when
   buying the return, not the break") → **An entry is one event** (a drawing: a dashed "zone top", a candle that closes over it, "close above: trigger met", a candle with only a wick over it, "wick only: not yet",
   "one event, written before"; _Entry trigger_ tappable; "From Lesson 28"; Berwyn in glasses: "Think of it as a starting gun ... It stops matching here: everyone hears one gun, but you write your own.").
3. **Which is a trigger?** (four options; pick the third, "A close above 52.00, the zone's top" → "Right." and the Why "an event you can check on a chart, written before"; any other → "Not quite." and **Try again**)
   → **Way 1: buy the break** (the Solana chart to 18 September with arrows "Zone bottom 105.78" and "Close 112.74"; _Breakout_ tappable; "From Lesson 39", "5.0% over", "Zoe puts the stop just under the zone's bottom", "105.50", "7.24 under her entry", "more than a usual day's swing, 4.2 (Lesson 24)").
4. **Way 2: buy the return** (the chart to 20 September, arrows "Close 112.74" and "Low 107.42"; _Retest_ tappable; "The trigger is the price back near 107.37", "Zoe's order would be a limit buy at 107.50, just above it", "Lesson 63 shows
   how to place it") → **Math: a closer stop** (the same chart; Pulin in glasses; 4 steps: 107.50 − 105.50 = 2.00; 112.74 − 105.50 = 7.24; 14.00 ÷ 2.00 = 7;
   14.00 ÷ 7.24 ≈ 1.93; ends "**7 coins** at the return entry and **1.93 coins** at the break entry, before fees. The 7 coins cost 752.50 ... an ordinary day can reach it"; "Lesson 24 calls it too tight").
5. **Which stop goes with it?** (four options; pick the first, "Just under 40.00, past the zone's far edge" → "Right." and the Why "From Lesson 40", "(Lesson 39's break plan put the stop back inside the zone: a nearer
   choice, for a different plan.)", "(Lesson 38)"; any other → "Not quite.") → **Way 3: buy the floor** (Bitcoin from 8 July to 2 August 2025, arrows "Filled 116,000.00" on 15 July, "Target 119,500.00" on 16 July
   and "Stop 114,500.00" on 1 August; "116,100.10", "115,735.50", "a limit buy at 116,000.00 (100.10 under it)", "A second order at the same price filled on 30 July and was stopped out on 1 August").
6. **Way 4: buy the turn** (Bitcoin from 14 November to 3 December 2026, arrows "Hammer", "Close 61,273.70" and "Stop hit, low 50,848.00"; _Hammer_ tappable; Berwyn worried; "6,273.70 under that close, 10.2%",
   "Hindsight (Lesson 15) shows a stop can fill worse (Lesson 21)") → **Match: way to trigger** (four ways to four events; a wrong pairing → "Not quite." and **Try again**).
7. **We counted** (two bars, "+1.1" for "buy the return, no fill = 0" and "+1.8" for "buy at the close"; captions "10-day return a confirmed break, in %", "before fees; our recipe", "overlapping days", "three coins, Bybit spot"; the text says "167
   pushes above a 20-day high (a wick counts)", "124 closed above it", "filled in 106; 18 never did", "+1.1% a confirmed break", "17 rose in 10 days", "Before fees; not a rule.") → **Pick three: a way to get in sets** (six tiles; the right three are "What
   you wait for", "Where the stop sits" and "How many coins the stop lets you hold"; "Which coin to pick" → "Not quite.").
8. **Your call: just buy it** (three options; pick the second, "Write which way she is using, and its trigger, before she clicks" → "Right." and the Why "Writing the way and the trigger first turns a mood into a
   rule (Lesson 28)"; any other → "Not quite.") → the summary ("One trigger, written first", four lines; "Next up: Lesson 62, “Go early, or wait for proof”.") and the close with four "You can now" lines and the note
   sheet. No "Try it" screen.
9. Phone (390 px): no sideways scroll; the three charts keep their arrows apart; the three new pictures sit inside the picture box with every caption inside its frame.
10. Chart offline (or the history request failing) → each chart shows its drawn picture instead (a break and a retest, a floor and a ceiling, a hammer).
11. Finish the lesson, then pass chapter 17's checkpoint on a fresh account → "the next chapter is open." and chapter 18 opens on the map.
12. Signed out, the landing page's path walk → Expect "Chapter 18 · 1 of 5 done" (one built stop, four locked; not ticked; "2 of 5 done" since Lesson 62); the FAQ says "Sixty-one lessons in eighteen chapters" ("Sixty-two" since Lesson 62) and ends its list with "four ways to
    get in: the break, the return, the floor and the turn".

### Learning path — Chapter 18, Lesson 62 "Go early, or wait for proof" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 17's checkpoints passed and Lesson 61 done, on `http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade and no Try it (a **practice tour is
pending**: `scale-in-two-buys`, buy a little twice on Spot and read Avg cost in Assets). Since 2026-12-22.

1. Open the map → Expect chapter 18 "Choosing your entry" (amber band) with Lessons 61 and 62 built and three locked "coming soon" titles after them ("From a way to an order", "Traps before you buy", "Checkpoint:
   choosing your entry"). [learn.card.start] Lesson 62 "Go early, or wait for proof" → Expect screen 1 of 18, **Two friends, one break**: Bitcoin's daily candles from 10 February to 4 March 2026 with a dashed line
   "Zone top 70,973.40" and arrows "70,973.40", "70,000.90" and "Close 72,668.20"; the text says "six daily highs", "no day closed above it", "2.4% over the top", "Lena bought the moment price crossed the zone.
   Zoe waited for the close." and ends "Who was smarter?".
2. **What you will learn** (four stops: Early / entry · Stop / and size · Our / count · Two / pieces; the four lines "What going early costs, and what waiting for proof costs" to "How buying in two pieces works,
   and its average cost") → **Boarding before the gate** (a drawing: a dashed "level", a candle still forming with a dashed top, an arrow "early: before the close" and one "proof: after the close", "a candle is
   final at its close"; _Early entry_ tappable; "On Spot there is no stop buy (Lesson 21)", "click Market"; Berwyn in glasses: "Think of it as boarding before the gate opens ... It stops matching here: a gate
   announcement is a fact, and a price break can be taken back.").
3. **Early, but not proven** (SunCoin, made up: a buy at 50.40, the day closes at 49.00) → "An early buy whose trigger never came" → "Right." → **The other side** (Bitcoin to 6 March, a dashed line "Stop 69,900.00", arrows "Close 70,879.20" and "Low 67,744.90" (the 4 March close is no longer labelled here: it overlapped); Berwyn worried; "Back to Lena and Zoe. Bitcoin’s 4 March close is Lesson 32's confirmation of a turn",
   "94.20 under the zone's top: a false breakout (Lesson 39)", "Lena lost 1,075.00 a coin (1.5%), Zoe 2,768.20 (3.8%)", "a real stop fills lower (Lesson 21)", "Lena's stop may have fired on 4 March").
4. **Math: how many coins** (the same chart; Pulin in glasses; 4 steps: 70,975.00 − 69,900.00 = 1,075.00; 72,668.20 − 69,900.00 = 2,768.20; 100.00 ÷ 1,075.00 ≈ 0.093; 100.00 ÷ 2,768.20 ≈ 0.036; ends "**0.093
   BTC** and Zoe **0.036 BTC**, before fees. The closer stop buys more coins, and an ordinary day reaches it sooner. 0.093 BTC costs about 6,600 USDT ...") → **Who can hold more?** (three options; pick the second, "The buyer at 50.00: 5 coins against 2" → "Right." and the Why "10.00 ÷
   2.00 = 5 coins ... 10.00 ÷ 5.00 = 2 coins"; any other → "Not quite.").
5. **Waiting for the close** (Solana from 31 August to 27 September 2026, a dashed line "Zone top 107.37", arrows "Close 112.74" and "121.99"; "Now the other ending, on Solana", "From Lesson 32, a close counts and a wick does not", "paid 5.37 less a
   coin", "up 13.6% for the early buyer, 8.2% for the waiting one", "hindsight (Lesson 15)") → **Math: the price of waiting** (3 steps: 112.74 − 107.37 = 5.37; 5.37 ÷ 107.37 ≈ 0.05; 0.05 × 100 = 5.0; ends "Waiting
   for the close cost about **5.0%** of the early price, before fees") →
   **What does waiting cost?** (four options; pick the third, "A higher price for each coin" → "Right." and the Why "5.37 more a coin, 5.0%", "the same 0.1% each way"; any other → "Not quite." and **Try again**)
6. **We counted** (two bars, "+1.5" for "buy at the level, best case" and "+1.4" for "wait for the close above"; captions "average 10-day return a push, in %", "before fees; our recipe", "overlapping days, 167
   pushes", "three coins, Bybit spot"; the text says "167 pushes above a 20-day high (a wick counts)", "that day or within 3 days, no trade as zero", "The 0.1-point gap is smaller than the noise", "not a rule"; the 43 and the 39 sit in the next Why) → **Pick three:
   waiting for proof** (six tiles; the right three are "It raises your entry price", "It can put your stop farther away" and "It can miss the first part of the move"; "It removes every false break" →
   "Not quite.").
7. **Two pieces** (a drawing: two rows of three coins, "first piece, early" and "second piece, after the close", a line "average cost" between them and a dashed line "one stop price under both"; _Scale-in_
   tappable; "Assets then shows one Avg cost", "A buy's Exits cover that buy (Lesson 22)") → **Math: two pieces, one average** (the same drawing; Berwyn in glasses; 6 steps: 10 ×
   100.00 = 1,000.00; 10 × 104.00 = 1,040.00; 1,000.00 + 1,040.00 = 2,040.00; 2,040.00 ÷ 20 = 102.00; 102.00 − 96.00 = 6.00; 6.00 × 20 = 120.00; "The second price is not known yet, so you size the whole for the highest one you accept: here 104.00"; ends "One average cost of **102.00**, and one stop price at
   96.00 puts **120.00** at risk across all 20 coins"). No "Try it" button on it.
8. **Order: a two-piece plan** (drag and drop, five steps shuffled: "Write the stop, the early price, the highest second price you accept and the whole size" first, then "Buy the first piece at the early trigger, with the
   stop", "Wait for a close above the level", "Buy the second piece, with the same stop price", "Check Assets: one Avg cost, both stops at one price"; a wrong order → "Not quite." and **Try again**).
9. **Your call: it fell back** (three options; pick the first, "Keep the stop, add nothing, and wait for a close above 100.00" → "Right." and the Why "The second half was for proof, and the proof has not come",
   "76 of 167 pushes (39 of the 43 that never closed above, 37 of the 124 that did)"; any other → "Not quite.") → the summary ("Early or proof: both cost something", four lines; "Next up: Lesson 63, “From a way to an order”.") and the close with four "You can now" lines and
   the note sheet. No "Try it" screen.
10. Phone (390 px): no sideways scroll; the three charts keep their arrows apart; the four new pictures sit inside the picture box with every caption inside its frame.
11. Chart offline (or the history request failing) → each chart shows its drawn picture instead (a drawn chart for the two Bitcoin scenes, a floor and a ceiling for Solana).
12. Signed out, the landing page's path walk → Expect "Chapter 18 · 2 of 5 done" (two built stops, three locked; not ticked); the FAQ says "Sixty-two lessons in eighteen chapters" and ends its list with "what
    going early and waiting for proof each cost, and how a two-piece entry shares one average cost".

### Learning path — Chapter 18, Lesson 63 "From a way to an order" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 17's checkpoints passed and Lessons 61 and 62 done, on `http://localhost:5173/dashboard/spot/BTC/USDT`. One practice card (`practice-buy`, optional) and no Try
it screen; a **practice tour is pending**: `practice-limit-at-level` (a limit buy just over a level, then see it waiting). Since 2026-12-22.

1. Open the map → Expect chapter 18 "Choosing your entry" (amber band) with Lessons 61 to 63 built and two locked "coming soon" titles after them ("Traps before you buy", "Checkpoint: choosing your entry"; one, the checkpoint, since Lesson 64).
   [learn.card.start] Lesson 63 "From a way to an order" → Expect screen 1 of 15, **Five cents short**: Solana's daily candles from 31 August to 20 September 2026 with a dashed line "Zoe's limit" at 107.37 and arrows
   "Close 112.74" and "Low 107.42"; the text says "places a limit buy at 107.37, the zone's top, and leaves it", "The day's low is 107.42", "the gap, 0.05, is too thin to see on this chart", "The retest came, as she planned. So why did she
   miss it?".
2. **What you will learn** (four stops: Pick the / order · Inside / the band · Cancel / rule · Write / it down; the four lines "Which order each way of getting in uses here" to "What to write down before you click")
   → **One order for each way** (a drawing: "break, turn" to "market buy, after the close", "return, floor" to "limit buy, waits below the price", a faint "early break" to "stop buy, Perpetual only"; _Market order_ and
   _Limit order_ tappable; "Spot has a Market tab and a Limit tab, and no Stop tab", "A stop buy starts when the price touches your level", "(Lesson 21)").
3. **Match: plan to order** (four plans on the left: "Buy right after a close above 52.00", "Buy if the price comes back to 52.00", "Buy if it rises to 56.00, on Perpetual", "Sell if the buy falls to 49.50"; the
   meanings "Market buy", "Limit buy at 52.00", "Stop buy", "A Stop loss, in the Exits section of a buy" are shuffled; all four right → "Right." and the Why "A close is a fact, so you act after it with a market buy"; any wrong → "Not quite."
   and **Try again**).
4. **A limit can miss** (a drawing: a magnified strip "107.30 to 107.60", a solid line "107.50 fills", a down candle with its "low", a dashed line "107.37 no fill", a bracket "gap 0.05, no fill", "gap enlarged to show
   it"; "From Lesson 38, a level is a band", "A limit at 107.50, just above the zone's top, would have", "a real exchange may not fill an order the price only touches").
5. **It kept waiting** (Solana to 12 October, arrows "High 124.96", "Order fills" and "Stop fires"; Berwyn worried; "By 27 September a fill at 107.37 would have been up about 13.6% on paper (hindsight, Lesson 15)", "fell through 107.37 on 8 October, and the order filled", "a loss of about 1.87 a coin, 1.7%, before fees, and a
   stop can fill lower (Lesson 21)", "it waits until you cancel it (Lesson 13)", "Fills and stops are daily-candle readings.") → **The order did not fill** (four options; pick the second, "Leave it waiting: the plan said
   this price or no coin" → "Right." and the Why "the order simply waits (Lesson 13)"; any other → "Not quite.").
6. **Put the stop in the same step** (the three-part plan picture of Lesson 22; "A spot buy has an Exits section with a Stop loss field (Lesson 21)", "Zoe's is 105.50"; Pulin in glasses: "Think of it as a seat belt,
   buckled before you move ... may fill a little lower.") → **Cancel if it fails** (a drawing: five day boxes, "cancel after 5 days", a dashed line "cancel if price trades up to 118.25", "10% over the limit,
   unfilled", a solid line "limit buy 107.50, waiting", "our examples, not a rule"; "Zoe's Solana order filled 18 days late"; the text ends "Both numbers are our examples.").
7. **Order: write the entry note** (drag and drop, five lines shuffled: "The way and its trigger", "The order and its price", "The stop and its distance", "The size, from the stop", "The cancel line, once the order is sized"; a wrong order
   → "Not quite." and **Try again**; right → the Why ends "Zoe's note: the return; limit buy 107.50, 0.13 over the zone's top; stop 105.50, 2.00 away (tight, as Lesson 61 said); 7 coins, losing 14.00 at the stop; cancel after 5 days or at 118.25") → **Pick three: write down before you click** (six tiles; the right three are "The way and its trigger", "The stop" and
   "The size, from the stop"; "Today's news" → "Not quite.").
8. **Your call: it ran away** (three options; pick the third, "Follow the note: take the order down, and accept the miss" → "Right." and the Why "the line (57.20) has been passed"; "Move the limit up to 60.00 so it
   fills" or "Buy at market now, before it runs further" → "Not quite.") → **Try it: a market buy** (Pulin pointing; "It has no stop step, and no cancel: those lines stay in your note for your next real order."; the "Try it on the chart" button starts the
   $100 Bitcoin Spot buy, then the Assets look) → the summary ("From a way to an order", four lines; "Next up: Lesson 64, “Traps before you buy”.") and the close with five "You can now" lines and the note sheet.
9. Phone (390 px): no sideways scroll; the two charts keep their arrows apart; the four new pictures sit inside the picture box with every caption inside its frame.
10. Chart offline (or the history request failing) → each chart shows its drawn picture instead (a break and a return for the first Solana scene, a floor and a ceiling for the second).
11. Signed out, the landing page's path walk → Expect "Chapter 18 · 3 of 5 done" (three built stops, two locked; not ticked; "4 of 5 done" since Lesson 64); the FAQ says "Sixty-three lessons in eighteen chapters" ("Sixty-four" since Lesson 64) and ends its list with "which
    order carries each way in, why a limit set at the exact level can miss, and when to cancel an order that is still waiting".

### Learning path — Chapter 18, Lesson 64 "Traps before you buy" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 17's checkpoints passed and Lessons 61 to 63 done, on `http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade and no Try it screen: the practice tour
it wants (`read-candle-clocks`: pick 1h, then 1d, hover the newest candle) is **pending**, so the close's note stands in. Since 2026-12-22.

1. Open the map → Expect chapter 18 "Choosing your entry" (amber band) with Lessons 61 to 64 built and one locked "coming soon" title after them ("Checkpoint: choosing your entry").
   [learn.card.start] Lesson 64 "Traps before you buy" → Expect screen 1 of 18, **The same jump, twice**: two Solana daily charts side by side, captioned "Solana, to 7 Mar" and "Solana, to 29 Aug", each stopped on its
   jump (the left on 25 February with the arrow "88.06", the right on 19 August with "85.39"); the text says "rose 11.5% in one day and closed at 88.06", "rose 10.8% and closed at 85.39", "Would you buy at the
   close of both days?".
2. **What you will learn** (four stops: Chasing / a jump · Small / clocks · Bigger / clock · Check / the map; the four lines "What chasing is, and what our count says about a big jump" to "How to check a break against
   a level on the bigger clock") → **Chasing** (Solana from 6 February to 7 March 2026 with arrows "88.06", "77.09" and "83.22"; _Chasing_ tappable; "From Lesson 13", "A break you wrote down first (Lesson 61) is a plan, not a chase", "greed says you will miss out (Lesson 18)", "closed at 85.89 and 81.85, then touched 77.09 on 28 February, 12.5% under the 88.06 close", "On 7 March it closed at 83.22, 5.5% under", "That is hindsight (Lesson 15)").
3. **The other ending** (Solana from 2 to 29 August 2026, arrows "85.39" and "105.60"; "Ten days later, on 29 August, it closed at 105.60, which is 23.7% higher", "We name no cause for either move") → **What can you
   say?** (four options; pick the third, "Nothing you can count on: the same size ended both ways" → "Right." and the Why "One pair of examples is not a rule either way"; any other → "Not quite.").
4. **We counted: jumps** (a drawing: three amber bars "5% jump 47.4", "8% jump 44.0", "10% jump 44.9" under a dashed line "any day: 48.4", "higher 10 days later, in %", "our recipe; overlapping days", "three
   coins, Bybit spot"; "184 days that closed 8% or more over the day before", "81 (44.0%) were higher ten days later", "On any day it is 48.4%", "the gap is small enough to be luck", "on three coins", "Our recipe is the rule we tested, and days overlap: not a rule.").
5. **Waiting has a cost too** (the two Solana charts again, played on, each with a dashed line: "Limit 85.42" with the arrows "88.06" and "Filled" on the left, "Never filled" at 82.83 with "85.39" on the
   right; "A limit order waits for your price (Lesson 13)", "It filled on 143 of 184 jumps (77.7%); 66 of those closed above the limit ten days later (46.2%)", "Of the 41 that never dipped, 30 closed higher (73.2%)", "(Lesson 61)",
   "Waiting avoids the chase and misses some climbs.") → **Math: chase and wait in February** (Solana, February chart with "Chase 88.06", "Limit 85.42" and "83.22"; Berwyn in glasses; 4 steps: 83.22 − 88.06 =
   −4.84; −4.84 ÷ 88.06 ≈ −0.055; 83.22 − 85.42 = −2.20; −2.20 ÷ 85.42 ≈ −0.026; ends "the chaser was **5.5%** down and the buyer with a limit **2.6%** down, before fees", "the 28 February low of 77.09", "up 23.7%").
6. **Pick three: keeping your plan in charge** (six tiles; the right three are "Write the price you want before you look", "Let a limit order wait for that price" and "Size the coins from the stop"; "Buy because
   the candle is green" → "Not quite."; all three right → "Right." and the Why "each let something else pick your entry") → **Small clocks, more signals** (a drawing: three rows "hourly", "4-hour", "daily" with
   bars "75.4", "18.4", "2.9" and "flipped back 47.8%", "44.9%", "40.2%", "signals per 100 days of one coin", "three coins; one rule; our recipe", "daily sample is small"; "The time menu (Lesson 30) sets your clock", "(20 hours, about 3 days, 20 days)", "it signalled 75.4 times hourly", "A flip-back is a close back under within 3 candles, as in Lesson 39", "a tilt, not a law").
7. **Think of it as a map** (a drawing: a daily chart with a dashed amber "zone" and a dashed "swing low", "daily: levels and swings", a boxed hourly window with an arrow "entry here" and "hourly: place the entry";
   _Top-down_ tappable; Pulin in glasses: "Think of it as a map before a street view ... a map cannot tell you if the road is closed today.") → **Match: clock to job** (four on the left: "The bigger clock", "The
   smaller clock", "The stop", "The size"; the meanings "Where the levels and swings are", "The entry price", "The price that proves you wrong", "Loss accepted ÷ stop distance" are shuffled; all four right →
   "Right." and the Why "Each part has one job"; any wrong → "Not quite." and **Try again**).
8. **We counted: the bigger clock** (a drawing: two bars "39.7" over "already over / daily 20-day high" and "48.3" over "more than 3% / under it", "hourly breaks that flipped back, in %", "flip-back test; our
   recipe", "a tilt, not a filter"; "3,092 hourly breaks on three coins", "fewer flipped back: 39.7% (131 of 330)", "48.3% (1,109 of 2,296)", "held on Bitcoin and Solana, not on LINK, and not in every year", "The daily
   50-day line (Lesson 49) ... made no difference: 48.1% and 47.2%", "A map, not a filter: it shows where to look.") → **Math: a small clock's close stop** (the map drawing; Pulin in glasses; 4 steps: 104.00 − 100.00 = 4.00; 104.00 −
   103.00 = 1.00; 20.00 ÷ 4.00 = 5; 20.00 ÷ 1.00 = 20; ends "**5 coins** on the daily stop and **20 coins** on the hourly one", "Fees (0.1% each way) ... about 4.14 on 20 coins against 1.02 on 5, buying at 104.00 and selling at the stop", "20 coins cost 2,080.00").
9. **Order: a top-down read** (drag and drop, five lines shuffled: "Open the daily chart and mark the zone and the last swing low", "Find the nearest level above and the nearest below", "Zoom in only to place the
   entry", "Write the trigger and the stop, then size the coins from it", "Act only when the trigger shows"; a wrong order → "Not quite." and **Try again**; right → "Right." and the Why "The click waits for the
   trigger you wrote (Lesson 61)").
10. **Your call: a "perfect" five-minute break** (three options; pick the second, "Open the daily chart: find the ceiling and the stop" → "Right." and the Why "breaks gave a signal about 26 times as often
    as on the daily"; "Buy at once, because it has just broken out of its range" or "Skip the daily chart, because it is too slow to matter here" → "Not quite.") → the summary ("Traps before you buy", four lines; "Next up: the checkpoint, “Checkpoint: choosing your
    entry”.") and the close with five "You can now" lines and the note sheet ("Pick any coin and open its 1d chart, then its 1h chart (the time menu, Lesson 30). Write one thing the daily chart shows that the hourly chart does not.").
11. Phone (390 px): no sideways scroll; the two side-by-side charts keep their captions and arrows apart; the five new pictures sit inside the picture box with every caption inside its frame.
12. Chart offline (or the history request failing) → each chart shows its drawn picture instead (two small charts side by side for the paired scenes, a page of candles for the single ones).
13. Signed out, the landing page's path walk → Expect "Chapter 18 · 4 of 5 done" (four built stops, one locked; not ticked); the FAQ says "Sixty-four lessons in eighteen chapters" and ends its list with "and what
    chasing a big jump does and does not give you, and why a small clock shows more break signals, and why you read the bigger clock first". (Since Lesson 65 the FAQ says "Sixty-five lessons in nineteen chapters" and adds "and why a stop needs room past its level".)

### Learning path — Chapter 18's checkpoint "Checkpoint: choosing your entry" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 17's checkpoints passed and Lessons 61 to 64 done, on
`http://localhost:5173`. Since 2026-12-22.

1. Open the map → Expect the crown **Checkpoint: choosing your entry** after Lesson 64 in chapter 18, open to test out; no "coming soon" title in chapter 18.
2. Open the crown → Expect 10 questions, "1 / 10", four options each, each explained once answered, no second try, and no chart.
3. Answer three wrong, seven right → "Not yet", "7 of 10 right", a **Review Lesson N →** button for each lesson missed (Lessons 61 to 64). [checkpoint.retry] starts again.
4. Answer two wrong, eight right → "Checkpoint passed · 8 of 10 right", with "and the next chapter is open." (chapter 19 since Lesson 65; before it, "More chapters are on the way."); [checkpoint.done] → the map with the crown ticked. Reload → still
   ticked (version 1 saved).
5. Signed out, the landing page's path walk → Expect chapter 18 with its checkpoint as a built stop, no locked stop, and the card ticked ("Chapter 18 · 5 of 5 done"); the eighteen cards of chapters 1 to 18 ticked, the nineteenth (chapter 19, since Lesson 65) not.
6. Phone (390 px): no sideways scroll.

### Learning path — Chapter 19, Lesson 65 "Room behind the stop" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 18's checkpoints passed, on `http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade and no Try it screen: the practice tour it wants
(`practice-stop-with-room`: a spot buy, open Exits, write a stop under a level) is **pending**, so the close's note stands in. Since 2026-12-22.

1. Open the map → Expect chapter 19 "Choosing your exit" (purple band) with Lessons 65 to 67 built and one locked "coming soon" title after them ("Checkpoint: choosing your exit").
   [learn.card.start] Lesson 65 "Room behind the stop" → Expect screen 1 of 16, **Stopped by a wick**: Solana's daily candles from 24 June to 11 July 2025, stopped on 11 July, with dashed lines "Old high, 30 June" (159.96) and "Zoe’s stop" (159.80) and the arrows "Buy 164.33" and "Low 159.55"; the text says "Zoe, from Lesson 16", "a loss of 2.8%" and "A little room was not enough. How much is?".
2. **What you will learn** (four stops: Stop / room · Level / plus room · Hit / by wicks · Our / count; the four lines "Why a stop exactly at the level gets reached so often" to "What our count of 125 breaks found") → **Room past the level** (a drawing: a solid line "level", a dashed amber line "stop" under it, a bracket "room" between them and two candles that dip under the level and stop short of the stop; "an ordinary wick reaches the level" / "and stops short of the stop"; _Stop buffer_ tappable, "From Lesson 32", "(Lesson 24)"; Berwyn in glasses: "Think of it as hanging a picture a hand’s width past a door’s swing ... a door swings the same each time, a price does not.").
3. **Which stop fits?** (SunCoin, four options; pick the second, "49.00, one average range under the high" → "Right." and the Why "One average range under 52.00 is 49.00 (52.00 − 3.00)"; any other → "Not quite.") → **The same wick, with room** (Solana to 24 July, played on, with dashed lines "Old high" and "One range under" and the arrows "Low 159.55", "157.24" and "195.70"; "0.41 under the old high, 0.26%", "a stop one average range under, at 152.26, was never reached", "19.1% over her buy", "hindsight, Lesson 15").
4. **Math: room and coins** (the same chart; 6 steps: 107.79 ÷ 14 ≈ 7.70; 159.96 − 7.70 = 152.26; 164.33 − 152.26 = 12.07; 20.00 ÷ 12.07 ≈ 1.66; 164.33 − 159.96 = 4.37; 20.00 ÷ 4.37 ≈ 4.58; ends "**1.66 coins** with the room and **4.58 coins** on the high: about a third as many", "Before fees and any fill below the stop").
5. **A second Solana break** (Solana from 28 July, stopped on 13 August with the arrow "Buy 201.52" and three dashed lines "Stop at the high" 195.28, "One range under" 184.84, "Two ranges under" 174.39; "The average range then was about 10.44", "Which stop is still standing on 23 August?") → **Which stop is still standing?** (the same chart, still stopped; four options; pick the third, "The one two ranges under, 174.39" → "Right.", the chart plays on to 27 August with the arrows "Low 186.54", "Low 183.32" and "Close 204.15", and the Why "175.70, above 174.39", "0.74 coins, against 3.21 on the high", "No room is safe"; any other → "Not quite.").
6. **We counted: stop room** (a drawing: four amber bars "74%" at the level, "61%" 0.5 range under, "44%" 1 range under, "26%" 2 ranges under, with the counts 93, 76, 55, 32, "touched within 10 days, of 125", "daily lows; fills at the stop price", "our recipe; overlapping days", "any day, 1.7% under: 86%"; "125 breaks on Bitcoin, Solana and LINK", "+2.2%, +1.8%, +2.0%, +1.5%, all close", "Our recipe, not a rule") → **What can you say?** (four options; pick the first, "Room changes how often you are stopped and how many coins you hold, not clearly the average" → "Right." and the Why "within about one point of each other", "36 (39%) ended day 10 with the price above the buy"; any other → "Not quite.").
7. **Where the room comes from** (no picture; "add the last 14 daily ranges and divide by 14", "Lesson 60’s ATR measures much the same, but it is not in this app", "Tap or hover a candle to read its high and low", "Lesson 61’s return entry had a stop under half a usual day, too tight") → **Pick three: what room can do** (six tiles; the right three are "Let an ordinary wick pass", "Cost a smaller size for the same loss" and "Follow the coin’s usual swing"; "Make sure a stop is never hit" → "Not quite."; all three right → "Right." and the Why "It cannot make a stop safe").
8. **Order: set the stop** (drag and drop, five lines shuffled: "Find the level your idea depends on", "Set the stop one average range under it, as in Lesson 24", "Work out the distance from your buy price to the stop", "Divide the loss you accept by that distance", "Send the buy with that stop in its Exits"; a wrong order → "Not quite." and **Try again**; right → "Right." and the Why "On Spot the stop then locks those coins").
9. **Your call** (SunCoin: buy 82.00, old high 80.00, average range 4.00, loss accepted 18.00, "a friend says: Put the stop on 80.00 to keep the loss tiny"; four options; pick the third, "Stop at 76.00 and buy 3 coins" → "Right." and the Why "18.00 ÷ 6.00 = 3 coins", "One range is this lesson’s example, not a proven best"; any other → "Not quite.") → the summary ("Room behind the stop", four lines; "Next up: Lesson 66, “Four ways out”.") and the close with five "You can now" lines and the note sheet ("Pick a coin you follow and open its 1d chart. Write its last 14 daily ranges added and divided by 14, then one stop under a recent high with that room.").
10. Phone (390 px): no sideways scroll; the three new pictures sit inside the picture box with every caption inside its frame; the three stop lines on the August chart keep their labels apart.
11. Chart offline (or the history request failing) → each chart shows the drawn picture "stopRoom" instead (a level, the room and the stop).
12. Signed out, the landing page's path walk → Expect "Chapter 19 · 3 of 4 done" (three built stops, one locked; not ticked); the FAQ says "Sixty-six lessons in nineteen chapters" and ends its list with "and why a stop needs room past its level, and the four ways out of a trade and who sells for each".

### Learning path — Chapter 19, Lesson 66 "Four ways out" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 18's checkpoints passed, Lesson 65 finished or not (Lesson 66 opens either way), on `http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade and no Try it screen: the practice tour it wants
(`practice-exit-pair`: a spot buy, then take profit and stop loss from the Assets row) is **pending**, so the close's note stands in. Since 2026-12-22.

1. Open the map → Expect chapter 19 with Lessons 65 to 67 built and one locked title. [learn.card.start] Lesson 66 "Four ways out" → Expect screen 1 of 18, **Two exits, one break**: Bitcoin's daily candles from 15 April to 4 May 2025, stopped on 4 May, with a dashed line "Old high 95,781.74" and the arrows "Close 96,477.30" (1 May, above) and "Close 94,273.20" (4 May, below); the text names Lena's plan (sell on a close back under the old high), Zoe's stop at 92,618.21 and target at 104,195.48, and asks "Who made the better exit?".
2. **What you will learn** (four stops: Exit / trigger · Stop or / target · A sign / or clock · Our / count; the four lines "What an exit trigger is, and why you write it first" to "What our count found when comparing four ways out") → **An exit is one event** (a drawing: "Buy" with four rows "Target: price rises", "Stop: price falls", "Sign: a close under", "Clock: day 10", the first two "the exchange sells", the last two "you sell by hand"; the term "exit trigger" underlined; Berwyn's analogy "Think of it as a fire exit marked before the party starts", the one analogy). Tap the term → a peek "The one event your plan waits for before selling…".
3. **Which is an exit trigger?** (SunCoin, four options; pick the third, "A close back under 36.00" → "Right." and the Why "A trigger is an event you can check on a chart, written before"; any other → "Not quite.") → **A stop and a target** (a drawing: "Take-profit sell above" or "Stop-loss sell below", "your coins locked, one lock", "one fires, the other is cancelled"; no prices) → **A sign, by hand** (the Bitcoin chart frozen on 4 May again; "No order waits for a close", "cancel any waiting stop and target, which lock the coins (Lesson 22), and sell by hand").
4. **A clock** (the four-ways drawing; the term "time stop" underlined; "if nothing has sold your coins by day 10, you sell on day 10, win or lose", "after cancelling any waiting exits", "A clock sets when you leave, not what you can lose on the way") → **Match: way and seller** (four boxes: "A stop", "A target", "A sign: a close back under 36.00", "A clock: day 10" to the meanings "The exchange sells when the price falls to it", "The exchange sells when the price rises to it", "You sell by hand after that close", "You sell by hand on day 10"; a wrong match → "Not quite." and **Try again**; right → "Right." and the Why "A stop set at 36.00 would not do the sign’s job").
5. **Math: three exits, one trade** (Solana, 29 December 2025 to 28 January 2026, dashed lines "High of 6 Jan 143.46" and "4% stop 139.70" and the arrows "Close 145.52", "Sign 142.42", "Stop touched", "Day 10: 127.43"; 6 steps: 142.42 − 145.52 = −3.10; 139.70 − 145.52 = −5.82; 127.43 − 145.52 = −18.09; −3.10 ÷ 145.52 = −0.021; −5.82 ÷ 145.52 = −0.040; −18.09 ÷ 145.52 = −0.124; ends "**−2.1%** (15 January)", "**−4.0%** (touched 18 January)", "**−12.4%** (23 January)", "Before fees").
6. **The other side** (Bitcoin to 15 May, played on, with dashed lines "Old high", "Stop 92,618.21", "Target 104,195.48" and the arrows "Buy 96,477.30", "Sign: sold 94,273.20", "Target touched": "−2.28%", "+8.0%", "hindsight (Lesson 15)") → **We counted: four ways out** (a drawing: four amber bars "+0.65" stop and target, "+0.34" with the sign, "+1.29" stop only, "+1.72" clock only, each with "worst" under it: −4.0, −4.0, −4.0, −33.5, and the captions "before fees; daily lows and highs", "stops fill at their price", "our recipe; overlapping days"; "172 breaks", "125", "+0.6% a trade", "one trade lost 33.5%", "Such gaps could be luck", "15 closed higher by day 10", "Our recipe, not a rule").
7. **What can you say?** (four options; pick the first, "No way was clearly ahead; they differed in the worst case and how often a trade ended up" → "Right." and the Why "The averages ran from +0.3% to +1.7% a trade"; any other → "Not quite.") → **Other signs people use** (no picture; "a bearish candle pattern (Lesson 35)", "Momentum and MACD; RSI is not in the app", "Selling a part is Lesson 54").
8. **Pick three: the exit note** (six tiles; the right three are "The stop price, and why it is there", "The target, sign or clock you will use", "Who sells: an order, or you"; the wrong "How you will feel when it falls", "What a friend thinks", "Tomorrow’s news") → **Order: write the exit note** (drag and drop, five lines shuffled: "Write the stop: the price that proves you wrong", "Choose how a win ends…", "Say who sells each exit, and when you look", "Place the buy with its stop and target; the sign and clock stay on paper", "Then wait, and act only when a written trigger shows"; a wrong order → "Not quite." and **Try again**).
9. **Your call** (SunCoin: bought 25.20 over the old high 24.00, note "sell on a close back under 24.00", stop 21.50, today 23.60, a friend says "Give it one more day"; four options; pick the second, "Sell now, as her note says" → "Right." and the Why "the stop locks her coins, so she cancels it first (Lesson 22), then sells"; any other → "Not quite.") → the summary ("Write the way out first", four points, ends "Next up: Lesson 67, “Moving the stop up”.") and the close (five can-dos; the note "Write the exit trigger of your last trade before you look at how it ended.").
10. Phone (390 px): no sideways scroll; the four new pictures sit inside the picture box with every caption inside its frame; the two dashed lines on the Solana chart keep their labels apart.
11. Chart offline (or the history request failing) → each chart shows the drawn picture "exitFour" instead (one buy, four ways out).
12. Signed out, the landing page's path walk → Expect "Chapter 19 · 3 of 4 done" (three built stops, one locked; not ticked); the FAQ says "Sixty-six lessons in nineteen chapters".

### Learning path — Chapter 19, Lesson 67 "Moving the stop up" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 18's checkpoints passed (Lesson 67 opens whether or not Lessons 65 and 66 are finished), on `http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade and no Try it screen: the practice tour it wants
(`practice-raise-stop`: a spot buy, place TP/SL from Assets, cancel both, place a higher stop) is **pending**, so the close's note stands in. Since 2026-12-22.

1. Open the map → Expect chapter 19 with Lessons 65 to 67 built and one locked title. [learn.card.start] Lesson 67 "Moving the stop up" → Expect screen 1 of 19, **Up 12.5%, now what?**: Bitcoin's daily candles from 28 June to 14 July 2025, with a dashed line "Stop 105,205.54" and the arrows "Buy 109,589.10" (3 July, below) and "High 123,260.20" (14 July, above); the text says "a stop 4% under it, at 105,205.54", "12.5% over her buy" and ends "Sell now, hold, or move the stop?".
2. **What you will learn** (four stops: Raise / the stop · Under / swing lows · Entry / price · Our / count; the four lines "What a trailing stop is, and why it only moves up" to "What our count found on five ways to exit") → **A ratchet for the stop** (a drawing: steps that only climb, an amber dot "stop" on the newest, "up only", a crossed-out arrow "never down", "one click at a time"; _Trailing stop_ tappable, "From Lesson 31"; Berwyn in glasses: "Think of it as a ratchet ... you turn this one by hand, and a fast fall can slip past it (Lesson 21).").
3. **Which way does it move?** (SunCoin, four options; pick the third, "Raise the stop to 104.00, less a buffer" → "Right." and the Why "A real stop sits under the low by a buffer, not on it (Lesson 65)"; any other → "Not quite.") → **Bitcoin, step by step** (Bitcoin to 2 August, dashed lines "First stop", "Stop, 10 Jul", "Stop, 24 Jul" and the arrows "Buy 109,589.10", "Raised 107,434.30", "Raised 115,735.50", "Raised 116,100.10", "Sold"; "fell through 116,100.10 and she sold there, a best case", "closing at 112,568.50").
4. **Math: gain and give-back** (the same chart; 4 steps: 116,100.10 − 109,589.10 = 6,511.00; 6,511.00 ÷ 109,589.10 ≈ 0.059; 123,260.20 − 116,100.10 = 7,160.10; 7,160.10 ÷ 123,260.20 ≈ 0.058; ends "about **5.9%** and sold **5.8%** under the day's high", "+2.7% on 2 August") → **The other ending** (LINK 9 July to 8 August beside Bitcoin, dashed lines "Plain stop" and "Raised stop" on each, the arrows "Buy 14.249", "Raised 17.156", "Sold", "Plain stop held"; "+20.4%", "+39.6%", "hindsight (Lesson 15)").
5. **What can you say?** (four options; pick the first, "A trailing stop can keep a gain, as on Bitcoin, and sell early, as on LINK" → "Right."; any other → "Not quite.") → **We counted: five ways** (a drawing: five amber bars +3.4 win 23%, +2.2 win 28%, +2.7 win 27%, +3.3 win 19%, +0.7 win 39%; "125 buys, three coins, 30 days", "daily lows; before fees"; the text says "The same 125 buys as Lesson 65", "No way was clearly ahead", "not a rule") → **Five runs** (five pairs of bars, all 125 and without the five biggest runs, 3.4 and 0.7 to 0.7 and 0.4; "any day, 5,525 buys: +1.1, +0.8, +1.0, +1.1, −0.1"; "The middle trade lost 4% in every way").
6. **What carried it?** (four options; pick the fourth, "A few big runs" → "Right."; any other → "Not quite.") → **A stop at your entry price** (two bars +13.6 plain and +13.2 moved to entry, "the middle buy +3.7 against 0.0"; "Lesson 26’s break-even", "53 of 125", "29 were stopped at the entry: 11 closed above the buy at day 30, 18 did not", "A plain stop was hit on 23 of the 29").
7. **Math: the cost of the entry stop** (a drawing: "buy 100.00", a band "fees", "stop 100.00", "−1.00 after both fees (5 coins)"; 6 steps: 500.00 × 0.001 = 0.50; 5 × 100.00 = 500.00; 500.00 − 500.00 = 0.00; 500.00 × 0.001 = 0.50; 0.50 + 0.50 = 1.00; 0.00 − 1.00 = −1.00; ends "about **1.00**", "Lesson 26") → **How you move it here** (two panels: On Spot "1 cancel the waiting sells", "2 place new exits in Assets"; On USDT Perpetual "1 drag the stop line", "2 confirm the change"; "by hand: no trailing order here"). Check on the real screens: on Spot a held-coin TP/SL is placed from the Assets row and cancelled in Orders; on a perpetual position the SL line drags and the position panel has Confirm.
8. **Order: a trailing routine** (drag and drop, five lines shuffled: "Write the first stop, and size the coins from it", "Wait for a new swing low above the stop", "Raise the stop to that low, less your buffer", "Repeat with each newer low, and never lower it", "When the stop sells you, write what happened in the journal"; a wrong order → "Not quite." and **Try again**) → **Pick three: what raising a stop can do** (six tiles; the right three are "Protect part of a gain", "Let you hold while price stays above it", "Sell you early in a run that goes on"; "Call the top", "Make a gain certain", "Remove the fees" → "Not quite.").
9. **Your call** (SunCoin: bought 100.00, stop 96.00, price 99.00, no new swing low, a friend says "Drop the stop to 90.00"; four options; pick the second, "Keep the stop at 96.00 and the plan" → "Right." and the Why "10.00 a coin ... 2.5 times as much"; any other → "Not quite.") → the summary ("Moving the stop up", four lines; "Next up: the checkpoint, “Checkpoint: choosing your exit”.") and the close (four can-dos; the note "Pick a coin that has risen. Write where each swing low sat, and where a raised stop would have sold you.").
10. Phone (390 px): no sideways scroll; the seven new pictures sit inside the picture box with every caption inside its frame; the two charts side by side on "The other ending" keep their labels apart.
11. Chart offline (or the history request failing) → each chart shows the drawn picture "ratchetStop" instead.
12. Signed out, the landing page's path walk → Expect "Chapter 19 · 3 of 4 done"; the FAQ says "Sixty-seven lessons in nineteen chapters" and ends its list with "and how a stop is raised under each new swing low, and what a stop at your entry price costs".

### Learning path — Chapter 19's checkpoint "Checkpoint: choosing your exit" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 18's checkpoints passed and Lessons 65 to 67 done, on
`http://localhost:5173`. Since 2026-12-22.

1. Open the map → Expect the crown **Checkpoint: choosing your exit** after Lesson 67 in chapter 19, open to test out; no "coming soon" title in chapter 19.
2. Open the crown → Expect 10 questions, "1 / 10", four options each, each explained once answered, no second try, and no chart.
3. Answer three wrong, seven right → "Not yet", "7 of 10 right", a **Review Lesson N →** button for each lesson missed (Lessons 65 to 67). [checkpoint.retry] starts again.
4. Answer two wrong, eight right → "Checkpoint passed · 8 of 10 right", with "and the next chapter is open." (chapter 20, since Lesson 68); [checkpoint.done] → the map with the crown ticked and chapter 20 open. Reload → still
   ticked (version 1 saved).
5. Signed out, the landing page's path walk → Expect chapter 19 with its checkpoint as a built stop, no locked stop, and the card ticked ("Chapter 19 · 4 of 4 done"); nineteen cards carry the tick check, chapter 20's (still to write) does not.
6. Phone (390 px): no sideways scroll.

### Learning path — Chapter 20, Lesson 68 "When price and the line disagree" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 19's checkpoints passed (chapter 20 opens on chapter 19's checkpoint), on `http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade and no Try it screen: the practice tour it wants
(`read-two-lows`: add MACD, find 25 June and 1 July 2026 on BTC 1d, read the MACD line at both lows) is **pending**, so the close's note stands in. Since 2026-12-22.

1. Open the map → Expect chapter 20 "When clues agree" with Lessons 68 to 70 built and two locked titles (Reading a whole chart, Checkpoint: when clues agree). [learn.card.start] Lesson 68 "When price and the line disagree" → Expect screen 1 of 20, **The line says tired**: Chainlink's daily candles from 6 to 29 July 2026 with the 14-day RSI under them, the arrows "8.758" (21 July) and "8.914" (27 July), both above; the text says "8.914", "1.8% over its high of 21 July", "63.9 on 21 July and only 52.6 on 27 July" and ends "Which friend reads it better?".
2. **What you will learn** (four stops: Price / vs line · Four / kinds · Pick the / pair · Not a / forecast; the four lines "What it means when price and a line move apart" to "What our count found, and why it is only a clue") → **Price and a line can disagree** (a drawing: a price line with two marked points over a line under it, "price", "the line", "higher high, lower line"; _divergence_ tappable; Berwyn in glasses: "Think of it as a runner still gaining ground ... a price owes nothing.").
3. **Which coin disagrees?** (three made-up coins in the options, four options; pick the second, "Coin B: price 50.00 then 52.00, line 66 then 58" → "Right." and the Why "In Coin B the price rose while the line fell"; any other → "Not quite.") → **Fix the pair before you look** (LINK again, the same two arrows and a green line joining the two highs; "latest swing high (Lesson 31)", "5 to 40 days apart", "this reads on 29 July").
4. **Math: how far apart** (4 steps: 8.914 − 8.758 = 0.156; 0.156 ÷ 8.758 ≈ 0.0178; 0.0178 × 100 ≈ 1.8%; 63.9 − 52.6 = 11.3; ends "rose **1.8%** while the RSI fell **11.3 points**", "Price is read at its high; the line, at the close") → **The mirror, with two endings** (Bitcoin 14 June to 20 July beside Solana 8 November to 10 December, RSI panes; arrows "58,112.00" and "57,802.20" on Bitcoin, "67.41", "64.87" and "51.99" on Solana, all below; "known 3 July", "until 20 November", "19.9% under 64.87", "Same signal on two coins", "Lesson 15").
5. **Which kind is this chart?** (Chainlink, stopped on 1 November, arrows "11.24" and "10.266"; four options; pick the first, "A regular bullish divergence" → "Right." and the chart plays on to 11 November with the Why "10.191, 10.5% under the 1 November close of 11.392"; any other → "Not quite.") → **Hidden: the dip hit the line harder** (Bitcoin 10 April to 10 May with the RSI, arrows "73,711.30" and "74,936.60" below; _hidden divergence_ tappable; "close 78,231.30", "up 4.5%", the rule "Regular: price makes a new extreme and the line does not follow. Hidden: the line goes further than price.", "Some books use other names; here we keep these four") → **Name this pair** (SunCoin, made up: lows 50.00 then 52.00, RSI 45 then
   38; pick "A hidden bullish divergence").
6. **Hidden, the other way** (Bitcoin 10 October to 20 November, arrows "81,977.30" and "81,195.70" above; "close 75,848.30", "14.5% under", "27 days", "Lesson 15") → **Match: the pair to its name** (the four kinds drawn without names above four boxes; match "Higher high, lower line" to "Regular bearish", "Lower low, higher line" to "Regular bullish", "Higher low, lower line" to "Hidden bullish", "Lower high, higher line" to "Hidden bearish"; a wrong match → "Not quite." and **Try again**).
7. **The same idea on the MACD line** (Bitcoin 31 July to 22 September with the MACD pane, arrows "81,463.20" and "82,280.10" above; "MACD line 4,073.11", "3,485.14", "Price up 1.0%", "close 79,829.20", "5.2% under that", "RSI is not in the app") → **The pair changes the answer** (the same days with the RSI pane and four arrows: "Close: RSI 82.0" below 27 August, "High: RSI 70.8" above 28 August, "High: RSI 73.0" above and "Close: RSI 73.0" below on 3 September).
8. **Pick three: what a divergence says** (six tiles; the right three are "Price and a line moved in different ways over two points", "Another pair of points can give another answer", "It is a reason to look closer and wait for a close"; "Price must turn next", "It only appears at tops", "It takes the place of your stop" → "Not quite.") → **We counted** (a drawing: four amber bars 32.6 "14 of 43" regular bullish, 50.0 "35 of 70" hidden bullish, 55.8 "29 of 52" regular bearish, 50.0 "31 of 62" hidden bearish, two dashed white lines "any day 48.5" and "any day 51.4", "RSI, three coins, ten days later", "overlapping days"; the text says "No kind clearly beat an ordinary day", "higher 48.5%", "lower 51.4%", "a tilt, not a test").
9. **What does the count say?** (four options; pick the fourth, "No kind clearly beat an ordinary day" → "Right." and the Why "14 of 43 higher, against 48.5%", "about 60 looks"; any other → "Not quite.").
10. **Your call** (a friend writes "The line says sell it all now" about 10 SunCoin with a plan and a stop; three options; pick the third, "Write what proves it wrong, wait for a close, keep the plan" → "Right." and the Why "A divergence is a clue, not a forecast"; any other → "Not quite.") → the summary ("When price and the line disagree", four lines; "Next up: Lesson 69, “Where a disagreement happens”.") and the close (five can-dos; the note "Add MACD to a 1d chart (Indicators menu). Find the last two swing highs and write whether the MACD line and the price moved the same way between them.").
11. Phone (390 px): no sideways scroll; the four new pictures sit inside the picture box with every caption inside its frame; the two charts side by side on "The mirror, with two endings" keep their labels apart; the four small pictures of the kinds stay apart.
12. Chart offline (or the history request failing) → each chart shows the drawn picture "divergenceOne" or "divergenceKinds" instead.
13. Signed out, the landing page's path walk → Expect "Chapter 20 · 3 of 5 done" with two locked stops (Lessons 69 and 70 added on 2026-12-22); the FAQ says "Seventy lessons in twenty chapters" and its list includes "what it means when price and a line made from it disagree".

### Learning path — Chapter 20, Lesson 69 "Where a disagreement happens" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 19's checkpoints passed and Lesson 68 done, on `http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade and no Try it screen: the practice tour it wants (`mark-a-zone`: draw the ceiling zone with the Rectangle or Horizontal Line tool) is **pending**, so the close's note stands in. Since 2026-12-22.

1. Open the map → Expect chapter 20 "When clues agree" with Lessons 68 to 70 built and two locked titles (Reading a whole chart, Checkpoint: when clues agree). [learn.card.start] Lesson 69 "Where a disagreement happens" → Expect screen 1 of 16, **Three touches, a falling line**: Bitcoin's daily candles from 10 to 29 April 2026 with the 14-day RSI under them, two dashed lines "Zone top" and "Zone bottom", the arrows "78,347.90" (17 April), "79,472.20" (22 April) and "79,500.00" (27 April), all above; the text says "Zoe holds some Bitcoin", "67.4, 65.3, 59.9" and ends "Who is reading it better?".
2. **What you will learn** (four stops: A place / to look · Zones, / shapes · A place / is no odds · A wrong / price; the four lines "Where a divergence can show: a zone, a shape, a line" to "Which price proves the reading wrong") → **A place adds a price to watch** (a drawing: a dashed amber line "wrong price" over a band "zone", a dotted line "line" with an arrow turning down, two equal bars under "odds: same" labelled "at a zone" and "anywhere", "SunCoin, made up"; _divergence_ and _zone_ tappable; no analogy; the text names the Rectangle and Horizontal Line tools).
3. **What cancels the reading?** (SunCoin context with a ceiling zone 40.00 to 41.00; four options; pick the third, "A close at 41.60" → "Right." and the Why "A close decides, not a wick"; any other → "Not quite.") → **What happened at the ceiling** (Bitcoin 10 April to 10 May with the RSI and the band, the arrows "74,936.60" below on 29 April, "79,861.00" above on 4 May and "80,668.30" above on 9 May; "From Lesson 15, hindsight", "75,782.00, 4.7% under it", "0.45%", "6.4%", "1,653.60, 1,906.70, 2,013.10", ends "One case.").
4. **Math: how big was the pause?** (3 steps: 79,500.00 − 74,936.60 = 4,563.40; 4,563.40 ÷ 79,500.00 ≈ 0.0574; 0.0574 × 100 ≈ 5.7%; ends "about **5.7%** under the zone’s top") → **In a shape: a head that the line doubted** (Chainlink 24 August to 28 September with the MACD pane and a dashed "Neckline" at 10.91, the arrows "12.057" and "13.679" above, "10.886" below on 15 September and "11.059" above on 16 September; "13.5%", "0.860 to 0.758", "known on 9 September (close 11.804)", "15.446", ends "The RSI pair, 67.0 and 68.1, showed none.").
5. **Match: the place to the price that matters** (four boxes: Ceiling zone’s top, Floor zone’s bottom, Neckline, Right shoulder’s high; match each to its close ("A close above it cancels a bearish reading at a ceiling (Lesson 39)", and so on); a wrong match → "Not quite." and **Try again**) →
6. **Where is the wrong price?** (the context "It is 1 May 2026" and names the trend line through the lows of 16 and 29 April, Bitcoin stopped on 1 May with the band, the RSI, and a green line from 16 to 29 April with the arrows "73,292.00" and "74,936.60" below; four options; pick the fourth, "A close under the rising line (16 and 29 April)" → "Right." and the chart plays on to 10 May with the Why "A climb rests on its rising line"; any other → "Not quite.") → **A climb’s own line** (Bitcoin 10 April to 20 May with the RSI and a green line rising from 16 April to 18 May; the arrows "73,711.30" below on 20 April, "82,853.00" above on 6 May and "76,999.40" below on 18 May; "126.51 a day", "0.1% under, a wick", "77,340.25"; the text opens "Here is what came next" and says "The first close under it came on 18 May") → **We counted: near an old high** (a drawing: three amber bars 42.9 "12 of 28" near divergence, 70.8 "17 of 24" further divergence, 55.6 "30 of 54" near plain higher highs, a dashed white line "any day 51.4", "% that closed lower", "RSI, three coins, ten days later", "before fees; small sets"; the text says "No sign a place helped", "52 in all", "one looks good by luck", "(42.9%)", "51.4% fell").
7. **What does the count say?** (four options; pick the second, "Near an old high it did no better than usual" → "Right." and the Why "12 of 28 closed lower", "30 of 54"; any other → "Not quite.") → **Pick three: what a place adds** (six tiles; the right three are "A price to put the plan’s wrong price at", "A reason to look twice at the chart", "A price to put a stop beyond"; "Higher odds in our count", "Permission to skip the close", "A way to know the future" → "Not quite.").
8. **Your call** (29 April, a friend writes "Sell it all now, it will fall" and Zoe has no plan; four options; pick the first, "Write a plan: a close above 79,500.00 proves the warning wrong" → "Right." and the Why "A divergence is a clue, and in our count a place did not make it work better", ending "not from where the price goes next"; any other → "Not quite.") → the summary ("A place gives the plan a price, not better odds", four lines; "Next up: Lesson 70, “Stacking clues”.") and the close (four can-dos; the note "Open a daily chart with a ceiling or a floor. Write the price where a close would prove a reading wrong, before you look at the next candle.").
9. Phone (390 px): no sideways scroll; the three new pictures sit inside the picture box with every caption inside its frame; the three bars of "We counted: near an old high" keep their two-line labels apart.
10. Chart offline (or the history request failing) → each chart shows the drawn picture "floorCeiling", "headShoulders" or "zigzag" instead.
11. Signed out, the landing page's path walk → Expect "Chapter 20 · 3 of 5 done" with two locked stops (Lesson 70 added on 2026-12-22); the FAQ's list includes "why a disagreement at a zone, a shape or a line is still only a clue".

### Learning path — Chapter 20, Lesson 70 "Stacking clues" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 19's checkpoints passed and Lessons 68 and 69 done, on `http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade and no Try it screen: no practice tour exists for it (none adds an indicator or reads two lows), so the close's note stands in. Since 2026-12-22.

1. Open the map → Expect chapter 20 "When clues agree" with Lessons 68 to 70 built and two locked titles (Reading a whole chart, Checkpoint: when clues agree; since Lesson 71 (2026-12-22): Lessons 68 to 71 built and one locked title, the checkpoint). [learn.card.start] Lesson 70 "Stacking clues" → Expect screen 1 of 18, **Three clues, two endings**: two Bitcoin charts side by side, the left 15 June to 12 July 2026 with the arrows "Day 1" (30 June) and "+9.4%" (10 July) above, the right 25 October to 19 November with "Day 2" (9 November) above and "-17.7%" (19 November) below, each with its coin's name; the text says "58,631.00", "an RSI of 30.3", "75,359.80", "an RSI of 37.8", "Both days picked afterwards (hindsight, Lesson 15)" and ends "Could the number of clues tell them apart?".
2. **What you will learn** (four stops: Stacked / clues · One / opinion · Count / the clues · No stack, / no trade; the four lines "What it means when clues from different places point the same way" to "Why a day without a clean stack is a day you leave alone") → **Clues from different places** (a drawing: five boxes "a place", "a shape", "a candle", "a line’s reading", "a bigger clock" joined to one arrow toward a box "plan", the caption "five kinds of clue"; _confluence_ tappable; Berwyn in glasses: "Think of it as three witnesses ... so they can be wrong together.").
3. **Match: the clue to its kind** (four boxes: "A low near the 60-day floor", "A hammer after a fall", "RSI under 40", "A close under a neckline"; match to "A place", "A candle", "A reading of a line", "A shape"; a wrong match → "Not quite." and **Try again**) → **Five clues we can count** (the same five boxes with "floor" beside "a place", "hammer" beside "a candle", "RSI, histogram," and "divergence" beside "a line’s reading", "a shape" and "a bigger clock" dashed and marked "not counted", the caption "three of our five counted clues / come from one line"; the text says "within 3%", "the bars clue", "one kind").
4. **One opinion twice** (a drawing: three amber lines hugging one price path, "3 lines, 1 opinion"; the text says "69% of days", "1,195", "1,105", "368") → **Math: do the two clues overlap** (2 steps: 1,105 ÷ 5,468 ≈ 20.2%; 368 ÷ 1,195 ≈ 30.8%; ends "the bars clue was on **31%** of the time, against 20% of all days").
5. **Which two are the same kind?** (SunCoin context, four options; pick the second, "RSI under 30 and a rising histogram" → "Right." and the Why "both readings of a line, worked out from the same closes (Lesson 57)"; any other → "Not quite.") → **We counted: more clues** (a drawing: four amber bars 48.9 "1,418 of 2,901" no clues, 49.8 "766 of 1,537" 1 clue, 45.5 "385 of 846" 2 clues, 45.1 "83 of 184" 3 or more, a dashed white line "any day 48.5", "% that closed higher", "three coins, ten days later", "before fees; our recipe", "more clues, fewer days"; the text says "3.4% of days", "The bearish mirror gave the same picture", "150 of 317 (47.3%)", "any day 51.4%").
6. **What does the count say?** (four options; pick the third, "More clues meant fewer days, and no better odds" → "Right." and the Why "218 of 442 higher (49.3%)", "12 of 24"; any other → "Not quite.") → **No clean stack, no trade** (no picture; "0.1% each way", "about 0.2% for the round trip (the break-even of Lesson 26)", "the rule only keeps you honest") → **Clues that clash** (Bitcoin 19 August to 15 September with the RSI and the MACD panes, the arrows "High" above on 28 August and 3 September and "-5.2%" below on 15 September; "81,463.20", "82,280.10", "4,073.11 to 3,485.14", "70.8 to 73.0", "write “no clean stack” and wait").
7. **What a list does for you** (no drawing; "a floor near 20.00", "a close under 19.00", "Lesson 17") → **Pick three: what stacking is for** (six tiles; the right three are "It makes her name each clue", "It stops one kind being counted twice", "It leaves only a few days to act on"; "It raises the odds in our count", "It removes the need for a stop", "It makes a clash go away" → "Not quite.").
8. **Order: build the list** (five steps shown shuffled; drop them as "Write each clue and its kind", "Cross out a clue that repeats one of the same kind", "Count the clues that are left", "Write the price that proves you wrong (Lesson 28)", "Decide: act, or leave the day alone"; a wrong order → "Not quite." and **Try again**).
9. **Your call** (SunCoin: a friend counts a floor, a hammer and an RSI of 37 and says "Go all in."; four options; pick the first, "Write her wrong price first, then size from the stop" → "Right." and the Why "nothing in our count says it deserves a bigger bet", "(Lesson 61)", "(Lesson 17)"; any other → "Not quite.") → the summary ("Clues that agree", four lines; "Next up: Lesson 71, “Reading a whole chart”.") and the close (four can-dos; the note "Pick a coin you know. Write three clues you would count, and their kinds. Are two of them one kind? What price would prove you wrong?").
10. Phone (390 px): no sideways scroll; the four new pictures sit inside the picture box with every caption inside its frame; the two charts side by side on "Three clues, two endings" keep their labels apart; the chips of "Five clues we can count" stay inside their boxes.
11. Chart offline (or the history request failing) → the hook's charts show the drawn picture "clueSources" and the clash chart "divergenceOne" instead.
12. Signed out, the landing page's path walk → Expect "Chapter 20 · 3 of 5 done" with two locked stops (since Lesson 71: "4 of 5 done" with one); the FAQ says "Seventy lessons in twenty chapters" and ends its list with "and what it means when clues from different places point the same way, and why more clues did not mean better odds in our count".

### Learning path — Chapter 20, Lesson 71 "Reading a whole chart" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 19's checkpoints passed and Lessons 68 to 70 done, on `http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade and no Try it screen: the practice tour `plan-a-setup` does not exist yet, so the close's note stands in. Since 2026-12-22.

1. Open the map → Expect chapter 20 "When clues agree" with Lessons 68 to 71 built and one locked title (Checkpoint: when clues agree). [learn.card.start] Lesson 71 "Reading a whole chart" → Expect screen 1 of 16, **A low, three clues**: Bitcoin daily candles from 14 June to 1 July 2026 with the RSI pane and the arrow "60,027.70" above 1 July; the text says "60,027.70", "57,802.20", "the lowest in 60 days", "Lesson 70’s list of five clues", "no clean stack, no trade" and ends "Which clues are on it, and what does her plan say?".
2. **What you will learn** (four stops: Read in / order · Plan the / entry · Stop and / target · Worth / the risk?; the four lines "How to read a chart in one fixed order" to "How to check that the reward is worth the risk") → **The reading order** (a drawing: eight boxes "1. bigger clock", "2. the place", "3. a shape", "4. line’s two points", "5. a candle", "6. trigger, order", "7. stop and room", "8. target and size" one under the other, an amber arrow down beside them and "one fixed / order"; the text says "Lesson 32’s five steps grow into eight" and "the weekly one is in the time menu (Lesson 30)").
3. **Pick three: the clues on 1 July** (the chart with the RSI and MACD panes and the arrows "62,260.70" (18 June), "58,112.00" (25 June) and "57,802.20" (1 July) below; six tiles; the right three are "A low at the 60-day floor", "RSI under 40", "A divergence on the MACD line"; "An RSI divergence that needs 1 July’s low", "A hammer candle", "A close over a ceiling" → "Not quite."; the Why says "−2,438.50, then −2,218.80", "known two days late (Lesson 31)", "828.80", "2,793.40") → **A stack of three, really two** (the chart with the MACD pane and four arrows: "under" 27 June, "over" 29 June, "under" 30 June, "over" 1 July; "one kind", "two views, not three", "four crosses in five days, a whipsaw").
4. **Plan the entry, the stop and the target** (the chart ending 1 July with four dashed lines "Trigger", "Floor", "Stop", "Target"; "61,343.60", "Our spot market has no Stop tab (Lesson 21)", "2,271.35", "55,530.85", "65,624.70") → **Math: the stop, the reward, the ratio** (the chart to 2 July with the same lines and "61,557.60" above; six steps: 57,802.20 − 2,271.35 = 55,530.85; 61,557.60 − 55,530.85 = 6,026.75; 65,624.70 − 61,557.60 = 4,067.10; 4,067.10 ÷ 6,026.75 ≈ 0.67; 6,026.75 + 4,067.10 = 10,093.85; 6,026.75 ÷ 10,093.85 ≈ 0.60; ends "about two thirds of the risk (**0.67**)" and "about 60 trades in 100").
5. **What does 0.67 say?** (context "A made-up bar for this lesson: skip a plan whose reward ÷ risk is under 1.00"; four options; pick the third, "The reward is under the risk, so the plan says skip" → "Right." and the Why "1.08", "2.20 under the low"; any other → "Not quite.") → **What happened** (the chart to 22 July with "61,557.60" below 2 July, "RSI pair known" above 3 July and "65,806.70" above 20 July; "0.35%", "18 days later", "21 November", "One case").
6. **The stack with no trade** (Bitcoin 25 October to 19 November with a dashed "Trigger" at 75,603.40 and the arrows "Hammer" (9 November), "74,013.60" (11 November) and "61,985.20" (19 November) below; "75,603.40", "74,013.60", "17.7%", "A trigger that never fires is a skip, not a miss.") → **Order: put the plan in order** (five steps shown shuffled; drop them as "Write the trigger and its order, the entry", "Write the stop and the target, from the chart’s levels", "Count reward ÷ risk against your bar", "Size the coins from the stop, if the plan passes", "Write the plan as a note"; a wrong order → "Not quite." and **Try again**).
7. **A friend’s setup** (Solana 8 November to 10 December with a dashed "Stop level" at 64.87 and the arrows "64.87", "72.03" above, "62.33", "51.99"; "7.16 away, 9.9%", "27.8% under 72.03") → **Which plan does the rule skip?** (SunCoin, four options; pick the second, "Plan B" → "Right." and the Why "0.4", "71 trades in 100", "29"; any other → "Not quite.").
8. **Your call** (SunCoin: entry 60.00, stop 56.00, 6 coins, a friend says "risk triple, 18 coins"; four options; pick the fourth, "Keep 6 coins, because the stop sets the size" → "Right." and the Why "24.00 ÷ 4.00 = 6 coins", "72.00"; any other → "Not quite.") → the summary ("Reading a whole chart", four lines; "Next up: the checkpoint, “Checkpoint: when clues agree”.") and the close (five can-dos; the note "Open any coin’s 1d chart. Before you look at the next candles, write the trigger, the stop with its room, the target and reward ÷ risk.").
9. Phone (390 px): no sideways scroll; the two new pictures sit inside the picture box with every caption inside its frame (the eight boxes of "The reading order" keep their words inside); the four dashed lines and their tags stay readable on the plan charts.
10. Chart offline (or the history request failing) → the charts show the drawn pictures instead (`clueSources`, `divergenceOne`, `clueCount` or `readOrder`).
11. Signed out, the landing page's path walk → Expect "Chapter 20 · 4 of 5 done" with one locked stop; the FAQ says "Seventy-one lessons in twenty chapters" and ends its list with "and how to read a whole chart in one fixed order and skip a plan whose reward is under its risk".

### Learning path — Chapter 20's checkpoint "Checkpoint: when clues agree" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 19's checkpoints passed and Lessons 68 to 71 done, on
`http://localhost:5173`. Since 2026-12-22.

1. Open the map → Expect the crown **Checkpoint: when clues agree** after Lesson 71 in chapter 20, open to test out; no "coming soon" title in chapter 20.
2. Open the crown → Expect 10 questions, "1 / 10", four options each, each explained once answered, no second try, and no chart.
3. Answer three wrong, seven right → "Not yet", "7 of 10 right", a **Review Lesson N →** button for each lesson missed (Lessons 68 to 71). [checkpoint.retry] starts again.
4. Answer two wrong, eight right → "Checkpoint passed · 8 of 10 right", with "and the next chapter is open." (chapter 21, since Lesson 72, 2026-12-22; before, no line); [checkpoint.done] → the map with the crown ticked and chapter 21 open. Reload → still ticked (version 1 saved).
5. Signed out, the landing page's path walk → Expect chapter 20 with its checkpoint as a built stop, no locked stop, and the card ticked ("Chapter 20 · 5 of 5 done"); twenty cards carry the tick check.
6. Phone (390 px): no sideways scroll.

### Learning path — Chapter 21, Lesson 72 "What sits behind a price" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 20's checkpoints passed (chapter 21 opens on chapter 20's checkpoint), on `http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade and no Try it screen: the app has no coin facts (no supply, market cap or circulating figure), so no practice tour fits and the close's note stands in. Since 2026-12-22.

1. Open the map → Expect chapter 21 "What sits behind the price" (amber band) with Lesson 72 built (and, since Lesson 73, a second built stop, "How many coins exist") and the locked titles after it (Locked coins and the day they open, Is anyone using it?, Checkpoint: what sits behind the price; four of them before Lesson 73). [learn.card.start] Lesson 72 "What sits behind a price" → Expect screen 1 of 16, **Two coins, one chart**: a drawing of two small charts with the same rising line, "BrightCoin" with three tags "team", "app", "plan" under it and "PlumCoin" with a ring and "a logo only", "both made up"; the text says "Zoe, from Lesson 4", "rose 12% in the same shape", "(made up)" twice and ends "Are the two coins alike?".
2. **What you will learn** (four stops: Price / and thing · Four / questions · Where / to look · Not / a signal; the four lines "Why a price and the thing behind it are two different things" to "Why a fact is a clue, never a prediction") → **A price and the thing behind it** (a drawing: a candle chart "the price's past" beside a fact sheet "the coin's facts" with three ticks "what it does", "how many exist", "who uses it"; _fundamental analysis_ tappable, its peek "Judging a coin by facts about the coin itself ...", then "Think of it as reading a house's survey, not its sale prices").
3. **A price is not a fact** (the rising line with early buyers at the bottom and "the crowd arrives last"; the text says "A price is the last deal", "Lesson 15's ten-times week") → **Which is a fact about the coin?** (four options; pick the third, "Bitcoin's code caps it at 21 million coins" → "Right." and the Why "The cap is written in Bitcoin's code ... (Lesson 2)"; any other → "Not quite.").
4. **Four questions** (four numbered tiles "What does it do?", "How many exist?", "When do locked coins open?", "Who really uses it?"; the text ends "The app shows prices, not coin facts: look them up outside", with "locked coins (held back for a time)" and "We say coin for tokens too"; the "Where does a chart still fit?" card has no picture now → **A fact needs a place and a date** (a ladder: "docs, code, the chain" with "start here", "a post repeating it", "a rumour", and a dashed stamp "read on: write the date"; _primary source_ tappable; the text says "the slide deck in Lesson 15" and "the old reward a miner got (Lesson 3), 6.25 coins, not 3.125" and "between 2020 and April 2024").
5. **Where does it live, for free?** (four boxes "What sets bitcoin's 21 million limit", "What is the newest block", "How does a token's lock work", "What does a headline claim"; match them to "Bitcoin's own code", "A free website that lists every block", "The project's own docs", "The page it quotes"; a wrong match → "Not quite." and **Try again**; the Why says "read on 22 December 2026") → **A fact is not a signal** (Bitcoin's daily candles from April to May 2024 with the arrows "Halving" (20 April) above, "$58,299" (1 May) below and "$71,437" (20 May) above; the text says "63,775", "58,299 by 1 May", "71,437 by 20 May" and ends "It did not tell which way the price would go.").
6. **What a fact can and cannot say** (a drawing: a box "a fact can say" with two ticks "what the coin is", "what changes slowly" and a box "a fact cannot say" with two crosses "tomorrow's price", "buy or sell"; the text says "It is not a prediction and not advice") → **Fact or buzz?** (six tiles; the right three are "Most coins that can exist", "The day a rule starts", "Who pays the fee"; "Everyone says so", "Big things are coming", "Insiders know something" → "Not quite.").
7. **Write it down** (a drawing: a note with four rows "1. the fact", "2. the date you read it", "3. where you read it" and "and: what would change my mind"; the text names the Journal tab (Lesson 28)) → **Where does a chart still fit?** (the chart and fact sheet drawing again; the text names Lessons 16, 17, 21 and 28).
8. **Your call** (a friend says "I read BrightCoin's docs. The facts are great. Just buy it now."; three options; pick the second, "Write down the fact, the date and where you read it" → "Right." and the Why "Good facts say what a coin is, not when or whether its price rises"; any other → "Not quite.") → the summary ("What sits behind a price", four lines; "Next up: Lesson 73, “How many coins exist”.") and the close (five can-dos; the note "Pick one coin from the app's market list. Write one fact about it, the date you read it, and where you read it.").
9. Phone (390 px): no sideways scroll; the six new pictures sit inside the picture box with every caption inside its frame; the two tag rows of "Two coins, one chart" stay apart.
10. Chart offline (or the history request failing) → the Halving chart shows the drawn picture "swings" instead.
11. Signed out, the landing page's path walk → Expect "Chapter 21 · 1 of 5 done" with four locked stops, the card not ticked (twenty cards carry the tick check); the FAQ says "Seventy-two lessons in twenty-one chapters" and ends its list with "and what sits behind a price" (since Lesson 73: "2 of 5 done", three locked stops, "Seventy-three lessons", see below).

### Learning path — Chapter 21, Lesson 73 "How many coins exist" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 20's checkpoints passed, on `http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade and no Try it screen: the app has no coin facts, supply or market-cap figures, so no practice tour fits and the close's note stands in. Since 2026-12-22.

1. Open the map → Expect chapter 21 "What sits behind the price" (amber band) with Lessons 72, 73 and (since Lesson 74) 74 built and two locked titles (Is anyone using it?, Checkpoint: what sits behind the price). [learn.card.start] Lesson 73 "How many coins exist" → Expect screen 1 of 18, **A 1 USDT coin and a 100 USDT coin**: a drawing of two price tags, "MintCoin" "1.00 USDT" and "OakCoin" "100.00 USDT", the word "bigger?" over each, a "?" between them and "both made up"; the text says "Zoe sees two made-up coins" and ends "to say which coin is bigger?".
2. **What you will learn** (four stops: Max and / out now · Coins / made new · Coins / destroyed · Size of / a coin; the four lines "What “out now” and “the most that can ever exist” mean for a coin" to "Why a cap is not a prediction") → **Three counts** (a drawing of three bars, longest on top: "max supply" "the most that can ever exist", "total supply" "made so far", "circulating supply" "out now"; _circulating supply_ and _max supply_ tappable, each with its peek; then "Think of it as a hall with 1,000 seats ... It stops matching: coins are not seats").
3. **Which count is it?** (SunCoin is made up, 1,000 million made, 500 million out; four options; pick the second, "500 million" → "Right." and the Why "Circulating supply counts the coins out now: 500 million ..."; any other → "Not quite.") → **Cheaper coin, bigger size** (two bars: "MintCoin: 1.00 × 5,000 million" "= 5,000 million" long and "OakCoin: 100.00 × 20 million" "= 2,000 million" short, "Bitcoin at the 20 December close:" "about 934.85 billion USDT" and "MintCoin and OakCoin are made up"; _market cap_ and _fully diluted value_ tappable; the text says "The cheap coin is bigger" and "Bitcoin’s market cap was about 934.85 billion USDT on 20 December").
4. **Math: SunCoin, out and not out** (one bar for "SunCoin: 2.00 USDT" under "1,000 million will ever exist": the left half "500 million" "out", the right half, dashed, "500 million" "not out yet"; four steps "Market cap | 500 million × 2.00 = 1,000 million", "Fully diluted value | 1,000 million × 2.00 = 2,000 million", "Coins not out yet | 1,000 million − 500 million = 500 million", "Share not out | 500 million ÷ 1,000 million = 0.5"; the answer ends "a size if every coin were out already") → **Which coin is bigger?** (a context "Two made-up coins": coin A at 5 USDT with 100 million out, coin B at 1 USDT with 1,000 million out; four options; pick the second, "Coin B, 1,000 million against 500 million" → "Right." and the Why "Market cap is price times coins out ... not a post that says “I heard”"; the others → "Not quite.").
5. **With a limit or without** (a drawing of five rows: "Bitcoin · its code" "halves every 210,000 blocks", "Avalanche · its FAQ" "720 million cap", "XRP · xrpl.org" "100 billion at the start", "Ethereum · ethereum.org" "no maximum stated on its page", "Dogecoin · its code" "10,000 new coins a block", and "read 22 December 2026"; the text names Bitcoin, Ethereum and Dogecoin and ends "The picture adds two more. Read each in its own docs.") → **New coins: how they arrive** (a ledger with two arrows into a "keepers" box, "new coins" and "fees"; _issuance_ tappable; the text names Lessons 3 and 5).
6. **Bitcoin's schedule drawn** (five bars, "new coins in each step, millions": 10.5 "to 2012", 5.25 "to 2016", 2.625 "to 2020", 1.3125 "to 2024" and a dashed bar with no label "next"; under them "out in all, millions:" "10.5, 15.75, 18.375, 19.6875" and "210,000 blocks, about four years"; the text says "near 2140, the Bitcoin Wiki's guess: it assumes mining power stays the same"; the text also says "about 20.13 million by 21 December 2026") → **Next step of the curve** (four options; pick the fourth, "0.65625 million" → "Right." and the Why "1.3125 ÷ 2 = 0.65625 million ... 3.125 coins × 210,000 blocks = 656,250 coins"; the others, "2.625 million, the same as before", "1.3125 million, the same again", "0.5 million, a round half" → "Not quite.").
7. **Burning** (a coin dropping into a flame; "Ethereum: a base fee", "XRP, Avalanche: fees"; _burn_ tappable; the text says "roughly 1,700 ETH") → **Old pages show old numbers** (two boxes: "Bitcoin's reward a block" "6.25 before 20 April 2024" "3.125 since" and "New ether a day" "the Merge, September 2022" "down about 88%", with "read the date on every page"; the text names Lessons 3, 18 and 2).
8. **Match the words** (four boxes: Circulating supply, Max supply, Issuance, Burn; match them to "The coins out now", "The most that can ever exist", "New coins made by the rules", "Coins destroyed by the rules"; a wrong match → "Not quite." and **Try again**) → **A cap is not a promise** (Bitcoin's daily candles from mid October 2021 to June 2022 with the arrows "64,894" above on 10 November and "18,965" below on 18 June; the text says "down about 71%").
9. **Your call** (a friend writes "Bitcoin stops at 21 million, so it can only go up. Buy now!"; three options; pick the third, "Note the cap, its date and source; plan before buying" → "Right." and the Why "A cap says what is allowed, not what people will pay ..."; any other → "Not quite.") → the summary ("How many coins exist", four lines; "Next up: Lesson 74, “Locked coins and the day they open”.") and the close (five can-dos; the note "Pick one coin from the app's market list. Open the project's own site and find the page with its supply. Write its max supply, if it has one, and the supply out now, the date and the page.").
10. Phone (390 px): no sideways scroll; the ten new pictures sit inside the picture box with every caption inside its frame; the five rows of "With a limit or without" do not run past their boxes.
11. Chart offline (or the history request failing) → the chart on "A cap is not a promise" shows the drawn picture "swings" instead.
12. Signed out, the landing page's path walk → Expect "Chapter 21 · 2 of 5 done" with three locked stops (at the Lesson 73 build), the card not ticked (twenty cards carry the tick check); the FAQ says "Seventy-three lessons in twenty-one chapters" and ends its list with "and how many coins exist and what a cap does and does not tell you" (since Lesson 74 see its section: "3 of 5", "Seventy-four" and a longer list).

### Learning path — Chapter 21, Lesson 74 "Locked coins and the day they open" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 20's checkpoints passed, on `http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade and no Try it screen: the app has no unlock or token-supply data and Arbitrum is not one of its nine markets, so no practice tour fits and the close's note stands in. Since 2026-12-22.

1. Open the map → Expect chapter 21 "What sits behind the price" (amber band) with Lessons 72, 73 and 74 built and two locked titles (Is anyone using it?, Checkpoint: what sits behind the price). [learn.card.start] Lesson 74 "Locked coins and the day they open" → Expect screen 1 of 18, **The ten-day countdown**: a drawing of a calendar with one day circled (amber), an arrow to it from a box reading "100 million" "SunCoin unlock" "on Friday!", "no source" under the box and "SunCoin is made up"; the text starts "Zoe sees a post" and ends "what it can never tell you".
2. **What you will learn** (four stops: Locked / coins · Cliff / and months · Size / vs out · Not / a signal; the four lines "What vesting and a cliff are" to "What one real unlock did, and why it is not a rule") → **Who gets the coins at the start** (a bar "SunCoin: 1,000 million coins" in four parts "40%", "24%", "20%", "16%", with "40% community · 24% team" and "20% early backers · 16% project fund" under it and "SunCoin is made up"; the text names Lessons 5 and 72).
3. **Locked, then handed out** (a grid of three rows of 12 boxes: "year 1: 12 months, nothing opens" with twelve empty dashed boxes, "year 2: month 13 is the first piece" and "year 3: month 36 is the last piece" with filled boxes, the first and last ringed, and "one piece at each month's end"; _vesting_ and _cliff_ tappable; then "Think of it as an allowance paid in instalments. It stops matching where an opened coin is the holder's own") → **Read the schedule** (four options; pick the fourth, "At the end of month 18" (the question: SunCoin's advisors' coins, a 6-month wait, then one piece a month for 12 months) → "Right." and the Why "The 6 quiet months come first ..."; "At the end of month 6, when the wait ends", "At the end of month 12, after one year", "At the end of month 17, in the last stretch" → "Not quite.").
4. **Math: a schedule** (no picture; three steps "Piece a month | 240,000,000 ÷ 24 = 10,000,000", "Open after 6 pieces | 10,000,000 × 6 = 60,000,000", "Still locked | 240,000,000 − 60,000,000 = 180,000,000"; the answer says "Each piece is 10 million coins" and "180 million are still locked") → **An unlock opens, it does not sell** (_token unlock_ tappable; the text says "Opened is not sold" and "a later lesson reads it").
5. **What does an unlock tell you for sure?** (four options; pick the second, "The coins are free to move from then" → "Right." and the Why "If the schedule is right, those coins are free to move from that day ..."; "All of those coins will be sold that day", "The price will fall once the coins open", "The price will rise once the coins open" → "Not quite.") → **Math: big or small?** (two long bars: "500 million out" with a short piece, "+ 100 million = 20% of 500 million", and "4,000 million out" with a sliver, "+ 100 million = 2.5% of 4,000 million", "each long bar is the coins already out"; five steps "Out after the piece | 500,000,000 + 100,000,000 = 600,000,000", "Piece, share of out | 100,000,000 ÷ 500,000,000 = 0.2", "As a percent | 0.2 × 100 = 20%", "Same piece, bigger coin | 100,000,000 ÷ 4,000,000,000 = 0.025", "As a percent | 0.025 × 100 = 2.5%"; the answer says "a share eight times smaller" and "grow by a fifth"; the text says SunCoin has 500 million out, as Lesson 73 does).
6. **Where to look** (the ladder of sources from Lesson 72: "docs, code, the chain" marked "start here", "a post repeating it", "a rumour", "read on: write the date"; the text says "tokenomics page (how its coins are shared out)", has no pool-lock line, and ends "Some sites charge, none is needed, and we name none.") → **Which page do you trust first?** (four options; pick the first, "The project's own docs" → "Right."; the other three → "Not quite.").
7. **One real unlock** (a bar of six parts with the Arbitrum shares "DAO treasury 35.28%", "team, contributors, advisors 26.94%", "investors 17.53%", "users (airdrop) 11.62%", "Foundation 7.5%", "DAOs (airdrop) 1.13%"; the team, investors and Foundation parts are striped; "Arbitrum docs, read 22 Dec 2026", "striped: on a vesting lock", "not a coin you can trade here"; the text ends "That adds 1,111.75 million to the 1,537.4 million out on 7 March: 72.3% more (our sum; the docs call theirs an estimate).") → **Math: two starts, one fall** (a line of Arbitrum's closes from 12 to 25 March 2024 with a dashed day "16 Mar: first unlock starts" and three numbered dots "1: 12 Mar close 2.017", "2: 13 Mar close 2.116", "3: 16 Mar close 1.757", and "Bybit spot daily closes, UTC"; six steps ending "−0.170 × 100 = −17.0%" and "−0.129 × 100 = −12.9%"; the answer says "Bitcoin fell 10.6% from 13 to 16 March (73,079.40 to 65,304.54)").
8. **One episode is not a rule** (the same line with "−10.7%", "−7.6%" and "−1.9%" on 15, 18 and 25 March, "15 Mar: against the 13 Mar close" and "18 and 25 Mar: against the 16 Mar close"; the text says "hindsight, from Lesson 15" and "This is not advice to buy or sell before one.") → **What can a schedule tell you?** (six tiles; the right three are "When each piece opens", "How many coins each piece opens", "Which group the coins belong to"; "Which way the price will go", "The best day to sell", "Which wallet will sell" → "Not quite.").
9. **Your call** (a chat group says SunCoin has an unlock on Friday and everyone should sell at once; four options; pick the third, "Read the docs' schedule, size the piece, note your plan" → "Right." and the Why "A schedule is public and worth reading ..."; "Sell everything now, before everyone else in the chat does", "Ignore it, because unlock schedules never matter to any price", "Buy now, because a drop like that must bounce straight back" → "Not quite.") → the summary ("Locked coins and the day they open", four lines; "Next up: Lesson 75, “Is anyone using it?”.") and the close (five can-dos; the note "Pick one coin from the app's market list. Outside the app, find the project's docs or tokenomics page. Write in your journal whether it says anything about locked coins (some have none), and the date you read it.").
10. Phone (390 px): no sideways scroll; the eight new pictures sit inside the picture box with every caption inside its frame; the three rows of "Locked, then handed out" and the six legend rows of the Arbitrum bar do not run past the box.
11. Signed out, the landing page's path walk → Expect "Chapter 21 · 3 of 5 done" with two locked stops, the card not ticked (twenty cards carry the tick check); the FAQ says "Seventy-four lessons in twenty-one chapters" and ends its list with "and what locked coins are and why a day they open is no signal". (since Lesson 75: "4 of 5", one locked stop, "Seventy-five" and a longer list, see below).

### Learning path — Chapter 21, Lesson 75 "Is anyone using it?" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 20's checkpoints passed, on `http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade and no Try it screen: the app has no usage or on-chain data, so no practice tour fits and the close's note stands in. Since 2026-12-22.

1. Open the map → Expect chapter 21 "What sits behind the price" (amber band) with Lessons 72 to 75 built and one locked title (Checkpoint: what sits behind the price). [learn.card.start] Lesson 75 "Is anyone using it?" → Expect screen 1 of 19, **A busy shop?**: a drawing of a banner "1,000,000 users!" with "no date, link or source" under it and a "?" in a ring, then "people? phones? payments? clicks?", "what was counted?" and "AppCoin is made up"; the text starts "AppCoin is a made-up coin" and ends "whether anyone really uses it?".
2. **What you will learn** (four stops: Counting / use · One / person ? · Story / or count · One page / of facts; the four lines "Three ways to count how much a coin is used" to "How to tell a story from a count") → **Three ways to count use** (the text says "an address is where coins sit, Lesson 7"; three amber bars labelled "Transactions", "Fees paid", "Active addresses" with "made-up heights"; _usage count_ and _network fee_ tappable, each with its peek) → **Which count answers it?** (a context "AppCoin, made up" with 120,000 transactions, 4.2 coins of fees paid, 30,000 active addresses; four options; pick the first, "Fees paid: 4.2 coins" → "Right." and the Why "Fees paid adds up what users paid for room in the blocks (Lesson 8) ..."; "Transactions: 120,000", "Active addresses: 30,000", "The coin's price" → "Not quite.").
3. **Where to look, free** (the ladder of sources from Lesson 72: "docs, code, the chain" marked "start here", "a post repeating it", "a rumour", "read on: write the date"; the text names "mempool.space and blockstream.info" and says "Type the address yourself; never follow a link in a post" and ends "A later lesson shows how to read one.") → **Math: six real blocks** (six amber bars with the counts "4,434", "3,885", "3,074" marked "fewest", "8,262" marked "most", "4,401", "3,892"; "blocks 981,087 to 981,092, 21 Dec 2026", "27,948 transactions · 0.10558 BTC fees", "16:22 to 17:18 UTC · mempool.space", "counts include each miner's payout"; three steps "Fees a block | 0.10558 ÷ 6 ≈ 0.0176", "Share of the new coins | 0.0176 ÷ 3.125 ≈ 0.0056", "As a percent | 0.0056 × 100 = 0.56%"; the text opens "Are fees big or small next to the new coins?"; the answer says "Small: fees were about 0.56% of the 3.125 new coins a block pays. One afternoon, not a rate.").
4. **What that tells you, and not** (the same six bars; the text says "8,262 transactions", "3,074" and "0.0068 to 0.0342 BTC a block") → **What can six blocks tell you?** (four tiles; the right two are "Fees were small next to the new coins" and "One afternoon is not a rate"; "Fees will stay this small" and "The chain is unused" → "Not quite."; the Why says "27,948 transactions in under an hour is not an unused chain").
5. **One address, one person?** (a drawing: one person with three arrows to three addresses, "one person, many addresses"; three people with arrows to one address, "one address, many people"; "addresses are not people"; then "Think of it as counting mailbox slots (Lesson 7) ... It stops matching where a new slot costs nothing and takes seconds.") → **Read the count** (a context "AppCoin, made up, shows 8,000 active addresses this week."; four options; pick the third, "It counts addresses; people may be fewer or more" → "Right."; "Exactly 8,000 buyers", "Its price will rise", "8,000 different people each used it once this week" → "Not quite.").
6. **Math: one group, many addresses** (the same drawing; four steps "Group's addresses | 1,500 × 20 = 30,000", "Other addresses | 50,000 − 30,000 = 20,000", "Share from the group | 30,000 ÷ 50,000 = 0.6", "As a percent | 0.6 × 100 = 60%"; the answer says "60% of AppCoin's addresses come from 1,500 people") → **A story, or a count?** (a speech bubble "partnered with a big company" labelled "a story" beside a tally with "source · date" labelled "a count", and "could a stranger redo it?").
7. **Sort the claims** (four boxes "“AppCoin has partnered with a big company”", "“4,300 transactions in an hour”, from a public site", "“Our roadmap ends in March”", "“2,000 addresses paid a fee this week”, listed"; match them to "A story: a name, no count behind it", "A count of actions, anyone can redo", "A story: a plan for later, not use yet", "A count of addresses, not people"; a wrong match → "Not quite." and **Try again**) → **Counts can be pushed** (no picture; the text says "A count can be inflated", "Lesson 74's Arbitrum docs" and "2023 giveaway" and ends "see if it holds after a reward ends").
8. **Put it on one page** (a sheet headed "each line: a date and a source" with five rows "what it does", "coins out, and the most", "when locked coins open", "how it is used: one count" and, in amber, "what would change my mind"; _fact sheet_ tappable) → **Order: the sheet** (five steps shown shuffled; drag them into the order the sheet lists its lines (the question says so): "Pick one market and write what the coin does", "Write its max and circulating supply, dated", "Write the next unlock as a share of what is out", "Set one usage count and its source beside those lines", "Write what would change your mind" → "Right." and the Why "What the coin does comes first ..."; a wrong order → "Not quite." and **Try again**).
9. **Your call** (SunCoin, made up; Zoe's one-page sheet is neat and a friend says "Perfect sheet. Buy now."; four options; pick the fourth, "Write her plan, size and stop first" → "Right." and the Why "The sheet says what the coin is ..."; "Buy now: every line looks good", "Wait for one more rising week of the count, then buy", "Ask a chat what it thinks" → "Not quite.") → the summary ("Is anyone using it?", four lines; "Next up: the checkpoint on what sits behind the price.") and the close (five can-dos; the note "Pick one coin from the app's market list. In your journal, write one usage count for it, with its date, its source and what it counts.").
10. Phone (390 px): no sideways scroll; the seven new pictures sit inside the picture box with every caption inside its frame; the six counts over the "Six blocks" bars and the five rows of the fact sheet do not run past their boxes.
11. Signed out, the landing page's path walk → Expect "Chapter 21 · 4 of 5 done" with one locked stop (the checkpoint), the card not ticked (twenty cards carry the tick check); the FAQ says "Seventy-five lessons in twenty-one chapters" and ends its list with "and what a count of use does and does not tell you, and why an address is not a person".

### Learning path — Chapter 21's checkpoint "Checkpoint: what sits behind the price" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 20's checkpoints passed and Lessons 72 to 75 done, on
`http://localhost:5173`. Since 2026-12-22.

1. Open the map → Expect the crown **Checkpoint: what sits behind the price** after Lesson 75 in chapter 21, open to test out; no "coming soon" title in chapter 21.
2. Open the crown → Expect 10 questions, "1 / 10", four options each, each explained once answered, no second try, and no chart.
3. Answer three wrong, seven right → "Not yet", "7 of 10 right", a **Review Lesson N →** button for each lesson missed (Lessons 72 to 75). [checkpoint.retry] starts again.
4. Answer two wrong, eight right → "Checkpoint passed · 8 of 10 right", with "You know this chapter. Everything in it stays open to revisit, and the next chapter is open." (chapter 22 opens, from Lesson 76's build on 2026-12-22); [checkpoint.done] → the map with the crown ticked. Reload → still ticked (version 1 saved).
5. Signed out, the landing page's path walk → Expect chapter 21 with its checkpoint as a built stop, no locked stop, and the card ticked ("Chapter 21 · 5 of 5 done"); all twenty-one cards carry the tick check.
6. Phone (390 px): no sideways scroll.

### Learning path — Chapter 22, Lesson 76 "What anyone can look up" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 21's checkpoints passed, on `http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade and no Try it screen: the app has no on-chain data (no explorer, flow or holder numbers), so no practice tour fits and the close's note stands in. Since 2026-12-22.

1. Open the map → Expect chapter 22 "What the chain shows" (purple band) with Lessons 76 to 78 built and one locked title (Checkpoint: what the chain shows). [learn.card.start] Lesson 76 "What anyone can look up" → Expect screen 1 of 18, **7,500 coins just moved**: a drawing of a post labelled "made-up post" reading "7,500 coins just landed" and "on an exchange. Dump coming?", three bubbles "Sell now", "Short it", "Ignore it" and "three friends answer at once"; the text starts "Zoe's feed shows a post" and ends "what the price does next?".
2. **What you will learn** (four stops: On-chain / data · Block / explorer · Coins on / exchanges · Our / count; the four lines "What a chain records, and who can read it" to "Why a small tilt in a count is not a rule") → **Everything is written down** (the world map of ledgers; the text starts "From Lesson 7, the blockchain is open: anyone can read it." and ends "our example is Bitcoin."; _on-chain data_ tappable and nothing else) → **Is it on the chain?** (four options; pick the third, "The fee paid in a payment" → "Right." and the Why "A payment's fee, the part it leaves over (Lesson 8) ..."; "An order waiting in an exchange's book", "The name behind an address", "A trader's plan" → "Not quite.").
3. **Look it up yourself** (a drawing headed "Payment (made up)" with "Spends: 0.5000 (earlier payment)", "Pays: 0.3000 to address A", "Pays: 0.1990 to address B", "Fee: 0.0010" in amber, "Block time stamp: 14:02 UTC" and "made-up values; a real explorer" / "shows the same kinds of fields"; the text starts "From Lesson 75: you can look things up for free.", names mempool.space and Etherscan, says "Real block 981,092 carries the time stamp 21 December 2026, 17:18 UTC (not the one drawn).", tells the learner to type the site's address and never follow a link in a post, and ends "you never need one."; _block explorer_ tappable) → **What it cannot say** (the exchange-in-the-middle drawing; the text starts "From Lesson 12: trades match inside the exchange" and mentions "An address is not a person (Lesson 75)" and "a rich list ranks addresses").
4. **Pick three: what the chain shows** (six tiles; the right three are "The amount", "Its fee" and "The time stamped on its block"; "Who owns the address", "Why it was sent" and "What the sender will do next" → "Not quite."; the Why says "The amount, the fee (Lesson 8) and the block's time stamp are written down") → **Coins arriving, coins leaving** (ten bars with a zero line and the title "RiverCoin, made up: daily net flow": five up, five down, the eighth long and amber with "−300", "day 1", "day 10" and "above the line in, below it out"; the text ends "The bars show ten made-up days."; _exchange flow_ tappable).
5. **Read a net flow** (the context "RiverCoin is made up. Its labelled exchange addresses took in 300 coins today and sent out 500."; four options; pick the first, "A net outflow of 200" → "Right." and the Why "Net flow is inflow minus outflow: 300 − 500 = −200 ..."; "A net inflow of 200", "A net flow of 800 (300 + 500)", "No net flow: they cancel out" → "Not quite.") → **How much sits there** (a long bar "RiverCoin, made up: 4,000 coins" with a short amber part, "600 at labelled exchange addresses", "3,400 elsewhere" and "600 ÷ 4,000 = 15%"; _circulating supply_ tappable; the text ends "The next card does the sum."; the 600 of 4,000 is on the picture and the next card).
6. **Math: share on exchanges** (the same bar; two steps "Divide | 600 ÷ 4,000 = 0.15" and "As a percent | 0.15 × 100 = 15%"; the answer says "15% of RiverCoin's coins sit at labelled exchange addresses.") → **The textbook, and its holes** (the ten bars again; the text ends "one day's net outflow of 300 was bigger than the 75 that the other nine days together took in.").
7. **Arrived at an exchange: what does it prove?** (the context "RiverCoin is made up. A post says 2,000 coins just reached an address labelled as an exchange's."; four options; pick the fourth, "Only that they arrived" → "Right." and the Why "The chain shows the arrival, nothing more ..."; "Their owner is selling them right now", "The price will fall after this", "A buyer is waiting on the other side" → "Not quite.") → **A tilt, and its flip** (three pairs of bars: "first 20" 60% and 50%, "next 20" 40% and 60%, "all 40" 50% and 55%; "amber: after a fall in the balance", "white: after a rise", "RiverCoin, made up · 40 stretches"; the text says "A tilt is a small lean." and ends "Too small to trust, not a rule.").
8. **Your call** (the post is back in Zoe's feed; four options; pick the second, "Write what she knows; check her plan" → "Right." and the Why "What she knows is small ..."; "Sell now, before the dump the post says is coming", "Short it: the post says a dump is coming", "Ignore every post and every number from now on" → "Not quite.") → **What did the count show?** (the context "RiverCoin's made-up count of 40 stretches, 30 days each."; the question "What does RiverCoin's count show?"; four options; pick the third, "A small tilt that flipped: not a rule" → "Right."; "It rose, a rule for the next 30 days", "Rising balances always came before a fall", "Falling balances did better in both halves" → "Not quite.") → the summary ("What anyone can look up", four lines; "Next up: Lesson 77, “What holders paid”.") and the close (five can-dos; the note "Find one post or headline that quotes a chain number. In your journal, write what the number shows and what it cannot say.").
9. Phone (390 px): no sideways scroll; the six new pictures sit inside the picture box with every caption inside its frame; the five lines of the explorer page and the ten bars do not run past their boxes.
10. Signed out, the landing page's path walk → Expect "Chapter 22 · 3 of 4 done" with one locked stop (Checkpoint: what the chain shows), the card not ticked (twenty-one cards carry the tick check); the FAQ says "Seventy-eight lessons in twenty-two chapters" and ends its list with "... what coins reaching an exchange do and do not tell you, how realized cap, MVRV and NUPL set today's value against what holders paid, and what SOPR and total value locked do and do not say" (from Lesson 78's build).

### Learning path — Chapter 22, Lesson 77 "What holders paid" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 21's checkpoints passed, on `http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade and no Try it screen: the app has no on-chain data (no realized cap, MVRV or holder numbers), so no practice tour fits and the close's note stands in. Since 2026-12-22.

1. Open the map → Expect chapter 22 "What the chain shows" with Lessons 76 to 78 built and one locked title (Checkpoint: what the chain shows). [learn.card.start] Lesson 77 "What holders paid" → Expect screen 1 of 19, **Down 22.8% in two days**: a real Bitcoin chart (daily candles from 11 November, cut at 4 December) with "58,934.20" above 2 December and "45,490.80" below 4 December; the text starts "Bitcoin closed at 58,934.20 on 2 December 2026" and ends "The chain lets us estimate it, and this lesson shows how."
2. **What you will learn** (four stops: Realized / cap · MVRV / and NUPL · Long-term / holders · Our / count; the four lines "What realized cap adds up, and what it leaves out" to "Why a tilt from a few stretches is not a rule") → **The sticker on every coin** (three books marked 8.00, 12.00 and 20.00, "ahead", "ahead" and "under water", "tag today: 15.00"; the text starts "Your paper profit (Lesson 1) is today's price against your Avg cost (Lesson 62)." and says the sticker is not what you paid ("under water" glossed as worth less than its sticker); under it the guide in glasses says "Think of it as a bookshop whose stickers show what it paid.") → **Realized cap** (two bars "market cap 4,500.00 / every coin at 15.00" and "realized cap 4,000.00 / each coin at its sticker"; _realized cap_ tappable; the text ends "The figures here are Bitcoin's only.").
3. **Which price?** (the context "PineCoin is made up."; four options; pick the second, "8.00, the price when it last moved" → "Right." and the Why "Realized cap counts each coin at the price of the day it last moved, so this coin is 8.00 ..."; "15.00, today's price", "0, because it was not sold today", "Its price on the day it was first created" → "Not quite.") → **MVRV** (a made-up line across a dashed "1.0", "above 1.0: worth more than the stickers", "under 1.0: worth less", "made-up values"; _MVRV_ tappable; the text ends "A past pattern, not a rule.").
4. **Math: three piles** (the two bars again; six steps "Pile one | 100 × 8.00 = 800.00", "Pile two | 100 × 12.00 = 1,200.00", "Pile three | 100 × 20.00 = 2,000.00", "Realized cap | 800.00 + 1,200.00 + 2,000.00 = 4,000.00", "Market cap | 300 × 15.00 = 4,500.00", "MVRV | 4,500.00 ÷ 4,000.00 = 1.125"; the answer says "1.125: today's value is 12.5% above what the stickers add up to.") → **Read the ratio** (the context "PineCoin is made up."; "PineCoin's MVRV is 0.80. What does that say?"; pick the third, "On average, coins are under their stickers" → "Right."; "80% of its holders are in profit, 20% in loss", "The price is about to rise from here", "The price is about to fall from here" → "Not quite.").
5. **NUPL: the same reading, another scale** (two scales: MVRV 0.5, 1, 1.5, 2 over NUPL −1, 0, 0.33, 0.5 joined by dashed lines, "NUPL = 1 − 1 ÷ MVRV" and "an MVRV of 1 is a NUPL of 0"; _NUPL_ tappable; the text ends "A tendency, for the whole network.") → **Math: market cap and realized cap** (the same scales; three steps "MVRV | 900 ÷ 1,000 = 0.90", "The gap, in millions | 900 − 1,000 = −100", "NUPL | −100 ÷ 900 ≈ −0.111"; the answer says "NUPL is about −0.111: roughly 11% of the market cap is paper loss, all together. We divide by 900, the whole market cap."; no real figure appears) → **MVRV of exactly 1** (PineCoin, made up; pick "0: paper profit and paper loss even out" → "Right.").
6. **Who holds, and for how long** (two rows of five coins: "recent buyers: sticker 14.00 / close to the price" in amber and "older holders: sticker 8.00 / far under the price"; "PineCoin, made up: 15.00 today"; _long-term holder_ tappable; the text says "about 155 days" and "one firm's line") → **Who falls under water first?** (four options; pick the first, "Only the recently moved coins" → "Right." and the Why "At 13.00, the recently moved coins are 1.00 under their 14.00 sticker ..."; "Both the recently moved and older coins", "Neither group is under water", "Only the older coins" → "Not quite.").
7. **Match: the term and what it says** (four boxes: Realized cap, MVRV above 1, NUPL below 0, Unmoved about 155 days; each matched to its meaning, wrong pairs → "Not quite." until all four are right) → **We counted: MVRV under 1** (five bars "100%", "60%", "90%", "100%", "50%" over "1" to "5" with the days 40, 150, 100, 10, 200, a dashed "all days 60%", "PineCoin, made up · 500 days under 1"; the text says "500 days with MVRV under 1, in five stretches", "330 of them (66%), against 60% on all days" and "−4%, −24%, +40% and −3%").
8. **Your call** (a friend says "The bottom is in. Buy with everything!"; four options; pick the third, "Treat it as one clue and check it against her plan" → "Right." and the Why "Under 1 has come with very different endings ..."; the other three → "Not quite.") → **What did our count find?** (the context "PineCoin's made-up count of days with MVRV under 1."; pick the second, "A tilt from five stretches: not a rule" → "Right."; the other three → "Not quite.") → the summary ("What holders paid", four lines; "Next up: Lesson 78, “Coins, profit and value locked”.") and the close (four "You can now" lines; the note "Make up one buy first, or pick a coin you hold in Assets. Write its Avg cost and today's price, say whether it is under water, and write one thing that number cannot tell you.").
9. Phone (390 px): no sideways scroll; the seven new pictures sit inside the picture box with every caption inside its frame; the rulers, the five bars and their days row do not run past their boxes.
10. Signed out, the landing page's path walk → Expect "Chapter 22 · 3 of 4 done" with one locked stop (Checkpoint: what the chain shows), the card not ticked (twenty-one cards carry the tick check); the FAQ said "Seventy-eight lessons in twenty-two chapters" (until Lesson 79; from Lesson 78's build).

### Learning path — Chapter 22, Lesson 78 "Coins, profit and value locked" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 21's checkpoints passed, on `http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade and no Try it screen: the app has no on-chain data (no SOPR, value-locked or exchange numbers) and no tour reads a closed trade's ratio, so the close's note stands in (practice tour pending: `own-price-ratio`). Since 2026-12-22.

1. Open the map → Expect chapter 22 "What the chain shows" with Lessons 76 to 78 built and one locked title (Checkpoint: what the chain shows). [learn.card.start] Lesson 78 "Coins, profit and value locked" → Expect screen 1 of 18, **Three coins moved today**: three coins "coin A", "coin B" and "coin C" under "SunCoin, made up", each with "sticker" 6.00, 14.00 and 5.00, an arrow (up, down, a level dash) and "today" 9.00, 11.00 and 5.00 with the words "up", "down" and "level"; the text starts "Three SunCoin coins moved today." and ends "did the day's moves come out ahead, behind or level?".
2. **What you will learn** (four stops: SOPR / and 1.0 · Thin / readings · Value / locked · A clue, / not a call; the four lines "What SOPR divides, and what 1.0 means" to "How to write a reading down: a clue, not a call") → **A till at closing** (a drawing of "spent for 12.00 + 15.00 + 10.00 = 37.00" over "worth before 10.00 + 20.00 + 8.00 = 38.00", "ratio 0.97" and "37.00 ÷ 38.00"; _SOPR_ tappable; the text starts "Closing a trade makes paper profit real (Lesson 1)." and asks what each moved coin was worth when spent against before; under it the guide in glasses says "Think of it as a till at closing" and ends "even to your own other wallet.").
3. **Math: three coins** (the till again; three steps "Value spent | 12.00 + 15.00 + 10.00 = 37.00", "Value before | 10.00 + 20.00 + 8.00 = 38.00", "SOPR | 37.00 ÷ 38.00 = 0.97"; the answer says "0.97: just under break even", "about 3% less" and "so 1.00: level, even with one winner and one loser. Fees left out.") → **Read the number** (the context "SunCoin is made up."; "A day's SOPR is 1.10. What is true?"; four options; pick the third, "The coins that moved sold, on average, about 10% above their last price" → "Right." and the Why "SOPR divides, for the coins that moved ..."; the other three → "Not quite.").
4. **The line at 1** (a made-up wavy line crossing a dotted "1.0" twice, "above 1: more than the last price", "below 1: less", "Made-up line, to show the 1.0 mark"; the text says "Some free sites publish a daily SOPR, often days late. We have not counted what followed a dip under 1, so we claim nothing about it.") → **Your own number** (two tags "Sold 45.00" over "Paid 50.00" and "ratio 0.90", "Made up"; the text starts "From Lesson 1: a closed trade makes your profit real." and says "Avg cost in Assets (Lesson 62)", "This app has no chain view" and "Spot fees (0.1% each way)").
5. **Your ratio** (the context "SunCoin is made up."; four options; pick the first, "1.10" → "Right." and the Why "33.00 ÷ 30.00 = 1.10 ..."; "0.91, paid ÷ sold", "3.00, the gap in price", "0.10, the gain only" → "Not quite.") → **Why one reading is thin** (a busy day of eight small bars "many coins, near 1.00" beside a quiet day of three bars and one tall amber bar "3 coins + 1 old", "1.56"; the text ends "Always say the date.").
6. **Put them side by side** (a drawing headed "SunCoin, made up": "MVRV 0.90" and "NUPL −0.111" joined by an amber bracket "one reading, two scales", "on exchanges: 8%", "net flow: up and down" and "a clue each, none says what comes next"; the text says five numbers are not five votes (Lessons 51 and 70) and lists the four steps of writing a reading down; no number is in the text, the picture is unchanged) → **Order: write a reading down** (four steps shown shuffled; the order "Say what the number counts", "Say what it cannot show", "Write its date and source", "Set it beside your plan and the chart" → "Right."; any other order → "Not quite.").
7. **Pick three: what a chain reading cannot show** (six tiles; the right three are "Who owns an address", "The next price" and "Trades matched inside an exchange"; "How much moved", "When it moved", "The fee paid" → "Not quite.") → **Value locked** (four bars: left "DefiLlama / all chains, real" with "3 Dec 66.10 bn" and "5 Dec 57.25 bn", right "SunCoin, made up / 1,000 coins" with "at 10.00 10,000.00" and "at 8.00 8,000.00", "down 13.4%" and "down 20%"; _total value locked_ tappable; the text says "read 22 December 2026: 66.10 billion dollars on 3 December, 57.25 billion on 5 December, down 13.4%, while Bitcoin and Ether each fell by more than 14% over the same two days (Bybit spot)").
8. **Math: coins, not value** (the same bars; four steps "Value before | 1,000 × 10.00 = 10,000.00", "Value after | 1,000 × 8.00 = 8,000.00", "Change | 8,000.00 − 10,000.00 = −2,000.00", "As a share | −2,000.00 ÷ 10,000.00 = −0.20"; the answer says "The value locked fell 20% with the same 1,000 coins inside.") → **What does a falling TVL say?** (the context "SunCoin is made up."; four options; pick the fourth, "It falls 40%, and nobody had to leave for that" → "Right."; the other three → "Not quite.").
9. **Your call** (a thread says "SOPR just dipped under 1. The bottom is in. Go all in with 10x leverage."; three options; pick the second, "Write the reading with its date and source, then check her plan" → "Right." and the Why "A dip under 1 says the coins that moved that day were spent ..."; the other two → "Not quite.") → the summary ("Coins, profit and value locked", four lines; "Next up: the checkpoint, “Checkpoint: what the chain shows”.") and the close (five can-dos; the note "Write one price you paid (or imagine paying) for a coin and today's price. Divide today's by what you paid, write the ratio, and write one thing that number cannot tell you.").
10. Phone (390 px): no sideways scroll; the eight new pictures sit inside the picture box with every caption inside its frame; the three coins, the till's two sums and the four bars with their labels do not run past their boxes.
11. Signed out, the landing page's path walk → Expect "Chapter 22 · 3 of 4 done" with one locked stop (Checkpoint: what the chain shows), the card not ticked (twenty-one cards carry the tick check); the FAQ says "Seventy-eight lessons in twenty-two chapters" and ends its list with "... and what SOPR and total value locked do and do not say".

### Learning path — Chapter 22's checkpoint "Checkpoint: what the chain shows" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 21's checkpoints passed and Lessons 76 to 78 done, on
`http://localhost:5173`. Since 2026-12-22.

1. Open the map → Expect the crown **Checkpoint: what the chain shows** after Lesson 78 in chapter 22, open to test out; no "coming soon" title in chapter 22.
2. Open the crown → Expect 10 questions, "1 / 10", four options each, each explained once answered, no second try, and no chart.
3. Answer three wrong, seven right → "Not yet", "7 of 10 right", a **Review Lesson N →** button for each lesson missed (Lessons 76 to 78). [checkpoint.retry] starts again.
4. Answer two wrong, eight right → "Checkpoint passed · 8 of 10 right", with "You know this chapter. Everything in it stays open to revisit, and the next chapter is open." (chapter 23 opens, from Lesson 79's build on 2026-12-22); [checkpoint.done] → the map with the crown ticked. Reload → still ticked (version 1 saved).
5. Signed out, the landing page's path walk → Expect chapter 22 with its checkpoint as a built stop, no locked stop, and the card ticked ("Chapter 22 · 4 of 4 done"); twenty-two cards carry the tick check (chapter 23, built lesson by lesson, is not ticked).
6. Phone (390 px): no sideways scroll.

### Learning path — Chapter 23, Lesson 79 "What memory forgets" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 22's checkpoints passed, on `http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade and no Try it screen: no tour for writing a note exists (practice tour pending: `practice-journal-note`), so the close's note stands in and no button is offered. Since 2026-12-22.

1. Open the map → Expect chapter 23 "Learn from your own trades" (green band) with Lesson 79 built and four locked titles (What to write down, Your numbers, Pattern or luck?, Checkpoint: learn from your own trades). [learn.card.start] Lesson 79 "What memory forgets" → Expect screen 1 of 17, **I'm up this month**: twelve chips on a line headed "SunCoin, made up, after fees", one tall green chip marked "+96.00" and two small green chips above the line, nine small red chips below it, and "3 wins" and "9 losses"; the text starts "“I'm up this month,” says Zoe." and ends "Who is right, her memory or the list? Let's find out." Berwyn stands in the picture.
2. **What you will learn** (four stops: A record / beats memory · What the app / already holds · Read it back, / change one · Twelve is / a small sample; the four lines "Why a record can beat a memory" to "Why twelve trades are a small sample") → **Math: what she forgot** (the twelve chips again; the text lists "Three wins: +96.00, +18.50, +22.00" and the nine losses; five steps "Wins added | 96.00 + 18.50 + 22.00 = 136.50", "First five losses | 21.00 + 14.50 + 18.00 + 12.00 + 25.50 = 91.00", "Last four losses | 16.00 + 19.50 + 13.00 + 20.50 = 69.00", "All losses | 91.00 + 69.00 = 160.00", "Net | 136.50 − 160.00 = −23.50"; the answer says "Three wins and nine losses leave Zoe 23.50 down. The 96.00 win is the one she remembers. The list says what the month was.").
3. **Pick the sum** (the context "Made-up SunCoin results, after fees."; Sam's eight results; four options "+74.00", "+10.00", "−64.00", "+138.00"; pick the second → "Right." and the Why "Add the wins (40.00 + 18.00 + 16.00 = 74.00) and the losses (12.00 + 15.00 + 14.00 + 10.00 + 13.00 = 64.00) ..."; any other → "Not quite.") → **A feeling is not a sum** (a balance with "feeling", "“I'm up”" and "list", "23.50 down" in red, "Zoe's month, made up" and "add up every line"; _selective memory_ tappable and nothing else; the text names "Goetzmann and Peles, 1997" and says "One study, about funds, not a law, and it does not say why.").
4. **Write it at the time** (two numbered lines "before the click: my reason" and "after the close: what I did", "fix a typo: yes" in green and "never change a reason" in red; _hindsight_ tappable; the text starts "From Lesson 15:", names Fischhoff and says "From Lesson 28, a line you wrote can be edited: fix a typo, never the reasons once you have seen the result.") → **Memory or record?** (four boxes “It feels like a good month”, “It only fell because of that headline”, “9 of 12 closed red”, “Bought at 8.60, stop planned at 8.40”, matched to A feeling, A story, A count and A written line; a wrong pair → "Not quite." until all four are right).
5. **What a record can show** (three boxes "Journal tab · newest 200 / your lines and the app's", "Closed P&L · newest 100 / closed trades" and "Balance History / balance before, after a close"; the text says the app shows no count per day or hour, that its times are your own clock's (convert to UTC, Lesson 19) and "your newest 200 journal lines, its own lines included, and 100 closed trades"). In the app, open the bottom panel: Journal tab, Closed P&L (Entry Price, Exit Price, Closed P&L columns) and Balance History (Balance Before, Balance After) → Expect each as drawn. → **Where is it?** (four boxes: the balance before and after a close, your reason for the trade, the exit price of a perpetual close, the line the app adds when an order fills; matched to Balance History, A line you type in the Journal, Closed P&L and The Journal tab).
6. **Read it back** (four rounded boxes "1 trade + write", "2 read", "3 change one", "4 trade again" with arrows round to the first, "the loop" and "read it back, or it is a diary"; _feedback loop_ tappable; Berwyn in glasses tells the analogy "Think of it as a fuel log in a car ..." which ends "It stops matching here: a car does not change because you read its log. You do, and that is the point.") → **Order the loop** (four steps shown shuffled; the order "Trade and write it down", "Read the last lines", "Pick one thing to change", "Trade again with that one change"; a wrong order → "Not quite." with the right order shown).
7. **Twelve is a small number** (no picture; the text says "From Lesson 28: a few trades prove little.", "Practice results are not real results either (Lesson 81)." and "Lesson 82 counts how many trades are enough to say more.") → **Pick three: a journal is for** (six tiles; the right three are "Seeing what you actually did", "Finding what repeats" and "Checking your memory against a list"; "Proving you were right", "Predicting next week's price" and "Showing off a streak" → "Not quite.").
8. **Your call** (the context "Zoe is sure she is up this month and wants to skip the list. Another SunCoin trade looks good today."; four options; pick the third, "Add up her 12 lines before deciding" → "Right." and the Why "The list takes a few minutes and settles it with a number ..."; the other three → "Not quite.") → **A line a day** (no picture; the text says a note on seven different days earns the "A week of notes" badge, ends "If trading or money is weighing on you, talk to someone you trust or a local money-advice service." and has no practice button) → the summary ("What memory forgets", four lines; "Next up: Lesson 80, “What to write down”.") and the close (five can-dos; the note "Write one line about the last trade you took, today, before you look at the result: what you did and why.").
9. Phone (390 px): no sideways scroll; the six new pictures sit inside the picture box with every caption inside its frame; the twelve chips, the three boxes of the map and the four loop boxes do not run past their frame.
10. Signed out, the landing page's path walk → Expect "Chapter 23 · 1 of 5 done" (until Lesson 80) with four locked stops (What to write down, Your numbers, Pattern or luck?, Checkpoint: learn from your own trades), the card not ticked (twenty-two cards carry the tick check); the FAQ said "Seventy-nine lessons in twenty-three chapters, by title:" (until Lesson 80) and listed the twenty-three chapter titles, then "Each chapter ends with a checkpoint (the newest chapter's is still to come)".

### Learning path — Chapter 23, Lesson 80 "What to write down" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 22's checkpoints passed, on `http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade: no tour for writing a line exists (practice tour pending: `practice-journal-note`), so the Try it card is text and no button is offered. Since 2026-12-22.

1. Open the map → Expect chapter 23 "Learn from your own trades" (green band) with Lessons 79 and 80 built (until Lesson 81) and three locked titles (Your numbers, Pattern or luck?, Checkpoint: learn from your own trades). [learn.card.start] Lesson 80 "What to write down" → Expect screen 1 of 19, **The line that says nothing**: two boxes, "A · Bought SunCoin, lost 15.61." and a longer "B · SunCoin, 14:00 UTC, made up" with seven lines ("Why in: a break over 8.15", "In 8.20, stop 8.00, target 8.60", "100 coins, I accept 20.00", "Why out: worry, sold at 8.06", "Result: −15.61 after fees", "Felt: rushed", "Plan kept: 4 yes, exit no"); the text starts "Zoe closed a made-up SunCoin trade at a loss." and ends "Which line can she learn from?" Berwyn stands in the picture.
2. **What you will learn** (four stops: The parts / of a line · App or / you · Five / answers · Tags to / count; the four lines "What a good journal line holds" to "A tag you can count, and a copy to keep") → **The parts of a line** (the same picture; the text lists the parts, names Lesson 17 and Lesson 28, and ends "It takes about thirty seconds.").
3. **Order: one trade, one line** (five steps shown shuffled; the order "The plan, before the order", "Any change while the trade is open", "How it ended, why, and the result after fees", "One word for the feeling, and the plan check", "A week later: read the line back with the others (Lesson 28)"; a wrong order → "Not quite." with the right order shown) → **What the app writes for you** (two columns "The app writes" with fills, stops and targets, closes with a P&L pill, and "Only you write" with your reason, your feeling, your plan check; the text says the lines the app writes cannot be edited (Lesson 28)).
4. **Match: whose line is it?** (four boxes "Spot sell SunCoin @ $… (qty: …), with a P&L pill", "Stop-Loss order placed — Sell SunCoin @ $…", "Bought because the hourly closed over the ceiling", "Felt rushed, skipped my check", matched to The app, when a trade closes · The app, when you set a stop · Only you: the reason · Only you: the feeling; a wrong pair → "Not quite." until all four are right). In the app, make a small spot buy and sell of any coin (SunCoin is made up) and open the Journal tab → Expect the app's own lines worded "Spot buy ...", "Spot sell ... @ $... (qty: ...)" with a P&L pill after a close, and the pencil only on your own lines.
5. **Five answers after the close** (five rows Entry, Stop, Size, Target, Exit, with "yes" on the first three and "no" on the last two, headed "five answers, made up"; _plan check_ tappable and nothing else; the text starts "From Lesson 28:") → **Read the five answers** (the context ends "It closed with a gain of 6.34 after fees."; four options; pick the third, "Two parts of the plan broke, whatever the gain" → "Right." and the Why "Three of five answers are yes and two are no ..."; the other three → "Not quite.").
6. **Tags: a word you can count** (one line "Bought over 8.15, calm" and three amber chips "SunCoin", "break", "14 UTC", "the coin · the setup · the hour"; _journal tag_ tappable; the text says the app has no tag field and the Journal shows the device's clock). In the app, open the Journal tab → Expect times on your own clock, no tag field. → **Pick three: worth a tag** (six tiles; the right three are "The coin", "The setup, such as a break or a bounce" and "The hour in UTC"; the other three → "Not quite.").
7. **One word for the feeling** (no picture; the text ends "Practice results differ from real ones (Lesson 81)." and has no help sentence) → **Half a journal** (six bars, three "a win, written down" and three dashed "a loss, left out", "half a journal").
8. **Which line can you learn from?** (the context "Four lines on the same made-up SunCoin trade."; four options; pick the second, the line with "Bounce off 8.45, 14:00 UTC. In 8.50, stop 8.30, 100 coins. Target hit: +38.22 after fees. Calm. Five yes." → "Right."; the other three → "Not quite.") → **Keep a copy** (no picture; the text starts "From Lesson 79: the Journal shows your newest 200 lines and the app your newest 100 closed trades."). In the app, open Settings, Data & Privacy → Expect **Export My Data** with a **Download JSON** button; the file holds the journal and closed trades and the profile details.
9. **Mark the chart too** (a price line with a dashed amber "entry" line and a dashed grey "stop" line, "drawn before the click"; the text says the app has no screenshot button). In the app, draw a horizontal line on the chart → Expect it stays on this device for that coin. → **Your call** (the context "Zoe bought SunCoin at 8.40 with a stop planned at 8.20 ..." and "−31.62 after fees"; four options; pick the third, "Write it in full, with the removed stop and a feeling word" → "Right." and the Why "The removed stop is the lesson in this trade ... about 21.64 after fees ..."; the other three → "Not quite.") → **Try it: write one line** (no practice button; open the Journal tab and add a note for one closed or made-up trade: reason, stop, target, size, how you came out, the result after fees, one word for the feeling, then the five plan-check answers; "A note holds up to 500 characters. Nothing is placed.") → the summary ("What to write down", four lines; "Next up: Lesson 81, “Your numbers”.") and the close (five can-dos; the note "In one word, how did my last trade feel?").
10. Phone (390 px): no sideways scroll; the seven new pictures sit inside the picture box with every caption inside its frame; line B's seven lines do not run past its box.
11. Signed out, the landing page's path walk → Expect "Chapter 23 · 2 of 5 done" (until Lesson 81) with three locked stops (Your numbers, Pattern or luck?, Checkpoint: learn from your own trades), the card not ticked (twenty-two cards carry the tick check); the FAQ said "Eighty lessons in twenty-three chapters, by title:" (until Lesson 81) and lists the twenty-three chapter titles.

### Learning path — Chapter 23, Lesson 81 "Your numbers" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 22's checkpoints passed, on `http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade and no Try it screen: no tour for reading closes exists (practice tour pending: `practice-read-closes`), so the close's note stands in and no button is offered. Since 2026-12-22.

1. Open the map → Expect chapter 23 "Learn from your own trades" (green band) with Lessons 79 to 81 built (until Lesson 82) and two locked titles (Pattern or luck?, Checkpoint: learn from your own trades). [learn.card.start] Lesson 81 "Your numbers" → Expect screen 1 of 21, **Three in four, still down**: four chips on a line headed "Lena, made up", three short green ones marked "win" and one tall red one marked "loss", then two grey bars "start" and "now" with "now" lower, and "wins most, balance lower"; no figures; the text starts "Lena trades on her practice account" and ends "Can a trader who wins most of her trades still be losing money?" Berwyn stands in the picture.
2. **What you will learn** (four stops: How often / you win · Results / in R · Average / per trade · Paper is / not real; the four lines "How often you win, and what that leaves out" to "Why paper numbers do not carry over one to one") → **A high win rate can still lose** (two rows of bars: account A "A · 75% won · 6 of 8" with "72.00 − 90.00 = −18.00" in red, account B "B · 40% won · 8 of 20 · +94.00"; the text works 6 × 12.00 = 72.00 and 2 × 45.00 = 90.00, says "(a 75% win rate)" and ends "they only show the arithmetic.").
3. **Why is she down?** (three options; pick "Her two losses added up to more than her six wins" → "Right." and the Why "Her six wins added up to 72.00. Her two losses added up to 90.00 ..."; the other two → "Not quite.") → **How often you win** (twenty bars headed "SunCoin, made up, after fees", eight green above the zero line and twelve red below it, each with its figure from "+38.00", "−25.00", "−22.50" to "−21.00", and "8 wins 367.00 · 12 losses 273.00" and "net +94.00" under; _win rate_ tappable; the text says a win is a trade that closed above zero after fees, "8 ÷ 20 = 40%", that the Win Rate box counts only the closes the app still keeps (the last 200 balance events) and "It says how often you win, not how much.") →
   **Math: win rate and sizes** (the same picture; three steps "Win rate | 8 ÷ 20 = 0.40", "Average win | 367.00 ÷ 8 = 45.875", "Average loss | 273.00 ÷ 12 = 22.75"; the answer says 40 trades in 100, a win averages 45.88 and a loss 22.75).
4. **Size the result in R** (a ruler headed "1R = the loss planned, 25.00" with dots at "+1.52R" ("+38.00 win"), "0", "−1.00R" ("−25.00 as planned") and "−1.50R" ("−37.50 past the plan"); _R multiple_ tappable; Pulin in glasses tells the analogy "Think of it as a ruler made from your planned loss. Where it stops matching: ...").
5. **Math: three trades in R** (the same ruler; three steps "A win | 38.00 ÷ 25.00 = 1.52", "A planned loss | −25.00 ÷ 25.00 = −1.00", "A loss past the plan | −37.50 ÷ 25.00 = −1.50"; the text names Lesson 21) → **Match: result to R** (four boxes +62.50, −10.00, +12.50, −31.25 matched to +2.50R, −0.40R, +0.50R, −1.25R; a wrong pair → "Not quite." until all four are right; the Why says a loss under 1R "often means an exit before the stop").
6. **The average per trade** (two bars "win side 18.35" and "loss side 13.65" with a bracket "4.70 a trade", and a strip with "33 in 100 to break even" and "40 won"; _expectancy_ tappable) → **Math: expectancy** (five steps "Win side | 0.40 × 45.875 = 18.35", "Loss side | 0.60 × 22.75 = 13.65", "Expectancy | 18.35 − 13.65 = 4.70", "Check by net | 94.00 ÷ 20 = 4.70", "In R | 4.70 ÷ 25.00 = 0.188"; the answer says about 0.19R).
7. **Read a list** (four options; pick the third, "On these 20, the average trade paid 4.70" → "Right."; the other three → "Not quite.") → **How often you must win** (the same picture; the text starts "From Lesson 22:" and says "22.75 ÷ 68.63 ≈ 0.33, or 33 wins in 100" and "She won 40. That gap, 7 in 100") → **Match: wins needed** (four boxes: wins the same size as, twice, three times and half the size of losses, matched to About 50, 33, 25 and 67 in 100; the Why checks 25 wins of 30.00 against 75 losses of 10.00) → **Edge, said carefully** (no picture; _edge_ tappable; the text says twenty trades cannot show an edge and that Lesson 82 counts how many it takes).
8. **Paper is not the real thing** (no picture; the text starts "From Lessons 13 and 14:", says "Fees come on every trade (Lesson 26).", "Practice trading is also called paper trading." and "Lesson 91 lists what practice leaves out.", names no fee rate, and ends "A real-money step is a separate decision, under your own country's rules.") → **Pick three: say it carefully** (six tiles; the right three are "On these 20 trades, my average was positive", "A high win rate can still lose money" and "My average could be luck"; "This proves I have an edge", "I will make 4.70 a trade from now on" and "Paper profit means real profit" → "Not quite.").
9. **Your call** (the context "Sam shows Zoe his practice account: 7 wins in 10 trades, a 70% win rate ..."; three options; pick the second, "Ask for his average win, loss and trade count" → "Right." and the Why "A win rate alone does not say whether his account is up ..."; the other two → "Not quite.") → **Count your own** (no picture, no practice button; the text names the Win Rate box, Realized P&L and the "Sell it and read the result" practice, Balance History (every change, spot or perpetual, last 200) and Closed P&L on USDT Perpetual (last 100, after more costs, "so its numbers can differ") and says the app has no expectancy or R). In the app, open the account summary and the bottom panel on a USDT Perpetual pair → Expect the Win Rate box, the Realized P&L figure, and the Closed P&L and Balance History tabs as the card names them; no expectancy or R anywhere. Then the summary ("Your numbers", four lines; "Next up: Lesson 82, “Pattern or luck?”") and the close (five can-dos; the note "What are my win rate, average win and average loss, and how many trades is that?").
10. Phone (390 px): no sideways scroll; the six new pictures sit inside the picture box with every caption inside its frame; the twenty bars with their figures, the two account rows and the ruler's four labels do not run past their frame.
11. Signed out, the landing page's path walk → Expect "Chapter 23 · 3 of 5 done" (until Lesson 82) with two locked stops (Pattern or luck?, Checkpoint: learn from your own trades), the card not ticked (twenty-two cards carry the tick check); the FAQ said "Eighty-one lessons in twenty-three chapters, by title:" (until Lesson 82) and lists the twenty-three chapter titles.

### Learning path — Chapter 23, Lesson 82 "Pattern or luck?" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 22's checkpoints passed, on `http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade and no Try it screen: no tour for reading closes exists (practice tour pending: `practice-read-closes`), so the close's note stands in and no button is offered. Since 2026-12-22.

1. Open the map → Expect chapter 23 "Learn from your own trades" (green band) with Lessons 79 to 82 built and one locked title (Checkpoint: learn from your own trades). [learn.card.start] Lesson 82 "Pattern or luck?" → Expect screen 1 of 19, **Twelve wins in twenty**: five amber bars on a line from 0% to 100%, headed "a fair flip, made up", labelled "10 trades · 2 to 8 wins", "20 trades · 6 to 14 wins", "50 trades · 18 to 32 wins", "100 trades · 40 to 60 wins" and "400 trades · 180 to 220 wins", each narrower than the one above, a small tick at half on every row, a white dot on the 20-trade bar and "dot: 12 wins in 20"; the text starts "Max picks buy or sell for each practice trade by flipping a coin." and ends "what to do when your own notes show a pattern." Berwyn stands in the picture.
2. **What you will learn** (four stops: Luck or / skill · How many / trades · Streaks / and falls · Change / one thing; the four lines "How often luck alone looks like skill" to "Change one thing, then count again") → **What luck alone does** (the same bars; the text says a fair coin flip is "a model, not the market", "about 1 time in 4 (25.2%)" for 12 or more wins in 20 and "2.8%" for 60 or more in 100).
3. **Pick the chance** (four options; pick the second, "About 1 time in 4" → "Right." and the Why "Counting every possible list of 20 flips, 12 or more wins turns up in 25.2% of them ... So Max's 12 wins is not rare ..."; the other three → "Not quite.") → **How wide is luck?** (the same bars; _sample size_ tappable; the text says at least 95 in 100 lists of 20 trades show 6 to 14 wins (30% to 70%), 40 to 60 with 100 trades and 180 to 220 with 400; Pulin in glasses tells "Think of it as tasting soup: ... Where it stops matching: soup is stirred, but trades change with the market.").
4. **Math: the range** (the same bars; six steps "Low, 20 trades | 6 ÷ 20 = 0.30", "High, 20 trades | 14 ÷ 20 = 0.70", "Width, 20 trades | 0.70 − 0.30 = 0.40", "Low, 400 trades | 180 ÷ 400 = 0.45", "High, 400 trades | 220 ÷ 400 = 0.55", "Width, 400 trades | 0.55 − 0.45 = 0.10"; the answer says "four times narrower", 10 trades give 2 to 8 wins, 50 give 18 to 32 and 100 give 40 to 60) → **Turn it around** (two amber bars headed "what the list cannot rule out", "9 wins in 20 · about 23% to 68%" and "90 wins in 200 · about 38% to 52%", a tick at half on each, a white dot at 45% on each, "50%" and "dot: the list's 45%"; the text names Clopper and Pearson, 1934).
5. **Read a win rate** (four options; pick the fourth, "It could be anywhere from 23% to 68%" → "Right." and the Why "9 of 20 is 45% for this list ..."; the other three → "Not quite.") → **Streaks are normal** (three bars headed "lists of 100 trades with the run": "5 in a row · 50% wins" 81.0%, "7 in a row · 50% wins" 31.8%, "5 in a row · 40% wins" 97.6%, and "if trades are independent"; _losing streak_ tappable; the text says "In Lesson 81's 20 trades the longest losing streak was 2.").
6. **Which streak is a warning?** (four options; pick the first, "Read the plan checks of those five trades" → "Right." and the Why "Somewhere in a list of 100 trades, a streak of 5 losses is common (81 in 100 lists, if trades are independent) ..."; the other three → "Not quite.") → **The fall from the top** (a white account line over 20 trades headed "SunCoin, made up · 20 trades": an amber dot "Peak 1,041.50 after trade 4", an amber dot "Low 977.00 after trade 9", a white dot "1,115.00 after trade 19", an amber bracket on the right between two grey dashed levels, "Fall 64.50 = 6.19%" and "climb back 6.60%"; _drawdown_ tappable; the text says the app shows none, so copy the Balance After of each close (Balance History), and "the biggest in the list"; Berwyn in glasses tells the hilltop analogy).
7. **Math: the fall** (the same picture; the text says the made-up 1,000.00 account risks 25.00 (2.5%) a trade, "more than Lesson 17's often 1% to 2%, chosen for readable numbers, not a suggestion", and calls 1,041.50 "the highest point so far"; five steps "Fall | 1,041.50 − 977.00 = 64.50", "Share of the peak | 64.50 ÷ 1,041.50 ≈ 0.0619", "As a percent | 0.0619 × 100 ≈ 6.19%", "Climb back | 64.50 ÷ 977.00 ≈ 0.0660", "As a percent, again | 0.0660 × 100 ≈ 6.60%"; the answer says the account ended 94.00 up and that open trades can fall further) → **Pick three: about drawdowns** (six tiles; the right three are "It is measured from the highest point so far", "A bigger fall needs a bigger climb back" and "A list that ends in profit can still contain one"; "It only counts losing trades", "A stop makes one impossible" and "It is the same as the loss on one trade" → "Not quite.").
8. **A pattern in your tags** (two tables side by side, "24 trades" and "120 trades", each with two grey bars filled red: "chased 5 of 6" 83% lost and "others 7 of 18" 39% lost, "chased 25 of 30" 83% lost and "others 35 of 90" 39% lost, with "luck alone" "15.5 in 100" and "4 in 100,000"; _journal tag_ tappable; the text starts "From Lesson 28:", says "chased" comes from Lesson 80, "15.5 times in 100" and ends "Check 10 useless tags and about 8 times in 10, one looks unusual: a clue, not proof.") → **More lines, same rates** (the same picture; "about 4 times in 100,000", "The rates did not change; the list did.").
9. **Your call** (the context "After 24 trades, Zoe's “chased” lines show 5 lost of 6, against 7 of 18 for the rest ..."; three options; pick the second, "Keep the tag, enter only at her price for 30 trades, count again" → "Right." and the Why "A gap this big shows up 15.5 times in 100 from luck alone ..."; the other two → "Not quite.") → **Order the review** (five steps to drag: a line after each close; a weekly read for what repeats; a monthly copy-out and count of win rate, average win and loss; pick one thing to change; keep it for the next 30 trades, then count again; a wrong order → "Not quite."; the Why names "the loop of Lesson 79" and says the app keeps the last 100 perpetual closes, 200 balance events and 200 journal lines). There is no "What a journal cannot tell you" card (Lesson 81 owns the paper-is-not-real card). In the app, open the Journal tab and Balance History → Expect the lines and the Balance After column the cards name; no drawdown, equity curve or tag count anywhere (a tag is just a word in your line, counted by hand). Then the summary ("Pattern or luck?", four lines; "Next up: the checkpoint, “Checkpoint: learn from your own trades”.") and the close (four can-dos; the note "Count your tags: how many lines carry each, and how many of them lost. What are the numbers, and how many trades is that?").
10. Phone (390 px): no sideways scroll; the six new pictures sit inside the picture box with every caption inside its frame; the five bar labels, the two account captions, the peak, low and 1,115.00 captions and the two tables' figures do not run past their frame.
11. Signed out, the landing page's path walk → Expect "Chapter 23 · 4 of 5 done" with one locked stop (Checkpoint: learn from your own trades), the card not ticked (twenty-two cards carry the tick check); the FAQ says "Eighty-two lessons in twenty-three chapters, by title:" and lists the twenty-three chapter titles.

### Learning path — Chapter 23's checkpoint "Checkpoint: learn from your own trades" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 22's checkpoints passed and Lessons 79 to 82 done, on
`http://localhost:5173`. Since 2026-12-22.

1. Open the map → Expect the crown **Checkpoint: learn from your own trades** after Lesson 82 in chapter 23, open to test out; no "coming soon" title in chapter 23.
2. Open the crown → Expect 10 questions, "1 / 10", four options each, each explained once answered, no second try, and no chart.
3. Answer three wrong, seven right → "Not yet", "7 of 10 right", a **Review Lesson N →** button for each lesson missed (Lessons 79 to 82). [checkpoint.retry] starts again.
4. Answer two wrong, eight right → "Checkpoint passed · 8 of 10 right", with "You know this chapter. Everything in it stays open to revisit." and the line "the next chapter is open." (chapter 24 opens, with Lesson 83 built); [checkpoint.done] → the map with the crown ticked. Reload → still ticked (version 1 saved).
5. Signed out, the landing page's path walk → Expect chapter 23 with its checkpoint as a built stop, no locked stop, and the card ticked ("Chapter 23 · 5 of 5 done"); twenty-three cards carry the tick check. The FAQ said "Eighty-two lessons in twenty-three chapters, by title:" (until Lesson 83) and no longer says the newest checkpoint is still to come.
6. Phone (390 px): no sideways scroll.

### Learning path — Chapter 24, Lesson 83 "Rules you can count" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 23's checkpoints passed, on `http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade and no Try it screen: no tour for a rule sheet exists (practice tour pending: `practice-rule-sheet`), so the Try it card is text and no button is offered. The app has no backtest, no R and no profit factor: the lesson says so by not offering any. Since 2026-12-22.

1. Open the map → Expect chapter 24 "Your rules, tested" (amber band) with Lessons 83 and 84 built (until Lesson 85) and three locked titles (Will it hold up?, Paper first, rules fixed, Checkpoint: your rules, tested). [learn.card.start] Lesson 83 "Rules you can count" → Expect screen 1 of 18, **Two plans, one chart**: two columns over the same five candles, headed "Zoe's plan" (buy when it looks strong, a "?" over every candle) and "Mia's plan" (a close above the highest price of the 20 days before, then buy at the next open, one amber arrow over the last candle), and "same chart, two plans"; the text starts "Zoe's plan says: buy when the coin looks strong." and ends "Whose friends buy on the same day?" Berwyn stands in the picture.
2. **What you will learn** (four stops: Rules / to count · One trade / in R · Wins vs / losses · Costs / count; the four lines "What makes a set of rules something you can count" to "Why costs come off the result") → **A system is rules on a sheet** (a sheet of five lines "1 Trigger (Lesson 61)", "2 Stop (Lesson 65)", "3 Exit (Lesson 66)", "4 Size (Lesson 17)", "5 What I skip", two people marked "=" and "same trades", "one sheet, two readers"; _trading system_ tappable; the text ends "Lesson 95 grows this sheet into a page for all your trades."; Pulin in glasses tells "Think of it as a recipe with grams, not “a pinch”. Where it stops matching: a sheet cannot make the market play along.").
3. **Match a feeling to a rule** (four pairs: "When it looks strong" to "A close above the highest price of the 20 days before", "A stop somewhere safe" to "A stop 4% under the entry", "Take profit when happy" to "Sell when the price is 8% over the entry", "A small size" to "Size = the loss you accept ÷ the stop distance (Lesson 17)"; all right → "Right."; a wrong pair → "Not quite.") → **Which line can you count?** (four options; pick the third, "Sell at the close of day ten, the buy day being day one, if no stop or target" → "Right." and the Why "The third line has a day, a price to read and a yes or no ..."; the other three → "Not quite.").
4. **One trade of the rule, in R** (a real Bitcoin spot daily chart, 25 June to 25 July 2025, with three dashed lines "Target 120,156.80", "20-day high 110,520.80" and "Stop 106,806.05", markers "Close" on 9 July, "Buy" on 10 July and "Target hit" on 14 July (the prices are in the text and the label); the text says "Hindsight, from Lesson 15", "735.50 over 110,520.80, the highest price of the 20 days before (the 20-day high)" and "reached during 14 July (high 123,260.20)"; if the history cannot load, the drawn fallback shows three lines "Target 120,156.80", "Entry 111,256.30", "Stop 106,806.05" with "+2.00R" and "−1.00R") → **Math: the trade in R** (the same chart; the text says the entry is the 10 July open, 111,256.30, the same as the 9 July close; five steps "Stop, 4% under | 111,256.30 × 0.96 = 106,806.05", "Target, 8% over | 111,256.30 × 1.08 = 120,156.80", "Risk per coin | 111,256.30 − 106,806.05 = 4,450.25", "Gain per coin | 120,156.80 − 111,256.30 = 8,900.50", "Gain in R | 8,900.50 ÷ 4,450.25 = 2.00"; the answer says +2.00R and −1.00R, before fees).
5. **Ten trades on a sheet** (ten bars headed "SunCoin, made up, in R": minus 1, plus 2, minus 1, minus 1, plus 2, minus 1, plus 1.5, minus 1, minus 1, plus 2, four green above the line and six red below it, a white running-total line ending at +1.5, "wins +7.5R · losses −6.0R", "total +1.5R", "line: the running total"; the text says "1.5 ÷ 10 = +0.15R" and "Ten trades say little (Lesson 82)").
6. **Which sheet is best?** (four options, Sheets A to D; pick the second, "Sheet B: wins 45% of trades, +2R each" → "Right." and the Why with the four sums +0.20R, +0.35R, 0.00R and +0.20R; the other three → "Not quite.") → **Wins against losses** (the same bars; _profit factor_ tappable; the text gives 7.5 ÷ 6.0, 1.25 before fees, beside +0.15R an average) → **Math: profit factor** (four steps "Three wins of 2.0 | 3 × 2.0 = 6.0", "Add the 1.5 win | 6.0 + 1.5 = 7.5", "Six losses of 1.0 | 6 × 1.0 = 6.0", "Profit factor | 7.5 ÷ 6.0 = 1.25"; the answer says 1.25, before fees).
7. **Costs come off in R** (no picture; the text says 0.1% on the buy and 0.1% on the sell, about 0.2%, "The stop distance is 1R" and 0.2 ÷ 4 = 0.05R a trade, "+2.00R becomes +1.95R and −1.00R becomes −1.05R", and "A real fill can be worse still (slippage)") → **A stop, after fees** (four options; pick the first, "−1.05R: the stop, and the fees on top" → "Right." and the Why "Filled at its price, the stop costs 1R ... Fees take another 0.05R"; the other three → "Not quite.") → **Pick the lines a sheet can count** (six tiles; the right three are "A trigger as a yes or no on a closed candle", "A stop as a price or a distance" and "A way out besides the stop, as a price or a day count"; "How sure I feel today", "What a friend says" and "A hunch about tomorrow" → "Not quite.").
8. **Your call** (the context "Zoe's sheet says: buy at the next open after a close above the highest price of the 20 days before. Part-way through the day, the price goes over that high ..."; four options; pick the fourth, "Wait for the close; if it closes over the high, buy at the next open" → "Right." and the Why "The sheet is about a close, not a wick (Lessons 32 and 39), and an order after it (Lesson 63) ..."; the other three → "Not quite.") → **Try it: write your sheet** (the Journal tab picture from Lesson 28; no practice button; the text says up to 500 characters in one line, the latest 200 lines "(Lesson 79)" and "copy the sheet into a notebook too"). In the app, open the bottom panel, the Journal tab, and add a note → Expect a line with your text, newest first; no R, profit factor or backtest anywhere. Then the summary ("Rules you can count", four lines; "Next up: Lesson 84, “Test it on the past”.") and the close (four can-dos; the note "What are my five lines: trigger, stop, exit, size and what I skip?").
9. Phone (390 px): no sideways scroll; the five new pictures sit inside the picture box with every caption inside its frame; the two plan columns' lines, the sheet's five lines and the ten bars' labels do not run past their frame.
10. Signed out, the landing page's path walk → Expect "Chapter 24 · 2 of 5 done" (until Lesson 85) with three locked stops (Will it hold up?, Paper first, rules fixed, Checkpoint: your rules, tested), the card not ticked (twenty-three cards carry the tick check); the FAQ says "Eighty-four lessons in twenty-four chapters, by title:" (until Lesson 85) and lists the twenty-four chapter titles.

### Learning path — Chapter 24, Lesson 84 "Test it on the past" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 23's checkpoints passed, on `http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade: no tour for a backtest or the Long Position box exists (practice tour pending: `practice-position-box`), so the Try it card is text and no button is offered. The app has no backtest, replay or R: the lesson says so. Since 2026-12-22.

1. Open the map → Expect chapter 24 "Your rules, tested" with Lesson 83 and Lesson 84 built (until Lesson 85) and three locked titles. [learn.card.start] Lesson 84 "Test it on the past" → Expect screen 1 of 21, **Two trades, one rule**: two real Bitcoin daily charts side by side, headed "Bitcoin, to 25 July" and "Bitcoin, to 30 September" (or, if the history cannot load, the drawn fallback of two panels: 10 Jul 2025 with Target 120,156.80, Buy 111,256.30, Stop 106,806.05 and "target hit: +2.00R", and 17 Sep 2025 with Target 126,135.90, Buy 116,792.50, Stop 112,120.80 and "stop hit: −1.00R"); markers "Close", "Buy" and "Target hit" on the left, "Buy" and "Stop hit" on the right (no close marker there: it covered the stop-hit label; short on purpose: the prices sat on the dashed lines); the text starts "Mia trusts the rule from Lesson 83." and ends "What would Zoe want to know before she trusts the rule?"
2. **What you will learn** (four stops: Test / the past · Log / each trade · Next / open · Read / the log; four lines "What a backtest is, and what it is not" to "How to read a log with the tools of Lessons 81 and 82") → **What a backtest is** (the Lesson 83 sheet of five lines; _backtest_ tappable; "The app has no backtester: you do it by hand."; Pulin in glasses tells "Think of it as a flight simulator: your controls, flown through old weather. Where it stops matching: tomorrow’s weather is not in the record.").
3. **Put a backtest in order** (five steps, shown shuffled; drag them to "Write the rules down and do not change them", "Walk the candles one at a time", "Log every trade with its R", "Take the fees off the whole log", "Read the log with Lessons 81 and 82"; all right → "Right."; a wrong order → "Not quite.") → **The rule we test** (the sheet; "sell at the close of the tenth day, the buy day counting as day one"; "A candle that reaches both counts the stop first: we cannot tell which came first.") → **The log, four rows** (a table of four rows: 10 Jul 111,256.30 14 Jul target +2.00; 14 Aug 123,319.00 14 Aug stop −1.00; 17 Sep 116,792.50 22 Sep stop −1.00; 2 Oct 118,584.00 10 Oct stop −1.00; "Net, one win in four" −1.00; the text says 102,329.50 against the 113,840.64 stop and "The full log has 63 trades.").
4. **Next open, not the level** (a flat dashed line "Level 110,520.80", a close "Close 111,256.30 = next open" above it with "735.50" and "0.67%"; _look-ahead_ tappable; the text says a level fill "buys only on days that later closed over it", "+0.12R a trade became +0.46R", "−0.17R became +0.48R" and that the level fill flatters) → **Which price may a backtest use?** (four options; pick the first, "The next candle’s open" → "Right." and the Why ending "The +0.46R appears only when a test buys the level on the days that later closed over."; the other three → "Not quite.").
5. **The run, Bitcoin** (63 narrow bars, 27 green up and 36 red down, a white running-total line ending at "+7.80R", "63 trades: 27 up, 36 down"; the text gives 63 trades, 27 wins, +0.12R a trade, +0.07R after fees, profit factor 1.23 and 1.13) → **Math: fees in R** (no picture; the text starts "How much did the fees take from that run?"; four steps "Fee a trade, in R | 0.2 ÷ 4 = 0.05", "Fees on 63 trades | 63 × 0.05 = 3.15", "R after fees | 7.80 − 3.15 = 4.65", "Share taken by fees | 3.15 ÷ 7.80 = 0.404"; the answer says about 40% and 4.64R, "4.6449") → **What is left after fees?** (four tiles; pick "Fees add up to 1.00R in all" and "About +1.00R is left" → "Right.") → **Three coins, three answers** (four pairs of bars: Bitcoin +0.12 and +0.07, Solana +0.22 and +0.17, Chainlink −0.17 and −0.22, all 195 +0.05 and 0.00; "solid: before fees · faded: after fees").
6. **Match a result to its reading** (four pairs: "Bitcoin: 63 trades, +0.12R before fees, +0.07R after" to "Positive but thin: fees take a large share"; "Chainlink: 69 trades, −0.17R a trade" to "Negative on this coin"; "All 195 trades: 0.00R after fees" to "The costs cancel the small edge"; "Five wins in six trades" to "Too few trades to say (Lesson 82)"; all right → "Right.") → **How far a result swings** (three bars: "63 trades: win rate 30% to 56%", "windows of 25: win rate 36% to 52%", "windows of 25: R −0.05 to +0.44", "one rule, 39 overlapping windows") → **A fall in the log** (a running-total line with "High +3.00R, trade 3, 9 Aug 2021", "Low −3.36R, trade 17, 16 Dec 2022", "fall 6.36R", "End +7.80R"; the text says "the log’s biggest drawdown: 6.36R, over 14 trades and 16 months", "before fees" on the windows, and 31 of 100 logs of 69 trades).
7. **What does this log show?** (four options; pick the third, "A log can dip far and still recover, so a short read can mislead" → "Right."; the other three → "Not quite.") → **Pick what an honest backtest does** (six tiles; the right three are "Fill at the next open", "Take the fees off" and "Log every trade the rule fires"; "Skip the trades I would not have taken", "Fill at the level" and "Keep only the coin that did best" → "Not quite.").
8. **Your call** (the context "Zoe runs her sheet over old candles and logs 12 trades (made up): 9 wins, a 75% win rate. A friend says: “That is a great rule. Start.”"; four options; pick the second, "Log more trades first, as 12 are too few to trust" → "Right." and the Why naming Lessons 82 and 81; the other three → "Not quite.") → **Try it: mark a past trade** (the Journal tab picture from Lesson 28; no practice button; the text says "Work out the trade’s R by hand: the gain ÷ the risk" before "On a computer, the Long Position tool in the left toolbar’s Forecast & Measure group"). On a computer, scroll a chart back, open the Forecast & Measure group in the left toolbar and draw a Long Position → Expect a box with entry, stop and target and a "Risk/reward ratio" line. Then open the bottom panel, the Journal tab, and add a note → Expect a line with your text, newest first; no R, log or backtest anywhere. Then the summary ("A test, honestly run", four lines; "Next up: Lesson 85, “Will it hold up?”.") and the close (four can-dos; the note "Take the rule I wrote in Lesson 83. What would the first row of its log say: the day, the buy, the exit and the R?").
9. Phone (390 px): no sideways scroll; the eight new pictures sit inside the picture box with every caption inside its frame; the two charts of the hook stay readable side by side (the Long Position tool is a computer step).
10. Signed out, the landing page's path walk → Expect "Chapter 24 · 2 of 5 done" (until Lesson 85) with three locked stops, the card not ticked; the FAQ says "Eighty-four lessons in twenty-four chapters, by title:" (until Lesson 85).

### Learning path — Chapter 24, Lesson 85 "Will it hold up?" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 23's checkpoints passed, on `http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade and no Try it screen: no tour for keeping candles aside exists (practice tour pending: `practice-keep-aside`), so no button is offered. The app has no backtest, replay or stress test: the lesson only teaches the idea. No real chart scene (all seven pictures are drawn). Since 2026-12-22.

1. Open the map → Expect chapter 24 "Your rules, tested" with Lessons 83 to 85 built (until Lesson 86) and two locked titles (Paper first, rules fixed, Checkpoint: your rules, tested). [learn.card.start] Lesson 85 "Will it hold up?" → Expect screen 1 of 19, **The best of two hundred**: two bars headed "average R a trade, made up", a green "+0.62R" labelled "best of 200, first 30 trades" and a flat "+0.00R" labelled "the same system, next 30 trades", "1,000 repeats"; the text "Picture 200 made-up systems with no edge (Lesson 81) ... On its next 30 trades, the best one averaged +0.00R." Continue.
2. **What you will learn** (four stops: Best / of many · Keep / some aside · What / if · Size / decides; the four lines "Why the best of many settings is flattered" to "Why the size of each trade decides whether you last") → **Best of many** (the same two bars; _overfitting_ tappable; Pulin in glasses: "Think of it as learning last year’s exam answers by heart ... It stops matching here: a market may repeat some habits, an exam never does.").
3. **Pick three: what you can tweak** (six tiles; the right three are "How many days back the high is measured", "How far under the entry the stop sits" and "How many times the stop the target sits"; "The result you hope to see", "The coin that did best" and "This morning’s mood" are wrong; all right → "Right."; a wrong tile → "Not quite.") → **One change at a time** (six bars headed "average R a trade, by stop": −0.17 over "2%" and 237, −0.08 "3%" 218, 0.00 "4%" 195, +0.10 "5%" 178, +0.19 "6%" 169, +0.09 "8%" 159, caption "stop, then trades · after fees"; the text names the target moving with the stop and "as in Lesson 82’s one change").
4. **Keep a stretch aside** (one bar split into "choose" and "kept aside" with the dates 5 Jul 2021, 31 Dec 2023, 20 Dec 2026; "best ten, average R" +0.24R and +0.14R; "the very best one" +0.25R and +0.07R; "127th of 504 there"; _out of sample_ tappable; "seven look-backs × six stops × four targets × three hold times" make the 504 sets; "Hindsight, Lesson 15").
5. **Read the shrink** (four options; pick the first, "Best of many is flattered; the later number is fairer" → "Right." and the Why "The first number was picked because it was the best of 504 ..."; the other three → "Not quite.") → **Not proof either** (the same split picture; "All 504 settings together averaged −0.08R on the first stretch, then −0.02R: the second stretch was friendlier to every rule", "The best ten share wide stops and big targets", "Lesson 84 had already looked at these candles", "a forward test, next lesson"; the 145 and 126 are gone).
6. **Fewer settings** (no picture; Lesson 65 named; "Pick the look-back from how long you plan to hold, not from a scoreboard") → **Which setting has a reason?** (four options; pick the second, "A stop just beyond the coin’s usual daily swing (Lesson 65)" → "Right."; the other three → "Not quite.").
7. **What if** (no picture; _stress test_ tappable; five steps in words: lock the rules, name the situation, find a past stretch, run the sheet, compare) → **Same rule, different years** (six bars headed "average R a trade, by year": −0.41 "2021" 14, −0.43 "2022" 27, +0.26 "2023" 49, +0.21 "2024" 48, −0.17 "2025" 28, −0.03 "2026" 29; two green above the line, four red below; "year, then trades · after fees"; the text says "2021 (from July)").
8. **The worst falls** (nine bars hanging from a line, headed "worst five-day falls, in %", labelled −28, −28, −25 under "Bitcoin", −59, −43, −32 under "Solana", −36, −33, −32 under "Chainlink"; six hollow, one green (Bitcoin's third), two red (Solana's first, Chainlink's third); "hollow: no trade open", "green +0.64R · red −1R stop"; the text says "three worst separate five-day falls", gives −28.2% to 16 June 2022, −58.6% to 9 November 2022, −35.7% to 12 May 2022, says the Bitcoin one is "a trade already closed by its time exit (+0.64R, before fees) before the drop", and "No cause named") → **Match: a worry to a question** (four pairs: "A 30% fall in five days" to "Does the loss stay near 1R, and how much worse can the fill be?"; "A flat month with no breaks" to "Does the rule trade at all, and how long does it sit idle?"; "Ten losses in a row" to "How far down is the account at my size?"; "A coin that doubles in a week" to "The target caps the win at 2R: what is left out?"; all right → "Right."; a wrong pair → "Not quite.").
9. **Size decides** (four bars headed "chance of falling to half": "about 0%" over 1%, "about 0.2%" over 2%, "about 14%" over 5%, "about 50%" over 10%, "share risked a trade", "made up, worked out exactly"; _risk of ruin_ tappable; the text says "we count that as ruin" and "In this made-up system, at 1% a trade: about 0%", "At 5%, 14 losses in a row are enough").
10. **Which size lasts?** (four options; pick the third, "10% a trade" → "Right." and the Why "The edge is the same, but the size sets how fast losses add up. In this made-up system, at 10% a trade ..."; the other three → "Not quite.") → **Your call** (the context "You ran the rule on 5.5 years of three coins. Moving the stop from 4% to 6% (the target moves with it) ... A friend says: “Adopt it today.”"; three options; pick the second, "Write 6% as a second copy of the sheet, test it on candles you have not looked at, then forward" → "Right." and the Why "The 6% was the best of six tries on the very same candles ..."; the other two → "Not quite.").
11. **Summary** (four lines, "Finish lesson") → close: "You can now ask whether a rule will hold up, not only whether it won. Next up: Lesson 86, “Paper first, rules fixed”." and the note prompt "Pick one “what if” for your sheet: a hard fall, a flat month or a long run of losses. What would the sheet do?"; Finish lesson → the map shows Lesson 85 done.
12. Phone (390 px): no sideways scroll; the seven new pictures sit inside the picture box with every caption inside its frame; the nine fall bars and their labels do not touch.
13. Signed out, the landing page's path walk → Expect "Chapter 24 · 3 of 5 done" (until Lesson 86) with two locked stops (Paper first, rules fixed, Checkpoint: your rules, tested), the card not ticked (twenty-three cards carry the tick check); the FAQ says "Eighty-five lessons in twenty-four chapters, by title:" (until Lesson 86).

### Learning path — Chapter 24, Lesson 86 "Paper first, rules fixed" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 23's checkpoints passed, on `http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade and no practice button: the app has no tour for a forward batch (practice tour pending: `practice-forward-batch`), and the Try it card is text. The app has no backtest, R view or alerts; the lesson only teaches the idea and points at the Journal tab, Win Rate box, Balance History, Closed P&L and Reset account. No real chart scene (all three pictures are drawn, the fourth is Lesson 28's Journal tab). Since 2026-12-22.

1. Open the map → Expect chapter 24 "Your rules, tested" with Lessons 83 to 86 built and one locked title (Checkpoint: your rules, tested; until the checkpoint). [learn.card.start] Lesson 86 "Paper first, rules fixed" → Expect screen 1 of 16, **One win in eight**: eight bars headed "Zoe’s first eight trades", one green "+2R" and seven red under "seven stops, −1R each", "−5R in all", "made up"; the text "Zoe wrote her rules, and the backtest of Lesson 84 won about 4 trades in 10 ... Is one win in eight proof of that? (The eight trades are made up.)" Continue.
2. **What you will learn** (four stops: Rules / frozen · Read / a batch · Check / first · Keep / numbers; the four lines "Why you freeze your rules for a batch of trades" to "What to keep before you reset the account") → **A test on live candles** (no picture; _forward test_ tappable; Pulin in glasses: "Think of it as a dress rehearsal on the real stage. It stops matching here: no paying audience, no real money.").
3. **Order: a forward test** (five steps, shown shuffled; drag them to "Write the sheet and freeze it for the batch", "Wait for the trigger on a closed candle", "Place the order with its stop, sized from the stop", "Write the result in R in the Journal tab", "After the batch, set the numbers against the backtest"; all right → "Right."; a wrong order → "Not quite.") → **Freeze it for a batch** (no picture; "−0.05R to +0.44R before fees, −0.10R to +0.39R after", "a batch of 25 trades: enough to read, few enough to finish", "42.9 in 100", "about 8 times in 100 (7.9%)", "Rare, not impossible", "A batch is a first look, not proof.") → **What the app keeps for you** (the Journal tab picture from Lesson 28; "the last 200 (Lesson 79)", "the Win Rate box (Lesson 81)", "Closed P&L", "Reset account clears the journal and history: copy your numbers first.").
4. **Reading a batch** (25 narrow bars headed "one batch of 25 trades, in R": nine green up, 16 red down, a white running-total line with two amber dots labelled "low −3.0R" and "ends +0.5R", "9 wins, 16 losses", "made up, rounded, fees in"; the text names "nine wins (six of +2.0R, three of +1.5R)" and "Deal 25 trades at random from Lesson 84’s Bitcoin log ... about 43 deals in 100 give +0.02R or less" (the 95% range is gone); six math steps "Six wins of 2.0 | 6 × 2.0 = 12.0", "Three wins of 1.5 | 3 × 1.5 = 4.5", "Win total | 12.0 + 4.5 = 16.5", "Loss total | 16 × 1.0 = 16.0", "Net R | 16.5 − 16.0 = 0.5", "Per trade | 0.5 ÷ 25 = 0.02"; the answer says "+0.02R a trade, fees in: close to flat") → **What does Zoe conclude?** (four options; pick the first, "Inside the normal swing: keep the sheet and run another batch" → "Right."; the other three → "Not quite.").
5. **Which gap is it?** (no picture; "four reasons"; "Your doing: a rule you broke, not the rule’s fault"; "a win that broke it is not (Lesson 28)"; the habit badges line is gone) → **Pick three: check first** (six tiles; the right three are "Did each entry match the written trigger?", "Was the size worked out from the stop?" and "Was the stop where the sheet put it?"; "Change the stop distance on the next trade", "Ask a friend if the rule works" and "Try another coin" → "Not quite.").
6. **Match: a gap to its cause** (four pairs: "A fill a little worse than the price you wrote" to "Slippage (Lesson 14)"; "A waiting order that never filled" to "A limit order waits for its price (Lesson 13)"; "A day the sheet said yes, but no order went in" to "A trigger you missed"; "A rush to buy before the close" to "A rule you broke: the sheet waits for the close (Lesson 83)"; all right → "Right.") → **A practice test has limits** ("Lesson 81 said practice results do not carry over one to one ... Lesson 91 lists what practice leaves out."; no country or dated line).
7. **Your call** (the context "Zoe’s 25-trade batch reads +0.02R a trade. A friend says: “Trade bigger, then it will count.”"; four options; pick the second, "Keep the rules frozen and run a bigger batch before any change" → "Right." and the Why naming Lessons 84, 85 and 82; the other three → "Not quite.") → **Try it: log a batch** (the Journal tab picture; no practice button; the text says "Batch 1: 25 trades, rules frozen, read after the last." and "copy your batch line and results into your own notebook too"). Open the Journal tab on the dashboard, press Add a note and save the line → Expect it in the list.
8. **Summary** (four lines, "Finish lesson") → close: "You can now follow your sheet in practice, one batch at a time ... Next up: the checkpoint, “Checkpoint: your rules, tested”." and the note prompt "Write your batch line: Batch 1, 25 trades, rules frozen, read after the last."; Finish lesson → the map shows Lesson 86 done.
9. Phone (390 px): no sideways scroll; the three new pictures sit inside the picture box with every caption inside its frame; the 25 bars and the two "low" labels do not touch.
10. Signed out, the landing page's path walk → Expect "Chapter 24 · 4 of 5 done" with one locked stop (Checkpoint: your rules, tested), the card not ticked (twenty-three cards carry the tick check); the FAQ says "Eighty-six lessons in twenty-four chapters, by title:" (until the checkpoint).

### Learning path — Chapter 24's checkpoint "Checkpoint: your rules, tested" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 23's checkpoints passed and Lessons 83 to 86 done, on
`http://localhost:5173`. Since 2026-12-22.

1. Open the map → Expect the crown **Checkpoint: your rules, tested** after Lesson 86 in chapter 24, open to test out; no "coming soon" title in chapter 24.
2. Open the crown → Expect 10 questions, "1 / 10", four options each, each explained once answered, no second try, and no chart.
3. Answer three wrong, seven right → "Not yet", "7 of 10 right", a **Review Lesson N →** button for each lesson missed (Lessons 83 to 86). [checkpoint.retry] starts again.
4. Answer two wrong, eight right → "Checkpoint passed · 8 of 10 right", with "You know this chapter. Everything in it stays open to revisit, and the next chapter is open." (chapter 25 opened with Lesson 87 on 2026-12-22); [checkpoint.done] → the map with the crown ticked and chapter 25 open. Reload → still ticked (version 1 saved).
5. Signed out, the landing page's path walk → Expect chapter 24 with its checkpoint as a built stop, no locked stop, and the card ticked ("Chapter 24 · 5 of 5 done"); twenty-four cards carry the tick check (chapter 25 follows, not ticked). The FAQ says "Ninety lessons in twenty-five chapters, by title:" (since Lesson 90).
6. Phone (390 px): no sideways scroll.

### Learning path — Chapter 25, Lesson 87 "After a loss" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 24's checkpoints passed, on `http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade and no practice button: the app has no tour for writing a feeling (practice tour pending: `journal-a-feeling`), and the close's task is text. The app has no mood field, cooldown, lock-out or streak counter; the lesson only points at the Journal tab. No real chart scene (all four pictures are drawn). Since 2026-12-22.

1. Open the map → Expect chapter 25 "Your feelings and your trades" (purple band) with Lessons 87 to 90 built and one locked title (Checkpoint: your feelings and your trades; until its checkpoint). [learn.card.start] Lesson 87 "After a loss" → Expect screen 1 of 15, **A stop that did its job**: two panels headed "Plan" (a note, "stop hit, plan kept", a red "−12.00") and "Urge" (a cursor over an amber "Buy" button), "made up"; the text starts "Zoe’s stop is hit. The SunCoin trade closes 12.00 down, made-up numbers." and ends "Why does a loss that was part of the plan still sting?" Continue.
2. **What you will learn** (four stops: Loss / pain · Win it / back · Chase / a loss · First / step; the four lines "Why a loss can feel bigger than a gain" to "A first step after a stop (Lesson 90 adds the full routine)") → **Feelings come with trading** (no picture; "From Lesson 81, practice results do not carry over one to one: fills, fees and feelings differ in a real account", no study citation, "Read on as things to watch for, not a verdict on you.") → **A loss can weigh more** (a balance, a coin "+100" in the left pan, a coin "−100" in the right pan, lower, "same size, different weight"; _loss aversion_ tappable; "Tversky and Kahneman, 1992: a median of 2.25, 25 students", "Later papers dispute", "not a law").
3. **How sure is it?** (four options; pick the third, "In many studies a loss weighs more than an equal gain; the size is argued" → "Right."; the other three → "Not quite.") → **Math: a bet that feels bad** (six steps: "Win, plain | 100 × 0.5 = 50", "Loss, plain | 80 × 0.5 = 40", "Net, plain | 50 − 40 = 10", "Loss, doubled | 80 × 2 = 160", "Loss, as felt | 160 × 0.5 = 80", "Net, as felt | 50 − 80 = −30"; the answer says "+10", "−30" and "a model of a feeling, not a measure of you").
4. **Getting back to even** (no picture; "only when a bet could erase the loss (Thaler and Johnson, 1990)", "Chicago Treasury-futures floor traders", "One group, one market", "the break-even wish") → **Revenge trading** (no picture; _revenge trading_ tappable; "From Lesson 25 ... Lena’s wish to double her size"; Pulin in glasses: "Think of it as digging out of a hole by digging faster ... Where it stops matching: a trade can also win.").
5. **Pick three: signs of a chase** (six tiles; the right three are "A size bigger than the plan", "Skipping the stop" and "A trade with no plan written"; "Writing one line", "Waiting for your setup" and "Keeping the planned size" → "Not quite.") → **Math: doubling after each loss** (four bars, 100, 200, 400 and 800, red, "risk doubled after each loss", "lost 1,500: 15% of 10,000", "four flat 1% bets: 400, 4%", "made up, fees left out"; four steps: "Losses 1 and 2 | 100 + 200 = 300", "Plus loss 3 | 300 + 400 = 700", "Plus loss 4 | 700 + 800 = 1,500", "Account left | 10,000 − 1,500 = 8,500"; the answer ends "A fall needs a bigger rise to climb back (Lesson 82).").
6. **The chase loop** (no picture; "chasing a loss, again and again", "Let the stop close the trade; do not reopen it by hand.", no poker or "tilt" line) → **Match: name the habit** (four pairs: "Revenge trading" to "A trade placed to win a loss back, not because the plan says so"; "Loss aversion" to "A loss that weighs more than an equal gain"; "The break-even wish" to "Wanting to get back to even, before any trade is placed"; "The chase loop" to "Rushed entries in a chain: each loss pushes the next entry"; all right → "Right.").
7. **Your call** (the context "Zoe’s planned SunCoin trade just hit its stop: 12.00 lost, made up. Now she sees another coin that looks obvious to her. She has no plan written for it, and she wants the loss back."; four options; pick the second, "Run the checklist first: with nothing written it says no, so she waits" → "Right." and the Why naming Lesson 28; the other three → "Not quite.").
8. **Summary** ("After a loss", four lines, "Finish lesson") → close: "You can now name loss aversion and revenge trading, and spot a chase in your own records. If trading or money is weighing on you, talk to someone you trust or a local money-advice service. Next up: Lesson 88, “Too sure, too busy”." and the note prompt "Look at your last closed trade in the Journal tab. Type one line: what you did next, and one word for how it felt. No trade yet? Write the line for the next one." On the dashboard open the Journal tab, press Add a note and save a line → Expect it in the list. Finish lesson → the map shows Lesson 87 done.
9. Phone (390 px): no sideways scroll; the four pictures sit inside the picture box with every caption inside its frame.
10. Signed out, the landing page's path walk → Expect "Chapter 25 · 4 of 5 done" with one locked stop (Checkpoint: your feelings and your trades), the card not ticked (twenty-four cards carry the tick check); the FAQ says "Ninety lessons in twenty-five chapters, by title:" and ends the list with "Your feelings and your trades" (since Lesson 90).

### Learning path — Chapter 25, Lesson 88 "Too sure, too busy" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 24's checkpoints passed and Lesson 87 done (any account where chapter 25 is open), on `http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade and no practice button: `find-the-fee` is a stop on the map, not a card's tour (practice tour pending), and the app has no alert, cooldown or mood field. No real chart scene (all three pictures are drawn). Since 2026-12-22.

1. Open the map → Expect chapter 25 with Lessons 87 to 90 built and one locked title. [learn.card.start] Lesson 88 "Too sure, too busy" → Expect screen 1 of 15, **Three in a row**: twenty small bars in order, nine green ones up and eleven red ones down from a line, one run of three green bars ringed in amber ("three wins in a row"), "20 trades, in order", "9 wins up, 11 losses down", "made up"; the text starts "Lena, a made-up trader, wins three trades in a row." and ends "What did three trades really prove?" Continue.
2. **What you will learn** (four stops: Win streak · Busy week · Hurry to join · Steady size; the four lines "Why a short winning streak proves little" to "A rule that keeps your size steady") → **A win feels like skill** (no picture; _overconfidence_ tappable; "(Moore and Healy, 2008)"; Berwyn in glasses: "Think of it as a forecaster who was right three days running and stops looking at the sky. Where it stops matching: ...").
3. **What did three wins prove?** (four options; pick the second, "Three trades cannot tell skill from luck." → "Right."; the other three → "Not quite.") → **Money that feels free** (no picture; "questions put to students, mostly about pretend money, and not in everyone (Thaler and Johnson, 1990)", "Your plan’s size does not change.") → **A run is not a pattern** (no picture; _losing streak_ tappable; "From Lesson 82: ... 81 of 100 lists of 100 trades", "Miller and Sanjurjo, 2018", no availability sentence).
4. **Math: three wins by luck** (the same twenty bars; four steps: "Chance of one win | 1 ÷ 2 = 0.5", "Two wins in a row | 0.5 × 0.5 = 0.25", "Three wins in a row | 0.25 × 0.5 = 0.125", "As a percent | 0.125 × 100 = 12.5%"; the answer says "12.5%", "anywhere in 20 trades: about 79 of 100 lists" and "luck alone makes streaks.") → **Pick three: honest about a win streak** (six tiles; the right three are "Three trades are too few to tell.", "Chance makes runs on its own." and "My size still comes from my plan."; the other three → "Not quite.").
5. **Too many trades** (no picture; _overtrading_ tappable; "Barber and Odean, 2000", "Old, American, one broker: a warning, not a law.") → **Math: a busy week’s fees** (the bus-ticket picture; four steps: "Fills a day | 4 × 2 = 8", "Fills a week | 8 × 5 = 40", "Fees added up, in % | 40 × 0.1 = 4.0%", "One round trip a week | 2 × 0.1 = 0.2%"; the answer says "About 4%", "3.9% exactly", "before spread and slippage (Lessons 12 and 14)" and "about 0.2%"; no practice button).
6. **A busy week, no bad trade** (four options; pick the first, "The fee on every buy and sell adds up." → "Right."; the other three → "Not quite.") → **The rush to join** (a queue of four people at a door, the first of them with a question mark above; no words in the picture; _FOMO_ and _fear and greed_ tappable; no Lesson 64 sentence; the card ends "Lesson 90 gives a short routine.").
7. **Your call** (the context "SunCoin closed yesterday at 10.00 and is up 11% today, at 11.10. Lena’s plan, written yesterday: limit buy at 9.20, stop at 8.80. A group chat says the coin is leaving without her."; four options; pick the third, "Leave the plan as written and let the order wait." → "Right." and the Why saying 2.30 a coin against 0.40, 5.75 times as much; the other three → "Not quite.").
8. **Summary** ("Too sure, too busy", four lines, "Finish lesson") → close: "You can now spot a win streak, a busy week and a rush for what they are, and keep your size and entry in your plan. Next up: Lesson 89, “Stories we tell ourselves”." and the note prompt "Think of the last time you wanted to jump into a move. Which line of your plan would you read first? No plan yet? Write the line for the next one." and, in "You can now", three lines (three wins prove little, a busy week’s fees, read your plan before a rush). Finish lesson → the map shows Lesson 88 done.
9. Phone (390 px): no sideways scroll; the three pictures sit inside the picture box with every caption inside its frame.

### Learning path — Chapter 25, Lesson 89 "Stories we tell ourselves" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 24's checkpoints passed and Lesson 88 done (any account where chapter 25 is open), on `http://localhost:5173/dashboard/spot/BTC/USDT`. Open the Order History tab (bottom panel) once to see the columns the “Check your own records” card names. No practice trade and no practice button (practice tour pending: `read-hold-times` does not exist), no real chart scene (all three pictures are drawn), no buy-or-sell question (that format needs a real chart to reveal). Since 2026-12-22.

1. Open the map → Expect chapter 25 with Lessons 87 to 90 built and one locked title (Checkpoint: your feelings and your trades; until its checkpoint). [learn.card.start] Lesson 89 "Stories we tell ourselves" → Expect screen 1 of 16, **Three days that agree** (Zoe at her notebook); the text starts "Zoe has a theory: after a big green day, the coin dips the next day." and ends "And what would her notebook tell her if she did not?" Continue.
2. **What you will learn** (four stops: Agree only · Winners only · Price paid · Own records; the four lines "Why we collect proof for what we already think" to "How to check your own records") → **Looking for proof** (no picture; _confirmation bias_ and _selective memory_ tappable; "(Nickerson, 1998, a long review)", "from Lesson 79", "A common fix, not a proven cure") → **Math: counting one group** (no picture; three steps: "Days in all | 3 + 5 + 2 = 10", "Agree, as a share | 3 ÷ 10 = 30%", "Disagree, as a share | 5 ÷ 10 = 50%"; the answer says "30%" group, "50%" group and "Lesson 82 counts how few").
3. **Match: what is each note?** (four notes to four boxes: "Day 3: big green day, next day down" = Supports; "Day 7: big green day, next day up" = Goes against; "Day 9: big green day, next day closed flat" = "Neither: a flat day"; "A chat post: “it always dips after green days” (no dates)" = "Cannot check: no dates"; a wrong match → "Not quite.") → **The ones you do not see** (a grid of 1,000 small dots, 16 amber and the rest grey, with the captions "1,000 traders", "16 green six months running", "984 are not on the list" and "made up: luck alone"; _survivorship bias_ tappable; "(Brown and others, 1992)"; Pulin in glasses: "Think of it as a wall of photos of lottery winners: ... Where it stops matching: ...").
4. **Math: luck makes a list** (the same dots; six steps: "Two months in a row | 0.5 × 0.5 = 0.25", "Three months in a row | 0.25 × 0.5 = 0.125", "Six months (3 + 3) | 0.125 × 0.125 = 0.015625", "Six months, of 1,000 | 1,000 × 0.015625 = 15.625", "Twelve months (6 + 6) | 0.015625 × 0.015625 ≈ 0.000244", "Twelve months, of 1,000 | 1,000 × 0.000244 ≈ 0.24"; the answer says "About 16 of 1,000", "about 1 game in 5 (22%)" and "This is a model") → **A page of winners** (four options; pick the second, "About 16 would do it by luck alone, and we never see the rest" → "Right."; the other three → "Not quite."; the Why says "984").
5. **What you already paid** (no picture; _sunk cost_ tappable; "(Arkes and Blumer, 1985)") → **Math: down since she bought** (a coin sinking below a wavy line with a tag "paid 10.00", then "now 7.00", a red "down 30%" and "made up, fees left out"; four steps: "What she paid | 100 × 10.00 = 1,000", "Worth now | 100 × 7.00 = 700", "Down by | 1,000 − 700 = 300", "Down, as a share | 300 ÷ 1,000 = 30%"; the answer ends "A fall needs a bigger rise to climb back (Lesson 82).").
6. **Match: the plan or the price paid** (four items to four boxes: "The price paid, 10.00"; "Her plan’s exit, 8.00"; "Today’s price, 7.00"; "“Wait until it is back to 10.00”"; the Why says the plan says sell and a stop order would have sold for her).
7. **Check your own records** (no picture; the card opens "No closed trades yet? Skip this card.", then asks "Some people sell winners fast and hold losers, waiting to get even (Lesson 87). Do you?"; open the Order History tab → Expect the columns Fill Price, Qty, Commission and Closing Time, listing the market on your chart only; the card says "The Journal also keeps a time on each line"; there is no hold-time column, as the card implies) → **Pick three: habits that fight these stories** (six tiles; the right three are "Write what would prove me wrong before I look", "Count the days that disagree too" and "Ask “would I buy it now, by my plan?”"; the other three → "Not quite.").
8. **Your call** (the context "A friend’s post says the coin will fall. It agrees with what Zoe already thinks, and she is about to sell. She has seen no day that goes against her idea."; four options; pick the third, "Write what would prove her wrong and look for a day that does" → "Right."; the other three → "Not quite.").
9. **Summary** ("Stories we tell ourselves", four lines, "Finish lesson") → close: "You can now check your own ideas against the days that disagree, and ask what the plan says instead of what you paid. Next up: Lesson 90, “Staying steady”." and the note prompt "Think of one idea you hold about a coin. In the Journal tab, type one line: what would prove my idea wrong? No idea yet? Write the line for the next one." and three "You can now" lines. On the dashboard open the Journal tab, press Add a note and save a line → Expect it in the list. Finish lesson → the map shows Lesson 89 done.
10. Signed out, the landing page's path walk → Expect "Chapter 25 · 4 of 5 done" with one locked stop; the FAQ says "Ninety lessons in twenty-five chapters, by title:".
11. Phone (390 px): no sideways scroll; the three pictures sit inside the picture box with every caption inside its frame (the dot grid is the busiest: its captions sit under the dots).

### Learning path — Chapter 25, Lesson 90 "Staying steady" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 24's checkpoints passed and Lesson 89 done (any account where chapter 25 is open), on `http://localhost:5173/dashboard/spot/BTC/USDT`. No practice trade and no practice button (practice tour pending: `journal-a-feeling` does not exist), no real chart scene (all three pictures are drawn, the Journal tab picture is Lesson 28's), no cooldown, lock-out or mood field in the app. Since 2026-12-22.

1. Open the map → Expect chapter 25 "Your feelings and your trades" (purple band) with Lessons 87 to 90 built and one locked title (Checkpoint: your feelings and your trades; until its checkpoint). [learn.card.start] Lesson 90 "Staying steady" → Expect screen 1 of 16, **A red candle**: a phone outline with one tall red candle and an amber "Close" button with a pointer over it, "one tall red candle" and "made up"; the text starts "Lena has a practice trade open." and ends "before the next red candle comes." Continue.
2. **What you will learn** (four stops: Notice / the urge · Pause / ten min · If-then / rule · Rest / a result; the four lines "What strong feelings do to quick decisions" to "Why one result is not your worth") → **Feelings and quick choices** (no picture; "Research on stress and decisions is mixed (Starcke and Brand, 2012, a review)", "A name for a feeling is not a diagnosis.", "a rule made calm and used in the moment", then "ten professional traders wore sensors" (Lo and Repin, 2002)) → **The ten-minute pause** (the Journal tab picture from Lesson 28; "From Lesson 18: notice the feeling, then pause. Name it in one word (Lesson 80).", "wait ten minutes", "Ten is our suggestion, not a studied number", "If the chance is gone, you missed one trade, not your plan.").
3. **Order: the pause** (five steps to drag: Notice the feeling · Name it in one word · Step away for ten minutes · Read your plan and checklist · Act only as the plan says; in the right order → "Right."; any other order → "Not quite." and the slots stay for another try) → **The if-then rule** (a card: "If", a tick, "down 2% today", an arrow, "Then", "stop for the day", a seat-belt strap with a buckle, "written before, like a belt"; _if-then rule_ tappable and its peek reads "One line written before ..."; "In a review of 94 tests ... (Gollwitzer and Sheeran, 2006), mostly outside trading"; Berwyn in glasses: "Think of it as buckling the seat belt before the drive. Where it stops matching: ...").
4. **Math: a day’s line** (the same card picture; four steps: "Risk per trade | 10,000 × 0.01 = 100", "Day limit | 10,000 × 0.02 = 200", "Stops that fit | 200 ÷ 100 = 2", "Account at the line | 10,000 − 200 = 9,800"; the answer says "200", "two stop-loss exits", "Fees (Lesson 26)", "slippage (Lesson 14)", "Review before tomorrow" and "An example, not advice.") → **Which rule can you follow?** (four options; pick the third, "If I lose 2% today, I stop for the day" → "Right."; the other three → "Not quite.").
5. **Tie your hands while calm** (no picture; "precommitment (Thaler and Shefrin, 1981)", "The app will not lock you out (Lesson 25)", "A stop order (Lesson 21) ... it starts when the price you set is reached, though it can fill at a worse price (Lesson 14)."; no tappable term) → **A result is not your worth** (the Journal tab picture; "A loss that followed your plan was a trade done right (Lesson 28)", "(Breines and Chen, 2012): a hint, not a proof", "Type one line in the Journal tab, then go on.").
6. **Match: a moment, a small rule** (four items to four boxes: "A red candle, and you want to click now" = "Wait ten minutes before the click"; "A run of wins, and you feel very sure" = Read the checklist; "A loss that still stings" = "Write one line about the hurt"; "A quiet chart, and you are bored" = Close the chart; all right → "Right.") → **If it weighs on you** (no picture, calm mood; "The calm you feel on practice trades may not hold when money is real (Lesson 81).", "talk to someone you trust or a local money-advice service", "a doctor or a local helpline", "chasing a loss (Lesson 87)"; no clinical manual named, no country line).
7. **Pick three: a calm week** (six tiles; the right three are "Write one Journal line after each trade", "Write your if-then line before you trade" and "Read your plan before the click"; "Raise my size after a win" replaces "Follow what others buy" among the wrong tiles; the other three → "Not quite.") → **Your call** (the context "Lena’s plan says she stops for the day at 2% down, the example of Lesson 25. By lunch she is down 2%, and a setup that fits her plan appears on screen. It looks good to her."; four options; pick the second, "Stop for the day, as her own rule says" → "Right."; the other three → "Not quite."; the Why names Lesson 87 and ends "An example, not advice.").
8. **Summary** ("Staying steady", four lines, "Finish lesson") → close: "You can now write an if-then rule, use the ten-minute pause after a red candle, and judge a trade by the plan. Next up: the chapter checkpoint, “Checkpoint: your feelings and your trades”." and the note prompt "In the Journal tab, type one if-then line of your own: a number or a price you can see, and one thing you will do. No trade yet? Write the line for the next one." On the dashboard open the Journal tab, press Add a note and save a line → Expect it in the list. Finish lesson → the map shows Lesson 90 done and the checkpoint still locked ("coming soon").
9. Signed out, the landing page's path walk → Expect "Chapter 25 · 4 of 5 done" with one locked stop (Checkpoint: your feelings and your trades), the card not ticked (twenty-four cards carry the tick check); the FAQ says "Ninety lessons in twenty-five chapters, by title:".
10. Phone (390 px): no sideways scroll; the red candle, the card and the peek sit inside the picture box with every caption inside its frame.

### Learning path — Chapter 25's checkpoint "Checkpoint: your feelings and your trades" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 24's checkpoints passed and Lessons 87 to 90 done, on
`http://localhost:5173`. Since 2026-12-22.

1. Open the map → Expect the crown **Checkpoint: your feelings and your trades** after Lesson 90 in chapter 25, open to test out; no "coming soon" title in chapter 25.
2. Open the crown → Expect 10 questions, "1 / 10", four options each, each explained once answered, no second try, and no chart.
3. Answer three wrong, seven right → "Not yet", "7 of 10 right", a **Review Lesson N →** button for each lesson missed (Lessons 87 to 90). [checkpoint.retry] starts again.
4. Answer two wrong, eight right → "Checkpoint passed · 8 of 10 right", with "You know this chapter. Everything in it stays open to revisit, and the next chapter is open." (chapter 26 follows it since Lesson 91, 2026-12-22; "More chapters are on the way." before); [checkpoint.done] → the map with the crown ticked. Reload → still ticked (version 1 saved).
5. Signed out, the landing page's path walk → Expect chapter 25 with its checkpoint as a built stop, no locked stop, and the card ticked ("Chapter 25 · 5 of 5 done"); twenty-five cards carry the tick check (chapter 26 follows it, not ticked). The FAQ says "Ninety-one lessons in twenty-six chapters, by title:" (since Lesson 91; "Ninety-four" since Lesson 94).
6. Phone (390 px): no sideways scroll.

### Learning path — Chapter 26's checkpoint "Checkpoint: before real money" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 25's checkpoints passed and Lessons 91 to 94 done, on
`http://localhost:5173`. Since 2026-12-22.

1. Open the map → Expect the crown **Checkpoint: before real money** after Lesson 94 in chapter 26, open to test out; no "coming soon" title in chapter 26.
2. Open the crown → Expect 10 questions, "1 / 10", four options each, each explained once answered, no second try, and no chart.
3. Answer three wrong, seven right → "Not yet", "7 of 10 right", a **Review Lesson N →** button for each lesson missed (Lessons 91 to 94). [checkpoint.retry] starts again.
4. Answer two wrong, eight right → "Checkpoint passed · 8 of 10 right", with "You know this chapter. Everything in it stays open to revisit. More chapters are on the way." (since Lesson 95, 2026-12-23, chapter 27 follows, so the screen also says "the next chapter is open."; before it, no such line); [checkpoint.done] → the map with the crown ticked. Reload → still ticked (version 1 saved).
5. Signed out, the landing page's path walk → Expect chapter 26 with its checkpoint as a built stop, no locked stop, and the card ticked ("Chapter 26 · 5 of 5 done"); twenty-six cards carry the tick check (chapter 27 follows it, not ticked). The FAQ says "Ninety-four lessons in twenty-six chapters, by title:" and ends the list "Before real money." ("Ninety-five lessons in twenty-seven chapters" since Lesson 95).
6. Phone (390 px): no sideways scroll.

### Learning path — Chapter 26, Lesson 91 "Practice money, real money" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 25's checkpoints passed (any account where chapter 26 is open), on `http://localhost:5173/dashboard/spot/BTC/USDT`, online (the real chart loads Bybit's daily candles). No practice trade and no practice button (practice tour pending: `read-the-fill` does not exist), no real order and no real money anywhere. Since 2026-12-22.

1. Open the map → Expect chapter 26 "Before real money" (green band) with Lessons 91 to 93 built and two locked titles (since Lesson 94: Lessons 91 to 94 built and one locked title, the checkpoint) (Check the place before the trade · Checkpoint: before real money; before Lessons 92 and 93 were built, locked titles read A fair check of your practice log and Money rules, written first). [learn.card.start] Lesson 91 "Practice money, real money" → Expect screen 1 of 17, **Eleven green weeks**: two rooms side by side, "Practice" and "Real", each with a coin and "same rules", the caption "same coin, made up"; the text starts "Zoe’s practice account has been green for eleven weeks. Then she moves to a real account, with the same coin and the same rules." and ends "(A made-up story, not advice.)" (no money amount). Continue.
2. **What you will learn** (four stops: Paper / money · What it / leaves out · Heavier / loss · What it / tells you; the four lines "What practice money is, and what it copies from a real market" to "What a paper result can and cannot tell you") → **Practice money, plainly** (the Buy and Sell picture; _paper trading_ tappable and its peek reads "Practising with simulated money at real market prices. In this app you start with 10,000 USDT and the prices follow Bybit’s live feed, but nothing real moves."; "From Lesson 1: a profit on screen is only on paper until you close the position.").
3. **What is real here?** (four options; pick the second, "The prices are real and the money is simulated" → "Right."; the other three → "Not quite." and Try again; the Why says "Fees are charged (Lesson 26)") → **What stays the same** (no picture; "0.1% each way on spot (Lesson 26)", "Bybit’s real rate (Lesson 26)", "when its price reaches the liquidation price (Lesson 20)", "check your own"; the maker and taker rates and the mark price are out since the review of 2026-12-23).
4. **What practice leaves out** (no picture; starts "Practice is simpler than real trading, and each simplification can make a result look kinder."; "Start with orders.", one price (Lesson 14), a waiting order all at once "as if nobody were ahead of you (Lesson 13)") → **Liquidation and reset** ("the bankruptcy price … no insurance fund (Lesson 20)", then "Reset account brings back 10,000 USDT and clears your journal and history. Copy your numbers first (Lesson 86).") → **Match: practice and real** (four items to four boxes: "A market order fills in full at the best price" = "A real big order can use several prices (Lesson 14)"; "A limit order fills when the last price reaches it" = "On a real exchange, orders ahead of yours can fill first"; "A liquidation settles at the bankruptcy price" = "A real one goes through the order book, with an insurance fund behind it"; "Reset account" = "A real account has no reset button"; all right → "Right.", and the Why says "copy your numbers before a reset (Lesson 86)").
5. **The same fall, real prices** (a real Bitcoin daily chart, 15 November to 8 December 2026, with markers "58,934.20, made-up buy" above the candles on 2 December and "43,081.30" below them on 5 December (no 4 December marker here: it sat one candle from the 5 December label; the Your call chart keeps "45,490.80" below the 4 December candle); the text says the closes 58,934.20, 52,851.10, 45,490.80 and 43,081.30 "(daily closes, UTC)" and "not a fill anyone got". Offline, the drawn picture of four bars with the same four closes and "down 26.9%" replaces the chart) → **Math: paper or real, the same sum** (the same chart; four steps: "Price fall | 58,934.20 − 43,081.30 = 15,852.90", "Share of the start | 15,852.90 ÷ 58,934.20 ≈ 0.2690", "As a percent | 0.2690 × 100 = 26.9%", "On 500.00 | 500.00 × 0.2690 = 134.50"; the answer says "About 27%", "134.50 USDT", "before fees").
6. **The same sum, a heavier room** (the two-rooms picture again; "Lesson 87 said a loss tends to weigh more than an equal gain, and that later studies dispute how big the effect is", "So the same number may weigh more with real money for some people: a pattern, not a diagnosis"; the analogy "Think of it as practising a speech in an empty room" with "Where it stops matching: not everyone is shaken by a crowd or real money.", Pulin in glasses; no tappable term) → **Pick three: what paper tells you well** (six tiles; the right three are "Whether you followed your own plan", "Whether your size matched your loss rule" and "How our order forms work"; the other three → "Not quite.").
7. **A result is not a forecast** (no picture; "A paper result is not a forecast", "another fee tier", "Paper results do not carry over one to one (Lesson 81).", "write the answer down") → **What can you say?** (the question "A paper trader earned 4.2% in a quiet month (made up; 420.00 on 10,000.00). What can she say?"; four options, pick the third, "Her plan did well that month, and that is all it shows" → "Right."; the other three → "Not quite.").
8. **Your call** (a frozen real chart ending 4 December with a dashed line labelled "close line, made-up plan" at 52,000; the plan text "sell after a daily close under 52,000.00. That is a close line, not a stop order. The chart is frozen on 4 December: the day closed at 45,490.80."; Buy and Sell; Sell → "Right." and the chart plays on to 8 December with "What happened next (the plan doesn’t depend on it)"; Buy → "Not quite." and Try again; the Why names the stop order of Lesson 21, the 3 December low of 50,848.00 and the 3 December close of 52,851.10 (the 5 and 6 December ending is out), and says "A made-up plan, not advice.").
9. **Summary** ("Practice money, real money", four lines, "Finish lesson") → close: "You can now say what practice money copies, what it leaves out and what a paper result can show. This course teaches practice: it gives no advice and no price targets, and it never asks you to use real money. Check your own country’s rules before any real step. Next up: Lesson 92, “A fair check of your practice log”." and the note prompt "In the Journal tab, type one line: which practice habit might be hardest to keep if the money were real? No habit in mind yet? Write the line for your next trade." and three "You can now" lines. On the dashboard open the Journal tab, press Add a note and save a line → Expect it in the list. Finish lesson → the map shows Lesson 91 done.
10. Signed out, the landing page's path walk → Expect "Chapter 26 · 3 of 5 done" with two locked stops (since Lesson 94, 2026-12-22: "4 of 5 done" with one locked stop, the checkpoint), the card not ticked (twenty-five cards carry the tick check); the FAQ says "Ninety-three lessons in twenty-six chapters, by title:" ("Ninety-four" since Lesson 94) and ends the list "Your feelings and your trades; Before real money."
11. Phone (390 px): no sideways scroll; the two-rooms picture, the four-bar picture (if the chart cannot load) and the peek sit inside the picture box with every caption inside its frame; the real chart and its markers fit the card.

### Learning path — Chapter 26, Lesson 92 "A fair check of your practice log" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 25's checkpoints passed and Lesson 91 done (any account where chapter 26 is open), on `http://localhost:5173/dashboard/spot/BTC/USDT`, online (two real charts load Bybit's daily candles). No practice trade and no practice button (practice tour pending: `count-your-trades` does not exist), no real order and no real money anywhere. Since 2026-12-22.

1. Open the map → Expect chapter 26 "Before real money" (green band) with Lessons 91 to 93 built and two locked titles (since Lesson 94: Lessons 91 to 94 built and one locked title, the checkpoint). [learn.card.start] Lesson 92 "A fair check of your practice log" → Expect screen 1 of 17, **Same total, two shapes**: two rows of six bars, "Lena · total +6.0 · worst −0.5" (+2.0, +1.5, −0.5, +1.0, +1.8, +0.2) and "Zoe · total +6.0 · worst −6.0" (+8.0, −5.0, +7.0, −6.0, +4.0, −2.0), each losing month red and also labelled "loss"; the text starts "Lena and Zoe each keep a practice account for six months. Each ends up with 6.0 points, the six monthly results in percent added (made up)." and ends "Is the total enough to say that? Hold the question." Continue.
2. **What you will learn** (four stops: What the / weeks held · Enough / trades · Rate, size / worst run · Write it / down; the four lines "What the weeks held, not how many" to "Write your tests, a decision and a date") → **Time is not the test** (a real Bitcoin daily chart, 4 July to 20 December 2026, with a marker "quiet: 2.25% a day" above the candles on 5 July and "fast: 6.56% a day" below them on 20 November; the text says "We know of no study or rule that sets one", "2.25% (Lessons 19 and 24)", "+1.7%", "6.56% a day, and −21.2%" and "One coin, measured by us". Offline, the drawn picture of two bars, 2.25% a day and 6.56% a day, with "moved +1.7%" and "moved −21.2%" replaces the chart).
3. **What does a quiet log show?** (four options; pick the second, "His trades paid on quiet days; fast days are untested" → "Right."; the other three → "Not quite." and Try again; the Why names "a wider stop and a smaller size (Lesson 24)") → **Enough trades** (a short list of dots beside a longer one with the same share lit, "same pattern, made up"; _readiness check_ tappable and its peek reads "A short written list of tests you set for yourself, such as enough trades, a plan kept and a bad stretch survived, with a date to review it. It helps you decide. No one can confirm it for you, and not yet is a fine answer."; the analogy "Think of it as a pilot’s list before take-off, written on a calm day." with "Where it stops matching: no one inspects yours, so you do.", Pulin in glasses).
4. **What can six of eight say?** (the question "In a quiet two weeks Zoe closes 8 paper trades and wins 6 (made up). What can she say?"; four options, pick the third, "Eight trades are too few to tell skill from luck" → "Right."; the Why says "6 or more wins in 8 about 14 times in 100 (37 of 256 lists)" and "a model, not the market"; the other three → "Not quite.") → **Math: under half wins, still pays** (a green block "wins 288.00" over a red block "losses 150.00", "9 × 32.00", "15 × 10.00", "net 138.00 over 24 trades", "made up, after fees"; six steps: "Share of wins | 9 ÷ 24 = 0.375", "Share of losses | 15 ÷ 24 = 0.625", "Win part | 0.375 × 32.00 = 12.00", "Loss part | 0.625 × 10.00 = 6.25", "Take away | 12.00 − 6.25 = 5.75", "Check by net | 138.00 ÷ 24 = 5.75"; the answer says "37.5%", "5.75", "Lesson 22 compared reward against risk" and "a small lean, not a promise").
5. **The worst fall** ("From Lesson 82"; the running total 8, 3, 10, 4, 8, 6; "a total alone is not enough") → **Which fall is the worst?** (four options; pick the second, "From 10 down to 4, in the middle" → "Right." and the Why "From 10 to 4 is a fall of 6, the larger one"; the others → "Not quite.") → **Math: the worst fall, real** (a real Bitcoin daily chart, 20 June to 20 December 2026, with "peak 86,616.30" above the candles on 21 September and "low 43,081.30" below them on 5 December; the text starts "Now a real fall: Bitcoin’s six months, closes only."; four steps: "Fall | 86,616.30 − 43,081.30 = 43,535.00", "Share of the peak | 43,535.00 ÷ 86,616.30 ≈ 0.5026", "As a percent | 0.5026 × 100 ≈ 50.3%", "Double the low | 43,081.30 × 2 = 86,162.60"; the answer says "about half", "a little more than double", "46.4% under that peak" and "a coin you hold, not an account"; offline, the drawn picture of two bars 86,616.30 and 43,081.30 with "down 50.3%" replaces the chart) → **How you acted** (the journal-lines picture; "(Lesson 28)", "(Lesson 80)", "A loss that followed the plan is a trade done right (Lesson 28)", "The app counts none of this for you.", "(Lesson 25)", "Lesson 90’s").
6. **Pick three: signs of a fair check** (six tiles; the right three are "Most Journal lines show the plan kept", "The log includes a bad stretch" and "The loss she accepts was written before each trade"; the other three, "One big profit week", "A streak of five wins" and "Having read many charts" → "Not quite."; the Why ends "Even a fair check shows a paper result.") → **If your account fell** (no picture; "From Lesson 27: your risk tolerance is how big a swing you can sit through and still follow your plan.", "Paper can hide it, because the money is not yours (Lesson 91).", "No one can confirm your answer, this course included.").
7. **Order: a readiness review** (five steps to drag: Write your tests and a trade count · Count the closed trades in the period · Read rate, size and worst stretch against your tests · Write the decision: yes, not yet or never · Write the next review date; in the right order → "Right."; any other order → "Not quite." and the slots stay for another try; the Why names "(a kind of hindsight, Lesson 15)", "(Lesson 79)" and "(Lesson 80)").
8. **Your call** (the context "Lena has closed 18 paper trades in a two quiet weeks, up 9.3% in all (made up). A friend says, “You are ready.” Her written tests asked for more trades and a stretch that was not quiet."; three options; the second, "Say eighteen quiet trades cannot settle it, and set a review date" → "Right."; the other two → "Not quite." and Try again; the Why says "not yet is a fine answer; so is never" and "(Lesson 81)").
9. **Summary** ("A fair check of your practice log", four lines, "Finish lesson") → close: "You can now judge a practice log fairly and write down a decision with a date to review it. Next up: Lesson 93, “Money rules, written first”." and the note prompt "In the Journal tab, type one line: how many closed trades you have, and how many you will wait for before you decide. Closed P&L lists your closes. No closed trades yet? Write the count you will wait for." and three "You can now" lines. On the dashboard open the Journal tab, press Add a note and save a line → Expect it in the list. Finish lesson → the map shows Lesson 92 done.
10. Signed out, the landing page's path walk → Expect "Chapter 26 · 3 of 5 done" with two locked stops (since Lesson 94, 2026-12-22: "4 of 5 done" with one locked stop, the checkpoint), the card not ticked (twenty-five cards carry the tick check); the FAQ says "Ninety-three lessons in twenty-six chapters, by title:" ("Ninety-four" since Lesson 94) and ends the list "Your feelings and your trades; Before real money."
11. Phone (390 px): no sideways scroll; the month bars, the dots, the two blocks, the two-bar fallbacks and the peek sit inside the picture box with every caption inside its frame; both real charts and their markers fit the card.

### Learning path — Chapter 26, Lesson 93 "Money rules, written first" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 25's checkpoints passed and Lessons 91 and 92 done (any account where chapter 26 is open), on `http://localhost:5173/dashboard/spot/BTC/USDT`. No chart scene (every picture is drawn), no practice trade and no practice button (practice tour pending: `live-size-practice` does not exist), no real order and no real money anywhere. Since 2026-12-22.

1. Open the map → Expect chapter 26 "Before real money" (green band) with Lessons 91 to 93 built and two locked titles (since Lesson 94: Lessons 91 to 94 built and one locked title, the checkpoint) (Check the place before the trade · Checkpoint: before real money). [learn.card.start] Lesson 93 "Money rules, written first" → Expect screen 1 of 16, **The same rule, a smaller account**: two bars, "practice, 10,000.00" with "100.00" and "small account, 750.00" with "7.50", the second bar about 13 times shorter, "both are 1%, made up"; the text starts "Lena’s practice account holds 10,000.00 USDT, and her rule risks 1% a trade: 100.00." and ends "Which one is easier to stay calm through when a trade goes wrong?" Continue.
2. **What you will learn** (four stops: Risk / capital · Small / account · Review and / growth · Rule and / reason; the four lines "What money you can afford to lose means, and what it does not" to "Why every rule needs its reason beside it") → **Money you can afford to lose** (an envelope with a bill and a coin, "a hobby envelope", "empty: the hobby pauses", "the rent is still paid, made up"; the text starts "From Lesson 7 and Lesson 29:", _risk capital_ is tappable and its peek reads "Money whose loss would not touch your rent, food, bills or debts, or keep you awake. No amount is right for everyone."; it says "You can lose all you put in." and "If trading or money is weighing on you, talk to someone you trust or a local money-advice service."; the analogy "Think of it as a hobby envelope" with "Where it stops matching: an envelope cannot lose a fifth in a day.", Berwyn in glasses).
3. **Which is risk capital?** (four options; pick the second, "Money whose loss would not touch a bill" → "Right."; the other three → "Not quite." and Try again; the Why says "No amount is right for everyone") → **Math: one rule, two sizes** (the Lesson 17 picture, the loss you accept divided by the stop distance; four steps: "Practice risk | 10,000.00 × 0.01 = 100.00", "Practice size, 4% stop | 100.00 ÷ 0.04 = 2,500.00", "Small account risk | 750.00 × 0.01 = 7.50", "Small account size | 7.50 ÷ 0.04 = 187.50"; the answer says "187.50 instead of 2,500.00, about 13 times smaller" and "Made up, not advice").
4. **Math: a flat cost hurts small** (two bars, "a small amount, 100.00" with "1%" and "a large amount, 2,000.00" with "0.05%", "the same flat 1.00, made up", "20 times the share"; the text says "(Lesson 27: the dollars change, the percent does not)" and "does not depend on the amount you send (Lesson 8)"; four steps from "1.00 ÷ 100.00 = 0.01" to "0.0005 × 100 = 0.05%"; the answer says "20 times the share" and "A percent fee, like the 0.1% trade fee of Lesson 26, takes the same share at any size") → **Which share is bigger?** (four options; pick the third, "2% of 50.00, 0.2% of 500.00" → "Right."; the Why says "1.00 ÷ 50.00 = 0.02" and "the 20% and 2% slip a decimal").
5. **Review dates, written first** (a month of dots with one circled day, "review date: change a rule only here", "not on a bad day"; "as in Lesson 82’s monthly count", "an if-then line from Lesson 90", "Lesson 25’s day and week limits") → **Growing the size** (a ladder of three steps, size 1 "start", size 2 and size 3 "a review", "one rung at a time, made up"; _size step_ is tappable and its peek reads "A written step for when your size may grow, changed only at a review, never after a win or to win a loss back."; the text says "A win or a loss on its own never moves it: only a written review does." and names Lessons 88 and 87).
6. **Money out, decided early** (a jar, an arrow, a small box, "gain 120.00", "30.00 out", "90.00 stays"; the text has no share of its own and says "This app has no withdrawals: practice money cannot leave it."; two steps "120.00 × 0.25 = 30.00" and "120.00 − 30.00 = 90.00"; the answer says "30.00 goes out and 90.00 stays" and "The share is made up") → **Pick three: what a written rule holds** (six tiles; the right three are "The most I risk on one trade", "The date of my next review" and "The size step: when size may grow"; the other three → "Not quite.").
7. **Match: rule and reason** (four items to four boxes: "Risk 1% of the account a trade" = "A bad run stays small enough to get through (Lessons 17 and 82)"; "A set review date" = "A rule changes on a set day, not on a bad one"; "Size grows by one step" = "A lucky week cannot raise the size"; "The reason beside the rule" = "You can read it when you want to break the rule") → **Order: a first day** (five steps to drag: Read your rules (your risk ceiling and today’s limits) · Choose the stop and size the position from the loss you accept · Write the trade plan and run the checklist · Place the order with its stop · Write one journal line; in the right order → "Right."; any other order → "Not quite." and the slots stay for another try).
8. **Your call** (the context "Lena, made up, wrote: “one step up after two reviews in which I kept the plan”. She has had one such review and three good weeks."; four options; the first, "Keep the size until her second review" → "Right."; the other three → "Not quite." and Try again; the Why ends "An example, not advice.").
9. **Summary** ("Money rules, written first", four lines, "Finish lesson") → close: "You can now write money rules you could keep on a hard day. This course never asks you to fund an account or trade real money. Check your own country’s rules before any real step. Next up: Lesson 94, “Check the place before the trade”." and the note prompt "In the Journal tab, write your rules, each with its reason: the most I risk, my review date, my size step and my money-out share. No trade yet? Write them for your next trade." and three "You can now" lines. On the dashboard open the Journal tab, press Add a note and save a line → Expect it in the list.
10. Signed out, the landing page's path walk → Expect "Chapter 26 · 3 of 5 done" with two locked stops (since Lesson 94, 2026-12-22: "4 of 5 done" with one locked stop, the checkpoint), the card not ticked (twenty-five cards carry the tick check); the FAQ says "Ninety-three lessons in twenty-six chapters, by title:" ("Ninety-four" since Lesson 94) and ends the list "Your feelings and your trades; Before real money."
11. Phone (390 px): no sideways scroll; the two bars, the envelope, the month, the ladder, the jar and the peek sit inside the picture box with every caption inside its frame.

### Learning path — Chapter 26, Lesson 94 "Check the place before the trade" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 25's checkpoints passed and Lessons 91 to 93 done (any account where chapter 26 is open), on `http://localhost:5173/dashboard/spot/BTC/USDT`. No chart scene (every picture is drawn), no practice trade and no practice button (practice tour pending: `first-check-practice` does not exist; `find-the-fee` is a map stop, not a practice-card tour), no real order, no real money and no place, broker or coin named anywhere. Since 2026-12-22.

1. Open the map → Expect chapter 26 "Before real money" (green band) with Lessons 91 to 94 built and one locked title (Checkpoint: before real money). [learn.card.start] Lesson 94 "Check the place before the trade" → Expect screen 1 of 18, **The code went to the old phone**: a phone, a crossed-out message and a locked door, no text; the text starts "Lena’s plan is ready: entry, stop and size, all written." and ends "What else should be checked before a first order? (A made-up story.)" Continue.
2. **What you will learn** (four stops: Check the / place · Lock the / account · A tiny / test · Keep / records; the four lines "Checks on a place that cost no money" to "Which records to keep, and why tax rules differ") → **Checks that need no money** (a checklist picture: "three checks, no deposit", "licensed where you live?", "fees easy to find?", "how it handled trouble", "read first, pay nothing"; the text starts "From Lesson 10, before you sign up:", names "Check it on the regulator’s own site, not on the place’s page", "FTX stopped paying people out in November 2022 (Lesson 3)", "in the EU the rulebook is called MiCA" (no regulation number or date) and ends "Check your own country’s rules. General information, not legal advice.").
3. **Which check costs nothing?** (four options; pick the second, "Reading the fee table and licence before any deposit" → "Right."; the other three → "Not quite." and Try again; the Why says a test order, a test withdrawal and a real fill "move real money and pay a fee") → **Lock the account** (a key and a phone opening a lock, "recovery codes", "kept on paper, offline"; _two-step login_ tappable and its peek reads "A second proof after your password, such as a code from an app or a device. A stolen password alone then does not open the account."; the text says "(CISA: two or more ways to verify who you are)", "Many places give recovery codes when you switch it on: keep them on paper, offline. Not a wallet’s recovery phrase.", and "Our app has no two-step login.") → **Links and withdrawals** (open the place from your own bookmark, not from a link in a message; "check the address and network (Lesson 10), then send a small test").
4. **Match: the threat and the guard** (four items to four boxes: "A copied login page" = "Open the place from a bookmark"; "A stolen password" = "Two-step login"; "A lost phone" = "Recovery codes kept offline"; "A wrong withdrawal address" = "A small test send first"; all right → "Right."; any wrong → "Not quite." and Try again) → **A tiny first order** (a coin, a fee slip and a dashed stop line, "tiny order", "fee line", "stop line", "it waits and can be cancelled"; _micro-test_ tappable and its peek reads "A very small order made only to watch how a place behaves: the fee line, the fill, and how a stop waits and cancels. This course does not ask for one."; the text says "This course does not ask you to place one. A testnet, a practice copy with fake money, shows the same kinds of lines."; the analogy "Think of it as a test drive" with "Where it stops matching: a real test costs a fee.", Pulin in glasses).
5. **Math: what a micro-test costs** (the sums in words: "buy 10.00 USDT" "fee 0.01", "sell 10.00 USDT" "fee 0.01", "both fees" "0.02", "0.02 of 10.00" "0.2%"; four steps: "Fee on the buy | 10.00 × 0.001 = 0.01", "Fee on the sell | 10.00 × 0.001 = 0.01", "Both fees | 0.01 + 0.01 = 0.02", "As a share | 0.02 ÷ 10.00 = 0.002"; the answer says "About 0.2% of the amount, if a place charges 0.1% each way and the price did not move" and "An example, not advice.") → **Order: a first check** ("On a testnet or a practice account, put a first check in order, from reading to writing it down."; five steps to drag: Read the fee table and the smallest order size · Place a very small order (on a testnet) · Look at the fill price and the fee line · With what you now hold, place a stop far from the price and see it listed · Cancel the stop and write a journal line; in the right order → "Right."; any other order → "Not quite." and the slots stay for another try; the Why says "Cancelling a waiting order is free in our app (Lesson 13)", "(Lesson 28)" and "A testnet needs its own sign-up, and its fees may differ.").
6. **What does a stop test show?** (four options; pick the third, "That the place accepts it, lists it and cancels it" → "Right."; the other three → "Not quite."; the Why says "a stop is not a promised price (Lesson 21)") → **When you cannot get in** (four icons: another device, codes on paper, support route, phone hotspot under "a second way in"; the text says "FTX stopped paying people out (Lesson 3)", "Close sits at the end of each position row", "Settings can e-mail you when a waiting limit or stop order fills while you are away. There are no price alerts." Open a position, scroll its row to the end → Expect Close; open Settings → Expect the "E-mail me when an order fills" switch, off until turned on).
7. **Keep records** (a sheet with the heads Date, Coin, Amount, Price, Fee over two empty rows, "one row for each real trade"; the text starts "From Lesson 10, selling or swapping may be taxed.", says "Settings has Export My Data (Lesson 80): copy it before Reset account, which wipes your history.", "In the US, for example, the tax office treats crypto as property." and ends "Check your own tax office. Not tax advice.") → **Pick three: checks before real orders** (six tiles; the right three are "Two-step login is on", "I have checked the licence and the fee table" and "I have a way in if my phone is lost"; the other three, "A faster chart", "The newest coin list" and "A friend’s tip" → "Not quite.").
8. **Your call** (the hurry picture, "10 minutes left"; the context "A message says: “Deposit today and get a bonus! The offer ends in 10 minutes. Log in with this link.” It looks like the place Lena has been reading about."; three options; the first, "Close it, open the place herself and check it" → "Right."; the other two → "Not quite." and Try again; the Why names Lessons 10 and 15 and ends "No bonus is worth skipping them.") → **You may never trade for real** (two signposts "not yet" and "never", "both are fine answers"; the text starts "“Never” is a fine answer, and so is “not yet”.", says "This course never asks you to trade real money, and gives no advice and no targets." and ends "Lesson 95 puts your plan on one page, and it works on paper too.").
9. **Summary** ("Check the place before the trade", four lines, "Finish lesson") → close: "You can now check a place with no money at risk, lock an account, name what a tiny test order shows and keep records. Next up: the checkpoint, “Checkpoint: before real money”." and the note prompt "In the Journal tab, write your three checks before any real order, and where you would look for each. No order planned? Write them for a place you are curious about." and three "You can now" lines. On the dashboard open the Journal tab, press Add a note and save a line → Expect it in the list.
10. Signed out, the landing page's path walk → Expect "Chapter 26 · 4 of 5 done" with one locked stop (the checkpoint), the card not ticked (twenty-five cards carry the tick check); the FAQ says "Ninety-four lessons in twenty-six chapters, by title:" and ends the list "Your feelings and your trades; Before real money."
11. Phone (390 px): no sideways scroll; the phone and door, the checklist, the lock, the coin and slip, the sums, the four icons, the sheet, the signposts and the peek sit inside the picture box with every caption inside its frame.

### Learning path — Chapter 27, Lesson 95 "One page, eight lines" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 26's checkpoints passed (any account where chapter 27 is open), on `http://localhost:5173/dashboard/spot/BTC/USDT`. No chart scene (every picture is drawn), no practice trade and no practice button (practice tour pending: `write-plan-page` does not exist in `tours.ts`; the Try it card is plain text), no real order, no real money and no place, broker or coin named anywhere. Since 2026-12-23.

1. Open the map → Expect chapter 27 "Your plan, start to finish" (amber band, the last chapter) with Lessons 95 and 96 built and two locked "coming soon" titles (Your first run of trades · Final challenge: your plan; before Lesson 96 there were three, Rules for a bad day first). [learn.card.start] Lesson 95 "One page, eight lines" → Expect screen 1 of 18, **Eight notes, no page**: eight loose notes in a pile (Stop idea, Size sum, Which coins, Entry rule, Exit rule, Journal tip, Lost one) and one holding only a question mark, the caption "made up"; the text starts "Zoe, made up, keeps her trading rules in eight places." and ends "Which note holds today’s answer?" Continue.
2. **What you will learn** (four stops: One page / for all · Eight / lines · Size and / limits · Keep / a copy; Berwyn points; the four lines "What goes on one page of rules for all your trades" to "Where to keep the page so it is not lost") → **One page for every trade** (a card of eight numbered lines, "one page, eight lines", the labels clock, coins, read, in, out, size, skip, record; _trade plan_ and _plan page_ tappable and the peek of plan page reads "One page of rules for all your trades, written once on a calm day and read before each trade: your rule sheet plus your clock and coins, your limits and your record."; the text says "A trade plan (Lesson 28) is for one trade." and "your Lesson 83 rule sheet"; the analogy "Think of it as a recipe card taped inside a cupboard" with "Where it stops matching: a recipe gives the same dish; a page gives the same actions, not the same result.", Berwyn in glasses).
3. **Zoe’s page** (Zoe’s eight lines in short forms, "made up, not advice"; the text names the eight numbered lines, "Buy after a daily close above the zone, market order", "Stop under the zone; sell at 2 to 1, or on a close back inside", "Risk 1% a trade, 5% in all, stop for the day at 2%" and ends "One journal line a close; read on Sunday.") → **Pick three: what a page holds** (six tiles; the right three are "What makes me leave a trade, at a loss and at a gain", "A loss limit for the day" and "When I do not trade"; the other three, "A guess for next week’s price", "What a friend told me to buy" and "What I expect the news to do" → "Not quite."; the Why starts "A page holds what you do, never what you guess.").
4. **Lines 1 and 2: your clock and your coins** (the four tiles of Lesson 27, "four answers point to a speed"; the text names Lessons 26, 27, 16 and 19, "no thin hours, which cost more (Lessons 16 and 19)" and ends "Two coins fit a page better than ten.") → **Lines 3 to 5: read, in and out** (three boxes "3 read · one fixed order", "4 in · a trigger and an order", "5 out · a stop and a way out", the caption "lines 3 to 5 of your page"; the text starts "Line 3, how you read: one fixed order, the bigger clock first (Lesson 71)." and names Lessons 61, 63, 65 and 66) → **Keep the clue list short** (three ticked-box lines "a place on the chart", "a candle", "a reading", "two or three, written"; the text says "Lesson 51: one kind of line is one opinion.", "a stack is a clue, not a promise" and "Studies on having too many choices give mixed results"; the indicator note is on the Write your page card).
5. **Which entry line can I follow?** (four options; pick the second, "Buy after a daily close above 52.00, stop 49.80" → "Right."; the other three → "Not quite." and Try again; the Why ends "Prices here are made up.") → **Lines 6 and 7: size, limits and standing aside** (the "from Lesson 17" picture; the text names Lessons 17, 23, 25, 28 and 70, "1%, 5%, 2% and a week limit such as 4% are examples, not advice" and ends "The app will not stop you; the brake is your rule.").
6. **Math: fill the size line** (six steps: "Risk in money | 3,000.00 × 0.01 = 30.00", "Stop distance | 12.00 − 11.00 = 1.00", "Size | 30.00 ÷ 1.00 = 30", "Cost of the trade | 30 × 12.00 = 360.00", "Cost as a share | 360.00 ÷ 3,000.00 = 0.12", "Room in all, at 5% | 3,000.00 × 0.05 = 150.00"; the answer says "Line 6 gives 30 coins. They cost 12% of the account, yet a hit stop loses about 1%, the 30.00 accepted." and "room for five such risks at once, before fees.") → **The fourth trade** (four options; pick the third, "Size it to risk 30.00 or less, or skip it" → "Right."; the other three → "Not quite."; the Why says "120.00 of the 150.00 ceiling", "30.00 is left" and "180.00, which is 6%").
7. **Line 8: record and review** (the Journal tab picture; the text names Lessons 80, 82, 83 and 79, "the newest 200 lines (Lesson 79)" and ends "Export My Data (Lesson 80) and keep the file private." Open Settings → Expect Export My Data) → **Match: a line and its question** (four items to four boxes: "Speed and clock" = "How many hours can I give, and which candles do I read?"; "Ways out" = "When do I sell: a stop, a target, a sign or a clock?"; "Size and limits" = "How much may I lose in one trade, in all, and in a day?"; "When I do not trade" = "Which answers mean wait?"; all right → "Right."; any wrong → "Not quite." and Try again).
8. **Your call** (no picture; the context "A friend of Zoe, made up, says a good page has a rule for every case: forty lines, so that nothing can surprise her."; four options; the second, "Keep eight lines; add a rule only at a review, after a real miss" → "Right."; the other three → "Not quite." and Try again; the Why ends "This is an example, not advice.") → **Write your page** (the Journal tab picture; the text says "Press the pencil, type your eight lines as one note, and press Enter.", "A note holds 500 characters (Lesson 83); if the page does not fit, write two notes.", "its Indicators menu has no RSI, Bollinger Bands or ATR" (open the Indicators menu → Expect SMA, EMA, Momentum, MACD and no RSI, Bollinger Bands or ATR), "No order is placed." and ends "leave it as a question mark."; no button). On the dashboard open the Journal tab, press the pencil, type a line and press Enter → Expect it in the list.
9. **Summary** ("One page, eight lines", four lines, "Finish lesson") → close: "You can now put your rules on one page and read it before a trade. Next up: Lesson 96, “Rules for a bad day”." and the note prompt "Which of the eight lines could I not fill yet, and which lesson would fill it?" and five "You can now" lines. Write a line in the Journal tab and save it → Expect it in the list.
10. Signed out, the landing page's path walk → Expect "Chapter 27 · 2 of 4 done" with two locked stops (Your first run of trades, Final challenge: your plan), the card not ticked (twenty-six cards carry the tick check); the FAQ says "Ninety-six lessons in twenty-seven chapters, by title:" and ends the list "Before real money; Your plan, start to finish."
11. Phone (390 px): no sideways scroll; the pile of notes, the numbered card, Zoe’s page, the three boxes, the clue list and the peek sit inside the picture box with every caption inside its frame.

### Learning path — Chapter 27, Lesson 96 "Rules for a bad day" (no Part B rows yet)

**UI reproduction** — an account where chapter 27 is open and Lesson 95 is done, on `http://localhost:5173/dashboard/spot/BTC/USDT`. Two real Bitcoin scenes (spot daily candles, 13 November to 3 December 2026; the made-up buyer is Zoe), no practice trade and no practice button (practice tour pending: `plan-silent-day` does not exist in `tours.ts`; the Try it card is plain text), no real order, no real money. Since 2026-12-23.

1. Open the map → Expect chapter 27 with Lessons 95 and 96 built and two locked titles. [learn.card.start] Lesson 96 "Rules for a bad day" → Expect screen 1 of 16, **The stop day**: a chart of Bitcoin daily candles ending 2 December with a dashed line "Stop 55,000.00" and a marker "Bought 61,273.70" on 22 November; the text starts "Zoe, made up, bought Bitcoin at about the close of 22 November 2026, 61,273.70." and ends "What does Zoe do if her stop fires tomorrow? Hold that question." Continue.
2. **What you will learn** (four stops: Hard / days · Read the / page · Silent / lines · Change / at review; Pulin points; four lines "What a stop that fires looks like on a real chart" to "When the page may change") → **What the stop did on 3 December** (the same chart one day on: a marker "Low 50,848.00" under the 55,000.00 line; Berwyn worried; _stop order_ tappable; the text says "The low is 4,152.00 under her stop of 55,000.00." and ends "hindsight (Lesson 15).").
3. **Math: size from a far stop** (five steps: "Risk accepted | 10,000.00 × 0.01 = 100.00", "Stop distance | 61,273.70 − 55,000.00 = 6,273.70", "Size | 100.00 ÷ 6,273.70 ≈ 0.01594 BTC", "Position value | 0.01594 × 61,273.70 ≈ 976.70", "As a share | 976.70 ÷ 10,000.00 ≈ 0.098"; the answer says "9.8% of the account" and "about the 100.00 she accepted, before fees and any worse fill") → **What did the size do?** (four options; the question is "On 3 December the low was 4,152.00 under Zoe’s stop, and her position was 9.8% of her account. What does that tell her?"; pick the third, "The fill can be worse, but the loss stays near 100.00"; the Why says "166.19", "near 1.7 times that" and "about 1.79").
4. **Read the page before the click** (Zoe’s page picture; the text defines a pressure test and ends "Read the page before the click, not after.") → **Four hard days** (four tiles: Stop fires · Jump past · Day limit · Target passed; the text ends "The lines here are examples, not advice.") → **Match: a hard day and its line** (four items to four boxes: "A stop fires, then another trade idea shows" = "Read the page, then write one Journal line before any new order (Lesson 28)"; "The price jumps 8% past my trigger" = "Skip it and wait for the next trigger (Lesson 64)"; "My losses reach the day limit" = "Stop for the day and read the page (Lessons 25, 90)"; "A winner passes my target" = "Sell as line 5 says: at 2 to 1"; all right → "Right."; any wrong → "Not quite." and Try again).
5. **Zoe’s page, tested** (Zoe’s eight lines, "made up, not advice"; the text says "Line 5 says sell, so the page answers it.") → **Pick three: where is the page silent?** (six tiles; the right three are "A week of small losses, none above 2% in a day", "She is away for six days with a trade open" and "She wants to move her stop lower to give the trade room"; the other three → "Not quite."; the question carries lines 5 to 7 in brackets; the Why starts "Lines 5, 6 and 7 answer the last three days").
6. **Lines about me, and a lapse** (the Journal tab picture; the text ends "The page is easier to use when it expects a slip.") → **Order: the pressure test** (five steps shuffled: Pick one hard day · Read what the page says about it · If it is silent, note a short line for the review · Check the line has something you can see and one action · Date the line and save it on the page at your review; put them right → "Right."; the Why ends "(Lesson 86)").
7. **Your call** (context "Zoe’s page has no line about adding to a winner. This afternoon a trade is up, and she feels like adding more coins."; four options; the second, "Take no new order; write the day in the Journal; add the line at her review" → "Right."; the other three → "Not quite." and Try again; the Why says "(Lessons 86 and 93)" and ends "An example, not advice.") → **Write two silent lines** (the Journal tab picture; the text says "A note holds up to 500 characters (Lesson 83)." and ends "so this is a note to yourself."; no button). On the dashboard open the Journal tab, press the pencil, type a line and press Enter → Expect it in the list.
8. **Summary** ("Rules for a bad day", four lines, "Finish lesson") → close: "You can now test a page against a hard day and fill a silent line. Next up: Lesson 97, “Your first run of trades”." with the note prompt "Which of the four hard days did my page not answer yet?" and three "You can now" lines. Write a line in the Journal tab and save it → Expect it in the list.
9. Signed out, the landing page's path walk → Expect "Chapter 27 · 2 of 4 done" with two locked stops; the FAQ says "Ninety-six lessons in twenty-seven chapters".
10. Phone (390 px): no sideways scroll; the two charts, the four tiles and the peek sit inside the picture box with every caption inside its frame.

### Learning path — Chapter 27, Lesson 97 "Your first run of trades" (no Part B rows yet)

**UI reproduction** — an account where chapter 27 is open and Lesson 96 is done, on `http://localhost:5173/dashboard/spot/BTC/USDT`. No chart scene (every picture is drawn), no practice trade and no practice button (practice tour pending: `start-batch` does not exist in `tours.ts`), no real order, no real money and no place, broker or coin recommended. Since 2026-12-23.

1. Open the map → Expect chapter 27 with Lessons 95 to 97 built and one locked "coming soon" title (Final challenge: your plan; since 2026-12-23 the checkpoint is built, no locked title). [learn.card.start] Lesson 97 "Your first run of trades" → Expect screen 1 of 18, **Five stops in a row**: 25 boxes in a row, 13 green above a line and 12 red below it, trades 14 to 18 outlined, "25 trades, made up"; the text starts "Zoe is running a batch of 25 trades on her page." and ends "Is her page broken, or is this what a batch looks like?" Continue.
2. **What you will learn** (four stops: A batch / of 25 · Score the / following · What 25 / can show · Paper is / not real; Berwyn points; the four lines "How a fixed batch tests whether you follow your page" to "What paper trades leave out") → **A batch of the whole page** (25 rows of five empty boxes under Entry, Stop, Size, Target, Exit; _forward test_ tappable; the text starts "From Lesson 86:" and ends "A batch is a first look, not proof.").
3. **How you count** (the Journal tab picture; the text says "Count the close lines in your Journal.", "the newest 100 closed trades and 200 journal lines (Lesson 79)" and "Export My Data (Lesson 80)". Open Settings → Expect Export My Data) → **What is the batch testing?** (four options; pick the third, "Whether she follows her page on each trade" → "Right."; the other three → "Not quite." and Try again; the Why ends "(Lessons 82 and 86).").
4. **Score the following** (the two receipts picture; _follow score_ tappable, the peek reads "After each close, tick five yes-or-no boxes ..."; the analogy by Pulin starts "Think of it as a driving lesson" and says where it stops matching) → **Math: a batch’s score** (four steps: "Boxes in the batch | 25 × 5 = 125", "Boxes missed | 125 − 113 = 12", "Share ticked | 113 ÷ 125 = 0.904", "As a percent | 0.904 × 100 = 90.4%"; the answer says "12 boxes missed, a follow score of about 90%.").
5. **Match: a close and its score** (four items to four boxes: "Stop hit at the written price, every box as written" = "5 of 5"; "Won, but she bought above her written price" = "4 of 5"; "Won at the target, but she doubled the size and moved the stop lower" = "3 of 5"; "Won, but she bought above her price, moved the stop and sold by hand before the target" = "2 of 5"; put them right → "Right."; the Why starts "The score counts what she did, not what the price did.").
6. **The same rule, four batches of 25** (four pairs of bars, targets first above a line and stops first below it: 9 and 14, 11 and 11, 13 and 7, 9 and 7, with "neither 2 / 3 / 5 / 9" and the years; "three coins, one rule, our recipe"; the text says "Batch 1 hit its target 9 times and its stop 14 times; batch 4, 9 and 7." and ends "(Lesson 84 counted 195 trades).") → **What 25 can and cannot show** (three strips with a stretch of five losses outlined and "60% wins 12.8%", "50% 31.2%", "40% 56.9%"; "exact sums: a model"; the text says "31.2% of the time at a 50% win rate: 1 batch in 3").
7. **After five stops** (four options; pick the first, "Keep following the page, note the change and obey its day and week limits" → "Right."; the other three → "Not quite."; the Why says "about 31 of 100 batches of 25 at a 50% win rate", "9,509.90, down 4.9%" and ends "(Lesson 93).") → **The ideas notebook** (no picture; the text ends "Lesson 82: change one thing, then count again.").
8. **Order: the batch** (five steps shuffled: Write the page, the number of trades and the date · Trade by the page to the number, ticking the five boxes after each close · At the number, read the whole batch in one go · Only now read the ideas notebook · Change one thing at the review, then start a new batch; put them right → "Right.") → **Reading the batch** (the journal pattern picture; the text names the follow score, Win Rate and the box you miss most, says expectancy and drawdown (Lessons 81 and 82) come later, and ends "A good batch is a first look, not a promise.") → **Paper is not the real thing** (no picture; the text ends "Written 23 December 2026.").
9. **Your call** (the context "Zoe’s batch of 25 ended with a follow score of 83%: 21 of her 125 boxes are missed, and 13 of those 21 are the size box"; four options; the second, "Add one dated line, “size is worked out before the order”, then start a new batch" → "Right."; the other three → "Not quite." and Try again).
10. **Summary** ("Your first run of trades", four lines, "Finish lesson") → close: "You can now run your page for a fixed batch of trades and read the result. Next up: the final challenge, “Final challenge: your plan”." with the note prompt "Write your number of trades and today’s date at the top of your page, or on Zoe’s page if you have none." and four "You can now" lines. Write a line in the Journal tab and save it → Expect it in the list.
11. Signed out, the landing page's path walk → Expect "Chapter 27 · 3 of 4 done" with one locked stop (Final challenge: your plan), the card not ticked (twenty-six cards carry the tick check); the FAQ says "Ninety-seven lessons in twenty-seven chapters".
12. Phone (390 px): no sideways scroll; the strip, the sheet, the four batches, the three strips and the peek sit inside the picture box with every caption inside its frame.

### Learning path — Chapter 27's checkpoint "Final challenge: your plan" (no Part B rows yet)

**UI reproduction** — a new account with chapters 1 to 26's checkpoints passed and Lessons 95 to 97 done, on
`http://localhost:5173`. Since 2026-12-23.

1. Open the map → Expect the crown **Final challenge: your plan** after Lesson 97 in chapter 27, open to test out; no "coming soon" title in chapter 27.
2. Open the crown → Expect 10 questions, "1 / 10", four options each, each explained once answered, no second try, and no chart.
3. Answer three wrong, seven right → "Not yet", "7 of 10 right", a **Review Lesson N →** button for each lesson missed (Lessons 95 to 97). [checkpoint.retry] starts again.
4. Answer two wrong, eight right → "Checkpoint passed · 8 of 10 right", with "You know this chapter. Everything in it stays open to revisit. More chapters are on the way." (the last chapter, so no "next chapter is open" line); [checkpoint.done] → the map with the crown ticked. Reload → still ticked (version 1 saved).
5. Signed out, the landing page's path walk → Expect chapter 27 with its checkpoint as a built stop, no locked stop, and the card ticked ("Chapter 27 · 4 of 4 done"); twenty-seven cards carry the tick check. The FAQ says "Ninety-seven lessons in twenty-seven chapters, by title:" and ends the list "Your plan, start to finish."
6. Phone (390 px): no sideways scroll.

## Profile, leagues and daily return (no Part B rows yet)

**UI reproduction** — a verified account that has finished no lesson, `http://localhost:5173/dashboard`. Since
2026-12-23. See `PROFILE_AND_LEAGUES.md` for the rules.

1. [nav.user-menu] open the top bar menu (desktop and 390 px) → Expect the letter as the picture, and **Profile**
   [nav.profile] and **Leaderboard** [nav.leaderboard] above Settings.
2. Pass the Chapter 1 checkpoint → Expect the result with the Chapter 1 badge, "New badge" and "+30 XP". Take it
   again → neither shows.
3. Spend over a minute in Lesson 1 and finish it → Expect the streak screen with "+15 XP".
4. Profile → Expect 45 XP, 1 lesson, 1 checkpoint, the Chapter 1 badge and no other, the daily goal
   ring, and the artwork credit at the foot. Pictures 17 to 24 are locked and name Chapters 3, 6 … 24.
5. [profile.avatar-edit] **Change avatar** → the pictures appear. [profile.avatar-option `av-05`] → Expect the list closes, the new picture at the top of the card and on the dashboard's top bar too.
6. [profile.goal `15`] → "of 15 min". [profile.reminder-switch] → an hour picker at 18:00; off again hides it.
7. [profile.review] → Expect multiple-choice questions from the finished lesson (up to five); after the last,
   "+10 XP". Run it again the same day → "You already got today’s review XP."
8. Leaderboard → Expect the league's shield and name, the time left, your row marked "You" with a crown if first,
   and initials only (no username anywhere).
9. [profile.ladder-switch] off → the leaderboard says you're not on it; on → your row is back.
10. Settings → Export My Data → the file holds `profileAndLeagues` (settings, learning time, XP, league weeks).

**Manual check (M).** The daily reminder e-mail (delivery and its link to the profile); last week's result, shown
once on the first visit after a Monday. Per release touching `Reminders.ts` or `Leagues.ts`.

## Lesson sheet: guess first and the pinned footer (2026-12-23)

1. Open Lesson 12 ("Two queues and a price") and go to "Buy at once, then sell straight back." The kicker says "Guess first", two answers show and Continue is greyed.
2. Tap an answer: the card "The first cost of a trade" shows, with "You guessed: …" above its picture. Back and Continue again show the card, not the guess.
3. On a phone, open a long sum card (Lesson 12, "Walking the book") and a long quiz: Continue and Back stay at the bottom while the content scrolls.
4. Lesson 32, "Draw the line": the chart marks 16 Apr and 29 Apr.
