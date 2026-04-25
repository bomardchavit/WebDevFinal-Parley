'use client';

import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';

// Fixed full-viewport atmospheric stage:
// - Deep base gradient (near-black → ink → near-black)
// - Two drifting glow orbs that visibly track scroll position with spring lag
// - SVG film-grain texture overlaid at low opacity
// - Edge vignette that darkens the frame
//
// Sections render above this with semi-transparent backgrounds so the orbs
// glow through. The stage is always visible — the page sits on top of it.
export default function Atmosphere() {
  const reducedMotion = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, {
    stiffness: 60,
    damping: 28,
    restDelta: 0.001,
  });

  // Accent orb drifts on a diagonal across the page; cool orb counter-drifts.
  const orbAX = useTransform(smooth, [0, 1], ['10%', '78%']);
  const orbAY = useTransform(
    smooth,
    [0, 0.25, 0.55, 0.85, 1],
    ['18%', '42%', '70%', '52%', '38%'],
  );
  const orbBX = useTransform(smooth, [0, 1], ['82%', '22%']);
  const orbBY = useTransform(
    smooth,
    [0, 0.4, 0.8, 1],
    ['78%', '46%', '22%', '60%'],
  );

  return (
    <div
      aria-hidden
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
    >
      {/* Base deep vertical gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(to bottom, #05070A 0%, #0A0D12 35%, #0D1117 65%, #06080B 100%)',
        }}
      />

      {/* Drifting accent (red) orb */}
      <motion.div
        className="absolute"
        style={{
          left: orbAX,
          top: orbAY,
          width: '70vw',
          height: '70vw',
          maxWidth: '900px',
          maxHeight: '900px',
          transform: 'translate(-50%, -50%)',
          background:
            'radial-gradient(circle at center, rgba(139, 0, 0, 0.45) 0%, rgba(139, 0, 0, 0.18) 30%, rgba(139, 0, 0, 0.06) 55%, transparent 75%)',
          filter: 'blur(60px)',
          willChange: 'left, top',
        }}
      />

      {/* Drifting cool (context blue) orb */}
      <motion.div
        className="absolute"
        style={{
          left: orbBX,
          top: orbBY,
          width: '60vw',
          height: '60vw',
          maxWidth: '780px',
          maxHeight: '780px',
          transform: 'translate(-50%, -50%)',
          background:
            'radial-gradient(circle at center, rgba(91, 111, 185, 0.28) 0%, rgba(91, 111, 185, 0.08) 40%, transparent 70%)',
          filter: 'blur(70px)',
          willChange: 'left, top',
        }}
      />

      {/* Slow ambient breathing orb at center, gives "alive" feel even when still */}
      <motion.div
        className="absolute left-1/2 top-1/2"
        style={{
          width: '50vw',
          height: '50vw',
          maxWidth: '720px',
          maxHeight: '720px',
          transform: 'translate(-50%, -50%)',
          background:
            'radial-gradient(circle at center, rgba(139, 0, 0, 0.10) 0%, transparent 65%)',
          filter: 'blur(40px)',
        }}
        animate={
          reducedMotion ? undefined : { opacity: [0.4, 0.85, 0.4], scale: [1, 1.06, 1] }
        }
        transition={
          reducedMotion
            ? undefined
            : { duration: 9, repeat: Infinity, ease: 'easeInOut' }
        }
      />

      {/* Film grain — fixed SVG noise tile, multiplied subtly */}
      <div
        className="absolute inset-0 mix-blend-overlay"
        style={{
          opacity: 0.18,
          backgroundImage:
            "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.65 0'/></filter><rect width='220' height='220' filter='url(%23n)'/></svg>\")",
          backgroundSize: '220px 220px',
        }}
      />

      {/* Edge vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 100% 85% at 50% 50%, transparent 35%, rgba(0,0,0,0.55) 80%, rgba(0,0,0,0.85) 100%)',
        }}
      />
    </div>
  );
}
