import { Mesh, PlaneGeometry, ShaderMaterial, Vector2, Vector3 } from 'three';
import ambientFrag from '../shaders/ambient.frag?raw';
import ambientVert from '../shaders/ambient.vert?raw';
import type { ReadonlyStageState, StageContext, StageModule } from '../types';

export class AmbientScene implements StageModule {
  readonly id = 'ambient';

  private context: StageContext | null = null;
  private geometry: PlaneGeometry | null = null;
  private material: ShaderMaterial | null = null;
  private mesh: Mesh | null = null;
  private readonly pointerScratch = new Vector2();

  init(context: StageContext): void {
    this.context = context;
    this.geometry = new PlaneGeometry(2, 2);
    this.material = new ShaderMaterial({
      vertexShader: ambientVert,
      fragmentShader: ambientFrag,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uScrollProgress: { value: 0 },
        uScrollVelocity: { value: 0 },
        uPointer: { value: new Vector2(0, 0) },
        uResolution: { value: new Vector2(1440, 900) },
        uIntensity: { value: 1 },
        uFieldWeight: { value: 0.2 },
        uWorkProgress: { value: 0 },
        uWorkFocus: { value: 0 },
        uWorkAccent: { value: new Vector3(0.024, 0.72, 0.94) },
        uCapabilitiesProgress: { value: 0 },
        uCapabilityFocus: { value: 0 },
        uCapabilityAccent: { value: new Vector3(0.024, 0.72, 0.94) },
        uFooterProgress: { value: 0 },
      },
    });

    this.mesh = new Mesh(this.geometry, this.material);
    this.mesh.name = 'AmbientSubstrateQuad';
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = -10;
    context.scene.add(this.mesh);
  }

  onResize(width: number, height: number, dpr: number): void {
    if (!this.material) return;
    this.material.uniforms.uResolution.value.set(width * dpr, height * dpr);
  }

  update(state: ReadonlyStageState, elapsedSec: number): void {
    if (!this.material) return;
    this.pointerScratch.set(state.pointerX, state.pointerY);
    this.material.uniforms.uTime.value = elapsedSec;
    this.material.uniforms.uScrollProgress.value = state.scrollProgress;
    this.material.uniforms.uScrollVelocity.value = state.dampedScrollVelocity;
    this.material.uniforms.uPointer.value.copy(this.pointerScratch);
    this.material.uniforms.uIntensity.value = state.ambientIntensity;
    this.material.uniforms.uFieldWeight.value = state.fieldWeight;
    this.material.uniforms.uWorkProgress.value = state.workProgress;
    this.material.uniforms.uWorkFocus.value = state.workFocus;
    (this.material.uniforms.uWorkAccent.value as Vector3).set(
      state.workAccentR,
      state.workAccentG,
      state.workAccentB
    );
    this.material.uniforms.uCapabilitiesProgress.value = state.capabilitiesProgress;
    this.material.uniforms.uCapabilityFocus.value = state.capabilitiesFocus;
    (this.material.uniforms.uCapabilityAccent.value as Vector3).set(
      state.capabilityAccentR,
      state.capabilityAccentG,
      state.capabilityAccentB
    );
    this.material.uniforms.uFooterProgress.value = state.footerProgress;
  }

  dispose(): void {
    if (this.context && this.mesh) {
      this.context.scene.remove(this.mesh);
    }
    this.geometry?.dispose();
    this.material?.dispose();
    this.geometry = null;
    this.material = null;
    this.mesh = null;
    this.context = null;
  }
}
