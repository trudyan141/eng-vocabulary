# Kế hoạch làm lại CoachMyEnglish

**ĐÃ ĐƯỢC USER DUYỆT · 15/10/2026 · v3 — Chibi School Club + Pami Kitten.** Bộ thực thi cho Codex: [START](../../ai/START.md), [phạm vi và quyết định](../approved-rebuild-v3/task_plan.md), [task ledger duy nhất](../approved-rebuild-v3/tasks.json). Audit/prototype đã xong; app thật triển khai theo các task, không coi bằng chứng prototype là nghiệm thu feature.

Điểm cần sửa trước tiên là nối được **đánh giá → lộ trình → bài tập thật → kết quả đã lưu → buổi tiếp theo**. Sau đó đưa mọi trang cũ/mới vào cùng một hệ thiết kế và giữ hiệu năng mobile bằng phép đo. Đổi màu, thêm mascot hay cài thêm skill không tự giải quyết phần đứt của luồng học.

Tài liệu đi kèm: [phát hiện có bằng chứng](findings.md), [toàn bộ routes](source-map.md), [skill/references GitHub](skills-and-references.md), [mobile baseline](performance.md), [prototype tương tác](design-review.html).

## 1. Kết luận từ source và browser

Inventory gồm 145 file, 26 pages, 12 APIs; đã truy vết các boundary trọng yếu và kiểm browser app thật. Những vấn đề ưu tiên:

- Roadmap không tạo bài khi bấm; chỉ dẫn theo `type` tới một số câu mẫu cố định. API “exercise” hiện là chấm bài, không phải tạo bài.
- Fallback có 4 tuần dù quảng bá 8; chưa có phiên học từng ngày/60 phút, completion/unlock/checkpoint của training.
- Chín loại bài trong plan cũ không có chín renderer. Một số loại bị đổi sang bài khác hoặc màn trống.
- Chấm điểm rỗng vẫn thành công ở fallback; pronunciation/fluency gán từ transcript; tiến độ/badges/before radar chưa từ dữ liệu thật.
- Theme dark/palette không đổi màu thực tế; mobile nav mất Dictionary/Settings; SSR và browser storage gây hydration mismatch.
- Docs và test báo hoàn thành nhưng chưa kiểm tra luồng mới. Tài liệu design cũ và CSS manga hiện tại đang mâu thuẫn.

Chi tiết source/reproduction ở findings, không lặp lại raw log ở đây. `npm run check` pass 14 tests không đồng nghĩa tính năng Skills đã đạt. Một E2E desktop navigation đã chạy và fail vì kỳ vọng 5 links trong khi source có 7.

## 2. Phạm vi cần giữ

Giữ các route và dữ liệu đang dùng: Dictionary, My Words, Flashcards, bài tập theo từ, News/Reading/reader, Daily Dictation, Speaking Roleplay/Opinions/Custom Q&A, IPA, provider settings, backup/import, audio cache và PWA. Không thay thuật toán ôn tập chỉ vì sửa CSS.

Giữ IndexedDB `vocabulary-app` và keys history hiện tại bằng migration additive; không reset browser data. Không push/deploy/merge trong kế hoạch local. Những phần đã có ích như shared SettingsProvider, request deadline của Dictionary, TTS cancellation và credential stripping tiếp tục được tái sử dụng.

Target mặc định theo brief cũ: 60 phút/ngày, lộ trình 8 tuần, Listening và Speaking hướng tới B2. Đây là mục tiêu học, không hứa chắc đạt level sau 8 tuần; không tự nâng target lên C1/C2 vì kết quả assessment. Ưu tiên thích nghi theo từng kỹ năng, không ép một “overall” làm mất chênh lệch nghe/nói.

## 3. Workflow tài liệu cho Codex và Antigravity

Repo đã có router, task checkpoints và project-maintenance. Vấn đề chính là thiếu contract của feature mới, evidence không gắn revision và “done” theo file inventory. Nên chỉnh hệ thống này cho đúng trước khi thêm framework khác.

### Cấu trúc thực thi

