'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

const HEADLINE_WORDS = [
  { text: 'Your', accent: false },
  { text: 'evidence', accent: false },
  { text: "shouldn't", accent: false },
  { text: 'arrive', accent: false },
  { text: 'late.', accent: true },
];

export default function HeroIntro() {
  const reducedMotion = useReducedMotion() ?? false;
  const spring = reducedMotion
    ? { duration: 0 }
    : ({ type: 'spring', stiffness: 360, damping: 32 } as const);

  const fade = (delay: number) => ({
    initial: reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    transition: { ...spring, delay: reducedMotion ? 0 : delay },
  });

  return (
    <section className="relative min-h-screen flex flex-col bg-ink text-paper overflow-hidden">
      {/* Layered backdrop: deep ink → card */}
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-b from-ink via-ink to-card pointer-events-none"
      />
      {/* Faint vertical rule down the center, signals "structured" */}
      <div
        aria-hidden
        className="absolute top-0 bottom-0 left-1/2 w-px bg-hairline/40 pointer-events-none"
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

      {/* Hero body */}
      <div className="relative z-10 flex-1 flex items-center justify-center px-8">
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

          {/* Caption row: three feature ticks */}
          <motion.div
            {...fade(1.25)}
            className="flex flex-wrap items-center justify-center gap-x-8 gap-y-2 font-mono text-[11px] tracking-[0.18em] uppercase text-muted"
          >
            <span className="flex items-center gap-2">
              <span className="w-1 h-1 rounded-full bg-verified" aria-hidden />
              Live transcript
            </span>
            <span className="flex items-center gap-2">
              <span className="w-1 h-1 rounded-full bg-context" aria-hidden />
              Claim extraction
            </span>
            <span className="flex items-center gap-2">
              <span className="w-1 h-1 rounded-full bg-disputed" aria-hidden />
              Counter-evidence
            </span>
          </motion.div>
        </div>
      </div>

      {/* Bottom: scroll cue */}
      <motion.div
        {...fade(1.6)}
        className="relative z-10 pb-10 flex flex-col items-center gap-2 text-muted"
      >
        <span className="font-mono text-[10px] tracking-[0.28em] uppercase">
          Watch a 30-second negotiation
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
