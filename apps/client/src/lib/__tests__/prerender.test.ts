import { describe, it, expect } from 'vitest';

import html from '../../../index.html?raw';
import app from '../../App.tsx?raw';
import redirects from '../../../public/_redirects?raw';
import sitemap from '../../../public/sitemap.xml?raw';
import { ARTICLES } from '../../blog/posts';
import { prerenderedFiles, pageHtml } from '../prerender';
import { jsonLdText, NOINDEX_PATHS, PAGE_SEO, SITE_URL } from '../seo';

const files = prerenderedFiles(html, ARTICLES, true);
const parse = (file: string) => new DOMParser().parseFromString(files.get(file) ?? '', 'text/html');
const content = (doc: Document, selector: string) =>
  doc.querySelector(selector)?.getAttribute('content');

describe('prerenderedFiles', () => {
  it('should give an article its own title, description, canonical and og tags', () => {
    const doc = parse('blog/money-101.html');

    expect(doc.title).toBe('Money 101: what makes something money | cryptopapertrade.com');
    expect(doc.querySelectorAll('meta[name="description"]')).toHaveLength(1);
    expect(content(doc, 'meta[property="og:description"]')).toMatch(/^Money is whatever/);
    expect(content(doc, 'meta[property="og:type"]')).toBe('article');
    expect(content(doc, 'meta[property="og:image"]')).toBe(`${SITE_URL}/og-image.png`);
    expect(doc.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(
      `${SITE_URL}/blog/money-101`
    );
    const ld = JSON.parse(doc.querySelector('script[type="application/ld+json"]')!.textContent!);
    expect(ld['@graph'][0]['@type']).toBe('BlogPosting');
    expect(doc.querySelector('meta[name="robots"]')).toBeNull();
  });

  it('should mark every tag it writes for removal when the app mounts', () => {
    const tags = parse('terms.html').head.querySelectorAll(
      'meta[name="description"], meta[property^="og:"]:not([property="og:site_name"]), meta[name^="twitter:"], link[rel="canonical"]'
    );
    expect(tags.length).toBeGreaterThan(8);
    for (const tag of tags) expect(tag.getAttribute('data-rh')).toBe('true');
  });

  it('should keep the CSP of index.html on every page', () => {
    const csp = (doc: Document) => content(doc, 'meta[http-equiv="Content-Security-Policy"]');
    const original = csp(new DOMParser().parseFromString(html, 'text/html'));
    expect(original).toContain("default-src 'self'");
    for (const file of files.keys()) expect(csp(parse(file))).toBe(original);
  });

  it('should escape page text in attributes, the title and JSON-LD', () => {
    const out = pageHtml(html, {
      path: '/x',
      title: 'A </title> "b" $&',
      description: '"><script>',
      jsonLd: { a: '</script>' },
    });
    expect(out).not.toContain('"><script>');
    expect(out).toContain('A &lt;/title&gt; &quot;b&quot; $&amp;');
    expect(out.match(/<\/script>/g)).toHaveLength(html.match(/<\/script>/g)!.length + 1);
    expect(JSON.parse(jsonLdText({ a: '<&>' }))).toEqual({ a: '<&>' });
    expect(jsonLdText({ a: '<&>' })).not.toMatch(/[<>&]/);
  });

  it('should keep the shell, the 404 page and pre-launch marketing pages out of the index', () => {
    for (const file of ['404.html', 'dashboard.html', 'verify-email.html'])
      expect(content(parse(file), 'meta[name="robots"]')).toBe('noindex, nofollow');
    const soon = prerenderedFiles(html, ARTICLES, false);
    expect(soon.get('index.html')).toContain('noindex');
    expect(soon.get('terms.html')).not.toContain('noindex');
  });

  it('should answer every route of App.tsx, so none of them returns 404', () => {
    const routes = [...app.matchAll(/<Route\s+path="([^"]+)"/g)].map((m) => m[1]);
    const written = [...Object.values(PAGE_SEO).map((p) => p.path), ...NOINDEX_PATHS] as string[];
    // Written one by one (the articles) or rewritten by _redirects (the market addresses)
    const dynamic = ['/blog/:slug', '/dashboard/spot/:base/:quote', '/dashboard/usdt/:symbol'];
    const missing = routes.filter(
      (r) => r !== '*' && r !== '/dashboard/*' && !dynamic.includes(r) && !written.includes(r)
    );
    expect(routes.length).toBeGreaterThan(20);
    expect(missing).toEqual([]);
    expect(redirects).toMatch(/^\/dashboard\/\*\s+\/dashboard\s+200$/m);
  });

  it('should write a file for every sitemap address', () => {
    for (const [, url] of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) {
      const path = url.slice(SITE_URL.length + 1);
      expect(files.has(path ? `${path}.html` : 'index.html'), url).toBe(true);
    }
  });
});
