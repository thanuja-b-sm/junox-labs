# Junox Labs — Technical Architecture & WebGL Engineering Blueprint

> **Document Status:** Research & Planning Only (Prompt 01)  
> **Companion Document:** [CREATIVE_DIRECTION.md](./CREATIVE_DIRECTION.md)

---

## 1. System Overview & Architectural Boundaries

Junox Labs is engineered as an **Astro Static-First Islands Document** layered over a **Single Persistent WebGL Stage**:

- **HTML/SEO Layer (Astro):** Renders all editorial copy, semantic landmarks, JSON-LD metadata, and `<Image />` assets to static HTML with zero initial React JS overhead.
- **Interactive UI Layer (React 19 Islands):** Hydrates strictly for stateful UI widgets (`ProductGalleryIsland`, `KeyboardContactIsland`, `NewsletterIsland`) using `client:visible`.
- **Scroll & Motion Clock (Lenis + GSAP ScrollTrigger):** Owns smooth wheel inertia, section timelines, and a single master `requestAnimationFrame` clock (`gsap.ticker`).
- **Graphics Layer (Vanilla `three` + Custom GLSL):** A single fixed fullscreen `<canvas>` driven synchronously by `gsap.ticker` and controlled via a zero-allocation `StageState` bridge.

```mermaid
flowchart TB
  subgraph Clock["Unified Master Clock (gsap.ticker)"]
    Lenis["Lenis (Wheel Inertia)"] -->|"scroll event"| ST["GSAP ScrollTrigger"]
    ST -->|"uScrollProgress, uVelocity, uSection"| Bridge["StageBridge (Mutable State + Events)"]
    Pointer["Pointer Listener (quickTo / Damped)"] -->|"uPointer, uPointerVel"| Bridge
    React["React Islands (Gallery / Contact)"] -->|"Domain Focus / Key Impulse"| Bridge
  end

  subgraph Render["Single Persistent WebGL Stage"]
    Bridge -->|"Zero-GC Uniform Read"| Director["SceneDirector"]
    Director --> Ambient["Ambient Substrate Pass (GLSL)"]
    Director --> HeroJX["3D JX Sculpture (ExtrudeGeometry + Fresnel GLSL)"]
    Director --> WorkPlanes["DOM-Synced Project Media Quads"]
    Director --> Manifold["Capabilities Instanced Manifold"]
  end

  subgraph DOM["Astro Document Layer"]
    HTML["Static Editorial Sections (01-07)"]
    Islands["client:visible React Islands"]
  end
```

---

## 2. Astro and React Responsibilities

| Concern | Owner | Rationale |
| :--- | :--- | :--- |
| Document shell, `<head>`, JSON-LD, sitemap | **Astro** (`BaseLayout.astro`) | Zero client JS; optimal crawlability and instant LCP. |
| Static editorial sections (`Hero` copy, `Company`, `Founder` layout) | **Astro** (`.astro`) | No React hydration cost for typography or layout containers. |
| Persistent WebGL `<canvas>` host & lazy loader | **Astro** (`StageCanvas.astro`) + **Vanilla TS** (`three`) | Decouples WebGL startup from React hydration; loads `three` post-paint via `requestIdleCallback`. |
| Interactive Product Gallery + `<dialog>` Inspector | **React Island** (`client:visible`) | Manages filter tabs, search/category state, focus restoration, and URL state sync (`?project=`). |
| Raycast-inspired Contact Keyboard + Form | **React Island** (`client:visible`) | Manages keycap shortcuts, command palette state, validation, and `ContactTransport`. |
| Newsletter Form | **React Island** (`client:visible`) | Manages async submission state cleanly. |

---

## 3. Three.js vs. React Three Fiber (R3F) Evaluation

### Architectural Evaluation
- **Why R3F + Drei are attractive:** Declarative JSX scene trees, automatic disposal on unmount, Drei helpers (`shaderMaterial`, `PerformanceMonitor`, `Environment`).
- **Why Vanilla `three` is recommended for Junox Labs' Persistent Stage:**
  1. **Astro Architecture Fit:** Because Astro is not a React SPA, mounting the entire fullscreen WebGL background inside React forces `react-dom` + `react-reconciler` + `@react-three/fiber` + `@react-three/drei` onto the critical path (or duplicates React hydration outside the UI islands).
  2. **Single `rAF` Loop Integrity:** R3F uses its own internal `frameloop` scheduler by default. Synchronizing `Lenis` + `GSAP ScrollTrigger` + `Three.js` without frame-tearing requires disabling R3F's loop (`frameloop="never"`) and manually calling `advance()` from `gsap.ticker`—negating much of R3F's convenience while keeping its ~45–80 KB+ gzipped runtime cost.
  3. **Zero-GC Imperative Control:** Lusion-style scroll synchronization mutates `ShaderMaterial` uniforms, quaternions, and camera matrices directly in-place inside `tick()`. Vanilla `three` exposes direct typed references without reconciler diffing.

