import { getTranslations } from 'next-intl/server';
import { appStoreLinks } from '@/lib/app-stores';
import { cn } from '@/lib/utils';
import type { LandingContent } from '@/content/landing';

function AppleGlyph() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-7 shrink-0">
      <path fill="currentColor" d="M16.4 12.6c0-2.4 2-3.6 2.1-3.7-1.2-1.7-3-1.9-3.6-2-1.5-.2-3 .9-3.8.9-.8 0-2-.9-3.3-.9-1.7 0-3.3 1-4.2 2.5-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8s2 .8 3.3.8c1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9-.1 0-2.8-1.1-2.8-4.2zM13.9 5.2c.7-.8 1.2-2 1-3.2-1 .1-2.3.7-3 1.5-.7.8-1.2 2-1.1 3.1 1.2.1 2.3-.6 3.1-1.4z" />
    </svg>
  );
}

function PlayGlyph() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-7 shrink-0">
      <path fill="#34A853" d="M3.6 2.3 13.4 12l-9.8 9.7c-.4-.2-.6-.7-.6-1.2V3.5c0-.5.2-1 .6-1.2z" />
      <path fill="#FBBC04" d="m17 8.4-3.6 3.6L17 15.6l4-2.3c1.1-.6 1.1-2 0-2.6z" />
      <path fill="#EA4335" d="M13.4 12 3.6 21.7c.4.2.9.2 1.4-.1L17 15.6z" />
      <path fill="#4285F4" d="M13.4 12 17 8.4 5 2.4c-.5-.3-1-.3-1.4-.1z" />
    </svg>
  );
}

interface StoreBadgesProps {
  labels: LandingContent['stores'];
  /** Set on the brand-blue stage, where the note needs white text. */
  onBrand?: boolean;
  align?: 'start' | 'center';
  className?: string;
}

const badge =
  'inline-flex h-14 items-center gap-3 rounded-2xl bg-[#0b0d12] ps-4 pe-5 text-white ring-1 ring-inset ring-white/15 transition-transform duration-300 ease-(--ease-out-expo)';

/**
 * Store buttons. A store without a public listing stays visibly unavailable
 * and is announced as such; the note underneath says which stores are live.
 */
export async function StoreBadges({ labels, onBrand = false, align = 'start', className }: StoreBadgesProps) {
  const t = await getTranslations('downloads');
  const stores = [
    { name: 'App Store', small: labels.appleSmall, href: appStoreLinks.apple as string, Glyph: AppleGlyph },
    { name: 'Google Play', small: labels.googleSmall, href: appStoreLinks.google as string, Glyph: PlayGlyph },
  ];
  const live = stores.filter((store) => store.href).length;
  const note = live === stores.length ? null : live > 0 ? t('partial') : t('status');

  return (
    <div className={cn('flex flex-col gap-4', align === 'center' && 'items-center text-center', className)}>
      <div className={cn('flex flex-wrap gap-3', align === 'center' && 'justify-center')}>
        {stores.map(({ name, small, href, Glyph }) => {
          const inner = (
            <>
              <Glyph />
              <span className="text-start leading-none">
                <span className="block text-[0.6875rem] text-white/75">{small}</span>
                <span className="mt-1 block text-[1.0625rem] font-medium tracking-[-0.01em]">{name}</span>
              </span>
            </>
          );
          return href ? (
            <a key={name} href={href} target="_blank" rel="noopener noreferrer" className={cn(badge, 'hover:-translate-y-0.5 active:scale-[0.98]')}>
              {inner}
            </a>
          ) : (
            <span key={name} role="link" aria-disabled="true" className={cn(badge, 'cursor-not-allowed opacity-45')}>
              {inner}
              <span className="sr-only">. {t('unavailable')}</span>
            </span>
          );
        })}
      </div>
      {note && <p className={cn('max-w-sm text-sm leading-normal', onBrand ? 'text-white/80' : 'text-ink-3')}>{note}</p>}
    </div>
  );
}
