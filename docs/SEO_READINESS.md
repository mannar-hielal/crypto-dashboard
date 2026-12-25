# SEO & Marketing Readiness Checklist

## Tier 1 — Blocking (must do before public launch)

- [x] **robots.txt + sitemap.xml** — Place in `apps/client/public/`. Sitemap lists 19 public addresses (the pages, the Blog and its articles; `/login` is left out, 2026-11-26). Excludes `/dashboard`, `/unverified`, verify routes.
- [x] **Install `react-helmet-async`** — Set unique `<title>` + `<meta name="description">` on every public page component.
- [x] **OG + Twitter Card meta tags** — Default values in `index.html`, per-page overrides via react-helmet-async. Share image `og-image.png` (1200×630), rendered from `src/assets/og-image.svg` (2026-12-25).
- [x] **`<link rel="canonical">`** — One per page, written by `SeoHead` only: `index.html` answers every address, so it names none (2026-11-26).
- [x] **Per-page meta titles** — Unique titles set on all 16 public pages (see `SeoHead.tsx` for full list).

- [x] **Static head tags per route** (2026-12-25) — the build writes one HTML file per route (`src/lib/prerender.ts`, texts in `src/lib/seo.ts`): title, description, canonical, Open Graph, JSON-LD. Unknown addresses answer 404. Only the head is static; page bodies still render in the browser. A new route goes in `PAGE_SEO` or `NOINDEX_PATHS`.

## Tier 2 — Trust & conversion

- [x] **Privacy policy link in cookie banner** — Link to `/privacy`.
- [x] **Social proof on landing page** — Trust badges strip (SSL encryption, no real money, Bybit live data).
- [ ] **Social / community links in Footer** — X, Discord, GitHub (create accounts if needed).
- [x] **Newsletter / "Get Notified" CTA** — `NewsletterForm.tsx` wired into `CtaSection.tsx`'s non-live branch.

## Tier 3 — Performance

- [x] **Code splitting** — `React.lazy()` for all route pages in `App.tsx`.
- [x] **Lazy-load images** — `loading="lazy"` on below-the-fold images in `LandingPage.tsx`.

## Tier 4 — Content & growth

- [ ] **Blog / educational content** — the Blog exists since 2026-11-18 (`/blog`, nine articles moved out of the lessons, client-rendered with `SeoHead`). In `sitemap.xml` since 2026-11-26. Per-article structured data and static head tags since 2026-12-25. **Still to do:** 3–5 new articles ("What is paper trading?", "How to read candlestick charts"). `/about` is a `noindex` placeholder (`/support` is a real, indexed page since 2026-12-25).
- [ ] **Backlink strategy** — Product Hunt, relevant subreddits, paper trading comparison sites, GitHub.
- [x] **Competitive differentiation** — Visible USP on landing page (real-time Bybit data, free, no sign-up wall). Done 2026-10-03: hero "Live crypto charts. No signup." → `/chart`; landing retitled "Free Live Crypto Charts & Paper Trading" (Bybit only as the data source); **2026-11-22 rewrite:** landing "Learn Crypto Trading Free", features "Features: Learn Crypto by Doing", both about 35 characters before the site suffix; `/chart` description no longer promises trading without an account.

## Infrastructure & pre-launch

- [x] **Analytics** — Cloudflare Web Analytics installed (cookieless, no GDPR consent needed). GA4 deferred until post-launch when conversion tracking is needed.
- [ ] **Lighthouse audit** — Score 90+ Performance, 100 SEO.
- [ ] **Test all auth flows** — Signup → verify → login → dashboard end-to-end.
- [ ] **Mobile responsiveness** — Landing + dashboard on multiple device sizes.
- [ ] **PWA install test** — End-to-end on desktop and mobile.
- [ ] **`.well-known/` files** — DMARC, email deliverability setup.
- [ ] **Launch plan** — Channels, messaging, target audience defined.

---

## ✅ Completed

- [x] **Retire "Under Construction" splash** — Root `/` rendered `UnderConstructionPage` pre-launch; replaced by the real `LandingPage` on 2026-06-17. The app is now live in production.
- [x] **Brand logo (`public/logo.svg`)** — Created from `og-image.svg` design (purple-indigo gradient, bottom-aligned CPT). Replaced all inline CPT brand marks in TopBar, LegalLayout, auth pages, and UnderConstructionPage.
- [x] **Favicon (`public/favicon.svg`)** — Updated to match the brand logo (same gradient, same bottom-aligned CPT).
- [x] **PWA icons (`pwa-192x192.png`, `pwa-512x512.png`)** — Regenerated from the new logo, replacing the old candlestick chart design.
