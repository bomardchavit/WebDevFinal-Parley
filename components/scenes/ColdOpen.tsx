'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import Eyebrow from '@/components/Eyebrow';
import Explainer, { type ExplainerStep } from '@/components/Explainer';
import MockVideoCall from '@/components/MockVideoCall';
import SidePanel from '@/components/sidepanel/SidePanel';
import { useTimeline } from '@/lib/timeline';

const EXPLAINER_HOLD_MS = 3200;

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

  // First-occurrence explainer system: when each kind of analysis fires for
  // the first time during this load, pause the timeline and surface a short
  // pedagogical card explaining what Parley just did. Subsequent occurrences
  // play through normally.
  const [explainer, setExplainer] = useState<ExplainerStep | null>(null);
  const shownRef = useRef<Record<ExplainerStep, boolean>>({
    claim: false,
    evidence: false,
    verdict: false,
  });

  useEffect(() => {
    if (state.latestClaim && !shownRef.current.claim) {
      shownRef.current.claim = true;
      setExplainer('claim');
      pause();
    }
  }, [state.latestClaim, pause]);

  useEffect(() => {
    if (state.evidence.length > 0 && !shownRef.current.evidence) {
      shownRef.current.evidence = true;
      setExplainer('evidence');
      pause();
    }
  }, [state.evidence.length, pause]);

  useEffect(() => {
    if (state.verdicts.length > 0 && !shownRef.current.verdict) {
      shownRef.current.verdict = true;
      setExplainer('verdict');
      pause();
    }
  }, [state.verdicts.length, pause]);

  useEffect(() => {
    if (!explainer) return;
    const t = window.setTimeout(() => {
      setExplainer(null);
      play();
    }, EXPLAINER_HOLD_MS);
    return () => window.clearTimeout(t);
  }, [explainer, play]);

  const spring = reducedMotion
    ? { duration: 0 }
    : ({ type: 'spring', stiffness: 360, damping: 32 } as const);

  return (
    <section
      id="cold-open"
      className="relative min-h-screen text-paper py-24 px-4 lg:px-8 flex items-center"
    >
      <div className="relative z-10 w-full max-w-[1180px] mx-auto flex flex-col gap-4">
        {/* Control bar — shared header bridging the two columns */}
        <motion.div
          className="relative rounded-xl backdrop-blur-md bg-ink/45 border border-paper/12 shadow-2xl shadow-black/40 overflow-hidden"
          initial={
            reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }
          }
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={spring}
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
            <div className="shrink-0">
              <Eyebrow size="sm">Cold open</Eyebrow>
            </div>
            <span className="hidden md:inline text-paper/15 shrink-0">|</span>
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

        {/* Explainer slot — pauses timeline + surfaces a pedagogical card the
            first time each analysis step fires. Animates height to slot in
            between control bar and columns without shifting layout abruptly. */}
        <AnimatePresence initial={false}>
          {explainer && (
            <motion.div
              key="explainer-slot"
              layout
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden"
            >
              <Explainer step={explainer} durationMs={EXPLAINER_HOLD_MS} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Two-column body — call (left) + analysis (right) */}
        <div className="flex flex-col lg:flex-row items-stretch justify-center gap-3 lg:gap-4">
          <motion.div
            className="flex-1 max-w-[700px] w-full"
            initial={
              reducedMotion ? { opacity: 1, x: 0 } : { opacity: 0, x: -24 }
            }
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={spring}
          >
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
        </div>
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
