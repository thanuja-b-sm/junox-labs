import type { ActiveVisualScene, ReadonlyStageState } from './types';

type SceneChangeListener = (scene: ActiveVisualScene) => void;

const DEFAULT_WORK_ACCENT: readonly [number, number, number] = [0.024, 0.72, 0.94];

function parseHexColor(hex: string | null): readonly [number, number, number] {
  if (!hex) return DEFAULT_WORK_ACCENT;
  const clean = hex.startsWith('#') ? hex.slice(1) : hex;
  if (clean.length !== 6) return DEFAULT_WORK_ACCENT;
  const r = Number.parseInt(clean.slice(0, 2), 16);
  const g = Number.parseInt(clean.slice(2, 4), 16);
  const b = Number.parseInt(clean.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) {
    return DEFAULT_WORK_ACCENT;
  }
  return [r / 255, g / 255, b / 255];
}

class StageBridgeImpl {
  private _scrollProgress = 0;
  private _heroProgress = 0;
  private _companyProgress = 0;
  private _workProgress = 0;
  private _targetWorkFocus = 0;
  private _workFocus = 0;
  private _targetWorkAccentR = DEFAULT_WORK_ACCENT[0];
  private _targetWorkAccentG = DEFAULT_WORK_ACCENT[1];
  private _targetWorkAccentB = DEFAULT_WORK_ACCENT[2];
  private _workAccentR = DEFAULT_WORK_ACCENT[0];
  private _workAccentG = DEFAULT_WORK_ACCENT[1];
  private _workAccentB = DEFAULT_WORK_ACCENT[2];
  private _targetDisciplineBias = 0.35;
  private _disciplineBias = 0.35;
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

  // Document-space cached Hero stage anchor (updated only on init/resize/fonts)
  private _heroSlotActive = false;
  private _heroSlotCenterX = 0.72;
  private _heroSlotCenterY = 0.5;
  private _heroSlotWidth = 0.36;
  private _heroSlotHeight = 0.42;

  private readonly sceneListeners = new Set<SceneChangeListener>();

  // Pre-allocated snapshot view updated in-place to prevent per-frame GC allocations
  private readonly snapshot: {
    scrollProgress: number;
    heroProgress: number;
    companyProgress: number;
    workProgress: number;
    workFocus: number;
    workAccentR: number;
    workAccentG: number;
    workAccentB: number;
    disciplineBias: number;
    scrollVelocity: number;
    dampedScrollVelocity: number;
    pointerX: number;
    pointerY: number;
    pointerActive: boolean;
    activeScene: ActiveVisualScene;
    jxWeight: number;
    fieldWeight: number;
    ambientIntensity: number;
    heroSlotActive: boolean;
    heroSlotCenterX: number;
    heroSlotCenterY: number;
    heroSlotWidth: number;
    heroSlotHeight: number;
  } = {
    scrollProgress: 0,
    heroProgress: 0,
    companyProgress: 0,
    workProgress: 0,
    workFocus: 0,
    workAccentR: DEFAULT_WORK_ACCENT[0],
    workAccentG: DEFAULT_WORK_ACCENT[1],
    workAccentB: DEFAULT_WORK_ACCENT[2],
    disciplineBias: 0.35,
    scrollVelocity: 0,
    dampedScrollVelocity: 0,
    pointerX: 0,
    pointerY: 0,
    pointerActive: false,
    activeScene: 'jx',
    jxWeight: 1,
    fieldWeight: 0.2,
    ambientIntensity: 1,
    heroSlotActive: false,
    heroSlotCenterX: 0.72,
    heroSlotCenterY: 0.5,
    heroSlotWidth: 0.36,
    heroSlotHeight: 0.42,
  };

