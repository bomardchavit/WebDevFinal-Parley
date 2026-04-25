'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import SandboxFrame from './SandboxFrame';
import {
  CharCount,
  ErrorCard,
  FieldLabel,
  SampleLink,
  SandboxTextarea,
  SubmitButton,
} from './controls';

type Claim = {
  text: string;
  type: 'numerical' | 'citation' | 'event' | 'assertion';
  entities: string[];
  priority: 1 | 2 | 3;
};

type Status = 'idle' | 'loading' | 'error' | 'success';

const SAMPLE =
  'The defendant agreed to a $4.2 million settlement on March 15th, 2023, citing Brown v. Board of Education, despite documented safety violations at the Meridian warehouse during the Q2 2023 inspection.';

const PRIORITY_DOT: Record<1 | 2 | 3, string> = {
  1: 'bg-context',
  2: 'bg-unverified',
  3: 'bg-disputed',
};

const PRIORITY_LABEL: Record<1 | 2 | 3, string> = {
  1: 'Low stakes',
  2: 'Medium stakes',
  3: 'High stakes',
};

export default function ClaimExtractor() {
  const [segment, setSegment] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [claims, setClaims] = useState<Claim[]>([]);

  const canSubmit = segment.trim().length > 0 && segment.length <= 500;

  const submit = async () => {
    setStatus('loading');
    try {
      const res = await fetch('/api/claims', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ segment: segment.trim() }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      setClaims(json.data.claims as Claim[]);
      setStatus('success');
    } catch {
      setStatus('error');
    }
  };

  return (
    <SandboxFrame
      title="Claim Extractor"
      subtitle="Paste any sentence. Gemini extracts the verifiable claims, classifies each, and scores how consequential it is."
      footerLine="POST /api/claims · Gemini 2.5 Flash with structured output"
    >
      <div className="flex flex-col gap-2">
        <FieldLabel htmlFor="claim-segment">Transcript segment</FieldLabel>
        <SandboxTextarea
          id="claim-segment"
          value={segment}
          maxLength={500}
          placeholder="Paste a sentence from a negotiation transcript…"
          onChange={(e) => setSegment(e.target.value)}
          disabled={status === 'loading'}
        />
        <div className="flex items-center justify-between">
          <SampleLink onClick={() => setSegment(SAMPLE)}>Use sample sentence</SampleLink>
          <CharCount value={segment} max={500} />
        </div>
      </div>

      <div>
        <SubmitButton loading={status === 'loading'} disabled={!canSubmit} onClick={submit}>
          {status === 'loading' ? 'Extracting…' : 'Extract claims'}
        </SubmitButton>
      </div>

      {status === 'error' && (
        <ErrorCard
          message="Claim extraction failed. The model or network may be hiccuping — try again in a moment."
          onRetry={submit}
        />
      )}

      {status === 'success' && claims.length === 0 && (
        <div className="rounded-md px-4 py-3 backdrop-blur-sm bg-paper/[0.03] border border-paper/10">
          <p className="font-sans text-[13px] text-paper/80">
            No verifiable claims detected — the input may be opinion, prediction, or hedged
            language.
          </p>
        </div>
      )}

      {status === 'success' && claims.length > 0 && (
        <ul className="flex flex-col gap-2.5">
          {claims.map((c, i) => (
            <motion.li
              key={`${i}-${c.text}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 400, damping: 32, delay: i * 0.04 }}
              className="rounded-md px-4 py-3 flex flex-col gap-2 backdrop-blur-sm bg-paper/[0.03] border border-paper/10 hover:border-paper/20 hover:bg-paper/[0.05] transition-colors"
            >
              <p className="font-sans text-[14px] text-paper leading-snug">{c.text}</p>
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] bg-paper/10 border border-paper/15 text-paper/90 rounded px-1.5 py-0.5">
                  {c.type}
                </span>
                {c.entities.length > 0 && (
                  <span className="font-mono text-[11px] text-muted truncate">
                    {c.entities.join(', ')}
                  </span>
                )}
                <span
                  className="ml-auto flex items-center gap-1.5"
                  title={PRIORITY_LABEL[c.priority]}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${PRIORITY_DOT[c.priority]}`}
                    aria-hidden
                  />
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                    P{c.priority}
                  </span>
                </span>
              </div>
            </motion.li>
          ))}
        </ul>
      )}
    </SandboxFrame>
  );
}
