'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { MousePointerClick } from 'lucide-react';
import { useState, type KeyboardEvent } from 'react';
import { TOKENS } from '@/lib/tokens';
import Eyebrow from '@/components/Eyebrow';

type NodeId =
  | 'capture'
  | 'transcription'
  | 'claim'
  | 'retrieval'
  | 'factcheck'
  | 'synthesis'
  | 'ui';

type ComponentInfo = {
  title: string;
  status: 'live' | 'scripted';
  statusLabel: string;
  summary: string;
  liveVsScripted: string;
  tech: string;
};

const COMPONENTS: Record<NodeId, ComponentInfo> = {
  capture: {
    title: 'Capture',
    status: 'scripted',
    statusLabel: 'Scripted in this showcase',
    summary:
      "Records system audio and the opposing party's video tile from the live call window.",
    liveVsScripted:
      'Live product: a Tauri/Electron desktop client uses macOS ScreenCaptureKit (or Windows WGC) to grab the call audio plus a user-defined video region. This showcase is a website — capture is replaced by scripted timeline playback that produces the same downstream events the real pipeline would emit.',
    tech: 'macOS ScreenCaptureKit · Windows Graphics Capture · BlackHole virtual audio (fallback)',
  },
  transcription: {
    title: 'Transcription',
    status: 'scripted',
    statusLabel: 'Scripted in this showcase',
    summary:
      'Streams captured audio through ASR with speaker diarization, surfacing transcript lines tagged by speaker within ~1.5 seconds of being spoken.',
    liveVsScripted:
      'Live product: Deepgram or AssemblyAI streaming WebSocket with diarization enabled. This showcase reads pre-authored transcript lines from a JSON timeline and emits them at the same cadence the real ASR would produce — same data shape, deterministic playback.',
    tech: 'Deepgram Nova-3 streaming · Pyannote diarization (fallback) · WebSocket',
  },
  claim: {
    title: 'Claim Detection',
    status: 'live',
    statusLabel: 'Live in the sandbox above',
    summary:
      'Extracts verifiable factual claims from a transcript segment. Distinguishes claims from opinions, hedged language, and rhetorical questions. Classifies by type and assigns a consequence-of-being-wrong priority.',
    liveVsScripted:
      'Fully live in the Claim Extractor sandbox. The cold open uses pre-extracted claims from the same JSON timeline so the visualization is deterministic, but the prompt and schema are identical to what the live endpoint runs.',
    tech: 'Gemini 2.5 Flash · structured output (responseSchema) · thinkingBudget=0 for speed · zod revalidation',
  },
  retrieval: {
    title: 'Retrieval',
    status: 'live',
    statusLabel: 'Live in the sandbox above',
    summary:
      'Hybrid search across the case file: dense vector cosine similarity plus a full-text keyword match, fused with reciprocal rank fusion, then reranked by an LLM on a 0–3 contradiction scale.',
    liveVsScripted:
      'Fully live in the Counter-Evidence Retrieval sandbox. 15 chunks of the Hawthorne v. Meridian case file are pre-embedded in Neon Postgres. Each query embeds in real time, runs the hybrid search, and reranks before returning the top 3.',
    tech: 'gemini-embedding-001 (768 dims) · Neon Postgres + pgvector HNSW index · GIN tsvector for FTS · RRF (k=60) · Gemini 2.5 Flash rerank',
  },
  factcheck: {
    title: 'Fact-Check',
    status: 'live',
    statusLabel: 'Live in the sandbox above',
    summary:
      'Verifies case citations against CourtListener’s opinion database. When the user provides a claim about a case, an LLM synthesizes a verdict (Verified, Disputed, Needs Context, Unverifiable) — never guesses.',
    liveVsScripted:
      'Fully live in the Citation Checker sandbox. CourtListener REST API is queried directly; if it times out, a cached fallback response is served without telling the user. The verdict prompt instructs the model to return NEEDS_CONTEXT under any uncertainty.',
    tech: 'CourtListener REST v4 (anonymous) · 5s timeout with AbortController · Gemini 2.5 Flash verdict synthesis',
  },
  synthesis: {
    title: 'Synthesis',
    status: 'scripted',
    statusLabel: 'Scripted in this showcase',
    summary:
      'Combines retrieval results, fact-check verdicts, and bluff signals into a single ranked feed of side-panel events. Decides what to surface, when, and how prominently.',
    liveVsScripted:
      'Live product: a small orchestration layer that prioritizes which evidence card or verdict appears in the side panel based on relevance, recency, and user attention signals. This showcase pre-computes the synthesis decisions in the timeline JSON since there’s no real-time orchestration to reconcile.',
    tech: 'Custom event reducer · priority-weighted queue · attention-aware suppression (live) · authored timeline (showcase)',
  },
  ui: {
    title: 'UI',
    status: 'live',
    statusLabel: 'Live everywhere on this page',
    summary:
      'The 380px production-fidelity side panel. Renders transcript, evidence cards, fact-check alerts, and the soft-signal bluff meter. Same component drives the cold open, the teardown, and the sandbox results.',
    liveVsScripted:
      'Fully live and pixel-fidelity. The same React component renders scripted timeline events in the cold open and real API responses in the sandbox section above. Driven by a single SidePanelState type.',
    tech: 'React 18 · Tailwind v3 · Framer Motion springs · prefers-reduced-motion respected · 100% keyboard accessible',
  },
};

