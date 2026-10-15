# Route inventory và phạm vi redesign

Toàn bộ 26 page routes và 12 API routes ở snapshot audit. Đây là scope/contract, không phải tracker trạng thái. Mỗi route giữ URL hoặc có redirect rõ ràng.

| Route hiện tại | Source | Contract cần giữ / bổ sung |
|---|---|---|
| `/exercise/[wordId]` | [src/app/exercise/[wordId]/page.tsx](../../../src/app/exercise/[wordId]/page.tsx) | Saved words, ôn tập, lịch sử/đánh giá; không đổi semantics ôn vì CSS |
| `/listening/daily-dictation` | [src/app/listening/daily-dictation/page.tsx](../../../src/app/listening/daily-dictation/page.tsx) | Video/transcript, check dictation, segment progress/history, provider lỗi rõ |
| `/listening` | [src/app/listening/page.tsx](../../../src/app/listening/page.tsx) | Video/transcript, check dictation, segment progress/history, provider lỗi rõ |
| `/news` | [src/app/news/page.tsx](../../../src/app/news/page.tsx) | News / bài đọc AI / reader; lookup/translate/audio/cloze/history |
| `/` | [src/app/page.tsx](../../../src/app/page.tsx) | Dictionary: query, suggest, lỗi/timeout, save và dùng từ trong bài luyện |
| `/practice` | [src/app/practice/page.tsx](../../../src/app/practice/page.tsx) | Hub tìm được mọi tính năng cũ; không dead end trên mobile |
| `/reading` | [src/app/reading/page.tsx](../../../src/app/reading/page.tsx) | News / bài đọc AI / reader; lookup/translate/audio/cloze/history |
| `/reading/practice-reading` | [src/app/reading/practice-reading/page.tsx](../../../src/app/reading/practice-reading/page.tsx) | News / bài đọc AI / reader; lookup/translate/audio/cloze/history |
| `/reading/today-news` | [src/app/reading/today-news/page.tsx](../../../src/app/reading/today-news/page.tsx) | News / bài đọc AI / reader; lookup/translate/audio/cloze/history |
| `/settings` | [src/app/settings/page.tsx](../../../src/app/settings/page.tsx) | Light/dark/system + palette, audio, key, backup, cache và PWA |
| `/skills/assessment/listening` | [src/app/skills/assessment/listening/page.tsx](../../../src/app/skills/assessment/listening/page.tsx) | Assessment / roadmap / runner / progress phải nối cùng dữ liệu thật, resume và error states |
| `/skills/assessment` | [src/app/skills/assessment/page.tsx](../../../src/app/skills/assessment/page.tsx) | Assessment / roadmap / runner / progress phải nối cùng dữ liệu thật, resume và error states |
| `/skills/assessment/results` | [src/app/skills/assessment/results/page.tsx](../../../src/app/skills/assessment/results/page.tsx) | Assessment / roadmap / runner / progress phải nối cùng dữ liệu thật, resume và error states |
| `/skills/assessment/speaking` | [src/app/skills/assessment/speaking/page.tsx](../../../src/app/skills/assessment/speaking/page.tsx) | Assessment / roadmap / runner / progress phải nối cùng dữ liệu thật, resume và error states |
| `/skills` | [src/app/skills/page.tsx](../../../src/app/skills/page.tsx) | Assessment / roadmap / runner / progress phải nối cùng dữ liệu thật, resume và error states |
| `/skills/progress` | [src/app/skills/progress/page.tsx](../../../src/app/skills/progress/page.tsx) | Assessment / roadmap / runner / progress phải nối cùng dữ liệu thật, resume và error states |
| `/skills/roadmap` | [src/app/skills/roadmap/page.tsx](../../../src/app/skills/roadmap/page.tsx) | Assessment / roadmap / runner / progress phải nối cùng dữ liệu thật, resume và error states |
| `/skills/training` | [src/app/skills/training/page.tsx](../../../src/app/skills/training/page.tsx) | Assessment / roadmap / runner / progress phải nối cùng dữ liệu thật, resume và error states |
| `/speaking/ipa-pronounciation/[category]/[sound]` | [src/app/speaking/ipa-pronounciation/[category]/[sound]/page.tsx](../../../src/app/speaking/ipa-pronounciation/[category]/[sound]/page.tsx) | Roleplay, opinions, custom Q&A hoặc IPA; micro/keyboard/audio/history không mất |
| `/speaking/ipa-pronounciation/[category]` | [src/app/speaking/ipa-pronounciation/[category]/page.tsx](../../../src/app/speaking/ipa-pronounciation/[category]/page.tsx) | Roleplay, opinions, custom Q&A hoặc IPA; micro/keyboard/audio/history không mất |
| `/speaking/ipa-pronounciation` | [src/app/speaking/ipa-pronounciation/page.tsx](../../../src/app/speaking/ipa-pronounciation/page.tsx) | Roleplay, opinions, custom Q&A hoặc IPA; micro/keyboard/audio/history không mất |
| `/speaking` | [src/app/speaking/page.tsx](../../../src/app/speaking/page.tsx) | Roleplay, opinions, custom Q&A hoặc IPA; micro/keyboard/audio/history không mất |
| `/speaking/roleplay` | [src/app/speaking/roleplay/page.tsx](../../../src/app/speaking/roleplay/page.tsx) | Roleplay, opinions, custom Q&A hoặc IPA; micro/keyboard/audio/history không mất |
| `/vocabulary/flashcards` | [src/app/vocabulary/flashcards/page.tsx](../../../src/app/vocabulary/flashcards/page.tsx) | Saved words, ôn tập, lịch sử/đánh giá; không đổi semantics ôn vì CSS |
| `/vocabulary/my-words` | [src/app/vocabulary/my-words/page.tsx](../../../src/app/vocabulary/my-words/page.tsx) | Saved words, ôn tập, lịch sử/đánh giá; không đổi semantics ôn vì CSS |
| `/vocabulary` | [src/app/vocabulary/page.tsx](../../../src/app/vocabulary/page.tsx) | Saved words, ôn tập, lịch sử/đánh giá; không đổi semantics ôn vì CSS |

