import Image from 'next/image';
import { ArrowRight, Mail, MapPin } from 'lucide-react';
import { getLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { getLanding } from '@/content/landing';
import { BusinessContactForm } from '@/components/shared/BusinessContactForm';

function reveal(index = 0) {
  return { 'data-reveal': '', style: { '--reveal-i': index } as React.CSSProperties };
}

export async function AboutPage() {
  const locale = await getLocale();
  const t = await getTranslations('about');
  const c = getLanding(locale);
  const screens = [c.how.steps[0], { image: 'ph1', alt: c.hero.imageAlt }, c.how.steps[2]];

  return (
    <main id="main-content">
      <section aria-labelledby="about-title" className="shell pt-36 sm:pt-44">
        <h1 id="about-title" className="t-h1 max-w-[17ch]">
          {t('hero.headline')}
        </h1>
        <p className="t-lede rise mt-7 max-w-2xl" style={{ '--rise-i': 1 } as React.CSSProperties}>
          {t('hero.subtitle')}
        </p>
        <div className="rise mt-9 flex flex-wrap gap-3" style={{ '--rise-i': 2 } as React.CSSProperties}>
          <Link href="/about-us#contact" className="btn btn-brand btn-arrow ps-6">
            {t('hero.ctaPrimary')}
            <span className="disc">
              <ArrowRight aria-hidden className="flip-rtl size-4" strokeWidth={1.75} />
            </span>
          </Link>
          <Link href="/#get" className="btn btn-quiet">
            {t('hero.ctaSecondary')}
          </Link>
        </div>
      </section>

      {/* Three moments of a return: report, match, handover. */}
      <div className="mt-16 px-3 sm:mt-24 sm:px-5">
        <div className="stage-in stage-brand relative mx-auto h-[22rem] max-w-[94rem] overflow-hidden rounded-3xl sm:h-[30rem] lg:h-[34rem]">
          <div className="absolute inset-0 mx-auto flex max-w-5xl items-end justify-center gap-[4%] px-6">
            {screens.map((screen, index) => (
              <Image
                key={screen.image}
                src={`/images/screens/${locale}/${screen.image}.webp`}
                alt={screen.alt}
                width={860}
                height={1364}
                preload={index === 1}
                fetchPriority={index === 1 ? 'high' : undefined}
                loading={index === 1 ? undefined : 'eager'}
                sizes="(min-width: 1024px) 20rem, 60vw"
                className={
                  index === 1
                    ? 'screen h-auto max-h-[88%] w-auto max-w-[70%] sm:max-w-[32%]'
                    : 'screen hidden h-auto max-h-[76%] w-auto max-w-[28%] sm:block'
                }
              />
            ))}
          </div>
        </div>
      </div>

      <section aria-labelledby="mission-title" className="section shell">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          <h2 id="mission-title" className="t-h2 max-w-[14ch]" {...reveal()}>
            {t('mission.headline')}
          </h2>
          <div className="max-w-xl" {...reveal(1)}>
            <p className="text-[clamp(1.25rem,1.9vw,1.625rem)] leading-[1.35] tracking-[-0.01em] text-ink rtl:leading-[1.7] rtl:tracking-normal">
              {t('mission.lead')}
            </p>
            <p className="t-body mt-6">{t('mission.body')}</p>
          </div>
        </div>
      </section>

      <div className="px-3 pb-3 sm:px-5 sm:pb-5">
        <section id="contact" aria-labelledby="contact-title" className="mx-auto max-w-[94rem] scroll-mt-28 rounded-3xl bg-surface ring-1 ring-line">
          <div className="section shell grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
            <div {...reveal()}>
              <h2 id="contact-title" className="t-h2">
                {t('contact.headline')}
              </h2>
              <p className="t-lede mt-6 max-w-md">{t('contact.subtitle')}</p>
              <ul className="mt-10 border-t border-line-strong">
                <li className="flex items-center gap-4 border-b border-line-strong py-5">
                  <Mail aria-hidden className="size-5 shrink-0 text-brand-ink" strokeWidth={1.5} />
                  <span className="sr-only">{t('contact.sidebar.emailLabel')}</span>
                  <a href="mailto:info@renuir.com" className="link text-[1.0625rem]">
                    info@renuir.com
                  </a>
                </li>
                <li className="flex items-center gap-4 border-b border-line-strong py-5 text-[1.0625rem] text-ink">
                  <MapPin aria-hidden className="size-5 shrink-0 text-brand-ink" strokeWidth={1.5} />
                  Berlin
                </li>
              </ul>
            </div>
            <div {...reveal(1)}>
              <BusinessContactForm source="contact" cta={t('contact.formCta')} />
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
