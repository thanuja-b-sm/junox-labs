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
    this.canvas.dataset.webglState = 'active';
    this.measureAndResize();
  };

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

      if (typeof ResizeObserver !== 'undefined' && this.canvas.parentElement) {
        this.resizeObserver = new ResizeObserver(this.handleWindowResize);
        this.resizeObserver.observe(this.canvas.parentElement);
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

    this.syncHeroSlot();
    this.syncCapabilitiesSlot();
  }

  render(elapsedSec: number, deltaMs: number): void {
    if (
      this.isDisposed ||
      this.isContextLost ||
      this.isDocumentHidden ||
      !this.renderer ||
      !this.scene ||
      !this.camera
    ) {
      return;
    }

    const deltaSec = Math.min(0.05, Math.max(0.001, deltaMs / 1000));
    const state = this.director.update(elapsedSec, deltaSec);

    // Subtle global camera drift linked to scroll & pointer
    this.camera.position.x = state.pointerX * 0.08;
    this.camera.position.y = -state.pointerY * 0.06 - state.scrollProgress * 0.22;
    this.camera.lookAt(0, -state.scrollProgress * 0.12, 0);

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
