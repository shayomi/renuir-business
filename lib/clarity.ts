/**
 * Microsoft Clarity (heatmaps and session recordings) for the website.
 * The project ID comes from clarity.microsoft.com > Settings > Overview and is
 * public: it appears in the page source of any site that uses it.
 *
 * To switch it off without a code change, set NEXT_PUBLIC_CLARITY_ID=off in the
 * hosting environment: nothing is loaded and no legal text about Clarity is shown.
 * The same default is repeated in next.config.ts for the CSP.
 */
export const clarityId = process.env.NEXT_PUBLIC_CLARITY_ID ?? 'v89a5xmtf2';

export const clarityEnabled = clarityId !== 'off' && /^[a-z0-9]{6,20}$/.test(clarityId);
