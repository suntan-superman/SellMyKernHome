import { createHmac } from "node:crypto";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function json(body, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store, max-age=0" } });
}
function expectedOrigin(request) {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) return new URL(configured).origin;
  return new URL(request.url).origin;
}

function validBrowserOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  if (origin === expectedOrigin(request)) return true;
  return process.env.NODE_ENV !== "production" && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
}

function clientIp(request) {
  return request.headers.get("x-nf-client-connection-ip") || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
}

function serverConfig() {
  const baseUrl = process.env.MERXUS_SMKH_CHAT_API_URL?.trim().replace(/\/$/, "");
  const token = process.env.MERXUS_SMKH_CHAT_TOKEN?.trim();
  if (!baseUrl || !token || (process.env.NODE_ENV === "production" && !baseUrl.startsWith("https://"))) return null;
  return { baseUrl, token };
}

export async function POST(request) {
  if (!validBrowserOrigin(request)) return json({ ok: false, code: "ORIGIN_NOT_ALLOWED", message: "This chat request was not accepted." }, 403);
  const length = Number(request.headers.get("content-length") || 0);
  if (length > 12 * 1024) return json({ ok: false, code: "REQUEST_TOO_LARGE", message: "The chat request is too large." }, 413);
  const config = serverConfig();
  if (!config) return json({ ok: false, code: "CHAT_NOT_CONFIGURED", message: "The AI assistant is temporarily unavailable." }, 503);

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, code: "INVALID_JSON", message: "The chat request is invalid." }, 400);
  }
  const action = body?.action === "event" ? "event" : body?.action === "question" ? "question" : null;
  if (!action) return json({ ok: false, code: "INVALID_ACTION", message: "The chat request is invalid." }, 400);
  const payload = { ...body };
  delete payload.action;
  if (JSON.stringify(payload).length > 10 * 1024) return json({ ok: false, code: "REQUEST_TOO_LARGE", message: "The chat request is too large." }, 413);

  const origin = expectedOrigin(request);
  const opaqueClientHash = createHmac("sha256", config.token).update(clientIp(request)).digest("hex");
  const endpoint = action === "event" ? "/api/smkh/homeowner-chat/event" : "/api/smkh/homeowner-chat";
  try {
    const response = await fetch(`${config.baseUrl}${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-SMKH-Chat-Token": config.token,
        "X-SMKH-Origin": origin,
        "X-SMKH-Client-Hash": opaqueClientHash,
      },
      body: JSON.stringify(payload),
      cache: "no-store",
      signal: AbortSignal.timeout(18000),
    });
    const result = await response.json().catch(() => null);
    if (!result || typeof result !== "object") return json({ ok: false, code: "CHAT_UPSTREAM_ERROR", message: "The AI assistant is temporarily unavailable." }, 502);
    return json(result, response.status);
  } catch {
    return json({ ok: false, code: "CHAT_UPSTREAM_UNAVAILABLE", message: "The AI assistant is temporarily unavailable. Please try again later." }, 503);
  }
}

