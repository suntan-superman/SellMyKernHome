import "server-only";
import { createPublicAuthClient } from "./supabase";
import { homepageImagesFromSetting } from "./homepage-images";

export async function getPublicSiteContent(marketId = "kern-ca") {
  const client = createPublicAuthClient();
  const fallback = homepageImagesFromSetting()[marketId];
  if (!client) return { homepageImage: fallback, testimonials: [] };
  try {
    const [{ data: setting }, { data: testimonials }] = await Promise.all([
      client.from("smkh_site_settings").select("value").eq("key", "homepage_image").maybeSingle(),
      marketId === "kern-ca" ? client.from("smkh_testimonials").select("id,quote,attribution,testimonial_date,sort_order").eq("status", "published").order("sort_order", { ascending: true }).order("created_at", { ascending: false }).limit(3) : Promise.resolve({ data: [] }),
    ]);
    return { homepageImage: homepageImagesFromSetting(setting?.value)[marketId] || fallback, testimonials: testimonials || [] };
  } catch { return { homepageImage: fallback, testimonials: [] }; }
}

export async function getPublishedTestimonials({ limit = 100 } = {}) {
  const client = createPublicAuthClient();
  if (!client) return [];
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 100));
  try {
    const { data, error } = await client.from("smkh_testimonials")
      .select("id,quote,attribution,testimonial_date,sort_order")
      .eq("status", "published")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false })
      .limit(safeLimit);
    return error ? [] : data || [];
  } catch { return []; }
}
