// Best-effort in-memory rate limiter.
// On Vercel Fluid Compute, function instances are reused across requests, so a
// single abusive source (brute-forcing the admin password, flooding checkout) is
// throttled well in practice. It is NOT a replacement for network-level protection:
// pair it with Vercel Firewall (WAF) rate rules for always-on, cross-instance limits.
const hits = new Map();

export function rateLimit(key, { limit, windowMs }) {
  const now = Date.now();
  // Cheap opportunistic cleanup so the Map can't grow without bound.
  if (hits.size > 5000) {
    for (const [k, v] of hits) if (now > v.reset) hits.delete(k);
  }
  const rec = hits.get(key);
  if (!rec || now > rec.reset) {
    hits.set(key, { count: 1, reset: now + windowMs });
    return { ok: true };
  }
  rec.count++;
  if (rec.count > limit) return { ok: false, retryAfter: Math.max(1, Math.ceil((rec.reset - now) / 1000)) };
  return { ok: true };
}

// First IP in X-Forwarded-For is the real client on Vercel.
export function clientIp(req) {
  const xff = req.headers.get('x-forwarded-for');
  if (xff) return xff.split(',')[0].trim();
  return req.headers.get('x-real-ip') || 'unknown';
}
