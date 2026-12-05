"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bot, MessageCircle, RotateCcw, Send, X } from "lucide-react";
import { track } from "@/lib/analytics";
import {
  chatInitialGreeting,
  CHAT_MAX_HISTORY_MESSAGES,
  CHAT_MAX_MESSAGE_LENGTH,
  CHAT_STARTER_QUESTIONS,
  isChatExcludedPath,
  safeChatResource,
} from "@/lib/homeowner-chat";
import { PUBLIC_MARKET } from "@/lib/site";

function newSessionId() {
  return globalThis.crypto?.randomUUID?.().replaceAll("-", "") || `session_${Date.now()}_${Math.random().toString(36).slice(2)}`;
}
function greetingMessage() {
  return { id: "initial-greeting", role: "assistant", content: chatInitialGreeting(PUBLIC_MARKET), resources: [] };
}

async function sendOperationalEvent(payload) {
  try {
    await fetch("/api/homeowner-chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "event", ...payload }),
      keepalive: true,
    });
  } catch {
    // Operational analytics must never interrupt navigation or the chat.
  }
}

export default function HomeownerChat() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState(() => [greetingMessage()]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [bottomOffset, setBottomOffset] = useState(58);
  const sessionId = useRef(newSessionId());
  const launcherRef = useRef(null);
  const inputRef = useRef(null);
  const transcriptRef = useRef(null);

  const excluded = isChatExcludedPath(pathname || "");
  const userQuestionCount = useMemo(() => messages.filter((message) => message.role === "user").length, [messages]);

  useEffect(() => {
    if (excluded) setOpen(false);
  }, [excluded]);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    transcriptRef.current?.scrollTo({ top: transcriptRef.current.scrollHeight, behavior: "smooth" });
  }, [busy, messages]);

  useEffect(() => {
    function measure() {
      const consent = document.querySelector(".analytics-consent");
      const settings = document.querySelector(".analytics-settings");
      if (consent) setBottomOffset(Math.ceil(consent.getBoundingClientRect().height) + 32);
      else if (settings) setBottomOffset(Math.ceil(settings.getBoundingClientRect().height) + 26);
      else setBottomOffset(18);
    }
    measure();
    const observer = new MutationObserver(measure);
    observer.observe(document.body, { childList: true, subtree: true, attributes: true });
    window.addEventListener("resize", measure);
    return () => { observer.disconnect(); window.removeEventListener("resize", measure); };
  }, []);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event) {
      if (event.key !== "Escape") return;
      setOpen(false);
      requestAnimationFrame(() => launcherRef.current?.focus());
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  function openChat() {
    setOpen(true);
    setStatus("");
    track("smkh_chat_open", { location: "floating_widget" });
  }

  function closeChat() {
    setOpen(false);
    requestAnimationFrame(() => launcherRef.current?.focus());
  }

  function clearConversation() {
    if (busy) return;
    sessionId.current = newSessionId();
    setMessages([greetingMessage()]);
    setDraft("");
    setStatus("Conversation cleared. No transcript was saved.");
    requestAnimationFrame(() => inputRef.current?.focus());
  }

  async function ask(question, source = "free_form") {
    const content = String(question || "").trim();
    if (!content || busy || content.length > CHAT_MAX_MESSAGE_LENGTH) return;
    const userMessage = { id: `user-${Date.now()}`, role: "user", content, resources: [] };
    const history = messages
      .filter((message) => message.id !== "initial-greeting" && !message.error)
      .slice(-CHAT_MAX_HISTORY_MESSAGES)
      .map((message) => ({ role: message.role, content: message.content }));
    setMessages((current) => [...current, userMessage]);
    setDraft("");
    setBusy(true);
    setStatus(`${PUBLIC_MARKET.brand} Assistant is preparing a response.`);
    track("smkh_chat_question", { source });
    try {
      const response = await fetch("/api/homeowner-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "question", sessionId: sessionId.current, message: content, history }),
      });
      const result = await response.json().catch(() => ({}));
      const resources = Array.isArray(result.resources) ? result.resources.map((resource) => safeChatResource(resource, PUBLIC_MARKET.domain)).filter(Boolean) : [];
      if (!response.ok || !result.ok) {
        setMessages((current) => [...current, { id: `error-${Date.now()}`, role: "assistant", content: result.message || "The AI assistant is temporarily unavailable. Please try again later.", resources, error: true }]);
      } else {
        setMessages((current) => [...current, { id: `assistant-${Date.now()}`, role: "assistant", content: String(result.answer || ""), resources }]);
      }
      setStatus("");
    } catch {
      setMessages((current) => [...current, { id: `error-${Date.now()}`, role: "assistant", content: "The AI assistant could not connect. Please check your connection and try again.", resources: [], error: true }]);
      setStatus("");
    } finally {
      setBusy(false);
    }
  }

  function onSubmit(event) {
    event.preventDefault();
    ask(draft);
  }

  function resourceClick(resource) {
    track("smkh_chat_resource_click", { location: "chat_response", destination: new URL(resource.url).pathname });
    void sendOperationalEvent({ type: "resource_click", resourceId: resource.id });
  }

  function leadCtaClick() {
    track("smkh_chat_lead_cta_click", { location: "chat_widget", destination: "/contact" });
    void sendOperationalEvent({ type: "lead_cta_click" });
    closeChat();
  }

  if (excluded) return null;

  return <aside className="smkh-chat" style={{ "--smkh-chat-bottom": `${bottomOffset}px` }} aria-label={`${PUBLIC_MARKET.brand} AI homeowner assistant`}>
    {open ? <section className="smkh-chat-panel" role="dialog" aria-modal="false" aria-labelledby="smkh-chat-title" aria-describedby="smkh-chat-privacy">
      <header className="smkh-chat-header">
        <div><span className="smkh-chat-icon" aria-hidden="true"><Bot size={20} /></span><div><h2 id="smkh-chat-title">{PUBLIC_MARKET.brand} Assistant</h2><p>AI-powered homeowner information</p></div></div>
        <div className="smkh-chat-header-actions"><button type="button" onClick={clearConversation} disabled={busy} aria-label="Clear conversation" title="Clear conversation"><RotateCcw size={18} /></button><button type="button" onClick={closeChat} aria-label="Close homeowner assistant"><X size={20} /></button></div>
      </header>
      <div className="smkh-chat-transcript" ref={transcriptRef} aria-live="polite" aria-busy={busy}>
        {messages.map((message) => <article className={`smkh-chat-message smkh-chat-message-${message.role}${message.error ? " is-error" : ""}`} key={message.id}>
          <span className="smkh-chat-speaker">{message.role === "assistant" ? "AI assistant" : "You"}</span>
          <p>{message.content}</p>
          {message.resources?.length ? <nav className="smkh-chat-resources" aria-label="Helpful resources">{message.resources.map((resource) => <a href={resource.url} key={resource.id} onClick={() => resourceClick(resource)}>{resource.label}</a>)}</nav> : null}
        </article>)}
        {messages.length === 1 ? <div className="smkh-chat-starters" aria-label="Starter questions">{CHAT_STARTER_QUESTIONS.map((question) => <button type="button" key={question} onClick={() => ask(question, "starter_question")} disabled={busy}>{question}</button>)}</div> : null}
        {busy ? <p className="smkh-chat-loading"><span aria-hidden="true" /> Preparing an answer…</p> : null}
      </div>
      <div className="smkh-chat-notices">
        <p id="smkh-chat-privacy">Your messages are processed by AI to generate responses. Please avoid entering sensitive personal information. Read our <Link href="/privacy-policy">Privacy Policy</Link>.</p>
        {userQuestionCount > 0 ? <Link href="/contact" className="smkh-chat-lead-link" onClick={leadCtaClick}>Want to discuss a property? Use the optional inquiry form.</Link> : null}
      </div>
      <form className="smkh-chat-form" onSubmit={onSubmit}>
        <label htmlFor="smkh-chat-question" className="sr-only">Ask a homeowner question</label>
        <textarea ref={inputRef} id="smkh-chat-question" rows="2" maxLength={CHAT_MAX_MESSAGE_LENGTH} value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Ask a general homeowner question…" disabled={busy} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); if (draft.trim()) onSubmit(event); } }} />
        <div><span>{draft.length}/{CHAT_MAX_MESSAGE_LENGTH}</span><button type="submit" disabled={busy || !draft.trim()} aria-label="Send question"><Send size={18} /></button></div>
      </form>
      <p className="sr-only" role="status">{status}</p>
    </section> : <button ref={launcherRef} className="smkh-chat-launcher" type="button" onClick={openChat} aria-haspopup="dialog" aria-expanded="false" aria-label={`Open ${PUBLIC_MARKET.brand} AI homeowner assistant`}><MessageCircle size={22} /><span>Ask a homeowner question</span></button>}
  </aside>;
}

