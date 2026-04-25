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
  const inView = useInView(ref, { once: true, amount: 0.3 });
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
    <section id="aftermath" className="relative text-paper py-32 px-8 overflow-hidden">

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
          <span
            className="block w-[3px] h-[18px] rounded-sm bg-accent shrink-0"
            style={{ boxShadow: '0 0 12px rgba(139, 0, 0, 0.5)' }}
            aria-hidden
          />
          <span className="font-serif italic text-[16px] text-paper">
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
              className="border-t border-paper/15 pt-5"
            >
              <div className="flex items-center gap-2 mb-3">
                <span
                  className={`w-2 h-2 rounded-full ${TONE_DOT[stat.tone]}`}
                  aria-hidden
                />
                <span className="font-serif italic text-[14px] text-paper/85">
                  {stat.label}
                </span>
              </div>
              <div className="font-serif text-[64px] leading-none text-paper mb-3">
                <Counter to={stat.value} reducedMotion={reducedMotion} />
              </div>
              <p className="font-sans text-[14px] leading-[1.5] text-paper/65">
                {stat.detail}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
