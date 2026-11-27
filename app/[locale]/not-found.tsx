import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export default async function NotFound() {
  const t = await getTranslations("errors");
  return (
    <main id="main-content" className="shell flex min-h-[100dvh] flex-col justify-center py-36">
      <p className="text-[clamp(4.5rem,14vw,10rem)] font-medium leading-none tracking-[-0.04em] text-brand-ink">404</p>
      <h1 className="t-h2 mt-8 max-w-[18ch]">{t("notFoundTitle")}</h1>
      <p className="t-lede mt-5 max-w-md">{t("notFoundBody")}</p>
      <Link href="/" className="btn btn-brand btn-arrow mt-9 w-fit ps-6">
        {t("backHome")}
        <span className="disc">
          <ArrowRight aria-hidden className="flip-rtl size-4" strokeWidth={1.75} />
        </span>
      </Link>
    </main>
  );
}
