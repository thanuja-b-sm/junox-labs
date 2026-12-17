# Junox Labs — Phase 11 Complete SEO & Search Visibility Report

**Domain:** `https://junoxlabs.com`  
**Branch:** `main`  
**Base Commit:** `8f09164` (`chore: finalize Junox Labs branding and contact details`)

---

## 1. Initial SEO Audit

### Strengths Verified at Baseline
- Pure static Astro SSR (`output: "static"`) outputs crawlable editorial HTML without blocking search crawlers on WebGL (`<canvas data-stage-canvas aria-hidden="true">`).
- Canonical URL (`https://junoxlabs.com/`), `@astrojs/sitemap`, `public/robots.txt`, crisp vector/PNG favicons (`favicon.svg`, `favicon-32x32.png`, `apple-touch-icon.png`), accessible ARIA landmarks, and `38.3 KB` WebP portrait optimization were already active.

### Weaknesses Identified & Remediated
1. **Outdated Live SERP Positioning:** Existing Google search context for `junoxlabs.com` still reflected a *"personal digital brand, software engineering portfolio"* description rather than an independent technology company in Sri Lanka.
2. **Missing Domain/Location Terms:** `"Sri Lanka"` and `"Business Intelligence"` were absent from `SITE_CONFIG.domains`, `02-intelligence-data.md`, hero/company/footer copy, and Schema.org `Organization.address`.
3. **Truncated Meta Description:** Original `199`-character description exceeded typical ~`155`-character SERP bounds.
4. **Missing Social Share Image:** `BaseLayout.astro` had no `og:image` (`1200×630`) or `twitter:image` asset.
5. **Structured Data Precision Gaps:** Missing `WebPage` node, missing `Organization.logo` and `addressCountry: 'LK'`, and placeholder projects (`isPlaceholder: true`) were tagged unconditionally as `SoftwareApplication`.
6. **Capabilities Panel SSR Visibility:** Tracks `02` (`Intelligence & Data`) and `03` (`Experimental & R&D`) only rendered full domains/stack inside `<noscript>` unless clicked client-side.
7. **Placeholder Project URL Risk:** All 5 entries in `src/content/projects/*.md` currently hold conceptual placeholder text (`isPlaceholder: true`), creating risk of thin-content indexing if published prematurely as standalone pages.
8. **Missing Search Console / Bing Verification Hooks:** No build-time meta tag mechanism existed for HTML ownership verification.

---

## 2. Keyword Research Findings

*(Note: Verified search ecosystem trends and SERP entities are separated from unverified search volumes/KD metrics—proprietary keyword volume numbers require authenticated Google Keyword Planner / Search Console telemetry and are never fabricated here.)*

- **Brand / Entity Queries:** `"Junox Labs"`, `"Junox Labs Sri Lanka"`, `"Thanuja Bandara"` (currently biased toward personal-portfolio snippets on Google).
- **Sri Lanka B2B Tech Ecosystem (Observed Competitive Queries):** High commercial presence around `"software development company Sri Lanka"`, `"custom software engineering Sri Lanka"`, `"custom desktop software development Sri Lanka"`, `"data analytics company Sri Lanka"`, `"business intelligence consulting Sri Lanka"`, and `"AI solutions Sri Lanka"`.
- **Opportunity Strategy:** Target intersectional multi-disciplinary positioning (*independent technology company in Sri Lanka building custom software, web & desktop apps, applied AI/ML, data analytics, business intelligence, and experimental R&D*) cleanly rather than competing head-on for generic outsourcing agency terms alone.

---

## 3. Keyword-to-Page Mapping

| Keyword Group | Primary Target Destination | Priority |
| :--- | :--- | :--- |
| Brand (`Junox Labs`, `Thanuja Bandara`, `Junox Labs Sri Lanka`) | `/` (`<title>`, `WebPage`, `Organization`, `#hero`, `#founder`, `#footer`) | P0 |
| Company Positioning (`independent technology company Sri Lanka`, `software engineering`) | `/` (`#company`, `<meta description>`, `Organization`) | P1 |
| Web & Desktop Software (`custom software`, `web application development`, `desktop application development`) | `/` (`#hero`, `#capabilities` Track 01, `#work`) & future `/work/focusdock/`, `/work/kinetix-mesh/` | P1 |
| AI, Machine Learning, Data & BI (`artificial intelligence`, `machine learning`, `data science`, `business intelligence`) | `/` (`#company`, `#capabilities` Track 02, `#work`) & future `/work/veridian-inference/`, `/work/strata-analytics/` | P1 |
| Experimental R&D (`experimental R&D`, `interactive spatial systems`) | `/` (`#capabilities` Track 03, `#work` `Aether Field`) | P2 |

