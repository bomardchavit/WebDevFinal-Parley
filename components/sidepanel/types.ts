export type TranscriptLine = {
  id: string;
  speaker: 'user' | 'opposing';
  text: string;
  t_ms: number;
  interim?: boolean;
};

export type EvidenceCardData = {
  id: string;
  claimId: string;
  documentName: string;
  pageRef: string;
  snippet: string;
  score: 0 | 1 | 2 | 3;
};

export type VerdictData = {
  id: string;
  claimId: string;
  claimText: string;
  status: 'VERIFIED' | 'DISPUTED' | 'UNVERIFIABLE' | 'NEEDS_CONTEXT';
  rationale: string;
  sourceTitle?: string;
  sourceUrl?: string;
};

export type BluffSample = {
  t_ms: number;
  score: number;
  dominantSignal: 'baseline_deviation' | 'gaze_shiftiness' | 'microexpression' | 'neutral';
};

export type SidePanelState = {
  transcript: TranscriptLine[];
  evidence: EvidenceCardData[];
  verdicts: VerdictData[];
  bluffHistory: BluffSample[];
  currentBluff: BluffSample | null;
  latestClaim: { id: string; text: string } | null;
  claims: { id: string; text: string; t_ms: number }[];
};
