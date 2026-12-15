import { NextResponse } from 'next/server';
import { getAllGrants } from '../../lib/grants';

export async function GET() {
  const result = await getAllGrants();
  return NextResponse.json({
    ok: true,
    ...result,
  });
}
