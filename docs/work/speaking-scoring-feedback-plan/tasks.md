# Task cards · triển khai sau lệnh code

Status/dependencies/đường dẫn đọc và sửa do [tasks.json](tasks.json) sở hữu. Mỗi card dưới mô tả việc làm, acceptance và cạm bẫy; [validation](validation.md) sở hữu lệnh/fixtures. Trạng thái triển khai hiện tại và evidence nằm trong ledger; không suy trạng thái từ task card. Thứ tự ledger đưa S5 trước S3, các ID vẫn tương ứng S1–S12 trong [plan](plan.md).

## SPK-S01

**Chuẩn kết quả và rubric chung.**

1. Tạo types/rubrics/validation/scoring và adapters nhỏ trong `src/lib/speaking-assessment/`; giữ phần pure tách server/client.
2. Khóa preset/criterion IDs/weights; validate chất lượng, total/null/level/corrections/size; tạo canonical inputHash và summary snapshot shape theo contracts.
3. Tách view model legacy và result mới; không đổi validator cũ để nó chấp nhận dữ liệu mang nghĩa khác. Chưa sửa source ngoài vùng types/shared cần thiết để chạy test.
4. Viết behavioral tests về score, partial, invalid fields, source restrictions, no CEFR conversion, summary grouping. Model chưa được gọi ở task này.

Xong khi **SCORE/LEVEL** đạt; source callers cũ vẫn dùng được. Lưu ý: criterion score integer, summary averages có thể decimal; tổng chỉ round cuối.

## SPK-S02

**Audio transport/server/client và versioned API branch.**

1. Tái dùng provider audio support; thêm bounded request reader/attachment validator dùng chung, không sửa global text reader thành chấp nhận body vô hạn.
2. Xây common client/server mapper cho protocol mới ở endpoint hiện có; giữ legacy actions/output. Test một route Skills thật từ request đến wrapped result trước khi mở rộng các integration.
3. Server tự gắn IDs/model/time/hash theo request đã validate; tính tổng từ provider criteria. Client validate response+model+subject/hash.
4. Nối deadline/abort/quota/error, single-flight/staged-save interfaces; model không hỗ trợ audio báo lỗi đúng code, không đổi model.

Xong khi **API/LIFECYCLE** đạt, mock provider kiểm tra đúng audio bytes và chọn model; invalid body không phát sinh provider call. Không coi mock là đã nghe audio thật.

## SPK-S05

**Renderer kết quả dùng chung trước khi tích hợp Skills.**

1. Tạo component/styles theo U1; renderer nhận data/callback, không gọi AI/storage. Có view model legacy, usable/partial/insufficient/pending/error/save-only.
2. Xếp điểm/mức→strength/priorities→criteria details→rewrite/upgrade→actions. Mỗi phần sửa có advice/practice; không bắt model bịa lỗi để đủ hàng.
3. Có test qua một fixture route/test harness trong test code hoặc caller hiện có; không thêm route demo public chỉ để chụp component.
4. Kiểm tra keyboard/touch/long text/four themes/narrow/zoom và owner CSS; không có competing selector.

Xong khi **UI** đạt ở component; acceptance từng màn vẫn phải kiểm tra lại khi tích hợp. Không gọi tổng text là Speaking score.

## SPK-S03

**Skills: giải quyết màn trong ảnh bằng đường audio + dữ liệu bền vững.**

1. Trong Check, await final snapshot của take hiện tại, freeze `submissionId` và task/content/input hash. Chọn audio hay content text rõ ràng.
2. Audio có tiếng nói nhưng transcript trống không bị `gradeLocal` speech-text guard chặn: tách builder/branch audio trước guard. Không nới empty-answer cho bài objective/text khác.
3. Gửi protocol mới, lưu full assessment vào Answer, projections tương thích và Blob như hiện có. Giữ `contextWords`, hints/assisted và scope/revision.
4. Sau provider success nhưng persist fail giữ staged result; nút save retry không gọi Gemini. Next/complete chỉ dùng result đã save; không tạo event lặp.
5. Tích hợp renderer sau Check; completion riêng speech hiển thị số câu/vòng đã luyện và score/coverage, objective giữ đúng/sai cũ. Reload còn structured feedback.

Xong khi **SKILLS/DATA/UI/LIFECYCLE** đạt cho cả ba productive types với fixture nhỏ; thêm data/schema/backup regression ngay ở task này. Đừng chỉ thêm frontend score lấy từ feedback string.

## SPK-S04

**Đặc thù Sprint, Activator và Forbidden.**

