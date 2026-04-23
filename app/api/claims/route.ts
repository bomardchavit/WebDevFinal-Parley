import { NextResponse } from 'next/server';
import { getAnthropic } from '@/lib/anthropic';
import { getClientIp, rateLimit } from '@/lib/ratelimit';
import { ClaimsRequest, ClaimsResponse } from '@/lib/validators';

export const runtime = 'nodejs';
export const maxDuration = 15;

const MODEL = 'claude-opus-4-7';

const EXTRACT_CLAIMS_TOOL = {
  name: 'extract_claims',
  description:
    'Return the list of verifiable claims extracted from a transcript segment.',
  input_schema: {
    type: 'object' as const,
    properties: {
      claims: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            text: { type: 'string' },
            type: {
              type: 'string',
              enum: ['numerical', 'citation', 'event', 'assertion'],
            },
            entities: { type: 'array', items: { type: 'string' } },
            priority: { type: 'integer', enum: [1, 2, 3] },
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
  const ip = getClientIp(req);
  const rl = rateLimit(ip, 'claims');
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
    const anthropic = getAnthropic();
    const response = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 1024,
      tools: [EXTRACT_CLAIMS_TOOL],
      tool_choice: { type: 'tool', name: 'extract_claims' },
      messages: [{ role: 'user', content: buildPrompt(parsed.data.segment) }],
    });

    const toolBlock = response.content.find(
      (b): b is Extract<typeof b, { type: 'tool_use' }> => b.type === 'tool_use',
    );
    if (!toolBlock) {
      throw new Error('Model did not return tool_use');
    }

    const validated = ClaimsResponse.safeParse(toolBlock.input);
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
