import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { isAdmin } from '@/lib/auth';

const no = () => NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
const STATUS = ['new', 'confirmed', 'shipped', 'delivered', 'cancelled'];
const PAY = ['pending', 'paid', 'failed'];

export async function GET() {
  if (!(await isAdmin())) return no();
  return NextResponse.json(await sql`select * from orders order by id desc limit 200`);
}

export async function PATCH(req) {
  if (!(await isAdmin())) return no();
  let b;
  try { b = await req.json(); } catch { return NextResponse.json({ error: 'Bad request' }, { status: 400 }); }
  const id = Number(b.id);
  if (!Number.isInteger(id)) return NextResponse.json({ error: 'Bad request' }, { status: 400 });
  if (STATUS.includes(b.status)) await sql`update orders set status = ${b.status} where id = ${id}`;
  if (PAY.includes(b.payment_status)) await sql`update orders set payment_status = ${b.payment_status} where id = ${id}`;
  return NextResponse.json({ ok: true });
}
