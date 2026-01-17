// Shared AI/Gemini configuration constants

// The AI model to use across all API routes
// Change this single value to update the model everywhere
export const GEMINI_MODEL = 'gemini-2.5-flash';

// Alternative models (for reference):
// - gemini-2.5-flash: Latest, fast, good for most tasks
// - gemini-2.0-flash-exp: Experimental version
// - gemini-1.5-pro: More capable but slower

// Default settings for AI generation
export const DEFAULT_AI_CONFIG = {
  maxOutputTokens: 4096,
  temperature: 0.7,
};
