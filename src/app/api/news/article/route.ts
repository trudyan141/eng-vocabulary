import { NextResponse } from 'next/server';
import { ArticleDetail } from '@/data/newsData';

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
    // Remove script tags and content
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    // Remove style tags
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    // Remove comments
    .replace(/<!--[\s\S]*?-->/g, '')
    // Remove noscript
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, '');
}

// Extract paragraphs properly
function extractParagraphs(html: string): string[] {
  // First clean the HTML
  const cleanedHtml = cleanHtml(html);
  
  const paragraphs: string[] = [];
  const pMatches = cleanedHtml.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi);
  
  for (const match of pMatches) {
    let text = match[1]
      .replace(/<[^>]+>/g, '') // Remove nested tags
      .replace(/&nbsp;/g, ' ')
      .trim();
    
    text = decode(text);
    
    // Filter out short, irrelevant, or code-like paragraphs
    const isJunk = 
      text.length < 30 ||
      text.toLowerCase().includes('read more') ||
      text.toLowerCase().includes('related articles') ||
      text.toLowerCase().includes('click here') ||
      text.toLowerCase().includes('advertisement') ||
      text.toLowerCase().includes('copy link') ||
      text.toLowerCase().includes('most read') ||
      // JavaScript code patterns
      text.includes('window.') ||
      text.includes('_taboola') ||
      text.includes('function(') ||
      text.includes('{mode:') ||
      text.includes('container:') ||
      // Navigation patterns  
      /^(News|Politics|Education|Sports|World|Travel|Life|Business|Entertainment)\s/i.test(text) ||
      // Very short words repeated (likely nav menu)
      text.split(' ').length > 5 && text.split(' ').every(w => w.length < 15) && !text.includes('.');
    
    if (!isJunk) {
      paragraphs.push(text);
    }
  }
  
  return paragraphs;
}

async function fetchArticle(url: string): Promise<string> {
  try {
    const res = await fetch(url, {
      headers: { 
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
    });
    return res.ok ? await res.text() : '';
  } catch {
    return '';
  }
}

// VnExpress article scraper
function scrapeVnExpressArticle(html: string): string {
  // Try multiple content selectors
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
  
  // Fallback: extract all paragraphs from body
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
  
  // Fallback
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

async function scrapeArticle(url: string): Promise<ArticleDetail | null> {
  const html = await fetchArticle(url);
  if (!html) return null;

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
    // Generic extraction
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
    content: content || 'Unable to load article content. Please visit the original page.',
    imageUrl,
    author,
    pubDate,
    source,
  };
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const articleUrl = searchParams.get('url');

    if (!articleUrl) {
      return NextResponse.json({ success: false, error: 'URL required' }, { status: 400 });
    }

    const article = await scrapeArticle(articleUrl);
    if (!article) {
      return NextResponse.json({ success: false, error: 'Failed to scrape' }, { status: 500 });
    }

    return NextResponse.json({ success: true, article });
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch article' }, { status: 500 });
  }
}
