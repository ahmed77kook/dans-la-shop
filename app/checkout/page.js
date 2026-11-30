'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from '@/components/cart';
import BagArt from '@/components/BagArt';
import { shippingFor, egp } from '@/lib/config';

export default function Checkout() {
  const { items, ready, setQty } = useCart();
  const router = useRouter();
  const [f, setF] = useState({ name: '', phone: '', city: '', address: '', notes: '', payment: 'cod' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const shipping = shippingFor(subtotal);
  const on = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setErr('');
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...f, items: items.map((i) => ({ id: i.id, qty: i.qty })) }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.id) throw new Error(data.error || 'Something went wrong. Please try again.');
      // The bag is emptied on the thank you page, so it is kept if a card payment fails.
      if (data.redirect) window.location.href = data.redirect;
      else router.push('/thanks?order=' + data.id);
    } catch (ex) {
      setErr(ex.message);
      setBusy(false);
    }
  }

  if (!ready) {
    return <main className="page"><div className="wrap"><h1>Your bag</h1><p className="muted">Loading…</p></div></main>;
  }

  if (items.length === 0) {
    return (
      <main className="page"><div className="wrap">
        <h1>Your bag</h1>
        <p className="muted">Your bag is empty.</p>
        <Link className="btn" href="/#collection">Shop the collection</Link>
      </div></main>
    );
  }

  return (
    <main className="page"><div className="wrap">
      <h1>Checkout</h1>
      <div className="co">
        <form onSubmit={submit}>
          <label className="field"><span>Full name</span><input required value={f.name} onChange={on('name')} autoComplete="name" /></label>
          <label className="field"><span>Mobile number</span><input required inputMode="tel" placeholder="01012345678" value={f.phone} onChange={on('phone')} autoComplete="tel" /></label>
          <label className="field"><span>City</span><input required value={f.city} onChange={on('city')} autoComplete="address-level2" /></label>
          <label className="field"><span>Address</span><textarea required rows={3} value={f.address} onChange={on('address')} autoComplete="street-address" /></label>
          <label className="field"><span>Notes (optional)</span><input value={f.notes} onChange={on('notes')} /></label>
          <div className="pay">
            <label><input type="radio" name="pay" checked={f.payment === 'cod'} onChange={() => setF({ ...f, payment: 'cod' })} /> Cash on delivery</label>
            <label><input type="radio" name="pay" checked={f.payment === 'card'} onChange={() => setF({ ...f, payment: 'card' })} /> Pay by card</label>
          </div>
          {err && <p className="err" role="alert">{err}</p>}
          <button className="btn" disabled={busy}>{busy ? 'Placing order…' : 'Place order'}</button>
        </form>

        <aside className="sum">
          {items.map((i) => (
            <div className="line" key={i.id} style={{ padding: '10px 0' }}>
              <div className="tile"><BagArt p={i} /></div>
              <div>
                <strong>{i.name}</strong>
                <div className="qty">
                  <button type="button" aria-label="Less" onClick={() => setQty(i.id, i.qty - 1)}>−</button>
                  {i.qty}
                  <button type="button" aria-label="More" disabled={i.qty >= (i.max || 10)} onClick={() => setQty(i.id, i.qty + 1)}>+</button>
                </div>
              </div>
              <span>{egp(i.price * i.qty)}</span>
            </div>
          ))}
          <div className="r"><span>Subtotal</span><span>{egp(subtotal)}</span></div>
          <div className="r"><span>Shipping</span><span>{shipping ? egp(shipping) : 'Free'}</span></div>
          <div className="r tot"><span>Total</span><span>{egp(subtotal + shipping)}</span></div>
        </aside>
      </div>
    </div></main>
  );
}
