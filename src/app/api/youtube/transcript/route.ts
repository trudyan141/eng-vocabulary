import { NextResponse } from 'next/server';
import { YoutubeTranscript } from 'youtube-transcript-plus';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const url = searchParams.get('url');

  if (!url) {
    return NextResponse.json({ error: 'Missing url parameter' }, { status: 400 });
  }

  try {
    // Extract video ID from various YouTube URL formats
    const videoId = extractVideoId(url);
    if (!videoId) {
      return NextResponse.json({ error: 'Invalid YouTube URL' }, { status: 400 });
    }

    console.log(`[Transcript] Fetching for video: ${videoId}`);
    
    // Try to fetch transcript with different language options
    let transcript = null;
    const languages = ['en', 'en-US', 'en-GB', 'vi', 'auto']; // Try English variants first, then Vietnamese, then auto
    
    for (const lang of languages) {
      try {
        if (lang === 'auto') {
          // Try without language specification
          transcript = await YoutubeTranscript.fetchTranscript(videoId);
        } else {
          transcript = await YoutubeTranscript.fetchTranscript(videoId, { lang });
        }
        if (transcript && transcript.length > 0) {
          console.log(`[Transcript] Found transcript in language: ${lang}`);
          break;
        }
      } catch {
        console.log(`[Transcript] No transcript for lang: ${lang}`);
        continue;
      }
    }
    
    if (!transcript || transcript.length === 0) {
      return NextResponse.json({ 
        error: 'No transcript available. This video may not have captions enabled. Try a video with subtitles/CC.' 
      }, { status: 404 });
    }

    // Map to cleaner format and decode HTML entities
    const segments = transcript.map((item, index) => ({
      id: index,
      text: decodeHtmlEntities(item.text),
      start: item.offset, // Already in seconds
      duration: item.duration, // Already in seconds
    }));

    console.log(`[Transcript] Found ${segments.length} segments`);

    // Fetch video title using oEmbed (no API key required)
    let title = 'YouTube Video';
    try {
      const oembedUrl = `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`;
      const oembedRes = await fetch(oembedUrl);
      if (oembedRes.ok) {
        const oembedData = await oembedRes.json();
        title = oembedData.title || title;
      }
    } catch {
      console.log('[Transcript] Could not fetch video title');
    }

    return NextResponse.json({
      videoId,
      title,
      segments,
      total: segments.length,
    });
  } catch (error) {
    console.error('[Transcript] Error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch transcript. Video may not have captions or is restricted.' },
      { status: 500 }
    );
  }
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
    .replace(/&#39;/g, "'") // Specific case for '
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(parseInt(dec, 10)))
    .replace(/\n/g, ' ')
    .trim();
}
