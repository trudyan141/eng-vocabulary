# Daily Dictation: tạo bài theo trình độ

Trạng thái: **người dùng đã duyệt và yêu cầu triển khai hết phạm vi chính ngày 17/10/2026**. Không dừng ở demo hoặc chỉ tab tạo bài. Những ý ghi riêng “có thể làm sau” không thuộc phạm vi lần này.

## Điều chỉnh đã duyệt17/10/2026 — luyện tuần tự

Yêu cầu mới của người dùng thay thế các mô tả gợi ý/skip/chọn nhanh/auto-next cũ bên dưới: khi kiểm tra hoặc xin gợi ý chỉ hiện phần đầu đúng và đúng một từ cần sửa gần nhất; che toàn bộ phần sau bằng dấu sao, kể cả từ khớp ở phía sau. Lặp lại cùng đáp án không mở thêm từ. Không còn thang gợi ý chữ đầu toàn câu/hiện toàn đáp án. Bỏ nút Skip và hai mũi tên; phím mũi tên không chuyển câu, danh sách tiến trình chỉ xem. Chỉ câu được kiểm tra đúng mới cho tiếp/tự chuyển; tự chuyển mặc định bật, người dùng có thể tắt trong tùy chọn. Cuối bài tự vào tổng kết khi bật. Full transcript vẫn nghe tham khảo/chọn dòng nhưng con trỏ riêng, không nhảy bookmark luyện. Giữ dữ liệu/legacy skip cũ, không reset điểm hay lịch sử.

## Điều chỉnh UI tạo bài17/10/2026

Theo ảnh Reading/Roleplay mới: hai selector trình độ/số câu cùng hàng phía trên, textarea chủ đề nền accent với nút gửi shared ở góc; chips chủ đề và tùy chọn ở footer. Không còn nút tạo fullwidth hoặc input chủ đề rời rạc. Số câu ở selector10–30 ngoài popup; popup chỉ yêu cầu thêm. Header/source tabs căn giữa, bài mẫu dạng danh sách gọn. Phần này thay mô tả layout tạo bài cũ bên dưới; hợp đồng AI và luyện tuần tự giữ nguyên.

## Mục tiêu và trải nghiệm

Thêm tab `Tạo theo trình độ` cạnh `YouTube` trong Daily Dictation. Người học nhập chủ đề/yêu cầu, chọn CEFR rồi tạo bài tiếng Anh gồm 10–30 câu để nghe và chép ngay bằng giọng TTS đã chọn trong Settings. Bài là một tình huống/câu chuyện ngắn có mạch nội dung; mỗi câu là một lượt chép. Không cần URL/video hoặc phụ đề cho nguồn bài này.

Giữ thế giới thiết kế Pami hiện tại, shared workspace/history/popup/switch; không mở dự án thiết kế lại. Màn tạo bài có chủ đề, trình độ, số câu tự gợi ý và một nút chính `Tạo bài dictation`. Yêu cầu thêm và điều chỉnh số câu nằm trong popup. Mặc định nếu chưa rõ trình độ: A2; người học luôn có thể đổi. Ghi nhớ tab cuối; dữ liệu cũ không bị đổi nguồn.

| CEFR yêu cầu | Số câu mặc định đề xuất | Tính chất nội dung |
|---|---:|---|
| A1 | 10 | Câu ngắn, từ quen thuộc, ý trực tiếp |
| A2 | 12 | Sinh hoạt hằng ngày, cấu trúc đơn giản |
| B1 | 15 | Tình huống thực tế, câu nối ý vừa phải |
| B2 | 20 | Diễn đạt đa dạng, câu ghép và chi tiết hơn |
| C1 | 25 | Ý trừu tượng hơn, cụm từ tự nhiên |
| C2 | 30 | Diễn đạt tinh tế, cấu trúc linh hoạt |

Đây là mặc định sản phẩm để duyệt, không phải quy đổi CEFR chính thức. Số lượng và độ khó là hai thuộc tính riêng: popup cho phép chọn bất kỳ số nguyên 10–30 ở mọi level. Không ép người học nâng cao làm bài dài. Tốc độ mặc định dùng Settings, có thể chỉnh cho phiên luyện; không tự ghi đè cài đặt giọng toàn cục theo level.

## Luồng bài tập