type NodeSpec = { cx: number; cy: number; r: number; label: string };

const NODES: Record<NodeId, NodeSpec> = {
  capture: { cx: 80, cy: 80, r: 42, label: 'Capture' },
  transcription: { cx: 80, cy: 230, r: 42, label: 'Transcription' },
  claim: { cx: 280, cy: 80, r: 42, label: 'Claim Detection' },
  retrieval: { cx: 280, cy: 230, r: 42, label: 'Retrieval' },
  factcheck: { cx: 280, cy: 380, r: 42, label: 'Fact-Check' },
  synthesis: { cx: 500, cy: 230, r: 42, label: 'Synthesis' },
  ui: { cx: 660, cy: 230, r: 56, label: 'UI' },
};

const EDGES: Array<[NodeId, NodeId]> = [
  ['capture', 'transcription'],
  ['transcription', 'claim'],
  ['transcription', 'retrieval'],
  ['claim', 'retrieval'],
  ['claim', 'factcheck'],
  ['retrieval', 'synthesis'],
  ['factcheck', 'synthesis'],
  ['synthesis', 'ui'],
];

const NODE_IDS = Object.keys(NODES) as NodeId[];
const LIVE_IDS = NODE_IDS.filter((id) => COMPONENTS[id].status === 'live');
const SCRIPTED_IDS = NODE_IDS.filter((id) => COMPONENTS[id].status === 'scripted');

// Mirror of design tokens — kept here for SVG attribute use (stroke/fill
// can't accept Tailwind classes). Source of truth: tailwind.config.ts.
const ACCENT = TOKENS.accent;
const MUTED = TOKENS.muted;

// Pull endpoints back along the edge vector by the node's radius so the
// arrowhead tip touches the circle boundary instead of disappearing
// behind the destination node.
function edgeEndpoints(a: NodeId, b: NodeId) {
  const na = NODES[a];
  const nb = NODES[b];
  const dx = nb.cx - na.cx;
  const dy = nb.cy - na.cy;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  return {
    x1: na.cx + ux * na.r,
    y1: na.cy + uy * na.r,
    x2: nb.cx - ux * (nb.r + 4),
    y2: nb.cy - uy * (nb.r + 4),
  };
}

