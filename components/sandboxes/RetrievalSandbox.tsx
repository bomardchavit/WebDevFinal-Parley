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

type Status = 'idle' | 'loading' | 'error' | 'success';

type Card = {
  documentName: string;
  pageRef: string;
  snippet: string;
  score: 0 | 1 | 2 | 3;
  reason: string;
};

type RetrieveResponse = {
  data: { cards: Card[] };
  meta?: { reason?: string };
};

const SAMPLE =
  'There were documented safety violations at the Meridian warehouse in Q2 2023';

const SCORE_DOT: Record<Card['score'], string> = {
  0: 'bg-muted',
  1: 'bg-context',
  2: 'bg-unverified',
  3: 'bg-disputed',
};

function truncate(text: string, max = 200): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max).trimEnd()}…`;
}

export default function RetrievalSandbox() {
  const [claim, setClaim] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [result, setResult] = useState<RetrieveResponse | null>(null);

  const canSubmit = claim.trim().length > 0 && claim.length <= 300;

  const submit = async () => {
    setStatus('loading');
    try {
      const res = await fetch('/api/retrieve', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ claim: claim.trim() }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as RetrieveResponse;
      setResult(json);
      setStatus('success');
    } catch {
      setStatus('error');
    }
  };

  const noMatches =
    status === 'success' &&
    (result?.data.cards.length === 0 || result?.meta?.reason === 'no_matches');

  return (
    <SandboxFrame
      title="Counter-Evidence Retrieval"
      subtitle="Type a claim. We embed it, search 15 indexed chunks of the Meridian case file with hybrid retrieval, then have Gemini score each match for contradiction."
      footerLine="POST /api/retrieve · Gemini embedding-001 + Postgres pgvector + Gemini 2.5 Flash rerank"
    >
      <div className="flex flex-col gap-2">
        <FieldLabel htmlFor="retrieve-claim">Claim to fact-check</FieldLabel>
        <SandboxTextarea
          id="retrieve-claim"
          value={claim}
          maxLength={300}
          placeholder="State a claim the opposing side might make…"
          onChange={(e) => setClaim(e.target.value)}
          disabled={status === 'loading'}
        />
        <p className="font-sans text-[12px] text-muted">
          Or paste any claim about Meridian&rsquo;s contract, the deposition, or the OSHA report.
        </p>
        <div className="flex items-center justify-between">
          <SampleLink onClick={() => setClaim(SAMPLE)}>Use sample claim</SampleLink>
          <CharCount value={claim} max={300} />
        </div>
      </div>

      <div>
        <SubmitButton loading={status === 'loading'} disabled={!canSubmit} onClick={submit}>
          {status === 'loading' ? 'Searching across 15 indexed chunks…' : 'Search the case file'}
        </SubmitButton>
      </div>

      {status === 'error' && (
        <ErrorCard
          message="Retrieval failed. The database or model may be slow — try again."
          onRetry={submit}
        />
      )}

      {noMatches && (
        <div className="rounded-md px-4 py-3 backdrop-blur-sm bg-paper/[0.03] border border-paper/10">
          <p className="font-sans text-[13px] text-paper/80">
            No matches above the relevance threshold. The case file may not contain anything
            related to that claim — which is itself useful information.
          </p>
        </div>
      )}

      {status === 'success' && result && result.data.cards.length > 0 && (
        <ul className="flex flex-col gap-3">
          {result.data.cards.map((c, i) => (
            <motion.li
              key={`${c.documentName}-${c.pageRef}-${i}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 400, damping: 32, delay: i * 0.05 }}
              className="rounded-md px-4 py-3 flex flex-col gap-2 backdrop-blur-sm bg-paper/[0.03] border border-paper/10 hover:border-paper/20 hover:bg-paper/[0.05] transition-colors"
            >
              <div className="flex items-center gap-2">
                <span
                  className={`w-2 h-2 rounded-full shrink-0 ${SCORE_DOT[c.score]}`}
                  aria-hidden
                />
                <span className="font-sans font-semibold text-[13px] text-paper truncate">
                  {c.documentName}
                </span>
                <span className="font-mono text-[11px] text-muted ml-auto shrink-0">
                  {c.pageRef}
                </span>
              </div>
              <p className="font-serif italic text-[13px] leading-snug text-paper/90">
                {truncate(c.snippet)}
              </p>
              <p className="flex items-baseline gap-2 pt-0.5">
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                  Why:
                </span>
                <span className="font-sans text-[13px] text-paper/80 leading-snug">
                  {c.reason}
                </span>
              </p>
            </motion.li>
          ))}
        </ul>
      )}
    </SandboxFrame>
  );
}
