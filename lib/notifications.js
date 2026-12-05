import "server-only";
import { Resend } from "resend";
import { createServiceClient } from "./supabase";
import { MARKETS } from "./markets";
import { isApprovedNotificationSender, NOTIFICATION_RECIPIENT } from "./notification-config";

function recipients(value) { return [...new Set(String(value || "").split(/[;,]/).map((item) => item.trim()).filter((item) => /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(item)))]; }
async function logNotification(leadId, status, providerId = "", errorCode = "") { const client = createServiceClient(); if (client) await client.from("smkh_notifications").insert({ lead_id: leadId, channel: "email", status, provider_id: providerId || null, error_code: errorCode || null }); }

export async function sendLeadNotification(lead) {
  const to = recipients(process.env.LEAD_NOTIFICATION_EMAIL);
  const from = process.env.EMAIL_FROM?.trim();
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const enabled = process.env.SMKH_NOTIFICATIONS_ENABLED === "true";
  if (!enabled) { await logNotification(lead.id, "disabled", "", "notifications_disabled"); return { sent: false, reason: "disabled" }; }
  if (to.length !== 1 || to[0].toLowerCase() !== NOTIFICATION_RECIPIENT || !from || !apiKey) { await logNotification(lead.id, "not_configured", "", "missing_internal_configuration"); return { sent: false, reason: "not_configured" }; }
  if (!isApprovedNotificationSender(from)) { await logNotification(lead.id, "not_configured", "", "invalid_sender_identity"); return { sent: false, reason: "invalid_sender_identity" }; }
  const client = createServiceClient();
  if (!client) return { sent: false, reason: "not_configured" };
  const { data: previous, error: previousError } = await client.from("smkh_notifications").select("id").eq("lead_id", lead.id).eq("channel", "email").eq("status", "sent").limit(1);
  if (previousError) return { sent: false, reason: "audit_unavailable" };
  if (previous?.length) return { sent: false, reason: "already_sent" };
  const market = MARKETS[lead.market_id] || Object.values(MARKETS).find((item) => item.domain === lead.source_site);
  if (!market || lead.source_site !== market.domain || !lead.created_at) { await logNotification(lead.id, "not_configured", "", "invalid_lead_attribution"); return { sent: false, reason: "invalid_lead_attribution" }; }
  const adminBase = process.env.SMKH_ADMIN_BASE_URL?.trim();
  if (adminBase !== "https://sellmykernhome.com") { await logNotification(lead.id, "not_configured", "", "invalid_admin_base"); return { sent: false, reason: "invalid_admin_base" }; }
  const adminUrl = new URL(`/admin/leads/${lead.id}`, adminBase).toString();
  const subject = `New Homeowner Inquiry — ${market.area} — ${lead.reference}`;
  const text = `New homeowner inquiry\n\nMarket: ${market.area}, ${market.state}\nWebsite: ${market.domain}\nReference: ${lead.reference}\nSubmitted: ${lead.created_at}\n\nReview the protected record: ${adminUrl}\n\nProperty and contact details are available only in the Admin portal.`;
  try {
    const resend = new Resend(apiKey);
    const replyTo = recipients(process.env.EMAIL_REPLY_TO).find((address) => address.toLowerCase().endsWith("@worksidesoftware.com"));
    const result = await resend.emails.send({ from, ...(replyTo ? { replyTo } : {}), to: to.length === 1 ? to[0] : to,
      subject, text }, { idempotencyKey: `smkh-owner-lead/${lead.id}` });
    if (result?.error) { await logNotification(lead.id, "failed", "", "provider_rejected"); return { sent: false, reason: "provider_rejected" }; }
    await logNotification(lead.id, "sent", result?.data?.id || ""); return { sent: true };
  } catch { await logNotification(lead.id, "failed", "", "provider_unavailable"); return { sent: false, reason: "provider_unavailable" }; }
}

