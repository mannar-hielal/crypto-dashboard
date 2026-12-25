/**
 * Guide anchors — one stable name per user-facing control, set on the element as
 * `data-guide="<area>.<control>[.<variant>]"` (.claude/rules/testing.md).
 *
 * One vocabulary for three readers: Playwright (e2e), RTL tests and the guided tour. Names describe
 * what the control means to the user, never how it looks. Row-level controls keep a static name and
 * put the row's identity in `data-guide-key` (`positions.row` + `linear:BTCUSDT`).
 *
 * Anchors ship to production (the tour needs them): never put user data in a name or a key.
 * Renaming one breaks tours — add the new name, migrate, then remove the old one.
 */

// ─── Registry ────────────────────────────────────────────────────────────────
export const GUIDE_ANCHORS = [
  // auth
  'auth.register.username',
  'auth.register.email',
  'auth.register.password',
  'auth.register.terms',
  'auth.register.submit',
  'auth.register.field-error',
  'auth.login.email',
  'auth.login.password',
  'auth.login.submit',
  'auth.login.error',
  'auth.login.forgot-link',
  'auth.forgot.email',
  'auth.forgot.submit',
  'auth.forgot.message',
  'auth.reset.password',
  'auth.reset.submit',
  'auth.verify.status',
  'auth.unverified.resend',
  'auth.unverified.message',
  'auth.unverified.sign-out',
  // nav
  'nav.user-menu',
  'nav.settings',
  // The account menu's two pages, and their tabs on those pages (key: tab)
  'nav.profile',
  'nav.leaderboard',
  // Profile, leaderboard and the daily review
  'profile.page',
  'profile.back',
  'profile.avatar-edit',
  'profile.avatar-option',
  'profile.goal',
  'profile.review',
  'profile.badge',
  'profile.ladder-switch',
  'profile.reminder-switch',
  'profile.reminder-hour',
  'leaderboard.league',
  'leaderboard.row',
  'leaderboard.recap',
  'review.sheet',
  'review.close',
  'review.next',
  'review.result',
  'review.done',
  'nav.sign-out',
  'nav.trade-menu',
  'nav.trade-menu.option',
  // The public pages' header links (owner 2026-11-18): Product ▾ with Chart and Crypto path (key), How it works, Blog,
  // About, Support, and the phone menu with its sheet
  'nav.product',
  'nav.product.item',
  'nav.how',
  'nav.blog',
  'nav.about',
  'nav.support',
  'nav.menu',
  'nav.login',
  'nav.menu.sheet',
  // The Blog (owner 2026-11-18): the card list, a card (key: the article), the back link, a "More
  // articles" card, and the About / Support placeholder (key: which)
  'blog.list',
  'blog.card',
  'blog.back',
  'blog.more',
  'support.email',
  'support.report-bug',
  // settings
  'settings.username.input',
  'settings.username.save',
  'settings.username.error',
  'settings.email.input',
  'settings.email.save',
  'settings.password.current',
  'settings.password.new',
  'settings.password.save',
  'settings.password.toggle',
  'settings.password.success',
  'settings.export',
  'settings.delete',
  'settings.delete.password',
  'settings.delete.confirm',
  'settings.delete.cancel',
  'settings.close',
  // symbolbar
  'symbolbar.symbol-picker',
  'symbolbar.price',
  'symbolbar.symbol-option',
  'symbolbar.trade-toggle',
  // The time frame menu of the symbol bar (single-chart layouts have no pane header): its button, and an option (key = the interval, e.g. 1d)
  'symbolbar.interval-picker',
  'symbolbar.interval',
  'symbolbar.funding',
  'symbolbar.mark',
  'symbolbar.index',
  'symbolbar.sync',
  // layout
  'layout.picker',
  'layout.option',
  'layout.sync',
  // chart
  'chart.type-menu',
  'chart.mark-line',
  // A resting order's line on the chart (key = the order id): an invisible, pointer-transparent marker
  // on it, for the guide and the tests (lib/orderLineMarker.ts); and the confirmation after a drag
  'chart.order-line',
  'chart.amend',
  'chart.amend.confirm',
  'chart.amend.cancel',
  // toolbar (drawing tools, left of the chart; key = the tool group id)
  'toolbar.tool',
  // the small arrow that opens a group's menu (key = the group id), and the phone's button that shows
  // the toolbar
  'toolbar.menu',
  'toolbar.toggle',
  // a tool in a group's menu (key = the tool id, e.g. horizontal-line, eraser)
  'toolbar.subtool',
  // the selected drawing's floating toolbar, its right-click menu and its settings dialog
  'drawing.toolbar',
  'drawing.menu',
  'drawing.settings',
  // indicator (key = the catalog id for an option, the instance id for everything else)
  'indicator.menu',
  'indicator.option',
  'indicator.pane-legend',
  'indicator.legend',
  'indicator.toggle',
  'indicator.settings',
  'indicator.remove',
  // pane
  'pane',
  'pane.header',
  'pane.header.symbol',
  'pane.header.symbol-option',
  'pane.header.interval-picker',
  'pane.header.interval',
  'pane.header.price',
  'pane.header.change',
  'pane.header.dot',
  'pane.chart',
  // trade
  'trade.market.spot',
  'trade.market.perp',
  'trade.leverage-chip',
  'trade.side.sell',
  'trade.side.buy',
  'trade.spread',
  'trade.type.market',
  'trade.type.limit',
  'trade.type.stop',
  'trade.price',
  'trade.amount',
  'trade.amount-unit',
  'trade.size-step',
  'trade.exits.toggle',
  'trade.tp.enable',
  'trade.tp.price',
  'trade.tp.source',
  'trade.sl.enable',
  'trade.sl.price',
  'trade.sl.source',
  'trade.reduce-only',
  'trade.close-on-trigger',
  'trade.preview.cost',
  'trade.preview.fees',
  'trade.preview.liq',
  'trade.warning',
  'trade.error',
  'trade.submit',
  'trade.mobile.buy',
  'trade.mobile.sell',
  'trade.sl-confirm',
  'trade.sl-confirm.anyway',
  'trade.close-panel',
  // leverage
  'leverage.mode',
  'leverage.input',
  'leverage.preview',
  'leverage.tier-info',
  'leverage.error',
  'leverage.confirm',
  // account
  'account.tab',
  'account.tab.badge',
  'account.summary.balance',
  'account.summary.equity',
  'account.summary.upnl',
  'account.summary.realized-pnl',
  'account.summary.mm-rate',
  'account.sound',
  'account.settings',
  'account.title',
  'account.collapse',
  'account.maximize',
  'account.columns',
  // acct-settings
  'acct-settings.modal',
  'acct-settings.name',
  'acct-settings.fees',
  'acct-settings.reset',
  'acct-settings.done',
  'acct-settings.close',
  'acct-settings.backdrop',
  'acct-settings.error',
  // positions
  'positions.row',
  'positions.row.pnl',
  'positions.row.mark',
  'positions.row.liq',
  'positions.row.tp',
  'positions.row.sl',
  'positions.row.funding',
  'positions.row.edit-exits',
  'positions.row.adjust-margin',
  'positions.row.close',
  // assets
  'assets.row',
  'assets.row.free',
  'assets.row.locked',
  'assets.row.avg-cost',
  'assets.row.upnl',
  'assets.row.sell',
  'assets.row.tpsl',
  // closed-pnl
  'closed-pnl.row',
  'closed-pnl.value',
  'closed-pnl.exit-type',
  // orders
  'orders.subtab',
  'orders.subtab.count',
  'orders.row',
  'orders.row.status',
  'orders.row.cancel',
  'orders.row.edit',
  // order-history
  'order-history.row',
  'order-history.row.type',
  'order-history.row.status',
  'order-history.row.fill-price',
  'order-history.row.commission',
  // balance-history
  'balance-history.row',
  // journal
  'journal.entry',
  'journal.entry.pnl',
  'journal.add-note',
  'journal.note-input',
  // pos-edit
  'pos-edit.tp',
  'pos-edit.sl',
  'pos-edit.warning',
  'pos-edit.confirm',
  // order-edit
  'order-edit.price',
  'order-edit.qty',
  'order-edit.confirm',
  'order-edit.tp.enable',
  'order-edit.tp.price',
  'order-edit.sl.enable',
  'order-edit.sl.price',
  'position-exits.tp.enable',
  'position-exits.tp.price',
  'position-exits.sl.enable',
  'position-exits.sl.price',
  'position-exits.confirm',
  // margin
  'margin.mode',
  'margin.amount',
  'margin.max',
  'margin.preview',
  'margin.confirm',
  // spot-exits
  'spot-exits.qty',
  'spot-exits.tp',
  'spot-exits.sl',
  'spot-exits.confirm',
  // notice
  'notice.cross-margin',
  'notice.cross-margin.switch',
  'notice.liquidation-intro',
  'notice.liquidation',
  'notice.dismiss',
  'notice.deletion-pending',
  'notice.deletion-pending.cancel',
  // landing (marketing home page)
  'landing.hero.chart',
  'landing.hero.register',
  'landing.timeline.register',
  /** The hero's animated candle drawing (decorative) */
  'landing.candles',
  // The beginner FAQ's "Start here" buttons (key: the item's id, e.g. 'where-to-start'), and the
  // How it works page's two hero buttons and its own FAQ's (key: the item's id)
  'landing.faq.start',
  'about.tip',
  'how.hero.chart',
  'how.hero.register',
  'how.faq.start',
  // footer
  'footer.chart-credit',
  // lock (signed-out visitors: the trading panels on /chart, the learning map with its card and its
  // register link)
  'lock.overlay',
  'lock.prompt',
  'lock.sign-in',
  'lock.secondary',
  'lock.close',
  // tour (the guided-tour bubble)
  'tour.bubble',
  'tour.next',
  'tour.back',
  'tour.skip',
  'tour.skip-step',
  'tour.done',
  'tour.quiz-option',
  // A step's other way to the same goal ("Use the pencil instead"), and the line announcing a move
  'tour.alt',
  'tour.moved',
  // learn (the welcome card; the Route button and its learning map, whose second tab holds the habits)
  'nav.learn',
  'learn.card',
  'learn.card.start',
  'learn.card.dismiss',
  'session.retry',
  'path.drawer',
  'path.close',
  'path.progress',
  'path.tab',
  'path.chapter',
  'path.chapter.info',
  'path.chapter.overview',
  'path.node',
  'path.node.note',
  'path.legend',
  'path.test-out',
  'path.tour.skip',
  // the practice wallet and swap (practice/SwapPanel.tsx): chapter 2's simulated stop
  'swap.panel',
  'swap.close',
  'swap.tab',
  'swap.connect',
  'swap.offer',
  'swap.amounts',
  'swap.amount',
  'swap.review',
  'swap.status',
  'swap.balances',
  'swap.receipt',
  'swap.permissions',
  'swap.revoke',
  'swap.request',
  'swap.limit',
  'swap.reject',
  'swap.sign',
  'swap.ask-again',
  'swap.dismiss',
  // checkpoint (a chapter's ten mixed questions)
  'checkpoint.sheet',
  'checkpoint.close',
  'checkpoint.next',
  'checkpoint.result',
  'checkpoint.review',
  'checkpoint.retry',
  'checkpoint.done',
  // XP paid and the badge earned (profile and leagues)
  'checkpoint.xp',
  'checkpoint.badge',
  'lesson.xp',
  // lesson (the lesson sheet: cards, questions, the journal line, the close)
  'lesson.overlay',
  'lesson.sheet',
  'lesson.close',
  'lesson.back',
  'lesson.next',
  'lesson.beats',
  'lesson.photo',
  'lesson.meet',
  'lesson.option',
  'lesson.guess',
  // Choose buy or sell: the Buy or Sell button (variant `buy` / `sell`)
  'lesson.side',
  // Drag and drop: a numbered slot (variant: its index), a step to place (variant: its index)
  'lesson.slot',
  'lesson.step',
  // Match boxes: a term and a meaning (variant: its index in the question's pairs)
  'lesson.match-term',
  'lesson.match-meaning',
  // Pick the right ones (owner 2026-11-18): a tile (variant: its index in the question's tiles)
  'lesson.pick-tile',
  // Draw a line (owner 2026-11-18): the drawing area, its trash button and its hint
  'lesson.draw-area',
  'lesson.draw-clear',
  'lesson.draw-hint',
  // Drag and drop / Match boxes / Pick / Draw: the Check button that grades the board
  'lesson.check',
  // A card's worked sum (owner 2026-11-17): the breakdown, and its answer under the steps
  'lesson.math',
  'lesson.math.answer',
  // A card's analogy, told by one guide in glasses (owner 2026-11-17)
  'lesson.analogy',
  // Any lesson question after "Not quite.": Try again, which clears the answer (owner 2026-11-17)
  'lesson.retry',
  // The streak screen after a lesson's close, and its Continue
  'lesson.streak',
  'lesson.streak.continue',
  // A card's practice trade button (variant: its practice tour id)
  'lesson.practice',
  'lesson.try',
  // The close's feedback: the comment, its tags (variant: the tag) and Send
  'lesson.feedback',
  'lesson.feedback.tag',
  'lesson.feedback.send',
  'lesson.recap',
  'lesson.preview',
  /** The close's line on what the next lesson brings */
  'lesson.teaser',
  'lesson.highlight',
  'lesson.finish-line',
  'lesson.rating',
  'lesson.finish',
  'lesson.next-lesson',
  'lesson.term',
  'lesson.peek',
  'lesson.peek.close',
  'lesson.peek.from',
  'lesson.return',
  'lesson.chart',
  'lesson.can-do',
  // article (the interactive pieces, shared by the Blog's articles and the lessons' Try it)
  'article.notebook.next',
  'article.notebook.reset',
  'article.nora.amount',
  'article.nora.copies',
  'article.mailbox.step',
  'article.gossip.send',
  'article.balance.try',
  'article.stamp.try',
  'article.chain.change',
  'article.chain.reset',
  'article.answer.tile',
  'article.scenario.try',
  /** The mining race: one round of guesses, and starting over */
  'article.queue.size',
  'article.queue.limit',
  'article.candle.next',
  'article.candle.reset',
  'article.swing.size',
  'article.swing.moment',
  'article.scam.flag',
  'article.scam.next',
  'article.mining.guess',
  'article.mining.reset',
  'article.ledger.link',
  // notifications (the opt-in order-fill e-mail)
  'settings.notifications.fill-email',
  'notify.offer',
  'notify.offer.accept',
  'notify.offer.dismiss',
  'notify.unsubscribe.status',
  'learn.habit',
  'learn.streak',
  'learn.habits.error',
  // Report a bug (owner 2026-11-25)
  'nav.report',
  'lesson.report',
  'checkpoint.report',
  'path.report',
  'report.panel',
  'report.close',
  'report.email',
  'report.description',
  'report.screenshot',
  'report.submit',
] as const;

