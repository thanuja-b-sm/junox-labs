import { AmbientScene } from './scenes/ambient-scene';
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
      this.modules.push(new AmbientScene(), new SpatialFieldScene(), new JxScene());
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

    // Transition smoothly out of Hero 3D JX into Ambient + Spatial Field as user enters Company
    const transitionOut = smoothstep(0.14, 0.88, heroProgress);
    const jxWeight = 1 - transitionOut;
    const fieldWeight = 0.14 + transitionOut * 0.72;
    const ambientIntensity = 0.92 + transitionOut * 0.16;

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
