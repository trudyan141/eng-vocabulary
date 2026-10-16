# Data contract — additive Reading v1

Đọc cùng [data invariants](../../data-and-storage.md). Schema local đã triển khai; nghiệm thu theo ledger/evidence. Không log/export credentials, không dùng learner data thật làm test.

## D1 — Nguồn dữ liệu và migration

Code khảo sát đang dùng `vocabulary-app` **version2** (`src/services/storage.ts`), gồm legacy Words/settings/audio và Skills stores. Dòng “legacy version1” trong docs chung không phải lý do hạ version. Implementation tăng lên **version3**, thêm hai stores Reading và giữ mọi record cũ.

- Giữ database name, mọi store/index hiện có; không clear/delete/recreate store cũ. Trong upgrade chỉ tạo store/index còn thiếu. Kiểm tra fixture từ v1 và v2, gồm Words/cards/settings/Skills; blocked/versionchange có retry và không reset data.
- Store `readingLearning`, keyPath `id` (= storyId), index `by-updated:updatedAt`.
- Store `readingGeneration`, keyPath `id` (= canonical generation key), index `by-updated:updatedAt`. Lease/staging là vận hành, không tiến bộ.
- Story/history vẫn ở canonical localStorage `reading_stories`, `story_<id>`; đọc legacy `reading_history`, `reading_story_<id>`. Không di chuyển/xóa toàn bộ story trên mount hoặc thay DB bằng một database Reading khác.
- Record learning chỉ tạo khi người dùng mở/học bài hoặc lưu context; không background rewrite toàn bộ bài cũ.

## D2 — Logical schema

Các tên dưới đây là contract semantic. TypeScript/runtime validator mới đặt dưới `src/lib/reading/`; không ép tất cả optional fields này vào story cũ. Record có `schemaVersion:1`, timestamps epoch ms finite, IDs nonempty, bounded enums/strings, no NaN; `createdAt` của legacy story vẫn ISO string theo type hiện có.

```text
ReadingLearningV1
  id/storyId, schemaVersion=1, contentHash, revision, createdAt, updatedAt
  bookmark?: {blockId, offset, updatedAt}
  readMarks[]: {id, isRead:boolean, at}                  // explicit user actions
  questionSets[]: QuestionSetV1                         // immutable revisions
  sessions[]: ReadingSessionV1
  contexts[]: ReadingContextV1
  reviews[]: {id, contextId, reviewedAt}

ReadingSessionV1
  id, storyId, contentHash, studyMode, cefrLevel, questionSetId|null
  startedAt, updatedAt, endedAt|null, repeatExposure:boolean
  draftAnswers: map questionId -> {optionId|null, revision, updatedAt}
  answerEvents[]: {id, questionSetId, questionId, optionId, ordinal, at, helpUsed}
  helpEvents[]: {id, kind, blockId?, questionId?, at}
  questionFlags[]: {id, questionId, kind:'reported'|'skipped', at}
  selfRating?: {value:'easy'|'right'|'hard', at}
  activity[]: {id, start, end, kind:'read'|'listen'|'assistance'|'quiz'}
  summaryDraft?: {text, updatedAt}

ReadingContextV1
  id, kind:'word'|'phrase', normalizedText, selectedText, meaningVi
  storyId, contentHash, blockId, start, end, quote, sentence
  savedWordId?: string, createdAt, reviewDueLocalDate:'YYYY-MM-DD', savedTimeZone
```

QuestionSetV1/Question theo L4; ordinal đánh số bởi transaction, không dùng Date.now() làm event ID. Đáp án correct/score derive từ immutable set và optionId; có thể cache để UI nhưng phải recompute/validate khi import. Không tin cached score/highest score. Không persist DOM rect, audio blobs mới, API key, model credentials hoặc provider raw response. ReadingSpec có thể lưu prompt của chính bài trong browser/backup learning khi cần resume, không đưa nó vào docs/log/evidence/URL; chỉ lưu phần tối thiểu cho bài hiện tại, không toàn prompt history ngoài ý định học.

`ReadingPreferencesV1` thêm optional `reading` trong AppSettings: `schemaVersion:1`, `fontSize:18|20|22|24`, `lineHeight:1.6|1.8|2`, `lastSpec` gồm bộ chọn và topic (không extraInstructions), `highlightSavedTerms:boolean`. Merge với settings đang có qua updateSettings/getSettings, không ghi snapshot default khi settings còn loading. Export thuộc non-secret preferences; validate trước import. Không cần localStorage preference key song song.

## D3 — Tính toàn vẹn và ghi thành công

