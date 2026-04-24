'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import type { TranscriptLine } from './types';

type Props = { lines: TranscriptLine[]; highlightedLineId?: string | null };

export default function Transcript({ lines, highlightedLineId = null }: Props) {
  const reducedMotion = useReducedMotion() ?? false;
  const transition = reducedMotion ? { duration: 0 } : { duration: 0.25 };

  return (
    <div className="font-mono text-[13px] leading-[1.5] overflow-y-auto flex-1 flex flex-col gap-3 pr-1">
      <AnimatePresence initial={false}>
        {lines.map((line) => {
          const isUser = line.speaker === 'user';
          const isHighlighted = highlightedLineId === line.id;
          return (
            <motion.div
              key={line.id}
              initial={{ y: 8, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={transition}
              className={`pl-2 border-l-2 transition-colors duration-200 ${
                isHighlighted ? 'border-accent' : 'border-transparent'
              }`}
            >
              <div className={isUser ? 'opacity-70' : ''}>
                <span className="text-[10px] tracking-[0.22em] uppercase text-muted mr-2">
                  {isUser ? 'You' : 'Opposing'}
                </span>
                <span className={line.interim ? 'italic text-muted' : 'text-paper'}>
                  {line.text}
                </span>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
