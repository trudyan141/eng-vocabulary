import { NextResponse } from 'next/server';
import { parse } from 'node-html-parser';

function isValidUrl(urlString: string): boolean {
  try {
    // Add protocol if missing for validation
    const fullUrl = urlString.startsWith('http') ? urlString : `https://${urlString}`;
    const url = new URL(fullUrl);
    
    // Block non-http protocols
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return false;
    
    const hostname = url.hostname.toLowerCase();
    
    // Block localhost and specific local IPs
    if (hostname === 'localhost' || 
        hostname === '127.0.0.1' || 
        hostname === '0.0.0.0' || 
        hostname === '::1') return false;
        
    // Simple check for private IP ranges (10.x, 192.168.x, 172.16-31.x)
    if (hostname.startsWith('10.') || 
        hostname.startsWith('192.168.') || 
        /^172\.(1[6-9]|2[0-9]|3[0-1])\./.test(hostname)) return false;
        
    return true;
  } catch {
    return false;
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const url = searchParams.get('url');

    if (!url) {
      return NextResponse.json({ success: false, error: 'URL is required' }, { status: 400 });
    }

    // SSRF Protection: Validate URL
    if (!isValidUrl(url)) {
      return NextResponse.json({ success: false, error: 'Invalid or restricted URL' }, { status: 400 });
    }

    // Add protocol if missing
    const targetUrl = url.startsWith('http') ? url : `https://${url}`;
    
    // Double check resolved target
    if (!isValidUrl(targetUrl)) {
      return NextResponse.json({ success: false, error: 'Restricted URL' }, { status: 400 });
    }



    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000); // 15s timeout

    const response = await fetch(targetUrl, {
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
      redirect: 'follow', // Explicitly allow redirects
      signal: controller.signal
    });
    clearTimeout(timeout);

    if (!response.ok) {
      return NextResponse.json({ 
        success: false, 
        error: `Failed to access URL (${response.status} ${response.statusText})` 
      }, { status: response.status });
    }

    const html = await response.text();
    const root = parse(html);

    const title = root.querySelector('title')?.text || 
                 root.querySelector('meta[property="og:site_name"]')?.getAttribute('content') ||
                 new URL(targetUrl).hostname;
                 
    const description = root.querySelector('meta[name="description"]')?.getAttribute('content') ||
                       root.querySelector('meta[property="og:description"]')?.getAttribute('content') ||
                       'Custom news source';

    const image = root.querySelector('meta[property="og:image"]')?.getAttribute('content') ||
                 root.querySelector('link[rel="icon"]')?.getAttribute('href') ||
                 root.querySelector('link[rel="shortcut icon"]')?.getAttribute('href') ||
                 '/news/default.png';
    
    // Fix relative image URLs
    let imageUrl = image;
    if (image && !image.startsWith('http')) {
      imageUrl = new URL(image, targetUrl).toString();
    }

    return NextResponse.json({
      success: true,
      data: {
        name: title.trim(),
        description: description.trim(),
        url: targetUrl,
        imageUrl,
      }
    });

  } catch (error) {
    console.error('Metadata fetch error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ 
      success: false, 
      error: `Failed to fetch metadata: ${errorMessage}` 
    }, { status: 500 });
  }
}
