attribute float aPhase;

uniform float uTime;
uniform float uScrollProgress;
uniform float uScrollVelocity;
uniform vec2 uPointer;
uniform float uPointScale;
uniform float uFieldWeight;

varying float vAlpha;
varying float vColorMix;

void main() {
  vec3 pos = position;

  // Deterministic wave interference + scroll-driven manifold curvature
  float phase = aPhase + uTime * 0.55;
  float waveA = sin(pos.x * 0.95 + phase) * cos(pos.y * 1.15 - uTime * 0.35);
  float waveB = cos(pos.x * 0.45 - uScrollProgress * 4.2 + aPhase);

  float bend = mix(0.22, 0.68, uScrollProgress);
  pos.z += (waveA * bend + waveB * 0.3) * (0.65 + uFieldWeight * 0.45);
  pos.y += sin(pos.x * 0.6 + uScrollProgress * 3.14159) * 0.18 * uScrollProgress;

  // Subtle pointer repulsion/attraction halo in world XY
  vec2 pointerWorld = uPointer * vec2(3.4, 2.0);
  float distToPointer = length(pos.xy - pointerWorld);
  float pointerInfluence = exp(-distToPointer * 1.25);
  pos.z += pointerInfluence * 0.45;
  pos.xy += normalize(pos.xy - pointerWorld + vec2(0.0001)) * pointerInfluence * 0.08;

  // Velocity-coupled vertical shear
  pos.y += clamp(uScrollVelocity * 0.025, -0.35, 0.35) * (0.4 + fract(aPhase));

  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mvPosition;

  float depthFactor = clamp(1.0 / max(-mvPosition.z, 1.0), 0.12, 1.0);
  gl_PointSize = (3.4 + pointerInfluence * 3.0) * uPointScale * depthFactor * 4.2;

  vColorMix = clamp(0.5 + 0.5 * sin(pos.x * 0.4 + uScrollProgress * 2.0 + aPhase), 0.0, 1.0);
  vAlpha = uFieldWeight * (0.28 + 0.45 * pointerInfluence + 0.18 * smoothstep(-0.6, 0.8, waveA));
}
