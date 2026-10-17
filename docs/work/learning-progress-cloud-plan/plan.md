# Kế hoạch Google Login, đồng bộ nhiều thiết bị và tiến bộ toàn ứng dụng

**Bản thiết kế đã duyệt: 17/10/2026.** Sau yêu cầu triển khai, code đã được làm ở nhánh `codex/learning-cloud-sync`; xem [phạm vi và quyết định triển khai](../learning-cloud-sync/task_plan.md), [kết quả kiểm tra](../learning-cloud-sync/progress.md) và [ENV/manual theo code thực tế](../learning-cloud-sync/ENV-SETUP.md). Những từ “dự kiến/chưa code” bên dưới mô tả thời điểm khảo sát trước triển khai, không phải trạng thái hiện tại. Bản này thay toàn bộ đề xuất ngày 16/10; không dùng nhận định DB v2, Reading chỉ có TTS progress hoặc Questions không restore của bản cũ để triển khai.

Đã kiểm kê toàn bộ cây `src`, routes/API và tài liệu đang hoạt động; đọc sâu các đường lưu/khôi phục/chấm điểm/backup của từng nhóm học. Baseline: `main`, HEAD `4ce538d1f34dda6824469d647416ba9f57f3410f`, working tree sạch khi bắt đầu. Chỉnh docs trên nhánh local `codex/update-cloud-sync-plan`. Không thay code, DB, tài khoản cloud hay cấu hình bên ngoài. Chi tiết nguồn, chênh lệch docs/code và giới hạn: [findings](findings.md), [đầu vào khảo sát](audit-inputs.json).

## 1. Hiện trạng đã rà lại

**Reading, Dictation và Speaking đã có nền học/lưu local mới. Công việc chính là nối những nền này vào identity, đồng bộ và tiến bộ chung; không xây lại các runner đã có.** `/skills/progress` vẫn đọc `learningSnapshot()` của Skills; popup tiến bộ Reading và tổng kết Speaking/Dictation hiện độc lập với nó.

| Phần / trang hiện tại | Code đang lưu thực tế | Phần còn phải làm cho yêu cầu này |
|---|---|---|
| Dictionary `/`, Words `/vocabulary/my-words` | IDB `words`/`flashcards`, nghĩa Việt, nguồn/license, enrichment IPA thiếu qua dictionary → Gemini; giữ thông tin cũ/scheduling | Owner, đồng bộ từ và liên kết context; event gặp/lưu/tự dùng từ. Không đổi enrichment hoặc chế IPA. |
| Flashcards `/vocabulary/flashcards` | Word/card records có trên IDB; hook review vẫn giữ trọng số và reviewCount trong React state | Persist rating/phiên/trọng số và lịch sử ôn; sync mà vẫn weighted random. Không thay bằng SM-2. |
| Đặt câu/đoạn `/exercise/[wordId]` | Câu/đoạn và grammar result vẫn chỉ state | Lưu bản nháp, phiên bản và từng lượt chấm. Grammar provider fail hiện trả correct; phải sửa sang unscored trước khi dùng làm bằng chứng tiến bộ. |
| News `/reading/today-news`, alias `/news` | Popup nguồn tùy chỉnh, thêm/xóa/reset; Load more theo cursor từng nguồn,12cards/lượt/nguồn trong tối đa300links của listing; cache listing chỉ ở server5phút, browser cache cũ bị bỏ qua. Còn hai local keys giữ bài đang mở; ảnh profile/avatar được lọc khi extract/render/restore. Vẫn `ArticleReader`, chưa nối `readingLearning` | Đồng bộ nguồn theo owner/URL và thao tác xóa/reset; thêm resource theo URL+version nội dung, draft/bookmark/read marks/attempts. Không sync cursor/cache hoặc làm lại pagination/popup; không coi cache bài đang mở là history học. |
| Practice Reading `/reading/practice-reading?story=…&view=…` | `ReadingPractice` → `ReadingWorkspace`; stories/history localStorage + IDB `readingLearning`: bookmark, explicit read marks, sessions, câu hỏi/answer/help events, activity, context/review | Đồng bộ cả nội dung gốc và sidecar, giữ contentHash/spans/IDs; thêm owner/outbox/projection chung. Không làm lại đọc thầm/resume/quiz. |
| Hiểu bài / cloze / tổng kết / context review của Reading | Bộ câu hỏi có evidence, câu đầu immutable, retries/help/report; cloze seed/drafts; summary draft/self-rating; từ/cụm trong câu gốc và ngày ôn | Sync/merge theo đúng schema; cloze hiện chưa là nhật ký mọi lần thử độc lập nên chỉ bổ sung nếu cần metric đó. Không gọi nghe hết là đọc xong hoặc cloze đúng là hiểu bài. |
| Listening `/listening/daily-dictation?session=…` | `DictationWorkspace`/Lesson; cả YouTube và generated/sample. localStorage session schema1 có drafts, currentIndex, view/review queue, immutable first check, checks/help/correct/skipped, completed IDs/revision/manualComplete | Scope, sync material+learning, thêm active intervals và event lần thử nếu cần lịch sử chi tiết. Hiện **không có toàn bộ đáp án từng lần thử sai hoặc số replay**; không bịa ra từ counter. |
| Roleplay `/speaking/roleplay?session=…` | `SpeakingWorkspace` + `useSpeakingSession`, `SpeakingSession` schema2 trong localStorage. Questions ổn định, draft/source/originalText, attempts, hints, reply/feedback statuses, rubric/model, completionReason | Sync theo session/attempt/question IDs và revision; thêm active intervals, projection chung. Giữ luồng chat tự nhiên và chấm cuối buổi; không đưa lại các nút retry/finish/worksheet đã bị bỏ. |
| Opinions / Your questions cùng route Speaking | Cùng schema2 và restore chung, có attempts/draft/rubric; Questions hiện tạo mở đầu từ prompt rồi chat; không còn mount predicate thiếu custom_qa như bản cũ | Giữ mode, đề gốc và phiên bản feedback; sync cuối buổi/Continue/pending. Không ép Questions quay lại form nhập danh sách câu hỏi cũ. |
| IPA `/speaking/ipa-pronounciation/**`, phát âm từ | Score maps localStorage: điểm gần nhất; word score helper có tổng attempts. Speaking mic mới chủ yếu chuyển giọng thành chữ | Đồng bộ snapshot hiện có và thêm attempt history cho lần luyện mới. Không tuyên bố đã có raw recording hay acoustic assessment cho chat. |
| Skills `/skills/**`, luyện `/practice` | IDB Skills stores: assessment/profile/revisions/specs/content/checkpoints/attempts/completion events; commit transaction; 9 runner | Identity/sync, adapter tiến bộ chung, thời gian bài dở. Giữ toàn bộ revision/spec/content, không tạo lại khóa học khi đổi máy. |
| History `/reading/history`, `/listening/history`, `/speaking/history` | Shared archive UI, URL filter/page, canonical open/delete theo feature | Bổ sung scope và remote hydration trước resume. Filter/page là UI preference, không phải evidence đã học. |
| Settings `/settings`, backup | Backup envelope v2 có Skills, Reading learning schema1, Speaking schema2 và Dictation schema1; credential filtering; Reading context word remap | Backup nhận owner và entities mới; Speaking hiện chưa merge hai bản cùng ID (xem findings); đồng bộ preferences theo allowlist. Không export secrets/outbox/token. |
| PWA / audio | SW cache static/offline page, API không cache. Giọng do Settings/device/provider | Đồng bộ progress không đồng nghĩa mọi bài/audio mở offline. Giữ audio local mặc định, thiết bị mới không autoplay hoặc tự thay giọng đã chọn. |

