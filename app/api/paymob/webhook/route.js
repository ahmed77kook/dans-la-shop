import { sql } from '@/lib/db';
import { verifyHmac } from '@/lib/paymob';
import { notifyOrder } from '@/lib/notify';

// Paymob calls this when a card payment finishes. Set it as the transaction processed callback too,
// if your Paymob dashboard asks for one: https://YOUR-DOMAIN/api/paymob/webhook
export async function POST(req) {
  const hmac = new URL(req.url).searchParams.get('hmac');
  let body;
  try { body = await req.json(); } catch { return new Response('bad request', { status: 400 }); }
  const obj = body && body.obj;
  if (!obj || !verifyHmac(obj, hmac)) return new Response('forbidden', { status: 403 });

  // Our order number comes back as merchant_order_id (from special_reference), or in the extras.
  const ref = (obj.order && obj.order.merchant_order_id) ?? (obj.payment_key_claims && obj.payment_key_claims.extra && obj.payment_key_claims.extra.order_id);
  const id = Number(ref);
  if (!ref || !Number.isInteger(id)) return new Response('ok');

  if (obj.success === true && obj.pending !== true) {
    const [paid] = await sql`update orders set payment_status = 'paid' where id = ${id} and payment_status <> 'paid' returning *`;
    if (paid) {
      for (const i of paid.items) await sql`update products set stock = greatest(stock - ${i.qty}, 0) where id = ${i.id}`;
      await notifyOrder(paid);
    }
  } else if (obj.success === false) {
    await sql`update orders set payment_status = 'failed' where id = ${id} and payment_status = 'pending'`;
  }
  return new Response('ok');
}
