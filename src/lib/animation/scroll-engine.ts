import Lenis from 'lenis';
import { stageBridge } from '@/lib/graphics/stage-bridge';
import type { StageManager } from '@/lib/graphics/stage-manager';
import {
  gsap,
  isCoarsePointer,
  MOTION_MEDIA_QUERIES,
  prefersReducedMotion,
  registerGsapPlugins,
  ScrollTrigger,
} from './gsap-setup';
import { initSectionHooks, type SectionHooksHandle } from './section-hooks';

interface ScrollEngineState {
  epoch: number;
  lenis: Lenis | null;
  sectionHooks: SectionHooksHandle | null;
  stageManager: StageManager | null;
  globalScrollTrigger: ScrollTrigger | null;
  heroScrollTrigger: ScrollTrigger | null;
  companyScrollTrigger: ScrollTrigger | null;
  workScrollTrigger: ScrollTrigger | null;
  capabilitiesScrollTrigger: ScrollTrigger | null;
  founderScrollTrigger: ScrollTrigger | null;
  founderStoryScrollTrigger: ScrollTrigger | null;
  contactScrollTrigger: ScrollTrigger | null;
  footerScrollTrigger: ScrollTrigger | null;
  tickerCallback: ((time: number, deltaTime: number) => void) | null;
  reducedMotionQuery: MediaQueryList | null;
  onReducedMotionChange: (() => void) | null;
  onDocumentClick: ((event: MouseEvent) => void) | null;
  onPointerMove: ((event: PointerEvent) => void) | null;
  onPointerLeave: (() => void) | null;
  graphicsScheduleHandle: number | null;
  graphicsScheduledViaIdle: boolean;
  refreshTimer: number | null;
}

const STICKY_HEADER_OFFSET = -72;

const state: ScrollEngineState = {
  epoch: 0,
  lenis: null,
  sectionHooks: null,
  stageManager: null,
  globalScrollTrigger: null,
  heroScrollTrigger: null,
  companyScrollTrigger: null,
  workScrollTrigger: null,
  capabilitiesScrollTrigger: null,
  founderScrollTrigger: null,
  founderStoryScrollTrigger: null,
  contactScrollTrigger: null,
  footerScrollTrigger: null,
  tickerCallback: null,
  reducedMotionQuery: null,
  onReducedMotionChange: null,
  onDocumentClick: null,
  onPointerMove: null,
  onPointerLeave: null,
  graphicsScheduleHandle: null,
  graphicsScheduledViaIdle: false,
  refreshTimer: null,
};

function setupMotionClock(): Lenis | null {
  if (prefersReducedMotion()) {
    return null;
  }

  const lenis = new Lenis({
    lerp: 0.145,
    wheelMultiplier: 1.02,
    smoothWheel: true,
    syncTouch: false,
    autoRaf: false,
  });

  lenis.on('scroll', ({ scroll }: { scroll: number }) => {
    stageBridge.setScrollY(scroll);
    ScrollTrigger.update();
  });

  // Single unified rAF clock shared across Lenis, StageBridge damping, and Three.js
  const onTick = (timeSec: number, deltaMs: number) => {
    lenis.raf(timeSec * 1000);
    stageBridge.setScrollY(lenis.scroll);
    if (!document.hidden) {
      stageBridge.tickDamping(deltaMs);
      state.stageManager?.render(timeSec, deltaMs);
    }
  };

  gsap.ticker.add(onTick);
  gsap.ticker.lagSmoothing(0);

  state.tickerCallback = onTick;
  return lenis;
}

function cancelScheduledGraphicsInit(): void {
  if (state.graphicsScheduleHandle === null) return;
  if (state.graphicsScheduledViaIdle && typeof window.cancelIdleCallback === 'function') {
    window.cancelIdleCallback(state.graphicsScheduleHandle);
  } else {
    window.clearTimeout(state.graphicsScheduleHandle);
  }
  state.graphicsScheduleHandle = null;
  state.graphicsScheduledViaIdle = false;
}

