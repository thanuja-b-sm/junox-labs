import Lenis from 'lenis';
import {
  gsap,
  MOTION_MEDIA_QUERIES,
  prefersReducedMotion,
  registerGsapPlugins,
  ScrollTrigger,
} from './gsap-setup';
import { initSectionHooks, type SectionHooksHandle } from './section-hooks';

interface ScrollEngineState {
  lenis: Lenis | null;
  sectionHooks: SectionHooksHandle | null;
  tickerCallback: ((time: number) => void) | null;
  reducedMotionQuery: MediaQueryList | null;
  onReducedMotionChange: (() => void) | null;
  onDocumentClick: ((event: MouseEvent) => void) | null;
  refreshTimer: number | null;
}

const STICKY_HEADER_OFFSET = -72;

const state: ScrollEngineState = {
  lenis: null,
  sectionHooks: null,
  tickerCallback: null,
  reducedMotionQuery: null,
  onReducedMotionChange: null,
  onDocumentClick: null,
  refreshTimer: null,
};

function setupLenis(): Lenis | null {
  if (prefersReducedMotion()) {
    return null;
  }

  const lenis = new Lenis({
    lerp: 0.12,
    wheelMultiplier: 0.95,
    smoothWheel: true,
    syncTouch: false,
    autoRaf: false,
  });

  lenis.on('scroll', ScrollTrigger.update);

  const onTick = (time: number) => {
    lenis.raf(time * 1000);
  };

  gsap.ticker.add(onTick);
  gsap.ticker.lagSmoothing(0);

  state.tickerCallback = onTick;
  return lenis;
}

export function scrollToTarget(target: string | HTMLElement, offset = STICKY_HEADER_OFFSET): void {
  const element =
    typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target;
  if (!element) return;

  if (state.lenis && !prefersReducedMotion()) {
    state.lenis.scrollTo(element, {
      offset,
      duration: 0.95,
    });
    return;
  }

  element.scrollIntoView({
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    block: 'start',
  });
}

export function setScrollLocked(locked: boolean): void {
  if (!state.lenis) return;
  if (locked) {
    state.lenis.stop();
  } else {
    state.lenis.start();
  }
}

export function refreshScrollTriggers(delayMs = 120): void {
  if (typeof window === 'undefined') return;
  if (state.refreshTimer !== null) {
    window.clearTimeout(state.refreshTimer);
  }
  state.refreshTimer = window.setTimeout(() => {
    ScrollTrigger.refresh();
    state.refreshTimer = null;
  }, delayMs);
}

export function destroyScrollEngine(): void {
  if (state.refreshTimer !== null) {
    window.clearTimeout(state.refreshTimer);
    state.refreshTimer = null;
  }

  if (state.onDocumentClick) {
    document.removeEventListener('click', state.onDocumentClick);
    state.onDocumentClick = null;
  }

  if (state.reducedMotionQuery && state.onReducedMotionChange) {
    state.reducedMotionQuery.removeEventListener('change', state.onReducedMotionChange);
    state.reducedMotionQuery = null;
    state.onReducedMotionChange = null;
  }

  if (state.sectionHooks) {
    state.sectionHooks.revert();
    state.sectionHooks = null;
  }

  if (state.tickerCallback) {
    gsap.ticker.remove(state.tickerCallback);
    state.tickerCallback = null;
  }

  if (state.lenis) {
    state.lenis.destroy();
    state.lenis = null;
  }
}

export function initScrollEngine(): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }

  // Ensure idempotent setup without duplicate listeners or timelines
  destroyScrollEngine();
  registerGsapPlugins();

  state.lenis = setupLenis();
  state.sectionHooks = initSectionHooks();

  const onDocumentClick = (event: MouseEvent) => {
    const target = event.target as HTMLElement | null;
    const anchor = target?.closest<HTMLAnchorElement>('a[href^="#"]');
    if (!anchor) return;

    const href = anchor.getAttribute('href');
    if (!href || href === '#') return;

    const destination = document.querySelector<HTMLElement>(href);
    if (!destination) return;

    event.preventDefault();
    scrollToTarget(destination);

    if (destination.hasAttribute('tabindex')) {
      destination.focus({ preventScroll: true });
    }

    // Update URL hash cleanly without jarring native jump
    if (window.location.hash !== href) {
      history.pushState(null, '', href);
    }
  };

  document.addEventListener('click', onDocumentClick);
  state.onDocumentClick = onDocumentClick;

  if (document.fonts?.ready) {
    void document.fonts.ready.then(() => {
      if (state.sectionHooks) {
        ScrollTrigger.refresh();
      }
    });
  }

  // Dynamically respond if user toggles OS reduced-motion preference mid-session
  const reducedMotionQuery = window.matchMedia(MOTION_MEDIA_QUERIES.reducedMotion);
  const onReducedMotionChange = () => {
    initScrollEngine();
  };
  reducedMotionQuery.addEventListener('change', onReducedMotionChange);
  state.reducedMotionQuery = reducedMotionQuery;
  state.onReducedMotionChange = onReducedMotionChange;

  return destroyScrollEngine;
}
