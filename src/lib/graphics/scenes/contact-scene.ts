import {
  CanvasTexture,
  Color,
  ExtrudeGeometry,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  LinearFilter,
  Matrix4,
  Mesh,
  Object3D,
  Raycaster,
  ShaderMaterial,
  Shape,
  Vector2,
  Vector3,
} from 'three';
import keycapFrag from '../shaders/keycap.frag?raw';
import keycapVert from '../shaders/keycap.vert?raw';
import { stageBridge } from '../stage-bridge';
import type { ReadonlyStageState, StageContext, StageModule } from '../types';

const CHASSIS_WIDTH = 5.42;
const CHASSIS_DEPTH = 2.42;
const UNIT_PITCH_X = 0.425;
const UNIT_CAP_W = 0.375;
const UNIT_CAP_H = 0.355;
const SPACE_CAP_W = 2.04;
const SPACE_CAP_H = 0.345;

// Dark matte hardware palette: restrained coral-red Spacebar edge, dark slate-blue Enter, deep graphite keys
const WARM_KEY_ACCENT = 0xd9382c;
const SPACE_BRIGHT_ACCENT = 0xeb4636;
const CYAN_KEY_ACCENT = 0x2272e0;
const ENTER_BRIGHT_ACCENT = 0x2f88ff;
const DEFAULT_KEY_SLATE = 0x293448;

interface KeyboardKeyDef {
  legend: string;
  keyCode?: string;
  x: number;
  y: number;
  uWidth: number;
  actionIndex: number; // 8 = Spacebar, 9 = Enter/Return, -1 = Standard Key
  accentHex: number;
  isSpace?: boolean;
}

function buildKeyboardLayout(): KeyboardKeyDef[] {
  const keys: KeyboardKeyDef[] = [];

  const pushRow = (
    y: number,
    rowItems: Array<{
      legend: string;
      keyCode?: string;
      uWidth?: number;
      actionIndex?: number;
      accentHex?: number;
      isSpace?: boolean;
    }>
  ) => {
    let totalUnits = 0;
    for (const item of rowItems) totalUnits += item.uWidth ?? 1;
    let cursorX = -(totalUnits * UNIT_PITCH_X) * 0.5;

    for (const item of rowItems) {
      const uWidth = item.uWidth ?? 1;
      const cellSpan = uWidth * UNIT_PITCH_X;
      const centerX = cursorX + cellSpan * 0.5;
      cursorX += cellSpan;

      keys.push({
        legend: item.legend,
        keyCode: item.keyCode ?? item.legend,
        x: centerX,
        y,
        uWidth,
        actionIndex: item.actionIndex ?? -1,
        accentHex: item.accentHex ?? DEFAULT_KEY_SLATE,
        isSpace: item.isSpace,
      });
    }
  };

  // Row 0: Numerals 1-0 & Backspace
  pushRow(0.8, [
    { legend: '1' },
    { legend: '2' },
    { legend: '3' },
    { legend: '4' },
    { legend: '5' },
    { legend: '6' },
    { legend: '7' },
    { legend: '8' },
    { legend: '9' },
    { legend: '0' },
    { legend: '-' },
    { legend: 'DEL', keyCode: 'BACKSPACE', uWidth: 1.5 },
  ]);

  // Row 1: Esc + QWERTY
  pushRow(0.4, [
    { legend: 'ESC', uWidth: 1.25 },
    { legend: 'Q' },
    { legend: 'W' },
    { legend: 'E' },
    { legend: 'R' },
    { legend: 'T' },
    { legend: 'Y' },
    { legend: 'U' },
    { legend: 'I' },
    { legend: 'O' },
    { legend: 'P', uWidth: 1.25 },
  ]);

  // Row 2: Home Row + Highlighted Return / Enter Submit Key
  pushRow(0.0, [
    { legend: 'TAB', uWidth: 1.45 },
    { legend: 'A' },
    { legend: 'S' },
    { legend: 'D' },
    { legend: 'F' },
    { legend: 'G' },
    { legend: 'H' },
    { legend: 'J' },
    { legend: 'K' },
    { legend: 'L', uWidth: 1.05 },
    { legend: '↵', keyCode: 'ENTER', uWidth: 1.4, actionIndex: 9, accentHex: CYAN_KEY_ACCENT },
  ]);

  // Row 3: Bottom Alpha Row
  pushRow(-0.4, [
    { legend: 'SHIFT', uWidth: 1.7 },
    { legend: 'Z' },
    { legend: 'X' },
    { legend: 'C' },
    { legend: 'V' },
    { legend: 'B' },
    { legend: 'N' },
    { legend: 'M' },
    { legend: 'SHIFT', uWidth: 1.8 },
  ]);

  // Row 4: Modifiers + Primary Illuminated Spacebar Message Input
  pushRow(-0.8, [
    { legend: 'CTRL', uWidth: 1.3 },
    { legend: 'FN', uWidth: 1.1 },
    { legend: 'ALT', uWidth: 1.25 },
    { legend: '', keyCode: 'SPACE', uWidth: 5.1, actionIndex: 8, accentHex: WARM_KEY_ACCENT, isSpace: true },
    { legend: 'ALT', uWidth: 1.25 },
    { legend: 'CMD', uWidth: 1.5 },
  ]);

  return keys;
}

