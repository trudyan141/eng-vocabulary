import { NextResponse } from 'next/server';
import { ArticleDetail } from '@/data/newsData';

console.log('[ARTICLE API] Module loaded');

// Decode HTML entities
function decode(text: string): string {
  if (!text) return '';
  return text
    .replace(/&#x([0-9A-Fa-f]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(parseInt(dec, 10)))
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'")
    .replace(/&rsquo;/g, "'").replace(/&lsquo;/g, "'").replace(/&rdquo;/g, '"')
    .replace(/&ldquo;/g, '"').replace(/&hellip;/g, '...').trim();
}

// Clean HTML - remove scripts and junk before processing
function cleanHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, '');
}

// Extract paragraphs properly
function extractParagraphs(html: string): string[] {
  const cleanedHtml = cleanHtml(html);
  const paragraphs: string[] = [];
  const pMatches = cleanedHtml.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi);
  
  for (const match of pMatches) {
    let text = match[1]
      .replace(/<[^>]+>/g, '')
      .replace(/&nbsp;/g, ' ')
      .trim();
    
    text = decode(text);
    
    const isJunk = 
      text.length < 30 ||
      text.toLowerCase().includes('read more') ||
      text.toLowerCase().includes('related articles') ||
      text.toLowerCase().includes('click here') ||
      text.toLowerCase().includes('advertisement') ||
      text.toLowerCase().includes('copy link') ||
      text.toLowerCase().includes('most read') ||
      text.includes('window.') ||
      text.includes('_taboola') ||
      text.includes('function(') ||
      text.includes('{mode:') ||
      text.includes('container:') ||
      /^(News|Politics|Education|Sports|World|Travel|Life|Business|Entertainment)\s/i.test(text) ||
      (text.split(' ').length > 5 && text.split(' ').every(w => w.length < 15) && !text.includes('.'));
    
    if (!isJunk) {
      paragraphs.push(text);
    }
  }
  
  return paragraphs;
}

// VnExpress article scraper
function scrapeVnExpressArticle(html: string): string {
  const selectors = [
    /<article[^>]*class="[^"]*fck_detail[^"]*"[^>]*>([\s\S]*?)<\/article>/i,
    /<div[^>]*class="[^"]*fck_detail[^"]*"[^>]*>([\s\S]*?)<\/div>/i,
    /<div[^>]*class="[^"]*sidebar_[^"]*"[^>]*>([\s\S]*?)<\/div>/i,
  ];
  
  for (const selector of selectors) {
    const match = html.match(selector);
    if (match && match[1].length > 200) {
      const paragraphs = extractParagraphs(match[1]);
      if (paragraphs.length > 0) {
        console.log(`[VnExpress] Extracted ${paragraphs.length} paragraphs`);
        return paragraphs.join('\n\n');
      }
    }
  }
  
  const bodyMatch = html.match(/<body[\s\S]*?>([\s\S]*)<\/body>/i);
  if (bodyMatch) {
    const paragraphs = extractParagraphs(bodyMatch[1]);
    if (paragraphs.length > 2) {
      console.log(`[VnExpress] Fallback: Extracted ${paragraphs.length} paragraphs from body`);
      return paragraphs.slice(0, 20).join('\n\n');
    }
  }
  
  return '';
}

// Tuoi Tre article scraper
function scrapeTuoiTreArticle(html: string): string {
  const selectors = [
    /<div[^>]*class="[^"]*detail-content[^"]*"[^>]*>([\s\S]*?)<\/div>/i,
    /<article[^>]*>([\s\S]*?)<\/article>/i,
    /<div[^>]*class="[^"]*content[^"]*"[^>]*>([\s\S]*?)<\/div>/i,
  ];
  
  for (const selector of selectors) {
    const match = html.match(selector);
    if (match && match[1].length > 200) {
      const paragraphs = extractParagraphs(match[1]);
      if (paragraphs.length > 0) {
        console.log(`[TuoiTre] Extracted ${paragraphs.length} paragraphs`);
        return paragraphs.join('\n\n');
      }
    }
  }
  
  const paragraphs = extractParagraphs(html);
  if (paragraphs.length > 2) {
    console.log(`[TuoiTre] Fallback: Extracted ${paragraphs.length} paragraphs`);
    return paragraphs.slice(0, 20).join('\n\n');
  }
  
  return '';
}

