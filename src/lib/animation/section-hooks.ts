import { stageBridge } from '@/lib/graphics/stage-bridge';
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

function registerFounderMomentTimeline(section: HTMLElement): void {
  const track = section.querySelector<HTMLElement>('[data-founder-track]');
  const moments = section.querySelectorAll<HTMLElement>('[data-founder-moment]');
  if (!track || moments.length < 4) return;

  // Ensure initial state keeps Moment 01 visible while Moments 02-04 await scroll
  gsap.set(moments[0], { opacity: 1, y: 0, pointerEvents: 'auto' });
  for (let i = 1; i < moments.length; i++) {
    gsap.set(moments[i], { opacity: 0, y: 18, pointerEvents: 'none' });
  }

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: track,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.22,
    },
  });

  // Continuous overlapping narrative choreography without flat slide plateaus
  tl.to(moments[0], { opacity: 0, y: -12, pointerEvents: 'none', duration: 0.14, ease: 'power1.inOut' }, 0.16)
    .fromTo(
      moments[1],
      { opacity: 0, y: 14 },
      { opacity: 1, y: 0, pointerEvents: 'auto', duration: 0.14, ease: 'power2.out' },
      0.21
    )
    .to(moments[1], { opacity: 0, y: -12, pointerEvents: 'none', duration: 0.14, ease: 'power1.inOut' }, 0.44)
    .fromTo(
      moments[2],
      { opacity: 0, y: 14 },
      { opacity: 1, y: 0, pointerEvents: 'auto', duration: 0.14, ease: 'power2.out' },
      0.49
    )
    .to(moments[2], { opacity: 0, y: -12, pointerEvents: 'none', duration: 0.14, ease: 'power1.inOut' }, 0.72)
    .fromTo(
      moments[3],
      { opacity: 0, y: 14 },
      { opacity: 1, y: 0, pointerEvents: 'auto', duration: 0.14, ease: 'power2.out' },
      0.77
    )
    .to({}, { duration: 0.09 }, 0.91);
}

function setActiveCompanyDiscipline(activeIdx: number): void {
  const nodes = document.querySelectorAll<HTMLElement>('[data-loop-node]');
  nodes.forEach((node) => {
    node.dataset.active = node.dataset.loopNode === String(activeIdx) ? 'true' : 'false';
  });

  const rows = document.querySelectorAll<HTMLElement>('[data-discipline-row]');
  rows.forEach((row) => {
    const isMatch = row.dataset.disciplineRow === String(activeIdx);
    row.dataset.active = isMatch ? 'true' : 'false';
    if (isMatch) {
      const bias = Number(row.dataset.disciplineBias ?? '0.35');
      if (!Number.isNaN(bias)) {
        stageBridge.setDisciplineBias(bias);
      }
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
    const cleanups: Array<() => void> = [];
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

    const heroStageFrame = heroSection?.querySelector<HTMLElement>('[data-hero-stage-frame]');
    const heroScrollCue = heroSection?.querySelector<HTMLElement>('[data-animate="hero-scroll"]');

    if (heroStageFrame) {
      gsap.from(heroStageFrame, {
        opacity: 0,
        scale: 0.96,
        duration: 0.85,
        delay: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }

    // Subtle scroll fade-out on stage brackets & scroll cue as Hero hands off to Company
    if (heroSection && heroStageFrame && window.matchMedia('(min-width: 1024px)').matches) {
      gsap.to(heroStageFrame, {
        y: -24,
        opacity: 0.25,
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

    const sections = gsap.utils.toArray<HTMLElement>('[data-section]');
    sections.forEach((section) => {
      if (section.dataset.section === 'hero') return;

      const triggerStart = section.dataset.section === 'footer' ? 'top 96%' : 'top 93%';
      const revealItems = section.querySelectorAll<HTMLElement>('[data-animate="reveal"]');
      if (revealItems.length > 0) {
        createRevealAnimation(revealItems, section, {
          y: 11,
          duration: 0.52,
          stagger: 0.05,
          start: triggerStart,
        });
      }

      if (section.dataset.section === 'company' || section.dataset.section === 'footer') {
        const rules = section.querySelectorAll<HTMLElement>('[data-animate="rule"]');
        if (rules.length > 0) {
          gsap.from(rules, {
            scaleX: 0,
            transformOrigin: 'left center',
            duration: 0.75,
            stagger: 0.1,
            ease: 'power2.out',
            immediateRender: false,
            clearProps: 'transform',
            scrollTrigger: {
              trigger: section,
              start: section.dataset.section === 'footer' ? 'top 96%' : 'top 84%',
              once: true,
            },
          });
        }

        if (section.dataset.section === 'company') {
          const disciplineRows = section.querySelectorAll<HTMLElement>('[data-discipline-row]');

        disciplineRows.forEach((row, idx) => {
          ScrollTrigger.create({
            trigger: row,
            start: 'top 68%',
            end: 'bottom 46%',
            onEnter: () => setActiveCompanyDiscipline(idx),
            onEnterBack: () => setActiveCompanyDiscipline(idx),
          });

          const onActivate = () => setActiveCompanyDiscipline(idx);
          row.addEventListener('mouseenter', onActivate, { passive: true });
          row.addEventListener('focusin', onActivate);
            cleanups.push(() => {
              row.removeEventListener('mouseenter', onActivate);
              row.removeEventListener('focusin', onActivate);
            });
          });
        }
      }

      if (section.dataset.section === 'founder') {
        registerFounderMomentTimeline(section);

        const slot = section.querySelector<HTMLElement>('[data-founder-stage-slot]');
        if (slot) {
          const onEnterFocus = () => stageBridge.setFounderFocus(true);
          const onLeaveFocus = () => stageBridge.setFounderFocus(false);
          slot.addEventListener('mouseenter', onEnterFocus, { passive: true });
          slot.addEventListener('mouseleave', onLeaveFocus, { passive: true });
          cleanups.push(() => {
            slot.removeEventListener('mouseenter', onEnterFocus);
            slot.removeEventListener('mouseleave', onLeaveFocus);
          });
        }
      }

      const staggerGroup = section.querySelector<HTMLElement>('[data-animate-group]');
      const staggerItems = section.querySelectorAll<HTMLElement>('[data-animate="stagger"]');
      if (staggerGroup && staggerItems.length > 0) {
        createRevealAnimation(staggerItems, staggerGroup, {
          y: 12,
          duration: 0.5,
          stagger: 0.05,
          start: 'top 92%',
        });
      }
    });

    return () => {
      cleanups.forEach((fn) => fn());
    };
  });

  // Mobile: lighter vertical motion, no heavy ambient loops or pointer tracking
  mm.add(MOTION_MEDIA_QUERIES.mobile, () => {
    const heroMobileTargets = document.querySelectorAll<HTMLElement>(
      '[data-section="hero"] [data-animate="hero-title"], [data-section="hero"] [data-hero-stage-frame]'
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

    const founderSection = document.querySelector<HTMLElement>('[data-section="founder"]');
    if (founderSection) {
      registerFounderMomentTimeline(founderSection);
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
    const animated = document.querySelectorAll<HTMLElement>('[data-animate], [data-founder-moment]');
    animated.forEach((el) => {
      el.style.removeProperty('opacity');
      el.style.removeProperty('transform');
      el.style.removeProperty('pointer-events');
    });
  });

  return {
    revert: () => mm.revert(),
  };
}
