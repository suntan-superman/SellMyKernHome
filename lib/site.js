import { MARKETS } from "./markets";

export const PUBLIC_MARKET = MARKETS[process.env.NEXT_PUBLIC_WORKSIDE_MARKET_ID || "kern-ca"] || MARKETS["kern-ca"];
export const SITE_URL = `https://${PUBLIC_MARKET.domain}`;
export const SITE_NAME = PUBLIC_MARKET.brand;
export const OPERATOR_NAME = "Workside Software";
export const OPERATOR_DISCLOSURE = PUBLIC_MARKET.id === "kern-ca" ? "SellMyKernHome.com is a homeowner inquiry and lead-generation service operated by Workside Software. We are not a real estate brokerage or property buyer and do not represent buyers or sellers." : `${PUBLIC_MARKET.domain} is a homeowner information service operated by Workside Software. We are not a real estate brokerage or property buyer and do not represent buyers or sellers.`;
export const SITE_DESCRIPTION = PUBLIC_MARKET.id === "kern-ca" ? "Start a private conversation about selling a home in Bakersfield or Kern County. Share the property details and discuss possible next steps without pressure." : `Explore your options for a home in ${PUBLIC_MARKET.area}, ${PUBLIC_MARKET.state}. Local information. Private exploration. No pressure.`;
export const BUSINESS_PHONE_DISPLAY = "(661) 518-2801";
export const BUSINESS_PHONE_E164 = "+16615182801";
export const BUSINESS_PHONE_HREF = `tel:${BUSINESS_PHONE_E164}`;
export const BUSINESS_PHONE_SERVICE_LABEL = "24/7 AI-assisted answering";

export function isIndexingEnabled() {
  return PUBLIC_MARKET.available && process.env.NEXT_PUBLIC_ROBOTS_INDEX === "true";
}

export function absoluteUrl(path = "/") {
  return new URL(path, SITE_URL).toString();
}

const socialImage = { url: "/images/craftsman-home-exterior-v2.webp", width: 1536, height: 1024, alt: "Blue-gray Craftsman-style home with a welcoming lit porch and landscaped front walk" };

export function buildPageMetadata({ title, description, path, indexable = true, type = "website" }) {
  return {
    title,
    description,
    alternates: { canonical: path },
    ...(indexable ? {} : { robots: { index: false, follow: true } }),
    openGraph: { type, locale: "en_US", siteName: SITE_NAME, title, description, url: path, ...(PUBLIC_MARKET.id === "kern-ca" ? { images: [socialImage] } : {}) },
    twitter: { card: "summary_large_image", title, description, ...(PUBLIC_MARKET.id === "kern-ca" ? { images: [socialImage.url] } : {}) },
  };
}
