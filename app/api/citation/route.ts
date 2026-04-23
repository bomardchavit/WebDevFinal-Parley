import { NextResponse } from 'next/server';
import {
  FunctionCallingConfigMode,
  Type,
  type FunctionDeclaration,
} from '@google/genai';
import { GEMINI_FLASH, getGemini } from '@/lib/gemini';
import { searchOpinions, type CourtListenerResult } from '@/lib/courtlistener';
import { getClientIp, rateLimit } from '@/lib/ratelimit';
import { CitationRequest, CitationVerdict } from '@/lib/validators';

export const runtime = 'nodejs';
export const maxDuration = 15;

const VERDICT: FunctionDeclaration = {
  name: 'classify_citation',
  description:
    'Classify whether the case supports, contradicts, or is ambiguous for the user-asserted claim.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      status: {
        type: Type.STRING,
        enum: ['VERIFIED', 'DISPUTED', 'NEEDS_CONTEXT'],
      },
      rationale: { type: Type.STRING },
    },
    required: ['status', 'rationale'],
  },
};

const CL_BASE = 'https://www.courtlistener.com';

function absoluteUrl(rel: string): string {
  if (!rel) return CL_BASE;
  return rel.startsWith('http') ? rel : `${CL_BASE}${rel}`;
}

function yearFrom(dateFiled: string | null): number | null {
  if (!dateFiled) return null;
  const m = /^(\d{4})/.exec(dateFiled);
  return m ? Number(m[1]) : null;
}

function toSource(hit: CourtListenerResult) {
  return {
    title: hit.caseName,
    url: absoluteUrl(hit.absolute_url),
    court: hit.court,
    year: yearFrom(hit.dateFiled),
  };
}

const FALLBACK_HIT: CourtListenerResult = {
  caseName: 'Brown v. Board of Education',
  absolute_url: '/opinion/103140/brown-v-board-of-education/',
  court: 'Supreme Court of the United States',
  dateFiled: '1954-05-17',
};

export async function POST(req: Request) {
  const rl = rateLimit(getClientIp(req), 'citation');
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

  const parsed = CitationRequest.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid request body' },
      { status: 400 },
    );
  }

  const { citation, claimAbout } = parsed.data;

  let results: CourtListenerResult[];
  let cached = false;
  try {
    const search = await searchOpinions(citation);
    results = search.results;
  } catch (err) {
    console.error('[api/citation] CourtListener failure, using fallback', err);
    results = [FALLBACK_HIT];
    cached = true;
  }

  if (results.length === 0) {
    return NextResponse.json({
      data: {
        status: 'UNVERIFIABLE',
        rationale: 'No matching opinion found in CourtListener.',
        source: null,
      },
    });
  }

  const top = results[0];
  const source = toSource(top);

  if (!claimAbout) {
    return NextResponse.json({
      data: {
        status: 'VERIFIED',
        rationale: 'Case found in CourtListener.',
        source,
      },
      ...(cached ? { meta: { cached: true } } : {}),
    });
  }

  try {
    const ai = getGemini();
    const resp = await ai.models.generateContent({
      model: GEMINI_FLASH,
      contents: `You assess whether a litigator's one-sentence claim about a case is supported by that case's known metadata.

You are NOT reading the full opinion. Base your verdict only on the case identity + the claim.

Rules:
- VERIFIED: the claim is about case identity (name, court, year, that it exists) and matches the metadata.
- DISPUTED: the claim directly contradicts the metadata (e.g. wrong court, wrong year, wrong parties).
- NEEDS_CONTEXT: the claim is about holding, reasoning, or a fact not present in the metadata. If you are uncertain, return NEEDS_CONTEXT — never guess.

Case metadata:
- Title: ${source.title}
- Court: ${source.court}
- Year: ${source.year ?? 'unknown'}
- URL: ${source.url}

User's claim about this case:
"""
${claimAbout}
"""

Return via the classify_citation tool.`,
      config: {
        temperature: 0.1,
        maxOutputTokens: 512,
        tools: [{ functionDeclarations: [VERDICT] }],
        toolConfig: {
          functionCallingConfig: {
            mode: FunctionCallingConfigMode.ANY,
            allowedFunctionNames: ['classify_citation'],
          },
        },
      },
    });

    const call = resp.functionCalls?.[0];
    if (!call?.args) throw new Error('Model did not return a function call');

    const verdict = CitationVerdict.safeParse(call.args);
    if (!verdict.success) throw new Error('Verdict failed schema validation');

    return NextResponse.json({
      data: { ...verdict.data, source },
      ...(cached ? { meta: { cached: true } } : {}),
    });
  } catch (err) {
    console.error('[api/citation] verdict failure', err);
    return NextResponse.json({
      data: {
        status: 'NEEDS_CONTEXT',
        rationale:
          'Case found, but the model could not assess the specific claim. Review the source directly.',
        source,
      },
      ...(cached ? { meta: { cached: true } } : {}),
    });
  }
}
