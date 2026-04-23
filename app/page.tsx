'use client';

import { useState } from 'react';
import SidePanel from '@/components/sidepanel/SidePanel';
import { demoState } from '@/lib/mock-state';
import type { SidePanelState } from '@/components/sidepanel/types';

// TODO (M2.C): remove this state-cycling test harness once the timeline
// player drives the panel from cold-open-timeline.json.

const variation0: SidePanelState = demoState;

const variation1: SidePanelState = {
  ...demoState,
  bluffHistory: [
    ...demoState.bluffHistory,
    { t_ms: 22000, score: 78, dominantSignal: 'gaze_shiftiness' },
  ],
  currentBluff: { t_ms: 22000, score: 78, dominantSignal: 'gaze_shiftiness' },
  evidence: [
    ...demoState.evidence,
    {
      id: 'e3',
      claimId: 'c3',
      documentName: 'Hawthorne Deposition',
      pageRef: '§12, p. 31',
      snippet:
        'Q. Did you report these concerns to anyone? A. I emailed my supervisor twice in March and again on April 4.',
      score: 2,
    },
  ],
};

const variation2: SidePanelState = {
  ...variation1,
  bluffHistory: [
    ...variation1.bluffHistory,
    { t_ms: 28500, score: 42, dominantSignal: 'neutral' },
  ],
  currentBluff: { t_ms: 28500, score: 42, dominantSignal: 'neutral' },
  verdicts: [
    ...demoState.verdicts,
    {
      id: 'v2',
      claimId: 'c4',
      claimText: 'Ms. Hawthorne was terminated without warning or process.',
      status: 'NEEDS_CONTEXT',
      rationale:
        'The employment contract at §4.2 contemplates termination for cause without additional notice. Additional context on the specific cause cited is required before this can be verified or disputed.',
      sourceTitle: 'Meridian Employment Contract, §4.2',
      sourceUrl: '#',
    },
  ],
};

type Tick = { state: SidePanelState; mode: 'scripted' | 'live' };

const ticks: Tick[] = [
  { state: variation0, mode: 'scripted' },
  { state: variation1, mode: 'scripted' },
  { state: variation2, mode: 'live' },
];

export default function Home() {
  const [idx, setIdx] = useState(0);
  const { state, mode } = ticks[idx];

  return (
    <main className="min-h-screen bg-ink text-paper flex items-center justify-center gap-8 p-8">
      <div className="w-[640px] h-[480px] bg-card border border-hairline rounded-2xl flex items-center justify-center text-muted font-sans text-[13px]">
        mock video call — built in M2
      </div>
      <div className="flex flex-col gap-4 items-center">
        <SidePanel state={state} mode={mode} />
        <button
          onClick={() => setIdx((i) => (i + 1) % ticks.length)}
          className="font-sans text-[11px] tracking-[0.2em] uppercase text-muted border border-hairline hover:border-muted rounded-md px-3 py-2 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Cycle demo state ({idx + 1}/{ticks.length})
        </button>
      </div>
    </main>
  );
}
