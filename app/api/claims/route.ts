import { NextResponse } from 'next/server';
import { Type } from '@google/genai';
import { getGemini, TEXT_MODEL } from '@/lib/gemini';
import { getClientIp, rateLimit } from '@/lib/ratelimit';
import { ClaimsRequest, ClaimsResponse } from '@/lib/validators';

export const runtime = 'nodejs';
export const maxDuration = 15;

const CLAIMS_SCHEMA = {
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
          priority: { type: Type.NUMBER, minimum: 1, maximum: 3 },
        },
        required: ['text', 'type', 'entities', 'priority'],
      },
    },
  },
  required: ['claims'],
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

Return a JSON object with shape { claims: [...] }. If no claims, return { claims: [] }.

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
      model: TEXT_MODEL,
      contents: buildPrompt(parsed.data.segment),
      config: {
        temperature: 0.2,
        maxOutputTokens: 2048,
        thinkingConfig: { thinkingBudget: 0 },
        responseMimeType: 'application/json',
        responseSchema: CLAIMS_SCHEMA,
      },
    });

    const text = response.text;
    if (!text) throw new Error('Empty model response');

    const parsedJson = JSON.parse(text);
    const validated = ClaimsResponse.safeParse(parsedJson);
    if (!validated.success) {
      throw new Error('Response failed schema validation');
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
