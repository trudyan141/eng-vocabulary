import { NextResponse } from 'next/server';
import { ArticleDetail } from '@/data/newsData';
import * as cheerio from 'cheerio';
import { isNewsProfileImage, cleanNewsArticleImages } from '@/lib/news-images';

console.log('[ARTICLE API] Module loaded');

/**
 * Universal article scraper using cheerio (jsdom doesn't work on Vercel serverless).
 * Preserves inline images using [[IMAGE:url]] markers.
 */
function scrapeWithCheerio(html: string, url: string): { title: string; content: string; excerpt: string } | null {
  try {
    const $ = cheerio.load(html);
    
    // Remove junk elements
    $('script, style, noscript, nav, footer, aside, .advertisement, .ads, .social-share, .comments, .related-articles').remove();
    
    // Try to find article container
    const articleContainer = $('article').first().length 
      ? $('article').first()
      : $('[class*="article-content"], [class*="post-content"], [class*="entry-content"], .blog-content, .content-detail, #article-body, .article-body').first();
    
    const $content = articleContainer.length ? articleContainer : $('body');
    
    // Extract title
    const title = $('meta[property="og:title"]').attr('content') 
      || $('h1').first().text().trim() 
      || $('title').text().trim();
    
    // Helper to resolve relative URLs
    const resolveUrl = (src: string): string | null => {
      if (!src || src.startsWith('data:')) return null;
      try {
        return new URL(src, url).href;
      } catch {
        return null;
      }
    };
    
    // Helper to check if image is valid (not a tiny icon/tracker)
    const isValidImage = ($img: ReturnType<typeof $>): boolean => {
      const src = $img.attr('src') || $img.attr('data-src');
      if (!src || isNewsProfileImage(src, url)) return false;
      const identity = `${$img.attr('alt') || ''} ${$img.attr('class') || ''} ${$img.attr('id') || ''}`;
      if (/\b(?:avatar|userpic|profile[-_ ](?:photo|picture)|author[-_ ](?:photo|picture))\b/i.test(identity)) return false;
      if ($img.closest('[rel~="author"], [itemprop="author"], .byline, .author, .upvotes, .upvoters, .voters, .reactions, [class*="avatar"]').length) return false;
      
      // Skip small images (likely sidebar thumbnails)
      const width = parseInt($img.attr('width') || '0');
      const height = parseInt($img.attr('height') || '0');
      if ((width > 0 && width < 300) || (height > 0 && height < 50)) return false;
      
      // Skip known tracking patterns and icons
      const srcLower = src.toLowerCase();
      if (srcLower.includes('pixel') || srcLower.includes('tracker') || srcLower.includes('1x1')) return false;
      if (srcLower.includes('icon') || srcLower.includes('logo') || srcLower.includes('sprite')) return false;
      
      // Skip images in VnExpress sidebar sections
      if ($img.parents('.col_300_in_deteail, .fixed_neo').length > 0) return false;
      
      // Skip images in header (logos)
      if ($img.parents('header').length > 0) return false;
      
      return true;
    };
    
    // Track seen images to avoid duplicates
    const seenImages = new Set<string>();
    const contentParts: string[] = [];
    
    // Iterate through content elements
    $content.find('p, img, figure').each((_, el) => {
      const $el = $(el);
      const tagName = 'name' in el ? el.name : '';
      
      if (tagName === 'p') {
        const text = $el.text().trim();
        if (text && text.length > 30) {
          // Filter junk paragraphs
          const lowerText = text.toLowerCase();
          if (!lowerText.includes('read more') &&
              !lowerText.includes('related articles') &&
              !lowerText.includes('advertisement') &&
              !lowerText.includes('click here') &&
              !text.includes('window.') &&
              !text.includes('function(')) {
            contentParts.push(text);
          }
        }
      } else if (tagName === 'img') {
        // Skip if this img is inside a figure (will be handled by figure)
        if ($el.parent('figure').length) return;
        
        if (isValidImage($el)) {
          const src = $el.attr('src') || $el.attr('data-src');
          const resolvedUrl = resolveUrl(src || '');
          if (resolvedUrl && !seenImages.has(resolvedUrl)) {
            seenImages.add(resolvedUrl);
            contentParts.push(`[[IMAGE:${resolvedUrl}]]`);
          }
        }
      } else if (tagName === 'figure') {
        // Handle <figure> containing <img>
        const $img = $el.find('img').first();
        if ($img.length && isValidImage($img)) {
          const src = $img.attr('src') || $img.attr('data-src');
          const resolvedUrl = resolveUrl(src || '');
          if (resolvedUrl && !seenImages.has(resolvedUrl)) {
            seenImages.add(resolvedUrl);
            contentParts.push(`[[IMAGE:${resolvedUrl}]]`);
          }
        }
        // Also extract figcaption as paragraph
        const caption = $el.find('figcaption').text().trim();
        if (caption && caption.length > 10) {
          contentParts.push(`*${caption}*`); // Italic for captions
        }
      }
    });
    
    // Build content
    const content = contentParts.join('\n\n');
    
    if (content.length < 100) {
      console.log('[Cheerio] Content too short, extraction may have failed');
      return null;
    }
    
    // Get excerpt
    const excerpt = $('meta[property="og:description"]').attr('content') || contentParts[0]?.substring(0, 200) || '';
    
    console.log(`[Cheerio] ✓ Extracted: "${title}" (${content.length} chars, ${seenImages.size} images)`);
    
    return {
      title: title || '',
      content,
      excerpt,
    };
  } catch (error) {
    console.error('[Cheerio] Error:', error);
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



async function fetchArticle(url: string): Promise<string> {
  console.log(`[FETCH] Starting fetch: ${url}`);
  
  // 15s timeout
  const controller = new AbortController();
  const timeout = setTimeout(() => {
    controller.abort();
  }, 15000);

  try {
    const res = await fetch(url, {
      headers: { 
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9,vi;q=0.8',
        'Referer': 'https://www.google.com/',
        'Sec-Ch-Ua': '"Not_A Brand";v="8", "Chromium";v="120", "Google Chrome";v="120"',
        'Sec-Ch-Ua-Mobile': '?0',
        'Sec-Ch-Ua-Platform': '"Windows"',
        'Upgrade-Insecure-Requests': '1',
      },
      signal: controller.signal,
    });
    
    clearTimeout(timeout);
    
    if (!res.ok) {
      if (res.status === 403 || res.status === 401) {
        throw new Error(`Access Denied (HTTP ${res.status}). The site might be blocking our server.`);
      }
      throw new Error(`HTTP Error ${res.status}: ${res.statusText}`);
    }
    
    const html = await res.text();
    console.log(`[FETCH] ✓ Success: ${html.length} bytes`);
    return html;
  } catch (error) {
    clearTimeout(timeout);
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error('Request timed out (site took too long to respond)');
    }
    throw error;
  }
}

async function scrapeArticle(url: string): Promise<ArticleDetail | null> {
  console.log(`[SCRAPE] Starting scrape for: ${url}`);
  
  // This will now throw if fetch fails
  const html = await fetchArticle(url);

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
  
  // ===== STEP 2: Try Cheerio FIRST (universal) =====
  console.log('[SCRAPE] Trying Cheerio universal extractor...');
  const cheerioResult = scrapeWithCheerio(html, url);
  
  if (cheerioResult && cheerioResult.content.length > 200) {
    // Use Cheerio title if it's better
    const finalTitle = (cheerioResult.title && (!title || cheerioResult.title.length > title.length))
      ? cheerioResult.title
      : title;
    
    console.log(`[SCRAPE] ✓ Cheerio SUCCESS: ${cheerioResult.content.length} chars`);
    return {
      title: finalTitle || 'Untitled Article',
      content: cheerioResult.content,
      imageUrl,
      author,
      pubDate,
      source,
    };
  }
  
  // ===== STEP 3: Generic fallback (Readability failed) =====
  console.log('[SCRAPE] Readability insufficient, trying generic extraction...');
  let content = '';
  
  // Try extracting paragraphs from HTML
  const paragraphs = extractParagraphs(html);
  if (paragraphs.length > 2) {
    content = paragraphs.slice(0, 20).join('\n\n');
    console.log(`[SCRAPE] Extracted ${paragraphs.length} paragraphs from HTML`);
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
  
  if (!content || content.length < 50) {
     throw new Error('Could not extract meaningful content from this page');
  }

  return {
    title: title || 'Untitled Article',
    content: content,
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
    return NextResponse.json({ success: true, article: cleanNewsArticleImages(article, articleUrl) });
    
  } catch (error) {
    console.error('[API] ✗ EXCEPTION:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Failed to fetch article',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
