# Junox Labs — Phase 11 SEO & Search Visibility Strategy

**Domain:** `https://junoxlabs.com`  
**Base Commit:** `8f09164` (`chore: finalize Junox Labs branding and contact details`)  
**Scope:** Complete SEO Audit, Keyword Strategy, Content Optimization, Project-Page Architecture, Technical SEO, Social Sharing & Search Engine Integration

---

## 1. Initial SEO Audit (Verified Codebase & Build Inspection)

### Existing Strengths
- Pure static HTML SSR via Astro (`output: "static"`), preserving crawlable editorial copy for Hero, Company Intro, Capabilities, Founder, Contact, and Footer even without WebGL (`WebGL` runs strictly as an `aria-hidden="true"` progressive enhancement layer).
- Canonical link (`https://junoxlabs.com/`), `@astrojs/sitemap` (`dist/sitemap-index.xml` / `sitemap-0.xml`), `public/robots.txt`, crisp vector + PNG favicons (`favicon.svg`, `favicon-32x32.png`, `apple-touch-icon.png`), and clean JSON-LD (`Organization`, `WebSite`, `Person`, `ItemList`) already implemented.
- Clean mobile header navigation disclosure, accessible ARIA landmarks, zero console-breaking hydration dependencies, and optimized WebP portrait delivery (`38.3 KB`).

### Confirmed SEO Gaps & Risks
1. **Live SERP Brand Positioning Mismatch (Verified via Web Search):** Existing search snippets for `junoxlabs.com` still classify Junox Labs narrowly as *"a personal digital brand, software engineering portfolio"*. The site metadata and on-page copy must establish Junox Labs clearly as an **independent technology company based in Sri Lanka** spanning Software, Web & Desktop Apps, AI/ML, Data Analytics, Business Intelligence, and Experimental R&D.
2. **Missing Business Intelligence & Sri Lanka Geographic Signals:** Neither `src/data/site.ts`, `src/content/capabilities/02-intelligence-data.md`, `CompanyIntroSection.astro`, nor `Organization` JSON-LD explicitly surfaces `"Business Intelligence"` or `"Sri Lanka"` (`addressCountry: "LK"`).
3. **Meta Description Length & Keyword Coverage:** Current meta description (`199` chars) exceeds Google's typical `~155–160` character snippet window and omits `Sri Lanka` and `Business Intelligence`.
4. **Missing Open Graph Image (`1200×630`):** `BaseLayout.astro` omits `og:image`, `og:image:width`, `og:image:height`, `og:image:alt`, and `twitter:image` (limiting share previews on LinkedIn, WhatsApp, X, and Discord).
5. **Structured Data Accuracy Gaps (`src/lib/seo/jsonld.ts`):**
   - Missing a `WebPage` node tying `#website` and `#organization` together cleanly.
   - `Organization` lacks `logo` (`ImageObject`) and `address` (`PostalAddress` with `addressCountry: "LK"`).
   - `buildProjectsItemListJsonLd` currently tags **all 5 placeholder projects** (`isPlaceholder: true`) as `@type: "SoftwareApplication"` with homepage fallback URLs, risking rich-result schema mismatches against visible `"Conceptual"` labels.
6. **Hidden Capabilities Track Markup & Project URL Readiness:**
   - Only `CapabilitiesExplorerIsland` tab 0 (`Systems & Applications`) renders its `role="tabpanel"` dossier into SSR HTML; Tracks 02 & 03 domains/technologies exist only in `<noscript>` until clicked.
   - All 5 projects (`focusdock`, `strata-analytics`, `veridian-inference`, `kinetix-web`, `aether-research`) carry `isPlaceholder: true`, conceptual SVGs, and no verified external links or production case-study copy. Publishing placeholder text as standalone `/work/<slug>/` SEO pages would create thin/misleading indexable URLs.
7. **Search Engine Verification Hooks:** No build-time hooks exist yet for Google Search Console (`google-site-verification`) or Bing Webmaster Tools (`msvalidate.01`).

---

## 2. Keyword Research & Strategy

> **Methodological Note:** Live search-volume numbers and proprietary keyword difficulty scores require authenticated Google Keyword Planner / Search Console data and are **not fabricated here**. Below separates **observed search-ecosystem findings** from **strategic prioritization**.

