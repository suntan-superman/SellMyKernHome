import Link from "next/link";
import Image from "next/image";
import JsonLd from "./JsonLd";
import ArticleCards from "./ArticleCards";
import { expansionContent } from "@/content/expansion-markets";

export default function MarketHome({ market, homepageImage, inquiryEnabled = false }) {
  const content = expansionContent[market.id];
  const url = `https://${market.domain}`;
  const schema = { "@context": "https://schema.org", "@graph": [
    { "@type": "Organization", "@id": `${url}/#organization`, name: "Workside Software", url, brand: { "@type": "Brand", name: market.brand }, description: `Workside Software operates ${market.brand} as a homeowner information service. It is not a real estate brokerage or home buyer.`, areaServed: { "@type": "AdministrativeArea", name: `${market.area}, ${market.state}` } },
    { "@type": "WebSite", "@id": `${url}/#website`, name: market.brand, url, publisher: { "@id": `${url}/#organization` }, inLanguage: market.locale },
  ] };
  return <main id="main-content">
    <JsonLd data={schema} />
    <section className="page-hero market-home-hero"><div className="content-shell market-home-hero-grid"><div><p className="eyebrow">{market.city.toUpperCase()} &amp; {market.area.toUpperCase()}</p><h1>{content.headline}</h1><p className="page-intro">{content.intro}</p></div><div className="market-home-hero-image"><Image src={homepageImage} alt="Residential home exterior" fill priority sizes="(max-width: 900px) 100vw, 46vw" /></div></div></section>
    {inquiryEnabled && <section className="section content-shell"><div className="section-heading"><div><p className="eyebrow">PRIVATE PROPERTY INQUIRY</p><h2>Tell us what you are considering</h2></div><p>Share the basics with authorized Workside administrators. There is no obligation to sell.</p></div><Link className="button" href="/contact" data-analytics-event="primary_cta_click" data-analytics-location="market_home">Tell Us About Your Property</Link></section>}
    <section id="local-information" className="section content-shell"><div className="section-heading"><div><p className="eyebrow">LOCAL INFORMATION</p><h2>Questions to consider before choosing a path</h2></div><p>Local information. Private exploration. No pressure.</p></div><div className="smkh-testimonial-grid">{content.sections.map((section) => <article className="smkh-testimonial" key={section.title}><h3>{section.title}</h3><p>{section.body}</p>{section.link && <p><Link className="text-link" href={section.link[0]}>{section.link[1]}</Link></p>}</article>)}</div></section>
    <section id="free-tools" className="section content-shell"><div className="section-heading"><div><p className="eyebrow">FREE TOOLS</p><h2>Compare your own numbers</h2></div><p>These tools run in your browser and do not require contact information.</p></div><div className="section-actions"><Link className="button button-secondary" href="/tools/home-sale-net-proceeds-calculator">Net Proceeds Calculator</Link><Link className="button button-secondary" href="/tools/home-carrying-cost-calculator">Carrying Costs Calculator</Link><Link className="button button-secondary" href="/tools/which-selling-option-fits-me">Selling Options Quiz</Link></div></section>
    <section className="section content-shell"><div className="section-heading"><div><p className="eyebrow">HOMEOWNER GUIDES</p><h2>Read before you decide</h2></div><p>Explore practical questions for {market.area} homeowners.</p></div><ArticleCards limit={3} /><div className="section-actions"><Link className="text-link" href="/insights">View all homeowner guides</Link></div></section>
    <section id="independent-resources" className="section content-shell"><div className="section-heading"><div><p className="eyebrow">INDEPENDENT RESOURCES</p><h2>Check records and explore assistance</h2></div></div><ul className="related-links">{content.resources.map((resource) => <li key={resource.url}><a href={resource.url} target="_blank" rel="noopener noreferrer">{resource.label}</a></li>)}</ul><p>These links are provided for general information. Workside Software does not purchase homes, represent sellers or buyers, negotiate transactions, or guarantee an outcome.</p></section>
  </main>;
}
