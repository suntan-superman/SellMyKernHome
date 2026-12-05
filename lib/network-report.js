import { leadStatuses, isTestLeadNotes } from "./admin-shared.js";
import { MARKETS } from "./markets.js";

function dateInPacific(value) {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/Los_Angeles", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date(value));
  const byType = Object.fromEntries(parts.map(({ type, value: part }) => [type, part]));
  return `${byType.year}-${byType.month}-${byType.day}`;
}

function emptyCounts() {
  return { totalInquiries: 0, nonTestInquiries: 0, testInquiries: 0, newInquiries: 0,
    followUp: { overdue: 0, upcoming: 0, none: 0 },
    statuses: Object.fromEntries(leadStatuses.map((status) => [status, 0])),
    notifications: { sent: 0, failed: 0 } };
}

export function aggregateNetworkReport(leads, notifications, now = new Date()) {
  const total = emptyCounts();
  const markets = Object.fromEntries(Object.keys(MARKETS).map((id) => [id, emptyCounts()]));
  const dates = {};
  const leadIndex = new Map();
  for (const lead of leads) {
    if (!markets[lead.market_id]) continue;
    const day = dateInPacific(lead.created_at);
    const dateKey = `${lead.market_id}:${day}`;
    const buckets = [total, markets[lead.market_id], dates[dateKey] ||= { marketId: lead.market_id, date: day, ...emptyCounts() }];
    const isTest = isTestLeadNotes(lead.internal_notes);
    leadIndex.set(lead.id, { marketId: lead.market_id, dateKey, isTest });
    for (const bucket of buckets) {
      bucket.totalInquiries += 1;
      if (isTest) { bucket.testInquiries += 1; continue; }
      bucket.nonTestInquiries += 1;
      if (lead.status === "new") bucket.newInquiries += 1;
      if (leadStatuses.includes(lead.status)) bucket.statuses[lead.status] += 1;
      const followUp = !lead.follow_up_at ? "none" : new Date(lead.follow_up_at) < now ? "overdue" : "upcoming";
      bucket.followUp[followUp] += 1;
    }
  }
  for (const notification of notifications) {
    const lead = leadIndex.get(notification.lead_id);
    if (!lead || lead.isTest) continue;
    const result = notification.status === "sent" ? "sent" : ["failed", "not_configured"].includes(notification.status) ? "failed" : null;
    if (!result) continue;
    for (const bucket of [total, markets[lead.marketId], dates[lead.dateKey]]) bucket.notifications[result] += 1;
  }
  return { generatedAt: now.toISOString(), total, markets, dates: Object.values(dates).sort((a, b) => a.date.localeCompare(b.date) || a.marketId.localeCompare(b.marketId)) };
}
