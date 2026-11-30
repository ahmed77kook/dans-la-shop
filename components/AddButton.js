'use client';
import { useCart } from './cart';

export default function AddButton({ p }) {
  const { add } = useCart();
  if (p.stock <= 0) return <button className="add" disabled>Sold out</button>;
  return <button className="add" onClick={() => add(p)}>Add to bag</button>;
}
