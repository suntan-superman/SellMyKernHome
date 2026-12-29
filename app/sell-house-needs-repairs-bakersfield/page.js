import SellerLandingPage from "@/components/SellerLandingPage";
import JsonLd from "@/components/JsonLd";
import { getSellerPage } from "@/content/seller-pages";
import { absoluteUrl, buildPageMetadata, SITE_NAME } from "@/lib/site";

const path = "/sell-house-needs-repairs-bakersfield";
const page = getSellerPage("sell-house-needs-repairs-bakersfield");

export const metadata = buildPageMetadata({
  title: page.metaTitle,
  description: page.description,
  path,
  indexable: page.approvedForIndexing,
  type: "article",
});

const schema = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: page.title,
  description: page.description,
  dateModified: page.updated,
  inLanguage: "en-US",
  mainEntityOfPage: absoluteUrl(path),
  author: { "@type": "Organization", name: "Workside Software" },
  publisher: { "@type": "Organization", name: SITE_NAME, url: absoluteUrl("/") },
};

export default function Page() {
  return <><JsonLd data={schema} /><SellerLandingPage page={page} /></>;
}
