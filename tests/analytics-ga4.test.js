import test from "node:test";
import assert from "node:assert/strict";
import { track } from "../lib/analytics.js";

test("consented events wait for GA initialization and discard sensitive parameters", () => {
  const calls = [];
  global.window = {
    location: { pathname: "/tools/home-sale-net-proceeds-calculator" },
    localStorage: { getItem: () => "granted" },
    gtag: (...args) => calls.push(args),
  };
  try {
    track("calculator_interaction", { location: "net_proceeds_calculator", mortgage: 250000, address: "private address" });
    assert.equal(calls.length, 0);
    assert.deepEqual(global.window.__smkhPendingAnalyticsEvents, [["calculator_interaction", { location: "net_proceeds_calculator" }]]);
    global.window.__smkhGaInitialized = true;
    track("calculator_view", { location: "net_proceeds_calculator" });
    assert.deepEqual(calls, [["event", "calculator_view", { location: "net_proceeds_calculator" }]]);
    global.window.location.pathname = "/admin";
    track("calculator_view", { location: "admin" });
    assert.equal(calls.length, 1);
  } finally {
    delete global.window;
  }
});
