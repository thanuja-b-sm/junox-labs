uniform float uTime;
uniform float uScrollProgress;
uniform float uScrollVelocity;
uniform vec2 uPointer;
uniform vec2 uResolution;
uniform float uIntensity;
uniform float uFieldWeight;
uniform float uWorkProgress;
uniform float uWorkFocus;
uniform vec3 uWorkAccent;
uniform float uCapabilitiesProgress;
uniform float uCapabilityFocus;
uniform vec3 uCapabilityAccent;
uniform float uFooterProgress;

varying vec2 vUv;

// Compact 2D simplex-style gradient noise (Ashima-derived)
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i  = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289(i);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x  = a0.x  * x0.x  + h.x  * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amp = 0.55;
  for (int i = 0; i < 3; i++) {
    value += amp * snoise(p);
    p = p * 2.04 + vec2(1.7, 9.2);
    amp *= 0.5;
  }
  return value;
}

void main() {
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 centered = (vUv - 0.5) * vec2(aspect, 1.0);
  vec2 pointerOffset = uPointer * vec2(0.18 * aspect, 0.18);

  float slowTime = uTime * 0.085;
  float scrollDrift = uScrollProgress * 1.45;
  float velBoost = clamp(abs(uScrollVelocity) * 0.12, 0.0, 0.35);

  vec2 warpCoord = centered * 1.25 + vec2(0.0, -scrollDrift * 0.55) + pointerOffset * 0.35;
  float n1 = fbm(warpCoord + vec2(slowTime, -slowTime * 0.7));
  float n2 = fbm(warpCoord * 1.45 + vec2(n1 * 0.45, slowTime * 0.6));

  // Restraint: deep obsidian void with layered cyan & violet computational glow
  vec3 baseVoid = vec3(0.027, 0.035, 0.055);
  vec3 cyanField = vec3(0.024, 0.68, 0.92);
  vec3 blueField = vec3(0.24, 0.48, 0.98);
  vec3 violetField = vec3(0.56, 0.32, 0.96);

  float cyanMask = smoothstep(-0.2, 0.85, n1 + 0.35 - centered.x * 0.38);
  float violetMask = smoothstep(-0.15, 0.9, n2 + 0.25 + centered.x * 0.42);

  // Subtle pointer-reactive focus glow
  float pointerDist = length(centered - pointerOffset);
  float pointerGlow = exp(-pointerDist * 2.15) * 0.22;

  // Scroll-driven tonal shift from cool cyan Hero aura into deeper indigo/violet field
  vec3 mixedField = mix(cyanField, blueField, smoothstep(0.0, 0.6, uScrollProgress));
  mixedField = mix(mixedField, violetField, violetMask * 0.68);

  // Subtle product-showcase optical tint while browsing #work or inspecting a product
  float workBand = smoothstep(0.04, 0.28, uWorkProgress) * (1.0 - smoothstep(0.82, 1.0, uWorkProgress));
  float accentWeight = clamp(workBand * 0.24 + uWorkFocus * 0.28, 0.0, 0.45);
  mixedField = mix(mixedField, uWorkAccent, accentWeight);

  // Capabilities optical field shift downstream of #work
  float capBand = smoothstep(0.06, 0.34, uCapabilitiesProgress) * (1.0 - smoothstep(0.80, 1.0, uCapabilitiesProgress));
  float capWeight = clamp(capBand * 0.26 + uCapabilityFocus * 0.14, 0.0, 0.42);
  mixedField = mix(mixedField, uCapabilityAccent, capWeight);

  vec3 activePointerTint = mix(mix(cyanField, violetField, 0.5), uWorkAccent, accentWeight * 0.85);
  activePointerTint = mix(activePointerTint, uCapabilityAccent, capWeight * 0.9);

  float fieldDensity = (cyanMask * 0.55 + violetMask * 0.45) * (0.14 + velBoost * 0.12 + uFieldWeight * 0.05);
  vec3 color = baseVoid;
  color += mixedField * fieldDensity * uIntensity;
  color += activePointerTint * pointerGlow * uIntensity;

  // Subtle vignette preserving high legibility behind DOM typography
  float vignette = smoothstep(1.35, 0.22, length(centered));
  color = mix(baseVoid * 0.88, color, vignette);

  // Quiet horizon stillness at footer scroll termination
  float footerSettle = smoothstep(0.0, 0.75, uFooterProgress);
  float horizonBand = exp(-abs(vUv.y - 0.14) * 9.5) * footerSettle;
  color = mix(color, baseVoid * 0.92, footerSettle * 0.42);
  color += mix(cyanField, violetField, 0.45) * horizonBand * 0.045 * uIntensity;

  gl_FragColor = vec4(color, 0.88);
}