- Dùng IDB readwrite transaction, đọc record mới nhất bên trong transaction, merge mutation theo operation rồi increment revision; await `tx.done` trước saved state/celebration. Không ghi đè nguyên record từ React state stale.
- Bookmark/draft có expected revision hoặc field-level revision; stale update bị từ chối/reload, không xóa answer/context mới từ tab khác. Answers append theo UUID và first-answer uniqueness `(sessionId,questionSetId,questionId,ordinal=1)` transaction; retry cùng UUID idempotent.
- Session/version/contentHash phải khớp khi commit; response AI muộn chỉ bị bỏ, không rewrite story hoặc attempt.
- Khi chỉ đọc/thay bookmark, giữ nguyên legacy progress/read flag. Khi explicit mark read/unread, sidecar readMarks là authority cho UI mới; projection cũ update `isRead` và `progress` 100/0 để caller cũ đọc được. Audio không ghi projection nữa. Nếu legacy max-merge còn trả flag cũ, UI mới dùng explicit read mark đã commit, không giả trạng thái từ progress.
- Nếu sidecar đã commit mà projection localStorage lỗi: hiện “Đã lưu việc đọc; chưa đồng bộ lịch sử” và retry projection; không báo toàn bộ thất bại rồi append mark lần nữa. Nếu IDB commit lỗi: “Chưa lưu”, giữ thao tác tạm và retry cùng UUID.
- Hoạt động/marks đều append; không mất lịch sử làm lại hoặc tự truncate attempt để vượt quota. Nếu record quá lớn cho giới hạn import (mục D7), báo sớm trước ghi, hướng dẫn export/chia phiên; không xóa cũ âm thầm. Không dùng background prune để giải quyết quota.
- Snapshot contentHash mismatch khi mở: vẫn mở nguyên story nếu story hợp lệ, giữ record sidecar cũ để phục hồi/export, cảnh báo chưa thể áp dụng tiến độ/quiz; không lấy offsets cũ highlight nội dung mới. Không delete record lỗi khi parse fail.

## D4 — Cross-tab và staging

Generation lease/fence theo [A5](api-contract.md). Claim/heartbeat/finish là transaction; owner+epoch+leaseUntil phải còn đúng. `readingGeneration` chứa spec hash, non-secret model, state, owner, epoch, leaseUntil, updatedAt và optional validated staged story; không giữ key. Ready row có storyId/contentHash. Job đã xong được thay khi intent mới hợp lệ; không xóa staged material chưa lưu.

Store operational dùng discriminated union `kind:'material-job'|'question-job'|'session-lease'`, key prefix riêng. Session lease không có staged material; validator không ép nó thành generation job. Hash canonical phải serialize theo field order cố định (không phụ thuộc object insertion order), request/spec/state thực tế phải khớp loại job trước commit.

Story/history và IDB không cùng transaction. Trình tự generation: validate material → stage IDB → write story key → upsert history (giữ existing metadata/progress, không cắt mất history cũ bằng slice50) → verify localStorage readback → mark ready IDB. Retry save upsert cùng story ID, không duplicate và không gọi provider; nếu final mark ready lỗi thì readback/recover staged. Không báo “đã lưu” khi history/core chưa ghi xong.

Session học: một writer lease theo sessionId trong generation store (key prefix khác jobs, ví dụ `session:<id>`). Tab thứ hai mở cùng session ở read-only kèm “Tiếp quản”; takeover transaction tăng epoch, owner cũ mất quyền ghi nhưng có thể đọc. Heartbeat15s/lease60s. Nếu lease hết, không tự backfill thời gian; reacquire trước ghi. Session khác nhau vẫn ghi qua tx merge vào cùng story envelope; active intervals union chống tính hai lần.

Storage/BroadcastChannel event chỉ để refresh UI, không dùng làm mutex. Không giả có Web Locks trên mọi trình duyệt. Khi IndexedDB không dùng được, cho đọc bài có sẵn ở memory/read-only và cảnh báo; không gọi provider tạo bài mới mà biết chắc không stage được. Không ghi fallback localStorage learning song song.

## D5 — Từ, cụm và giao dịch

- Word mới: transaction gồm `words`, `flashcards`, `readingLearning` lưu dictionary-backed word, card qua factory hiện có và context. Existing word match normalized case-insensitive: reuse ID, chỉ thêm context; không reset createdAt/meaning/card/schedule.
- Legacy word có thể khác case/Unicode so với query index. Dedup phải kiểm normalized text trên dữ liệu cũ (fallback read trong transaction nếu index không tìm), không coi index lookup rỗng là chắc chắn word chưa có. Không rewrite toàn bộ words chỉ để bổ sung normalization.
- Không sửa `useWords.addWord` toàn app nếu không cần; thêm operation Reading riêng trả saved/exists/error rõ, refresh Words caller sau commit. Tôn trọng dictionary attribution/license/sourceUrls.
- Phrase: chỉ context Reading, không fake IPA/definition hoặc thêm card Words. Một normalized phrase có nhiều contexts; dedup context bằng storyId/contentHash/block/span/kind. Retrying save cùng key không tạo bản sao.
- Xóa Words từ UI hiện có có thể để context còn nguồn ngữ cảnh; savedWordId thiếu thì UI cho “Lưu lại từ”, không crash hoặc tự tạo card lại.
- Xóa bài đọc qua flow Reading: xác nhận nêu cả tiến độ/quiz/ngữ cảnh Reading; không xóa saved Words/cards đã tồn tại. Dùng delete tombstone trong readingLearning commit trước dọn canonical+legacy story/history; partial cleanup báo lỗi và retry. Load/export mới tôn trọng tombstone để bài không hồi sinh từ legacy. Tombstone tối thiểu `{id,schemaVersion:1,deletedAt,contentHash}` được backup. Không để từ khóa draft thiếu validator làm tombstone mất tác dụng.

