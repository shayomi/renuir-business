'use client';

import { useEffect, useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { hasConsent, watchConsent } from '@/lib/consent';

/**
 * Loads Vercel Analytics ONLY after the visitor grants analytics consent via
 * the cookie banner (under the current consent version). Accepting activates it
 * at once; withdrawing reloads the page, so the script is gone (see lib/consent.ts).
 */
export function ConsentedAnalytics() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    let running = false;
    const update = () => {
      running = hasConsent('analytics');
      setEnabled(running);
    };
    update();
    return watchConsent(update, () => running, 'analytics');
  }, []);

  return enabled ? <Analytics /> : null;
}
