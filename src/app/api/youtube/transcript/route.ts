import { NextResponse } from 'next/server';
import { YoutubeTranscript } from 'youtube-transcript-plus';

// Supadata API response types
interface SupadataTranscriptItem {
  text: string;
  offset?: number;
  start?: number;
  duration: number;
}

interface SupadataResponse {
  content: SupadataTranscriptItem[];
  lang: string;
  availableLangs: string[];
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const url = searchParams.get('url');
  const supadataApiKey = request.headers.get('x-supadata-api-key');

  if (!url) {
    return NextResponse.json({ error: 'Missing url parameter' }, { status: 400 });
  }

  // Extract video ID from various YouTube URL formats
  const videoId = extractVideoId(url);
  if (!videoId) {
    return NextResponse.json({ error: 'Invalid YouTube URL' }, { status: 400 });
  }

  console.log(`[Transcript] Fetching for video: ${videoId}`);
  console.log(`[Transcript] Supadata API key: ${supadataApiKey}`);

  // Check if running on localhost
  const host = request.headers.get('host') || '';
  const isLocalhost = host.includes('localhost') || host.includes('127.0.0.1');

  // Try Supadata API first if API key is provided AND not localhost
  if (supadataApiKey && !isLocalhost) {
    try {
      const supadataResult = await fetchFromSupadata(url, supadataApiKey);
      if (supadataResult) {
        console.log(`[Transcript] Successfully fetched from Supadata`);
        console.log(`[Transcript] Supadata result: ${JSON.stringify(supadataResult)}`);
        // Fetch video title
        const title = await fetchVideoTitle(videoId);
        
        return NextResponse.json({
          videoId,
          title,
          segments: supadataResult.segments,
          total: supadataResult.segments.length,
          source: 'supadata',
        });
      }
    } catch (error) {
      console.log('[Transcript] Supadata failed, trying fallback...', error);
    }
  } else if (isLocalhost) {
    console.log('[Transcript] Running on localhost, skipping Supadata to save tokens.');
  }

  // Fallback to youtube-transcript-plus
  try {
    const result = await fetchFromYoutubeTranscriptPlus(videoId);
    if (result) {
      const title = await fetchVideoTitle(videoId);
      
      return NextResponse.json({
        videoId,
        title,
        segments: result.segments,
        total: result.segments.length,
        source: 'youtube-transcript-plus',
      });
    }
    
    return NextResponse.json({ 
      error: 'No transcript available. This video may not have captions enabled. Try a video with subtitles/CC.' 
    }, { status: 404 });
  } catch (error) {
    console.error('[Transcript] All methods failed:', error);
    
    // Provide helpful error message
    const errorMessage = supadataApiKey 
      ? 'Failed to fetch transcript. Video may not have captions or is restricted.'
      : 'Failed to fetch transcript. Please add your Supadata API key in Settings for better reliability.';
    
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}

// Fetch transcript from Supadata.ai API
async function fetchFromSupadata(url: string, apiKey: string): Promise<{ segments: TranscriptSegment[] } | null> {
  const apiUrl = `https://api.supadata.ai/v1/transcript?url=${encodeURIComponent(url)}`;
  
  const response = await fetch(apiUrl, {
    headers: {
      'x-api-key': apiKey,
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error('[Supadata] Error:', response.status, errorText);
    
    if (response.status === 401 || response.status === 403) {
      throw new Error('Invalid Supadata API key');
    }
    throw new Error(`Supadata API error: ${response.status}`);
  }

  const data: SupadataResponse = await response.json();
  
  if (!data.content || data.content.length === 0) {
    return null;
  }



  const segments: TranscriptSegment[] = data.content.map((item, index) => {
    // Supadata returns time in milliseconds, but we need seconds
    // Also handle both 'offset' and 'start' fields just in case
    const startTimeMs = item.offset ?? item.start ?? 0;
    const durationMs = item.duration;
    
    return {
      id: index,
      text: decodeHtmlEntities(item.text),
      start: startTimeMs / 1000,
      duration: durationMs / 1000,
    };
  });

  return { segments };
}

interface TranscriptSegment {
  id: number;
  text: string;
  start: number;
  duration: number;
}

// Fallback: fetch from youtube-transcript-plus library
async function fetchFromYoutubeTranscriptPlus(videoId: string): Promise<{ segments: TranscriptSegment[] } | null> {
  const languages = ['en', 'en-US', 'en-GB', 'vi', 'auto'];
  
  for (const lang of languages) {
    try {
      let transcript;
      if (lang === 'auto') {
        transcript = await YoutubeTranscript.fetchTranscript(videoId);
      } else {
        transcript = await YoutubeTranscript.fetchTranscript(videoId, { lang });
      }
      
      if (transcript && transcript.length > 0) {
        console.log(`[Transcript] Found transcript in language: ${lang}`);
        
        const segments: TranscriptSegment[] = transcript.map((item, index) => ({
          id: index,
          text: decodeHtmlEntities(item.text),
          start: item.offset,
          duration: item.duration,
        }));
        
        return { segments };
      }
    } catch {
      console.log(`[Transcript] No transcript for lang: ${lang}`);
      continue;
    }
  }
  
  return null;
}

// Fetch video title using oEmbed
async function fetchVideoTitle(videoId: string): Promise<string> {
  try {
    const oembedUrl = `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`;
    const oembedRes = await fetch(oembedUrl);
    if (oembedRes.ok) {
      const oembedData = await oembedRes.json();
      return oembedData.title || 'YouTube Video';
    }
  } catch {
    console.log('[Transcript] Could not fetch video title');
  }
  return 'YouTube Video';
}

function extractVideoId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/v\/)([a-zA-Z0-9_-]{11})/,
    /^([a-zA-Z0-9_-]{11})$/, // Just the video ID
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }

  return null;
}

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(parseInt(dec, 10)))
    .replace(/\n/g, ' ')
    .trim();
}
