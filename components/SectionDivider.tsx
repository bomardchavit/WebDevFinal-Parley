'use client';

import { motion, useReducedMotion } from 'framer-motion';

type Props = {
  eyebrow?: string;
  align?: 'left' | 'center';
};

// Animated horizontal hairline that draws itself across the section as it
// enters view. Gives every section a confident "curtain rises" moment.
export default function SectionDivider({ eyebrow, align = 'center' }: Props) {
  const reducedMotion = useReducedMotion() ?? false;

  return (
    <div
      className={`relative w-full flex items-center gap-4 ${
        align === 'center' ? 'justify-center' : 'justify-start'
      }`}
    >
      {align === 'left' && eyebrow && (
        <span className="font-mono text-[10px] tracking-[0.28em] uppercase text-muted shrink-0">
          {eyebrow}
        </span>
      )}
      <motion.span
        aria-hidden
        className="block h-px bg-hairline origin-left"
        style={{ flex: align === 'center' ? '0 1 120px' : '1 1 auto' }}
        initial={reducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{
          duration: reducedMotion ? 0 : 0.9,
          ease: [0.16, 1, 0.3, 1],
        }}
      />
      {align === 'center' && eyebrow && (
        <span className="font-mono text-[10px] tracking-[0.28em] uppercase text-muted whitespace-nowrap">
          {eyebrow}
        </span>
      )}
      {align === 'center' && (
        <motion.span
          aria-hidden
          className="block h-px bg-hairline origin-right"
          style={{ flex: '0 1 120px' }}
          initial={reducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{
            duration: reducedMotion ? 0 : 0.9,
            delay: reducedMotion ? 0 : 0.1,
            ease: [0.16, 1, 0.3, 1],
          }}
        />
      )}
    </div>
  );
}
