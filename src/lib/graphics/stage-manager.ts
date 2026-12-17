import {
  ACESFilmicToneMapping,
  PerspectiveCamera,
  Scene,
  SRGBColorSpace,
  WebGLRenderer,
} from 'three';
import { detectGpuTier } from './gpu-tier';
import { SceneDirector } from './scene-director';
import { stageBridge } from './stage-bridge';
import type { GpuTierAssessment } from './types';

export interface StageManagerOptions {
  canvas: HTMLCanvasElement;
  director?: SceneDirector;
  onFallback?: (reason: string) => void;
}

/**
 * Owns the single persistent WebGLRenderer, PerspectiveCamera, and lifecycle hooks.
 * Driven externally by the unified gsap.ticker clock (never owns a separate rAF loop).
 */
export class StageManager {
  private readonly canvas: HTMLCanvasElement;
  private readonly director: SceneDirector;
  private readonly onFallback?: (reason: string) => void;
  private readonly tier: GpuTierAssessment;

  private renderer: WebGLRenderer | null = null;
  private scene: Scene | null = null;
  private camera: PerspectiveCamera | null = null;
  private resizeObserver: ResizeObserver | null = null;

  private width = 0;
  private height = 0;
  private dpr = 1;
  private isDisposed = false;
  private isContextLost = false;
  private isDocumentHidden = false;
  private isRenderPaused = false;

  private readonly handleWindowResize = () => this.measureAndResize();
  private readonly handleVisibilityChange = () => {
    this.isDocumentHidden = document.hidden;
  };
  private readonly handleContextLost = (event: Event) => {
    event.preventDefault();
    this.isContextLost = true;
    this.canvas.dataset.webglState = 'context-lost';
  };
  private readonly handleContextRestored = () => {
    this.isContextLost = false;
    if (!this.isDisposed && this.scene && this.camera) {
      this.director.dispose();
      this.director.init({
        scene: this.scene,
        camera: this.camera,
        tier: this.tier,
      });
    }
    this.canvas.dataset.webglState = 'active';
    this.measureAndResize();
  };

  setRenderPaused(paused: boolean): void {
    this.isRenderPaused = paused;
  }

  constructor(options: StageManagerOptions) {
    this.canvas = options.canvas;
    this.director = options.director ?? new SceneDirector();
    this.onFallback = options.onFallback;
    this.tier = detectGpuTier();
  }

  get gpuTier(): GpuTierAssessment {
    return this.tier;
  }

  init(): boolean {
    if (this.isDisposed) return false;

    if (this.tier.tier === 0) {
      this.enterFallback(this.tier.reason);
      return false;
    }

    try {
      this.renderer = new WebGLRenderer({
        canvas: this.canvas,
        antialias: this.tier.antialias,
        alpha: true,
        powerPreference: 'high-performance',
        stencil: false,
        depth: true,
      });

      this.renderer.outputColorSpace = SRGBColorSpace;
      this.renderer.toneMapping = ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.05;
      this.renderer.setClearColor(0x000000, 0);

      this.scene = new Scene();
      this.camera = new PerspectiveCamera(42, 1, 0.1, 100);
      this.camera.position.set(0, 0, 5.2);

      this.director.init({
        scene: this.scene,
        camera: this.camera,
        tier: this.tier,
      });

      this.canvas.addEventListener('webglcontextlost', this.handleContextLost);
      this.canvas.addEventListener('webglcontextrestored', this.handleContextRestored);
      document.addEventListener('visibilitychange', this.handleVisibilityChange);
      window.addEventListener('resize', this.handleWindowResize, { passive: true });

      if (typeof ResizeObserver !== 'undefined') {
        this.resizeObserver = new ResizeObserver(this.handleWindowResize);
        if (this.canvas.parentElement) {
          this.resizeObserver.observe(this.canvas.parentElement);
        }
        const mainEl = document.querySelector('main');
        if (mainEl) {
          this.resizeObserver.observe(mainEl);
        }
      }

      this.isDocumentHidden = document.hidden;
      this.measureAndResize();

      document.documentElement.dataset.webglActive = 'true';
      delete document.documentElement.dataset.webglFallback;
      this.canvas.dataset.webglTier = String(this.tier.tier);
      this.canvas.dataset.webglState = 'active';
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'WebGL initialization failed';
      this.enterFallback(message);
      this.dispose();
      return false;
    }
  }

