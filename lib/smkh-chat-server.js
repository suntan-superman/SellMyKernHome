import "server-only";
import { createHmac } from "node:crypto";

export async function getSmkhChatUsage(days = 28, marketId = "kern-ca") {
  const baseUrl = process.env.MERXUS_SMKH_CHAT_API_URL?.trim().replace(/\/$/, "");
  const token = process.env.MERXUS_SMKH_CHAT_TOKEN?.trim();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://sellmykernhome.com";
  if (!baseUrl || !token) return { configured: false, message: "SMKH chat reporting is not configured." };
  const clientHash = createHmac("sha256", token).update("smkh-admin-report").digest("hex");
  try {
    const query = new URLSearchParams({ days: String(Math.min(90, Math.max(1, Number(days) || 28))), marketId });
    const response = await fetch(`${baseUrl}/api/smkh/homeowner-chat/usage?${query}`, {
      headers: { "X-SMKH-Chat-Token": token, "X-SMKH-Origin": new URL(siteUrl).origin, "X-SMKH-Client-Hash": clientHash },
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) return { configured: true, available: false, message: "Chat usage reporting is temporarily unavailable." };
    return { configured: true, available: true, ...(await response.json()) };
  } catch {
    return { configured: true, available: false, message: "Chat usage reporting is temporarily unavailable." };
  }
}