```text
AGENTS.md                         invariants, local boundary, entry pointer
.agents/skills/project-maintenance/
  SKILL.md                        router workflow ngắn, dùng chung hai host
docs/
  README.md                       index theo câu hỏi/tính năng
  ai/
    START.md                      tìm đúng task, diff và contract
    SOURCE-MAP.md                 route → feature → storage/provider/test
    workflow.mjs                  read-only next/context/check/fingerprint
    VALIDATION.md                 loại thay đổi → checks + acceptance
  features/
    assessment.md                 đo gì / không đo gì / draft / retest
    roadmap.md                    identity, budget, revision, generation
    training.md                   9 loại bài, chấm, checkpoint, completion
    progress.md                   event-derived metrics và adaptation
    vocabulary.md ...             contracts cũ được cập nhật khi bị tác động
  design/
    system.md                     nguồn tokens/components/states duy nhất
    references.md                 ảnh/reference đã chọn + quyết định áp dụng
  work/<task-id>/
    task_plan.md                  scope, acceptance và approval hiện hành
    findings.md                   evidence bền vững, failed hypotheses
    progress.md                   điểm resume ngắn, một next operation cụ thể
    tasks.json                    ledger duy nhất: dependency/status/evidence
    route-coverage.json           route → owner task → acceptance (không status)
    packets/W0.md … W5.md         contract chia theo task, load đúng section
  archive/                        lịch sử; không auto-load lúc bắt đầu
```

Không tạo tracker thứ hai song song. Trong repo này dùng `docs/work/<task-id>` đang có; nếu sau này muốn chuyển sang beads, làm một migration tracker riêng rồi bỏ trạng thái trùng, không vừa beads vừa checklist sống ở nhiều nơi. OpenSpec/GSD không phải điều kiện để làm việc trơn tru.

### Vòng làm việc bắt buộc về kết quả

1. Xác định project/task/user scope, branch/HEAD/diff. Không chọn “task gần nhất” chỉ vì checkpoint mới hơn.
2. Đọc root/router + progress task + một contract liên quan; `rg` tìm code và callers. Full inventory chỉ refresh khi cấu trúc thay đổi, không đọc 145 files mỗi bug.
3. Bug: reproduction → hypothesis phân biệt → sửa boundary. Feature: dựng một đường đi có thể chạy được từ UI đến persistence; không đóng phase theo số file vừa tạo.
4. Chạy checks đúng rủi ro. Lưu evidence tuple: source/dependency/config revision hoặc dirty diff fingerprint, command, fixture/profile, result, path, các phần chưa test. Chỉ dùng lại check pass khi inputs còn khớp.
5. Cập nhật contract khi hành vi đổi. Checkpoint ghi goal/decisions/files/checks/failures/next action; không copy chat hoặc full logs.
6. Sau compaction hoặc chuyển host: đọc checkpoint, kiểm diff và source liên quan, tiếp tục next action; không làm lại investigation đã có bằng chứng còn hợp lệ.

Root/router/checkpoint mục tiêu khoảng 4–8KB cho một lần resume thông thường; số byte là proxy, không phải token chính xác. Skill chỉ load khi có nhiệm vụ phù hợp. Chưa hứa tiết kiệm X% token. Khi host có usage, so tổng token/tool/retry đến lúc feature được nghiệm thu; không tối ưu một prompt ngắn rồi phải dò lại nhiều lần.

Acceptance workflow: một lượt task mới và một lượt resume trên **cả Codex lẫn Antigravity**, chỉ từ entry/checkpoint, phải tìm đúng next action và không chạy lại check cũ vô cớ. Kiểm discovery `.agents/skills` trong host thật; không coi file hợp lệ là Antigravity đã chạy được. Không dùng hooks inject toàn transcript hoặc đọc lại mọi plan sau mỗi thao tác.

## 4. UI v3 — Chibi School Club + Pami Kitten

Yêu cầu mới nhất: **giữ layout structure đã duyệt**, thay toàn bộ theme/color/style bằng hướng chibi tươi sáng, hấp dẫn với trẻ em/học sinh. Hướng Language Studio/violet workspace ở v1 đã bị từ chối về visual. [UI update chi tiết](chibi-ui-update-vi.md) là reference mới cho section này.

