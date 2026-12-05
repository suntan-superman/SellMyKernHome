import Link from "next/link";
import { ArrowRight } from "lucide-react";
import PhoneLink from "./PhoneLink";
import { BUSINESS_PHONE_DISPLAY, BUSINESS_PHONE_SERVICE_LABEL, PUBLIC_MARKET } from "@/lib/site";

export default function CTA({ title = "Ready to talk through your property?", body = "Share a few details. We’ll review them and follow up to discuss what may make sense for your situation." }) {
  return <section className="cta-section"><div><p className="eyebrow">A SIMPLE FIRST STEP</p><h2>{title}</h2><p>{body}</p></div><div className="cta-actions"><Link className="button button-light" href={PUBLIC_MARKET.id === "kern-ca" ? "/#property-form" : "/contact"} data-analytics-event="primary_cta_click" data-analytics-location="section_cta">Discuss My Property <ArrowRight size={18} /></Link>{PUBLIC_MARKET.id === "kern-ca" && <><PhoneLink className="cta-phone" location="section_cta" label={`Call Sell My Kern Home at ${BUSINESS_PHONE_DISPLAY}`}>Call 24/7: {BUSINESS_PHONE_DISPLAY}</PhoneLink><small>{BUSINESS_PHONE_SERVICE_LABEL}</small></>}</div></section>;
}

