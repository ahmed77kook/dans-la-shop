'use client';
import { createContext, useContext, useEffect, useRef, useState } from 'react';

const Ctx = createContext(null);
export const useCart = () => useContext(Ctx);

const MAX = 10;

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  // false until the saved bag is read from this browser, so pages don't flash "Your bag is empty".
  const [ready, setReady] = useState(false);
  const [msg, setMsg] = useState('');
  const timer = useRef();

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('dl_cart') || '[]');
      if (Array.isArray(saved)) setItems(saved.filter((i) => i && Number.isInteger(i.id) && i.qty > 0));
    } catch {}
    setReady(true);
  }, []);

  const update = (fn) =>
    setItems((prev) => {
      const next = fn(prev);
      try { localStorage.setItem('dl_cart', JSON.stringify(next)); } catch {}
      return next;
    });

  const say = (text) => {
    clearTimeout(timer.current);
    setMsg(text);
    timer.current = setTimeout(() => setMsg(''), 1900);
  };

  const add = (p) => {
    const limit = Math.min(MAX, p.stock ?? MAX);
    const inBag = items.find((i) => i.id === p.id);
    if (inBag && inBag.qty >= limit) return say('No more of ' + p.name + ' in stock');
    update((prev) =>
      prev.some((i) => i.id === p.id)
        ? prev.map((i) => (i.id === p.id ? { ...i, qty: Math.min(limit, i.qty + 1), price: p.price, max: limit } : i))
        : [...prev, { id: p.id, name: p.name, price: p.price, shape: p.shape, color: p.color, image_url: p.image_url, max: limit, qty: 1 }]
    );
    say(p.name + ' added to your bag');
  };
  const setQty = (id, qty) =>
    update((prev) =>
      qty < 1 ? prev.filter((i) => i.id !== id) : prev.map((i) => (i.id === id ? { ...i, qty: Math.min(i.max || MAX, qty) } : i))
    );
  const clear = () => update(() => []);
  const count = items.reduce((n, i) => n + i.qty, 0);

  return (
    <Ctx.Provider value={{ items, ready, add, setQty, clear, count }}>
      {children}
      <div className={'toast' + (msg ? ' on' : '')} role="status">{msg}</div>
    </Ctx.Provider>
  );
}