  private enterFallback(reason: string): void {
    delete document.documentElement.dataset.webglActive;
    document.documentElement.dataset.webglFallback = 'true';
    this.canvas.dataset.webglTier = '0';
    this.canvas.dataset.webglState = 'fallback';
    this.canvas.style.display = 'none';
    this.onFallback?.(reason);
  }

  syncHeroSlot(): void {
    if (this.isDisposed || this.width === 0 || this.height === 0) return;

    const slot = document.querySelector<HTMLElement>('[data-hero-stage-slot]');
    if (!slot) {
      stageBridge.setHeroSlot(false, 0.72, 0.5, 0.36, 0.42);
      return;
    }

    const rect = slot.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const docCenterY = rect.top + window.scrollY + rect.height * 0.5;
    const centerXRatio = (rect.left + rect.width * 0.5) / this.width;
    const centerYRatio = docCenterY / this.height;
    const widthRatio = rect.width / this.width;
    const heightRatio = rect.height / this.height;

    stageBridge.setHeroSlot(true, centerXRatio, centerYRatio, widthRatio, heightRatio);
  }

  syncCapabilitiesSlot(): void {
    if (this.isDisposed || this.width === 0 || this.height === 0) return;

    const slot = document.querySelector<HTMLElement>('[data-capabilities-stage-slot]');
    if (!slot) {
      stageBridge.setCapabilitiesSlot(false, 0.62, 0, 0.42, 0.28, this.height);
      return;
    }

    const rect = slot.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const docCenterY = rect.top + window.scrollY + rect.height * 0.5;
    const centerXRatio = (rect.left + rect.width * 0.5) / this.width;
    const widthRatio = rect.width / this.width;
    const heightRatio = rect.height / this.height;

    stageBridge.setCapabilitiesSlot(
      true,
      centerXRatio,
      docCenterY,
      widthRatio,
      heightRatio,
      this.height
    );
  }

  syncFounderSlot(): void {
    if (this.isDisposed || this.width === 0 || this.height === 0) return;

    const slot = document.querySelector<HTMLElement>('[data-founder-stage-slot]');
    const track = document.querySelector<HTMLElement>('[data-founder-slot-track]');
    if (!slot || !track) {
      stageBridge.setFounderSlot(false, 0.3, 0, 0, -1, 0.35, 0.55, 480, this.height);
      return;
    }

    const slotRect = slot.getBoundingClientRect();
    const trackRect = track.getBoundingClientRect();
    if (slotRect.width === 0 || slotRect.height === 0) return;

    const restDocTop = trackRect.top + window.scrollY;
    const maxDocTop = Math.max(restDocTop, trackRect.bottom + window.scrollY - slotRect.height);
    const stickyTopPx = this.tier.reducedMotion ? -1 : 0;
    const centerXRatio = (slotRect.left + slotRect.width * 0.5) / this.width;
    const widthRatio = slotRect.width / this.width;
    const heightRatio = slotRect.height / this.height;

    stageBridge.setFounderSlot(
      true,
      centerXRatio,
      restDocTop,
      maxDocTop,
      stickyTopPx,
      widthRatio,
      heightRatio,
      slotRect.height,
      this.height
    );
  }

  syncContactSlot(): void {
    if (this.isDisposed || this.width === 0 || this.height === 0) return;

    const slot = document.querySelector<HTMLElement>('[data-contact-stage-slot]');
    if (!slot) {
      stageBridge.setContactSlot(false, 0.5, 0, 0.72, 0.42, this.height);
      return;
    }

    const rect = slot.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const docCenterY = rect.top + window.scrollY + rect.height * 0.5;
    const centerXRatio = (rect.left + rect.width * 0.5) / this.width;
    const widthRatio = rect.width / this.width;
    const heightRatio = rect.height / this.height;

    stageBridge.setContactSlot(
      true,
      centerXRatio,
      docCenterY,
      widthRatio,
      heightRatio,
      this.height
    );
  }

