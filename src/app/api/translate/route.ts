import { NextRequest, NextResponse } from 'next/server';
import { fetchJSON } from '@/lib/http';
import { validateTranslation } from '@/lib/translation-response';

export async function POST(request: NextRequest) {
  let body;
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }); }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return NextResponse.json({ error: 'Text is required' }, { status: 400 });
  }
  const { text, from = 'en', to = 'vi' } = body;
  if (typeof text !== 'string' || !text.trim()) {
    return NextResponse.json({ error: 'Text is required' }, { status: 400 });
  }
  if (text.length > 5000) {
    return NextResponse.json({ error: 'Text too long (max 5000 chars)' }, { status: 400 });
  }
  const langRegex = /^[a-z]{2,3}$/;
  if (typeof from !== 'string' || typeof to !== 'string' || !langRegex.test(from) || !langRegex.test(to)) {
    return NextResponse.json({ error: 'Invalid language code' }, { status: 400 });
  }

  try {
    const url = new URL('https://translate.googleapis.com/translate_a/single');
    url.search = new URLSearchParams({ client: 'gtx', sl: from, tl: to, dt: 't', q: text }).toString();
    const { response, data } = await fetchJSON<unknown>(url.toString(), { signal: request.signal }, 10_000);
    if (!response.ok || !Array.isArray(data) || !Array.isArray(data[0]) || !data[0].length) {
      throw new Error('Translation unavailable');
    }
    const segments = data[0] as unknown[];
    if (!segments.every(item => Array.isArray(item) && typeof item[0] === 'string')) {
      throw new Error('Invalid translation segments');
    }
    const translated = validateTranslation(segments.map(item => (item as string[])[0]).join(''), text, from, to);
    return NextResponse.json({ original: text, translated, from, to });
  } catch {
    // Never return the source as a successful translation or log learner content.
    return NextResponse.json({ error: 'Chưa dịch được đoạn này. Hãy tắt rồi bật lại Dịch để thử lại.' }, { status: 502 });
  }
}
