import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { MARKETS, getDeploymentMarket, getMarketRuntimeConfig, assertMarketReady } from "../lib/markets.js";
import { expansionContent } from "../content/expansion-markets.js";
import { PGlite } from "@electric-sql/pglite";

const root = path.resolve(import.meta.dirname, "..");

test("deployment market is selected by trusted configuration and Kern stays the default", () => {
  assert.equal(getDeploymentMarket({}).id, "kern-ca");
  assert.equal(getDeploymentMarket({ WORKSIDE_MARKET_ID: "polk-fl" }).domain, "sellmypolkcountyhome.com");
  assert.throws(() => getDeploymentMarket({ WORKSIDE_MARKET_ID: "unknown" }), /Unknown WORKSIDE_MARKET_ID/);
});

test("expansion sites require matching trusted server and public market settings", () => {
  for (const id of ["polk-fl", "hidalgo-tx", "baton-rouge-la"]) {
    assert.throws(() => assertMarketReady({ WORKSIDE_MARKET_ID: id }), /matching public brand identifier/);
    assert.equal(assertMarketReady({ WORKSIDE_MARKET_ID: id, NEXT_PUBLIC_WORKSIDE_MARKET_ID: id, NEXT_PUBLIC_SITE_URL: `https://${MARKETS[id].domain}` }).id, id);
  }
  assert.equal(assertMarketReady({ WORKSIDE_MARKET_ID: "kern-ca", NEXT_PUBLIC_SITE_URL: "https://sellmykernhome.com" }).id, "kern-ca");
  assert.throws(() => assertMarketReady({ NEXT_PUBLIC_SITE_URL: "https://example.com" }), /must use/);
  assert.throws(() => assertMarketReady({ NEXT_PUBLIC_WORKSIDE_MARKET_ID: "polk-fl" }), /branding must match/);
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

test("each site accepts only its own approved GA4 measurement ID", () => {
  assert.deepEqual(Object.fromEntries(Object.values(MARKETS).map((market) => [market.id, market.ga4MeasurementId])), {
    "kern-ca": "G-PT1H90M4EP",
    "polk-fl": "G-RFW2SL63NS",
    "hidalgo-tx": "G-KKQ2F2K7YX",
    "baton-rouge-la": "G-CV04DQBHGG",
  });
  for (const market of Object.values(MARKETS)) {
    const environment = { WORKSIDE_MARKET_ID: market.id, NEXT_PUBLIC_WORKSIDE_MARKET_ID: market.id, NEXT_PUBLIC_SITE_URL: `https://${market.domain}`, NEXT_PUBLIC_GA_MEASUREMENT_ID: market.ga4MeasurementId };
    assert.equal(getMarketRuntimeConfig(environment).ga4MeasurementId, market.ga4MeasurementId);
    assert.equal(assertMarketReady(environment).id, market.id);
    const wrong = { ...environment, NEXT_PUBLIC_GA_MEASUREMENT_ID: MARKETS[market.id === "kern-ca" ? "polk-fl" : "kern-ca"].ga4MeasurementId };
    assert.equal(getMarketRuntimeConfig(wrong).ga4MeasurementId, null);
    assert.throws(() => assertMarketReady(wrong), /GA4 measurement ID/);
  }
});

test("each expansion market has distinct local educational content and official resources", () => {
  for (const id of ["polk-fl", "hidalgo-tx", "baton-rouge-la"]) {
    const market = MARKETS[id];
    const content = expansionContent[id];
    assert.ok(content.intro.includes(market.area));
    assert.ok(content.sections.length >= 4);
    assert.ok(content.resources.every((resource) => resource.url.startsWith("https://")));
    assert.ok(!content.intro.includes("Bakersfield"));
  }
});

test("the prepared migration preserves historical leads as Kern and accepts only known markets", () => {
  const sql = fs.readFileSync(path.join(root, "supabase/migrations/20261204_smkh_market_attribution.sql"), "utf8");
  assert.match(sql, /add column market_id .*not null default 'kern-ca'/i);
  for (const id of Object.keys(MARKETS)) assert.ok(sql.includes(`'${id}'`));
  const leads = fs.readFileSync(path.join(root, "lib/leads.js"), "utf8");
  assert.match(leads, /source_site: market\.domain/);
  assert.match(leads, /assertMarketReady\(\)/);
});

test("market attribution migration backfills existing records in isolated PostgreSQL", async () => {
  const db = new PGlite();
  try {
    await db.exec("create schema if not exists public; create table public.smkh_leads (id integer primary key, created_at timestamptz not null default now()); insert into public.smkh_leads (id) values (1);");
    await db.exec(fs.readFileSync(path.join(root, "supabase/migrations/20261204_smkh_market_attribution.sql"), "utf8"));
    const existing = await db.query("select market_id from public.smkh_leads where id = 1");
    assert.equal(existing.rows[0].market_id, "kern-ca");
    await db.exec("insert into public.smkh_leads (id, market_id) values (2, 'polk-fl')");
    await assert.rejects(db.exec("insert into public.smkh_leads (id, market_id) values (3, 'other')"));
  } finally {
    await db.close();
  }
});
