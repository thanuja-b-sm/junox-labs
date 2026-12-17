import {
  Color,
  DoubleSide,
  Group,
  LinearFilter,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  RingGeometry,
  ShaderMaterial,
  SRGBColorSpace,
  TextureLoader,
  Vector2,
} from 'three';
import finFrag from '../shaders/architectural-fin.frag?raw';
import finVert from '../shaders/architectural-fin.vert?raw';
import echoFrag from '../shaders/founder-echo.frag?raw';
import founderFrag from '../shaders/founder.frag?raw';
import founderVert from '../shaders/founder.vert?raw';
import type { ReadonlyStageState, StageContext, StageModule } from '../types';

const PORTRAIT_BASE_WIDTH = 2.68;
const PORTRAIT_BASE_HEIGHT = 3.18;

interface FinSpec {
  x: number;
  y: number;
  z: number;
  width: number;
  height: number;
  rotY: number;
  minTier: number;
}

const ARCHITECTURAL_FINS: readonly FinSpec[] = [
  // Midground asymmetric glass blades flanking silhouette
  { x: -1.78, y: 0.05, z: -0.78, width: 0.42, height: 4.5, rotY: 0.34, minTier: 1 },
  { x: 1.82, y: -0.05, z: -0.84, width: 0.44, height: 4.6, rotY: -0.34, minTier: 1 },
  // Deep background architectural ribs
  { x: -2.65, y: 0.12, z: -1.45, width: 0.56, height: 5.2, rotY: 0.22, minTier: 2 },
  { x: 2.7, y: -0.1, z: -1.5, width: 0.58, height: 5.2, rotY: -0.22, minTier: 2 },
  // Foreground optical blades sliding gently across viewport outer flanks during camera orbit
  { x: -2.18, y: -0.08, z: 0.85, width: 0.32, height: 4.4, rotY: 0.44, minTier: 1 },
  { x: 2.22, y: 0.06, z: 0.92, width: 0.32, height: 4.4, rotY: -0.44, minTier: 1 },
];

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Phase 07: "The Living Aperture" — Full-viewport 3D Founder Installation.
 * Combines a borderless custom-shader sculpted portrait, recessed depth-echo
 * refraction layer, monumental dark-glass Fresnel architectural monoliths,
 * and an off-axis optical ring driven by scroll-based camera choreography.
 */
export class FounderScene implements StageModule {
  readonly id = 'founder';

  private context: StageContext | null = null;
  private root: Group | null = null;

  private portraitMaterial: ShaderMaterial | null = null;
  private echoMesh: Mesh | null = null;
  private echoMaterial: ShaderMaterial | null = null;
  private finMaterial: ShaderMaterial | null = null;
  private readonly finMeshes: Array<{ mesh: Mesh; baseX: number; baseZ: number }> = [];

  private opticalRing: Mesh | null = null;
  private opticalRingMat: MeshBasicMaterial | null = null;
  private horizonRing: Mesh | null = null;
  private horizonRingMat: MeshBasicMaterial | null = null;

  private textureRequested = false;
  private textureReady = false;
  private isDisposed = false;

  private worldVisibleHeight = 3.99;

  private readonly disposables: Array<{ dispose: () => void }> = [];
  private readonly pointerScratch = new Vector2();
  private readonly accentCyan = new Color(0x38bdf8);
  private readonly accentIndigo = new Color(0x818cf8);
  private readonly tempColor = new Color();

