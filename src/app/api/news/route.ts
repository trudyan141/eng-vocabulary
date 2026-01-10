import { NextResponse } from 'next/server';
import { newsSites, NewsArticle } from '@/data/newsData';

// Decode HTML entities
function decode(text: string): string {
  if (!text) return '';
  return text
    .replace(/&#x([0-9A-Fa-f]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(parseInt(dec, 10)))
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'")
    .replace(/&rsquo;/g, "'").replace(/&lsquo;/g, "'").replace(/&rdquo;/g, '"')
    .replace(/&ldquo;/g, '"').replace(/&hellip;/g, '...').replace(/<[^>]+>/g, '').trim();
}

// Fetch with timeout
async function fetchWithTimeout(url: string, timeout = 8000): Promise<string> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  try {
    const res = await fetch(url, {
      headers: { 
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      signal: controller.signal,
    });
    clearTimeout(id);
    return res.ok ? await res.text() : '';
  } catch {
    clearTimeout(id);
    return '';
  }
}

// Extract og:image from a page
async function getOgImage(url: string): Promise<string | undefined> {
  try {
    const html = await fetchWithTimeout(url, 3000);
    const match = html.match(/<meta[^>]*property="og:image"[^>]*content="([^"]+)"/i)
      || html.match(/<meta[^>]*content="([^"]+)"[^>]*property="og:image"/i);
    return match?.[1];
  } catch {
    return undefined;
  }
}

// VnExpress - using RSS feed for better reliability
async function scrapeVnExpress(): Promise<NewsArticle[]> {
  // Try RSS feed first
  const rssUrl = 'https://e.vnexpress.net/rss/news.rss';
  const html = await fetchWithTimeout(rssUrl);
  
  if (!html) {
    // Fallback to homepage
    return scrapeVnExpressHomepage();
  }
  
  const articles: NewsArticle[] = [];
  
  // Parse RSS items
  const items = html.match(/<item>([\s\S]*?)<\/item>/gi) || [];
  
  for (const item of items.slice(0, 10)) {
    const titleMatch = item.match(/<title><!\[CDATA\[([\s\S]*?)\]\]><\/title>/i)
      || item.match(/<title>([\s\S]*?)<\/title>/i);
    const linkMatch = item.match(/<link>([\s\S]*?)<\/link>/i);
    const descMatch = item.match(/<description><!\[CDATA\[([\s\S]*?)\]\]><\/description>/i);
    const imgMatch = item.match(/<image>([\s\S]*?)<\/image>/i)
      || item.match(/src="([^"]+\.(?:jpg|png|webp)[^"]*)"/i);
    
    if (titleMatch && linkMatch) {
      const link = linkMatch[1].trim();
      articles.push({
        id: `vnexpress-${articles.length}`,
        title: decode(titleMatch[1]),
        description: descMatch ? decode(descMatch[1]).substring(0, 150) : '',
        link,
        imageUrl: imgMatch?.[1],
        pubDate: new Date().toISOString(),
        source: 'VnExpress',
        sourceId: 'vnexpress',
      });
    }
  }
  
  // Get images for all articles
  await Promise.all(articles.map(async (a, i) => {
    if (!a.imageUrl) {
      const img = await getOgImage(a.link);
      if (img) articles[i].imageUrl = img;
    }
  }));
  
  return articles;
}

async function scrapeVnExpressHomepage(): Promise<NewsArticle[]> {
  const html = await fetchWithTimeout('https://e.vnexpress.net/');
  if (!html) return [];
  
  const articles: NewsArticle[] = [];
  const seen = new Set<string>();
  
  const pattern = /<a[^>]*href="(https:\/\/e\.vnexpress\.net\/news\/[^"]+)"[^>]*title="([^"]{20,})"/gi;
  let match;
  
  while ((match = pattern.exec(html)) !== null && articles.length < 10) {
    const [, link, title] = match;
    if (!seen.has(link)) {
      seen.add(link);
      articles.push({
        id: `vnexpress-${articles.length}`,
        title: decode(title),
        description: '',
        link,
        imageUrl: undefined,
        pubDate: new Date().toISOString(),
        source: 'VnExpress',
        sourceId: 'vnexpress',
      });
    }
  }
  
  return articles;
}

// Tuoi Tre - using news.tuoitre.vn (tuoitrenews.vn redirects here)
async function scrapeTuoiTre(): Promise<NewsArticle[]> {
  // Use the actual domain that tuoitrenews.vn redirects to
  const html = await fetchWithTimeout('https://news.tuoitre.vn/');
  if (!html) return [];
  
  const articles: NewsArticle[] = [];
  const seen = new Set<string>();
  const baseUrl = 'https://news.tuoitre.vn';
  
  // Pattern: <a class="box-category-link-title" href="/slug.htm" title="...">
  // Also try: <a href="/slug-123.htm">title text</a>
  const pattern = /<a[^>]*href="(\/[^"]+\d+\.htm)"[^>]*(?:title="([^"]+)")?[^>]*>([^<]*)<\/a>/gi;
  let match;
  
  while ((match = pattern.exec(html)) !== null && articles.length < 15) {
    const [, path, titleAttr, titleText] = match;
    const title = titleAttr || titleText;
    
    if (!title || title.trim().length < 15) continue;
    
    const fullLink = baseUrl + path;
    
    if (seen.has(fullLink) || 
        path.includes('.htm.htm') ||
        path.includes('/video')) continue;
    
    seen.add(fullLink);
    
    articles.push({
      id: `tuoitre-${articles.length}`,
      title: decode(title.trim()),
      description: '',
      link: fullLink,
      imageUrl: undefined,
      pubDate: new Date().toISOString(),
      source: 'Tuoi Tre',
      sourceId: 'tuoitrenews',
    });
  }
  
  // Fetch images for all articles (in parallel with timeout)
  await Promise.all(articles.map(async (a, i) => {
    const img = await getOgImage(a.link);
    if (img) articles[i].imageUrl = img;
  }));
  
  return articles;
}

