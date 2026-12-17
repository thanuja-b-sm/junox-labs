import {
  EdgesGeometry,
  ExtrudeGeometry,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  ShaderMaterial,
  Shape,
  Vector2,
} from 'three';
import jxFrag from '../shaders/jx.frag?raw';
import jxVert from '../shaders/jx.vert?raw';
import type { ReadonlyStageState, StageContext, StageModule } from '../types';

const SVG_CENTER_X = 180;
const SVG_CENTER_Y = 110;
const SVG_SCALE = 0.0112;

function toWorldX(svgX: number): number {
  return (svgX - SVG_CENTER_X) * SVG_SCALE;
}

function toWorldY(svgY: number): number {
  return (SVG_CENTER_Y - svgY) * SVG_SCALE;
}

/**
 * Left J-chevron stroke derived from src/assets/brand/jx-mark.svg & jx-mark.png.
 */
function createLeftJShape(): Shape {
  const s = new Shape();
  s.moveTo(toWorldX(70), toWorldY(9));
  s.lineTo(toWorldX(142), toWorldY(9));
  s.quadraticCurveTo(toWorldX(149), toWorldY(9), toWorldX(154), toWorldY(15));
  s.lineTo(toWorldX(199), toWorldY(71));
  s.quadraticCurveTo(toWorldX(204), toWorldY(78), toWorldX(199), toWorldY(85));
  s.lineTo(toWorldX(136), toWorldY(176));
  s.quadraticCurveTo(toWorldX(119), toWorldY(209), toWorldX(92), toWorldY(210));
  s.lineTo(toWorldX(18), toWorldY(210));
  s.quadraticCurveTo(toWorldX(11), toWorldY(210), toWorldX(15), toWorldY(203));
  s.lineTo(toWorldX(43), toWorldY(166));
  s.quadraticCurveTo(toWorldX(48), toWorldY(160), toWorldX(56), toWorldY(160));
  s.lineTo(toWorldX(74), toWorldY(160));
  s.lineTo(toWorldX(128), toWorldY(94));
  s.quadraticCurveTo(toWorldX(131), toWorldY(89), toWorldX(127), toWorldY(83));
  s.lineTo(toWorldX(67), toWorldY(15));
  s.quadraticCurveTo(toWorldX(64), toWorldY(9), toWorldX(70), toWorldY(9));
  return s;
}

/**
 * Right <-chevron stroke derived from src/assets/brand/jx-mark.svg & jx-mark.png.
 */
function createRightChevronShape(): Shape {
  const s = new Shape();
  s.moveTo(toWorldX(275), toWorldY(9));
  s.lineTo(toWorldX(344), toWorldY(9));
  s.quadraticCurveTo(toWorldX(350), toWorldY(9), toWorldX(346), toWorldY(15));
  s.lineTo(toWorldX(269), toWorldY(105));
  s.quadraticCurveTo(toWorldX(264), toWorldY(111), toWorldX(269), toWorldY(117));
  s.lineTo(toWorldX(338), toWorldY(203));
  s.quadraticCurveTo(toWorldX(342), toWorldY(210), toWorldX(334), toWorldY(210));
  s.lineTo(toWorldX(259), toWorldY(210));
  s.quadraticCurveTo(toWorldX(254), toWorldY(210), toWorldX(250), toWorldY(205));
  s.lineTo(toWorldX(194), toWorldY(119));
  s.quadraticCurveTo(toWorldX(190), toWorldY(112), toWorldX(195), toWorldY(105));
  s.lineTo(toWorldX(269), toWorldY(14));
  s.quadraticCurveTo(toWorldX(272), toWorldY(9), toWorldX(275), toWorldY(9));
  return s;
}

/**
 * Experiment 03A: Reusable procedural optical shader material with Fresnel rim,
 * cyan-to-violet gradient interpolation, and directional pointer sheen.
 */
export function createOpticalMaterial(strokeMix: number): ShaderMaterial {
  return new ShaderMaterial({
    vertexShader: jxVert,
    fragmentShader: jxFrag,
    transparent: true,
    depthWrite: true,
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0.96 },
      uFresnelPower: { value: 2.35 },
      uStrokeMix: { value: strokeMix },
      uPointer: { value: new Vector2(0, 0) },
      uScrollProgress: { value: 0 },
      uScrollVelocity: { value: 0 },
    },
  });
}

/**
 * Experiment 02: Extruded & beveled 3D JX Sculpture.
 */
export class JxScene implements StageModule {
  readonly id = 'jx';

  private context: StageContext | null = null;
  private root: Group | null = null;
  private leftGeometry: ExtrudeGeometry | null = null;
  private rightGeometry: ExtrudeGeometry | null = null;
  private leftEdges: EdgesGeometry | null = null;
  private rightEdges: EdgesGeometry | null = null;
  private leftMaterial: ShaderMaterial | null = null;
  private rightMaterial: ShaderMaterial | null = null;
  private leftEdgeMaterial: LineBasicMaterial | null = null;
  private rightEdgeMaterial: LineBasicMaterial | null = null;

  private baseScale = 1;
  private baseOffsetX = 1.25;
  private readonly pointerScratch = new Vector2();

