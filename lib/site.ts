import { locales } from '@/i18n/config';

/** Canonical production origin. Override with NEXT_PUBLIC_SITE_URL at deploy time. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.renuir.com'
).replace(/\/$/, '');

/**
 * The site is indexable by default. Set SITE_NOINDEX=true on staging to keep
 * it out of search while production gets indexed.
 */
export const shouldIndex = process.env.SITE_NOINDEX !== 'true';

/** Top-level routes (locale is prefixed per entry). */
export const ROUTES = [
  '',
  '/about-us',
  '/privacy',
  '/support',
  '/terms',
  '/cookies',
  '/delete-account',
  '/accessibility',
  '/imprint',
] as const;

/**
 * The public URL of a page. The German home page is the domain root (Google only
 * reads a site name from a domain-level home page); every other page keeps its
 * locale prefix.
 */
export function localeUrl(locale: string, route = ''): string {
  return locale === 'de' && route === '' ? `${SITE_URL}/` : `${SITE_URL}/${locale}${route}`;
}

/** Routes published only in German and English; other locales redirect them to English. */
export const EN_DE_ONLY_ROUTES = new Set<string>([
  '/privacy',
  '/support',
  '/terms',
  '/cookies',
  '/delete-account',
  '/accessibility',
  '/imprint',
]);

/** The locales a route is actually published in. */
export function routeLocales(route: string): readonly (typeof locales)[number][] {
  return EN_DE_ONLY_ROUTES.has(route) ? (['de', 'en'] as const) : locales;
}

/** Build the hreflang alternates map for a route, listing only the language versions that exist. */
export function languageAlternates(route: string): Record<string, string> {
  return {
    ...Object.fromEntries(routeLocales(route).map((locale) => [locale, localeUrl(locale, route)])),
    // Visitors whose language we do not offer are sent to the English page.
    'x-default': `${SITE_URL}/en${route}`,
  };
}

export { locales };
