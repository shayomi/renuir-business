import { getTranslations } from "next-intl/server";
import { LegalArticle } from "@/components/shared/legal/LegalArticle";

interface LegalPageLayoutProps {
  title: string;
  lastUpdated?: string;
  description?: string;
  children: React.ReactNode;
}

export async function LegalPageLayout({
  title,
  lastUpdated,
  description,
  children,
}: LegalPageLayoutProps) {
  const t = await getTranslations("common");
  return (
    <main id="main-content" className="shell pb-24 pt-36 sm:pb-32 sm:pt-44">
      <header className="max-w-3xl border-b border-line-strong pb-10 sm:pb-14">
        <h1 className="t-h1 hyphens-auto [overflow-wrap:anywhere]">{title}</h1>
        {description && <p className="t-lede mt-6 max-w-xl">{description}</p>}
        {lastUpdated && <p className="t-small mt-6">{lastUpdated}</p>}
      </header>

      <LegalArticle onThisPageLabel={t("onThisPage")}>{children}</LegalArticle>
    </main>
  );
}
