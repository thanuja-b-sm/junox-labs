import { formatProductIndex, type ProductRecord } from '@/lib/products/catalog';

interface ProductVisualStageProps {
  product: ProductRecord;
  variant?: 'tile' | 'hero' | 'thumb';
  className?: string;
}

/**
 * Edge-to-edge conceptual product visuals tailored to each product's domain.
 * Designed as genuine technical product environments rather than generic cards,
 * with explicit conceptual representation labeling.
 */
export function ProductVisualStage({
  product,
  variant = 'tile',
  className = '',
}: ProductVisualStageProps) {
  const renderScene = () => {
    switch (product.slug) {
      case 'veridian-inference':
        return <VeridianScene />;
      case 'focusdock':
        return <FocusDockScene />;
      case 'strata-analytics':
        return <StrataHeatmapScene />;
      case 'kinetix-mesh':
        return <KinetixCanvasScene />;
      case 'aether-field':
        return <AetherPanoramaScene />;
      default:
        return (
          <img
            src={product.visualSrc}
            alt={product.visualAlt}
            width={product.visualWidth}
            height={product.visualHeight}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        );
    }
  };

  return (
    <div
      className={`relative h-full w-full overflow-hidden bg-[#060911] select-none ${className}`}
      role="img"
      aria-label={product.visualAlt}
    >
      <div className="h-full w-full">{renderScene()}</div>

      {product.isPlaceholder && variant !== 'thumb' && (
        <span className="pointer-events-none absolute top-3.5 right-3.5 z-20 rounded-md border border-white/12 bg-[#05080f]/80 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--color-ink-secondary)] backdrop-blur-md">
          Conceptual
        </span>
      )}
    </div>
  );
}

interface TriptychPanel {
  label: string;
  title: string;
  caption: string;
  svg: React.ReactNode;
}

/**
 * Multi-panel visual showcase (inspired by Reference B's 3-panel exploration frame)
 * adapting its 3 subsystem views uniquely per product domain.
 */
