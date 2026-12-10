import { NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME } from "./lib/admin-shared";
import { getDeploymentMarket, getMarketRuntimeConfig } from "./lib/markets";
import { MARKET_ARTICLE_ROUTES } from "./content/article-routes";

const publicAdminPaths = new Set(["/admin/login", "/api/admin/login"]);

function privateResponse(response) {
  response.headers.set("Cache-Control", "private, no-store, max-age=0");
  response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  return response;
}

export function proxy(request) {
  const pathname = request.nextUrl.pathname;
  if (getDeploymentMarket().id !== "kern-ca") {
    const publicPaths = new Set(["/", "/insights", "/llms.txt", "/robots.txt", "/sitemap.xml", "/tools/home-sale-net-proceeds-calculator", "/tools/home-carrying-cost-calculator", "/tools/which-selling-option-fits-me", ...(MARKET_ARTICLE_ROUTES[getDeploymentMarket().id] || [])]);
    const inquiryEnabled = getMarketRuntimeConfig().features.inquiry;
    if (getMarketRuntimeConfig().features.chat) publicPaths.add("/api/homeowner-chat");
    if (inquiryEnabled) ["/contact", "/privacy-policy", "/terms", "/thank-you", "/api/leads"].forEach((path) => publicPaths.add(path));
    if (pathname === "/api/leads" && !inquiryEnabled) return NextResponse.json({ message: "Online inquiries are not available in this market yet." }, { status: 503 });
    if (!publicPaths.has(pathname)) return new NextResponse("Not found", { status: 404, headers: { "X-Robots-Tag": "noindex, nofollow" } });
    const response = NextResponse.next();
    if (request.nextUrl.hostname.endsWith(".netlify.app")) response.headers.set("X-Robots-Tag", "noindex, nofollow");
    return response;
  }
  const adminPath = pathname === "/admin" || pathname.startsWith("/admin/");
  const adminApi = pathname.startsWith("/api/admin/");
  if (!adminPath && !adminApi) return NextResponse.next();
  if (pathname === "/api/admin/network-report") return privateResponse(NextResponse.next());
  if (publicAdminPaths.has(pathname)) return privateResponse(NextResponse.next());

  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  if (token) return privateResponse(NextResponse.next());
  if (adminApi) return privateResponse(NextResponse.json({ message: "Admin authentication is required." }, { status: 401 }));

  const login = new URL("/admin/login", request.url);
  login.searchParams.set("next", `${pathname}${request.nextUrl.search}`);
  return privateResponse(NextResponse.redirect(login));
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg|images/).*)"],
};
