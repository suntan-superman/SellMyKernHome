export const NOTIFICATION_RECIPIENT = "sroy@worksidesoftware.com";

export function isApprovedNotificationSender(value) {
  const parsed = /^([^<>\r\n]+)<([^<>\r\n]+)>$/.exec(String(value || "").trim());
  return parsed?.[1].trim() === "Workside Real Estate Network" &&
    parsed?.[2].trim().toLowerCase() === "leads@notify.worksidesoftware.com";
}

export function isNotificationConfigReady(environment) {
  return isApprovedNotificationSender(environment.EMAIL_FROM) &&
    environment.LEAD_NOTIFICATION_EMAIL?.trim().toLowerCase() === NOTIFICATION_RECIPIENT &&
    /^re_[A-Za-z0-9_]+$/.test(environment.RESEND_API_KEY?.trim() || "");
}
