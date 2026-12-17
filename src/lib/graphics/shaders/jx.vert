uniform float uTime;
uniform float uScrollVelocity;

varying vec3 vNormalView;
varying vec3 vLocalNormal;
varying vec3 vViewPos;
varying vec3 vLocalPos;

void main() {
  vec3 pos = position;

  // Subtle velocity-coupled harmonic depth breathing
  float wave = sin(pos.x * 2.1 + uTime * 1.2) * cos(pos.y * 2.0 - uTime * 0.95);
  float velFactor = clamp(abs(uScrollVelocity) * 0.012, 0.0, 0.028);
  pos.z += wave * (0.004 + velFactor);

  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  vViewPos = -mvPosition.xyz;
  vNormalView = normalize(normalMatrix * normal);
  vLocalNormal = normalize(normal);
  vLocalPos = pos;

  gl_Position = projectionMatrix * mvPosition;
}
