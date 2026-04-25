'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import type { SidePanelState } from './types';
import BluffMeter from './BluffMeter';
import Transcript from './Transcript';
import CounterEvidenceCard from './CounterEvidenceCard';
import FactCheckAlert from './FactCheckAlert';

type SidePanelProps = {
  state: SidePanelState;
  mode: 'scripted' | 'live';
  onCardClick?: (id: string) => void;
  onFirstCardHover?: () => void;
};

// Warm low-opacity light borders to match the new glass surface system.
// rgba values mirror Tailwind's paper/10 and paper/30 modifiers.
const HAIRLINE = 'rgba(244, 239, 230, 0.10)';
const MUTED = 'rgba(244, 239, 230, 0.28)';
const TOOLTIP_DELAY_MS = 400;

export default function SidePanel({
  state,
  mode,
  onFirstCardHover,
}: SidePanelProps) {
  const reducedMotion = useReducedMotion() ?? false;
  const modeLabel = mode === 'scripted' ? 'Scripted demo' : 'Live API';

  // Softer spring so cards don't pop in too fast — gives the visitor time to
  // see them arrive instead of just appearing.
  const cardSpring = reducedMotion
    ? { duration: 0 }
    : ({ type: 'spring', stiffness: 240, damping: 26 } as const);
  const fadeExit = { opacity: 0, transition: { duration: reducedMotion ? 0 : 0.15 } };

  const [hoveredClaimId, setHoveredClaimId] = useState<string | null>(null);
  const firstHoverFiredRef = useRef(false);
  const asideRef = useRef<HTMLElement>(null);

  // Auto-scroll the aside to the bottom when a new evidence card or verdict
  // arrives, so the latest analysis is always in view (was being clipped
  // below the fold once the panel filled up).
  useEffect(() => {
    const el = asideRef.current;
    if (!el) return;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  }, [state.evidence.length, state.verdicts.length, reducedMotion]);

  // Map claimId → most recent transcript line at-or-before that claim's t_ms.
  // Used to highlight the originating transcript line on hover.
  const transcriptIdForClaim = (claimId: string): string | null => {
    const claim = state.claims.find((c) => c.id === claimId);
    if (!claim) return null;
    const candidates = state.transcript.filter((l) => l.t_ms <= claim.t_ms);
    return candidates[candidates.length - 1]?.id ?? null;
  };

  const highlightedLineId = hoveredClaimId
    ? transcriptIdForClaim(hoveredClaimId)
    : null;

  const handleHover = (claimId: string | null) => {
    setHoveredClaimId(claimId);
    if (claimId && !firstHoverFiredRef.current) {
      firstHoverFiredRef.current = true;
      onFirstCardHover?.();
    }
  };

  return (
    <aside
      ref={asideRef}
      className="w-[380px] max-h-[calc(100vh-120px)] rounded-2xl p-4 flex flex-col text-paper overflow-y-auto backdrop-blur-md bg-ink/45 border border-paper/10 scroll-smooth"
      style={{
        boxShadow:
          'inset 0 1px 0 0 rgba(244, 239, 230, 0.06), 0 24px 48px -16px rgba(0, 0, 0, 0.55)',
      }}
    >
      <div className="h-[88px] shrink-0">
        <BluffMeter sample={state.currentBluff} />
      </div>

      <div className="h-px bg-paper/10 my-3 shrink-0" />

      <div className="min-h-[200px] max-h-[340px] flex flex-col overflow-hidden">
        <Transcript lines={state.transcript} highlightedLineId={highlightedLineId} />
      </div>

      {state.evidence.length > 0 && (
        <>
          <div className="h-px bg-paper/10 my-3 shrink-0" />
          <div className="flex flex-col gap-3">
            <AnimatePresence initial={false}>
              {state.evidence.map((e) => (
                <HoverCard
                  key={e.id}
                  claimId={e.claimId}
                  tooltip={
                    <>
                      <div className="font-mono text-[10px] uppercase tracking-wider text-muted mb-1">
                        {e.documentName} • {e.pageRef}
                      </div>
                      <div className="text-[12px] leading-[1.5] text-paper">
                        {e.snippet}
                      </div>
                    </>
                  }
                  onHover={handleHover}
                  reducedMotion={reducedMotion}
                >
                  <motion.div
                    className="border rounded-xl px-3 py-2"
                    initial={{ opacity: 0, x: 40, borderColor: HAIRLINE }}
                    animate={{ opacity: 1, x: 0, borderColor: HAIRLINE }}
                    exit={fadeExit}
                    transition={cardSpring}
                    whileHover={
                      reducedMotion ? undefined : { y: -2, borderColor: MUTED }
                    }
                  >
                    <CounterEvidenceCard data={e} />
                  </motion.div>
                </HoverCard>
              ))}
            </AnimatePresence>
          </div>
        </>
      )}

      {state.verdicts.length > 0 && (
        <>
          <div className="h-px bg-paper/10 my-3 shrink-0" />
          <div className="flex flex-col gap-3">
            <AnimatePresence initial={false}>
              {state.verdicts.map((v) => (
                <HoverCard
                  key={v.id}
                  claimId={v.claimId}
                  tooltip={
                    <>
                      <div className="font-mono text-[10px] uppercase tracking-wider text-muted mb-1">
                        {v.sourceTitle}
                      </div>
                      <div className="text-[12px] leading-[1.5] text-paper">
                        {v.rationale}
                      </div>
                    </>
                  }
                  onHover={handleHover}
                  reducedMotion={reducedMotion}
                >
                  <motion.div
                    initial={{ opacity: 0, x: 40 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={fadeExit}
                    transition={cardSpring}
                    whileHover={reducedMotion ? undefined : { y: -2 }}
                  >
                    <FactCheckAlert data={v} />
                  </motion.div>
                </HoverCard>
              ))}
            </AnimatePresence>
          </div>
        </>
      )}

      <div className="h-px bg-paper/10 mt-3 mb-2 shrink-0" />
      <div className="flex items-center justify-center gap-2">
        {mode === 'live' ? (
          <motion.span
            aria-hidden
            className="w-[6px] h-[6px] rounded-full bg-verified"
            animate={reducedMotion ? undefined : { scale: [1, 1.2, 1] }}
            transition={
              reducedMotion
                ? undefined
                : { duration: 2, repeat: Infinity, ease: 'easeInOut' }
            }
          />
        ) : (
          <span aria-hidden className="w-[6px] h-[6px] rounded-full bg-muted" />
        )}
        <span className="text-[10px] tracking-[0.22em] uppercase text-muted">
          {modeLabel}
        </span>
      </div>
    </aside>
  );
}

type HoverCardProps = {
  claimId: string;
  tooltip: React.ReactNode;
  children: React.ReactNode;
  onHover: (claimId: string | null) => void;
  reducedMotion: boolean;
};

function HoverCard({
  claimId,
  tooltip,
  children,
  onHover,
  reducedMotion,
}: HoverCardProps) {
  const [tooltipVisible, setTooltipVisible] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleEnter = () => {
    onHover(claimId);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(
      () => setTooltipVisible(true),
      TOOLTIP_DELAY_MS,
    );
  };

  const handleLeave = () => {
    onHover(null);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    setTooltipVisible(false);
  };

  return (
    <div
      className="relative"
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
    >
      {children}
      <AnimatePresence>
        {tooltipVisible && (
          <motion.div
            className="absolute right-[calc(100%+10px)] top-0 w-[280px] z-30 pointer-events-none rounded-lg border border-paper/15 bg-ink/90 backdrop-blur-md shadow-xl shadow-black/50 px-3 py-2"
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, x: 4 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.15 }}
            role="tooltip"
          >
            {tooltip}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
