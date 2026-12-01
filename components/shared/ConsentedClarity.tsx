'use client';

import { useEffect } from 'react';
import { clarityEnabled, clarityId } from '@/lib/clarity';
import { hasConsent, watchConsent } from '@/lib/consent';

type Clarity = ((...args: unknown[]) => void) & { q?: unknown[] };
declare global {
  interface Window {
    clarity?: Clarity;
  }
}

// Module-level so a remount can never inject the tag twice.
let loaded = false;

function load() {
  if (loaded) return;
  loaded = true;
  // Clarity reads the queued `arguments` objects, so this must stay a plain function.
  const queue: Clarity = function clarity() {
    // eslint-disable-next-line prefer-rest-params
    (queue.q = queue.q ?? []).push(arguments);
  };
  window.clarity = window.clarity ?? queue;
  // Analytics only: Clarity's advertising storage (the Microsoft advertising ID sync) stays denied.
  window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' });
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.clarity.ms/tag/${encodeURIComponent(clarityId)}`;
  document.head.appendChild(script);
}

/**
 * Loads Microsoft Clarity ONLY after the visitor allows analytics in the cookie
 * dialog (under the current consent version). Without that, or without a
 * configured project, no request to Microsoft is made. Withdrawing consent stops
 * Clarity, deletes its cookies and reloads the page (see lib/consent.ts).
 */
export function ConsentedClarity() {
  useEffect(() => {
    if (!clarityEnabled) return;
    const sync = () => {
      if (hasConsent('analytics')) load();
    };
    sync();
    return watchConsent(sync, () => loaded, 'analytics');
  }, []);

  return null;
}
