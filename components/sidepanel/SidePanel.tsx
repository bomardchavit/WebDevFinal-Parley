'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import type { SidePanelState } from './types';
import BluffMeter from './BluffMeter';
import Transcript from './Transcript';
import CounterEvidenceCard from './CounterEvidenceCard';
import FactCheckAlert from './FactCheckAlert';

type SidePanelProps = {
  state: SidePanelState;
  mode: 'scripted' | 'live';
  onCardClick?: (id: string) => void;
};

const HAIRLINE = '#2A3240';
const MUTED = '#6B6B6B';

export default function SidePanel({ state, mode }: SidePanelProps) {
  const reducedMotion = useReducedMotion() ?? false;
  const modeLabel = mode === 'scripted' ? 'Scripted demo' : 'Live API';

  const cardSpring = reducedMotion
    ? { duration: 0 }
    : ({ type: 'spring', stiffness: 400, damping: 32 } as const);
  const fadeExit = { opacity: 0, transition: { duration: reducedMotion ? 0 : 0.15 } };

  return (
    <aside className="w-[380px] bg-card border border-hairline rounded-2xl p-4 flex flex-col text-paper shadow-xl shadow-black/30">
      <div className="h-[88px] shrink-0">
        <BluffMeter sample={state.currentBluff} />
      </div>

      <div className="h-px bg-hairline my-3 shrink-0" />

      <div className="flex-1 min-h-[180px] flex flex-col">
        <Transcript lines={state.transcript} />
      </div>

      {state.evidence.length > 0 && (
        <>
          <div className="h-px bg-hairline my-3 shrink-0" />
          <div className="flex flex-col gap-3">
            <AnimatePresence initial={false}>
              {state.evidence.map((e) => (
                <motion.div
                  key={e.id}
                  className="border rounded-xl px-3 py-2"
                  initial={{ opacity: 0, x: 40, borderColor: HAIRLINE }}
                  animate={{ opacity: 1, x: 0, borderColor: HAIRLINE }}
                  exit={fadeExit}
                  transition={cardSpring}
                  whileHover={
                    reducedMotion ? undefined : { y: -2, borderColor: MUTED }
                  }
                >
                  <CounterEvidenceCard data={e} />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </>
      )}

      {state.verdicts.length > 0 && (
        <>
          <div className="h-px bg-hairline my-3 shrink-0" />
          <div className="flex flex-col gap-3">
            <AnimatePresence initial={false}>
              {state.verdicts.map((v) => (
                <motion.div
                  key={v.id}
                  initial={{ opacity: 0, x: 40 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={fadeExit}
                  transition={cardSpring}
                >
                  <FactCheckAlert data={v} />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </>
      )}

      <div className="h-px bg-hairline mt-3 mb-2 shrink-0" />
      <div className="flex items-center justify-center gap-2">
        {mode === 'live' ? (
          <motion.span
            aria-hidden
            className="w-[6px] h-[6px] rounded-full bg-verified"
            animate={reducedMotion ? undefined : { scale: [1, 1.2, 1] }}
            transition={
              reducedMotion
                ? undefined
                : { duration: 2, repeat: Infinity, ease: 'easeInOut' }
            }
          />
        ) : (
          <span aria-hidden className="w-[6px] h-[6px] rounded-full bg-muted" />
        )}
        <span className="text-[10px] tracking-[0.22em] uppercase text-muted">
          {modeLabel}
        </span>
      </div>
    </aside>
  );
}