### Observed Search Landscape
- Brand queries (`"Junox Labs"`, `"Thanuja Bandara"`) currently resolve to outdated personal-portfolio descriptions on Google.
- Sri Lanka B2B software ecosystem SERPs cluster around mid-to-high commercial competition from larger agencies (`software development company Sri Lanka`, `offshore software company Colombo`) and specialized commercial B2B modifiers (`custom desktop software development Sri Lanka`, `business intelligence consulting Sri Lanka`, `data analytics company Sri Lanka`, `AI solutions provider Sri Lanka`).

### Prioritized Keyword Groups & Target Intent

| Priority | Cluster | Representative Terms | Intent | Competition Estimate | Geographic Relevance |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **P0** | Brand & Entity | `Junox Labs`, `Junox Labs Sri Lanka`, `Thanuja Bandara Junox Labs` | Navigational / Brand | Low (own brand) | Global + LK |
| **P1** | Company & Engineering Core | `independent technology company Sri Lanka`, `custom software engineering Sri Lanka`, `software systems engineering` | Commercial / Discovery | Medium–High (agency SERPs) | Sri Lanka + Global remote |
| **P1** | Desktop & Web Systems | `desktop application development`, `custom web application engineering`, `cross-platform desktop software` | Commercial / Product | Medium | Global + LK |
| **P1** | AI, Data & Business Intelligence | `applied AI engineering`, `machine learning systems`, `data science and analytics`, `business intelligence solutions Sri Lanka` | Commercial / Solution | Medium–High | Sri Lanka + Global |
| **P2** | Experimental R&D & Products | `experimental software R&D`, `interactive computing systems`, `FocusDock`, `Strata Analytics`, `Veridian Inference` | Informational / Product | Low–Medium | Global |

---

## 3. Keyword-to-Page Mapping

Because `https://junoxlabs.com/` is a unified single-page narrative plus a gated `/work/[slug]/` project architecture:

- **Homepage (`/` — Global Metadata + `WebPage`/`Organization` JSON-LD):** P0 Brand (`Junox Labs`, `Thanuja Bandara`), P1 Company positioning (`independent technology company in Sri Lanka`), broad technical summary.
- **`#hero` (`<h1>` + Above-the-Fold Discipline Strip):** Value proposition + scannable service index (`Software · Web & Desktop · AI / ML · Data & BI · R&D`).
- **`#company` (`CompanyIntroSection.astro`):** Sri Lanka entity grounding + interconnected practice (`Software Engineering`, `Web & Desktop Platforms`, `AI / Machine Learning`, `Data Analytics & Business Intelligence`, `Experimental R&D`).
- **`#work` (`SelectedWorkSection.astro` & future `/work/[slug]/`):** Independent digital products & domain concepts (`FocusDock`, `Strata Analytics`, `Veridian Inference`, `Kinetix Mesh`, `Aether Field`).
- **`#capabilities` (`CapabilitiesSection.astro` & `CapabilitiesExplorerIsland.tsx`):** Structured domain taxonomies (`Systems & Applications`, `Intelligence & Data` including `Business Intelligence`, `Experimental & R&D`) with semantic multi-tabpanel HTML.
- **`#founder` (`FounderSection.astro`):** Principal entity authority connecting `Thanuja Bandara` (`Founder & Principal Technologist`) directly to `Junox Labs` and Sri Lanka engineering roots.
- **`#contact` & `#footer` (`ContactSection.astro`, `FooterSection.astro`):** Direct conversation intent, Sri Lanka origin mention, `thanujasm61@gmail.com`, GitHub, LinkedIn, newsletter dispatches, and clean internal section links.

---

## 4. Project-Specific SEO Strategy (`/work/[slug]/`)

