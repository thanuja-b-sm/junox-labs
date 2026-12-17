import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { stageBridge } from '@/lib/graphics/stage-bridge';
import {
  DOMAIN_PRESENTATION,
  formatProductIndex,
  type ProductDomain,
  type ProductRecord,
  STATUS_DISPLAY,
} from '@/lib/products/catalog';
import { ProductVisualStage } from './ProductShowcaseVisuals';
import {
  ProductPresentationOverlay,
  type SourceRectSnapshot,
} from './ProductPresentationOverlay';

interface ProductGalleryIslandProps {
  products: ProductRecord[];
}

interface MosaicSlot {
  gridClass: string;
}

// Mirrors Reference A's tightly fitted 2-row asymmetric bento composition:
// Row 1 (6 + 3 + 3 = 12 cols), Row 2 (4 + 8 = 12 cols)
const FULL_MOSAIC_SLOTS: readonly MosaicSlot[] = [
  { gridClass: 'md:col-span-6 lg:col-span-6 aspect-[16/10] md:aspect-auto md:h-[300px] xl:h-[340px]' },
  { gridClass: 'md:col-span-3 lg:col-span-3 aspect-[4/4.2] md:aspect-auto md:h-[300px] xl:h-[340px]' },
  { gridClass: 'md:col-span-3 lg:col-span-3 aspect-[4/4.2] md:aspect-auto md:h-[300px] xl:h-[340px]' },
  { gridClass: 'md:col-span-2 lg:col-span-4 aspect-[16/11] md:aspect-auto md:h-[290px] xl:h-[330px]' },
  { gridClass: 'md:col-span-4 lg:col-span-8 aspect-[16/9] md:aspect-auto md:h-[290px] xl:h-[330px]' },
];

function getFilteredSlotClass(filteredCount: number, idx: number): string {
  if (filteredCount === 1) {
    return 'md:col-span-6 lg:col-span-10 lg:col-start-2 aspect-[16/9] md:h-[360px]';
  }
  if (filteredCount === 2) {
    return idx === 0
      ? 'md:col-span-3 lg:col-span-7 aspect-[16/10] md:h-[320px]'
      : 'md:col-span-3 lg:col-span-5 aspect-[16/10] md:h-[320px]';
  }
  return 'md:col-span-3 lg:col-span-6 aspect-[16/10] md:h-[300px]';
}

function getSlugFromUrl(): string | null {
  if (typeof window === 'undefined') return null;
  return new URLSearchParams(window.location.search).get('product');
}

function buildProductUrl(slug: string | null): string {
  const url = new URL(window.location.href);
  if (slug) {
    url.searchParams.set('product', slug);
  } else {
    url.searchParams.delete('product');
  }
  return `${url.pathname}${url.search}${url.hash}`;
}

