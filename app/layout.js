import { Cormorant_Garamond, Manrope } from "next/font/google";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Analytics from "@/components/Analytics";
import HomeownerChat from "@/components/HomeownerChat";
import { PUBLIC_MARKET, SITE_DESCRIPTION, SITE_NAME, SITE_URL, isIndexingEnabled } from "@/lib/site";
import { getMarketRuntimeConfig } from "@/lib/markets";
import { expansionContent } from "@/content/expansion-markets";
import "./globals.css";

const display = Cormorant_Garamond({ subsets: ["latin"], variable: "--font-display", weight: ["500", "600", "700"], display: "swap" });
const sans = Manrope({ subsets: ["latin"], variable: "--font-sans", weight: ["400", "500", "600", "700"], display: "swap" });

const indexable = isIndexingEnabled();
const marketContent = expansionContent[PUBLIC_MARKET.id];
const siteDescription = marketContent?.seoDescription || SITE_DESCRIPTION;

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: PUBLIC_MARKET.id === "kern-ca" ? "Sell Your House in Bakersfield & Kern County | Sell My Kern Home" : `${marketContent.seoTitle} | ${SITE_NAME}`, template: `%s | ${SITE_NAME}` },
  description: siteDescription,
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } : undefined,
  alternates: { canonical: "/" },
  robots: indexable ? { index: true, follow: true } : { index: false, follow: true },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: SITE_NAME,
    url: SITE_URL,
    title: PUBLIC_MARKET.id === "kern-ca" ? "Selling a Home in Bakersfield or Kern County?" : `Selling a Home in ${PUBLIC_MARKET.area}?`,
    description: PUBLIC_MARKET.id === "kern-ca" ? "Tell us about your property and what you hope to accomplish. We’ll review the details and contact you to discuss possible next steps." : siteDescription,
    ...(PUBLIC_MARKET.id === "kern-ca" ? { images: [{ url: "/images/craftsman-home-exterior-v2.webp", width: 1536, height: 1024, alt: "Blue-gray Craftsman-style home with a welcoming lit porch and landscaped front walk" }] } : {}),
  },
  twitter: { card: "summary_large_image", title: PUBLIC_MARKET.id === "kern-ca" ? "Selling a Home in Bakersfield or Kern County?" : `Selling a Home in ${PUBLIC_MARKET.area}?`, description: siteDescription, ...(PUBLIC_MARKET.id === "kern-ca" ? { images: ["/images/craftsman-home-exterior-v2.webp"] } : {}) },
};

export default function RootLayout({ children }) {
  const gaId = getMarketRuntimeConfig().ga4MeasurementId;
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`} data-scroll-behavior="smooth">
      <body>
        <a className="skip-link" href="#main-content">Skip to content</a>
        <Header inquiryEnabled={getMarketRuntimeConfig().features.inquiry} />
        {children}
        <Footer />
        {(PUBLIC_MARKET.id === "kern-ca" || process.env.SMKH_CHAT_ENABLED === "true") && <HomeownerChat />}
        <Analytics measurementId={gaId} />
      </body>
    </html>
  );
}

