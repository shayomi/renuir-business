import type { Locale } from '@/i18n/config';
import { appStoreLinks } from './app-stores';
import { SITE_URL } from './site';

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
  pt: { title: 'Renuir: app de perdidos e achados | Publica, compara e recupera',
    description: 'Carteira, chaves, telemóvel ou animal perdido? Publica um objeto perdido ou encontrado no Renuir, compara correspondências perto de ti e combina uma devolução segura.' },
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
export function homeStructuredData(locale: Locale, content: { faqQuestions: string[]; faqAnswers: string[] }) {
  const url = `${SITE_URL}/${locale}`;
  const { title, description } = homeSeo[locale];
  const organization = { '@type': 'Organization', '@id': `${SITE_URL}/#organization`, name: 'Renuir', url: SITE_URL,
    logo: `${SITE_URL}/icon`, sameAs: [appStoreLinks.google, appStoreLinks.apple].filter(Boolean) };
  const website = { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, name: 'Renuir', url: SITE_URL, inLanguage: locale,
    publisher: { '@id': `${SITE_URL}/#organization` } };
  const installUrls = [appStoreLinks.google, appStoreLinks.apple].filter(Boolean);
  const app = { '@type': 'MobileApplication', '@id': `${url}#app`, name: 'Renuir: AI Lost & Found', description, url,
    applicationCategory: 'LifestyleApplication',
    operatingSystem: [appStoreLinks.google && 'Android', appStoreLinks.apple && 'iOS'].filter(Boolean).join(', '),
    ...(installUrls.length ? { installUrl: installUrls[0], downloadUrl: installUrls } : {}),
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
    publisher: { '@id': `${SITE_URL}/#organization` }, inLanguage: locale };
  const faq = { '@type': 'FAQPage', '@id': `${url}#faq`, inLanguage: locale,
    mainEntity: content.faqQuestions.map((question, index) => ({ '@type': 'Question', name: stripTags(question),
      acceptedAnswer: { '@type': 'Answer', text: stripTags(content.faqAnswers[index] ?? '') } })) };
  const page = { '@type': 'WebPage', '@id': url, url, name: title, description, inLanguage: locale,
    isPartOf: { '@id': `${SITE_URL}/#website` }, about: { '@id': `${url}#app` } };
  return { '@context': 'https://schema.org', '@graph': [organization, website, page, app, faq] };
}
