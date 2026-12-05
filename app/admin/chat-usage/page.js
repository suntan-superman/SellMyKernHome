import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { requireAdmin } from "@/lib/admin-session";
import { getSmkhChatUsage } from "@/lib/smkh-chat-server";

export const dynamic = "force-dynamic";
export const metadata = { title: "AI Chat Usage | Sell My Kern Home Admin", robots: { index: false, follow: false, noarchive: true } };

const integer = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 4, maximumFractionDigits: 4 });
const markets = [
  ["all", "All real estate markets"],
  ["kern-ca", "Kern County"],
  ["polk-fl", "Polk County"],
  ["hidalgo-tx", "Hidalgo County"],
  ["baton-rouge-la", "Baton Rouge"],
];

export default async function ChatUsagePage({ searchParams }) {
  const context = await requireAdmin(["owner", "admin"]);
  const requested = (await searchParams)?.marketId;
  const marketId = markets.some(([id]) => id === requested) ? requested : "all";
  const report = await getSmkhChatUsage(28, marketId);
  return <main id="main-content" className="admin-shell">
    <div className="admin-back-row"><Link className="text-link" href="/admin"><ArrowLeft size={17}/> Admin overview</Link><span><ShieldCheck size={16}/> {context.displayName} · {context.role}</span></div>
    <section className="admin-header"><div><p className="eyebrow">PRIVATE OPERATIONAL REPORT</p><h1>AI homeowner chat usage</h1><p>Aggregate topics and model costs only. Raw questions and conversations are not stored in this report.</p></div></section>
    <nav aria-label="Chat usage market" className="admin-chat-market-filter">{markets.map(([id, label]) => <Link key={id} href={`/admin/chat-usage?marketId=${id}`} aria-current={id === marketId ? "page" : undefined}>{label}</Link>)}</nav>
    {!report.available ? <section className="admin-panel"><p className="admin-empty">{report.message}</p></section> : <>
      <section className="admin-chat-metrics" aria-label="Last 28 days chat metrics">
        <article><span>Conversations</span><strong>{integer.format(report.conversationsStarted)}</strong></article>
        <article><span>User questions</span><strong>{integer.format(report.totalUserQuestions)}</strong></article>
        <article><span>Successful responses</span><strong>{integer.format(report.successfulModelResponses)}</strong></article>
        <article><span>Failed requests</span><strong>{integer.format(report.failedRequests)}</strong></article>
        <article><span>Input tokens</span><strong>{integer.format(report.inputTokens)}</strong></article>
        <article><span>Output tokens</span><strong>{integer.format(report.outputTokens)}</strong></article>
        <article><span>Today&apos;s estimated spend</span><strong>{money.format(report.estimatedDailySpendUsd)}</strong></article>
        <article><span>Month-to-date estimate</span><strong>{money.format(report.estimatedMonthToDateSpendUsd)}</strong></article>
        <article><span>Average per response</span><strong>{money.format(report.averageEstimatedCostPerResponseUsd)}</strong></article>
      </section>
      <div className="admin-history-grid">
        <section className="admin-panel"><div className="admin-panel-heading"><div><h2>Top question categories</h2><p>{report.startDate} through {report.endDate}</p></div></div>{report.topQuestionCategories?.length ? <ol className="admin-chat-ranking">{report.topQuestionCategories.map((item) => <li key={item.topic}><span>{item.topic}</span><strong>{integer.format(item.count)}</strong></li>)}</ol> : <p className="admin-empty">No topic data yet.</p>}</section>
        <section className="admin-panel"><div className="admin-panel-heading"><div><h2>Opened resources</h2><p>Chat-provided link clicks</p></div></div>{report.mostOpenedResources?.length ? <ol className="admin-chat-ranking">{report.mostOpenedResources.map((item) => <li key={item.resourceId}><span>{item.resourceId.replaceAll("_", " ")}</span><strong>{integer.format(item.clicks)}</strong></li>)}</ol> : <p className="admin-empty">No resource clicks yet.</p>}</section>
      </div>
      <section className="admin-panel admin-chat-config"><h2>Operating limits</h2><dl className="admin-definition-list"><div><dt>Model</dt><dd>{report.config.model}</dd></div><div><dt>Pricing version</dt><dd>{report.config.pricing.version}</dd></div><div><dt>Questions per session</dt><dd>{report.config.sessionQuestionLimit}</dd></div><div><dt>Per-IP window limit</dt><dd>{report.config.ipQuestionLimit}</dd></div><div><dt>Daily budget</dt><dd>{money.format(report.config.dailyBudgetUsd)}</dd></div><div><dt>Monthly budget</dt><dd>{money.format(report.config.monthlyBudgetUsd)}</dd></div></dl></section>
    </>}
  </main>;
}
