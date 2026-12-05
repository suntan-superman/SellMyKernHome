import Link from "next/link";
import { notFound } from "next/navigation";
import PageHero from "@/components/PageHero";
import JsonLd from "@/components/JsonLd";
import { getArticle } from "@/content/articles";
import { PUBLIC_MARKET, SITE_NAME, absoluteUrl, buildPageMetadata } from "@/lib/site";

const route = "/es/guias/vender-casa-condado-hidalgo";
const article = getArticle("vender-casa-condado-hidalgo", PUBLIC_MARKET.id);

export const metadata = article?.approvedForIndexing ? {
  ...buildPageMetadata({ title: article.title, description: article.description, path: route, type: "article" }),
  openGraph: { ...buildPageMetadata({ title: article.title, description: article.description, path: route, type: "article" }).openGraph, locale: "es_US", modifiedTime: article.updated },
  other: { "content-language": "es-US" },
} : { robots: { index: false, follow: false } };

export default function HidalgoSpanishGuide() {
  if (PUBLIC_MARKET.id !== "hidalgo-tx" || !article?.approvedForIndexing) notFound();
  const schema = { "@context": "https://schema.org", "@type": "Article", headline: article.title, description: article.description, datePublished: article.published, dateModified: article.updated, inLanguage: "es-US", mainEntityOfPage: absoluteUrl(route), author: { "@type": "Organization", name: "Workside Software" }, publisher: { "@type": "Organization", name: SITE_NAME, url: absoluteUrl("/") } };
  return <main id="main-content" lang="es">
    <JsonLd data={schema} />
    <PageHero eyebrow="GUÍA PARA PROPIETARIOS" title={article.title} intro={article.description} breadcrumbs={[{ href: "/insights", label: "Guías" }, { label: article.title }]} />
    <article className="prose-section"><div className="prose-narrow">
      <p className="article-date">Publicado el <time dateTime={article.published}>5 de diciembre de 2026</time></p>
      <p className="article-disclaimer">Información educativa general; no constituye asesoría legal, fiscal, financiera, inmobiliaria ni de tasación.</p>
      {article.sections.map(([heading, paragraphs]) => <section key={heading}><h2>{heading}</h2>{paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</section>)}
      <section><h2>Preguntas frecuentes</h2>{article.faq.map(([question, answer]) => <div key={question}><h3>{question}</h3><p>{answer}</p></div>)}</section>
      <section><h2>Recursos oficiales y educativos</h2><ul className="source-links">{article.sources.map(([label, href]) => <li key={href}><a href={href} target="_blank" rel="noreferrer">{label}</a></li>)}</ul></section>
      <section><h2>Herramientas relacionadas</h2><ul className="source-links">{article.related.map(([href, label]) => <li key={href}><Link href={href}>{label}</Link></li>)}</ul></section>
      <aside className="article-disclaimer"><strong>Sobre este servicio:</strong> Workside Software ofrece información y recibe consultas de propietarios. No compra viviendas, no actúa como agencia inmobiliaria, no representa a las partes y no garantiza ofertas ni cierres. <Link href="/privacy-policy">Aviso de privacidad (en inglés)</Link>.</aside>
    </div></article>
  </main>;
}
