import { articles, isArticleForMarket } from "./articles.js";
import { MARKETS } from "../lib/markets.js";

// Only published articles for the selected deployment can pass the proxy.
export const MARKET_ARTICLE_ROUTES = Object.freeze(Object.fromEntries(
  Object.keys(MARKETS).map((marketId) => [
    marketId,
    Object.freeze(articles.filter((article) => article.approvedForIndexing && isArticleForMarket(article, marketId))
      .map((article) => article.route || `/insights/${article.slug}`)),
  ])
));
