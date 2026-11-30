'use client';
import { useEffect, useState } from 'react';
import { egp } from '@/lib/config';

const EMPTY = { name: '', material: '', price: 0, stock: 0, shape: 'box', color: '#e8b9cf', image_url: '', active: true };
const STATUS = ['new', 'confirmed', 'shipped', 'delivered', 'cancelled'];

export default function Admin() {
  const [auth, setAuth] = useState(null);
  const [tab, setTab] = useState('orders');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState(null);
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');

  const [loadErr, setLoadErr] = useState('');

  async function load() {
    try {
      const [a, b] = await Promise.all([fetch('/api/admin/products'), fetch('/api/admin/orders')]);
      if (a.status === 401 || b.status === 401) return setAuth(false);
      if (!a.ok || !b.ok) throw new Error();
      setProducts(await a.json());
      setOrders(await b.json());
      setLoadErr('');
      setAuth(true);
    } catch {
      setLoadErr('Could not load the dashboard. Check that the database is connected, then reload the page.');
      setAuth((v) => (v === null ? true : v));
    }
  }
  useEffect(() => { load(); }, []);

  async function login(e) {
    e.preventDefault();
    const r = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: pw }) });
    if (r.ok) { setErr(''); setPw(''); load(); }
    else setErr(r.status === 401 ? 'Wrong password' : 'Could not sign in. Please try again.');
  }
  async function logout() {
    await fetch('/api/admin/login', { method: 'DELETE' });
    setAuth(false);
  }
  async function saveProduct(e) {
    e.preventDefault();
    const r = await fetch('/api/admin/products', { method: form.id ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    if (!r.ok) return setErr((await r.json().catch(() => ({}))).error || 'Could not save');
    setErr(''); setForm(null); load();
  }
  async function remove(id) {
    if (!window.confirm('Delete this product?')) return;
    await fetch('/api/admin/products?id=' + id, { method: 'DELETE' });
    load();
  }
  async function upload(e) {
    const file = e.target.files[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    setErr('Uploading…');
    const r = await fetch('/api/admin/upload', { method: 'POST', body: fd });
    const d = await r.json().catch(() => ({}));
    if (d.url) { setErr(''); setForm((f) => ({ ...f, image_url: d.url })); }
    else setErr(d.error || (r.status === 413 ? 'Please upload an image under 4 MB.' : 'Upload failed'));
  }
  async function patchOrder(id, patch) {
    await fetch('/api/admin/orders', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, ...patch }) });
    load();
  }
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  if (auth === null) return <main className="admin"><div className="wrap">Loading…</div></main>;

  if (auth === false) {
    return (
      <main className="admin"><div className="wrap">
        <h1 style={{ font: '400 40px "Antonio",sans-serif', textTransform: 'uppercase' }}>Admin</h1>
        <form onSubmit={login} className="panel">
          <label className="field"><span>Password</span><input type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoFocus /></label>
          {err && <p className="err">{err}</p>}
          <button className="btn">Sign in</button>
        </form>
      </div></main>
    );
  }

  return (
    <main className="admin"><div className="wrap">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ font: '400 40px "Antonio",sans-serif', textTransform: 'uppercase', margin: 0 }}>Admin</h1>
        <button className="add" onClick={logout}>Sign out</button>
      </div>
      {loadErr && <p className="err" role="alert">{loadErr}</p>}
      <div className="tabs">
        <button className={tab === 'orders' ? 'on' : ''} onClick={() => setTab('orders')}>Orders ({orders.length})</button>
        <button className={tab === 'products' ? 'on' : ''} onClick={() => setTab('products')}>Products ({products.length})</button>
      </div>

      {tab === 'orders' && (
        <div style={{ overflowX: 'auto' }}>
          <table className="tbl">
            <thead><tr><th>#</th><th>Customer</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th></tr></thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td>{o.id}<br /><small className="muted">{new Date(o.created_at).toLocaleDateString('en-GB')}</small></td>
                  <td>{o.name}<br /><a href={'tel:' + o.phone}>{o.phone}</a><br /><small>{o.city}, {o.address}</small>{o.notes && <><br /><small className="muted">{o.notes}</small></>}</td>
                  <td>{(Array.isArray(o.items) ? o.items : []).map((i) => i.qty + ' x ' + i.name).join(', ')}</td>
                  <td>{egp(o.total)}</td>
                  <td>
                    <span className="badge">{o.payment_method === 'cod' ? 'Cash on delivery' : 'Card'}</span><br />
                    <select value={o.payment_status} onChange={(e) => patchOrder(o.id, { payment_status: e.target.value })}>
                      <option>pending</option><option>paid</option><option>failed</option>
                    </select>
                  </td>
                  <td>
                    <select value={o.status} onChange={(e) => patchOrder(o.id, { status: e.target.value })}>
                      {STATUS.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {orders.length === 0 && <p className="muted">No orders yet.</p>}
        </div>
      )}

      {tab === 'products' && (
        <>
          {form ? (
            <form className="panel" onSubmit={saveProduct}>
              <label className="field"><span>Name</span><input required value={form.name} onChange={set('name')} /></label>
              <label className="field"><span>Short description</span><input value={form.material} onChange={set('material')} /></label>
              <label className="field"><span>Price (EGP)</span><input type="number" min="0" value={form.price} onChange={set('price')} /></label>
              <label className="field"><span>Stock</span><input type="number" min="0" value={form.stock} onChange={set('stock')} /></label>
              <label className="field"><span>Photo</span><input type="file" accept="image/*" onChange={upload} /></label>
              {form.image_url && <p><img src={form.image_url} alt="" style={{ width: 90, borderRadius: 10 }} /> <button type="button" className="add" onClick={() => setForm((f) => ({ ...f, image_url: '' }))}>Remove photo</button></p>}
              <label className="field"><span>Drawing used until a photo is added</span>
                <select value={form.shape} onChange={set('shape')}><option>box</option><option>tote</option><option>hobo</option><option>bucket</option></select>
              </label>
              <label className="field"><span>Drawing colour</span><input type="color" value={form.color} onChange={set('color')} /></label>
              <label style={{ display: 'flex', gap: 8, marginBottom: 14 }}><input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} /> Show on the shop</label>
              {err && <p className="err">{err}</p>}
              <button className="btn">Save</button>{' '}
              <button type="button" className="add" onClick={() => { setForm(null); setErr(''); }}>Cancel</button>
            </form>
          ) : (
            <p><button className="btn" onClick={() => setForm(EMPTY)}>Add product</button></p>
          )}
          <table className="tbl">
            <thead><tr><th>Name</th><th>Price</th><th>Stock</th><th>Shown</th><th></th></tr></thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>{p.name}<br /><small className="muted">{p.material}</small></td>
                  <td>{egp(p.price)}</td>
                  <td>{p.stock}</td>
                  <td>{p.active ? 'Yes' : 'Hidden'}</td>
                  <td><button className="add" onClick={() => { setErr(''); setForm({ ...p }); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Edit</button><button className="add" onClick={() => remove(p.id)}>Delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div></main>
  );
}
