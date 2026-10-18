# Hợp đồng đề và audio · fixed-form-1

Đã có12form mới/288câu/144audio thật trong triển khai local. Đọc [tiêu chí sản phẩm](../../product-principles.md); nguồn 720 câu hiện tại là nguyên liệu, không phải 12 đề đã sẵn sàng.

## C1. Ma trận cố định

- 12 form `authored-fixed-1-form-01`…`authored-fixed-1-form-12`, một registry hiện hành; không tái dùng prefix v6 của ngân hàng cũ.
- Mỗi form: 6 mức A1/A2/B1/B2/C1/C2 theo thứ tự, mỗi mức 2 passage ×2 câu =4 câu. Tổng 24 câu/12 passage; tất cả trắc nghiệm A–D, có lựa chọn “Không biết” riêng. Không có chép chính tả trong bài mới.
- Giữ bốn subskill hiện có để dùng được profile/lộ trình: passage thứ nhất hỏi `gist` +`detail`; passage thứ hai hỏi `connected` +`context`. Mỗi tag có 6 câu/form. `connected` là nhận ra cụm lời nói qua lựa chọn, không buộc viết và không phải điểm phát âm.
- Mỗi form có S1…S6 tương ứng A1…C2. Mỗi task có `main` và `followup` cố định, tổng 12 lượt; không dùng điểm Nghe để đổi/bỏ task. Thời lượng/loại nhiệm vụ theo mục8 của [plan](task_plan.md).
- Toàn ngân hàng: 288 câu Nghe, 144 passage/audio Nghe, 72 task Nói/144 lượt hỏi. Audio đọc yêu cầu Nói là tài nguyên khác, không tính vào 144 audio Nghe.

## C2. Identity và cấu trúc tác giả

| Đối tượng | Nội dung tối thiểu |
|---|---|
| Form | id/version/title, thứ tự12 passage và6 task, validation registry |
| Passage | id, level, script, audio path, script hash, audio hash, voice/rate đã tạo, 2 question IDs |
| Question | id, passageId, level, tag, prompt, 4 option `{id,text}`, `answerOptionId` |
| Speaking task | id, level, main/followup IDs và lời hỏi, thời gian chuẩn bị/nói, mục tiêu/rubric gọn |
| Audio | file tồn tại, đúng định dạng, đọc được, metadata khớp script/version |

ID đã dùng trong registry: `authored-fixed-1-form-01:A1:p1`, câu `...:q1`, lựa chọn `...:q1:A`, nhiệm vụ `...:S1`, lượt `...:S1:main`. ID và thứ tự lựa chọn giữ nguyên cả phiên. Script hash/audio hash phục vụ chống dùng nhầm file/cache, không phải báo cáo bằng chứng cho người học.

Nội dung đặt trong các module biên soạn riêng, registry `src/lib/learning/assessment-fixed-bank.ts`; audio tĩnh dưới `public/audio/assessment/fixed-1/`. Dùng module nhỏ/phân form nếu cần, tránh import bytes audio vào JS hoặc tải sẵn toàn bộ 144 file. Không nạp đáp án/transcript vào giao diện trước hoàn tất chỉ để hiển thị gợi ý.

## C3. Tuyển chọn và biên soạn

1. Soạn form01 đầy đủ trước, theo ma trận trên; kiểm tra đường đi với form này trước khi mở rộng11 form khác. Registry thử nghiệm form01 chỉ dùng fixture, chưa thay lựa chọn bài mới của người dùng.
2. Rà 720 câu cũ: giữ/sửa/thay theo đúng đoạn nghe và cấp độ, không sửa module cũ khiến lịch sử đổi đáp án. Chỉ chốt số câu tận dụng được sau khi rà.
3. Bổ sung/viết lại bằng AI khi cần ở bước biên soạn; không tạo lại đề khi người học bấm bắt đầu. Dùng chủ đề trong plan, thay tình huống giữa các mức, không kéo dài cùng ba sự kiện từ A1 lên C2.
4. Hai câu cùng passage hỏi hai thông tin khác nhau. Không cài một câu kết/đáp án đúng xuyên nhiều tình huống; câu nhiễu hợp ngữ cảnh, có một đáp án rõ nhất. Vị trí đúng phân bố A–D, không dùng chu kỳ có thể đoán.
5. Nói có nhiều cách trả lời hợp lệ; không đòi ý kiến/kinh nghiệm giống mẫu, không yêu cầu kể thông tin thật riêng tư. Followup phải có nghĩa với nhiều câu trả lời khác nhau và không làm lộ lời giải phần Nghe.

## C4. Audio cố định và phát lại

- Tạo audio trước cho script đã chốt bằng công cụ/giọng sẵn có; kiểm tra toàn bộ mapping tự động, nghe lại mẫu và đoạn dễ lỗi, mở rộng kiểm tra khi phát hiện lỗi. Không bắt thuê chuyên gia hoặc một quy trình nghiên cứu.
- Bài mới phát asset của passage trong manifest, không dùng lại TTS request trước đó, không âm thầm chuyển sang đọc script khác khi file lỗi. Chỉnh script/voice/rate phải tạo audio mới và tăng phiên bản tương ứng.
- Mỗi passage tối đa2 lượt **phát xong**; dừng/lỗi/tải lại không tự trừ lượt. Lưu số lượt phát như metadata, không lưu câu trả lời chưa nộp. Bước thử loa không tính lượt.
- Tốc độ theo asset đã biên soạn; không dùng tăng tốc máy móc để tạo C2. Không ghi đè voice/rate cài đặt luyện tập toàn app. Bài cũ/TTS luyện tập vẫn chạy như cũ.
- Shared autoplay mặc định tắt; mở bài/resume/reload yên lặng. Khi bật, chỉ tự phát passage mới sau khi nộp thành công; không tự phát lại vì đổi lựa chọn của hai câu chung passage.
- Lỗi asset: nút thử lại/tạm nghỉ, không nộp điểm sai; đổi passage, Escape, tab ẩn hoặc rời route hủy phát và bỏ phản hồi cũ. Không mất tiến độ đọc/lưu đã nộp.

## C5. Xuất bản và tương thích

Registry chỉ nhận đủ12form, đúng ma trận/IDs/hashes qua validateFixedBank và kiểm tra assets; không thêm published flag riêng. chỉ chuyển registry bài mới sang fixed khi **đủ12 form** và các chặng tích hợp đạt. Form đang làm giữ manifest/version; update nội dung chỉ áp dụng lượt mới. Giữ toàn bộ lookup ngân hàng original/v2…v6 cho lịch sử và chính sách tiếp tục/retired hiện có.
