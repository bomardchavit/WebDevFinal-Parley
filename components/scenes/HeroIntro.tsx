'use client';

import { useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { ChevronDown } from 'lucide-react';

const HEADLINE_WORDS = [
  { text: 'Your', accent: false },
  { text: 'evidence', accent: false },
  { text: "shouldn't", accent: false },
  { text: 'arrive', accent: false },
  { text: 'late.', accent: true },
];

const FEATURE_TICKS = [
  {
    label: 'Live transcript',
    tone: 'verified' as const,
    detail: 'Word-by-word as opposing speaks. No buffer, no batch.',
  },
  {
    label: 'Claim extraction',
    tone: 'context' as const,
    detail:
      'Gemini 2.5 Flash with forced JSON — every factual assertion, structured.',
  },
  {
    label: 'Counter-evidence',
    tone: 'disputed' as const,
    detail: 'pgvector + CourtListener. The contradicting record, in seconds.',
  },
];

const TONE_DOT: Record<'verified' | 'context' | 'disputed', string> = {
  verified: 'bg-verified',
  context: 'bg-context',
  disputed: 'bg-disputed',
};

export default function HeroIntro() {
  const reducedMotion = useReducedMotion() ?? false;
  const sectionRef = useRef<HTMLElement>(null);
  const spring = reducedMotion
    ? { duration: 0 }
    : ({ type: 'spring', stiffness: 360, damping: 32 } as const);

  // Exit parallax — as the hero scrolls out, the content scales slightly,
  // translates up, and fades. Pin-feel without sticky positioning.
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  // Softened in audit pass — Atmosphere drifts on the same scroll, so a
  // smaller hero parallax avoids dueling motion. Just enough to feel parallax-y.
  const heroScale = useTransform(
    scrollYProgress,
    [0, 1],
    reducedMotion ? [1, 1] : [1, 0.96],
  );
  const heroY = useTransform(
    scrollYProgress,
    [0, 1],
    reducedMotion ? ['0%', '0%'] : ['0%', '-6%'],
  );
  const heroOpacity = useTransform(
    scrollYProgress,
    [0, 0.6, 1],
    reducedMotion ? [1, 1, 1] : [1, 0.6, 0],
  );

  const fade = (delay: number) => ({
    initial: reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    transition: { ...spring, delay: reducedMotion ? 0 : delay },
  });

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="relative min-h-screen flex flex-col text-paper overflow-hidden"
    >
      {/* Faint vertical center rule — Atmosphere component provides the rest */}
      <div
        aria-hidden
        className="absolute top-0 bottom-0 left-1/2 w-px bg-hairline/40 pointer-events-none"
      />

      {/* Tuning-in intro overlay — a brief mono "session initializing" wash
          that dissolves to reveal the hero. Cinematic boot. */}
      {!reducedMotion && (
        <motion.div
          aria-hidden
          className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none"
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 0.6, delay: 1.4, ease: 'easeIn' }}
          style={{ background: 'rgba(5, 7, 10, 0.95)' }}
        >
          <motion.span
            className="font-serif italic text-[18px] text-paper/80 flex items-center gap-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 1, 0] }}
            transition={{ duration: 1.6, times: [0, 0.15, 0.85, 1], delay: 0.1 }}
          >
            <motion.span
              className="inline-block w-2 h-2 rounded-full bg-accent"
              style={{ boxShadow: '0 0 16px rgba(139, 0, 0, 0.7)' }}
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 0.8, repeat: Infinity, ease: 'easeInOut' }}
            />
            Initializing session — listening
          </motion.span>
        </motion.div>
      )}

      {/* Top chrome */}
      <header className="relative z-10 flex items-baseline justify-between gap-3 px-8 pt-8">
        <div className="flex items-baseline gap-3">
          <span className="font-serif text-[22px] leading-none text-paper">
            Parley
          </span>
          <span className="font-serif italic text-[13px] text-paper/55">
            v0.1, showcase build
          </span>
        </div>
        <span className="hidden md:inline font-serif italic text-[13px] text-paper/55">
          Hawthorne v. Meridian Logistics
        </span>
      </header>

      {/* Hero body — wrapped in parallax container */}
      <motion.div
        style={{ scale: heroScale, y: heroY, opacity: heroOpacity }}
        className="relative z-10 flex-1 flex items-center justify-center px-8"
      >
        <div className="w-full max-w-[960px] text-center">
          {/* Eyebrow — pulsing accent dot + serif italic editorial line */}
          <motion.div
            {...fade(0)}
            className="flex items-center justify-center gap-3 mb-8"
          >
            <motion.span
              aria-hidden
              className="block w-2 h-2 rounded-full bg-accent shrink-0"
              style={{ boxShadow: '0 0 16px rgba(139, 0, 0, 0.7)' }}
              animate={
                reducedMotion ? { opacity: 0.85 } : { opacity: [0.45, 1, 0.45] }
              }
              transition={
                reducedMotion
                  ? undefined
                  : { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
              }
            />
            <span className="font-serif italic text-[16px] text-paper/80 leading-none">
              An AI co-counsel for live legal negotiations
            </span>
          </motion.div>

          {/* Headline — character stagger. Each word renders as a span of
              chars; chars spring up sequentially across the whole line for an
              even cadence regardless of word length. */}
          <h1 className="font-serif font-medium text-[clamp(44px,8.5vw,104px)] leading-[1.02] tracking-[-0.02em] text-paper mb-10">
            {(() => {
              let charIndex = 0;
              return HEADLINE_WORDS.map((word, wi) => {
                const isLastWord = wi === HEADLINE_WORDS.length - 1;
                // For the accent word ("late."), render "late" with underline +
                // its trailing period as separate chars so the period falls last.
                const chars = word.accent
                  ? ['l', 'a', 't', 'e', '.']
                  : word.text.split('');
                const wordSpan = (
                  <span
                    key={wi}
                    className={`inline-block whitespace-nowrap ${
                      isLastWord ? '' : 'mr-[0.22em]'
                    }`}
                  >
                    {chars.map((ch, ci) => {
                      const i = charIndex++;
                      const isAccentRun = word.accent && ci < 4; // l-a-t-e
                      return (
                        <motion.span
                          key={ci}
                          className={
                            isAccentRun
                              ? 'inline-block underline decoration-accent decoration-[3px] underline-offset-[8px]'
                              : 'inline-block'
                          }
                          initial={
                            reducedMotion
                              ? { opacity: 1, y: 0 }
                              : { opacity: 0, y: 28 }
                          }
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            ...spring,
                            delay: reducedMotion ? 0 : 0.18 + i * 0.03,
                          }}
                        >
                          {ch}
                        </motion.span>
                      );
                    })}
                  </span>
                );
                return wordSpan;
              });
            })()}
          </h1>

          {/* Subhead */}
          <motion.p
            {...fade(0.95)}
            className="font-sans text-[clamp(16px,1.6vw,20px)] leading-[1.55] text-paper/85 max-w-[680px] mx-auto mb-8"
          >
            Parley listens to a live call, extracts every factual claim
            opposing counsel makes, and surfaces the documents that disprove
            them — in real time.
          </motion.p>

          {/* Feature ticks (hoverable, with tooltip) */}
          <motion.div
            {...fade(1.25)}
            className="flex flex-wrap items-center justify-center gap-x-2 gap-y-2"
          >
            {FEATURE_TICKS.map((tick) => (
              <FeatureTick key={tick.label} tick={tick} reducedMotion={reducedMotion} />
            ))}
          </motion.div>
        </div>
      </motion.div>

      {/* Bottom: scroll cue */}
      <motion.div
        {...fade(1.6)}
        className="relative z-10 pb-10 flex flex-col items-center gap-2 text-muted"
      >
        <span className="font-serif italic text-[14px] text-paper/65">
          Scroll to enter the call
        </span>
        <motion.div
          animate={reducedMotion ? undefined : { y: [0, 4, 0] }}
          transition={
            reducedMotion
              ? undefined
              : { duration: 2, repeat: Infinity, ease: 'easeInOut' }
          }
        >
          <ChevronDown size={18} />
        </motion.div>
      </motion.div>
    </section>
  );
}

function FeatureTick({
  tick,
  reducedMotion,
}: {
  tick: (typeof FEATURE_TICKS)[number];
  reducedMotion: boolean;
}) {
  const [hovered, setHovered] = useState(false);
  return (
    <span
      className="relative px-3.5 py-1.5 rounded-full border border-paper/12 bg-paper/[0.02] hover:border-paper/30 hover:bg-paper/[0.06] transition-colors cursor-default"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      tabIndex={0}
    >
      <span className="flex items-center gap-2 font-sans text-[13px] text-paper/85">
        <span className={`w-1.5 h-1.5 rounded-full ${TONE_DOT[tick.tone]}`} aria-hidden />
        {tick.label}
      </span>
      <AnimatePresence>
        {hovered && (
          <motion.span
            role="tooltip"
            className="absolute left-1/2 -translate-x-1/2 top-[calc(100%+8px)] z-20 w-[260px] rounded-md border border-hairline bg-ink/95 backdrop-blur-sm px-3 py-2 font-sans text-[12px] leading-[1.45] text-paper text-left normal-case tracking-normal shadow-xl shadow-black/50"
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.15 }}
          >
            {tick.detail}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
