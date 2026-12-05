import { articles, isArticleForMarket } from "@/content/articles";
import { sellerPages } from "@/content/seller-pages";
import { PUBLIC_MARKET, SITE_URL, isIndexingEnabled } from "@/lib/site";
import { getMarketRuntimeConfig } from "@/lib/markets";

const coreRoutes = ["", "/how-it-works", "/selling-situations", "/about", "/faq", "/contact", "/insights", "/tools/home-sale-net-proceeds-calculator", "/tools/home-carrying-cost-calculator", "/tools/which-selling-option-fits-me", "/selling-situations/vacant-property", "/selling-situations/relocating"];

export default function sitemap() {
  if (!isIndexingEnabled()) return [];
  const dated = (path, priority = 0.7, lastModified) => ({ url: `${SITE_URL}${path}`, ...(lastModified ? { lastModified } : {}), changeFrequency: path === "" ? "weekly" : "monthly", priority: path === "" ? 1 : priority });
  const publishedArticles = articles.filter((article) => article.approvedForIndexing && isArticleForMarket(article, PUBLIC_MARKET.id));
  const articleRoutes = publishedArticles.map((article) => dated(article.route || `/insights/${article.slug}`, 0.65, article.updated));
  if (PUBLIC_MARKET.id !== "kern-ca") return [...["", "/insights", "/tools/home-sale-net-proceeds-calculator", "/tools/home-carrying-cost-calculator", "/tools/which-selling-option-fits-me", ...(getMarketRuntimeConfig().features.inquiry ? ["/contact"] : [])].map((route) => dated(route)), ...articleRoutes];
  return [
    ...coreRoutes.map((route) => dated(route)),
    dated("/testimonials", 0.65, "2026-12-04"),
    ...Object.entries(sellerPages).filter(([, page]) => page.approvedForIndexing).map(([slug, page]) => dated(`/${slug}`, 0.8, page.updated)),
    ...articleRoutes,
  ];
}
