/**
 * Google Ads conversion measurement for the "App store Klick" conversion action
 * (a tap on an App Store or Google Play link). These identifiers are public: they
 * appear in the page source of any site that uses them.
 *
 * To switch measurement off without a code change, set NEXT_PUBLIC_GOOGLE_ADS_ID=off
 * in the hosting environment. The same defaults are repeated in next.config.ts.
 */
export const googleAds = {
  id: process.env.NEXT_PUBLIC_GOOGLE_ADS_ID ?? 'AW-18599770956',
  downloadLabel: process.env.NEXT_PUBLIC_GOOGLE_ADS_DOWNLOAD_LABEL ?? '6gtVCNzPxcIdEMz2h6VF',
} as const;

export const googleAdsEnabled = /^AW-\d+$/.test(googleAds.id) && googleAds.downloadLabel.length > 0;
