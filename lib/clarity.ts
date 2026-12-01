/**
 * Microsoft Clarity (heatmaps and session recordings) for the website.
 * The project ID comes from clarity.microsoft.com > Settings > Overview and is
 * public: it appears in the page source of any site that uses it.
 *
 * While NEXT_PUBLIC_CLARITY_ID is empty, nothing is loaded and no legal text
 * about Clarity is shown. next.config.ts reads the same variable for the CSP.
 */
export const clarityId = process.env.NEXT_PUBLIC_CLARITY_ID ?? '';

export const clarityEnabled = /^[a-z0-9]{6,20}$/.test(clarityId);
