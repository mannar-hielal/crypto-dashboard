/**
 * What search engines and link previews read about each public page: the one source for the pages'
 * `SeoHead` and for the static HTML the build writes per route (`lib/prerender.ts`).
 *
 * Loaded by vite.config.ts too, so: relative or type-only imports, no React, no browser globals.
 */

import type { Article } from '../blog/posts';

export const SITE_URL = 'https://cryptopapertrade.com';
export const SITE_NAME = 'cryptopapertrade.com';
/** 1200×630, rendered from src/assets/og-image.svg (social sites don't draw SVG) */
export const OG_IMAGE = `${SITE_URL}/og-image.png`;
export const OG_IMAGE_ALT = 'cryptopapertrade.com: paper trade crypto with real-time price feeds';

export interface PageSeo {
  path: string;
  /** Without the site suffix, which `fullTitle` adds */
  title: string;
  description: string;
  ogType?: 'website' | 'article';
  jsonLd?: Record<string, unknown>;
}

export function fullTitle(title: string): string {
  return `${title} | ${SITE_NAME}`;
}

/** JSON for a `<script type="application/ld+json">` block. 🔐 No text in it can close the tag */
export function jsonLdText(data: Record<string, unknown>): string {
  // The last two are the line and paragraph separators
  return JSON.stringify(data).replace(
    /[<>&\u2028\u2029]/g,
    (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`
  );
}

const ORGANIZATION = {
  '@type': 'Organization',
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  logo: `${SITE_URL}/pwa-512x512.png`,
};

export const SUPPORT_DESCRIPTION =
  'Help with cryptopapertrade.com: password and verification e-mails, your data and account, practice orders and fees, lessons, and how to e-mail us.';

export const PAGE_SEO = {
  home: {
    path: '/',
    title: 'Learn Crypto Trading Free',
    description:
      'Learn crypto trading from zero with short lessons, then practise on a live chart with $10,000 of pretend money. Free, no real money, and the chart needs no sign up.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [{ '@type': 'WebSite', name: SITE_NAME, url: `${SITE_URL}/` }, ORGANIZATION],
    },
  },
  howItWorks: {
    path: '/how-it-works',
    title: 'How It Works: Learn Crypto Trading by Doing',
    description:
      'How cryptopapertrade.com works: short crypto lessons, a live chart with real prices and a $10,000 practice account, and what happens behind the screen. Free, paper money only.',
  },
  chart: {
    path: '/chart',
    title: 'Live Crypto Chart — Free, No Signup Required',
    description:
      'Live BTC, ETH, SOL and more crypto charts with indicators and drawing tools — free, no signup. Paper trading with a free account.',
  },
  blog: {
    path: '/blog',
    title: 'Blog — How Crypto and Trading Work, in Plain Words',
    description:
      'Plain-English articles on how Bitcoin works, how an exchange sets the price, why prices swing and how to spot a scam. Free to read, no signup.',
  },
  support: { path: '/support', title: 'Support', description: SUPPORT_DESCRIPTION },
  register: {
    path: '/register',
    title: 'Create Free Account',
    description:
      'Sign up for a free crypto paper trading account. Start with $10,000 virtual balance, no credit card required.',
  },
  login: {
    path: '/login',
    title: 'Log In',
    description:
      'Log in to your cryptopapertrade.com account to access your paper trading dashboard.',
  },
  terms: {
    path: '/terms',
    title: 'Terms of Service',
    description:
      'Terms of service for cryptopapertrade.com — a free crypto paper trading platform.',
  },
  privacy: {
    path: '/privacy',
    title: 'Privacy Policy',
    description:
      'Privacy policy for cryptopapertrade.com. Learn how we collect, use, and protect your data (nDSG and GDPR compliant).',
  },
  security: {
    path: '/security',
    title: 'Security',
    description: 'Security practices and vulnerability disclosure for cryptopapertrade.com.',
  },
  aup: {
    path: '/aup',
    title: 'Acceptable Use Policy',
    description: 'Acceptable use policy for cryptopapertrade.com paper trading platform.',
  },
} satisfies Record<string, PageSeo>;

/**
 * The app's other addresses: each gets a `noindex` copy of the app shell, so it still answers 200
 * once unknown addresses answer 404. A new route goes here or in `PAGE_SEO` (a test checks
 * App.tsx); a route with a parameter also needs a rewrite in public/_redirects.
 */
export const NOINDEX_PATHS = [
  '/about',
  '/forgot-password',
  '/reset-password',
  '/unverified',
  '/verify-email',
  '/verify-email-change',
  '/newsletter/verify',
  '/newsletter/unsubscribe',
  '/notifications/unsubscribe',
  '/dashboard',
  '/path',
  '/profile',
  '/leaderboard',
  '/admin/newsletter',
  '/admin/metrics',
  '/admin/feedback',
] as const;

/** SunCoin shows no summary on the page (owner 2026-10-28); a preview still needs a line */
const DESCRIPTIONS: Partial<Record<Article['id'], string>> = {
  suncoin:
    'Three friends, pretend money and one notebook: a plain-English story about ledgers, balances and the risk of trusting a single record keeper.',
};

export function articleSeo(article: Article): PageSeo {
  const path = `/blog/${article.id}`;
  const url = `${SITE_URL}${path}`;
  const description =
    article.summary ??
    DESCRIPTIONS[article.id] ??
    `${article.title}: a plain-English article on ${SITE_NAME}.`;
  return {
    path,
    title: article.title,
    description,
    ogType: 'article',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'BlogPosting',
          headline: article.title,
          description,
          dateModified: article.checked,
          mainEntityOfPage: url,
          image: OG_IMAGE,
          author: ORGANIZATION,
          publisher: ORGANIZATION,
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Blog', item: `${SITE_URL}/blog` },
            { '@type': 'ListItem', position: 2, name: article.title, item: url },
          ],
        },
      ],
    },
  };
}
