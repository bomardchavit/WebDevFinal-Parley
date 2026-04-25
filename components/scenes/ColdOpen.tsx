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

        {/* COMMAND DECK — control bar + two-column body, treated as one unit.
            The control bar at top spans the width of both columns and contains
            the beat caption + live HUD data, anchoring the call and the side
            panel as halves of a single product surface. */}
        <motion.div
          style={{ scale: demoScale, opacity: demoOpacity }}
          className="relative z-10 w-full max-w-[1180px] mx-auto px-4 lg:px-6 flex flex-col gap-4"
        >
          {/* Control bar — bridges the two columns */}
          <motion.div
            style={{ opacity: headerOpacity }}
            className="relative rounded-xl backdrop-blur-md bg-ink/45 border border-paper/12 shadow-2xl shadow-black/40 overflow-hidden"
          >
            {/* Subtle data-flow pulse along top edge */}
            {!reducedMotion && (
              <motion.span
                aria-hidden
                className="absolute top-0 h-px bg-accent rounded-full"
                style={{ boxShadow: '0 0 8px rgba(139, 0, 0, 0.7)' }}
                initial={{ left: '-20%', width: '20%' }}
                animate={{ left: ['0%', '85%'] }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />
            )}
            <div className="flex items-center gap-4 px-5 py-3">
              {/* Section identity — Cold open chip */}
              <div className="shrink-0">
                <Eyebrow size="sm">Cold open</Eyebrow>
              </div>
              <span className="hidden md:inline text-paper/15 shrink-0">|</span>
              {/* Live beat label + detail */}
              <div className="flex-1 min-w-0 hidden md:block">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={beat.label}
                    initial={
                      reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 4 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    exit={
                      reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }
                    }
                    transition={{
                      duration: reducedMotion ? 0 : 0.22,
                      ease: 'easeOut',
                    }}
                    className="flex items-center gap-2.5 min-w-0"
                  >
                    <span
                      aria-hidden
                      className={`w-2 h-2 rounded-full ${TONE_DOT[beat.tone]} shrink-0`}
                      style={{
                        boxShadow:
                          beat.tone === 'alert'
                            ? '0 0 10px rgba(139, 0, 0, 0.7)'
                            : undefined,
                      }}
                    />
                    <span className="font-sans text-[13px] font-medium text-paper shrink-0">
                      {beat.label}
                    </span>
                    <span className="text-paper/20 shrink-0">·</span>
                    <span className="font-serif italic text-[14px] text-paper/75 truncate">
                      {beat.detail}
                    </span>
                  </motion.div>
                </AnimatePresence>
              </div>
              {/* Live HUD — bluff / claims / evidence counters */}
              <div className="hidden lg:flex items-center gap-3 shrink-0 font-mono text-[11px] text-paper/65 tabular-nums">
                <HudStat
                  label="Bluff"
                  value={state.currentBluff?.score ?? null}
                  pulse={Boolean(state.currentBluff && state.currentBluff.score > 50)}
                />
                <span className="text-paper/15">|</span>
                <HudStat label="Claims" value={state.claims.length} />
                <span className="text-paper/15">|</span>
                <HudStat label="Evidence" value={state.evidence.length} />
              </div>
            </div>
            {/* Mobile: detail line wraps to a second row */}
            <div className="md:hidden px-5 pb-3 flex items-center gap-2">
              <span
                aria-hidden
                className={`w-2 h-2 rounded-full ${TONE_DOT[beat.tone]} shrink-0`}
              />
              <p className="font-serif italic text-[13px] text-paper/75">
                <span className="text-paper">{beat.label}</span>
                {' — '}
                {beat.detail}
              </p>
            </div>
          </motion.div>

          {/* Two-column body — call (left) + analysis (right) */}
          <div className="flex flex-col lg:flex-row items-stretch justify-center gap-3 lg:gap-4">
            <div className="flex-1 max-w-[700px] w-full">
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
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function HudStat({
  label,
  value,
  pulse,
}: {
  label: string;
  value: number | null;
  pulse?: boolean;
}) {
  return (
    <span className="flex items-center gap-1.5">
      <span className="text-paper/40">{label}</span>
      <motion.span
        key={value ?? 'null'}
        className={`text-paper ${pulse ? 'text-accent' : ''}`}
        initial={{ opacity: 0.4 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        {value ?? '—'}
      </motion.span>
    </span>
  );
}
