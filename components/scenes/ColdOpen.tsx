'use client';

import { useCallback, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import Eyebrow from '@/components/Eyebrow';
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

// Cinematic pin: outer is 250vh tall, inner sticks for the duration. Letterbox
// bars slide in as the section centers, signaling "you're in the cinema." Demo
// plays autoplay-loop while pinned. CRITICAL: outer must NOT have overflow-hidden
// or the sticky child won't engage — the previous attempt failed for exactly
// that reason.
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
  const isUserSpeaking = lastLine?.speaker === 'user';
  const latestOpposingLine =
    [...state.transcript].reverse().find((l) => l.speaker === 'opposing') ?? null;
  const hasStarted = state.transcript.length > 0;
  const latestEvidence = state.evidence[state.evidence.length - 1] ?? null;
  const latestVerdict = state.verdicts[state.verdicts.length - 1] ?? null;
  const beat = beatFor(progress);

  // Scroll choreography over the 250vh section
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

  // Letterbox bars — slide in as section pins, slide out as it releases
  const topBarY = useTransform(
    scrollYProgress,
    [0, 0.06, 0.94, 1],
    reducedMotion ? ['0%', '0%', '0%', '0%'] : ['-100%', '0%', '0%', '-100%'],
  );
  const bottomBarY = useTransform(
    scrollYProgress,
    [0, 0.06, 0.94, 1],
    reducedMotion ? ['0%', '0%', '0%', '0%'] : ['100%', '0%', '0%', '100%'],
  );

  // Demo entrance/exit — scale + opacity ramp on either edge
  const demoScale = useTransform(
    scrollYProgress,
    [0, 0.08, 0.92, 1],
    reducedMotion ? [1, 1, 1, 1] : [0.92, 1, 1, 0.96],
  );
  const demoOpacity = useTransform(
    scrollYProgress,
    [0, 0.06, 0.94, 1],
    reducedMotion ? [1, 1, 1, 1] : [0, 1, 1, 0.55],
  );

  // Header (eyebrow + beat caption) opacity
  const headerOpacity = useTransform(
    scrollYProgress,
    [0, 0.08, 0.92, 1],
    reducedMotion ? [1, 1, 1, 1] : [0, 1, 1, 0],
  );

  // Subtle radial vignette intensifies during the pin (cinema atmosphere)
  const vignetteOpacity = useTransform(
    scrollYProgress,
    [0, 0.1, 0.9, 1],
    reducedMotion ? [0, 0.7, 0.7, 0] : [0, 0.7, 0.7, 0],
  );

  return (
    <section
      ref={sectionRef}
      id="cold-open"
      className="relative text-paper"
      style={{ height: '250vh' }}
    >
      {/* Sticky pin — overflow-hidden HERE is fine (only ancestors of sticky
          element are sensitive to overflow). The outer section above must
          stay overflow:visible. */}
      <div className="sticky top-0 h-screen overflow-hidden flex items-center justify-center">
        {/* Cinematic vignette — darkens corners while pinned */}
        <motion.div
          aria-hidden
          className="absolute inset-0 pointer-events-none z-[5]"
          style={{
            opacity: vignetteOpacity,
            background:
              'radial-gradient(ellipse 80% 70% at 50% 50%, transparent 40%, rgba(0,0,0,0.85) 100%)',
          }}
        />

        {/* TOP letterbox bar */}
        <motion.div
          aria-hidden={false}
          className="absolute top-0 left-0 right-0 h-[44px] bg-black z-[35] flex items-center justify-between px-6 border-b border-paper/15"
          style={{ y: topBarY }}
        >
          <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-paper/60 flex items-center gap-2">
            <motion.span
              aria-hidden
              className="inline-block w-1.5 h-1.5 rounded-full bg-accent"
              style={{ boxShadow: '0 0 10px rgba(139, 0, 0, 0.7)' }}
              animate={
                reducedMotion ? { opacity: 0.85 } : { opacity: [0.4, 1, 0.4] }
              }
              transition={
                reducedMotion
                  ? undefined
                  : { duration: 1.6, repeat: Infinity, ease: 'easeInOut' }
              }
            />
            Live · cold open
          </span>
          <span className="font-serif italic text-[12px] text-paper/60">
            Hawthorne v. Meridian Logistics
          </span>
        </motion.div>

        {/* BOTTOM letterbox bar */}
        <motion.div
          aria-hidden={false}
          className="absolute bottom-0 left-0 right-0 h-[44px] bg-black z-[35] flex items-center justify-between px-6 border-t border-paper/15"
          style={{ y: bottomBarY }}
        >
          <span className="font-serif italic text-[12px] text-paper/60">
            Settlement conference · 14:32
          </span>
          <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-paper/60">
            Scroll to continue
          </span>
        </motion.div>

        {/* Header overlay — beat caption pinned near top, in cinema area */}
        <motion.div
          className="absolute top-[60px] left-0 right-0 z-20 px-8 pointer-events-none"
          style={{ opacity: headerOpacity }}
        >
          <div className="max-w-[1200px] mx-auto flex flex-col items-center gap-3 text-center">
            <Eyebrow align="center" caption="Scripted demo · 30 seconds">
              Cold open
            </Eyebrow>
            <AnimatePresence mode="wait">
              <motion.div
                key={beat.label}
                initial={
                  reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 6 }
                }
                animate={{ opacity: 1, y: 0 }}
                exit={
                  reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }
                }
                transition={{
                  duration: reducedMotion ? 0 : 0.25,
                  ease: 'easeOut',
                }}
                className="flex flex-col items-center gap-2"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    aria-hidden
                    className={`w-2 h-2 rounded-full ${TONE_DOT[beat.tone]}`}
                  />
                  <span className="font-sans text-[13px] font-medium tracking-[0.04em] text-paper">
                    {beat.label}
                  </span>
                </div>
                <p className="font-serif italic text-[17px] leading-[1.4] text-paper/75 max-w-[600px]">
                  {beat.detail}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>

        {/* The cinema — demo pinned + transformed by scroll */}
        <motion.div
          style={{ scale: demoScale, opacity: demoOpacity }}
          className="relative z-10 flex flex-col lg:flex-row items-center lg:items-start justify-center gap-8 px-4 lg:px-8 mt-[140px] lg:mt-[120px]"
        >
          <div className="flex-1 max-w-[680px] w-full">
            <MockVideoCall
              isOpposingSpeaking={isOpposingSpeaking}
              isUserSpeaking={isUserSpeaking}
              latestOpposingLine={latestOpposingLine}
              latestClaim={state.latestClaim}
              latestEvidence={latestEvidence}
              latestVerdict={latestVerdict}
              analyzing={hasStarted}
              paused={showPausedOverlay}
              onResume={handleResume}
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
      </div>
    </section>
  );
}
