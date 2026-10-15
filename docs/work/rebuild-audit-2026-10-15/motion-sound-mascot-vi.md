# UI v3 · Pami Kitten, interaction và sound

15/10/2026 · Bổ sung theo review trực tiếp của user. Giữ layout và bốn theme đã duyệt; thay mascot cũ bằng mèo chibi kem, tai nghe tím, nơ bạc hà. Đây là **prototype review**, chưa sửa app Next.js, pipeline AI hoặc lưu kết quả học thật.

Mở [bản mẫu v3](http://127.0.0.1:3116/design-review.html?v=chibi3). Hôm nay có mascot lớn; avatar góc trên dùng cùng nhân vật. Vào **Cài đặt → Góc biểu cảm của Pami** để thử đủ chín trạng thái. Trong bài luyện mở **Thử hiệu ứng của bản mẫu**, điền câu đúng/sai rồi bấm kiểm tra. Nút **Âm: Bật/Tắt** nằm trên thanh review, đồng bộ với Cài đặt.

## Bộ hình đã tạo

Dùng built-in imagegen tạo hai PNG gốc: atlas 3 × 3 đủ chín poses và avatar cận mặt. [Prompt và thông tin xuất](assets/mascot-generation.md), [atlas gốc](assets/pami-kitten-expressions.png), [avatar gốc](assets/pami-kitten-avatar.png). WebP thực tế: atlas 768² **152.734 bytes**, avatar 192² **11.842 bytes**, tổng **164.576 bytes** (~161KiB). Giữ alpha; UI/favicon chỉ tải WebP, không tải PNG master 3,4 MB. Không thêm dependency.

Animation hiện dùng đổi pose + CSS transform ngắn, không phải rig xương hoặc clip video. Atlas là một request, không có canvas/RAF/idle rendering loop. App thật cần favicon16/32px và app icons/maskable xuất riêng từ approved head, kiểm silhouette/safe zone; avatar 192px trong prototype chưa thay thế bộ PWA thật.

| Trạng thái | Trigger | Biểu cảm / lời nói | Motion / sound |
|---|---|---|---|
| Sẵn sàng | Mở màn, kết thúc phản hồi tạm | Mắt mở, ngồi ngoan; “Mình ở đây, cùng bạn học từng chút một!” | Tĩnh, không autoplay |
| Xin chào | Rê chuột hoặc focus mascot/avatar | Vẫy tay; “Hi bạn! Hôm nay mình khám phá điều gì nhỉ?” | Nhún/vẫy550ms; avatar gật400ms; không tiếng khi hover |
| High-five | Click/tap mascot/avatar | Ôm tim, mắt cười; “Mình thích học cùng bạn lắm!” | Cheer ngắn, hai nốt khi bật sound |
| Lắng nghe | Bấm nghe câu/từ/bài đọc | Đặt tay lên tai nghe; “Mình nghe cả cụm nhé.” | Waveform chỉ trong playback, tối đa6,5s; giọng máy explicit |
| Đúng rồi | So khớp câu mẫu đúng | Hai tay reo vui; “Bạn bắt được cả cụm rồi đó!” | Tick300ms, tối đa8 sao <1s, chime3 nốt ~420ms |
| Thử lại | Câu khác mẫu | Nghiêng đầu, đưa tay động viên; “Mình nghe chậm và thử lại nhé!” | Panel240ms, hai nốt dịu ~320ms; không rung màn/buzzer |
| Hoàn thành | Đi hết5 câu | Cúp sao; “Bạn đã hoàn thành! Nghỉ một chút cũng xứng đáng.” | Màn summary, tối đa8 sao, fanfare4 nốt <700ms |
| Nghỉ chút nhé |45 giây không thao tác ở lesson, tab đang hiện, không nghe/đã đúng | Ôm sách, mắt lim dim; “Muốn nghỉ một chút không? Bài học vẫn ở đây chờ bạn.” | Không tiếng/thông báo hệ thống; tự trở về sau6s |
| Gợi ý | Bấm gợi ý | Suy nghĩ + bóng đèn; “Mình gợi ý một chút, rồi bạn tự thử nhé!” | Chữ gợi ý rõ, không sound bắt buộc |

Không chê bai, khóc lóc, nhắc mất streak, ép học thêm hoặc gọi pronunciation tốt khi chưa đo. Đổi pose vẫn có ý nghĩa khi tắt animation. User tắt Pami thì ẩn companion và lời nhắc; gallery chủ động vẫn xem được.

## Rà theo màn hình

| Màn | Tương tác hoạt động trong v3 | Khi triển khai app thật |
|---|---|---|
| Hôm nay | Hover/focus/click Pami, bubble, avatar; CTA mở bài mẫu | Resume exercise đã lưu, không random regenerate |
| Lộ trình | Chọn8 tuần, selected state và đổi nội dung; mở lesson mẫu | Generate/progress/retry/cancel từ pipeline thật; không dùng animation giấu lỗi |
| Phòng luyện | Pressed state, chuyển màn có focus heading | Đủ9 renderer thực, giữ links cũ |
| Bài luyện |5 câu có correct/retry/empty/hint, nghe/dừng/rate, giữ draft khi rời/quay lại, skip, next, summary/restart | Chấm theo từng loại bài; lưu attempt idempotent; completion chỉ từ dữ liệu thật |
| Sổ từ | Filter4 từ mẫu theo search/tab, empty state, lật thẻ, nghe từ | Không đổi lịch SRS khi flip/hover; rating mới cập nhật lịch |
| Đọc & nghe | Nghe bài mẫu; chạm2 từ mở nghĩa; lưu mẫu có tick/toast | Giữ scroll/context, dedupe từ, highlight đúng phần đang phát |
| Hội thoại & IPA | Nghe mẫu hội thoại, chuyển sang lesson demo | Mic permission/record/stop theo thao tác; không nhận diện giả |
| Tiến bộ | Chạm hoặc dùng keyboard chọn từng cột biểu đồ, hiện phút mẫu | Dữ liệu đủ mới hiện thành tích/badges, không fake progress |
| Tra từ |4 entry cố định, unknown state, Enter để tra, nghe/lưu có phản hồi | Request loading/cancel/error/empty và dữ liệu thật |
| Đánh giá | Chuyển focus và mở sample lesson, cảnh báo transcript | Thiết bị/listening/speaking thực; pronunciation “Chưa đo” khi chưa có audio |
| Cài đặt | Theme, âm, Pami, reduced motion hoạt động; thử9 biểu cảm | Lưu prefs versioned/hydration-safe; backup không xuất credentials |

## Sound, accessibility và hiệu năng

- Sound hiệu ứng mặc định tắt lần đầu. Bật qua thao tác user; không tiếng khi load/nav/hover/nhắc nghỉ. Prefs riêng `coach-chibi-review-v3`; chỉ prototype prefs, không đụng IndexedDB/app settings. Theme review chưa persist.
- Web Audio sine cues tự tạo, không asset âm thanh tải ngoài. Volume nhẹ0,055 gain/node; tối đa4 oscillator, chống spam140ms. Âm trước được dừng trước cue mới; không xếp hàng.
- Giọng đọc browser chỉ bắt đầu khi bấm nghe, độc lập với sound hiệu ứng. Bấm lại/Escape/đổi tốc độ/đổi theme/chuyển màn/ẩn tab rời trang sẽ hủy playback; tắt sound cũng dừng tiếng đang phát. Không resume tự động. Khi đọc, không chồng chime. Giọng thiết bị khác nhau; nếu không hỗ trợ có thông báo và fallback chữ.
- Tôn trọng OS `prefers-reduced-motion`, cộng thêm nút “Ít chuyển động”. Khi OS reduce thì UI không được bật ngược. Tắt animation vẫn giữ kết quả, nghĩa từ, selected và text. Không lấy sound làm kênh duy nhất.
- Semantic button/switch/progressbar, icon có tên, feedback/toast live region, focus heading khi đổi màn, Ctrl/Cmd+Enter kiểm tra, Escape dừng audio/đóng More. Không animation chiều cao/layout. Chỉ opacity/transform; chart reveal400ms một lần.
- Bản review còn metadata nhỏ; app thật phải nâng hit target44–48px và body/input16px như visual contract. Không gọi đây là chứng nhận accessibility hay perf mobile production.

## Acceptance bổ sung vào W2–W5

| ID | Điều kiện giao app thật |
|---|---|
| UI-MASCOT-02 | Cùng identity ở hero/avatar/lesson; đủ9 state + copy map; hover có focus/tap tương đương; Pami không che chữ/CTA/input; toggle ẩn hoạt động |
| UI-FEEDBACK-03 | Empty không chấm; wrong giữ câu trả lời và retry; correct có giải thích; next không double-submit; complete/counts chỉ khi attempt hợp lệ và đã lưu |
| UI-AUDIO-04 | Opt-in, mute/dừng ngay, không overlap/late start saucancel; test repeat/navigation/tabhidden/providererror; không autoplaynav |
| UI-MOTION-05 | OS/manual reduced motion cho toàn bộ CSS/JS; text/icon vẫn đầy đủ; particle giới hạn và cleanup; không background loop |
| UI-ROUTES-06 | Tất cả26 routes thực có state loading/error/empty/success/focus đồng bộ, gồm các màn cũ; matrix11 màn review không thay thế route acceptance |

Kết quả kiểm tra nằm ở [verification](verification.md) và `evidence/motion-sound-browser-checks.json`. Không dùng điểm Lighthouse app cũ để khẳng định bundle/art mới đã đạt performance budget.
