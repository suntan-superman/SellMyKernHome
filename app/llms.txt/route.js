import { MARKET_ARTICLE_ROUTES } from "@/content/article-routes";
import { getDeploymentMarket } from "@/lib/markets";

const guideLabels = {
  "/sell-house-as-is-bakersfield": "Selling a house as-is in Bakersfield",
  "/insights/sell-water-damaged-house-bakersfield": "Selling a water-damaged house in Bakersfield",
  "/insights/selling-house-old-roof-polk-county": "Selling a house with an old roof in Polk County",
  "/insights/home-carrying-costs-polk-county": "Home carrying costs in Polk County",
  "/insights/selling-inherited-house-polk-county": "Selling an inherited house in Polk County",
  "/insights/selling-inherited-house-hidalgo-county": "Selling an inherited house in Hidalgo County",
  "/insights/selling-house-multiple-owners-hidalgo-county": "Selling a house with multiple owners in Hidalgo County",
  "/es/guias/vender-casa-condado-hidalgo": "Guía para vender una casa en el condado de Hidalgo",
  "/insights/louisiana-succession-inherited-home": "Louisiana succession and inherited homes",
  "/insights/selling-flood-damaged-house-baton-rouge": "Selling a flood-damaged house in Baton Rouge",
  "/insights/selling-inherited-house-east-baton-rouge": "Selling an inherited house in East Baton Rouge Parish",
};

export const dynamic = "force-static";

export function GET() {
  const market = getDeploymentMarket();
  const origin = `https://${market.domain}`;
  const link = (label, path) => `- [${label}](${origin}${path})`;
  const isKern = market.id === "kern-ca";
  const service = isKern ? "homeowner inquiry and educational website" : "homeowner information website";
  const guides = isKern
    ? ["/sell-house-as-is-bakersfield", "/insights/sell-water-damaged-house-bakersfield"]
    : MARKET_ARTICLE_ROUTES[market.id] || [];

  const body = [
    `# ${market.brand}`,
    "",
    `> ${market.brand} is a ${service} for ${market.area}, ${market.state}, operated by Workside Software.`,
    "",
    "Workside Software does not buy homes, act as a real estate brokerage, or represent buyers or sellers. Calculators provide educational estimates based on user assumptions.",
    "",
    "## Public resources",
    "",
    link(market.brand, "/"),
    link("Homeowner guides", "/insights"),
    link("Home sale net proceeds calculator", "/tools/home-sale-net-proceeds-calculator"),
    link("Home carrying cost calculator", "/tools/home-carrying-cost-calculator"),
    ...guides.filter((path) => guideLabels[path]).map((path) => link(guideLabels[path], path)),
    "",
  ].join("\n");

  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
