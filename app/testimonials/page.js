import CTA from "@/components/CTA";
import JsonLd from "@/components/JsonLd";
import LeadGenerationDisclosure from "@/components/LeadGenerationDisclosure";
import PageHero from "@/components/PageHero";
import RelatedResources from "@/components/RelatedResources";
import TestimonialCard from "@/components/TestimonialCard";
import { getPublishedTestimonials } from "@/lib/site-content";
import { buildPageMetadata, SITE_NAME, SITE_URL } from "@/lib/site";

const path = "/testimonials";
const title = "Homeowner Experiences in Bakersfield & Kern County";
const description = "Read homeowner testimonials shared with permission about using Sell My Kern Home as an informational starting point for property-selling decisions.";

export const revalidate = 60;
export const metadata = buildPageMetadata({ title, description, path });

export default async function TestimonialsPage() {
  const testimonials = await getPublishedTestimonials();
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebPage", "@id": `${SITE_URL}${path}#webpage`, url: `${SITE_URL}${path}`, name: title, description, isPartOf: { "@id": `${SITE_URL}/#website` }, about: { "@id": `${SITE_URL}/#organization` }, inLanguage: "en-US" },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: SITE_NAME, item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Homeowner Experiences", item: `${SITE_URL}${path}` },
      ] },
    ],
  };

  return <main id="main-content">
    <JsonLd data={schema} />
    <PageHero eyebrow="HOMEOWNER EXPERIENCES" title="What homeowners have chosen to share" intro="These testimonials were submitted by people who authorized Sell My Kern Home to publish their comments. Every property, decision, and outcome is different." breadcrumbs={[{ label: "Homeowner Experiences" }]} />
    <section className="section content-shell testimonial-page" aria-labelledby="published-testimonials-heading">
      <div className="section-heading"><div><p className="eyebrow">SHARED WITH PERMISSION</p><h2 id="published-testimonials-heading">Published homeowner and investor testimonials</h2></div><p>Testimonials describe individual experiences and are not promises of an offer, price, timeline, buyer, or closing.</p></div>
      {testimonials.length > 0 ? <div className="smkh-testimonial-grid">{testimonials.map((item) => <TestimonialCard item={item} key={item.id} />)}</div> : <div className="testimonial-empty"><h3>No testimonials are published yet</h3><p>Authorized administrators can publish genuine feedback after confirming it may be shared publicly.</p></div>}
    </section>
    {/* <section className="prose-section"><div className="prose-narrow"><h2>How this page is maintained</h2><p>Authorized Sell My Kern Home administrators control which testimonials are published. Draft entries remain private. Published comments may be reordered or withdrawn when requested or when continued publication is no longer appropriate.</p><LeadGenerationDisclosure /><div className="notice"><strong>Experiences are not guarantees.</strong> A testimonial does not establish that another homeowner will receive the same response, proposal, terms, timing, or result.</div></div></section>
    <RelatedResources title="Learn more about the service" links={[["/about", "Understand who operates Sell My Kern Home"], ["/how-it-works", "See how the property inquiry process works"], ["/privacy-policy", "Review how information is handled"], ["/contact", "Start an optional property inquiry"]]} /> */}
    <CTA />
  </main>;
}
