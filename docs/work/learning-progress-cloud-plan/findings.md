# Evidence và giới hạn khảo sát

Ngày 16/10/2026 (Asia/Ho_Chi_Minh). Đây là static source audit và planning, không phải chứng nhận runtime cho auth/sync/progress.

## Nguồn code đã đối chiếu

- `src/app/skills/progress/page.tsx`, `src/lib/learning/snapshot.ts`, `progress.ts`, `types.ts`, `repository.ts`, `active-time.ts`, `src/components/skills/ExerciseRunner.tsx`: progress giới hạn Skills, completion-only events, checkpoints/atomic save và active interval union hiện có.
- `src/services/storage.ts`: `vocabulary-app`, DB_VERSION=2 và các Skills stores; khác mô tả legacy v1/target trong docs.
- `src/app/reading/today-news/page.tsx`: custom sources/cache/open article; ArticleReader không được truyền onProgressUpdate.
- `src/app/reading/practice-reading/page.tsx`, `src/services/readingStorage.ts`, `src/types/reading.ts`, `src/components/reading/ArticleReader.tsx`: story/history, TTS paragraph percentage, read toggle, chưa input checkpoint; cloze/answers chỉ state; history trim 50 khi lưu.
- `src/app/listening/daily-dictation/page.tsx`, `src/types/dictation.ts`: completed segment IDs, reset cursor/draft khi load, failed answers không persist, manual toggle chỉ history.
- `src/components/roleplay/utils.ts`, `src/types/roleplay.ts`, `src/app/speaking/roleplay/page.tsx`, `src/components/roleplay/ChatInput.tsx`: 3 modes cùng session storage; custom restore predicate thiếu; draft ở page state và save errors bị swallow.
- `src/hooks/useFlashcards.ts`, `src/hooks/useWords.ts`, `src/app/vocabulary/flashcards/page.tsx`, `src/services/storage.ts`: persisted word/initial card records khác với hook review ratings/weights chỉ state.
- `src/app/page.tsx`, `src/app/vocabulary/my-words/page.tsx`, `src/app/exercise/[wordId]/page.tsx`, `src/services/grammar.ts`: save words hiện có, sentence/paragraph state chưa persist, grammar failure coi correct và substring target detection.
- `src/hooks/useIPAScores.ts`, `src/services/wordPronunciation.ts`, `src/components/speaking/IPAPracticeModal.tsx`, `src/app/speaking/ipa-pronounciation/[category]/[sound]/page.tsx`: last-score maps/count khác full attempt history. Không suy ra mọi pronunciation UI có persisted callback chỉ vì service tồn tại.
- `src/services/dataTransfer.ts`, `src/lib/backup.ts`, `src/lib/learning/backup.ts`, `public/sw.js`, `package.json`, auth/config name search: backup v2 + secret filtering + Skills recordings; SW static-only; chưa có auth SDK/backend trong files khảo sát.
- Hợp đồng feature/progress/Skills/data, README/architecture/design/VALIDATION; checkpoint rebuild xác nhận task mới độc lập. Đọc checkpoint/plan Speaking có sẵn để tránh duplicate work.

## Tham khảo chính thức, kiểm tra ngày 16/10/2026

- [Supabase Google](https://supabase.com/docs/guides/auth/social-login/auth-google): Google OAuth setup, basic scopes, PKCE callback. Lập kế hoạch không thực hiện setup.
- [Supabase SSR](https://supabase.com/docs/guides/auth/server-side/nextjs): cookie/session integration cho Next.js; chi tiết SDK phải kiểm tra lại khi implement.
- [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security): nền authorization theo người dùng, không tự giải quyết conflict/offline.
- [Firestore offline](https://firebase.google.com/docs/firestore/manage-data/enable-offline): offline support và last-write-wins với cùng document. Chọn Supabase là đánh giá phù hợp repo, không kết quả benchmark.

## Trạng thái validation

Đầu vào source/docs/package/lock và các ảnh hưởng tests được fingerprint trong [audit-inputs.json](audit-inputs.json). Evidence chỉ dùng lại khi hash còn khớp; repo có dirty work của các nhiệm vụ khác nên HEAD riêng lẻ không đủ.

Không đọc `.env`, browser storage hay nội dung thật của người học; không provider call, package install, auth setup hoặc DB reset. Chưa kiểm thử runtime các nhận định source, chất lượng microphone, offline trên điện thoại hay Google thật. Không ước lượng cloud pricing khi chưa có workload.

Shell mặc định lúc khảo sát là Node23.11.0/npm10.9.2. Node24 tìm thấy tại bundled runtime; lần kiểm tra npm nằm cùng thư mục Node thất bại vì không có file npm ở đó. Dùng PATH với Node24 và npm hiện có cho kiểm tra docs, ghi kết quả thực tế ở checkpoint. Không sửa lock/toolchain.