// VietNamNet article scraper
function scrapeVietNamNetArticle(html: string): string {
  const selectors = [
    /<div[^>]*class="[^"]*maincontent[^"]*"[^>]*>([\s\S]*?)<\/div>/i,
    /<div[^>]*class="[^"]*content-detail[^"]*"[^>]*>([\s\S]*?)<\/div>/i,
    /<article[^>]*>([\s\S]*?)<\/article>/i,
  ];
  
  for (const selector of selectors) {
    const match = html.match(selector);
    if (match && match[1].length > 200) {
      const paragraphs = extractParagraphs(match[1]);
      if (paragraphs.length > 0) {
        console.log(`[VietNamNet] Extracted ${paragraphs.length} paragraphs`);
        return paragraphs.join('\n\n');
      }
    }
  }
  
  const paragraphs = extractParagraphs(html);
  const result = paragraphs.length > 2 ? paragraphs.slice(0, 20).join('\n\n') : '';
  if (result) console.log(`[VietNamNet] Fallback: Extracted ${paragraphs.length} paragraphs`);
  return result;
}

// Vietnam News article scraper  
function scrapeVietnamNewsArticle(html: string): string {
  const selectors = [
    /<div[^>]*class="[^"]*article-body[^"]*"[^>]*>([\s\S]*?)<\/div>/i,
    /<div[^>]*class="[^"]*news-content[^"]*"[^>]*>([\s\S]*?)<\/div>/i,
    /<div[^>]*class="[^"]*content[^"]*"[^>]*>([\s\S]*?)<\/div>/i,
  ];
  
  for (const selector of selectors) {
    const match = html.match(selector);
    if (match && match[1].length > 200) {
      const paragraphs = extractParagraphs(match[1]);
      if (paragraphs.length > 0) {
        console.log(`[VietnamNews] Extracted ${paragraphs.length} paragraphs`);
        return paragraphs.join('\n\n');
      }
    }
  }
  
  const paragraphs = extractParagraphs(html);
  const result = paragraphs.length > 2 ? paragraphs.slice(0, 20).join('\n\n') : '';
  if (result) console.log(`[VietnamNews] Fallback: Extracted ${paragraphs.length} paragraphs`);
  return result;
}

async function fetchArticle(url: string): Promise<string> {
  console.log(`[FETCH] Starting fetch: ${url}`);
  
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => {
      console.log(`[FETCH] Timeout after 10s`);
      controller.abort();
    }, 10000);

    const res = await fetch(url, {
      headers: { 
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
      signal: controller.signal,
    });
    
    clearTimeout(timeout);
    
    if (!res.ok) {
      console.error(`[FETCH] Failed: HTTP ${res.status}`);
      return '';
    }
    
    const html = await res.text();
    console.log(`[FETCH] ✓ Success: ${html.length} bytes`);
    return html;
  } catch (error) {
    console.error('[FETCH] ✗ Error:', error);
    return '';
  }
}