Đề xuất **A — Nắng Mật Ong**, trong hệ Chibi School Club: Pami mèo chibi kem với đầu lớn, má hồng, tai nghe tím và nơ bạc hà; shape tròn mềm, nút có đáy nổi, màu nhóm tính năng nhất quán. Lấy học sinh8–16 tuổi làm giả định visual ban đầu; không thay target B1/B2 hoặc biến app thành chương trình mầm non.

Prototype tương tác vẫn có11màn và cùng navigation/layout. Ba palette sáng và một quiet dark dùng chung components; đây là các theme trong một hệ thống chibi, không phải bốn cấu trúc sản phẩm khác nhau. **Dữ liệu, AI, audio và persistence trong prototype đều là minh họa; không gọi là feature đã sửa.**

| Theme | Màu nền / hero | Nút chính / chữ | Accent / wash |
|---|---|---|---|
| **A · Nắng Mật Ong**, mặc định đã duyệt | `#FFFDF4` / `#FFF1C6` | `#FFC764` / `#593B12` | `#7550B4` / `#F0E7FB` |
| **B · Vườn Hoa Anh Đào** | `#FFFAFC` / `#FFEDF4` | `#FFBBD0` / `#702A4C` | `#A54478` / `#FCE4F0` |
| **C · Mây Bạc Hà** | `#F6FDFF` / `#E5F8F0` | `#9CE3C9` / `#245F50` | `#256C84` / `#E0F3FA` |
| **D · Đêm Đom Đóm**, tuỳ chọn | `#29243E` / `#4D3D55` | `#FFCE7C` / `#5D3912` | `#E5C6FF` / `#4D3D62` |

Ink sáng `#44365D`, muted `#756882`. Dùng chữ tối trên pastel; không chữ trắng trên vàng/hồng nhạt. Cặp màu phải test contrast thật. Rounded SVG icon + label cho navigation; sticker/illustration mang tính trang trí và không thay semantics.

Type: **Nunito variable**, Vietnamese/Latin self-hosted, một family dùng xuyên hệ thống; prototype có52.192bytes WOFF2 và OFL license. Body/input app thật16–18px, control14px+, metadata12px hạn chế, heading26–32px/800–900; reader18px/line-height1.8. IPA có fallback glyph được kiểm lại. Không giữ font corporate làm chủ đạo hoặc thêm nhiều family chỉ để dễ thương.

Giữ spacing4/8/12/16/24/32 và main/sidebar/grid đã duyệt. Button radius14–16px, outline2px + base3–4px; panel20–26px, shadow đáy mềm. List bài học vẫn là hàng có thứ tự rõ, không mọi vùng đều thành candy card.

Pami mới là mèo kem, tai nghe tím, nơ bạc hà. Atlas đã generate đủ9biểu cảm: idle/hover/love/listening/correct/retry/complete/reminder/thinking; avatar cận mặt và favicon review dùng cùng identity. Dùng [design system được duyệt](../../design/system.md) và [matrix interaction](motion-sound-mascot-vi.md) làm nguồn triển khai; không dùng lại hình gấu trúc đỏ hay phần mô tả8poses cũ. Hình lớn khoảng220–245px desktop/106–126px mobile; lesson pose nhỏ, không che input/CTA. Bộ icons PWA thật vẫn thuộc W4.

