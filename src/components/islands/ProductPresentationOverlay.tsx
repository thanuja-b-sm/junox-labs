import { useCallback, useEffect, useRef, useState } from 'react';
import { gsap, prefersReducedMotion } from '@/lib/animation/gsap-setup';
import { refreshScrollTriggers, setScrollLocked } from '@/lib/animation/scroll-engine';
import { stageBridge } from '@/lib/graphics/stage-bridge';
import {
  DOMAIN_PRESENTATION,
  formatProductIndex,
  hasPublishedLinks,
  type ProductRecord,
  STATUS_DISPLAY,
} from '@/lib/products/catalog';
import {
  ProductArchitectureTriptych,
  ProductVisualStage,
} from './ProductShowcaseVisuals';

export interface SourceRectSnapshot {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface ProductPresentationOverlayProps {
  product: ProductRecord | null;
  sourceRect: SourceRectSnapshot | null;
  products: ProductRecord[];
  currentIndex: number;
  onClose: () => void;
  onNavigate: (direction: 'prev' | 'next') => void;
}

export function ProductPresentationOverlay({
  product,
  sourceRect,
  products,
  currentIndex,
  onClose,
  onNavigate,
}: ProductPresentationOverlayProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const coverRef = useRef<HTMLDivElement>(null);
  const headerBlockRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const [renderedProduct, setRenderedProduct] = useState<ProductRecord | null>(product);
  const previousSlugRef = useRef<string | null>(null);
  const animContextRef = useRef<gsap.Context | null>(null);
  const isClosingRef = useRef(false);

  const nextProduct =
    products.length > 1 && currentIndex >= 0
      ? products[(currentIndex + 1) % products.length]
      : null;

  const finalizeClose = useCallback(() => {
    const dialog = dialogRef.current;
    animContextRef.current?.revert();
    animContextRef.current = null;

    if (dialog?.open) {
      dialog.close();
    }

    isClosingRef.current = false;
    previousSlugRef.current = null;
    setRenderedProduct(null);
    setScrollLocked(false);
    stageBridge.setWorkFocus(false);
    refreshScrollTriggers(60);
  }, []);

  const requestAnimatedClose = useCallback(() => {
    const dialog = dialogRef.current;
    if (!dialog?.open || isClosingRef.current) return;

    isClosingRef.current = true;
    animContextRef.current?.revert();

    if (prefersReducedMotion()) {
      gsap.to(surfaceRef.current, {
        opacity: 0,
        duration: 0.14,
        ease: 'power2.in',
        onComplete: finalizeClose,
      });
      return;
    }

    gsap.to(coverRef.current, {
      scale: 0.965,
      opacity: 0,
      duration: 0.24,
      ease: 'power2.in',
    });

    gsap.to(surfaceRef.current, {
      opacity: 0,
      duration: 0.26,
      ease: 'power2.in',
      onComplete: finalizeClose,
    });
  }, [finalizeClose]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (product) {
      const wasAlreadyOpen = dialog.open && previousSlugRef.current !== null && !isClosingRef.current;
      isClosingRef.current = false;
      setRenderedProduct(product);

      if (!dialog.open) {
        dialog.showModal();
      }

      setScrollLocked(true);
      stageBridge.setWorkFocus(true);
      stageBridge.setWorkAccent(product.accent);

      const frameId = window.requestAnimationFrame(() => {
        if (!wasAlreadyOpen) {
          closeButtonRef.current?.focus({ preventScroll: true });
        }
        if (scrollerRef.current) {
          scrollerRef.current.scrollTop = 0;
        }

        animContextRef.current?.revert();
        animContextRef.current = gsap.context(() => {
          const reduced = prefersReducedMotion();

          if (wasAlreadyOpen) {
            if (reduced) {
              gsap.fromTo(headerBlockRef.current, { opacity: 0.6 }, { opacity: 1, duration: 0.15 });
            } else {
              gsap.fromTo(
                [headerBlockRef.current, coverRef.current],
                { opacity: 0, y: 14 },
                {
                  opacity: 1,
                  y: 0,
                  duration: 0.4,
                  stagger: 0.05,
                  ease: 'power3.out',
                  clearProps: 'transform,opacity',
                }
              );
            }
            return;
          }

          if (reduced) {
            gsap.fromTo(
              surfaceRef.current,
              { opacity: 0 },
              { opacity: 1, duration: 0.16, clearProps: 'opacity' }
            );
            return;
          }

          gsap.fromTo(
            surfaceRef.current,
            { opacity: 0 },
            { opacity: 1, duration: 0.34, ease: 'power2.out', clearProps: 'opacity' }
          );

          const coverEl = coverRef.current;
          if (coverEl && sourceRect && sourceRect.width > 40) {
            const targetRect = coverEl.getBoundingClientRect();
            const dx =
              sourceRect.left - targetRect.left + (sourceRect.width - targetRect.width) / 2;
            const dy =
              sourceRect.top - targetRect.top + (sourceRect.height - targetRect.height) / 2;
            const sx = sourceRect.width / Math.max(targetRect.width, 1);
            const sy = sourceRect.height / Math.max(targetRect.height, 1);

            gsap.fromTo(
              coverEl,
              {
                x: dx,
                y: dy,
                scaleX: sx,
                scaleY: sy,
                opacity: 0.92,
              },
              {
                x: 0,
                y: 0,
                scaleX: 1,
                scaleY: 1,
                opacity: 1,
                duration: 0.58,
                ease: 'power3.out',
                clearProps: 'transform,opacity',
              }
            );
          } else if (coverEl) {
            gsap.fromTo(
              coverEl,
              { opacity: 0, scale: 0.97, y: 18 },
              {
                opacity: 1,
                scale: 1,
                y: 0,
                duration: 0.48,
                ease: 'power3.out',
                clearProps: 'transform,opacity',
              }
            );
          }

          if (headerBlockRef.current) {
            gsap.fromTo(
              headerBlockRef.current,
              { opacity: 0, y: 20 },
              {
                opacity: 1,
                y: 0,
                duration: 0.46,
                delay: 0.1,
                ease: 'power3.out',
                clearProps: 'transform,opacity',
              }
            );
          }
        }, dialog);
      });

      previousSlugRef.current = product.slug;
      return () => {
        window.cancelAnimationFrame(frameId);
      };
    }

    if (dialog.open && !isClosingRef.current) {
      requestAnimatedClose();
    }
  }, [product, sourceRect, requestAnimatedClose]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        onNavigate('prev');
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        onNavigate('next');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onNavigate]);

  useEffect(() => {
    return () => {
      animContextRef.current?.revert();
      setScrollLocked(false);
      stageBridge.setWorkFocus(false);
    };
  }, []);

  const display = renderedProduct;
  const statusMeta = display ? STATUS_DISPLAY[display.status] : null;
  const domainMeta = display ? DOMAIN_PRESENTATION[display.domain] : null;
  const linksAvailable = display ? hasPublishedLinks(display.links) : false;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="presentation-title"
      aria-describedby="presentation-tagline"
      className="product-presentation-dialog m-0 h-dvh w-screen max-h-none max-w-none border-0 bg-transparent p-0 text-[var(--color-ink)]"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      {display && statusMeta && domainMeta && (
        <div
          ref={surfaceRef}
          className="relative flex h-dvh w-screen flex-col bg-[#05070c] text-[var(--color-ink)]"
        >
          {/* Ambient glow keyed to active project */}
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-0 opacity-65"
            style={{
              background: `radial-gradient(60% 42% at 50% 0%, color-mix(in srgb, ${display.accent} 14%, transparent) 0%, transparent 72%)`,
            }}
          />

          {/* Top sticky utility navigation */}
          <header className="relative z-30 flex items-center justify-between gap-4 border-b border-white/[0.08] bg-[#05070c]/90 px-5 py-3.5 backdrop-blur-xl sm:px-8 lg:px-12">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-white/[0.1] bg-white/[0.03] px-3.5 font-mono text-xs text-[var(--color-ink-secondary)] transition-colors hover:border-white/[0.22] hover:text-white"
            >
              <span aria-hidden="true">←</span>
              <span>Gallery</span>
            </button>

            <div className="hidden items-center gap-2.5 font-mono text-xs text-[var(--color-ink-muted)] sm:flex">
              <span>{formatProductIndex(display.order)} / {formatProductIndex(products.length)}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[var(--color-ink-secondary)]">{display.title}</span>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center overflow-hidden rounded-lg border border-white/[0.1] bg-white/[0.02]">
                <button
                  type="button"
                  onClick={() => onNavigate('prev')}
                  disabled={products.length <= 1}
                  aria-label="Previous project"
                  className="inline-flex min-h-9 min-w-9 cursor-pointer items-center justify-center font-mono text-xs text-[var(--color-ink-secondary)] transition-colors hover:bg-white/[0.06] hover:text-white disabled:opacity-35"
                >
                  ←
                </button>
                <span className="h-4 w-px bg-white/[0.08]" aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => onNavigate('next')}
                  disabled={products.length <= 1}
                  aria-label="Next project"
                  className="inline-flex min-h-9 min-w-9 cursor-pointer items-center justify-center font-mono text-xs text-[var(--color-ink-secondary)] transition-colors hover:bg-white/[0.06] hover:text-white disabled:opacity-35"
                >
                  →
                </button>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label="Close project presentation"
                className="inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-lg border border-white/[0.14] bg-white/[0.05] px-3.5 font-mono text-xs text-white transition-colors hover:bg-white/[0.1]"
              >
                <span>Close</span>
                <span aria-hidden="true" className="text-[var(--color-ink-muted)]">Esc</span>
              </button>
            </div>
          </header>

          {/* Scrollable Full-Screen Project Showcase */}
          <div
            ref={scrollerRef}
            className="relative z-10 flex-1 overflow-y-auto overscroll-contain scroll-smooth"
          >
            <div className="mx-auto max-w-6xl space-y-16 px-5 pt-10 pb-24 sm:px-8 sm:pt-14 lg:space-y-20 lg:px-12">
              {/* A. Project Identity + B. Main Hero Visual */}
              <section className="space-y-10">
                <div ref={headerBlockRef} className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                  <div className="space-y-5">
                    <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs text-[var(--color-ink-secondary)]">
                      <span>{display.domainLabel}</span>
                      <span aria-hidden="true" className="text-[var(--color-ink-muted)]">/</span>
                      <span className="text-[var(--color-ink-muted)]">{statusMeta.label}</span>
                      {display.year && (
                        <>
                          <span aria-hidden="true" className="text-[var(--color-ink-muted)]">/</span>
                          <span className="text-[var(--color-ink-muted)]">{display.year}</span>
                        </>
                      )}
                      {display.isPlaceholder && (
                        <>
                          <span aria-hidden="true" className="text-[var(--color-ink-muted)]">·</span>
                          <span className="text-[var(--color-ink-muted)]">Conceptual Preview</span>
                        </>
                      )}
                    </div>

                    <h1
                      id="presentation-title"
                      className="font-display text-[clamp(2.4rem,5.2vw,4.5rem)] leading-[1.04] font-semibold tracking-tight text-white"
                    >
                      {display.title}
                    </h1>

                    <p
                      id="presentation-tagline"
                      className="max-w-2xl text-lg leading-relaxed text-[var(--color-ink-secondary)] sm:text-xl"
                    >
                      {display.tagline}
                    </p>
                  </div>
                </div>

                {/* Main Project Visual Container */}
                <div
                  ref={coverRef}
                  className="rounded-2xl border border-white/[0.09] bg-[#080c14] p-2 sm:p-3"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden rounded-xl sm:aspect-[16/9]">
                    <ProductVisualStage product={display} variant="hero" />
                  </div>
                </div>
              </section>

              {/* C. Overview (2 Columns) */}
              <section className="grid gap-10 border-t border-white/[0.08] pt-12 lg:grid-cols-12 lg:gap-12">
                <div className="space-y-4 lg:col-span-7">
                  <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--color-ink-muted)]">
                    Overview
                  </h2>
                  <p className="text-lg leading-relaxed text-[var(--color-ink)] sm:text-xl sm:leading-relaxed">
                    {display.summary}
                  </p>
                  {display.body && (
                    <p className="text-sm leading-relaxed text-[var(--color-ink-muted)]">
                      {display.body}
                    </p>
                  )}
                </div>

                <div className="space-y-8 lg:col-span-5">
                  <div className="space-y-3">
                    <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--color-ink-muted)]">
                      Technology Stack
                    </h2>
                    <div className="flex flex-wrap gap-2">
                      {display.stack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md border border-white/[0.09] bg-[#0a0f18] px-3 py-1 font-mono text-xs text-[var(--color-ink-secondary)]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3 border-t border-white/[0.08] pt-6">
                    <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--color-ink-muted)]">
                      Links &amp; Resources
                    </h2>
                    {linksAvailable || display.pageUrl ? (
                      <div className="flex flex-wrap gap-2.5">
                        {display.pageUrl && (
                          <a
                            href={display.pageUrl}
                            className="inline-flex min-h-10 items-center rounded-lg border border-white/[0.18] bg-white/[0.06] px-4 font-mono text-xs text-white transition-colors hover:border-[var(--color-accent-bright)]"
                          >
                            Dedicated Overview →
                          </a>
                        )}
                        {display.links?.live && (
                          <a
                            href={display.links.live}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-10 items-center rounded-lg border border-white/[0.14] bg-white/[0.04] px-4 font-mono text-xs text-white transition-colors hover:border-[var(--color-accent-bright)]"
                          >
                            Live Demo ↗
                          </a>
                        )}
                        {display.links?.github && (
                          <a
                            href={display.links.github}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-10 items-center rounded-lg border border-white/[0.14] bg-white/[0.04] px-4 font-mono text-xs text-white transition-colors hover:border-[var(--color-accent-bright)]"
                          >
                            GitHub Repository ↗
                          </a>
                        )}
                        {display.links?.docs && (
                          <a
                            href={display.links.docs}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-10 items-center rounded-lg border border-white/[0.14] bg-white/[0.04] px-4 font-mono text-xs text-white transition-colors hover:border-[var(--color-accent-bright)]"
                          >
                            Documentation ↗
                          </a>
                        )}
                      </div>
                    ) : (
                      <p className="text-xs leading-relaxed text-[var(--color-ink-muted)]">
                        Live deployment, GitHub repository, and external documentation links are not
                        yet available.
                      </p>
                    )}
                  </div>
                </div>
              </section>

              {/* D. Multi-Panel Architecture / Exploration Visual (Inspired by Reference B) */}
              <section className="space-y-4">
                <ProductArchitectureTriptych product={display} />
                <p className="font-mono text-[11px] text-[var(--color-ink-muted)]">
                  {domainMeta.emptyVisualNote}
                </p>
              </section>

              {/* E. Capabilities Ledger */}
              <section className="grid gap-8 border-t border-white/[0.08] pt-12 lg:grid-cols-12">
                <div className="space-y-2 lg:col-span-4">
                  <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--color-ink-muted)]">
                    Capabilities
                  </h2>
                  <p className="text-xs leading-relaxed text-[var(--color-ink-muted)]">
                    {display.isPlaceholder
                      ? 'Conceptual / planned capabilities defined for this architecture.'
                      : 'Verified implemented capabilities.'}
                  </p>
                </div>

                <div className="lg:col-span-8">
                  <ul className="divide-y divide-white/[0.07] border-t border-b border-white/[0.07]">
                    {display.highlights.map((item, idx) => (
                      <li key={item} className="flex items-start justify-between gap-4 py-4">
                        <div className="flex items-start gap-4">
                          <span
                            className="mt-0.5 font-mono text-xs"
                            style={{ color: display.accent }}
                          >
                            {formatProductIndex(idx + 1)}
                          </span>
                          <span className="text-sm leading-relaxed text-[var(--color-ink-secondary)] sm:text-base">
                            {item}
                          </span>
                        </div>

                        <span className="mt-1 shrink-0 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--color-ink-muted)]">
                          {display.isPlaceholder ? 'Conceptual' : 'Implemented'}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>

              {/* F. Bottom Next Project Navigation */}
              {nextProduct && (
                <section className="pt-4">
                  <button
                    type="button"
                    onClick={() => onNavigate('next')}
                    className="group flex w-full cursor-pointer flex-col justify-between gap-6 rounded-2xl border border-white/[0.09] bg-[#080c14] p-6 text-left transition-colors hover:border-white/[0.22] hover:bg-[#0b101b] sm:flex-row sm:items-center sm:p-8"
                  >
                    <div className="space-y-2">
                      <span className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--color-ink-muted)]">
                        Next Project · {formatProductIndex(nextProduct.order)}
                      </span>
                      <div className="font-display text-2xl font-semibold text-white sm:text-3xl">
                        {nextProduct.title}
                      </div>
                      <p className="text-sm text-[var(--color-ink-secondary)]">
                        {nextProduct.domainLabel}
                      </p>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="hidden h-20 w-36 overflow-hidden rounded-lg border border-white/[0.1] sm:block">
                        <ProductVisualStage product={nextProduct} variant="thumb" />
                      </div>
                      <span
                        aria-hidden="true"
                        className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/[0.12] font-mono text-base text-[var(--color-ink)] transition-transform duration-300 group-hover:translate-x-1"
                      >
                        →
                      </span>
                    </div>
                  </button>
                </section>
              )}
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
