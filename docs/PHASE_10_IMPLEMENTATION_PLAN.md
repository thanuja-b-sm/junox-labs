# Junox Labs — Phase 10 Implementation Plan

**Baseline:** `main` @ `2af8c81` (`feat: build Signal Horizon footer and newsletter experience`)  
**Scope:** Continuous scrolling, performance, accessibility, responsive polish, SEO/security/integration audit, and production release readiness—preserving all approved visual directions across all seven sections.

---

## 1. Confirmed Problems & Root Causes

### A. Continuous Scrolling Experience (Priority 1)
1. **Card-to-Card / Slide-to-Slide Rhythm:**
   - **Founder Sticky Stall (`FounderSection.astro`, `section-hooks.ts`, `founder-scene.ts`):** `founder-track` is `240vh` / `270vh` tall (`~2430px` on `900px` desktop), while `registerFounderMomentTimeline` holds each of the 4 text layers stationary across flat plateaus (`0.00–0.22`, `0.37–0.52`, `0.67–0.78`) and cross-fades them sequentially inside an `h-dvh overflow-hidden` frame. Entering/exiting fades (`smoothstep(0.02, 0.16, founderProgress)` over `370vh`) leave ~`50vh` of low-density scroll dead space.
   - **Heavy Section Boundaries (`global.css`, section `.astro` files):** Every downstream section opens with a stark full-width `h-px` border line paired with large symmetrical vertical padding (`--spacing-section-y: clamp(4.5rem, 3rem + 5vw, 8.5rem)` -> up to `272px` empty band between sections), visually breaking one continuous journey into 7 boxed panels.
   - **Sequential "Pop-In" Reveals (`section-hooks.ts`, `gsap-setup.ts`):** `createRevealAnimation` triggers late (`start: 'top 88%'`, `y: 16..20`, `duration: 0.65`), causing headings and blocks to pop in after entering the lower viewport edge rather than emerging organically as the visitor scrolls.
2. **Lenis, ScrollTrigger, & Persistent WebGL Micro-Synchronization:**
   - **Scroll Coordinate Latency (`scroll-engine.ts`, `stage-manager.ts`):** `StageManager.render()` reads `window.scrollY` after `lenis.raf()` and `ScrollTrigger.update`, which can introduce sub-pixel divergence during fast wheel/momentum ticks.
   - **Mobile Resize Jitter (`gsap-setup.ts`):** `ScrollTrigger.config({ ignoreMobileResize: true })` is unset, so mobile browser dynamic toolbar collapse/expansion fires `ScrollTrigger.refresh()` mid-scroll.
   - **Camera Pitch Drift (`stage-manager.ts`):** `camera.position.y` drifts `-state.scrollProgress * 0.22` while `camera.lookAt(..., -state.scrollProgress * 0.12, 0)` pitches the camera slightly downward across long scroll, subtly shifting lower sections (`Capabilities`, `Founder`, `Contact`) relative to viewport slots.
   - **Lenis Responsiveness (`scroll-engine.ts`):** `lerp: 0.12` + `wheelMultiplier: 0.95` slightly dulls wheel responsiveness on high-refresh displays.

### B. Performance
1. **Unrecovered WebGL Context Loss (`stage-manager.ts`, `founder-scene.ts`):** `handleContextRestored` resets `isContextLost` and resizes, but does not re-initialize `SceneDirector` geometries, shaders, or the Founder portrait `Canvas`/`TextureLoader` GPU resources after an OS/browser GPU context wipe.
2. **Redundant WebGL Rendering Behind Opaque Fullscreen Overlay (`scroll-engine.ts`, `stage-manager.ts`, `ProductPresentationOverlay.tsx`):** When the opaque `#05070c` full-screen `ProductPresentationOverlay` `<dialog>` is open (`setScrollLocked(true)`), Three.js continues rendering hidden background scenes every frame.
3. **Oversized Bundled Chunks (`astro.config.mjs`):** `vite` reports minified chunks exceeding `500 kB`. Although `three` loads lazily after idle via `import('@/lib/graphics/stage-manager')`, explicit chunk splitting improves caching and isolates Three.js, motion (`gsap` + `lenis`), and React vendor bundles.
4. **Founder Portrait LCP Priority (`FounderSection.astro`):** Missing explicit `fetchpriority="low"` on the below-the-fold lazy fallback portrait image.

### C. Accessibility
1. **Mobile Header Navigation Gap (`HeaderNav.astro`):** `<nav class="hidden md:block">` hides all 5 anchor links below `768px`, leaving mobile/keyboard users without section navigation in the sticky header.
2. **Contrast Margin on Surface Cards (`global.css`):** `--color-ink-muted` (`#76849d`) sits near the WCAG AA 4.5:1 boundary (`~4.55:1`) when placed over `--color-surface-elevated` (`#141a26`).
3. **Screen-Reader / Keyboard Ergonomics (`ProductPresentationOverlay.tsx`, `CapabilitiesExplorerIsland.tsx`):**
   - `CapabilitiesExplorerIsland.tsx` `role="tabpanel"` lacks `tabIndex={0}` for direct keyboard scrolling/landing inside the active dossier panel.
   - `ProductPresentationOverlay.tsx` relies on native `<dialog>` default focus without ensuring immediate, deterministic focus placement inside the dialog header and clean focus restoration on Escape/close.

