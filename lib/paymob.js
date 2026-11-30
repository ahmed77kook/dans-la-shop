import crypto from 'crypto';

const SITE = () => process.env.SITE_URL || 'http://localhost:3000';

// Creates a Paymob hosted checkout (Intention API) and returns the URL to send the customer to.
// NOTE: written from Paymob's public docs and not tested against a live account. Check it in
// Paymob's test mode before going live.
export async function createCheckout(o) {
  const lines = o.items.map((i) => ({
    name: i.name,
    amount: i.price * 100,
    description: i.name,
    quantity: i.qty,
  }));
  if (o.shipping > 0) lines.push({ name: 'Shipping', amount: o.shipping * 100, description: 'Shipping', quantity: 1 });

  const [first, ...rest] = o.name.split(' ');
  const res = await fetch('https://accept.paymob.com/v1/intention/', {
    method: 'POST',
    headers: { Authorization: 'Token ' + process.env.PAYMOB_SECRET_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      amount: o.total * 100,
      currency: 'EGP',
      payment_methods: [Number(process.env.PAYMOB_INTEGRATION_ID)],
      items: lines,
      billing_data: {
        first_name: first || 'Customer',
        last_name: rest.join(' ') || 'NA',
        email: 'customer@example.com',
        phone_number: o.phone,
        street: o.address,
        city: o.city,
        country: 'EG',
        building: 'NA',
        floor: 'NA',
        apartment: 'NA',
      },
      special_reference: String(o.id),
      extras: { order_id: o.id },
      notification_url: SITE() + '/api/paymob/webhook',
      // "order", not "id": Paymob adds its own id (the transaction id) and success=true/false to this address.
      redirection_url: SITE() + '/thanks?order=' + o.id,
    }),
  });
  const data = await res.json();
  if (!res.ok || !data.client_secret) throw new Error('Paymob refused the request');
  return (
    'https://accept.paymob.com/unifiedcheckout/?publicKey=' +
    encodeURIComponent(process.env.PAYMOB_PUBLIC_KEY) +
    '&clientSecret=' +
    encodeURIComponent(data.client_secret)
  );
}

// Fields Paymob signs in a transaction callback, in the order they must be joined.
const FIELDS = [
  'amount_cents', 'created_at', 'currency', 'error_occured', 'has_parent_transaction', 'id',
  'integration_id', 'is_3d_secure', 'is_auth', 'is_capture', 'is_refunded', 'is_standalone_payment',
  'is_voided', 'order.id', 'owner', 'pending', 'source_data.pan', 'source_data.sub_type',
  'source_data.type', 'success',
];
const pick = (obj, path) => path.split('.').reduce((a, k) => (a == null ? a : a[k]), obj);

export function verifyHmac(obj, received) {
  if (!received || !process.env.PAYMOB_HMAC) return false;
  const text = FIELDS.map((f) => String(pick(obj, f) ?? '')).join('');
  const good = crypto.createHmac('sha512', process.env.PAYMOB_HMAC).update(text).digest('hex');
  return good.length === received.length && crypto.timingSafeEqual(Buffer.from(good), Buffer.from(received));
}
