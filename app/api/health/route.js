import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({ ok: true, service: 'bacchi-syre-platform-v3-online' });
}
