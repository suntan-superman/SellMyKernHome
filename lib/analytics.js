const allowedEvents = new Set(["phone_click", "email_click", "primary_cta_click", "seller_form_start", "seller_form_validation_error", "form_step", "seller_form_submit_success", "generate_lead", "calculator_view", "calculator_interaction", "calculator_cta_click", "carrying_calculator_view", "carrying_calculator_interaction", "carrying_calculator_transfer", "selling_quiz_start", "selling_quiz_complete", "selling_quiz_cta_click", "smkh_chat_open", "smkh_chat_question", "smkh_chat_resource_click", "smkh_chat_lead_cta_click"]);
const allowedParameters = new Set(["location", "destination", "form", "step", "error_count", "source"]);

export function track(eventName, params = {}) {
  if (typeof window === "undefined") return;
  if (window.localStorage.getItem("smkh_analytics_consent") !== "granted" || !allowedEvents.has(eventName) || /^\/admin(?:\/|$)/.test(window.location?.pathname || "")) return;
  const safeParams = Object.fromEntries(Object.entries(params).filter(([key, value]) => allowedParameters.has(key) && ["string", "number", "boolean"].includes(typeof value)));
  if (!window.__smkhGaInitialized || !window.gtag) {
    window.__smkhPendingAnalyticsEvents ||= [];
    if (window.__smkhPendingAnalyticsEvents.length < 20) window.__smkhPendingAnalyticsEvents.push([eventName, safeParams]);
    return;
  }
  window.gtag("event", eventName, safeParams);
}

