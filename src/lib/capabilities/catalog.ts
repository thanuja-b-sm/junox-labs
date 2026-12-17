import type { CollectionEntry } from 'astro:content';

export interface CapabilityPillarRecord {
  id: string;
  order: number;
  indexCode: string;
  pillar: string;
  shortLabel: string;
  summary: string;
  domains: string[];
  technologies: string[];
  accent: string;
  fieldMode: 0 | 1 | 2;
  bridgeNote: string;
}

interface PillarPresentationSpec {
  id: string;
  shortLabel: string;
  accent: string;
  fieldMode: 0 | 1 | 2;
  bridgeNote: string;
}

const PILLAR_SPECS: Record<number, PillarPresentationSpec> = {
  1: {
    id: 'systems-applications',
    shortLabel: 'Systems',
    accent: '#38bdf8',
    fieldMode: 0,
    bridgeNote:
      'Provides the production software backbone—hosting applied AI runtimes and stabilizing experimental prototypes into dependable web, desktop, and distributed applications.',
  },
  2: {
    id: 'intelligence-data',
    shortLabel: 'Intelligence',
    accent: '#2dd4bf',
    fieldMode: 1,
    bridgeNote:
      'Embeds analytical engines and machine intelligence directly inside engineering systems while turning experimental compute research into practical decision pipelines.',
  },
  3: {
    id: 'experimental-rd',
    shortLabel: 'R&D',
    accent: '#818cf8',
    fieldMode: 2,
    bridgeNote:
      'Explores emerging interfaces, GPU computation, and novel interaction models that feed directly back into Junox Labs applications and intelligent tools.',
  },
};

const DEFAULT_SPEC: PillarPresentationSpec = {
  id: 'capability-domain',
  shortLabel: 'Domain',
  accent: '#5294ff',
  fieldMode: 0,
  bridgeNote:
    'Operates as an integrated technical discipline within Junox Labs across engineering, intelligence, and research.',
};

/**
 * Serializes Astro Content Collection capability entries into JSON-safe records
 * for interactive exploration and static <noscript> fallbacks without duplicating content.
 */
export function serializeCapabilities(
  entries: readonly CollectionEntry<'capabilities'>[]
): CapabilityPillarRecord[] {
  return [...entries]
    .sort((a, b) => a.data.order - b.data.order)
    .map((entry) => {
      const spec = PILLAR_SPECS[entry.data.order] ?? DEFAULT_SPEC;
      return {
        id: spec.id,
        order: entry.data.order,
        indexCode: entry.data.order.toString().padStart(2, '0'),
        pillar: entry.data.pillar,
        shortLabel: spec.shortLabel,
        summary: entry.data.summary,
        domains: [...entry.data.domains],
        technologies: [...entry.data.technologies],
        accent: spec.accent,
        fieldMode: spec.fieldMode,
        bridgeNote: spec.bridgeNote,
      };
    });
}
