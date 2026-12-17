# Junox Labs — WebGL Foundation Documentation

> **Phase:** Prompt 02 — WebGL Foundation & Visual Experiments  
> **Rendering Engine:** Vanilla Three.js (`three`) + Custom GLSL Shaders  
> **Clock Coordinator:** Unified GSAP Ticker + Lenis (`src/lib/animation/scroll-engine.ts`)

---

## 1. Graphics Architecture

Junox Labs uses a **single persistent fullscreen WebGL canvas** hosted once in `BaseLayout.astro` behind all HTML sections (`z-[1]`, above `.lab-grid-backdrop` at `z-0` and below `<main>` at `z-10`). Rather than creating separate `WebGLRenderer` instances per section, all visual scenes share one `WebGLRenderer`, one `THREE.Scene`, and one `THREE.PerspectiveCamera`, orchestrated by `SceneDirector`.

```text
BaseLayout.astro
 ├── .lab-grid-backdrop (z-0, SSR CSS fallback)
 ├── StageCanvas.astro (z-[1], <canvas data-stage-canvas>, pointer-events-none)
 └── <main> (z-10, Astro sections + React islands)
```

---

## 2. File Responsibilities

| File | Responsibility |
| :--- | :--- |
| `src/components/graphics/StageCanvas.astro` | Fixed fullscreen pointer-safe `<canvas>` host mounted once in `BaseLayout.astro`. |
| `src/lib/graphics/types.ts` | Shared interfaces (`GpuTierAssessment`, `ReadonlyStageState`, `StageContext`, `StageModule`). |
| `src/lib/graphics/gpu-tier.ts` | Evaluates WebGL2 capability, `prefers-reduced-motion`, `saveData`, concurrency, and coarse pointer into Tiers `0–3`. |
| `src/lib/graphics/stage-bridge.ts` | Zero-GC mutable state bus (`scrollProgress`, `dampedScrollVelocity`, `pointerX/Y`, `jxWeight`, `fieldWeight`) + discrete scene-change listener. |
| `src/lib/graphics/stage-manager.ts` | Owns `WebGLRenderer`, `PerspectiveCamera`, `ResizeObserver`, DPR cap, context-loss handlers, `visibilitychange` pause, and `.dispose()`. |
| `src/lib/graphics/scene-director.ts` | Coordinates `AmbientScene`, `SpatialFieldScene`, and `JxScene` weights smoothly across scroll progress. |
| `src/lib/graphics/scenes/ambient-scene.ts` | Experiment 01: Fullscreen procedural GLSL atmospheric substrate (`ambient.vert` + `ambient.frag`). |
| `src/lib/graphics/scenes/jx-scene.ts` | Experiment 02 + 03A: Extruded beveled 3D `JX` geometry + `createOpticalMaterial()` (`jx.vert` + `jx.frag`). |
| `src/lib/graphics/scenes/spatial-field.ts` | Experiment 03B: Structured GPU coordinate lattice (`field.vert` + `field.frag`). |

---

## 3. Renderer Lifecycle

1. **Deferred Idle Mount:** `scroll-engine.ts` schedules `mountGraphicsStage(epoch)` via `requestIdleCallback` (with `80ms` `setTimeout` fallback) so Three.js never blocks initial HTML/CSS/Hero LCP.
2. **Epoch Guard:** Each `initScrollEngine()` / `destroyScrollEngine()` increments `state.epoch`. If cleanup occurs while `import('@/lib/graphics/stage-manager')` is still resolving, the module is discarded cleanly before rendering.
3. **Renderer Configuration:**
   - `THREE.SRGBColorSpace` output color space
   - `THREE.ACESFilmicToneMapping` (`toneMappingExposure = 1.05`)
   - `alpha: true` (`setClearColor(0x000000, 0)`) so CSS `.lab-grid-backdrop` blends underneath
   - `powerPreference: 'high-performance'`, `stencil: false`
4. **Teardown:** `StageManager.dispose()` disconnects `ResizeObserver`, removes DOM/context listeners, disposes every `StageModule`, and calls `renderer.dispose()`.

---

## 4. Scene Management

`SceneDirector` manages modules implementing `StageModule`:

```ts
export interface StageModule {
  readonly id: string;
  init(context: StageContext): void;
  onResize(width: number, height: number, dpr: number): void;
  update(state: ReadonlyStageState, elapsedSec: number, deltaSec: number): void;
  dispose(): void;
}
```

During `update()`, `SceneDirector` computes smooth transitions from `stageBridge.state.scrollProgress`:
- `0.00 → 0.03`: `jxWeight = 1.0`, `fieldWeight = 0.18` (Hero focus on `JX` sculpture).
- `0.03 → 0.24`: `smoothstep` crossfades `jxWeight` (`1.0 → 0.0`) while elevating `fieldWeight` (`0.18 → 0.90`).
- `> 0.24`: `JxScene` hides (`visible = false`) to skip unnecessary draw calls while `AmbientScene` and `SpatialFieldScene` carry continuity downstream.

---

## 5. Animation Clock Integration

`src/lib/animation/scroll-engine.ts` runs **one single `gsap.ticker` callback**—no competing `requestAnimationFrame` loops:

```ts
const onTick = (timeSec: number, deltaMs: number) => {
  lenis.raf(timeSec * 1000);
  stageBridge.tickDamping(deltaMs);
  state.stageManager?.render(timeSec, deltaMs);
};

gsap.ticker.add(onTick);
gsap.ticker.lagSmoothing(0);
```

A single global `ScrollTrigger` on `document.documentElement` updates `stageBridge.setScroll(self.progress, self.getVelocity() / 1000)` cleanly without `getBoundingClientRect()` polling inside `onTick`.

---

## 6. StageBridge Communication