async function scrapeArticle(url: string): Promise<ArticleDetail | null> {
  console.log(`[SCRAPE] Starting scrape for: ${url}`);
  
  const html = await fetchArticle(url);
  if (!html) {
    console.error('[SCRAPE] No HTML received');
    return null;
  }

  // Title - from og:title or h1
  let title = '';
  const titleMatch = html.match(/<meta[^>]*property="og:title"[^>]*content="([^"]+)"/i)
    || html.match(/<meta[^>]*content="([^"]+)"[^>]*property="og:title"/i)
    || html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  if (titleMatch) title = decode(titleMatch[1].replace(/<[^>]+>/g, ''));
  console.log(`[SCRAPE] Title: "${title}"`);

  // Image - from og:image
  let imageUrl = '';
  const imgMatch = html.match(/<meta[^>]*property="og:image"[^>]*content="([^"]+)"/i)
    || html.match(/<meta[^>]*content="([^"]+)"[^>]*property="og:image"/i);
  if (imgMatch) imageUrl = imgMatch[1];
  console.log(`[SCRAPE] Image: ${imageUrl ? 'Found' : 'Not found'}`);

  // Author
  let author = '';
  const authorMatch = html.match(/class="[^"]*author[^"]*"[^>]*>([^<]+)</i)
    || html.match(/<meta[^>]*name="author"[^>]*content="([^"]+)"/i);
  if (authorMatch) author = decode(authorMatch[1]);

  // Date
  let pubDate = '';
  const dateMatch = html.match(/<meta[^>]*property="article:published_time"[^>]*content="([^"]+)"/i)
    || html.match(/<time[^>]*datetime="([^"]+)"/i);
  if (dateMatch) pubDate = dateMatch[1];

  // Source detection and content extraction
  let source = 'Unknown';
  let content = '';
  
  if (url.includes('vnexpress')) {
    console.log('[SCRAPE] Detected: VnExpress');
    source = 'VnExpress International';
    content = scrapeVnExpressArticle(html);
  } else if (url.includes('tuoitre')) {
    console.log('[SCRAPE] Detected: Tuoi Tre');
    source = 'Tuoi Tre News';
    content = scrapeTuoiTreArticle(html);
  } else if (url.includes('vietnamnet')) {
    console.log('[SCRAPE] Detected: VietNamNet');
    source = 'VietNamNet';
    content = scrapeVietNamNetArticle(html);
  } else if (url.includes('vietnamnews')) {
    console.log('[SCRAPE] Detected: Vietnam News');
    source = 'Vietnam News';
    content = scrapeVietnamNewsArticle(html);
  } else {
    console.log('[SCRAPE] Using generic extractor');
    const paragraphs = extractParagraphs(html);
    content = paragraphs.slice(0, 20).join('\n\n');
    console.log(`[SCRAPE] Generic: Extracted ${paragraphs.length} paragraphs`);
  }

  // Fallback to og:description if no content
  if (!content || content.length < 100) {
    console.log('[SCRAPE] Content too short, trying OG description');
    const descMatch = html.match(/<meta[^>]*property="og:description"[^>]*content="([^"]+)"/i);
    if (descMatch) {
      content = decode(descMatch[1]);
      console.log(`[SCRAPE] Using OG description: ${content.length} chars`);
    }
  }

  console.log(`[SCRAPE] Final content length: ${content.length} chars`);

  return {
    title,
    content: content || 'Unable to load article content. Please visit the original page.',
    imageUrl,
    author,
    pubDate,
    source,
  };
}

export async function GET(request: Request) {
  console.log('[API] === NEW REQUEST ===');
  
  try {
    const { searchParams } = new URL(request.url);
    const articleUrl = searchParams.get('url');

    console.log(`[API] URL param: ${articleUrl}`);

    if (!articleUrl) {
      console.error('[API] No URL provided');
      return NextResponse.json({ success: false, error: 'URL required' }, { status: 400 });
    }

    const article = await scrapeArticle(articleUrl);
    
    if (!article) {
      console.error('[API] Scraping returned null');
      return NextResponse.json({ success: false, error: 'Failed to scrape' }, { status: 500 });
    }

    console.log(`[API] ✓ SUCCESS: Returning article "${article.title}"`);
    return NextResponse.json({ success: true, article });
    
  } catch (error) {
    console.error('[API] ✗ EXCEPTION:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Failed to fetch article',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
