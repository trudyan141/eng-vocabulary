# Listening: tạo MP3 hỏi–đáp và playlist file · tra cứu 18/11/2026

## Yêu cầu đang được lên kế hoạch

Trong khu vực **Nghe**, nhập một câu hỏi phỏng vấn và câu trả lời mẫu; chọn giọng cho từng phần; tạo file MP3, nghe thử và tải xuống. Thêm lựa chọn file audio hoặc cả folder để nghe thành playlist. Chưa triển khai code.

## Đã có

- `/settings` có nguồn đọc, danh sách voice, tốc độ, nghe thử và lưu cấu hình chung. Các màn hình luyện Listening đã dùng cài đặt TTS chung.
- Edge Neural có danh mục voice dùng chung tại `src/lib/edge-voices.ts` (cùng danh sách trong ảnh), endpoint `/api/tts/edge` trả `audio/mpeg`, hủy request và lỗi rõ ràng. `src/services/tts/edge.ts` đã nhận MP3 dưới dạng `Blob`.
- `src/services/tts/index.ts` có playback owner, trạng thái loading/playing, hủy, và tiện ích nghe `Blob`/URL. Dictation dùng player chia sẻ, nhãn giọng và nút tốc độ.
- Có vài mẫu `<audio controls>` cho nghe lại bản thu/blob và có import media trong Shadowing; đây không phải thư viện playlist Listening.

## Trạng thái sau phase A/B

- Đã triển khai local: `/listening/create-mp3` có form Question/Answer, Edge Neural voice riêng cho mỗi phần (không đọc/chỉnh global Settings), một nút tạo một MP3 ghép theo thứ tự, một preview và một download.
- Đã triển khai local: playlist trên cùng màn hình hỗ trợ nhiều danh sách, file/folder selection, manifest localStorage, import/export JSON, relink file sau reload, queue và phát nối tiếp.
- Playlist tổng quát để chọn nhiều file audio, chọn folder, xếp hàng, chuyển bài và nghe tiếp trong Listening. Import media của Shadowing đi cùng phụ đề để luyện Shadowing và không cung cấp playlist độc lập.
- Không thấy cấu trúc lưu file MP3 đã tạo bền vững; blob/cache phát TTS hiện có không phải thư viện file xuất được.

## Ranh giới kỹ thuật ảnh hưởng plan

- Endpoint Edge hiện nhận tối đa12.000 ký tự mỗi yêu cầu, trả MP3 tối đa8 MiB và có deadline15 giây. Câu trả lời dài hơn giới hạn cần báo lỗi cục bộ rõ ràng; không tự cắt âm thầm.
- Danh sách voice trong ảnh tương ứng Edge Neural. Browser TTS phát trực tiếp trên thiết bị, không cung cấp MP3 blob; do đó plan MVP nêu rõ MP3 dùng Edge Neural, không giả vờ xuất file từ Browser và không âm thầm đổi cấu hình Settings.
- Import folder qua `webkitdirectory` là khả năng trình duyệt không đồng đều. Plan cần fallback chọn nhiều file; file chỉ đọc tại thiết bị, object URL bị thu hồi khi bỏ playlist/rời màn hình. Không upload, đồng bộ hay lưu audio vào IndexedDB.
- Không ghi nội dung câu trả lời hoặc dữ liệu audio vào log/checkpoint; nội dung là dữ liệu người dùng.

## Entry points đã đọc

- `docs/features/listening.md`, `docs/features/settings.md`
- `src/app/api/tts/edge/route.ts`, `src/lib/edge-tts.server.ts`, `src/lib/edge-voices.ts`, `src/services/tts/edge.ts`, `src/services/tts/index.ts`
- `src/components/settings/AvailableVoices.tsx`, `src/components/settings/VoiceProviderSettings.tsx`
- `src/components/listening/dictation/*`, `src/components/shadowing/ShadowWorkspace.tsx`, `src/components/shadowing/ShadowLessonView.tsx`
- UI/UX Pro Max: UX tìm được hướng dẫn về focus nhìn thấy, tên truy cập cho nút icon và thứ tự tab; đây là hướng dẫn chung, không phải thiết kế UI đã nghiệm thu.

## Quyết định triển khai

Phase A ban đầu được diễn giải thành hai clip; người dùng đã đính chính yêu cầu: Question và Answer phải chung một MP3. Live probe cho thấy Edge Read Aloud đóng kết nối với close code 1007 cho SSML có nhiều voice; request một voice hoạt động. Vì vậy server tổng hợp mỗi đoạn trong request Edge riêng rồi ghép hai luồng MPEG frame thô theo thứ tự. Mỗi phần có voice picker riêng, nút nghe thử bằng text hiện tại; một thao tác tạo sinh một file, một preview và một download. Không dùng voice Settings làm mặc định.

Phase B được người dùng duyệt và triển khai local: player có icon hiện/ẩn queue, mở file/folder, kéo thả, import/export JSON; chọn/thả file đầu tiên tự tạo playlist. Manifest ở localStorage, file cần chọn lại để liên kết sau reload. localStorage không lưu file bytes hoặc quyền đọc file. Không parse transcript/metadata thành bài học.

Hai phần trên được tách thành giai đoạn trong plan để review hành vi trước khi bắt đầu code; người dùng có thể ưu tiên MVP xuất MP3 trước.