`stageBridge` (`src/lib/graphics/stage-bridge.ts`) decouples DOM/React from Three.js:
- **Continuous state:** Mutates primitive fields in-place inside a pre-allocated `snapshot` object (`0` per-frame GC allocations).
- **Exponential damping:** `tickDamping(deltaMs)` smooths pointer coordinates (`pointerX`, `pointerY`) and `dampedScrollVelocity` frame-rate-independently.
- **Discrete events:** `onSceneChange(listener)` notifies subscribers only when `activeScene` crosses between `'jx'` and `'ambient'`.

---

## 7. GPU Tier Strategy (`gpu-tier.ts`)

| Tier | Detection Criteria | Behavior |
| :--- | :--- | :--- |
| **Tier 0** | `prefers-reduced-motion: reduce`, `saveData: true`, or WebGL2 unavailable. | WebGL skipped (`three` not initialized); canvas hidden; `.lab-grid-backdrop` CSS fallback active. |
| **Tier 1** | Software WebGL renderer, coarse pointer (mobile/touch), `hardwareConcurrency <= 4`, or `maxTextureSize < 4096`. | `maxDpr: 1.5` (`1.25` software), `antialias: false`, `bevelSegments: 4`, `20×10` spatial field (`200` points). |
| **Tier 2** | Standard desktop WebGL2 (`hardwareConcurrency 5–7`, `maxTextureSize >= 4096`). | `maxDpr: 1.75`, `antialias: true`, `bevelSegments: 5`, `28×14` spatial field (`392` points). |
| **Tier 3** | Desktop WebGL2 (`hardwareConcurrency >= 8`, `maxTextureSize >= 8192`). | `maxDpr: 2.0`, `antialias: true`, `bevelSegments: 6`, `34×17` spatial field (`578` points). |

*Note:* Browser GPU strings (`WEBGL_debug_renderer_info`) may be masked or unavailable for privacy; `gpu-tier.ts` treats renderer hints conservatively and never claims exact hardware benchmarking.

---

## 8. Shader Experiments

### Experiment 01: Ambient Procedural Substrate (`ambient.vert` / `ambient.frag`)
- Screen-space quad (`depthTest: false`, `renderOrder: -10`) running 3-octave simplex fBm noise warped by `uTime`, `uScrollProgress`, `uScrollVelocity`, and `uPointer`.
- Layered cyan (`#06adeb`) and violet (`#8f52f5`) washes over `#07090e` with a soft vignette preserving DOM text contrast.

### Experiment 03A: Procedural Optical Material (`createOpticalMaterial` in `jx-scene.ts`, `jx.vert` / `jx.frag`)
- Reusable `ShaderMaterial` featuring view-space Fresnel edge luminance (`pow(1 - N·V, uFresnelPower)`), directional pointer specular sheen, subtle velocity-reactive micro-ripple (`jx.vert`), and smooth transition opacity.
- **Future Use:** Hero focal sculpture, interactive capability artifacts, or highlighted 3D emblems.

### Experiment 03B: Structured Spatial Field (`spatial-field.ts`, `field.vert` / `field.frag`)
- Deterministic coordinate lattice (`Points` with `aPhase` attribute) morphing via harmonic interference waves, scroll curvature, velocity vertical shear, and pointer halo displacement.
- **Future Use:** Capabilities & Technology topology visualization (`Systems` → `AI/Data` → `R&D`).

---

## 9. JX Geometry-Generation Approach

`jx-scene.ts` builds two explicit `THREE.Shape` paths (`createLeftJShape()`, `createRightChevronShape()`) directly from the verified normalized coordinates of `src/assets/brand/jx-mark.svg` / `jx-mark.png`, rather than parsing SVG XML at runtime with `SVGLoader`.

Why explicit `THREE.Shape` definitions:
1. Guarantees consistent CCW winding order and closed contours for `ExtrudeGeometry`.
2. Eliminates runtime XML DOM parsing and `SVGLoader` bundle overhead.
3. Centers the extrusion symmetrically (`geometry.translate(0, 0, -depth * 0.5)`) and adds thresholded `EdgesGeometry` bevel contours (`32deg`) for crisp machined definition.

---

## 10. Performance Safeguards

- **Zero `EffectComposer` overhead:** Optical rim lighting and glows are computed analytically inside single-pass fragment shaders.
- **Visibility pause:** `StageManager.render()` exits immediately when `document.hidden` is `true` or `isContextLost` is `true`.
- **Visibility culling:** `JxScene` skips shader/transform updates when `jxWeight <= 0.01`; `SpatialFieldScene` skips when `fieldWeight <= 0.01`.
- **DPR caps & Zero-GC loops:** Pre-allocated `Vector2` scratch instances prevent heap churn inside `tick()`.

---

## 11. Fallback Behaviour

- **WebGL Unavailable / `try-catch` Failure / Context Loss:** `enterFallback()` hides `<canvas>` (`display: none`, `data-webgl-state="fallback"`), preserving `.lab-grid-backdrop`, all HTML sections, navigation, and Lenis/GSAP DOM animations with zero uncaught errors.
- **`prefers-reduced-motion: reduce`:** `scroll-engine.ts` skips Lenis, skips pointer/scroll WebGL drivers, and marks `<canvas data-webgl-state="reduced-motion">` hidden; all DOM sections remain visible and static.

---

## 12. Adding Future Section Scenes

To add a section scene in Prompt 03+ (e.g., `WorkMediaScene` or `CapabilitiesManifoldScene`):

1. Create a class implementing `StageModule` in `src/lib/graphics/scenes/`.
2. Read section-specific progress or hover/impulse state added to `StageBridge`.
3. Register the module inside `SceneDirector` (or call `director.registerModule(new WorkScene())`), gating visibility by its active weight so off-screen scenes consume zero draw calls.