### Escape Hatch for R3F
If a future **individual product detail view** (e.g., an interactive 3D hardware/desktop configurator inside a modal or `/work/[slug]` route) requires complex React UI-to-3D bindings, `@react-three/fiber` + `@react-three/drei` can be lazy-loaded **exclusively inside that isolated island** while the global background stage remains lightweight vanilla `three`.

---

## 4. Shared Persistent Canvas Strategy

- **Single Context Rule:** Only **one** `THREE.WebGLRenderer` and one `<canvas aria-hidden="true" data-stage-canvas>` exist in `BaseLayout.astro` (`position: fixed; inset: 0; z-index: 0; pointer-events: none`).
- **Continuous Scene Evolution:** Instead of mounting/unmounting canvases per section, a `SceneDirector` orchestrates sub-scenes (`HeroJxScene`, `AmbientFieldScene`, `WorkMediaScene`, `CapabilitiesManifoldScene`) inside one `THREE.Scene` (or cleanly blended layer groups) using visibility/opacity/scale/camera interpolation driven by normalized scroll ranges.
- **Z-Layering Order:**
  - `z-0`: `.lab-grid-backdrop` (instant SSR CSS fallback) + `#stage-canvas` (WebGL)
  - `z-10`: `<main>` Astro editorial sections & React islands
  - `z-40`: `HeaderNav.astro`
  - `z-50`: Native `<dialog>` Project Inspector (top-layer, locks Lenis while open)

---

## 5. GSAP, ScrollTrigger & Lenis Integration

Our existing `src/lib/animation/scroll-engine.ts` already implements the correct unified clock foundation:

```ts
// Master Loop (existing pattern extended for StageManager)
lenis.on('scroll', ScrollTrigger.update);

gsap.ticker.add((timeSec, deltaMs) => {
  lenis?.raf(timeSec * 1000);       // 1. Update smooth scroll position
  stageBridge.sampleScroll();         // 2. Compute velocity & damped scroll values
  stageManager?.render(timeSec, deltaMs); // 3. Render WebGL frame in exact sync
});

gsap.ticker.lagSmoothing(0);
```

### ScrollTrigger ↔ WebGL Mapping
- A global `ScrollTrigger` (`trigger: document.body, start: 'top top', end: 'bottom bottom'`) writes normalized global progress (`0..1`) and `self.getVelocity()` into `stageState.scroll`.
- Individual per-section `ScrollTrigger`s (`#hero`, `#company`, `#work`, `#capabilities`, `#founder`, `#contact`, `#footer`) write `stageState.sections[id].progress` (`0..1`) and active chapter blending weights (`uSectionWeights`), avoiding expensive DOM queries per frame.

---

## 6. Scene Lifecycle & Memory Management

```mermaid
stateDiagram-v2
  [*] --> Probing: Page Idle (requestIdleCallback)
  Probing --> FallbackCSS: Tier 0 / Reduced Motion / No WebGL2
  Probing --> Initializing: Tier 1-3 Supported
  Initializing --> Active: Shaders Compiled & Geometries Built
  Active --> Paused: Tab Hidden OR Idle > 2.5s
  Paused --> Active: Scroll / Pointer / Resize / Visible
  Active --> ContextLost: webglcontextlost
  ContextLost --> Active: webglcontextrestored
  ContextLost --> FallbackCSS: Recovery Failed
  Active --> Disposed: Page Unload / Astro Swap
  Disposed --> [*]
```

### Strict Disposal Contract
Every scene module implements a `StageModule` interface:
- `init(context: StageContext): void` — allocates geometries, materials, and pre-allocated scratch vectors.
- `onResize(width: number, height: number, dpr: number): void` — updates projection/aspect uniforms and cached DOM bounds.
- `update(state: ReadonlyStageState, timeSec: number, dt: number): void` — Zero-GC in-place uniform/transform mutation.
- `dispose(): void` — explicitly calls `.dispose()` on every `BufferGeometry`, `Material`, `Texture`, and `WebGLRenderTarget`.

---

## 7. Component Communication & DOM-to-WebGL Sync

### `StageBridge` (Zero-React-Re-Render State Bus)
Communication between Astro DOM elements, React islands, GSAP, and Three.js uses a lightweight singleton module (`src/lib/webgl/stage-bridge.ts`):

1. **Continuous High-Frequency State (Mutable Object, Never React State):**
   - `scrollProgress`, `scrollVelocity`, `pointerX`, `pointerY`, `pointerVelocity`, `activeSectionIndex`, `sectionProgressMap`.
2. **Discrete Low-Frequency Events (`CustomEvent` / Typed Listeners):**
   - `work:hover` (`slug`, `accentColor`, `active`) — shifts ambient GLSL tint and triggers subtle shader focus on desktop.
   - `work:select` (`slug`) — pauses Lenis (`setScrollLocked(true)`) and dims/throttles background stage while `<dialog>` is open.
   - `contact:impulse` (`trackId`, `key`) — triggers a subtle radial light pulse in the ambient shader when a Raycast contact key is pressed.
