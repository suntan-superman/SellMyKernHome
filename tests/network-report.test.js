import test from "node:test";
import assert from "node:assert/strict";
import { aggregateNetworkReport } from "../lib/network-report.js";
import { isTestLeadNotes, visibleLeadNotes, withTestLeadFlag } from "../lib/admin-shared.js";

test("test designation is explicit, reversible, and does not expose the marker in notes", () => {
  assert.equal(isTestLeadNotes("Celebrity name"), false);
  const tagged = withTestLeadFlag("Owner-approved system inquiry", true);
  assert.equal(isTestLeadNotes(tagged), true);
  assert.equal(visibleLeadNotes(tagged), "Owner-approved system inquiry");
  assert.equal(withTestLeadFlag(tagged, false), "Owner-approved system inquiry");
});

test("network report separates test traffic, markets, dates, and notification outcomes", () => {
  const leads = [
    { id: "a", market_id: "kern-ca", status: "new", internal_notes: "", created_at: "2026-12-05T07:30:00Z", follow_up_at: "2026-12-04T12:00:00Z" },
    { id: "b", market_id: "polk-fl", status: "contacted", internal_notes: withTestLeadFlag("Test", true), created_at: "2026-12-05T17:00:00Z", follow_up_at: null },
    { id: "c", market_id: "hidalgo-tx", status: "qualified", internal_notes: "", created_at: "2026-12-05T19:00:00Z", follow_up_at: "2026-12-08T12:00:00Z" },
  ];
  const notifications = [
    { lead_id: "a", status: "sent" },
    { lead_id: "b", status: "failed" },
    { lead_id: "c", status: "failed" },
  ];
  const report = aggregateNetworkReport(leads, notifications, new Date("2026-12-06T00:00:00Z"));
  assert.equal(report.total.totalInquiries, 3);
  assert.equal(report.total.nonTestInquiries, 2);
  assert.equal(report.total.testInquiries, 1);
  assert.equal(report.total.newInquiries, 1);
  assert.deepEqual(report.total.notifications, { sent: 1, failed: 1 });
  assert.deepEqual(report.total.followUp, { overdue: 1, upcoming: 1, none: 0 });
  assert.equal(report.markets["polk-fl"].nonTestInquiries, 0);
  assert.equal(report.dates.find((row) => row.marketId === "kern-ca").date, "2026-12-04");
  assert.equal(JSON.stringify(report).includes("Owner-approved"), false);
});
