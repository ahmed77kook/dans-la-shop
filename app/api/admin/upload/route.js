import { NextResponse } from 'next/server';
import { put } from '@vercel/blob';
import { isAdmin } from '@/lib/auth';

// Vercel refuses request bodies over 4.5 MB, so the limit is 4 MB.
export async function POST(req) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const file = (await req.formData()).get('file');
  if (!file || typeof file === 'string' || !String(file.type).startsWith('image/') || file.size > 4 * 1024 * 1024) {
    return NextResponse.json({ error: 'Please upload an image under 4 MB.' }, { status: 400 });
  }
  const safe = String(file.name).replace(/[^a-z0-9.]+/gi, '-').slice(-60);
  const { url } = await put('products/' + Date.now() + '-' + safe, file, { access: 'public' });
  return NextResponse.json({ url });
}
