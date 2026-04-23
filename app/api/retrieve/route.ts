import { NextResponse } from 'next/server';
import { getClientIp, rateLimit } from '@/lib/ratelimit';
import { RetrieveRequest, type RetrieveCard } from '@/lib/validators';

export const runtime = 'nodejs';
export const maxDuration = 15;

// TODO 5B: replace with real Gemini-embedding + pgvector retrieval
const SAMPLE_CARDS: RetrieveCard[] = [
  {
    documentName: 'OSHA Inspection Summary',
    pageRef: '§3, p. 4',
    snippet:
      'No willful or serious violations were cited during the Q2 2023 inspection of the Meridian Logistics warehouse facility.',
    score: 3,
    reason:
      'Directly contradicts any claim of documented safety violations in the relevant period.',
  },
  {
    documentName: 'Meridian Employment Contract',
    pageRef: '§4.2, p. 7',
    snippet:
      'Employment may be terminated for cause, including repeated failure to follow documented safety protocols, without severance or notice beyond that required by statute.',
    score: 2,
    reason: 'Establishes contractual basis for termination.',
  },
  {
    documentName: 'Hawthorne Deposition Excerpt',
    pageRef: 'p. 14, lines 8–22',
    snippet:
      'Q. Did you receive any written warnings prior to your termination? A. I received a verbal warning, but no written documentation that I can recall.',
    score: 1,
    reason:
      'Tangentially relevant; speaks to procedural posture but not to the underlying claim.',
  },
];

export async function POST(req: Request) {
  const rl = rateLimit(getClientIp(req), 'retrieve');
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

  return NextResponse.json({ data: { cards: SAMPLE_CARDS } });
}
