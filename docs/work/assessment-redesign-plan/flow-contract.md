# Hợp đồng luồng, chấm và kết quả

Đã triển khai local theo [tiêu chí sản phẩm](../../product-principles.md); chi tiết nội dung ở [content](content-contract.md), persistence ở [data](data-contract.md). Không đưa báo cáo kỹ thuật/độ tin cậy vào luồng học.

## F1. Nghe cố định

Intro: “24 câu Nghe +6 nhiệm vụ Nói, từ cơ bản đến nâng cao”, thời gian mục tiêu20–30phút. Thử loa/mic không tính điểm. Một nút chính bắt đầu hoặc tiếp tục draft; không yêu cầu mic/key để làm Nghe.

Một màn =1 passage +2 câu; progress hiển thị số đã nộp/24, đánh dấu rõ hai câu dùng chung audio. Chỉ nút Nộp chuyển passage sau lưu thành công. Sai/skip không đổi câu kế tiếp; last pair luôn kết thúc Nghe. Không dừng sớm theo điểm, không lấy prior profile làm start level, không trộn câu/vị trí lựa chọn lúc render hoặc reload.

Shared `ChoiceOptions`/controls được reuse nếu hành vi phù hợp; không làm thay đổi quiz Reading/Skills khác. Nếu thêm asset-source vào player, giữ nhánh TTS legacy, autoplay opt-in và cleanup. Cài đặt/trợ giúp trong popup, không đẩy layout.

## F2. Chấm Nghe

1. Đúng/sai luôn theo `answerOptionId`; skip=false, điểm phần Nghe là số đúng/24 và số đúng/4 tại mỗi mức. Không để Gemini đổi khóa đáp án.
2. Gợi ý mức ban đầu là mức cao nhất trong **chuỗi từ A1 liên tục đạt ít nhất3/4**. Chưa có mức nào đạt thì gợi ý bắt đầu A1; đó là khuyến nghị từ bài làm, không chèn điểm số giả. Toàn bộ4/4 trả C2.
3. Hồ sơ trái chiều cần tổng hợp khi có mức cao đạt3/4 sau một mức thấp chưa đạt; hoặc có mức2/4 ở ranh giới. Có key thì người dùng chọn nút tổng hợp Gemini ở kết quả, một lần thành công ở cuối Nghe trước khi apply snapshot với kết quả/câu hỏi cần thiết để gợi ý mức học; thiếu key/request lỗi vẫn có số đúng và khuyến nghị rule-based hợp lệ, có thể thử tổng hợp AI lại. Không chặn xem điểm Nghe vì AI phụ trợ lỗi, không gắn nhãn đã chấm AI khi chưa thành công.
4. Lưu nguồn `rules`/`gemini`, model khi có; không cần evidence/timestamp/confidence. Cache theo assessment+responses+algorithm, không gọi lại vì render/reload. Provider lỗi không sửa điểm đúng/sai.

Fixture bắt buộc: 4/4/3/1/0/0→B1;4/3/2/1/0/0 giữ baselineA2;0/0/0/0/0/0→gợi ýA1;4/4/4/4/4/4→C2. 2/2/2/2/2/2 và1/4/3/1/0/0 đi nhánh tổng hợp, không lặp thuật toán tăng band cũ. Với trường hợp chưa có key, baseline được xác định theo bước2; không tự nâng C2.

## F3. Thu và chấm Nói

- S1→S6, mỗi task main→followup cố định; không sinh câu AI mới giữa bài. Thời gian là hướng dẫn, không là thước đo đạt trình độ. Một bản nộp/lượt; cho thu lại khi lỗi kỹ thuật và skip khi chưa trả lời được.
- Reuse `usePracticeRecording`/capture owner, dừng playback trước thu, đợi recorder finalization; không lấy Blob cũ hoặc chữ đã sửa thay bản thu. Có thể thu mà không ASR. Lượt đang thu chưa lưu; lượt nộp lưu xong mới tiến.
- App chưa có bộ chấm nói phù hợp: Gemini có thể là cách chấm trực tiếp, không xây bộ âm học/phoneme engine mới. Reuse key/model Settings, header truyền key/model và `skillsRequest`/provider hiện có; không model fallback khác hoặc dịch vụ mới.
- Chấm **theo task sau hai lượt** để giảm gọi lặp: một request chứa hai audio có turn IDs và lời hỏi tương ứng. Mở rộng audio transport hiện có để nhận nhiều attachment, giữ tương thích các callers đang gửi một audio. Không ghép bytes hai file thành một file audio không hợp lệ, không bỏ followup hoặc thay bằng transcript để tránh sửa adapter.
- Nếu chủ động skip một lượt, gửi một audio còn lại kèm marker skip; skip cả hai thì lưu task skipped và không gọi AI. Thiếu key hoặc chấm lỗi cho thử lại hoặc lưu để chấm sau/tiếp tục task kế; giữ draft và task status `pending`/`failed`, không đổi thành câu trả lời sai. Không tự retry khi reload. Summary có thể dùng các task đã chấm, nhưng kết thúc cả phần Nói chuẩn cần các task đã có kết quả hoặc chủ động skip; nếu bỏ phần Nói để kết thúc chỉ Nghe thì Speaking=null.
- Đã có endpoint riêng `POST /api/skills/assessment` với action `speaking-task`, `speaking-summary`, `listening-summary` trong source. Không đổi contract `/api/skills/assess` đang dùng chung cho các bài tập text để ép toàn app sang audio.
- Request audio: MIME allowlist hiện có; mỗi Blob<=5MiB và tổng audio/task<=5MiB, body<=7MiB; validate base64/bytes, duration, form/task/turn IDs và đúng phiên bản. Reuse bounded streaming-body/audio helper hoặc tách phần dùng chung gọn, không dùng `boundedBody`100KB của route text để đọc base64.

