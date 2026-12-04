import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const read = (relative) => fs.readFileSync(path.join(root, relative), "utf8");

test("testimonial publishing remains owner/admin managed and RLS restricted", () => {
  const route = read("app/api/admin/site-content/route.js");
  const migration = read("supabase/migrations/20261112_smkh_public_content.sql");
  assert.match(route, /isSameOriginRequest/);
  assert.match(route, /\["owner", "admin"\]\.includes\(context\.role\)/);
  assert.match(route, /\["draft", "published"\]\.includes\(status\)/);
  assert.match(route, /revalidatePath\("\/testimonials"\)/);
  assert.match(migration, /alter table public\.smkh_testimonials enable row level security/i);
  assert.match(migration, /published testimonials are public[\s\S]*?status = 'published'/i);
  for (const operation of ["read", "create", "update", "delete"]) {
    assert.match(migration, new RegExp(`SMKH admins ${operation} .*testimonials`, "i"));
  }
});

test("public testimonial page is indexable, canonical, internally linked, and sitemap-listed", () => {
  const page = read("app/testimonials/page.js");
  const sitemap = read("app/sitemap.js");
  const homepage = read("app/page.js");
  const about = read("app/about/page.js");
  const footer = read("components/Footer.js");
  assert.match(page, /path = "\/testimonials"/);
  assert.match(page, /buildPageMetadata\(\{ title, description, path \}\)/);
  assert.match(page, /getPublishedTestimonials/);
  assert.match(page, /"@type": "WebPage"/);
  assert.match(page, /"@type": "BreadcrumbList"/);
  assert.doesNotMatch(page, /"@type": "(?:Review|AggregateRating)"/);
  assert.match(sitemap, /dated\("\/testimonials", 0\.65, "2026-12-04"\)/);
  for (const source of [homepage, about, footer]) assert.match(source, /\/testimonials/);
});

test("homepage previews only published testimonials and links to the full page", () => {
  const content = read("lib/site-content.js");
  const homepage = read("app/page.js");
  const admin = read("components/AdminSiteContent.js");
  assert.match(content, /\.eq\("status", "published"\)/);
  assert.match(content, /\.limit\(3\)/);
  assert.match(homepage, /View all homeowner experiences/);
  assert.match(admin, /public testimonials page/);
  assert.match(admin, /Publish only genuine feedback that you are authorized to share/);
});