export function ProductGalleryIsland({ products }: ProductGalleryIslandProps) {
  const [activeFilter, setActiveFilter] = useState<'all' | ProductDomain>('all');
  const [inspectedSlug, setInspectedSlug] = useState<string | null>(null);
  const [sourceRect, setSourceRect] = useState<SourceRectSnapshot | null>(null);

  const visualRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const triggerButtonRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const lastOpenedSlugRef = useRef<string | null>(null);
  const pushedModalHistoryRef = useRef(false);

  const availableDomains = useMemo(() => {
    const seen = new Set<ProductDomain>();
    const list: ProductDomain[] = [];
    for (const p of products) {
      if (!seen.has(p.domain)) {
        seen.add(p.domain);
        list.push(p.domain);
      }
    }
    return list;
  }, [products]);

  const filteredProducts = useMemo(() => {
    if (activeFilter === 'all') return products;
    return products.filter((p) => p.domain === activeFilter);
  }, [products, activeFilter]);

  const inspectedIndex = useMemo(() => {
    if (!inspectedSlug) return -1;
    return products.findIndex((p) => p.slug === inspectedSlug);
  }, [products, inspectedSlug]);

  const inspectedProduct = inspectedIndex >= 0 ? products[inspectedIndex] : null;

  useEffect(() => {
    const initialSlug = getSlugFromUrl();
    if (initialSlug && products.some((p) => p.slug === initialSlug)) {
      setSourceRect(null);
      setInspectedSlug(initialSlug);
    }

    const onPopState = () => {
      const nextSlug = getSlugFromUrl();
      if (nextSlug && products.some((p) => p.slug === nextSlug)) {
        setSourceRect(null);
        setInspectedSlug(nextSlug);
      } else {
        pushedModalHistoryRef.current = false;
        setSourceRect(null);
        setInspectedSlug(null);
      }
    };

    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
    };
  }, [products]);

  const openProjectPresentation = useCallback((slug: string) => {
    const visualEl = visualRefs.current.get(slug);
    if (visualEl) {
      const rect = visualEl.getBoundingClientRect();
      setSourceRect({
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
      });
    } else {
      setSourceRect(null);
    }

    lastOpenedSlugRef.current = slug;
    setInspectedSlug(slug);

    if (typeof window !== 'undefined' && getSlugFromUrl() !== slug) {
      pushedModalHistoryRef.current = true;
      window.history.pushState({ productSlug: slug }, '', buildProductUrl(slug));
    }
  }, []);

  const closeProjectPresentation = useCallback(() => {
    setInspectedSlug(null);

    if (typeof window !== 'undefined' && getSlugFromUrl()) {
      if (pushedModalHistoryRef.current) {
        pushedModalHistoryRef.current = false;
        window.history.back();
      } else {
        window.history.replaceState(null, '', buildProductUrl(null));
      }
    }

    const openerSlug = lastOpenedSlugRef.current;
    if (openerSlug) {
      window.setTimeout(() => {
        triggerButtonRefs.current.get(openerSlug)?.focus({ preventScroll: true });
      }, 280);
    }
  }, []);

  const navigateProjectPresentation = useCallback(
    (direction: 'prev' | 'next') => {
      if (products.length <= 1 || inspectedIndex < 0) return;
      const offset = direction === 'next' ? 1 : -1;
      const targetIndex = (inspectedIndex + offset + products.length) % products.length;
      const nextItem = products[targetIndex];
      if (!nextItem) return;

      lastOpenedSlugRef.current = nextItem.slug;
      setSourceRect(null);
      setInspectedSlug(nextItem.slug);

      if (typeof window !== 'undefined') {
        window.history.replaceState(
          { productSlug: nextItem.slug },
          '',
          buildProductUrl(nextItem.slug)
        );
      }
    },
    [products, inspectedIndex]
  );

  if (products.length === 0) return null;

  return (
    <div
      className="space-y-6"
      onMouseLeave={() => {
        if (!inspectedProduct) {
          stageBridge.setWorkAccent(null);
        }
      }}
    >
      {/* Secondary understated domain filter bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.07] pb-3.5">
        <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--color-ink-muted)]">
          {filteredProducts.length} {filteredProducts.length === 1 ? 'Project' : 'Projects'}
        </span>

        <div
          role="group"
          aria-label="Filter projects by domain"
          className="flex flex-wrap items-center gap-x-4 gap-y-2"
        >
          <button
            type="button"
            aria-pressed={activeFilter === 'all'}
            onClick={() => setActiveFilter('all')}
            className={`inline-flex min-h-10 cursor-pointer items-center border-b px-1 font-mono text-xs transition-colors ${
              activeFilter === 'all'
                ? 'border-[var(--color-accent-bright)] text-[var(--color-ink)]'
                : 'border-transparent text-[var(--color-ink-muted)] hover:text-[var(--color-ink-secondary)]'
            }`}
          >
            All
          </button>

          {availableDomains.map((domain) => {
            const isActive = activeFilter === domain;
            return (
              <button
                key={domain}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveFilter(domain)}
                className={`inline-flex min-h-10 cursor-pointer items-center border-b px-1 font-mono text-xs transition-colors ${
                  isActive
                    ? 'border-[var(--color-accent-bright)] text-[var(--color-ink)]'
                    : 'border-transparent text-[var(--color-ink-muted)] hover:text-[var(--color-ink-secondary)]'
                }`}
              >
                {DOMAIN_PRESENTATION[domain].shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Reference A — Tightly interlocking asymmetric image-led mosaic */}
      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-6 lg:grid-cols-12">
        {filteredProducts.map((item, idx) => {
          const statusMeta = STATUS_DISPLAY[item.status];
          const isFullSet = activeFilter === 'all' && filteredProducts.length === 5;
          const tileLayoutClass = isFullSet
            ? FULL_MOSAIC_SLOTS[idx].gridClass
            : getFilteredSlotClass(filteredProducts.length, idx);

          return (
            <article key={item.slug} className={tileLayoutClass}>
              <button
                ref={(el) => {
                  if (el) {
                    triggerButtonRefs.current.set(item.slug, el);
                  } else {
                    triggerButtonRefs.current.delete(item.slug);
                  }
                }}
                type="button"
                onClick={() => openProjectPresentation(item.slug)}
                onMouseEnter={() => stageBridge.setWorkAccent(item.accent)}
                onFocus={() => stageBridge.setWorkAccent(item.accent)}
                aria-label={`Open ${item.title} presentation — ${item.domainLabel}`}
                className="group relative block h-full w-full cursor-pointer overflow-hidden rounded-xl border border-white/[0.09] bg-[#060911] text-left transition-[border-color,box-shadow] duration-300 hover:border-white/[0.24] focus-visible:ring-2 focus-visible:ring-[var(--color-accent-bright)] focus-visible:outline-none"
                style={{
                  boxShadow: `0 20px 56px -30px color-mix(in srgb, ${item.accent} 22%, transparent)`,
                }}
              >
                {/* Edge-to-edge full-bleed product artwork */}
                <div
                  ref={(el) => {
                    if (el) {
                      visualRefs.current.set(item.slug, el);
                    } else {
                      visualRefs.current.delete(item.slug);
                    }
                  }}
                  data-gallery-visual={item.slug}
                  className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                >
                  <ProductVisualStage product={item} variant="tile" />
                </div>

                {/* Scrim + minimal integrated product identity */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#04070d] via-[#04070d]/72 to-transparent"
                />

                <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-end justify-between gap-3 p-4 sm:p-5">
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 font-mono text-[11px] text-[var(--color-ink-secondary)]">
                      <span>{formatProductIndex(item.order)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{item.domainLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[var(--color-ink-muted)]">{statusMeta.label}</span>
                    </div>

                    <h3 className="truncate font-display text-lg font-semibold tracking-tight text-white sm:text-xl">
                      {item.title}
                    </h3>
                  </div>

                  <span className="shrink-0 font-mono text-xs text-[var(--color-ink-secondary)] opacity-70 transition-all duration-300 group-hover:translate-x-1 group-hover:-translate-y-0.5 group-hover:text-white group-hover:opacity-100">
                    ↗
                  </span>
                </div>
              </button>
            </article>
          );
        })}
      </div>

      {/* Reference B — Full-screen immersive project presentation */}
      <ProductPresentationOverlay
        product={inspectedProduct}
        sourceRect={sourceRect}
        products={products}
        currentIndex={inspectedIndex}
        onClose={closeProjectPresentation}
        onNavigate={navigateProjectPresentation}
      />
    </div>
  );
}
