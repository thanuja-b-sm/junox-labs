import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

let pluginsRegistered = false;

export const MOTION_MEDIA_QUERIES = {
  desktop: '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
  tablet: '(min-width: 768px) and (max-width: 1023px) and (prefers-reduced-motion: no-preference)',
  mobile: '(max-width: 767px) and (prefers-reduced-motion: no-preference)',
  reducedMotion: '(prefers-reduced-motion: reduce)',
  motionAllowed: '(prefers-reduced-motion: no-preference)',
} as const;

export function registerGsapPlugins(): void {
  if (pluginsRegistered) return;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  pluginsRegistered = true;
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia(MOTION_MEDIA_QUERIES.reducedMotion).matches;
}

export function isCoarsePointer(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(pointer: coarse)').matches;
}

export interface RevealOptions {
  y?: number;
  duration?: number;
  delay?: number;
  stagger?: number;
  start?: string;
}

/**
 * Reusable scroll-triggered reveal using GPU-composited properties only.
 * Uses immediateRender: false so elements remain visible before trigger and
 * never trap content in an invisible state if JS or reduced-motion skips it.
 */
export function createRevealAnimation(
  targets: gsap.TweenTarget,
  trigger: gsap.DOMTarget,
  options: RevealOptions = {}
): gsap.core.Tween {
  const {
    y = 11,
    duration = 0.54,
    delay = 0,
    stagger = 0,
    start = 'top 93%',
  } = options;

  return gsap.from(targets, {
    y,
    opacity: 0,
    duration,
    delay,
    stagger,
    ease: 'power2.out',
    immediateRender: false,
    clearProps: 'transform,opacity',
    scrollTrigger: {
      trigger,
      start,
      once: true,
    },
  });
}

export { gsap, ScrollTrigger };