1. Sprint lưu và tổng kết các vòng cùng frozen topic; so sánh điểm thành phần có cùng source/rubric. Không đổi minutes/roundSeconds bài cũ; không count tốc độ/độ dài thành fluency.
2. Activator giữ frozen target set, kiểm tra contextual use; không nâng điểm vì chỉ liệt kê từ. Badge vẫn dùng contextWords đúng điều kiện wordIds.
3. Forbidden token/inflection checks tránh substring false positive; góp ý paraphrase giữ nghĩa, không phạt lặp ở nhiều phần cùng lỗi.
4. Luyện tiếp theo criterion dẫn vào bài hiện có, không tự tạo roadmap mới. Test hint/assisted/skip/partial score; không ghi speech là objective correct để làm đẹp summary.

Xong khi **SKILLS/PROGRESS/LEVEL** đạt và P0 đi được generate/curated→answer→grade→save→reload→summary. Chỉ cập nhật curated/prompt metadata nếu cần; không tái tạo toàn bộ lesson bank.

## SPK-S06

**Lưu audio chat theo attempt, local-only và crash-safe.**

1. Tạo `speakingAudioStorage` theo D4 trong cloudEntities, không tạo DB store/index/version mới; validate identity/bounds/scope/tombstone.
2. Submit nhận final capture snapshot, gắn audioRef vào đúng attempt; không tái dùng Blob cuối cho nhiều lượt. Capture state.id là epoch trong một controller, không phải ID toàn cục: tạo take UUID có mapping với epoch.
3. Giải quyết canonical write/projection: ưu tiên một transaction sidecar/session/history/outbox; nếu hai commit thì sidecar-first, ghi rõ crash recovery/orphan cleanup và giữ draft khi fail. Không gọi đã lưu trước durable commit.
4. Giữ reply text/SSE hiện tại. Audio scorer không cần transcript, nhưng nếu nhận dạng trống thì không gửi chuỗi rỗng/placeholder như lời người học vào reply: giữ bản nháp/bản thu và cho nhập transcript hoặc thu lại để tiếp tục chat. Không thay ASR engine trong task này.
5. Truy vết sync/export/adoption/delete và mọi data collector: sidecar tuyệt đối local-only. Recovery không xóa pending take. Quota/session cap không silently evict.

Xong khi **DATA/LIFECYCLE/CHAT** đạt: hai lượt khác audio, reload pending, save fail ở hai điểm commit, account switch, delete+late save, cloud roundtrip và backup không có bytes chat. Không coi thêm `localOnly` là đã xong tất cả callers.

## SPK-S07

**Ba mode hội thoại và recap toàn buổi.**

1. Thêm assessment/status vào SpeakingAttempt và summary vào learning; giữ TextFeedback0–4 legacy, end/Continue/ngữ cảnh đúng lượt.
2. End mới chạy assessment cho lượt hiện hành chưa có kết quả khớp; tối đa2jobs, single-flight, không Promise.all tạo không giới hạn request. Typed source dùng content preset, audio source dùng take thật.
3. Render cuối hội thoại, không chen feedback mid-turn. Regrade/failed grade có nút retry; save-only không request lại. Restore pending không auto-call.
4. Summary dùng toàn bộ snapshot kết quả, tách audio/text; nêu lỗi lặp và luyện tiếp. CEFR/band chỉ ở scope được phép; không dùng upgrade.fromLevel hoặc target làm achieved.
5. Continue/new answer invalidates current summary. History và exact URL không tự grade; source old missing audio vẫn đúng tên điểm cũ.

Xong khi **CHAT/SCORE/LEVEL/DATA/UI/LIFECYCLE** đạt trong Roleplay, Opinions, Your questions, cả scripted provider failures/late responses và reload.

## SPK-S08

**Fixed assessment: tách Vocabulary/Grammar, feedback từng phần.**

1. Nâng result rubric thành fixed-speaking-2 qua discriminated new branch. Giữ manifest.rubricVersion1, bank/form/turn IDs, listening algorithm và frozen draft.
2. Một task request nghe main+followup đúng thứ tự/skip, trả six criteria với suggestions/corrections. Summary đọc v1/v2 qua adapters, không tách language cũ thành hai điểm giả.
3. Cập nhật client/schema/repository/UI và retry staged result; giữ cancel55s/selected model fast-reasoning, revision/attempt fences, saved recordings.
4. Final result hiển thị breakdown/mức toàn phần; Apply roadmap vẫn thao tác riêng, không auto nâng profile từ điểm một task.

