import './globals.css';
import './extra.css';
import Link from 'next/link';
import { CartProvider } from '@/components/cart';
import Header from '@/components/Header';
import BagDefs from '@/components/BagDefs';

export const metadata = {
  title: 'Dans La – Bags',
  description: 'Bags for the girl who is always going somewhere.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Antonio:wght@400;600&family=Jost:wght@300;400;500&family=Pinyon+Script&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <BagDefs />
        <CartProvider>
          <Header />
          {children}
          <footer id="contact">
            <div className="wrap">
              <div className="cols">
                <div>
                  <Link className="logo" href="/">Dans La</Link>
                  <p style={{ color: 'var(--muted)', maxWidth: '32ch', margin: '8px 0 0' }}>
                    Bags for the girl who is always going somewhere.
                  </p>
                </div>
                <div><h4>Shop</h4><ul><li><Link href="/#collection">All bags</Link></li><li><Link href="/checkout">Your bag</Link></li></ul></div>
                <div><h4>Help</h4><ul><li><a href="#">Shipping</a></li><li><a href="#">Returns</a></li><li><a href="#">Care guide</a></li></ul></div>
                <div><h4>Follow</h4><ul><li><a href="#">Instagram</a></li><li><a href="#">TikTok</a></li><li><a href="#">WhatsApp</a></li></ul></div>
              </div>
              <p className="cp">© 2026 Dans La. Cairo, Egypt.</p>
            </div>
          </footer>
        </CartProvider>
      </body>
    </html>
  );
}
