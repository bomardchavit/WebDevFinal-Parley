'use client';

import { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  FileSearch,
  Scale,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';

export type ExplainerStep = 'claim' | 'evidence' | 'verdict';

type StepConfig = {
  step: number;
  icon: LucideIcon;
  title: string;
  description: string;
  /** Tailwind text + bg + border classes for the icon ring */
  tone: {
    text: string;
    bg: string;
    border: string;
    glow: string;
  };
};

export const EXPLAINERS: Record<ExplainerStep, StepConfig> = {
  claim: {
    step: 1,
    icon: Sparkles,
    title: 'Claim extracted',
    description:
      'Parley scanned the transcript with Gemini 2.5 Flash and tagged a verifiable factual assertion. The next steps will check whether it holds up.',
    tone: {
      text: 'text-accent',
      bg: 'bg-accent/15',
      border: 'border-accent/40',
      glow: '0 0 20px rgba(139, 0, 0, 0.5)',
    },
  },
  evidence: {
    step: 2,
    icon: FileSearch,
    title: 'Counter-evidence surfaced',
    description:
      'A hybrid pgvector + full-text search across the indexed case file found a document that contradicts the claim — ranked by relevance.',
    tone: {
      text: 'text-context',
      bg: 'bg-context/15',
      border: 'border-context/45',
      glow: '0 0 20px rgba(91, 111, 185, 0.5)',
    },
  },
  verdict: {
    step: 3,
    icon: Scale,
    title: 'Verdict synthesized',
    description:
      'Gemini compared the claim against the surfaced evidence and rendered a tone-coded verdict: verified, disputed, unverifiable, or needs context.',
    tone: {
      text: 'text-disputed',
      bg: 'bg-disputed/15',
      border: 'border-disputed/45',
      glow: '0 0 20px rgba(198, 40, 40, 0.5)',
    },
  },
};

type Props = {
  step: ExplainerStep;
  onContinue: () => void;
};

export default function Explainer({ step, onContinue }: Props) {
  const reducedMotion = useReducedMotion() ?? false;
  const config = EXPLAINERS[step];
  const Icon = config.icon;
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Auto-focus the Continue button so Enter/Space dismisses without needing a
  // pointer; also lets Escape dismiss.
  useEffect(() => {
    buttonRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onContinue();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onContinue]);

  return (
    <motion.div
      key={step}
      layout
      initial={
        reducedMotion
          ? { opacity: 1, scale: 1 }
          : { opacity: 0, scale: 0.96, y: 8 }
      }
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={
        reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98, y: -4 }
      }
      transition={{
        duration: reducedMotion ? 0 : 0.35,
        ease: [0.16, 1, 0.3, 1],
      }}
      role="dialog"
      aria-labelledby={`explainer-title-${step}`}
      className="relative rounded-xl backdrop-blur-md bg-ink/60 border border-paper/15 shadow-2xl shadow-black/50 overflow-hidden"
    >
      {/* Side accent rail */}
      <div
        className={`absolute left-0 top-0 bottom-0 w-1 ${config.tone.bg.replace('/15', '/80')}`}
      />

      <div className="flex items-start gap-4 px-5 py-4 pl-6">
        {/* Icon disc with subtle glow */}
        <div
          className={`shrink-0 w-12 h-12 rounded-full ${config.tone.bg} border ${config.tone.border} flex items-center justify-center`}
          style={{ boxShadow: config.tone.glow }}
        >
          <Icon size={20} className={config.tone.text} />
        </div>

        {/* Body */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1.5">
            <span
              className={`font-mono text-[10px] tracking-[0.18em] uppercase ${config.tone.text}`}
            >
              Step {config.step} of 3
            </span>
            <span className="text-paper/20">·</span>
            <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-paper/55">
              How Parley works
            </span>
          </div>
          <h3
            id={`explainer-title-${step}`}
            className="font-serif text-[20px] text-paper leading-tight mb-1.5"
          >
            {config.title}
          </h3>
          <p className="font-sans text-[13px] text-paper/75 leading-snug mb-3">
            {config.description}
          </p>

          {/* Continue button — keyboard-focused, also dismissable via Esc */}
          <button
            ref={buttonRef}
            type="button"
            onClick={onContinue}
            className="group inline-flex items-center gap-2 rounded-md px-3.5 py-1.5 font-sans text-[12px] uppercase tracking-[0.16em] text-paper bg-paper/[0.06] border border-paper/20 hover:bg-paper/[0.12] hover:border-paper/40 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
            data-cursor-grow
          >
            <span>Continue</span>
            <ArrowRight
              size={13}
              className={`${config.tone.text} transition-transform group-hover:translate-x-0.5`}
              aria-hidden
            />
          </button>
          <span className="ml-3 font-mono text-[10px] tracking-[0.14em] uppercase text-paper/35">
            Esc · ↵
          </span>
        </div>
      </div>
    </motion.div>
  );
}