### Các giả định cũ đã bỏ

- IDB là **v3**, có `readingLearning` + `readingGeneration`; nâng tiếp dự kiến v4 nếu lúc triển khai chưa có thay đổi khác.
- Practice Reading không còn dùng tiến độ TTS của ArticleReader làm completion; explicit read marks có thể bỏ đánh dấu. History không còn cắt 50 ở `saveReadingStory()`.
- Dictation đã lưu draft/bookmark/first checks; không còn nhận định reload luôn về câu 0. Manual mark tách measured progress.
- Speaking đã có schema2/draft/attempt/rubric/restore/error states. Các helper cũ trong `roleplay/utils.ts` vẫn tồn tại nhưng không phải đường ghi chính của workspace mới.
- Một số docs còn cũ: architecture đếm 8 API, speaking/index ghi upgrade chưa triển khai, Skills data ghi v1. Các điểm vào này được chỉnh lại trong đợt docs này; checkpoint/evidence lịch sử không bị viết lại thành bằng chứng mới.

## 2. Hành vi sản phẩm cần đạt

Học khách vẫn được lưu. Google bật đồng bộ text/material/progress; dữ liệu học nằm trong PostgreSQL của ứng dụng, không trong Google Drive.

- Trong `/settings`, thêm **Tài khoản & đồng bộ**: một nút chính “Tiếp tục với Google”, trạng thái lưu/đồng bộ, tài khoản, lần đồng bộ cuối, số thay đổi chờ gửi, retry/sign out/export/xóa. Chi tiết ít dùng nằm trong shared Popup, không làm xô layout.
- Lần đăng nhập đầu: hiển thị số bài/từ local và chọn “Gộp dữ liệu khách vào tài khoản” hoặc “Giữ riêng”. Không tự upload dữ liệu đang có trên máy dùng chung.
- Học tiếp đúng bài/đoạn/câu/draft trên máy mới sau khi đã tải đủ material và references. Không gọi AI tạo lại bài đã có; không tự chạy lại feedback/generation đang pending.
- “Đã lưu trên máy” chỉ sau local commit; “Đã đồng bộ” chỉ sau server ack. Lỗi/outbox/offline có thông báo rõ, giữ draft và retry.
- Sign out/đổi account dừng TTS/mic/request, đóng URL audio và reset state đã hydrate. Outbox A không thể gửi bằng token B; bản sao A không hiện trong guest/B. Đây là phân tách ứng dụng, không lời hứa mã hóa chống người có quyền mở browser profile/DevTools.
- Bảng tiến bộ tại `/skills/progress` mở rộng toàn app; từng feature vẫn có summary riêng. Học tiếp dùng URL hiện có, gồm `story/view/session`; sau OAuth phải kiểm tra `returnTo` chỉ cùng origin.
- Giữ bốn theme, Pami, switch chung, popup/tooltip chung và quy tắc CSS ownership. Phải kiểm tra cả màn bên trong, 320/390/430/768/desktop, zoom200%, keyboard, long/loading/error/conflict; không tràn/chồng/mất scroll.

## 3. Kiến trúc cập nhật và phạm vi dữ liệu lên cloud

