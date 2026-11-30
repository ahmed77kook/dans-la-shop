'use client';
import { useEffect } from 'react';
import { useCart } from './cart';

// Empties the bag once the order is confirmed (on the thank you page), so a failed card payment keeps it.
export default function ClearCart() {
  const { ready, clear } = useCart();
  useEffect(() => { if (ready) clear(); }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
