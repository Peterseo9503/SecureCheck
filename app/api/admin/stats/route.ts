import { NextResponse } from 'next/server';
import { computeStats } from '@/lib/stats';
import { listSubmissions } from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function GET() {
  const subs = await listSubmissions();
  return NextResponse.json(computeStats(subs));
}
