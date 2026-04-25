'use client';

import { useCallback, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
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

// The cold-open is pinned for 3× viewport — scroll progress drives the timeline
// directly. The first 8% and last 8% pad the start/end so users see the demo
// settle before the section unpins.
const SCROLL_PAD_HEAD = 0.08;
const SCROLL_PAD_TAIL = 0.92;

export default function ColdOpen() {
  const reducedMotion = useReducedMotion() ?? false;
  const sectionRef = useRef<HTMLElement>(null);
  const lastSeekRef = useRef(-1);

  // Scroll-driven mode: never autoplay, never loop. seek() is called from
  // useMotionValueEvent below as scroll progress changes.
  const { state, seek, progress, duration } = useTimeline({
    url: '/cold-open-timeline.json',
    autoplay: false,
    loop: false,
  });

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

  // Map scroll to timeline ms — pad head/tail so the demo holds at start
  // and end while the section is still pinned.
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    if (!duration) return;
    let t: number;
    if (v <= SCROLL_PAD_HEAD) t = 0;
    else if (v >= SCROLL_PAD_TAIL) t = duration;
    else
      t =
        ((v - SCROLL_PAD_HEAD) / (SCROLL_PAD_TAIL - SCROLL_PAD_HEAD)) *
        duration;
    // Throttle: don't seek for sub-50ms changes to avoid render thrash.
    if (Math.abs(t - lastSeekRef.current) < 50) return;
    lastSeekRef.current = t;
    seek(t);
  });

  // Pause-on-card-hover is meaningless in scroll-driven mode (the scroll IS
  // the controller). We keep the SidePanel hover-to-inspect for the highlight
  // and tooltip but no longer pause anything.
  const [pausedNoOp, setPausedNoOp] = useState(false);
  const handleFirstCardHover = useCallback(() => {
    setPausedNoOp(false);
  }, []);

  const lastLine = state.transcript[state.transcript.length - 1];
  const isOpposingSpeaking = lastLine?.speaker === 'opposing';
  const latestOpposingLine =
    [...state.transcript].reverse().find((l) => l.speaker === 'opposing') ?? null;
  const hasStarted = state.transcript.length > 0;
  const latestEvidence = state.evidence[state.evidence.length - 1] ?? null;
  const latestVerdict = state.verdicts[state.verdicts.length - 1] ?? null;
  const beat = beatFor(progress);
  const scrubPercent = duration > 0 ? Math.round((progress / duration) * 100) : 0;

  // Subtle scale-in on the demo as the section enters (0→0.15 of scroll).
  const demoScale = useTransform(
    scrollYProgress,
    [0, 0.05, 0.92, 1],
    reducedMotion ? [1, 1, 1, 1] : [0.96, 1, 1, 0.98],
  );
  const demoOpacity = useTransform(
    scrollYProgress,
    [0, 0.05, 0.92, 1],
    reducedMotion ? [1, 1, 1, 1] : [0.6, 1, 1, 0.85],
  );

  return (
    <section
      ref={sectionRef}
      className="relative bg-card text-paper"
      style={{ height: '300vh' }}
    >
      <div className="sticky top-0 h-screen flex flex-col overflow-hidden">
        {/* Top hairline + section header */}
        <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-hairline" />

        <div className="relative z-10 pt-10 pb-4 px-8 shrink-0">
          <div className="max-w-[1200px] mx-auto flex flex-col items-center gap-3 text-center">
            <div className="flex items-center gap-3">
              <span className="font-mono text-[10px] tracking-[0.28em] uppercase text-muted">
                Cold open · scroll to scrub · 30s
              </span>
              <span className="font-mono text-[10px] tabular-nums text-paper bg-hairline/60 px-2 py-0.5 rounded">
                {String(scrubPercent).padStart(2, '0')}%
              </span>
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={beat.label}
                initial={
                  reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 6 }
                }
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: reducedMotion ? 0 : 0.2, ease: 'easeOut' }}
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

        {/* Demo */}
        <motion.div
          style={{ scale: demoScale, opacity: demoOpacity }}
          className="relative z-10 flex-1 flex items-center justify-center gap-8 px-8 pb-8"
        >
          <div className="flex-1 max-w-[720px]">
            <MockVideoCall
              isOpposingSpeaking={isOpposingSpeaking}
              latestOpposingLine={latestOpposingLine}
              latestClaim={state.latestClaim}
              latestEvidence={latestEvidence}
              latestVerdict={latestVerdict}
              analyzing={hasStarted}
              paused={pausedNoOp}
            />
          </div>
          <div className="shrink-0">
            <SidePanel
              state={state}
              mode="scripted"
              onFirstCardHover={handleFirstCardHover}
            />
          </div>
        </motion.div>

        {/* Bottom: scrub track */}
        <div className="relative z-10 shrink-0 px-8 pb-5">
          <div className="max-w-[1200px] mx-auto flex items-center gap-3">
            <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-muted shrink-0">
              Scrub
            </span>
            <div className="relative flex-1 h-[2px] bg-hairline rounded-full overflow-hidden">
              <motion.div
                className="absolute inset-y-0 left-0 bg-accent origin-left rounded-full"
                style={{ scaleX: scrollYProgress }}
                aria-hidden
              />
            </div>
            <span className="font-mono text-[10px] tabular-nums text-muted shrink-0">
              {Math.floor(progress / 1000)
                .toString()
                .padStart(2, '0')}
              :{Math.floor((progress % 1000) / 10)
                .toString()
                .padStart(2, '0')}{' '}
              / 00:30
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