3. **Reflow-Free DOM Rect Sync (For WebGL Media Planes in Section 03):**
   - Anchored DOM slots carry `data-webgl-media="<slug>"`.
   - `ResizeObserver` + `document.fonts.ready` + `ScrollTrigger` refresh events measure `offsetTop` / `getBoundingClientRect()` **only on resize/layout change**, storing document-space bounds (`top`, `left`, `width`, `height`).
   - During `tick()`, screen Y is computed purely via arithmetic (`cachedDocTop - currentScrollY`) — **zero** layout reflows inside `requestAnimationFrame`.

---

## 8. Asset Management

- **3D `JX` Geometry:** Derived at build/init from the exact vector coordinates of `src/assets/brand/jx-mark.svg` using `THREE.SVGLoader` (or pre-extracted typed `THREE.Shape` paths for the two interlocking strokes) extruded with crisp bevels—requiring **zero** `.glb` network fetches for the Hero centerpiece!
- **Shaders:** Stored as standalone `.vert` / `.frag` files under `src/lib/webgl/shaders/` and imported cleanly via Vite's native `?raw` suffix (`import heroFrag from './shaders/jx-emblem.frag?raw'`).
- **Project Textures & Founder Portrait:** Optimized via Astro `astro:assets` (`<Picture />` / `<Image />`) into AVIF/WebP; WebGL media planes lazily load textures via `THREE.TextureLoader` only for `Tier >= 2` desktop viewports when `#work` approaches (`IntersectionObserver` rootMargin `600px`) and cap max texture dimension at `1024px` (`anisotropy <= 4`).
- **Original PNG Brand Assets:** `src/assets/h1.png` feeds the Founder section via Astro `<Image />`; `junox-wordmark.png` and `jx-mark.png` remain untouched source references.

---

## 9. Performance Optimization Budget

| Metric / Resource | Target Budget | Enforcement Mechanism |
| :--- | :--- | :--- |
| **LCP** | `< 1.8s` | Static HTML Hero `<h1>` + CSS; `three` dynamically imported after `requestIdleCallback`. |
| **INP** | `< 100ms` | Zero React hydration on scroll; passive pointer listeners; `quickTo` damping. |
| **CLS** | `0.00` | Explicit `aspect-ratio` / `min-height` containers on all islands and media slots. |
| **Draw Calls** | `<= 12` active | Procedural fullscreen quad (1), `JX` two-stroke mesh (2), instanced capabilities manifold (1), visible project quads (<= 6). |
| **Pixel Ratio (DPR)** | `min(dpr, 2)` Desktop / `1.5` Mobile | Prevents 3×/4× Retina fragment shader fill-rate collapse. |
| **GC Allocations in `tick()`** | `0` objects/frame | Pre-allocated scratch `Vector2`/`Vector3`/`Color`/`Euler` instances at module scope. |
| **Idle Power Draw** | `0` GPU frames when idle | Auto-pause `renderer.render()` after 2.5s of zero scroll/pointer delta if no ambient shader requires continuous motion, and instant pause on `document.hidden`. |

---

## 10. Device Tiering & Fallback Strategy

`src/lib/webgl/gpu-tier.ts` classifies the runtime before loading Three.js:

| Tier | Criteria | Experience Delivered |
| :--- | :--- | :--- |
| **Tier 0 (Fallback)** | `prefers-reduced-motion: reduce`, `navigator.connection.saveData === true`, `hardwareConcurrency <= 2`, or no WebGL2. | **0 KB `three` downloaded.** Instant `.lab-grid-backdrop` CSS substrate + crisp static SVG `JX` emblem (`JxComposition`) + native `<Picture />` project visuals. |
| **Tier 1 (Lightweight Mobile / Low-Power)** | Mobile / coarse pointer or constrained GPU (`DPR <= 1.5`). | Procedural ambient GLSL substrate + simplified `JX` geometry (no refraction multi-sampling, no DOM-synced video/media quads; native `<Picture />` used for `#work`). |
| **Tier 2 (Standard Desktop / Tablet)** | Desktop / mid-tier GPU (`DPR <= 2`). | Full procedural ambient field, sculpted Fresnel/chromatic 3D `JX`, pointer inertia, capabilities manifold, and DOM-synced hover shader planes. |
| **Tier 3 (High-End Desktop)** | Discrete/Apple Silicon GPU at `>= 60Hz`. | Full Tier 2 features + higher manifold point density + optional 1/4-res cursor distortion pass. |

### Context Loss & Progressive Enhancement
- All project details, founder content, capabilities, and contact forms live in semantic HTML/React DOM—never trapped inside `<canvas>`.
- If `webglcontextlost` fires and cannot restore within 1.5s, `StageManager` hides `#stage-canvas`, restores `.lab-grid-backdrop` + static `JX` SVG fallback cleanly, and logs a non-blocking warning without breaking navigation or forms.
