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
  const heroScale = useTransform(
    scrollYProgress,
    [0, 1],
    reducedMotion ? [1, 1] : [1, 0.92],
  );
  const heroY = useTransform(
    scrollYProgress,
    [0, 1],
    reducedMotion ? ['0%', '0%'] : ['0%', '-12%'],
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
      className="relative min-h-screen flex flex-col bg-ink text-paper overflow-hidden"
    >
      {/* Shadowy backdrop: deep ink with a soft spotlight pulled toward the
          headline. Layered: base radial spotlight, edge vignette, ambient
          accent glow, faint center rule. */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 65% 55% at 50% 45%, rgba(21, 27, 36, 1) 0%, rgba(13, 17, 23, 1) 55%, rgba(5, 7, 10, 1) 100%)',
        }}
      />
      {/* Soft accent ambient glow — barely perceptible red tint from below */}
      <motion.div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-[60%] pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 50% 50% at 50% 100%, rgba(139, 0, 0, 0.18) 0%, rgba(139, 0, 0, 0) 70%)',
        }}
        animate={
          reducedMotion
            ? undefined
            : { opacity: [0.7, 1, 0.7] }
        }
        transition={
          reducedMotion
            ? undefined
            : { duration: 6, repeat: Infinity, ease: 'easeInOut' }
        }
      />
      {/* Edge vignette */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 80% 70% at 50% 50%, transparent 50%, rgba(0,0,0,0.65) 100%)',
        }}
      />
      {/* Faint vertical center rule */}
      <div
        aria-hidden
        className="absolute top-0 bottom-0 left-1/2 w-px bg-hairline/40 pointer-events-none"
      />
      {/* Bottom fade — bleeds smoothly into the cold-open section */}
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-32 pointer-events-none"
        style={{
          background:
            'linear-gradient(to top, rgba(13, 17, 23, 1) 0%, rgba(13, 17, 23, 0) 100%)',
        }}
      />

      {/* Top chrome */}
      <header className="relative z-10 flex items-baseline justify-between gap-3 px-8 pt-8">
        <div className="flex items-baseline gap-3">
          <span className="font-serif text-[22px] leading-none text-paper">
            Parley
          </span>
          <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-muted">
            v0.1 · showcase build
          </span>
        </div>
        <span className="hidden md:inline font-mono text-[10px] tracking-[0.22em] uppercase text-muted">
          Hawthorne v. Meridian Logistics
        </span>
      </header>

      {/* Hero body — wrapped in parallax container */}
      <motion.div
        style={{ scale: heroScale, y: heroY, opacity: heroOpacity }}
        className="relative z-10 flex-1 flex items-center justify-center px-8"
      >
        <div className="w-full max-w-[960px] text-center">
          {/* Eyebrow */}
          <motion.div
            {...fade(0)}
            className="flex items-center justify-center gap-2 mb-8"
          >
            <motion.span
              aria-hidden
              className="w-1.5 h-1.5 rounded-full bg-accent"
              animate={
                reducedMotion ? { opacity: 0.8 } : { opacity: [0.4, 1, 0.4] }
              }
              transition={
                reducedMotion
                  ? undefined
                  : { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
              }
            />
            <span className="font-mono text-[11px] tracking-[0.28em] uppercase text-muted">
              AI co-counsel · live legal negotiations
            </span>
          </motion.div>

          {/* Headline — word stagger */}
          <h1 className="font-serif font-medium text-[clamp(44px,8.5vw,104px)] leading-[1.02] tracking-[-0.02em] text-paper mb-10">
            {HEADLINE_WORDS.map((word, i) => (
              <motion.span
                key={i}
                className="inline-block mr-[0.22em]"
                initial={
                  reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 }
                }
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  ...spring,
                  delay: reducedMotion ? 0 : 0.18 + i * 0.08,
                }}
              >
                {word.accent ? (
                  <>
                    <span className="underline decoration-accent decoration-[3px] underline-offset-[8px]">
                      late
                    </span>
                    .
                  </>
                ) : (
                  word.text
                )}
              </motion.span>
            ))}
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
        <span className="font-mono text-[10px] tracking-[0.28em] uppercase">
          Scroll to scrub the negotiation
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
      className="relative px-3 py-1.5 rounded-full border border-hairline/60 hover:border-muted hover:bg-card/40 transition-colors cursor-default"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      tabIndex={0}
    >
      <span className="flex items-center gap-2 font-mono text-[11px] tracking-[0.18em] uppercase text-muted">
        <span className={`w-1 h-1 rounded-full ${TONE_DOT[tick.tone]}`} aria-hidden />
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
