# Lưu mọi hoạt động học và tiếp tục trên nhiều thiết bị

Đề xuất ngày 16/10/2026 · Trạng thái: kế hoạch để xem xét, chưa triển khai.

Nên làm cả ba phần: **lưu đầy đủ hoạt động học → đăng nhập và đồng bộ → phản hồi tiến bộ có bằng chứng**. Thêm nút Google riêng lẻ chưa giải quyết việc nhiều hoạt động hiện không tạo bản ghi học tập.

## 1. Kết quả kiểm tra hiện tại

Đây là khảo sát code đang có trên branch `fix/roleplay-client-crash`, HEAD `c8877fde01f7bfe32e03445a18bacb55d34b3d4f`, bao gồm thay đổi chưa commit đã tồn tại. Chưa chạy từng luồng bằng trình duyệt trong đợt khảo sát này; các lỗi dưới đây là nhận định từ đường đi dữ liệu trong code.

Màn hình trong ảnh là `/skills/progress`. Nó đọc `skillAttempts`, `skillActivity`, assessment/profile của Skills. Các hoạt động ngoài Skills chưa đi vào bộ tổng hợp này. Vì vậy một người có thể đọc nhiều bài và nói nhiều lượt mà bảng tiến bộ vẫn rất ít.

| Phần học | Hiện đã lưu gì | Cần sửa/thêm |
|---|---|---|
| Dictionary / My words | Từ, nghĩa, IPA, nguồn/license khi có, ngày tạo/sửa trong IndexedDB | Nhật ký tra từ thành công và nguồn gặp từ; phân biệt đã tra, đã lưu, đã ôn, đã dùng đúng. Không xem lưu từ là đã thuộc. |
| Flashcards | Có store flashcards và helper scheduling; **hook đang dùng chỉ giữ trọng số và số lượt ôn trong React state** | Lưu từng lượt Again/Hard/Good/Easy, thời điểm, trọng số, phiên và thẻ hiện tại; tải lại không mất lượt ôn. Giữ thuật toán weighted random hiện hành. |
| Đặt câu / viết đoạn với từ | Chỉ giữ 5 câu, đoạn văn và kết quả kiểm tra trong state của `/exercise/[wordId]` | Autosave bản nháp, từng lần kiểm tra/sửa, feedback, liên kết từ; học tiếp đúng câu. |
| News | Nguồn tin tùy chỉnh, cache danh sách và bài đang mở trong localStorage | Lịch sử từng bài, vị trí đọc thầm, phần đã nghe, từ đã tra/lưu, bài tập và bản nháp. Cache bài đang mở không phải lịch sử học. |
| Reading tự tạo: story và conversation | Nội dung + history, `% progress`, `isRead`; danh sách history cắt ở 50 khi lưu bài | Khôi phục đúng đoạn/vị trí; lưu quá trình đọc thầm/nghe riêng, bài tập, lượt thử. Không cắt mất lịch sử học theo giới hạn hiển thị. |
| Cloze trong ArticleReader, dùng chung cho news/reading | Chỗ trống ngẫu nhiên, đáp án và kết quả chỉ ở state | Cố định phiên bản bài tập/seed/chỗ trống, lưu đáp án nháp và từng lượt chấm; mở lại vẫn cùng đề. |
| Daily dictation | Video, transcript, danh sách đoạn đúng, phần trăm và history | Lưu đoạn hiện tại, bản nháp, mọi lần thử sai/đúng, hỗ trợ/xem đáp án, số lượt nghe; mở lại hiện đang về đoạn 0. Nút đánh dấu xong chỉ đổi history nên cần thống nhất với session. |
| Roleplay | Session, messages, assessments, objectives, finalScore và history trong localStorage | Lưu input chưa gửi, từng lượt thử/sửa, trạng thái phiên, thời gian chủ động; đưa vào tiến bộ chung. |
| Opinions | Dùng chung cơ chế lưu Roleplay, có đề bài, responses và assessments | Lưu tiến trình lập ý/lý do/ví dụ, các phiên bản sửa câu trả lời; so sánh bằng rubric nhất quán. |
| Your questions / Custom Q&A | Có danh sách câu, index, messages và assessments; có thể mở từ history | Điều kiện tự khôi phục lúc mount chỉ kiểm tra scenario/opinion nên thiếu custom Q&A; cần lưu draft theo câu, retry và trạng thái hoàn tất rõ ràng. |
| IPA và luyện phát âm từ | IPA map giữ điểm gần nhất theo âm/ví dụ; word score helper giữ điểm gần nhất và tổng attempts | Lưu chuỗi từng lần luyện, mẫu/từ, transcript nếu có, nguồn đo và giới hạn. Chỉ thống kê lượt thật sự có callback ghi thành công; helper tồn tại chưa chứng minh mọi UI đều dùng. |
| Skills assessment / roadmap / 9 loại runner | IDB v2: assessment drafts/history, profiles, revisions, specs/content, checkpoints, attempts, completion events; đã có commit transaction và chống replay | Tái sử dụng nền này; thêm owner/sync, đưa hoạt động dang dở và assessment vào timeline/thời gian chung; giữ assessment và roadmap lịch sử. Không làm lại 9 runner. |
| Backup / settings / PWA | Backup v2 có Skills + từ + reading/speaking/dictation + score maps; bỏ credentials. Service worker chỉ cache static assets và offline page | Backup mới phải phủ dữ liệu bổ sung; đồng bộ preferences theo allowlist. PWA hiện chưa bảo đảm mở mọi bài offline, cần ghi riêng mức hỗ trợ. |

