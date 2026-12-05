import Link from "next/link";
import PageHero from "./PageHero";

export function MarketPrivacy({ market }) {
  return <main id="main-content"><PageHero eyebrow="PRIVACY" title="Privacy Policy" intro={`How Workside Software handles information submitted through ${market.domain}. Last updated December 5, 2026.`} breadcrumbs={[{ label: "Privacy Policy" }]} /><section className="prose-section"><div className="prose-narrow">
    <h2>Who operates this service</h2><p>Workside Software operates {market.brand} as a homeowner information and inquiry service. It is not a real estate broker or property buyer and does not represent buyers or sellers.</p>
    <h2>What we collect</h2><p>If you submit an inquiry, we collect the name, contact method, contact details, property address and details, comments, consent acknowledgement, submission time, and basic referral or campaign information you provide. Anti-spam tokens and limited technical information help us prevent abuse and duplicate submissions. Do not send financial account details, identification, access codes, or sensitive documents.</p>
    <h2>How we use and protect it</h2><p>Authorized Workside administrators use inquiry information to review and respond to your request, keep follow-up and audit records, honor privacy choices, and protect the service. Netlify hosts the site, Supabase stores inquiry records and authenticates administrators, and Cloudflare Turnstile checks submissions for abuse. Administrative email notifications, when enabled, go only to the approved Workside recipient through Resend. External lead sharing and automated marketing are disabled on this site.</p>
    <h2>Retention and your choices</h2><p>Records are retained while reasonably needed to handle the inquiry, security, audit, and applicable legal obligations; no fixed deletion period is promised. You may request access, correction, deletion, or a contact preference review, subject to applicable law and identity verification, by emailing <a href="mailto:sroy@worksidesoftware.com?subject=Privacy%20request">sroy@worksidesoftware.com</a>. Please do not email sensitive identification documents. You may also stop requested follow-up by replying “Do not contact.”</p>
    <h2>Analytics</h2><p>With your permission, we use Google Analytics to understand visits and interactions on this website. You can decline or withdraw permission using Privacy choices. Inquiry content is not intentionally sent to analytics.</p>
    <p><Link href="/contact">Return to the property inquiry</Link>.</p>
  </div></section></main>;
}

export function MarketTerms({ market }) {
  return <main id="main-content"><PageHero eyebrow="WEBSITE TERMS" title="Website Terms" intro={`Terms for the ${market.brand} informational website and property inquiry. Last updated December 4, 2026.`} breadcrumbs={[{ label: "Terms" }]} /><section className="prose-section"><div className="prose-narrow">
    <h2>Information and inquiry only</h2><p>Workside Software provides general homeowner information and a way to request contact. This site does not provide brokerage, legal, tax, financing, appraisal, or other professional advice.</p>
    <h2>Workside&apos;s role</h2><p>Workside Software is not a property buyer, real estate broker, agent, representative, negotiator, or contracting party. It does not guarantee an offer, buyer match, sale price, closing date, or transaction outcome.</p>
    <h2>No agreement by submission</h2><p>Submitting an inquiry does not create an agency, brokerage, purchase, fiduciary, representation, or other contractual relationship and does not obligate you to sell. Review any future written terms with qualified independent professionals before signing.</p>
    <h2>Responsible use</h2><p>Provide only information you are authorized to share. Do not submit sensitive financial or identity records or misuse the site. Automated abuse may be blocked or rate-limited.</p>
    <p>See the <Link href="/privacy-policy">Privacy Policy</Link> for how inquiry information is handled.</p>
  </div></section></main>;
}
