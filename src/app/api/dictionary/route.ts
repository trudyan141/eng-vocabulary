import { NextRequest, NextResponse } from 'next/server';
import { fetchJSON } from '@/lib/http';
import { parseWiktionary } from '@/lib/dictionary-fallback.server';

export async function GET(request: NextRequest) {
  const word = request.nextUrl.searchParams.get('word')?.trim().toLowerCase();
  if (!word || word.length > 80) return NextResponse.json({ error: 'Enter a word of up to 80 characters.' }, { status: 400 });
  const owner = new AbortController();
  const signal = AbortSignal.any([owner.signal, request.signal, AbortSignal.timeout(4500)]);
  let startFallback!: () => void;
  const ready = new Promise<void>(resolve => { startFallback = resolve; });
  const timer = setTimeout(startFallback, 300);
  let missing = 0;
  const primary = async () => {
    try {
      const { response, data } = await fetchJSON<unknown>(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`, {
        next: { revalidate: 86400 }, signal,
      }, 4500);
      if (response.status === 404) missing++;
      if (!response.ok || !Array.isArray(data) || !data.length || data.some(entry =>
        typeof entry?.word !== 'string' || !Array.isArray(entry.phonetics) || !Array.isArray(entry.meanings) || !entry.meanings.length
      )) throw new Error('Invalid dictionary response');
      return data;
    } catch (error) { startFallback(); throw error; }
  };
  const fallback = ready.then(async () => {
    signal.throwIfAborted();
    const { response, data } = await fetchJSON<unknown>(`https://en.wiktionary.org/api/rest_v1/page/definition/${encodeURIComponent(word)}`, {
      next: { revalidate: 86400 }, signal,
    }, 4500);
    if (response.status === 404) missing++;
    const entries = response.ok ? parseWiktionary(data, word) : null;
    if (!entries) throw new Error('Wiktionary unavailable');
    return entries;
  });
  try {
    return NextResponse.json(await Promise.any([primary(), fallback]));
  } catch {
    const notFound = missing === 2;
    return NextResponse.json({ error: notFound
      ? 'Không tìm thấy từ này. Hãy thử dạng từ gốc hoặc kiểm tra chính tả.'
      : 'Chưa kết nối được từ điển. Hãy thử lại.' }, { status: notFound ? 404 : 502 });
  } finally {
    clearTimeout(timer);
    owner.abort();
    startFallback();
  }
}
