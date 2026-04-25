'use client';

import { useEffect, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import type { TranscriptLine } from './types';

type Props = { lines: TranscriptLine[]; highlightedLineId?: string | null };

export default function Transcript({ lines, highlightedLineId = null }: Props) {
  const reducedMotion = useReducedMotion() ?? false;
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to the bottom when a new line arrives so the visitor can
  // always see what was just said.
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
        {lines.map((line, idx) => {
          const isUser = line.speaker === 'user';
          const isHighlighted = highlightedLineId === line.id;
          const isLatest = idx === lines.length - 1;
          return (
            <motion.div
              key={line.id}
              initial={
                reducedMotion
                  ? { y: 0, opacity: 1 }
                  : { y: 16, opacity: 0, scale: 0.98 }
              }
              animate={{
                y: 0,
                opacity: 1,
                scale: 1,
              }}
              transition={
                reducedMotion
                  ? { duration: 0 }
                  : { type: 'spring', stiffness: 320, damping: 28 }
              }
              className={`pl-2 border-l-2 transition-colors duration-200 ${
                isHighlighted ? 'border-accent' : 'border-transparent'
              }`}
            >
              <div className={isUser ? 'opacity-70' : ''}>
                <span className="text-[10px] tracking-[0.22em] uppercase text-muted mr-2">
                  {isUser ? 'You' : 'Opposing'}
                </span>
                <motion.span
                  className={line.interim ? 'italic text-muted' : 'text-paper'}
                  // Briefly flash the latest line so the visitor's eye is
                  // drawn to it even if the panel is scrolled mid-arrival.
                  initial={
                    reducedMotion || !isLatest
                      ? { textShadow: '0 0 0 rgba(244, 239, 230, 0)' }
                      : { textShadow: '0 0 12px rgba(244, 239, 230, 0.55)' }
                  }
                  animate={{ textShadow: '0 0 0 rgba(244, 239, 230, 0)' }}
                  transition={{ duration: 1.4, ease: 'easeOut' }}
                >
                  {line.text}
                </motion.span>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
