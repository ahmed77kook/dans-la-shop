import { NextResponse } from 'next/server';
import { makeToken, passwordOk } from '@/lib/auth';
import { rateLimit, clientIp } from '@/lib/rate-limit';

export async function POST(req) {
  // Throttle brute-force: max 5 attempts per IP per minute.
  const rl = rateLimit('login:' + clientIp(req), { limit: 5, windowMs: 60_000 });
  if (!rl.ok) {
    return NextResponse.json({ error: 'Too many attempts. Please wait a minute and try again.' },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfter) } });
  }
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