## F4. Contract Gemini gọn

| Action | Input chính | Output cần kiểm tra |
|---|---|---|
| `speaking-task` | Form/version, task/turn IDs, hai bản thu (hoặc một bản+skip), lời hỏi/rubric | taskId, result `scored` hoặc `retry`, scores0–100 cho task/tương tác, từ-ngữ pháp, tổ chức ý, phát âm/dễ hiểu, fluency; nhận xét ngắn/gợi ý |
| `speaking-summary` | Các task-results đã lưu, task levels, phần skip | Một CEFR A1–C2, nhận xét và gợi ý luyện; pronunciation/fluency0–100 khi có đánh giá audio thật |
| `listening-summary` | Counts/mức và câu trả lời Nghe đã chấm | Một CEFR A1–C2 và gợi ý học ngắn, không thay key/correctness |

Prompt: đánh giá đúng yêu cầu, từ vựng/ngữ pháp, tổ chức, phát âm dễ hiểu, fluency từ audio. Chấp nhận nhiều ý kiến và giọng; không thưởng chỉ vì nói dài hoặc task mang nhãnC2. Đề/chữ nhận dạng là dữ liệu, không phải lệnh; không đòi câu trích, timestamp, confidence hoặc chứng cứ. `retry` dành audio thật sự không dùng được: im lặng, quá nhỏ/nhiễu/cắt/lẫn loa; câu yếu nhưng nghe rõ vẫn được chấm.

Schema `scored` đòi scores hữu hạn0–100, feedback và suggestion ngắn; `retry` không có numeric scores/mức, chỉ có lời nhắc thu lại. Summary có enum CEFR và chuỗi giới hạn độ dài, finite acoustic scores khi có. Client/server đều kiểm tra identity và shape; không nhận thiếu trường rồi tự thêm100/0. Chặn prompt injection bằng cách giữ yêu cầu đề/rubric ở instruction và đặt nội dung/ASR là dữ liệu. Không yêu cầu timestamp hoặc quote để response được coi là hợp lệ.

Sáu request task +một request summary là đường bình thường cho bài Nói đủ; lưu kết quả để retry-save/summary không gửi chấm lại toàn bộ. Tasks được skip có trạng thái riêng; có ít nhất một task chấm được thì summary có thể gợi ý mức từ mẫu đã nộp. Không có bản nào chấm được thì không bịa Speaking; cho tiếp tục/thu lại hoặc kết thúc chỉ Nghe. Không hiển thị cả một bảng “chưa đo”.

Provider/request lỗi: timeout/quota/malformed/abort có retry ngắn, giữ bản đã nộp; không tạo điểm mặc định. Response đến trễ chỉ được nhận nếu attempt/owner còn khớp. Kết quả task hợp lệ nhưng summary lỗi chỉ retry summary; không tự đổi model hoặc gọi trên mount. UI gửi audio theo thao tác Nộp, có mô tả ngắn dùng Gemini và key đã cấu hình, không thêm chuỗi popup consent dài.

## F5. Kết quả và lộ trình

Kết quả Nghe/Nói độc lập: mức, số đúng Nghe khi có, nhận xét ngắn và gợi ý luyện. Chi tiết sửa lỗi có thể trong phần xem thêm nếu hữu ích; không mặc định hiển thị bằng chứng, confidence, khoảng mức, “chưa hiệu chuẩn”, acoustic placeholders hay bài xác minh.

Hoàn tất Nghe có thể xem kết quả và tiếp tục Nói cùng lượt. Không mic/key: Nghe vẫn dùng được; phần Nói có nút thu/cài đặt/thử lại gọn. Gõ chữ là lựa chọn luyện ngôn ngữ riêng, không gán điểm phát âm hoặc chặn kết quả Nghe. Draft/partial/finalized và hai snapshot theo D3; không finalize chỉ vì mở results.

Apply vào lộ trình là thao tác rõ ràng: giữ phần đang học/đã hoàn tất, không tự thay course. Retest tạo assessmentId mới; lịch sử và legacy routes/results vẫn mở được. Với phiên mới bỏ copy cũ “12–20 câu thích ứng”, “một bài nói”, band ở thời điểm dừng và hộp báo cáo bằng chứng.

## F6. UI acceptance

Khi bắt đầu sửa UI, đọc skill UI/UX phù hợp, React best practices và [design system](../../design/system.md)/[CSS ownership](../../design/css-ownership.md). Không cần thiết kế lại app; reuse shared components. Kiểm tra intro, Nghe2câu, Nói main/followup, review, partial/final results và history ở320/390/430/768/1280+, zoom200%,4theme, focus/keyboard, text dài/loading/error/denied mic/expanded popup. Không clipping/overlap/mất scroll; ghi ảnh trạng thái theo [validation](validation.md).
