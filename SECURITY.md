# Security Documentation

## Content Security Policy (CSP)

This project uses a strict **Content Security Policy (CSP)** configured in `next.config.ts` to prevent XSS attacks and data exfiltration.

### How to Add New APIs

If you implement a new feature that calls an external API directly from the browser (Frontend), you **MUST** whitelist that API's domain in the CSP header.

1.  Open `next.config.ts`.
2.  Locate the `Content-Security-Policy` header.
3.  Find the `connect-src` directive.
4.  Add the new domain to the list.

**Example:**
If you add OpenAI integration:

```typescript
// BEFORE
connect-src 'self' https://api.elevenlabs.io ...;

// AFTER (Add https://api.openai.com)
connect-src 'self' https://api.elevenlabs.io https://api.openai.com ...;
```

### Managed Domains

Currently allowed domains:

- **TTS:** `https://api.elevenlabs.io`, `https://api.murf.ai`, `https://*.murf.ai`, `https://api.speechma.com`, `https://api.streamelements.com`
- **Analytics:** `https://www.google-analytics.com`, `https://stats.g.doubleclick.net`
- **Dictionary:** `https://api.dictionaryapi.dev`
- **Autocomplete:** `https://api.datamuse.com`
- **Translation:** `https://api.mymemory.translated.net` (Used for quick translation)
- **AI/LLM:** `https://generativelanguage.googleapis.com` (Used for Gemini Pronunciation)

---

## Data Export Security

The `exportData` function in `src/services/dataTransfer.ts` handles backing up user data.
To protect user credentials:

- All sensitive API keys (e.g., `geminiApiKey`, `elevenLabsApiKey`) are **AUTOMATICALLY REMOVED** before generating the JSON file.
- **DO NOT** remove the sanitization logic in `dataTransfer.ts` unless you have a secure alternative for handling encrypted backups.