## D6 — Backup và merge

Giữ outer backup version2 hiện tại, additive optional:

```text
reading: {
  history: ReadingHistoryItem[], stories: GeneratedStory[],
  learning?: {schemaVersion:1, records: ReadingLearningV1OrTombstone[]}
}
```

Version1/2 backups cũ không learning vẫn nhận như trước; không xóa sidecar local nếu field bị thiếu. Không export readingGeneration (lease/jobs/pending requests), cache lỗi hoặc credentials. Staged story chưa commit không tính là học đã lưu; recovery từ local staging có thông báo, không mặc định export nó như completed.

Preflight **toàn document và liên kết Reading với dữ liệu local** trước bất kỳ write nào, kể cả mergeSkills/settings/Words/Speaking. Validator sync kiểm structure; bước async preflight kiểm local collision/refs. Existing legacy story lỗi đã có vẫn được bảo tồn theo contract hiện tại; record learning mới chỉ attach nếu có effective valid story tương ứng và contentHash khớp (backup hoặc local). Nếu cùng story ID nhưng content khác và imported learning dựa nội dung đó: reject import trước write, báo conflict; không âm thầm gắn vào bài local. Backup cũ không learning gặp story ID collision tiếp tục giữ story local theo behavior cũ.

Merge deterministic/idempotent:

- Preserve local core story on matching ID; add missing histories; legacy progress max và read true giữ theo behavior cũ. Không dùng legacy % để tạo quiz scores.
- Envelope cùng story/hash: union immutable questionSets/sessions/answer/help/review events/context theo stable IDs. Same immutable ID khác payload → reject preflight, không last-write-wins đáp án/correctOption. Recompute scores; set references và option IDs phải tồn tại.
- Mutable local draft/bookmark/selfRating giữ local nếu có; imported chỉ fill missing hoặc đưa vào session ID chưa có. Không ghi draft import đè người đang học.
- Read marks giữ cả hai nguồn; effective read state của local có explicit mark giữ nguyên qua import; nếu local chưa có thì dùng imported mark mới nhất, stable tie-break ID. Import không tự undo việc đã đọc/chọn unread ở local. Bộ view cần resolver nhất quán thay vì tự lấy timestamp toàn bộ events.
- Tombstone local không bị backup cũ phục hồi; imported tombstone không tự xóa story local đang có (báo conflict cần xử lý rõ). Không biến import merge thành data reset.
- Word dedup/remap hiện có phải remap thêm `savedWordId` trong contexts; existing word merge contexts mà không reset flashcard. Review/time events union; không nhân số lần học/giờ học khi import cùng file hai lần.

Không có global transaction qua localStorage/IDB/mọi module. Sau preflight, nếu I/O failure giữa các section thì trả failure/partial với sections đã commit, không success toast; bản import có thể chạy lại idempotent. Sửa nhánh Reading đang swallow lỗi để không báo import thành công giả, đồng thời giữ logic Speaking mới. Không tuyên bố rollback toàn bộ nếu không làm được.

## D7 — Bounds, validation và retention

Giữ outer import limit50MB hiện tại. Validator mới bound story canonical text30000 chars, blocks200, questionSets≤100/story, questions≤5/set, options3–4, question stem/option≤500 chars, explanation/hint≤2000, evidence quotes≤1000/chunk và tối đa5 chunks/question. Session summaryDraft≤2000, selection≤300, sentence≤5000, context meaning≤2000. IDs≤200 ký tự; hash dạng SHA-256; timestamp finite không âm; activity start≤end và mỗi interval≤60s; normalize batch trước export.

Mỗi story envelope tối đa5MB JSON, tối đa1000 sessions và10000 contexts/events mỗi array. Đây là giới hạn vận hành chống dữ liệu hỏng/quá lớn, không cơ chế xóa; cảnh báo/trả lỗi trước vượt giới hạn và giữ record đã lưu. Import/export không dump raw invalid payload ra log. Các ref tới set/session/question/block/context phải được kiểm theo effective graph; thiếu optional field legacy không có nghĩa legacy record hỏng.

Acceptance dữ liệu nằm trong RDR-01/03/05/07/08/09 và [validation](validation.md). Database version upgrade phải cập nhật test version assertion hiện có, không xóa regression Skills để làm pass.

Dictionary word save không phụ thuộc optional gloss: khi thiếu nghĩa Việt, lưu Words/card atomically nhưng không tạo context review với nghĩa giả; UI báo rõ. Khi có gloss, Words/card/context cùng transaction.
