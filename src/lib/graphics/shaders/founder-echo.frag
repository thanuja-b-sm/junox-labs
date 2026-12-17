uniform sampler2D uTexture;
uniform float uHasTexture;
uniform float uOpacity;
uniform float uStoryProgress;

varying vec2 vUv;

void main() {
  vec2 coverUv = vec2((vUv.x - 0.5) * 0.84 + 0.505, vUv.y);
  coverUv = clamp(coverUv, vec2(0.002), vec2(0.998));

  float lum = 0.2;
  if (uHasTexture > 0.5) {
    vec3 c0 = texture2D(uTexture, coverUv).rgb;
    vec3 c1 = texture2D(uTexture, coverUv + vec2(0.007, 0.005)).rgb;
    vec3 c2 = texture2D(uTexture, coverUv - vec2(0.007, 0.005)).rgb;
    lum = dot((c0 + c1 + c2) * 0.3333, vec3(0.299, 0.587, 0.114));
  }

  float dist = length((vUv - vec2(0.50, 0.50)) * vec2(1.08, 0.94));
  float falloff = (1.0 - smoothstep(0.24, 0.52, dist)) * smoothstep(0.05, 0.30, vUv.y);

  vec3 cyanEcho = vec3(0.12, 0.66, 0.92);
  vec3 indigoEcho = vec3(0.48, 0.38, 0.96);
  vec3 echoTint = mix(cyanEcho, indigoEcho, smoothstep(0.2, 0.85, uStoryProgress));

  float contour = smoothstep(0.24, 0.78, lum);
  vec3 color = echoTint * (0.28 + contour * 0.72);
  float alpha = falloff * (0.14 + contour * 0.18) * uOpacity;

  gl_FragColor = vec4(color, alpha);
}