Chọn hướng **Supabase Auth (Google OAuth redirect/PKCE) + PostgreSQL, local-first trên IndexedDB hiện có**. Đây là đề xuất phù hợp quan hệ dữ liệu của repo, chưa benchmark cloud. Không cần thêm Firebase/Drive hay One Tap ở MVP. Supabase cung cấp [OAuth](https://supabase.com/docs/guides/auth/social-login/auth-google) và [SSR Next.js](https://supabase.com/docs/guides/auth/server-side/creating-a-client); outbox/conflict vẫn do app xây.

### 3.1 Danh mục đồng bộ

| Đồng bộ | Giữ trên thiết bị / không đồng bộ như dữ liệu học |
|---|---|
| Từ, nghĩa/IPA/enrichment đã lưu, metadata nguồn; cards/scheduling hiện hữu | Provider API keys, OAuth tokens/secret, DB password |
| Reading material, canonical hash/blocks, question sets/evidence, sessions/events/drafts/bookmarks/read marks/contexts/reviews và tombstones | `readingGeneration` job/session lease/staged response/owner epoch |
| Dictation YouTube source/transcript hoặc generated spec/sentences, first check/help/correct/counts/drafts/view/review/manual mark | Staged generation/sessionStorage, generation dedupe lock/cache, YouTube player state |
| Speaking schema2 + legacy payload recoverable: mode, prompt, questions, drafts, attempts/replies/feedback/model/rubric/completion | SpeechRecognition đang chạy, stream chunks chưa hoàn tất, request handle, temporary translation cache |
| Skills assessments/profiles/roadmaps/revisions/specs/contents/attempts/checkpoints/activity | `skillGeneration` lease/running state; migration marker nội bộ |
| IPA/word score snapshots + lịch sử mới; word-writing drafts/results; news bookmarks/material theo chính sách nguồn | TTS audioCache, pronunciation cache sinh lại được, Pami coordinates, history filter/page, local volume/player timers |
| Theme, mục tiêu/timezone và Reading preferences; news sources khi người dùng chọn | Device-specific voiceURI không bảo đảm tồn tại trên máy khác; không tự ghi đè bằng giọng khác |

Audio gốc: Skills/assessment có thể có Blob local/backup; Speaking chat hiện không lưu raw audio. MVP giữ recordings local, cloud chỉ metadata availability nếu có. Nếu sau này thêm cloud audio phải là hạng mục opt-in/private bucket/quota/retention riêng; không bật public bucket. Máy mới vẫn có text progress khi không có recording. Chọn lại/key/provider/giọng trên máy mới được giải thích trong Settings; đăng nhập không cấp API quota AI/TTS.

### 3.2 Canonical storage và phân tách account

Giữ tên `vocabulary-app` và mọi dữ liệu v1/v2/v3. Dự kiến thêm các stores phân vùng có compound identity `(learnerScope, entityType, entityId)`, outbox, sync cursor, conflict branches, migration manifest; chốt tên/version tại P0. Không chỉ thêm một `userId` rồi để mọi `getAll()` tiếp tục đọc toàn bộ.

Đường triển khai đề xuất: adapters của từng repository đọc/ghi vào lớp scoped canonical IDB mới; preserve record schema/ID hiện có. Dữ liệu legacy unscoped được giữ recoverable và nhận scope guest trong manifest; không cho account UI đọc thẳng legacy key. Gộp guest là thao tác riêng có provenance/ID remap. Toàn bộ references (word, story, session, questions, Skills) đi qua mapper nhất quán; trùng cùng ID khác nội dung phải giữ cả hai/ báo conflict.

**Phải đưa canonical Reading material và Speaking/Dictation session vào cùng IDB boundary với outbox trước khi cam kết atomic save+sync enqueue.** Hiện chúng ở localStorage hoặc hỗn hợp; Web Locks/revision/rollback không tạo transaction xuyên localStorage–IDB. Legacy history/active keys chỉ làm projection tương thích sau commit và có cơ chế sửa lại nếu projection lỗi. Không dual-write hai canonical có thể bất đồng.

Giữ block text canonical NFC/LF và UTF-16 spans của Reading: không tokenize/normalize lại làm lệch evidence/selection. Content hash khác phải tạo version/resource khác hoặc báo conflict. Reading word+flashcard+context transaction giữ nguyên bảo đảm và mở rộng outbox trong cùng commit. Skills commit cũng mở rộng tương tự, không viết lại runner.

### 3.3 News sau nâng cấp nguồn, pagination và ảnh · rà lại17/10

Nguồn code: `reading/today-news/page.tsx`, `/api/news`, `/api/news/article`, `news-extraction.ts`, `news-images.ts`; hợp đồng hiện hành tại [Reading](../../features/reading.md), bằng chứng feature ở [News checkpoint](../news-sources-pagination/progress.md). Không lấy kết quả kiểm thử của feature đó làm acceptance cloud.

- **Nguồn người dùng:** `custom_news_sources` là preference có dữ liệu người dùng; máy mới hoặc sau reset hiện bắt đầu rỗng, không tự seed nguồn gợi ý. Khi người dùng chọn đồng bộ, merge theo URL được parse/normalize bảo thủ và owner; không dựa vào local `custom-${Date.now()}`, tên hiển thị hoặc `sourceId:'custom'` của card để xác định nguồn. Giữ tên/URL đầy đủ, metadata image/source khi phù hợp; thêm/xóa có mutation IDs/revisions, reset là thao tác có version/tombstones chống máy offline mang nguồn cũ trở lại. Xóa nguồn/reset feed **không xóa những bài và tiến trình đã học**; xóa bài là thao tác riêng. Hiện danh sách nguồn chưa nằm trong backup export, cần đưa vào section preference có validator trong backup mới.
- **Chỉ là trạng thái duyệt:** selectedSource, requestVersion, per-source offset/hasMore, cards đang tải và trạng thái mở popup/hover/focus là local UI/runtime. Không sync chúng thành completion hoặc outbox học, không thêm offset thành phần resource ID. `/api/news` lấy12candidate cards/lượt/nguồn, tối đa300link trên listing hiện tại; không đảm bảo còn cùng thứ tự khi nguồn thay đổi, không có archive crawling. Máy mới refetch listing từ đầu, vẫn mở được bài đã học bằng resource riêng.
- **Lỗi từng nguồn:** giữ hành vi partial success/retry độc lập, dedupe card theo link và stale-list response guard đang có. Refresh/Load more/chọn nguồn không làm tăng phút/badge hoặc ghi đè draft. Account switch phải hủy/ignore cả list/detail response và source metadata response cũ; `requestVersion` hiện bảo vệ list, chưa chứng minh detail/profile đã được scope/epoch tương ứng.
- **Material để học tiếp:** `reading_article` và `reading_article_detail` chỉ là hai cache keys độc lập, ghi khác thời điểm, xóa khi Back; không có bookmark, history nhiều bài hoặc identity/hash ràng buộc cặp cache. Không tự nâng hai key này thành evidence đã đọc hoặc sync nguyên cặp sang cloud. Future adapter commit resource+material+provenance+outbox cùng boundary, gắn detail vào đúng requested article URL; cần guard response A về sau khi đã chọn B. Hiện News chưa có deep link bài riêng; thiết kế thêm query `article` theo resource đã hydrate hoặc đường đọc tương thích trước khi hứa Học tiếp cross-device, giữ route/alias cũ.
- **URL/ảnh/hash:** card hiện dùng link làm ID; article identity phải ổn định theo URL chuẩn hóa thận trọng, giữ query có nghĩa, không dựa title, thumbnail, offset hoặc image count. `cleanNewsArticleImages()` có thể bỏ hero và marker `[[IMAGE:…]]` profile khi đọc API/cache nhưng không rewrite raw saved cache. Định nghĩa/version bước clean+parse trước khi tạo canonical blocks/hash/spans; một snapshot/version đã học phải giữ nguyên. Đổi bộ lọc ảnh/parser không tự đổi evidence anchors của bài cũ hoặc reset progress. Avatar filtering dựa URL/markup, không nhận diện khuôn mặt; giữ editorial portraits hợp lệ và attribution/source links.
- **Chính sách material:** chỉ giữ snapshot khi chính sách nguồn cho phép; nếu không, lưu URL/provenance/anchors/metadata và báo khi nguồn không truy cập được trên máy mới. Không đồng bộ toàn bộ feed/public fetch cache hay tải/cache toàn bộ ảnh thành tài sản học riêng. Đồng bộ text progress không đồng nghĩa nguồn/bài/ảnh luôn offline-ready.

Scope đợt implementation vẫn là News persistence/identity/sync. Shared popup quản lý nguồn, CSS route owner, hover/selected states và pagination mới đã có, cần giữ thay vì xây lại.

## 4. Thiết lập thủ công Google + Supabase, từng trang cần vào

**Đây là hướng dẫn để bạn tự thao tác. Chưa có tính năng login, callback hoặc file SQL migration trong source hiện tại.** Có thể chuẩn bị project/OAuth trước; bước chạy schema và test app phải chờ giai đoạn code. Không điền khóa cloud vào Settings Gemini/Supadata và không gửi secret vào chat/docs.

Tên menu đối chiếu tài liệu chính thức ngày **17/10/2026**; dashboard có thể đổi nhãn. Mọi URL chứa `PROJECT_REF`, `TEN_PROJECT_GOOGLE`, `DOMAIN_CUA_BAN` là chỗ thay thế, không dán nguyên mẫu.

### 4.1 Chốt thông tin trước khi bấm cấu hình

| Tên dùng trong hướng dẫn | Bạn chọn/chép ở đâu | Ví dụ không phải giá trị thật |
|---|---|---|
| `APP_ORIGIN_DEV` | Origin local sẽ chạy bản code login; đề xuất dùng cố định 3102 nếu port trống | `http://127.0.0.1:3102` |
| `APP_ORIGIN_PROD` | Domain chính thức bạn sở hữu; chưa có thì để việc production về sau | `https://DOMAIN_CUA_BAN` |
| `PROJECT_REF_DEV` | Project Supabase dành cho thử nghiệm | ID project trong dashboard |
| `SUPABASE_URL_DEV` | Connect dialog của project | `https://PROJECT_REF_DEV.supabase.co` |
| `SUPABASE_CALLBACK_DEV` | Copy chính xác từ Authentication → Google | `https://PROJECT_REF_DEV.supabase.co/auth/v1/callback` |
| `APP_CALLBACK_DEV` | Route dự kiến coder sẽ tạo | `http://127.0.0.1:3102/auth/callback` |

Nên tách Supabase dev và production; Google OAuth client dev/prod cũng tách để tránh thử nghiệm ảnh hưởng người dùng thật. Hướng dẫn 4.2–4.8 làm với **dev** trước. Nếu bạn chỉ tạo một project để thử, không coi đó là môi trường đã sẵn sàng phát hành. `localhost` và `127.0.0.1`, khác port/protocol là origin khác; chọn thống nhất để không nhầm cookie, IndexedDB và dữ liệu local.

### 4.2 Tạo project Supabase

1. Vào [Supabase Dashboard](https://supabase.com/dashboard), đăng nhập, chọn organization hoặc tạo organization của bạn.
2. Bấm **New project**. Chọn organization; đặt tên đề xuất `coachmyenglish-dev`; tạo Database password mạnh và lưu trong password manager; chọn region gần người dùng dự kiến, kiểm tra gói/chi phí trước khi xác nhận. Chờ project sẵn sàng. Không reset project đang dùng.
3. Mở project, bấm **Connect** ở đầu trang; chọn phần App Frameworks/Next.js nếu có. Chép Project URL và Publishable key vào nơi lưu riêng. Cũng có thể vào **Project Settings → API Keys** để lấy đúng publishable key. [Tài liệu lấy khóa](https://supabase.com/docs/guides/getting-started/api-keys).
4. Mở **Authentication → Sign In / Providers → Google** (giao diện cũ có thể ghi **Providers**). Copy **Callback URL (for OAuth)** hiển thị; chưa bật/save nếu chưa có Google client.

Kết quả bước này: có project dev, URL, publishable key và callback Supabase. Database password phục vụ quản trị, không phải key của ứng dụng. `sb_publishable_…` dùng cho app; `sb_secret_…`/legacy `service_role` có quyền cao, không đưa vào client hoặc `NEXT_PUBLIC_*`.

### 4.3 Tạo Google project và màn hình đồng ý

1. Vào [Google Cloud Console](https://console.cloud.google.com/), bấm project selector phía trên → **New Project**. Đặt tên đề xuất `CoachMyEnglish Dev`, chọn organization/location theo tài khoản nếu được hỏi, bấm **Create** rồi chọn đúng project vừa tạo.
2. Vào [Google Auth Platform → Branding](https://console.cloud.google.com/auth/branding). Nếu chưa cấu hình, bấm **Get started**. Điền **App name** = `CoachMyEnglish Dev`; **User support email** là email bạn theo dõi; **Contact information** là email nhận thông báo. Chọn **External** nếu muốn Gmail cá nhân/người ngoài Workspace đăng nhập. **Internal** chỉ phù hợp người trong organization Google Workspace có quyền đó.
3. Vào [Audience](https://console.cloud.google.com/auth/audience): giữ trạng thái thử nghiệm nếu console đang ở Testing; tại **Test users → Add users**, thêm Gmail của bạn và tài khoản thử thứ hai, Save. Chưa bấm Publish app để mở rộng cho mọi người. Các ngoại lệ scope nhận dạng của Google có thể làm giao diện/cảnh báo khác; việc thêm tài khoản thử vẫn giúp chốt nhóm test.
4. Vào [Data Access](https://console.cloud.google.com/auth/scopes) → **Add or remove scopes**: chỉ chọn `openid`, `https://www.googleapis.com/auth/userinfo.email`, `https://www.googleapis.com/auth/userinfo.profile`; Update/Save. Không xin quyền Gmail, Drive hoặc YouTube để lưu tiến trình.

Menu/consent/test-user theo [Google OAuth setup](https://developers.google.com/workspace/guides/configure-oauth-consent). Danh sách scope theo [Supabase Google integration](https://supabase.com/docs/guides/auth/social-login/auth-google). Chỉ đăng nhập định danh không cần bật Google Drive API, Gmail API hay tạo Gemini API key mới.

### 4.4 Tạo OAuth client — điền hai nhóm URL cho đúng

1. Mở [Google Auth Platform → Clients](https://console.cloud.google.com/auth/clients) → **Create client**.
2. **Application type** chọn **Web application**; tên đề xuất `CoachMyEnglish Web Dev`.
3. **Authorized JavaScript origins**: thêm origin app dev đã chốt, ví dụ `http://127.0.0.1:3102`. Nếu thực sự dùng thêm `http://localhost:3102`, thêm riêng origin đó và cấu hình app tương ứng; không thêm chỉ để thử mò. Origin không chứa path `/auth/callback`.
4. **Authorized redirect URIs**: dán **SUPABASE_CALLBACK_DEV đã copy ở 4.2**, ví dụ `https://PROJECT_REF_DEV.supabase.co/auth/v1/callback`. Không điền callback của Next.js vào ô này trong kiến trúc Supabase hosted.
5. Bấm **Create**, lưu **Client ID** và **Client secret** ở password manager. Nếu tải JSON thì giữ ngoài Git, không paste vào docs/chat.

Luồng dự kiến: app → Supabase → Google → **Supabase `/auth/v1/callback`** → **app `/auth/callback`** → bài đang học. Google cần URL match chính xác với đăng ký; xem [Google Web OAuth](https://developers.google.com/identity/protocols/oauth2/web-server). Hướng dẫn này dùng Supabase hosted dù app chạy localhost, nên **không dùng** `127.0.0.1:54321/auth/v1/callback` (đó là Supabase CLI local stack, chưa chọn cho bước manual này).

### 4.5 Bật provider Google trong Supabase

Quay lại đúng project dev: **Authentication → Sign In / Providers → Google**. Bật **Enable Sign in with Google**, dán Client ID/Client secret từ 4.4 vào các ô tương ứng, **Save**. Đối chiếu Callback URL vẫn đúng URL đã đăng ký. Giữ kiểm tra bảo mật mặc định; không bật “Skip nonce checks” hoặc “Allow users without an email” để né lỗi. Không cần One Tap cho MVP.

Đầu ra: provider Google đã cấu hình trong project dev. Đây chưa phải bằng chứng website login hoạt động. Theo [hướng dẫn provider](https://supabase.com/docs/guides/auth/social-login/auth-google), secret đặt tại provider; app Next.js không cần giữ bản sao Google client secret cho hướng redirect qua Supabase.

### 4.6 Cấu hình URL quay về ứng dụng

Trong Supabase: **Authentication → URL Configuration**.

| Trường | Project dev | Project production sau này |
|---|---|---|
| Site URL | `http://127.0.0.1:3102` theo origin đã chốt | Origin HTTPS chính thức |
| Redirect URLs → Add URL | `http://127.0.0.1:3102/auth/callback` | `https://DOMAIN_CUA_BAN/auth/callback` |
| URL tùy chọn khi dùng localhost | `http://localhost:3102/auth/callback`, chỉ thêm nếu dùng thật | Không cần |

Bấm **Save**. MVP dùng callback URL cố định, return path được app lưu/kiểm tra riêng; không cần wildcard `**` cho mọi domain. Site URL chỉ là điểm quay về mặc định; code phải gửi đúng `redirectTo` của môi trường hiện hành. [Supabase Redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls).

**Bảng đối chiếu tránh nhầm:**

| Điền ở đâu | Giá trị cần điền |
|---|---|
| Google → Clients → Authorized redirect URIs | Callback **Supabase**: `https://PROJECT_REF_DEV.supabase.co/auth/v1/callback` |
| Supabase → Authentication → Redirect URLs | Callback **app**: `http://127.0.0.1:3102/auth/callback` |
| App env `NEXT_PUBLIC_SUPABASE_URL` | URL gốc **Supabase**, không có `/auth/v1/callback` |
| App env `NEXT_PUBLIC_APP_URL` | Origin **app**, không có `/auth/callback` |

`NEXT_PUBLIC_APP_URL` là tên cấu hình đề xuất cho repo này, không phải yêu cầu bắt buộc của Supabase SDK. Chưa có consumer trong code hiện tại.

### 4.7 Khai báo biến môi trường, sau khi có code hỗ trợ

Tại root repo `/Users/trunglk/Documents/trung-github/eng-vocabulary`, coder sẽ cung cấp tài liệu/template biến. Bạn thêm các tên sau vào **`.env.local` đang được ignore**, giữ nguyên biến cũ, không ghi đè toàn file:

| Tên dự kiến | Lấy giá trị ở đâu | Công dụng |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase Connect → Project URL | Endpoint app kết nối |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Connect hoặc Settings → API Keys → Publishable key | Khóa công khai của app; quyền dữ liệu vẫn do session/RLS |
| `NEXT_PUBLIC_APP_URL` | Origin app đã chốt ở 4.1 | Dựng redirect theo allowlist |

Cấu trúc giá trị minh họa: URL Supabase = `https://PROJECT_REF_DEV.supabase.co`; app = `http://127.0.0.1:3102`. Không đưa secret thật vào ví dụ. MVP sync chạy theo session người dùng; **không cần secret/service-role cho CRUD thông thường**. Nếu sau này thêm xóa auth account qua admin API, biến backend riêng `SUPABASE_SECRET_KEY` chỉ được cấu hình khi có endpoint xác thực lại và kiểm tra quyền; không thêm trước cho tiện.

Tên publishable URL/key và server/client integration đối chiếu [Next.js quickstart](https://supabase.com/docs/guides/getting-started/quickstarts/nextjs). Sau khi sửa env phải restart server local; public vars còn cần build lại trước test production. Hôm nay chưa tạo `.env`/template/package/callback. Không sửa Settings Gemini để nhập OAuth client secret.

### 4.8 Tạo database cloud — chờ migration được review

**Chưa có SQL triển khai trong đợt này. Không tự tạo bảng rời bằng nút New table rồi bỏ qua RLS.** Khi coder bàn giao migration:

1. Kiểm tra đang chọn **project dev**. Mở **SQL Editor → New query**, dán nguyên migration phiên bản đã review; đọc bảng/chính sách bị tác động, bấm Run một lần theo hướng dẫn kèm migration. Hoặc dùng quy trình CLI migration khi đã thống nhất; không tự chạy cả hai cách gây lệch lịch sử.
2. Mở **Table Editor** để đối chiếu các bảng mục tiêu ở mục 5, cột owner/identity/revision và quan hệ. Mở **Authentication → Policies** hoặc mục **RLS policies** của từng table để kiểm tra RLS enabled + policy đúng owner.
3. Migration phải có unique owner+entity ID, dedupe mutation ID, foreign keys đúng owner, transaction sync, change log/cursor và quyền execute RPC. Không dùng policy `using (true)` cho dữ liệu riêng.
4. SQL Editor thường dùng quyền quản trị, nên nhìn thấy dữ liệu trong editor **không chứng minh** account A/B được cách ly. Coder phải chạy test bằng session A/B và anonymous theo 4.9.

Cách mở editor và RLS: [Tables and data](https://supabase.com/docs/guides/database/tables), [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security). Migration là nguồn schema duy nhất; app không tự tạo bảng public trong runtime. Lưu schema trong Git khi triển khai, không lưu mật khẩu/bản dump người học. Migration/rollback phải diễn tập trên fixtures trước; hướng dẫn [database migrations](https://supabase.com/docs/guides/local-development/database-migrations).

### 4.9 Kiểm tra manual sau khi code và schema sẵn sàng

1. Mở đúng origin app dev → `/settings` → **Tài khoản & đồng bộ** (mục dự kiến). Đăng nhập Google bằng Gmail thử. Trong Supabase **Authentication → Users**, xác nhận user mới/provider Google; không chép access/refresh token vào báo cáo.
2. Chọn một trong hai cách xử lý dữ liệu khách; nếu gộp, kiểm tra số bài/từ và chỉ báo ack. Không dùng hồ sơ thật để thử migration lần đầu.
3. Thiết bị/browser A tạo một bài mẫu Reading/Dictation, nhập draft và chờ “Đã đồng bộ”. B đăng nhập **cùng Gmail**, mở “Học tiếp”; đúng đề, câu, đáp án nháp, feedback đã lưu; không tạo AI mới.
4. A offline tiếp tục sửa, B online học tiếp. A kết nối lại: hai attempts độc lập đều còn; cùng draft xung đột có hai bản để chọn. Reload từng máy; kiểm tra số liệu không nhân đôi.
5. B đăng xuất rồi dùng **Gmail thứ hai**. Không thấy dữ liệu A; outbox A không xuất hiện trong tài khoản B. Thử deep link session A phải không đọc được. Coder kiểm tra thêm raw API/RLS, không chỉ giao diện.
6. Trong Table Editor chỉ kiểm tra record count/IDs của fixture và owner tương ứng; không lấy toàn bộ transcript làm log. Export/import fixture, delete và kết nối lại thiết bị offline phải không hồi sinh bản đã xóa.

Riêng News khi phần sync này đã được code: thêm một nguồn fixture trên A, sync rồi B thấy đúng nguồn; A xóa/reset trong lúc B offline, kết nối lại không phục hồi nguồn cũ. Bài đã học trước đó vẫn trong history/Học tiếp. Load more trên A không buộc B nhảy offset và không tăng progress; đổi ảnh hoặc lọc avatar không nhân đôi bài/đổi anchors. Đây là bước test tương lai, không phải tính năng hiện có.

Điện thoại không thể mở `127.0.0.1` của máy tính. Hai thiết bị vật lý cần **cùng một HTTPS test origin được cho phép**, thuộc quyền quản lý của bạn và được cấu hình như 4.4–4.7; không tự thêm IP LAN HTTP làm giải pháp OAuth/mic. Chuẩn bị domain/test hosting là bước riêng, không phải ủy quyền deploy trong yêu cầu này. Hai browser contexts local chỉ chứng minh logic một máy.

### 4.10 Khi chuyển sang production và khi gặp lỗi

Chỉ sau nghiệm thu và yêu cầu phát hành riêng: tạo Supabase production + Google client production, lặp các bước với domain HTTPS thật; không dùng dev callback/keys. Trong Google **Branding** điền homepage/privacy/terms URL thật theo yêu cầu console, authorized domains bạn sở hữu và xác minh domain nếu được yêu cầu. **Audience → Publish app** và **Verification Center** xử lý trạng thái production/brand review; publish không đồng nghĩa verification đã xong. Xem [Google brand verification](https://developers.google.com/identity/protocols/oauth2/production-readiness/brand-verification). Không đoán thời gian được duyệt.

Ở nơi host app, vào project **Settings → Environment Variables** để nhập biến production như 4.7 đúng environment rồi build lại khi được phép. Với Vercel đây là Project → Settings → Environment Variables; nếu dùng nơi khác theo tên tương đương. Không nhập secret vào biến public. Repo hiện không xác nhận nhà cung cấp triển khai cho yêu cầu này; phần này là hướng dẫn dự kiến, không thao tác cloud đã làm.

| Dấu hiệu | Nơi kiểm tra đầu tiên | Cách đối chiếu |
|---|---|---|
| `redirect_uri_mismatch` | Google → Clients → đúng client dev/prod | Callback Supabase đúng project, protocol/path/port và không sai dấu `/` |
| `provider is not enabled` / invalid client | Supabase Authentication → Google | Enable+Save; ID/secret từ đúng Google client, secret chưa bị thu hồi |
| Google từ chối tài khoản | Google Audience/Test users; Workspace policy | Tài khoản thử đúng, External phù hợp; xem nguyên nhân console, không mở thêm scopes |
| Login quay sai localhost/domain | Supabase URL Configuration + app env | Site URL, redirect allowlist và `redirectTo` cùng môi trường |
| Đã login nhưng không lưu cloud | RLS/policies/schema, sync error state | Account có quyền đúng owner/RPC, migration version đúng; không tắt RLS để chữa |
| Reload mất login | App callback/SSR refresh/cookies | Coder kiểm tra code exchange, PKCE cookie, origin; không tắt kiểm tra bảo mật |
| Máy mới thiếu giọng/API/audio | Settings thiết bị mới | Progress text sync và provider/device availability là hai việc riêng |

Chỉ báo lại tên project/dev/prod, domain/port dự định và bước nào xong nếu cần hỗ trợ; không gửi Client secret, DB password, secret key hoặc session token.

## 5. Hợp đồng đồng bộ và migration cần triển khai

### 5.1 Bảng mục tiêu và dữ liệu tương ứng

Tên bên dưới là **thiết kế dự kiến**, chưa tồn tại trên cloud; chốt và sinh một migration ở P0/P1. Giữ kiểu dữ liệu/version có validator; tránh một document toàn bộ tài khoản.

| Nhóm bảng dự kiến | Nguồn / quan hệ cần giữ |
|---|---|
| `learner_preferences`, `devices` | owner = auth user ID; preference allowlist, timezone, device ID ẩn danh |
| `news_sources` hoặc collection typed trong preferences | owner+normalized source URL, tên/metadata, ID ổn định, mutation revision/reset/delete tombstones; không chứa feed offsets/cards/cache |
| `learning_resources` | news/story/conversation/video/generated sentences, canonical hash/version, source/spec/material |
| `reading_records` hoặc bảng con Reading typed | schema1 + sessions/events/questionSets/contexts/reviews; FK material và saved words |
| `speaking_sessions`, `speaking_attempts` | schema2/questions/messages/drafts/mode; attempt IDs, reply/feedback revision và rubric; legacy payload recoverable |
| `dictation_sessions`, `dictation_checks` | schema1 material/learning, first-check evidence, counters và event mới; drafts theo session/segment |
| `words`, `flashcards`, `word_practice`, `pronunciation_attempts` | ID remap, scheduling baseline, rating events, viết câu/đoạn, legacy score snapshots |
| Skills entities | đầy đủ assessments/profiles/roadmaps/revisions/exercises/contents/attempts/checkpoints/activity; không sync generation leases |
| `learning_events`, `sync_mutations`, `sync_changes`, `sync_conflicts` | nguồn feature+record/event ID duy nhất, immutable evidence, owner, revision, ordered cursor, tombstones, retry dedupe |

Kích thước Reading/Speaking record tăng theo phiên; có thể phân rã bảng con/chunk theo session nhưng giữ schema/hash/IDs và prevalidate graph. Batch bounded, material references được ack trước progress phụ thuộc. Không gửi cả backup JSON sau mỗi lần gõ. Aggregates có source/rule version, derive lại được; không là nguồn chân lý riêng.

### 5.2 Giao thức và chính sách conflict

Luồng: **local scoped transaction (record+event+outbox) → hiển thị lưu máy → push session user → server commit+ack → local ack → pull thay đổi bằng cursor → atomic apply+cursor**.

- Server xác thực session/claims; lấy owner từ token đã verify, không nhận client userId làm thẩm quyền. RLS + ownership các references/RPC. Next16 dùng SSR proxy/session refresh theo SDK lúc triển khai; không lấy raw cookie/getSession làm bằng chứng xác thực. Endpoint private trả no-store, không vào CDN/SW shared cache.
- Mutation UUID ổn định, unique `(owner, mutationId)` và canonical IDs; mất ack/retry không nhân đôi. Local revision/lease epoch không được dùng như global cloud revision.
- Cursor theo thứ tự commit đáng tin cậy của server; không dùng đồng hồ máy, timestamp polling hoặc auto-increment cấp trước commit mà không giải quyết reorder/holes. Test transaction A/B commit ngược thứ tự, phân trang không bỏ record. Realtime chỉ báo có thay đổi, cursor vẫn phục hồi được khi disconnect.
- Attempt input đã commit/first checks/read-review events giữ identity; feedback/reply tới muộn là revision/enrichment gắn đúng attempt, không coi toàn bộ SpeakingAttempt immutable rồi từ chối feedback hợp lệ. Feedback mới giữ rubric/source/history thay vì ghi đè điểm cũ vô dấu vết.
- Hai máy có attempts khác nhau: hợp cả hai. Cùng Reading first answer hoặc Dictation first check có payload khác nhau: giữ conflict branch, không chọn câu đúng hơn/giờ máy sớm hơn để sửa first-pass. Cùng draft sửa từ cùng base: giữ hai nhánh để người học chọn; không silently last-write-wins.
- Reading `isRead` có thể true→false: read mark event order/revision quyết định, không OR hoặc max(percent). Coverage/active intervals khác bookmark vị trí hiện tại. Dictation manualComplete không thay measured first-pass/correctness.
- Giữ assistance monotonic. Dictation first snapshot và checks/hint hiện là aggregates, khi nhiều máy cùng tăng phải dùng operation IDs/baseline+delta; `max(checks)` làm mất lượt, `sum(checks)` nhân baseline. Không gọi schema hiện có là full answer event history.
- Saved-word dedupe case-insensitive theo normalization hiện hành, remap mọi word references; có xung đột nghĩa/notes thì preserve versions. Rating events derive trọng số có thứ tự xác định; không đổi weighted-random hoặc reset scheduling.
- Tombstones sync cho Reading/Dictation/Speaking/words và scope xóa. Offline/backup cũ không tự hồi sinh; khôi phục phải là thao tác riêng có version. Xóa account thu hồi upload, xử lý các thiết bị trở lại sau đó; nêu rõ giới hạn bản local còn offline.
- Pending stream/generation/feedback khi đổi máy chỉ trở thành trạng thái cần retry, không gửi lại provider hoặc auto-bill. Không sync runtime lease khiến máy khác mắc kẹt read-only.
- Outbox owner bất biến; token expire dừng push giữ queue. Switch/logout hủy request, đổi scope epoch; response A muộn không hydrate B. Reconnect/focus/foreground/manual retry đều chạy cùng idempotent worker, không trông cậy iOS background task.

### 5.3 Migration và backup

1. Inventory source version thật; backup fixture trước. Migrate v1/v2/v3 additive, schemaVersion Reading1/Speaking2/Dictation1 không bị nhầm với DB version. Không gọi `deleteDatabase`, reset, clear histories để chữa lỗi.
2. Manifest theo source kind+ID+hash, chuyển canonical localStorage records vào scoped IDB bằng batch có marker/transaction. Giữ nguyên bản gốc recoverable; chỉ mark batch complete sau commit. App restart tiếp tục được, corrupt/quota/blocked không giả thành công.
3. Guest adoption cần lựa chọn rõ; ID remap nhất quán mọi graph, preview counts và backup; không gắn dữ liệu unscoped của người khác vào Gmail mới.
4. Backfill event từ evidence thật với deterministic source ID. IPA map/legacy histories không có chi tiết thì lưu snapshot, không tạo phút, streak, attempts hoặc điểm giả. Reading/Skills events có sẵn không được cộng lần hai khi chuyển projection.
5. Backup hiện là envelope v2 + optional feature schema; bản mới nhận cả v1/v2 hiện tại, schema target được chốt trong migration riêng. Phải sửa Speaking import hiện chỉ thêm ID chưa có và xóa tombstone khi nhập; đây chưa là merge cloud hợp lệ. Giữ Reading spans/word remap, Dictation first-check invariant và Skills revision.
6. Export chỉ scope hiện hành; prevalidate toàn graph trước writes; báo partial commit thật vì legacy adapter còn nhiều storage. Token/keys/password/cursor/outbox/runtime jobs không đi vào backup. Khôi phục sinh outbox mới theo owner đã xác nhận, không replay queue từ file.
7. Giữ audio backup limits hiện hành (5MiB mỗi Blob/25MiB tổng, file import tối đa50MiB) trừ khi có quyết định đổi rõ; cloud không mặc nhiên upload audio trong backup.

## 6. Tiến bộ và cổ vũ: dùng dữ liệu mới hiện có

Tách **nỗ lực đã lưu**, **mức hoàn tất**, **bằng chứng năng lực**. Câu sai/draft/phiên dở vẫn được ghi nhận; không cần xong bài mới được nhìn thấy việc mình đã làm.

- Reading: dùng `sessionScore`, activity union/attribution và `readingStatistics` hiện có. Tách explicit read mark, hiểu bài lần đầu độc lập, retry/help/repeat exposure, cloze, context review; report question rời denominator. Gợi ý tăng mức vẫn cần ba bài khác nhau đủ điều kiện và người học chấp nhận; không biến thành thay Skills CEFR tự động.
- Dictation: dùng first-pass không trợ giúp, corrected/helped/unanswered theo grader hiện hành; review giữ first checks. Lưu count hiện có nhưng chưa có full attempts/time/replay thì hiển thị chưa đo; chỉ đo từ bản triển khai sau.
- Speaking cả ba mode: dùng question/attempt coverage, typed/speech source, hints, completionReason và text feedback cùng rubric/model. Giữ chấm cuối buổi, phân biệt pending/unavailable/unscored. Mic transcript hoặc text rubric không thành điểm phát âm/fluency âm học; `speaking-audio-assessment.ts` chỉ là integration boundary chưa có provider được wire vào chat.
- Từ: đã gặp → lưu → ôn tự đánh giá → dùng trong context có evidence là các trạng thái khác nhau. Flashcard Easy không phải objective correct; LanguageTool fail/substring không award “dùng đúng từ”.
- Skills: tái sử dụng assessment/profile/attempts/version hiện có. Activity hiện completion-only; thêm intervals bài dở và attribution riêng, tránh tính lại cùng phút qua cả feature adapter và generic event.

Phút toàn app là union intervals đã commit trên cùng timeline, gắn đúng learner; không tổng các con số feature dễ trùng. Reading đã đo focus/visibility/idle; mở rộng timer cho Dictation/Speaking/writing theo mode, trừ hidden/pause/provider wait/unattended replay. Không suy phút từ thời lượng đề/video hoặc `updatedAt-createdAt`. Offline clock skew phải được phát hiện/gắn chất lượng, không tự cộng các interval vô lý.

Streak đề xuất: ≥5 phút chủ động hợp lệ hoặc một đơn vị bài tập có nộp không skip; thống nhất định nghĩa unit theo feature trước code. Mở trang, tra một từ hay tự mark read vẫn lên timeline nhưng riêng chúng không tạo streak. Timezone là preference đã lưu, giữ UTC gốc, đổi timezone có giải thích. Rule mới có version/coverage ngày áp dụng; không backfill ngày học từ snapshot mơ hồ.

`/skills/progress`: tổng quan tuần + Học tiếp + nhóm Reading/Listening/Speaking/Vocabulary/Writing/Skills + timeline drill-down. Không trộn thang IELTS, rubric text, IPA similarity, cloze thành một điểm tiếng Anh chung. Chưa đủ mẫu so sánh thì hiện chưa đủ dữ liệu; không claim CEFR từ vài lượt.

Ví dụ chỉ hiện khi có evidence: “Bạn vừa sửa đúng thêm 2 câu nghe”, “Bạn đã quay lại bài đang dở”, “Tuần này bạn ôn 4 ngữ cảnh”, “Bạn đã hoàn tất một buổi Opinions”. Huy hiệu có ruleVersion/evidence IDs và dedupe. Cổ vũ ngắn sau commit/cuối buổi, không popup mỗi click, không phạt ngày nghỉ; Pami/âm thanh opt-in/reduced motion giữ quy tắc hiện hành. MVP dùng template, chưa cần AI để viết lời khen.

## 7. Thứ tự làm sau khi duyệt phạm vi

Ước lượng lại **24–37 ngày công** cho một người quen repo, sơ bộ chứ không cam kết bàn giao. Nền local mới đã tiết kiệm phần xây runner, nhưng account partition, migration và sync vẫn cần làm đúng. Không cộng lại effort nâng cấp Reading/Speaking/Dictation đã triển khai; thời gian Google review/domain/thiết bị bên ngoài không nằm trong ngày công.

| Giai đoạn | Việc thực sự còn làm | Ngày công | Điều kiện qua |
|---|---|---:|---|
| P0 | Chốt baseline/schema/ownership/metrics, kiểm tra manual4.1–4.6, fixtures và API/sync contract | 2–3 | Quyết định scopes, merge/first-check conflict, env/dev domain; chưa cần live dữ liệu thật |
| P1 | Scoped canonical IDB, migration material+sessions+Skills/words, outbox+backup+recovery; giữ adapters schema hiện có | 6–9 | Upgrade/reload/rollback/partial import/owner isolation pass; atomic local+outbox thực sự |
| P2 | Bổ sung **phần còn thiếu**: News, flashcard review, word writing, IPA history, timers/replay/check events | 4–6 | Mỗi family có save/resume/evidence; không xây lại Reading/Dictation/Speaking UI |
| P3 | OAuth callback/SSR/account UI, SQL/RLS/RPC, push/pull/conflicts/tombstone, hai account/thiết bị | 6–9 | Auth dev+sync synthetic, no cross-account leakage; manual4.7–4.9 |
| P4 | App-wide selectors/dashboard/Học tiếp/cổ vũ, integrate summaries | 3–5 | Metric đúng source/denominator, no duplicates/fake progress, mobile/zoom/theme |
| P5 | Fault injection, migration/backup/RLS regression, production journey/local handoff | 3–5 | Các gates mục8; live/device/HTTPS còn thiếu ghi riêng |

Lát cắt đầu: **một Reading record/schema mới đang có → scoped IDB → queue/ack → cùng account trên browser thứ hai → đúng story/contentHash/bookmark/answer events**. Dùng sample có sẵn, không phát sinh AI call. Sau đó phủ Dictation, Speaking, Skills và những family còn thiếu. P2 có thể thực hiện phần News riêng, không lấy News làm bằng chứng Reading sidecar đã sync.

File chính: `services/storage.ts`, `readingLearningStorage.ts`, `readingStorage.ts`, `speakingStorage.ts`, `dictationStorage.ts`, `dataTransfer.ts`, `lib/backup.ts`; `lib/reading/*`, `lib/speaking-learning.ts`, `lib/dictation/*`, `lib/learning/*`; hooks `useReadingSession`, `useSpeakingSession`, `useFlashcards`, `useIPAScores`; Workspaces mới thay vì sửa page wrapper cũ. New auth/sync modules, `/auth/callback`, Next16 proxy, account controls và SQL migrations chỉ được tạo ở task implementation. Không dùng legacy ChatInput/ArticleReader làm chỗ sửa persistence của Speaking/Practice Reading mới.

MVP gồm mọi family có dữ liệu text/material/progress sync và account-safe backup/resume. Hoãn cloud recordings, AI weekly coach, push reminders, realtime voice provider mới, đổi flashcard scheduling, public leaderboard. Không có push/deploy/merge/main change từ kế hoạch này.

## 8. Acceptance trước khi nói đã xong

- **Baseline đúng:** code mới nhất/hash/DB version và feature validators được xác nhận trước migration. Không dùng evidence16/10 nếu hashes đã đổi. Chạy các test hẹp hiện có về Reading/Dictation/Speaking/Skills trước khi mở rộng theo data/shared risk.
- **Từng family:** start→draft/hoạt động→local save→reload→cloud ack→máy mới resume→summary/progress→backup restore; riêng story/conversation/news, YouTube/generated/sample, ba speaking modes, IPA/word-writing/flashcards và chín Skills runners. Giữ các archive/deep links mới.
- **Reading:** exact UTF-16/hash, immutable first answers, report/help/retry/review, mark/unmark, word/context transaction, takeover/read-only và late job/tombstone. Không cộng lại snapshot và events.
- **News mới:** nguồn add/delete/reset/offline merge/backup đúng owner, mặc định rỗng; source ID khác nhưng URL giống không nhân đôi. Giữ partial-source retry/pagination12/300/dedupe; feed state không sync/đếm học. Resource mở được ngoài cửa sổ listing300; deep link cần hydrate đúng material; cache hai key không làm giả history, detail response A không ghi vào B. Avatar cleanup/parser version không phá canonical spans hoặc xóa editorial images; xóa nguồn không xóa bài đã học.
- **Dictation:** first+assistance/check counts không giảm hoặc nhân baseline; draft/bookmark/view/review/manual mark đúng; bài không có video timing giả; lỗi save không advance; không revive delete.
- **Speaking:** schema2/legacy không tự rewrite khi chỉ đọc; draft/source/hints/attempt IDs, cuối buổi/Continue/pending/unavailable/rubric; feedback muộn đúng attempt; no raw-audio claim. Save khi không có Web Locks hiện fail rõ, migration target phải bỏ phụ thuộc bắt buộc đó mà vẫn chống stale write.
- **Sync:** lost ack, timeout, retry, request reorder, out-of-order server commit, pull pagination, offline hai máy cùng draft/first checks, clock skew, dependency material, schema cũ, token revoked và reconnect. Giữ conflict branch thay vì chọn điểm cao hơn.
- **Identity/security:** RLS anonymous/A/B cho read/insert/update/delete/RPC/cross-owner FK; logout A→B→guest, URL direct, outbox/late response, cache/audio/sidebar/backup. SQL admin view không thay thế session-based tests.
- **Storage/backup:** v1/v2/v3 upgrade, corruption/quota/blocked/abort, crash giữa batch, ID collisions/word remap, import lặp, first-evidence conflicts/tombstones, credential sentinel vắng mặt và partial failure trung thực.
- **Metrics:** intervals overlap/two tabs/two devices, paused/hidden/idle/provider wait, unfinished session, timezone/DST/midnight, assisted/skipped/unscored, badges/rule version/dedupe. Không sinh lịch sử trước khi instrumentation có mặt.
- **UI:** shared Popup/Switch, CSS owner + `npm run check:css`, một hành động chính, inner screens+200%zoom+bốn theme, long/loading/error/offline/conflict; focus/mobile keyboard/safe area/audio cleanup.
- **Bằng chứng:** docs-only revision hiện tại chỉ check docs/link/diff. Implementation sau này chạy data/unit/typecheck/lint và production integration phù hợp [VALIDATION](../../ai/VALIDATION.md); build/mock không chứng minh Google live, physical two-device/mic hoặc HTTPS PWA.

Yêu cầu code tiếp theo đã được thực hiện trong [task implementation](../learning-cloud-sync/task_plan.md). Dùng [ENV-SETUP.md](../learning-cloud-sync/ENV-SETUP.md) để cấu hình theo tên biến, migration và UI đã có; mục4 ở đây giữ bối cảnh thiết kế. Các bước live Google/hosted Supabase/hai máy thật chỉ được nghiệm thu khi chủ project cấu hình và chạy manual.