export function ProductArchitectureTriptych({ product }: { product: ProductRecord }) {
  const panels = getTriptychPanels(product.slug);

  if (!panels) {
    return (
      <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#080c14] p-6">
        <img
          src={product.visualSrc}
          alt={product.visualAlt}
          width={product.visualWidth}
          height={product.visualHeight}
          className="aspect-[16/9] w-full rounded-xl object-cover"
        />
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-white/[0.09] bg-[#080c14] p-4 sm:p-6 lg:p-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] pb-4">
        <div className="flex items-center gap-2.5">
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: product.accent }}
            aria-hidden="true"
          />
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--color-ink-secondary)]">
            System Architecture &amp; Views
          </span>
        </div>
        {product.isPlaceholder && (
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--color-ink-muted)]">
            Conceptual Subsystem Study
          </span>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-3 lg:gap-6">
        {panels.map((panel, idx) => (
          <div
            key={panel.label}
            className="flex flex-col overflow-hidden rounded-xl border border-white/[0.08] bg-[#05080f]"
          >
            <div className="flex items-center justify-between border-b border-white/[0.06] px-3.5 py-2.5">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--color-ink-secondary)]">
                {panel.label}
              </span>
              <span className="font-mono text-[10px] text-[var(--color-ink-muted)]">
                {formatProductIndex(idx + 1)}
              </span>
            </div>

            <div className="aspect-[4/3] w-full overflow-hidden bg-[#05080f]">{panel.svg}</div>

            <div className="space-y-1 border-t border-white/[0.06] px-3.5 py-3">
              <div className="text-xs font-medium text-[var(--color-ink)]">{panel.title}</div>
              <p className="text-[11px] leading-relaxed text-[var(--color-ink-muted)]">
                {panel.caption}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============================================================================
 * GALLERY / HERO COMPOSITIONS (Edge-to-edge full-bleed product environments)
 * ========================================================================== */

function VeridianScene() {
  return (
    <svg
      viewBox="0 0 900 540"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="v-core" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(520 245) scale(410 270)">
          <stop stopColor="#38BDF8" stopOpacity="0.28" />
          <stop offset="55%" stopColor="#1D4ED8" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#050811" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="v-line" x1="110" y1="270" x2="780" y2="270" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.2" />
          <stop offset="48%" stopColor="#7CB0FF" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#818CF8" stopOpacity="0.3" />
        </linearGradient>
      </defs>

      <rect width="900" height="540" fill="#060912" />
      <rect width="900" height="540" fill="url(#v-core)" />

      {/* Subtle architectural perspective lines */}
      <g stroke="#7CB0FF" strokeOpacity="0.08">
        <path d="M0 135H900M0 270H900M0 405H900" />
        <path d="M180 0V540M360 0V540M540 0V540M720 0V540" />
      </g>

      {/* Top micro chrome strip */}
      <text x="32" y="34" fill="#94A3B8" fontFamily="monospace" fontSize="11" letterSpacing="1.6">
        VERIDIAN RUNTIME
      </text>
      <text x="195" y="34" fill="#475569" fontFamily="monospace" fontSize="11">
        ROUTING · QUANTIZATION · OBSERVABILITY
      </text>

      {/* Luminous model routing arcs */}
      <path d="M130 270C260 270 305 140 460 140C620 140 670 250 785 250" stroke="url(#v-line)" strokeWidth="2.4" />
      <path d="M130 270H785" stroke="#38BDF8" strokeWidth="3" />
      <path d="M130 270C260 270 305 390 460 390C620 390 670 290 785 290" stroke="url(#v-line)" strokeWidth="1.8" strokeDasharray="5 5" />

      {/* Central optical quantization lens / node cluster */}
      <circle cx="460" cy="270" r="118" stroke="#38BDF8" strokeOpacity="0.24" />
      <circle cx="460" cy="270" r="78" fill="#0B1324" fillOpacity="0.88" stroke="#38BDF8" strokeOpacity="0.65" strokeWidth="1.6" />
      <circle cx="460" cy="270" r="34" fill="#132544" stroke="#7CB0FF" strokeWidth="2" />

      {/* Edge & Cluster cards */}
      <rect x="76" y="232" width="116" height="76" rx="12" fill="#0B1220" stroke="#38BDF8" strokeOpacity="0.45" />
      <text x="96" y="266" fill="#EDF1F8" fontFamily="sans-serif" fontSize="14" fontWeight="600">Edge NPU</text>
      <text x="96" y="288" fill="#38BDF8" fontFamily="monospace" fontSize="11">INT4 / FP8</text>

      <rect x="698" y="218" width="136" height="104" rx="12" fill="#0B1220" stroke="#818CF8" strokeOpacity="0.45" />
      <text x="718" y="252" fill="#EDF1F8" fontFamily="sans-serif" fontSize="14" fontWeight="600">Cluster Pool</text>
      <rect x="718" y="272" width="96" height="7" rx="3.5" fill="#1E293B" />
      <rect x="718" y="272" width="66" height="7" rx="3.5" fill="#38BDF8" />
      <rect x="718" y="292" width="96" height="7" rx="3.5" fill="#1E293B" />
      <rect x="718" y="292" width="48" height="7" rx="3.5" fill="#818CF8" />
    </svg>
  );
}

function FocusDockScene() {
  return (
    <svg
      viewBox="0 0 560 640"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="fd-glow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(280 280) scale(260 280)">
          <stop stopColor="#5294FF" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#070B13" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="560" height="640" fill="#070A12" />
      <rect width="560" height="640" fill="url(#fd-glow)" />

      {/* Top subtle window canvas */}
      <rect x="34" y="42" width="492" height="390" rx="16" fill="#0D1422" stroke="#5294FF" strokeOpacity="0.38" />
      <path d="M34 78H526" stroke="#A6B3C9" strokeOpacity="0.1" />
      <circle cx="58" cy="60" r="4.5" fill="#5294FF" />
      <circle cx="74" cy="60" r="4.5" fill="#2A364F" />
      <circle cx="90" cy="60" r="4.5" fill="#2A364F" />

      {/* Split panes inside OS window */}
      <rect x="54" y="98" width="154" height="312" rx="10" fill="#0A101C" stroke="#24314A" />
      <rect x="70" y="120" width="90" height="9" rx="4.5" fill="#5294FF" fillOpacity="0.6" />
      <rect x="70" y="144" width="118" height="8" rx="4" fill="#1E293B" />
      <rect x="70" y="164" width="102" height="8" rx="4" fill="#1E293B" />
      <rect x="70" y="184" width="112" height="8" rx="4" fill="#1E293B" />

      <rect x="224" y="98" width="282" height="196" rx="10" fill="#111A2D" stroke="#5294FF" strokeOpacity="0.45" />
      <path d="M248 242C292 222 330 162 378 176C422 188 450 144 482 150" stroke="#38BDF8" strokeWidth="2.4" strokeLinecap="round" />

      <rect x="224" y="310" width="134" height="100" rx="10" fill="#0B111E" stroke="#24314A" />
      <rect x="372" y="310" width="134" height="100" rx="10" fill="#0B111E" stroke="#24314A" />

      {/* Tactile floating command dock overlay */}
      <rect x="54" y="392" width="452" height="96" rx="18" fill="#111A2D" fillOpacity="0.96" stroke="#7CB0FF" strokeOpacity="0.52" strokeWidth="1.5" />
      <rect x="76" y="418" width="44" height="44" rx="10" fill="#1D2C4D" stroke="#7CB0FF" strokeOpacity="0.6" />
      <text x="90" y="446" fill="#FFFFFF" fontFamily="monospace" fontSize="15">⌘</text>
      <rect x="130" y="418" width="44" height="44" rx="10" fill="#233866" stroke="#7CB0FF" />
      <text x="146" y="446" fill="#FFFFFF" fontFamily="monospace" fontSize="15">1</text>
      <rect x="192" y="424" width="288" height="32" rx="8" fill="#0A101C" stroke="#293856" />
      <text x="210" y="444" fill="#94A3B8" fontFamily="sans-serif" fontSize="12">Switch Workspace Snapshot</text>
    </svg>
  );
}

function StrataHeatmapScene() {
  // Deterministic computational density mosaic inspired by the pixel-field visual energy in Reference A
  const cells: Array<{ x: number; y: number; color: string; opacity: number }> = [];
  const palette = ['#082f49', '#0e7490', '#06b6d4', '#2dd4bf', '#38bdf8', '#818cf8'];

  for (let row = 0; row < 16; row++) {
    for (let col = 0; col < 14; col++) {
      const wave =
        Math.sin(col * 0.42 + row * 0.35) +
        Math.cos((col - 7) * 0.48 - (row - 8) * 0.38) +
        (col > 7 && row > 4 && row < 12 ? 0.8 : 0);
      const norm = Math.max(0, Math.min(0.99, (wave + 2) / 4.4));
      const color = palette[Math.floor(norm * palette.length)];
      cells.push({
        x: 34 + col * 34,
        y: 52 + row * 32,
        color,
        opacity: 0.22 + norm * 0.72,
      });
    }
  }

  return (
    <svg
      viewBox="0 0 540 620"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect width="540" height="620" fill="#050A12" />
      {cells.map((cell, i) => (
        <rect
          key={i}
          x={cell.x}
          y={cell.y}
          width="28"
          height="26"
          rx="4"
          fill={cell.color}
          fillOpacity={cell.opacity}
        />
      ))}

      {/* Crisp trajectory line over matrix */}
      <path
        d="M36 420C120 390 190 300 266 318C342 336 392 178 498 190"
        stroke="#FFFFFF"
        strokeOpacity="0.88"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <line x1="364" y1="52" x2="364" y2="540" stroke="#2DD4BF" strokeDasharray="5 5" strokeWidth="1.8" />
    </svg>
  );
}

function KinetixCanvasScene() {
  return (
    <svg
      viewBox="0 0 640 540"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <pattern id="kx-grid" width="22" height="22" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.1" fill="#7CB0FF" fillOpacity="0.22" />
        </pattern>
      </defs>

      <rect width="640" height="540" fill="#070B14" />
      <rect width="640" height="540" fill="url(#kx-grid)" />

      {/* Browser top studio header */}
      <rect x="0" y="0" width="640" height="40" fill="#0B111E" fillOpacity="0.92" />
      <path d="M0 40H640" stroke="#A6B3C9" strokeOpacity="0.1" />
      <text x="26" y="24" fill="#94A3B8" fontFamily="monospace" fontSize="11">
        KINETIX // CRDT WORKSPACE
      </text>

      {/* Connected spatial artboards */}
      <path d="M210 218C276 218 286 154 360 154" stroke="#7CB0FF" strokeWidth="2.2" />
      <path d="M210 250C284 250 284 352 368 352" stroke="#38BDF8" strokeDasharray="5 5" strokeWidth="2" />

      <rect x="52" y="160" width="158" height="148" rx="14" fill="#0E1729" stroke="#38BDF8" strokeOpacity="0.55" />
      <text x="72" y="196" fill="#EDF1F8" fontFamily="sans-serif" fontSize="14" fontWeight="600">State Layer</text>
      <rect x="72" y="216" width="116" height="9" rx="4.5" fill="#233454" />
      <rect x="72" y="236" width="94" height="9" rx="4.5" fill="#233454" />

      <rect x="360" y="96" width="224" height="126" rx="14" fill="#121E36" stroke="#7CB0FF" strokeWidth="1.6" />
      <text x="382" y="132" fill="#FFFFFF" fontFamily="sans-serif" fontSize="14" fontWeight="600">WASM Delta Graph</text>
      <path d="M382 184L420 156L456 174L514 140L556 156" stroke="#2DD4BF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />

      <rect x="368" y="294" width="206" height="114" rx="14" fill="#0D1526" stroke="#A6B3C9" strokeOpacity="0.22" />
      <text x="390" y="330" fill="#EDF1F8" fontFamily="sans-serif" fontSize="14" fontWeight="600">Offline Replica</text>
      <rect x="390" y="350" width="154" height="28" rx="7" fill="#16223B" />

      {/* Peer cursors */}
      <path d="M294 128L306 158L313 146L326 142L294 128Z" fill="#7CB0FF" />
      <path d="M286 306L298 336L305 324L318 320L286 306Z" fill="#38BDF8" />
    </svg>
  );
}

function AetherPanoramaScene() {
  return (
    <svg
      viewBox="0 0 1120 500"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="ae-glow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(560 245) scale(480 230)">
          <stop stopColor="#818CF8" stopOpacity="0.34" />
          <stop offset="52%" stopColor="#06B6D4" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#050811" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ae-wave" x1="40" y1="250" x2="1080" y2="250" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#06B6D4" stopOpacity="0.15" />
          <stop offset="50%" stopColor="#818CF8" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#C084FC" stopOpacity="0.2" />
        </linearGradient>
      </defs>

      <rect width="1120" height="500" fill="#050811" />
      <rect width="1120" height="500" fill="url(#ae-glow)" />

      {/* Optical wave ribbons */}
      <g stroke="url(#ae-wave)">
        <path d="M0 310C210 110 380 410 560 250C740 90 910 370 1120 185" strokeWidth="2.6" />
        <path d="M0 280C210 142 380 374 560 250C740 126 910 338 1120 214" strokeOpacity="0.72" strokeWidth="1.8" />
        <path d="M0 250C210 176 380 336 560 250C740 164 910 302 1120 244" strokeOpacity="0.46" strokeWidth="1.3" />
        <path d="M0 220C210 210 380 296 560 250C740 204 910 268 1120 274" strokeOpacity="0.3" strokeWidth="1.1" />
      </g>

      {/* Precision compute sphere reticle */}
      <circle cx="560" cy="250" r="142" stroke="#818CF8" strokeOpacity="0.32" strokeDasharray="4 8" />
      <circle cx="560" cy="250" r="88" stroke="#38BDF8" strokeOpacity="0.5" />
      <circle cx="560" cy="250" r="9" fill="#EDF1F8" />
      <path d="M560 66V138M560 362V434M376 250H448M672 250H744" stroke="#A6B3C9" strokeOpacity="0.28" />
    </svg>
  );
}

/* ============================================================================
 * REFERENCE B — MULTI-PANEL EXPLORATION TRIPTYCHS PER DOMAIN
 * ========================================================================== */

function getTriptychPanels(slug: string): TriptychPanel[] | null {
  switch (slug) {
    case 'veridian-inference':
      return [
        {
          label: 'Dispatch Plane',
          title: 'Latency-Budget Routing',
          caption: 'Evaluates request profile against local NPU/GPU headroom before dispatch.',
          svg: (
            <svg viewBox="0 0 360 270" className="h-full w-full" fill="none" aria-hidden="true">
              <rect width="360" height="270" fill="#05080F" />
              <rect x="28" y="96" width="84" height="78" rx="10" fill="#0D1526" stroke="#38BDF8" strokeOpacity="0.5" />
              <path d="M112 135C160 135 168 78 228 78" stroke="#38BDF8" strokeWidth="2" />
              <path d="M112 135H228" stroke="#7CB0FF" strokeWidth="2.2" />
              <path d="M112 135C160 135 168 192 228 192" stroke="#818CF8" strokeDasharray="4 4" strokeWidth="1.6" />
              <rect x="228" y="52" width="104" height="52" rx="8" fill="#101B30" stroke="#38BDF8" strokeOpacity="0.4" />
              <rect x="228" y="109" width="104" height="52" rx="8" fill="#13223D" stroke="#7CB0FF" />
              <rect x="228" y="166" width="104" height="52" rx="8" fill="#0E1628" stroke="#818CF8" strokeOpacity="0.35" />
            </svg>
          ),
        },
        {
          label: 'Precision Gate',
          title: 'Automated Quantization Fallback',
          caption: 'Steps precision between FP16, FP8, and INT4 to preserve VRAM envelopes.',
          svg: (
            <svg viewBox="0 0 360 270" className="h-full w-full" fill="none" aria-hidden="true">
              <rect width="360" height="270" fill="#05080F" />
              <circle cx="180" cy="135" r="72" stroke="#38BDF8" strokeOpacity="0.32" />
              <circle cx="180" cy="135" r="46" fill="#0F1B30" stroke="#7CB0FF" strokeWidth="1.8" />
              <text x="150" y="140" fill="#EDF1F8" fontFamily="monospace" fontSize="13">FP8 / INT4</text>
            </svg>
          ),
        },
        {
          label: 'Observability',
          title: 'Throughput & Drift Telemetry',
          caption: 'Tracks token flow and drift distribution across edge and cloud pools.',
          svg: (
            <svg viewBox="0 0 360 270" className="h-full w-full" fill="none" aria-hidden="true">
              <rect width="360" height="270" fill="#05080F" />
              <path d="M32 190C88 184 128 118 184 134C240 150 268 78 328 92" stroke="#2DD4BF" strokeWidth="2.4" strokeLinecap="round" />
              <path d="M32 214H328" stroke="#A6B3C9" strokeOpacity="0.16" />
            </svg>
          ),
        },
      ];

    case 'focusdock':
      return [
        {
          label: 'Layout Engine',
          title: 'Snapped Workspace Grids',
          caption: 'Captures active window geometry cleanly across editor and inspector panes.',
          svg: (
            <svg viewBox="0 0 360 270" className="h-full w-full" fill="none" aria-hidden="true">
              <rect width="360" height="270" fill="#05080F" />
              <rect x="34" y="42" width="140" height="186" rx="10" fill="#0E1729" stroke="#5294FF" strokeOpacity="0.55" />
              <rect x="188" y="42" width="138" height="86" rx="10" fill="#111D33" stroke="#5294FF" strokeOpacity="0.35" />
              <rect x="188" y="142" width="138" height="86" rx="10" fill="#0B1220" stroke="#2A364F" />
            </svg>
          ),
        },
        {
          label: 'Chord Layer',
          title: 'Global Keyboard Switching',
          caption: 'Binds snapshot transitions to deterministic global keyboard shortcuts.',
          svg: (
            <svg viewBox="0 0 360 270" className="h-full w-full" fill="none" aria-hidden="true">
              <rect width="360" height="270" fill="#05080F" />
              <rect x="52" y="102" width="70" height="66" rx="12" fill="#13213B" stroke="#7CB0FF" />
              <text x="77" y="142" fill="#FFFFFF" fontFamily="monospace" fontSize="18">⌘</text>
              <rect x="144" y="102" width="70" height="66" rx="12" fill="#13213B" stroke="#7CB0FF" />
              <text x="168" y="142" fill="#FFFFFF" fontFamily="monospace" fontSize="18">⇧</text>
              <rect x="236" y="102" width="70" height="66" rx="12" fill="#1E3566" stroke="#7CB0FF" />
              <text x="264" y="142" fill="#FFFFFF" fontFamily="monospace" fontSize="18">1</text>
            </svg>
          ),
        },
        {
          label: 'Toolchain Bridge',
          title: 'Low-Footprint Native Hooks',
          caption: 'Restores developer context profiles without competing with foreground apps.',
          svg: (
            <svg viewBox="0 0 360 270" className="h-full w-full" fill="none" aria-hidden="true">
              <rect width="360" height="270" fill="#05080F" />
              <rect x="44" y="58" width="272" height="42" rx="9" fill="#0E1729" stroke="#5294FF" strokeOpacity="0.4" />
              <rect x="44" y="114" width="272" height="42" rx="9" fill="#0B111E" stroke="#24314A" />
              <rect x="44" y="170" width="272" height="42" rx="9" fill="#0B111E" stroke="#24314A" />
            </svg>
          ),
        },
      ];

    case 'strata-analytics':
      return [
        {
          label: 'Vector Engine',
          title: 'Arrow + DuckDB Scans',
          caption: 'Processes high-volume columnar event batches across browser and server nodes.',
          svg: (
            <svg viewBox="0 0 360 270" className="h-full w-full" fill="none" aria-hidden="true">
              <rect width="360" height="270" fill="#05080F" />
              <g stroke="#2DD4BF" strokeOpacity="0.22">
                <rect x="34" y="54" width="292" height="36" rx="6" fill="#0B1520" />
                <rect x="34" y="102" width="292" height="36" rx="6" fill="#0E1D2A" />
                <rect x="34" y="150" width="292" height="36" rx="6" fill="#0B1520" />
                <rect x="34" y="198" width="292" height="36" rx="6" fill="#0B1520" />
              </g>
            </svg>
          ),
        },
        {
          label: 'Changepoints',
          title: 'Bayesian Regime Shift Detection',
          caption: 'Highlights structural shifts in streaming series with posterior intervals.',
          svg: (
            <svg viewBox="0 0 360 270" className="h-full w-full" fill="none" aria-hidden="true">
              <rect width="360" height="270" fill="#05080F" />
              <rect x="196" y="34" width="56" height="202" fill="#2DD4BF" fillOpacity="0.1" />
              <line x1="224" y1="34" x2="224" y2="236" stroke="#2DD4BF" strokeDasharray="4 4" />
              <path d="M30 184C96 176 140 132 196 138C244 144 268 74 330 82" stroke="#2DD4BF" strokeWidth="2.4" />
            </svg>
          ),
        },
        {
          label: 'Pipeline Export',
          title: 'Notebook-to-Production Spec',
          caption: 'Packages exploratory analytical transforms into reproducible data pipelines.',
          svg: (
            <svg viewBox="0 0 360 270" className="h-full w-full" fill="none" aria-hidden="true">
              <rect width="360" height="270" fill="#05080F" />
              <rect x="36" y="88" width="84" height="94" rx="10" fill="#0E1728" stroke="#38BDF8" strokeOpacity="0.4" />
              <path d="M120 135H240" stroke="#2DD4BF" strokeWidth="2" strokeDasharray="4 4" />
              <rect x="240" y="88" width="84" height="94" rx="10" fill="#0F2029" stroke="#2DD4BF" strokeOpacity="0.55" />
            </svg>
          ),
        },
      ];

    case 'kinetix-mesh':
      return [
        {
          label: 'State Sync',
          title: 'Conflict-Free Replicated Delta',
          caption: 'Applies local optimistic edits cleanly and merges peer deltas over WebSockets.',
          svg: (
            <svg viewBox="0 0 360 270" className="h-full w-full" fill="none" aria-hidden="true">
              <rect width="360" height="270" fill="#05080F" />
              <path d="M48 92H144C178 92 188 135 224 135H312" stroke="#7CB0FF" strokeWidth="2.2" />
              <path d="M48 178H144C178 178 188 135 224 135" stroke="#38BDF8" strokeWidth="2.2" />
              <circle cx="224" cy="135" r="10" fill="#101E36" stroke="#2DD4BF" strokeWidth="2" />
            </svg>
          ),
        },
        {
          label: 'WASM Diff',
          title: 'Sub-Frame Main Thread Budget',
          caption: 'Offloads heavy structural diff computation to deterministic WebAssembly modules.',
          svg: (
            <svg viewBox="0 0 360 270" className="h-full w-full" fill="none" aria-hidden="true">
              <rect width="360" height="270" fill="#05080F" />
              <rect x="76" y="64" width="208" height="142" rx="14" fill="#0E172A" stroke="#7CB0FF" strokeOpacity="0.5" />
              <rect x="104" y="102" width="152" height="14" rx="7" fill="#23375E" />
              <rect x="104" y="132" width="118" height="14" rx="7" fill="#38BDF8" fillOpacity="0.5" />
              <rect x="104" y="162" width="136" height="14" rx="7" fill="#7CB0FF" fillOpacity="0.5" />
            </svg>
          ),
        },
        {
          label: 'Accessibility Parity',
          title: 'Semantic + Canvas Coupling',
          caption: 'Mirrors canvas graph focus cleanly into standard keyboard navigation trees.',
          svg: (
            <svg viewBox="0 0 360 270" className="h-full w-full" fill="none" aria-hidden="true">
              <rect width="360" height="270" fill="#05080F" />
              <rect x="40" y="62" width="132" height="146" rx="10" fill="#0C1322" stroke="#7CB0FF" strokeOpacity="0.4" />
              <rect x="188" y="62" width="132" height="146" rx="10" fill="#0C1322" stroke="#38BDF8" strokeOpacity="0.4" />
            </svg>
          ),
        },
      ];

    case 'aether-field':
      return [
        {
          label: 'Compute Solver',
          title: 'WebGPU & GLSL Field Kernel',
          caption: 'Updates spatial constraint fields at high refresh rates using compact buffers.',
          svg: (
            <svg viewBox="0 0 360 270" className="h-full w-full" fill="none" aria-hidden="true">
              <rect width="360" height="270" fill="#050811" />
              <path d="M24 166C92 84 152 212 224 135C280 76 312 154 336 112" stroke="#818CF8" strokeWidth="2.4" />
              <path d="M24 142C92 108 152 184 224 135C280 96 312 140 336 128" stroke="#38BDF8" strokeOpacity="0.7" strokeWidth="1.6" />
            </svg>
          ),
        },
        {
          label: 'Shared Math Core',
          title: 'Cross-Target Primitives',
          caption: 'Shares deterministic math kernels across web canvas and native prototypes.',
          svg: (
            <svg viewBox="0 0 360 270" className="h-full w-full" fill="none" aria-hidden="true">
              <rect width="360" height="270" fill="#050811" />
              <circle cx="136" cy="135" r="64" stroke="#38BDF8" strokeOpacity="0.42" />
              <circle cx="224" cy="135" r="64" stroke="#818CF8" strokeOpacity="0.5" />
              <circle cx="180" cy="135" r="8" fill="#EDF1F8" />
            </svg>
          ),
        },
        {
          label: 'Transfer Testbed',
          title: 'Production Interaction Research',
          caption: 'Feeds experimental physics and motion curves directly into production builds.',
          svg: (
            <svg viewBox="0 0 360 270" className="h-full w-full" fill="none" aria-hidden="true">
              <rect width="360" height="270" fill="#050811" />
              <circle cx="180" cy="135" r="78" stroke="#818CF8" strokeOpacity="0.3" strokeDasharray="4 6" />
              <path d="M180 42V228M86 135H274" stroke="#A6B3C9" strokeOpacity="0.24" />
            </svg>
          ),
        },
      ];

    default:
      return null;
  }
}
