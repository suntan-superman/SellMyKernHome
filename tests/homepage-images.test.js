import test from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_HOMEPAGE_IMAGES, homepageImagesFromSetting, isApprovedHomepageImageUrl, withHomepageImage } from "../lib/homepage-images.js";

const project = "https://jsrvdryddojhkmjzotef.supabase.co";
const image = (marketId) => `${project}/storage/v1/object/public/smkh-site-content/homepage/${marketId}/123e4567-e89b-42d3-a456-426614174000.webp`;

test("legacy Kern image survives independent expansion updates", () => {
  const existingKern = `${project}/storage/v1/object/public/smkh-site-content/homepage/hero.webp?v=1`;
  const withPolk = withHomepageImage(existingKern, "polk-fl", image("polk-fl"));
  const withHidalgo = withHomepageImage(withPolk, "hidalgo-tx", image("hidalgo-tx"));
  const images = homepageImagesFromSetting(withHidalgo);
  assert.equal(images["kern-ca"], existingKern);
  assert.equal(images["polk-fl"], image("polk-fl"));
  assert.equal(images["hidalgo-tx"], image("hidalgo-tx"));
  assert.equal(images["baton-rouge-la"], DEFAULT_HOMEPAGE_IMAGES["baton-rouge-la"]);
  assert.ok(withHidalgo.length < 2000);
});

test("homepage images are limited to the selected PI project and market", () => {
  assert.equal(isApprovedHomepageImageUrl(image("polk-fl"), "polk-fl", project), true);
  assert.equal(isApprovedHomepageImageUrl(image("polk-fl"), "hidalgo-tx", project), false);
  assert.equal(isApprovedHomepageImageUrl(image("polk-fl").replace("jsrvdryddojhkmjzotef", "wrongproject"), "polk-fl", project), false);
  assert.equal(isApprovedHomepageImageUrl("https://attacker.example/storage/v1/object/public/smkh-site-content/homepage/polk-fl/123.webp", "polk-fl", project), false);
  assert.equal(isApprovedHomepageImageUrl(`${project}/storage/v1/object/public/smkh-site-content/homepage/hero.webp`, "kern-ca", project), true);
  assert.throws(() => withHomepageImage("", "unknown", image("polk-fl")));
});
