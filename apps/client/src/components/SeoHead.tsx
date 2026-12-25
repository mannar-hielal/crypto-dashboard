import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router';

import { fullTitle, jsonLdText, OG_IMAGE, OG_IMAGE_ALT, SITE_URL } from '@/lib/seo';

interface SeoHeadProps {
  title: string;
  description: string;
  path?: string;
  noIndex?: boolean;
  ogType?: 'website' | 'article';
  /** Structured data (schema.org) for this page, written as a JSON-LD block */
  jsonLd?: Record<string, unknown>;
}

export function SeoHead({
  title,
  description,
  path,
  noIndex,
  ogType = 'website',
  jsonLd,
}: SeoHeadProps) {
  const location = useLocation();
  const currentPath = path || location.pathname;
  const pageTitle = fullTitle(title);
  // Always the live site, so a preview deployment's canonical doesn't name itself
  const url = `${SITE_URL}${currentPath}`;

  return (
    <Helmet>
      <title>{pageTitle}</title>
      <meta name="description" content={description} />
      <meta property="og:title" content={pageTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:type" content={ogType} />
      <meta property="og:image" content={OG_IMAGE} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={OG_IMAGE_ALT} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={pageTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={OG_IMAGE} />
      <link rel="canonical" href={url} />
      {noIndex && <meta name="robots" content="noindex, nofollow" />}
      {/* 🔐 A data block, never run as script (so the CSP's script-src does not apply); its content
          is our own constants, escaped by `jsonLdText` so no text can close the tag */}
      {jsonLd && <script type="application/ld+json">{jsonLdText(jsonLd)}</script>}
    </Helmet>
  );
}