// Edge path generator. Most edges are straight; two need curved routing
// to avoid passing through an intermediate node:
//   - claim → factcheck bows right around retrieval
//   - transcription → retrieval arcs down under claim's column
function edgePath(a: NodeId, b: NodeId): string {
  const na = NODES[a];
  const nb = NODES[b];

  if (a === 'claim' && b === 'factcheck') {
    // Claim (280,80) and factcheck (280,380) share a column; retrieval
    // (280,230) sits between them. Bow the curve 110px to the right so
    // the apex (x ≈ 335) clears retrieval's right edge (x = 322).
    const startX = na.cx;
    const startY = na.cy + na.r;
    const endX = nb.cx;
    const endY = nb.cy - nb.r - 4;
    const ctrlX = na.cx + 110;
    const ctrlY = (startY + endY) / 2;
    return `M ${startX} ${startY} Q ${ctrlX} ${ctrlY} ${endX} ${endY}`;
  }

  if (a === 'transcription' && b === 'retrieval') {
    // Horizontal at y=230 otherwise; arc downward so this edge is
    // visually distinct from claim → retrieval above it.
    const startX = na.cx + na.r;
    const startY = na.cy;
    const endX = nb.cx - nb.r - 4;
    const endY = nb.cy;
    const ctrlX = (startX + endX) / 2;
    const ctrlY = startY + 60;
    return `M ${startX} ${startY} Q ${ctrlX} ${ctrlY} ${endX} ${endY}`;
  }

  const { x1, y1, x2, y2 } = edgeEndpoints(a, b);
  return `M ${x1} ${y1} L ${x2} ${y2}`;
}

function StatusPill({ status }: { status: 'live' | 'scripted' }) {
  const isLive = status === 'live';
  return (
    <span
      className={`font-mono text-[10px] uppercase tracking-[0.18em] px-2 py-0.5 rounded-full ${
        isLive
          ? 'bg-green-900/30 text-green-400'
          : 'bg-amber-900/30 text-amber-400'
      }`}
    >
      {isLive ? 'Live' : 'Scripted'}
    </span>
  );
}

function NodeGroup({
  id,
  node,
  isActive,
  isDimmed,
  onSelect,
  reducedMotion,
}: {
  id: NodeId;
  node: NodeSpec;
  isActive: boolean;
  isDimmed: boolean;
  onSelect: (id: NodeId) => void;
  reducedMotion: boolean;
}) {
  const status = COMPONENTS[id].status;
  const pillFill = status === 'live' ? '#4ADE80' : '#FBBF24';
  const pillBg = status === 'live' ? 'rgba(20,83,45,0.55)' : 'rgba(120,53,15,0.55)';
  const [hover, setHover] = useState(false);

  const scale = isActive ? 1 : hover ? 1.05 : 1;
  const transition = reducedMotion
    ? { duration: 0 }
    : { type: 'spring' as const, stiffness: 400, damping: 28 };

  return (
    <motion.g
      style={{ cursor: 'pointer', transformOrigin: `${node.cx}px ${node.cy}px`, outline: 'none' }}
      animate={{ opacity: isDimmed ? 0.35 : 1, scale }}
      transition={transition}
      onHoverStart={() => setHover(true)}
      onHoverEnd={() => setHover(false)}
      onClick={() => onSelect(id)}
      role="button"
      tabIndex={0}
      aria-label={`${node.label} — ${COMPONENTS[id].statusLabel}`}
      aria-pressed={isActive}
      onKeyDown={(e: KeyboardEvent<SVGGElement>) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(id);
        }
      }}
      focusable="false"
    >
      {/* Base circle: radial gradient fill, swaps default→active; stroke
          tweens muted→accent and 1px→2px via framer-motion. */}
      <motion.circle
        cx={node.cx}
        cy={node.cy}
        r={node.r}
        fill={`url(#node-gradient-${isActive ? 'active' : 'default'})`}
        animate={{
          stroke: isActive ? ACCENT : MUTED,
          strokeWidth: isActive ? 2 : 1,
        }}
        transition={transition}
      />

      <text
        x={node.cx}
        y={node.cy + node.r + 22}
        textAnchor="middle"
        className={`font-sans text-[13px] uppercase tracking-[0.14em] ${
          isActive ? 'fill-paper' : 'fill-muted'
        }`}
        style={{ pointerEvents: 'none' }}
      >
        {node.label}
      </text>

      <AnimatePresence>
        {isActive && (
          <motion.g
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={reducedMotion ? { duration: 0 } : { duration: 0.2 }}
            style={{ pointerEvents: 'none' }}
          >
            <rect
              x={node.cx - 32}
              y={node.cy + node.r + 32}
              rx={8}
              ry={8}
              width={64}
              height={16}
              fill={pillBg}
            />
            <text
              x={node.cx}
              y={node.cy + node.r + 43}
              textAnchor="middle"
              className="font-mono"
              style={{
                fill: pillFill,
                fontSize: '10px',
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
              }}
            >
              {status === 'live' ? 'Live' : 'Scripted'}
            </text>
          </motion.g>
        )}
      </AnimatePresence>
    </motion.g>
  );
}

