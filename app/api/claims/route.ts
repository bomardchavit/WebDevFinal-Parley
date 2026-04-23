// TODO: M3 - Claude claim extraction (see SPEC §8.2)
import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function POST() {
  return NextResponse.json({ error: 'Not implemented yet' }, { status: 501 });
}
