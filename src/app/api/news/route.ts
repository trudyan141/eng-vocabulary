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
        'Sec-Ch-Ua': '"Not_A Brand";v="8", "Chromium";v="120", "Google Chrome";v="120"',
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
    // Simple regex for OG image is usually faster than full parse for just one field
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

// Generic Scraper for custom sources
async function scrapeGeneric(url: string, sourceName: string = 'Custom Source'): Promise<NewsArticle[]> {
  try {
    const html = await fetchWithTimeout(url);
    if (!html) return [];
    
    // Lazy load JSDOM to avoid slowing down default route too much
    const { JSDOM } = await import('jsdom');
    const dom = new JSDOM(html, { url });
    const doc = dom.window.document;
    
    const articles: NewsArticle[] = [];
    const seen = new Set<string>();
    
    // Strategy 1: Look for common article containers
    const linkElements = Array.from(doc.querySelectorAll('a'));
    
    for (const link of linkElements) {
      if (articles.length >= 10) break;
      
      const href = link.href; // JSDOM resolves relative URLs automatically!
      const title = link.textContent?.trim() || 
                   link.querySelector('h1, h2, h3, h4')?.textContent?.trim() || '';
      
      if (!href || !title || title.length < 15) continue;
      
      // Filter non-http links
      if (!href.startsWith('http')) continue;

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
        continue;
      }
      
      // Heuristic: Link must have some words? 
      const wordCount = title.split(/\s+/).length;
      if (wordCount < 2) continue;
      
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
      )) continue;

      seen.add(href);
      
      // Try to find image in the link or nearby context
      let foundImage: string | undefined;
      
      // 1. Check inside the link
       const innerImg = link.querySelector('img');
       if (innerImg) {
         const rawSrc = innerImg.getAttribute('src') || innerImg.getAttribute('data-src') || innerImg.getAttribute('data-original');
         if (rawSrc) {
           try {
             foundImage = new URL(rawSrc, url).href;
           } catch {
             foundImage = rawSrc;
           }
         }
       }
      
      // 2. Check siblings/parent context (common in news lists: <div><a><img></a><a>Title</a></div>)
      if (!foundImage) {
        // Go up a few levels to find the container
        const container = link.closest('li') || link.closest('.item') || link.closest('.article') || link.closest('.post') || link.parentElement?.parentElement;
        if (container) {
          const imgs = Array.from(container.querySelectorAll('img'));
          // Find the largest image or the first one that looks like a thumbnail
          const bestImg = imgs.find(img => {
             const src = img.getAttribute('src') || '';
             // Skip tiny icons
             return src.length > 10 && !src.includes('icon') && !src.includes('avatar');
          });
          
           if (bestImg) {
             const rawSrc = bestImg.getAttribute('src') || bestImg.getAttribute('data-src') || bestImg.getAttribute('data-original');
             if (rawSrc) {
               try {
                 foundImage = new URL(rawSrc, url).href;
               } catch {
                 foundImage = rawSrc;
               }
             }
           }
        }
      }

      articles.push({
        id: `custom-${Buffer.from(href).toString('base64').slice(-15)}${articles.length}`,
        title: title,
        description: '',
        link: href,
        imageUrl: foundImage, // Use found image immediately
        pubDate: new Date().toISOString(),
        source: sourceName,
        sourceId: 'custom',
      });
    }
    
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
    const sourceId = searchParams.get('source');
    const customUrl = searchParams.get('url');
    const sourceName = searchParams.get('name') || 'External Source';
    
    const scrapers: Record<string, () => Promise<NewsArticle[]>> = {
      vnexpress: scrapeVnExpress,
      tuoitrenews: scrapeTuoiTre,
      vietnamnet: scrapeVietNamNet,
      vietnamnews: scrapeVietnamNews,
    };

    let articles: NewsArticle[] = [];

    if (sourceId) {
      if (scrapers[sourceId]) {
        articles = await scrapers[sourceId]();
      } else if (customUrl) {
        // Handle custom source
        // Check if the custom URL matches any of our specialized scrapers
        const lowerUrl = customUrl.toLowerCase();
        
        if (lowerUrl.includes('vnexpress.net')) {
          console.log(`Routing custom URL ${customUrl} to VnExpress scraper`);
          articles = await scrapeVnExpress();
        } else if (lowerUrl.includes('tuoitrenews.vn')) {
          console.log(`Routing custom URL ${customUrl} to Tuoi Tre scraper`);
          articles = await scrapeTuoiTre();
        } else if (lowerUrl.includes('vietnamnet.vn')) {
          console.log(`Routing custom URL ${customUrl} to VietNamNet scraper`);
          articles = await scrapeVietNamNet();
        } else if (lowerUrl.includes('vietnamnews.vn')) {
          console.log(`Routing custom URL ${customUrl} to Vietnam News scraper`);
          articles = await scrapeVietnamNews();
        } else {
          // Fallback to generic scraper
          console.log(`Using generic scraper for ${customUrl}`);
          articles = await scrapeGeneric(customUrl, sourceName);
        }
      }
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
