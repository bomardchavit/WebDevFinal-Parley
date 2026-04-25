'use client';

import { useCallback, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import MockVideoCall from '@/components/MockVideoCall';
import SidePanel from '@/components/sidepanel/SidePanel';
import { useTimeline } from '@/lib/timeline';

type Beat = {
  label: string;
  detail: string;
  tone: 'neutral' | 'alert' | 'evidence' | 'verdict' | 'user';
};

function beatFor(progressMs: number): Beat {
  if (progressMs < 5000) return {
    label: '00:00 · Opposing counsel opens',
    detail: 'A $4.2M settlement demand, framed as conservative.',
    tone: 'neutral',
  };
  if (progressMs < 6400) return {
    label: '00:05 · Soft signals analyzed',
    detail: 'Bluff meter rising — but not evidence.',
    tone: 'neutral',
  };
  if (progressMs < 8200) return {
    label: '00:06 · Claim extracted',
    detail: '"Documented safety violations." Parley searches the record.',
    tone: 'alert',
  };
  if (progressMs < 12000) return {
    label: '00:08 · Counter-evidence surfaced',
    detail: 'OSHA inspection summary, Q2 2023 — § 3, p. 4.',
    tone: 'evidence',
  };
  if (progressMs < 13400) return {
    label: '00:12 · Verdict synthesized',
    detail: 'Disputed. The official record contradicts the framing.',
    tone: 'verdict',
  };
  if (progressMs < 17400) return {
    label: '00:13 · Opposing pivots',
    detail: 'New angle — wrongful termination.',
    tone: 'neutral',
  };
  if (progressMs < 18800) return {
    label: '00:17 · Second claim extracted',
    detail: '"Terminated without cause." Re-running discovery.',
    tone: 'alert',
  };
  if (progressMs < 21000) return {
    label: '00:18 · Counter-evidence surfaced',
    detail: 'Employment Contract § 4.2 — termination-for-cause clause.',
    tone: 'evidence',
  };
  if (progressMs < 28200) return {
    label: '00:21 · Your turn',
    detail: 'You have receipts before opposing finishes the sentence.',
    tone: 'user',
  };
  return {
    label: '00:28 · You hold the line',
    detail: 'No bluff lands. The negotiation resets on the facts.',
    tone: 'user',
  };
}

const TONE_DOT: Record<Beat['tone'], string> = {
  neutral: 'bg-muted',
  alert: 'bg-accent',
  evidence: 'bg-context',
  verdict: 'bg-disputed',
  user: 'bg-verified',
};

export default function ColdOpen() {
  const reducedMotion = useReducedMotion() ?? false;
  const sectionRef = useRef<HTMLElement>(null);

  const { state, play, pause, isPlaying, progress } = useTimeline({
    url: '/cold-open-timeline.json',
    autoplay: true,
    loop: true,
  });

  const [pausedByInteraction, setPausedByInteraction] = useState(false);
  const interactionFiredRef = useRef(false);

  const handleFirstCardHover = useCallback(() => {
    if (interactionFiredRef.current) return;
    interactionFiredRef.current = true;
    setPausedByInteraction(true);
    pause();
  }, [pause]);

  const handleResume = useCallback(() => {
    setPausedByInteraction(false);
    play();
  }, [play]);

  const showPausedOverlay = pausedByInteraction && !isPlaying;
  const lastLine = state.transcript[state.transcript.length - 1];
  const isOpposingSpeaking = lastLine?.speaker === 'opposing';
  const latestOpposingLine =
    [...state.transcript].reverse().find((l) => l.speaker === 'opposing') ?? null;
  const hasStarted = state.transcript.length > 0;
  const latestEvidence = state.evidence[state.evidence.length - 1] ?? null;
  const latestVerdict = state.verdicts[state.verdicts.length - 1] ?? null;
  const beat = beatFor(progress);

  // Smooth section parallax: as the section enters and exits, the demo
  // shifts vertically and fades — gives the boundary a "rise into focus,
  // sink out of focus" feel rather than a hard cut.
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const demoY = useTransform(
    scrollYProgress,
    [0, 0.4, 0.6, 1],
    reducedMotion ? ['0%', '0%', '0%', '0%'] : ['8%', '0%', '0%', '-8%'],
  );
  const demoOpacity = useTransform(
    scrollYProgress,
    [0, 0.25, 0.75, 1],
    reducedMotion ? [1, 1, 1, 1] : [0, 1, 1, 0.4],
  );

  const spring = reducedMotion
    ? { duration: 0 }
    : ({ type: 'spring', stiffness: 360, damping: 32 } as const);

  return (
    <section
      ref={sectionRef}
      className="relative min-h-screen bg-ink text-paper overflow-hidden"
    >
      {/* Shadowy backdrop: deep ink with radial spotlight pulled toward center */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 60% 55% at 50% 45%, rgba(21, 27, 36, 1) 0%, rgba(13, 17, 23, 1) 60%, rgba(5, 7, 10, 1) 100%)',
        }}
      />
      {/* Edge vignette — darkens corners */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 80% 70% at 50% 50%, transparent 50%, rgba(0,0,0,0.6) 100%)',
        }}
      />
      {/* Top fade — bleeds previous section into this one */}
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-24 pointer-events-none"
        style={{
          background:
            'linear-gradient(to bottom, rgba(13, 17, 23, 1) 0%, rgba(13, 17, 23, 0) 100%)',
        }}
      />
      {/* Bottom fade — bleeds into next section */}
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-24 pointer-events-none"
        style={{
          background:
            'linear-gradient(to top, rgba(13, 17, 23, 1) 0%, rgba(13, 17, 23, 0) 100%)',
        }}
      />

      {/* Section header */}
      <div className="relative z-10 pt-14 pb-6 px-8">
        <div className="max-w-[1200px] mx-auto flex flex-col items-center gap-3 text-center">
          <span className="font-mono text-[10px] tracking-[0.28em] uppercase text-muted">
            Cold open · scripted demo · 30 seconds
          </span>
          <AnimatePresence mode="wait">
            <motion.div
              key={beat.label}
              initial={
                reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 6 }
              }
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: reducedMotion ? 0 : 0.25, ease: 'easeOut' }}
              className="flex flex-col items-center gap-1.5"
            >
              <div className="flex items-center gap-2">
                <span
                  aria-hidden
                  className={`w-1.5 h-1.5 rounded-full ${TONE_DOT[beat.tone]}`}
                />
                <span className="font-mono text-[11px] tracking-[0.18em] uppercase text-paper">
                  {beat.label}
                </span>
              </div>
              <p className="font-serif italic text-[15px] leading-[1.4] text-muted max-w-[560px]">
                {beat.detail}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Demo with parallax */}
      <motion.div
        style={{ y: demoY, opacity: demoOpacity }}
        className="relative z-10 flex items-start justify-center gap-8 px-8 pb-24"
      >
        <motion.div
          className="flex-1 max-w-[720px]"
          initial={
            reducedMotion ? { opacity: 1, x: 0 } : { opacity: 0, x: -24 }
          }
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={spring}
        >
          <MockVideoCall
            isOpposingSpeaking={isOpposingSpeaking}
            latestOpposingLine={latestOpposingLine}
            latestClaim={state.latestClaim}
            latestEvidence={latestEvidence}
            latestVerdict={latestVerdict}
            analyzing={hasStarted}
            paused={showPausedOverlay}
            onResume={handleResume}
          />
        </motion.div>
        <motion.div
          className="shrink-0"
          initial={
            reducedMotion ? { opacity: 1, x: 0 } : { opacity: 0, x: 24 }
          }
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ ...spring, delay: reducedMotion ? 0 : 0.08 }}
        >
          <SidePanel
            state={state}
            mode="scripted"
            onFirstCardHover={handleFirstCardHover}
          />
        </motion.div>
      </motion.div>
    </section>
  );
}
