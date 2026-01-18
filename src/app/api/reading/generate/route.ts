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
- **Content**: Generate a story appropriately sized for the detected reading duration and level.
    - For IELTS levels, ensure the vocabulary and sentence structure match the band score complexity.
    - **Mapping**: If IELTS is used, also provide the closest CEFR equivalent for reference:
        - IELTS 4.0-5.0 ≈ B1
        - IELTS 5.5-6.5 ≈ B2
        - IELTS 7.0-8.0 ≈ C1
        - IELTS 8.5-9.0 ≈ C2

Generate a story or article based on the user's request with these specifications:
- CEFR Level: ${finalCefrLevel}
- Target length: approximately ${targetWordCount} words (${finalDuration} minutes of reading)
${topic ? `- Topic/Theme: ${topic}` : '- Topic: Choose an interesting, educational topic'}
${ieltsLevel ? `- IELTS equivalent: ${ieltsLevel}` : ''}

System Requirements:
1. First, ANALYZE the "User request" below.
   - **Level**: Detect the proficiency level from the user's request.
    - **CEFR**: A1, A2, B1, B2, C1, C2.
    - **IELTS**: 4.0 - 9.0.
    - If an IELTS level is specified (e.g., "IELTS 6.5"), assume it as the target.
    - If no level is specified, infer a suitable CEFR level based on the topic, or default to B1.
   - **Reading Duration**: Detect the desired reading duration (e.g., "3 minutes", "5 min") from the user's request. If not specified, infer a suitable duration, or default to 3 minutes.
   - If the user specifies a topic, USE IT.

2. Generate the content:
   - Level: Use vocabulary and grammar appropriate for the final determined level.
   - Length: Match the determined target length.
   - Structure: Clear paragraphs.
   - Vocabulary: Include 8-15 KEY VOCABULARY WORDS (challenging but learnable for the level).

3. You MUST respond in this exact JSON format:
{
  "title": "Story/Article Title",
  "content": "The full story or article text with multiple paragraphs...",
  "vocabularyWords": [
    {"word": "vocabulary", "meaning": "the words used in a language", "partOfSpeech": "noun"},
    {"word": "engaging", "meaning": "attracting attention and interest", "partOfSpeech": "adjective"}
  ],
  "cefrLevel": "B1", // The CEFR classification (A1-C2)
  "ieltsLevel": "6.0", // Optional: The IELTS band if applicable (e.g., "6.0")
  "duration": 3,
  "topic": "Travel"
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
    console.log('parsed=>', parsed);
    // Generate image using Pollinations.ai (Free, no-key)
    const imagePrompt = `beautiful scene of ${parsed.topic || 'story'} - ${parsed.title}. bright, sunny, vibrant colors, cinematic lighting`;
    const randomSeed = Math.floor(Math.random() * 10000);
    const imageUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(imagePrompt)}?width=1280&height=720&nologo=true&model=turbo&seed=${randomSeed}`;
    console.log('imageUrl=>pollinations', imageUrl);
    // Create the story object
    const story: GeneratedStory = {
      id: generateId(),
      title: parsed.title,
      content: parsed.content,
      cefrLevel: parsed.cefrLevel || parsed.detectedLevel || finalCefrLevel,
      ieltsLevel: parsed.ieltsLevel || ieltsLevel,
      duration: parsed.duration || parsed.detectedDuration || finalDuration,
      topic: parsed.topic || parsed.detectedTopic || topic || 'General',
      vocabularyWords: parsed.vocabularyWords || [],
      imageUrl: imageUrl, 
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
