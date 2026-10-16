# Source map — chỉ đọc phần task cần

Mốc khảo sát: branch `feat/speaking-learning-upgrade`, HEAD `6900499c497f5a53ad85138feacafe1a4e6c3dce`, dirty checkout. Code hiện tại quyết định baseline, snapshot không phải lệnh checkout.

Current UI source update 16/10/2026: clean baseline `main` @ `8b87ff86bf22d9ed55b200f8d275ba17dabc28bc`, UI parity on `feat/reading-dictation-ui`. Reading/Dictation now compose `src/components/practice/PracticeWorkspace.tsx`, `PracticeHistory.tsx` and `HistoryControls.tsx`; SpeakingHistory reuses HistoryControls. CSS owners: `practice-workspace.css` / `history-controls.css` in that directory. Read [current UI checkpoint](../reading-dictation-ui/progress.md) instead of assuming the old dirty Speaking baseline or inline Reading sidebar. RDR learning modules are integrated locally; see ledger for acceptance.

## File hiện có

| Phần | Điểm vào / caller |
|---|---|
| Chọn/tạo bài, lịch sử, toggle read | `src/app/reading/practice-reading/page.tsx` |
| Reader thực sự đang render | `src/components/reading/ArticleReader.tsx` (paragraph inline; `article/ArticleParagraph.tsx` hiện chưa dùng) |
| Công cụ / từng từ / tra cứu | `src/components/reading/article/ReaderControls.tsx`, `WordItem.tsx`, `WordTooltip.tsx`, `VocabularyList.tsx` |
| Reader news caller | `src/app/reading/today-news/page.tsx`; routes dưới `src/app/reading/` và `src/app/news/` |
| Story type / speed estimate | `src/types/reading.ts` |
| Validate generation | `src/lib/reading-response.ts`, `src/app/api/reading/generate/route.ts` |
| Story/history localStorage | `src/services/readingStorage.ts` |
| IndexedDB hiện tại | `src/services/storage.ts`: database `vocabulary-app`, **DB_VERSION=3**, additive Reading stores; Skills stores từ `src/lib/learning/types.ts` |
| Export/import + validation | `src/services/dataTransfer.ts`, `src/lib/backup.ts`, `src/components/settings/DataManagement.tsx` |
| SavedWord / thêm word và card | `src/types/index.ts`, `src/hooks/useWords.ts`, `src/lib/spaced-repetition.ts` |
| Dịch | `src/hooks/useParagraphTranslation.ts`, `src/app/api/translate/route.ts`, `src/lib/translation-response.ts`, `src/services/translation.ts` |
| Provider hiện có | `src/lib/learning/provider.server.ts`, `errors.ts`; model/key từ Settings. Không nhập nguyên cơ chế Skills generation vì nó gắn Exercise/profile revision |
| Audio | `src/services/tts/index.ts` và các provider/chunks dưới `src/services/tts/`, ReaderControls, hooks/settings liên quan |
| Companion | `src/components/manga/FloatingPami.tsx`, `ChibiMascot.tsx`, `KawaiiSound.ts`, `floating-pami.css` |
| Pattern tham khảo thời gian/leases | `src/lib/learning/active-time.ts`, `generation.ts`, `repository.ts`; không ghi Reading vào Skills stores |
| Test có sẵn | `tests/reading-response.test.ts`, `reading-translation.test.ts`, `data-contracts.test.ts`, `learning-storage.test.ts`; E2E reading-crash, reading-word-meaning, reading-study-speed, reading-dictionary-recovery, backup |
| Công cụ kiểm tra | `package.json`, `playwright.config.ts`, [VALIDATION](../../ai/VALIDATION.md), [development](../../development.md) |

## Modules learning hiện có

Tên có thể tinh chỉnh trong RDR-00 nếu có lý do; cập nhật packet/sourcePaths cùng lần, không tạo hai implementation cạnh nhau.

- `src/lib/reading/`: types/schema, blocks, spec, progress (grade/recommendations/cloze), curated, tips, question-evidence (server-owned exact quote anchors). Dùng pure functions cho canonicalization/chấm/merge; giữ parser `reading-response.ts` hiện tại tương thích.
- `src/services/readingLearningStorage.ts`: IndexedDB repository/transaction/lease, gọi cùng `getDB()`; không tạo database khác.
- `src/hooks/useReadingSession.ts`, `useReadingActivity.ts`, `src/services/readingGeneration.ts`: state machine, ownership, save/cancel/resume.
- `src/components/reading/`: ReadingSetup, ReadingWorkspace, ReadingAssistance, ReadingQuiz, ReadingSummary, ReadingReview, ReadingCloze; shared `ui/Popup.tsx`.
- `src/app/api/reading/questions/route.ts`, `src/app/api/reading/assist/route.ts`: endpoints mới theo [API](api-contract.md).
- Tests learning `tests/reading-learning.test.ts`, `reading-storage.test.ts`, `reading-generation.test.ts`, `reading-api.test.ts`, `reading-backup.test.ts`; E2E `tests/e2e/reading-learning.spec.ts`.

## Giao thoa dirty work phải bảo toàn

Speaking đang sửa provider, backup validator, dataTransfer, Navigation và FloatingPami. Reading có thể cần chỉnh thêm storage/types/backup/Pami; đọc diff của các file chung trước mỗi lần sửa, chỉ thêm nhánh Reading. Không phục hồi file về HEAD, không xóa import/test Speaking mới. Nếu code đổi trong lúc làm, rebase thay đổi local bằng đọc diff, không reset hoặc overwrite.
