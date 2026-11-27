import type { ComponentProps } from 'react';
import NextLink from 'next/link';
import { useLocale } from 'next-intl';
import { createNavigation } from 'next-intl/navigation';
import { routing } from './routing';

const navigation = createNavigation(routing);

export const { redirect, usePathname, useRouter } = navigation;

type LinkProps = ComponentProps<typeof navigation.Link>;

/**
 * Locale-aware link. The German home page is served at "/" (see middleware.ts),
 * so German links to the home page and its sections ("/", "/#faq") stay unprefixed
 * instead of taking a redirect hop through "/de".
 */
export function Link({ href, locale, ...rest }: LinkProps) {
  const current = useLocale();
  const target = locale ?? current;
  if (target === 'de' && typeof href === 'string' && /^\/(#.*)?$/.test(href)) {
    return <NextLink href={href} {...(rest as Omit<ComponentProps<typeof NextLink>, 'href'>)} />;
  }
  return <navigation.Link href={href} locale={locale} {...rest} />;
}