Các lỗ hổng đáng sửa sớm:

1. Progress reading tính từ `currentParagraph` của TTS. Đọc thầm không làm tăng chỉ số; nhảy tới đoạn cuối có thể ra 100%; phát lại từ đầu có thể ghi đè phần trăm thấp hơn. Reader chưa nhận checkpoint để resume.
2. `checkGrammar()` trả `isCorrect: true` khi provider lỗi và nhận diện target word bằng substring. Không dùng kết quả này để trao thành tích “dùng từ đúng”; lỗi phải là “chưa chấm”.
3. Roleplay/IPA có đường lưu bắt lỗi rồi chỉ ghi console; UI không nhận được xác nhận commit. Cần trả kết quả lưu và giữ draft khi lỗi.
4. `Activity` của Skills chỉ có loại `completion`; phút của bài đang làm chưa được tổng hợp cho đến lúc kết thúc. Cần lưu thời gian chủ động độc lập với hoàn thành.
5. Chưa có SDK/backend Google Auth hoặc cloud database trong source/package đã khảo sát. Browser data hiện dùng chung theo origin, chưa phân tách người dùng.
6. Docs storage/Skills vẫn có đoạn mô tả v1 hoặc “chưa triển khai”, trong khi `storage.ts` là `DB_VERSION = 2`. Phải chỉnh hợp đồng khi triển khai migration; không chọn version mới dựa riêng vào docs cũ.

Chi tiết nguồn và fingerprint: [findings](findings.md), [audit-inputs.json](audit-inputs.json).

## 2. Người học sẽ thấy gì

- Học khách vẫn được lưu trên máy. Google là cách bật đồng bộ, không chặn việc bắt đầu học.
- Khi đăng nhập lần đầu, hiện số phiên/từ trên máy và chọn **Gộp dữ liệu máy này vào tài khoản** hoặc **Giữ riêng dữ liệu khách**. Không âm thầm gắn dữ liệu của người dùng máy trước vào tài khoản mới.
- Điện thoại và máy tính cùng có mục **Học tiếp**: bài đọc đúng đoạn, dictation đúng câu với draft, hội thoại đúng lượt, Q&A đúng câu, bài viết đang dở, Skills đúng checkpoint.
- Thấy rõ “Đã lưu trên máy”, “Đang đồng bộ”, “Đã đồng bộ lúc …”, “Đang offline — còn … thay đổi chờ gửi”, “Lưu thất bại — thử lại”. Chỉ báo đồng bộ sau xác nhận server.
- Tiến bộ tổng hợp mọi phần; lọc theo ngày/tuần/tháng, kỹ năng và hoạt động. Mỗi con số có thể mở ra xem buổi học liên quan.
- Sign out giữ dữ liệu tài khoản trong vùng riêng của tài khoản đó; giao diện khách/tài khoản khác không đọc được. Cho phép xóa bản sao trên thiết bị bằng thao tác riêng có cảnh báo phần chưa đồng bộ.

