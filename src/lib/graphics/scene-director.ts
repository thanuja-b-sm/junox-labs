import { AmbientScene } from './scenes/ambient-scene';
import { CapabilitiesTopologyScene } from './scenes/capabilities-topology';
import { ContactScene } from './scenes/contact-scene';
import { FounderScene } from './scenes/founder-scene';
import { JxScene } from './scenes/jx-scene';
import { SpatialFieldScene } from './scenes/spatial-field';
import { stageBridge } from './stage-bridge';
import type { ReadonlyStageState, StageContext, StageModule } from './types';

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Orchestrates active WebGL scenes and smoothly transitions scene weights
 * as scroll progresses. Designed for future section scenes to register cleanly.
 */
export class SceneDirector {
  private readonly modules: StageModule[] = [];
  private context: StageContext | null = null;

  constructor(initialModules?: StageModule[]) {
    if (initialModules && initialModules.length > 0) {
      this.modules.push(...initialModules);
    } else {
      this.modules.push(
        new AmbientScene(),
        new SpatialFieldScene(),
        new JxScene(),
        new CapabilitiesTopologyScene(),
        new FounderScene(),
        new ContactScene()
      );
    }
  }

  registerModule(module: StageModule): void {
    this.modules.push(module);
    if (this.context) {
      module.init(this.context);
    }
  }

  init(context: StageContext): void {
    this.context = context;
    for (let i = 0; i < this.modules.length; i++) {
      this.modules[i].init(context);
    }
  }

  onResize(width: number, height: number, dpr: number): void {
    for (let i = 0; i < this.modules.length; i++) {
      this.modules[i].onResize(width, height, dpr);
    }
  }

  update(elapsedSec: number, deltaSec: number): ReadonlyStageState {
    const heroProgress = stageBridge.state.heroProgress;
    const companyProgress = stageBridge.state.companyProgress;
    const workProgress = stageBridge.state.workProgress;
    const workFocus = stageBridge.state.workFocus;
    const capabilitiesProgress = stageBridge.state.capabilitiesProgress;
    const capabilitiesFocus = stageBridge.state.capabilitiesFocus;
    const founderProgress = stageBridge.state.founderProgress;
    const founderFocus = stageBridge.state.founderFocus;
    const contactProgress = stageBridge.state.contactProgress;
    const footerProgress = stageBridge.state.footerProgress;

    // Transition smoothly out of Hero 3D JX into downstream stages through Contact & Footer
    const transitionOut = smoothstep(0.14, 0.88, heroProgress);
    const companyFocus =
      smoothstep(0.0, 0.35, companyProgress) * (1 - smoothstep(0.75, 1.0, companyProgress) * 0.25);
    const workBand =
      smoothstep(0.0, 0.28, workProgress) * (1 - smoothstep(0.78, 1.0, workProgress) * 0.3);
    const capabilitiesBand =
      smoothstep(0.04, 0.3, capabilitiesProgress) *
      (1 - smoothstep(0.78, 1.0, capabilitiesProgress) * 0.35);
    const founderBand =
      smoothstep(0.04, 0.26, founderProgress) *
      (1 - smoothstep(0.8, 1.0, founderProgress) * 0.35);
    const contactBand =
      smoothstep(0.04, 0.28, contactProgress) *
      (1 - smoothstep(0.82, 1.0, contactProgress) * 0.45);
    const footerBand = smoothstep(0.02, 0.65, footerProgress);

    const jxWeight = 1 - transitionOut;
    const fieldWeight = Math.max(
      0.04,
      0.14 +
        transitionOut * 0.62 +
        companyFocus * 0.14 +
        workBand * 0.12 +
        capabilitiesBand * 0.18 +
        capabilitiesFocus * 0.08 -
        founderBand * 0.62 -
        contactBand * 0.24 -
        footerBand * 0.28
    );
    const ambientIntensity =
      0.92 +
      transitionOut * 0.12 +
      companyFocus * 0.06 +
      workBand * 0.05 +
      workFocus * 0.06 +
      capabilitiesBand * 0.06 +
      capabilitiesFocus * 0.04 +
      founderBand * 0.04 +
      founderFocus * 0.04 +
      contactBand * 0.05 -
      footerBand * 0.16;

    stageBridge.setSceneWeights(jxWeight, fieldWeight, ambientIntensity);
    const state = stageBridge.state;

    for (let i = 0; i < this.modules.length; i++) {
      this.modules[i].update(state, elapsedSec, deltaSec);
    }

    return state;
  }

  dispose(): void {
    for (let i = 0; i < this.modules.length; i++) {
      this.modules[i].dispose();
    }
    this.modules.length = 0;
    this.context = null;
  }
}
