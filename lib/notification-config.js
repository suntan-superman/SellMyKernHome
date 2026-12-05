export const NOTIFICATION_SENDER = "Workside Real Estate Network <leads@notify.worksidesoftware.com>";
export const NOTIFICATION_RECIPIENT = "sroy@worksidesoftware.com";

export function isNotificationConfigReady(environment) {
  return environment.EMAIL_FROM?.trim() === NOTIFICATION_SENDER &&
    environment.LEAD_NOTIFICATION_EMAIL?.trim().toLowerCase() === NOTIFICATION_RECIPIENT &&
    /^re_[A-Za-z0-9_]+$/.test(environment.RESEND_API_KEY?.trim() || "");
}
