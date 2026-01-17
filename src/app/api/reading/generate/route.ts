// Reading Story Generation API - Uses Gemini AI
import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { GeneratedStory, CEFRLevel, calculateTargetWordCount } from '@/types/reading';
import { GEMINI_MODEL } from '@/constants/ai';
const CEFR_LEVELS: CEFRLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

function randomCEFRLevel(): CEFRLevel {
  return CEFR_LEVELS[Math.floor(Math.random() * CEFR_LEVELS.length)];
}

function randomDuration(): number {
  // Random duration between 3 and 15 minutes
  return Math.floor(Math.random() * 12) + 3;
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { prompt, cefrLevel, ieltsLevel, duration, topic } = body;

    // Use provided values or generate random ones
    const finalCefrLevel = cefrLevel || randomCEFRLevel();
    const finalDuration = duration || randomDuration();
    const targetWordCount = calculateTargetWordCount(finalCefrLevel, finalDuration);

    // Get API key from settings or environment
    const apiKey = process.env.GEMINI_API_KEY || request.headers.get('x-gemini-key');
    
    if (!apiKey) {
      return NextResponse.json({ 
        success: false, 
        error: 'Gemini API key not configured. Please add GEMINI_API_KEY to environment or settings.' 
      }, { status: 400 });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: GEMINI_MODEL });

    const systemPrompt = `You are a creative English language teacher creating reading materials for students.

Generate a story or article based on the user's request with these specifications:
- CEFR Level: ${finalCefrLevel}
- Target length: approximately ${targetWordCount} words (${finalDuration} minutes of reading)
${topic ? `- Topic/Theme: ${topic}` : '- Topic: Choose an interesting, educational topic'}
${ieltsLevel ? `- IELTS equivalent: ${ieltsLevel}` : ''}

Requirements:
1. Use vocabulary and grammar appropriate for the ${finalCefrLevel} level
2. Create engaging, educational content
3. Include 8-15 KEY VOCABULARY WORDS that are important for this level - these should be slightly challenging but learnable
4. Structure the content with clear paragraphs

You MUST respond in this exact JSON format:
{
  "title": "Story/Article Title",
  "content": "The full story or article text with multiple paragraphs...",
  "vocabularyWords": [
    {"word": "vocabulary", "meaning": "the words used in a language", "partOfSpeech": "noun"},
    {"word": "engaging", "meaning": "attracting attention and interest", "partOfSpeech": "adjective"}
  ],
    {"word": "engaging", "meaning": "attracting attention and interest", "partOfSpeech": "adjective"}
  ]
}

User request: ${prompt || `Create an interesting ${finalDuration}-minute story for ${finalCefrLevel} level English learners`}`;

    const result = await model.generateContent(systemPrompt);
    const responseText = result.response.text();
    
    // Parse JSON from response
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Failed to parse AI response');
    }
    
    const parsed = JSON.parse(jsonMatch[0]);
    
    // Create the story object
    const story: GeneratedStory = {
      id: generateId(),
      title: parsed.title,
      content: parsed.content,
      cefrLevel: finalCefrLevel,
      ieltsLevel: ieltsLevel,
      duration: finalDuration,
      topic: topic || 'General',
      vocabularyWords: parsed.vocabularyWords || [],
      createdAt: new Date().toISOString(),
    };

    console.log(story);
    return NextResponse.json({ success: true, story });

  } catch (error) {
    console.error('[Reading Generate API] Error:', error);
    return NextResponse.json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to generate story' 
    }, { status: 500 });
  }
}
