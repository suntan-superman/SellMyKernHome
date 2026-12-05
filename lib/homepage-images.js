import { MARKETS } from "./markets.js";

export const DEFAULT_HOMEPAGE_IMAGES = Object.freeze({
  "kern-ca": "/images/craftsman-home-exterior-v2.webp",
  "polk-fl": "/images/modern-home-exterior.jpg",
  "hidalgo-tx": "/images/modern-home-exterior.jpg",
  "baton-rouge-la": "/images/modern-home-exterior.jpg",
});

export function homepageImageOverrides(value) {
  if (typeof value !== "string" || !value) return {};
  // The original setting was a single Kern URL. Preserve it on the first edit.
  if (!value.startsWith("{")) return { "kern-ca": value };
  try {
    const parsed = JSON.parse(value);
    if (parsed?.version !== 1 || !parsed.images || typeof parsed.images !== "object" || Array.isArray(parsed.images)) return {};
    return Object.fromEntries(Object.entries(parsed.images).filter(([marketId, url]) => MARKET_IDS.has(marketId) && typeof url === "string" && url.length <= 1000));
  } catch { return {}; }
}

const MARKET_IDS = new Set(Object.keys(MARKETS));

export function homepageImagesFromSetting(value) {
  return { ...DEFAULT_HOMEPAGE_IMAGES, ...homepageImageOverrides(value) };
}

export function withHomepageImage(value, marketId, imageUrl) {
  if (!MARKET_IDS.has(marketId)) throw new Error("Unknown homepage image market.");
  const next = JSON.stringify({ version: 1, images: { ...homepageImageOverrides(value), [marketId]: imageUrl } });
  if (next.length > 2000) throw new Error("Homepage image settings are full.");
  return next;
}

export function isApprovedHomepageImageUrl(imageUrl, marketId, supabaseUrl) {
  if (!MARKET_IDS.has(marketId) || !supabaseUrl) return false;
  try {
    const image = new URL(imageUrl);
    const project = new URL(supabaseUrl);
    const filename = `[a-f0-9-]+\\.(?:jpg|png|webp)`;
    const marketPath = new RegExp(`^/storage/v1/object/public/smkh-site-content/homepage/${marketId}/${filename}$`, "i");
    const legacyKernPath = /^\/storage\/v1\/object\/public\/smkh-site-content\/homepage\/hero\.(?:jpg|png|webp)$/i;
    return image.protocol === "https:" && image.origin === project.origin && !image.hash && (marketPath.test(image.pathname) || (marketId === "kern-ca" && legacyKernPath.test(image.pathname)));
  } catch { return false; }
}
