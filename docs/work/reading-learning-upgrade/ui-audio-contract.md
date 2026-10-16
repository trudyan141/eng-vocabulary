# UI, interaction và audio contract

Target; dùng [scope](scope.md) và [design system](../../design/system.md). Không thay font/theme/mascot identity. UI điều khiển dùng tiếng Việt; bài đọc/câu hỏi dùng tiếng Anh theo trình độ, lời giải tiếng Việt. Nhãn kỹ thuật/hash/request không xuất hiện trong luồng học.

Source update 16/10/2026: user separately requested Reading/Dictation UI parity with current Role. Follow [UI task](../reading-dictation-ui/task_plan.md) and its checkpoint for that implemented subset; do not restart the old inline sidebar or mark the full RDR feature done. Shared PracticeWorkspace/PracticeHistory/HistoryControls own the current UI. Newer design rules supersede suggestions below where they conflict: Pami stays at the learner's position and must never auto-relocate/hide based on control geometry; mode choices use shared underline tabs, compact plain utility actions, all on/off controls use Switch. This UI request does not authorize the full quiz/schema/adaptation project.

## Simplification override — current user requirement

Setup and every inner view must be simple and clear, with one obvious primary action and no broken layout. Setup exposes topic/level/duration and one Generate action; learning mode/extra instructions stay in a shared popup “Tùy chọn học”. Format stays a compact shared tab. Samples are quiet list rows. Progress opens in a shared popup from the setup footer. Reader settings and reading tips use popup/popover, never inline panels shifting content; only current-step controls appear. No full-width statistics block or simultaneous advanced panels. Apply [feature UI acceptance](../../design/system.md#feature-ui-acceptance) to read/help/quiz/cloze/summary/review/history at production widths and zoom, not merely the setup page.

## U1 — Bắt đầu và lịch sử

Thứ tự nội dung:

1. Tiêu đề “Hôm nay bạn muốn đọc gì?”; một dòng mô tả ngắn.
2. “Tiếp tục bài đang đọc”: bài mở gần nhất chưa đánh dấu xong, vị trí đoạn, CTA “Đọc tiếp”. Không có thì ẩn, không tạo thống kê mẫu.
3. Bộ chọn “Cách học” (Thư giãn / Luyện đọc hiểu), “Dạng bài” (Truyện / Hội thoại), “Trình độ” (A1–C2 kèm mô tả), “Thời lượng ước tính” (3/5/10 phút), “Chủ đề”. Default theo scope.
4. Chủ đề preset Đời sống / Du lịch / Công việc / Khoa học / Sở thích; ô chủ đề khác tối đa 120 ký tự. Chip chỉ chọn chủ đề, không gửi request ngay; kế thừa mọi lựa chọn khác.
5. “Tùy chỉnh thêm” chứa yêu cầu tối đa 1000 ký tự. Helper: “Trình độ và thời lượng dùng theo lựa chọn bên trên.” Nếu nhận ra mức/phút khác, báo cạnh field và focus bộ chọn cần sửa; không dùng AI để diễn giải prompt trước khi submit.
6. Tóm tắt ngắn như “Truyện · B1 · khoảng 3 phút · Du lịch”; nút “Tạo bài đọc”. Bài mẫu và lịch sử vẫn mở được khi AI chưa cấu hình. “Tôi chưa biết trình độ” áp dụng A2/3 phút có thể chỉnh, không hứa đánh giá chính xác.

Desktop: vùng tạo bài vừa phải, lịch sử là danh sách phụ mở/thu được; không dồn phần nội dung vào giữa một khoảng trống lớn. Mobile: một cột; History mở drawer có tiêu đề/nút đóng/focus trap/Escape/khôi phục focus. Lịch sử có “Đang đọc / Đã đọc”, cấp, thời lượng ước tính; phần trăm cũ chỉ trình bày như dữ liệu đọc lịch sử, không nhãn “nắm vững”. Xóa có nút hiện trên touch/keyboard, xác nhận hoặc undo. Không xóa bài đang mở mà âm thanh còn phát.

## U2 — Đang đọc

```
Quay lại       Tiêu đề ngắn       Lịch sử
Truyện · B1 · khoảng 3 phút       Thư giãn / Luyện đọc hiểu
Nghe    Cỡ chữ    Trợ giúp    Thêm

[Nhiệm vụ ngắn khi luyện đọc hiểu — có thể thu gọn]

Tiêu đề bài
Đoạn 1 …                            [Nghe đoạn] [Trợ giúp đoạn]
Đoạn 2 …

[Đã đọc xong]    [Kiểm tra hiểu bài — nếu đã chọn luyện]
```

Đây là wireframe thứ tự, không phải bố cục pixel bắt buộc. Cột đọc mục tiêu 65–75 ký tự/dòng ở desktop; co theo màn hình, không ép số ký tự ở mobile. Mặc định 18px/1.8; chọn 18/20/22/24px, line height 1.6/1.8/2.0. Nhớ preference sau ghi thành công; zoom 200% dùng được. Không select-none toàn bài. Giữ Nunito/Vietnamese và IPA fallback đang có.

“Thêm” chứa âm lượng, dịch tự động khi nghe (tương thích hiện có), bài điền từ, nguồn bài nếu có. Cỡ chữ/trợ giúp mở popover hoặc sheet có label; không làm thanh công cụ tràn ngang. “Trợ giúp đoạn” độc lập với nút nghe. Tô từ lưu/đang tra bằng mức nhấn vừa phải, bật/tắt được; không biến mọi từ thành chip hoặc một tab stop. Bàn phím có lối chọn từ/cụm qua vùng văn bản + nút “Tra phần đã chọn”, và lối tra từ bằng ô có label khi không tạo selection được; Enter/Escape/focus return rõ.

Bookmark lấy block gần vị trí đọc, lưu khi dừng cuộn 500ms và khi đổi view; không cập nhật điểm hay tự hoàn thành. CTA ghi completion sau lưu thành công; nếu lỗi cho thử lại, bài vẫn đọc được. URL `story`/`view` hợp lệ mở đúng bài; missing/corrupt ID hiển thị lỗi quay lại, không ghi đè record.

## U3 — Kiểm tra và kết quả

- Quiz một câu/màn hình, có “Câu 1/4”, lựa chọn có label và nút “Trả lời”; không chấm ngay khi vừa chọn radio.
- Giữ đáp án nháp khi quay lại câu/bài. Đáp án lần đầu khóa sau submit; có “Thử lại” riêng. Trước submit không render đáp án/giải thích trong DOM ẩn hoặc tooltip vô tình hiện; đây là UX, không phải hệ thống thi bảo mật.
- Gợi ý quay lại đúng đoạn; chỉ highlight dẫn chứng/hiện lời giải khi người học chọn hoặc đã trả lời. Nút “Câu hỏi chưa hợp lý” đánh dấu bỏ qua, không bị trừ điểm; không gửi report ra ngoài.
- Kết quả có: trạng thái đã đọc, số câu trả lời đúng lần đầu, thông tin đã dùng hỗ trợ/thiếu câu, câu cần xem lại với liên kết dẫn chứng, kết quả sau thử lại riêng. Không dùng màu đơn lẻ.
- Hỏi Dễ / Vừa / Khó tùy chọn; ghi nhận sau save. Gợi ý giữ 3–5 từ/cụm đã chọn, không tự lưu tất cả vocabulary AI.
- “Đọc lại đoạn khó”, “Ôn từ/cụm”, “Chọn bài tiếp”. Leisure kết thúc bằng tóm tắt hoạt động không điểm giả; có thể chọn luyện sau.
- Tóm tắt 1–2 ý bằng ngôn ngữ người học chọn là bản nháp tùy chọn; không gọi provider chấm mặc định.

## Trạng thái bắt buộc

| Trạng thái | Hành vi |
|---|---|
| Đang tải settings/storage | Skeleton hoặc nhãn đang đọc dữ liệu; không lấy default cũ ghi đè preference |
| Không có bài | Có lựa chọn và bài mẫu; không số liệu mẫu |
| Thiếu key/model | Giải thích và link Settings; vẫn mở bài cũ/bài mẫu; không disable mọi Reading |
| Tạo bài/quiz | Nhãn đang tạo + Hủy, không fake %; khóa Enter/chip/CTA tạo trùng |
| Lỗi/rate-limit | Giữ spec và bài; thông báo VI, thử lại theo retryAfter; không tự đổi model |
| Offline | Bài đã lưu đọc được; AI/dịch/âm thanh mạng có trạng thái không khả dụng, không hứa PWA offline |
| Lỗi lưu/quota/DB blocked | “Chưa lưu được…” + thử lại; giữ bản nháp ở bộ nhớ, không toast/celebrate thành công |
| Quiz lỗi/không có | Vẫn đọc; nút tạo/thử lại rõ ràng; không tự chấm bằng fixture |
| Import xung đột | Tóm tắt ID/conflict không chứa nội dung riêng tư; record local còn nguyên |

Các trạng thái form bất đồng bộ có aria-live hợp lý, focus chuyển vào lỗi đầu khi cần; không liên tục đọc lại toàn bài cho screen reader. Control 44–48px, visible focus, heading đúng cấp, nguồn/link semantics đúng, tương phản đo thật. Kiểm tra 320/390/430/768/1280+, text dài/IPA và bàn phím mobile.

## Pami và motion

Workspace báo lesson focus theo cơ chế hiện có hoặc marker rõ (ví dụ `data-reading-focus`), được tháo khi rời bài. FloatingPami chặn idle bubble trong đọc/quiz/dialog/audio; không thêm companion thứ hai hoặc đổi preference ẩn toàn cục. Một nút “Mẹo đọc” mở panel hữu ích theo ngữ cảnh, không dựa vào hover. Khi không còn vị trí trống, thu companion và bubble tạm thời; giữ cách gọi lại, không lưu `mascotEnabled=false` thay người dùng.

Giữ chức năng kéo/mũi tên/Home/ẩn, nhưng tránh cả bounding box bubble/menu phủ CTA, selection, lịch sử và input. Verify thực tế hit testing, không chỉ z-index. Reduced motion OS/manual loại bỏ smooth auto-scroll và animation không cần thiết, vẫn có trạng thái bằng chữ. Không có idle sound hoặc autoplay. Thành công chỉ cheer sau commit.

## Audio

TTS vẫn dùng provider/voice/speed hiện tại; một playback owner qua services/tts. Nghe toàn bài hoặc block chủ động; pause/resume/stop/skip rõ và có tên accessible. Khi đổi bài, mở bài mới, hủy, rời route, tab hidden, đổi rate/theme hoặc bật bài tập thì dừng pending/current audio như contract chung. Bỏ qua callback phát đến muộn bằng session/content epoch; nghe xong không thay trạng thái đã đọc hoặc quiz. Đổi block không gắn dịch bắt buộc với audio. Escape ưu tiên đóng panel hiện tại và dừng cue theo hệ thống hiện có, không phá thao tác input.

Không tải trước toàn bộ audio hoặc gửi cả thư viện cho provider. Tin tức phải giữ nguồn/ảnh/audio và tra từ đang có sau khi dùng chung reader mới.
