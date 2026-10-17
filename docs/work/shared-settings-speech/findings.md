# Giọng đọc chung từ Settings · 17/10/2026

Nguyên nhân đã xác nhận: ba màn từ vựng ưu tiên phát file MP3 từ điển trước khi dùng TTS. Vì vậy chọn Emma trong Settings vẫn không quyết định giọng của những nút này, và chúng không đi qua đường Edge vừa tối ưu. Kiểm tra giả lập file MP3 lỗi tái hiện được việc không gọi Edge. Đây là nguyên nhân bỏ qua cấu hình đã chứng minh; chưa có benchmark xác định tốc độ máy chủ MP3 thật ở thời điểm người dùng chụp ảnh.

Đã sửa local:

| Nơi đọc | Hành vi hiện tại |
|---|---|
| Tra từ, My Words, Flashcards: từ và câu ví dụ | Chung provider/giọng/tốc độ Settings, cache và đường Edge đã tối ưu |
| Reading: truyện, hội thoại, tin tức và loa trong popup tra từ | Theo Settings; hội thoại không còn ép giọng Edge theo giới tính |
| Speaking: Roleplay, Opinions, Your questions, IPA | Các caller đang hoạt động đã dùng Settings; giữ luồng tự đọc vừa sửa |
| Skills | Giọng từ Settings; tốc độ ban đầu lấy Settings thay vì luôn1× |
| Dictation/Shadowing mẫu đang luyện | Giọng từ Settings; nút tốc độ riêng của bài vẫn là điều chỉnh rõ ràng cho lượt luyện |
| Shadowing: nghe lại chữ mẫu của bản thu cũ | Dùng chữ nguồn đã lưu và Settings hiện tại để tạo giọng; không ép lại provider/voice cũ |

Bản ghi âm người học, video/YouTube/file nhập là âm thanh nguồn, không đổi giọng bằng TTS. Cue hiệu ứng vẫn theo tùy chọn riêng. Các nhãn IPA UK/US được giữ; giọng đã chọn quyết định âm thanh nghe được. Không đổi dữ liệu học, lịch flashcard hoặc di chuyển/xóa metadata URL âm thanh.

Rà soát toàn bộ lời gọi `speakSentence`, `useTTS`, `new Audio`, `speechSynthesis`, `playURL` và các helper giọng cố định. Các helper Edge cũ còn định nghĩa trong service nhưng không còn caller UI; không dùng chúng làm bằng chứng cho luồng đang chạy. Không thêm provider fallback.

## Căn câu ví dụ

Đã đo hàng cũ: tâm loa và tâm câu ngắn lệch10,625px vì `items-start` ghép nút44px với dòng chữ thấp hơn. Hàng mới thuộc một CSS owner, căn giữa loa với khối chữ, giữ chữ dài xuống dòng và chỗ cho bản dịch. Kiểm tra computed geometry sai lệch≤1px, vùng bấm≥44px, không cắt chữ tại320/390/430/768/1280px, bốn theme và zoom200%. Đã xem ảnh production desktop/mobile; loading, lỗi và retry không làm lệch hàng.

## Bằng chứng và giới hạn

Production build `T-rKtlthi3X_6d7y6vcI_`, Node24.14.1/npm11.11.0. Full check pass331 tests,2 skipped; docs/workflow/CSS/typecheck/lint pass. Browser kiểm tra riêng từ vựng/UI, Reading story/dialogue và popup, Skills, Shadowing cũ→Settings mới; số lượng/lệnh/hash ở [evidence](evidence.json).

Hai lượt bấm loa từ vựng thật bằng Edge trên Chrome: desktop khoảng1,39giây, mobile giả lập khoảng1,86giây tính đến lúc test quan sát trạng thái playing. Mỗi lượt có đúng1 request Edge,0 request MP3 từ điển. Đây là hai mẫu sau sửa, không phải trung vị hay so sánh latency trước/sau; mạng và dịch vụ vẫn ảnh hưởng. Không tuyên bố phát tức thì, nghiệm thu điện thoại thật hoặc chất giọng bằng tai.

Preview: [Tra từ local](http://127.0.0.1:3192/). Reload tab cũ; Settings chọn Edge và giọng mong muốn. Chưa deploy. Log/ảnh/trace trong `.local/shared-settings-speech/` được ignore.
