'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { FileSearch, Scale, Sparkles, type LucideIcon } from 'lucide-react';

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
  durationMs?: number;
};

export default function Explainer({ step, durationMs = 3000 }: Props) {
  const reducedMotion = useReducedMotion() ?? false;
  const config = EXPLAINERS[step];
  const Icon = config.icon;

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
      className="relative rounded-xl backdrop-blur-md bg-ink/60 border border-paper/15 shadow-2xl shadow-black/50 overflow-hidden"
    >
      {/* Side accent rail */}
      <div className={`absolute left-0 top-0 bottom-0 w-1 ${config.tone.bg.replace('/15', '/80')}`} />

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
            <span className={`font-mono text-[10px] tracking-[0.18em] uppercase ${config.tone.text}`}>
              Step {config.step} of 3
            </span>
            <span className="text-paper/20">·</span>
            <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-paper/55">
              How Parley works
            </span>
          </div>
          <h3 className="font-serif text-[20px] text-paper leading-tight mb-1.5">
            {config.title}
          </h3>
          <p className="font-sans text-[13px] text-paper/75 leading-snug">
            {config.description}
          </p>
        </div>
      </div>

      {/* Auto-dismiss progress bar at the bottom */}
      {!reducedMotion && (
        <motion.div
          aria-hidden
          className="absolute bottom-0 left-0 h-px bg-paper/10 w-full"
        >
          <motion.div
            className={`h-full ${config.tone.bg.replace('/15', '/80')}`}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: durationMs / 1000, ease: 'linear' }}
            style={{ originX: 0 }}
          />
        </motion.div>
      )}
    </motion.div>
  );
}
