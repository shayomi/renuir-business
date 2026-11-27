import data from './landing.json';
import type { Locale } from '@/i18n/config';

export type LandingContent = (typeof data)['en'];

const landing = data as Record<Locale, LandingContent>;

/** Landing page and navigation copy. Unknown locales fall back to German, the default locale. */
export function getLanding(locale: string): LandingContent {
  return landing[locale as Locale] ?? landing.de;
}