Xong khi **PLACEMENT/DATA/LEVEL/UI** đạt; old draft/result/backup đọc nguyên trạng, listening regression còn đúng, không sửa question/audio assets.

## SPK-S09

**Shadowing/retell: thêm tiêu chí nhưng giữ source/content guards.**

1. Thêm wrapper shadow-audio-5 chứa assessment; old top acoustic null fields giữ nghĩa cũ, numeric breakdown chỉ ở envelope version mới.
2. Thêm criterion scores vào phase chấm audio đang có, không thêm phase thứ ba. Scripted áp dụng coverage cap/source block; retell productive chấm ý nghĩa, không exact-word cap.
3. Giữ sourceReview learner-confirmed/Điểm tham khảo, blocked reason và uncertainty behavior. Không sửa reference-capture/AEC/PCM/take retention trong task chấm điểm.
4. Sửa auto-grade eligibility nhận version mới, chỉ take mới eligible hoặc explicit regrade. Không dùng `version !== latest` để tự chấm toàn history v4 khi reopen.
5. UI/adapters/history/backup roundtrip; zero/insufficient/partial đủ nhãn và retry.

Xong khi **SHADOW/DATA/UI** đạt; guards synthetic Vietnamese/unrelated/overlap/echo/uncertain/coverage không hồi quy. Giọng thật vẫn cần live/device evidence riêng.

## SPK-S10

**IPA: sửa điểm hiển thị và chi tiết cách luyện.**

1. Thêm ipa-audio-3 với criterion pronunciation và corrections có cơ sở audio; practiceScore/reason là projection; không grammar/fluency/CEFR.
2. Mở validator/progress save bằng discriminated union, giữ audio2+text legacy, previousTextMatch và latest-take fencing; sound average vẫn chỉ từ những từ đã chấm thật.
3. Modal/word/sound card dùng `/100`, vẫn progressbar/màu đúng threshold50/80. Không thêm một bảng bảy tiêu chí.
4. Giữ auto-stop/mic controls/cues, save-only retry, event idempotency và raw audio transient.

Xong khi **IPA/DATA/UI/LIFECYCLE** đạt; không có điểm cho silence/noise, late take không ghi đè newer word.

## SPK-S11

**Tích hợp lịch sử, tiến bộ, backup/cloud/legacy.**

Không phải đợi đến task này mới test dữ liệu; kiểm tra ở đây là cross-feature sau các lần tích hợp.

1. Truy vết view-model/progress/history selectors và mọi serializer/import/merge; preserve nested assessments, source scopes, stable IDs và tombstones.
2. Chỉ so sánh cùng source/preset/target/rubric; objective accuracy không nhận speech score; completion khác mastery. Existing Apply roadmap giữ nguyên.
3. Test fixture mixed legacy/new: Skills, TextFeedback v1–v3, fixed v1/v2 result với manifest1, Shadow1–5, IPA text/audio2/audio3; không bắt mọi old record có envelope mới.
4. Backup/export không thêm chat audio, credentials hoặc operational queue; cloud conflict/recovery không mất sidecar local hay result. Mở lại pending từ máy khác không giả có Blob.

Xong khi **DATA/PROGRESS** đạt cho roundtrip/reload/conflict/account switch; dữ liệu thật không được dùng làm fixture.

## SPK-S12

**Nghiệm thu local và bàn giao.**

1. Chạy các integration cases còn thiếu trong [validation](validation.md); reuse checks khi hash/runtime/fixtures khớp. Không chạy lại toàn suite chỉ vì tới task cuối.
2. Build production cho final source; test các UI families/mobile/desktop/themes/zoom/long/error/expanded, inspect ảnh/geometry/focus, check audio cleanup.
3. Chuẩn bị manual/live instructions gọn với bản thu tự tạo và selected model; không đọc key/học viên recordings để chứng minh. Nếu chưa test physical/provider, ghi giới hạn chính xác, không coi mock là pass live.
4. Cập nhật docs/features/data/CSS owner đúng hành vi thực; ghi evidence/input hashes/build/commands/results/limits, trạng thái task và checkpoint. Không copy chat transcript vào docs.

Xong khi **HANDOFF** và mọi required local acceptance của phạm vi đã giao có evidence, không còn lỗi local chưa xử lý. Không deploy/push/merge/commit nếu chưa có lệnh riêng. Các hạng mục chưa kiểm chứng ngoài môi trường local ghi rõ, không dùng để bịa tính năng đã đúng trên thiết bị thật.
