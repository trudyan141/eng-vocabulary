import { NextResponse } from 'next/server';
import { ArticleDetail } from '@/data/newsData';
import { JSDOM } from 'jsdom';
import { Readability } from '@mozilla/readability';

console.log('[ARTICLE API] Module loaded');

/**
 * Universal article scraper using Mozilla Readability.
 * Works with any news website without per-source configuration.
 */
function scrapeWithReadability(html: string, url: string): { title: string; content: string; excerpt: string } | null {
  try {
    const dom = new JSDOM(html, { url });
    const reader = new Readability(dom.window.document);
    const article = reader.parse();
    
    if (!article || !article.textContent || article.textContent.length < 100) {
      console.log('[Readability] Failed to extract or content too short');
      return null;
    }
    
    // Clean up content - Readability returns HTML, convert to plain text paragraphs
    const contentDom = new JSDOM(`<div>${article.content}</div>`);
    const paragraphs: string[] = [];
    
    contentDom.window.document.querySelectorAll('p').forEach((p) => {
      const text = p.textContent?.trim();
      if (text && text.length > 30) {
        paragraphs.push(text);
      }
    });
    
    // Fallback: if no <p> tags, split by double newlines
    const content = paragraphs.length > 0 
      ? paragraphs.join('\n\n')
      : article.textContent.replace(/\n{3,}/g, '\n\n').trim();
    
    console.log(`[Readability] ✓ Extracted: "${article.title}" (${content.length} chars)`);
    
    return {
      title: article.title || '',
      content,
      excerpt: article.excerpt || '',
    };
  } catch (error) {
    console.error('[Readability] Error:', error);
    return null;
  }
}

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

  // ===== STEP 1: Extract metadata (always works) =====
  
  // Title - from og:title or h1
  let title = '';
  const titleMatch = html.match(/<meta[^>]*property="og:title"[^>]*content="([^"]+)"/i)
    || html.match(/<meta[^>]*content="([^"]+)"[^>]*property="og:title"/i)
    || html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  if (titleMatch) title = decode(titleMatch[1].replace(/<[^>]+>/g, ''));

  // Image - from og:image
  let imageUrl = '';
  const imgMatch = html.match(/<meta[^>]*property="og:image"[^>]*content="([^"]+)"/i)
    || html.match(/<meta[^>]*content="([^"]+)"[^>]*property="og:image"/i);
  if (imgMatch) imageUrl = imgMatch[1];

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

  // Source (from URL)
  let source = 'Unknown';
  try {
    const hostname = new URL(url).hostname.replace('www.', '');
    source = hostname.split('.')[0].charAt(0).toUpperCase() + hostname.split('.')[0].slice(1);
  } catch { /* ignore */ }
  
  // ===== STEP 2: Try Readability FIRST (universal) =====
  console.log('[SCRAPE] Trying Readability universal extractor...');
  const readabilityResult = scrapeWithReadability(html, url);
  
  if (readabilityResult && readabilityResult.content.length > 200) {
    // Use Readability title if it's better
    if (readabilityResult.title && (!title || readabilityResult.title.length > title.length)) {
      title = readabilityResult.title;
    }
    
    console.log(`[SCRAPE] ✓ Readability SUCCESS: ${readabilityResult.content.length} chars`);
    return {
      title: title || 'Untitled Article',
      content: readabilityResult.content,
      imageUrl,
      author,
      pubDate,
      source,
    };
  }
  
  // ===== STEP 3: Fallback to per-source scrapers =====
  console.log('[SCRAPE] Readability insufficient, trying per-source scrapers...');
  let content = '';
  
  if (url.includes('vnexpress')) {
    source = 'VnExpress International';
    content = scrapeVnExpressArticle(html);
  } else if (url.includes('tuoitre')) {
    source = 'Tuoi Tre News';
    content = scrapeTuoiTreArticle(html);
  } else if (url.includes('vietnamnet')) {
    source = 'VietNamNet';
    content = scrapeVietNamNetArticle(html);
  } else if (url.includes('vietnamnews')) {
    source = 'Vietnam News';
    content = scrapeVietnamNewsArticle(html);
  } else {
    // Generic fallback
    const paragraphs = extractParagraphs(html);
    content = paragraphs.slice(0, 20).join('\n\n');
  }

  // ===== STEP 4: Last resort - OG description =====
  if (!content || content.length < 100) {
    console.log('[SCRAPE] Content too short, trying OG description');
    const descMatch = html.match(/<meta[^>]*property="og:description"[^>]*content="([^"]+)"/i);
    if (descMatch) {
      content = decode(descMatch[1]);
    }
  }

  console.log(`[SCRAPE] Final content length: ${content.length} chars`);

  return {
    title: title || 'Untitled Article',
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
