'use client';

import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

type Props = {
  children: ReactNode;
  delay?: number;
  amount?: number;
  className?: string;
  // direction = 'up' (default) lifts content from below; 'fade' just fades.
  direction?: 'up' | 'fade';
};

// Wraps any block in a reveal-on-scroll animation. Used to give downstream
// editorial sections a sense of arrival even though they aren't independently
// designed for parallax.
export default function Reveal({
  children,
  delay = 0,
  amount = 0.05,
  className,
  direction = 'up',
}: Props) {
  const reducedMotion = useReducedMotion() ?? false;
  const initial = reducedMotion
    ? { opacity: 1, y: 0 }
    : direction === 'fade'
      ? { opacity: 0, y: 0 }
      : { opacity: 0, y: 32 };

  return (
    <motion.div
      className={className}
      initial={initial}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount }}
      transition={{
        duration: reducedMotion ? 0 : 0.7,
        delay: reducedMotion ? 0 : delay,
        ease: [0.16, 1, 0.3, 1], // custom ease — feels expensive
      }}
    >
      {children}
    </motion.div>
  );
}
