import type { SidePanelState } from '@/components/sidepanel/types';

const bluffHistory = [
  { t_ms: 0, score: 34, dominantSignal: 'neutral' as const },
  { t_ms: 6200, score: 61, dominantSignal: 'gaze_shiftiness' as const },
  { t_ms: 11400, score: 52, dominantSignal: 'baseline_deviation' as const },
  { t_ms: 17200, score: 58, dominantSignal: 'microexpression' as const },
];

export const demoState: SidePanelState = {
  transcript: [
    {
      id: 't1',
      speaker: 'opposing',
      text: "Counselor, let's not pretend this is complicated. Ms. Hawthorne spent eighteen months watching conditions at the Meridian warehouse deteriorate.",
      t_ms: 0,
    },
    {
      id: 't2',
      speaker: 'user',
      text: "We're listening. Walk us through what you believe your client is entitled to, and on what basis.",
      t_ms: 3400,
    },
    {
      id: 't3',
      speaker: 'opposing',
      text: "Given the documented safety violations at the Meridian warehouse, and your client's refusal to address them, four point two million is, frankly, conservative.",
      t_ms: 6200,
    },
    {
      id: 't4',
      speaker: 'user',
      text: "That's quite a characterization. Which violations, specifically, and in what period?",
      t_ms: 10100,
    },
    {
      id: 't5',
      speaker: 'opposing',
      text: "The OSHA record from Q2 of 2023 speaks for itself. My office can send the inspection file over after this call if your team hasn't reviewed it.",
      t_ms: 13200,
    },
    {
      id: 't6',
      speaker: 'user',
      text: "We have the inspection file. Let's come back to the valuation — walk me through how you arrived at four point two.",
      t_ms: 16400,
    },
  ],
  evidence: [
    {
      id: 'e1',
      claimId: 'c1',
      documentName: 'OSHA Inspection Summary',
      pageRef: '§3, p. 4',
      snippet:
        'No willful or serious violations were cited during the Q2 2023 inspection of the Meridian Logistics warehouse facility. One recordkeeping citation was issued and resolved within thirty days.',
      score: 3,
    },
    {
      id: 'e2',
      claimId: 'c2',
      documentName: 'Meridian Employment Contract',
      pageRef: '§4.2, p. 7',
      snippet:
        'Employment may be terminated for cause, including repeated failure to follow documented safety protocols, without severance or notice beyond that required by statute.',
      score: 2,
    },
  ],
  verdicts: [
    {
      id: 'v1',
      claimId: 'c1',
      claimText: 'Documented safety violations at the Meridian warehouse.',
      status: 'DISPUTED',
      rationale:
        'The official OSHA record for Q2 2023 shows no willful or serious violations cited at the Meridian warehouse. One minor recordkeeping citation was issued and resolved.',
      sourceTitle: 'OSHA Inspection Summary, Q2 2023',
      sourceUrl: '#',
    },
  ],
  bluffHistory,
  currentBluff: bluffHistory[bluffHistory.length - 1],
  latestClaim: null,
  claims: [],
};