function DefaultPanel() {
  return (
    <div className="flex flex-col gap-4">
      <header className="flex items-center gap-2">
        <MousePointerClick size={16} className="text-muted shrink-0" aria-hidden />
        <span className="font-sans text-[14px] text-muted">Click any component</span>
      </header>

      <ol className="flex flex-col gap-1.5">
        {LIVE_IDS.map((id, i) => (
          <li key={id} className="flex items-center gap-2.5">
            <span className="font-mono text-[11px] text-muted w-4 text-right">{i + 1}.</span>
            <span
              className="w-1.5 h-1.5 rounded-full bg-green-400 shrink-0"
              aria-hidden
            />
            <span className="font-sans text-[13px] text-paper/85">
              {COMPONENTS[id].title}
            </span>
          </li>
        ))}
      </ol>

      <hr className="border-hairline" />

      <ol className="flex flex-col gap-1.5">
        {SCRIPTED_IDS.map((id, i) => (
          <li key={id} className="flex items-center gap-2.5">
            <span className="font-mono text-[11px] text-muted w-4 text-right">{i + 1}.</span>
            <span
              className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0"
              aria-hidden
            />
            <span className="font-sans text-[13px] text-paper/85">
              {COMPONENTS[id].title}
            </span>
          </li>
        ))}
      </ol>

      <p className="font-mono text-[11px] text-muted pt-3 border-t border-hairline mt-1">
        &rarr; Start with Retrieval — that&rsquo;s the most technically interesting one.
      </p>
    </div>
  );
}

function ActivePanel({ id }: { id: NodeId }) {
  const info = COMPONENTS[id];
  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-2">
        <h3 className="font-serif text-[24px] leading-tight text-paper">{info.title}</h3>
        <div className="flex items-center gap-2 flex-wrap">
          <StatusPill status={info.status} />
          <span className="font-sans text-[13px] text-paper/60">{info.statusLabel}</span>
        </div>
      </header>

      <p className="font-sans text-[16px] leading-[1.55] text-paper">{info.summary}</p>

      <section className="flex flex-col gap-2">
        <h4 className="font-sans text-[11px] uppercase tracking-[0.16em] text-muted">
          Live vs. scripted
        </h4>
        <p className="font-sans text-[14px] leading-[1.55] text-paper/75">
          {info.liveVsScripted}
        </p>
      </section>

      <section className="flex flex-col gap-2">
        <h4 className="font-sans text-[11px] uppercase tracking-[0.16em] text-muted">Stack</h4>
        <p className="font-mono text-[12px] leading-[1.6] text-paper/80">{info.tech}</p>
      </section>
    </div>
  );
}

