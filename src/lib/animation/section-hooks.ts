import {
  createRevealAnimation,
  gsap,
  MOTION_MEDIA_QUERIES,
  registerGsapPlugins,
  ScrollTrigger,
} from './gsap-setup';

export type SectionKey =
  | 'hero'
  | 'company'
  | 'work'
  | 'capabilities'
  | 'founder'
  | 'contact'
  | 'footer';

export const SECTION_ORDER: readonly SectionKey[] = [
  'hero',
  'company',
  'work',
  'capabilities',
  'founder',
  'contact',
  'footer',
] as const;

export interface SectionHooksHandle {
  revert: () => void;
}

function updateActiveNavLink(activeId: string): void {
  const navLinks = document.querySelectorAll<HTMLAnchorElement>('[data-nav-link]');
  navLinks.forEach((link) => {
    const isMatch = link.dataset.navLink === activeId;
    if (isMatch) {
      link.setAttribute('aria-current', 'location');
      link.dataset.active = 'true';
    } else {
      link.removeAttribute('aria-current');
      delete link.dataset.active;
    }
  });
}

/**
 * Registers animation hooks across all seven sections using gsap.matchMedia()
 * so desktop, mobile, and reduced-motion states clean up deterministically.
 */
export function initSectionHooks(): SectionHooksHandle {
  registerGsapPlugins();

  const mm = gsap.matchMedia();

  // Subtle progress tracking + active nav state across all viewports
  mm.add('all', () => {
    const sections = gsap.utils.toArray<HTMLElement>('[data-section]');

    sections.forEach((section) => {
      const sectionId = section.dataset.section;

      ScrollTrigger.create({
        trigger: section,
        start: 'top 52%',
        end: 'bottom 52%',
        onEnter: () => {
          if (sectionId) updateActiveNavLink(sectionId);
        },
        onEnterBack: () => {
          if (sectionId) updateActiveNavLink(sectionId);
        },
        onUpdate: (self) => {
          section.style.setProperty('--section-progress', self.progress.toFixed(4));
        },
      });
    });
  });

  // Desktop & tablet Hero + subtle section demonstration reveals
  mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
    const heroSection = document.querySelector<HTMLElement>('[data-section="hero"]');
    const heroContentItems = heroSection?.querySelectorAll<HTMLElement>(
      '[data-animate="hero-eyebrow"], [data-animate="hero-title"], [data-animate="hero-desc"], [data-animate="hero-actions"], [data-animate="hero-disciplines"]'
    );
    if (heroContentItems && heroContentItems.length > 0) {
      gsap.from(heroContentItems, {
        y: 14,
        duration: 0.72,
        stagger: 0.06,
        ease: 'power3.out',
        clearProps: 'transform',
      });
    }

    const heroStage = heroSection?.querySelector<HTMLElement>('[data-hero-stage]');
    const heroRig = heroSection?.querySelector<HTMLElement>('[data-hero-rig]');
    const heroEmblem = heroSection?.querySelector<HTMLElement>('[data-hero-emblem]');
    const heroEcho = heroSection?.querySelector<HTMLElement>('[data-hero-echo]');
    const heroScrollCue = heroSection?.querySelector<HTMLElement>('[data-animate="hero-scroll"]');

    if (heroRig) {
      gsap.from(heroRig, {
        y: 16,
        scale: 0.96,
        duration: 0.85,
        delay: 0.08,
        ease: 'power3.out',
        clearProps: 'transform',
      });
    }

    if (heroEmblem) {
      gsap.to(heroEmblem, {
        y: -5,
        duration: 4.8,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
    }

    const heroEchoInner = heroEcho?.querySelector<SVGElement>('svg') ?? null;
    if (heroEchoInner) {
      gsap.to(heroEchoInner, {
        y: 4,
        duration: 5.6,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
    }

    // Subtle scroll parallax handoff into Company Introduction (desktop+)
    if (heroSection && heroStage && window.matchMedia('(min-width: 1024px)').matches) {
      gsap.to(heroStage, {
        y: -30,
        opacity: 0.45,
        ease: 'none',
        scrollTrigger: {
          trigger: heroSection,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.6,
        },
      });
    }

    if (heroSection && heroScrollCue) {
      gsap.to(heroScrollCue, {
        opacity: 0,
        y: -8,
        ease: 'none',
        scrollTrigger: {
          trigger: heroSection,
          start: 'top top',
          end: '30% top',
          scrub: true,
        },
      });
    }

    // Subtle pointer depth tilt on desktop fine pointers only
    let cleanupPointer: (() => void) | null = null;
    if (
      heroSection &&
      heroRig &&
      window.matchMedia('(min-width: 1024px) and (pointer: fine)').matches
    ) {
      const rotX = gsap.quickTo(heroRig, 'rotationX', { duration: 0.55, ease: 'power3.out' });
      const rotY = gsap.quickTo(heroRig, 'rotationY', { duration: 0.55, ease: 'power3.out' });
      const echoX = heroEcho
        ? gsap.quickTo(heroEcho, 'x', { duration: 0.65, ease: 'power3.out' })
        : null;
      const echoY = heroEcho
        ? gsap.quickTo(heroEcho, 'y', { duration: 0.65, ease: 'power3.out' })
        : null;

      const onPointerMove = (event: PointerEvent) => {
        const rect = heroSection.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;
        const nx = (event.clientX - rect.left) / rect.width - 0.5;
        const ny = (event.clientY - rect.top) / rect.height - 0.5;
        rotY(nx * 9);
        rotX(-ny * 7);
        echoX?.(-nx * 12);
        echoY?.(-ny * 10);
      };

      const onPointerLeave = () => {
        rotX(0);
        rotY(0);
        echoX?.(0);
        echoY?.(0);
      };

      heroSection.addEventListener('pointermove', onPointerMove, { passive: true });
      heroSection.addEventListener('pointerleave', onPointerLeave);
      cleanupPointer = () => {
        heroSection.removeEventListener('pointermove', onPointerMove);
        heroSection.removeEventListener('pointerleave', onPointerLeave);
      };
    }

    const sections = gsap.utils.toArray<HTMLElement>('[data-section]');
    sections.forEach((section) => {
      if (section.dataset.section === 'hero') return;

      const triggerStart = section.dataset.section === 'footer' ? 'top 96%' : 'top 88%';
      const revealItems = section.querySelectorAll<HTMLElement>('[data-animate="reveal"]');
      if (revealItems.length > 0) {
        createRevealAnimation(revealItems, section, {
          y: 16,
          duration: 0.65,
          stagger: 0.06,
          start: triggerStart,
        });
      }

      const staggerGroup = section.querySelector<HTMLElement>('[data-animate-group]');
      const staggerItems = section.querySelectorAll<HTMLElement>('[data-animate="stagger"]');
      if (staggerGroup && staggerItems.length > 0) {
        createRevealAnimation(staggerItems, staggerGroup, {
          y: 20,
          duration: 0.6,
          stagger: 0.07,
          start: 'top 88%',
        });
      }
    });

    return () => {
      cleanupPointer?.();
    };
  });

  // Mobile: lighter vertical motion, no heavy ambient loops or pointer tracking
  mm.add(MOTION_MEDIA_QUERIES.mobile, () => {
    const heroMobileTargets = document.querySelectorAll<HTMLElement>(
      '[data-section="hero"] [data-animate="hero-title"], [data-section="hero"] [data-animate="hero-visual"]'
    );
    if (heroMobileTargets.length > 0) {
      gsap.from(heroMobileTargets, {
        y: 10,
        duration: 0.5,
        stagger: 0.06,
        ease: 'power3.out',
        clearProps: 'transform',
      });
    }

    const sections = gsap.utils.toArray<HTMLElement>('[data-section]');
    sections.forEach((section) => {
      if (section.dataset.section === 'hero') return;

      const targets = section.querySelectorAll<HTMLElement>('[data-animate="reveal"]');
      if (targets.length > 0) {
        createRevealAnimation(targets, section, {
          y: 10,
          duration: 0.45,
          start: 'top 92%',
        });
      }
    });
  });

  // Reduced motion: ensure no hidden or transformed remnants remain
  mm.add(MOTION_MEDIA_QUERIES.reducedMotion, () => {
    const animated = document.querySelectorAll<HTMLElement>('[data-animate]');
    animated.forEach((el) => {
      el.style.removeProperty('opacity');
      el.style.removeProperty('transform');
    });
  });

  return {
    revert: () => mm.revert(),
  };
}
