import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { shippingFor } from '@/lib/config';
import { createCheckout } from '@/lib/paymob';
import { cleanPhone, phoneOk } from '@/lib/phone';
import { notifyOrder } from '@/lib/notify';
import { rateLimit, clientIp } from '@/lib/rate-limit';

const fail = (error, status = 400) => NextResponse.json({ error }, { status });

// Takes stock for every item, only where enough is left. If one item runs out (two people buying the
// last bag at the same moment), the stock already taken is put back and false is returned.
async function takeStock(items) {
  const done = [];
  for (const i of items) {
    const ok = await sql`update products set stock = stock - ${i.qty} where id = ${i.id} and stock >= ${i.qty} returning id`;
    if (!ok.length) {
      for (const d of done) await sql`update products set stock = stock + ${d.qty} where id = ${d.id}`;
      return false;
    }
    done.push(i);
  }
  return true;
}

export async function POST(req) {
  // Throttle order spam / inventory-drain: max 8 orders per IP per minute.
  const rl = rateLimit('order:' + clientIp(req), { limit: 8, windowMs: 60_000 });
  if (!rl.ok) return fail('Too many requests. Please slow down and try again in a moment.', 429);

  let b;
  try { b = await req.json(); } catch { return fail('Bad request'); }
  if (!b || typeof b !== 'object') return fail('Bad request');

  const name = String(b.name || '').trim().slice(0, 100);
  const phone = cleanPhone(b.phone);
  const address = String(b.address || '').trim().slice(0, 300);
  const city = String(b.city || '').trim().slice(0, 80);
  const notes = String(b.notes || '').trim().slice(0, 300);
  const method = b.payment === 'card' ? 'card' : 'cod';

  if (!name || !address || !city || !phoneOk(phone)) {
    return fail('Please check your name, mobile number and address.');
  }

  // Same bag sent twice is merged into one line.
  const qtyById = new Map();
  for (const i of Array.isArray(b.items) ? b.items : []) {
    const id = Number(i && i.id);
    if (!Number.isInteger(id)) continue;
    const qty = Math.max(1, Math.floor(Number(i.qty)) || 1);
    qtyById.set(id, Math.min(10, (qtyById.get(id) || 0) + qty));
  }
  const want = [...qtyById].map(([id, qty]) => ({ id, qty }));
  if (!want.length) return fail('Your bag is empty.');

  try {
    // Prices and stock always come from the database, never from the browser.
    const rows = await sql`select id, name, price, stock from products where active and id = any(${want.map((i) => i.id)})`;
    const items = [];
    for (const w of want) {
      const p = rows.find((r) => Number(r.id) === w.id);
      if (!p || p.stock < w.qty) return fail((p ? p.name : 'An item in your bag') + ' is not available in that quantity.', 409);
      items.push({ id: Number(p.id), name: p.name, price: p.price, qty: w.qty });
    }

    const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
    const shipping = shippingFor(subtotal);
    const total = subtotal + shipping;

    if (method === 'cod' && !(await takeStock(items))) {
      return fail('One of the bags just sold out. Please check your bag and try again.', 409);
    }

    const [order] = await sql`
      insert into orders (name, phone, address, city, notes, items, subtotal, shipping, total, payment_method)
      values (${name}, ${phone}, ${address}, ${city}, ${notes}, ${JSON.stringify(items)}::jsonb, ${subtotal}, ${shipping}, ${total}, ${method})
      returning id`;

    if (method === 'cod') {
      await notifyOrder({ id: order.id, name, phone, address, city, notes, items, shipping, total, payment_method: 'cod' });
      return NextResponse.json({ id: order.id });
    }

    // Card: stock is taken when Paymob confirms the payment (see the webhook).
    try {
      const redirect = await createCheckout({ id: order.id, total, shipping, items, name, phone, address, city });
      return NextResponse.json({ id: order.id, redirect });
    } catch {
      await sql`update orders set payment_status = 'failed' where id = ${order.id}`;
      return fail('Card payment is not available right now. Please choose cash on delivery.', 502);
    }
  } catch (e) {
    console.error('order failed', e);
    return fail('We could not place your order right now. Please try again in a minute.', 500);
  }
}
