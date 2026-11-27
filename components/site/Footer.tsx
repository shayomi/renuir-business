import { ArrowUpRight } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { Logo } from './Logo';
import { CookieSettingsButton } from './CookieSettingsButton';

const linkClass = 'text-[0.9375rem] text-ink-2 transition-colors duration-300 hover:text-ink';

export default async function Footer() {
  const t = await getTranslations('footer');
  const nav = await getTranslations('nav');

  const company = [
    { href: '/about-us', label: nav('about') },
    { href: '/support', label: t('support') },
    { href: '/about-us#contact', label: t('contactLink') },
  ];
  const legal = [
    { href: '/privacy', label: t('privacy') },
    { href: '/terms', label: t('terms') },
    { href: '/cookies', label: t('cookies') },
    { href: '/imprint', label: t('imprint') },
    { href: '/accessibility', label: t('accessibility') },
    { href: '/delete-account', label: t('deleteAccount') },
  ];

  return (
    <footer className="px-3 pb-3 sm:px-5 sm:pb-5">
      <div className="mx-auto max-w-[94rem] rounded-3xl bg-surface ring-1 ring-line">
        <div className="shell py-14 sm:py-20">
          <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr] lg:gap-10">
            <div>
              <Link href="/" aria-label="Renuir" className="inline-block text-brand dark:text-white">
                <Logo className="h-8 w-auto" />
              </Link>
              <p className="t-body mt-6 max-w-sm">{t('tagline')}</p>
              <a href="mailto:info@renuir.com" className="link mt-6 inline-block text-[1.0625rem]">
                info@renuir.com
              </a>
            </div>

            <nav aria-label={t('company')}>
              <h2 className="text-sm font-medium text-ink-3">{t('company')}</h2>
              <ul className="mt-5 space-y-3.5">
                {company.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className={linkClass}>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-label={t('legal')}>
              <h2 className="text-sm font-medium text-ink-3">{t('legal')}</h2>
              <ul className="mt-5 space-y-3.5">
                {legal.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className={linkClass}>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <div className="mt-14 flex flex-col gap-4 border-t border-line pt-7 text-sm text-ink-3 sm:mt-20 sm:flex-row sm:items-center sm:justify-between">
            <p>{t('copyright')}</p>
            <div className="flex flex-wrap items-center gap-x-7 gap-y-3">
              <CookieSettingsButton label={t('cookieSettings')} className="cursor-pointer transition-colors duration-300 hover:text-ink" />
              <a
                href="https://linkedin.com/company/renuir"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 transition-colors duration-300 hover:text-ink"
              >
                LinkedIn
                <ArrowUpRight aria-hidden className="flip-rtl size-3.5" strokeWidth={1.75} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
