import { NextRequest, NextResponse } from 'next/server';
import { fetchJSON } from '@/lib/http';

export async function GET(request: NextRequest) {
  const word = request.nextUrl.searchParams.get('word')?.trim();
  if (!word || word.length > 80) return NextResponse.json({ error: 'Enter a word of up to 80 characters.' }, { status: 400 });
  try {
    const { response, data } = await fetchJSON<unknown>(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word.toLowerCase())}`, {
      next: { revalidate: 86400 }, signal: request.signal,
    }, 6_000);
    if (!response.ok) return NextResponse.json({ error: response.status === 404 ? `No dictionary entry for “${word}”. Try a base form or check the spelling.` : 'The dictionary is unavailable. Please try again.' }, { status: response.status === 404 ? 404 : 502 });
    if (!Array.isArray(data) || !data.length) throw new Error('Invalid dictionary response');
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: 'The dictionary did not respond in time. Please try again.' }, { status: 504 });
  }
}