  private measureAndResize(): void {
    if (this.isDisposed || !this.renderer || !this.camera) return;

    const parent = this.canvas.parentElement;
    const nextWidth = Math.max(1, parent?.clientWidth ?? window.innerWidth);
    const nextHeight = Math.max(1, parent?.clientHeight ?? window.innerHeight);
    const nextDpr = Math.min(window.devicePixelRatio || 1, this.tier.maxDpr);

    if (nextWidth !== this.width || nextHeight !== this.height || nextDpr !== this.dpr) {
      this.width = nextWidth;
      this.height = nextHeight;
      this.dpr = nextDpr;

      this.camera.aspect = nextWidth / nextHeight;
      this.camera.updateProjectionMatrix();

      this.renderer.setPixelRatio(nextDpr);
      this.renderer.setSize(nextWidth, nextHeight, false);

      this.director.onResize(nextWidth, nextHeight, nextDpr);
    }

    stageBridge.setScrollY(window.scrollY);
    this.syncHeroSlot();
    this.syncCapabilitiesSlot();
    this.syncFounderSlot();
    this.syncContactSlot();
  }

  render(elapsedSec: number, deltaMs: number): void {
    if (
      this.isDisposed ||
      this.isContextLost ||
      this.isDocumentHidden ||
      this.isRenderPaused ||
      !this.renderer ||
      !this.scene ||
      !this.camera
    ) {
      return;
    }

    const deltaSec = Math.min(0.05, Math.max(0.001, deltaMs / 1000));
    const state = this.director.update(elapsedSec, deltaSec);

    // Compute smooth camera envelope strictly for The Living Aperture (#founder)
    const fp = state.founderProgress;
    const founderIn = Math.min(1, Math.max(0, (fp - 0.02) / 0.14));
    const founderOut = 1 - Math.min(1, Math.max(0, (fp - 0.84) / 0.14));
    const founderCamWeight =
      founderIn * founderIn * (3 - 2 * founderIn) * (founderOut * founderOut * (3 - 2 * founderOut));

    let orbitCamX = 0;
    let orbitLookX = 0;
    let orbitDollyZ = 0;
    if (founderCamWeight > 0.002) {
      const s = state.founderStoryProgress;
      const toRight = Math.min(1, Math.max(0, (s - 0.2) / 0.2));
      const toLeft = Math.min(1, Math.max(0, (s - 0.45) / 0.26));
      const toCenter = Math.min(1, Math.max(0, (s - 0.72) / 0.22));
      const sRight = toRight * toRight * (3 - 2 * toRight);
      const sLeft = toLeft * toLeft * (3 - 2 * toLeft);
      const sCenter = toCenter * toCenter * (3 - 2 * toCenter);

      const scaleFactor = this.width < 768 ? 0.22 : this.width < 1024 ? 0.6 : 1.0;
      const rawOrbit = (sRight * 0.68 - sLeft * 1.24 + sCenter * 0.56) * scaleFactor;
      orbitCamX = rawOrbit * founderCamWeight;
      orbitLookX = rawOrbit * 0.58 * founderCamWeight;
      orbitDollyZ = -(0.52 * Math.sin(s * Math.PI) + 0.18 * (1 - sCenter)) * founderCamWeight;
    }

    // Subtle global camera drift + weighted Founder installation camera orbit (aligned vertical lookAt keeps lower 3D apertures level)
    this.camera.position.x = state.pointerX * (0.08 + founderCamWeight * 0.09) + orbitCamX;
    this.camera.position.y = -state.pointerY * 0.06 - state.scrollProgress * 0.22;
    this.camera.position.z = 5.2 + orbitDollyZ;
    this.camera.lookAt(orbitLookX, -state.scrollProgress * 0.22, 0);

    this.renderer.render(this.scene, this.camera);
  }

  dispose(): void {
    if (this.isDisposed) return;
    this.isDisposed = true;

    this.resizeObserver?.disconnect();
    this.resizeObserver = null;

    this.canvas.removeEventListener('webglcontextlost', this.handleContextLost);
    this.canvas.removeEventListener('webglcontextrestored', this.handleContextRestored);
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    window.removeEventListener('resize', this.handleWindowResize);

    this.director.dispose();
    this.renderer?.dispose();

    this.renderer = null;
    this.scene = null;
    this.camera = null;
    delete document.documentElement.dataset.webglActive;
    delete this.canvas.dataset.webglState;
  }
}
