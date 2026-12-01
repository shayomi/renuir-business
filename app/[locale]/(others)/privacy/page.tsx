import { pageMetadata } from "@/lib/page-metadata";
import { useTranslations } from "next-intl";
import { googleAdsEnabled } from "@/lib/ads";
import { clarityEnabled } from "@/lib/clarity";
import { LegalPageLayout } from "@/components/shared/legal/LegalPageLayout";

export default function PrivacyPage() {
  const t = useTranslations("legal.privacy");

  return (
    <LegalPageLayout title={t("title")} lastUpdated={t("lastUpdated")}>
      <section>
        <h2>{t("controllerTitle")}</h2>
        <p>{t("controllerBody")}</p>
      </section>

      <section>
        <h2>{t("dataCollectedTitle")}</h2>
        <p>{t("dataCollectedIntro")}</p>
        <ul>
          <li>{t("dataAccount")}</li>
          <li>{t("dataPhotos")}</li>
          <li>{t("dataLocation")}</li>
          <li>{t("dataChat")}</li>
          <li>{t("dataActivity")}</li>
          <li>{t("dataPayments")}</li>
          <li>{t("dataTechnical")}</li>
        </ul>
      </section>

      <section>
        <h2>{t("legalBasisTitle")}</h2>
        <p>{t("legalBasisBody")}</p>
        <ul>
          <li>{t("basisConsent")}</li>
          <li>{t("basisContract")}</li>
          <li>{t("basisLegitimate")}</li>
          <li>{t("basisLegal")}</li>
        </ul>
      </section>

      <section>
        <h2>{t("thirdPartiesTitle")}</h2>
        <p>{t("thirdPartiesIntro")}</p>
        <ul>
          <li>{t("processorHosting")}</li>
          <li>{t("processorPayments")}</li>
          <li>{t("processorAI")}</li>
          <li>{t("processorAnalytics")}</li>
          {clarityEnabled && <li>{t("processorClarity")}</li>}
          {googleAdsEnabled && <li>{t("processorAds")}</li>}
          <li>{t("processorCommunications")}</li>
        </ul>
      </section>

      <section>
        <h2>{t("retentionTitle")}</h2>
        <p>{t("retentionBody")}</p>
      </section>

      <section>
        <h2>{t("transfersTitle")}</h2>
        <p>{t("transfersBody")}</p>
        <p><a href="https://stripe.com/legal/dpa">Stripe Data Processing Agreement</a></p>
        <p><a href="mailto:privacy@renuir.com">privacy@renuir.com</a></p>
      </section>

      <section>
        <h2>{t("rightsTitle")}</h2>
        <p>{t("rightsIntro")}</p>
        <ul>
          <li>{t("rightAccess")}</li>
          <li>{t("rightRectification")}</li>
          <li>{t("rightErasure")}</li>
          <li>{t("rightRestriction")}</li>
          <li>{t("rightPortability")}</li>
          <li>{t("rightObjection")}</li>
          <li>{t("rightWithdraw")}</li>
        </ul>
        <p>{t("rightsContact")}</p>
      </section>

      <section>
        <h2>{t("supervisoryTitle")}</h2>
        <p>{t("supervisoryBody")}</p>
        <p><a href="https://www.datenschutz-berlin.de/ueber-uns/kontakt/">Berliner Beauftragte für Datenschutz und Informationsfreiheit</a></p>
      </section>

      <section>
        <h2>{t("changesTitle")}</h2>
        <p>{t("changesBody")}</p>
      </section>
    </LegalPageLayout>
  );
}

export async function generateMetadata({params}: {params: Promise<{locale: string}>}) {
  const {locale} = await params;
  return pageMetadata(locale, "/privacy");
}
