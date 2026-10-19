# Phần tiếp theo để hoàn thiện toàn plan

Các task này đứng sau nghiệm thu MVP local, không bị xóa khỏi scope khi chỉ giao triển khai core. User đã giao triển khai local toàn plan ngày17/10/2026; trạng thái hiện tại ở START/checkpoint/tasks.json. Không mở dịch vụ trả phí mới; nhận xét audio dùng Gemini đã cấu hình với consent từng lần.

## SHD-09 · Ôn đoạn khó và chuyển sang tự nói

Từ câu đánh dấu/tự báo khó tạo danh sách luyện lại có linkage content/sentence/take, không copy bài thành lịch sử độc lập mỗi lần. Luyện lại giữ mẫu cùng asset khi có thể. Trong lộ trình dùng phần15phút hiện có, không thêm block hoặc thay SM-2/flashcard scheduling.

Retell optional sau shadow: ẩn mẫu, nói lại ý bằng lời mình, nghe lại hoặc chuyển sang Roleplay bằng hành động rõ. Chỉ truyền topic/goal đã được người học chọn; không tự upload Blob/transcript hoặc gửi message ra ngoài. History ghi retell là tự diễn đạt; không trộn điểm text feedback của retell vào acoustic score của shadowing.

Review suggestion có ngày/nguồn và dismiss/snooze local nếu cần; không tự tạo automation/notification hệ điều hành. Nội dung learner-owned, owner scope, delete và backup theo contract. Test repeated review không duplicate event/time và retell không thay attempt mẫu.

## SHD-10 · Media người thật, timing và A–B

Luồng đầu tiên là audio/video người học tự chọn trên thiết bị + SRT/VTT có quyền dùng. Không ship clip thương mại hoặc mặc định tải YouTube; không thêm downloader/backend scraper để vượt giới hạn nguồn. Liên kết vào Dictation/video có thể làm nếu dùng đường nguồn được repo hỗ trợ, kiểm chứng API/terms tại lúc triển khai.

Media bytes và object URLs local-only; lưu source fingerprint, metadata availability. Khi reload/thiết bị khác thiếu bytes, yêu cầu chọn lại file và đối chiếu hash; không báo media đã đồng bộ. Phải xác định serializer cho source kind, validate file/MIME/size/subtitle bounds, không giả Content.source là curated/ai. Không đưa video vào backup25MiB recordings hoặc outbox.

SRT/VTT cung cấp timing câu. Validate start≥0, end>start, nằm trong duration nếu biết, IDs/order và xử lý overlap có nhãn; không tự bịa word timestamps. A/B trong cùng asset, A<B, loop có stop, giữ pitch nếu engine hỗ trợ; đang capture đổi A/B phải kết thúc lượt cũ.

AI/forced alignment là nhánh tùy chọn: adapter nhận audio/reference/timestamp với consent, validate kết quả và giữ script tham chiếu. Không coi text generation là forced alignment. Lỗi/thiếu timing vẫn cho sentence-level/manual range. Word highlight chỉ bật khi timestamp thực đủ chất lượng. Tải library/model lớn hay gọi dịch vụ mới phải có nhu cầu, sizing và quyền phù hợp, không cài trong bước docs.

Acceptance: fixture audio/video tổng hợp hoặc original/licensed với provenance; import/reload/reselect, missing asset, invalid/out-of-range/overlap subtitles, seek/rate/loop/record/cancel, no remote Blob, responsive controls. README dự án khác không chứng minh player của app đã hoạt động.

## SHD-11 · Chấm raw audio tùy chọn

> Runtime update19/10/2026: user explicitly requests automatic Gemini grading after recording, without the per-request modal/checkbox described below. [Current contract](../../features/speaking.md), [verification](../shadowing-auto-grade/progress.md). Only saved learner take/script are sent; historical/completed sessions do not auto-upload.

Dùng/mở rộng `src/lib/speaking-audio-assessment.ts`, không tạo rubric điểm giả trong client. Scorer phải thật sự nhận audio + reference cho scripted shadow; result có provider/model/locale/rubricVersion/evidence/quality, nullable per metric. Prosody cần field và validation riêng; provider thiếu thì null.

MVP vẫn hoạt động không scorer. Chưa chọn dịch vụ mới; khi triển khai so sánh provider được user cấu hình với capability/chi phí/locale bằng tài liệu chính thức hiện hành. Không đổi global Gemini text model hoặc thêm key bắt buộc cho người chỉ muốn luyện.

Gửi audio chỉ sau opt-in cụ thể, hiển thị dịch vụ/loại dữ liệu trước gửi. Credentials theo Settings/server conventions, không query/log/outbox/backup. Kiểm tra file bounds/transcode requirement trước upload, timeouts/cancel/stale/invalid score/quality-insufficient; failure là chưa chấm, không default80.

Không gửi clip còn nhiều giọng mẫu lọt mic để khẳng định điểm người học. Baseline silence/noise/sample-only/wrong reference phải cho unavailable/insufficient hoặc giới hạn rõ. Feedback tối đa vài điểm hành động có evidence phù hợp; không phát minh IPA/sound error từ transcript.

Acceptance chia ba lớp: adapter/mock local, live-provider với consent/config thật, và đối chiếu giáo viên/người nghe bằng mẫu synthetic/authorized có accent đa dạng. Điểm acoustic chưa hiệu chuẩn không tự tăng CEFR hay sửa lộ trình theo số điểm. Nếu chưa có provider/device/teacher, ghi external acceptance pending; không đánh dấu SHD-11 accepted hoặc “đã chấm phát âm chính xác”.
