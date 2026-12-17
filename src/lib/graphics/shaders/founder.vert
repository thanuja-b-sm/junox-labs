uniform float uTime;
uniform float uProgress;
uniform float uStoryProgress;
uniform vec2 uPointer;

varying vec2 vUv;
varying vec3 vNormalView;
varying vec3 vViewPos;

void main() {
  vUv = uv;

  // Strictly lock central facial geometry (around uv 0.50, 0.60) while letting
  // outer silhouette & periphery breathe subtly in Z depth
  float distFromFace = length((uv - vec2(0.50, 0.60)) * vec2(1.05, 0.88));
  float edgeMask = smoothstep(0.24, 0.72, distFromFace);

  vec3 pos = position;
  float wave = sin(uv.x * 3.14159 + uTime * 0.55) * cos(uv.y * 2.8 - uTime * 0.35);
  float pointerBow = (uv.x - 0.5) * uPointer.x * 0.09 + (uv.y - 0.5) * uPointer.y * 0.06;

  // Gentle convex depth arch behind center subject + story-linked parallax relief
  float depthArch = (1.0 - smoothstep(0.0, 0.88, distFromFace)) * (0.09 + sin(uStoryProgress * 3.14159) * 0.05);
  pos.z += depthArch + edgeMask * (wave * 0.035 - pointerBow);

  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  vViewPos = -mvPosition.xyz;
  vNormalView = normalize(normalMatrix * normal);

  gl_Position = projectionMatrix * mvPosition;
}
