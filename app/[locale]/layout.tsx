import type { Metadata } from "next";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { SITE_URL, shouldIndex, languageAlternates, localeUrl } from "@/lib/site";
import "../globals.css";
import { preload } from "react-dom";
import Footer from "@/components/site/Footer";
import Header from "@/components/site/Header";
import { RevealObserver } from "@/components/site/Reveal";
import { getLanding } from "@/content/landing";
import { CookieConsent } from "@/components/shared/CookieConsent";
import { ConsentedAnalytics } from "@/components/shared/ConsentedAnalytics";
import { ConsentedAds } from "@/components/shared/ConsentedAds";
import { ConsentedClarity } from "@/components/shared/ConsentedClarity";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "home.hero" });
  const description = t("subtitle");

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: locale === "de" ? "Renuir: Verloren & Gefunden" : "Renuir: Lost & Found",
      template: "%s | Renuir",
    },
    description,
    authors: [{ name: "Renuir" }],
    applicationName: "Renuir",
    openGraph: {
      title: locale === "de" ? "Renuir: Verloren & Gefunden" : "Renuir: Lost & Found",
      description,
      type: "website",
      siteName: "Renuir",
      url: localeUrl(locale),
      locale,
    },
    twitter: {
      title: locale === "de" ? "Renuir: Verloren & Gefunden" : "Renuir: Lost & Found",
      description,
      card: "summary_large_image",
    },
    alternates: {
      canonical: localeUrl(locale),
      languages: languageAlternates(""),
    },
    // Set these in the hosting environment to verify the site with search engines.
    verification: {
      google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
      other: process.env.BING_SITE_VERIFICATION ? { 'msvalidate.01': process.env.BING_SITE_VERIFICATION } : undefined,
    },
    robots: shouldIndex
      ? { index: true, follow: true, googleBot: { index: true, follow: true } }
      : { index: false, follow: false, googleBot: { index: false, follow: false } },
  };
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const messages = await getMessages();
  // Client components only need these namespaces. Sending the whole catalogue (legal
  // texts included) would add well over 100 KB of HTML to every page.
  const pick = (key: string) => (messages as Record<string, unknown>)[key];
  const legal = pick("legal") as Record<string, Record<string, unknown>> | undefined;
  const clientMessages = {
    nav: pick("nav"),
    common: pick("common"),
    cookies: pick("cookies"),
    errors: pick("errors"),
    downloads: pick("downloads"),
    legal: { cookies: { title: legal?.cookies?.title }, privacy: { title: legal?.privacy?.title } },
  } as typeof messages;
  const t = await getTranslations("nav");
  const dir = locale === "ar" ? "rtl" : "ltr";
  const content = getLanding(locale);

  // The two cuts that paint the first screen.
  preload("/fonts/neue/web/PPNeueMontreal-Medium.woff2", { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  preload("/fonts/neue/web/PPNeueMontreal-Regular.woff2", { as: "font", type: "font/woff2", crossOrigin: "anonymous" });

  return (
    <html lang={locale} dir={dir} data-scroll-behavior="smooth" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:start-4 focus:z-[100] focus:rounded-full focus:bg-brand focus:px-5 focus:py-3 focus:text-white"
        >
          {t("skip")}
        </a>
        <NextIntlClientProvider locale={locale} messages={clientMessages}>
          <Header links={content.nav.links} cta={content.cta} languageLabel={content.nav.language} />
          {children}
          <Footer />
          <RevealObserver />
          <CookieConsent />
          <ConsentedAnalytics />
          <ConsentedAds />
          <ConsentedClarity />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
