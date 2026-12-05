import { assertMarketReady } from "../lib/markets.js";
import { isNotificationConfigReady } from "../lib/notification-config.js";

const expected = {
  projectRef: "jsrvdryddojhkmjzotef",
  supabaseUrl: "https://jsrvdryddojhkmjzotef.supabase.co",
  siteUrl: "https://sellmykernhome.com",
  ownerEmail: "sroy@worksidesoftware.com",
  ownerId: "6931a31e-9d5e-47e1-8878-139b5f9cd5c6",
  ownerDisplayName: "Workside Software",
};

const isNetlifyProduction = process.env.NETLIFY === "true" && process.env.CONTEXT === "production";

if (!isNetlifyProduction) {
  console.log("Production configuration verification skipped outside a Netlify production build.");
  process.exit(0);
}

// Expansion deployments fail before any Kern-specific production checks run.
const deploymentMarket = assertMarketReady();
if (process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() !== deploymentMarket.ga4MeasurementId) {
  fail(`the GA4 measurement ID is missing or does not match ${deploymentMarket.id}.`);
}
if (deploymentMarket.id !== "kern-ca") {
  if (process.env.NEXT_PUBLIC_SITE_URL !== `https://${deploymentMarket.domain}`) fail("the expansion site URL does not match its market domain.");
  if (process.env.SMKH_CHAT_ENABLED === "true") {
    if (!process.env.MERXUS_SMKH_CHAT_API_URL?.startsWith("https://")) fail("chat requires an HTTPS Merxus API URL.");
    if ((process.env.MERXUS_SMKH_CHAT_TOKEN || "").length < 32) fail("chat requires the server-only Merxus token.");
  }
  if (!["true", "false"].includes(process.env.NEXT_PUBLIC_ROBOTS_INDEX)) fail("expansion indexing must be explicitly configured.");
  if (process.env.SMKH_LEAD_INTAKE_ENABLED === "true") {
    if (process.env.NEXT_PUBLIC_ROBOTS_INDEX !== "true") fail("lead intake requires an operational indexed custom domain.");
    if (process.env.NEXT_PUBLIC_SUPABASE_URL !== expected.supabaseUrl) fail("expansion lead storage must use PropertyIntelligence.");
    if (!process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.startsWith("sb_publishable_")) fail("PI publishable key is unavailable.");
    if (!process.env.SUPABASE_SECRET_KEY?.trim()) fail("PI server key is unavailable.");
    const [publicProbe, serverProbe] = await Promise.all([
      fetch(`${expected.supabaseUrl}/auth/v1/settings`, { headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY } }),
      fetch(`${expected.supabaseUrl}/auth/v1/admin/users?page=1&per_page=1`, { headers: { apikey: process.env.SUPABASE_SECRET_KEY, Authorization: `Bearer ${process.env.SUPABASE_SECRET_KEY}` } }),
    ]);
    if (!publicProbe.ok) fail("PI publishable key failed read-only Auth verification.");
    if (!serverProbe.ok) fail("PI server key failed read-only Auth Admin verification.");
    if (!process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || !process.env.TURNSTILE_SECRET_KEY?.trim()) fail("Turnstile is unavailable.");
    if ((process.env.RATE_LIMIT_HMAC_SECRET || "").length < 32) fail("durable rate limiting is unavailable.");
    if (process.env.SMKH_ADMIN_BASE_URL !== expected.siteUrl) fail("Admin notifications must link to the existing Workside Admin.");
  }
  if (!["true", "false"].includes(process.env.SMKH_NOTIFICATIONS_ENABLED)) fail("notification delivery must be explicitly configured.");
  if (process.env.SMKH_NOTIFICATIONS_ENABLED === "true") {
    if (process.env.SMKH_LEAD_INTAKE_ENABLED !== "true") fail("notifications require active intake.");
    if (process.env.LEAD_NOTIFICATION_EMAIL?.toLowerCase() !== expected.ownerEmail) fail("notifications must go to the Workside owner only.");
    if (!isNotificationConfigReady(process.env)) fail("notification delivery is incomplete or sender identity is not approved.");
  }
  if ((process.env.SMKH_PARTNER_DELIVERY_ENABLED || "false") !== "false") fail("external partner delivery must remain disabled.");
  console.log(`Production configuration verified for ${deploymentMarket.id}; indexing=${process.env.NEXT_PUBLIC_ROBOTS_INDEX}, intake=${process.env.SMKH_LEAD_INTAKE_ENABLED === "true"}, notifications=${process.env.SMKH_NOTIFICATIONS_ENABLED}.`);
  process.exit(0);
}

function fail(message) {
  throw new Error(`Production configuration verification failed: ${message}`);
}

function requireValue(name) {
  const value = process.env[name]?.trim();
  if (!value) fail(`${name} is missing.`);
  return value;
}