Reference: [Duolingo character design](https://blog.duolingo.com/building-character/), [Studycat](https://studycat.com), [Lingokids brand](https://lingokids.com/blog/posts/lingokids-new-brand-identity-kids-entertainment), [React Kawaii](https://github.com/elizabetdev/react-kawaii), [daisyUI](https://github.com/saadeghi/daisyui). Stars/maintenance và quyết định áp dụng ở [UI update](chibi-ui-update-vi.md); không cài thêm cả UI framework chỉ vì thích một theme.

### Điều hướng mới, giữ URL cũ

Desktop: Hôm nay, Lộ trình, Phòng luyện tập, Sổ từ, Tiến bộ; nhóm phụ Tra từ, Đọc/nghe, Hội thoại/IPA, Cài đặt. Mobile: Hôm nay / Lộ trình / Luyện tập / Từ vựng / Thêm. Tra từ luôn có shortcut ở header; Thêm mở được mọi feature phụ, Progress và Settings bằng keyboard/touch.

`/` vẫn là Dictionary để giữ deep links. Brand/Home dẫn `/skills` (Today) như source hiện tại; không đổi nghĩa route âm thầm. “Courses & CEFR” đổi thành tên thực “Kiểm tra trình độ”, đặt trong profile/More; Roadmap có mục điều hướng riêng. Focused lesson có Back + trạng thái saved, giảm chrome; thoát vẫn về đúng plan/day.

```text
Today                         Roadmap                        Focused lesson
Buổi học đang dở              8 tuần → ngày cụ thể           Quay lại / Đã lưu
Tiếp tục ngay                 Bài đã có / Cần tạo            Mục tiêu + câu hiện tại
4 phần / tổng 60 phút    →     Tạo bài & học             →    Audio / input / phản hồi
Sổ từ + công cụ cũ             Progress thật                  Lưu kết quả → bài tiếp
```

### Bao phủ toàn bộ UI

[26 route entries](source-map.md) là danh sách scope, không có nhóm trang cũ nào được phép bỏ qua. Mỗi nhóm cần đầy đủ loading/empty/error/disabled/success/focus/offline/provider-unavailable states:

| Nhóm màn | Công việc UI/UX |
|---|---|
| Shell / favicon / metadata | Token light/dark/system/palette; contrast; drawer/dock; brand mark từ avatar mới, kiểm 16/32px, Apple/maskable; tên thương hiệu thống nhất trong các layout/manifest |
| Dictionary / word exercise | Search state rõ; result tới sớm; optional translation không khóa; save → practice; nghĩa/ví dụ/phát âm dễ đọc |
| Vocabulary / My Words / Flashcards | Search/filter; nghĩa và context; touch actions; card flip/rating rõ; giữ review semantics; âm thanh không đè nhau |
| Practice / Reading / News | Hub mới giữ mọi lối vào; reader typography, toolbar gọn; lookup sheet mobile; cloze không mất article; history và current position |
| Dictation | Player/audio controls trong reach; transcript đoạn, input, diff feedback; mobile keyboard không che Check/Next; history mở bằng drawer |
| Speaking / Roleplay / Opinions / Q&A / IPA | Một bố cục hội thoại; transcript có thể sửa; status listening/thinking/speaking; mic control có label; focus trap/dialog; lịch sử không biến mất |
| Assessment / Results | Device check, draft/resume, rubric và confidence; chỗ chưa đo không vẽ điểm; CTA đi thẳng buổi đầu |
| Roadmap / Training | Week/day/list rõ trạng thái; từng bài mở đúng identity; generation/retry/offline có đường tiếp tục; không “Bắt đầu” vào màn trống |
| Progress / Settings | Tất cả stats từ dữ liệu thật; thiếu history có empty state; settings gọn, đổi theme phủ app, key/status/data/audio dễ tìm |

Motion chibi: một lần Pami chào ở Today; phản hồi tap ~100–150ms, expand/feedback ~200–280ms; ưu tiên opacity/transform; không chờ animation mới làm được bài. `prefers-reduced-motion` phải điều khiển cả Motion/RAF/confetti, không chỉ CSS. Sound default tắt hoặc theo lựa chọn user; không phát khi chuyển nav. Không idle canvas loop, cursor sparkle hoặc WebGL toàn app. Pami là điểm nhận diện và companion có ngữ cảnh; trong bài luyện chỉ dùng pose nhỏ, không lấn audio/input. Phản hồi sai có hướng dẫn, không rung màn hoặc dùng streak để gây áp lực.

Phần bổ sung theo review mới: [Pami Kitten, interaction và sound v3](motion-sound-mascot-vi.md) gồm9biểu cảm đã generate, avatar mới, trigger/copy, matrix11màn, sound opt-in và acceptance UI-MASCOT-02 tới UI-ROUTES-06. Prototype đã chạy5câu với đúng/sai/retry/complete; đây là minh họa tương tác, chưa sửa pipeline học thật. W2 đưa phản hồi/audio lifecycle vào đường học đầu tiên; W3/W4 nhân rộng theo renderer/routes; W5 kiểm motion/audio/mobile cùng performance thật. Không dùng SVG Pami cũ để triển khai.

## 5. Thiết kế lại vòng đời học tập

### 5.1 Assessment có giá trị sử dụng

- Device/audio check theo thao tác user; không tự xin mic. Không có mic vẫn có typed practice được ghi rõ là chế độ text.
- Listening bank có item IDs, version, skill tags, answer key và audio/source hợp lệ. Chọn câu thích nghi theo khả năng đúng/sai có giới hạn, coverage và stopping rule; chỉ gọi là CAT/IRT sau khi có calibration phù hợp. Không tiếp tục gọi chuỗi 9 câu cố định là adaptive CAT.
- Speaking lưu task/response/rubric/evaluation version. Transcript cho vocabulary/grammar/task completion; pronunciation/rhythm cần evidence audio/timing thật. Không có evidence thì hiển thị “Chưa đo”, không random/word-count giả làm CEFR.
- Kết quả là ước lượng kỹ năng, giải thích điểm mạnh/yếu dựa câu đã làm. Không luôn chẩn đoán cùng một “passive-active gap” cho mọi profile.
- Draft từng bước lưu được; reload/quay lại không mất. Retest **append history**; profile cũ và roadmap đang học không bị thay âm thầm. Các kết quả legacy giữ lại, đánh dấu cách đo cũ thay vì tự coi đã xác thực.

### 5.2 Curriculum đầy đủ, tạo bài khi bắt đầu

Lưu metadata đủ **8 tuần × 7 ngày**. Mỗi ngày có 4 khối tổng 60 phút: nghe ý chính 10, nối âm/dictation 15, shadow/sprint 15, active vocabulary/sentence/roleplay 20. Hoán đổi loại bài theo yếu điểm và ngày review nhưng luôn đúng budget. Tách thời gian dự kiến khỏi active study time thực tế. Chu kỳ cuối tuần xem lại, midterm tuần 4, retest cuối kỳ; không tự thêm ngày hoặc khoá vĩnh viễn vì bỏ một ngày.

Mỗi link mang `roadmapId`, `revisionId`, `dayId`, `exerciseId`; `type` lấy từ record đã validate, không ép bằng cast URL. Giữ deep link `?type=` cũ bằng adapter vào standalone practice; unknown type có lỗi hữu ích.

Khi bấm **Tạo bài & học**:

1. Resolve đúng exercise spec/profile revision/word set; nếu đã có nội dung validated thì mở ngay và resume.
2. Nếu chưa có, tạo một generation request có key ổn định. UI hiện “Đang tạo bài…” + cancel/retry/reason. Chặn double tap và tab trùng bằng shared lease/Web Locks có fallback IDB.
3. Backend generation trả typed content đúng loại bài, độ khó, câu hỏi/answer/rubric/audio script, model và version. Runtime validate trước khi persist; không đánh dấu ready chỉ vì parse được JSON.
4. Lưu content/asset metadata thành công mới mở runner. Lỗi key/quota/provider/timeout/schema/storage có state riêng. “Thử lại” giữ phần đã thành công, không tạo lại cả tuần.
5. Không key: mở bài curated phù hợp nếu có và ghi rõ nguồn; hoặc hướng dẫn cấu hình AI. Không tráo bài mẫu cố định dưới nhãn cá nhân hóa.

Không pre-generate cả 56 ngày. Có thể chuẩn bị một bài tiếp theo khi idle/network tốt và có budget, không bắt buộc. Nội dung đã dùng giữ ổn định, không bị response cũ ghi đè sau retest/revision.

### 5.3 Chín loại bài phải thực sự chạy được

| Type | Nội dung đầu vào / hành vi tối thiểu | Hoàn thành có bằng chứng |
|---|---|---|
| `speed_listener` | Audio script + nhiều tốc độ + câu gist/detail | Câu trả lời, score và trạng thái các lượt nghe lưu lại |
| `connected_speech` | Audio + target chunks + câu chuẩn + giải thích | So sánh câu nhập theo normalization/alternatives; không chỉ mở đáp án |
| `dictation_pro` | Audio/segment/timecodes + transcript hợp lệ | Chấm từng đoạn, sai khác và câu đã hoàn tất lưu lại; tái dùng Dictation boundary |
| `vocab_in_context` | Đoạn/audio + target words/cloze/context questions | Đáp án và giải thích đúng ngữ cảnh, không chuyển nhầm sang video form |
| `shadow_master` | Audio mẫu, chunk/timing, record/replay | Audio/text evidence phân biệt; score chỉ cho phần đo được; không default 80 |
| `speaking_sprint_432` | Một topic, 3 vòng 4/3/2 phút, timing thật | Lưu từng vòng và response; feedback so sánh evidence, không alias shadowing |
| `vocab_activator` | Word set lưu/cố định + scenario/constraints | Dùng từ đúng ngữ cảnh, whole-word/inflection rules, transcript/audio; không chỉ substring |
| `forbidden_word` | Topic + blacklist + gợi ý paraphrase | Bài rỗng bị từ chối; từ cấm kiểm theo token/ngữ cảnh; feedback có chỗ vi phạm |
| `sentence_builder` | Chunks/từ từ sổ từ + tình huống/answer variants | Dựng câu, kiểm grammar/meaning, lưu attempt và ưu tiên từ cần ôn |

Core runner dùng chung header, player, controls, hint, feedback, save/resume; renderers riêng theo union type. Timer pause khi user pause, tab nền hoặc gián đoạn thiết bị theo contract rõ. Điều hướng/hết audio/đổi bài phải hủy mic, timers, TTS và request cũ.

### 5.4 Hoàn thành, progress và thích nghi

Attempt lưu trước khi badge/đổi màn; `attemptId` và completion event idempotent để refresh/double click không cộng điểm lần nữa. Sau complete, roadmap cập nhật item, ngày, unlock và gợi ý phần tiếp theo từ chính checkpoint đã commit. Nếu save thất bại, hiển thị lỗi và giữ câu trả lời, không toast thành công.

Progress tính từ attempts/events: active minutes, số buổi, từ đã dùng đúng, accuracy theo subskill, streak theo ngày học thực và timezone của user. Radar chỉ vẽ kỹ năng có dữ liệu; before/after từ hai assessment snapshots thật. Thiếu hai lần test thì giải thích chưa đủ dữ liệu. Badges có rule và evidence, không số gán sẵn.

Adaptation đề xuất sau một số buổi hợp lệ: tăng/giảm độ khó theo kết quả gần đây và lượng hỗ trợ đã dùng, giữ lịch sử và bài đang dở. Retest tạo revision cho phần **chưa học**; user thấy vì sao thay đổi. Không tự ghi đè nguồn/target/checkpoint cũ.

## 6. Dữ liệu, AI và độ tin cậy

Mở rộng IDB v1 theo migration additive, kiểm upgrade từ fixture dữ liệu cũ và restore nếu lỗi. Stores dự kiến: assessment sessions/profile history, roadmap revisions, generated exercise content, attempts, session checkpoints, generation requests và activity events. `version`, stable ID, timestamps, provenance/rubric/model/source revision tách khỏi UI fields. Không cần cloud DB chỉ để dựng prototype hoặc học local.

Import/export thêm Skills records và các reference IDs; validate toàn backup trước write, remap/dedupe an toàn, giữ progress tốt hơn, không import provider keys. Migrating hai localStorage keys Skills chỉ khi validate được; ghi IDB thành công trước khi đánh dấu migrated, giữ recoverable legacy data. Chống quota-full và tab khác đang giữ DB cũ.

AI client chung cho Skills và các boundary cũ bị tác động: lấy Settings đúng cách, header nhất quán, schema và size/range validation, AbortSignal/deadline, safe error taxonomy. Invalid key không retry; quota theo Retry-After; network/5xx retry có giới hạn. Không nối 8 model cũ để thử vô hạn. Kiểm model khả dụng khi triển khai, không lấy tốc độ/model trong plan cũ làm cam kết. Structured output vẫn cần validation nội dung; [Gemini docs](https://ai.google.dev/gemini-api/docs/structured-output) chỉ giúp bảo đảm cấu trúc.

Job mặc định local-first: trạng thái được lưu để resume khi mở lại; tab đóng không có nghĩa backend vẫn chạy bền vững. Chặn trùng trong cùng origin và tái dùng kết quả đã lưu; không hứa exactly-once billing ở provider sau crash. Muốn background generation hoàn tất dù mọi tab đóng cần backend job store/worker riêng và quyết định scope sau, không giấu yêu cầu hạ tầng đó.

## 7. Performance mobile theo phép đo

Baseline mới: 21 production Lighthouse navigations; median LCP 3.11–3.74s ở 7 routes, TBT 65–99ms, Training CLS ~0.079, A11y 96. Đây là lab empty entry state, không phải trải nghiệm toàn bộ bài học hay field INP. [Điều kiện/range và budgets](performance.md).

Ưu tiên theo trace: theme/SSR ổn định, scope fonts/priority, giảm shared client JS, lazy renderer/chart/confetti/video, bỏ idle animation, giảm metadata/audio tải trước; sau đó mới micro-optimize React theo Vercel rules. Không bỏ analytics hoặc đổi thuật toán học chỉ để làm điểm Lighthouse đẹp hơn mà chưa xem trade-off.

Giữ first-party JS ≤300KB, total entry ≤600KB, critical fonts ≤100KB; LCP lab median 3 runs mục tiêu ≤2.5s, TBT ≤200ms, CLS exercise ≤0.05. Target field mobile p75 vẫn LCP≤2.5s / INP≤200ms / CLS≤0.1, cần RUM/CrUX và thời gian sau deploy được phép. Chưa có field data thì ghi unavailable.

Sau mỗi boundary thay đổi đo lại cùng fixture/profile và build type; không chạy full audit sau mỗi copy tweak. Ma trận cold/warm, empty/large history, loaded player, typing/feedback/save, 10 phút active session, background/resume và thiết bị thật. Production offline là gói acceptance riêng có SW/asset updates, không đánh đồng với local persistence.

## 8. Các gói triển khai và điều kiện giao

| Gói | Kết quả giao được | Điều kiện qua |
|---|---|---|
| W0 · Docs và baseline | Hợp nhất entry/contract/checkpoint; sửa status giả; thống nhất npm/packageManager/lock workflow theo thực tế repo; route matrix | Codex disk-resume + graph/links/route guards; Antigravity execution ghi riêng khi có host; không tracker/hook trùng |
| W1 · Data và provider | Additive migration, full Skills backup, typed IDs, schemas, AI client và persisted generation states | Dữ liệu cũ không mất; quota/full storage/key lỗi không false-success; retry không nhân bản saved content |
| W2 · Một đường học hoàn chỉnh | Shell/token Chibi School Club, assessment/profile fixture hoặc thật → ngày đầu → tạo Connected Speech → làm → save → next | Browser 390px và desktop chạy trọn, reload resume đúng exercise; live provider là evidence riêng |
| W3 · Assessment và 9 bài | Diagnostic/rubric/drafts/retest thật; mọi loại bài có runner và content | Không bài rỗng được điểm; 9 types mở đúng renderer và commit attempt; retest không mất history |
| W4 · Toàn bộ UI cũ/mới | Redesign 26 pages, shared components/themes/brand/favicon/PWA assets | Matrix old routes, keyboard, light/dark, 320/390/430/tablet/desktop, loading/error/empty đạt |
| W5 · Progress/adaptation/performance | Event-derived stats, revision safety, mobile trace fixes và session QA | Before/after cùng profile; budgets hoặc exception có bằng chứng; integration thật phân biệt mock |

W0/W1 trước dữ liệu mới; W2 chứng minh đường học trước khi nhân rộng W3. W4 không được bỏ qua vì “không thuộc feature”. Tối ưu W5 chạy theo từng boundary trong W2–W4, rồi đo tích hợp cuối. Mỗi gói giao ảnh/video hoặc observed state + logs ngắn; chưa đủ acceptance thì ghi partial/pending, không “Completed All Phases”.

## 9. Acceptance cần đưa vào kiểm thử

| ID | Scenario phải chứng minh |
|---|---|
| LEARN-01 | Sau assessment, bấm một bài roadmap tạo content đúng plan/profile/type, mở được player và trả lời được; không nhảy sang bài mẫu không liên quan |
| LEARN-02 | Double tap, hai tab, reload lúc pending, retry sau quota/timeout/schema error không làm mất attempt hoặc tạo nhiều canonical content |
| LEARN-03 | Điền/thu response → feedback → commit → next/unlock → reload vẫn đúng trạng thái; failed save không chuyển màn |
| LEARN-04 | Cả 9 exercise types có path chạy thật; unknown type an toàn; không alias sai; rỗng/thiếu evidence không được chấm đạt |
| ASSESS-01 | Draft resume; subscore trace được về responses; thiếu audio không có pronunciation giả; retest append history và tạo revision an toàn |
| DATA-01 | Upgrade DB cũ, backup/restore/merge legacy + Skills; quota failure/corrupt record/blocked upgrade recoverable, không lộ keys |
| UI-01 | Toàn bộ26page routes/deep links có chủ đích; mobile More truy cập Dictionary/Settings/Progress; focus/keyboard/touch/safe area/theme/reduced motion |
| UI-MASCOT-02–UI-ROUTES-06 | Theo [đặc tả interaction v3](motion-sound-mascot-vi.md):9poses/avatar/copy, grading state, mute/cancel/no overlap, reduced motion và toàn bộ routes |
| UI-CHIBI-01 | Layout đã duyệt giữ nguyên; ba theme sáng+quiet dark nhất quán trên mọi màn; Pami không che chữ/input/CTA; fontVI/IPA, contrast, hit targets và pressed height đạt; feedback hiểu được khi tắt motion/sound |
| REG-01 | Dictionary save, My Words, flashcards ratings, word exercises, reader/cloze/history, dictation check/history, Roleplay/Opinions/Q&A, IPA và settings còn hoạt động |
| AUDIO-01 | Start/stop/repeat/tab switch/route leave/background/mic denied không audio chồng, timer ma hoặc recording tiếp; typed fallback có nhãn |
| PROGRESS-01 | Tài khoản local mới không có streak/badge/giờ giả; completion replay không cộng trùng; before/after từ snapshots thật |
| PERF-01 | Matched production mobile medians/ranges, loaded-content interaction traces, large fixture và real devices; field/mocks/live status rõ |
| AGENT-01 | Một task mới, một compaction/resume và handoff Codex↔Antigravity thực hiện đúng scope, tránh đọc lại rộng/chạy lại checks không đổi |

Không coi build/typecheck/mocked E2E là live Gemini, microphone thật, iOS Safari hay production PWA acceptance. Trạng thái cuối của những mục này phải có bằng chứng hoặc ghi chưa kiểm tra.

## 10. Quyết định đã được duyệt

Giữ layout đã duyệt, Sunshine mặc định, Sakura/Mint bổ sung và quiet Night; mascot Pami Kitten cùng9biểu cảm, avatar, motion/sound có kiểm soát. Giữ tạo bài theo từng exercise khi bấm, local-first/save/resume, đủ9types và toàn bộ26routes cũ.

User đã duyệt plan ngày15/10/2026 và yêu cầu bộ docs rõ để Codex tiếp tục ít mất context. [Approved task plan](../approved-rebuild-v3/task_plan.md) ghi scope/boundary; [START](../../ai/START.md) là điểm vào; [tasks.json](../approved-rebuild-v3/tasks.json) là trạng thái/dependency/evidence duy nhất. W0–W5 ở đây là lộ trình sản phẩm, không phải checklist song song. Các packet và feature contracts chia nhỏ yêu cầu, nguồn code và nghiệm thu; runtime contract được cập nhật cùng thay đổi code. Chưa có push/deploy/merge hoặc reset dữ liệu được cho phép.
