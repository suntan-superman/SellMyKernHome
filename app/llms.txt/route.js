import { MARKET_ARTICLE_ROUTES } from "@/content/article-routes";
import { articles, isArticleForMarket } from "@/content/articles";
import { sellerPages } from "@/content/seller-pages";
import { getDeploymentMarket } from "@/lib/markets";

const marketFocus = {
  "kern-ca": "Bakersfield and Kern County resources cover foreclosure, disclosures, repairs, water damage, inherited homes, tenant-occupied homes, and the cost of keeping a vacant property.",
  "polk-fl": "Polk County resources include Florida foreclosure and disclosure guidance, occupied rentals, roof and water damage, inherited homes, and carrying costs.",
  "hidalgo-tx": "Hidalgo County resources cover Texas foreclosure and disclosures, repairs, water damage, occupied rentals, carrying costs, and inherited or co-owned homes. A Spanish-language introduction is also available.",
  "baton-rouge-la": "East Baton Rouge Parish resources cover Louisiana foreclosure and disclosures, repairs, flood damage, occupied rentals, carrying costs, inherited property, and succession.",
};

function getLocalGuides(market) {
  const allowedPaths = MARKET_ARTICLE_ROUTES[market.id] ?? [];
  const guides = new Map();

  if (market.id === "kern-ca") {
    const asIs = sellerPages["sell-house-as-is-bakersfield"];
    if (asIs?.approvedForIndexing) {
      guides.set("/sell-house-as-is-bakersfield", asIs);
    }
  }

  for (const article of articles) {
    if (!article.approvedForIndexing || !isArticleForMarket(article, market.id)) continue;

    const path = article.route || `/insights/${article.slug}`;
    // Expansion sites also enforce a public route list in the proxy.
    const publiclyRouted = market.id === "kern-ca" ? !article.route : allowedPaths.includes(path);
    if (!publiclyRouted) continue;

    guides.set(path, article);
  }

  return guides;
}

export const dynamic = "force-static";

export function GET() {
  const market = getDeploymentMarket();
  const origin = `https://${market.domain}`;
  const link = (label, path, description) => `- [${label}](${origin}${path}): ${description}`;
  const isKern = market.id === "kern-ca";
  const service = isKern ? "homeowner education and inquiry website" : "homeowner education website";
  const guides = getLocalGuides(market);

  const body = [
    `# ${market.brand}`,
    "",
    `> ${market.brand} is a ${service} for ${market.area}, ${market.state}, operated by Workside Software. It provides local guides and calculators for homeowners comparing the costs and practical considerations of keeping or selling a property.`,
    "",
    marketFocus[market.id],
    "",
    "Workside Software does not purchase homes, act as a real estate brokerage, or represent buyers or sellers.",
    "",
    ...(isKern
      ? [
          "Sell My Kern Home also operates a lead generation service. Homeowners may submit an inquiry separately through the existing property form. An inquiry does not create an offer or require the homeowner to sell.",
          "",
        ]
      : []),
    "## Homeowner resources",
    "",
    link(market.brand, "/", "Overview of local homeowner information and resources."),
    link("Homeowner guides", "/insights", "Published articles about property ownership, expenses, and selling decisions."),
    ...(isKern
      ? [link("Submit a homeowner inquiry", "/contact", "Use the existing inquiry form to share property details and contact preferences.")]
      : []),
    "",
    "## Homeowner calculators",
    "",
    link(
      "Home sale net proceeds calculator",
      "/tools/home-sale-net-proceeds-calculator",
      "Compare estimated proceeds from repairing and listing versus selling as-is. Enter hypothetical sale prices, a repair budget, selling expense rates, carrying costs, and any mortgage or lien payoff. The tool shows each scenario and the difference."
    ),
    link(
      "Home carrying cost calculator",
      "/tools/home-carrying-cost-calculator",
      "Estimate monthly cash outflow and the total over a chosen holding period using your mortgage payment, taxes, insurance, utilities, maintenance, and other recurring costs. Mortgage principal can reduce the loan balance. Avoid entering taxes or insurance twice if they are already included in escrow."
    ),
    "",
    "Calculations run in the browser using user-provided assumptions. Defaults are hypothetical examples. Results are educational estimates and do not establish a property valuation, purchase offer, or guaranteed financial outcome.",
    "",
    "## Local educational guides",
    "",
    ...Array.from(guides, ([path, guide]) => link(guide.title, path, guide.description)),
    "",
    "The guides provide general educational information. Consult a qualified professional for legal, tax, financial, or real estate advice about your circumstances.",
    "",
    `Website: ${origin}/`,
    "",
  ].join("\n");

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
