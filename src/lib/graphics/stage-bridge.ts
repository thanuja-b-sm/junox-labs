import type { ActiveVisualScene, ReadonlyStageState } from './types';

type SceneChangeListener = (scene: ActiveVisualScene) => void;

class StageBridgeImpl {
  private _scrollProgress = 0;
  private _scrollVelocity = 0;
  private _dampedScrollVelocity = 0;
  private _targetPointerX = 0;
  private _targetPointerY = 0;
  private _pointerX = 0;
  private _pointerY = 0;
  private _pointerActive = false;
  private _activeScene: ActiveVisualScene = 'jx';
  private _jxWeight = 1;
  private _fieldWeight = 0.2;
  private _ambientIntensity = 1;

  private readonly sceneListeners = new Set<SceneChangeListener>();

  // Pre-allocated snapshot view updated in-place to prevent per-frame GC allocations
  private readonly snapshot: {
    scrollProgress: number;
    scrollVelocity: number;
    dampedScrollVelocity: number;
    pointerX: number;
    pointerY: number;
    pointerActive: boolean;
    activeScene: ActiveVisualScene;
    jxWeight: number;
    fieldWeight: number;
    ambientIntensity: number;
  } = {
    scrollProgress: 0,
    scrollVelocity: 0,
    dampedScrollVelocity: 0,
    pointerX: 0,
    pointerY: 0,
    pointerActive: false,
    activeScene: 'jx',
    jxWeight: 1,
    fieldWeight: 0.2,
    ambientIntensity: 1,
  };

  get state(): ReadonlyStageState {
    this.snapshot.scrollProgress = this._scrollProgress;
    this.snapshot.scrollVelocity = this._scrollVelocity;
    this.snapshot.dampedScrollVelocity = this._dampedScrollVelocity;
    this.snapshot.pointerX = this._pointerX;
    this.snapshot.pointerY = this._pointerY;
    this.snapshot.pointerActive = this._pointerActive;
    this.snapshot.activeScene = this._activeScene;
    this.snapshot.jxWeight = this._jxWeight;
    this.snapshot.fieldWeight = this._fieldWeight;
    this.snapshot.ambientIntensity = this._ambientIntensity;
    return this.snapshot;
  }

  setScroll(progress: number, velocity: number): void {
    this._scrollProgress = Math.min(1, Math.max(0, progress));
    this._scrollVelocity = velocity;
  }

  setPointer(normalizedX: number, normalizedY: number, active = true): void {
    this._targetPointerX = Math.min(1, Math.max(-1, normalizedX));
    this._targetPointerY = Math.min(1, Math.max(-1, normalizedY));
    this._pointerActive = active;
  }

  clearPointer(): void {
    this._targetPointerX = 0;
    this._targetPointerY = 0;
    this._pointerActive = false;
  }

  setSceneWeights(jxWeight: number, fieldWeight: number, ambientIntensity = 1): void {
    this._jxWeight = Math.min(1, Math.max(0, jxWeight));
    this._fieldWeight = Math.min(1, Math.max(0, fieldWeight));
    this._ambientIntensity = Math.min(1.5, Math.max(0, ambientIntensity));

    const nextScene: ActiveVisualScene = this._jxWeight >= 0.35 ? 'jx' : 'ambient';
    if (nextScene !== this._activeScene) {
      this._activeScene = nextScene;
      this.sceneListeners.forEach((listener) => listener(nextScene));
    }
  }

  onSceneChange(listener: SceneChangeListener): () => void {
    this.sceneListeners.add(listener);
    return () => {
      this.sceneListeners.delete(listener);
    };
  }

  tickDamping(deltaMs: number): void {
    const dt = Math.min(0.05, Math.max(0.001, deltaMs / 1000));
    const pointerLerp = 1 - Math.exp(-7.5 * dt);
    const velocityLerp = 1 - Math.exp(-6.0 * dt);

    this._pointerX += (this._targetPointerX - this._pointerX) * pointerLerp;
    this._pointerY += (this._targetPointerY - this._pointerY) * pointerLerp;
    this._dampedScrollVelocity +=
      (this._scrollVelocity - this._dampedScrollVelocity) * velocityLerp;
  }

  reset(): void {
    this._scrollProgress = 0;
    this._scrollVelocity = 0;
    this._dampedScrollVelocity = 0;
    this._targetPointerX = 0;
    this._targetPointerY = 0;
    this._pointerX = 0;
    this._pointerY = 0;
    this._pointerActive = false;
    this._activeScene = 'jx';
    this._jxWeight = 1;
    this._fieldWeight = 0.2;
    this._ambientIntensity = 1;
  }
}

export const stageBridge = new StageBridgeImpl();
