'use client';

import { useEffect, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';

// Soft accent dot tracking the cursor with spring lag.
// - Hidden on touch devices and when reduced motion is preferred
// - Halo expands on interactive elements (a, button, role=button, [data-cursor-grow])
// - Halo hides over text inputs/textareas so it doesn't fight typing
export default function CursorFollow() {
  const reducedMotion = useReducedMotion() ?? false;
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 220, damping: 22, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 220, damping: 22, mass: 0.6 });
  const [enabled, setEnabled] = useState(false);
  const [variant, setVariant] = useState<'idle' | 'interactive' | 'text'>('idle');

  useEffect(() => {
    if (reducedMotion) return;
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!mq.matches) return;
    setEnabled(true);

    const move = (e: MouseEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const tag = target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || target.isContentEditable) {
        setVariant('text');
        return;
      }
      const interactive = target.closest(
        'a, button, [role="button"], [role="tab"], [data-cursor-grow]',
      );
      setVariant(interactive ? 'interactive' : 'idle');
    };
    window.addEventListener('mousemove', move);
    return () => window.removeEventListener('mousemove', move);
  }, [x, y, reducedMotion]);

  if (!enabled) return null;

  const haloSize =
    variant === 'interactive' ? 380 : variant === 'text' ? 0 : 240;
  const haloOpacity = variant === 'text' ? 0 : 1;
  const dotScale = variant === 'interactive' ? 1.6 : variant === 'text' ? 0 : 1;

  return (
    <>
      {/* Soft glow halo */}
      <motion.div
        aria-hidden
        className="fixed top-0 left-0 pointer-events-none z-[60]"
        style={{
          x: sx,
          y: sy,
          background:
            'radial-gradient(circle at center, rgba(139, 0, 0, 0.20) 0%, transparent 60%)',
          mixBlendMode: 'screen',
        }}
        animate={{
          width: haloSize,
          height: haloSize,
          marginLeft: -haloSize / 2,
          marginTop: -haloSize / 2,
          opacity: haloOpacity,
        }}
        transition={{ type: 'spring', stiffness: 240, damping: 28 }}
      />
      {/* Crisp dot */}
      <motion.div
        aria-hidden
        className="fixed top-0 left-0 pointer-events-none z-[60]"
        style={{
          x,
          y,
          width: 6,
          height: 6,
          marginLeft: -3,
          marginTop: -3,
          borderRadius: '9999px',
          background: '#8B0000',
          boxShadow: '0 0 12px rgba(139, 0, 0, 0.6)',
        }}
        animate={{ scale: dotScale }}
        transition={{ type: 'spring', stiffness: 360, damping: 24 }}
      />
    </>
  );
}
