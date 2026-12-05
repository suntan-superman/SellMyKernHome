import test from "node:test";
import assert from "node:assert/strict";
import { MARKETS, getDeploymentMarket, getMarketRuntimeConfig, assertMarketReady } from "../lib/markets.js";

test("deployment market is selected by trusted configuration and Kern stays the default", () => {
  assert.equal(getDeploymentMarket({}).id, "kern-ca");
  assert.equal(getDeploymentMarket({ WORKSIDE_MARKET_ID: "polk-fl" }).domain, "sellmypolkcountyhome.com");
  assert.throws(() => getDeploymentMarket({ WORKSIDE_MARKET_ID: "unknown" }), /Unknown WORKSIDE_MARKET_ID/);
});

test("expansion markets cannot launch before local content and routing are complete", () => {
  for (const id of ["polk-fl", "hidalgo-tx", "baton-rouge-la"]) {
    assert.throws(() => assertMarketReady({ WORKSIDE_MARKET_ID: id }), /not ready for public deployment/);
  }
  assert.equal(assertMarketReady({ WORKSIDE_MARKET_ID: "kern-ca", NEXT_PUBLIC_SITE_URL: "https://sellmykernhome.com" }).id, "kern-ca");
  assert.throws(() => assertMarketReady({ NEXT_PUBLIC_SITE_URL: "https://example.com" }), /must use/);
});

test("market records preserve real geography and do not borrow Kern phone routing", () => {
  assert.equal(MARKETS["baton-rouge-la"].areaType, "parish");
  assert.deepEqual(MARKETS["hidalgo-tx"].languages, ["en", "es"]);
  for (const id of ["polk-fl", "hidalgo-tx", "baton-rouge-la"]) assert.equal(MARKETS[id].phone, null);
});

test("new markets have no inherited analytics, chat endpoint, or lead sharing", () => {
  const config = getMarketRuntimeConfig({ WORKSIDE_MARKET_ID: "polk-fl", NEXT_PUBLIC_GA_MEASUREMENT_ID: "G-KERN", MERXUS_SMKH_CHAT_API_URL: "https://example.test" });
  assert.equal(config.ga4MeasurementId, null);
  assert.equal(config.merxus.apiUrl, null);
  assert.equal(config.contactRouting.externalSharingEnabled, false);
  assert.equal(config.features.inquiry, false);
});
