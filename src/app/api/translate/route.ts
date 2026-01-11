import { NextRequest, NextResponse } from 'next/server';

// Use free Google Translate API
async function translateText(text: string, from: string = 'en', to: string = 'vi'): Promise<string> {
  try {
    // Use Google Translate free API
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${from}&tl=${to}&dt=t&q=${encodeURIComponent(text)}`;
    
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    });
    
    if (!response.ok) {
      throw new Error('Translation failed');
    }
    
    const data = await response.json();
    
    // Extract translated text from response
    // Response format: [[["translated text","original text",null,null,10],...],...]
    if (Array.isArray(data) && Array.isArray(data[0])) {
      const translatedParts = data[0]
        .filter((item: unknown) => Array.isArray(item) && item[0])
        .map((item: unknown[]) => item[0]);
      return translatedParts.join('');
    }
    
    return text;
  } catch (error) {
    console.error('Translation error:', error);
    return text; // Return original text on error
  }
}

export async function POST(request: NextRequest) {
  try {
    const { text, from = 'en', to = 'vi' } = await request.json();
    
    if (!text || typeof text !== 'string') {
      return NextResponse.json({ error: 'Text is required' }, { status: 400 });
    }

    if (text.length > 5000) {
      return NextResponse.json({ error: 'Text too long (max 5000 chars)' }, { status: 400 });
    }

    // Validate language codes (2-3 lowercase letters)
    const langRegex = /^[a-z]{2,3}$/;
    if (!langRegex.test(from) || !langRegex.test(to)) {
      return NextResponse.json({ error: 'Invalid language code' }, { status: 400 });
    }
    
    const translated = await translateText(text, from, to);
    
    return NextResponse.json({ 
      original: text,
      translated,
      from,
      to
    });
  } catch (error) {
    console.error('Translation API error:', error);
    return NextResponse.json({ error: 'Translation failed' }, { status: 500 });
  }
}
