varying float vAlpha;
varying float vColorMix;

void main() {
  // Crisp soft circular disc from point sprite coordinates
  vec2 centered = gl_PointCoord - 0.5;
  float r = length(centered);
  if (r > 0.5) discard;

  float disc = smoothstep(0.5, 0.08, r);
  vec3 cyan = vec3(0.15, 0.84, 0.98);
  vec3 violet = vec3(0.56, 0.42, 0.98);
  vec3 color = mix(cyan, violet, vColorMix);

  gl_FragColor = vec4(color, disc * vAlpha);
}
