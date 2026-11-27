import type { Metadata } from 'next';
import ProductLanding from '@/components/product/ProductLanding';
import { getProductContent } from '@/components/product/content';
import { SITE_URL, languageAlternates } from '@/lib/site';
import { homeSeo, homeStructuredData } from '@/lib/seo';
import type { Locale } from '@/i18n/config';

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const structuredData = homeStructuredData(locale as Locale, getProductContent(locale));
  return <>
    {/* Static, version-controlled data: no user input reaches this script. */}
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }} />
    <ProductLanding locale={locale} />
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
