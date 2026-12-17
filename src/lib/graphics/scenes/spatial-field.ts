import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Points,
  ShaderMaterial,
  Vector2,
  Vector3,
} from 'three';
import fieldFrag from '../shaders/field.frag?raw';
import fieldVert from '../shaders/field.vert?raw';
import type { ReadonlyStageState, StageContext, StageModule } from '../types';

/**
 * Experiment 03B: Structured Computational Spatial Field.
 * A deterministic coordinate lattice driven in the vertex shader by scroll progress,
 * velocity shear, and pointer proximity rather than random floating particles.
 */
export class SpatialFieldScene implements StageModule {
  readonly id = 'spatial-field';

  private context: StageContext | null = null;
  private geometry: BufferGeometry | null = null;
  private material: ShaderMaterial | null = null;
  private points: Points | null = null;
  private readonly pointerScratch = new Vector2();

  init(context: StageContext): void {
    this.context = context;
    const { fieldCols, fieldRows, maxDpr } = context.tier;
    const totalPoints = fieldCols * fieldRows;

    const positions = new Float32Array(totalPoints * 3);
    const phases = new Float32Array(totalPoints);

    const spanX = 8.4;
    const spanY = 4.6;

    let ptr = 0;
    let phasePtr = 0;
    for (let r = 0; r < fieldRows; r++) {
      const ny = fieldRows > 1 ? r / (fieldRows - 1) - 0.5 : 0;
      for (let c = 0; c < fieldCols; c++) {
        const nx = fieldCols > 1 ? c / (fieldCols - 1) - 0.5 : 0;
        positions[ptr++] = nx * spanX;
        positions[ptr++] = ny * spanY;
        positions[ptr++] = -1.6;
        phases[phasePtr++] = (c * 0.37 + r * 0.61) % (Math.PI * 2);
      }
    }

    this.geometry = new BufferGeometry();
    this.geometry.setAttribute('position', new BufferAttribute(positions, 3));
    this.geometry.setAttribute('aPhase', new BufferAttribute(phases, 1));

    this.material = new ShaderMaterial({
      vertexShader: fieldVert,
      fragmentShader: fieldFrag,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uScrollProgress: { value: 0 },
        uCompanyProgress: { value: 0 },
        uDisciplineBias: { value: 0.35 },
        uScrollVelocity: { value: 0 },
        uPointer: { value: new Vector2(0, 0) },
        uPointScale: { value: Math.min(window.devicePixelRatio || 1, maxDpr) },
        uFieldWeight: { value: 0.2 },
        uWorkProgress: { value: 0 },
        uWorkFocus: { value: 0 },
        uWorkAccent: { value: new Vector3(0.024, 0.72, 0.94) },
        uCapabilitiesProgress: { value: 0 },
        uCapabilityMode: { value: 0 },
        uCapabilityAccent: { value: new Vector3(0.024, 0.72, 0.94) },
      },
    });

    this.points = new Points(this.geometry, this.material);
    this.points.name = 'SpatialLatticeField';
    this.points.renderOrder = -2;
    context.scene.add(this.points);
  }

  onResize(_width: number, _height: number, dpr: number): void {
    if (!this.material) return;
    this.material.uniforms.uPointScale.value = dpr;
  }

  update(state: ReadonlyStageState, elapsedSec: number): void {
    if (!this.material || !this.points) return;

    this.pointerScratch.set(state.pointerX, state.pointerY);
    this.material.uniforms.uTime.value = elapsedSec;
    this.material.uniforms.uScrollProgress.value = state.scrollProgress;
    this.material.uniforms.uCompanyProgress.value = state.companyProgress;
    this.material.uniforms.uDisciplineBias.value = state.disciplineBias;
    this.material.uniforms.uScrollVelocity.value = state.dampedScrollVelocity;
    this.material.uniforms.uPointer.value.copy(this.pointerScratch);
    this.material.uniforms.uFieldWeight.value = state.fieldWeight;
    this.material.uniforms.uWorkProgress.value = state.workProgress;
    this.material.uniforms.uWorkFocus.value = state.workFocus;
    (this.material.uniforms.uWorkAccent.value as Vector3).set(
      state.workAccentR,
      state.workAccentG,
      state.workAccentB
    );
    this.material.uniforms.uCapabilitiesProgress.value = state.capabilitiesProgress;
    this.material.uniforms.uCapabilityMode.value = state.capabilityMode;
    (this.material.uniforms.uCapabilityAccent.value as Vector3).set(
      state.capabilityAccentR,
      state.capabilityAccentG,
      state.capabilityAccentB
    );

    // Subtle field rotation coupled to scroll state + active capability focus
    const capInfluence = Math.sin(state.capabilitiesProgress * Math.PI);
    this.points.rotation.x =
      -0.18 + state.scrollProgress * 0.22 + state.companyProgress * 0.08 + capInfluence * 0.05;
    this.points.rotation.y =
      state.pointerX * 0.08 +
      (state.disciplineBias - 0.35) * 0.08 +
      (state.capabilityMode - 1) * capInfluence * 0.06;
    this.points.visible = state.fieldWeight > 0.01;
  }

  dispose(): void {
    if (this.context && this.points) {
      this.context.scene.remove(this.points);
    }
    this.geometry?.dispose();
    this.material?.dispose();
    this.geometry = null;
    this.material = null;
    this.points = null;
    this.context = null;
  }
}