1. Nhập chủ đề → chọn trình độ → `Tạo bài dictation` → hiện tiến độ tạo, có Hủy.
2. Kiểm tra nội dung trả về trước khi lưu: đúng cấu trúc, level yêu cầu, số câu chính xác, câu không rỗng/trùng bất thường, độ dài có giới hạn. Một phần tử là một câu luyện hoàn chỉnh; không cắt mù theo dấu chấm ở tên viết tắt/số thập phân. Lỗi giữ nguyên form; phản hồi đến muộn không thay bài đã mở.
3. Lưu nội dung hợp lệ rồi vào bài; không phát tự động khi vừa mở/lấy lại lịch sử. Lỗi lưu cho phép thử lưu lại nội dung đã tạo, không gọi AI lại và không báo đã lưu giả.
4. Màn luyện nguồn AI dùng bố cục gọn, không có vùng video trống; player nghe dùng UI chung sẵn có theo ảnh2 người dùng (nút play tròn, dải sóng, giọng Settings và nút tốc độ): `Câu 3/15`, nghe/nghe lại, tốc độ, ô nhập, nút chính `Kiểm tra`, hành động phụ `Gợi ý`/`Bỏ qua`. Khi đúng, hành động chính chuyển thành `Câu tiếp`; tự chuyển chỉ khi người học bật tùy chọn.
5. Chọn nhanh câu từ danh sách có trạng thái chưa làm/đang làm/đã đúng/có hỗ trợ/bỏ qua. Lưu bản nháp riêng từng câu, vị trí và tiến trình; đổi câu, đổi view hoặc reload không mất nháp đã lưu.
6. Gợi ý tăng dần khi người học chủ động yêu cầu: chỗ thiếu/sai → ký tự đầu → hiện câu. Transcript đầy đủ vẫn truy cập được; việc xem đáp án được ghi là có hỗ trợ, không tính thành đúng độc lập lần đầu. Dịch Việt chỉ mở theo yêu cầu; lỗi dịch không khóa bài và không tự hiện đáp án trước khi chép.
7. Tổng kết: số câu đúng lần đầu không hỗ trợ, đã sửa đúng, dùng hỗ trợ/đã xem đáp án, bỏ qua/chưa làm; một nút chính `Luyện lại câu cần ôn`. Bài đang dở không hiện kết quả như đã hoàn tất. Dấu hoàn thành thủ công trong lịch sử cũ không trở thành điểm nghe hiểu.

## Cải tiến đề xuất và ưu tiên

**Đợt đầu — phạm vi khuyến nghị duyệt cùng tab mới:**

- Tab tạo bài 10–30 câu và TTS theo Settings; không gọi dịch vụ YouTube/Supadata trong luồng tạo bài này.
- Nghe lại nhanh, tốc độ 0.75×/1×/1.25× khi đường phát hỗ trợ; tùy chọn lặp tắt mặc định, bật 1–3 lượt và khoảng nghỉ. Không hiển thị tốc độ giả nếu provider không áp dụng được.
- Phím nghe lại riêng dùng được khi textarea đang focus; Enter kiểm tra, Shift+Enter xuống dòng; không chiếm Space/arrow/chord hệ điều hành khi đang gõ, composition hoặc mở popup. Có nhãn hướng dẫn chính xác.
- Cải thiện chấm bằng căn chỉnh từ để chỉ rõ thiếu/thừa/sai thay vì lệch toàn bộ phần sau. Chuẩn hóa hoa thường, dấu câu và apostrophe cong/thẳng; quy tắc số/chữ và dạng rút gọn phải chốt bằng ví dụ. Không mặc nhiên chấp nhận từ đồng nghĩa vì bài yêu cầu chép điều đã nghe. Chấm xác định bằng logic, không gọi AI cho mỗi lần Check.
- Nháp từng câu, tiếp tục đúng vị trí, danh sách chuyển câu và tổng kết/luyện lại. Giữ hành vi tương thích ở nguồn YouTube, chạy regression các phần dùng chung.
- Hai bài mẫu nguyên bản A1/A2, không cần key tạo nội dung; âm thanh vẫn phụ thuộc giọng/provider có sẵn. Thiếu key tạo bài dẫn tới Settings, không giả vờ AI đã tạo.

