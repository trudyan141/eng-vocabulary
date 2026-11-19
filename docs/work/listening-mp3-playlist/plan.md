# Plan Codex / Antigravity · Listening MP3 interview practice

**Trạng thái: phase A và B hoàn tất local theo các quyết định cập nhật; một request tổng hợp synthetic trả MP3 hợp lệ và được Chrome decode. Native folder dialog/thiết bị vật lý chưa nghiệm thu.** Không sửa Engineer Roadmap.

## Goal

Trong `/listening`, cung cấp công cụ tạo một MP3 cho cặp câu hỏi phỏng vấn và câu trả lời mẫu, cùng player/playlist phát file audio đã chọn từ thiết bị.

## Findings trước code

Đọc [findings.md](findings.md). Settings/TTS đã có; Edge Neural route đã trả MP3; Listening chưa có form xuất file hay playlist import chung. Không làm lại TTS hay voice catalogue. Không coi TTS cache là file đã lưu.

## Đề xuất hành vi

### Giai đoạn A — form và xuất MP3 (core)

1. Thêm entry point gọn từ `/listening` sang một màn/không gian con “Tạo MP3”; không đặt form dài vào landing card.
2. Hai vùng có label rõ: `Question` (text input/textarea ngắn) và `Answer` (textarea nhiều dòng). Mỗi vùng có voice picker độc lập từ cùng catalogue `EDGE_VOICES` mà Settings dùng.
3. Mỗi picker có lựa chọn ban đầu tường minh thuộc Edge Neural; không đọc voice mặc định Settings. Hai picker hoạt động độc lập. Không thay đổi setting toàn cục và không âm thầm fallback từ browser.
4. Một nút `Tạo MP3` ở dưới cả hai phần gửi cặp nội dung trong một yêu cầu app; server tổng hợp từng đoạn bằng voice riêng theo thứ tự rồi ghép thành một MP3. Edge Read Aloud chỉ hỗ trợ một voice mỗi SSML request. Khóa nút khi một nội dung trống, đang tạo hoặc vượt 12.000 ký tự.
5. Mỗi voice picker có nút nghe thử bằng đúng text đang nhập trong phần đó; đổi text/voice sẽ hủy preview và giải phóng object URL.
6. Một native audio player nghe thử và một `Tải MP3` cho file kết hợp; tên an toàn dựa trên câu hỏi. Click tạo browser download ngay, đồng thời POST MP3 tới route loopback để lưu bản project trong `local-mp3-downloads/`. Folder tự tạo lúc save, Git-ignore; tên trùng nhận suffix số và không ghi đè. Nếu copy project lỗi hoặc app không chạy loopback, browser download vẫn chạy và UI báo rõ.
7. Dùng đường Edge hiện có với `AbortSignal`; hỗ trợ hủy/rời trang, không log text/audio. Giải phóng object URL khi một trong hai input/voice thay đổi hoặc component unmount.

### Giai đoạn B — playlist file trên thiết bị (đã triển khai và nghiệm thu browser)

1. Player theo bố cục music app: cover + transport controls bên trái, queue/search bên phải, playback bar phía dưới; responsive stack trên màn nhỏ và dùng theme/tokens của app. Icon danh sách phát hiện/ẩn queue.
2. Cho phép chọn nhiều file audio; thêm chọn folder khi browser hỗ trợ `webkitdirectory`, luôn có fallback chọn nhiều file. File đầu tiên được chọn/thả tự tạo playlist mặc định.
3. Hỗ trợ lưu/import/export manifest playlist qua localStorage/JSON: tên danh sách, tên tương đối/thứ tự file. Binary file không thể lưu trong localStorage; khi mở manifest cũ người dùng cần chọn lại file trên thiết bị để ghép với từng mục. Chỉ file đã link trong phiên hiện tại mới render thành hàng trong queue; mục chưa link vẫn được giữ trong manifest và player hướng dẫn mở lại file/folder. Không upload hoặc lưu audio sang IndexedDB/cloud.
4. Một audio element sở hữu playback; có play/pause, previous/next, seek, volume, remove item, clear queue. Waveform cover/track nhịp theo playback; `prefers-reduced-motion` và setting giảm chuyển động tắt loop. Chọn track là thao tác phát có chủ ý; không tự phát khi mở trang hoặc sau reload. Khi đổi danh sách/rời màn, dừng và thu hồi object URL.
5. Interview MP3 generation embeds Question + Answer in the MP3's ID3v2.4 USLT lyrics tag and Edge Neural word positions in an app-owned PRIV frame. Importing/adding an MP3 reads those tags and shows whether each queue item has a karaoke script; no manual script editor or automatic speech recognition. The selected track shows the script below the player with the provider-timed current word highlighted; seeking updates the highlight. Older files and synthesis responses without word boundaries keep the estimated playback-time fallback. Extracted text also persists in the playlist manifest/export, capped at 24,000 characters per track; timing metadata stays in the MP3. Audio is never uploaded for transcript/timing.
6. Báo riêng file không phát được/định dạng không hỗ trợ; không loại bỏ file im lặng. Không trộn file import với lịch sử học.

