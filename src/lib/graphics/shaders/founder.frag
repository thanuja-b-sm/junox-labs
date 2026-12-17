uniform sampler2D uTexture;
uniform float uHasTexture;
uniform float uTime;
uniform float uOpacity;
uniform float uReveal;
uniform float uStoryProgress;
uniform vec2 uPointer;

varying vec2 vUv;
varying vec3 vNormalView;
varying vec3 vViewPos;

void main() {
  // Cover-crop 1:1 source portrait cleanly into 0.84:1 frame with zero aspect distortion
  vec2 coverUv = vec2((vUv.x - 0.5) * 0.84 + 0.505, vUv.y);
  coverUv = clamp(coverUv, vec2(0.002), vec2(0.998));

  vec3 texColor = vec3(0.03, 0.05, 0.09);
  if (uHasTexture > 0.5) {
    texColor = texture2D(uTexture, coverUv).rgb;
  }

  // Borderless organic silhouette dissolve (zero rectangular card edges)
  vec2 bodyField = (vUv - vec2(0.50, 0.50)) * vec2(1.12, 0.96);
  float radialDist = length(bodyField);
  float silhouetteAlpha = 1.0 - smoothstep(0.32, 0.54, radialDist);

  // Smooth lower torso dissolve + soft upper crown clearance
  float verticalMask = smoothstep(0.03, 0.28, vUv.y) * (1.0 - smoothstep(0.88, 0.99, vUv.y));

  // Protect natural facial tones while cooling/recessing outer ambient background
  vec2 faceOffset = (vUv - vec2(0.50, 0.62)) * vec2(1.35, 1.05);
  float faceFocus = 1.0 - smoothstep(0.18, 0.52, length(faceOffset));

  float luma = dot(texColor, vec3(0.299, 0.587, 0.114));
  vec3 nocturnalTone = mix(vec3(luma) * vec3(0.68, 0.82, 1.08), texColor, 0.30 + 0.70 * faceFocus);

  vec3 obsidianVoid = vec3(0.022, 0.031, 0.058);
  vec3 baseColor = mix(obsidianVoid, nocturnalTone, smoothstep(0.08, 0.78, silhouetteAlpha + faceFocus * 0.45));

  // Directional pointer chiaroscuro key/rim light
  vec2 keyDir = normalize(uPointer * vec2(0.82, 0.65) + vec2(0.22, 0.35));
  float keySweep = smoothstep(-0.4, 0.85, dot(vUv - 0.5, keyDir));

  // Subtle warm studio key on face side + cool cyan/indigo Fresnel rim on shadow contour
  baseColor += vec3(0.08, 0.06, 0.04) * faceFocus * keySweep * 0.38;

  vec3 viewDir = normalize(vViewPos);
  float ndotv = clamp(dot(normalize(vNormalView), viewDir), 0.0, 1.0);
  float fresnel = pow(1.0 - ndotv, 2.2);

  vec3 cyanRim = vec3(0.14, 0.80, 0.98);
  vec3 indigoRim = vec3(0.52, 0.42, 0.98);
  vec3 rimTint = mix(cyanRim, indigoRim, smoothstep(0.15, 0.85, uStoryProgress));

  baseColor += rimTint * fresnel * (0.42 + 0.30 * keySweep);
  baseColor += rimTint * (1.0 - faceFocus) * keySweep * 0.06;

  // Luminance-first entrance reveal (highlights materialize before full tones settle)
  float lumGate = smoothstep(1.0 - uReveal * 1.25, 1.15 - uReveal * 1.1, luma + fresnel * 0.65);
  baseColor = mix(rimTint * (luma * 0.5 + fresnel * 0.55), baseColor, smoothstep(0.25, 0.85, uReveal));

  float finalAlpha = silhouetteAlpha * verticalMask * clamp(uOpacity * (0.35 + 0.65 * lumGate), 0.0, 1.0);
  gl_FragColor = vec4(baseColor, finalAlpha);
}
