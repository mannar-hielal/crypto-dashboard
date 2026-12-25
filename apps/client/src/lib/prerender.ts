/**
 * The static HTML the build writes (vite.config.ts). The app renders in the browser, so without
 * this every address answers with the homepage's tags: link previews and crawlers that run no
 * JavaScript read only those. Each route gets a copy of index.html with its own head.
 *
 * Every written tag but `<title>` carries `data-rh`: main.tsx removes it before the app mounts and
 * `SeoHead` writes the page's own.
 */

import type { Article } from '../blog/posts';
import {
  articleSeo,
  fullTitle,
  jsonLdText,
  NOINDEX_PATHS,
  OG_IMAGE,
  OG_IMAGE_ALT,
  PAGE_SEO,
  SITE_URL,
  type PageSeo,
} from './seo';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

const meta = (attr: 'name' | 'property', key: string, content: string) =>
  `<meta ${attr}="${key}" content="${escapeHtml(content)}" data-rh="true" />`;

const NOINDEX_TAG = meta('name', 'robots', 'noindex, nofollow');

function headTags(page: PageSeo): string[] {
  const title = fullTitle(page.title);
  const url = `${SITE_URL}${page.path}`;
  return [
    meta('name', 'description', page.description),
    `<link rel="canonical" href="${url}" data-rh="true" />`,
    meta('property', 'og:title', title),
    meta('property', 'og:description', page.description),
    meta('property', 'og:url', url),
    meta('property', 'og:type', page.ogType ?? 'website'),
    meta('property', 'og:image', OG_IMAGE),
    meta('property', 'og:image:width', '1200'),
    meta('property', 'og:image:height', '630'),
    meta('property', 'og:image:alt', OG_IMAGE_ALT),
    meta('name', 'twitter:card', 'summary_large_image'),
    meta('name', 'twitter:title', title),
    meta('name', 'twitter:description', page.description),
    meta('name', 'twitter:image', OG_IMAGE),
    ...(page.jsonLd
      ? [`<script type="application/ld+json" data-rh="true">${jsonLdText(page.jsonLd)}</script>`]
      : []),
  ];
}

const addToHead = (html: string, tags: string[]) =>
  // A function, so a `$` in the text is inserted as it is
  html.replace('</head>', () => `  ${tags.join('\n    ')}\n  </head>`);

export function pageHtml(template: string, page: PageSeo, noIndex = false): string {
  const bare = template
    // Every data-rh tag is a void <meta>, and no content holds a ">"
    .replace(/[ \t]*<meta\b[^>]*data-rh="true"[^>]*>\n?/g, '')
    .replace(/<title>[^<]*<\/title>/, () => `<title>${escapeHtml(fullTitle(page.title))}</title>`);
  return addToHead(bare, [...headTags(page), ...(noIndex ? [NOINDEX_TAG] : [])]);
}

/** File name in dist → its HTML. Cloudflare Pages serves `a/b.html` at `/a/b` */
export function prerenderedFiles(
  template: string,
  articles: readonly Article[],
  isLive: boolean
): Map<string, string> {
  const shell = addToHead(template, [NOINDEX_TAG]);
  const files = new Map<string, string>([
    // Served with status 404 for an unknown address; the app still boots and redirects as before
    ['404.html', shell],
  ]);
  for (const path of NOINDEX_PATHS) files.set(`${path.slice(1)}.html`, shell);
  for (const page of [...Object.values(PAGE_SEO), ...articles.map(articleSeo)]) {
    const file = page.path === '/' ? 'index.html' : `${page.path.slice(1)}.html`;
    // Before launch the landing page and How it works stay out of the index, as their pages do
    const hidden = !isLive && (page.path === '/' || page.path === PAGE_SEO.howItWorks.path);
    files.set(file, pageHtml(template, page, hidden));
  }
  return files;
}
