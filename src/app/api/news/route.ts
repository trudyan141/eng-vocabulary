import { NextResponse } from 'next/server';
import { newsSites } from '@/data/newsData';
import { enrichNewsCards, extractNewsCards, newsUrl } from '@/lib/news-extraction';

async function fetchPage(url: string, signal: AbortSignal): Promise<string> {
  const response = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; CoachMyEnglish/1.0)', Accept: 'text/html,application/xhtml+xml' },
    signal,
    next: { revalidate: 300 },
  });
  if (!response.ok) throw new Error('Source unavailable');
  return response.text();
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const url = newsUrl(params.get('url') || undefined, 'https://invalid.example');
  if (!url) return NextResponse.json({ success: false, error: 'A valid HTTP(S) source URL is required' }, { status: 400 });
  try {
    const deadline = AbortSignal.any([request.signal, AbortSignal.timeout(18_000)]);
    const html = await fetchPage(url, AbortSignal.any([deadline, AbortSignal.timeout(8_000)]));
    const offset = Math.min(300, Math.max(0, Math.floor(Number(params.get('offset')) || 0)));
    const limit = 12;
    const allCards = extractNewsCards(html, url, params.get('name') || 'External Source', 300);
    const cards = allCards.slice(offset, offset + limit);
    const nextOffset = offset + cards.length;
    const hasMore = nextOffset < allCards.length;
    const articles = await enrichNewsCards(cards, link => fetchPage(link, AbortSignal.any([deadline, AbortSignal.timeout(2_500)])));
    return NextResponse.json({ success: true, articles, nextOffset, hasMore, sources: newsSites, fetchedAt: new Date().toISOString() });
  } catch {
    return NextResponse.json({ success: false, error: 'Could not load this news source. Please try again.' }, { status: 502 });
  }
}
