# CoachMyEnglish

A local-first English learning workspace: look up words, keep a personal vocabulary, read and listen at your level, practice dictation, and build speaking confidence.

Built with **Next.js 16, React 19, TypeScript and Tailwind CSS 4**. Learning data stays in the browser. AI generation and online voices depend on the configured provider; basic dictionary and browser voices can be used without a Gemini key.

## Run locally

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Use Node 24 LTS (`.nvmrc`). For a production preview, run `npm run build` and `npm start`.

## Find your way

- **Home:** dictionary, pronunciation, Vietnamese meanings and saved words.
- **Vocabulary:** your collection, flashcards and writing practice.
- **Practice:** news, generated reading and YouTube dictation.
- **Speaking:** roleplay, opinions, custom Q&A and IPA practice.
- **Settings:** appearance, audio, integrations, backups and installation.

Choose Light, Dark or System appearance in Settings. Existing learning data and deep links are preserved. Backups exclude API keys; keys must be configured separately on another device.

## Development

[Documentation index](docs/README.md) · [Setup and checks](docs/development.md) · [Storage contracts](docs/data-and-storage.md) · [Performance evidence](docs/performance/results.md)

AI agents start at [AGENTS.md](AGENTS.md). Multi-step work uses task-specific checkpoints in `docs/work/`; skills load only when relevant. See [skill provenance and compatibility](docs/agents.md).

This rebuild is local-only on `codex/local-app-rebuild`. No production deployment or push is part of it.
