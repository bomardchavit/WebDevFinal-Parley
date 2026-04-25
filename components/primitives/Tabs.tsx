'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { useRef, type KeyboardEvent, type ReactNode } from 'react';

type Tab = { id: string; label: string };

type Props = {
  tabs: Tab[];
  activeId: string;
  onChange: (id: string) => void;
  children: ReactNode;
  ariaLabel?: string;
};

export default function Tabs({ tabs, activeId, onChange, children, ariaLabel }: Props) {
  const reducedMotion = useReducedMotion();
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const focusIndex = (i: number) => {
    const clamped = (i + tabs.length) % tabs.length;
    buttonRefs.current[clamped]?.focus();
    onChange(tabs[clamped].id);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    switch (e.key) {
      case 'ArrowRight':
        e.preventDefault();
        focusIndex(index + 1);
        break;
      case 'ArrowLeft':
        e.preventDefault();
        focusIndex(index - 1);
        break;
      case 'Home':
        e.preventDefault();
        focusIndex(0);
        break;
      case 'End':
        e.preventDefault();
        focusIndex(tabs.length - 1);
        break;
    }
  };

  return (
    <div>
      <div
        role="tablist"
        aria-label={ariaLabel}
        className="flex items-end gap-8 border-b border-hairline"
      >
        {tabs.map((tab, i) => {
          const isActive = tab.id === activeId;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                buttonRefs.current[i] = el;
              }}
              role="tab"
              type="button"
              id={`tab-${tab.id}`}
              aria-selected={isActive}
              aria-controls={`panel-${tab.id}`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => onChange(tab.id)}
              onKeyDown={(e) => onKeyDown(e, i)}
              className={`relative font-sans text-[13px] uppercase tracking-[0.18em] pb-3 transition-opacity focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-card rounded-sm ${
                isActive ? 'text-paper opacity-100' : 'text-paper/60 hover:opacity-90'
              }`}
            >
              {tab.label}
              {isActive && (
                <motion.span
                  layoutId="tab-underline"
                  className="absolute left-0 right-0 -bottom-[1px] h-[2px] bg-accent"
                  transition={
                    reducedMotion
                      ? { duration: 0 }
                      : { type: 'spring', stiffness: 400, damping: 32 }
                  }
                />
              )}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`panel-${activeId}`}
        aria-labelledby={`tab-${activeId}`}
        className="pt-8"
      >
        {children}
      </div>
    </div>
  );
}
