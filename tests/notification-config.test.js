import test from "node:test";
import assert from "node:assert/strict";
import { NOTIFICATION_RECIPIENT, isNotificationConfigReady } from "../lib/notification-config.js";

test("production notification configuration accepts only the approved sender and internal owner", () => {
  const approved = { EMAIL_FROM: `${"Workside Real Estate Network"} <${"leads@notify.worksidesoftware.com"}>`, LEAD_NOTIFICATION_EMAIL: NOTIFICATION_RECIPIENT, RESEND_API_KEY: "re_testkey123" };
  assert.equal(isNotificationConfigReady(approved), true);
  assert.equal(isNotificationConfigReady({ ...approved, EMAIL_FROM: "Other <leads@notify.worksidesoftware.com>" }), false);
  assert.equal(isNotificationConfigReady({ ...approved, LEAD_NOTIFICATION_EMAIL: "external@example.com" }), false);
  assert.equal(isNotificationConfigReady({ ...approved, LEAD_NOTIFICATION_EMAIL: `${NOTIFICATION_RECIPIENT};external@example.com` }), false);
  assert.equal(isNotificationConfigReady({ ...approved, RESEND_API_KEY: "" }), false);
});
