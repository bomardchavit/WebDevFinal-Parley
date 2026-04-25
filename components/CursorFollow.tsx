'use client';

import { useEffect, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';

// Soft accent dot tracking the cursor with spring lag. Hidden on touch
// devices (no hover capability) and when reduced motion is preferred.
export default function CursorFollow() {
  const reducedMotion = useReducedMotion() ?? false;
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 220, damping: 22, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 220, damping: 22, mass: 0.6 });
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (reducedMotion) return;
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!mq.matches) return;
    setEnabled(true);
    const move = (e: MouseEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
    };
    window.addEventListener('mousemove', move);
    return () => window.removeEventListener('mousemove', move);
  }, [x, y, reducedMotion]);

  if (!enabled) return null;

  return (
    <>
      {/* Soft glow */}
      <motion.div
        aria-hidden
        className="fixed top-0 left-0 pointer-events-none z-[60]"
        style={{
          x: sx,
          y: sy,
          width: 240,
          height: 240,
          marginLeft: -120,
          marginTop: -120,
          background:
            'radial-gradient(circle at center, rgba(139, 0, 0, 0.18) 0%, transparent 60%)',
          mixBlendMode: 'screen',
        }}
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
      />
    </>
  );
}
