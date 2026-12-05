import "server-only";
import { withHomepageImage } from "./homepage-images";

export async function saveHomepageImage(client, { marketId, imageUrl, actorId }) {
  const { data: current, error: readError } = await client.from("smkh_site_settings")
    .select("value").eq("key", "homepage_image").maybeSingle();
  if (readError) return { ok: false, conflict: false };

  let value;
  try { value = withHomepageImage(current?.value, marketId, imageUrl); }
  catch { return { ok: false, conflict: false }; }

  const setting = { key: "homepage_image", value, updated_by: actorId, updated_at: new Date().toISOString() };
  if (!current) {
    const { error } = await client.from("smkh_site_settings").insert(setting);
    return error ? { ok: false, conflict: error.code === "23505" } : { ok: true };
  }

  // Avoid losing another market's image when two admins publish at once.
  const { data, error } = await client.from("smkh_site_settings").update(setting)
    .eq("key", "homepage_image").eq("value", current.value).select("key").maybeSingle();
  return error ? { ok: false, conflict: false } : data ? { ok: true } : { ok: false, conflict: true };
}
