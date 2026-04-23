// TODO: M3 - pgvector + Claude rerank (see SPEC §8.4)
import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function POST() {
  return NextResponse.json({ error: 'Not implemented yet' }, { status: 501 });
}
