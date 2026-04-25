'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';
import SandboxFrame from './SandboxFrame';
import {
  CharCount,
  ErrorCard,
  FieldLabel,
  SampleLink,
  SandboxInput,
  SandboxTextarea,
  SubmitButton,
} from './controls';

type Status = 'idle' | 'loading' | 'error' | 'success';

type Verdict = {
  status: 'VERIFIED' | 'DISPUTED' | 'UNVERIFIABLE' | 'NEEDS_CONTEXT';
  rationale: string;
  source: {
    title: string;
    url: string;
    court: string;
    year: number | null;
  } | null;
};

type CitationResponse = {
  data: Verdict;
  meta?: { cached?: boolean; reason?: string };
};

const STATUS_BORDER: Record<Verdict['status'], string> = {
  VERIFIED: 'border-verified',
  DISPUTED: 'border-disputed',
  UNVERIFIABLE: 'border-unverified',
  NEEDS_CONTEXT: 'border-context',
};

const STATUS_LABEL: Record<Verdict['status'], string> = {
  VERIFIED: 'Verified',
  DISPUTED: 'Disputed',
  UNVERIFIABLE: 'Unverifiable',
  NEEDS_CONTEXT: 'Needs context',
};

export default function CitationChecker() {
  const [citation, setCitation] = useState('');
  const [claimAbout, setClaimAbout] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [result, setResult] = useState<CitationResponse | null>(null);

  const canSubmit =
    citation.trim().length > 0 && citation.length <= 200 && claimAbout.length <= 500;

  const submit = async () => {
    setStatus('loading');
    try {
      const body: { citation: string; claimAbout?: string } = { citation: citation.trim() };
      if (claimAbout.trim()) body.claimAbout = claimAbout.trim();
      const res = await fetch('/api/citation', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as CitationResponse;
      setResult(json);
      setStatus('success');
    } catch {
      setStatus('error');
    }
  };

  return (
    <SandboxFrame
      title="Citation Checker"
      subtitle="Enter a real case citation. CourtListener verifies it; Gemini synthesizes the verdict against any optional claim you make about it."
      footerLine="POST /api/citation · CourtListener REST + Gemini 2.5 Flash"
    >
      <div className="flex flex-col gap-2">
        <FieldLabel htmlFor="citation-cite">Citation</FieldLabel>
        <SandboxInput
          id="citation-cite"
          value={citation}
          maxLength={200}
          placeholder="e.g. Brown v. Board of Education, 347 U.S. 483"
          onChange={(e) => setCitation(e.target.value)}
          disabled={status === 'loading'}
        />
        <div className="flex items-center justify-between">
          <SampleLink
            onClick={() => {
              setCitation('Brown v. Board of Education, 347 U.S. 483');
              setClaimAbout('');
            }}
          >
            Try Brown v. Board of Education
          </SampleLink>
          <CharCount value={citation} max={200} />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <FieldLabel htmlFor="citation-claim">Your claim about this case (optional)</FieldLabel>
        <SandboxTextarea
          id="citation-claim"
          value={claimAbout}
          maxLength={500}
          placeholder="e.g. This case held that separate-but-equal is inherently unequal in public education."
          onChange={(e) => setClaimAbout(e.target.value)}
          disabled={status === 'loading'}
        />
        <div className="flex justify-end">
          <CharCount value={claimAbout} max={500} />
        </div>
      </div>

      <div>
        <SubmitButton loading={status === 'loading'} disabled={!canSubmit} onClick={submit}>
          {status === 'loading' ? 'Querying CourtListener…' : 'Check citation'}
        </SubmitButton>
      </div>

      {status === 'error' && (
        <ErrorCard
          message="Citation lookup failed. CourtListener may be slow — try again."
          onRetry={submit}
        />
      )}

      {status === 'success' && result && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 400, damping: 32 }}
          className="flex flex-col gap-3"
        >
          {result.meta?.cached && (
            <div className="flex items-center gap-2 rounded-md border border-unverified/40 bg-unverified/10 px-3 py-2">
              <AlertTriangle size={14} className="text-unverified shrink-0" aria-hidden />
              <span className="font-sans text-[12px] text-paper/90">
                Live API unreachable — showing cached sample
              </span>
            </div>
          )}

          <div
            className={`border-l-2 ${STATUS_BORDER[result.data.status]} pl-4 py-1 flex flex-col gap-1.5`}
          >
            <span className="font-sans text-[10px] tracking-[0.22em] uppercase text-muted">
              {STATUS_LABEL[result.data.status]}
            </span>
            <p className="font-sans text-[14px] text-paper leading-snug">
              {claimAbout.trim() || 'Citation verification'}
            </p>
            <p className="font-sans text-[13px] text-paper/75 leading-snug">
              {result.data.rationale}
            </p>
            {result.data.source && (
              <a
                href={result.data.source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-sans text-[12px] text-accent underline underline-offset-2 decoration-1 decoration-accent rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent self-start"
              >
                {result.data.source.title}
                {result.data.source.year ? ` (${result.data.source.year})` : ''} ·{' '}
                {result.data.source.court}
              </a>
            )}
          </div>
        </motion.div>
      )}
    </SandboxFrame>
  );
}