async function mountGraphicsStage(epoch: number): Promise<void> {
  if (epoch !== state.epoch || prefersReducedMotion()) return;

  const canvas = document.querySelector<HTMLCanvasElement>('[data-stage-canvas]');
  if (!canvas) return;

  try {
    const { StageManager: StageManagerCtor } = await import('@/lib/graphics/stage-manager');
    if (epoch !== state.epoch || prefersReducedMotion()) return;

    const manager = new StageManagerCtor({ canvas });
    const initialized = manager.init();
    if (epoch !== state.epoch) {
      manager.dispose();
      return;
    }

    if (initialized) {
      state.stageManager = manager;
    }
  } catch {
    delete document.documentElement.dataset.webglActive;
    document.documentElement.dataset.webglFallback = 'true';
    canvas.dataset.webglState = 'fallback';
    canvas.style.display = 'none';
  }
}

function scheduleGraphicsStage(epoch: number): void {
  const canvas = document.querySelector<HTMLCanvasElement>('[data-stage-canvas]');
  if (!canvas) return;

  if (prefersReducedMotion()) {
    delete document.documentElement.dataset.webglActive;
    document.documentElement.dataset.webglFallback = 'true';
    canvas.dataset.webglTier = '0';
    canvas.dataset.webglState = 'reduced-motion';
    canvas.style.display = 'none';
    return;
  }

  canvas.style.removeProperty('display');

  if (typeof window.requestIdleCallback === 'function') {
    state.graphicsScheduledViaIdle = true;
    state.graphicsScheduleHandle = window.requestIdleCallback(
      () => {
        state.graphicsScheduleHandle = null;
        void mountGraphicsStage(epoch);
      },
      { timeout: 600 }
    );
  } else {
    state.graphicsScheduledViaIdle = false;
    state.graphicsScheduleHandle = window.setTimeout(() => {
      state.graphicsScheduleHandle = null;
      void mountGraphicsStage(epoch);
    }, 80);
  }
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
  if (typeof document !== 'undefined') {
    if (locked) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.removeProperty('overflow');
    }
  }

  state.stageManager?.setRenderPaused(locked);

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
    state.stageManager?.syncCapabilitiesSlot();
    state.stageManager?.syncFounderSlot();
    state.stageManager?.syncContactSlot();
    state.refreshTimer = null;
  }, delayMs);
}

export function syncStageSlots(): void {
  if (typeof window === 'undefined') return;
  state.stageManager?.syncHeroSlot();
  state.stageManager?.syncCapabilitiesSlot();
  state.stageManager?.syncFounderSlot();
  state.stageManager?.syncContactSlot();
}

