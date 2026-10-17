# Hợp đồng âm thanh và UI

## Controller phiên

Một owner điều phối nguồn mẫu và capture, không dùng hai audio owners tranh nhau. Cho phép đúng **một playback + một mic** trong phase shadowing; nghe mẫu/nghe mình để so sánh phát lần lượt. Audio ngoài phiên, cues và recognition không chen vào lượt.

| Phase | Hành vi / ra khỏi trạng thái |
|---|---|
| ready / listening | Gesture mới phát; sample lỗi quay lại retry, không nhận là đã nghe |
| echo | Phát mẫu rồi khoảng để người học nhại; nhãn echo rõ |
| preparing | Chuẩn bị asset/quyền mic; có cancel/deadline, chưa tính active speaking |
| capturing-shadow | Mic đã sẵn sàng; cue kết thúc rồi phát mẫu; trạng thái active dựa actual events |
| finishing | Mẫu hết, cho nói hết phần đuôi có giới hạn; Stop vẫn tác dụng; đợi final recorder bytes |
| compare / saving | Nghe mẫu/mình lần lượt, thu lại hoặc retry save; không mất take chưa lưu |
| summary / error / interrupted | Không mic/audio chạy nền; error có retry đúng bước, restore không autoplay |

Session epoch + take epoch vô hiệu mọi permission/provider/recorder callback cũ. Stop/Escape/hidden/navigation/logout hủy prepare/play/capture/tail/timers và stop tracks; invalidation không bỏ lén bản thu đã durable. Khi foreground lại không tự mở mic. Không dựa beforeunload để bảo đảm save async.

Mic denied/unsupported: có echo/không thu được ghi nhãn; không ép gõ để luyện được. Unsupported recognition không làm hỏng raw recorder. Capture và ASR là hai capability khác nhau, không đưa SpeechRecognition vào đường bắt buộc của shadowing.

Giữ giọng Settings khi tạo/phát; thay giọng/rate giữa take tạo reference mới, kết thúc take cũ trước. Mute cần điều phối phase và capability rõ: nếu mẫu không nghe được thì kết thúc lượt shadow hiện tại, không cộng thời gian nói bám mẫu câm. Pami cues opt-in; thay theme không được làm bật audio đã hủy.

## Capability adapters

| Nguồn | Tối thiểu | Nâng cao chỉ bật khi chứng minh |
|---|---|---|
| Browser TTS | start/end, cancel, sentence-level echo/shadow | word boundary nếu host có; không mặc định seek/A–B/asset download |
| Provider Blob/URL | asset identity, actual playing/end/error, cancel, selected voice | seek, duration, rate giữ pitch, loop trên asset ổn định |
| Local media ở SHD-10 | source/hash, actual timeline, playback/capture | timed transcript/word alignment đã validate, A–B trong bounds |

P0 kiểm tra desktop Chromium + browser/provider thật có sẵn và physical iOS Safari/Android Chrome khi có thiết bị; ghi từng cặp nguồn/thiết bị. Không đồng nhất mobile emulation với mic thật. Provider không hỗ trợ tính năng nâng cao vẫn học bằng câu ngắn; không đổi provider lén để làm feature có vẻ hoạt động.

Tail/cap timeout chốt từ thử nghiệm tổng hợp, là constant versioned và hiển thị hợp lý; không lạm dụng fixed delay để giả actual start. A–B/word highlighting dùng real currentTime/timestamp; MVP được highlight câu dựa start/end.

## Routes và màn hình

- `/speaking/shadowing`: setup/history hoặc bài được resolve bằng exercise identity. `/practice` đổi tên card hiện có, `/speaking` thêm lối vào.
- `/skills/training` giữ cả standalone và roadmap deep links. Resolve+validate IDs trước dispatch shadowing workspace; phần lõi lưu/controller dùng chung, không tạo session thứ hai khi redirect/render. Giữ back origin, browser back/reload và share link.
- Setup một ô topic, level, vài sample, Create; không ép user hiểu model/codec/provider. No key chọn sample có provenance; errors có Retry/Settings/Back rõ.
- Nghe hiểu → echo → shadow → compare → summary có một CTA chính theo bước. Nghĩa VI khi cần, hiển thị chữ/ẩn chữ bằng shared Switch, focus suggestion là hướng dẫn chứ không báo lỗi âm người học.
- History paged ở DB theo convention hiện tại, không fetch toàn bộ rồi slice/virtualize giả pagination. Bài nhiều/ít/không có, long title, thiếu local recording và lỗi query đều có trạng thái rõ.
- Tổng kết dùng lượt/câu luyện/thời gian/self-report; không hiển thị “0/n câu đúng” gây hiểu là làm sai khi bài unscored. Score nếu có phải ghi nguồn và giới hạn.

## Owners và nghiệm thu UI

Reuse `PracticeWorkspace`, `PracticeHistory`/history controls, `PracticeSampleCards`, `LessonAudioPlayer`, Popup/Popover, Switch và Settings, tùy caller tương thích. Không copy JSX của cùng hành vi. `components/shadowing/*` dự kiến chỉ sở hữu layout/trạng thái đặc thù.

CSS component mới ở layer `app-components`, đăng ký owner trong [CSS ownership](../../design/css-ownership.md) khi thêm source. Shared player/shell/tokens vẫn thuộc owner cũ; không duplicate selectors, unlayered rules hay important utilities. Theo [feature UI acceptance](../../design/system.md#feature-ui-acceptance).

Kiểm tra tất cả inner screens, dialogs/history; 320/390/430/768/1280+, zoom200%, bốn theme, Pami off, reduced motion, sound off, focus/keyboard/touch/safe area. Loading/long/error/denied/unsupported/expanded có scroll và CTA tới được. Evidence có computed geometry, hit testing, production screenshots và kiểm tra trực quan; không dùng build pass thay cho UI acceptance.