---

## 4. On-Page SEO Changes

- Tightened homepage `<title>` to **`Junox Labs — Technology Company | Software, AI, Data & R&D`** (58 decoded characters; 66 raw HTML bytes with `&amp;`) in [src/data/site.ts](file:///c:/Users/USER/Desktop/junox-labs/src/data/site.ts).
- Refined `<meta name="description">` to **`Junox Labs is an independent technology company in Sri Lanka engineering custom software, web and desktop apps, AI/ML, data science, BI, and R&D products.`** (150 decoded characters; 158 raw HTML bytes with `&amp;`).
- Upgraded [CapabilitiesExplorerIsland.tsx](file:///c:/Users/USER/Desktop/junox-labs/src/components/islands/CapabilitiesExplorerIsland.tsx) to render all 3 semantic `role="tabpanel"` containers into initial SSR HTML using standard HTML `hidden={!isSelected}` toggling, exposing all 3 capability tracks' headings, core engineering domains, and stacks natively without visual or layout disruption.
- Added clean cross-page hash path normalization (`const hashPrefix = Astro.url.pathname === '/' ? '' : '/'`) in [HeaderNav.astro](file:///c:/Users/USER/Desktop/junox-labs/src/components/chrome/HeaderNav.astro) and [FooterSection.astro](file:///c:/Users/USER/Desktop/junox-labs/src/components/sections/FooterSection.astro) so links navigate cleanly both via Lenis smooth-scroll on `/` and back from `/work/*/` subpages.

---

## 5. Content Improvements

Preserved the minimal visual layout strictly while weaving accurate positioning terms seamlessly into existing copy:
- **Hero (`HeroSection.astro`):** Updated discipline strip to `Software · Web & Desktop · AI / ML · Data & BI · R&D`.
- **Company Intro (`CompanyIntroSection.astro`):** Updated thesis copy to `"Based in Sri Lanka, Junox Labs brings software engineering, web and desktop applications, AI, machine learning, data science, business intelligence, and experimental research together under one independent technology company."`
- **Capabilities (`02-intelligence-data.md`, `CapabilitiesSection.astro`):** Added `"Business Intelligence"` to Track 02 domains, summary, and section subtitle alongside custom web/desktop applications.
- **Footer (`FooterSection.astro`):** Added explicit `{SITE_CONFIG.locationLabel}` (`Sri Lanka`) grounding in the Horizon closing thesis.

---

## 6. Project-Specific SEO Implementation

- **Content Audit Verdict:** All 5 entries (`FocusDock`, `Strata Analytics`, `Veridian Inference`, `Kinetix Mesh`, `Aether Field`) in `src/content/projects/*.md` remain explicitly marked `isPlaceholder: true` with conceptual placeholder summaries, placeholder SVG wireframes, and zero live URLs or real product copy. Per Phase 11 rules, **no thin placeholder `/work/*/` indexable pages were published.**
- **Future-Ready Gated Route Implemented:** Created [src/pages/work/[slug].astro](file:///c:/Users/USER/Desktop/junox-labs/src/pages/work/[slug].astro) gated cleanly via `isProjectIndexablePage(entry)` in [src/lib/products/catalog.ts](file:///c:/Users/USER/Desktop/junox-labs/src/lib/products/catalog.ts) (`!entry.data.isPlaceholder && bodyLength >= 120`).
  - When a project graduates from placeholder to verified release (`isPlaceholder: false` + real markdown narrative & screenshots), `/work/<slug>/` builds automatically with a unique `<title>`, `<meta description>`, canonical URL, Open Graph image tags, `BreadcrumbList` + `SoftwareApplication` JSON-LD, architecture visual, highlights, stack, external URLs, and deep-link integration (`"Dedicated Overview →"`) inside [ProductPresentationOverlay.tsx](file:///c:/Users/USER/Desktop/junox-labs/src/components/islands/ProductPresentationOverlay.tsx).

---

## 7. Technical SEO Changes

- Added [src/lib/products/catalog.ts](file:///c:/Users/USER/Desktop/junox-labs/src/lib/products/catalog.ts) `isProjectIndexablePage()` and `pageUrl` support.
- Added cross-page anchor handling on header/footer links so future `/work/<slug>/` pages link cleanly to `/#work` and `/#contact`.
- Preserved clean headings (`<h1>` once on homepage + clean `<h2>` → `<h3>` → `<h4>` hierarchy across all 7 sections) and valid `alt` attributes (`Founder` portrait descriptive alt; `jx-mark.svg` inside named links cleanly marked decorative `alt=""`).

---

## 8. Structured Data Implementation

Upgraded [src/lib/seo/jsonld.ts](file:///c:/Users/USER/Desktop/junox-labs/src/lib/seo/jsonld.ts) and [src/pages/index.astro](file:///c:/Users/USER/Desktop/junox-labs/src/pages/index.astro) producing 5 validated JSON-LD graph nodes in `dist/index.html`:
- **`Organization`:** Added `logo` (`ImageObject` `https://junoxlabs.com/apple-touch-icon.png` `180×180`), `address` (`PostalAddress`, `addressCountry: 'LK'`), updated `knowsAbout`, `email: thanujasm61@gmail.com`, and `sameAs` (`GitHub`, `LinkedIn`).
- **`WebSite`:** Linked to `#organization`.
- **`WebPage`:** Linked to canonical URL, `#website`, `#organization`, and `primaryImageOfPage` (`https://junoxlabs.com/og-image.png`).
- **`Person` (`Founder`):** `Thanuja Bandara` linked to `#organization` and verified social profiles.
- **`ItemList` (`Selected Work`):** Accurately classifies `isPlaceholder: true` concepts as `@type: "CreativeWork"` pointing to `/#work`, and reserves `@type: "SoftwareApplication"` (plus `BreadcrumbList` via `buildBreadcrumbJsonLd()` and `buildProjectDetailJsonLd()`) for verified non-placeholder software products.

---

## 9. Open Graph & Social-Sharing Implementation

- Created branded `1200×630` banner [public/og-image.png](file:///c:/Users/USER/Desktop/junox-labs/public/og-image.png) (`211,161` bytes) combining Junox Labs' obsidian canvas, architectural grid, cyan-to-violet `JX` mark, Sri Lanka identity label, headline, and core capability domains.
- Wired `og:image` (`https://junoxlabs.com/og-image.png`), `og:image:type="image/png"`, `og:image:width="1200"`, `og:image:height="630"`, `og:image:alt`, `twitter:card="summary_large_image"`, `twitter:image`, and `twitter:image:alt` inside [src/layouts/BaseLayout.astro](file:///c:/Users/USER/Desktop/junox-labs/src/layouts/BaseLayout.astro).

---

## 10. Sitemap and Robots Configuration

- **`public/robots.txt`:** Allows crawling (`User-agent: *`, `Allow: /`) and declares `Sitemap: https://junoxlabs.com/sitemap-index.xml`.
- **Generated Sitemap (`dist/sitemap-index.xml` → `dist/sitemap-0.xml`):** Automatically generated by `@astrojs/sitemap`, accurately indexing `https://junoxlabs.com/` cleanly with zero placeholder URLs. Future published `/work/<slug>/` routes will be included automatically on rebuild.

---

## 11. Google Search Console Setup Status

- **Implementation Status:** **Code hooks ready (`PUBLIC_GOOGLE_SITE_VERIFICATION` in `src/env.d.ts`, `.env.example`, and `BaseLayout.astro`); live domain verification NOT yet performed (requires owner domain/DNS/Google account access).**
- **Recommended Owner Steps:**
  1. Open [Google Search Console](https://search.google.com/search-console) and add a **Domain property** for `junoxlabs.com` (recommended—covers `www`, apex, `http`, and `https`), OR add a **URL-prefix property** for `https://junoxlabs.com/`.
  2. For Domain verification: copy the `google-site-verification=...` **TXT record** into your DNS registrar (e.g., Cloudflare DNS) and click **Verify**. (Alternatively, for URL-prefix verification, set `PUBLIC_GOOGLE_SITE_VERIFICATION=<token>` in your host env and redeploy.)
  3. Submit `https://junoxlabs.com/sitemap-index.xml` under **Indexing → Sitemaps**.
  4. Use **URL Inspection** on `https://junoxlabs.com/` and click **Request Indexing** so Google recrawls the updated company positioning rather than keeping the older cached snippet.
  5. Monitor **Pages (Index Coverage)** and **Performance** queries weekly as recrawls settle.

---

## 12. Bing Webmaster Tools Setup Status

- **Implementation Status:** **Code hook ready (`PUBLIC_BING_SITE_VERIFICATION` rendering `<meta name="msvalidate.01">`); live setup awaiting owner account access.**
- **Recommended Owner Steps:**
  1. Once Google Search Console is verified, sign in to [Bing Webmaster Tools](https://www.bing.com/webmasters) and choose **Import from Google Search Console** (fastest one-click verification + automatic sitemap import), OR set `PUBLIC_BING_SITE_VERIFICATION=<token>` in deployment env vars.
  2. Confirm `https://junoxlabs.com/sitemap-index.xml` shows `Success` and inspect `/` under URL Inspection.

---

## 13. Verification Results

Executed cleanly after final edits (`src/data/site.ts`):
- `npm run check`: **Passed** (`Result (48 files): 0 errors, 0 warnings, 0 hints`).
- `npm run build`: **Passed** (`1 page(s) built in 9.26s`, `@astrojs/sitemap` generated `dist/sitemap-index.xml` and `dist/sitemap-0.xml`; emits Vite's expected informational notice solely for the async `vendor-three` Three.js chunk > 500 kB).
- **Static HTML / Schema / Asset Audit (`dist/index.html` & `dist/`):**
  - Parsed all 5 Schema.org JSON-LD blocks cleanly without JSON syntax errors.
  - Verified `canon: https://junoxlabs.com/`, `og:image: https://junoxlabs.com/og-image.png` (`dist/og-image.png` present), `twitter:card: summary_large_image`, favicons (`dist/favicon.svg`, `dist/favicon-32x32.png`, `dist/apple-touch-icon.png` present), `hasBusinessIntelligence: true`, `hasSriLanka: true`, and `35` hierarchical headings starting from one `<h1>`.

---

## 14. Remaining External Configuration

1. DNS / Hosting verification records for **Google Search Console** and **Bing Webmaster Tools** (plus `PUBLIC_GOOGLE_SITE_VERIFICATION` / `PUBLIC_BING_SITE_VERIFICATION` if using HTML meta tag mode instead of DNS TXT).
2. `PUBLIC_WEB3FORMS_ACCESS_KEY` (targeting `thanujasm61@gmail.com`) and `PUBLIC_KIT_FORM_ID` (or `PUBLIC_NEWSLETTER_ENDPOINT`) configured on the static hosting platform.
3. Hosting redirect rule ensuring canonical apex domain consistency (`www.junoxlabs.com` -> `301` -> `https://junoxlabs.com/`) and HTTP security headers (`X-Content-Type-Options: nosniff`, `Referrer-Policy`, `X-Frame-Options`).

---

## 15. Outstanding Issues

- All 5 project entries under `src/content/projects/` remain `isPlaceholder: true` with conceptual artwork and placeholder summaries; `/work/<slug>/` routes will remain unbuilt until verified product copy, real screenshots, and public URLs/documentation are supplied per project.
- Live visual & mobile scroll checks await manual browser inspection (browser automation omitted per workflow rules).

---

## 16. Recommended Ongoing SEO Activities

1. **Unblock Priority Product Pages:** Supply real screenshots, problem/architecture write-ups, and verified metadata for **FocusDock**, **Strata Analytics**, and **Veridian Inference** (`isPlaceholder: false`) to activate their pre-built `/work/<slug>/` pages and `SoftwareApplication` rich results.
2. **Search Console Recrawl Check:** Inspect `https://junoxlabs.com/` ~1–2 weeks after deploy to verify Google's cached snippet drops the legacy *"personal portfolio"* text in favor of the Sri Lanka independent technology company summary.
3. **Domain / Backlink Hygiene:** Ensure GitHub (`thanuja-b-sm`), LinkedIn (`in/thanujabandara`), and any open-source project READMEs link cleanly back to `https://junoxlabs.com/`.
