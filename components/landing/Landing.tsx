import Image from 'next/image';
import { ArrowRight, Check, KeyRound, MapPin, MessageCircle, ShieldCheck, X } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { getLanding } from '@/content/landing';
import { Faq } from '@/components/site/Faq';
import { Logo } from '@/components/site/Logo';
import { StoreBadges } from '@/components/site/StoreBadges';
import { HowSteps } from './HowSteps';

const factIcons = [MessageCircle, ShieldCheck, MapPin, KeyRound];
const sideArt = [
  { src: '/images/product/onboarding1.webp', width: 384, height: 420 },
  { src: '/images/product/onboarding2.webp', width: 420, height: 386 },
];

function reveal(index = 0) {
  return { 'data-reveal': '', style: { '--reveal-i': index } as React.CSSProperties };
}

function Arrow() {
  return (
    <span className="disc">
      <ArrowRight aria-hidden className="flip-rtl size-4" strokeWidth={1.75} />
    </span>
  );
}

export default function Landing({ locale }: { locale: string }) {
  const c = getLanding(locale);
  const shot = (name: string) => `/images/screens/${locale}/${name}.webp`;

  return (
    <main id="main-content">
      {/* Hero */}
      <section aria-labelledby="hero-title" className="shell pt-28 sm:pt-32 lg:pt-28">
        <div className="grid items-center gap-12 lg:min-h-[calc(100dvh-10rem)] lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
          <div className="max-w-2xl">
            <h1 id="hero-title" className="t-hero">
              <span className="text-ink-3">{c.hero.titleLines[0]}</span>
              <br />
              {c.hero.titleLines[1]}
            </h1>
            <p className="t-lede rise mt-7 max-w-[34rem]" style={{ '--rise-i': 1 } as React.CSSProperties}>
              {c.hero.lede}
            </p>
            <div className="rise mt-9" style={{ '--rise-i': 2 } as React.CSSProperties}>
              <StoreBadges labels={c.stores} />
            </div>
          </div>

          <div className="stage-in stage-brand relative mx-auto aspect-[4/5] w-full max-w-[30rem] overflow-hidden rounded-3xl lg:aspect-auto lg:h-[min(40rem,calc(100dvh-11rem))] lg:max-w-none">
            <Image
              src={shot('ph1')}
              alt={c.hero.imageAlt}
              width={860}
              height={1364}
              preload
              fetchPriority="high"
              sizes="(min-width: 1024px) 24rem, 70vw"
              className="phone-in screen screen-fit"
            />
          </div>
        </div>

        <ul className="mt-10 grid gap-x-10 border-t border-line-strong sm:grid-cols-3 lg:mt-14">
          {c.hero.proof.map((item) => (
            <li key={item} className="flex items-center gap-3 border-b border-line py-5 text-[1.0625rem] text-ink sm:border-b-0">
              <Check aria-hidden className="size-[1.125rem] shrink-0 text-brand-ink" strokeWidth={2} />
              {item}
            </li>
          ))}
        </ul>
      </section>

      {/* Why Renuir */}
      <section id="why" aria-labelledby="why-title" className="section shell">
        <div className="max-w-3xl" {...reveal()}>
          <h2 id="why-title" className="t-h2">
            {c.why.title}
          </h2>
          <p className="t-lede mt-6 max-w-2xl">{c.why.lede}</p>
        </div>

        <div className="mt-14 grid gap-5 lg:mt-20 lg:grid-cols-2 lg:items-center">
          <div className="rounded-3xl bg-sunken p-8 sm:p-11" {...reveal()}>
            <h3 className="t-h3 text-ink-2">{c.why.oldTitle}</h3>
            <ul className="mt-8 space-y-5">
              {c.why.oldItems.map((item) => (
                <li key={item} className="flex items-start gap-4 text-[1.0625rem] leading-snug text-ink-2">
                  <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full ring-1 ring-line-strong">
                    <X aria-hidden className="size-3.5 text-ink-3" strokeWidth={1.75} />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="stage-brand lift-2 rounded-3xl p-8 sm:p-11 lg:py-16" {...reveal(1)}>
            <h3>
              <Logo className="h-8 w-auto" />
            </h3>
            <ul className="mt-9 space-y-5">
              {c.why.newItems.map((item) => (
                <li key={item} className="flex items-start gap-4 text-[1.1875rem] font-medium leading-snug">
                  <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-white text-[#2438eb]">
                    <Check aria-hidden className="size-3.5" strokeWidth={2.5} />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* How it works */}
      <div className="px-3 sm:px-5">
        <section id="how" aria-labelledby="how-title" className="section mx-auto max-w-[94rem] rounded-3xl bg-surface ring-1 ring-line">
          <div className="shell" {...reveal()}>
            <HowSteps steps={c.how.steps} locale={locale}>
              <h2 id="how-title" className="t-h2">
                {c.how.title}
              </h2>
              <p className="t-lede mt-6">{c.how.lede}</p>
            </HowSteps>
          </div>
        </section>
      </div>

      {/* Lost or found */}
      <section aria-labelledby="sides-title" className="section shell">
        <h2 id="sides-title" className="t-h2 max-w-3xl" {...reveal()}>
          {c.sides.title}
        </h2>
        <div className="mt-12 grid gap-5 lg:mt-16 lg:grid-cols-2">
          {c.sides.cards.map((card, index) => (
            <article
              key={card.label}
              className={
                index === 0
                  ? 'relative flex flex-col overflow-hidden rounded-3xl bg-tint p-8 ring-1 ring-tint-line sm:min-h-[26rem] sm:p-11'
                  : 'relative flex flex-col overflow-hidden rounded-3xl bg-surface p-8 ring-1 ring-line sm:min-h-[26rem] sm:p-11'
              }
              {...reveal(index)}
            >
              <p className="text-[0.9375rem] font-medium text-brand-ink">{card.label}</p>
              <h3 className="mt-4 max-w-[16ch] text-[clamp(1.75rem,2.6vw,2.375rem)] font-medium leading-[1.08] tracking-[-0.025em] rtl:leading-[1.4] rtl:tracking-normal">
                {card.title}
              </h3>
              <p className="t-body mt-5 max-w-[30ch]">{card.body}</p>
              <Link href="/#get" className="btn btn-quiet btn-arrow mt-9 w-fit bg-surface ps-5 sm:mt-auto">
                {c.cta}
                <Arrow />
              </Link>
              <Image
                src={sideArt[index].src}
                alt=""
                width={sideArt[index].width}
                height={sideArt[index].height}
                sizes="13rem"
                className="pointer-events-none absolute -bottom-2 end-6 hidden h-auto w-44 sm:block lg:w-52"
              />
            </article>
          ))}
        </div>
      </section>

      {/* Safety */}
      <div className="px-3 sm:px-5">
        <section
          id="safety"
          aria-labelledby="safety-title"
          className="mx-auto max-w-[94rem] overflow-hidden rounded-3xl bg-[#0b0d12] text-white ring-1 ring-white/10 dark:bg-surface"
        >
          <div className="shell grid gap-12 pt-16 sm:pt-24 lg:grid-cols-[1.2fr_0.8fr] lg:gap-16 lg:pt-28">
            <div className="lg:pb-28">
              <div {...reveal()}>
                <h2 id="safety-title" className="t-h2 max-w-[16ch]">
                  {c.safety.title}
                </h2>
                <p className="t-lede mt-6 max-w-xl text-white/70">{c.safety.lede}</p>
              </div>
              <ul className="mt-12 grid gap-x-10 sm:grid-cols-2 lg:mt-16">
                {c.safety.facts.map((fact, index) => {
                  const Icon = factIcons[index];
                  return (
                    <li key={fact.title} className="border-t border-white/12 py-7" {...reveal(index % 2)}>
                      <Icon aria-hidden className="size-6 text-[#9aa6ff]" strokeWidth={1.5} />
                      <h3 className="mt-5 text-[1.1875rem] font-medium tracking-[-0.01em] rtl:tracking-normal">{fact.title}</h3>
                      <p className="mt-2 text-[1rem] leading-relaxed text-white/65">{fact.body}</p>
                    </li>
                  );
                })}
              </ul>
            </div>
            <div className="stage-brand relative mb-8 aspect-[10/11] w-full overflow-hidden rounded-[1.75rem] sm:mb-12 lg:mb-0 lg:aspect-[4/5] lg:self-center" {...reveal(1)}>
              <Image
                src={shot('ph4')}
                alt={c.safety.imageAlt}
                width={860}
                height={1364}
                sizes="(min-width: 1024px) 22rem, 62vw"
                className="screen screen-fit"
              />
            </div>
          </div>
        </section>
      </div>

      {/* Missing pets */}
      <section id="pets" aria-labelledby="pets-title" className="section shell">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div className="stage-tint relative mx-auto aspect-[10/11] w-full max-w-[34rem] overflow-hidden rounded-3xl ring-1 ring-tint-line" {...reveal()}>
            <Image
              src={shot('ph6')}
              alt={c.pets.imageAlt}
              width={860}
              height={1364}
              sizes="(min-width: 1024px) 26rem, 58vw"
              className="screen screen-fit"
            />
          </div>
          <div {...reveal(1)}>
            <h2 id="pets-title" className="t-h2 max-w-[15ch]">
              {c.pets.title}
            </h2>
            <p className="t-lede mt-6 max-w-lg">{c.pets.lede}</p>
            <Link href="/#get" className="btn btn-brand btn-arrow mt-9 ps-6">
              {c.cta}
              <Arrow />
            </Link>
          </div>
        </div>
      </section>

      {/* Venues */}
      <section id="venues" aria-labelledby="venues-title" className="shell">
        <div className="flex flex-col gap-8 rounded-3xl bg-surface p-8 ring-1 ring-line sm:p-12 lg:flex-row lg:items-center lg:justify-between lg:p-14" {...reveal()}>
          <div>
            <h2 id="venues-title" className="text-[clamp(1.75rem,3vw,2.5rem)] font-medium leading-[1.08] tracking-[-0.025em] rtl:leading-[1.4] rtl:tracking-normal">
              {c.venues.title}
            </h2>
            <p className="t-lede mt-4">{c.venues.body}</p>
          </div>
          <Link href="/about-us#contact" className="btn btn-ink btn-arrow w-fit shrink-0 ps-6">
            {c.contact}
            <Arrow />
          </Link>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" aria-labelledby="faq-title" className="section shell">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div {...reveal()}>
            <h2 id="faq-title" className="t-h2">
              {c.faq.title}
            </h2>
            <p className="t-lede mt-6">
              {c.faq.ledePrefix}{' '}
              <a href="mailto:info@renuir.com" className="link">
                info@renuir.com
              </a>
            </p>
          </div>
          <div {...reveal(1)}>
            <Faq items={c.faq.items} />
          </div>
        </div>
      </section>

      {/* Get the app */}
      <div className="px-3 pb-3 sm:px-5 sm:pb-5">
        <section id="get" aria-labelledby="get-title" className="stage-brand mx-auto max-w-[94rem] rounded-3xl px-6 py-24 text-center sm:py-32 lg:py-40">
          <div {...reveal()}>
            <h2 id="get-title" className="t-display mx-auto max-w-[14ch]">
              {c.final.title}
            </h2>
            <p className="mx-auto mt-7 max-w-xl text-[clamp(1.0625rem,1.4vw,1.25rem)] leading-normal text-white/80">{c.final.body}</p>
            <StoreBadges labels={c.stores} onBrand align="center" className="mt-10" />
          </div>
        </section>
      </div>
    </main>
  );
}
