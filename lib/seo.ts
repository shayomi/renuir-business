import type { Locale } from '@/i18n/config';
import { appStoreLinks } from './app-stores';
import { SITE_URL, localeUrl } from './site';

/**
 * Search titles and descriptions for the home page. They name the brand and the
 * words people actually search for; the on-page headline stays conversational.
 */
export const homeSeo: Record<Locale, { title: string; description: string }> = {
  en: { title: 'Renuir: Lost and Found App | Report, Match and Return Lost Items',
    description: 'Lost your wallet, keys, phone or pet? Post a lost or found report in Renuir, compare possible matches nearby, chat in the app and arrange a safe return. Free to post.' },
  de: { title: 'Renuir: Fundbüro-App | Verlorenes melden, Treffer finden, zurückbekommen',
    description: 'Geldbörse, Schlüssel, Handy oder Haustier verloren? Melde Verlorenes oder Gefundenes in Renuir, vergleiche Treffer in der Nähe und vereinbare eine sichere Rückgabe.' },
  es: { title: 'Renuir: app de objetos perdidos | Publica, compara y recupera',
    description: '¿Cartera, llaves, móvil o mascota perdidos? Publica un objeto perdido o encontrado en Renuir, compara coincidencias cerca y acuerda una devolución segura.' },
  fr: { title: 'Renuir : appli objets perdus et trouvés | Signalez, comparez, récupérez',
    description: 'Portefeuille, clés, téléphone ou animal perdu ? Signalez un objet perdu ou trouvé dans Renuir, comparez les correspondances proches et organisez une restitution sûre.' },
  pl: { title: 'Renuir: aplikacja rzeczy znalezionych | Zgłoś, porównaj, odzyskaj',
    description: 'Zgubiony portfel, klucze, telefon albo zwierzak? Zgłoś zgubę lub znalezisko w Renuir, porównaj dopasowania w okolicy i umów bezpieczny zwrot.' },
  pt: { title: 'Renuir: app de perdidos e achados | Publique, compare e recupere',
    description: 'Carteira, chaves, telemóvel ou animal perdido? Publique um objeto perdido ou encontrado na Renuir, compare correspondências perto de si e combine uma devolução segura.' },
  tr: { title: 'Renuir: kayıp eşya uygulaması | Bildir, karşılaştır, geri al',
    description: 'Cüzdan, anahtar, telefon ya da evcil hayvan mı kayıp? Renuir’de kayıp veya bulunan eşya ilanı ver, yakındaki eşleşmeleri karşılaştır ve güvenli bir teslim ayarla.' },
  ar: { title: 'Renuir: تطبيق المفقودات والموجودات | بلّغ، قارن، واسترجع',
    description: 'هل فقدت محفظتك أو مفاتيحك أو هاتفك أو حيوانك الأليف؟ انشر بلاغاً عن مفقود أو موجود في Renuir، قارن المطابقات القريبة ورتّب إرجاعاً آمناً.' },
};

const stripTags = (value: string) => value.replace(/<[^>]+>/g, '').trim();

/**
 * Structured data for the home page. Every statement mirrors what is visible on
 * the page: the app, its free price, the published store listing and the FAQ.
 */
export function homeStructuredData(locale: Locale, faqItems: { q: string; a: string }[]) {
  const url = localeUrl(locale);
  const { title, description } = homeSeo[locale];
  // The legal name, address and profiles let search engines connect this site with the
  // company already listed in the commercial register and business directories.
  const organization = { '@type': 'Organization', '@id': `${SITE_URL}/#organization`, name: 'Renuir',
    legalName: 'Renuir UG (haftungsbeschränkt)', url: `${SITE_URL}/`, email: 'info@renuir.com',
    logo: { '@type': 'ImageObject', url: `${SITE_URL}/icon`, width: 512, height: 512 },
    address: { '@type': 'PostalAddress', streetAddress: 'Hönower Wiesenweg 57', postalCode: '10318', addressLocality: 'Berlin', addressCountry: 'DE' },
    sameAs: ['https://www.linkedin.com/company/renuir', 'https://www.instagram.com/myrenuirapp', 'https://x.com/renuirug', appStoreLinks.google, appStoreLinks.apple].filter(Boolean) };
  const website = { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, name: 'Renuir', alternateName: ['Renuir Lost & Found', 'Renuir App'], url: `${SITE_URL}/`, inLanguage: locale,
    publisher: { '@id': `${SITE_URL}/#organization` } };
  const installUrls = [appStoreLinks.google, appStoreLinks.apple].filter(Boolean);
  const app = { '@type': 'MobileApplication', '@id': `${url}#app`, name: 'Renuir: AI Lost & Found', description, url,
    applicationCategory: 'LifestyleApplication',
    operatingSystem: [appStoreLinks.google && 'Android', appStoreLinks.apple && 'iOS'].filter(Boolean).join(', '),
    ...(installUrls.length ? { installUrl: installUrls[0], downloadUrl: installUrls } : {}),
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
    publisher: { '@id': `${SITE_URL}/#organization` }, inLanguage: locale };
  const faq = { '@type': 'FAQPage', '@id': `${url}#faq`, inLanguage: locale,
    mainEntity: faqItems.map(({ q, a }) => ({ '@type': 'Question', name: stripTags(q),
      acceptedAnswer: { '@type': 'Answer', text: stripTags(a) } })) };
  const page = { '@type': 'WebPage', '@id': url, url, name: title, description, inLanguage: locale,
    isPartOf: { '@id': `${SITE_URL}/#website` }, about: { '@id': `${url}#app` } };
  return { '@context': 'https://schema.org', '@graph': [organization, website, page, app, faq] };
}
