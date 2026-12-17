# Junox Labs — Creative Direction & Experience Blueprint

> **Document Status:** Research & Planning Only (Prompt 01)  
> **Company:** Junox Labs — Independent Technology Company (Founded by Thanuja Bandara)  
> **Primary Visual & Technical Benchmark:** [lusion.co](https://lusion.co/)  
> **Secondary References:** [framer.com](https://www.framer.com/), [raycast.com](https://www.raycast.com/), [activetheory.net](https://activetheory.net/)

---

## 1. Project Overview

Junox Labs is an independent technology company working across **software engineering, web application development, desktop application development, artificial intelligence and machine learning, data science and analytics, and experimental research and development**.

This document defines the creative direction, visual evolution, WebGL exploration, and repository roadmap for transforming the current Junox Labs foundation into a cohesive, cinematic, high-performance digital experience.

### Positioning Mandate
- **What Junox Labs IS:** An independent technology company and applied systems laboratory where foundational engineering, machine intelligence, data science, and exploratory R&D converge to build original digital products and systems.
- **What Junox Labs IS NOT:** A generic SaaS startup, an AI-only wrapper agency, a conventional web design studio, or a personal developer portfolio.

---

## 2. Creative Vision

The website should feel like stepping inside a **living computational environment**—calm, precise, tactile, and engineered with visible technical depth.

Core experiential principles:
- **One Continuous Environment:** A single persistent spatial backdrop evolves across all seven chapters rather than resetting at hard section borders.
- **Editorial Restraint + Real-Time Craft:** Generous negative space and crisp editorial typography sit alongside purposeful, custom-shaded 3D geometry that reacts subtly to scroll and pointer intent.
- **Curiosity Through Restraint:** Visitors should notice *how smoothly* the 3D `JX` artifact, shader surfaces, DOM typography, and Raycast-inspired interactions fit together—without overwhelming visual clutter, gaudy neon, or meaningless particle storms.

---

## 3. Reference Website Analysis

> **Research Note:** Reference analysis below combines verified public technical breakdowns of Lusion (`lusion.co` / `labs.lusion.co`), Active Theory, Framer, and Raycast with clearly marked engineering inferences. Runtime shader source code from proprietary production bundles was not directly inspected.

### Primary Benchmark: Lusion (`https://lusion.co/` & `https://labs.lusion.co/`)

| Observed / Documented Pattern | Technical Mechanism | Application to Junox Labs |
| :--- | :--- | :--- |
| **Single Fullscreen Persistent Canvas** | One fixed WebGL `<canvas>` persists across sections and routes rather than mounting separate contexts per section. | Mount one persistent WebGL stage in `BaseLayout.astro` that morphs smoothly from Hero through Footer. |
| **Reflow-Free DOM ↔ WebGL Sync** | Avoids `getBoundingClientRect()` inside `rAF`; caches DOM rects on resize and maps scroll progress (`uScrollProgress`, `uVelocity`) directly into GLSL uniforms. | Use `Lenis` + `ScrollTrigger` + `ResizeObserver` cached bounds to anchor WebGL previews cleanly without layout thrashing. |
| **Custom GLSL Materials over Stock PBR** | Replaces heavy generic PBR scenes with custom vertex/fragment shaders (Fresnel rim lighting, chromatic dispersion, noise-based displacement). | Build a custom GLSL glass/anisotropic-metal shader for the 3D `JX` artifact and a procedural volumetric substrate shader. |
| **Framed Interactive Focal Stage** | Clean minimalist typography balances a central or asymmetric interactive 3D focal object with generous dark/neutral breathing room. | Keep Hero typography disciplined beside a sculpted 3D `JX` centerpiece rather than flooding the entire screen with 3D noise. |
| **Zero-GC Real-Time Render Loop** | Pre-allocates `Vector3`, `Matrix4`, `Color`, and uniform objects outside `rAF` and avoids scene traversal per frame. | Enforce strict zero-allocation updates inside the unified `gsap.ticker` loop for consistent 60–120fps motion. |
| **R&D Credibility (`labs.lusion.co`)** | Uses real-time browser craft itself as proof of engineering mastery rather than just listing capabilities in text. | Use the site's WebGL, shaders, and keyboard command interface as living demonstrations of Junox Labs' engineering range. |

### Secondary References

- **Framer (`framer.com`):** Scroll-progress typography reveals, weighted spring/ease damping, high-contrast editorial scale, and seamless scroll-coupled visual storytelling.
- **Raycast (`raycast.com`):** Precision dark-mode surfaces, subtle tactile borders, crisp monospace micro-labels, and instant keyboard-first command palettes (`⌘K`, shortcut keycaps, instant filtering).
- **Active Theory (`activetheory.net`):** Disciplined atmospheric lighting, mood continuity between chapters, and performance-conscious GPU abstraction across desktop and mobile.

---

## 4. Visual Identity Direction

- **Aesthetic Tone:** *Architectural Computational Laboratory* — deep obsidian voids, hairline structural rules, precision telemetry typography, and sculptural cyan-to-violet optical accents derived authentically from the existing `JX` emblem (`src/assets/jx-mark.png`).
- **Logo Fidelity Rules:**
  - Preserve the interlocking left `J`-chevron and right `<`-chevron geometry and cyan-to-violet identity without inventing a replacement logo.
  - Use the clean derived vector SVG (`src/assets/brand/jx-mark.svg`) for UI chrome/favicons, while reserving the original PNGs (`junox-wordmark.png`, `jx-mark.png`) as untouched reference assets (never using the smoky `junox-wordmark.png` at small header scale).
  - Integrate `src/assets/h1.png` (founder portrait of Thanuja Bandara) cleanly in the Founder Experience with Astro `<Image />` optimization.

---

## 5. Typography Direction

- **Type Pairing:**
  - **Display (`--font-display`):** `Space Grotesk` — geometric, architectural, engineered character with tight tracking (`-0.03em` to `-0.035em`) for expressive oversized statements.
  - **Body (`--font-sans`):** `Inter` — clean neutral legibility at `16px–20px` (`line-height: 1.6`, max `65ch` measure).
  - **Technical Metadata (`--font-mono`):** `JetBrains Mono` — used sparingly for section indices (`01`–`07`), domain tags, keyboard shortcut caps, and telemetry labels.
- **Typographic Choreography:**
  - Keep `<h1>` and critical headings immediately readable on first paint (never trapped at `opacity: 0` pre-JS).
  - Explore restrained scroll-linked opacity/luminance shifts (e.g., Framer-style word/line contrast progression in editorial narrative moments) without sacrificing legibility or motion comfort.
- **Self-Hosted Font Pipeline:** Bundle subsetted WOFF2 variable fonts (`@fontsource-variable` or local `/public/fonts`) with `font-display: swap` and post-load `ScrollTrigger.refresh()`.

---

## 6. Colour and Material Direction

- **Surface & Ink System:**
  - Primary Canvas: `#07090e` (Obsidian Void)
  - Elevated Surfaces: `#0d111a` and `#141a26`
  - Primary Ink: `#edf1f8` (>14:1 contrast) | Secondary Ink: `#a6b3c9` | Muted Telemetry: `#76849d`
- **Brand Optical Spectrum (Derived from `JX`):**
  - Left Channel: Cyan (`#06f0ff`) → Electric Blue (`#19a8ff` / `#5294ff`)
  - Right Channel: Indigo (`#5b5cf6`) → Violet (`#8b5cf6` / `#b05cff`)
  - Analytical Accent: Emerald-Teal (`#2dd4bf`) for data/telemetry accents.
- **3D & Shader Material Direction:**
  - **Dark Optical Glass / Anisotropic Metal:** Subtle dark dielectric base with crisp Fresnel cyan-to-violet edge highlights and subtle internal refraction/dispersion—avoiding flat plastic PBR or overly bright neon blooms.
  - **Atmosphere:** Procedural gradient noise field in GLSL using smooth `oklab`-inspired luminance transitions so section backgrounds breathe without banding or hard seams.

---

## 7. WebGL Opportunities & Prioritization

| Technique | Visual & Spatial Role | Implementation | Difficulty | GPU Cost | Priority |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1. Custom 3D `JX` Hero Emblem** | Extruded, beveled dual-stroke 3D `JX` sculpture with Fresnel chromatic edge & subtle internal depth. | Three.js `ExtrudeGeometry` (derived from `jx-mark.svg`) + custom GLSL `ShaderMaterial`. | Medium | Low–Medium | **P0 — Implement** |
| **2. Procedural Volumetric Substrate** | Deep continuous ambient shader plane with subtle simplex/fbm light flow reacting to scroll & pointer. | Fullscreen quad (`PlaneGeometry`) + fragment GLSL (`uTime`, `uScroll`, `uVelocity`). | Low–Medium | Low | **P0 — Implement** |
| **3. Scroll-Driven Camera & Emblem Morph** | Smooth camera drift, rotation, and scale shift transitioning Hero `JX` into the Company narrative plane. | GSAP `ScrollTrigger` scrubbing mutable stage state uniforms. | Medium | Low | **P0 — Implement** |
| **4. Mouse-Responsive Light & Inertia** | Damped quaternion tilt and specular rim highlight tracking pointer velocity on desktop. | `gsap.quickTo` / damped lerp into `uPointer` uniform. | Low | Negligible | **P0 — Implement** |
| **5. DOM-Synced Product Media Planes** | Project visuals rendered with subtle UV wave/velocity shear & hover chromatic shift anchored to gallery DOM slots. | Three.js textured planes synced to `ResizeObserver`-cached rects + custom fragment shader. | High | Medium | **P1 — Implement (Desktop/Mid+)** |
| **6. Structured Capabilities Manifold** | Single GPU-instanced point/lattice field morphing cleanly across Systems → AI/Data → Experimental states. | `BufferGeometry` + `Points` / `InstancedMesh` with vertex-shader state interpolation. | Medium–High | Low–Medium | **P1 — Selective** |
| **7. Ping-Pong FBO Fluid Cursor Trail** | Multi-pass advection/displacement trail behind pointer (Lusion-style). | 1/4-res ping-pong `WebGLRenderTarget`s. | High | Medium–High | **P2 — Optional Desktop-High Only** |
| **8. Heavy Post-Processing (`EffectComposer`)** | Multi-pass bloom, DOF, SSAO. | `EffectComposer` + render passes. | Medium | High (fill-rate) | **Reject / Defer** (bake glow analytically in shaders) |
| **9. Full 3D Procedural Worlds/Rooms** | Navigable terrain or architectural interiors. | Complex scene graphs + `.glb` assets. | High | High | **Reject** (distracts from editorial clarity) |

---

## 8. Recommended Graphics Architecture

- **Engine:** **Tree-shaken Vanilla Three.js (`three`) + Custom GLSL Shaders** orchestrated by a dedicated TypeScript `StageEngine` mounted once in `BaseLayout.astro`, **rather than** wrapping the entire site in React Three Fiber.
- **Why:** Astro's page structure is HTML-first with isolated React islands. A dedicated Three.js controller binds directly to the existing `gsap.ticker` + `Lenis` clock (zero dual-`rAF` contention, zero `react-reconciler` overhead, zero React re-renders during scroll, and strict Zero-GC uniform updates).
- *(Full technical breakdown in `docs/TECHNICAL_ARCHITECTURE.md`.)*

---

## 9. Animation Architecture

- **Single Master Clock:** `gsap.ticker` drives both `Lenis.raf()` and `StageEngine.render()`.
- **Dual-Layer Choreography:**
  1. **DOM Layer:** `GSAP` + `ScrollTrigger` handles editorial typography entrances, hairline rule draws, and smooth UI reveals using GPU-composited `transform`/`opacity` only.
  2. **WebGL Layer:** `ScrollTrigger` updates normalized global progress (`0..1`), per-section progress, and scroll velocity on a mutable `StageState` object read directly by GLSL uniforms every frame.

---

## 10. Proposed Interaction Patterns

1. **Hero (`01`):** Pointer-tilted 3D `JX` sculpture with responsive Fresnel light sweep + click/scroll handoff.
2. **Company Story (`02`):** Continuous scroll transition where the `JX` emblem recedes/unfolds into the ambient laboratory field while editorial typography and the three-pillar philosophy ledger reveal.
3. **Interactive Product Showcase (`03`):** Replace static 3-column card boxes with an asymmetric interactive showcase featuring domain filtering, WebGL-enhanced preview transitions (or fallback `<Picture />`), and an accessible deep-linkable `<dialog>` Project Inspector preserving scroll position.
4. **Capabilities & Technology (`04`):** Interactive pillar exploration paired with the structured WebGL lattice/manifold shifting topology as users inspect *Systems & Applications*, *Intelligence & Data*, and *Experimental R&D*.
5. **Founder Experience (`05`):** Editorial portrait (`h1.png`) framed with architectural depth and concise engineering leadership narrative (not a personal portfolio takeover).
6. **Interactive Contact (`06`):** Raycast-inspired tactile keyboard + command bar (`1–4` tracks, `E` compose, `C` copy email, `Esc` reset) backed by standard accessible `<form>` semantics and `ContactTransport`.
7. **Footer & Newsletter (`07`):** Refined colophon + progressive newsletter island.

---

## 11. Performance Strategy

- **Bundle Discipline:** Lazy-load `three` via dynamic `import()` (`client:idle` / post-LCP) so initial HTML, CSS, and Hero `<h1>` paint immediately with zero WebGL blocking.
- **Zero-GC Frame Loop:** Pre-allocate all Three.js math objects (`Vector2`, `Vector3`, `Quaternion`, `Color`) and never allocate inside `tick()`.
- **Device Tiering (`GpuTier`):** Probe WebGL2 availability, `hardwareConcurrency`, `saveData`, and `prefers-reduced-motion` before spinning up shaders; dynamically cap DPR (`<= 2` desktop, `<= 1.5` mobile) and drop optional passes (fluid trail / DOM-synced quads) on constrained GPUs.
- **Visibility & Idle Pause:** Automatically pause rendering when `document.hidden === true` or when pointer/scroll velocity settles to zero (on static-frame sections).

---

## 12. Responsive and Mobile Strategy

- **Desktop (`>= 1024px`, fine pointer):** Full persistent WebGL stage, pointer-reactive 3D `JX`, DOM-synced shader transitions, Lenis smooth wheel scrolling.
- **Tablet (`768px–1023px`):** Balanced 3D scale, reduced DPR (`<= 1.5`), adapted editorial grid spacing.
- **Mobile (`< 768px`, coarse pointer):** Native touch momentum preserved (`syncTouch: false`); lightweight procedural shader backdrop + compact 3D `JX` or crisp vector/CSS fallback depending on tier; thumb-friendly stacked contact shortcuts instead of cramped keycaps.

---

## 13. Accessibility Considerations

- **Reduced Motion (`prefers-reduced-motion: reduce`):** Disables Lenis, scroll-scrubbed camera motion, and continuous shader loops; renders static high-contrast DOM + crisp static `JX` vector/frame at `opacity: 1`.
- **Semantic HTML & Landmarks:** Preserve single `<main>`, sibling `<header>` / `<footer>`, sequential headings (`<h1>` → `<h2>` → `<h3>`), skip links, and `aria-hidden="true"` on the decorative WebGL `<canvas>`.
- **Keyboard & Assistive Tech:** Native `<dialog>` focus trapping for project details and full keyboard/screen-reader parity for the Raycast-inspired contact deck.

---

## 14. Existing Repository Audit

*(Audited directly against repository files as of commit `8f5b6c8` plus uncommitted working-tree Phase 4 updates.)*

### A. Already Implemented & Reusable
- **Build Core:** Astro `7.5.2`, `@astrojs/react` `7.1.10`, `@astrojs/sitemap` `3.7.8`, Tailwind CSS `4.3.5` (`@tailwindcss/vite`), TypeScript `5.8.2` (`strict: true`).
- **Content & Data:** Typed Content Collections (`src/content.config.ts`) with 5 balanced dummy projects (`FocusDock` as one peer among `Veridian Inference`, `Strata Analytics`, `Kinetix Mesh`, `Aether Field`), 3 capability pillars, `src/data/site.ts`, `src/data/founder.ts`, `src/data/contact-commands.ts`, `src/lib/seo/jsonld.ts`, `src/lib/contact/transport.ts`.
- **Scroll Core:** `src/lib/animation/scroll-engine.ts` and `gsap-setup.ts` cleanly integrate `Lenis` (`autoRaf: false`) with `GSAP` (`lagSmoothing(0)`, `ScrollTrigger.update`), `prefers-reduced-motion` runtime listener, `setScrollLocked()`, and anchor scroll handling.
- **Brand Assets:** Untouched originals in `src/assets/` (`h1.png`, `junox-wordmark.png`, `jx-mark.png`) plus faithful vector `src/assets/brand/jx-mark.svg`.

### B. Needs Architectural Improvement / Redesign
1. **No WebGL Canvas or `StageBridge`:** `BaseLayout.astro` only renders a static CSS `.lab-grid-backdrop`; there is no shared `<canvas>`, no `StageEngine`, and no `ResizeObserver` DOM-rect cache.
2. **Skeletal Section Shells (Sections 3–7):** `SelectedWorkSection.astro`, `CapabilitiesSection.astro`, `FounderSection.astro`, `ContactSection.astro`, and `FooterSection.astro` remain initial card/form placeholders and contain zero React islands yet (`ProductGalleryIsland`, `KeyboardContactIsland`, `NewsletterIsland` not built).
3. **Initial Hero & Company Implementations:** Per project direction, `HeroSection.astro` / `JxComposition.astro` (CSS-3D SVG) and `CompanyIntroSection.astro` (currently modified in the uncommitted working tree) are early implementations—not final Lusion-caliber WebGL designs—and will evolve onto the shared WebGL stage.
4. **Hard Section Borders:** Sections 3–7 currently use hard `border-t` separators, reinforcing a stacked-block feel instead of one continuous environment.

### C. Missing Dependencies (Not Installed in Prompt 01)
- `three` and `@types/three` (required for Prompt 02+ WebGL implementation).
- Optional: `@fontsource-variable/space-grotesk`, `@fontsource-variable/inter`, `@fontsource-variable/jetbrains-mono` for local bundled typography (currently `global.css` references these font families with system fallbacks).

### D. Architectural Limitations for WebGL Integration
- **Working-Tree Uncommitted Phase 4 Edits:** `CompanyIntroSection.astro` and `section-hooks.ts` currently have uncommitted modifications in git; resolve/commit or reconcile cleanly before starting Prompt 02.
- **Strict Scroll-Frame Discipline:** Any React islands mounted inside `SelectedWork` or `Contact` must trigger `StageBridge.invalidateRects()` + `refreshScrollTriggers()` after layout-changing filters/expansions to prevent WebGL quad misalignment.

---

## 15. Recommended Technical Stack

| Layer | Technology | Role & Justification |
| :--- | :--- | :--- |
| **Static Shell & Routing** | Astro (`7.5.2`) | Zero-JS HTML baseline, Content Collections, `<Image />` optimization, clean island boundaries. |
| **Interactive UI Islands** | React (`19.3.1`) | Strictly for stateful UI islands (Product Gallery + `<dialog>` Inspector, Raycast Keyboard Contact, Newsletter). |
| **Styling** | Tailwind CSS v4 | CSS-first `@theme` tokens, fluid `clamp()`, zero runtime overhead. |
| **Scroll & Choreography** | Lenis + GSAP (`ScrollTrigger`) | Existing unified `gsap.ticker` clock driving DOM timelines and WebGL uniforms in lockstep. |
| **3D & Shaders** | Vanilla `three` + GLSL (`.vert`/`.frag?raw`) | Persistent fullscreen WebGL canvas without R3F reconciler overhead; custom shaders and instanced geometry. |

---

## 16. Major Technical Risks

1. **WebGL ↔ DOM Scroll Desync:** Prevented by keeping `Lenis` (`autoRaf: false`) + `ScrollTrigger` + `Three.js` on the single `gsap.ticker` loop and caching DOM rects outside `tick()`.
2. **Mobile Thermal Throttling & Memory Pressure:** Mitigated by `GpuTier` detection, DPR capping, zero `EffectComposer` multi-pass overhead, and clean WebGL fallback.
3. **Hero LCP Regression from WebGL Loading:** Mitigated by rendering Hero `<h1>` immediately in static Astro HTML and lazy-loading `three` post-first-paint (`requestIdleCallback` / `client:idle`) with a crisp CSS/SVG initial substrate.
4. **React Island Hydration Shifting Downstream Coordinates:** Mitigated by reserving container heights/aspect ratios and calling debounced `ScrollTrigger.refresh()` + `StageBridge.syncRects()`.
5. **Context Loss (`webglcontextlost`):** Mitigated by attaching `webglcontextlost` / `webglcontextrestored` listeners and gracefully falling back to the CSS/SVG architectural layer if GPU recovery fails.

---

## 17. Proposed Visual Journey Through the Website

| Chapter | DOM Focus | Persistent WebGL Stage Evolution |
| :--- | :--- | :--- |
| **01. Hero** | Oversized statement + concise intro + action cue | Sculpted 3D `JX` artifact floating in obsidian light field; pointer-reactive Fresnel rim; subtle chromatic depth. |
| **02. Company** | Asymmetric laboratory thesis + 3-part ruled philosophy ledger | Camera pulls gently back/tracks downward; `JX` geometry dissolves/recedes into subtle structural grid planes & warm-to-cool volumetric light. |
| **03. Selected Work** | Interactive multi-domain showcase + `<dialog>` inspector | Subtle textured WebGL preview planes (desktop) with velocity shear + hover distortion; background hue shifts smoothly to match focused project accent. |
| **04. Capabilities** | Interactive 3-pillar engineering explorer | Structured GPU point-lattice/manifold morphing between geometric grid (Systems), clustered neural/data topology (AI/Data), and wave interference (R&D). |
| **05. Founder** | Thanuja Bandara (`h1.png`) editorial profile | WebGL stage calms to soft ambient depth and dim architectural lines so photography and editorial narrative command focus. |
| **06. Contact** | Raycast-inspired tactile keyboard + command form | Subtle key-press ripple/pulse reflected in background light field when command tracks (`1–4`) are triggered. |
| **07. Footer** | Colophon, navigation, newsletter island | Light field settles into quiet dark horizon; render loop throttles/pauses at rest. |

---

## 18. Recommendations for the Next Development Phase (Prompt 02)

Implement the **Persistent WebGL Stage Foundation & Hero 3D `JX` Prototype** cleanly in isolation before upgrading downstream sections:

1. **Install `three` and `@types/three`** (and self-hosted variable fonts if desired).
2. **Build `src/lib/webgl/` core:** `gpu-tier.ts`, `stage-bridge.ts` (typed state bus), `stage-manager.ts` (single `WebGLRenderer`, Zero-GC loop attached to `gsap.ticker`, `webglcontextlost` handling, disposal), and `shaders/ambient-field.glsl` + `shaders/jx-emblem.glsl`.
3. **Create `StageCanvas.astro`** mounted once in `BaseLayout.astro` behind `<main>`, replacing the static `.lab-grid-backdrop` gracefully (keeping `.lab-grid-backdrop` as the instant pre-WebGL / fallback substrate).
4. **Upgrade the Hero `JX` Artifact:** Convert the `jx-mark.svg` two-stroke vector geometry into a sculpted, beveled 3D `JX` mesh with custom Fresnel/chromatic GLSL material and scroll handoff into `#company`—leaving Sections 3–7 untouched until Prompt 03+.
