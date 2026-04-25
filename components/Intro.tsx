'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

// Four-act cinematic pre-loader that plays once on initial page load.
//
//   ACT 1  VOID         (0–500ms)    pure black, single accent dot pulses to life
//   ACT 2  SCAN         (500–1000)   red horizontal line sweeps top→bottom
//   ACT 3  SYSTEM       (1000–1900)  console boot lines type in
//   ACT 4  WORDMARK     (1900–2700)  accent flash → PARLEY drops in massive with red glow
//   ACT 5  DISSOLVE     (2700–3400)  scale up + fade, hand off to hero
//
// Reduced-motion shortcut: void → wordmark → dissolve in ~1.1s total.
//
// Lifts body scroll lock on completion; absolute z-[100] above every other
// pinned element (ScrollProgress 50, SectionRail 40, CursorFollow 60).
type Phase = 'void' | 'scan' | 'system' | 'wordmark' | 'dissolve' | 'done';

const BOOT_LINES = [
  'Loading case file: Hawthorne v. Meridian Logistics',
  'Indexing 247 pages of discovery',
  'Connecting to CourtListener · Gemini 2.5 Flash',
  'Co-counsel ready',
];

const WORDMARK = 'PARLEY'.split('');

export default function Intro() {
  const reducedMotion = useReducedMotion() ?? false;
  const [phase, setPhase] = useState<Phase>('void');

  useEffect(() => {
    const schedule: { at: number; to: Phase }[] = reducedMotion
      ? [
          { at: 200, to: 'wordmark' },
          { at: 700, to: 'dissolve' },
          { at: 1100, to: 'done' },
        ]
      : [
          { at: 500, to: 'scan' },
          { at: 1000, to: 'system' },
          { at: 1900, to: 'wordmark' },
          { at: 2700, to: 'dissolve' },
          { at: 3400, to: 'done' },
        ];
    const timers = schedule.map(({ at, to }) =>
      window.setTimeout(() => setPhase(to), at),
    );
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [reducedMotion]);

  // Lock body scroll while the intro is on top
  useEffect(() => {
    if (phase === 'done') return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [phase]);

  return (
    <AnimatePresence>
      {phase !== 'done' && (
        <motion.div
          key="intro"
          className="fixed inset-0 z-[100] bg-black overflow-hidden flex items-center justify-center"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* ACT 1 — VOID dot */}
          <AnimatePresence>
            {phase === 'void' && (
              <motion.span
                key="void"
                aria-hidden
                className="absolute w-3 h-3 rounded-full bg-accent"
                style={{ boxShadow: '0 0 32px rgba(139, 0, 0, 0.85)' }}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: [0, 1.6, 1], opacity: [0, 1, 1] }}
                exit={{ opacity: 0, scale: 1.2 }}
                transition={{ duration: 0.45, ease: 'easeOut' }}
              />
            )}
          </AnimatePresence>

          {/* ACT 2 — SCAN line, top→bottom */}
          {phase === 'scan' && !reducedMotion && (
            <motion.div
              key="scan"
              aria-hidden
              className="absolute left-0 right-0 h-[2px] bg-accent"
              style={{ boxShadow: '0 0 32px rgba(139, 0, 0, 0.9)' }}
              initial={{ top: '-2px', opacity: 0.85 }}
              animate={{ top: '100%', opacity: 0.85 }}
              transition={{ duration: 0.5, ease: 'linear' }}
            />
          )}

          {/* ACT 3 — SYSTEM boot lines */}
          <AnimatePresence>
            {phase === 'system' && (
              <motion.div
                key="system"
                className="absolute inset-0 flex items-center justify-center px-8"
                exit={{ opacity: 0, transition: { duration: 0.2 } }}
              >
                <div className="font-mono text-[13px] text-paper/85 leading-loose w-full max-w-[640px]">
                  {BOOT_LINES.map((line, i) => (
                    <BootLine
                      key={line}
                      text={line}
                      appearAt={i * 0.16}
                      isLast={i === BOOT_LINES.length - 1}
                    />
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ACT 4+5 — WORDMARK + DISSOLVE */}
          <AnimatePresence>
            {(phase === 'wordmark' || phase === 'dissolve') && (
              <motion.div
                key="wordmark"
                className="absolute inset-0 flex flex-col items-center justify-center gap-7 px-6"
                animate={
                  phase === 'dissolve'
                    ? { scale: 1.06, opacity: 0 }
                    : { scale: 1, opacity: 1 }
                }
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              >
                {/* Background glow halo */}
                <motion.div
                  aria-hidden
                  className="absolute"
                  style={{
                    width: '70vw',
                    height: '70vw',
                    maxWidth: 1100,
                    maxHeight: 1100,
                    background:
                      'radial-gradient(circle, rgba(139, 0, 0, 0.42) 0%, rgba(139, 0, 0, 0.15) 35%, transparent 65%)',
                    filter: 'blur(60px)',
                  }}
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{
                    duration: reducedMotion ? 0 : 0.6,
                    ease: 'easeOut',
                  }}
                />
                {/* Wordmark — letters cascade */}
                <h1 className="relative font-serif font-medium text-[clamp(72px,14vw,200px)] leading-none text-paper tracking-tight">
                  {WORDMARK.map((ch, i) => (
                    <motion.span
                      key={i}
                      className="inline-block"
                      initial={
                        reducedMotion
                          ? { opacity: 1, y: 0, scale: 1 }
                          : { opacity: 0, y: 60, scale: 0.7 }
                      }
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{
                        type: 'spring',
                        stiffness: 380,
                        damping: 22,
                        delay: reducedMotion ? 0 : i * 0.06,
                      }}
                    >
                      {ch}
                    </motion.span>
                  ))}
                </h1>
                {/* Tagline */}
                <motion.p
                  className="relative font-serif italic text-[clamp(14px,1.5vw,20px)] text-paper/75 text-center"
                  initial={
                    reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: reducedMotion ? 0 : 0.5, duration: 0.5 }}
                >
                  An AI co-counsel for live legal negotiations
                </motion.p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* WORDMARK ENTRY FLASH — accent wash on the moment of letter drop */}
          {phase === 'wordmark' && !reducedMotion && (
            <motion.div
              aria-hidden
              className="absolute inset-0 bg-accent pointer-events-none"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0.4, 0] }}
              transition={{ duration: 0.2, ease: 'linear' }}
            />
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function BootLine({
  text,
  appearAt,
  isLast,
}: {
  text: string;
  appearAt: number;
  isLast: boolean;
}) {
  const [shown, setShown] = useState('');
  const [done, setDone] = useState(false);
  useEffect(() => {
    const start = window.setTimeout(() => {
      let i = 0;
      const tick = window.setInterval(() => {
        i++;
        setShown(text.slice(0, i));
        if (i >= text.length) {
          window.clearInterval(tick);
          setDone(true);
        }
      }, 16);
    }, appearAt * 1000);
    return () => window.clearTimeout(start);
  }, [text, appearAt]);

  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: appearAt, duration: 0.18 }}
      className="flex gap-3"
    >
      <span className={isLast && done ? 'text-accent' : 'text-accent/85'}>▸</span>
      <span className="text-paper/90">
        {shown}
        {!done && (
          <span className="inline-block w-[7px] h-[1em] bg-accent/80 ml-[1px] align-text-bottom animate-pulse" />
        )}
      </span>
    </motion.div>
  );
}
