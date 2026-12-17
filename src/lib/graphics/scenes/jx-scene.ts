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
const WORLD_BASE_WIDTH = 3.72;
const WORLD_BASE_HEIGHT = 2.26;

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
 * cyan-to-violet gradient interpolation, bevel separation, and directional sheen.
 */
export function createOpticalMaterial(strokeMix: number): ShaderMaterial {
  return new ShaderMaterial({
    vertexShader: jxVert,
    fragmentShader: jxFrag,
    transparent: true,
    depthWrite: true,
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0 },
      uFresnelPower: { value: 2.2 },
      uStrokeMix: { value: strokeMix },
      uPointer: { value: new Vector2(0, 0) },
      uScrollProgress: { value: 0 },
      uScrollVelocity: { value: 0 },
    },
  });
}

/**
 * Primary Hero 3D JX Sculpture anchored cleanly to [data-hero-stage-slot].
 */
export class JxScene implements StageModule {
  readonly id = 'jx';

  private context: StageContext | null = null;
  private root: Group | null = null;
  private leftGroup: Group | null = null;
  private rightGroup: Group | null = null;
  private leftGeometry: ExtrudeGeometry | null = null;
  private rightGeometry: ExtrudeGeometry | null = null;
  private leftEdges: EdgesGeometry | null = null;
  private rightEdges: EdgesGeometry | null = null;
  private leftMaterial: ShaderMaterial | null = null;
  private rightMaterial: ShaderMaterial | null = null;
  private leftEdgeMaterial: LineBasicMaterial | null = null;
  private rightEdgeMaterial: LineBasicMaterial | null = null;

  private worldVisibleWidth = 6.8;
  private worldVisibleHeight = 3.99;
  private fallbackScale = 0.9;
  private fallbackOffsetX = 1.3;
  private entranceProgress = 0;
  private readonly pointerScratch = new Vector2();

  init(context: StageContext): void {
    this.context = context;
    const { bevelSegments, tier } = context.tier;
    const depth = 0.36;
    const curveSegments = tier >= 2 ? 22 : 12;

    const extrudeSettings = {
      depth,
      bevelEnabled: true,
      bevelSegments,
      steps: 1,
      bevelSize: 0.044,
      bevelThickness: 0.056,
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

    this.leftEdges = new EdgesGeometry(this.leftGeometry, 30);
    this.rightEdges = new EdgesGeometry(this.rightGeometry, 30);
    this.leftEdgeMaterial = new LineBasicMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0,
    });
    this.rightEdgeMaterial = new LineBasicMaterial({
      color: 0xc4b5fd,
      transparent: true,
      opacity: 0,
    });

    const leftLines = new LineSegments(this.leftEdges, this.leftEdgeMaterial);
    const rightLines = new LineSegments(this.rightEdges, this.rightEdgeMaterial);

    this.leftGroup = new Group();
    this.leftGroup.add(leftMesh, leftLines);

    this.rightGroup = new Group();
    this.rightGroup.add(rightMesh, rightLines);

    this.root = new Group();
    this.root.name = 'JxSculptureRoot';
    this.root.add(this.leftGroup, this.rightGroup);
    context.scene.add(this.root);
    this.entranceProgress = 0;
  }

  onResize(width: number, height: number): void {
    const aspect = width / Math.max(height, 1);
    const camera = this.context?.camera;
    const fovRad = ((camera?.fov ?? 42) * Math.PI) / 180;
    const distance = camera?.position.z ?? 5.2;

    this.worldVisibleHeight = 2 * distance * Math.tan(fovRad * 0.5);
    this.worldVisibleWidth = this.worldVisibleHeight * aspect;

    if (aspect < 0.85) {
      this.fallbackScale = 0.58;
      this.fallbackOffsetX = 0;
    } else if (aspect < 1.2) {
      this.fallbackScale = 0.74;
      this.fallbackOffsetX = 0.7;
    } else {
      this.fallbackScale = 0.88;
      this.fallbackOffsetX = 1.3;
    }
  }

  update(state: ReadonlyStageState, elapsedSec: number, deltaSec: number): void {
    if (!this.root || !this.leftMaterial || !this.rightMaterial) return;

    const visible = state.jxWeight > 0.01;
    this.root.visible = visible;
    if (!visible) return;

    // Smooth non-blocking entrance fade & settle
    if (this.entranceProgress < 1) {
      this.entranceProgress = Math.min(1, this.entranceProgress + deltaSec * 1.45);
    }
    const easedEntrance = 1 - Math.pow(1 - this.entranceProgress, 3);

    this.pointerScratch.set(state.pointerX, state.pointerY);

    let targetX = this.fallbackOffsetX;
    let targetY = 0;
    let targetScale = this.fallbackScale;

    if (state.heroSlotActive) {
      targetX = (state.heroSlotCenterX - 0.5) * this.worldVisibleWidth;
      targetY = (0.5 - state.heroSlotCenterY) * this.worldVisibleHeight;

      const slotWorldW = state.heroSlotWidth * this.worldVisibleWidth;
      const slotWorldH = state.heroSlotHeight * this.worldVisibleHeight;
      const fitScale = Math.min(
        (slotWorldW * 0.84) / WORLD_BASE_WIDTH,
        (slotWorldH * 0.84) / WORLD_BASE_HEIGHT
      );
      targetScale = Math.min(0.98, Math.max(0.42, fitScale));
    }

    const heroScroll = state.heroProgress;
    const idleFloatY = Math.sin(elapsedSec * 0.9) * 0.045;
    const idleRotY = Math.sin(elapsedSec * 0.52) * 0.065;
    const scrollLiftY = heroScroll * 1.35;
    const scrollRecedeZ = heroScroll * 2.15 + (1 - easedEntrance) * 0.65;

    this.root.position.set(
      targetX,
      targetY + idleFloatY + scrollLiftY - (1 - easedEntrance) * 0.14,
      -scrollRecedeZ
    );

    const pointerMul = this.context?.tier.isCoarsePointer ? 0.25 : 1.0;
    this.root.rotation.x = -state.pointerY * 0.2 * pointerMul + heroScroll * 0.48;
    this.root.rotation.y =
      -0.2 + state.pointerX * 0.3 * pointerMul + idleRotY + heroScroll * 0.92;
    this.root.rotation.z = state.pointerX * -0.04 * pointerMul;

    // Subtle differential Z depth between the two interlocking strokes
    if (this.leftGroup && this.rightGroup) {
      this.leftGroup.position.z = 0.025 + state.pointerX * -0.03 * pointerMul;
      this.rightGroup.position.z = -0.025 + state.pointerX * 0.03 * pointerMul;
    }

    const scale = targetScale * (0.9 + 0.1 * easedEntrance) * (0.82 + 0.18 * state.jxWeight);
    this.root.scale.set(scale, scale, scale);

    const opacity = state.jxWeight * easedEntrance * 0.96;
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

    if (this.leftEdgeMaterial) this.leftEdgeMaterial.opacity = 0.28 * state.jxWeight * easedEntrance;
    if (this.rightEdgeMaterial) this.rightEdgeMaterial.opacity = 0.28 * state.jxWeight * easedEntrance;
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
    this.leftGroup = null;
    this.rightGroup = null;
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
