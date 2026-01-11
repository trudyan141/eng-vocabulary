import { NextResponse } from 'next/server';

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
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9,vi;q=0.8',
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache',
        'Upgrade-Insecure-Requests': '1',
        'Referer': new URL(url).origin,
      },
      signal: controller.signal,
      redirect: 'follow'
    });
    
    clearTimeout(timeout);
    
    if (!res.ok) {
      console.error(`Fetch failed for ${url}: ${res.status} ${res.statusText}`);
      return '';
    }
    
    return await res.text();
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
      console.error(`Status 500: No HTML returned for ${articleUrl}`);
      return NextResponse.json({ success: false, error: 'FETCH_FAILED', details: 'Could not fetch HTML content' }, { status: 500 });
    }

    // Use JSDOM to parse HTML
    const dom = new JSDOM(html, { url: articleUrl });
    const doc = dom.window.document;
    
    // Check for OG meta tags before Readability potentially strips them
    const ogImage = doc.querySelector('meta[property="og:image"]')?.getAttribute('content');
    const ogTitle = doc.querySelector('meta[property="og:title"]')?.getAttribute('content');
    const ogSiteName = doc.querySelector('meta[property="og:site_name"]')?.getAttribute('content');
    const ogDescription = doc.querySelector('meta[property="og:description"]')?.getAttribute('content');

    const reader = new Readability(doc);
    const article = reader.parse();

    // Determine source name from domain or OG site_name
    let source = 'Unknown Source';
    try {
      const urlObj = new URL(articleUrl);
      source = ogSiteName || urlObj.hostname.replace('www.', '');
    } catch { /* ignore */ }

    // Fallback date
    let pubDate = article?.publishedTime;
    if (!pubDate) {
        pubDate = dom.window.document.querySelector('meta[property="article:published_time"]')?.getAttribute('content') || undefined;
    }
    
    if (!article && !ogTitle) {
      console.error(`Status 422: Readability and OG both failed for ${articleUrl}`);
      return NextResponse.json({ success: false, error: 'PARSE_FAILED', details: 'Readability and OG both failed' }, { status: 422 });
    }

    // Process content to just get clean paragraphs
    // Readability returns HTML in .content, we might want to strip to text or keep basic tags?
    // User's frontend expects textContent split by \n\n usually, or basic HTML.
    // Let's strip tags but keep structure using textContent logic.
    // Actually, the current frontend splits by \n\n. 
    // Let's convert the Readability HTML content into the format the frontend expects.
    
    const contentHtml = article?.content || dom.window.document.body.innerHTML;
    const contentDom = new JSDOM(contentHtml);
    const paragraphs = Array.from(contentDom.window.document.querySelectorAll('p'))
        .map(p => p.textContent?.trim())
        .filter(text => text && text.length > 20); // Slightly lower threshold
        
    let cleanContent = paragraphs.join('\n\n');
    
    // If we still have nothing, use Readability's textContent as last resort
    if (!cleanContent || cleanContent.length < 50) {
      cleanContent = article?.textContent?.trim() || ogDescription || 'No content found';
    }

    return NextResponse.json({ 
      success: true, 
      article: {
        title: article?.title || ogTitle || 'Untitled',
        content: cleanContent || 'No content found', 
        imageUrl: ogImage || article?.textContent?.match(/https?:\/\/[^\s"]+\.(jpg|jpeg|png|webp)/i)?.[0] || undefined, 
        author: article?.byline || undefined,
        pubDate: pubDate,
        source: source,
      } 
    });

  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch article' }, { status: 500 });
  }
}

