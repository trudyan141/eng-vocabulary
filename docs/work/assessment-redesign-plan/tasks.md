# Task cards · triển khai local đã được giao

Trạng thái/dependencies/file đọc ở [tasks.json](tasks.json); hợp đồng mới ở [content](content-contract.md), [data](data-contract.md), [flow](flow-contract.md). Tên file trong cards là phân rã công việc lúc lập plan; implementation thực tế gom các storage/results tests vào assessment-fixed.test.ts, API vào assessment-fixed-api.test.ts, browser vào assessment-fixed.spec.ts. Xem evidence cho paths thật.

## ASR-01

**Đề mẫu và registry tách khỏi legacy.** Xác nhận lại source/callers theo snapshot, giữ dirty work. Tạo types/validator thuần cho form mới và form01 có đủ24 câu/12 passage/audio,6 task/12 lượt. Rà nguyên liệu cũ rồi copy/sửa vào bank mới, không sửa script/key của ngân hàng lịch sử.

Đóng gói audio thật và mapping, không placeholder; nếu chưa tạo audio được thì ghi phần thiếu và tiếp tục việc độc lập, không đánh done. Registry phát hành cho người dùng vẫn là legacy trong chặng này; chỉ fixture cho phép tạo fixed form01. Không tạo cơ chế generate lúc làm bài.

**Xong khi:** validator chứng minh ma trận/ID/hash/options đúng; kiểm tra audio file tồn tại/đọc được; không có câu kết/đáp án toàn cục áp vào tình huống khác; checksum dữ liệu legacy trước/sau không đổi. Đây là một bộ mẫu thật, không chỉ type hoặc danh sách chủ đề.

## ASR-02

**Persistence và tương thích.** Thêm discriminator/nested fields theo D1; cập nhật nhánh validators và writer/backup/cloud liên quan. Kiểm tra24câu ở fixed nhưng giữ20câu legacy. Tạo transaction helpers cho create/submit pair/submit turn/task result với expected revision, attempt ID, owner scope.

Triển khai roundtrip12 bản thu và metadata; chống cloud đưa audio/key vào outbox. Chuẩn bị hai snapshot theo D3 và remap references trong backup; chưa thay result UI/curriculum. Không thêm index/store/DB version nếu không cần.

**Xong khi:** tests synthetic lưu/reload/duplicate submit/tab cũ/owner switch/lỗi commit/backup merge/cloud validation đều đạt; old records không cần rewrite mới mở được. Lỗi lưu không báo success, không mất input đang nộp.

## ASR-03

**Nghe cố định và chấm theo bài.** Thêm nhánh fixed trong diagnostic/service, giữ nhánh legacy nguyên hành vi. Tạo manifest một lần từ form hoàn chỉnh, luôn A1 trước. Render12màn×2câu; lưu cả cặp mới advance. Player phát asset đúng passage,2completed plays, autoplay opt-in/cleanup và cache identity.

Thêm rule scorer F2 với kết quả Nghe riêng; chốt local result sau câu24. Không dừng ở câu12/20; không lấy prior band; không tính lỗi audio là sai. API tổng hợp Gemini được nối ở ASR-04; trước đó lưu yêu cầu cần tổng hợp như trạng thái nội bộ, baseline vẫn hoạt động.

**Xong khi:** mọi form manifest giữ nguyên bất kể đáp án/reload; sequence đúng24 câu; pair commit nguyên tử; skip khác lỗi; source audio chính xác; route fixture form01 đi hết phần Nghe. New-test entry của người dùng chưa chuyển sang bank một form.

## ASR-04

**Nói từ audio thật và Gemini.** Làm endpoint assessment riêng, schema ba actions và client adapter theo F3/F4. Mở rộng audio transport nhỏ nhất để gửi hai attachment/task và giữ callers IPA/Shadowing một attachment. Không thay rubric API text hiện có hoặc score IPA.

Thu S1…S6/main→followup theo manifest, lưu từng lượt trước chấm, không phụ thuộc ASR. Chấm task một lần sau hai lượt; summary từ kết quả task đã lưu, không chấm lại raw audio toàn bộ vì retry. Kết nối listening-summary dùng cùng boundary; không để Gemini đổi correctness MCQ.

