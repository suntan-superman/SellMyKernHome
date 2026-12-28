import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { networkArticles } from "../content/network-articles.js";
import { MARKET_ARTICLE_ROUTES } from "../content/article-routes.js";

const root = path.resolve(import.meta.dirname, "..");
const read = (relative) => fs.readFileSync(path.join(root, relative), "utf8");

test("all required public routes exist", () => {
  const routes = ["app/page.js","app/how-it-works/page.js","app/selling-situations/page.js","app/sell-your-house-bakersfield/page.js","app/sell-house-as-is-bakersfield/page.js","app/sell-inherited-house-bakersfield/page.js","app/sell-house-needs-repairs-bakersfield/page.js","app/sell-rental-property-bakersfield/page.js","app/sell-vacant-house-bakersfield/page.js","app/sell-house-oildale/page.js","app/sell-house-rosedale/page.js","app/sell-house-delano/page.js","app/sell-house-shafter/page.js","app/about/page.js","app/testimonials/page.js","app/faq/page.js","app/contact/page.js","app/privacy-policy/page.js","app/privacy-choices/page.js","app/terms/page.js","app/thank-you/page.js","app/tools/home-sale-net-proceeds-calculator/page.js","app/tools/home-carrying-cost-calculator/page.js","app/tools/which-selling-option-fits-me/page.js"];
  for (const route of routes) assert.equal(fs.existsSync(path.join(root, route)), true, route);
});
test("admin login provides an accessible password visibility control", () => {
  const field = read("components/AdminPasswordField.js");
  const page = read("app/admin/login/page.js");
  assert.match(page, /<AdminPasswordField \/>/);
  assert.match(field, /aria-label=\{visible \? "Hide password" : "Show password"\}/);
  assert.match(field, /type=\{visible \? "text" : "password"\}/);
  assert.match(field, /type="button"/);
});
test("crawl controls keep production indexing behind an explicit release gate", () => {
  const layout = read("app/layout.js");
  const robots = read("app/robots.js");
  const nextConfig = read("next.config.js");
  const privacy = read("app/privacy-policy/page.js");
  assert.match(layout, /robots: indexable \? \{ index: true, follow: true \} : \{ index: false, follow: true \}/);
  assert.match(robots, /allow: "\/"/);
  assert.match(robots, /sitemap: indexable \?/);
  assert.doesNotMatch(robots, /demo|staging/i);
  for (const route of ["/admin/:path*", "/api/:path*", "/thank-you"]) {
    assert.match(nextConfig, new RegExp(route.replace(/[/*]/g, "\\$&")));
  }
  assert.match(nextConfig, /X-Robots-Tag/);
  assert.match(nextConfig, /noindex, nofollow, noarchive/);
  assert.match(privacy, /path: "\/privacy-policy", indexable: false/);
});
test("canonical origin and sitemap are permanently domain-scoped", () => {
  assert.match(read("lib/markets.js"), /domain: "sellmykernhome\.com"/);
  assert.match(read("lib/site.js"), /SITE_URL = `https:\/\/\$\{PUBLIC_MARKET\.domain\}`/);
  assert.match(read("app/sitemap.js"), /if \(!isIndexingEnabled\(\)\) return \[\]/);
  assert.match(read("next.config.js"), /sellmykernhome\.netlify\.app/);
});
test("published market articles enter the sitemap while the three older drafts remain unpublished", () => {
  const articles = read("content/articles.js");
  const sitemap = read("app/sitemap.js");
  const index = read("app/insights/page.js");
  const cards = read("components/ArticleCards.js");
  const homepage = read("app/page.js");
  const header = read("components/Header.js");
  const route = read("app/insights/[slug]/page.js");
  assert.equal((articles.match(/approvedForIndexing: true/g) || []).length, 3);
  assert.equal((articles.match(/approvedForIndexing: false/g) || []).length, 3);
  assert.match(articles, /slug: "california-seller-disclosure-requirements"[\s\S]*?approvedForIndexing: true/);
  assert.match(articles, /slug: "sell-as-is-or-repair-bakersfield"[\s\S]*?approvedForIndexing: true/);
  assert.match(sitemap, /filter\(\(article\) => article\.approvedForIndexing/);
  assert.match(index, /<ArticleCards \/>/);
  assert.match(cards, /filter\(\(article\) => article\.approvedForIndexing/);
  assert.match(homepage, /<ArticleCards limit=\{3\} \/>/);
  assert.match(index, /id="articles"/);
  for (const href of ["/insights", "/insights#articles", "/tools/home-carrying-cost-calculator", "/tools/home-sale-net-proceeds-calculator", "/tools/which-selling-option-fits-me"]) assert.match(header, new RegExp(href.replace(/[/?]/g, "\\$&")));
  assert.match(header, /aria-controls="insights-navigation-menu"/);
  assert.match(header, /aria-expanded=\{insightsOpen\}/);
  assert.match(header, /event\.key !== "Escape"/);
  assert.match(route, /export const dynamicParams = false/);
  assert.match(route, /articles\.filter\(\(article\) => article\.approvedForIndexing/);
  assert.match(route, /if \(!article\?\.approvedForIndexing\) notFound\(\)/);
});
test("approved as-is article includes the authorized comparison, guidance, and role boundaries", () => {
  const articles = read("content/articles.js");
  const route = read("app/insights/[slug]/page.js");
  for (const value of ["$320,000", "$275,000", "$25,000", "$19,200", "$5,500", "$3,000", "$1,000", "$272,800", "$268,500"]) assert.match(articles, new RegExp(value.replace("$", "\\$")));
  assert.match(articles, /hypothetical examples for comparison only/i);
  assert.match(articles, /Selling expenses and real-estate commissions are negotiable/i);
  assert.match(articles, /does not automatically eliminate disclosures/i);
  for (const topic of ["qualifications", "contingencies", "assignment", "closing terms"]) assert.match(articles, new RegExp(topic, "i"));
  for (const href of ["/sell-house-as-is-bakersfield", "/sell-your-house-bakersfield", "/contact"]) assert.match(articles, new RegExp(href));
  assert.match(articles, /https:\/\/www\.dre\.ca\.gov\/files\/pdf\/re6\.pdf/);
  assert.match(route, /"@type": "Article"/);
  assert.match(route, /SHORT_DISCLOSURE_TEXT/);
  assert.match(route, /metadata\.title = \{ absolute: article\.metaTitle \}/);
});
test("Bakersfield water-damage guide uses local sources, related resources, and lead-generation-only positioning", () => {
  const articles = read("content/articles.js");
  assert.match(articles, /slug: "sell-water-damaged-house-bakersfield"[\s\S]*?approvedForIndexing: true/);
  assert.match(articles, /California Department of Insurance: Residential Property Claims Guide/);
  assert.match(articles, /City of Bakersfield: Building Information Guides/);
  assert.match(articles, /California Department of Real Estate: Disclosures in Real Property Transactions/);
  assert.match(articles, /SellMyKernHome is a lead-generation website\. It does not buy homes, provide brokerage services, or represent homeowners\./);
  assert.match(articles, /"\/tools\/home-sale-net-proceeds-calculator"/);
  assert.match(articles, /"\/contact"/);
  assert.doesNotMatch(articles, /<a href=/);
});
test("network guides are unique, market scoped, and match the public allowlist", () => {
  assert.equal(networkArticles.length, 13);
  assert.equal(new Set(networkArticles.map((article) => article.slug)).size, networkArticles.length);
  for (const marketId of ["kern-ca", "polk-fl", "hidalgo-tx", "baton-rouge-la"]) {
    const marketArticles = networkArticles.filter((article) => article.marketId === marketId);
    assert.equal(marketArticles.length, marketId === "kern-ca" ? 4 : 3, marketId);
    assert.equal(MARKET_ARTICLE_ROUTES[marketId].includes("/insights/selling-house-open-insurance-claim-california"), marketId === "kern-ca");
    for (const article of marketArticles) {
      assert.equal(article.approvedForIndexing, true);
      assert.match(article.published, /^\d{4}-\d{2}-\d{2}$/);
      assert.ok(article.sections.length >= 5);
      assert.ok(article.sources.every(([, url]) => url.startsWith("https://")));
      if (marketId !== "kern-ca") assert.ok(MARKET_ARTICLE_ROUTES[marketId].includes(article.route || `/insights/${article.slug}`));
    }
  }
  assert.equal(networkArticles.filter((article) => article.language === "es-US").length, 1);
});
test("net proceeds calculator is indexable, linked, structured, and accepts only the session transfer", () => {
  const page = read("app/tools/home-sale-net-proceeds-calculator/page.js");
  const calculator = read("components/NetProceedsCalculator.js");
  const sitemap = read("app/sitemap.js");
  const article = read("content/articles.js");
  const sellerPages = read("content/seller-pages.js");
  const insights = read("app/insights/page.js");
  assert.match(page, /Home Sale Net Proceeds Calculator \| Bakersfield CA/);
  assert.match(page, /path = "\/tools\/home-sale-net-proceeds-calculator"/);
  assert.match(page, /title: \{ absolute: title \}/);
  assert.match(page, /"@type": "WebApplication"/);
  assert.match(page, /hypothetical examples/i);
  assert.match(page, /LeadGenerationDisclosure/);
  assert.match(page, /OPERATOR_DISCLOSURE/);
  assert.match(page, /<details className="calculator-support-panel">/);
  assert.match(calculator, /<details className="calculation-details">/);
  assert.match(calculator, /<summary>View calculation details<\/summary>/);
  assert.match(sitemap, /\/tools\/home-sale-net-proceeds-calculator/);
  for (const source of [article, sellerPages, insights]) assert.match(source, /\/tools\/home-sale-net-proceeds-calculator/);
  assert.doesNotMatch(calculator, /fetch\(|localStorage|supabase|email/i);
  assert.match(calculator, /window\.sessionStorage\.getItem\(CARRYING_COST_TRANSFER_KEY\)/);
});
test("selling options quiz is indexable, linked, private by default, and structured", () => {
  const page = read("app/tools/which-selling-option-fits-me/page.js");
  const quiz = read("components/SellingOptionsQuiz.js");
  const rules = read("lib/selling-quiz.js");
  const form = read("components/PropertyForm.js");
  const sitemap = read("app/sitemap.js");
  const homepage = read("app/page.js");
  const situations = read("app/selling-situations/page.js");
  const calculator = read("app/tools/home-sale-net-proceeds-calculator/page.js");
  const insights = read("app/insights/page.js");
  assert.match(page, /Which Home Selling Option Fits Me\? \| Bakersfield CA/);
  assert.match(page, /path = "\/tools\/which-selling-option-fits-me"/);
  assert.match(page, /"@type": "WebApplication"/);
  assert.match(page, /<SellingOptionsQuiz \/>/);
  assert.match(quiz, /Include my quiz answers with my inquiry/);
  assert.match(quiz, /window\.sessionStorage\.setItem\(SELLING_QUIZ_CONTEXT_KEY/);
  assert.doesNotMatch(quiz, /fetch\(|supabase|localStorage|URLSearchParams/);
  assert.match(form, /Selling options quiz summary/);
  assert.match(form, /window\.sessionStorage\.removeItem\(SELLING_QUIZ_CONTEXT_KEY\)/);
  assert.match(rules, /if \(answers\.inheritance === "resolving" \|\| answers\.inheritance === "unsure"\)/);
  assert.match(rules, /return \{ key: "compare"/);
  assert.match(sitemap, /\/tools\/which-selling-option-fits-me/);
  for (const source of [homepage, situations, calculator, insights]) assert.match(source, /\/tools\/which-selling-option-fits-me/);
});
test("home carrying cost calculator is indexable, linked, structured, and browser-only", () => {
  const page = read("app/tools/home-carrying-cost-calculator/page.js");
  const calculator = read("components/CarryingCostCalculator.js");
  const math = read("lib/carrying-costs.js");
  const netCalculator = read("components/NetProceedsCalculator.js");
  const netPage = read("app/tools/home-sale-net-proceeds-calculator/page.js");
  const quizPage = read("app/tools/which-selling-option-fits-me/page.js");
  const insights = read("app/insights/page.js");
  const sitemap = read("app/sitemap.js");
  assert.match(page, /Home Carrying Cost Calculator \| Bakersfield & Kern County/);
  assert.match(page, /path = "\/tools\/home-carrying-cost-calculator"/);
  assert.match(page, /"@type": "WebApplication"/);
  assert.match(page, /hypothetical examples?—not Bakersfield averages/i);
  assert.match(calculator, /Use These Costs in Net Proceeds Calculator/);
  assert.match(calculator, /window\.sessionStorage\.setItem\(CARRYING_COST_TRANSFER_KEY/);
  assert.doesNotMatch(calculator, /fetch\(|supabase|localStorage|URLSearchParams/);
  assert.match(netCalculator, /window\.sessionStorage\.removeItem\(CARRYING_COST_TRANSFER_KEY\)/);
  assert.match(netCalculator, /Carrying cost imported/);
  assert.match(math, /monthlyTotal \* months/);
  assert.match(sitemap, /\/tools\/home-carrying-cost-calculator/);
  for (const source of [netPage, quizPage, insights]) assert.match(source, /\/tools\/home-carrying-cost-calculator/);
});
test("reviewed seller landing pages are eligible only behind the master indexing gate", () => {
  const pages = read("content/seller-pages.js");
  const sitemap = read("app/sitemap.js");
  assert.equal((pages.match(/approvedForIndexing: true/g) || []).length, 10);
  const sellerTitles = [...pages.matchAll(/metaTitle: "([^"]+)"/g)].map((match) => match[1]);
  assert.equal(sellerTitles.length, 10);
  for (const title of sellerTitles) assert.ok(title.length <= 42, `${title} is too long before the site-name suffix`);
  assert.doesNotMatch(pages, /approvedForIndexing: false/);
  assert.match(sitemap, /if \(!isIndexingEnabled\(\)\) return \[\]/);
  assert.match(sitemap, /filter\(\(\[, page\]\) => page\.approvedForIndexing\)/);
  assert.doesNotMatch(sitemap, /admin|api|thank-you/);
});
test("indexed pages use contextual links and do not promote draft article URLs", () => {
  const related = read("components/RelatedResources.js");
  const sellerPages = read("content/seller-pages.js");
  assert.match(related, /import Link from "next\/link"/);
  assert.match(related, /className="related-links"/);
  for (const route of ["app/how-it-works/page.js", "app/about/page.js", "app/faq/page.js", "app/contact/page.js", "app/insights/page.js"]) {
    assert.match(read(route), /<RelatedResources/);
  }
  const guideLinks = [...sellerPages.matchAll(/"(\/insights\/[^"]+)"/g)].map(([, href]) => href);
  for (const href of guideLinks) assert.ok(MARKET_ARTICLE_ROUTES["kern-ca"].includes(href), href);
  assert.match(sellerPages, /\/insights\/sell-as-is-or-repair-bakersfield/);
  for (const draft of ["selling-inherited-property-kern-county", "options-when-house-needs-major-repairs", "questions-before-signing-property-purchase-agreement"]) assert.doesNotMatch(sellerPages, new RegExp(draft));
});
test("Bakersfield option comparison is substantive and preserves claim boundaries", () => {
  const pages = read("content/seller-pages.js");
  const component = read("components/SellerLandingPage.js");
  assert.match(pages, /Traditional market listing/);
  assert.match(pages, /Direct or cash proposal/);
  for (const factor of ["Price and net proceeds", "Preparation and access", "Contingencies and certainty", "Timing and possession", "Professional roles"]) assert.match(pages, new RegExp(factor));
  assert.match(component, /<table>/);
  assert.match(component, /scope="col"/);
  assert.match(component, /scope="row"/);
  assert.match(component, /does not state that SMKH is a cash buyer/);
  assert.doesNotMatch(pages, /close in (?:as little as )?\d|offer (?:today|within \d)|no (?:fees|commissions|closing costs)/i);
});
test("Bakersfield as-is landing page owns its intent and links supporting seller resources", () => {
  const pages = read("content/seller-pages.js");
  const home = read("app/page.js");
  const route = read("app/sell-house-as-is-bakersfield/page.js");
  const article = read("content/articles.js");
  const landing = pages.slice(pages.indexOf('"sell-house-as-is-bakersfield": {'), pages.indexOf('"sell-inherited-house-bakersfield": {'));
  assert.match(landing, /title: "Selling Your House As Is in Bakersfield, California"/);
  assert.match(landing, /metaTitle: "Sell My House As-Is in Bakersfield, CA"/);
  for (const phrase of ["current condition", "California disclosures", "Inherited or vacant homes", "likely net proceeds", "does not buy homes, provide brokerage services, or represent sellers"]) assert.ok(landing.includes(phrase), phrase);
  for (const href of ["/sell-inherited-house-bakersfield", "/sell-vacant-house-bakersfield", "/sell-house-needs-repairs-bakersfield", "/insights/sell-as-is-or-repair-bakersfield", "/contact"]) assert.ok(landing.includes(href), href);
  assert.match(home, /href="\/sell-house-as-is-bakersfield"/);
  assert.match(article, /\/sell-house-as-is-bakersfield", "Read the Bakersfield guide to selling a house as-is"/);
  assert.match(route, /path: "\/sell-house-as-is-bakersfield"/);
});
test("vacant Bakersfield home page uses local records, practical planning, and existing seller resources", () => {
  const pages = read("content/seller-pages.js");
  const route = read("app/sell-vacant-house-bakersfield/page.js");
  const sitemap = read("app/sitemap.js");
  assert.match(pages, /"sell-vacant-house-bakersfield": \{[\s\S]*?approvedForIndexing: true[\s\S]*?updated: "2026-11-18"/);
  for (const value of ["Kern County's Assessor Property Search", "the County's Property Tax Portal", "City of Bakersfield Development Center", "https://www.kerncounty.com/government/departments/assessor-recorder/property/assessor-property-search", "https://www.kerncounty.com/services/property-land-and-taxes/property-tax-portal", "https://www.bakersfieldcity.us/development-center", "/selling-situations/vacant-property", "/selling-situations/relocating", "/tools/home-carrying-cost-calculator", "not a home buyer or real estate brokerage"]) assert.ok(pages.includes(value), value);
  assert.match(route, /path: "\/sell-vacant-house-bakersfield"/);
  assert.match(sitemap, /map\(\(\[slug, page\]\) => dated\(`\/\$\{slug\}`, 0\.8, page\.updated/);
});
test("Oildale and Rosedale seller guides are locally distinct and preserve the lead-generation role", () => {
  const pages = read("content/seller-pages.js");
  const routeOildale = read("app/sell-house-oildale/page.js");
  const routeRosedale = read("app/sell-house-rosedale/page.js");
  for (const item of ["sell-house-oildale", "sell-house-rosedale"]) assert.match(pages, new RegExp(`"${item}": \\{[\\s\\S]*?approvedForIndexing: true`));
  assert.match(pages, /Kern County lists Oildale among its unincorporated communities/);
  assert.match(pages, /Kern County includes Rosedale on its list of unincorporated communities/);
  assert.match(pages, /some unincorporated addresses sit within city limits/);
  assert.match(pages, /deed or trust documents/);
  assert.match(pages, /easements, shared access/);
  assert.match(pages, /if applicable/);
  assert.match(pages, /not buy homes, provide brokerage services, or represent sellers/);
  for (const href of ["/sell-vacant-house-bakersfield", "/sell-house-needs-repairs-bakersfield"]) assert.ok(pages.includes(href), href);
  assert.ok(routeOildale.includes('path: "/sell-house-oildale"'));
  assert.ok(routeRosedale.includes('path: "/sell-house-rosedale"'));
});
test("Delano and Shafter seller guides use distinct official local resources and preserve lead-generation positioning", () => {
  const pages = read("content/seller-pages.js");
  const delanoRoute = read("app/sell-house-delano/page.js");
  const shafterRoute = read("app/sell-house-shafter/page.js");
  for (const slug of ["sell-house-delano", "sell-house-shafter"]) assert.match(pages, new RegExp(`"${slug}": \\{[\\s\\S]*?approvedForIndexing: true`));
  assert.match(pages, /City of Delano Building Division provides permit applications/);
  assert.match(pages, /City states that permits are required for most construction and repair projects/);
  assert.match(pages, /Kern County notes that incorporated cities can include pockets of unincorporated addresses/);
  for (const url of ["cityofdelano.org/95/Building", "shafterca.gov/54/Building-Permits", "kerncounty.com/government/departments/assessor-recorder/property/assessor-property-search", "kerncounty.com/services/property-land-and-taxes/property-tax-portal", "kern.courts.ca.gov/divisions/probate"]) assert.ok(pages.includes(url), url);
  assert.match(pages, /not buy homes, provide brokerage services, or represent sellers/);
  for (const href of ["/sell-vacant-house-bakersfield", "/sell-house-as-is-bakersfield", "/sell-inherited-house-bakersfield", "/sell-house-needs-repairs-bakersfield"]) assert.ok(pages.includes(href), href);
  assert.ok(delanoRoute.includes('path: "/sell-house-delano"'));
  assert.ok(shafterRoute.includes('path: "/sell-house-shafter"'));
});
test("public role disclosures describe the approved service without implying a transaction role", () => {
  const publicCopy = `${read("app/page.js")}\n${read("app/about/page.js")}\n${read("app/contact/page.js")}\n${read("components/PropertyForm.js")}\n${read("components/SellerLandingPage.js")}\n${read("lib/site.js")}`;
  assert.match(publicCopy, /homeowner inquiry and lead-generation service/);
  assert.match(publicCopy, /not a real estate brokerage or property buyer/);
  assert.match(publicCopy, /do not represent buyers or sellers/);
  assert.match(publicCopy, /does not state that SMKH is a cash buyer, brokerage, attorney, tax adviser, or contracting party/);
});
test("structured data identifies Workside as operator and SMKH as its public brand", () => {
  const homepage = read("app/page.js");
  assert.match(homepage, /name: OPERATOR_NAME/);
  assert.match(homepage, /alternateName: SITE_NAME/);
  assert.match(homepage, /brand: \{ "@type": "Brand", name: SITE_NAME \}/);
  assert.doesNotMatch(homepage, /DRE|licenseNumber|brokerage affiliation/i);
});
test("lead consent evidence preserves separate privacy, sharing, and marketing choices", () => {
  const leads = read("lib/leads.js");
  for (const field of ["consent_type", "privacy_version", "privacy_notice_sha256", "privacy_at", "submission_source", "sharing_consent_selected", "sharing_notice_version", "sharing_notice_sha256", "sharing_consent_at", "approved_recipient_snapshot", "sharing_suppressed", "automated_marketing_consent", "marketing_notice_version", "marketing_notice_sha256", "marketing_consent_at", "external_sharing_consent"]) {
    assert.match(leads, new RegExp(field));
  }
  assert.match(leads, /partner\.sharingAvailable/);
  assert.match(read("lib/partner-config.js"), /SMKH_PARTNER_DELIVERY_ENABLED === "true"/);
  assert.match(read("lib/partner-config.js"), /approvedRecipients\.length > 0/);
});
test("privacy opt-out is durable, discoverable, and suppresses future transfers", () => {
  const footer = read("components/Footer.js");
  const route = read("app/api/privacy-requests/route.js");
  const privacy = read("lib/privacy-requests.js");
  const migration = read("supabase/migrations/20261110_smkh_privacy_choices.sql");
  assert.match(footer, /Do Not Sell or Share My Personal Information/);
  assert.match(route, /validatePrivacyRequest/);
  assert.match(route, /verifyTurnstile/);
  assert.match(privacy, /smkh_create_privacy_request/);
  assert.match(privacy, /smkh_is_sharing_suppressed/);
  assert.match(migration, /create table public\.smkh_sharing_suppressions/i);
  assert.match(migration, /external_sharing_consent.*false/is);
  assert.doesNotMatch(migration, /grant[^;]*to (?:public|anon)/i);
});
test("Merxus prompt is limited to first-party lead intake", () => {
  const prompt = read("docs/Merxus_AI_Prompt/Prompt.md");
  assert.match(prompt, /AI assistant helping collect homeowner inquiries for Workside Software/);
  assert.match(prompt, /not a real estate brokerage or property buyer/);
  assert.match(prompt, /does not authorize call recording or transcription/);
  assert.match(prompt, /Do not request permission for external sharing/);
  assert.doesNotMatch(prompt, /property acquisition service|our acquisition team/i);
});
test("homepage uses the approved homeowner brand message and preserves local conversion paths", () => {
  const homepage = read("app/page.js");
  assert.match(homepage, /<h1>Your Home\. Your Options\. Your Decision\.<\/h1>/);
  assert.equal((homepage.match(/<h1>/g) || []).length, 1);
  assert.match(homepage, /selling a house in Bakersfield or Kern County/);
  assert.match(homepage, /Tell Us About Your Property/);
  assert.match(homepage, /href="#property-form"/);
  assert.match(homepage, /No obligation to sell\./);
  assert.match(homepage, /Call anytime — \{BUSINESS_PHONE_SERVICE_LABEL\}\./);
  assert.match(homepage, /data-analytics-event="primary_cta_click"/);
  assert.match(homepage, /data-analytics-location="homepage_hero"/);
  assert.match(homepage, /Use the Free Net Proceeds Calculator/);
  assert.match(homepage, /href="\/tools\/home-sale-net-proceeds-calculator"/);
  assert.match(homepage, /data-analytics-event="calculator_cta_click"/);
  const header = read("components/Header.js");
  assert.match(header, /\["\/tools\/home-sale-net-proceeds-calculator", "Net Proceeds Calculator"\]/);
  assert.doesNotMatch(header, /\["\/tools\/home-sale-net-proceeds-calculator", "Calculator"\]/);
});
test("homepage and social metadata use the optimized Craftsman hero image", () => {
  const homepage = read("app/page.js");
  const layout = read("app/layout.js");
  const site = read("lib/site.js");
  const siteContent = read("lib/site-content.js");
  const homepageImages = read("lib/homepage-images.js");
  const imagePath = "public/images/craftsman-home-exterior-v2.webp";
  assert.equal(fs.existsSync(path.join(root, imagePath)), true, imagePath);
  assert.match(homepage, /src=\{homepageImage\}/);
  assert.match(homepage, /alt="Homepage image for Sell My Kern Home"/);
  assert.match(siteContent, /homepageImagesFromSetting/);
  assert.match(homepageImages, /"kern-ca": "\/images\/craftsman-home-exterior-v2\.webp"/);
  assert.match(layout, /url: "\/images\/craftsman-home-exterior-v2\.webp", width: 1536, height: 1024/);
  assert.match(layout, /images: \["\/images\/craftsman-home-exterior-v2\.webp"\]/);
  assert.match(site, /url: "\/images\/craftsman-home-exterior-v2\.webp", width: 1536, height: 1024/);
  assert.doesNotMatch(`${homepage}\n${layout}\n${site}`, /modern-home-exterior/);
});
test("situation aliases do not create duplicate indexable pages", () => {
  const route = read("app/selling-situations/[slug]/page.js");
  assert.match(route, /export const dynamicParams = false/);
  assert.match(route, /situations\.filter\(isDedicatedSituationPage\)/);
  assert.match(route, /if \(!isDedicatedSituationPage\(item\)\) notFound\(\)/);
});
test("FAQ schema mirrors visible questions and seller guides cite public authorities", () => {
  const faq = read("app/faq/page.js");
  const seller = read("components/SellerLandingPage.js");
  const pages = read("content/seller-pages.js");
  assert.match(faq, /"@type": "FAQPage"/);
  assert.match(faq, /mainEntity: faqs\.map/);
  assert.match(seller, /Authoritative public resources/);
  assert.match(seller, /target="_blank" rel="noreferrer"/);
  assert.match(pages, /https:\/\/www\.dre\.ca\.gov\//);
  assert.match(pages, /https:\/\/selfhelp\.courts\.ca\.gov\/probate/);
  assert.match(pages, /https:\/\/www\.kern\.courts\.ca\.gov\/divisions\/probate/);
});
test("migration reasserts deny-by-default lead security", () => {
  const sql = read("supabase/migrations/20261014_sellmykernhome_leads.sql");
  assert.match(sql, /alter table public\.gnz_leads enable row level security/i);
  assert.match(sql, /revoke all on public\.gnz_leads from public, anon, authenticated/i);
  assert.match(sql, /revoke all privileges on table public\.gnz_leads from service_role/i);
  assert.match(sql, /grant select, insert, update on table public\.gnz_leads to service_role/i);
  assert.doesNotMatch(sql, /grant[^;]*on public\.gnz_leads to (?:public|anon|authenticated)/i);
  assert.doesNotMatch(sql, /grant[^;]*delete[^;]*public\.gnz_leads/i);
});
test("security-definer functions use restricted paths and explicit grants", () => {
  const sql = read("supabase/migrations/20261014_sellmykernhome_leads.sql");
  const definitions = sql.match(/security definer[\s\S]*?\$function\$/gi) || [];
  assert.equal(definitions.length, 3);
  for (const definition of definitions) assert.match(definition, /set search_path = pg_catalog/i);
  assert.match(sql, /revoke all on function public\.smkh_audit_seller_lead\(\)[\s\S]*?from public, anon, authenticated, service_role/i);
  assert.match(sql, /grant execute on function public\.smkh_check_rate_limit[\s\S]*?to service_role/i);
  assert.match(sql, /grant execute on function public\.smkh_admin_update_lead[\s\S]*?to service_role/i);
});
test("PI workflow is empty, additive, and least-privilege", () => {
  const sql = read("supabase/migrations/20261101_smkh_property_intelligence.sql");
  assert.match(sql, /create table public\.smkh_leads/i);
  assert.match(sql, /create table public\.smkh_admin_memberships/i);
  assert.doesNotMatch(sql, /gnz|cutpro|legacy_gnz|from public\.admin_users/i);
  assert.match(sql, /alter table public\.smkh_leads enable row level security/i);
  assert.match(sql, /grant select, insert on public\.smkh_leads to service_role/i);
  assert.match(sql, /grant execute on function public\.smkh_check_rate_limit[\s\S]*?to service_role/i);
  assert.doesNotMatch(sql, /insert into public\.smkh_leads[\s\S]*?select/i);
});
test("admin RPC verifies membership and uses transaction-local actor context", () => {
  const sql = read("supabase/migrations/20261014_sellmykernhome_leads.sql");
  assert.match(sql, /select 1 from public\.admin_users where user_id = p_actor_id/i);
  assert.match(sql, /set_config\('smkh\.actor_id', p_actor_id::pg_catalog\.text, true\)/i);
  assert.match(sql, /actor_kind[\s\S]*?'admin'[\s\S]*?'system'/i);
  assert.match(sql, /current_setting\('smkh\.actor_id', true\)/i);
});
test("rollback is manually gated and documented as destructive", () => {
  const rollback = read("supabase/rollback/20261014_sellmykernhome_leads.rollback.sql");
  const guide = read("docs/migration-safety-and-rollback.md");
  assert.match(rollback, /allow_destructive_rollback/);
  assert.match(rollback, /is distinct from 'yes'/i);
  assert.match(rollback, /in_discussion[\s\S]*not_proceeding/i);
  assert.match(guide, /Preferred non-destructive application rollback/);
  assert.match(guide, /seller leads[\s\S]*audit events[\s\S]*notification records/i);
});
test("notification body intentionally excludes seller PII fields", () => { const source = read("lib/notifications.js"); assert.doesNotMatch(source, /lead\.(email|phone|property_address|propertyAddress|first_name|last_name)/); });
test("analytics sends only allow-listed non-PII parameters", () => {
  const source = read("lib/analytics.js");
  assert.match(source, /allowedParameters = new Set\(\["location", "destination", "form", "step", "error_count", "source"\]\)/);
  assert.match(source, /allowedParameters\.has\(key\)/);
  assert.doesNotMatch(source, /name", "email|phone", "address|notes|comment/);
});
test("calculator analytics are consent-gated and never include financial inputs", () => {
  const analytics = read("lib/analytics.js");
  const calculator = read("components/NetProceedsCalculator.js");
  for (const event of ["calculator_view", "calculator_interaction", "calculator_cta_click"]) assert.match(analytics, new RegExp(event));
  assert.match(calculator, /track\("calculator_view", \{ location: "net_proceeds_calculator" \}\)/);
  assert.match(calculator, /track\("calculator_interaction", \{ location: "net_proceeds_calculator" \}\)/);
  assert.match(calculator, /data-analytics-event="calculator_cta_click"/);
  assert.doesNotMatch(calculator, /track\([^\n]*(?:salePrice|repairBudget|mortgagePayoff|sellingExpense)/);
  assert.doesNotMatch(analytics, /"sale_price"|"mortgage"|"repair_budget"|"financial_value"/);
});
test("selling quiz analytics are consent-gated and contain no answer values", () => {
  const analytics = read("lib/analytics.js");
  const quiz = read("components/SellingOptionsQuiz.js");
  for (const event of ["selling_quiz_start", "selling_quiz_complete", "selling_quiz_cta_click"]) assert.match(analytics, new RegExp(event));
  assert.match(quiz, /track\("selling_quiz_start", \{ location: "selling_options_quiz" \}\)/);
  assert.match(quiz, /track\("selling_quiz_complete", \{ location: "selling_options_quiz" \}\)/);
  assert.doesNotMatch(quiz, /track\([^\n]*(?:condition|timeline|inheritance|occupancy|mortgage|priority)/);
});
test("carrying calculator analytics are consent-gated and contain no financial values", () => {
  const analytics = read("lib/analytics.js");
  const calculator = read("components/CarryingCostCalculator.js");
  for (const event of ["carrying_calculator_view", "carrying_calculator_interaction", "carrying_calculator_transfer"]) assert.match(analytics, new RegExp(event));
  assert.match(calculator, /track\("carrying_calculator_view", \{ location: "carrying_cost_calculator" \}\)/);
  assert.match(calculator, /track\("carrying_calculator_interaction", \{ location: "carrying_cost_calculator" \}\)/);
  assert.match(calculator, /track\("carrying_calculator_transfer", \{ location: "carrying_cost_calculator", destination: "\/tools\/home-sale-net-proceeds-calculator" \}\)/);
  assert.doesNotMatch(calculator, /track\([^\n]*(?:mortgage|propertyTaxes|insurance|utilities|maintenance|holdingTotal|months)/);
});
test("seller funnel uses the approved non-PII event taxonomy", () => {
  const form = read("components/PropertyForm.js");
  const analytics = read("components/Analytics.js");
  for (const event of ["seller_form_start", "seller_form_submit_success", "seller_form_validation_error", "generate_lead"]) assert.match(form, new RegExp(event));
  for (const event of ["primary_cta_click", "phone_click", "email_click"]) assert.match(`${analytics}\n${read("components/CTA.js")}`, new RegExp(event));
  assert.doesNotMatch(form, /seller_lead_submitted|track\("form_start"/);
});
test("analytics requires consent, disables automatic page views, and omits query strings", () => {
  const analytics = read("components/Analytics.js");
  assert.match(analytics, /send_page_view: false/);
  assert.match(analytics, /analytics_storage: value === "granted"/);
  assert.match(analytics, /page_path: pathname/);
  assert.match(analytics, /window\[`ga-disable-\$\{measurementId\}`\]/);
  assert.match(analytics, /clearAnalyticsCookies/);
  assert.match(analytics, /isExcludedPath/);
  assert.match(analytics, /pathname === "\/admin" \|\| pathname\.startsWith\("\/admin\/"\)/);
  assert.doesNotMatch(analytics, /useSearchParams|window\.location\.search/);
});

test("Netlify production builds fail closed on PI identity and launch gates", () => {
  const verification = read("scripts/verify-production-config.mjs");
  assert.match(verification, /jsrvdryddojhkmjzotef/);
  assert.match(verification, /sroy@worksidesoftware\.com/);
  assert.match(verification, /Workside Software/);
  assert.match(verification, /SMKH_NOTIFICATIONS_ENABLED/);
  assert.match(verification, /isNotificationConfigReady/);
  assert.match(verification, /NEXT_PUBLIC_ROBOTS_INDEX[^\n]+"true"/);
  assert.match(verification, /NEXT_PUBLIC_GA_MEASUREMENT_ID/);
  assert.match(verification, /\^G-\[A-Z0-9\]\+\$/);
  assert.match(verification, /smkh_admin_memberships/);
  assert.doesNotMatch(verification, /console\.log\([^)]*(?:secretKey|publishableKey)/);
});
test("seller endpoint validates before server-side lead creation", () => {
  const route = read("app/api/leads/route.js");
  assert.match(route, /candidate === requestOrigin/);
  assert.match(route, /candidate === new URL\(SITE_URL\)\.origin/);
  assert.match(route, /validateSellerLead\(input, market\.id\)/);
  assert.match(route, /passesHoneypot\(validation\.data\)/);
  assert.match(route, /verifyTurnstile\(input\.turnstileToken, ip, market\.id/);
  assert.match(route, /createSellerLead\(validation\.data, \{ partner \}\)/);
});



