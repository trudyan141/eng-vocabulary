# Kết luận khảo sát hiện hành · 17/10/2026

Phạm vi: rà toàn cây source, route/API, điểm persistence và tài liệu feature liên quan đến identity/sync/progress; đọc sâu luồng hiện hành và callers. Không chạy ứng dụng/browser, không đọc profile người học hoặc `.env`, không gọi provider/auth, không tạo project ngoài. Đây là static audit, không chứng nhận chất lượng runtime hay tính đúng của các bằng chứng cũ.

Baseline: repo `eng-vocabulary`, bắt đầu trên `main` HEAD `4ce538d1f34dda6824469d647416ba9f57f3410f`, clean. Nhánh docs `codex/update-cloud-sync-plan`; không thay main hoặc code. Bản đề xuất16/10 và fingerprint cũ bị thay thế, không được tái dùng làm evidence hiện tại.

## Thay đổi thực chất so với bản16/10

| ID | Kết luận hiện hành từ code | Source chính |
|---|---|---|
| A01 | DB v3, Reading sidecars+generation stores; source code không còn v2 | `src/services/storage.ts`, `docs/data-and-storage.md` |
| A02 | Practice Reading mới có explicit completion, bookmark/drafts/quiz/help/context/review/activity; history không còn trim50 | `ReadingPractice.tsx`, `ReadingWorkspace.tsx`, `ReadingQuiz.tsx`, `ReadingCloze.tsx`, `ReadingSummary.tsx`, `ReadingReview.tsx`, `useReadingSession.ts`, `useReadingActivity.ts`, `readingLearningStorage.ts`, `readingStorage.ts`, `lib/reading/{types,schema,blocks,progress}.ts` |
| A03 | News vừa có popup nguồn/add/delete/reset và per-source Load more12cards/lượt, bound300listing links; bỏ browser listing cache, giữ server5phút; lọc profile image tại extractor/detail/client restore. Vẫn ArticleReader, không progress callback/sidecars, chỉ hai active-article cache keys; không có deep link article hiện tại | `src/app/reading/today-news/page.tsx`, `/api/news/route.ts`, `/api/news/article/route.ts`, `news-extraction.ts`, `news-images.ts`, `ArticleReader.tsx`; cloze state News khác ReadingWorkspace |
| A04 | Dictation YouTube/generated schema1 có drafts/bookmark/view/review/checks/immutable first/assistance/manual mark; chưa full textual attempt log, replay counter hay active time | `DictationWorkspace.tsx`, `DictationLesson.tsx`, `types/dictation.ts`, `lib/dictation/{schema,grading}.ts`, `dictationStorage.ts` |
| A05 | Speaking route wrapper đã gọi SpeakingWorkspace, schema2; auto-restore dùng readSpeaking không còn predicate thiếu custom_qa. Có currentQuestionId/draft/attempts/hints/replies/feedback/rubric | `SpeakingWorkspace.tsx`, `useSpeakingSession.ts`, `speakingStorage.ts`, `lib/speaking-learning.ts`, `lib/speaking-progress.ts` |
| A06 | Chấm cuối buổi/actual completion, Continue; schema feedback hỗ trợ rubric v1/v2/v3. Interface acoustic provider chưa chứng minh provider được nối vào chat; capture chỉ SpeechRecognition | `SpeakingWorkspace.tsx`, `SpeakingSummary.tsx`, `useSpeakingCapture.ts`, `speaking-audio-assessment.ts`, `/api/speaking-coach/route.ts` |
| A07 | Speaking canonical ghi dưới Web Lock bắt buộc + revision, failed/conflict surfaced; Dictation locks có fallback + revision, localStorage nhiều write không transaction | `speakingStorage.ts`, `dictationStorage.ts`, hooks/workspaces. Không dùng legacy saveSession swallow-error helper để mô tả đường chính mới |
| A08 | Flashcard reviews/weights vẫn state-only; word-writing drafts/results cũng vậy; grammar provider error vẫn return isCorrect:true + substring target | `useFlashcards.ts`, `/exercise/[wordId]/page.tsx`, `services/grammar.ts` |
| A09 | IDB Words có enrichment nghĩa Việt/IPA dictionary→Gemini và transaction delete word+card; không cần làm lại enrichment | `services/storage.ts`, `word-phonetics.ts`, `useWords.ts`, `WordResult.tsx`, `my-words/page.tsx`, `ReadingWorkspace.tsx` |
| A10 | Skills snapshot/progress vẫn chỉ Skills attempts/completion events; không đọc Reading/Dictation/Speaking. Skills data/docs status cũ không phản ánh store code | `learning/{types,repository,snapshot,progress}.ts`, `ExerciseRunner.tsx`, `/skills/progress/page.tsx` |
| A11 | Backup envelope v2 bao gồm Reading learning schema1, Dictation new data và Speaking2 validation; không cần bắt đầu từ backup chưa có feature mới | `dataTransfer.ts`, `lib/backup.ts`, `lib/learning/backup.ts`, `readingLearningStorage.ts`, `dictationStorage.ts` |
| A12 | Speaking importer chỉ thêm ID vắng, không merge updates cùng ID; khi thêm nó remove speaking tombstone. Cloud/import policy phải sửa để chống revival và giữ attempts. Đây là source finding, chưa fault-reproduced trong turn này | `dataTransfer.ts` phần Import Roleplay Sessions; `speakingStorage.ts` deletion key |
| A13 | Reading merge hiện ưu tiên draft/bookmark local; Dictation merge bảo vệ immutable first. Những merge backup một máy chưa đủ thành policy multi-device/CAS | `lib/reading/schema.ts`, `lib/dictation/schema.ts` |
| A14 | IPA/word score maps là last score/count, chưa full history; cache pronunciation và legacy Skills keys cần phân loại migration/cache, không upload tất cả localStorage | `useIPAScores.ts`, `wordPronunciation.ts`, `pronunciation.ts`, `skillAssessment.ts`, `learning/repository.ts` |
| A15 | Có ba archive routes và shared history/Popup/Switch; filters/page trong URL. Settings không có account controls, package/source chưa có Supabase/Auth backend/callback | page wrappers, `PracticeHistory*`, `SpeakingHistory.tsx`, `settings/page.tsx`, package/config; toàn-source auth/storage search |
| A16 | SW cache static+offline fallback, API bypass cache; audio/cache/transient jobs không mặc định là sync/offline learning. Private authenticated endpoints cần no-store sau triển khai | `public/sw.js`, `InstallPWA.tsx`, `services/tts/*`, `dictationGeneration.ts`, `readingGeneration.ts`, `learning/generation.ts` |