  init(context: StageContext): void {
    this.isDisposed = false;
    this.textureRequested = false;
    this.textureReady = false;
    this.context = context;
    const root = new Group();
    root.name = 'LivingApertureFounderStage';
    root.visible = false;
    this.root = root;

    const segsX = context.tier.tier >= 2 ? 32 : 16;
    const segsY = context.tier.tier >= 2 ? 36 : 18;

    // 1. Primary borderless sculpted portrait plane
    const portraitGeo = new PlaneGeometry(PORTRAIT_BASE_WIDTH, PORTRAIT_BASE_HEIGHT, segsX, segsY);
    const portraitMat = new ShaderMaterial({
      vertexShader: founderVert,
      fragmentShader: founderFrag,
      transparent: true,
      depthWrite: true,
      uniforms: {
        uTexture: { value: null },
        uHasTexture: { value: 0 },
        uTime: { value: 0 },
        uOpacity: { value: 0 },
        uReveal: { value: 0 },
        uProgress: { value: 0 },
        uStoryProgress: { value: 0 },
        uPointer: { value: new Vector2(0, 0) },
      },
    });
    const portraitMesh = new Mesh(portraitGeo, portraitMat);
    portraitMesh.name = 'FounderPortraitSculpture';
    portraitMesh.renderOrder = 3;

    this.portraitMaterial = portraitMat;
    this.disposables.push(portraitGeo, portraitMat);
    root.add(portraitMesh);

    // 2. Recessed depth-echo refraction plane behind subject (Tier 2+)
    if (context.tier.tier >= 2) {
      const echoGeo = new PlaneGeometry(PORTRAIT_BASE_WIDTH * 1.07, PORTRAIT_BASE_HEIGHT * 1.07, 8, 8);
      const echoMat = new ShaderMaterial({
        vertexShader: founderVert,
        fragmentShader: echoFrag,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTexture: { value: null },
          uHasTexture: { value: 0 },
          uTime: { value: 0 },
          uProgress: { value: 0 },
          uStoryProgress: { value: 0 },
          uOpacity: { value: 0 },
          uPointer: { value: new Vector2(0, 0) },
        },
      });
      const echoMesh = new Mesh(echoGeo, echoMat);
      echoMesh.position.set(0, 0.02, -0.56);
      echoMesh.renderOrder = 1;

      this.echoMesh = echoMesh;
      this.echoMaterial = echoMat;
      this.disposables.push(echoGeo, echoMat);
      root.add(echoMesh);
    }

