import type { MetadataRoute } from 'next';
import { SITE_URL, ROUTES, languageAlternates } from '@/lib/site';
import { locales } from '@/i18n/config';

/** Bump when page content changes so search engines know to revisit. */
const LAST_MODIFIED = new Date('2026-11-27');

// Every language version is listed as its own URL, each pointing at its siblings.
export default function sitemap(): MetadataRoute.Sitemap {
  return ROUTES.flatMap((route) => locales.map((locale) => ({
    url: `${SITE_URL}/${locale}${route}`,
    lastModified: LAST_MODIFIED,
    changeFrequency: route === '' ? 'weekly' as const : 'monthly' as const,
    priority: route === '' ? 1 : 0.6,
    alternates: { languages: languageAlternates(route) },
  })));
}