// VietNamNet
async function scrapeVietNamNet(): Promise<NewsArticle[]> {
  const html = await fetchWithTimeout('https://vietnamnet.vn/en/');
  if (!html) return [];
  
  const articles: NewsArticle[] = [];
  const seen = new Set<string>();
  
  // Find articles with title attribute
  const pattern = /<a[^>]*href="(\/en\/[^"]+\.html)"[^>]*title="([^"]{20,})"/gi;
  let match;
  
  while ((match = pattern.exec(html)) !== null && articles.length < 10) {
    const [, link, title] = match;
    const fullLink = `https://vietnamnet.vn${link}`;
    if (!seen.has(fullLink)) {
      seen.add(fullLink);
      articles.push({
        id: `vietnamnet-${articles.length}`,
        title: decode(title),
        description: '',
        link: fullLink,
        imageUrl: undefined,
        pubDate: new Date().toISOString(),
        source: 'VietNamNet',
        sourceId: 'vietnamnet',
      });
    }
  }
  
  // Also try without title
  if (articles.length < 5) {
    const pattern2 = /<a[^>]*href="(\/en\/[^"]+\.html)"[^>]*>([^<]{25,100})<\/a>/gi;
    while ((match = pattern2.exec(html)) !== null && articles.length < 10) {
      const [, link, title] = match;
      const fullLink = `https://vietnamnet.vn${link}`;
      if (!seen.has(fullLink)) {
        seen.add(fullLink);
        articles.push({
          id: `vietnamnet-${articles.length}`,
          title: decode(title),
          description: '',
          link: fullLink,
          imageUrl: undefined,
          pubDate: new Date().toISOString(),
          source: 'VietNamNet',
          sourceId: 'vietnamnet',
        });
      }
    }
  }

  await Promise.all(articles.map(async (a, i) => {
    const img = await getOgImage(a.link);
    if (img) articles[i].imageUrl = img;
  }));

  return articles;
}

// Vietnam News  
async function scrapeVietnamNews(): Promise<NewsArticle[]> {
  const html = await fetchWithTimeout('https://vietnamnews.vn/');
  if (!html) return [];
  
  const articles: NewsArticle[] = [];
  const seen = new Set<string>();
  
  // Pattern 1: with title attribute
  let pattern = /<a[^>]*href="(https:\/\/vietnamnews\.vn\/[^"]+\.html)"[^>]*title="([^"]{20,})"/gi;
  let match;
  
  while ((match = pattern.exec(html)) !== null && articles.length < 10) {
    const [, link, title] = match;
    if (!seen.has(link)) {
      seen.add(link);
      articles.push({
        id: `vietnamnews-${articles.length}`,
        title: decode(title),
        description: '',
        link,
        imageUrl: undefined,
        pubDate: new Date().toISOString(),
        source: 'Vietnam News',
        sourceId: 'vietnamnews',
      });
    }
  }
  
  // Pattern 2: links with text content
  if (articles.length < 5) {
    pattern = /<a[^>]*href="(https:\/\/vietnamnews\.vn\/[^"]+\/\d+\/[^"]+\.html)"[^>]*>([^<]{25,120})<\/a>/gi;
    while ((match = pattern.exec(html)) !== null && articles.length < 10) {
      const [, link, title] = match;
      if (!seen.has(link) && !title.includes('<')) {
        seen.add(link);
        articles.push({
          id: `vietnamnews-${articles.length}`,
          title: decode(title),
          description: '',
          link,
          imageUrl: undefined,
          pubDate: new Date().toISOString(),
          source: 'Vietnam News',
          sourceId: 'vietnamnews',
        });
      }
    }
  }

  await Promise.all(articles.map(async (a, i) => {
    const img = await getOgImage(a.link);
    if (img) articles[i].imageUrl = img;
  }));

  return articles;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const sourceId = searchParams.get('source');
    
    const scrapers: Record<string, () => Promise<NewsArticle[]>> = {
      vnexpress: scrapeVnExpress,
      tuoitrenews: scrapeTuoiTre,
      vietnamnet: scrapeVietNamNet,
      vietnamnews: scrapeVietnamNews,
    };

    let articles: NewsArticle[] = [];

    if (sourceId && scrapers[sourceId]) {
      articles = await scrapers[sourceId]();
    } else {
      // Fetch all in parallel
      const results = await Promise.allSettled([
        scrapeVnExpress(),
        scrapeTuoiTre(),
        scrapeVietNamNet(),
        scrapeVietnamNews(),
      ]);
      
      results.forEach(result => {
        if (result.status === 'fulfilled') {
          articles.push(...result.value);
        }
      });
    }

    return NextResponse.json({
      success: true,
      articles,
      sources: newsSites,
      fetchedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch news' }, { status: 500 });
  }
}
