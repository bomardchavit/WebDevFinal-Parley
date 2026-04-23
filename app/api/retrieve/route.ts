import { NextResponse } from 'next/server';
import { getClientIp, rateLimit } from '@/lib/ratelimit';
import { RetrieveRequest, type RetrieveCard } from '@/lib/validators';

export const runtime = 'nodejs';
export const maxDuration = 15;

// TODO: replace with real pgvector query in 5B (gemini-embedding-001 + Gemini 2.5 Flash rerank)
const SAMPLE_CARDS: RetrieveCard[] = [
  {
    documentName: 'OSHA Inspection Report #2023-MER-041',
    pageRef: 'p. 3 ¶ 2',
    snippet:
      'Forklift #7 flagged for failed brake inspection on 2023-02-14. Manager on duty: T. Hawthorne. Citation issued to Meridian Logistics; corrective action logged the same day.',
    score: 3,
    reason:
      "Directly contradicts Meridian's claim that Hawthorne ignored safety protocols — he filed the citation himself.",
  },
  {
    documentName: 'Hawthorne Personnel File',
    pageRef: 'p. 11, Performance Review Q4 2022',
    snippet:
      'Supervisor notes: "Exceeds expectations on safety compliance. Recommended for Warehouse Operations Lead promotion track." Signed D. Reyes, Regional Director.',
    score: 3,
    reason:
      'Rebuts the termination rationale of "persistent performance issues" — performance review four months prior was strongly positive.',
  },
  {
    documentName: 'Meridian Payroll Export (Jan–Mar 2023)',
    pageRef: 'rows 412–487',
    snippet:
      'Hawthorne overtime hours recorded: 47.5 in Feb 2023. Overtime hours paid at 1.5x: 0. Differential recorded as "shift bonus" at straight time.',
    score: 2,
    reason:
      'Supports the wage-theft count — FLSA requires 1.5x for overtime; "shift bonus" reclassification does not satisfy the rule.',
  },
];

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = rateLimit(ip, 'retrieve');
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Rate limit exceeded' },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfter) } },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const parsed = RetrieveRequest.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid request body' },
      { status: 400 },
    );
  }

  // TODO: replace with real pgvector + FTS hybrid + Haiku rerank in 5B.
  return NextResponse.json({ data: { cards: SAMPLE_CARDS } });
}
