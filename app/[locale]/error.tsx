"use client";

import { useEffect } from "react";
import { RotateCw } from "lucide-react";
import { useTranslations } from "next-intl";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("errors");

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main id="main-content" className="shell flex min-h-[100dvh] flex-col justify-center py-36">
      <h1 className="t-h1 max-w-[16ch]">{t("errorTitle")}</h1>
      <p className="t-lede mt-6 max-w-md">{t("errorBody")}</p>
      <button type="button" onClick={() => reset()} className="btn btn-brand btn-arrow mt-9 w-fit cursor-pointer ps-6">
        {t("retry")}
        <span className="disc">
          <RotateCw aria-hidden className="size-4" strokeWidth={1.75} />
        </span>
      </button>
    </main>
  );
}
