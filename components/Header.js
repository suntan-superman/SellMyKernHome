"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, Menu, X } from "lucide-react";
import Logo from "./Logo";
import PhoneLink from "./PhoneLink";
import { BUSINESS_PHONE_DISPLAY, PUBLIC_MARKET } from "@/lib/site";

const links = [
  ["/", "Home"], ["/how-it-works", "How It Works"], ["/selling-situations", "Selling Situations"],
  ["/about", "About"], ["/faq", "FAQ"], ["/contact", "Contact"],
];

const insightLinks = [
  ["/insights", "Overview"],
  ["/insights#articles", "Articles"],
  ["/tools/home-carrying-cost-calculator", "Carrying Costs Calculator"],
  ["/tools/home-sale-net-proceeds-calculator", "Net Proceeds Calculator"],
  ["/tools/which-selling-option-fits-me", "Best Selling Options Quiz"],
];

export default function Header({ inquiryEnabled = false }) {
  const [open, setOpen] = useState(false);
  const [insightsOpen, setInsightsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const insightsButtonRef = useRef(null);

  useEffect(() => {
    if (!insightsOpen) return;
    function closeOnOutsidePointer(event) {
      if (!dropdownRef.current?.contains(event.target)) setInsightsOpen(false);
    }
    function closeOnEscape(event) {
      if (event.key !== "Escape") return;
      setInsightsOpen(false);
      insightsButtonRef.current?.focus();
    }
    document.addEventListener("pointerdown", closeOnOutsidePointer);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [insightsOpen]);

  function closeNavigation() {
    setOpen(false);
    setInsightsOpen(false);
  }

  return <header className="site-header">
    <div className="nav-shell">
      <Logo />
      <div className="header-actions">
        {PUBLIC_MARKET.id === "kern-ca" && <PhoneLink className="header-phone" location="header" label={`Call Sell My Kern Home at ${BUSINESS_PHONE_DISPLAY}`}><span><small>Call 24/7</small><strong>{BUSINESS_PHONE_DISPLAY}</strong></span></PhoneLink>}
        <button className="menu-button" type="button" aria-expanded={open} aria-controls="primary-navigation" aria-label={open ? "Close menu" : "Open menu"} onClick={() => { setOpen(!open); setInsightsOpen(false); }}>{open ? <X /> : <Menu />}</button>
        <nav id="primary-navigation" className={open ? "nav-open" : ""} aria-label="Primary navigation">
          {(PUBLIC_MARKET.id === "kern-ca" ? links.slice(0, 3) : [["/", "Home"], ["/#local-information", "Local Information"], ["/#free-tools", "Free Tools"]]).map(([href, label]) => href === "/" ? <a href="/" key={href} onClick={closeNavigation}>{label}</a> : <Link href={href} key={href} onClick={closeNavigation}>{label}</Link>)}
          {PUBLIC_MARKET.id === "kern-ca" && <div className="nav-dropdown" ref={dropdownRef}>
            <button ref={insightsButtonRef} id="insights-navigation-button" className="nav-dropdown-toggle" type="button" aria-expanded={insightsOpen} aria-controls="insights-navigation-menu" onClick={() => setInsightsOpen((current) => !current)}>Insights <ChevronDown size={15} aria-hidden="true" /></button>
            <div id="insights-navigation-menu" className="nav-submenu" aria-labelledby="insights-navigation-button" hidden={!insightsOpen}>
              {insightLinks.slice(0, 2).map(([href, label]) => <Link href={href} key={href} onClick={closeNavigation}>{label}</Link>)}
              <span className="nav-submenu-label">Tools</span>
              {insightLinks.slice(2).map(([href, label]) => <Link href={href} key={href} onClick={closeNavigation}>{label}</Link>)}
            </div>
          </div>}
          {PUBLIC_MARKET.id === "kern-ca" && links.slice(3).map(([href, label]) => <Link href={href} key={href} onClick={closeNavigation}>{label}</Link>)}
          {PUBLIC_MARKET.id !== "kern-ca" && <Link href="/insights" onClick={closeNavigation}>Insights</Link>}
          {PUBLIC_MARKET.id !== "kern-ca" && inquiryEnabled && <Link href="/contact" onClick={closeNavigation}>Contact</Link>}
          {PUBLIC_MARKET.id === "kern-ca" && <Link className="button nav-cta" href="/#property-form" data-analytics-event="primary_cta_click" data-analytics-location="header" onClick={closeNavigation}>Tell Us About Your Property</Link>}
        </nav>
      </div>
    </div>
  </header>;
}

