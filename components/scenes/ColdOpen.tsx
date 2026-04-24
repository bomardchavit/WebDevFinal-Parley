'use client';

import { ChevronDown } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import MockVideoCall from '@/components/MockVideoCall';
import SidePanel from '@/components/sidepanel/SidePanel';
import { useTimeline } from '@/lib/timeline';

export default function ColdOpen() {
  const reducedMotion = useReducedMotion() ?? false;
  const { state } = useTimeline({
    url: '/cold-open-timeline.json',
    autoplay: true,
    loop: true,
  });
  const lastLine = state.transcript[state.transcript.length - 1];
  const isOpposingSpeaking = lastLine?.speaker === 'opposing';
  const latestOpposingLine =
    [...state.transcript].reverse().find((l) => l.speaker === 'opposing') ?? null;
  const hasStarted = state.transcript.length > 0;
  const latestEvidence = state.evidence[state.evidence.length - 1] ?? null;
  const latestVerdict = state.verdicts[state.verdicts.length - 1] ?? null;

  return (
    <section className="relative min-h-screen bg-ink text-paper overflow-hidden">
      {/* Logotype block */}
      <div className="absolute top-6 left-8 z-10 pointer-events-none">
        <div className="font-serif text-[22px] leading-tight text-paper">
          Parley
        </div>
        <div className="font-sans text-[9px] leading-tight tracking-wide text-muted mt-0.5 max-w-[240px]">
          Your AI co-counsel for live negotiations.
        </div>
      </div>

      {/* Main two-column */}
      <div className="min-h-screen flex items-center justify-center gap-8 px-8 py-24">
        <div className="flex-1 max-w-[720px]">
          <MockVideoCall
            isSpeaking={isOpposingSpeaking}
            latestOpposingLine={latestOpposingLine}
            latestClaim={state.latestClaim}
            latestEvidence={latestEvidence}
            latestVerdict={latestVerdict}
            analyzing={hasStarted}
          />
        </div>
        <div className="shrink-0">
          <SidePanel state={state} mode="scripted" />
        </div>
      </div>

      {/* Scroll cue */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center text-muted pointer-events-none">
        <span className="text-[9px] tracking-[0.22em] uppercase leading-none">
          Scroll
        </span>
        <motion.div
          className="mt-1"
          animate={reducedMotion ? undefined : { y: [0, 3, 0] }}
          transition={
            reducedMotion
              ? undefined
              : { duration: 2, repeat: Infinity, ease: 'easeInOut' }
          }
        >
          <ChevronDown size={14} />
        </motion.div>
      </div>
    </section>
  );
}
