// Grammar check service using LanguageTool API (free, no key required)
const LANGUAGETOOL_API = 'https://api.languagetool.org/v2/check';

export interface GrammarError {
  message: string;
  offset: number;
  length: number;
  replacements: string[];
  rule: string;
}

export interface GrammarCheckResult {
  isCorrect: boolean;
  containsWord: boolean;
  errors: GrammarError[];
  correctedText?: string;
}

export async function checkGrammar(
  text: string,
  targetWord: string
): Promise<GrammarCheckResult> {
  try {
    const formData = new URLSearchParams();
    formData.append('text', text);
    formData.append('language', 'en-US');

    const response = await fetch(LANGUAGETOOL_API, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formData.toString(),
    });

    if (!response.ok) {
      throw new Error(`LanguageTool API error: ${response.status}`);
    }

    const data = await response.json();

    // Check if text contains the target word (case insensitive)
    const wordLower = targetWord.toLowerCase();
    const textLower = text.toLowerCase();
    const containsWord = textLower.includes(wordLower) || 
                         textLower.includes(wordLower + 's') || 
                         textLower.includes(wordLower + 'ed') ||
                         textLower.includes(wordLower + 'ing');

    // Parse errors
    const errors: GrammarError[] = data.matches?.map((match: {
      message: string;
      offset: number;
      length: number;
      replacements: Array<{ value: string }>;
      rule: { id: string };
    }) => ({
      message: match.message,
      offset: match.offset,
      length: match.length,
      replacements: match.replacements?.slice(0, 3).map((r) => r.value) || [],
      rule: match.rule?.id || 'unknown',
    })) || [];

    // Generate corrected text if there are errors
    let correctedText: string | undefined;
    if (errors.length > 0) {
      correctedText = text;
      // Apply corrections from end to start to preserve offsets
      const sortedErrors = [...errors].sort((a, b) => b.offset - a.offset);
      for (const error of sortedErrors) {
        if (error.replacements.length > 0) {
          correctedText = 
            correctedText.slice(0, error.offset) + 
            error.replacements[0] + 
            correctedText.slice(error.offset + error.length);
        }
      }
    }

    return {
      isCorrect: errors.length === 0,
      containsWord,
      errors,
      correctedText,
    };
  } catch (error) {
    console.error('Grammar check failed:', error);
    
    // Fallback: just check if word is included
    const wordLower = targetWord.toLowerCase();
    const textLower = text.toLowerCase();
    const containsWord = textLower.includes(wordLower);
    
    return {
      isCorrect: true, // Assume correct if API fails
      containsWord,
      errors: [],
    };
  }
}
