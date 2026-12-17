uniform float uTime;
uniform float uOpacity;
uniform float uFresnelPower;
uniform float uStrokeMix; // 0.0 = left J stroke, 1.0 = right < stroke
uniform vec2 uPointer;
uniform float uScrollProgress;

varying vec3 vNormalView;
varying vec3 vLocalNormal;
varying vec3 vViewPos;
varying vec3 vLocalPos;

void main() {
  vec3 N = normalize(vNormalView);
  vec3 V = normalize(vViewPos);

  float ndotv = max(dot(N, V), 0.0);
  float fresnel = pow(1.0 - ndotv, uFresnelPower);

  // Separate front/back planar faces from angled bevels & extruded sidewalls
  float faceFlatness = smoothstep(0.45, 0.92, abs(vLocalNormal.z));
  float bevelMask = 1.0 - faceFlatness;

  // Key & secondary rim lighting responding subtly to pointer coordinates
  vec3 keyLightDir = normalize(vec3(uPointer.x * 0.9 + 0.32, uPointer.y * 0.8 + 0.52, 0.86));
  vec3 rimLightDir = normalize(vec3(-uPointer.x * 0.6 - 0.55, -0.35, 0.45));

  vec3 halfKey = normalize(keyLightDir + V);
  float keySpec = pow(max(dot(N, halfKey), 0.0), 42.0);
  float diffuseKey = max(dot(N, keyLightDir), 0.0);
  float rimBack = pow(max(dot(N, rimLightDir), 0.0), 2.2);

  // Brand-faithful cyan-to-blue (left J) and indigo-to-violet (right <) gradient
  float diagCoord = clamp((vLocalPos.x + 1.8) / 3.6 + (vLocalPos.y + 1.1) / 4.4, 0.0, 1.0);
  vec3 leftColor = mix(vec3(0.024, 0.94, 1.0), vec3(0.23, 0.51, 0.97), diagCoord);
  vec3 rightColor = mix(vec3(0.357, 0.36, 0.965), vec3(0.69, 0.36, 1.0), diagCoord);
  vec3 strokeColor = mix(leftColor, rightColor, uStrokeMix);

  // Deep smoked-obsidian optical interior on planar faces, luminous refraction on bevels
  vec3 obsidianCore = vec3(0.028, 0.042, 0.085);
  vec3 faceColor = mix(obsidianCore, strokeColor, 0.42 + 0.24 * diffuseKey + 0.16 * ndotv);
  vec3 bevelColor = mix(strokeColor * 0.82, vec3(0.86, 0.94, 1.0), 0.26);

  float shimmer = 0.5 + 0.5 * sin(uTime * 0.85 + vLocalPos.x * 1.4 - uScrollProgress * 2.4);
  vec3 rimTint = mix(strokeColor, vec3(0.88, 0.96, 1.0), 0.42);

  vec3 finalColor = mix(bevelColor, faceColor, faceFlatness);
  finalColor += rimTint * fresnel * (0.72 + bevelMask * 0.48 + shimmer * 0.16);
  finalColor += strokeColor * rimBack * bevelMask * 0.35;
  finalColor += vec3(0.92, 0.97, 1.0) * keySpec * (0.36 + bevelMask * 0.34);

  gl_FragColor = vec4(finalColor, uOpacity);
}
