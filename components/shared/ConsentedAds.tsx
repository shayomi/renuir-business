'use client';

import { useEffect } from 'react';
import { googleAds, googleAdsEnabled } from '@/lib/ads';

const CONSENT_KEY = 'renuir-cookie-consent';
const STORE_LINK = 'a[href*="apps.apple.com"], a[href*="play.google.com"]';

type Gtag = (...args: unknown[]) => void;
declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
  }
}

function hasMarketingConsent(): boolean {
  try {
    const raw = localStorage.getItem(CONSENT_KEY);
    return raw ? JSON.parse(raw)?.marketing === true : false;
  } catch {
    return false;
  }
}

/**
 * Loads the Google Ads tag ONLY after the visitor allows advertising measurement,
 * then reports a tap on an App Store or Google Play link as a conversion. Without
 * consent, or without a configured conversion, no request to Google is made.
 * Withdrawing consent stops reporting at once.
 */
export function ConsentedAds() {
  useEffect(() => {
    if (!googleAdsEnabled) return;
    let allowed = false;
    let loaded = false;

    const load = () => {
      if (loaded) return;
      loaded = true;
      window.dataLayer = window.dataLayer ?? [];
      // gtag.js reads the queued `arguments` objects, so this must stay a plain function.
      window.gtag = function gtag() {
        // eslint-disable-next-line prefer-rest-params
        window.dataLayer!.push(arguments);
      };
      window.gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' });
      window.gtag('js', new Date());
      window.gtag('config', googleAds.id);
      const script = document.createElement('script');
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(googleAds.id)}`;
      document.head.appendChild(script);
    };

    const sync = () => {
      allowed = hasMarketingConsent();
      if (allowed) load();
      // Measurement only; never ad personalisation.
      window.gtag?.('consent', 'update', { ad_storage: allowed ? 'granted' : 'denied', ad_user_data: allowed ? 'granted' : 'denied', ad_personalization: 'denied' });
    };

    const onClick = (event: MouseEvent) => {
      if (!allowed || !window.gtag) return;
      const link = event.target instanceof Element ? event.target.closest(STORE_LINK) : null;
      if (!link) return;
      window.gtag('event', 'conversion', { send_to: `${googleAds.id}/${googleAds.downloadLabel}` });
    };

    sync();
    window.addEventListener('renuir-consent-change', sync);
    document.addEventListener('click', onClick, true);
    return () => {
      window.removeEventListener('renuir-consent-change', sync);
      document.removeEventListener('click', onClick, true);
    };
  }, []);

  return null;
}