## Scope không làm

- Không chỉnh chất lượng/engine của các feature TTS khác, không thêm provider mới, không biến Browser speech thành MP3.
- Không lưu MP3 tạo ra tự động; chỉ tạo bản project sau thao tác `Tải MP3`. Không cloud sync/backup, không xử lý hàng loạt câu, không trích xuất câu hỏi từ file, không tạo transcript tự động/AI/chấm điểm. Playlist localStorage chỉ chứa manifest và script text, không audio bytes.
- Không thay đổi YouTube Dictation, Shadowing media import, lịch sử học, IndexedDB hoặc dữ liệu đã lưu.

## Files/contracts đã triển khai

- Listening entry: `src/app/listening/page.tsx`, route `src/app/listening/create-mp3/page.tsx`.
- Form, voice audition, combined output: `src/components/listening/interview-mp3/InterviewMp3Workspace.tsx`.
- Edge single-voice synthesis and ordered MP3 frame composition: `src/lib/edge-tts.server.ts`, `/api/tts/edge`, `src/services/tts/edge.ts`.
- Explicit project MP3 copy: `src/app/api/listening/interview-mp3/save/route.ts`, `src/lib/interview-mp3-download.server.ts`; root `local-mp3-downloads/` is Git-ignored.
- Playlist validator/storage: `src/lib/listening-playlist.ts`; device player/queue/import/export/drop: `src/components/listening/interview-mp3/LocalAudioPlaylist.tsx`.
- CSS owner: `src/components/listening/interview-mp3/interview-mp3.css`, layered per [CSS ownership](../../design/css-ownership.md).
- User contract: `docs/features/listening.md`; evidence and test artifacts: [progress.md](progress.md), [evidence.json](evidence.json).

## Acceptance

- Tạo một MP3 theo đúng thứ tự Question → Answer với voice tương ứng, có một preview và một file tải xuống. Không gửi multi-voice SSML tới Edge Read Aloud.
- Input empty/oversized, lỗi yêu cầu, retry, cancel, unmount/revoke URL có trạng thái đúng và không giả báo lưu.
- Voice source luôn rõ; provider Browser không được mô tả là đã tạo MP3.
- Nút nghe thử voice dùng đúng nội dung đang nhập và voice đã chọn.
- Tải MP3 kích hoạt browser download, lưu thêm một bản vào `local-mp3-downloads/` trên loopback, chọn tên trùng không ghi đè; write failure không chặn browser download.
- Playlist có bố cục music app theo theme; chọn file/folder và drag-drop thêm file mà không cần tạo playlist trống trước; import/export tiếp tục hoạt động. Queue có icon hiện/ẩn, tìm kiếm, playback bar seek/volume và điều khiển đúng track; shuffle chọn ngẫu nhiên và Previous đi ngược lịch sử đã nghe; repeat cycle tắt/lặp playlist/lặp một bài, kể cả playlist chỉ có một file. File lỗi được nhận biết, không tự phát khi mở lại trang.
- MP3 tạo từ form mang lời Question + Answer trong ID3 lyrics tag và word-boundary timestamps do Edge Neural trả về; thêm file vào playlist tự đọc cả lời và timing từ MP3, không phụ thuộc tên hoặc phiên tạo. Queue hiện nhãn có/không có script. Từ hiện tại đổi theo play/pause/seek và cuộn vào vùng nhìn thấy. File cũ hoặc thiếu provider timestamps dùng ước lượng theo duration.
- Icon waveform cover và bài đang phát chuyển động theo audio, dừng khi pause; reduced-motion tắt loop.
- Responsive mobile/desktop/zoom200%, keyboard/focus, text dài, loading/error/expanded; 4 theme, không overflow/clipping/overlap/lost scroll.
- Không phát sinh upload tới bên ngoài; project copy chỉ do endpoint loopback ghi vào Git-ignored folder. Playlist manifest lưu metadata vào `listening_audio_playlists_v1`; không lưu audio vào IndexedDB/cloud/backup hoặc log audio/text/credentials.

## Kết quả xác minh

1. Build, typecheck, lint, CSS ownership, docs/workflow, focused unit tests, production Playwright và `git diff --check` pass; chi tiết/hash/runtime/fixtures ở [evidence.json](evidence.json).
2. Live synthetic combined MP3 trả `audio/mpeg` và Chrome decode thành một stream; Edge Read Aloud có thể trả lỗi kết nối tạm thời khi upstream không ổn định.
3. Không push/deploy/merge; không sửa Engineer Roadmap.

## Review decision cần ghi

- Đã chốt theo yêu cầu mới nhất: Question và Answer ghép vào một MP3, chỉ một nút tạo và một player/download; mỗi phần chọn voice riêng và có preview voice riêng. Server tách tổng hợp theo voice rồi ghép dữ liệu MP3.
- Đã duyệt: Edge Neural là engine xuất MP3; người dùng tự chọn từ danh sách Edge Neural, không lấy voice Settings làm mặc định.
- Đã yêu cầu cho phase B: playlist manifest được lưu, import/export; binary/audio vẫn ở local device và cần chọn lại file khi phục hồi playlist.

