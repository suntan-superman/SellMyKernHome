export const ADMIN_COOKIE_NAME = "smkh_admin_access";
export const leadStatuses = ["new", "contacted", "qualified", "appointment", "offer_made", "under_contract", "closed", "lost"];
export const TEST_LEAD_PREFIX = "[[SMKH_SYSTEM_TEST]]\n";

export function isTestLeadNotes(notes) { return String(notes || "").startsWith(TEST_LEAD_PREFIX); }
export function visibleLeadNotes(notes) { return isTestLeadNotes(notes) ? String(notes).slice(TEST_LEAD_PREFIX.length) : String(notes || ""); }
export function withTestLeadFlag(notes, isTest) { return `${isTest ? TEST_LEAD_PREFIX : ""}${visibleLeadNotes(notes)}`; }

export function statusLabel(status) {
  return String(status || "").replaceAll("_", " ").replace(/\b\w/g, (character) => character.toUpperCase());
}
