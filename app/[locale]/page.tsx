import type { Metadata } from 'next';
import Landing from '@/components/landing/Landing';
import { getLanding } from '@/content/landing';
import { SITE_URL, languageAlternates } from '@/lib/site';
import { homeSeo, homeStructuredData } from '@/lib/seo';
import { notFound } from 'next/navigation';
import { hasLocale } from 'next-intl';
import { routing } from '@/i18n/routing';
import type { Locale } from '@/i18n/config';

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  // Unknown first segments (a stray /favicon.ico, say) are not locales.
  if (!hasLocale(routing.locales, locale)) notFound();
  const structuredData = homeStructuredData(locale as Locale, getLanding(locale).faq.items);
  return <>
    {/* Static, version-controlled data: no user input reaches this script. */}
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }} />
    <Landing locale={locale} />
  </>;
}
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const seo = homeSeo[locale as Locale] ?? homeSeo.en;
  const url = `${SITE_URL}/${locale}`;
  return { title: { absolute: seo.title }, description: seo.description,
    alternates: { canonical: url, languages: languageAlternates('') },
    openGraph: { title: seo.title, description: seo.description, url, locale, type: 'website', siteName: 'Renuir' },
    twitter: { title: seo.title, description: seo.description, card: 'summary_large_image' } };
}
