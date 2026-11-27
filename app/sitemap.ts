import type { MetadataRoute } from 'next';
import { SITE_URL, ROUTES, languageAlternates, routeLocales } from '@/lib/site';

/** Bump when page content changes so search engines know to revisit. */
const LAST_MODIFIED = new Date('2026-11-27');

// Every language version is listed as its own URL, each pointing at its siblings.
export default function sitemap(): MetadataRoute.Sitemap {
  return ROUTES.flatMap((route) => routeLocales(route).map((locale) => ({
    url: `${SITE_URL}/${locale}${route}`,
    lastModified: LAST_MODIFIED,
    changeFrequency: route === '' ? 'weekly' as const : 'monthly' as const,
    priority: route === '' ? 1 : route === '/about-us' || route === '/support' ? 0.7 : 0.4,
    alternates: { languages: languageAlternates(route) },
  })));
}
