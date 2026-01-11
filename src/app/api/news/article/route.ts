import { NextResponse } from 'next/server';
import { ArticleDetail } from '@/data/newsData';
import { JSDOM } from 'jsdom';
import { Readability } from '@mozilla/readability';

// ========== LEGACY REGEX-BASED SCRAPERS (FALLBACK) ==========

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
        return paragraphs.join('\n\n');
      }
    }
  }
  
  const bodyMatch = html.match(/<body[\s\S]*?>([\s\S]*)<\/body>/i);
  if (bodyMatch) {
    const paragraphs = extractParagraphs(bodyMatch[1]);
    if (paragraphs.length > 2) {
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
        return paragraphs.join('\n\n');
      }
    }
  }
  
  const paragraphs = extractParagraphs(html);
  if (paragraphs.length > 2) {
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
        return paragraphs.join('\n\n');
      }
    }
  }
  
  const paragraphs = extractParagraphs(html);
  return paragraphs.length > 2 ? paragraphs.slice(0, 20).join('\n\n') : '';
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
        return paragraphs.join('\n\n');
      }
    }
  }
  
  const paragraphs = extractParagraphs(html);
  return paragraphs.length > 2 ? paragraphs.slice(0, 20).join('\n\n') : '';
}

// Legacy fallback scraper (regex-based)
function legacyFallbackScraper(html: string, url: string): ArticleDetail | null {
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

  // Source detection and content extraction
  let source = 'Unknown';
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
    const paragraphs = extractParagraphs(html);
    content = paragraphs.slice(0, 20).join('\n\n');
  }

  // Fallback to og:description if no content
  if (!content || content.length < 100) {
    const descMatch = html.match(/<meta[^>]*property="og:description"[^>]*content="([^"]+)"/i);
    if (descMatch) content = decode(descMatch[1]);
  }

  return {
    title,
    content: content || 'Unable to load article content.',
    imageUrl,
    author,
    pubDate,
    source,
  };
}

// ========== MODERN READABILITY APPROACH ==========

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
    const timeout = setTimeout(() => controller.abort(), 10000);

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

    // ========== STRATEGY 1: Try Modern Readability First ==========
    let article: ArticleDetail | null = null;
    let readabilitySuccess = false;
    
    try {
      const dom = new JSDOM(html, { url: articleUrl });
      const doc = dom.window.document;
      
      const ogImage = doc.querySelector('meta[property="og:image"]')?.getAttribute('content');
      const ogTitle = doc.querySelector('meta[property="og:title"]')?.getAttribute('content');
      const ogSiteName = doc.querySelector('meta[property="og:site_name"]')?.getAttribute('content');
      const ogDescription = doc.querySelector('meta[property="og:description"]')?.getAttribute('content');

      const reader = new Readability(doc);
      const parsedArticle = reader.parse();

      let source = 'Unknown Source';
      try {
        const urlObj = new URL(articleUrl);
        source = ogSiteName || urlObj.hostname.replace('www.', '');
      } catch { /* ignore */ }

      let pubDate = parsedArticle?.publishedTime;
      if (!pubDate) {
        pubDate = dom.window.document.querySelector('meta[property="article:published_time"]')?.getAttribute('content') || undefined;
      }
      
      // Try to extract content
      const contentHtml = parsedArticle?.content || dom.window.document.body.innerHTML;
      const contentDom = new JSDOM(contentHtml);
      const paragraphs = Array.from(contentDom.window.document.querySelectorAll('p'))
        .map(p => p.textContent?.trim())
        .filter(text => text && text.length > 20);
          
      let cleanContent = paragraphs.join('\n\n');
      
      if (!cleanContent || cleanContent.length < 50) {
        cleanContent = parsedArticle?.textContent?.trim() || ogDescription || '';
      }

      // Consider Readability successful if we have a title and reasonable content
      if ((parsedArticle?.title || ogTitle) && cleanContent && cleanContent.length >= 100) {
        readabilitySuccess = true;
        article = {
          title: parsedArticle?.title || ogTitle || 'Untitled',
          content: cleanContent,
          imageUrl: ogImage || parsedArticle?.textContent?.match(/https?:\/\/[^\s"]+\.(jpg|jpeg|png|webp)/i)?.[0] || undefined,
          author: parsedArticle?.byline || undefined,
          pubDate: pubDate,
          source: source,
        };
        
        console.log(`✓ Readability succeeded for ${articleUrl}`);
      }
    } catch (error) {
      console.error('Readability parsing error:', error);
    }

    // ========== STRATEGY 2: Fallback to Legacy Regex Scraper ==========
    if (!readabilitySuccess) {
      console.log(`⟳ Falling back to legacy scraper for ${articleUrl}`);
      article = legacyFallbackScraper(html, articleUrl);
      
      if (!article || !article.content || article.content.length < 100) {
        console.error(`Status 422: Both strategies failed for ${articleUrl}`);
        return NextResponse.json({ 
          success: false, 
          error: 'PARSE_FAILED', 
          details: 'Both Readability and legacy scraper failed' 
        }, { status: 422 });
      }
      
      console.log(`✓ Legacy scraper succeeded for ${articleUrl}`);
    }

    return NextResponse.json({ success: true, article });

  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch article' }, { status: 500 });
  }
}
