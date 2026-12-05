import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { PUBLIC_MARKET } from "@/lib/site";

export const metadata = { title: "Inquiry Received", robots: { index: false, follow: false } };
export default function ThankYouPage() { return <main id="main-content"><section className="page-hero"><div className="content-shell prose-narrow"><CheckCircle2 size={48} color="#145d49" /><p className="eyebrow">INQUIRY RECEIVED</p><h1>Thank you for sharing your property details.</h1><p className="page-intro">{PUBLIC_MARKET.id === "kern-ca" ? "The Sell My Kern Home team can now review what you sent and use your preferred method to contact you." : `Authorized Workside administrators can now review your ${PUBLIC_MARKET.area} inquiry and use your preferred method to contact you.`} No obligation or agreement was created by this submission.</p><p>Please do not send sensitive financial, access, or legal information in a follow-up message.</p><Link className="button" href="/">Return home</Link></div></section></main>; }

