import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { getAdminContext } from "@/lib/admin-session";
import { getNetworkReport } from "@/lib/admin-data";
import { createServiceClient } from "@/lib/supabase";
import { getSmkhChatUsage } from "@/lib/smkh-chat-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function trustedServerToken(request) {
  const configured = process.env.WAD_NETWORK_REPORT_TOKEN?.trim();
  if (!configured || configured.length < 32) return false;
  const provided = request.headers.get("authorization") || "";
  const expected = createHash("sha256").update(`Bearer ${configured}`).digest();
  const actual = createHash("sha256").update(provided).digest();
  return timingSafeEqual(expected, actual);
}

export async function GET(request) {
  const trusted = trustedServerToken(request);
  const context = trusted ? null : await getAdminContext();
  if (!trusted && !["owner", "admin"].includes(context?.role)) return NextResponse.json({ message: "Authorized reporting access is required." }, { status: 401, headers: { "Cache-Control": "private, no-store" } });
  const client = trusted ? createServiceClient() : context.client;
  if (!client) return NextResponse.json({ message: "Reporting is not configured." }, { status: 503, headers: { "Cache-Control": "private, no-store" } });
  try {
    if (new URL(request.url).searchParams.get("type") === "chat") {
      const marketId = new URL(request.url).searchParams.get("marketId") || "all";
      if (!["all", "kern-ca", "polk-fl", "hidalgo-tx", "baton-rouge-la"].includes(marketId)) return NextResponse.json({ message: "Invalid market." }, { status: 400 });
      const source = await getSmkhChatUsage(28, marketId);
      if (!source.available) return NextResponse.json({ message: source.message || "Chat reporting is unavailable." }, { status: 503, headers: { "Cache-Control": "private, no-store" } });
      const numericKeys = ["conversationsStarted", "totalUserQuestions", "successfulModelResponses", "failedRequests", "inputTokens", "outputTokens", "estimatedDailySpendUsd", "estimatedMonthToDateSpendUsd", "averageEstimatedCostPerResponseUsd"];
      const report = {
        marketId, startDate: source.startDate, endDate: source.endDate,
        ...Object.fromEntries(numericKeys.map((key) => [key, Number(source[key]) || 0])),
        topQuestionCategories: (source.topQuestionCategories || []).map(({ topic, count }) => ({ topic, count: Number(count) || 0 })),
        mostOpenedResources: (source.mostOpenedResources || []).map(({ resourceId, clicks }) => ({ resourceId, clicks: Number(clicks) || 0 })),
      };
      return NextResponse.json(report, { headers: { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" } });
    }
    const report = await getNetworkReport(client);
    return NextResponse.json(report, { headers: { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" } });
  } catch {
    return NextResponse.json({ message: "Reporting is temporarily unavailable." }, { status: 503, headers: { "Cache-Control": "private, no-store" } });
  }
}
