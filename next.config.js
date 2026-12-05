import path from "node:path";
import { fileURLToPath } from "node:url";
import { getDeploymentMarket } from "./lib/markets.js";

const projectRoot = path.dirname(fileURLToPath(import.meta.url));

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  allowedDevOrigins: ["127.0.0.1"],
  turbopack: { root: projectRoot },
  images: {
    // The admin-configurable homepage hero image is stored in Supabase Storage.
    // Allow Next.js to optimize it (resize/WebP/AVIF) instead of serving it unoptimized.
    remotePatterns: [{ protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" }],
  },
  async headers() {
    const privateIndexingHeaders = [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }];
    return [
      { source: "/admin/:path*", headers: privateIndexingHeaders },
      { source: "/api/:path*", headers: privateIndexingHeaders },
      { source: "/thank-you", headers: privateIndexingHeaders },
      { source: "/es/guias/vender-casa-condado-hidalgo", headers: [{ key: "Content-Language", value: "es-US" }] },
      { source: "/(.*)", headers: securityHeaders },
    ];
  },
  async redirects() {
    if (getDeploymentMarket().id !== "kern-ca") return [];
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "sellmykernhome.netlify.app" }],
        destination: "https://sellmykernhome.com/:path*",
        permanent: true,
      },
      { source: "/selling-situations/inherited-property", destination: "/sell-inherited-house-bakersfield", permanent: true },
      { source: "/selling-situations/house-needs-repairs", destination: "/sell-house-needs-repairs-bakersfield", permanent: true },
      { source: "/selling-situations/rental-property", destination: "/sell-rental-property-bakersfield", permanent: true },
    ];
  },
};

export default nextConfig;
