import type { ActiveVisualScene, ReadonlyStageState } from './types';

type SceneChangeListener = (scene: ActiveVisualScene) => void;
export type ContactKeyListener = (
  keyIndex: number,
  kind: 'key' | 'typing' | 'send',
  keyChar?: string
) => void;
export type ContactPickHandler = (ndcX: number, ndcY: number) => number;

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
  private _capabilitiesProgress = 0;
  private _targetCapabilitiesFocus = 0;
  private _capabilitiesFocus = 0;
  private _targetCapabilityMode = 0;
  private _capabilityMode = 0;
  private _targetCapabilityAccentR = DEFAULT_WORK_ACCENT[0];
  private _targetCapabilityAccentG = DEFAULT_WORK_ACCENT[1];
  private _targetCapabilityAccentB = DEFAULT_WORK_ACCENT[2];
  private _capabilityAccentR = DEFAULT_WORK_ACCENT[0];
  private _capabilityAccentG = DEFAULT_WORK_ACCENT[1];
  private _capabilityAccentB = DEFAULT_WORK_ACCENT[2];
  private _founderProgress = 0;
  private _founderStoryProgress = 0;
  private _targetFounderFocus = 0;
  private _founderFocus = 0;
  private _targetFounderChapter = 0;
  private _founderChapter = 0;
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

  private _scrollY = 0;
  private _capSlotActive = false;
  private _capSlotCenterX = 0.62;
  private _capSlotDocCenterY = 0;
  private _capSlotWidth = 0.42;
  private _capSlotHeight = 0.28;
  private _capSlotViewportHeight = 900;

  private _founderSlotActive = false;
  private _founderSlotCenterX = 0.3;
  private _founderSlotRestDocTop = 0;
  private _founderSlotMaxDocTop = 0;
  private _founderSlotStickyTop = -1;
  private _founderSlotWidth = 0.35;
  private _founderSlotHeight = 0.55;
  private _founderSlotHeightPx = 480;
  private _founderSlotViewportHeight = 900;

  private _contactProgress = 0;
  private _targetContactComposing = 0;
  private _contactComposing = 0;
  private _targetContactAccentR = DEFAULT_WORK_ACCENT[0];
  private _targetContactAccentG = DEFAULT_WORK_ACCENT[1];
  private _targetContactAccentB = DEFAULT_WORK_ACCENT[2];
  private _contactAccentR = DEFAULT_WORK_ACCENT[0];
  private _contactAccentG = DEFAULT_WORK_ACCENT[1];
  private _contactAccentB = DEFAULT_WORK_ACCENT[2];
  private _contactActiveKeyIndex = 0;
  private _contactSlotActive = false;
  private _footerProgress = 0;
  private _contactSlotCenterX = 0.5;
  private _contactSlotDocCenterY = 0;
  private _contactSlotWidth = 0.72;
  private _contactSlotHeight = 0.42;
  private _contactSlotViewportHeight = 900;

  private readonly sceneListeners = new Set<SceneChangeListener>();
  private readonly contactKeyListeners = new Set<ContactKeyListener>();
  private contactPickHandler: ContactPickHandler | null = null;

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
    capabilitiesProgress: number;
    capabilitiesFocus: number;
    capabilityMode: number;
    capabilityAccentR: number;
    capabilityAccentG: number;
    capabilityAccentB: number;
    founderProgress: number;
    founderStoryProgress: number;
    founderFocus: number;
    founderChapter: number;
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
    scrollY: number;
    capabilitiesSlotActive: boolean;
    capabilitiesSlotCenterX: number;
    capabilitiesSlotDocCenterY: number;
    capabilitiesSlotWidth: number;
    capabilitiesSlotHeight: number;
    capabilitiesSlotViewportHeight: number;
    founderSlotActive: boolean;
    founderSlotCenterX: number;
    founderSlotRestDocTop: number;
    founderSlotMaxDocTop: number;
    founderSlotStickyTop: number;
    founderSlotWidth: number;
    founderSlotHeight: number;
    founderSlotHeightPx: number;
    founderSlotViewportHeight: number;
    contactProgress: number;
    contactComposing: number;
    contactAccentR: number;
    contactAccentG: number;
    contactAccentB: number;
    contactActiveKeyIndex: number;
    contactSlotActive: boolean;
    contactSlotCenterX: number;
    contactSlotDocCenterY: number;
    contactSlotWidth: number;
    contactSlotHeight: number;
    contactSlotViewportHeight: number;
    footerProgress: number;
  } = {
    scrollProgress: 0,
    heroProgress: 0,
    companyProgress: 0,
    workProgress: 0,
    workFocus: 0,
    workAccentR: DEFAULT_WORK_ACCENT[0],
    workAccentG: DEFAULT_WORK_ACCENT[1],
    workAccentB: DEFAULT_WORK_ACCENT[2],
    capabilitiesProgress: 0,
    capabilitiesFocus: 0,
    capabilityMode: 0,
    capabilityAccentR: DEFAULT_WORK_ACCENT[0],
    capabilityAccentG: DEFAULT_WORK_ACCENT[1],
    capabilityAccentB: DEFAULT_WORK_ACCENT[2],
    founderProgress: 0,
    founderStoryProgress: 0,
    founderFocus: 0,
    founderChapter: 0,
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
    scrollY: 0,
    capabilitiesSlotActive: false,
    capabilitiesSlotCenterX: 0.62,
    capabilitiesSlotDocCenterY: 0,
    capabilitiesSlotWidth: 0.42,
    capabilitiesSlotHeight: 0.28,
    capabilitiesSlotViewportHeight: 900,
    founderSlotActive: false,
    founderSlotCenterX: 0.3,
    founderSlotRestDocTop: 0,
    founderSlotMaxDocTop: 0,
    founderSlotStickyTop: -1,
    founderSlotWidth: 0.35,
    founderSlotHeight: 0.55,
    founderSlotHeightPx: 480,
    founderSlotViewportHeight: 900,
    contactProgress: 0,
    contactComposing: 0,
    contactAccentR: DEFAULT_WORK_ACCENT[0],
    contactAccentG: DEFAULT_WORK_ACCENT[1],
    contactAccentB: DEFAULT_WORK_ACCENT[2],
    contactActiveKeyIndex: 0,
    contactSlotActive: false,
    contactSlotCenterX: 0.5,
    contactSlotDocCenterY: 0,
    contactSlotWidth: 0.72,
    contactSlotHeight: 0.42,
    contactSlotViewportHeight: 900,
    footerProgress: 0,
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
    this.snapshot.capabilitiesProgress = this._capabilitiesProgress;
    this.snapshot.capabilitiesFocus = this._capabilitiesFocus;
    this.snapshot.capabilityMode = this._capabilityMode;
    this.snapshot.capabilityAccentR = this._capabilityAccentR;
    this.snapshot.capabilityAccentG = this._capabilityAccentG;
    this.snapshot.capabilityAccentB = this._capabilityAccentB;
    this.snapshot.founderProgress = this._founderProgress;
    this.snapshot.founderStoryProgress = this._founderStoryProgress;
    this.snapshot.founderFocus = this._founderFocus;
    this.snapshot.founderChapter = this._founderChapter;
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
    this.snapshot.scrollY = this._scrollY;
    this.snapshot.capabilitiesSlotActive = this._capSlotActive;
    this.snapshot.capabilitiesSlotCenterX = this._capSlotCenterX;
    this.snapshot.capabilitiesSlotDocCenterY = this._capSlotDocCenterY;
    this.snapshot.capabilitiesSlotWidth = this._capSlotWidth;
    this.snapshot.capabilitiesSlotHeight = this._capSlotHeight;
    this.snapshot.capabilitiesSlotViewportHeight = this._capSlotViewportHeight;
    this.snapshot.founderSlotActive = this._founderSlotActive;
    this.snapshot.founderSlotCenterX = this._founderSlotCenterX;
    this.snapshot.founderSlotRestDocTop = this._founderSlotRestDocTop;
    this.snapshot.founderSlotMaxDocTop = this._founderSlotMaxDocTop;
    this.snapshot.founderSlotStickyTop = this._founderSlotStickyTop;
    this.snapshot.founderSlotWidth = this._founderSlotWidth;
    this.snapshot.founderSlotHeight = this._founderSlotHeight;
    this.snapshot.founderSlotHeightPx = this._founderSlotHeightPx;
    this.snapshot.founderSlotViewportHeight = this._founderSlotViewportHeight;
    this.snapshot.contactProgress = this._contactProgress;
    this.snapshot.contactComposing = this._contactComposing;
    this.snapshot.contactAccentR = this._contactAccentR;
    this.snapshot.contactAccentG = this._contactAccentG;
    this.snapshot.contactAccentB = this._contactAccentB;
    this.snapshot.contactActiveKeyIndex = this._contactActiveKeyIndex;
    this.snapshot.contactSlotActive = this._contactSlotActive;
    this.snapshot.contactSlotCenterX = this._contactSlotCenterX;
    this.snapshot.contactSlotDocCenterY = this._contactSlotDocCenterY;
    this.snapshot.contactSlotWidth = this._contactSlotWidth;
    this.snapshot.contactSlotHeight = this._contactSlotHeight;
    this.snapshot.contactSlotViewportHeight = this._contactSlotViewportHeight;
    this.snapshot.footerProgress = this._footerProgress;
    return this.snapshot;
  }

  setScroll(progress: number, velocity: number, scrollY?: number): void {
    this._scrollProgress = Math.min(1, Math.max(0, progress));
    this._scrollVelocity = velocity;
    if (typeof scrollY === 'number') {
      this._scrollY = scrollY;
    }
  }

  setScrollY(scrollY: number): void {
    this._scrollY = scrollY;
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

  setCapabilitiesProgress(progress: number): void {
    this._capabilitiesProgress = Math.min(1, Math.max(0, progress));
  }

  setCapabilitiesFocus(active: boolean): void {
    this._targetCapabilitiesFocus = active ? 1 : 0;
  }

  setCapabilityDomain(modeIndex: 0 | 1 | 2, accentHex: string | null): void {
    this._targetCapabilityMode = modeIndex;
    const [r, g, b] = parseHexColor(accentHex);
    this._targetCapabilityAccentR = r;
    this._targetCapabilityAccentG = g;
    this._targetCapabilityAccentB = b;
  }

  setFounderProgress(progress: number): void {
    this._founderProgress = Math.min(1, Math.max(0, progress));
  }

  setFounderStoryProgress(progress: number): void {
    this._founderStoryProgress = Math.min(1, Math.max(0, progress));
  }

  setFounderFocus(active: boolean): void {
    this._targetFounderFocus = active ? 1 : 0;
  }

  setFounderChapter(chapterIndex: number): void {
    this._targetFounderChapter = Math.min(3, Math.max(0, chapterIndex));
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

  /**
   * Stores document-space slot bounds for [data-capabilities-stage-slot].
   * Updated only on init, resize, font-load, or island mount to eliminate per-frame DOM reads.
   */
  setCapabilitiesSlot(
    active: boolean,
    centerXRatio: number,
    docCenterYPx: number,
    widthRatio: number,
    heightRatio: number,
    viewportHeightPx: number
  ): void {
    this._capSlotActive = active;
    this._capSlotCenterX = centerXRatio;
    this._capSlotDocCenterY = docCenterYPx;
    this._capSlotWidth = widthRatio;
    this._capSlotHeight = heightRatio;
    this._capSlotViewportHeight = viewportHeightPx;
  }

  /**
   * Stores sticky-aware document-space track bounds for [data-founder-stage-slot].
   * Allows zero-DOM-read viewport alignment across sticky enter, pin, and release phases.
   */
  setFounderSlot(
    active: boolean,
    centerXRatio: number,
    restDocTopPx: number,
    maxDocTopPx: number,
    stickyTopPx: number,
    widthRatio: number,
    heightRatio: number,
    heightPx: number,
    viewportHeightPx: number
  ): void {
    this._founderSlotActive = active;
    this._founderSlotCenterX = centerXRatio;
    this._founderSlotRestDocTop = restDocTopPx;
    this._founderSlotMaxDocTop = maxDocTopPx;
    this._founderSlotStickyTop = stickyTopPx;
    this._founderSlotWidth = widthRatio;
    this._founderSlotHeight = heightRatio;
    this._founderSlotHeightPx = heightPx;
    this._founderSlotViewportHeight = viewportHeightPx;
  }

  setContactProgress(progress: number): void {
    this._contactProgress = Math.min(1, Math.max(0, progress));
  }

  setFooterProgress(progress: number): void {
    this._footerProgress = Math.min(1, Math.max(0, progress));
  }

  setContactComposing(active: boolean): void {
    this._targetContactComposing = active ? 1 : 0;
  }

  setContactSelection(activeKeyIndex: number, accentHex: string | null): void {
    this._contactActiveKeyIndex = activeKeyIndex;
    const [r, g, b] = parseHexColor(accentHex);
    this._targetContactAccentR = r;
    this._targetContactAccentG = g;
    this._targetContactAccentB = b;
  }

  setContactSlot(
    active: boolean,
    centerXRatio: number,
    docCenterYPx: number,
    widthRatio: number,
    heightRatio: number,
    viewportHeightPx: number
  ): void {
    this._contactSlotActive = active;
    this._contactSlotCenterX = centerXRatio;
    this._contactSlotDocCenterY = docCenterYPx;
    this._contactSlotWidth = widthRatio;
    this._contactSlotHeight = heightRatio;
    this._contactSlotViewportHeight = viewportHeightPx;
  }

  triggerContactImpulse(
    keyIndex: number,
    kind: 'key' | 'typing' | 'send' = 'key',
    keyChar?: string
  ): void {
    this.contactKeyListeners.forEach((listener) => listener(keyIndex, kind, keyChar));
  }

  onContactImpulse(listener: ContactKeyListener): () => void {
    this.contactKeyListeners.add(listener);
    return () => {
      this.contactKeyListeners.delete(listener);
    };
  }

  setContactPickHandler(handler: ContactPickHandler | null): void {
    this.contactPickHandler = handler;
  }

  pickContactKeyAtNdc(ndcX: number, ndcY: number): number {
    if (!this.contactPickHandler) return -1;
    return this.contactPickHandler(ndcX, ndcY);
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
    this._capabilitiesFocus += (this._targetCapabilitiesFocus - this._capabilitiesFocus) * workLerp;
    this._capabilityMode += (this._targetCapabilityMode - this._capabilityMode) * biasLerp;
    this._capabilityAccentR += (this._targetCapabilityAccentR - this._capabilityAccentR) * workLerp;
    this._capabilityAccentG += (this._targetCapabilityAccentG - this._capabilityAccentG) * workLerp;
    this._capabilityAccentB += (this._targetCapabilityAccentB - this._capabilityAccentB) * workLerp;
    this._founderFocus += (this._targetFounderFocus - this._founderFocus) * workLerp;
    this._founderChapter += (this._targetFounderChapter - this._founderChapter) * biasLerp;
    this._contactComposing += (this._targetContactComposing - this._contactComposing) * workLerp;
    this._contactAccentR += (this._targetContactAccentR - this._contactAccentR) * workLerp;
    this._contactAccentG += (this._targetContactAccentG - this._contactAccentG) * workLerp;
    this._contactAccentB += (this._targetContactAccentB - this._contactAccentB) * workLerp;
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
    this._capabilitiesProgress = 0;
    this._targetCapabilitiesFocus = 0;
    this._capabilitiesFocus = 0;
    this._targetCapabilityMode = 0;
    this._capabilityMode = 0;
    this._targetCapabilityAccentR = DEFAULT_WORK_ACCENT[0];
    this._targetCapabilityAccentG = DEFAULT_WORK_ACCENT[1];
    this._targetCapabilityAccentB = DEFAULT_WORK_ACCENT[2];
    this._capabilityAccentR = DEFAULT_WORK_ACCENT[0];
    this._capabilityAccentG = DEFAULT_WORK_ACCENT[1];
    this._capabilityAccentB = DEFAULT_WORK_ACCENT[2];
    this._founderProgress = 0;
    this._founderStoryProgress = 0;
    this._targetFounderFocus = 0;
    this._founderFocus = 0;
    this._targetFounderChapter = 0;
    this._founderChapter = 0;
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
    this._scrollY = 0;
    this._capSlotActive = false;
    this._founderSlotActive = false;
    this._contactProgress = 0;
    this._targetContactComposing = 0;
    this._contactComposing = 0;
    this._targetContactAccentR = DEFAULT_WORK_ACCENT[0];
    this._targetContactAccentG = DEFAULT_WORK_ACCENT[1];
    this._targetContactAccentB = DEFAULT_WORK_ACCENT[2];
    this._contactAccentR = DEFAULT_WORK_ACCENT[0];
    this._contactAccentG = DEFAULT_WORK_ACCENT[1];
    this._contactAccentB = DEFAULT_WORK_ACCENT[2];
    this._contactActiveKeyIndex = 0;
    this._contactSlotActive = false;
    this._footerProgress = 0;
    this.contactPickHandler = null;
  }
}

export const stageBridge = new StageBridgeImpl();
