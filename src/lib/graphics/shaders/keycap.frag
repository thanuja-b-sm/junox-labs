uniform sampler2D uLegendAtlas;
uniform vec3 uPointer;
uniform vec3 uActiveAccent;
uniform float uGlow;
uniform float uOpacity;
uniform float uIsChassis;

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
  vec3 normal = normalize(vNormalView);
  vec3 viewDir = normalize(vViewPos);

  float ndotv = clamp(dot(normal, viewDir), 0.0, 1.0);
  float fresnel = pow(1.0 - ndotv, 2.1);

  // Restrained studio spotlight centered softly over Spacebar + Return cluster
  vec2 spotTarget = vec2(0.0 + uPointer.x * 0.42, -0.45 + uPointer.y * 0.24);
  float spotDist = length((vDeckPos - spotTarget) * vec2(0.38, 0.66));
  float spotlightFalloff = 1.0 - smoothstep(0.28, 1.58, spotDist);

  // Subtle directional studio lighting revealing matte keycap geometry without glossy glare
  vec3 keyLightDir = normalize(vec3(-0.36 + uPointer.x * 0.42, 0.74 + uPointer.y * 0.30, 0.86));
  vec3 rimLightDir = normalize(vec3(0.58 - uPointer.x * 0.20, 0.24, 0.50));

  float keyDiff = max(dot(normal, keyLightDir), 0.0);
  float rimDiff = max(dot(normal, rimLightDir), 0.0);

  vec3 keyHalf = normalize(keyLightDir + viewDir);
  vec3 rimHalf = normalize(rimLightDir + viewDir);
  float keySpec = pow(max(dot(normal, keyHalf), 0.0), 14.0);
  float rimSpec = pow(max(dot(normal, rimHalf), 0.0), 16.0);

  // Deep contact shadows & chamfer geometry masks for physical key separation
  float baseAo = mix(0.24, 1.0, smoothstep(0.0, 0.42, vLocalZ));
  float edgeFactor = max(abs(vCapNorm.x), abs(vCapNorm.y));
  float bevelRim = smoothstep(0.78, 1.02, edgeFactor) * (0.45 + 0.55 * vLocalZ);
  float dishShade = 1.0 - 0.14 * clamp(length(vCapNorm) * 0.7, 0.0, 1.0) * vTopMask;

  // Matte PBT keycaps: deep graphite #171D2A to dark slate #202838 / #293448
  vec3 matteSlate = (vIsSpace > 0.5)
    ? vec3(0.068, 0.080, 0.106)
    : mix(vec3(0.090, 0.114, 0.165), vec3(0.110, 0.145, 0.215), vActive * 0.45);

  vec3 pbtBase = matteSlate * (0.46 + 0.58 * spotlightFalloff) * baseAo * dishShade;
  vec3 bevelCatch = vec3(0.058, 0.074, 0.106) * (keyDiff * 0.74 + rimDiff * 0.36) * (0.38 + 0.62 * spotlightFalloff) * baseAo;
  vec3 specLight = vec3(0.16, 0.20, 0.28) * keySpec * 0.075 * (0.35 + 0.65 * spotlightFalloff);
  specLight += vec3(0.12, 0.16, 0.24) * rimSpec * 0.045 * (0.30 + 0.60 * spotlightFalloff);

  vec3 color = pbtBase + bevelCatch + specLight;

  // Quiet matte chamfer rim catching directional light to separate adjacent keys cleanly
  color += vec3(0.16, 0.21, 0.29) * bevelRim * (0.09 + 0.15 * spotlightFalloff) * (0.45 + 0.55 * keyDiff);
  color += vec3(0.14, 0.19, 0.28) * fresnel * (0.05 + 0.09 * spotlightFalloff);

  // Restrained coral-red edge accent on Spacebar OR subtle electric-blue edge on Enter/pressed key
  if (vIsSpace > 0.5) {
    float spaceEdge = smoothstep(0.84, 1.01, edgeFactor) * (0.45 + 0.55 * vLocalZ);
    color += vAccent * spaceEdge * (0.20 + 0.22 * vGlow);
  } else if (vGlow > 0.02) {
    float keyEdge = smoothstep(0.82, 1.02, edgeFactor) * (0.45 + 0.55 * vLocalZ);
    color += vAccent * keyEdge * (0.18 * vGlow);
  }

  // Controlled under-switch glow tucked strictly inside the switch gap (vLocalZ near 0)
  float cavityBleed = 1.0 - smoothstep(0.0, 0.38, vLocalZ);
  float glowStrength = (vIsSpace > 0.5) ? (0.04 + vGlow * 0.36) : (vGlow * 0.34);
  color += vAccent * cavityBleed * glowStrength;

  // Soft grey matte PBT legends (#6B788F -> #9EADCA)
  if (vTopMask > 0.05) {
    float legendAlpha = texture2D(uLegendAtlas, vTopUv).r;
    vec3 legendRest = vec3(0.42, 0.47, 0.56);
    vec3 legendHot = mix(vec3(0.62, 0.68, 0.78), vAccent, vActive * 0.20);
    vec3 legendColor = mix(legendRest, legendHot, clamp(spotlightFalloff * 0.65 + vGlow * 0.55, 0.0, 1.0));
    color = mix(color, legendColor, legendAlpha * vTopMask * (0.25 + 0.68 * max(spotlightFalloff, vGlow * 0.8)));
  }

  // Smooth vignette fade keeping the dark matte silhouette coherent into the backdrop
  float keyVisibility = smoothstep(0.0, 0.44, spotlightFalloff + 0.22 + vGlow * 0.45);
  gl_FragColor = vec4(color, uOpacity * keyVisibility);
}
