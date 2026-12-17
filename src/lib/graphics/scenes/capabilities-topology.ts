import {
  BufferGeometry,
  Color,
  DoubleSide,
  Group,
  Line,
  LineBasicMaterial,
  Mesh,
  MeshBasicMaterial,
  OctahedronGeometry,
  RingGeometry,
  Vector3,
} from 'three';
import type { ReadonlyStageState, StageContext, StageModule } from '../types';

const WORLD_SPAN_WIDTH = 3.2;
const WORLD_SPAN_HEIGHT = 1.6;

const NODE_COORDS: readonly Vector3[] = [
  new Vector3(-0.96, 0.34, 0.2), // 01 Systems & Applications
  new Vector3(0.96, 0.34, -0.18), // 02 Intelligence & Data
  new Vector3(0.0, -0.36, 0.26), // 03 Experimental & R&D
];

const CORE_COORD = new Vector3(0.0, 0.06, -0.04);

const NODE_HEX_COLORS: readonly number[] = [0x38bdf8, 0x2dd4bf, 0x818cf8];
const SLATE_EDGE_COLOR = new Color(0x64748b);
const CORE_BASE_COLOR = new Color(0xcbd5e1);

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

interface NodeAssembly {
  group: Group;
  kernelMesh: Mesh;
  kernelMaterial: MeshBasicMaterial;
  tiltRingMesh: Mesh;
  tiltRingMaterial: MeshBasicMaterial;
  activeRingMesh: Mesh;
  activeRingMaterial: MeshBasicMaterial;
  baseColor: Color;
  currentHighlight: number;
}

interface EdgePath {
  fromIdx: number;
  toIdx: number; // -1 denotes central Synthesis Core
  line: Line;
  material: LineBasicMaterial;
  targetColor: Color;
}

/**
 * Restrained 3D WebGL representation of Junox Labs' three interconnected capability domains
 * and Synthesis Core, rendered on the single persistent WebGL stage aligned with
 * [data-capabilities-stage-slot].
 */
export class CapabilitiesTopologyScene implements StageModule {
  readonly id = 'capabilities-topology';

  private context: StageContext | null = null;
  private root: Group | null = null;

  private coreGroup: Group | null = null;
  private coreMesh: Mesh | null = null;
  private coreMaterial: MeshBasicMaterial | null = null;
  private coreGimbalInner: Mesh | null = null;
  private coreGimbalInnerMat: MeshBasicMaterial | null = null;
  private coreGimbalOuter: Mesh | null = null;
  private coreGimbalOuterMat: MeshBasicMaterial | null = null;

  private readonly nodes: NodeAssembly[] = [];
  private readonly edges: EdgePath[] = [];
  private readonly pulseMeshes: Mesh[] = [];
  private readonly pulseMaterials: MeshBasicMaterial[] = [];
  private readonly disposables: Array<{ dispose: () => void }> = [];

  private worldVisibleWidth = 6.8;
  private worldVisibleHeight = 3.99;

  // Pre-allocated scratch helpers (zero per-frame GC)
  private readonly activeAccentColor = new Color(0x38bdf8);
  private readonly pulseStart = new Vector3();
  private readonly pulseEnd = new Vector3();
  private readonly pulsePos = new Vector3();

