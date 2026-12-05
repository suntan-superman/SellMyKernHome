import Link from "next/link";
import { CalendarClock, ChevronRight, LogOut, ShieldCheck } from "lucide-react";
import { getNetworkReport, listAdminLeads } from "@/lib/admin-data";
import { requireAdmin } from "@/lib/admin-session";
import { leadStatuses, statusLabel } from "@/lib/admin-shared";
import { MARKETS } from "@/lib/markets";

export const dynamic = "force-dynamic";
export const metadata = { title: "Lead Admin", robots: { index: false, follow: false, noarchive: true } };

function formatDate(value) {
  return value ? new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Los_Angeles" }).format(new Date(value)) : "Not scheduled";
}

export default async function AdminPage({ searchParams }) {
  const context = await requireAdmin();
  const query = await searchParams;
  const [{ leads, status, market }, report] = await Promise.all([listAdminLeads(context, query?.status, query?.market), getNetworkReport(context.client)]);
  const filterHref = (nextStatus, nextMarket) => {
    const params = new URLSearchParams();
    if (nextStatus) params.set("status", nextStatus);
    if (nextMarket) params.set("market", nextMarket);
    return `/admin${params.size ? `?${params}` : ""}`;
  };
  return <main id="main-content" className="admin-shell">
    <section className="admin-header"><div><p className="eyebrow">SELL MY KERN HOME ADMIN</p><h1>Seller leads</h1><p><ShieldCheck size={17} /> Signed in as {context.displayName} · {statusLabel(context.role)}</p></div><form method="post" action="/api/admin/logout"><button className="button button-secondary" type="submit"><LogOut size={17} /> Sign out</button></form></section>
    <nav className="admin-filters" aria-label="Lead status filters">
      <Link className={!status ? "active" : ""} href={filterHref("", market)}>All</Link>
      {leadStatuses.map((item) => <Link className={status === item ? "active" : ""} href={filterHref(item, market)} key={item}>{statusLabel(item)}</Link>)}
    </nav>
    <nav className="admin-filters" aria-label="Lead market filters">
      <Link className={!market ? "active" : ""} href={filterHref(status, "")}>All markets</Link>
      {Object.values(MARKETS).map((item) => <Link className={market === item.id ? "active" : ""} href={filterHref(status, item.id)} key={item.id}>{item.brand}</Link>)}
    </nav>
    <section className="admin-chat-metrics" aria-label="Network lead counts">
      <article><span>All markets · records</span><strong>{report.total.totalInquiries}</strong></article>
      <article><span>Commercial inquiries</span><strong>{report.total.nonTestInquiries}</strong></article>
      <article><span>System tests</span><strong>{report.total.testInquiries}</strong></article>
      <article><span>New · non-test</span><strong>{report.total.newInquiries}</strong></article>
      <article><span>Follow-up overdue</span><strong>{report.total.followUp.overdue}</strong></article>
      {Object.values(MARKETS).map((item) => <article key={item.id}><span>{item.area} · non-test</span><strong>{report.markets[item.id].nonTestInquiries}</strong></article>)}
    </section>
    <section className="admin-panel">
      <div className="admin-panel-heading"><div><h2>{status ? statusLabel(status) : "All leads"}</h2><p>{leads.length} record{leads.length === 1 ? "" : "s"}</p></div><div className="admin-heading-links"><Link className="text-link" href="/admin/chat-usage">AI chat usage</Link><Link className="text-link" href="/admin/content">Site content</Link><Link className="text-link" href="/admin/privacy-requests">Privacy requests</Link><Link className="text-link" href="/admin/property-intelligence">PI demonstration</Link></div></div>
      {leads.length ? <div className="admin-lead-list">{leads.map((lead) => <Link href={`/admin/leads/${lead.id}`} className="admin-lead-row" key={lead.id}>
        <div><strong>{lead.first_name} {lead.last_name}</strong><span>{lead.property_address}, {lead.property_city} {lead.property_zip}</span><small>{lead.reference} · {MARKETS[lead.market_id]?.brand || "Unknown market"}</small></div>
        <div className="admin-lead-meta"><span className={`status-pill status-${lead.status}`}>{statusLabel(lead.status)}</span>{lead.is_test && <span>System test</span>}<span><CalendarClock size={15} /> {formatDate(lead.follow_up_at)}</span><span>Email: {statusLabel(lead.notification_status)}</span>{lead.archived_at ? <span>Historical archived record</span> : null}</div>
        <ChevronRight aria-hidden="true" />
      </Link>)}</div> : <p className="admin-empty">No leads match this filter.</p>}
    </section>
  </main>;
}
