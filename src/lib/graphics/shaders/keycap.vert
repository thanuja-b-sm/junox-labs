attribute vec4 aUvCell;
attribute vec3 aAccent;
attribute float aGlow;
attribute float aActive;
attribute vec2 aDeckPos;

uniform float uIsChassis;
uniform vec2 uCapSize;
uniform vec2 uSpaceSize;
uniform float uIsSpace;

varying vec3 vNormalView;
varying vec3 vViewPos;
varying float vLocalZ;
varying vec2 vTopUv;
varying vec3 vAccent;
varying float vGlow;
varying float vActive;
varying vec2 vDeckPos;
varying float vTopMask;
varying vec2 vCapNorm;
varying float vIsSpace;

void main() {
  vec4 localPos = vec4(position, 1.0);
  vLocalZ = clamp(position.z / (uIsChassis > 0.5 ? 0.16 : 0.14), 0.0, 1.0);

  if (uIsChassis > 0.5) {
    vTopUv = vec2(0.5);
    vAccent = aAccent;
    vGlow = aGlow;
    vActive = aActive;
    vDeckPos = position.xy;
    vTopMask = 0.0;
    vCapNorm = vec2(0.0);
    vIsSpace = 0.0;
    vec4 mvPosition = modelViewMatrix * localPos;
    vViewPos = -mvPosition.xyz;
    vNormalView = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPosition;
    return;
  }

  // Transform instanced sculpted keycap
  #ifdef USE_INSTANCING
    vec4 worldLocal = instanceMatrix * localPos;
    vDeckPos = aDeckPos;
    vAccent = aAccent;
    vGlow = aGlow;
    vActive = aActive;

    // Normalize top-face XY cleanly in pre-scale local geometry coordinates
    vec2 keyBounds = (uIsSpace > 0.5) ? uSpaceSize : uCapSize;
    vec2 normTop = clamp(position.xy / max(keyBounds, vec2(0.01)) + 0.5, 0.0, 1.0);
    vCapNorm = position.xy / max(keyBounds * 0.5, vec2(0.01));
    vIsSpace = uIsSpace;
    vTopUv = vec2(
      aUvCell.x + normTop.x * aUvCell.z,
      aUvCell.y + normTop.y * aUvCell.w
    );
    vTopMask = smoothstep(0.65, 0.92, normal.z) * smoothstep(0.55, 0.85, vLocalZ);

    vec4 mvPosition = modelViewMatrix * worldLocal;
    vViewPos = -mvPosition.xyz;
    vNormalView = normalize(normalMatrix * mat3(instanceMatrix) * normal);
    gl_Position = projectionMatrix * mvPosition;
  #else
    vTopUv = vec2(0.5);
    vAccent = vec3(0.22, 0.74, 0.98);
    vGlow = 0.0;
    vActive = 0.0;
    vDeckPos = position.xy;
    vTopMask = 0.0;
    vCapNorm = vec2(0.0);
    vIsSpace = 0.0;
    vec4 mvPosition = modelViewMatrix * localPos;
    vViewPos = -mvPosition.xyz;
    vNormalView = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPosition;
  #endif
}
