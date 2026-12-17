import { type CapabilityPillarRecord } from '@/lib/capabilities/catalog';

interface CapabilitiesTopologyCanvasProps {
  pillars: CapabilityPillarRecord[];
  activeIndex: number;
  onSelectIndex: (index: number) => void;
}

interface NodeCoordinate {
  x: number;
  y: number;
  labelAnchor: 'start' | 'middle' | 'end';
  labelDx: number;
  labelDy: number;
  domPosClass: string;
}

const NODE_COORDS: readonly NodeCoordinate[] = [
  {
    x: 136,
    y: 94,
    labelAnchor: 'start',
    labelDx: -16,
    labelDy: -34,
    domPosClass: 'left-[4%] top-[8%] sm:left-[6%] sm:top-[10%]',
  },
  {
    x: 544,
    y: 94,
    labelAnchor: 'end',
    labelDx: 16,
    labelDy: -34,
    domPosClass: 'right-[4%] top-[8%] sm:right-[6%] sm:top-[10%] text-right',
  },
  {
    x: 340,
    y: 264,
    labelAnchor: 'middle',
    labelDx: 0,
    labelDy: 42,
    domPosClass: 'left-1/2 bottom-[5%] -translate-x-1/2 text-center',
  },
];

const CORE_COORD = { x: 340, y: 158 };