    // 3. Monumental Vertical Dark-Glass Architectural Blades
    const finMat = new ShaderMaterial({
      vertexShader: finVert,
      fragmentShader: finFrag,
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 0 },
        uStoryProgress: { value: 0 },
        uPointer: { value: new Vector2(0, 0) },
      },
    });
    this.finMaterial = finMat;
    this.disposables.push(finMat);

    for (let i = 0; i < ARCHITECTURAL_FINS.length; i++) {
      const spec = ARCHITECTURAL_FINS[i];
      if (context.tier.tier < spec.minTier) continue;

      const finGeo = new PlaneGeometry(spec.width, spec.height, 1, 1);
      const finMesh = new Mesh(finGeo, finMat);
      finMesh.position.set(spec.x, spec.y, spec.z);
      finMesh.rotation.y = spec.rotY;
      finMesh.renderOrder = spec.z > 0 ? 5 : 1;

      this.finMeshes.push({ mesh: finMesh, baseX: spec.x, baseZ: spec.z });
      this.disposables.push(finGeo);
      root.add(finMesh);
    }

    // 4. Sweeping Off-Axis Optical Ring behind portrait chamber
    const ringGeo = new RingGeometry(1.66, 1.688, 84);
    const ringMat = new MeshBasicMaterial({
      color: 0x38bdf8,
      side: DoubleSide,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    });
    const opticalRing = new Mesh(ringGeo, ringMat);
    opticalRing.position.set(0.18, 0.06, -0.46);
    opticalRing.rotation.x = 0.42;
    opticalRing.rotation.y = -0.28;
    opticalRing.renderOrder = 2;

    this.opticalRing = opticalRing;
    this.opticalRingMat = ringMat;
    this.disposables.push(ringGeo, ringMat);
    root.add(opticalRing);

    // 5. Recessed Studio Horizon Reference Ring below chamber
    const horizonGeo = new RingGeometry(1.9, 1.92, 80);
    const horizonMat = new MeshBasicMaterial({
      color: 0x64748b,
      side: DoubleSide,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
    });
    const horizonRing = new Mesh(horizonGeo, horizonMat);
    horizonRing.position.set(0, -1.62, -0.3);
    horizonRing.rotation.x = Math.PI * 0.48;
    horizonRing.renderOrder = 1;

    this.horizonRing = horizonRing;
    this.horizonRingMat = horizonMat;
    this.disposables.push(horizonGeo, horizonMat);
    root.add(horizonRing);

    context.scene.add(root);
  }

  private ensurePortraitTextureLoaded(): void {
    if (this.textureRequested || this.isDisposed || typeof document === 'undefined') return;
    const imgEl = document.querySelector<HTMLImageElement>('[data-founder-portrait-img]');
    if (!imgEl) return;

    const src = imgEl.currentSrc || imgEl.src;
    if (!src) return;

    this.textureRequested = true;
    const loader = new TextureLoader();
    loader.load(
      src,
      (texture) => {
        if (this.isDisposed || !this.portraitMaterial) {
          texture.dispose();
          return;
        }
        texture.colorSpace = SRGBColorSpace;
        texture.minFilter = LinearFilter;
        texture.magFilter = LinearFilter;
        texture.needsUpdate = true;

        this.textureReady = true;
        this.portraitMaterial.uniforms.uTexture.value = texture;
        this.portraitMaterial.uniforms.uHasTexture.value = 1;

        if (this.echoMaterial) {
          this.echoMaterial.uniforms.uTexture.value = texture;
          this.echoMaterial.uniforms.uHasTexture.value = 1;
        }

        this.disposables.push(texture);
        document.documentElement.dataset.founderWebglReady = 'true';
      },
      undefined,
      () => {
        this.textureReady = false;
        delete document.documentElement.dataset.founderWebglReady;
      }
    );
  }

  onResize(width: number, height: number): void {
    void width;
    void height;
    const camera = this.context?.camera;
    const fovRad = ((camera?.fov ?? 42) * Math.PI) / 180;
    const distance = 5.2;
    this.worldVisibleHeight = 2 * distance * Math.tan(fovRad * 0.5);
  }

  update(state: ReadonlyStageState, elapsedSec: number): void {
    if (!this.root || !this.portraitMaterial || !this.finMaterial) return;

    if (state.founderProgress > 0.01 && !this.textureRequested) {
      this.ensurePortraitTextureLoaded();
    }

    const fadeIn = smoothstep(0.01, 0.11, state.founderProgress);
    const fadeOut = 1 - smoothstep(0.86, 0.99, state.founderProgress);
    const visibilityAlpha = fadeIn * fadeOut;

    const isVisible =
      this.textureReady &&
      state.founderSlotActive &&
      state.founderProgress > 0.005 &&
      state.founderProgress < 0.995 &&
      visibilityAlpha > 0.01;

    this.root.visible = isVisible;
    if (!isVisible) return;

    // Sticky-aware full-viewport vertical alignment (zero per-frame DOM reads)
    const minTop = state.founderSlotRestDocTop - state.scrollY;
    const maxTop = state.founderSlotMaxDocTop - state.scrollY;
    const viewportTopPx =
      state.founderSlotStickyTop >= 0
        ? Math.min(maxTop, Math.max(minTop, state.founderSlotStickyTop))
        : minTop;
    const viewportCenterYRatio =
      (viewportTopPx + state.founderSlotHeightPx * 0.5) /
      Math.max(state.founderSlotViewportHeight, 1);

    const targetY =
      (0.5 - viewportCenterYRatio) * this.worldVisibleHeight - state.scrollProgress * 0.22;

    const aspect = (this.context?.camera.aspect ?? 1.6);
    const baseScale = aspect < 0.85 ? 0.86 : aspect < 1.2 ? 0.96 : 1.05;
    const exitRecede = smoothstep(0.82, 1.0, state.founderProgress);
    const scale = baseScale * (0.94 + 0.06 * fadeIn) * (1 - exitRecede * 0.1);

    this.root.position.set(0, targetY, -exitRecede * 0.55);
    this.root.scale.set(scale, scale, scale);

    const pointerMul = this.context?.tier.isCoarsePointer ? 0.18 : 1.0;
    const motionMul = this.context?.tier.reducedMotion ? 0 : 1;
    const story = state.founderStoryProgress;

    // Luminance reveal drives rim-first optical exposure on entrance
    const reveal = smoothstep(0.01, 0.18, state.founderProgress);

    this.pointerScratch.set(state.pointerX * pointerMul, state.pointerY * pointerMul);
    this.portraitMaterial.uniforms.uTime.value = elapsedSec;
    this.portraitMaterial.uniforms.uOpacity.value = visibilityAlpha;
    this.portraitMaterial.uniforms.uReveal.value = reveal;
    this.portraitMaterial.uniforms.uProgress.value = state.founderProgress;
    this.portraitMaterial.uniforms.uStoryProgress.value = story;
    this.portraitMaterial.uniforms.uPointer.value.copy(this.pointerScratch);

    if (this.echoMesh && this.echoMaterial) {
      const echoSpread = 0.48 + Math.sin(story * Math.PI) * 0.36;
      this.echoMesh.position.z = -echoSpread;
      this.echoMesh.position.x = -state.pointerX * 0.06 * pointerMul;
      this.echoMaterial.uniforms.uTime.value = elapsedSec;
      this.echoMaterial.uniforms.uProgress.value = state.founderProgress;
      this.echoMaterial.uniforms.uStoryProgress.value = story;
      this.echoMaterial.uniforms.uOpacity.value = visibilityAlpha * reveal;
      this.echoMaterial.uniforms.uPointer.value.copy(this.pointerScratch);
    }

    // Open architectural monolith chamber on entry and sweep subtly across moments
    const apertureOpen = smoothstep(0.04, 0.28, state.founderProgress);
    const finSpreadX = 0.84 + 0.2 * apertureOpen + exitRecede * 0.35;

    this.finMaterial.uniforms.uTime.value = elapsedSec;
    this.finMaterial.uniforms.uOpacity.value = visibilityAlpha;
    this.finMaterial.uniforms.uStoryProgress.value = story;
    this.finMaterial.uniforms.uPointer.value.copy(this.pointerScratch);

    for (let i = 0; i < this.finMeshes.length; i++) {
      const fin = this.finMeshes[i];
      fin.mesh.position.x = fin.baseX * finSpreadX;
      fin.mesh.position.z = fin.baseZ + Math.sin(story * Math.PI + i) * 0.14;
    }

    if (this.opticalRing && this.opticalRingMat) {
      this.opticalRing.rotation.z = elapsedSec * 0.1 * motionMul + story * 1.1;
      this.tempColor.copy(this.accentCyan).lerp(this.accentIndigo, smoothstep(0.15, 0.85, story));
      this.opticalRingMat.color.copy(this.tempColor);
      this.opticalRingMat.opacity = (0.2 + state.founderFocus * 0.12) * visibilityAlpha * reveal;
    }

    if (this.horizonRing && this.horizonRingMat) {
      this.horizonRing.rotation.z = story * 0.45;
      this.horizonRingMat.opacity = 0.16 * visibilityAlpha * reveal;
    }
  }

  dispose(): void {
    this.isDisposed = true;
    this.textureRequested = false;
    this.textureReady = false;
    delete document.documentElement.dataset.founderWebglReady;
    if (this.context && this.root) {
      this.context.scene.remove(this.root);
    }
    for (let i = 0; i < this.disposables.length; i++) {
      this.disposables[i].dispose();
    }
    this.disposables.length = 0;
    this.finMeshes.length = 0;
    this.portraitMaterial = null;
    this.echoMesh = null;
    this.echoMaterial = null;
    this.finMaterial = null;
    this.opticalRing = null;
    this.opticalRingMat = null;
    this.horizonRing = null;
    this.horizonRingMat = null;
    this.root = null;
    this.context = null;
  }
}