Giữ Chibi/Pami, Sunshine/Sakura/Mint/Night và URL hiện tại. Không đổi tên route IPA đang viết `pronounciation`. Đăng nhập thành công quay lại đúng URL học đang mở, gồm query phục vụ bài học.

## 3. Google và nơi lưu dữ liệu

**Đề xuất: Supabase Auth + Google OAuth + PostgreSQL, đồng thời giữ IndexedDB làm nơi lưu khi học trên thiết bị.** Đây là lựa chọn kỹ thuật đề xuất cho cấu trúc dữ liệu có nhiều quan hệ và lịch sử phiên của repo này, chưa phải kết quả benchmark.

Supabase có [Google sign-in](https://supabase.com/docs/guides/auth/social-login/auth-google), hướng dẫn [SSR cho Next.js](https://supabase.com/docs/guides/auth/server-side/nextjs) và [Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security). Google xác định danh tính; PostgreSQL lưu tiến trình, không lưu trong Google Drive. Dùng ID người dùng nội bộ ổn định, không dùng email làm khóa dữ liệu.

Firebase Auth + Firestore cũng khả thi, nhất là SDK offline. Tuy nhiên [Firestore ghi nhận last-write-wins cho nhiều thay đổi cùng document](https://firebase.google.com/docs/firestore/manage-data/enable-offline), nên vẫn cần chính sách conflict cho draft/attempt; không đưa toàn bộ progress vào một document. Giữ một phương án chính giúp tránh làm hai hệ đồng bộ.

Yêu cầu triển khai:

- OAuth redirect/PKCE, callback cho localhost và domain thật theo allowlist; kiểm tra đường quay về để tránh open redirect. Hủy login/lỗi mạng vẫn quay lại bài có draft.
- Session theo hướng dẫn SSR hiện hành của phiên bản SDK sử dụng. Server xác thực session và quyền trên mỗi truy cập; không tin `userId` gửi từ client.
- RLS cho select/insert/update/delete của tất cả bảng học; truy cập chỉ khi `auth.uid()` khớp owner. RPC cũng kiểm tra ownership và quan hệ cha/con; không để record A tham chiếu nội dung riêng của B.
- Secret OAuth/service role chỉ ở cấu hình server/provider; không vào bundle, log hoặc backup. Không cần xin quyền Gmail/Drive; dùng scopes nhận dạng cơ bản.
- Đồng bộ non-secret preferences bằng allowlist. API keys AI/TTS/Supadata tiếp tục thuộc thiết bị; khi mở máy mới phải giải thích nếu tính năng cần cấu hình lại. Cloud login không tự cấp quyền dùng AI.
- Cloud audio mặc định tắt. Khi bật riêng: private bucket, quota, upload/retry/checksum, quyền tải/xóa và hạn lưu; metadata phải cho biết recording chỉ có trên máy hay đã upload. Bản ghi thiếu không làm mất attempt.
- Không log transcript, câu trả lời hoặc credential; đo sync bằng ID/count/error code. Có export dữ liệu và xóa tài khoản/cloud data, bao gồm audio và hàng đợi/xóa ở các thiết bị khi kết nối lại.

Để chạy Google thật cần project Supabase, Google OAuth client/consent và callback/domain cấu hình bởi chủ dự án. Có thể hoàn thiện code/migration/test local trước; đợt lập kế hoạch này không tạo tài nguyên hoặc thay cấu hình bên ngoài. Chưa ước lượng tiền cloud vì chưa có MAU, dung lượng text/audio và retention; giai đoạn đầu phải đo tải trước chọn gói. Không hứa miễn phí vô hạn.

## 4. Nền lưu tiến trình chung

Mở rộng chính database `vocabulary-app`; code hiện tại là v2, dự kiến nâng v3 **sau khi kiểm tra version mới nhất ở thời điểm thực hiện**. Không đổi tên/xóa DB. Phân biệt `schemaVersion` của từng record với version của database.

Các record dùng UUID ổn định, UTC timestamp, learner scope, device ID không chứa thông tin nhận dạng, `schemaVersion`, `contentVersion`, revision và deleted/tombstone khi phù hợp.

| Dữ liệu | Nội dung chính |
|---|---|
| Resource | Bài báo/story/video/đề nói/từ/Skills exercise; ID ổn định, loại, URL nguồn, phiên bản/hash nội dung, title và dữ liệu cần để resume |
| Session | Loại hoạt động và mode, resourceId, bắt đầu/cập nhật, trạng thái `in_progress/completed/abandoned`; cấu hình/rubric và owner |
| Checkpoint | Session/attempt/item ID, paragraph/segment/question/cursor, draft, answers, hints, trạng thái audio có thể resume bằng thao tác người dùng; optimistic revision |
| Attempt | Một lần trả lời/ôn/đánh giá: input, kết quả nullable, source/version, assisted/skipped, thời điểm và references tới từ/nội dung |
| Activity event | Sự kiện đã lưu: tra/lưu từ, đọc/nghe, trả lời, sửa, hoàn thành; active intervals, timezone, evidence references. Event ID ổn định để retry không cộng trùng |
| Sync outbox/state | Mutation ID, learner/owner, entity/revision, retry và dependencies; server cursor/ack; tombstone và trạng thái recovery |

Tên store mới dự kiến `learningResources`, `learningSessions`, `learningCheckpoints`, `learningAttempts`, `learningEvents`, `syncOutbox`, `syncState`. Word evidence được derive từ attempts/events có word IDs, chưa cần thêm store độc lập. Tách record typed theo feature thay vì JSON không kiểm tra schema.

Giữ Skills stores và raw legacy records. Adapter chung đưa Skills vào projection mới; không sửa 9 runner thành một renderer mới. Commit Skills mở rộng transaction để ghi attempt/checkpoint + event chung + outbox cùng lúc. `skillActivity` cũ chỉ còn tương thích; canonical event được tạo với ID xác định từ source record, không cộng lại khi vừa đọc old vừa đọc new. Backfill chỉ dựa vào evidence có thật.

Thêm learner scope cho cả words/flashcards/Skills, không chỉ bảng mới. Audio cache có text riêng của người học cũng phải được scope hoặc loại bỏ khả năng dùng chéo. Queries, UI state, URL mở trực tiếp, backup, media object URLs và async callback đều kiểm tra scope hiện hành. Account switch dừng mic/TTS, hủy request và xóa state đang hiển thị trước khi load scope mới.

Ghi bản nháp debounce khoảng 0,5–1 giây và active interval khoảng 5–10 giây; flush khi đổi câu/ẩn trang/điều hướng. Không trông chờ unload hay lần gọi mạng cuối cùng. Trạng thái lưu chỉ đổi sau local commit. Ghi lỗi giữ draft trong bộ nhớ và cho retry/export; đóng tab cưỡng bức vẫn có thể mất phần gõ chưa commit, không hứa “không bao giờ mất một ký tự”.

Nội dung tự tạo và đề/cloze phải đồng bộ cùng version trước attempt tham chiếu tới nó. News lưu canonical URL + content hash + vị trí có anchor; chỉ cache nội dung riêng phục vụ resume khi chính sách nguồn cho phép. Nếu không có snapshot và nguồn không tải được trên máy mới, hiển thị lý do/giữ checkpoint, không hứa full offline. Nội dung nguồn đổi tạo version mới và báo người học, không chấm draft cũ theo đề mới.

## 5. Đồng bộ và chống mất dữ liệu

Luồng chính: **hành động → transaction local + outbox → UI xác nhận lưu máy → gửi batch khi online/foreground → server transaction xác nhận → cập nhật ack/cursor → nhận thay đổi remote**. Supabase không tự cung cấp toàn bộ outbox/conflict workflow này; cần triển khai và kiểm thử.

- Push idempotent theo `(userId, mutationId)`; server validate schema, giới hạn batch/payload, quyền và revisions. Retry timeout/mất ack không tạo thêm attempt.
- Pull dùng server sequence/cursor theo owner, không dùng đồng hồ máy hoặc `updatedAt > lastSync` để tránh mất thay đổi cùng timestamp. Cursor phải phản ánh thứ tự commit; kiểm thử transaction commit ngược thứ tự. Pull áp dụng batch và cursor trong một local transaction.
- Đồng bộ theo dependency graph; ack chỉ sau record cần thiết đã commit. Xử lý app/schema cũ bằng lỗi có thể khôi phục, không bỏ dữ liệu không hiểu. Generation lease/cache trạng thái running của máy A không phải dữ liệu để máy B chạy lại; không sync lease/mic/TTS đang chạy.
- Attempt/event đã commit là immutable; hai máy có hai lần luyện thì giữ cả hai. Cùng logical event thì dedupe theo ID.
- Draft/checkpoint update dùng compare-and-swap revision. Nếu hai máy cùng sửa một draft, giữ cả hai nhánh và cho chọn/tiếp tục một bản; không âm thầm lấy bản cuối rồi xóa câu trả lời còn lại. Session không xung đột có thể resume thẳng.
- Vị trí resume là vị trí gần nhất đã chọn ở session; coverage bài đọc là tập đoạn đã ghi nhận theo contentVersion. Không lấy `max(percent)` làm chính sách chung cho mọi record.
- Ôn thẻ giữ từng rating event; replay theo thứ tự xác định để derive trọng số, vẫn weighted random. Các record scheduling cũ phải giữ và version riêng; không tự chuyển sang SM-2.
- Xóa dùng tombstone/revision chống thiết bị offline làm sống lại bài; xóa cần theo scope rõ: bỏ một phiên không xóa các attempt độc lập ngoài phạm vi. Cho đường khôi phục theo chính sách retention. Xóa tài khoản tạo trạng thái thu hồi ngăn thiết bị cũ upload trở lại.
- Outbox gắn owner bất biến: đăng xuất A/đăng nhập B tuyệt đối không gửi hàng đợi A bằng token B. Response muộn của A không được hydrate UI B; đánh dấu epoch/scope cho cả request và kết quả.
- Gộp khách vào account là một batch có manifest/ID remap/source marker và có thể retry. Trước gộp tạo backup local; chỉ chuyển quyền sau commit được xác nhận, không xóa bản gốc sớm. Cùng từ không phân biệt hoa/thường thì remap các liên kết; nguồn history giữ provenance để migration/import lại không nhân đôi.
- Trong cloud, bảng typed cho words, sessions, attempts, activity, checkpoints và các Skills entities; RLS/index theo owner và resource/date. Không upload toàn bộ localStorage hoặc một JSON backup khổng lồ sau mỗi thao tác. Realtime chỉ là tín hiệu fetch thêm; sync cursor vẫn đúng khi bỏ lỡ thông báo. Offline queue không phụ thuộc Background Sync/iOS giữ app sống.

Migration đọc legacy theo batch, validate, ghi IDB + marker transaction, giữ original để phục hồi. Quota/blocked/corrupt phải báo rõ và không đánh dấu thành công. IPA chỉ có điểm cuối thì import như snapshot legacy; không tái tạo chuỗi lần luyện. Reading có `%` cũ thì giữ “tiến độ cũ”; không quy đổi ra phút hay comprehension. Không thể khôi phục lịch sử chưa từng được lưu.

Backup phiên bản mới chứa đầy đủ dữ liệu học và references; adapter nhận v1/v2, import lặp không nhân đôi, remap collisions, giữ cả hai lần thử hợp lệ. Outbox/credentials/cursor là trạng thái vận hành, không nhập lại mù quáng từ backup: phục dựng mutation cần sync với owner đã xác nhận. Backup và sync dùng chung validation/merge rules, nhưng là hai luồng khác nhau.

## 6. Quy tắc ghi nhận và đánh giá

Tách ba câu hỏi: **đã cố gắng gì**, **đã làm xong gì**, **đã chứng minh tốt hơn ở đâu**. Mọi nỗ lực có ích được lưu, kể cả sai/dang dở; không cần đạt điểm cao mới được ghi nhận.

| Hoạt động | Bằng chứng và định nghĩa |
|---|---|
| Đọc news/story/conversation | Vị trí/coverage, thời gian đọc chủ động, đoạn nghe xong, từ học và cloze/comprehension khi có. Người học tự đánh dấu đọc xong được lưu với `self_reported`; không biến thành điểm hiểu bài. Nhảy tới cuối không chứng minh đã đọc hết. |
| Dictation | Mỗi lượt nhập/chấm đúng-sai, đáp án đã xem, replay/hint, correct/total và sửa lỗi theo segment. Lần đầu tự làm và sau hỗ trợ có số riêng. |
| Roleplay | Lượt người học, objective có evidence, từ đã dùng và lần sửa. Chỉ “xong kịch bản” sau điều kiện objective hợp lệ hoặc kết thúc có nhãn người học chủ động. |
| Opinions | Mỗi câu trả lời/revision và feedback theo relevance, lý do, ví dụ, liên kết, ngữ pháp/từ vựng; không tính AI nói dài là người học luyện nhiều. |
| Questions | Mỗi question ID và các attempts; đã trả lời / đang sửa / bỏ qua / hoàn tất tách riêng. Đổi index không đồng nghĩa đáp án đạt. |
| Từ vựng | Encounter → saved → reviewed → used-in-context; một từ có nhiều evidence. Rating flashcard là tự đánh giá nhớ, không là đáp án khách quan đúng. Substring hoặc không có lỗi LanguageTool chưa đủ chứng minh đúng nghĩa. |
| IPA / speaking | Số lần luyện, mẫu/từ và tín hiệu đo được. Transcript similarity/recognition confidence không phải điểm phát âm âm học hay chứng chỉ CEFR. Không có phép đo thì `null` và lời giải thích. |
| Skills / assessment | Giữ rubric/version và dữ liệu gốc; so sánh assessments cùng bank/algorithm có thể so sánh. Bài có hints/skips/unscored được tách khỏi accuracy tự làm. |

Phút chủ động lưu cả phiên chưa hoàn tất, hợp nhất interval chồng nhau giữa tabs/thiết bị, bỏ hidden/pause/provider wait/unattended playback. Tín hiệu hoạt động và idle threshold theo mode: đọc thầm không thể yêu cầu gõ/phím liên tục; cần kết hợp visibility, đoạn đang đọc, tương tác cuộn và giới hạn thời gian hợp lý. Listening/recording tính trong phiên chủ động, không cộng loop chạy bỏ quên. Chốt các ngưỡng bằng fixture/test trước rollout, không mặc định 30 giây của runner phù hợp mọi mode.

Ngày học hợp lệ đề xuất giữ ngưỡng ≥5 phút chủ động từ toàn app hoặc một đơn vị bài tập có nộp hợp lệ không bỏ câu. “Đã mở trang”, tra một từ hay tự đánh dấu đọc xong vẫn có timeline, nhưng riêng chúng không tạo ngày streak. Version rule; giữ streak Skills cũ để giải thích khi chuyển sang app-wide. Múi giờ mặc định browser được lưu thành preference, timestamp gốc không đổi; đổi múi giờ có lời giải thích.

Không trộn điểm cloze/grammar/IELTS/transcript thành một “điểm tiếng Anh tổng”. So sánh cùng loại/rubric và số mẫu đủ; chưa đủ thì hiện “chưa đủ dữ liệu”. Ví dụ ngưỡng MVP đề xuất: ít nhất 5 objective items không hỗ trợ trong mỗi cửa sổ so sánh; đây là quy tắc sản phẩm, không kết luận thống kê hay chuẩn CEFR. Lưu numerator/denominator và phiên bản quy tắc.

## 7. Cổ vũ và màn hình tiến bộ

Giữ `/skills/progress` làm điểm vào tương thích, mở nội dung thành **Tiến bộ của bạn** toàn app:

1. Tổng quan tuần: phút chủ động đã lưu, ngày học, hoạt động hoàn tất theo từng loại, từ đã ôn/đã dùng. Không gộp một bài báo và một lượt flashcard thành “số bài” thiếu nghĩa.
2. Học tiếp: các phiên đang dở theo hoạt động, nhãn thiết bị/thời điểm/đồng bộ, nút quay đúng vị trí.
3. Reading / Listening / Speaking / Vocabulary / Writing: từng nhóm có chỉ số phù hợp; loại chưa đo có empty state và gợi ý hành động.
4. Timeline có filter và drill-down; phân biệt hoàn tất, tự đánh dấu, đang luyện, chưa chấm, lỗi lưu.
5. Tiến bộ trước/sau theo dữ liệu so sánh được; dấu mốc có ruleVersion/evidence IDs; mục tiêu cá nhân tự chọn.

Ví dụ copy chỉ hiển thị khi có evidence: “Hôm nay bạn đã đọc tiếp 3 đoạn và lưu 2 từ mới”, “Bạn vừa trả lời thêm 2 câu trong bộ câu hỏi của mình”, “Ở 5 đoạn nghe gần đây, bạn tự làm đúng 8/10 câu; lần trước là 5/10”, “Bạn đã quay lại sửa câu này — một bước luyện tập đã được lưu”. Không tự tạo lời “phát âm tốt hơn” khi chỉ có transcript.

Cổ vũ ngắn sau khi lưu, tổng kết cuối buổi, không popup mỗi click. Huy hiệu đầu tiên cho từng loại hoạt động, quay lại bài dang dở, dùng đúng từ trong bối cảnh và ngày học có căn cứ. Điểm sai không mất thành tích cố gắng; không trừ điểm/gây áp lực khi nghỉ. Pami, âm thanh opt-in, reduced motion, focus/safe area tuân theo design hiện hành. MVP dùng câu có template dựa trên dữ liệu; chưa cần gọi AI chỉ để viết lời khen.

## 8. Thứ tự triển khai và phạm vi sửa

Ước lượng sơ bộ cho một người phát triển quen repo, có kiểm thử và review: **27–42 ngày công**, cần hiệu chỉnh sau P0. Không phải cam kết ngày bàn giao; cấu hình/duyệt bên ngoài và nghỉ không nằm trong số ngày công. Nếu phối hợp với kế hoạch nâng cấp Speaking đã có, dùng chung persistence/rubric/draft, không cộng lại hai lần các hạng mục trùng.

| Giai đoạn | Nội dung / nơi sửa chính | Ngày công | Điều kiện xong |
|---|---|---:|---|
| P0: Chốt hợp đồng | Inventory baseline, định nghĩa completion/active time, identity & conflict, schema/backup; cập nhật docs storage/progress | 2–3 | Có fixtures từng mode và ranh giới legacy/new; bỏ false-success khỏi hợp đồng chấm/lưu |
| P1: Nền local | `services/storage.ts`, `lib/learning/*`, module `lib/progress/*`, repository/adapters, scopes, migration, outbox và backup/dataTransfer | 5–7 | v1/v2 upgrade không mất dữ liệu, guest/scope đúng; commit attempt+event+outbox atomic; replay/import an toàn |
| P2: Phủ mọi hoạt động | `ArticleReader`, hai reading pages, dictation page, `useFlashcards`, word exercise, IPA hooks/modal, roleplay page/utils/ChatInput | 7–11 | Từng dòng bảng khảo sát có save/draft/history/resume và xử lý lỗi; giữ thuật toán/URLs |
| P3: Google + sync | Module auth/server/browser, callback, account controls trong Settings/shared shell; migrations/RLS, sync push/pull/merge | 6–10 | Hai thiết bị dùng cùng account tiếp tục đúng; A/B isolation, expired session/offline/conflict/tombstone được kiểm chứng |
| P4: Progress & cổ vũ | `/skills/progress`, Today/Practice/Học tiếp, selectors/events, feedback Pami, settings mục tiêu | 4–6 | Dashboard toàn app, đúng nguồn/đơn vị, không fake mastery hoặc trùng phút; đủ mobile/keyboard/themes |
| P5: Tích hợp | E2E + migration/backup/security regression, fault injection, performance baseline, handoff | 3–5 | Qua bộ acceptance bên dưới; tách rõ mock/live/device/PWA |

Mỗi giai đoạn triển khai thành checkpoint riêng. Tạo vertical slice đầu tiên: **một bài news → đọc thầm + cloze → lưu local → reload → progress**; sau khi nền ổn mới phủ adapters, rồi chứng minh cross-device thật. Progress query dùng một selector thống nhất để Today/feature badges/dashboard không lệch nhau; không tải toàn bộ transcript/audio vào màn hình tổng quan.

Phạm vi MVP bắt buộc vẫn gồm mọi mode đã liệt kê, Google, text progress sync, draft/resume, backup và dashboard. Nên hoãn cloud recording, AI coaching tổng kết, push notification, social leaderboard, đổi scheduling và chấm phát âm bằng provider mới sang việc riêng.

Kế hoạch này bổ sung persistence/progress cho Speaking, phối hợp với [kế hoạch nâng cấp ba mode](../roleplay-learning-upgrade-plan/plan.md) và [chi tiết Opinions/Questions](../roleplay-learning-upgrade-plan/opinions-and-questions.md). Không coi việc có tài liệu cũ là tính năng đã được triển khai.

## 9. Acceptance cần chứng minh

- Mỗi mode ở bảng khảo sát: bắt đầu → có hoạt động thật → rời giữa chừng → reload → resume đúng → kết thúc → timeline/dashboard đúng → backup/restore. Fixture riêng cho story/conversation, roleplay/opinions/custom Q&A và cả 9 Skills runner.
- Reading: đọc thầm có checkpoint; TTS nhảy cuối không tạo comprehension; replay không xóa coverage; đổi nội dung không trộn answers; cloze reload không đổi đề.
- Flashcards: lưu rating/trọng số/review log; reload/import/sync không mất hoặc nhân đôi; weighted random và lịch cũ vẫn giữ.
- Dictation: câu sai/draft/replay/hint được lưu; hiện hành manual-complete không mâu thuẫn session; không cộng skip/xem đáp án như tự làm đúng.
- Speaking: draft chưa gửi, retry cùng câu, các lượt đánh giá, custom auto-restore, last question/final state, failed/late response và lỗi lưu; không log lời học viên. Grammar provider fail cho unscored, không award.
- Storage: blocked/quota/transaction abort/corrupt history, upgrade v1/v2, rollback/recovery, migration lặp; UI không báo saved sớm. Backup v1/v2/new roundtrip, collision/remap, credentials sentinel vắng mặt, audio omission minh bạch.
- Sync: hai browser contexts/account giống nhau; A học offline trong khi B tiếp tục, reconnect giữ cả hai; lost ack/retry/double click/reordered push/pull, clock skew, server commit order, tombstone, xung đột drafts và dependency content.
- Auth: callback success/cancel/error, URL quay về, session expire/refresh/revoked, RLS thử đọc/ghi data người khác và cross-owner relation, account A→guest→B, response A về muộn, outbox A không gửi sang B; export/xóa tài khoản đúng owner.
- Metrics: event replay, overlap hai thiết bị, idle/background/provider wait, bài dở, midnight/DST/timezone, assisted/skipped/unscored, badges dedupe và thay đổi rule. Bản mới không chế thêm phút/lượt từ snapshot cũ.
- UI: 320/390/430/768/desktop, bốn theme, keyboard/focus, mobile keyboard/safe area, reduced motion/sound off, login/sync/error/empty/conflict; không chặn thao tác học để chờ animation.
- Runtime: typecheck/unit/lint/build và production E2E theo [VALIDATION](../../ai/VALIDATION.md). Login Google live, hai thiết bị vật lý, HTTPS-PWA/offline/install/update và real mic/provider là acceptance riêng; test mock không thay thế.

## 10. Bước triển khai tiếp theo

Khi người dùng yêu cầu triển khai, bắt đầu task mới bằng P0 và lát cắt news nêu trên, giữ toàn bộ diff sẵn có, xác nhận lại DB/code phiên bản mới nhất. Nền local/scopes/migration có thể làm trước thông tin OAuth. Đề xuất mặc định Supabase, học khách, gộp có lựa chọn, sync text, audio chỉ local; thay đổi các quyết định này trong hợp đồng trước khi code phụ thuộc vào chúng.
