'use client';

/** Reopens the consent dialog so visitors can review or withdraw consent at any time. */
export function CookieSettingsButton({ label, className }: { label: string; className?: string }) {
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event('renuir-open-consent'))}>
      {label}
    </button>
  );
}
