import { type KeyboardEvent, useCallback, useEffect, useRef, useState } from 'react';
import { gsap, prefersReducedMotion } from '@/lib/animation/gsap-setup';
import { refreshScrollTriggers, syncStageSlots } from '@/lib/animation/scroll-engine';
import { type CapabilityPillarRecord } from '@/lib/capabilities/catalog';
import { stageBridge } from '@/lib/graphics/stage-bridge';
import { CapabilitiesTopologyCanvas } from './CapabilitiesTopologyCanvas';

interface CapabilitiesExplorerIslandProps {
  capabilities: CapabilityPillarRecord[];
}

export function CapabilitiesExplorerIsland({ capabilities }: CapabilitiesExplorerIslandProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const panelRef = useRef<HTMLDivElement>(null);
  const hasMountedRef = useRef(false);

  const activePillar = capabilities[activeIndex] ?? capabilities[0] ?? null;

  const selectCapability = useCallback(
    (nextIndex: number) => {
      if (nextIndex < 0 || nextIndex >= capabilities.length) return;
      setActiveIndex(nextIndex);
      const next = capabilities[nextIndex];
      if (next) {
        stageBridge.setCapabilityDomain(next.fieldMode, next.accent);
      }
    },
    [capabilities]
  );

  // Sync WebGL stage & run subtle content reveal when active discipline changes
  useEffect(() => {
    if (!activePillar) return;
    stageBridge.setCapabilityDomain(activePillar.fieldMode, activePillar.accent);

    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      syncStageSlots();
      refreshScrollTriggers(80);
      return;
    }

    refreshScrollTriggers(60);

    if (!panelRef.current || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        panelRef.current,
        { opacity: 0.35, y: 10 },
        {
          opacity: 1,
          y: 0,
          duration: 0.36,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        }
      );
    }, panelRef);

    return () => ctx.revert();
  }, [activePillar]);

  useEffect(() => {
    return () => {
      stageBridge.setCapabilitiesFocus(false);
    };
  }, []);

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (capabilities.length <= 1) return;
    let nextIdx: number | null = null;

    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      nextIdx = (idx + 1) % capabilities.length;
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      nextIdx = (idx - 1 + capabilities.length) % capabilities.length;
    } else if (event.key === 'Home') {
      nextIdx = 0;
    } else if (event.key === 'End') {
      nextIdx = capabilities.length - 1;
    }

    if (nextIdx !== null) {
      event.preventDefault();
      selectCapability(nextIdx);
      tabRefs.current[nextIdx]?.focus();
    }
  };

  if (!activePillar) return null;

  return (
    <div
      className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-10"
      onMouseEnter={() => stageBridge.setCapabilitiesFocus(true)}
      onMouseLeave={() => stageBridge.setCapabilitiesFocus(false)}
      onFocus={() => stageBridge.setCapabilitiesFocus(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          stageBridge.setCapabilitiesFocus(false);
        }
      }}
    >
      {/* Discipline Selector — Horizontal compact strip on < lg, Architectural Ledger Rail on lg */}
      <div className="lg:col-span-5">
        <div
          role="tablist"
          aria-label="Junox Labs technical capabilities"
          className="grid grid-cols-3 gap-2 border-b border-white/[0.08] pb-4 lg:flex lg:flex-col lg:gap-0 lg:divide-y lg:divide-white/[0.08] lg:border-t lg:border-b lg:pb-0"
        >
          {capabilities.map((item, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                id={`cap-tab-${item.id}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls={`cap-panel-${item.id}`}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => selectCapability(idx)}
                onKeyDown={(event) => handleTabKeyDown(event, idx)}
                className={`group relative cursor-pointer rounded-lg border px-3 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent-bright)] lg:rounded-none lg:border-0 lg:px-4 lg:py-6 ${
                  isSelected
                    ? 'border-white/[0.2] bg-white/[0.05] lg:bg-white/[0.035]'
                    : 'border-white/[0.07] bg-transparent hover:bg-white/[0.02]'
                }`}
              >
                {/* Structural active rail on desktop (paired with non-color label below) */}
                <span
                  aria-hidden="true"
                  className="hidden lg:absolute lg:top-0 lg:bottom-0 lg:left-0 lg:block lg:w-0.5 lg:transition-opacity lg:duration-300"
                  style={{
                    backgroundColor: item.accent,
                    opacity: isSelected ? 1 : 0,
                  }}
                />

                {/* Mobile & Tablet compact button interior */}
                <div className="flex flex-col gap-1 lg:hidden">
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-mono text-[11px] text-[var(--color-ink-muted)]">
                      {item.indexCode}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`font-mono text-[10px] ${
                        isSelected ? 'text-white opacity-100' : 'opacity-0'
                      }`}
                    >
                      ●
                    </span>
                  </div>
                  <span
                    className={`font-display text-xs font-semibold sm:text-sm ${
                      isSelected ? 'text-white' : 'text-[var(--color-ink-secondary)]'
                    }`}
                  >
                    {item.shortLabel}
                  </span>
                </div>

                {/* Desktop editorial row interior */}
                <div className="hidden lg:block lg:space-y-2.5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="font-mono text-xs"
                        style={{ color: isSelected ? item.accent : 'var(--color-ink-muted)' }}
                      >
                        {item.indexCode}
                      </span>
                      <span className="h-3 w-px bg-white/[0.1]" aria-hidden="true" />
                      <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--color-ink-muted)]">
                        {isSelected ? 'Selected' : 'Inspect'}
                      </span>
                    </div>

                    <span
                      aria-hidden="true"
                      className={`font-mono text-sm transition-transform duration-300 ${
                        isSelected
                          ? 'translate-x-0 text-white'
                          : '-translate-x-1 text-[var(--color-ink-muted)] opacity-0 group-hover:translate-x-0 group-hover:opacity-70'
                      }`}
                    >
                      →
                    </span>
                  </div>

                  <h3
                    className={`font-display text-xl font-semibold tracking-tight transition-colors ${
                      isSelected
                        ? 'text-white'
                        : 'text-[var(--color-ink-secondary)] group-hover:text-[var(--color-ink)]'
                    }`}
                  >
                    {item.pillar}
                  </h3>

                  <p className="text-sm leading-relaxed text-[var(--color-ink-muted)]">
                    {item.summary}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Desktop summary note anchoring connectivity */}
        <p className="mt-5 hidden text-xs leading-relaxed text-[var(--color-ink-muted)] lg:block">
          Select any capability track above—or inspect its node directly inside the spatial diagram—to
          examine its technical scope and shared runtime layer.
        </p>
      </div>

      {/* Right Stage: Interactive Spatial Topology + Live Capability Dossier */}
      <div className="space-y-6 lg:col-span-7">
        <CapabilitiesTopologyCanvas
          pillars={capabilities}
          activeIndex={activeIndex}
          onSelectIndex={selectCapability}
        />

        <div ref={panelRef}>
          {capabilities.map((pillar, idx) => {
            const isSelected = idx === activeIndex;
            const tabId = `cap-tab-${pillar.id}`;
            const panelId = `cap-panel-${pillar.id}`;

            return (
              <div
                key={pillar.id}
                id={panelId}
                role="tabpanel"
                aria-labelledby={tabId}
                tabIndex={0}
                hidden={!isSelected}
                className="space-y-6 rounded-2xl border border-white/[0.09] bg-[#080c14]/90 p-5 focus-visible:ring-2 focus-visible:ring-[var(--color-accent-bright)] focus-visible:outline-none sm:p-7"
              >
                {/* Active Discipline Header */}
                <div className="space-y-2 border-b border-white/[0.07] pb-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className="font-mono text-xs uppercase tracking-[0.14em]"
                      style={{ color: pillar.accent }}
                    >
                      Discipline {pillar.indexCode}
                    </span>
                    <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--color-ink-muted)]">
                      Junox Systems Architecture
                    </span>
                  </div>

                  <h3 className="font-display text-2xl font-semibold text-white">
                    {pillar.pillar}
                  </h3>

                  <p className="text-sm leading-relaxed text-[var(--color-ink-secondary)] lg:hidden">
                    {pillar.summary}
                  </p>

                  <p className="text-sm leading-relaxed text-[var(--color-ink-muted)]">
                    {pillar.bridgeNote}
                  </p>
                </div>

                {/* Domain Scope List (Structured 2-column ruled layout) */}
                <div className="space-y-3">
                  <h4 className="font-mono text-[11px] uppercase tracking-[0.15em] text-[var(--color-ink-muted)]">
                    Core Engineering Domains
                  </h4>
                  <ul className="grid grid-cols-1 gap-x-6 gap-y-2.5 sm:grid-cols-2">
                    {pillar.domains.map((domain, dIdx) => (
                      <li
                        key={domain}
                        className="flex items-center gap-3 border-b border-white/[0.05] pb-2 text-sm text-[var(--color-ink)]"
                      >
                        <span
                          aria-hidden="true"
                          className="font-mono text-[11px]"
                          style={{ color: pillar.accent }}
                        >
                          {String(dIdx + 1).padStart(2, '0')}
                        </span>
                        <span>{domain}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Technologies */}
                <div className="flex flex-col gap-3 border-t border-white/[0.07] pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--color-ink-muted)]">
                    Stack
                  </span>
                  <ul className="flex flex-wrap gap-2">
                    {pillar.technologies.map((tech) => (
                      <li
                        key={tech}
                        className="rounded-md border border-white/[0.09] bg-[#0b111e] px-2.5 py-1 font-mono text-xs text-[var(--color-ink-secondary)]"
                      >
                        {tech}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
