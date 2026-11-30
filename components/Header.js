'use client';
import Link from 'next/link';
import { useCart } from './cart';

export default function Header() {
  const { count } = useCart();
  return (
    <>
      <div className="announce">A pink gift box comes with every order.</div>
      <header>
        <div className="wrap bar">
          <nav>
            <Link href="/#collection">Shop</Link>
            <Link href="/#story">Our story</Link>
            <Link href="/#contact">Contact</Link>
          </nav>
          <Link className="logo" href="/">Dans La</Link>
          <Link className="bagbtn" href="/checkout" aria-label="Your bag">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round">
              <path d="M5 8h14l1 12H4zM9 8V6a3 3 0 0 1 6 0v2" />
            </svg>
            <b>{count}</b>
          </Link>
        </div>
      </header>
    </>
  );
}