  get state(): ReadonlyStageState {
    this.snapshot.scrollProgress = this._scrollProgress;
    this.snapshot.heroProgress = this._heroProgress;
    this.snapshot.companyProgress = this._companyProgress;
    this.snapshot.workProgress = this._workProgress;
    this.snapshot.workFocus = this._workFocus;
    this.snapshot.workAccentR = this._workAccentR;
    this.snapshot.workAccentG = this._workAccentG;
    this.snapshot.workAccentB = this._workAccentB;
    this.snapshot.disciplineBias = this._disciplineBias;
    this.snapshot.scrollVelocity = this._scrollVelocity;
    this.snapshot.dampedScrollVelocity = this._dampedScrollVelocity;
    this.snapshot.pointerX = this._pointerX;
    this.snapshot.pointerY = this._pointerY;
    this.snapshot.pointerActive = this._pointerActive;
    this.snapshot.activeScene = this._activeScene;
    this.snapshot.jxWeight = this._jxWeight;
    this.snapshot.fieldWeight = this._fieldWeight;
    this.snapshot.ambientIntensity = this._ambientIntensity;
    this.snapshot.heroSlotActive = this._heroSlotActive;
    this.snapshot.heroSlotCenterX = this._heroSlotCenterX;
    this.snapshot.heroSlotCenterY = this._heroSlotCenterY;
    this.snapshot.heroSlotWidth = this._heroSlotWidth;
    this.snapshot.heroSlotHeight = this._heroSlotHeight;
    return this.snapshot;
  }

  setScroll(progress: number, velocity: number): void {
    this._scrollProgress = Math.min(1, Math.max(0, progress));
    this._scrollVelocity = velocity;
  }

  setHeroProgress(progress: number): void {
    this._heroProgress = Math.min(1, Math.max(0, progress));
  }

  setCompanyProgress(progress: number): void {
    this._companyProgress = Math.min(1, Math.max(0, progress));
  }

  setWorkProgress(progress: number): void {
    this._workProgress = Math.min(1, Math.max(0, progress));
  }

  setWorkFocus(active: boolean): void {
    this._targetWorkFocus = active ? 1 : 0;
  }

  setWorkAccent(hex: string | null): void {
    const [r, g, b] = parseHexColor(hex);
    this._targetWorkAccentR = r;
    this._targetWorkAccentG = g;
    this._targetWorkAccentB = b;
  }

  setDisciplineBias(bias: number): void {
    this._targetDisciplineBias = Math.min(1, Math.max(0, bias));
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

  /**
   * Stores normalized (0..1) viewport ratios for the Hero visual slot at scrollY = 0.
   * Called strictly on init/resize/font-load to avoid per-frame DOM queries.
   */
  setHeroSlot(
    active: boolean,
    centerXRatio: number,
    centerYRatio: number,
    widthRatio: number,
    heightRatio: number
  ): void {
    this._heroSlotActive = active;
    this._heroSlotCenterX = centerXRatio;
    this._heroSlotCenterY = centerYRatio;
    this._heroSlotWidth = widthRatio;
    this._heroSlotHeight = heightRatio;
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
    const pointerLerp = 1 - Math.exp(-7.0 * dt);
    const velocityLerp = 1 - Math.exp(-6.0 * dt);
    const biasLerp = 1 - Math.exp(-4.5 * dt);
    const workLerp = 1 - Math.exp(-5.0 * dt);

    this._pointerX += (this._targetPointerX - this._pointerX) * pointerLerp;
    this._pointerY += (this._targetPointerY - this._pointerY) * pointerLerp;
    this._dampedScrollVelocity +=
      (this._scrollVelocity - this._dampedScrollVelocity) * velocityLerp;
    this._disciplineBias += (this._targetDisciplineBias - this._disciplineBias) * biasLerp;
    this._workFocus += (this._targetWorkFocus - this._workFocus) * workLerp;
    this._workAccentR += (this._targetWorkAccentR - this._workAccentR) * workLerp;
    this._workAccentG += (this._targetWorkAccentG - this._workAccentG) * workLerp;
    this._workAccentB += (this._targetWorkAccentB - this._workAccentB) * workLerp;
  }

  reset(): void {
    this._scrollProgress = 0;
    this._heroProgress = 0;
    this._companyProgress = 0;
    this._workProgress = 0;
    this._targetWorkFocus = 0;
    this._workFocus = 0;
    this._targetWorkAccentR = DEFAULT_WORK_ACCENT[0];
    this._targetWorkAccentG = DEFAULT_WORK_ACCENT[1];
    this._targetWorkAccentB = DEFAULT_WORK_ACCENT[2];
    this._workAccentR = DEFAULT_WORK_ACCENT[0];
    this._workAccentG = DEFAULT_WORK_ACCENT[1];
    this._workAccentB = DEFAULT_WORK_ACCENT[2];
    this._targetDisciplineBias = 0.35;
    this._disciplineBias = 0.35;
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
    this._heroSlotActive = false;
  }
}

export const stageBridge = new StageBridgeImpl();
