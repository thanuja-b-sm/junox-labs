import type { PerspectiveCamera, Scene } from 'three';

export type GpuTierLevel = 0 | 1 | 2 | 3;

export interface GpuTierAssessment {
  tier: GpuTierLevel;
  webgl2Available: boolean;
  reducedMotion: boolean;
  saveData: boolean;
  isCoarsePointer: boolean;
  hardwareConcurrency: number;
  maxTextureSize: number;
  maxDpr: number;
  antialias: boolean;
  bevelSegments: number;
  fieldCols: number;
  fieldRows: number;
  reason: string;
}

export type ActiveVisualScene = 'jx' | 'ambient';

export interface ReadonlyStageState {
  readonly scrollProgress: number;
  readonly heroProgress: number;
  readonly companyProgress: number;
  readonly workProgress: number;
  readonly workFocus: number;
  readonly workAccentR: number;
  readonly workAccentG: number;
  readonly workAccentB: number;
  readonly capabilitiesProgress: number;
  readonly capabilitiesFocus: number;
  readonly capabilityMode: number;
  readonly capabilityAccentR: number;
  readonly capabilityAccentG: number;
  readonly capabilityAccentB: number;
  readonly disciplineBias: number;
  readonly scrollVelocity: number;
  readonly dampedScrollVelocity: number;
  readonly pointerX: number;
  readonly pointerY: number;
  readonly pointerActive: boolean;
  readonly activeScene: ActiveVisualScene;
  readonly jxWeight: number;
  readonly fieldWeight: number;
  readonly ambientIntensity: number;
  readonly heroSlotActive: boolean;
  readonly heroSlotCenterX: number;
  readonly heroSlotCenterY: number;
  readonly heroSlotWidth: number;
  readonly heroSlotHeight: number;
  readonly scrollY: number;
  readonly capabilitiesSlotActive: boolean;
  readonly capabilitiesSlotCenterX: number;
  readonly capabilitiesSlotDocCenterY: number;
  readonly capabilitiesSlotWidth: number;
  readonly capabilitiesSlotHeight: number;
  readonly capabilitiesSlotViewportHeight: number;
  readonly founderProgress: number;
  readonly founderStoryProgress: number;
  readonly founderFocus: number;
  readonly founderChapter: number;
  readonly founderSlotActive: boolean;
  readonly founderSlotCenterX: number;
  readonly founderSlotRestDocTop: number;
  readonly founderSlotMaxDocTop: number;
  readonly founderSlotStickyTop: number;
  readonly founderSlotWidth: number;
  readonly founderSlotHeight: number;
  readonly founderSlotHeightPx: number;
  readonly founderSlotViewportHeight: number;
  readonly contactProgress: number;
  readonly contactComposing: number;
  readonly contactAccentR: number;
  readonly contactAccentG: number;
  readonly contactAccentB: number;
  readonly contactActiveKeyIndex: number;
  readonly contactSlotActive: boolean;
  readonly contactSlotCenterX: number;
  readonly contactSlotDocCenterY: number;
  readonly contactSlotWidth: number;
  readonly contactSlotHeight: number;
  readonly contactSlotViewportHeight: number;
  readonly footerProgress: number;
}

export interface StageContext {
  scene: Scene;
  camera: PerspectiveCamera;
  tier: GpuTierAssessment;
}

export interface StageModule {
  readonly id: string;
  init(context: StageContext): void;
  onResize(width: number, height: number, dpr: number): void;
  update(state: ReadonlyStageState, elapsedSec: number, deltaSec: number): void;
  dispose(): void;
}
