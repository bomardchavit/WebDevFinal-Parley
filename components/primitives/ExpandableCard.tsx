'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useState, type KeyboardEvent, type ReactNode } from 'react';

type Props = {
  title: string;
  preview: string;
  children: ReactNode;
  defaultOpen?: boolean;
};

export default function ExpandableCard({
  title,
  preview,
  children,
  defaultOpen = false,
}: Props) {
  const reducedMotion = useReducedMotion() ?? false;
  const [open, setOpen] = useState(defaultOpen);

  const toggle = () => setOpen((o) => !o);
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggle();
    }
  };

  const layoutTransition = reducedMotion
    ? { duration: 0 }
    : ({ type: 'spring', stiffness: 260, damping: 32 } as const);
  const fadeTransition = reducedMotion ? { duration: 0 } : { duration: 0.2 };

  return (
    <motion.div
      layout
      transition={layoutTransition}
      role="button"
      tabIndex={0}
      aria-expanded={open}
      onClick={toggle}
      onKeyDown={onKey}
      whileHover={
        reducedMotion ? undefined : { y: -2 }
      }
      className="rounded-xl px-4 py-4 cursor-pointer backdrop-blur-sm bg-ink/40 border border-paper/10 hover:border-paper/25 hover:bg-ink/55 hover:shadow-lg hover:shadow-black/40 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <motion.div layout="position" className="flex flex-col gap-1">
        <div className="font-sans font-semibold text-[16px] text-paper leading-snug">
          {title}
        </div>

        <AnimatePresence initial={false} mode="wait">
          {!open && (
            <motion.p
              key="preview"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={fadeTransition}
              className="font-sans text-[14px] text-muted leading-snug line-clamp-2"
            >
              {preview}
            </motion.p>
          )}
        </AnimatePresence>
      </motion.div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="body"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={fadeTransition}
            className="mt-3"
          >
            <div className="font-sans text-[14px] leading-relaxed text-paper/90 space-y-2.5">
              {children}
            </div>
            <div className="mt-4 text-[10px] tracking-[0.22em] uppercase text-muted">
              Click to collapse
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
