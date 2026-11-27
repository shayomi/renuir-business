import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { SITE_URL, languageAlternates, localeUrl } from './site';

const pages: Record<string, [string, string, string, string]> = {
  '/solutions': ['Lost and found for businesses', 'Fundsachen für Unternehmen', 'Explore item reporting, possible matches and coordinated returns for your team.', 'Fundmeldungen, mögliche Treffer und abgestimmte Rückgaben für Ihr Team.'],
  '/individual': ['Lost something? Start here', 'Verloren oder gefunden? Hier geht’s weiter', 'Report a loss or a find, compare possible matches and arrange a return with Renuir.', 'Verlust oder Fund melden, mögliche Treffer vergleichen und eine Rückgabe mit Renuir vereinbaren.'],
  '/developer': ['Developer integrations', 'Integrationen für Entwickler', 'Discuss Renuir API access, supported workflows and integration requirements.', 'API-Zugang, unterstützte Abläufe und Integrationsanforderungen mit Renuir besprechen.'],
  '/about-us': ['About Renuir', 'Über Renuir', 'Why we are building a clearer way to connect finders and owners.', 'Warum wir Finder und Eigentümer einfacher zusammenbringen möchten.'],
  '/support': ['Help and support', 'Hilfe und Support', 'Get help with item reports, possible matches, handovers and your Renuir account.', 'Hilfe zu Meldungen, möglichen Treffern, Übergaben und deinem Renuir-Konto.'],
  '/delete-account': ['Delete your account', 'Konto löschen', 'How to request deletion of your Renuir account and associated data.', 'So beantragst du die Löschung deines Renuir-Kontos und zugehöriger Daten.'],
};
/** About page search title and description in every published language. */
const aboutSeo: Record<string, [string, string]> = {
  en: ['About Renuir: the lost and found app', 'Renuir helps people find lost items and return found ones: report a loss or a find, get matched nearby and arrange a safe handover.'],
  de: ['Über Renuir: die Fundbüro-App', 'Renuir hilft, verlorene Gegenstände wiederzufinden und Fundsachen zurückzugeben: melden, Treffer in der Nähe finden und eine sichere Übergabe vereinbaren.'],
  es: ['Sobre Renuir: la app de objetos perdidos', 'Renuir ayuda a recuperar objetos perdidos y devolver los encontrados: publica, encuentra coincidencias cerca y acuerda una entrega segura.'],
  fr: ['À propos de Renuir : l’appli objets perdus et trouvés', 'Renuir aide à retrouver les objets perdus et à rendre ceux que l’on trouve : signalez, trouvez des correspondances à proximité et organisez une remise sûre.'],
  pl: ['O Renuir: aplikacja do rzeczy zgubionych i znalezionych', 'Renuir pomaga odzyskać zgubione rzeczy i oddać znalezione: zgłoś, znajdź dopasowania w okolicy i umów bezpieczne przekazanie.'],
  pt: ['Sobre a Renuir: a app de perdidos e achados', 'A Renuir ajuda a recuperar objetos perdidos e a devolver os encontrados: publique, encontre correspondências perto de si e combine uma entrega segura.'],
  tr: ['Renuir hakkında: kayıp eşya uygulaması', 'Renuir, kayıp eşyaları bulmaya ve bulunanları sahibine ulaştırmaya yardımcı olur: bildirin, yakındaki eşleşmeleri görün ve güvenli bir teslim planlayın.'],
  ar: ['عن Renuir: تطبيق المفقودات والموجودات', 'يساعدك Renuir على استعادة ما فقدته وإعادة ما وجدته: بلّغ، واعثر على تطابقات قريبة، ورتّب تسليمًا آمنًا.'],
};
const legalNamespaces: Record<string, string> = {'/privacy':'legal.privacy', '/terms':'legal.terms', '/cookies':'legal.cookies', '/accessibility':'legal.accessibility', '/imprint':'legal.imprint'};

const shareImage = (locale: string) => ({ url: `${SITE_URL}/${locale}/opengraph-image`, width: 1200, height: 630, alt: 'Renuir: lost and found app' });

export async function pageMetadata(locale: string, route: string): Promise<Metadata> {
  const german = locale === 'de';
  const entry = pages[route];
  let title = entry?.[german ? 1 : 0] ?? 'Renuir';
  let description = entry?.[german ? 3 : 2] ?? '';
  if (route === '/about-us' && aboutSeo[locale]) [title, description] = aboutSeo[locale];
  if (legalNamespaces[route]) {
    const t = await getTranslations({locale, namespace: legalNamespaces[route]});
    title = t('title');
    description = title;
  }
  const url = localeUrl(locale, route);
  // The About title already names the brand, so it skips the "| Renuir" suffix.
  const pageTitle = route === '/about-us' ? { absolute: title } : title;
  return {metadataBase:new URL(SITE_URL), title: pageTitle, description, alternates: {canonical:url, languages:languageAlternates(route)},
    // A page that sets its own Open Graph block drops the inherited share image, so name it here.
    openGraph:{title:`${title} | Renuir`, description, url, locale, type:'website', siteName:'Renuir', images:[shareImage(locale)]},
    twitter:{title:`${title} | Renuir`, description, card:'summary_large_image', images:[shareImage(locale).url]}};
}
