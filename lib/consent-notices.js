// These notices are immutable consent evidence. Create a new version and hash
// instead of editing an existing notice after it has accepted submissions.
export const PRIVACY_NOTICE_VERSION = "smkh-privacy-notice-2026-11-10-v1";
export const PRIVACY_NOTICE_TEXT = "I acknowledge the Privacy Policy and understand that Workside Software will use the information I submit to provide and document this first-party property inquiry, protect the service, and honor my privacy choices. SellMyKernHome.com is a technology and lead-generation service, not a broker or property buyer. This acknowledgement alone does not authorize external sharing or automated marketing. See the Privacy Policy.";
export const PRIVACY_NOTICE_SHA256 = "7a03b9e56bb6fbe9d736234d016121b03176ce4156d5f740285ccdfe4f06a104";

// Expansion notices are separate, immutable first-party consent evidence.
// No external sharing or automated-marketing choice is offered on these sites.
const EXPANSION_PRIVACY_NOTICES = Object.freeze({
  "polk-fl": { version: "workside-polk-fl-inquiry-2026-12-04-v1", domain: "sellmypolkcountyhome.com", sha256: "a20f4ebc0e1bd6f8a3401f6c5dc1f378798a112afdcbc05d2c014642c4b51ad0" },
  "hidalgo-tx": { version: "workside-hidalgo-tx-inquiry-2026-12-04-v1", domain: "sellmyhidalgohome.com", sha256: "0696db38784a6728b8c420c5639136db36f318ab02d2c4d0ae38a3ea38a75556" },
  "baton-rouge-la": { version: "workside-baton-rouge-la-inquiry-2026-12-04-v1", domain: "sellmybatonrougehome.com", sha256: "e85667c4ca0b4d8afa80bd18360e393eaf7866e743e216a5849856349a9987ac" },
});

export function getPrivacyNotice(marketId = "kern-ca") {
  if (marketId === "kern-ca") return { version: PRIVACY_NOTICE_VERSION, text: PRIVACY_NOTICE_TEXT, sha256: PRIVACY_NOTICE_SHA256 };
  const notice = EXPANSION_PRIVACY_NOTICES[marketId];
  if (!notice) throw new Error("Unknown privacy notice market.");
  return {
    version: notice.version,
    text: `I acknowledge the Privacy Policy and understand that Workside Software will use the information I submit to provide and document my first-party property inquiry on ${notice.domain}, protect the service, and honor my privacy choices. Workside is not a real estate broker or property buyer. This acknowledgement does not authorize external sharing or automated marketing. See the Privacy Policy.`,
    sha256: notice.sha256,
  };
}

export const SHARING_NOTICE_VERSION = "smkh-external-sharing-consent-2026-11-10-v1";
export const SHARING_NOTICE_TEXT = "Optional: I authorize Workside Software to share the contact and property information I submit only with the approved independent wholesalers or investors specifically identified beside this choice. I understand an approved recipient may pay Workside Software a flat fee per contact whether or not I speak with them, sign a contract, or sell; Workside does not receive any part of my sale price. This choice does not authorize automated marketing and is not required to submit an inquiry.";
export const SHARING_NOTICE_SHA256 = "202b805f4e956de6e4a3155be2ca3183f263be9cc33f36dd6bba5631e9b9fb34";

export const MARKETING_NOTICE_VERSION = "smkh-automated-marketing-consent-2026-11-10-v1";
export const MARKETING_NOTICE_TEXT = "Optional: I agree that Workside Software may contact me on behalf of SellMyKernHome.com at the number I provide with marketing calls or texts, including by automated, prerecorded, or artificial-voice means. This choice does not authorize sharing my information with outside parties, is not required to submit an inquiry, and is not a condition of any purchase. Message and data rates may apply. I may withdraw this choice at any time.";
export const MARKETING_NOTICE_SHA256 = "1da598292f0f3297a00aa3d4991234eefb5e6a8d44e82b287366a39a23950b26";

export const PRIVACY_REQUEST_NOTICE_VERSION = "smkh-do-not-sell-share-request-2026-11-10-v1";
export const PRIVACY_REQUEST_NOTICE_TEXT = "I request that Workside Software suppress future sale or sharing of personal information associated with the contact information I provide. I understand Workside may need to verify my request and that this request does not automatically retrieve information previously disclosed to an independent party.";
export const PRIVACY_REQUEST_NOTICE_SHA256 = "4b7ebbc4420eed4ec12ea8101910a4cd01530f6aaed8e469bb52f53a7705e418";
