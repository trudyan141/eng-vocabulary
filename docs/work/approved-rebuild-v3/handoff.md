# Pami v3 · bàn giao local để manual test

Phạm vi được duyệt: CoachMyEnglish trong eng-vocabulary. Triển khai local trên nhánh `codex/local-app-rebuild`; không push, deploy hay merge main. Tài liệu này là hướng dẫn kiểm thử; trạng thái và bằng chứng duy nhất nằm trong [tasks.json](tasks.json).

## Mở đúng bản

[Ứng dụng production local](http://127.0.0.1:3102/skills). `/` vẫn là Dictionary. Port 3116 là prototype cũ;3001 có thể là build cũ. Dữ liệu thuộc browser origin: đổi hostname/port sẽ thấy kho riêng. Không có thao tác xoá/reset dữ liệu cũ; dùng Settings → Export Data / Import Data nếu muốn chuyển dữ liệu thật sang origin này. Phiên browser kiểm tra dùng dữ liệu tổng hợp, không dùng lịch sử học cá nhân.

Không có Gemini key vẫn mở được 9 dạng bài biên soạn có nhãn nguồn. Khi cấu hình key, bài được tạo theo spec khi mở lần đầu; nội dung thành công được lưu và dùng lại. Lỗi key/quota/mạng có retry hoặc lựa chọn bài biên soạn rõ ràng. Các bài nói không có đánh giá AI được lưu “chưa chấm”; không xuất hiện điểm80/90 giả.

## Hành trình nên thử

1. **Assessment:** chuẩn bị loa/micro hoặc chọn gõ; làm12–20 câu nghe; dừng rồi mở lại đúng phiên; gõ/ghi âm phần nói, sửa transcript và reload; hoàn thành. Kết quả thể hiện Listening/Speaking riêng, số câu đúng theo 4 nhóm và mức độ tin cậy. Phát âm/fluency âm thanh “Chưa đo”. Đây là chẩn đoán theo quy tắc, không phải chứng chỉ/CAT đã hiệu chuẩn.
2. **Từ kết quả đến bài thật:** Tạo lộ trình → chọn một dòng bài trong ngày. Nội dung phải mở được; nhập câu trống bị từ chối. Thử sai, gợi ý, sửa đúng, bỏ câu; reload giữa bài và sau hoàn thành. “Học phần tiếp theo” mở đúng spec tiếp theo, không quay về bộ chọn kiểu.
3. **Chín dạng bài:** Practice → Một bài nhỏ hôm nay: Nghe ý chính, nối âm, chép đoạn, từ trong ngữ cảnh, shadowing, nói4–3–2, dùng từ, diễn đạt tránh từ và ghép câu. Mỗi dạng có nội dung/đáp án hoặc rubric riêng. Sprint giữ 3 vòng, có tạm dừng; nền/idle không cộng thời gian. Không có micro vẫn có text mode.
4. **Đánh giá lại:** làm bài mới, xem lịch sử; chọn giữ lịch hoặc áp dụng cho bài chưa mở. Bài đang làm/đã làm và nội dung cũ giữ nguyên. Ngày 28/56 có một khối đánh giá 15 phút trong tổng 60 phút dự kiến, hoàn thành đánh giá đánh dấu đúng khối, không tạo điểm bài luyện giả.
5. **Progress:** Today, Roadmap và Progress phải thống nhất sau reload. Câu có gợi ý, câu bỏ qua và phần chưa chấm hiển thị riêng. Gợi ý đổi mức cần đủ dữ liệu, chỉ đổi tối đa một band của nhóm phù hợp sau khi bấm áp dụng.
6. **UI/Pami:** thử mobile và desktop; menu More mở đủ trang phụ; Dictionary, My Words/Flashcards, Writing, Reading/News, Dictation, Speaking/3 mode Roleplay và IPA vẫn dùng được. Thử Sunshine/Sakura/Mint, Night/System rồi reload. Hover/focus/tap Pami và avatar; nút trả lời không bị bong bóng che. Settings có 9 biểu cảm để xem.
7. **Âm thanh/chuyển động:** hiệu ứng mặc định tắt; bật bằng biểu tượng loa hoặc Settings. Nghe mẫu là nút riêng. Thử đúng/sai/hoàn thành, Escape/tạm dừng/đổi trang/ẩn tab; không còn âm thanh hay micro chạy nền. Bật reduced motion/Pami off rồi kiểm tra feedback vẫn rõ bằng chữ.
8. **Dữ liệu:** Settings export→import vào browser/origin thử nghiệm sạch, mở lại bài vừa làm. File v2 giữ Skills/recording có giới hạn, không chứa API key; nhập lại không nhân đôi bằng chứng. Bản ghi giới hạn 5 MiB/mục, 25 MiB/tổng để xuất; quá giới hạn báo lỗi, không âm thầm bỏ. Kho từ có tìm kiếm và 40 từ/trang, cơ chế review cũ được giữ.

## Bằng chứng và giới hạn

Số liệu cuối cùng/điều kiện nằm trong [release evidence](evidence/release-local.json) và [performance report](../../performance/pami-v3.md). Code/IDB/provider fixture và browser production đã kiểm tra; provider thật, chất lượng loa/micro, iOS/Android vật lý, HTTPS install/update/offline và việc Antigravity thực sự discover/run workflow cần kiểm tra riêng. Không gọi các phần đó là đã pass từ mock hay emulation.

Cold mobile lab có ngoại lệ LCP so với mục tiêu 2,5 giây; JS/transfer/font/TBT/CLS và số đo tải dữ liệu lớn được ghi riêng. Không suy ra field INP hay bảo đảm tốc độ mọi điện thoại từ Lighthouse.

## Tiếp tục bằng AI

Đọc AGENTS→docs/ai/START→progress.md; dùng `node docs/ai/workflow.mjs context W5-ACCEPT` cho lần manual acceptance này. Khi báo bug mới, tạo task riêng có bước tái hiện, đọc đúng contract/code, chạy kiểm tra bị ảnh hưởng; không đọc lại toàn bộ audit hay tự tạo bộ tracker khác. Sau khi người dùng nghiệm thu và đóng rebuild, giữ regression tests/data/design contracts; không bắt feature tương lai sửa ledger lịch sử.
