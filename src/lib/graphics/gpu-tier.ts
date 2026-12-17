import type { GpuTierAssessment } from './types';

interface NavigatorWithConnection extends Navigator {
  connection?: {
    saveData?: boolean;
  };
}

/**
 * Assesses WebGL2 capability and runtime constraints without claiming exact
 * GPU benchmarking from masked browser APIs. Always returns a safe fallback
 * (Tier 0) when WebGL2 is missing, save-data is enabled, or reduced-motion is set.
 */
export function detectGpuTier(): GpuTierAssessment {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return {
      tier: 0,
      webgl2Available: false,
      reducedMotion: false,
      saveData: false,
      isCoarsePointer: false,
      hardwareConcurrency: 0,
      maxTextureSize: 0,
      maxDpr: 1,
      antialias: false,
      bevelSegments: 2,
      fieldCols: 16,
      fieldRows: 8,
      reason: 'SSR environment',
    };
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
  const nav = navigator as NavigatorWithConnection;
  const saveData = Boolean(nav.connection?.saveData);
  const hardwareConcurrency = navigator.hardwareConcurrency || 4;

  if (reducedMotion) {
    return {
      tier: 0,
      webgl2Available: false,
      reducedMotion: true,
      saveData,
      isCoarsePointer,
      hardwareConcurrency,
      maxTextureSize: 0,
      maxDpr: 1,
      antialias: false,
      bevelSegments: 2,
      fieldCols: 16,
      fieldRows: 8,
      reason: 'prefers-reduced-motion is enabled',
    };
  }

  if (saveData) {
    return {
      tier: 0,
      webgl2Available: false,
      reducedMotion: false,
      saveData: true,
      isCoarsePointer,
      hardwareConcurrency,
      maxTextureSize: 0,
      maxDpr: 1,
      antialias: false,
      bevelSegments: 2,
      fieldCols: 16,
      fieldRows: 8,
      reason: 'Save-Data preference is active',
    };
  }

  let webgl2Available = false;
  let maxTextureSize = 0;
  let rendererHint = '';

  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2', {
      alpha: true,
      antialias: false,
      powerPreference: 'high-performance',
      failIfMajorPerformanceCaveat: false,
    });

    if (gl) {
      webgl2Available = true;
      maxTextureSize = Number(gl.getParameter(gl.MAX_TEXTURE_SIZE)) || 0;
      const debugExt = gl.getExtension('WEBGL_debug_renderer_info');
      if (debugExt) {
        rendererHint = String(gl.getParameter(debugExt.UNMASKED_RENDERER_WEBGL) || '');
      }
      const loseContext = gl.getExtension('WEBGL_lose_context');
      loseContext?.loseContext();
    }
  } catch {
    webgl2Available = false;
  }

  if (!webgl2Available) {
    return {
      tier: 0,
      webgl2Available: false,
      reducedMotion: false,
      saveData: false,
      isCoarsePointer,
      hardwareConcurrency,
      maxTextureSize: 0,
      maxDpr: 1,
      antialias: false,
      bevelSegments: 2,
      fieldCols: 16,
      fieldRows: 8,
      reason: 'WebGL2 context unavailable',
    };
  }

  const isSoftwareRenderer = /swiftshader|llvmpipe|software/i.test(rendererHint);
  if (isSoftwareRenderer) {
    return {
      tier: 1,
      webgl2Available: true,
      reducedMotion: false,
      saveData: false,
      isCoarsePointer,
      hardwareConcurrency,
      maxTextureSize,
      maxDpr: 1.25,
      antialias: false,
      bevelSegments: 3,
      fieldCols: 18,
      fieldRows: 9,
      reason: 'Software/emulated WebGL2 renderer detected',
    };
  }

  if (isCoarsePointer || hardwareConcurrency <= 4 || maxTextureSize < 4096) {
    return {
      tier: 1,
      webgl2Available: true,
      reducedMotion: false,
      saveData: false,
      isCoarsePointer,
      hardwareConcurrency,
      maxTextureSize,
      maxDpr: 1.5,
      antialias: false,
      bevelSegments: 4,
      fieldCols: 20,
      fieldRows: 10,
      reason: 'Constrained or mobile/touch viewport tier',
    };
  }

  if (hardwareConcurrency >= 8 && maxTextureSize >= 8192) {
    return {
      tier: 3,
      webgl2Available: true,
      reducedMotion: false,
      saveData: false,
      isCoarsePointer,
      hardwareConcurrency,
      maxTextureSize,
      maxDpr: 2,
      antialias: true,
      bevelSegments: 6,
      fieldCols: 34,
      fieldRows: 17,
      reason: 'High-capability desktop WebGL2 tier',
    };
  }

  return {
    tier: 2,
    webgl2Available: true,
    reducedMotion: false,
    saveData: false,
    isCoarsePointer,
    hardwareConcurrency,
    maxTextureSize,
    maxDpr: 1.75,
    antialias: true,
    bevelSegments: 5,
    fieldCols: 28,
    fieldRows: 14,
    reason: 'Standard desktop WebGL2 tier',
  };
}