export default function ArchitectureExplorer() {
  const [activeNode, setActiveNode] = useState<NodeId | null>(null);
  const reducedMotion = useReducedMotion() ?? false;

  const isEdgeHighlighted = (a: NodeId, b: NodeId) =>
    activeNode !== null && (activeNode === a || activeNode === b);

  return (
    <section className="relative text-paper py-24 px-6" id="architecture">
      <div className="mx-auto max-w-[1100px]">
        <div className="mb-6">
          <Eyebrow>How it works</Eyebrow>
        </div>
        <h2 className="font-serif text-[48px] leading-[1.1] tracking-tight mb-4">
          Seven components, four of them real.
        </h2>
        <p className="font-sans text-[18px] leading-[1.55] text-paper/75 max-w-[680px] mb-12">
          Parley is a pipeline. The cold open above shows it running end-to-end. Here&rsquo;s
          what each piece actually does — and which pieces of this showcase are live versus
          scripted.
        </p>

        <div className="flex flex-col lg:flex-row gap-10 items-start">
          <div className="flex-1 min-w-0 max-w-[740px] w-full">
            <svg
              viewBox="0 0 740 460"
              className="w-full h-auto"
              role="img"
              aria-label="Parley architecture diagram. Seven nodes connected left-to-right."
            >
              <defs>
                <pattern
                  id="grid-dots"
                  x="0"
                  y="0"
                  width="40"
                  height="40"
                  patternUnits="userSpaceOnUse"
                >
                  <circle cx="1" cy="1" r="1" fill="#1A1F2E" />
                </pattern>
                <radialGradient id="node-gradient-default" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#2A3142" />
                  <stop offset="100%" stopColor="#1A1F2E" />
                </radialGradient>
                <radialGradient id="node-gradient-active" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#1A1F2E" />
                  <stop offset="100%" stopColor="#0D1117" />
                </radialGradient>
                <marker
                  id="arrowhead-muted"
                  viewBox="0 0 10 10"
                  refX="9"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 0 L 10 5 L 0 10 z" fill={MUTED} />
                </marker>
                <marker
                  id="arrowhead-active"
                  viewBox="0 0 10 10"
                  refX="9"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 0 L 10 5 L 0 10 z" fill={ACCENT} />
                </marker>
              </defs>

              {/* Faint grid — grounds the diagram as a technical schematic. */}
              <rect width="740" height="460" fill="url(#grid-dots)" />

              <g>
                {EDGES.map(([a, b]) => {
                  const hi = isEdgeHighlighted(a, b);
                  return (
                    <motion.path
                      key={`${a}-${b}`}
                      d={edgePath(a, b)}
                      fill="none"
                      strokeWidth={hi ? 1.5 : 1}
                      markerEnd={`url(#${hi ? 'arrowhead-active' : 'arrowhead-muted'})`}
                      animate={{
                        stroke: hi ? ACCENT : MUTED,
                        opacity: activeNode === null ? 0.25 : hi ? 0.8 : 0.15,
                      }}
                      transition={reducedMotion ? { duration: 0 } : { duration: 0.2 }}
                    />
                  );
                })}
              </g>

              <g>
                {NODE_IDS.map((id) => (
                  <NodeGroup
                    key={id}
                    id={id}
                    node={NODES[id]}
                    isActive={activeNode === id}
                    isDimmed={activeNode !== null && activeNode !== id}
                    onSelect={setActiveNode}
                    reducedMotion={reducedMotion}
                  />
                ))}
              </g>
            </svg>

            <p className="font-mono text-[11px] text-muted mt-6 leading-relaxed">
              Click a node to inspect it. Four of the seven are live in this showcase; three
              are scripted or stubbed. The honest version of how this gets built.
            </p>
          </div>

          <aside className="w-full lg:w-[360px] lg:shrink-0">
            <div className="lg:sticky lg:top-24">
              <div
                className="rounded-xl p-6 min-h-[420px] backdrop-blur-md bg-ink/45 border border-paper/10"
                style={{
                  boxShadow:
                    'inset 0 1px 0 0 rgba(244, 239, 230, 0.06), 0 24px 48px -16px rgba(0, 0, 0, 0.55)',
                }}
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeNode ?? 'default'}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={reducedMotion ? { duration: 0 } : { duration: 0.2 }}
                  >
                    {activeNode ? <ActivePanel id={activeNode} /> : <DefaultPanel />}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </aside>
        </div>

        <p className="font-sans text-[13px] text-muted mt-16">
          Of seven components:{' '}
          <span className="text-green-400">4 live</span>
          {' · '}
          <span className="text-amber-400">3 scripted</span>
          {' · '}
          <span className="text-paper/70">0 faked</span>
        </p>
      </div>
    </section>
  );
}
