export const CHAT_MAX_MESSAGE_LENGTH = 500;
export const CHAT_MAX_HISTORY_MESSAGES = 8;

export const CHAT_INITIAL_GREETING = `Hi! I'm the SellMyKernHome AI assistant. I can explain different ways to sell a home in Kern County, including selling as-is, listing with an agent, and inherited-property considerations.

You don't need to provide your name, address, email, or phone number to ask questions.`;

export const CHAT_STARTER_QUESTIONS = Object.freeze([
  "Can I sell my house as-is?",
  "What happens if I inherited a property?",
  "How do wholesalers work?",
  "How much does it cost to sell?",
  "Should I repair my house before selling?",
]);

export function isChatExcludedPath(pathname = "") {
  return pathname === "/admin" || pathname.startsWith("/admin/") || pathname.startsWith("/api/") || pathname === "/thank-you";
}
export function safeChatResource(resource = {}) {
  try {
    const url = new URL(resource.url);
    if (url.origin !== "https://sellmykernhome.com") return null;
    return { id: String(resource.id || ""), label: String(resource.label || "Helpful resource"), url: url.href };
  } catch {
    return null;
  }
}

