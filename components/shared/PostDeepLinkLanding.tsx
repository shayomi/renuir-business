"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";

import { Logo } from "@/components/site/Logo";
import { appStoreLinks } from "@/lib/app-stores";

const IOS_STORE_URL: string = appStoreLinks.apple;
const ANDROID_STORE_URL: string = appStoreLinks.google;

type PostDeepLinkLandingProps = { postId: string };

const getPreferredStoreUrl = () => {
  // Fall back to whichever store has a public listing.
  if (typeof navigator === "undefined") return IOS_STORE_URL || ANDROID_STORE_URL;
  return /android/i.test(navigator.userAgent) ? ANDROID_STORE_URL || IOS_STORE_URL : IOS_STORE_URL || ANDROID_STORE_URL;
};

const isMobileBrowser = () =>
  typeof navigator !== "undefined" && /android|iphone|ipad|ipod/i.test(navigator.userAgent);

export default function PostDeepLinkLanding({ postId }: PostDeepLinkLandingProps) {
  const [status, setStatus] = useState<"checking" | "ready" | "not-opened">("checking");
  const [storeUrl, setStoreUrl] = useState(IOS_STORE_URL || ANDROID_STORE_URL);
  const [copied, setCopied] = useState(false);
  const manualLaunchCleanup = useRef<(() => void) | null>(null);
  const appUrl = useMemo(() => `com.renuir.app://post/${encodeURIComponent(postId)}`, [postId]);
  const webUrl = useMemo(() => `https://www.renuir.com/post/${encodeURIComponent(postId)}`, [postId]);

  useEffect(() => {
    const browserTimer = window.setTimeout(() => {
      setStoreUrl(getPreferredStoreUrl());
      if (!isMobileBrowser()) setStatus("ready");
    }, 0);
    if (!isMobileBrowser()) {
      return () => window.clearTimeout(browserTimer);
    }

    let appOpened = false;
    const launchTimer = window.setTimeout(() => {
      if (appOpened) return;
      window.location.href = appUrl;
      fallbackTimer = window.setTimeout(() => {
        if (!appOpened && document.visibilityState === "visible") setStatus("not-opened");
      }, 1400);
    }, 450);
    let fallbackTimer: number | undefined;
    const markAppOpened = () => {
      appOpened = true;
      if (launchTimer !== undefined) window.clearTimeout(launchTimer);
      if (fallbackTimer !== undefined) window.clearTimeout(fallbackTimer);
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") markAppOpened();
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("pagehide", markAppOpened);
    return () => {
      window.clearTimeout(browserTimer);
      if (launchTimer !== undefined) window.clearTimeout(launchTimer);
      if (fallbackTimer !== undefined) window.clearTimeout(fallbackTimer);
      manualLaunchCleanup.current?.();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("pagehide", markAppOpened);
    };
  }, [appUrl]);

  useEffect(() => () => manualLaunchCleanup.current?.(), []);

  const handleOpenApp = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    manualLaunchCleanup.current?.();
    let appOpened = false;
    const cleanup = () => {
      if (fallbackTimer !== undefined) window.clearTimeout(fallbackTimer);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("pagehide", markAppOpened);
      if (manualLaunchCleanup.current === cleanup) manualLaunchCleanup.current = null;
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") markAppOpened();
    };
    const markAppOpened = () => {
      appOpened = true;
      cleanup();
    };
    manualLaunchCleanup.current = cleanup;
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("pagehide", markAppOpened);
    window.location.href = appUrl;
    const fallbackTimer = window.setTimeout(() => {
      if (!appOpened && document.visibilityState === "visible") setStatus("not-opened");
      cleanup();
    }, 1200);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(webUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const statusText =
    status === "checking"
      ? "Opening Renuir..."
      : status === "not-opened"
        ? "Renuir did not open. Install the app, then open this link again."
        : "On a computer? Open this link on your phone to view the post in the app.";

  return (
    <main id="main-content" className="shell pb-24 pt-36 sm:pb-32 sm:pt-44">
      <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
        <div>
          <h1 className="t-h1 max-w-[14ch]">Open this post in Renuir.</h1>
          <p className="t-lede rise mt-7 max-w-lg" style={{ "--rise-i": 1 } as React.CSSProperties}>
            See the item, message the person who posted it and help get it back to its owner.
          </p>
          <div className="rise mt-9 flex flex-wrap gap-3" style={{ "--rise-i": 2 } as React.CSSProperties}>
            <a href={appUrl} onClick={handleOpenApp} className="btn btn-brand btn-arrow ps-6">
              Open in Renuir
              <span className="disc">
                <ArrowUpRight className="size-4" strokeWidth={1.75} aria-hidden="true" />
              </span>
            </a>
            {storeUrl ? (
              <a href={storeUrl} className="btn btn-quiet">Get the app</a>
            ) : (
              <button type="button" disabled className="btn btn-quiet cursor-not-allowed opacity-50">
                Get the app
              </button>
            )}
          </div>
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 text-[0.9375rem]">
            {IOS_STORE_URL && <a href={IOS_STORE_URL} className="link">App Store</a>}
            {ANDROID_STORE_URL && <a href={ANDROID_STORE_URL} className="link">Google Play</a>}
            <button type="button" onClick={handleCopy} className="inline-flex cursor-pointer items-center gap-2 font-medium text-ink-2 transition-colors duration-300 hover:text-ink">
              {copied ? <Check className="size-4 text-brand-ink" strokeWidth={2} aria-hidden="true" /> : <Copy className="size-4" strokeWidth={1.5} aria-hidden="true" />}
              {copied ? "Link copied" : "Copy link"}
            </button>
          </div>
          <p className="t-small mt-7 min-h-6" aria-live="polite">{statusText}</p>
        </div>

        <div className="stage-in stage-brand flex aspect-[5/4] flex-col justify-between rounded-3xl p-8 sm:p-11">
          <Logo className="h-8 w-auto self-start" />
          <div>
            <p className="text-[0.9375rem] text-white/75">Shared post</p>
            <p className="mt-2 text-[clamp(3rem,7vw,5rem)] font-medium leading-none tracking-[-0.03em]">#{postId}</p>
          </div>
        </div>
      </div>
    </main>
  );
}
