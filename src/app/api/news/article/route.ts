import { NextResponse } from 'next/server';
import { ArticleDetail } from '@/data/newsData';
import { JSDOM } from 'jsdom';
import { Readability } from '@mozilla/readability';

function isValidUrl(urlString: string): boolean {
  try {
    const fullUrl = urlString.startsWith('http') ? urlString : `https://${urlString}`;
    const url = new URL(fullUrl);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return false;
    const hostname = url.hostname.toLowerCase();
    if (['localhost', '127.0.0.1', '0.0.0.0', '::1'].includes(hostname)) return false;
    if (hostname.startsWith('10.') || hostname.startsWith('192.168.') || /^172\.(1[6-9]|2[0-9]|3[0-1])\./.test(hostname)) return false;
    return true;
  } catch { return false; }
}

async function fetchArticleHtml(url: string): Promise<string> {
  if (!isValidUrl(url)) return '';
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000); // 10s timeout

    const res = await fetch(url, {
      headers: { 
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache',
        'Sec-Ch-Ua': '"Not_A Brand";v="8", "Chromium";v="120"',
        'Sec-Ch-Ua-Mobile': '?0',
        'Sec-Ch-Ua-Platform': '"macOS"',
        'Sec-Fetch-Dest': 'document',
        'Sec-Fetch-Mode': 'navigate',
        'Sec-Fetch-Site': 'none',
        'Sec-Fetch-User': '?1',
        'Upgrade-Insecure-Requests': '1',
      },
      signal: controller.signal,
    });
    
    clearTimeout(timeout);
    return res.ok ? await res.text() : '';
  } catch (error) {
    console.error('Fetch error:', error);
    return '';
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const articleUrl = searchParams.get('url');

    if (!articleUrl) {
      return NextResponse.json({ success: false, error: 'URL required' }, { status: 400 });
    }

    const html = await fetchArticleHtml(articleUrl);
    if (!html) {
      return NextResponse.json({ success: false, error: 'Failed to fetch article content' }, { status: 500 });
    }

    // Use JSDOM to parse HTML
    const dom = new JSDOM(html, { url: articleUrl });
    const reader = new Readability(dom.window.document);
    const article = reader.parse();

    // Determine source name from domain or OG site_name
    let source = 'Unknown Source';
    try {
      const urlObj = new URL(articleUrl);
      const siteName = dom.window.document.querySelector('meta[property="og:site_name"]')?.getAttribute('content');
      source = siteName || urlObj.hostname.replace('www.', '');
    } catch { /* ignore */ }

    // Fallback image extraction if Readability misses it
    let imageUrl = article?.siteName ? undefined : undefined; // Readability doesn't always get image
    if (!imageUrl) {
        imageUrl = dom.window.document.querySelector('meta[property="og:image"]')?.getAttribute('content') || undefined;
    }

    // Fallback date
    let pubDate = article?.publishedTime;
    if (!pubDate) {
        pubDate = dom.window.document.querySelector('meta[property="article:published_time"]')?.getAttribute('content') || undefined;
    }
    
    if (!article) {
       // Manual fallback if Readability fails entirely (rare)
       return NextResponse.json({ 
         success: false, 
         error: 'Could not parse article content' 
       }, { status: 422 });
    }

    // Process content to just get clean paragraphs
    // Readability returns HTML in .content, we might want to strip to text or keep basic tags?
    // User's frontend expects textContent split by \n\n usually, or basic HTML.
    // Let's strip tags but keep structure using textContent logic.
    // Actually, the current frontend splits by \n\n. 
    // Let's convert the Readability HTML content into the format the frontend expects.
    
    const contentDom = new JSDOM(article.content);
    const paragraphs = Array.from(contentDom.window.document.querySelectorAll('p'))
        .map(p => p.textContent?.trim())
        .filter(text => text && text.length > 20); // Filter empty/short lines
        
    const cleanContent = paragraphs.join('\n\n');

    return NextResponse.json({ 
      success: true, 
      article: {
        title: article.title,
        content: cleanContent || article.textContent, // Fallback to raw text
        imageUrl: imageUrl, 
        author: article.byline,
        pubDate: pubDate,
        source: source,
      } 
    });

  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch article' }, { status: 500 });
  }
}

