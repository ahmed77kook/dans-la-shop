import crypto from 'crypto';
import { cookies } from 'next/headers';

const sign = (v) => crypto.createHmac('sha256', process.env.ADMIN_SECRET || '').update(v).digest('hex');
const digest = (v) => crypto.createHash('sha256').update(String(v)).digest();

export function passwordOk(input) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  return crypto.timingSafeEqual(digest(input), digest(expected));
}

export function makeToken() {
  const exp = String(Date.now() + 7 * 24 * 60 * 60 * 1000);
  return exp + '.' + sign(exp);
}

export async function isAdmin() {
  if (!process.env.ADMIN_SECRET) return false;
  const value = (await cookies()).get('dl_admin')?.value;
  if (!value) return false;
  const [exp, sig] = value.split('.');
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  const good = sign(exp);
  return sig.length === good.length && crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(good));
}
