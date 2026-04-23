import { NextResponse } from 'next/server';
import {
  FunctionCallingConfigMode,
  Type,
  type FunctionDeclaration,
} from '@google/genai';
import { GEMINI_FLASH, getGemini } from '@/lib/gemini';
import { getClientIp, rateLimit } from '@/lib/ratelimit';
import { ClaimsRequest, ClaimsResponse } from '@/lib/validators';

export const runtime = 'nodejs';
export const maxDuration = 15;

const EXTRACT_CLAIMS: FunctionDeclaration = {
  name: 'extract_claims',
  description:
    'Return the list of verifiable claims extracted from a transcript segment.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      claims: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            text: { type: Type.STRING },
            type: {
              type: Type.STRING,
              enum: ['numerical', 'citation', 'event', 'assertion'],
            },
            entities: { type: Type.ARRAY, items: { type: Type.STRING } },
            priority: {
              type: Type.INTEGER,
              minimum: 1,
              maximum: 3,
              description: '1 = low, 2 = medium, 3 = high stakes if wrong',
            },
          },
          required: ['text', 'type', 'entities', 'priority'],
        },
      },
    },
    required: ['claims'],
  },
};

function buildPrompt(segment: string): string {
  return `You extract verifiable factual claims from a legal negotiation transcript segment.

A claim is verifiable if it asserts something that could be checked against
documents or public sources:
- Numbers, dates, dollar amounts, percentages
- Case citations, statutory references
- Named events or named documents
- Specific qualitative assertions about the case

NOT claims: opinions, predictions, rhetorical questions, hedged language
("I think", "maybe", "probably").

For each claim extract: text (standalone sentence), type, entities
(the proper nouns that identify it), priority (1 low to 3 high, based on
how consequential being wrong would be in a negotiation).

Return via the extract_claims tool. If no claims, return { "claims": [] }.

Transcript segment:
"""
${segment}
"""`;
}

export async function POST(req: Request) {
  const rl = rateLimit(getClientIp(req), 'claims');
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

  const parsed = ClaimsRequest.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid request body' },
      { status: 400 },
    );
  }

  try {
    const ai = getGemini();
    const response = await ai.models.generateContent({
      model: GEMINI_FLASH,
      contents: buildPrompt(parsed.data.segment),
      config: {
        temperature: 0.1,
        maxOutputTokens: 1024,
        tools: [{ functionDeclarations: [EXTRACT_CLAIMS] }],
        toolConfig: {
          functionCallingConfig: {
            mode: FunctionCallingConfigMode.ANY,
            allowedFunctionNames: ['extract_claims'],
          },
        },
      },
    });

    const call = response.functionCalls?.[0];
    if (!call?.args) {
      throw new Error('Model did not return a function call');
    }

    const validated = ClaimsResponse.safeParse(call.args);
    if (!validated.success) {
      throw new Error('Tool output failed schema validation');
    }

    return NextResponse.json({ data: validated.data });
  } catch (err) {
    console.error('[api/claims] error', err);
    return NextResponse.json(
      { error: 'Failed to extract claims' },
      { status: 500 },
    );
  }
}
