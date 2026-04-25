'use client';

import { useEffect, useState } from 'react';
import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  animate,
} from 'framer-motion';
import { useRef } from 'react';

type Stat = {
  value: number;
  label: string;
  detail: string;
  tone: 'alert' | 'evidence' | 'verdict';
};

const STATS: Stat[] = [
  {
    value: 2,
    label: 'Claims caught',
    detail: 'Safety violations · Wrongful termination',
    tone: 'alert',
  },
  {
    value: 2,
    label: 'Documents surfaced',
    detail: 'OSHA inspection · Employment contract',
    tone: 'evidence',
  },
  {
    value: 1,
    label: 'Verdict rendered',
    detail: 'Disputed — primary settlement framing',
    tone: 'verdict',
  },
];

const TONE_DOT: Record<Stat['tone'], string> = {
  alert: 'bg-accent',
  evidence: 'bg-context',
  verdict: 'bg-disputed',
};

function Counter({ to, reducedMotion }: { to: number; reducedMotion: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const mv = useMotionValue(reducedMotion ? to : 0);
  const [display, setDisplay] = useState(reducedMotion ? to : 0);

  useEffect(() => {
    if (!inView || reducedMotion) return;
    const controls = animate(mv, to, {
      duration: 0.9,
      ease: 'easeOut',
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, to, mv, reducedMotion]);

  return (
    <span ref={ref} className="tabular-nums">
      {display}
    </span>
  );
}

export default function Aftermath() {
  const reducedMotion = useReducedMotion() ?? false;
  const spring = reducedMotion
    ? { duration: 0 }
    : ({ type: 'spring', stiffness: 360, damping: 32 } as const);

  return (
    <section className="relative bg-ink text-paper py-32 px-8 overflow-hidden">
      {/* Shadowy backdrop with a soft spotlight on the pull-quote */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 55% 60% at 30% 35%, rgba(21, 27, 36, 1) 0%, rgba(13, 17, 23, 1) 60%, rgba(5, 7, 10, 1) 100%)',
        }}
      />
      {/* Subtle accent glow behind the pull-quote */}
      <div
        aria-hidden
        className="absolute pointer-events-none"
        style={{
          top: '20%',
          left: 0,
          width: '40%',
          height: '40%',
          background:
            'radial-gradient(ellipse 60% 60% at 0% 50%, rgba(139, 0, 0, 0.12) 0%, rgba(139, 0, 0, 0) 75%)',
        }}
      />
      {/* Edge vignette */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 85% 75% at 50% 50%, transparent 55%, rgba(0,0,0,0.55) 100%)',
        }}
      />
      {/* Top fade — bleeds from cold-open */}
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-24 pointer-events-none"
        style={{
          background:
            'linear-gradient(to bottom, rgba(13, 17, 23, 1) 0%, rgba(13, 17, 23, 0) 100%)',
        }}
      />
      {/* Bottom fade — bleeds into the next section */}
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-24 pointer-events-none"
        style={{
          background:
            'linear-gradient(to top, rgba(13, 17, 23, 1) 0%, rgba(13, 17, 23, 0) 100%)',
        }}
      />

      <div className="relative z-10 max-w-[1080px] mx-auto">
        {/* Eyebrow */}
        <motion.div
          initial={
            reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }
          }
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={spring}
          className="flex items-center gap-2 mb-8"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-accent" aria-hidden />
          <span className="font-mono text-[11px] tracking-[0.28em] uppercase text-muted">
            In thirty seconds
          </span>
        </motion.div>

        {/* Pull-quote */}
        <motion.blockquote
          initial={
            reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }
          }
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ ...spring, delay: reducedMotion ? 0 : 0.1 }}
          className="border-l-2 border-accent pl-8 mb-20"
        >
          <p className="font-serif font-medium text-[clamp(28px,4.6vw,56px)] leading-[1.15] tracking-[-0.01em] text-paper">
            Two claims caught. Two contradictions surfaced. One{' '}
            <span className="whitespace-nowrap">$4.2&thinsp;million</span> ask,
            disputed in evidence — before opposing finished the sentence.
          </p>
        </motion.blockquote>

        {/* Stats row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-6">
          {STATS.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={
                reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }
              }
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ ...spring, delay: reducedMotion ? 0 : 0.15 + i * 0.08 }}
              className="border-t border-hairline pt-5"
            >
              <div className="flex items-center gap-2 mb-3">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${TONE_DOT[stat.tone]}`}
                  aria-hidden
                />
                <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-muted">
                  {stat.label}
                </span>
              </div>
              <div className="font-serif text-[64px] leading-none text-paper mb-3">
                <Counter to={stat.value} reducedMotion={reducedMotion} />
              </div>
              <p className="font-sans text-[13px] leading-[1.5] text-muted">
                {stat.detail}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