export type GuideAnchor = (typeof GUIDE_ANCHORS)[number];

const KNOWN: ReadonlySet<string> = new Set(GUIDE_ANCHORS);

/** True when `name` is a registered anchor (for data read at runtime, e.g. a tour file). */
export function isGuideAnchor(name: string): name is GuideAnchor {
  return KNOWN.has(name);
}

// ─── Helper ──────────────────────────────────────────────────────────────────

export type GuideProps =
  { 'data-guide': GuideAnchor } | { 'data-guide': GuideAnchor; 'data-guide-key': string };

/**
 * Props to spread onto the control: `<button {...guide('trade.submit')}>`, or for a row
 * `<tr {...guide('positions.row', 'linear:BTCUSDT')}>`. Always use this, never a raw string.
 */
export function guide(anchor: GuideAnchor, key?: string): GuideProps {
  return key === undefined
    ? { 'data-guide': anchor }
    : { 'data-guide': anchor, 'data-guide-key': key };
}

/** The CSS selector for an anchor (and optional row key) — for tests and the tour overlay. */
export function guideSelector(anchor: GuideAnchor, key?: string): string {
  return key === undefined
    ? `[data-guide="${anchor}"]`
    : `[data-guide="${anchor}"][data-guide-key="${key.replace(/["\\]/g, '\\$&')}"]`;
}