**Xong khi:** request có đúng bytes/audio IDs/prompts và selected model/key; bounded-size/timeout/quota/malformed/abort/late-response đều có hành vi retry; audio im lặng/nhiễu không có điểm giả; request/save retry không chấm lặp; shared IPA/Shadowing/text assessment không đổi hành vi. Không yêu cầu evidence/timestamp/confidence từ API.

## ASR-05

**Một bộ mẫu chạy trọn Nghe→Nói→kết quả→lộ trình.** Nối partial results theo assessmentId, snapshot listening khi user apply, complete snapshot khi finalize. Giữ thao tác idempotent/history append; nhóm history cùng assessment. Áp course chỉ sau thao tác rõ ràng, không thay bài active/completed.

Làm intro/progress/resume/denied mic/no key/staged retry/results theo F5/F6. Với fixed mode, bỏ câu chữ và báo cáo phức tạp của flow cũ. Chọn skill UI/UX và React khi sửa components; sửa đúng CSS owner và reuse control.

**Xong khi:** form01 thực hiện được đầy đủ cả hai phần; xem Nghe không đóng Nói; reload tiếp tục đúng lượt; apply Nghe rồi làm Nói không sửa snapshot cũ/nhân lịch sử; finalized retest không mất dữ liệu; một task rubric/Gemini được gọi thật bởi UI thay vì placeholder/mock-only implementation. Mock provider dùng để kiểm tra tích hợp, live có trạng thái riêng.

## ASR-06

**Đủ12bộ hoàn chỉnh.** Dùng cấu trúc form01 đã chạy được để hoàn thiện form02…12 theo chủ đề/ma trận. Tận dụng720câu đạt yêu cầu, tạo thêm hoặc viết lại khi thiếu; không đổi tên cùng audio để thành bộ mới. Kiểm tra toàn bank và assets, rà mẫu dễ sai, sửa nguyên nhân khi phát hiện lặp/mismatch.

**Xong khi:** đúng288câu/144audio Nghe/72task/144lượt Nói; tất cả12form đầy đủ A1→C2 với nội dung khác nhau, có file thật; legacy không đổi; fixture luân phiên chọn đủ12form và bắt đầu vòng mới tránh bộ vừa dùng. Registry mới chưa được bật nếu ASR-07 chưa đạt.

## ASR-07

**Tích hợp, chuyển bài mới và bàn giao.** Kiểm tra đầy đủ theo [validation](validation.md); chỉ sau khi12bộ và flow đạt mới dùng registry fixed cho `createDiagnostic` của bài mới. Resume vẫn dispatch theo assessmentFormat, không ép chuyển bài đang làm. Kiểm tra deep links cũ và kết quả cũ.

Cập nhật `docs/features/assessment.md`, data/storage, owners CSS nếu hành vi thật sự đổi; bỏ mô tả mục tiêu stale thay vì thêm patch cạnh nhau. Giữ docs lịch sử cần tra cứu. Ledger chỉ done khi nội dung, flow, storage, UI và kiểm tra bắt buộc đã thực hiện; thiếu provider/device thật ghi rõ nội bộ, không bịa pass và không thêm disclaimer vào UI.

**Xong khi:** một production build của source hiện tại, checks vùng ảnh hưởng +hành trình mới/legacy đạt; ảnh mobile/desktop/zoom/themes và lỗi; final diff không chạm công việc ngoài scope; checkpoint mô tả phiên bản/bằng chứng kiểm thử/bước còn thiếu. Không push/deploy/merge/đổi main/reset dữ liệu.

Khi test cũ mặc định tạo bài mới để kiểm tra adaptive/v6, chuyển fixture đó thành tạo **legacy session rõ phiên bản** để bảo toàn điều cần kiểm tra; không giữ assertion10form/20câu cho entry mới hoặc xóa cả test legacy để làm suite pass. New-entry tests phải kiểm tra12form/24câu, fixed order và audio Nói.
