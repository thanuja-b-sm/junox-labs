import type { CollectionEntry } from 'astro:content';

export type ProductDomain =
  | 'software'
  | 'web'
  | 'desktop'
  | 'ai-ml'
  | 'data-science'
  | 'experimental';

export type ProductStatus = 'production' | 'beta' | 'research' | 'concept';

export interface ProductLinks {
  live?: string;
  github?: string;
  docs?: string;
}

export interface ProductRecord {
  slug: string;
  title: string;
  tagline: string;
  domain: ProductDomain;
  domainLabel: string;
  status: ProductStatus;
  featured: boolean;
  order: number;
  year: string;
  summary: string;
  body: string;
  highlights: string[];
  stack: string[];
  visualSrc: string;
  visualWidth: number;
  visualHeight: number;
  visualAlt: string;
  accent: string;
  isPlaceholder: boolean;
  pageUrl?: string;
  links?: ProductLinks;
}

export interface DomainPresentationMeta {
  shortLabel: string;
  frameLabel: string;
  specimenPrefix: string;
  emptyVisualNote: string;
}

export const DOMAIN_PRESENTATION: Record<ProductDomain, DomainPresentationMeta> = {
  'ai-ml': {
    shortLabel: 'AI & ML',
    frameLabel: 'Inference Topology Frame',
    specimenPrefix: 'SYS // NEURAL',
    emptyVisualNote: 'Conceptual topology schematic — live runtime screenshots pending.',
  },
  desktop: {
    shortLabel: 'Desktop',
    frameLabel: 'Workspace Window Frame',
    specimenPrefix: 'OS // DESKTOP',
    emptyVisualNote: 'Conceptual desktop wireframe — native build captures pending.',
  },
  'data-science': {
    shortLabel: 'Data Science',
    frameLabel: 'Analytical Telemetry Frame',
    specimenPrefix: 'DATA // STREAM',
    emptyVisualNote: 'Conceptual time-series schematic — live notebook captures pending.',
  },
  web: {
    shortLabel: 'Web Apps',
    frameLabel: 'Browser Sync Viewport',
    specimenPrefix: 'WEB // RUNTIME',
    emptyVisualNote: 'Conceptual interface wireframe — live web captures pending.',
  },
  experimental: {
    shortLabel: 'Experimental R&D',
    frameLabel: 'Spatial Compute Reticle',
    specimenPrefix: 'LAB // R&D',
    emptyVisualNote: 'Conceptual geometry study — interactive captures pending.',
  },
  software: {
    shortLabel: 'Software',
    frameLabel: 'Systems Architecture Frame',
    specimenPrefix: 'CORE // SYSTEM',
    emptyVisualNote: 'Conceptual systems diagram — live captures pending.',
  },
};

export const STATUS_DISPLAY: Record<ProductStatus, { label: string; toneClass: string }> = {
  production: {
    label: 'Production',
    toneClass: 'border-emerald-400/25 bg-emerald-400/10 text-emerald-300',
  },
  beta: {
    label: 'Beta',
    toneClass: 'border-sky-400/25 bg-sky-400/10 text-sky-300',
  },
  research: {
    label: 'Research',
    toneClass: 'border-indigo-400/25 bg-indigo-400/10 text-indigo-300',
  },
  concept: {
    label: 'Concept',
    toneClass: 'border-slate-400/25 bg-slate-400/10 text-slate-300',
  },
};

export function isProjectIndexablePage(entry: CollectionEntry<'projects'>): boolean {
  const bodyLength = entry.body?.trim().length ?? 0;
  return !entry.data.isPlaceholder && bodyLength >= 120;
}

/**
 * Serializes Astro Content Collection project entries into plain JSON-safe
 * records so gallery, inspector dialog, and fallback views share one source of truth.
 */
export function serializeProjects(entries: readonly CollectionEntry<'projects'>[]): ProductRecord[] {
  return [...entries]
    .sort((a, b) => a.data.order - b.data.order)
    .map((entry) => ({
      slug: entry.data.slug,
      title: entry.data.title,
      tagline: entry.data.tagline,
      domain: entry.data.domain,
      domainLabel: entry.data.domainLabel,
      status: entry.data.status,
      featured: entry.data.featured,
      order: entry.data.order,
      year: entry.data.year,
      summary: entry.data.summary,
      body: entry.body?.trim() ?? '',
      highlights: [...entry.data.highlights],
      stack: [...entry.data.stack],
      visualSrc: entry.data.visual.src,
      visualWidth: entry.data.visual.width,
      visualHeight: entry.data.visual.height,
      visualAlt: entry.data.visualAlt,
      accent: entry.data.accent,
      isPlaceholder: entry.data.isPlaceholder,
      pageUrl: isProjectIndexablePage(entry) ? `/work/${entry.data.slug}/` : undefined,
      links: entry.data.links ? { ...entry.data.links } : undefined,
    }));
}

export function formatProductIndex(order: number): string {
  return order.toString().padStart(2, '0');
}

export function hasPublishedLinks(links?: ProductLinks): boolean {
  if (!links) return false;
  return Boolean(links.live || links.github || links.docs);
}