### D. Responsive Design
1. **Mobile Touch Targets & Overflow Safeguards (`ProductGalleryIsland.tsx`, `CapabilitiesExplorerIsland.tsx`, `ContactSection.astro`):**
   - Filter buttons in `ProductGalleryIsland.tsx` (`pb-1`) lack `min-h-10` / `min-h-11` vertical touch-target comfort on coarse pointers.
   - `ContactSection.astro` and `FounderSection.astro` should remain verified at `< 390px` viewports so display text, tap controls, and inline code labels wrap cleanly without horizontal overflow.

### E. SEO, Security & Production Readiness
1. **Social Card Metadata Mismatch (`BaseLayout.astro`):** Sets `twitter:card="summary_large_image"` without any `og:image` or `twitter:image` asset, plus omits `robots` and `author` meta tags.
2. **Deployment / Configuration Clarity (`astro.config.mjs`, `public/robots.txt`, `.env.example`):** Confirm static deployment readiness, security posture (strictly zero private credentials in `PUBLIC_*` client env vars), and external configuration requirements (`PUBLIC_WEB3FORMS_ACCESS_KEY`, `PUBLIC_KIT_FORM_ID` / `PUBLIC_NEWSLETTER_ENDPOINT`).

---

## 2. Proposed Changes & Affected Files

| Area | Proposed Change | Files Affected | Visual Impact |
| :--- | :--- | :--- | :--- |
| **Continuous Scrolling** | Tighten `founder-track` to `185vh md:h-[210vh]` with overlapping continuous cross-dissolves (`timeline`); start `founderScene` fade-in earlier (`0.01–0.11`); soften `.section-shell` padding (`clamp(3.5rem, 2.5rem + 4vw, 6.25rem)`); replace hard `h-px` section dividers with subtle tonal transitions; adjust `lenis` (`lerp: 0.145`, `wheelMultiplier: 1.02`), push `lenis.scroll` into `stageBridge.setScrollY` per tick, enable `ScrollTrigger.config({ ignoreMobileResize: true })`, align `camera.lookAt` Y with `camera.position.y`, and soften reveals (`y: 10..12`, `top 93%`). | `src/lib/animation/gsap-setup.ts`, `src/lib/animation/scroll-engine.ts`, `src/lib/animation/section-hooks.ts`, `src/lib/graphics/stage-manager.ts`, `src/lib/graphics/scenes/founder-scene.ts`, `src/styles/global.css`, `src/components/sections/FounderSection.astro`, `src/components/sections/CompanyIntroSection.astro`, `src/components/sections/SelectedWorkSection.astro`, `src/components/sections/CapabilitiesSection.astro`, `src/components/sections/ContactSection.astro` | Preserves every approved visual identity while making section-to-section travel noticeably smoother and less boxed/stalled. **Highlight for manual review:** shorter Founder scroll travel and softer section seam dividers. |
| **Performance** | Add Rolldown/Vite `codeSplitting` / manual vendor groups in `astro.config.mjs`; add `setRenderPaused(paused)` when opaque full-screen product dialog opens/closes; rebuild `SceneDirector` cleanly inside `StageManager.handleContextRestored`; set `fetchpriority="low"` on lazy `FounderSection` fallback image. | `astro.config.mjs`, `src/lib/graphics/stage-manager.ts`, `src/lib/graphics/scenes/founder-scene.ts`, `src/lib/animation/scroll-engine.ts`, `src/components/sections/FounderSection.astro` | Zero unintended visual change; eliminates hidden GPU work during modal inspection and hardens WebGL recovery. |
| **Accessibility & Responsive** | Add accessible compact mobile navigation drawer/popover in `HeaderNav.astro` (`44px` tap targets, `Escape` & link click auto-close); raise `--color-ink-muted` to `#8594ad` for comfortable WCAG AA contrast on dark surfaces; add `tabIndex={0}` on Capabilities `role="tabpanel"` and clean focus landing inside `ProductPresentationOverlay`; raise Product Gallery filter buttons to `min-h-10`. | `src/components/chrome/HeaderNav.astro`, `src/styles/global.css`, `src/components/islands/CapabilitiesExplorerIsland.tsx`, `src/components/islands/ProductGalleryIsland.tsx`, `src/components/islands/ProductPresentationOverlay.tsx` | Adds discreet mobile menu toggle in sticky header; preserves desktop header layout. |
| **SEO & Release Docs** | Set accurate `twitter:card="summary"` (until an `og:image` banner is supplied), add `<meta name="robots" content="index, follow" />` and `<meta name="author" ... />`, and document production deployment/env setup in `docs/PHASE_10_REPORT.md`. | `src/layouts/BaseLayout.astro`, `docs/PHASE_10_REPORT.md` | None visible on-page; cleaner metadata validity. |

---

## 3. Risks & Safeguards

- **Founder Moment Timing:** Shortening `founder-track` height requires proportional adjustment of `[data-founder-moment]` fade windows so all four moments stay crisp and readable without overlapping text collision. Verified statically; flagged for manual visual check.
- **Vite / Rolldown Chunk Config (`astro.config.mjs`):** Astro 7 uses Rolldown-backed Vite. Any `codeSplitting` configuration will be validated immediately with `npm run check` and `npm run build` to ensure zero warnings or broken client islands.
- **Mobile Header Toggle Script:** Must initialize idempotently with Astro lifecycle listeners cleanly and have zero interference with Lenis `#anchor` interception (`onDocumentClick`).
