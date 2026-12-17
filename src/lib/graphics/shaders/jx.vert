uniform float uTime;
uniform float uScrollVelocity;

varying vec3 vNormalView;
varying vec3 vViewPos;
varying vec3 vLocalPos;

void main() {
  vec3 pos = position;

  // Subtle velocity-coupled harmonic micro-ripple along depth axis
  float wave = sin(pos.x * 2.4 + uTime * 1.4) * cos(pos.y * 2.2 - uTime * 1.1);
  float velFactor = clamp(abs(uScrollVelocity) * 0.015, 0.0, 0.035);
  pos.z += wave * (0.006 + velFactor);

  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  vViewPos = -mvPosition.xyz;
  vNormalView = normalize(normalMatrix * normal);
  vLocalPos = pos;

  gl_Position = projectionMatrix * mvPosition;
}
