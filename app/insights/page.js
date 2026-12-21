import PageHero from "@/components/PageHero";
import RelatedResources from "@/components/RelatedResources";
import ArticleCards from "@/components/ArticleCards";
import { expansionContent } from "@/content/expansion-markets";
import { getMarketRuntimeConfig } from "@/lib/markets";
import { PUBLIC_MARKET, buildPageMetadata } from "@/lib/site";

const kern = PUBLIC_MARKET.id === "kern-ca";
const marketContent = expansionContent[PUBLIC_MARKET.id];
const inquiryEnabled = getMarketRuntimeConfig().features.inquiry;

export const metadata = buildPageMetadata({
  title: kern ? "Property-Selling Guides for Kern County" : `Homeowner Guides for ${PUBLIC_MARKET.area}`,
  description: kern
    ? "Educational guides for Bakersfield and Kern County owners comparing property condition, inherited-home, repair, and written-agreement questions."
    : marketContent.insightsIntro,
  path: "/insights",
});

const tools = [
  ["/tools/home-carrying-cost-calculator", "Free home carrying cost calculator"],
  ["/tools/which-selling-option-fits-me", "Which Selling Option Fits Me? quiz"],
  ["/tools/home-sale-net-proceeds-calculator", "Free home sale net proceeds calculator"],
];

const kernLinks = [
  ["/sell-your-house-bakersfield", "Compare Bakersfield home-selling options"],
  ["/sell-house-as-is-bakersfield", "Selling a Bakersfield house as-is"],
  ["/sell-inherited-house-bakersfield", "Questions for an inherited Kern County property"],
  ["/sell-house-needs-repairs-bakersfield", "Planning around significant repairs"],
  ["/insights/sell-water-damaged-house-bakersfield", "Selling a water-damaged house in Bakersfield"],
  ["/sell-rental-property-bakersfield", "Planning a Bakersfield rental-property sale"],
];

export default function InsightsPage() {
  const localLinks = kern ? kernLinks : marketContent.sections.flatMap(({ link }) => link ? [link] : []);
  const resources = new Map([...tools, ...localLinks, ...(inquiryEnabled && !kern ? [["/contact", "Start a private property inquiry"]] : [])]);
  return <main id="main-content">
    <PageHero eyebrow="INSIGHTS" title={kern ? "Useful questions for a more informed property decision" : `Homeowner guides for ${PUBLIC_MARKET.area}`} intro={marketContent?.insightsIntro || "General educational material to help you organize a conversation—not legal, tax, financial, or real-estate advice."} breadcrumbs={[{ label: "Insights" }]} />
    <section id="articles" className="section content-shell">
      <div className="section-heading"><div><p className="eyebrow">LATEST ARTICLES</p><h2>Reviewed homeowner guides</h2></div><p>Use these educational guides to organize property facts and questions. Additional drafts remain unavailable until their factual review is complete.</p></div>
      <ArticleCards />
    </section>
    <RelatedResources title="Explore more property resources" links={[...resources]} />
  </main>;
}
