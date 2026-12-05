import "server-only";
import { getPartnerDeliveryConfiguration } from "./partner-config";
import { getDeploymentMarket } from "./markets";

export function getSellerFormConfiguration() {
  const partner = getPartnerDeliveryConfiguration();
  const expansion = getDeploymentMarket().id !== "kern-ca";
  return {
    turnstileSiteKey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || "",
    recipientAudience: expansion ? "authorized Workside administrators" : "authorized Sell My Kern Home administrators",
    recipientTeam: expansion ? "authorized Workside administrators" : "authorized Sell My Kern Home administrators",
    sharingAvailable: expansion ? false : partner.sharingAvailable,
    approvedSharingRecipients: expansion ? [] : partner.approvedRecipients,
  };
}