  init(context: StageContext): void {
    this.context = context;
    const { bevelSegments, tier } = context.tier;
    const depth = 0.34;
    const curveSegments = tier >= 2 ? 20 : 12;

    const extrudeSettings = {
      depth,
      bevelEnabled: true,
      bevelSegments,
      steps: 1,
      bevelSize: 0.042,
      bevelThickness: 0.052,
      curveSegments,
    };

    this.leftGeometry = new ExtrudeGeometry(createLeftJShape(), extrudeSettings);
    this.leftGeometry.translate(0, 0, -depth * 0.5);
    this.leftGeometry.computeVertexNormals();

    this.rightGeometry = new ExtrudeGeometry(createRightChevronShape(), extrudeSettings);
    this.rightGeometry.translate(0, 0, -depth * 0.5);
    this.rightGeometry.computeVertexNormals();

    this.leftMaterial = createOpticalMaterial(0.0);
    this.rightMaterial = createOpticalMaterial(1.0);

    const leftMesh = new Mesh(this.leftGeometry, this.leftMaterial);
    const rightMesh = new Mesh(this.rightGeometry, this.rightMaterial);

    // Subtle crisp edge contours emphasizing machined bevel geometry
    this.leftEdges = new EdgesGeometry(this.leftGeometry, 32);
    this.rightEdges = new EdgesGeometry(this.rightGeometry, 32);
    this.leftEdgeMaterial = new LineBasicMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.24,
    });
    this.rightEdgeMaterial = new LineBasicMaterial({
      color: 0xc4b5fd,
      transparent: true,
      opacity: 0.24,
    });

    const leftLines = new LineSegments(this.leftEdges, this.leftEdgeMaterial);
    const rightLines = new LineSegments(this.rightEdges, this.rightEdgeMaterial);

    this.root = new Group();
    this.root.name = 'JxSculptureRoot';
    this.root.add(leftMesh, rightMesh, leftLines, rightLines);
    context.scene.add(this.root);
  }

  onResize(width: number, height: number): void {
    const aspect = width / Math.max(height, 1);
    if (aspect < 0.85) {
      this.baseScale = 0.62;
      this.baseOffsetX = 0;
    } else if (aspect < 1.2) {
      this.baseScale = 0.78;
      this.baseOffsetX = 0.75;
    } else {
      this.baseScale = 0.92;
      this.baseOffsetX = 1.35;
    }
  }

  update(state: ReadonlyStageState, elapsedSec: number): void {
    if (!this.root || !this.leftMaterial || !this.rightMaterial) return;

    const visible = state.jxWeight > 0.01;
    this.root.visible = visible;
    if (!visible) return;

    this.pointerScratch.set(state.pointerX, state.pointerY);

    const idleFloatY = Math.sin(elapsedSec * 0.95) * 0.065;
    const idleRotY = Math.sin(elapsedSec * 0.55) * 0.08;
    const scrollRecede = (1 - state.jxWeight) * 2.4;

    this.root.position.set(
      this.baseOffsetX * state.jxWeight,
      idleFloatY + (1 - state.jxWeight) * 0.45,
      -scrollRecede
    );

    this.root.rotation.x = -state.pointerY * 0.24 + state.scrollProgress * 0.55;
    this.root.rotation.y = -0.22 + state.pointerX * 0.34 + idleRotY + state.scrollProgress * 1.15;
    this.root.rotation.z = state.pointerX * -0.05;

    const s = this.baseScale * (0.76 + 0.24 * state.jxWeight);
    this.root.scale.set(s, s, s);

    const opacity = state.jxWeight * 0.92;
    this.leftMaterial.uniforms.uTime.value = elapsedSec;
    this.leftMaterial.uniforms.uOpacity.value = opacity;
    this.leftMaterial.uniforms.uPointer.value.copy(this.pointerScratch);
    this.leftMaterial.uniforms.uScrollProgress.value = state.scrollProgress;
    this.leftMaterial.uniforms.uScrollVelocity.value = state.dampedScrollVelocity;

    this.rightMaterial.uniforms.uTime.value = elapsedSec;
    this.rightMaterial.uniforms.uOpacity.value = opacity;
    this.rightMaterial.uniforms.uPointer.value.copy(this.pointerScratch);
    this.rightMaterial.uniforms.uScrollProgress.value = state.scrollProgress;
    this.rightMaterial.uniforms.uScrollVelocity.value = state.dampedScrollVelocity;

    if (this.leftEdgeMaterial) this.leftEdgeMaterial.opacity = 0.24 * state.jxWeight;
    if (this.rightEdgeMaterial) this.rightEdgeMaterial.opacity = 0.24 * state.jxWeight;
  }

  dispose(): void {
    if (this.context && this.root) {
      this.context.scene.remove(this.root);
    }
    this.leftGeometry?.dispose();
    this.rightGeometry?.dispose();
    this.leftEdges?.dispose();
    this.rightEdges?.dispose();
    this.leftMaterial?.dispose();
    this.rightMaterial?.dispose();
    this.leftEdgeMaterial?.dispose();
    this.rightEdgeMaterial?.dispose();

    this.root = null;
    this.leftGeometry = null;
    this.rightGeometry = null;
    this.leftEdges = null;
    this.rightEdges = null;
    this.leftMaterial = null;
    this.rightMaterial = null;
    this.leftEdgeMaterial = null;
    this.rightEdgeMaterial = null;
    this.context = null;
  }
}