export function CapabilitiesTopologyCanvas({
  pillars,
  activeIndex,
  onSelectIndex,
}: CapabilitiesTopologyCanvasProps) {
  const activePillar = pillars[activeIndex] ?? pillars[0];
  const activeAccent = activePillar?.accent ?? '#38bdf8';

  return (
    <div className="cap-stage-window relative overflow-hidden rounded-2xl border border-white/[0.09] bg-[#060912]">
      <div className="relative z-20 flex items-center justify-between border-b border-white/[0.07] bg-[#060912]/80 px-4 py-2.5 backdrop-blur-sm sm:px-5">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full transition-colors duration-300"
            style={{ backgroundColor: activeAccent }}
          />
          <span className="font-mono text-[11px] uppercase tracking-[0.15em] text-[var(--color-ink-secondary)]">
            Connected Systems Topology
          </span>
        </div>
        <span className="font-mono text-[11px] text-[var(--color-ink-muted)]">
          ACTIVE // {activePillar?.indexCode ?? '01'}
        </span>
      </div>

      {/* Viewport window synchronized with persistent WebGL CapabilitiesTopologyScene */}
      <div
        data-capabilities-stage-slot
        className="relative aspect-[16/9] w-full sm:aspect-[2/1]"
      >
        {/* Subtle technical hairline reticle corners + center core caption over WebGL */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-3 z-10">
          <span className="absolute top-0 left-0 h-2.5 w-2.5 border-t border-l border-white/18" />
          <span className="absolute top-0 right-0 h-2.5 w-2.5 border-t border-r border-white/18" />
          <span className="absolute bottom-0 left-0 h-2.5 w-2.5 border-b border-l border-white/18" />
          <span className="absolute bottom-0 right-0 h-2.5 w-2.5 border-b border-r border-white/18" />
        </div>

        {/* Interactive crisp DOM node callouts aligned with 3D WebGL nodes */}
        <div className="pointer-events-none absolute inset-0 z-20">
          <span className="pointer-events-none absolute left-1/2 top-[31%] -translate-x-1/2 font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--color-ink-muted)] opacity-80">
            Synthesis Core
          </span>

          {pillars.slice(0, 3).map((item, idx) => {
            const coord = NODE_COORDS[idx];
            if (!coord) return null;
            const isSelected = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                tabIndex={-1}
                onClick={() => onSelectIndex(idx)}
                aria-label={`Select ${item.pillar}`}
                className={`pointer-events-auto absolute cursor-pointer rounded-md border px-2.5 py-1 backdrop-blur-md transition-colors ${coord.domPosClass} ${
                  isSelected
                    ? 'border-white/25 bg-[#0a101d]/85 text-white'
                    : 'border-white/10 bg-[#070b14]/70 text-[var(--color-ink-secondary)] hover:border-white/20 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.08em]">
                  <span style={{ color: isSelected ? item.accent : 'var(--color-ink-muted)' }}>
                    {item.indexCode}
                  </span>
                  <span>{item.shortLabel}</span>
                  {isSelected && <span className="text-[9px] text-white/80">· ACTIVE</span>}
                </span>
              </button>
            );
          })}
        </div>

        {/* Accessible 2D SVG Fallback (visible cleanly when WebGL is inactive / reduced-motion) */}
        <div className="cap-fallback-svg relative z-10 h-full w-full">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-all duration-500"
            style={{
              background:
                activeIndex === 0
                  ? `radial-gradient(52% 65% at 22% 28%, color-mix(in srgb, ${activeAccent} 16%, transparent) 0%, transparent 72%)`
                  : activeIndex === 1
                    ? `radial-gradient(52% 65% at 78% 28%, color-mix(in srgb, ${activeAccent} 16%, transparent) 0%, transparent 72%)`
                    : `radial-gradient(55% 65% at 50% 78%, color-mix(in srgb, ${activeAccent} 18%, transparent) 0%, transparent 74%)`,
            }}
          />

          <svg
            viewBox="0 0 680 340"
            className="relative z-10 h-full w-full"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label={`Interactive system diagram connecting Systems & Applications, Intelligence & Data, and Experimental R&D. Currently inspecting ${activePillar?.pillar ?? ''}.`}
          >
            <g stroke="#a6b3c9" strokeOpacity="0.06">
              <path d="M40 94H640M40 158H640M40 264H640" />
              <path d="M136 24V316M340 24V316M544 24V316" />
            </g>

            {NODE_COORDS.map((from, i) => {
              const nextIdx = (i + 1) % NODE_COORDS.length;
              const to = NODE_COORDS[nextIdx];
              const isConnectedToActive = i === activeIndex || nextIdx === activeIndex;
              return (
                <line
                  key={`edge-${i}`}
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  stroke={isConnectedToActive ? activeAccent : '#a6b3c9'}
                  strokeOpacity={isConnectedToActive ? 0.55 : 0.14}
                  strokeWidth={isConnectedToActive ? 1.6 : 1}
                  strokeDasharray={isConnectedToActive ? undefined : '4 5'}
                />
              );
            })}

            {NODE_COORDS.map((coord, i) => {
              const isSelected = i === activeIndex;
              return (
                <line
                  key={`core-spoke-${i}`}
                  x1={coord.x}
                  y1={coord.y}
                  x2={CORE_COORD.x}
                  y2={CORE_COORD.y}
                  stroke={isSelected ? activeAccent : '#a6b3c9'}
                  strokeOpacity={isSelected ? 0.85 : 0.18}
                  strokeWidth={isSelected ? 2 : 1}
                />
              );
            })}

            <circle
              cx={CORE_COORD.x}
              cy={CORE_COORD.y}
              r="22"
              fill="#090f1d"
              stroke={activeAccent}
              strokeOpacity="0.5"
              strokeWidth="1.2"
            />
            <circle cx={CORE_COORD.x} cy={CORE_COORD.y} r="4.5" fill={activeAccent} />

            {pillars.slice(0, 3).map((item, idx) => {
              const coord = NODE_COORDS[idx];
              if (!coord) return null;
              const isSelected = idx === activeIndex;
              return (
                <g key={item.id}>
                  {isSelected && (
                    <circle
                      cx={coord.x}
                      cy={coord.y}
                      r="22"
                      stroke={item.accent}
                      strokeOpacity="0.55"
                      strokeWidth="1.2"
                      strokeDasharray="3 3"
                    />
                  )}
                  <circle
                    cx={coord.x}
                    cy={coord.y}
                    r={isSelected ? 15 : 11}
                    fill={isSelected ? '#0e1729' : '#080d17'}
                    stroke={isSelected ? item.accent : '#64748b'}
                    strokeWidth={isSelected ? 2 : 1.2}
                  />
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    </div>
  );
}
