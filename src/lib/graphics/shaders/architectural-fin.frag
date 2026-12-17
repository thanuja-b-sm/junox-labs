uniform float uTime;
uniform float uOpacity;
uniform float uStoryProgress;
uniform vec2 uPointer;

varying vec2 vUv;
varying vec3 vNormalView;
varying vec3 vViewPos;

void main() {
  vec3 viewDir = normalize(vViewPos);
  float ndotv = clamp(dot(normalize(vNormalView), viewDir), 0.0, 1.0);
  float fresnel = pow(1.0 - ndotv, 2.6);

  // Sharp hairline optical edge glow along left/right edges of architectural monoliths
  float verticalEdge = smoothstep(0.44, 0.50, abs(vUv.x - 0.5));
  float verticalFade = smoothstep(0.0, 0.18, vUv.y) * (1.0 - smoothstep(0.82, 1.0, vUv.y));

  float keyLight = smoothstep(-0.3, 0.9, dot(vec2(vUv.x - 0.5, vUv.y - 0.5), normalize(uPointer + vec2(0.18, 0.28))));
  float slowSweep = 0.5 + 0.5 * sin(vUv.y * 3.14159 - uTime * 0.45 + uStoryProgress * 4.0);

  vec3 glassBase = vec3(0.024, 0.036, 0.068);
  vec3 cyanEdge = vec3(0.16, 0.78, 0.98);
  vec3 indigoEdge = vec3(0.54, 0.44, 0.98);
  vec3 edgeColor = mix(cyanEdge, indigoEdge, smoothstep(0.15, 0.85, uStoryProgress));

  vec3 color = glassBase;
  color += edgeColor * (verticalEdge * (0.48 + 0.36 * keyLight) + fresnel * 0.52) * (0.72 + 0.28 * slowSweep);

  float alpha = verticalFade * (0.18 + verticalEdge * 0.54 + fresnel * 0.28) * uOpacity;
  gl_FragColor = vec4(color, alpha);
}
