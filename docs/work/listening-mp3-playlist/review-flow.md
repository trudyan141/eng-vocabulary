# Flow review cho người dùng · Tạo MP3 phỏng vấn và playlist

**Mục đích:** mô tả luồng đã chốt để review thao tác. Tính năng đã được triển khai local.

## A. Tạo và tải một MP3 gồm câu hỏi và câu trả lời

1. Từ **Nghe**, mở **Tạo MP3**.
2. Nhập câu hỏi vào ô `Question`, ví dụ “Tell me about yourself”. Chọn giọng hỏi, ví dụ Emma (US Natural).
3. Bấm **Nghe thử giọng** dưới picker Question để tạo và nghe đoạn text hiện có bằng voice đã chọn. Đổi nội dung hoặc voice sẽ bỏ bản nghe thử cũ.
4. Nhập câu trả lời mẫu vào ô `Answer` nhiều dòng, chọn giọng trả lời riêng, rồi có thể **Nghe thử giọng** cho phần này.
5. Bấm nút **Tạo MP3** duy nhất bên dưới cả hai phần. Server tổng hợp mỗi đoạn bằng voice tương ứng rồi ghép theo thứ tự Question → Answer thành một MP3.
6. Khi hoàn tất, một player xuất hiện để nghe toàn bộ câu hỏi rồi câu trả lời.
7. Bấm **Tải MP3** để mở browser download theo tên gợi ý `tell-me-about-yourself-interview.mp3`; cùng lúc app lưu thêm một bản trong `local-mp3-downloads/` ở thư mục project. Folder tự tạo và bị Git ignore. Nếu tên file đã có, app thêm suffix số thay vì ghi đè.
8. Nếu chạy app từ host không phải loopback hoặc project folder không ghi được, browser download vẫn chạy; app sẽ báo chưa lưu được bản project.
9. Sửa một trong hai text hoặc voice sẽ bỏ preview hiện tại để tránh nghe/tải nhầm phiên bản cũ. File đã tải trước đó vẫn nằm trong Downloads của thiết bị; bản project có tên trùng sẽ dùng suffix.

**Nếu có lỗi:** nếu một phần trống/quá dài hoặc Edge lỗi, app không tạo file một phần; có thể sửa và bấm tạo lại để sinh lại toàn bộ MP3.

## B. Nghe playlist từ file của thiết bị

1. **Playlist audio** mở như một music player: khu cover và nút phát ở bên trái, queue ở bên phải, thanh tiến trình/âm lượng ở dưới. Trên mobile, các khu vực xếp dọc.
2. Dùng **Mở file**, **Mở folder**, hoặc kéo thả audio vào queue. File đầu tiên tự tạo playlist mặc định; bấm một track trong queue để phát, hoặc dùng nút Phát / Bài trước / Bài tiếp theo.
3. Tìm track bằng ô tìm kiếm; tua bằng thanh tiến trình, chỉnh âm lượng ở thanh dưới. Icon danh sách phát trên header ẩn/hiện queue.
4. Dùng **Tạo playlist** để đặt tên danh sách mới, chọn playlist trong dropdown, hoặc **Import / Export** manifest JSON. File audio không nằm trong manifest.
5. Khi import manifest cũ/reload trang, chọn lại các file trên thiết bị để liên kết với tên file trong danh sách; localStorage không thể giữ file hoặc quyền đọc folder sau khi đóng trang. Các mục chưa liên kết được giữ trong manifest nhưng không hiện thành hàng có thể bấm; queue chỉ hiện file đã mở được và player hướng dẫn chọn lại file/folder để khôi phục.
6. MP3 tạo từ form chứa Question + Answer trong ID3 lyrics tag, giữ cả dòng trống giữa các đoạn. Mở hoặc kéo chính file đó vào playlist: app đọc script từ metadata, hàng bài báo **Có script karaoke**, và panel lời hiện dưới player với từng đoạn xuống dòng. Chọn **Xem script** để tới panel. File MP3 khác không có lyrics tag được báo **Không có script karaoke**; không có ô nhập lời hay nhận dạng giọng nói. Từ đang đọc được tô sáng theo tiến độ audio, và tua cũng đổi từ được tô sáng. Nhịp chữ là ước lượng theo độ dài từ/dấu câu trên tổng thời lượng file.

## Quyết định đã duyệt và hành vi hiện tại

- Đã chốt: một file Question → Answer với một nút tạo, một preview, một download; mỗi phần chọn Edge Neural voice riêng, không dùng voice mặc định Settings.
- Đã chốt: phase A trước, playlist sau.
- Đã chốt và triển khai: playlist lưu manifest localStorage/import/export; file audio không nằm trong manifest và cần chọn lại khi phục hồi.
- Player được trình bày như một app nghe nhạc với cover themed, queue bên cạnh, playback bar, tìm kiếm, play/pause, tua và âm lượng.
- Khi đang phát, waveform cover và track chuyển động; animation dừng khi pause và tắt theo Reduce Motion.
- Bản generated MP3 chỉ được ghi vào project sau khi người dùng bấm Tải MP3; file ở folder Git-ignored, không đồng bộ/cloud/backup.
