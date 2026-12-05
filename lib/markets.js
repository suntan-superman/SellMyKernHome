// Deployment-owned market selection. Never derive a market from browser input.
export const MARKETS = Object.freeze({
  "kern-ca": Object.freeze({ id: "kern-ca", brand: "Sell My Kern Home", domain: "sellmykernhome.com", state: "California", stateCode: "CA", area: "Kern County", areaType: "county", city: "Bakersfield", communities: ["Bakersfield"], locale: "en-US", languages: ["en"], searchConsoleProperty: "sc-domain:sellmykernhome.com", ga4MeasurementId: "G-PT1H90M4EP", phone: { display: "(661) 518-2801", e164: "+16615182801" }, available: true }),
  "polk-fl": Object.freeze({ id: "polk-fl", brand: "Sell My Polk County Home", domain: "sellmypolkcountyhome.com", state: "Florida", stateCode: "FL", area: "Polk County", areaType: "county", city: "Lakeland", communities: ["Lakeland", "Winter Haven", "Bartow", "Auburndale", "Haines City", "Lake Wales"], locale: "en-US", languages: ["en"], searchConsoleProperty: "sc-domain:sellmypolkcountyhome.com", ga4MeasurementId: "G-RFW2SL63NS", phone: null, available: true, leadEnabled: false }),
  "hidalgo-tx": Object.freeze({ id: "hidalgo-tx", brand: "Sell My Hidalgo Home", domain: "sellmyhidalgohome.com", state: "Texas", stateCode: "TX", area: "Hidalgo County", areaType: "county", city: "McAllen", communities: ["McAllen", "Edinburg", "Mission", "Pharr", "Weslaco", "Mercedes"], locale: "en-US", languages: ["en", "es"], searchConsoleProperty: "sc-domain:sellmyhidalgohome.com", ga4MeasurementId: "G-KKQ2F2K7YX", phone: null, available: true, leadEnabled: false }),
  "baton-rouge-la": Object.freeze({ id: "baton-rouge-la", brand: "Sell My Baton Rouge Home", domain: "sellmybatonrougehome.com", state: "Louisiana", stateCode: "LA", area: "East Baton Rouge Parish", areaType: "parish", city: "Baton Rouge", communities: ["Baton Rouge", "Central", "Zachary", "Baker"], locale: "en-US", languages: ["en"], searchConsoleProperty: "sc-domain:sellmybatonrougehome.com", ga4MeasurementId: "G-CV04DQBHGG", phone: null, available: true, leadEnabled: false }),
});

export function getDeploymentMarket(environment = process.env) {
  const id = environment.WORKSIDE_MARKET_ID?.trim() || "kern-ca";
  const market = MARKETS[id];
  if (!market) throw new Error(`Unknown WORKSIDE_MARKET_ID: ${id}`);
  return market;
}

export function getMarketRuntimeConfig(environment = process.env) {
  const market = getDeploymentMarket(environment);
  const chatEnabled = market.id === "kern-ca" || environment.SMKH_CHAT_ENABLED === "true";
  const configuredGa4 = environment.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();
  const ga4MeasurementId = configuredGa4 === market.ga4MeasurementId ||
    (environment.NODE_ENV !== "production" && configuredGa4 === "G-TEST123456") ? configuredGa4 : null;
  return {
    ...market,
    productionUrl: `https://${market.domain}`,
    seo: { title: market.id === "kern-ca" ? "Sell Your House in Bakersfield & Kern County | Sell My Kern Home" : null, description: market.id === "kern-ca" ? "Start a private conversation about selling a home in Bakersfield or Kern County." : null },
    contactRouting: { audience: "authorized Workside administrators", externalSharingEnabled: false },
    ga4MeasurementId,
    merxus: { enabled: chatEnabled && Boolean(environment.MERXUS_SMKH_CHAT_API_URL?.trim() && environment.MERXUS_SMKH_CHAT_TOKEN?.trim()), apiUrl: chatEnabled ? environment.MERXUS_SMKH_CHAT_API_URL?.trim() || null : null },
    features: { inquiry: market.id === "kern-ca" || (market.available && environment.SMKH_LEAD_INTAKE_ENABLED === "true"), calculators: market.available, quiz: market.available, chat: chatEnabled, indexing: market.available },
  };
}

export function assertMarketReady(environment = process.env) {
  const market = getDeploymentMarket(environment);
  if (environment.NEXT_PUBLIC_WORKSIDE_MARKET_ID && environment.NEXT_PUBLIC_WORKSIDE_MARKET_ID !== market.id) {
    throw new Error("Public market branding must match the server-selected market.");
  }
  if (!market.available) throw new Error(`${market.id} is not ready for public deployment.`);
  if (market.id !== "kern-ca" && environment.NEXT_PUBLIC_WORKSIDE_MARKET_ID !== market.id) {
    throw new Error("Expansion builds require a matching public brand identifier.");
  }
  const expectedSiteUrl = `https://${market.domain}`;
  if (environment.NEXT_PUBLIC_SITE_URL && environment.NEXT_PUBLIC_SITE_URL !== expectedSiteUrl) {
    throw new Error(`${market.id} must use ${expectedSiteUrl} as NEXT_PUBLIC_SITE_URL.`);
  }
  if (environment.NEXT_PUBLIC_GA_MEASUREMENT_ID && environment.NEXT_PUBLIC_GA_MEASUREMENT_ID.trim() !== market.ga4MeasurementId) {
    throw new Error(`${market.id} GA4 measurement ID does not match its approved property.`);
  }
  return market;
}