export function destroyScrollEngine(): void {
  state.epoch += 1;
  cancelScheduledGraphicsInit();
  if (typeof document !== 'undefined') {
    document.body.style.removeProperty('overflow');
  }

  if (state.refreshTimer !== null) {
    window.clearTimeout(state.refreshTimer);
    state.refreshTimer = null;
  }

  if (state.onPointerMove) {
    window.removeEventListener('pointermove', state.onPointerMove);
    state.onPointerMove = null;
  }

  if (state.onPointerLeave) {
    document.documentElement.removeEventListener('mouseleave', state.onPointerLeave);
    state.onPointerLeave = null;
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

  if (state.globalScrollTrigger) {
    state.globalScrollTrigger.kill();
    state.globalScrollTrigger = null;
  }

  if (state.heroScrollTrigger) {
    state.heroScrollTrigger.kill();
    state.heroScrollTrigger = null;
  }

  if (state.companyScrollTrigger) {
    state.companyScrollTrigger.kill();
    state.companyScrollTrigger = null;
  }

  if (state.workScrollTrigger) {
    state.workScrollTrigger.kill();
    state.workScrollTrigger = null;
  }

  if (state.capabilitiesScrollTrigger) {
    state.capabilitiesScrollTrigger.kill();
    state.capabilitiesScrollTrigger = null;
  }

  if (state.founderScrollTrigger) {
    state.founderScrollTrigger.kill();
    state.founderScrollTrigger = null;
  }

  if (state.founderStoryScrollTrigger) {
    state.founderStoryScrollTrigger.kill();
    state.founderStoryScrollTrigger = null;
  }

  if (state.contactScrollTrigger) {
    state.contactScrollTrigger.kill();
    state.contactScrollTrigger = null;
  }

  if (state.footerScrollTrigger) {
    state.footerScrollTrigger.kill();
    state.footerScrollTrigger = null;
  }

  if (state.sectionHooks) {
    state.sectionHooks.revert();
    state.sectionHooks = null;
  }

  if (state.stageManager) {
    state.stageManager.dispose();
    state.stageManager = null;
  }

  stageBridge.reset();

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
  const currentEpoch = state.epoch;
  registerGsapPlugins();

  state.lenis = setupMotionClock();
  state.sectionHooks = initSectionHooks();

  if (!prefersReducedMotion()) {
    state.globalScrollTrigger = ScrollTrigger.create({
      trigger: document.documentElement,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        stageBridge.setScroll(self.progress, self.getVelocity() / 1000, self.scroll());
      },
    });

    const heroEl = document.querySelector<HTMLElement>('[data-section="hero"]');
    if (heroEl) {
      state.heroScrollTrigger = ScrollTrigger.create({
        trigger: heroEl,
        start: 'top top',
        end: 'bottom top',
        onUpdate: (self) => {
          stageBridge.setHeroProgress(self.progress);
        },
      });
    }

    const companyEl = document.querySelector<HTMLElement>('[data-section="company"]');
    if (companyEl) {
      state.companyScrollTrigger = ScrollTrigger.create({
        trigger: companyEl,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          stageBridge.setCompanyProgress(self.progress);
        },
      });
    }

    const workEl = document.querySelector<HTMLElement>('[data-section="work"]');
    if (workEl) {
      state.workScrollTrigger = ScrollTrigger.create({
        trigger: workEl,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          stageBridge.setWorkProgress(self.progress);
        },
      });
    }

    const capabilitiesEl = document.querySelector<HTMLElement>('[data-section="capabilities"]');
    if (capabilitiesEl) {
      state.capabilitiesScrollTrigger = ScrollTrigger.create({
        trigger: capabilitiesEl,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          stageBridge.setCapabilitiesProgress(self.progress);
        },
      });
    }

    const founderEl = document.querySelector<HTMLElement>('[data-section="founder"]');
    if (founderEl) {
      state.founderScrollTrigger = ScrollTrigger.create({
        trigger: founderEl,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          stageBridge.setFounderProgress(self.progress);
        },
      });

      const founderTrack = founderEl.querySelector<HTMLElement>('[data-founder-track]');
      if (founderTrack) {
        state.founderStoryScrollTrigger = ScrollTrigger.create({
          trigger: founderTrack,
          start: 'top top',
          end: 'bottom bottom',
          onUpdate: (self) => {
            stageBridge.setFounderStoryProgress(self.progress);
          },
        });
      }
    }

    const contactEl = document.querySelector<HTMLElement>('[data-section="contact"]');
    if (contactEl) {
      state.contactScrollTrigger = ScrollTrigger.create({
        trigger: contactEl,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          stageBridge.setContactProgress(self.progress);
        },
      });
    }

    const footerEl = document.querySelector<HTMLElement>('[data-section="footer"]');
    if (footerEl) {
      state.footerScrollTrigger = ScrollTrigger.create({
        trigger: footerEl,
        start: 'top bottom',
        end: 'bottom bottom',
        onUpdate: (self) => {
          stageBridge.setFooterProgress(self.progress);
        },
      });
    }

    if (!isCoarsePointer()) {
      const onPointerMove = (event: PointerEvent) => {
        const nx = (event.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
        const ny = -((event.clientY / Math.max(window.innerHeight, 1)) * 2 - 1);
        stageBridge.setPointer(nx, ny, true);
      };
      const onPointerLeave = () => {
        stageBridge.clearPointer();
      };

      window.addEventListener('pointermove', onPointerMove, { passive: true });
      document.documentElement.addEventListener('mouseleave', onPointerLeave);
      state.onPointerMove = onPointerMove;
      state.onPointerLeave = onPointerLeave;
    }
  }

  scheduleGraphicsStage(currentEpoch);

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
        state.stageManager?.syncHeroSlot();
        state.stageManager?.syncCapabilitiesSlot();
        state.stageManager?.syncFounderSlot();
        state.stageManager?.syncContactSlot();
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
