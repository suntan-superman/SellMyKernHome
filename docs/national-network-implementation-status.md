# National network implementation status — 2026-12-04

## Existing architecture

The deployed application is a single Next.js 16 JavaScript app on Netlify. The production Git branch is `main`. It uses the PropertyIntelligence Supabase project for seller leads and Admin membership, a server-only Merxus proxy for homeowner chat, GA4 with consent, and domain-scoped metadata. The current lead insert hard codes `source_site: sellmykernhome.com`; Admin queries have no market filter. The chat frontend and Merxus backend are branded for Kern. Existing public content, canonical metadata, disclosure text, image, phone, and local links contain Kern-specific material.

## Implemented in this checkpoint

- `lib/markets.js` contains stable identities, geography, communities, locale, languages, domains, Search Console property IDs, and telephone availability for all four markets.
- Runtime configuration keeps expansion analytics and Merxus settings unset and external lead sharing disabled. Unknown market IDs fail closed. Market choice is only read from the deployment environment.
- The production build verifier refuses an expansion market while its content, consent, lead isolation, and chat routing are incomplete. The default remains `kern-ca`, preserving the existing production build.
- Tests cover selection, failure behavior, parish naming, language intent, and isolation of Kern-only integrations.

## Required before an expansion deployment

1. Add distinct, complete local pages, disclosures, resource links, metadata, sitemap, imagery, and language support. Existing Kern pages cannot be served under the new domains.
2. Prepare and review an additive PI migration that gives existing leads the `kern-ca` market and gives new leads a server-derived market. Inspect live schema and counts and back up affected objects before applying it. Filter Admin records by market while keeping owner access across markets. Preserve RLS and existing lead audits.
3. Bind each Netlify production site to its own trusted `WORKSIDE_MARKET_ID` and domain. Configure its own Turnstile hostname/key, consent text, GA4 ID, and Search Console verification. Do not carry Kern credentials or IDs to a new market by default.
4. Extend Merxus's existing backend allowlist, branding, resources, and usage attribution for each market. Preserve existing tenant budgets and controls. The current `/api/smkh/homeowner-chat` upstream is Kern-specific.
5. Extend WAD collection and reporting in its own repository. WAD cannot be changed safely from this repository alone. No market Search Console property access or Google stream IDs were verified in this checkpoint.
6. Verify purchased domain DNS, Netlify ownership, HTTPS, and canonical redirects before public indexing. No new production Netlify site or DNS change has been made.

## Source starting points for local content

- All markets: [HUD housing counseling](https://www.hud.gov/hud-partners/single-family-about-housing-counseling) and [HUD foreclosure alternatives](https://www.hud.gov/topics/avoiding_foreclosure).
- Hidalgo: [Texas Comptroller Hidalgo appraisal district directory](https://comptroller.texas.gov/taxes/property-tax/county-directory/hidalgo.php) and [Hidalgo County property records FAQ](https://www.hidalgocounty.us/3322/Frequently-Asked-Questions).
- Baton Rouge: [East Baton Rouge flood information](https://www.brla.gov/2092/Flood-Information) and [Louisiana succession venue statute](https://www.legis.la.gov/Legis/Law.aspx?d=111536).
- Polk: [Florida Office of Financial Regulation homeowner help directory](https://flofr.gov/education/consumer-resources/where-do-i-go-for-help). Confirm the applicable Polk County record and assistance resources before writing location-specific guidance.

These are research inputs, not published legal or financial advice. State-specific seller disclosures, consent, and translated Spanish pages require complete review before launch.

## Deployment status

Kern remains the only deployable market. No additional Netlify sites, DNS changes, database changes, test leads, email sends, or Merxus/WAD changes occurred in this checkpoint. No additional recurring cost was incurred.