const supabaseUrl = requireValue("NEXT_PUBLIC_SUPABASE_URL");
const publishableKey = requireValue("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
const secretKey = requireValue("SUPABASE_SECRET_KEY");
const siteUrl = requireValue("NEXT_PUBLIC_SITE_URL");
const adminBaseUrl = requireValue("SMKH_ADMIN_BASE_URL");
const notificationRecipient = requireValue("LEAD_NOTIFICATION_EMAIL");
const gaMeasurementId = requireValue("NEXT_PUBLIC_GA_MEASUREMENT_ID");
const chatApiUrl = requireValue("MERXUS_SMKH_CHAT_API_URL");
const chatToken = requireValue("MERXUS_SMKH_CHAT_TOKEN");

if (supabaseUrl !== expected.supabaseUrl) fail("the Supabase project URL is not PropertyIntelligence.");
if (!publishableKey.startsWith("sb_publishable_")) fail("the Supabase publishable key format is invalid.");
if (!secretKey.startsWith("sb_secret_")) fail("the server-only Supabase secret key format is invalid.");
if (siteUrl !== expected.siteUrl) fail("NEXT_PUBLIC_SITE_URL is not the production domain.");
if (adminBaseUrl !== expected.siteUrl) fail("SMKH_ADMIN_BASE_URL is not the production domain.");
if (!["true", "false"].includes(process.env.SMKH_NOTIFICATIONS_ENABLED)) fail("notification delivery must be explicitly configured.");
if (process.env.SMKH_NOTIFICATIONS_ENABLED === "true" && !isNotificationConfigReady(process.env)) fail("notification delivery is incomplete or sender identity is not approved.");
if ((process.env.SMKH_PARTNER_DELIVERY_ENABLED || "false") !== "false") fail("external partner delivery must remain disabled.");
if ((process.env.SMKH_APPROVED_SHARING_RECIPIENTS || "[]").trim() !== "[]") fail("approved sharing recipients must remain empty for this release.");
if (process.env.NEXT_PUBLIC_ROBOTS_INDEX !== "true") fail("search indexing must be enabled for this approved release.");
if (notificationRecipient.toLowerCase() !== expected.ownerEmail) fail("the notification recipient is not the Workside owner only.");
if (!/^G-[A-Z0-9]+$/.test(gaMeasurementId)) fail("NEXT_PUBLIC_GA_MEASUREMENT_ID is not a valid GA4 measurement ID.");
if (!chatApiUrl.startsWith("https://")) fail("MERXUS_SMKH_CHAT_API_URL must use HTTPS.");
if (chatToken.length < 32) fail("MERXUS_SMKH_CHAT_TOKEN is missing or too short.");

const activeGnzKeys = Object.entries(process.env)
  .filter(([key, value]) => key.includes("GNZ") && String(value ?? "").trim())
  .map(([key]) => key);
if (activeGnzKeys.length) fail(`obsolete GNZ configuration is active: ${activeGnzKeys.join(", ")}.`);

const authSettings = await fetch(`${supabaseUrl}/auth/v1/settings`, {
  headers: { apikey: publishableKey },
});
if (!authSettings.ok) fail("the PI publishable key was rejected by Supabase Auth.");

const usersResponse = await fetch(`${supabaseUrl}/auth/v1/admin/users?page=1&per_page=1000`, {
  headers: {
    apikey: secretKey,
    Authorization: `Bearer ${secretKey}`,
  },
});
if (!usersResponse.ok) fail("the PI server secret was rejected by Supabase Auth.");
const usersPayload = await usersResponse.json();
const owner = usersPayload.users?.find((user) => user.email?.toLowerCase() === expected.ownerEmail);
if (!owner || owner.id !== expected.ownerId) fail("the certified PI owner Auth UUID/email pair does not match.");

const membershipResponse = await fetch(
  `${supabaseUrl}/rest/v1/smkh_admin_memberships?select=user_id,display_name,role,active&user_id=eq.${expected.ownerId}`,
  { headers: { apikey: secretKey } },
);
if (!membershipResponse.ok) fail(`the SMKH membership API returned HTTP ${membershipResponse.status}.`);
const memberships = await membershipResponse.json();
const membership = memberships[0];
if (
  memberships.length !== 1 ||
  membership.user_id !== expected.ownerId ||
  membership.display_name !== expected.ownerDisplayName ||
  membership.role !== "owner" ||
  membership.active !== true
) {
  fail("the active Workside Software owner membership was not found.");
}

const suppressionResponse = await fetch(`${supabaseUrl}/rest/v1/rpc/smkh_is_sharing_suppressed`, {
  method: "POST",
  headers: {
    apikey: secretKey,
    Authorization: `Bearer ${secretKey}`,
    "content-type": "application/json",
  },
  body: JSON.stringify({ p_identifier_hashes: ["0".repeat(64)] }),
});
if (!suppressionResponse.ok) fail("the SMKH sharing-suppression RPC is unavailable.");
if (typeof (await suppressionResponse.json()) !== "boolean") fail("the SMKH sharing-suppression RPC returned an invalid response.");

console.log(
  `Production configuration verified for ${expected.projectRef}, ${expected.ownerDisplayName}, notifications=${process.env.SMKH_NOTIFICATIONS_ENABLED}, and indexing enabled.`,
);
