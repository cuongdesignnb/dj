import type { Metadata } from 'next';

export const SITE_NAME = 'Connection Land';
export const DEFAULT_TITLE = 'Connection Land | Music, Events & Experiences';

/**
 * Page titles name the site exactly once. Editors and code often already end a
 * title with "| Connection Land"; only titles without the name get it appended.
 */
/** The brand's former name; text saved with it in Admin shows the current name. */
const LEGACY_SITE_NAME = /connection rave/gi;

export function currentSiteName(text: string): string {
  return text.replace(LEGACY_SITE_NAME, SITE_NAME);
}

export function brandTitle(raw: string | null | undefined): string {
  const title = currentSiteName(raw?.trim() || DEFAULT_TITLE);
  return title.toLowerCase().includes(SITE_NAME.toLowerCase()) ? title : `${title} | ${SITE_NAME}`;
}

/** Metadata title that bypasses the root `%s | Connection Land` template. */
export function siteTitle(raw: string | null | undefined): { absolute: string } {
  return { absolute: brandTitle(raw) };
}
export const DEFAULT_DESCRIPTION = 'Connection Land brings published music events, artists and experiences together.';

function rawSiteUrl() {
  return process.env.NEXT_PUBLIC_SITE_URL?.trim() || process.env.SITE_URL?.trim() || process.env.APP_URL?.trim() || 'http://localhost:3000';
}

export function siteUrl() {
  const raw = rawSiteUrl();
  try {
    return new URL(raw).toString().replace(/\/$/, '');
  } catch {
    return 'http://localhost:3000';
  }
}

export function isProductionSiteUrl(url = siteUrl()) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' && !['localhost', '127.0.0.1', '::1'].includes(parsed.hostname) && !/preview|staging/i.test(parsed.hostname);
  } catch {
    return false;
  }
}

export function isIndexingEnabled() {
  return process.env.SEO_INDEXING_ENABLED === 'true' && isProductionSiteUrl();
}

export type Indexability = {
  indexable?: boolean | null;
  follow?: boolean | null;
};

export function robotsFor(policy: Indexability = {}): NonNullable<Metadata['robots']> {
  const index = isIndexingEnabled() && policy.indexable !== false;
  const follow = policy.follow !== false;
  return {
    index,
    follow,
    googleBot: { index, follow, noarchive: !index },
  };
}

export function hasConfiguredProductionSeo() {
  return isIndexingEnabled() && isProductionSiteUrl();
}
