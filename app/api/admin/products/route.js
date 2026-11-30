import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { isAdmin } from '@/lib/auth';

const no = () => NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
const SHAPES = ['box', 'tote', 'hobo', 'bucket'];

function clean(b) {
  return {
    name: String(b.name || '').trim().slice(0, 100),
    material: String(b.material || '').trim().slice(0, 150),
    price: Math.max(0, Math.floor(Number(b.price) || 0)),
    stock: Math.max(0, Math.floor(Number(b.stock) || 0)),
    shape: SHAPES.includes(b.shape) ? b.shape : 'box',
    color: /^#[0-9a-f]{6}$/i.test(b.color) ? b.color : '#e8b9cf',
    image_url: String(b.image_url || '').trim().slice(0, 500),
    active: b.active !== false,
  };
}

export async function GET() {
  if (!(await isAdmin())) return no();
  return NextResponse.json(await sql`select * from products order by id`);
}

export async function POST(req) {
  if (!(await isAdmin())) return no();
  let b;
  try { b = await req.json(); } catch { return NextResponse.json({ error: 'Bad request' }, { status: 400 }); }
  const p = clean(b);
  if (!p.name) return NextResponse.json({ error: 'Name is required' }, { status: 400 });
  const [row] = await sql`insert into products (name, material, price, stock, shape, color, image_url, active)
    values (${p.name}, ${p.material}, ${p.price}, ${p.stock}, ${p.shape}, ${p.color}, ${p.image_url}, ${p.active}) returning *`;
  return NextResponse.json(row);
}

export async function PUT(req) {
  if (!(await isAdmin())) return no();
  let b;
  try { b = await req.json(); } catch { return NextResponse.json({ error: 'Bad request' }, { status: 400 }); }
  const p = clean(b);
  if (!p.name) return NextResponse.json({ error: 'Name is required' }, { status: 400 });
  const [row] = await sql`update products set name = ${p.name}, material = ${p.material}, price = ${p.price}, stock = ${p.stock},
    shape = ${p.shape}, color = ${p.color}, image_url = ${p.image_url}, active = ${p.active} where id = ${Number(b.id)} returning *`;
  if (!row) return NextResponse.json({ error: 'Product not found' }, { status: 404 });
  return NextResponse.json(row);
}

export async function DELETE(req) {
  if (!(await isAdmin())) return no();
  const id = Number(new URL(req.url).searchParams.get('id'));
  await sql`delete from products where id = ${id}`;
  return NextResponse.json({ ok: true });
}
