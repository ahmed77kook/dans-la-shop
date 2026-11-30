import { NextResponse } from 'next/server';
import { makeToken, passwordOk } from '@/lib/auth';

export async function POST(req) {
  let b = {};
  try { b = await req.json(); } catch {}
  if (!passwordOk(b.password || '')) return NextResponse.json({ error: 'Wrong password' }, { status: 401 });
  const res = NextResponse.json({ ok: true });
  res.cookies.set('dl_admin', makeToken(), { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 7 * 24 * 60 * 60 });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set('dl_admin', '', { path: '/', maxAge: 0 });
  return res;
}
