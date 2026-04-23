'use client';

import { motion, useReducedMotion } from 'framer-motion';

const DOT = 'w-1.5 h-1.5 rounded-full bg-muted/70';

export default function LoadingDots() {
  const reducedMotion = useReducedMotion();

  if (reducedMotion) {
    return (
      <span className="inline-flex items-center gap-1" aria-hidden>
        <span className={`${DOT} opacity-70`} />
        <span className={`${DOT} opacity-70`} />
        <span className={`${DOT} opacity-70`} />
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1" aria-hidden>
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className={DOT}
          initial={{ opacity: 0.3 }}
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{
            duration: 1.2,
            repeat: Infinity,
            delay: i * 0.15,
            ease: 'easeInOut',
          }}
        />
      ))}
    </span>
  );
}
