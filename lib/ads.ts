/**
 * Google Ads conversion measurement. Both values come from the Google Ads conversion
 * action ("AW-123456789" and its label). While either is empty, nothing is loaded.
 */
export const googleAds = {
  id: process.env.NEXT_PUBLIC_GOOGLE_ADS_ID ?? '',
  downloadLabel: process.env.NEXT_PUBLIC_GOOGLE_ADS_DOWNLOAD_LABEL ?? '',
} as const;

export const googleAdsEnabled = /^AW-\d+$/.test(googleAds.id) && googleAds.downloadLabel.length > 0;