**Có thể làm sau:** hội thoại nhiều giọng, giải thích sâu nối âm/âm yếu theo câu sai, ôn từ vựng từ bài. Các tính năng này chưa nằm trong đợt đầu; không tự đưa từ vào flashcards hoặc đổi lịch ôn.

## Thiết kế triển khai

1. Tách nguồn bài khỏi điều kiện `videoId`: nguồn `youtube` và `generated` dùng chung lượt luyện/answer/history; bộ phát riêng theo nguồn. Adapter đọc bản ghi cũ mặc định YouTube; không bịa video ID/timestamp cho bài AI.
2. API/service tạo dictation chuyên biệt, tái sử dụng xác thực key/model, deadline/hủy và cơ chế chống response cũ của Reading ở mức phù hợp. Không gọi nguyên API tạo Reading rồi cắt đoạn, vì hợp đồng Reading đo theo từ/thời lượng, không đảm bảo 10–30 câu.
3. Tái sử dụng TTS thống nhất và cache đúng nội dung/provider/voice/model/tốc độ. Phát từng câu khi cần, không yêu cầu tổng hợp cả 30 câu trước khi học. Chỉ một nguồn âm thanh hoạt động; dừng/hủy khi đổi câu/bài, rời trang, ẩn tab hoặc nhận phản hồi muộn. Lỗi audio giữ nguyên nháp, không tăng tiến trình; không âm thầm đổi giọng đã chọn.
4. Mở rộng dữ liệu có phiên bản và adapter tương thích; giữ `dictation_history`, `dictation_sessions_<id>` và dữ liệu hiện có. Nháp/trợ giúp/kết quả mới có validation và quy tắc merge riêng; không gộp theo phần trăm đơn thuần làm mất nháp hoặc ghi đè kết quả lần đầu. Chống tab cũ/response cũ phục hồi bài đã xóa hoặc ghi sai phiên.
5. Cập nhật backup/import cho cả hai nguồn và trạng thái luyện, giữ credential ngoài export, không tuyên bố offline khi audio chưa sẵn sàng. Không tăng version IndexedDB chỉ để thêm metadata nếu không cần store mới; quyết định chi tiết storage chốt trước code.

## Nghiệm thu

- A1–C2 sinh đúng số câu đã chọn trong 10–30; sai cấu trúc/số câu bị chặn trước khi vào lịch sử. Missing key, timeout, quota, Hủy và response cũ có hành vi rõ ràng.
- Audio đọc đúng câu/giọng; nghe lại, lặp, đổi tốc độ, chuyển câu nhanh, mở lịch sử, ẩn tab/rời trang không phát chồng hoặc phát lại response cũ. Kiểm tra thật provider đã chọn; mock không thay thế kiểm chứng này.
- Thiếu/thừa một từ, apostrophe, dấu câu/hoa thường và nhập tiếng Việt composition có fixture độc lập. Nháp, vị trí, hỗ trợ, lần chấm đầu và luyện lại sống qua reload.
- Bản ghi/backup YouTube cũ mở được; export/import bài mới không mất dữ liệu cũ/credentials/lịch ôn; storage bị từ chối/hết dung lượng không có trạng thái đã lưu giả.
- Kiểm tra setup, đang tạo/lỗi, luyện, gợi ý, transcript, tổng kết, lịch sử và popup ở 320/390/430/768/1280+, zoom 200%, bốn theme, keyboard/focus và mobile keyboard. Không overflow/clipping/overlap/lost scroll.
- Sau code mới chạy check CSS, unit/integration vùng dictation/backup/TTS, typecheck/lint và affected production E2E. Mở rộng phạm vi khi có rủi ro shared/data; không chạy full suite chỉ vì lập kế hoạch.

## Trình tự triển khai đã thực hiện

1. Chốt hợp đồng nguồn bài, số câu, chấm và lưu tương thích.
2. Làm luồng tạo → nghe từng câu → chép → tiếp tục lịch sử.
3. Bổ sung bộ cải tiến đợt đầu và tổng kết/luyện lại.
4. Kiểm tra dữ liệu cũ, backup, audio, giao diện; bàn giao preview local và bằng chứng. Không push/deploy/merge.

Nguồn và giới hạn điều tra: [findings.md](findings.md). Điểm tiếp tục: [progress.md](progress.md).
