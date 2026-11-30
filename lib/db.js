import { neon } from '@neondatabase/serverless';

// Connect on first use, not when the file is imported, so `next build` does not crash
// when DATABASE_URL is not set yet (for example on the first deploy).
let client;
export function sql(strings, ...values) {
  if (!client) {
    if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set');
    client = neon(process.env.DATABASE_URL);
  }
  return client(strings, ...values);
}