function createLegendAtlasTexture(keys: readonly KeyboardKeyDef[]): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, 1024, 1024);

    const cellSize = 128;
    for (let i = 0; i < keys.length && i < 64; i++) {
      const k = keys[i];
      if (!k.legend) continue;
      const col = i % 8;
      const row = Math.floor(i / 8);
      const cx = col * cellSize + cellSize * 0.5;
      const cy = row * cellSize + cellSize * 0.5;

      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      if (k.legend.length > 2) {
        ctx.font = '600 18px "JetBrains Mono", monospace';
      } else if (k.actionIndex === 9) {
        ctx.font = '700 34px "Space Grotesk", sans-serif';
      } else {
        ctx.font = '600 30px "Space Grotesk", sans-serif';
      }
      ctx.fillText(k.legend, cx, cy);
    }
  }

  const texture = new CanvasTexture(canvas);
  texture.minFilter = LinearFilter;
  texture.magFilter = LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

function createRoundedRectShape(width: number, height: number, radius: number): Shape {
  const s = new Shape();
  const hw = width * 0.5;
  const hh = height * 0.5;
  const r = Math.min(radius, hw * 0.4, hh * 0.4);

  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

const CHASSIS_VERT = `
varying vec3 vNormalView;
varying vec3 vViewPos;
varying vec2 vDeckPos;

void main() {
  vDeckPos = position.xy;
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  vViewPos = -mvPosition.xyz;
  vNormalView = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * mvPosition;
}
`;

const CHASSIS_FRAG = `
uniform vec3 uPointer;
uniform vec3 uActiveAccent;
uniform float uGlow;
uniform float uOpacity;

varying vec3 vNormalView;
varying vec3 vViewPos;
varying vec2 vDeckPos;

void main() {
  vec3 normal = normalize(vNormalView);
  vec3 viewDir = normalize(vViewPos);
  float ndotv = clamp(dot(normal, viewDir), 0.0, 1.0);
  float fresnel = pow(1.0 - ndotv, 2.2);

  vec2 spotTarget = vec2(uPointer.x * 0.42, -0.45 + uPointer.y * 0.24);
  float spotDist = length((vDeckPos - spotTarget) * vec2(0.38, 0.66));
  float spot = 1.0 - smoothstep(0.28, 1.58, spotDist);

  vec3 keyLightDir = normalize(vec3(-0.36 + uPointer.x * 0.42, 0.74 + uPointer.y * 0.30, 0.86));
  vec3 rimLightDir = normalize(vec3(0.58 - uPointer.x * 0.20, 0.24, 0.50));
  float keyDiff = max(dot(normal, keyLightDir), 0.0);
  float rimDiff = max(dot(normal, rimLightDir), 0.0);
  vec3 halfVec = normalize(keyLightDir + viewDir);
  float spec = pow(max(dot(normal, halfVec), 0.0), 18.0);

  // Deep charcoal anodized aluminum chassis recessed behind matte keycaps
  vec3 color = vec3(0.022, 0.027, 0.038) + vec3(0.036, 0.045, 0.064) * (keyDiff * 0.72 + rimDiff * 0.34) * spot;
  color += mix(vec3(0.14, 0.19, 0.28), uActiveAccent, 0.25) * (fresnel * 0.14 + spec * 0.08) * (0.35 + 0.65 * spot);

  // Very subtle switch-well bounce strictly under Spacebar and Return
  float spaceBounce = exp(-length((vDeckPos - vec2(0.0, -0.82)) * vec2(0.95, 2.2)) * 1.65);
  float enterBounce = exp(-length((vDeckPos - vec2(2.05, 0.0)) * vec2(1.45, 1.9)) * 1.85);
  color += vec3(0.85, 0.22, 0.17) * spaceBounce * (0.032 + uGlow * 0.052);
  color += vec3(0.13, 0.45, 0.88) * enterBounce * (0.024 + uGlow * 0.042);

  float edgeMask = smoothstep(0.04, 0.85, spot + 0.18);
  gl_FragColor = vec4(color, uOpacity * edgeMask * 0.96);
}
`;

/**
 * Simplified Sculpted 3D Mechanical Keyboard for Junox Labs Contact.
 * Features realistic bevelled keycaps under radial studio lighting with warm-coral
 * to Junox cyan/violet optical switch glow around the Spacebar message bar and Enter key.
 */
export class ContactScene implements StageModule {
  readonly id = 'contact';

  private context: StageContext | null = null;
  private root: Group | null = null;
  private deckGroup: Group | null = null;

  private chassisMaterial: ShaderMaterial | null = null;
  private keysMaterial: ShaderMaterial | null = null;
  private spaceMaterial: ShaderMaterial | null = null;

  private keysMesh: InstancedMesh | null = null;
  private spaceMesh: InstancedMesh | null = null;

  private keys: KeyboardKeyDef[] = [];
  private unitKeyIndices: number[] = [];
  private spaceKeyIndex = -1;
  private enterKeyIndex = -1;

  private keyTravel = new Float32Array(0);
  private keyImpulse = new Float32Array(0);
  private keyGlow = new Float32Array(0);
  private keyColors: Color[] = [];

  private unitAccentAttr: InstancedBufferAttribute | null = null;
  private unitGlowAttr: InstancedBufferAttribute | null = null;
  private unitActiveAttr: InstancedBufferAttribute | null = null;

  private spaceAccentAttr: InstancedBufferAttribute | null = null;
  private spaceGlowAttr: InstancedBufferAttribute | null = null;
  private spaceActiveAttr: InstancedBufferAttribute | null = null;

  private worldVisibleWidth = 6.8;
  private worldVisibleHeight = 3.99;

  private unsubscribeImpulse: (() => void) | null = null;
  private readonly raycaster = new Raycaster();
  private readonly pickNdc = new Vector2();
  private readonly dummyObj = new Object3D();
  private readonly tempMatrix = new Matrix4();
  private readonly pointerScratch = new Vector3();
  private readonly warmColor = new Color(WARM_KEY_ACCENT);
  private readonly spaceBrightColor = new Color(SPACE_BRIGHT_ACCENT);
  private readonly cyanColor = new Color(CYAN_KEY_ACCENT);
  private readonly enterBrightColor = new Color(ENTER_BRIGHT_ACCENT);
  private readonly activeAccent = new Color(0x2288ff);
  private readonly tempColor = new Color();
  private readonly disposables: Array<{ dispose: () => void }> = [];

  init(context: StageContext): void {
    this.context = context;
    const bevelSegs = Math.max(2, context.tier.bevelSegments - 1);

    this.keys = buildKeyboardLayout();
    this.keyTravel = new Float32Array(this.keys.length);
    this.keyImpulse = new Float32Array(this.keys.length);
    this.keyGlow = new Float32Array(this.keys.length);
    this.keyColors = this.keys.map((k) => new Color(k.accentHex));

    this.unitKeyIndices = [];
    this.spaceKeyIndex = -1;
    this.enterKeyIndex = -1;
    for (let i = 0; i < this.keys.length; i++) {
      if (this.keys[i].isSpace) {
        this.spaceKeyIndex = i;
      } else {
        if (this.keys[i].actionIndex === 9) {
          this.enterKeyIndex = i;
        }
        this.unitKeyIndices.push(i);
      }
    }

    const root = new Group();
    root.name = 'CommandDeskRoot';
    root.visible = false;
    this.root = root;

    const deckGroup = new Group();
    deckGroup.name = 'CommandDeskDeck';
    this.deckGroup = deckGroup;
    root.add(deckGroup);

    // 1. Machined Dark Chassis
    const chassisGeo = new ExtrudeGeometry(
      createRoundedRectShape(CHASSIS_WIDTH, CHASSIS_DEPTH, 0.16),
      {
        depth: 0.12,
        bevelEnabled: true,
        bevelThickness: 0.032,
        bevelSize: 0.032,
        bevelSegments: bevelSegs,
        curveSegments: 10,
      }
    );
    const chassisMat = new ShaderMaterial({
      vertexShader: CHASSIS_VERT,
      fragmentShader: CHASSIS_FRAG,
      transparent: true,
      uniforms: {
        uPointer: { value: new Vector3(0, 0, 0) },
        uActiveAccent: { value: new Color(WARM_KEY_ACCENT) },
        uGlow: { value: 0.3 },
        uOpacity: { value: 0 },
      },
    });
    const chassisMesh = new Mesh(chassisGeo, chassisMat);
    chassisMesh.position.z = -0.05;
    deckGroup.add(chassisMesh);
    this.chassisMaterial = chassisMat;
    this.disposables.push(chassisGeo, chassisMat);

    // 2. High-DPI Key Legend Atlas
    const legendAtlas = createLegendAtlasTexture(this.keys);
    this.disposables.push(legendAtlas);

    // 3. Instanced Keys Batch
    const unitGeo = new ExtrudeGeometry(
      createRoundedRectShape(UNIT_CAP_W, UNIT_CAP_H, 0.042),
      {
        depth: 0.085,
        bevelEnabled: true,
        bevelThickness: 0.024,
        bevelSize: 0.024,
        bevelSegments: bevelSegs,
        curveSegments: 5,
      }
    );
    const unitCount = this.unitKeyIndices.length;
    const uUvCells = new Float32Array(unitCount * 4);
    const uAccents = new Float32Array(unitCount * 3);
    const uGlows = new Float32Array(unitCount);
    const uActives = new Float32Array(unitCount);
    const uDeckPos = new Float32Array(unitCount * 2);

    for (let idx = 0; idx < unitCount; idx++) {
      const kIdx = this.unitKeyIndices[idx];
      const k = this.keys[kIdx];
      const col = kIdx % 8;
      const row = Math.floor(kIdx / 8);

      uUvCells[idx * 4 + 0] = col / 8;
      uUvCells[idx * 4 + 1] = 1 - (row + 1) / 8;
      uUvCells[idx * 4 + 2] = 1 / 8;
      uUvCells[idx * 4 + 3] = 1 / 8;

      const c = this.keyColors[kIdx];
      uAccents[idx * 3 + 0] = c.r;
      uAccents[idx * 3 + 1] = c.g;
      uAccents[idx * 3 + 2] = c.b;
      uDeckPos[idx * 2 + 0] = k.x;
      uDeckPos[idx * 2 + 1] = k.y;
    }

    this.unitAccentAttr = new InstancedBufferAttribute(uAccents, 3);
    this.unitGlowAttr = new InstancedBufferAttribute(uGlows, 1);
    this.unitActiveAttr = new InstancedBufferAttribute(uActives, 1);

    unitGeo.setAttribute('aUvCell', new InstancedBufferAttribute(uUvCells, 4));
    unitGeo.setAttribute('aAccent', this.unitAccentAttr);
    unitGeo.setAttribute('aGlow', this.unitGlowAttr);
    unitGeo.setAttribute('aActive', this.unitActiveAttr);
    unitGeo.setAttribute('aDeckPos', new InstancedBufferAttribute(uDeckPos, 2));

    const keysMat = new ShaderMaterial({
      vertexShader: keycapVert,
      fragmentShader: keycapFrag,
      transparent: true,
      uniforms: {
        uLegendAtlas: { value: legendAtlas },
        uPointer: { value: new Vector3(0, 0, 0) },
        uActiveAccent: { value: new Color(WARM_KEY_ACCENT) },
        uGlow: { value: 0.3 },
        uOpacity: { value: 0 },
        uIsChassis: { value: 0 },
        uCapSize: { value: new Vector2(UNIT_CAP_W, UNIT_CAP_H) },
        uSpaceSize: { value: new Vector2(SPACE_CAP_W, SPACE_CAP_H) },
        uIsSpace: { value: 0 },
      },
    });

    const keysMesh = new InstancedMesh(unitGeo, keysMat, unitCount);
    keysMesh.frustumCulled = false;
    for (let idx = 0; idx < unitCount; idx++) {
      const k = this.keys[this.unitKeyIndices[idx]];
      this.dummyObj.position.set(k.x, k.y, 0.085);
      this.dummyObj.scale.set(k.uWidth, 1, 1);
      this.dummyObj.updateMatrix();
      keysMesh.setMatrixAt(idx, this.dummyObj.matrix);
    }
    keysMesh.instanceMatrix.needsUpdate = true;
    deckGroup.add(keysMesh);

    this.keysMesh = keysMesh;
    this.keysMaterial = keysMat;
    this.disposables.push(unitGeo, keysMat);

    // 4. Dedicated Illuminated Wide Spacebar
    if (this.spaceKeyIndex >= 0) {
      const kIdx = this.spaceKeyIndex;
      const k = this.keys[kIdx];
      const spaceGeo = new ExtrudeGeometry(
        createRoundedRectShape(SPACE_CAP_W, SPACE_CAP_H, 0.05),
        {
          depth: 0.085,
          bevelEnabled: true,
          bevelThickness: 0.026,
          bevelSize: 0.026,
          bevelSegments: bevelSegs,
          curveSegments: 6,
        }
      );

      const col = kIdx % 8;
      const row = Math.floor(kIdx / 8);
      const sUvCells = new Float32Array([col / 8, 1 - (row + 1) / 8, 1 / 8, 1 / 8]);
      const c = this.keyColors[kIdx];
      this.spaceAccentAttr = new InstancedBufferAttribute(new Float32Array([c.r, c.g, c.b]), 3);
      this.spaceGlowAttr = new InstancedBufferAttribute(new Float32Array([0.65]), 1);
      this.spaceActiveAttr = new InstancedBufferAttribute(new Float32Array([1]), 1);

      spaceGeo.setAttribute('aUvCell', new InstancedBufferAttribute(sUvCells, 4));
      spaceGeo.setAttribute('aAccent', this.spaceAccentAttr);
      spaceGeo.setAttribute('aGlow', this.spaceGlowAttr);
      spaceGeo.setAttribute('aActive', this.spaceActiveAttr);
      spaceGeo.setAttribute('aDeckPos', new InstancedBufferAttribute(new Float32Array([k.x, k.y]), 2));

      const spaceMat = new ShaderMaterial({
        vertexShader: keycapVert,
        fragmentShader: keycapFrag,
        transparent: true,
        uniforms: {
          uLegendAtlas: { value: legendAtlas },
          uPointer: { value: new Vector3(0, 0, 0) },
          uActiveAccent: { value: new Color(WARM_KEY_ACCENT) },
          uGlow: { value: 0.65 },
          uOpacity: { value: 0 },
          uIsChassis: { value: 0 },
          uCapSize: { value: new Vector2(SPACE_CAP_W, SPACE_CAP_H) },
          uSpaceSize: { value: new Vector2(SPACE_CAP_W, SPACE_CAP_H) },
          uIsSpace: { value: 1 },
        },
      });

      const spaceMesh = new InstancedMesh(spaceGeo, spaceMat, 1);
      spaceMesh.frustumCulled = false;
      this.dummyObj.position.set(k.x, k.y, 0.085);
      this.dummyObj.scale.set(1, 1, 1);
      this.dummyObj.updateMatrix();
      spaceMesh.setMatrixAt(0, this.dummyObj.matrix);
      spaceMesh.instanceMatrix.needsUpdate = true;
      deckGroup.add(spaceMesh);

      this.spaceMesh = spaceMesh;
      this.spaceMaterial = spaceMat;
      this.disposables.push(spaceGeo, spaceMat);
    }

    // 5. Real-Time Typing & Submission Impulses
    this.unsubscribeImpulse = stageBridge.onContactImpulse((keyIndex, kind, keyChar) => {
      if (kind === 'typing') {
        const normalizedChar = (keyChar ?? '').toUpperCase();
        if (normalizedChar === ' ') {
          if (this.spaceKeyIndex >= 0) {
            this.keyImpulse[this.spaceKeyIndex] = 0.72;
          }
          return;
        }
        const matchIdx = this.keys.findIndex(
          (k) => k.keyCode === normalizedChar || k.legend === normalizedChar
        );
        if (matchIdx >= 0) {
          this.keyImpulse[matchIdx] = 1.0;
          if (matchIdx > 0) this.keyImpulse[matchIdx - 1] = Math.max(this.keyImpulse[matchIdx - 1], 0.18);
          if (matchIdx + 1 < this.keys.length) {
            this.keyImpulse[matchIdx + 1] = Math.max(this.keyImpulse[matchIdx + 1], 0.18);
          }
        } else {
          const fallbackIdx = 12 + (Math.abs(keyIndex) % 24);
          if (fallbackIdx < this.keys.length) {
            this.keyImpulse[fallbackIdx] = 0.65;
          }
        }
        return;
      }

      if (kind === 'send') {
        if (this.enterKeyIndex >= 0) this.keyImpulse[this.enterKeyIndex] = 1.0;
        if (this.spaceKeyIndex >= 0) this.keyImpulse[this.spaceKeyIndex] = 0.85;
        for (let i = 0; i < this.keys.length; i++) {
          if (i !== this.enterKeyIndex && i !== this.spaceKeyIndex) {
            this.keyImpulse[i] = 0.25;
          }
        }
        return;
      }

      if (keyIndex === 8 && this.spaceKeyIndex >= 0) {
        this.keyImpulse[this.spaceKeyIndex] = 0.9;
      } else if (keyIndex === 9 && this.enterKeyIndex >= 0) {
        this.keyImpulse[this.enterKeyIndex] = 1.0;
      }
    });

    stageBridge.setContactPickHandler((ndcX: number, ndcY: number) => {
      if (!this.root?.visible || !this.context?.camera || !this.keysMesh) return -1;
      this.pickNdc.set(ndcX, ndcY);
      this.raycaster.setFromCamera(this.pickNdc, this.context.camera);

      if (this.spaceMesh) {
        const spaceHit = this.raycaster.intersectObject(this.spaceMesh, false);
        if (spaceHit.length > 0) return 8;
      }

      const unitHits = this.raycaster.intersectObject(this.keysMesh, false);
      if (unitHits.length > 0 && unitHits[0].instanceId !== undefined) {
        const keyIdx = this.unitKeyIndices[unitHits[0].instanceId];
        if (keyIdx !== undefined) {
          this.keyImpulse[keyIdx] = 0.9;
          return this.keys[keyIdx].actionIndex === 9 ? 9 : 8;
        }
      }
      return -1;
    });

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
    if (
      !this.root ||
      !this.deckGroup ||
      !this.chassisMaterial ||
      !this.keysMaterial ||
      !this.keysMesh ||
      !this.unitGlowAttr ||
      !this.unitActiveAttr ||
      !this.unitAccentAttr
    ) {
      return;
    }

    const viewportCenterY =
      (state.contactSlotDocCenterY - state.scrollY) /
      Math.max(state.contactSlotViewportHeight, 1);

    const onScreen =
      state.contactSlotActive && viewportCenterY > -0.42 && viewportCenterY < 1.42;

    const enterAlpha = smoothstep(1.36, 0.92, viewportCenterY);
    const exitAlpha = smoothstep(-0.36, 0.06, viewportCenterY);
    const visibilityAlpha = onScreen ? Math.min(1, enterAlpha * exitAlpha) : 0;

    this.root.visible = visibilityAlpha > 0.01;
    if (!this.root.visible) return;

    const targetX = (state.contactSlotCenterX - 0.5) * this.worldVisibleWidth;
    const targetY =
      (0.5 - viewportCenterY) * this.worldVisibleHeight - state.scrollProgress * 0.22;

    const slotWorldW = state.contactSlotWidth * this.worldVisibleWidth;
    const slotWorldH = state.contactSlotHeight * this.worldVisibleHeight;
    const fitScale = Math.min(
      (slotWorldW * 0.94) / CHASSIS_WIDTH,
      (slotWorldH * 1.1) / CHASSIS_DEPTH
    );
    const scale = Math.min(1.24, Math.max(0.46, fitScale));

    this.root.position.set(targetX, targetY, 0.14);
    this.root.scale.set(scale, scale, scale);

    const pointerMul = this.context?.tier.isCoarsePointer ? 0.2 : 1.0;
    const motionMul = this.context?.tier.reducedMotion ? 0 : 1;
    const scrollTilt = (0.5 - viewportCenterY) * 0.16;
    const composeTilt = state.contactComposing * -0.05;

    this.deckGroup.rotation.x = -0.58 + scrollTilt + composeTilt - state.pointerY * 0.05 * pointerMul;
    this.deckGroup.rotation.y = state.pointerX * 0.08 * pointerMul + Math.sin(elapsedSec * 0.35) * 0.015 * motionMul;
    this.deckGroup.rotation.z = state.pointerX * -0.02 * pointerMul;

    // Warm coral-amber at rest transitioning subtly with Junox cyan when actively typing/sending
    this.activeAccent.copy(this.warmColor).lerp(this.cyanColor, state.contactComposing * 0.55);
    this.pointerScratch.set(state.pointerX * pointerMul, state.pointerY * pointerMul, 0);

    this.chassisMaterial.uniforms.uActiveAccent.value.copy(this.activeAccent);
    this.chassisMaterial.uniforms.uPointer.value.copy(this.pointerScratch);
    this.chassisMaterial.uniforms.uGlow.value = 0.25 + state.contactComposing * 0.25;
    this.chassisMaterial.uniforms.uOpacity.value = visibilityAlpha;

    this.keysMaterial.uniforms.uPointer.value.copy(this.pointerScratch);
    this.keysMaterial.uniforms.uActiveAccent.value.copy(this.activeAccent);
    this.keysMaterial.uniforms.uOpacity.value = visibilityAlpha;

    if (this.spaceMaterial) {
      this.spaceMaterial.uniforms.uPointer.value.copy(this.pointerScratch);
      this.spaceMaterial.uniforms.uActiveAccent.value.copy(this.activeAccent);
      this.spaceMaterial.uniforms.uOpacity.value = visibilityAlpha;
    }

    const springSpeed = 1 - Math.exp(-22.0 * deltaSec);
    const impulseDecay = Math.exp(-8.5 * deltaSec);
    const glowSpeed = 1 - Math.exp(-9.0 * deltaSec);

    for (let i = 0; i < this.keys.length; i++) {
      const isSpace = i === this.spaceKeyIndex;
      const isEnter = i === this.enterKeyIndex;

      this.keyImpulse[i] *= impulseDecay;
      if (this.keyImpulse[i] < 0.004) this.keyImpulse[i] = 0;

      const targetTravel = Math.min(1, this.keyImpulse[i] + (isSpace && state.contactComposing > 0.5 ? 0.14 : 0));
      this.keyTravel[i] += (targetTravel - this.keyTravel[i]) * springSpeed;

      const baseGlow = isSpace
        ? 0.40 + state.contactComposing * 0.26
        : isEnter
          ? 0.34 + state.contactComposing * 0.26
          : 0.0;
      const targetGlow = Math.min(0.96, baseGlow + this.keyImpulse[i] * (isSpace || isEnter ? 0.48 : 0.36));
      this.keyGlow[i] += (targetGlow - this.keyGlow[i]) * glowSpeed;
    }

    for (let idx = 0; idx < this.unitKeyIndices.length; idx++) {
      const kIdx = this.unitKeyIndices[idx];
      const k = this.keys[kIdx];
      const isEnter = kIdx === this.enterKeyIndex;

      this.dummyObj.position.set(k.x, k.y, 0.085 - this.keyTravel[kIdx] * 0.072);
      this.dummyObj.scale.set(k.uWidth, 1, 1);
      this.dummyObj.updateMatrix();
      this.keysMesh.setMatrixAt(idx, this.dummyObj.matrix);

      this.tempColor.copy(this.keyColors[kIdx]);
      if (isEnter) {
        this.tempColor.lerp(
          this.enterBrightColor,
          Math.min(1, state.contactComposing * 0.5 + this.keyImpulse[kIdx] * 0.85)
        );
      } else if (this.keyImpulse[kIdx] > 0.05) {
        this.tempColor.lerp(this.cyanColor, 0.82);
      }
      this.unitAccentAttr.setXYZ(idx, this.tempColor.r, this.tempColor.g, this.tempColor.b);
      this.unitGlowAttr.setX(idx, this.keyGlow[kIdx]);
      this.unitActiveAttr.setX(idx, isEnter || this.keyImpulse[kIdx] > 0.1 ? 1 : 0);
    }

    this.keysMesh.instanceMatrix.needsUpdate = true;
    this.unitAccentAttr.needsUpdate = true;
    this.unitGlowAttr.needsUpdate = true;
    this.unitActiveAttr.needsUpdate = true;

    if (
      this.spaceMesh &&
      this.spaceKeyIndex >= 0 &&
      this.spaceAccentAttr &&
      this.spaceGlowAttr &&
      this.spaceActiveAttr
    ) {
      const kIdx = this.spaceKeyIndex;
      const k = this.keys[kIdx];
      this.tempMatrix.makeTranslation(k.x, k.y, 0.085 - this.keyTravel[kIdx] * 0.072);
      this.spaceMesh.setMatrixAt(0, this.tempMatrix);
      this.spaceMesh.instanceMatrix.needsUpdate = true;

      this.tempColor
        .copy(this.warmColor)
        .lerp(this.spaceBrightColor, Math.min(1, state.contactComposing * 0.65 + this.keyImpulse[kIdx] * 0.5));
      this.spaceAccentAttr.setXYZ(0, this.tempColor.r, this.tempColor.g, this.tempColor.b);
      this.spaceGlowAttr.setX(0, this.keyGlow[kIdx]);
      this.spaceActiveAttr.setX(0, 1);
      this.spaceAccentAttr.needsUpdate = true;
      this.spaceGlowAttr.needsUpdate = true;
      this.spaceActiveAttr.needsUpdate = true;
    }
  }

  dispose(): void {
    this.unsubscribeImpulse?.();
    this.unsubscribeImpulse = null;
    stageBridge.setContactPickHandler(null);

    if (this.context && this.root) {
      this.context.scene.remove(this.root);
    }
    for (let i = 0; i < this.disposables.length; i++) {
      this.disposables[i].dispose();
    }
    this.disposables.length = 0;
    this.keys = [];
    this.unitKeyIndices = [];
    this.keyColors = [];
    this.keysMesh = null;
    this.spaceMesh = null;
    this.chassisMaterial = null;
    this.keysMaterial = null;
    this.spaceMaterial = null;
    this.deckGroup = null;
    this.root = null;
    this.context = null;
  }
}
