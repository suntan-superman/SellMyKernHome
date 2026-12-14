import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import PageHero from "@/components/PageHero";
import CTA from "@/components/CTA";
import RelatedResources from "@/components/RelatedResources";
import JsonLd from "@/components/JsonLd";
import { articles, getArticle, isArticleForMarket } from "@/content/articles";
import { getMarketRuntimeConfig } from "@/lib/markets";
import { SHORT_DISCLOSURE_TEXT } from "@/lib/disclosures";
import { PUBLIC_MARKET, SITE_NAME, absoluteUrl, buildPageMetadata } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return articles.filter((article) => article.approvedForIndexing && !article.route && isArticleForMarket(article, PUBLIC_MARKET.id)).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const article = getArticle((await params).slug, PUBLIC_MARKET.id);
  if (!article?.approvedForIndexing) return {};
  const metadata = buildPageMetadata({ title: article.metaTitle || article.title, description: article.description, path: `/insights/${article.slug}`, indexable: article.approvedForIndexing, type: "article" });
  if (article.metaTitle) metadata.title = { absolute: article.metaTitle };
  metadata.openGraph.modifiedTime = article.updated;
  return metadata;
}

export default async function ArticlePage({ params }) {
  const article = getArticle((await params).slug, PUBLIC_MARKET.id);
  if (!article?.approvedForIndexing) notFound();
  const isKern = PUBLIC_MARKET.id === "kern-ca";
  const inquiryEnabled = getMarketRuntimeConfig().features.inquiry;
  const schema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.description,
    dateModified: article.updated,
    datePublished: article.published || article.updated,
    inLanguage: article.language || "en-US",
    mainEntityOfPage: absoluteUrl(`/insights/${article.slug}`),
    author: { "@type": "Organization", name: "Workside Software" },
    publisher: { "@type": "Organization", name: SITE_NAME, url: absoluteUrl("/") },
    ...(article.featuredImage ? { image: absoluteUrl(article.featuredImage) } : {}),
  };
  return <main id="main-content">
    <JsonLd data={schema} />
    <PageHero eyebrow="PROPERTY INSIGHTS" title={article.title} intro={article.description} breadcrumbs={[{ href: "/insights", label: "Insights" }, { label: article.title }]} />
    <article className="prose-section"><div className="prose-narrow">
      <p className="article-date">Published <time dateTime={article.published || article.updated}>{new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${article.published || article.updated}T00:00:00Z`))}</time></p>
      {article.featuredImage ? <figure className="article-featured-image"><Image src={article.featuredImage} alt={article.featuredImageAlt || ""} width={1536} height={1024} sizes="(max-width: 800px) 100vw, 800px" priority /><figcaption>Illustrative home photo; property conditions and disclosure duties vary.</figcaption></figure> : null}
      <p className="article-disclaimer">General educational information only—not legal, tax, financial, appraisal, or real-estate advice.</p>
      {article.sections.map(([heading, paragraphs]) => <section key={heading}><h2>{heading}</h2>{paragraphs.length > 2 && paragraphs.every((line) => line.endsWith("?") || line.length < 130) ? <ul>{paragraphs.map((line) => <li key={line}>{line}</li>)}</ul> : paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</section>)}
      {article.comparison ? <section><h2>{article.comparison.title}</h2><div className="comparison-table-wrap" role="region" aria-label={article.comparison.title} tabIndex="0"><table><thead><tr><th scope="col">Comparison item</th>{article.comparison.columns.map((column) => <th scope="col" key={column}>{column}</th>)}</tr></thead><tbody>{article.comparison.rows.map(([item, ...values]) => <tr key={item}><th scope="row">{item}</th>{values.map((value, index) => <td key={`${item}-${article.comparison.columns[index]}`}>{value}</td>)}</tr>)}</tbody></table></div><p className="comparison-note">{article.comparison.note}</p></section> : null}
      {article.faq?.length ? <section><h2>Frequently asked questions</h2>{article.faq.map(([question, answer]) => <div key={question}><h3>{question}</h3><p>{answer}</p></div>)}</section> : null}
      <section><h2>Authoritative resources</h2><ul className="source-links">{article.sources.map(([label, href]) => <li key={href}><a href={href} target="_blank" rel="noreferrer">{label}</a></li>)}</ul></section>
      <section><h2>Related guides</h2><ul className="source-links">{article.related.map(([href, label]) => <li key={href}><Link href={href}>{label}</Link></li>)}</ul></section>
      <aside className="article-disclaimer"><strong>About this service:</strong> {SITE_NAME} is a homeowner {inquiryEnabled ? "information and inquiry service" : "education website"} operated by Workside Software. {isKern ? <>{SHORT_DISCLOSURE_TEXT} <Link href="/how-it-works#sharing-disclosure">Read how the service works.</Link></> : <>Workside Software does not purchase homes, act as a real estate brokerage, or represent buyers or sellers. {inquiryEnabled && <>Property inquiries go to authorized Workside staff. <Link href="/privacy-policy">Read the privacy policy.</Link></>}</>}</aside>
    </div></article>
    {inquiryEnabled ? <CTA title="Tell us about your property" {...article.cta} /> : <RelatedResources title="Explore homeowner guides" links={[["/insights", "Read more guides for your area"]]} />}
  </main>;
}
