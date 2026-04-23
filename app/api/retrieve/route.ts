import { NextResponse } from 'next/server';
import { Type } from '@google/genai';
import { sql } from '@/lib/db';
import { EMBED_DIM, EMBED_MODEL, TEXT_MODEL, getGemini } from '@/lib/gemini';
import { getClientIp, rateLimit } from '@/lib/ratelimit';
import { RetrieveRequest, type RetrieveCard } from '@/lib/validators';

export const runtime = 'nodejs';
export const maxDuration = 15;

type ChunkRow = {
  id: string;
  document_name: string;
  page_ref: string;
  text: string;
};

type Candidate = ChunkRow & { fused: number };

const RRF_K = 60;
const SNIPPET_MAX = 240;

const SCORES_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    scores: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          score: { type: Type.INTEGER, minimum: 0, maximum: 3 },
          reason: { type: Type.STRING, maxLength: '200' },
        },
        required: ['id', 'score', 'reason'],
      },
    },
  },
  required: ['scores'],
};

function toPgVector(v: number[]): string {
  return `[${v.join(',')}]`;
}

function truncate(text: string, max = SNIPPET_MAX): string {
  const collapsed = text.replace(/\s+/g, ' ').trim();
  return collapsed.length > max ? `${collapsed.slice(0, max)}…` : collapsed;
}

function rrfFuse(vector: ChunkRow[], keyword: ChunkRow[]): Candidate[] {
  const byId = new Map<string, Candidate>();
  const add = (list: ChunkRow[]) => {
    list.forEach((row, i) => {
      const existing = byId.get(row.id);
      const bump = 1 / (RRF_K + i);
      if (existing) existing.fused += bump;
      else byId.set(row.id, { ...row, fused: bump });
    });
  };
  add(vector);
  add(keyword);
  return Array.from(byId.values()).sort((a, b) => b.fused - a.fused);
}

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
  const { claim } = parsed.data;

  try {
    const ai = getGemini();

    const embedResp = await ai.models.embedContent({
      model: EMBED_MODEL,
      contents: claim,
      config: {
        outputDimensionality: EMBED_DIM,
        taskType: 'RETRIEVAL_QUERY',
      },
    });
    const values = embedResp.embeddings?.[0]?.values;
    if (!values || values.length !== EMBED_DIM) {
      throw new Error('embedding failed or wrong dimensionality');
    }
    const qvec = toPgVector(values);

    const [vectorRows, keywordRows] = (await Promise.all([
      sql`
        SELECT id::text, document_name, page_ref, text
        FROM chunks
        ORDER BY embedding <=> ${qvec}::vector
        LIMIT 10
      `,
      sql`
        SELECT id::text, document_name, page_ref, text
        FROM chunks
        WHERE tsv @@ plainto_tsquery('english', ${claim})
        ORDER BY ts_rank(tsv, plainto_tsquery('english', ${claim})) DESC
        LIMIT 10
      `,
    ])) as [ChunkRow[], ChunkRow[]];

    const fused = rrfFuse(vectorRows, keywordRows).slice(0, 8);

    if (fused.length === 0) {
      return NextResponse.json({
        data: { cards: [] },
        meta: { reason: 'no_matches' },
      });
    }

    const numbered = fused
      .map((c, i) => `[${i + 1}] id=${c.id} — ${c.document_name}: ${truncate(c.text, 300)}`)
      .join('\n\n');

    const rerank = await ai.models.generateContent({
      model: TEXT_MODEL,
      contents: `You are scoring document snippets for relevance to a legal claim.

For each snippet, assign a contradiction score:
- 0 = irrelevant
- 1 = tangentially related
- 2 = supports the claim
- 3 = directly contradicts the claim

Provide one sentence reason per snippet (max 200 chars). Echo back the id verbatim.

Claim: ${claim}

Snippets:
${numbered}`,
      config: {
        temperature: 0.1,
        maxOutputTokens: 2048,
        thinkingConfig: { thinkingBudget: 0 },
        responseMimeType: 'application/json',
        responseSchema: SCORES_SCHEMA,
      },
    });

    if (!rerank.text) throw new Error('empty rerank response');
    const parsedRerank = JSON.parse(rerank.text) as {
      scores: { id: string; score: number; reason: string }[];
    };

    const byId = new Map(fused.map((c) => [c.id, c]));
    const scored = parsedRerank.scores
      .map((s) => {
        const c = byId.get(s.id);
        if (!c) return null;
        return {
          documentName: c.document_name,
          pageRef: c.page_ref,
          snippet: truncate(c.text),
          score: Math.max(0, Math.min(3, Math.round(s.score))) as 0 | 1 | 2 | 3,
          reason: s.reason,
        } satisfies RetrieveCard;
      })
      .filter((x): x is RetrieveCard => x !== null);

    const strong = scored.filter((s) => s.score >= 2).sort((a, b) => b.score - a.score).slice(0, 3);

    if (strong.length > 0) {
      return NextResponse.json({ data: { cards: strong } });
    }

    const fallback = scored.sort((a, b) => b.score - a.score)[0];
    if (fallback) {
      return NextResponse.json({ data: { cards: [fallback] } });
    }

    return NextResponse.json({
      data: { cards: [] },
      meta: { reason: 'no_matches' },
    });
  } catch (err) {
    console.error('[api/retrieve] error', err);
    return NextResponse.json(
      { error: 'Failed to retrieve counter-evidence' },
      { status: 500 },
    );
  }
}
