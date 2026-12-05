import { NextResponse } from "next/server";
import { createSellerLead } from "@/lib/leads";
import { createServiceClient } from "@/lib/supabase";
import { checkRateLimit, getRequestIp, verifyTurnstile } from "@/lib/rateLimit";
import { passesHoneypot, validateSellerLead } from "@/lib/validation";
import { SITE_URL } from "@/lib/site";
import { getPartnerDeliveryConfiguration } from "@/lib/partner-config";
import { getDeploymentMarket, getMarketRuntimeConfig } from "@/lib/markets";

function isAllowedOrigin(request) {
  const origin = request.headers.get("origin"); if (!origin) return true;
  try {
    const candidate = new URL(origin).origin;
    const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
    const protocol = request.headers.get("x-forwarded-proto") || new URL(request.url).protocol.replace(":", "");
    const requestOrigin = host ? `${protocol}://${host}` : new URL(request.url).origin;
    return candidate === requestOrigin || candidate === new URL(SITE_URL).origin;
  } catch { return false; }
}
export async function POST(request) {
  const market = getDeploymentMarket();
  if (!market.available || !getMarketRuntimeConfig().features.inquiry) return NextResponse.json({ message: "Online inquiries are not available in this market yet." }, { status: 503 });
  if (!isAllowedOrigin(request)) return NextResponse.json({ message: "Request origin was not accepted." }, { status: 403 });
  if (Number(request.headers.get("content-length") || 0) > 32 * 1024) return NextResponse.json({ message: "The request is too large." }, { status: 413 });
  const ip = getRequestIp(request), client = createServiceClient();
  const rate = await checkRateLimit(client, ip, { requireDatabase: market.id !== "kern-ca" }); if (!rate.allowed) return NextResponse.json({ message: rate.unavailable ? "Online inquiries are temporarily unavailable." : "Too many requests. Please wait before trying again." }, { status: rate.unavailable ? 503 : 429, headers: { "Retry-After": String(rate.retryAfter) } });
  try {
    const input = await request.json();
    const validation = validateSellerLead(input, market.id);
    if (!validation.valid) return NextResponse.json({ message: "Review the highlighted information.", errors: validation.errors }, { status: 422 });
    const partner = getPartnerDeliveryConfiguration();
    if (validation.data.sharingConsent && !partner.sharingAvailable) return NextResponse.json({ message: "External sharing is not currently available. Your first-party inquiry can still be submitted without it.", errors: { sharingConsent: "No approved external recipient and active delivery workflow are available." } }, { status: 422 });
    if (!passesHoneypot(validation.data)) return NextResponse.json({ message: "The request could not be verified." }, { status: 400 });
    if (!(await verifyTurnstile(input.turnstileToken, ip, market.id === "kern-ca" ? "" : market.domain))) return NextResponse.json({ message: "Please complete the anti-spam check." }, { status: 400 });
    const result = await createSellerLead(validation.data, { partner });
    return NextResponse.json({ ok: true, reference: result.lead.reference, duplicate: result.duplicate }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const setup = error.message?.includes("not configured"); if (!setup) console.error("Seller inquiry failed", { message: error.message });
    return NextResponse.json({ message: setup ? "Online inquiries are still being configured." : "Your inquiry could not be saved. Please try again." }, { status: setup ? 503 : 500 });
  }
}