1. **Inspection Reality:** All 5 current markdown files under `src/content/projects/` explicitly specify `isPlaceholder: true`, placeholder prose (*"Placeholder project entry..."*), conceptual SVGs, and no `links`.
2. **Decision — Honest Gating Without Thin Index Pollution:**
   - Implement clean, production-grade `src/pages/work/[slug].astro` and `src/pages/work/index.astro` templates? Wait: `getStaticPaths()` on `src/pages/work/[slug].astro` **filters strictly to verified non-placeholder projects** (`!entry.data.isPlaceholder` and substantive markdown body), ensuring zero `"Placeholder project entry..."` thin pages are emitted into `dist/` or `sitemap-0.xml` today.
   - Add an explicit Schema & Content readiness checklist per project in `docs/PHASE_11_SEO_REPORT.md` specifying the exact missing inputs (problem statement, architecture write-up, real PNG/WebP screenshots, release status/URLs) needed to publish `/work/focusdock/`, `/work/strata-analytics/`, and `/work/veridian-inference/`.
   - Wire `ProductPresentationOverlay.tsx` and `src/lib/products/catalog.ts` cleanly so any product whose dedicated `/work/<slug>/` page is active (`hasDedicatedPage`) links directly to `/work/<slug>/` automatically.

---

## 5. Technical SEO, Open Graph & Search Console Plan

1. **Open Graph Asset (`public/og-image.png`):** Generate a clean `1200×630` branded dark-obsidian banner featuring the exact geometric `JX` emblem (`jx-mark.svg`), `JUNOX LABS` headline typography, and concise engineering domain subtitle; wire `og:image`, `og:image:width`, `og:image:height`, `og:image:alt`, `twitter:card="summary_large_image"`, and `twitter:image` in `BaseLayout.astro`.
2. **Structured Data (`src/lib/seo/jsonld.ts`):**
   - Add `buildWebPageJsonLd()` referencing `#website`, `#organization`, `#founder`, and `primaryImageOfPage` (`og-image.png`).
   - Add `logo` (`ImageObject` using `apple-touch-icon.png` `180×180`) and `address: { '@type': 'PostalAddress', addressCountry: 'LK' }` to `Organization`.
   - Upgrade `buildProjectsItemListJsonLd()`: use `@type: 'SoftwareApplication'` strictly when `!project.isPlaceholder` (plus `operatingSystem` when applicable), and `@type: 'CreativeWork'` for conceptual showcase entries (`isPlaceholder: true`).
   - Export `buildBreadcrumbJsonLd()` and `buildProjectPageJsonLd()` ready for `/work/[slug].astro`.
3. **Search Console & Bing Webmaster Readiness:**
   - Add optional env-driven verification tags (`PUBLIC_GOOGLE_SITE_VERIFICATION`, `PUBLIC_BING_SITE_VERIFICATION`) in `src/env.d.ts`, `.env.example`, and `BaseLayout.astro` (emitting nothing until real user tokens are provided).
   - Provide exact step-by-step instructions for DNS TXT verification (`Domain` property — recommended) or HTML meta tag verification, sitemap submission (`https://junoxlabs.com/sitemap-index.xml`), and URL inspection in `docs/PHASE_11_SEO_REPORT.md`.

---

## 6. Implementation Priorities

1. **P0:** Create `public/og-image.png` (`1200×630`) + wire full Open Graph / Twitter tags + verification hooks in `BaseLayout.astro`.
2. **P0:** Refine `src/data/site.ts`, `src/content/capabilities/02-intelligence-data.md`, and surgical HTML copy (`HeroSection`, `CompanyIntroSection`, `CapabilitiesSection`, `FooterSection`) for Sri Lanka & Business Intelligence accuracy without altering layout.
3. **P1:** Upgrade `src/lib/seo/jsonld.ts` (`WebPage`, `Organization.logo`, `addressCountry: 'LK'`, `SoftwareApplication` vs `CreativeWork` honesty, `BreadcrumbList`), plus SSR all 3 `CapabilitiesExplorerIsland` tabpanels cleanly using semantic `hidden`.
4. **P1:** Implement `/work/[slug].astro` cleanly gated on `!entry.data.isPlaceholder` + `catalog.ts` / `ProductPresentationOverlay.tsx` deep-link support.
5. **P2:** Build verification (`npm run check`, `npm run build`), HTML/sitemap/JSON-LD verification, and write `docs/PHASE_11_REPORT` (`docs/PHASE_11_SEO_REPORT.md`).
