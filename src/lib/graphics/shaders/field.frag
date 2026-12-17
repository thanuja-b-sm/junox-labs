uniform float uWorkProgress;
uniform float uWorkFocus;
uniform vec3 uWorkAccent;
uniform float uCapabilitiesProgress;
uniform vec3 uCapabilityAccent;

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

  float workBand = smoothstep(0.05, 0.3, uWorkProgress) * (1.0 - smoothstep(0.82, 1.0, uWorkProgress));
  float accentMix = clamp(workBand * 0.25 + uWorkFocus * 0.35, 0.0, 0.55);
  color = mix(color, uWorkAccent, accentMix);

  float capBand = smoothstep(0.06, 0.34, uCapabilitiesProgress) * (1.0 - smoothstep(0.80, 1.0, uCapabilitiesProgress));
  color = mix(color, uCapabilityAccent, clamp(capBand * 0.42, 0.0, 0.5));

  gl_FragColor = vec4(color, disc * vAlpha);
}
