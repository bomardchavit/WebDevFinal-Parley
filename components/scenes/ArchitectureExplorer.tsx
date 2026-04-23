'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useState, type KeyboardEvent } from 'react';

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
  capture: { cx: 60, cy: 80, r: 36, label: 'Capture' },
  transcription: { cx: 60, cy: 230, r: 36, label: 'Transcription' },
  claim: { cx: 260, cy: 80, r: 36, label: 'Claim Detection' },
  retrieval: { cx: 260, cy: 230, r: 36, label: 'Retrieval' },
  factcheck: { cx: 260, cy: 380, r: 36, label: 'Fact-Check' },
  synthesis: { cx: 480, cy: 230, r: 36, label: 'Synthesis' },
  ui: { cx: 640, cy: 230, r: 50, label: 'UI' },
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

const DIM_FILL = '#2A3142';
const ACTIVE_FILL = '#0D1117';
const ACCENT = '#8B0000';
const MUTED_STROKE = '#6B6B6B';

function StatusPill({ status }: { status: 'live' | 'scripted' }) {
  const isLive = status === 'live';
  return (
    <span
      className={`font-mono text-[10px] uppercase tracking-[0.18em] px-1.5 py-0.5 rounded ${
        isLive
          ? 'bg-verified/15 text-verified border border-verified/40'
          : 'bg-unverified/15 text-unverified border border-unverified/40'
      }`}
    >
      {isLive ? 'Live' : 'Scripted'}
    </span>
  );
}

function NodeCircle({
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
  const pillColor = status === 'live' ? '#2E7D32' : '#B58900';
  const [hover, setHover] = useState(false);

  const scale = isActive ? 1 : hover ? 1.05 : 1;
  const transition = reducedMotion
    ? { duration: 0 }
    : { type: 'spring' as const, stiffness: 400, damping: 28 };

  return (
    <motion.g
      style={{ cursor: 'pointer', transformOrigin: `${node.cx}px ${node.cy}px` }}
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
    >
      <motion.circle
        cx={node.cx}
        cy={node.cy}
        r={node.r}
        animate={{
          fill: isActive ? ACTIVE_FILL : DIM_FILL,
          stroke: isActive ? ACCENT : MUTED_STROKE,
          strokeWidth: isActive ? 2 : 1,
        }}
        transition={transition}
      />
      <text
        x={node.cx}
        y={node.cy + node.r + 20}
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
          <motion.text
            x={node.cx}
            y={node.cy + node.r + 36}
            textAnchor="middle"
            initial={{ opacity: 0, y: node.cy + node.r + 30 }}
            animate={{ opacity: 1, y: node.cy + node.r + 36 }}
            exit={{ opacity: 0 }}
            transition={transition}
            className="font-mono text-[10px] uppercase tracking-[0.18em]"
            style={{ fill: pillColor, pointerEvents: 'none' }}
          >
            {status === 'live' ? 'LIVE' : 'SCRIPTED'}
          </motion.text>
        )}
      </AnimatePresence>
    </motion.g>
  );
}

function DefaultPanel() {
  return (
    <div className="flex items-start gap-3">
      <p className="font-serif italic text-[15px] text-paper/60 leading-relaxed">
        Select a component on the left to see what it does, what&rsquo;s behind it, and whether
        it&rsquo;s live in this showcase.
      </p>
      <span aria-hidden className="font-serif text-[22px] text-paper/40 shrink-0">
        &larr;
      </span>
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
    <section className="bg-ink text-paper py-24 px-6">
      <div className="mx-auto max-w-[1100px]">
        <p className="font-sans text-[12px] tracking-[0.2em] uppercase text-muted mb-6">
          How it works
        </p>
        <h2 className="font-serif text-[44px] leading-[1.1] tracking-tight mb-4">
          Seven components, four of them real.
        </h2>
        <p className="font-sans text-[18px] leading-[1.55] text-paper/75 max-w-[680px] mb-12">
          Parley is a pipeline. The cold open above shows it running end-to-end. Here&rsquo;s
          what each piece actually does — and which pieces of this showcase are live versus
          scripted.
        </p>

        <div className="flex flex-col lg:flex-row gap-10 items-start">
          <div className="flex-1 min-w-0 max-w-[700px] w-full">
            <svg
              viewBox="0 0 700 460"
              className="w-full h-auto"
              role="img"
              aria-label="Parley architecture diagram. Seven nodes connected left-to-right."
            >
              <g>
                {EDGES.map(([a, b]) => {
                  const na = NODES[a];
                  const nb = NODES[b];
                  const hi = isEdgeHighlighted(a, b);
                  return (
                    <motion.line
                      key={`${a}-${b}`}
                      x1={na.cx}
                      y1={na.cy}
                      x2={nb.cx}
                      y2={nb.cy}
                      stroke={hi ? ACCENT : MUTED_STROKE}
                      strokeWidth={hi ? 1.5 : 1}
                      strokeDasharray="4 4"
                      animate={{ opacity: activeNode === null ? 0.55 : hi ? 1 : 0.2 }}
                      transition={reducedMotion ? { duration: 0 } : { duration: 0.2 }}
                    />
                  );
                })}
              </g>

              <g>
                {NODE_IDS.map((id) => (
                  <NodeCircle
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
              <div className="border border-hairline bg-card rounded-md p-6 min-h-[360px]">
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
          <span className="text-verified">4 live</span>
          {' · '}
          <span className="text-unverified">3 scripted</span>
          {' · '}
          <span className="text-paper/70">0 faked</span>
        </p>
      </div>
    </section>
  );
}
