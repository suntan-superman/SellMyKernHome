import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { isChatExcludedPath, safeChatResource, chatInitialGreeting, CHAT_STARTER_QUESTIONS, CHAT_MAX_MESSAGE_LENGTH } from "../lib/homeowner-chat.js";
import { MARKETS } from "../lib/markets.js";
import { track } from "../lib/analytics.js";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

test("homeowner assistant uses the approved anonymous greeting, starter questions, and limits", () => {
  const component = read("components/HomeownerChat.js");
  const config = read("lib/homeowner-chat.js");
  const source = `${component}\n${config}`;
  assert.equal(CHAT_MAX_MESSAGE_LENGTH, 500);
  assert.equal(CHAT_STARTER_QUESTIONS.length, 5);
  for (const question of CHAT_STARTER_QUESTIONS) assert.match(source, new RegExp(question.replace(/[?]/g, "\\?")));
  for (const market of Object.values(MARKETS)) {
    const greeting = chatInitialGreeting(market);
    assert.match(greeting, /You don't need to provide your name, address, email, or phone number/);
    assert.ok(greeting.includes(market.brand));
    assert.ok(greeting.includes(market.area));
  }
  assert.match(component, /processed by AI to generate responses/);
  assert.match(component, /Privacy Policy/);
});
test("chat stays off Admin/API routes and keeps conversations in memory only", () => {
  const component = read("components/HomeownerChat.js");
  assert.equal(isChatExcludedPath("/admin"), true);
  assert.equal(isChatExcludedPath("/admin/login"), true);
  assert.equal(isChatExcludedPath("/api/leads"), true);
  assert.equal(isChatExcludedPath("/contact"), false);
  assert.doesNotMatch(component, /localStorage|sessionStorage|indexedDB/);
  assert.match(component, /useState\(\(\) => \[greetingMessage\(\)\]\)/);
  assert.doesNotMatch(component, /api\/leads|create.*lead/i);
});

test("chat resource links are restricted to the canonical SMKH origin", () => {
  assert.deepEqual(safeChatResource({ id: "costs", label: "Costs", url: "https://sellmykernhome.com/tools/home-sale-net-proceeds-calculator" }), {
    id: "costs", label: "Costs", url: "https://sellmykernhome.com/tools/home-sale-net-proceeds-calculator",
  });
  assert.equal(safeChatResource({ id: "bad", label: "Bad", url: "https://example.com/collect" }), null);
  for (const market of Object.values(MARKETS)) {
    assert.equal(safeChatResource({ url: `https://${market.domain}/contact` }, market.domain)?.url, `https://${market.domain}/contact`);
    assert.equal(safeChatResource({ url: "https://sellmykernhome.com/contact" }, market.domain)?.url ?? null, market.id === "kern-ca" ? "https://sellmykernhome.com/contact" : null);
  }
  assert.equal(safeChatResource({ url: "javascript:alert(1)" }), null);
});

test("server proxy keeps Merxus credentials private and hashes the client address", () => {
  const route = read("app/api/homeowner-chat/route.js");
  const proxy = read("proxy.js");
  assert.match(proxy, /features\.chat\) publicPaths\.add\("\/api\/homeowner-chat"\)/);
  assert.match(route, /process\.env\.MERXUS_SMKH_CHAT_TOKEN/);
  assert.doesNotMatch(route, /NEXT_PUBLIC_MERXUS|NEXT_PUBLIC_.*CHAT_TOKEN/);
  assert.match(route, /createHmac\("sha256", config\.token\)/);
  assert.match(route, /AbortSignal\.timeout\(18000\)/);
  assert.match(route, /content-length/);
  assert.match(route, /Cache-Control.*no-store/);
});

test("chat GA4 events remain consent-gated and accept no question or response fields", () => {
  const calls = [];
  global.window = {
    __smkhGaInitialized: true,
    localStorage: { getItem: () => "granted" },
    gtag: (...args) => calls.push(args),
  };
  track("smkh_chat_question", { source: "starter_question", question: "private text", address: "private address" });
  assert.deepEqual(calls, [["event", "smkh_chat_question", { source: "starter_question" }]]);
  calls.length = 0;
  global.window.localStorage.getItem = () => "denied";
  track("smkh_chat_open", { location: "floating_widget" });
  assert.equal(calls.length, 0);
  delete global.window;
});

test("protected owner dashboard and privacy disclosure describe aggregate-only reporting", () => {
  const dashboard = read("app/admin/chat-usage/page.js");
  const server = read("lib/smkh-chat-server.js");
  const privacy = read("app/privacy-policy/page.js");
  assert.match(dashboard, /requireAdmin\(\["owner", "admin"\]\)/);
  assert.match(dashboard, /Raw questions and conversations are not stored/);
  assert.match(server, /MERXUS_SMKH_CHAT_TOKEN/);
  assert.match(privacy, /does not intentionally store raw chat questions, responses, or conversation transcripts/);
});

