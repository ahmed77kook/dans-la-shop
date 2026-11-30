import Link from 'next/link';
import ClearCart from '@/components/ClearCart';

const first = (v) => (Array.isArray(v) ? v[0] : v);

export default async function Thanks({ searchParams }) {
  const q = await searchParams;
  const order = String(first(q.order) || '').replace(/\D/g, '');
  // Paymob sends the customer back here with success=false when the card payment did not go through.
  const failed = first(q.success) === 'false';

  if (failed) {
    return (
      <main className="page"><div className="wrap">
        <h1>Payment not completed</h1>
        <p style={{ maxWidth: '48ch' }}>
          Your card payment{order ? ' for order #' + order : ''} did not go through, so nothing was charged. Your bag is still saved. You can try again or choose cash on delivery.
        </p>
        <Link className="btn" href="/checkout">Back to your bag</Link>
      </div></main>
    );
  }

  return (
    <main className="page"><div className="wrap">
      <ClearCart />
      <h1>Thank you</h1>
      <p style={{ maxWidth: '48ch' }}>
        Your order{order ? ' #' + order : ''} was received. We will message you on the mobile number you gave to confirm it, and it will arrive in a pink box.
      </p>
      <Link className="btn" href="/">Back to the shop</Link>
    </div></main>
  );
}
