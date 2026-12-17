uniform float uTime;
uniform float uOpacity;
uniform float uFresnelPower;
uniform float uStrokeMix; // 0.0 = left J stroke, 1.0 = right < stroke
uniform vec2 uPointer;
uniform float uScrollProgress;

varying vec3 vNormalView;
varying vec3 vViewPos;
varying vec3 vLocalPos;

void main() {
  vec3 N = normalize(vNormalView);
  vec3 V = normalize(vViewPos);

  // Fresnel optical edge luminance
  float ndotv = max(dot(N, V), 0.0);
  float fresnel = pow(1.0 - ndotv, uFresnelPower);

  // Directional specular sheen responding smoothly to pointer position
  vec3 keyLightDir = normalize(vec3(uPointer.x * 0.85 + 0.35, uPointer.y * 0.75 + 0.55, 0.85));
  vec3 halfVec = normalize(keyLightDir + V);
  float spec = pow(max(dot(N, halfVec), 0.0), 34.0);

  // Left J gradient (cyan -> electric blue) & Right < gradient (indigo -> violet)
  float diagCoord = clamp((vLocalPos.x + 1.8) / 3.6 + (vLocalPos.y + 1.1) / 4.4, 0.0, 1.0);
  vec3 leftColor = mix(vec3(0.024, 0.94, 1.0), vec3(0.23, 0.51, 0.97), diagCoord);
  vec3 rightColor = mix(vec3(0.357, 0.36, 0.965), vec3(0.69, 0.36, 1.0), diagCoord);
  vec3 strokeColor = mix(leftColor, rightColor, uStrokeMix);

  // Dark optical core + luminous edge & specular highlight
  vec3 coreBody = mix(vec3(0.035, 0.055, 0.11), strokeColor, 0.48 + 0.25 * ndotv);
  float shimmer = 0.5 + 0.5 * sin(uTime * 0.9 + vLocalPos.x * 1.6 - uScrollProgress * 2.5);
  vec3 rimTint = mix(strokeColor, vec3(0.86, 0.94, 1.0), 0.38);

  vec3 finalColor = coreBody;
  finalColor += rimTint * fresnel * (0.85 + shimmer * 0.2);
  finalColor += vec3(0.88, 0.95, 1.0) * spec * 0.42;

  gl_FragColor = vec4(finalColor, uOpacity);
}