  init(context: StageContext): void {
    this.context = context;
    const root = new Group();
    root.name = 'CapabilitiesTopologyRoot';
    root.visible = false;
    this.root = root;

    // Shared compact geometries
    const kernelGeo = new OctahedronGeometry(0.086, 0);
    const tiltRingGeo = new RingGeometry(0.145, 0.154, 40);
    const activeRingGeo = new RingGeometry(0.21, 0.219, 48);
    const coreGeo = new OctahedronGeometry(0.106, 0);
    const coreGimbalInnerGeo = new RingGeometry(0.185, 0.193, 48);
    const coreGimbalOuterGeo = new RingGeometry(0.255, 0.262, 56);
    const pulseGeo = new OctahedronGeometry(0.024, 0);

    this.disposables.push(
      kernelGeo,
      tiltRingGeo,
      activeRingGeo,
      coreGeo,
      coreGimbalInnerGeo,
      coreGimbalOuterGeo,
      pulseGeo
    );

    // Build Central Synthesis Core
    const coreGroup = new Group();
    coreGroup.position.copy(CORE_COORD);

    const coreMaterial = new MeshBasicMaterial({
      color: CORE_BASE_COLOR.clone(),
      transparent: true,
      opacity: 0.72,
    });
    const coreMesh = new Mesh(coreGeo, coreMaterial);

    const coreGimbalInnerMat = new MeshBasicMaterial({
      color: 0x94a3b8,
      side: DoubleSide,
      transparent: true,
      opacity: 0.42,
    });
    const coreGimbalInner = new Mesh(coreGimbalInnerGeo, coreGimbalInnerMat);
    coreGimbalInner.rotation.x = 0.68;

    const coreGimbalOuterMat = new MeshBasicMaterial({
      color: 0x64748b,
      side: DoubleSide,
      transparent: true,
      opacity: 0.26,
    });
    const coreGimbalOuter = new Mesh(coreGimbalOuterGeo, coreGimbalOuterMat);
    coreGimbalOuter.rotation.x = -0.52;
    coreGimbalOuter.rotation.y = 0.45;

    coreGroup.add(coreMesh, coreGimbalInner, coreGimbalOuter);
    root.add(coreGroup);

    this.coreGroup = coreGroup;
    this.coreMesh = coreMesh;
    this.coreMaterial = coreMaterial;
    this.coreGimbalInner = coreGimbalInner;
    this.coreGimbalInnerMat = coreGimbalInnerMat;
    this.coreGimbalOuter = coreGimbalOuter;
    this.coreGimbalOuterMat = coreGimbalOuterMat;
    this.disposables.push(coreMaterial, coreGimbalInnerMat, coreGimbalOuterMat);

    // Build 3 Capability Nodes
    for (let i = 0; i < NODE_COORDS.length; i++) {
      const baseColor = new Color(NODE_HEX_COLORS[i]);
      const nodeGroup = new Group();
      nodeGroup.position.copy(NODE_COORDS[i]);

      const kernelMaterial = new MeshBasicMaterial({
        color: baseColor,
        transparent: true,
        opacity: 0.75,
      });
      const kernelMesh = new Mesh(kernelGeo, kernelMaterial);

      const tiltRingMaterial = new MeshBasicMaterial({
        color: baseColor,
        side: DoubleSide,
        transparent: true,
        opacity: 0.42,
      });
      const tiltRingMesh = new Mesh(tiltRingGeo, tiltRingMaterial);
      tiltRingMesh.rotation.x = i === 2 ? -0.45 : 0.48;
      tiltRingMesh.rotation.y = i === 0 ? 0.35 : -0.35;

      const activeRingMaterial = new MeshBasicMaterial({
        color: baseColor,
        side: DoubleSide,
        transparent: true,
        opacity: 0,
      });
      const activeRingMesh = new Mesh(activeRingGeo, activeRingMaterial);

      nodeGroup.add(kernelMesh, tiltRingMesh, activeRingMesh);
      root.add(nodeGroup);

      this.nodes.push({
        group: nodeGroup,
        kernelMesh,
        kernelMaterial,
        tiltRingMesh,
        tiltRingMaterial,
        activeRingMesh,
        activeRingMaterial,
        baseColor,
        currentHighlight: i === 0 ? 1 : 0,
      });
      this.disposables.push(kernelMaterial, tiltRingMaterial, activeRingMaterial);
    }

    // Build 6 Thin 3D Connecting Paths (3 Triangle Edges + 3 Core Spokes)
    const pairs: Array<[number, number]> = [
      [0, 1],
      [1, 2],
      [2, 0],
      [0, -1],
      [1, -1],
      [2, -1],
    ];

    for (let i = 0; i < pairs.length; i++) {
      const [fromIdx, toIdx] = pairs[i];
      const start = NODE_COORDS[fromIdx];
      const end = toIdx === -1 ? CORE_COORD : NODE_COORDS[toIdx];

      const lineGeo = new BufferGeometry().setFromPoints([start, end]);
      const lineMat = new LineBasicMaterial({
        color: SLATE_EDGE_COLOR.clone(),
        transparent: true,
        opacity: 0.22,
      });
      const line = new Line(lineGeo, lineMat);
      root.add(line);

      this.edges.push({
        fromIdx,
        toIdx,
        line,
        material: lineMat,
        targetColor: new Color(SLATE_EDGE_COLOR),
      });
      this.disposables.push(lineGeo, lineMat);
    }

    // Build 3 Small Travelling Light Signals along active connections
    for (let i = 0; i < 3; i++) {
      const pulseMat = new MeshBasicMaterial({
        color: 0xe0f7ff,
        transparent: true,
        opacity: 0,
      });
      const pulseMesh = new Mesh(pulseGeo, pulseMat);
      root.add(pulseMesh);

      this.pulseMeshes.push(pulseMesh);
      this.pulseMaterials.push(pulseMat);
      this.disposables.push(pulseMat);
    }

    context.scene.add(root);
  }