## API boundaries

| Endpoint | Source |
|---|---|
| `/api/dictionary` | [src/app/api/dictionary/route.ts](../../../src/app/api/dictionary/route.ts) |
| `/api/news/article` | [src/app/api/news/article/route.ts](../../../src/app/api/news/article/route.ts) |
| `/api/news/meta` | [src/app/api/news/meta/route.ts](../../../src/app/api/news/meta/route.ts) |
| `/api/news` | [src/app/api/news/route.ts](../../../src/app/api/news/route.ts) |
| `/api/reading/generate` | [src/app/api/reading/generate/route.ts](../../../src/app/api/reading/generate/route.ts) |
| `/api/roleplay` | [src/app/api/roleplay/route.ts](../../../src/app/api/roleplay/route.ts) |
| `/api/skills/assess` | [src/app/api/skills/assess/route.ts](../../../src/app/api/skills/assess/route.ts) |
| `/api/skills/exercise` | [src/app/api/skills/exercise/route.ts](../../../src/app/api/skills/exercise/route.ts) |
| `/api/skills/roadmap` | [src/app/api/skills/roadmap/route.ts](../../../src/app/api/skills/roadmap/route.ts) |
| `/api/translate` | [src/app/api/translate/route.ts](../../../src/app/api/translate/route.ts) |
| `/api/tts/edge` | [src/app/api/tts/edge/route.ts](../../../src/app/api/tts/edge/route.ts) |
| `/api/youtube/transcript` | [src/app/api/youtube/transcript/route.ts](../../../src/app/api/youtube/transcript/route.ts) |

## Luồng dữ liệu chung

`SettingsProvider → provider client → validated response → feature storage → UI state` phải thống nhất ở tính năng cũ/mới. `vocabulary-app` IndexedDB v1 + localStorage histories phải có migration/backup trước khi thêm stores. Lưu checkpoint trước khi báo hoàn thành hoặc điều hướng.

Inventory đầy đủ 145 files với hashes/imports/exports: [source-inventory.json](evidence/source-inventory.json). Các file dữ liệu IPA/từ vựng được inventory; nội dung ngôn ngữ cần review chuyên môn riêng.
