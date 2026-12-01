'use client';

import { useEffect } from 'react';
import { clarityEnabled, clarityId } from '@/lib/clarity';

const CONSENT_KEY = 'renuir-cookie-consent';

type Clarity = ((...args: unknown[]) => void) & { q?: unknown[] };
declare global {
  interface Window {
    clarity?: Clarity;
  }
}

function hasAnalyticsConsent(): boolean {
  try {
    const raw = localStorage.getItem(CONSENT_KEY);
    return raw ? JSON.parse(raw)?.analytics === true : false;
  } catch {
    return false;
  }
}

/**
 * Loads Microsoft Clarity ONLY after the visitor allows analytics in the cookie
 * dialog. Without consent, or without a configured project, no request to
 * Microsoft is made. Withdrawing consent tells Clarity to stop and to delete
 * its cookies.
 */
export function ConsentedClarity() {
  useEffect(() => {
    if (!clarityEnabled) return;
    let loaded = false;

    const load = () => {
      if (loaded) return;
      loaded = true;
      // Clarity reads the queued `arguments` objects, so this must stay a plain function.
      const queue: Clarity = function clarity() {
        // eslint-disable-next-line prefer-rest-params
        (queue.q = queue.q ?? []).push(arguments);
      };
      window.clarity = window.clarity ?? queue;
      const script = document.createElement('script');
      script.async = true;
      script.src = `https://www.clarity.ms/tag/${encodeURIComponent(clarityId)}`;
      document.head.appendChild(script);
    };

    const sync = () => {
      const allowed = hasAnalyticsConsent();
      if (allowed) {
        load();
        window.clarity?.('consent');
      } else if (loaded) {
        window.clarity?.('consent', false);
      }
    };

    sync();
    window.addEventListener('renuir-consent-change', sync);
    return () => window.removeEventListener('renuir-consent-change', sync);
  }, []);

  return null;
}
