// Shared AI/Gemini configuration constants

// The AI model to use across all API routes
// Change this single value to update the model everywhere
export const GEMINI_MODELS = [
  'gemini-3-flash-preview',
  'gemini-3-pro-preview',
  'gemini-2.5-flash',
  'gemini-2.0-flash-exp',
  'gemini-1.5-pro',
  'gemini-1.5-flash'
];

export const GEMINI_MODEL = GEMINI_MODELS[0]; // Keep for backward compatibility if needed, or remove if refactoring all users

// Alternative models (for reference):
// - gemini-2.5-flash: Latest, fast, good for most tasks
// - gemini-2.0-flash-exp: Experimental version
// - gemini-1.5-pro: More capable but slower

// Default settings for AI generation
export const DEFAULT_AI_CONFIG = {
  maxOutputTokens: 4096,
  temperature: 0.7,
};
