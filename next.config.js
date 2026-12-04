/** @type {import('next').NextConfig} */

// Content-Security-Policy tuned to what Dans La actually loads:
//  - Google Fonts stylesheet (fonts.googleapis.com) + font files (fonts.gstatic.com)
//  - Product photos from Vercel Blob (*.public.blob.vercel-storage.com)
//  - Inline styles (the site uses many style={} attributes and inline SVG styles)
// 'unsafe-inline' is kept for styles because the design relies on it. Scripts are
// limited to our own origin. Card payments send the browser to Paymob as a normal
// top-level navigation, which CSP does not block, so Paymob is not listed here.
const isDev = process.env.NODE_ENV !== 'production';

// Next.js injects inline hydration scripts, so script-src needs 'unsafe-inline'.
// In dev it also needs 'unsafe-eval' and websocket connections for hot-reload.
// (For a stricter, nonce-based CSP later, we'd move this into middleware.)
const csp = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  isDev
    ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'"
    : "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: blob: https://*.public.blob.vercel-storage.com",
  isDev ? "connect-src 'self' ws: wss:" : "connect-src 'self'",
  "upgrade-insecure-requests",
].join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: csp },
  // Force HTTPS for 2 years, including subdomains, and allow preloading.
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  // Belt-and-braces clickjacking protection alongside frame-ancestors above.
  { key: 'X-Frame-Options', value: 'DENY' },
  // Stop browsers guessing content types (MIME sniffing).
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  // Don't leak full URLs to other sites in the Referer header.
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  // This site needs none of these device APIs — deny them all.
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()' },
  // Isolate the admin/customer data from cross-origin window handles.
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
];

const nextConfig = {
  // Remove the "X-Powered-By: Next.js" header so we don't advertise the stack/version.
  poweredByHeader: false,
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
};

module.exports = nextConfig;
