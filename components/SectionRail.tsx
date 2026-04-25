'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

type Section = { id: string; label: string };

// Sections must match the id="..." applied to each scene's outer element.
const SECTIONS: Section[] = [
  { id: 'hero', label: 'Hero' },
  { id: 'cold-open', label: 'Cold open' },
  { id: 'aftermath', label: 'Aftermath' },
  { id: 'teardown', label: 'Teardown' },
  { id: 'problem', label: 'Problem' },
  { id: 'sandboxes', label: 'Sandboxes' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'ethics', label: 'Ethics' },
  { id: 'roadmap', label: 'Roadmap' },
  { id: 'footer', label: 'Footer' },
];

export default function SectionRail() {
  const reducedMotion = useReducedMotion() ?? false;
  const [activeId, setActiveId] = useState<string>(SECTIONS[0].id);
  const visibilityRef = useRef<Map<string, number>>(new Map());

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          visibilityRef.current.set(entry.target.id, entry.intersectionRatio);
        });
        // Pick the section currently most visible.
        let best = { id: activeId, ratio: -1 };
        visibilityRef.current.forEach((ratio, id) => {
          if (ratio > best.ratio) best = { id, ratio };
        });
        if (best.ratio > 0) setActiveId(best.id);
      },
      {
        rootMargin: '-20% 0px -40% 0px',
        threshold: [0, 0.1, 0.25, 0.5, 0.75, 1],
      },
    );
    SECTIONS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <nav
      aria-label="Page sections"
      className="hidden lg:flex fixed right-6 top-1/2 -translate-y-1/2 z-40 flex-col gap-3"
    >
      {SECTIONS.map((s) => {
        const isActive = s.id === activeId;
        return (
          <a
            key={s.id}
            href={`#${s.id}`}
            data-cursor-grow
            className="group relative flex items-center justify-end gap-3 py-1"
            aria-current={isActive ? 'true' : undefined}
            aria-label={`Jump to ${s.label}`}
          >
            <span
              className={`font-serif italic text-[14px] transition-all duration-200 whitespace-nowrap ${
                isActive
                  ? 'text-paper opacity-100'
                  : 'text-paper/70 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 -translate-x-1 group-hover:translate-x-0 group-focus-visible:translate-x-0'
              }`}
            >
              {s.label}
            </span>
            <motion.span
              aria-hidden
              className="block rounded-full"
              animate={{
                width: isActive ? 14 : 6,
                height: isActive ? 6 : 6,
                backgroundColor: isActive ? '#8B0000' : '#6B6B6B',
                opacity: isActive ? 1 : 0.55,
              }}
              transition={
                reducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 360, damping: 28 }
              }
            />
          </a>
        );
      })}
    </nav>
  );
}