  onResize(width: number, height: number): void {
    const aspect = width / Math.max(height, 1);
    const camera = this.context?.camera;
    const fovRad = ((camera?.fov ?? 42) * Math.PI) / 180;
    const distance = camera?.position.z ?? 5.2;

    this.worldVisibleHeight = 2 * distance * Math.tan(fovRad * 0.5);
    this.worldVisibleWidth = this.worldVisibleHeight * aspect;
  }

  update(state: ReadonlyStageState, elapsedSec: number, deltaSec: number): void {
    if (!this.root || !this.coreGroup) return;

    const fadeIn = smoothstep(0.02, 0.2, state.capabilitiesProgress);
    const fadeOut = 1 - smoothstep(0.82, 0.99, state.capabilitiesProgress);
    const visibilityAlpha = fadeIn * fadeOut;

    const isVisible =
      state.capabilitiesSlotActive &&
      state.capabilitiesProgress > 0.01 &&
      state.capabilitiesProgress < 0.99 &&
      visibilityAlpha > 0.01;

    this.root.visible = isVisible;
    if (!isVisible) return;

    // Position seamlessly inside the [data-capabilities-stage-slot] window without DOM reads
    const viewportCenterY =
      (state.capabilitiesSlotDocCenterY - state.scrollY) /
      Math.max(state.capabilitiesSlotViewportHeight, 1);

    const worldX = (state.capabilitiesSlotCenterX - 0.5) * this.worldVisibleWidth;
    const worldY =
      (0.5 - viewportCenterY) * this.worldVisibleHeight - state.scrollProgress * 0.22;

    const slotWorldW = state.capabilitiesSlotWidth * this.worldVisibleWidth;
    const slotWorldH = state.capabilitiesSlotHeight * this.worldVisibleHeight;
    const fitScale = Math.min(
      (slotWorldW * 0.92) / WORLD_SPAN_WIDTH,
      (slotWorldH * 0.92) / WORLD_SPAN_HEIGHT
    );
    const scale = Math.min(1.18, Math.max(0.42, fitScale)) * (0.94 + 0.06 * visibilityAlpha);

    this.root.position.set(worldX, worldY, -0.05);
    this.root.scale.set(scale, scale, scale);

    // Subtle pointer parallax on desktop (restrained on touch devices)
    const pointerMul = this.context?.tier.isCoarsePointer ? 0.2 : 1.0;
    const motionMul = this.context?.tier.reducedMotion ? 0 : 1;
    const breathZ = Math.sin(elapsedSec * 0.45) * 0.022 * motionMul;

    this.root.rotation.x = -state.pointerY * 0.09 * pointerMul + 0.08;
    this.root.rotation.y = state.pointerX * 0.14 * pointerMul + Math.sin(elapsedSec * 0.35) * 0.03 * motionMul;
    this.root.rotation.z = breathZ;

    // Sync active accent color from StageBridge
    this.activeAccentColor.setRGB(
      state.capabilityAccentR,
      state.capabilityAccentG,
      state.capabilityAccentB
    );
    const activeNodeIdx = Math.min(2, Math.max(0, Math.round(state.capabilityMode)));
    const lerpRate = 1 - Math.exp(-6.5 * deltaSec);

    // Update Central Synthesis Core illumination & gyroscopic motion
    if (
      this.coreMesh &&
      this.coreMaterial &&
      this.coreGimbalInner &&
      this.coreGimbalInnerMat &&
      this.coreGimbalOuter &&
      this.coreGimbalOuterMat
    ) {
      this.coreMesh.rotation.y = elapsedSec * 0.38 * motionMul;
      this.coreMesh.rotation.x = elapsedSec * 0.22 * motionMul;
      this.coreGimbalInner.rotation.z = elapsedSec * 0.28 * motionMul;
      this.coreGimbalOuter.rotation.z = -elapsedSec * 0.18 * motionMul;

      this.coreMaterial.color.copy(CORE_BASE_COLOR).lerp(this.activeAccentColor, 0.55);
      this.coreMaterial.opacity = (0.68 + state.capabilitiesFocus * 0.22) * visibilityAlpha;
      this.coreGimbalInnerMat.color.copy(this.activeAccentColor);
      this.coreGimbalInnerMat.opacity = (0.4 + state.capabilitiesFocus * 0.24) * visibilityAlpha;
      this.coreGimbalOuterMat.color.copy(this.activeAccentColor);
      this.coreGimbalOuterMat.opacity = 0.24 * visibilityAlpha;
    }

    // Update the 3 Capability Nodes
    for (let i = 0; i < this.nodes.length; i++) {
      const node = this.nodes[i];
      const targetHighlight = i === activeNodeIdx ? 1 : 0;
      node.currentHighlight += (targetHighlight - node.currentHighlight) * lerpRate;

      const h = node.currentHighlight;
      node.kernelMesh.rotation.y = elapsedSec * (0.35 + h * 0.4) * motionMul;
      node.tiltRingMesh.rotation.z = elapsedSec * (i % 2 === 0 ? 0.24 : -0.24) * motionMul;

      const kernelScale = 0.92 + h * 0.28;
      node.kernelMesh.scale.set(kernelScale, kernelScale, kernelScale);
      node.kernelMaterial.opacity = (0.42 + h * 0.52) * visibilityAlpha;
      node.tiltRingMaterial.opacity = (0.22 + h * 0.52) * visibilityAlpha;

      const ringScale = 0.72 + h * 0.32;
      node.activeRingMesh.scale.set(ringScale, ringScale, ringScale);
      node.activeRingMaterial.opacity = h * 0.72 * visibilityAlpha;
    }

    // Update Thin 3D Connecting Paths
    for (let i = 0; i < this.edges.length; i++) {
      const edge = this.edges[i];
      const connected = edge.fromIdx === activeNodeIdx || edge.toIdx === activeNodeIdx;
      const targetOpacity = (connected ? 0.68 + state.capabilitiesFocus * 0.14 : 0.17) * visibilityAlpha;

      edge.targetColor.copy(connected ? this.activeAccentColor : SLATE_EDGE_COLOR);
      edge.material.color.lerp(edge.targetColor, lerpRate);
      edge.material.opacity += (targetOpacity - edge.material.opacity) * lerpRate;
    }

    // Update Travelling Light Signals along the 3 active paths connected to activeNodeIdx
    const siblingA = (activeNodeIdx + 1) % 3;
    const siblingB = (activeNodeIdx + 2) % 3;
    const activeCoord = NODE_COORDS[activeNodeIdx];

    for (let i = 0; i < this.pulseMeshes.length; i++) {
      const mesh = this.pulseMeshes[i];
      const mat = this.pulseMaterials[i];

      if (i === 0) {
        this.pulseStart.copy(activeCoord);
        this.pulseEnd.copy(CORE_COORD);
      } else if (i === 1) {
        this.pulseStart.copy(CORE_COORD);
        this.pulseEnd.copy(NODE_COORDS[siblingA]);
      } else {
        this.pulseStart.copy(activeCoord);
        this.pulseEnd.copy(NODE_COORDS[siblingB]);
      }

      const phase = (elapsedSec * 0.42 + i * 0.33) % 1;
      this.pulsePos.lerpVectors(this.pulseStart, this.pulseEnd, phase);
      mesh.position.copy(this.pulsePos);

      const pulseEnvelope = Math.sin(phase * Math.PI);
      const pulseScale = 0.65 + pulseEnvelope * 0.65;
      mesh.scale.set(pulseScale, pulseScale, pulseScale);

      mat.color.copy(this.activeAccentColor).lerp(CORE_BASE_COLOR, 0.35);
      mat.opacity = pulseEnvelope * 0.88 * visibilityAlpha * motionMul;
      mesh.visible = mat.opacity > 0.02;
    }
  }

  dispose(): void {
    if (this.context && this.root) {
      this.context.scene.remove(this.root);
    }
    for (let i = 0; i < this.disposables.length; i++) {
      this.disposables[i].dispose();
    }
    this.disposables.length = 0;
    this.nodes.length = 0;
    this.edges.length = 0;
    this.pulseMeshes.length = 0;
    this.pulseMaterials.length = 0;
    this.root = null;
    this.coreGroup = null;
    this.context = null;
  }
}
