import { pageMetadata } from "@/lib/page-metadata";
import { AboutPage } from "@/components/about/AboutPage";

export default function Page() {
  return <AboutPage />;
}

export async function generateMetadata({params}: {params: Promise<{locale: string}>}) {
  const {locale} = await params;
  return pageMetadata(locale, "/about-us");
}
