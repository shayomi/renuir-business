'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Globe } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import type { Locale } from '@/i18n/config';
import { Logo } from './Logo';

const languages: Record<Locale, string> = {
  de: 'Deutsch',
  en: 'English',
  es: 'Español',
  fr: 'Français',
  pl: 'Polski',
  pt: 'Português',
  tr: 'Türkçe',
  ar: 'العربية',
};

interface HeaderProps {
  links: { id: string; label: string }[];
  cta: string;
  languageLabel: string;
}

export default function Header({ links, cta, languageLabel }: HeaderProps) {
  const t = useTranslations('nav');
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);
  const langButtonRef = useRef<HTMLButtonElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!langOpen) return;
    const onPointer = (event: PointerEvent) => {
      if (event.target instanceof Node && !langRef.current?.contains(event.target)) setLangOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setLangOpen(false);
      langButtonRef.current?.focus();
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [langOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    // Everything behind the open menu is unreachable by keyboard and screen readers.
    const behind = [document.getElementById('main-content'), document.querySelector('body > footer, footer')].filter(
      (el): el is HTMLElement => el instanceof HTMLElement,
    );
    behind.forEach((el) => el.setAttribute('inert', ''));
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setMenuOpen(false);
      menuButtonRef.current?.focus();
    };
    // The full-screen menu only exists below the desktop breakpoint.
    const desktop = window.matchMedia('(min-width: 1024px)');
    const onResize = () => desktop.matches && setMenuOpen(false);
    document.addEventListener('keydown', onKey);
    desktop.addEventListener('change', onResize);
    return () => {
      document.body.style.overflow = previous;
      behind.forEach((el) => el.removeAttribute('inert'));
      document.removeEventListener('keydown', onKey);
      desktop.removeEventListener('change', onResize);
    };
  }, [menuOpen]);

  const languageList = (onPick: () => void, itemClass: string) =>
    (Object.entries(languages) as [Locale, string][]).map(([code, label]) => (
      <li key={code}>
        <Link
          href={pathname}
          locale={code}
          lang={code}
          hrefLang={code}
          aria-current={code === locale ? 'true' : undefined}
          onClick={onPick}
          className={itemClass}
        >
          <span className={code === 'ar' && locale !== 'ar' ? 'font-[system-ui]' : undefined}>{label}</span>
          {code === locale && <Check aria-hidden className="size-4 text-brand-ink" strokeWidth={2} />}
        </Link>
      </li>
    ));

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
        <div className="lift-1 mx-auto flex h-(--header-h) max-w-[74rem] items-center justify-between gap-4 rounded-full bg-surface/85 ps-5 pe-2.5 ring-1 ring-line backdrop-blur-xl backdrop-saturate-150 sm:ps-7">
          <Link href="/" aria-label="Renuir" className="shrink-0 text-brand dark:text-white" onClick={() => setMenuOpen(false)}>
            <Logo className="h-[1.625rem] w-auto" />
          </Link>

          <nav aria-label={t('label')} className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {links.map((link) => (
                <li key={link.id}>
                  <Link
                    href={`/#${link.id}`}
                    className="rounded-full px-3.5 py-2 text-[0.9375rem] text-ink-2 transition-colors duration-300 hover:bg-sunken hover:text-ink"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-1.5">
            <div
              ref={langRef}
              className="relative hidden sm:block"
              onBlur={(event) => {
                if (!langRef.current?.contains(event.relatedTarget as Node | null)) setLangOpen(false);
              }}
            >
              <button
                ref={langButtonRef}
                type="button"
                aria-expanded={langOpen}
                aria-controls="site-languages"
                onClick={() => setLangOpen((open) => !open)}
                className="inline-flex h-10 items-center gap-2 rounded-full px-3 text-[0.875rem] font-medium text-ink-2 transition-colors duration-300 hover:bg-sunken hover:text-ink"
              >
                <Globe aria-hidden className="size-[1.125rem]" strokeWidth={1.5} />
                <span className="sr-only">{`${languageLabel}: ${languages[locale]}, `}</span>
                {locale.toUpperCase()}
              </button>
              <ul
                id="site-languages"
                hidden={!langOpen}
                className="lift-2 absolute end-0 top-[calc(100%+0.75rem)] w-52 rounded-2xl bg-surface p-1.5 ring-1 ring-line"
              >
                {languageList(
                  () => setLangOpen(false),
                  'flex items-center justify-between rounded-xl px-3 py-2.5 text-[0.9375rem] text-ink-2 transition-colors hover:bg-sunken hover:text-ink aria-[current]:text-ink aria-[current]:font-medium',
                )}
              </ul>
            </div>

            <Link href="/#get" className="btn btn-ink hidden min-h-10 px-5 text-[0.9375rem] lg:inline-flex">
              {cta}
            </Link>

            <button
              ref={menuButtonRef}
              type="button"
              aria-label={menuOpen ? t('closeMenu') : t('openMenu')}
              aria-expanded={menuOpen}
              aria-controls="site-menu"
              onClick={() => setMenuOpen((open) => !open)}
              className="relative grid size-10 place-items-center rounded-full bg-sunken text-ink lg:hidden"
            >
              <span aria-hidden className={cn('absolute h-[1.5px] w-4 bg-current transition-transform duration-500 ease-(--ease-out-expo)', menuOpen ? 'rotate-45' : '-translate-y-[3.5px]')} />
              <span aria-hidden className={cn('absolute h-[1.5px] w-4 bg-current transition-transform duration-500 ease-(--ease-out-expo)', menuOpen ? '-rotate-45' : 'translate-y-[3.5px]')} />
            </button>
          </div>
        </div>
      </header>

      <div
        id="site-menu"
        inert={!menuOpen}
        className={cn(
          'fixed inset-0 z-40 overflow-y-auto bg-canvas/95 backdrop-blur-2xl transition-opacity duration-500 ease-(--ease-out-expo) lg:hidden',
          menuOpen ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
      >
        <div className="flex min-h-full flex-col px-6 pb-8 pt-28">
          <nav aria-label={t('label')}>
            <ul>
              {links.map((link, index) => (
                <li
                  key={link.id}
                  style={{ transitionDelay: menuOpen ? `${80 + index * 50}ms` : '0ms' }}
                  className={cn('border-b border-line transition-[opacity,transform] duration-700 ease-(--ease-out-expo)', menuOpen ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0')}
                >
                  <Link href={`/#${link.id}`} onClick={() => setMenuOpen(false)} className="block py-4 text-[1.75rem] font-medium leading-tight tracking-[-0.02em] text-ink rtl:tracking-normal">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div
            style={{ transitionDelay: menuOpen ? '380ms' : '0ms' }}
            className={cn('mt-10 transition-[opacity,transform] duration-700 ease-(--ease-out-expo)', menuOpen ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0')}
          >
            <p className="text-sm font-medium text-ink-3">{languageLabel}</p>
            <ul className="mt-3 grid grid-cols-2 gap-2">
              {languageList(
                () => setMenuOpen(false),
                'flex min-h-12 items-center justify-between rounded-xl bg-surface px-4 text-[0.9375rem] text-ink-2 ring-1 ring-line aria-[current]:font-medium aria-[current]:text-ink',
              )}
            </ul>
          </div>

          <Link href="/#get" onClick={() => setMenuOpen(false)} className="btn btn-brand btn-arrow mt-10 w-full justify-between ps-6">
            {cta}
            <span className="disc">
              <ArrowRight aria-hidden className="flip-rtl size-4" strokeWidth={1.75} />
            </span>
          </Link>
        </div>
      </div>
    </>
  );
}