Đường dẫn component/service rút gọn trong bảng tương ứng `src/components/{reading,roleplay,listening/dictation}`, `src/services`, `src/hooks`, `src/lib`; danh sách chính xác và hashes ở [audit-inputs.json](audit-inputs.json). Hàm/field quan trọng có source-anchor hiện hành trong manifest để truy lại.

## Mức bao phủ và tài liệu

- Inventory toàn bộ file `src`, `public/sw.js`, package/lock/Next config và active Markdown docs (không nạp lịch sử/archive như hướng dẫn thực thi). Liệt kê toàn bộ29page entrypoints và18API handlers trong manifest. Quét source tìm localStorage/sessionStorage/IDB/put/setItem/auth dependencies và đi theo caller hiện hành.
- Đọc sâu source/schema/repository/hooks/workspaces kể trên; đối chiếu contract Reading mới, Dictation generated, Speaking hiện hành, Skills/progress, backup, settings, design/workflow/validation. Các routes landing/navigation/API generation/TTS không sở hữu canonical learning mới được phân loại trong inventory, không bịa rằng mọi dòng code đều được review chất lượng.
- Test files được đối chiếu như nguồn regression cần giữ: Reading learning/storage/backup/E2E persistence, Dictation schema/storage/backup/generated, Speaking learning/progress/history/stream/audio-finish, Skills storage/backup/progress. Không chạy chúng trong docs-only revision và không thừa kế trạng thái pass từ checkpoint cũ.
- Sửa các docs điểm vào sai trực tiếp: architecture (đếm API/storage), README và speaking (upgrade đã có source), Skills data status. Thêm link từ storage/progress/settings tới target cloud để không lẫn implemented/target. Checkpoint dài cũ/tài liệu superseded được giữ nguyên như lịch sử, không append log mới.

## Quyết định kiến trúc bổ sung

Canonical+outbox phải nằm cùng IDB transaction; Speaking/Dictation/material localStorage phải migrate có manifest trước. Chọn scoped canonical adapter thay vì chỉ gắn userId rồi đọc unscoped getAll. Không nhân đôi event khi import Reading/Skills. Feedback tới muộn cập nhật bằng revision của đúng attempt; immutable chỉ input/first evidence. First-answer conflict giữ hai nhánh; read mark false có nghĩa thật; aggregate Dictation không được sum/max mù quáng. Kế hoạch chi tiết là [plan](plan.md), không có migration/SQL/code trong lần này.

News follow-up hiện hành: [plan3.3](plan.md#33-news-sau-nâng-cấp-nguồn-pagination-và-ảnh--rà-lại1710) bổ sung source URL identity/reset tombstones, source backup (hiện chưa export), local-only offsets/cache, material/provenance guard, proposed article deep link và parser/clean-image version trước hash/spans. `sourceId:'custom'` trong cards không định danh nguồn; `custom-${Date.now()}` chỉ local ID. Hai active cache keys có thể không cùng version/article nên không tự migrate thành record học đáng tin. Chỉ nhận định từ source, chưa runtime-reproduce race/cache trong lần này. Giữ pagination/popup/ảnh/hover của task News, không sửa app hoặc claim đã sync.

## Nguồn manual chính thức, xác minh17/10/2026

- [Supabase Google OAuth](https://supabase.com/docs/guides/auth/social-login/auth-google): provider settings, callback của Supabase, Google basic scopes.
- [Google consent](https://developers.google.com/workspace/guides/configure-oauth-consent), [Google Web OAuth](https://developers.google.com/identity/protocols/oauth2/web-server), [brand verification](https://developers.google.com/identity/protocols/oauth2/production-readiness/brand-verification): Branding/Audience/Data Access/Clients, redirect match và production review.
- [Supabase Redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls): Site URL/allowlist/redirectTo khác callback Google.
- [API keys](https://supabase.com/docs/guides/getting-started/api-keys): Connect, Settings→API Keys, publishable khác secret; không dùng service-role ở client.
- [Next.js quickstart](https://supabase.com/docs/guides/getting-started/quickstarts/nextjs), [SSR](https://supabase.com/docs/guides/auth/server-side/creating-a-client): cookie/session refresh/verify và public URL/key.
- [Tables](https://supabase.com/docs/guides/database/tables), [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security), [migrations](https://supabase.com/docs/guides/local-development/database-migrations): editor/schema/policies; SQL admin view không chứng minh RLS user.

Chỉ đọc docs công khai, không vào console của người dùng. Tên project/env/port/schema trong plan là proposal/placeholders; chưa xác nhận domain/cloud resource đang có. Các tính năng cloud và mục Settings/login trong plan đều chưa tồn tại. Không lấy screenshot/console docs làm bằng chứng live auth của app.
