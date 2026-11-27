'use client';

import { useEffect } from 'react';
import { usePathname } from '@/i18n/navigation';

/**
 * Opts the page in to scroll reveals. Elements marked `data-reveal` stay
 * visible until this runs, so content never depends on JavaScript. Anything
 * already on screen is marked revealed at once and does not animate.
 */
export function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const root = document.documentElement;
    const pending = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]:not([data-revealed])'));
    const below: HTMLElement[] = [];
    for (const el of pending) {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.92) el.setAttribute('data-revealed', '');
      else below.push(el);
    }
    root.dataset.reveal = 'on';
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute('data-revealed', '');
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.08 },
    );
    below.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [pathname]);

  return null;
}
