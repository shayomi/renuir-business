"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { googleAdsEnabled as adsEnabled } from "@/lib/ads";
import { clarityEnabled } from "@/lib/clarity";

const CONSENT_KEY = "renuir-cookie-consent";

interface ConsentState {
  necessary: boolean;
  analytics: boolean;
  functional: boolean;
  /** Advertising measurement (Google Ads conversions). Absent in older saved choices, which counts as off. */
  marketing?: boolean;
  timestamp: string;
}

function getStoredConsent(): ConsentState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(CONSENT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function storeConsent(consent: ConsentState) {
  localStorage.setItem(CONSENT_KEY, JSON.stringify(consent));
  // Notify consent-gated integrations (e.g. analytics) to re-evaluate.
  window.dispatchEvent(new Event("renuir-consent-change"));
}

export function CookieConsent() {
  const t = useTranslations("cookies.banner");
  const policy = useTranslations("legal.cookies");
  const [visible, setVisible] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [functional, setFunctional] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [closing, setClosing] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  // Show on the first frame after hydration when no choice is stored yet.
  useEffect(() => {
    if (getStoredConsent()) return;
    const frame = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  // Allow a "Cookie settings" control (e.g. in the footer) to reopen the banner
  // so visitors can review or withdraw consent at any time.
  useEffect(() => {
    const open = () => {
      returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      const stored = getStoredConsent();
      setAnalytics(stored?.analytics ?? false);
      setFunctional(stored?.functional ?? false);
      setMarketing(stored?.marketing ?? false);
      setClosing(false);
      setShowDetails(true);
      setVisible(true);
    };
    window.addEventListener("renuir-open-consent", open);
    return () => window.removeEventListener("renuir-open-consent", open);
  }, []);

  const dismiss = useCallback(() => {
    setClosing(true);
    setTimeout(() => setVisible(false), 300);
    returnFocus.current?.focus();
    returnFocus.current = null;
  }, []);

  // Opened from "Cookie settings": move focus into the dialog. Escape closes it without changes.
  useEffect(() => {
    if (!visible) return;
    if (returnFocus.current) dialogRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && getStoredConsent()) dismiss();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [visible, dismiss]);

  const handleAcceptAll = useCallback(() => {
    storeConsent({
      necessary: true,
      analytics: true,
      functional: true,
      marketing: adsEnabled,
      timestamp: new Date().toISOString(),
    });
    dismiss();
  }, [dismiss]);

  const handleDecline = useCallback(() => {
    storeConsent({
      necessary: true,
      analytics: false,
      functional: false,
      marketing: false,
      timestamp: new Date().toISOString(),
    });
    dismiss();
  }, [dismiss]);

  const handleSavePreferences = useCallback(() => {
    storeConsent({
      necessary: true,
      analytics,
      functional,
      marketing: adsEnabled && marketing,
      timestamp: new Date().toISOString(),
    });
    dismiss();
  }, [analytics, functional, marketing, dismiss]);

  if (!visible) return null;

  return (
    <div
      className={cn(
        "fixed inset-x-0 bottom-0 z-[60] p-3 transition-[opacity,transform] duration-500 ease-(--ease-out-expo) sm:p-5",
        closing ? "translate-y-6 opacity-0" : "translate-y-0 opacity-100"
      )}
      role="dialog"
      aria-label={t("title")}
    >
      <div ref={dialogRef} tabIndex={-1} className="lift-2 mx-auto max-w-md rounded-[1.75rem] bg-surface ring-1 ring-line outline-none sm:me-0">
        <div className="max-h-[75dvh] overflow-y-auto p-6">
          <h2 className="text-[1.0625rem] font-medium text-ink">{t("title")}</h2>
          <p className="mt-2 text-[0.9375rem] leading-normal text-ink-2">
            {t("description")}{" "}
            <Link href="/cookies" className="link">
              {policy("title")}
            </Link>
          </p>

          <button
            type="button"
            aria-expanded={showDetails}
            onClick={() => setShowDetails(!showDetails)}
            className="mt-4 inline-flex cursor-pointer items-center gap-1.5 text-[0.9375rem] font-medium text-ink-2 transition-colors duration-300 hover:text-ink"
          >
            {t("customize")}
            <ChevronDown aria-hidden strokeWidth={1.75} className={cn("size-4 transition-transform duration-300", showDetails && "rotate-180")} />
          </button>

          {showDetails && (
            <div className="mt-3 animate-in fade-in slide-in-from-top-1 duration-300">
              <div className="flex items-center justify-between gap-4 border-t border-line py-3.5">
                <span>
                  <span className="block text-[0.9375rem] font-medium text-ink">{t("necessary")}</span>
                  <span className="mt-0.5 block text-sm text-ink-3">{t("necessaryDesc")}</span>
                </span>
                <span className="shrink-0 text-sm font-medium text-brand-ink">{t("alwaysOn")}</span>
              </div>
              <label className="flex cursor-pointer items-center justify-between gap-4 border-t border-line py-3.5">
                <span>
                  <span className="block text-[0.9375rem] font-medium text-ink">{t("analytics")}</span>
                  <span className="mt-0.5 block text-sm text-ink-3">{t(clarityEnabled ? "analyticsDescRecording" : "analyticsDesc")}</span>
                </span>
                <span className="relative shrink-0">
                  <input type="checkbox" checked={analytics} onChange={(e) => setAnalytics(e.target.checked)} className="peer sr-only" />
                  <span className="block h-6 w-11 rounded-full bg-ink-3 transition-colors duration-300 peer-checked:bg-brand peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-ink" />
                  <span className="absolute start-0.5 top-0.5 size-5 rounded-full bg-white shadow-sm transition-transform duration-300 ease-(--ease-out-expo) peer-checked:translate-x-5 rtl:peer-checked:-translate-x-5" />
                </span>
              </label>
              <label className="flex cursor-pointer items-center justify-between gap-4 border-t border-line py-3.5">
                <span>
                  <span className="block text-[0.9375rem] font-medium text-ink">{t("functional")}</span>
                  <span className="mt-0.5 block text-sm text-ink-3">{t("functionalDesc")}</span>
                </span>
                <span className="relative shrink-0">
                  <input type="checkbox" checked={functional} onChange={(e) => setFunctional(e.target.checked)} className="peer sr-only" />
                  <span className="block h-6 w-11 rounded-full bg-ink-3 transition-colors duration-300 peer-checked:bg-brand peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-ink" />
                  <span className="absolute start-0.5 top-0.5 size-5 rounded-full bg-white shadow-sm transition-transform duration-300 ease-(--ease-out-expo) peer-checked:translate-x-5 rtl:peer-checked:-translate-x-5" />
                </span>
              </label>
              {adsEnabled && (
                <label className="flex cursor-pointer items-center justify-between gap-4 border-t border-line py-3.5">
                  <span>
                    <span className="block text-[0.9375rem] font-medium text-ink">{t("marketing")}</span>
                    <span className="mt-0.5 block text-sm text-ink-3">{t("marketingDesc")}</span>
                  </span>
                  <span className="relative shrink-0">
                    <input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} className="peer sr-only" />
                    <span className="block h-6 w-11 rounded-full bg-ink-3 transition-colors duration-300 peer-checked:bg-brand peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-ink" />
                    <span className="absolute start-0.5 top-0.5 size-5 rounded-full bg-white shadow-sm transition-transform duration-300 ease-(--ease-out-expo) peer-checked:translate-x-5 rtl:peer-checked:-translate-x-5" />
                  </span>
                </label>
              )}
            </div>
          )}

          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <button type="button" onClick={handleDecline} className="btn btn-quiet min-h-11 cursor-pointer px-4 text-[0.9375rem]">
              {showDetails ? t("declineAll") : t("decline")}
            </button>
            {showDetails ? (
              <button type="button" onClick={handleSavePreferences} className="btn btn-brand min-h-11 cursor-pointer px-4 text-[0.9375rem]">
                {t("savePreferences")}
              </button>
            ) : (
              <button type="button" onClick={handleAcceptAll} className="btn btn-brand min-h-11 cursor-pointer px-4 text-[0.9375rem]">
                {t("acceptAll")}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
