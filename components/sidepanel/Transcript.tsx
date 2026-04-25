'use client';

import { useEffect, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import type { TranscriptLine } from './types';

type Props = { lines: TranscriptLine[]; highlightedLineId?: string | null };

export default function Transcript({ lines, highlightedLineId = null }: Props) {
  const reducedMotion = useReducedMotion() ?? false;
  const transition = reducedMotion ? { duration: 0 } : { duration: 0.25 };
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to the bottom when a new line arrives so the visitor can
  // always see what was just said. Without this, lines pile up off-screen
  // since the column has its own overflow-y-auto.
  const lastLineId = lines[lines.length - 1]?.id ?? null;
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  }, [lastLineId, reducedMotion]);

  return (
    <div
      ref={scrollRef}
      className="font-mono text-[13px] leading-[1.5] overflow-y-auto flex-1 flex flex-col gap-3 pr-1 scroll-smooth"
    >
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
