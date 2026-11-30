import { egp } from './config';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Emails the shop owner about a new order through Resend. Needs RESEND_API_KEY and ORDER_EMAIL.
// Never throws: a failed email must not fail the customer's order.
export async function notifyOrder(o) {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.ORDER_EMAIL;
  if (!key || !to) return;
  const pay = o.payment_method === 'card' ? 'Card (paid)' : 'Cash on delivery';
  const lines = o.items.map((i) => `<tr><td>${i.qty} x ${esc(i.name)}</td><td style="text-align:right">${egp(i.price * i.qty)}</td></tr>`).join('');
  const html = `
    <div style="font-family:Arial,sans-serif;font-size:15px;color:#333">
      <h2 style="color:#b5557f;margin:0 0 12px">New order #${o.id}</h2>
      <p><b>${esc(o.name)}</b><br><a href="tel:${esc(o.phone)}">${esc(o.phone)}</a><br>${esc(o.city)}, ${esc(o.address)}</p>
      ${o.notes ? `<p>Notes: ${esc(o.notes)}</p>` : ''}
      <table cellpadding="6" style="border-collapse:collapse;min-width:280px">${lines}
        <tr><td>Shipping</td><td style="text-align:right">${o.shipping ? egp(o.shipping) : 'Free'}</td></tr>
        <tr><td><b>Total</b></td><td style="text-align:right"><b>${egp(o.total)}</b></td></tr>
      </table>
      <p>Payment: ${pay}</p>
      ${process.env.SITE_URL ? `<p><a href="${esc(process.env.SITE_URL)}/admin">Open the admin</a></p>` : ''}
    </div>`;
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.ORDER_EMAIL_FROM || 'Dans La <onboarding@resend.dev>',
        to: to.split(',').map((s) => s.trim()).filter(Boolean),
        subject: `New order #${o.id}: ${o.name}, ${egp(o.total)}`,
        html,
      }),
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) console.error('order email failed', res.status, await res.text());
  } catch (e) {
    console.error('order email failed', e);
  }
}
