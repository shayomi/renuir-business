import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

// Security response headers applied to every route. CSP is intentionally
// permissive-but-scoped for a Next.js app (framer-motion / next-intl inline
// styles, self scripts). Tighten with nonces if the app grows.
// Google Ads conversion measurement needs these hosts. They are added only when a
// conversion is configured (see lib/ads.ts); the tag itself loads only after consent.
// Defaults mirror lib/ads.ts; NEXT_PUBLIC_GOOGLE_ADS_ID=off switches it off.
const adsOn = /^AW-\d+$/.test(process.env.NEXT_PUBLIC_GOOGLE_ADS_ID ?? 'AW-18599770956') && !!(process.env.NEXT_PUBLIC_GOOGLE_ADS_DOWNLOAD_LABEL ?? '6gtVCNzPxcIdEMz2h6VF');
const ads = (hosts: string) => (adsOn ? ` ${hosts}` : '');
// Microsoft Clarity hosts. Default mirrors lib/clarity.ts; NEXT_PUBLIC_CLARITY_ID=off switches it off.
const clarityId = process.env.NEXT_PUBLIC_CLARITY_ID ?? 'v89a5xmtf2';
const clarityOn = clarityId !== 'off' && /^[a-z0-9]{6,20}$/.test(clarityId);
const clarity = (hosts: string) => (clarityOn ? ` ${hosts}` : '');

const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      `script-src 'self' 'unsafe-inline'${ads('https://www.googletagmanager.com https://www.googleadservices.com https://googleads.g.doubleclick.net')}${clarity('https://*.clarity.ms')}`,
      "style-src 'self' 'unsafe-inline'",
      `img-src 'self' data: blob:${ads('https://www.google.com https://www.google.de https://www.googleadservices.com https://googleads.g.doubleclick.net https://ad.doubleclick.net https://pagead2.googlesyndication.com https://www.googletagmanager.com')}${clarity('https://*.clarity.ms https://c.bing.com')}`,
      "font-src 'self' data:",
      `connect-src 'self'${ads('https://www.google.com https://google.com https://www.google.de https://www.googleadservices.com https://googleads.g.doubleclick.net https://ad.doubleclick.net https://pagead2.googlesyndication.com https://www.googletagmanager.com')}${clarity('https://*.clarity.ms https://c.bing.com')}`,
      ...(adsOn ? ["frame-src https://td.doubleclick.net https://www.googletagmanager.com"] : []),
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "object-src 'none'",
    ].join("; "),
  },
];

const nextConfig: NextConfig = {
  // Serve AVIF where the browser accepts it, WebP otherwise.
  images: { formats: ['image/avif', 'image/webp'] },
  async redirects() {
    return [
      {
        source: '/privacy',
        destination: '/en/privacy',
        permanent: true,
      },
      {
        source: '/terms',
        destination: '/en/terms',
        permanent: true,
      },
      {
        source: '/support',
        destination: '/en/support',
        permanent: true,
      },
      {
        source: '/delete-account',
        destination: '/en/delete-account',
        permanent: true,
      },
      ...['ar', 'es', 'fr', 'pl', 'pt', 'tr'].flatMap((locale) =>
        ['privacy', 'terms', 'support', 'delete-account', 'cookies', 'imprint', 'accessibility'].map((page) => ({
          source: `/${locale}/${page}`,
          destination: `/en/${page}`,
          permanent: false,
        })),
      ),
    ];
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        source: "/.well-known/apple-app-site-association",
        headers: [
          { key: "Content-Type", value: "application/json" },
          { key: "Cache-Control", value: "public, max-age=3600" },
        ],
      },
      {
        source: "/.well-known/assetlinks.json",
        headers: [
          { key: "Content-Type", value: "application/json" },
          { key: "Cache-Control", value: "public, max-age=3600" },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
