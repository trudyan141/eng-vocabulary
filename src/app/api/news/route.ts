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
async function fetchWithTimeout(url: string, timeout = 10000): Promise<string> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  try {
    const res = await fetch(url, {
      headers: { 
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9,vi;q=0.8',
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache',
        'Referer': 'https://www.google.com/',
        'Sec-Ch-Ua': '"Not_A Brand";v="8", "Chromium"v="120", "Google Chrome";v="120"',
        'Sec-Ch-Ua-Mobile': '?0',
        'Sec-Ch-Ua-Platform': '"Windows"',
        'Sec-Fetch-Dest': 'document',
        'Sec-Fetch-Mode': 'navigate',
        'Sec-Fetch-Site': 'none',
        'Sec-Fetch-User': '?1',
        'Upgrade-Insecure-Requests': '1',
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

// Generic Scraper - using cheerio for Vercel serverless compatibility
// Works with any news website
async function scrapeGeneric(url: string, sourceName: string = 'Custom Source'): Promise<NewsArticle[]> {
  try {
    const html = await fetchWithTimeout(url);
    if (!html) {
      console.log(`scrapeGeneric: Failed to fetch HTML from ${url}`);
      return [];
    }
    
    const cheerio = await import('cheerio');
    const $ = cheerio.load(html);
    
    const articles: NewsArticle[] = [];
    const seen = new Set<string>();
    
    // Parse base URL for resolving relative links
    const baseUrl = new URL(url);
    
    // Helper to resolve relative URLs
    const resolveUrl = (href: string): string | null => {
      if (!href) return null;
      try {
        if (href.startsWith('http')) return href;
        if (href.startsWith('//')) return baseUrl.protocol + href;
        if (href.startsWith('/')) return baseUrl.origin + href;
        return new URL(href, url).href;
      } catch {
        return null;
      }
    };
    
    // Find all links
    $('a').each((_, element) => {
      if (articles.length >= 15) return false; // Break early
      
      const $link = $(element);
      const rawHref = $link.attr('href') || '';
      const href = resolveUrl(rawHref);
      
      if (!href) return;
      
      // Get title from link text or nested headings
      let title = $link.text().trim();
      if (!title || title.length < 15) {
        title = $link.find('h1, h2, h3, h4').first().text().trim();
      }
      
      if (!title || title.length < 15) return;
      
      // Filter obviously local/noise links
      const lowerHref = href.toLowerCase();
      if (seen.has(href) || 
          lowerHref === url.toLowerCase() ||
          lowerHref.includes('login') || 
          lowerHref.includes('signup') ||
          lowerHref.includes('account') ||
          lowerHref.includes('privacy') ||
          lowerHref.includes('terms') ||
          lowerHref.includes('javascript:') ||
          lowerHref.includes('mailto:') ||
          lowerHref.includes('facebook.com') ||
          lowerHref.includes('twitter.com') ||
          lowerHref.includes('linkedin.com')) {
        return;
      }
      
      // Heuristic: Link must have some words
      const wordCount = title.split(/\s+/).length;
      if (wordCount < 2) return;
      
      // Filter common short noise phrases
      const lowerTitle = title.toLowerCase();
      if (wordCount < 4 && (
        lowerTitle.includes('read more') ||
        lowerTitle.includes('click here') ||
        lowerTitle.includes('learn more') ||
        lowerTitle.includes('see all') ||
        lowerTitle.includes('view more') ||
        lowerTitle.includes('next page') ||
        lowerTitle.includes('previous page') ||
        lowerTitle.includes('subscribe') ||
        lowerTitle.includes('loading')
      )) return;

      seen.add(href);
      
      // Try to find image in the link or nearby context
      let foundImage: string | undefined;
      
      // 1. Check inside the link
      const $innerImg = $link.find('img').first();
      if ($innerImg.length) {
        const rawSrc = $innerImg.attr('src') || $innerImg.attr('data-src') || $innerImg.attr('data-original');
        if (rawSrc) {
          foundImage = resolveUrl(rawSrc) || undefined;
        }
      }
      
      // 2. Check siblings/parent context
      if (!foundImage) {
        const $container = $link.closest('li, .item, .article, .post').first();
        if ($container.length) {
          const $imgs = $container.find('img');
          $imgs.each((_, img) => {
            if (foundImage) return false;
            const src = $(img).attr('src') || '';
            if (src.length > 10 && !src.includes('icon') && !src.includes('avatar')) {
              const rawSrc = $(img).attr('src') || $(img).attr('data-src') || $(img).attr('data-original');
              if (rawSrc) {
                foundImage = resolveUrl(rawSrc) || undefined;
              }
            }
          });
        }
      }

      // Decode HTML entities in title
      title = decode(title);

      articles.push({
        id: `custom-${Buffer.from(href).toString('base64').slice(-15)}${articles.length}`,
        title: title,
        description: '',
        link: href,
        imageUrl: foundImage,
        pubDate: new Date().toISOString(),
        source: sourceName,
        sourceId: 'custom',
      });
    });
    
    console.log(`scrapeGeneric: Found ${articles.length} articles from ${url}`);
    
    // Fetch images from OG tags only if we didn't find one in the DOM
    await Promise.all(articles.map(async (a, i) => {
      if (!a.imageUrl) {
        const img = await getOgImage(a.link);
        if (img) articles[i].imageUrl = img;
      }
    }));
    
    return articles;
  } catch (error) {
    console.error('Generic scrape error:', error);
    return [];
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const customUrl = searchParams.get('url');
    const sourceName = searchParams.get('name') || 'External Source';

    let articles: NewsArticle[] = [];

    if (customUrl) {
      // Use generic scraper for all URLs
      console.log(`Using generic scraper for ${customUrl}`);
      articles = await scrapeGeneric(customUrl, sourceName);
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
