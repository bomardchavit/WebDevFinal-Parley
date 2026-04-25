'use client';

import { useState } from 'react';
import Eyebrow from '@/components/Eyebrow';
import Tabs from '@/components/primitives/Tabs';
import ClaimExtractor from '@/components/sandboxes/ClaimExtractor';
import CitationChecker from '@/components/sandboxes/CitationChecker';
import RetrievalSandbox from '@/components/sandboxes/RetrievalSandbox';

const TABS = [
  { id: 'claims', label: 'Claim Extractor' },
  { id: 'citation', label: 'Citation Checker' },
  { id: 'retrieve', label: 'Counter-Evidence' },
];

export default function Sandboxes() {
  const [activeId, setActiveId] = useState<string>('claims');

  // Keyed on activeId so switching tabs fully unmounts and resets each
  // sandbox's internal state (input text, fetched results, status).
  // Demo visitors should land on each tab fresh, not see a stale result
  // from a sandbox they already poked at.
  const panel =
    activeId === 'claims' ? (
      <ClaimExtractor key="claims" />
    ) : activeId === 'citation' ? (
      <CitationChecker key="citation" />
    ) : (
      <RetrievalSandbox key="retrieve" />
    );

  return (
    <section className="relative text-paper py-24 px-6" id="sandboxes">
      <div className="mx-auto max-w-[960px]">
        <div className="mb-6">
          <Eyebrow>Try it yourself</Eyebrow>
        </div>
        <h2 className="font-serif text-[48px] leading-[1.1] tracking-tight mb-4">
          Three live tools. Real APIs. No accounts.
        </h2>
        <p className="font-sans text-[18px] leading-[1.55] text-paper/75 max-w-[640px] mb-12">
          Each tab below calls a real external service in real time. Inputs are capped,
          results aren&rsquo;t logged. Type, click, see what happens.
        </p>

        <Tabs
          tabs={TABS}
          activeId={activeId}
          onChange={setActiveId}
          ariaLabel="Live sandboxes"
        >
          <div className="max-w-[720px]">{panel}</div>
        </Tabs>
      </div>
    </section>
  );
}
