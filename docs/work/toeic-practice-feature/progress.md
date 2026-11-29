# Tiến Độ Tính Năng: Luyện Thi TOEIC (TOEIC Practice & Test Bank)

## Checkpoint hiện tại — Sửa paragraph, email và bullet list theo transcript (30/11/2026)
- Nhánh/HEAD: `codex/toeic-review-readable-results` / `d4689b2`. Bảo toàn dirty work hiện có; chỉ sửa local, không deploy/push/merge/reset.
- Phạm vi lượt này: điều tra năm nhóm trong Test 6 và Test 7 từ ảnh người dùng; kiểm tra renderer, khôi phục ranh giới nguồn và xác minh renderer trên toàn bộ Part 7 desktop trước mobile.
- Nguyên nhân: (1) bullet parser chỉ nhận dòng có dấu bullet nên bỏ sự tiếp nối khi câu xuống dòng và tách phần tiếp của mục thành prose; (2) dữ liệu một số passage bị mất ranh giới document/paragraph; (3) Test 7 g11 thiếu phần cuối câu email sau “discovered an”; (4) Test 6 g6 bị trộn thứ tự câu “tomorrow morning … she will sign off”; (5) “nteriors” là lỗi OCR.
- Sửa: bullet parser ghép các dòng tiếp nối vào mục gần nhất cho đến bullet hoặc block cấu trúc; tách trang Sunny Hotel/email và Red Starling email/website bằng `---`; khôi phục 9 mục tiện ích khách sạn và phần câu email bị thiếu; khôi phục đoạn lời chào/thân/chữ ký cho các email Global Tech, Palore Cement và Front Street Bank; sửa chính tả “interiors”; khôi phục thứ tự câu trong Palore. Thêm test hồi quy cho hai danh sách, ranh giới hai tài liệu và các email.
- Nguồn transcript đối chiếu: [ETS 2024 Test 7 — Sunny/Red Starling](https://990english.com/toeic-lr-tests/ets-toeic-2024-lr-test-7/) và [ETS 2024 Test 6 — email](https://990english.com/toeic-lr-tests/ets-toeic-2024-lr-test-6/). Transcript xác nhận mỗi ví dụ, ranh giới passage, bullet, lời chào, các đoạn thân thư và chữ ký. Rà cấu trúc corpus trước đó bao phủ 225 nhóm Part 7, nhưng không tuyên bố proofreading từng chữ toàn bộ bản ETS.
- Xác minh: renderer 23/23; TOEIC unit suite 59/59; desktop E2E 9/9 (2m12s; bao gồm mọi nhóm Part 7 trong kết quả toàn bộ test bank và mọi passage trong phòng thi); mobile E2E 8/8, 1 desktop-only all-corpus audit skip có chủ đích; `npm run check:css`, `npm run typecheck`, `git diff --check` đạt. E2E dùng dev server sẵn có tại `127.0.0.1:3000`; không chạy production build.
- Giới hạn: nguồn web dùng để khôi phục đúng các passage người dùng chỉ ra; các đề còn lại được kiểm tra cấu trúc, không đối chiếu thủ công từng từ với tài liệu in ETS.

## Trạng thái hiện tại
- **Giai đoạn:** Khôi phục cấu trúc và khả năng đọc TOEIC Reading.
- **Trạng thái:** Sửa local, rà desktop toàn corpus trước mobile; không có bước publish.

## Lịch sử công việc & Checkpoints

1. **Khởi tạo kiến trúc TOEIC Practice Feature:**
   - Xây dựng kiểu dữ liệu `src/types/toeic.ts` chuẩn cho cả 7 phần thi TOEIC (Part 1 - Part 7).
   - Thiết lập bảng quy đổi điểm chuẩn ETS 2024 (`src/lib/toeic/scoring.ts`).

2. **Xây dựng Test Bank đa dạng (8 Bộ Đề Chuẩn ETS & Luyện Thi):**
   - Đề thi gốc ETS: `ets-2024-test-01`, `ets-2024-test-02`, `ets-2024-test-03`, `ets-2023-test-01`.
   - Đề luyện thi cao cấp: `hacker-2025-test-01`, `ybm-2025-test-01`, `toeic-2025-mock-01`, `toeic-2026-challenger-01`.

3. **Cơ chế Audio kép & Đồng bộ Băng gốc ETS:**
   - Hỗ trợ phát băng thu âm phòng thi ETS chính thức (YouTube stream) và giọng đọc nhân tạo Edge TTS Neural đa nhân vật.
   - Nhận lệnh trực tiếp từ giao diện (`playVideo`, `pauseVideo`, `seekTo`) qua YouTube IFrame API.
   - Tự động phân luồng giọng nam/nữ cho Part 3 & Part 4 và loại bỏ các nhãn vai nói ("Man:", "Woman:").

4. **Xử lý triệt để Cache Invalidation & Rà soát Độc quyền Kho Ảnh Part 1:**
   - Xóa bỏ vĩnh viễn script tự động cào ảnh stock hàng loạt `scripts/download-and-apply-part1-photos.py`.
   - Thiết lập bộ test tự động `tests/toeic-part1-integrity.test.ts` kiểm tra 48/48 ảnh Part 1 không bị nhân bản, tồn tại trên đĩa với dung lượng hợp lệ.

5. **Đồng bộ hóa toàn diện 4 chiều (Audio ↔ Transcript ↔ Đề thi ↔ Hình ảnh) theo phê duyệt:**
   - **Xác thực Video YouTube chuẩn:**
     - `ets-2024-test-01`: Video `2V1Ev4fQjmw` (Hua Minh Thu) - 100% khớp transcript.
     - `ets-2024-test-02`: Gán video chuẩn `raHtElcm2U4` (Nguyễn Thị Yến Vy), loại bỏ vĩnh viễn video sai `x927uhj15IY`.
     - `ets-2024-test-03`: Gán video chuẩn `we-X6ao8gkY` (Nguyễn Thị Yến Vy), loại bỏ vĩnh viễn video sai `P3Idto_iH-o`.
     - Xóa bỏ hoàn toàn công thức toán học tính giây ảo `+ (Q - 1) * 26s`, thay bằng từ điển `ETS_2024_TEST_02_TIMING` và `ETS_2024_TEST_03_TIMING` chuẩn xác từng giây theo transcript thực tế.
     - Các đề chưa có video YouTube chuẩn (`ets-2023-test-01`, Mock, Challenger): trả về `null` để phát mượt mà qua Edge Neural TTS chuẩn ETS, hiển thị rõ ràng nhãn âm thanh.
   - **Chuẩn hóa Hình ảnh & Thứ tự câu hỏi Part 1:**
     - **Test 01:** Thay ảnh Q1 bằng ảnh người phụ nữ đang ngồi ăn ở bàn dã ngoại ngoài trời; thay ảnh Q2 bằng ảnh người đàn ông mặc áo khoác mùa đông đứng trong tuyết bên cạnh xe ô tô.
     - **Test 02:** Sắp xếp lại thứ tự câu hỏi và ảnh khớp 100% với băng ghi âm phòng thi (Q1 cắm phích điện, Q2 gối trên ghế, Q3 ghế xoay cạnh quầy, Q4 gỗ chất cạnh hàng rào, Q5 giá hành lý 2 tầng, Q6 xếp hàng ở sảnh).
     - Cập nhật cache-buster query parameter lên `?v=20261125-v5` trên toàn bộ đường dẫn ảnh.
   - **Bộ kiểm thử nghiêm ngặt mới:**
     - Tạo `tests/toeic-strict-integrity.test.ts` kiểm tra whitelist video, kiểm tra khớp audio order và kiểm tra nội dung ảnh thực tế.

6. **Khắc phục triệt để lỗi Initial Audio Autoplay / PostMessage Race Condition & Iframe Reload:**
   - **Nguyên nhân gốc rễ:**
     - Khi vào trang bài thi, React gửi lệnh `postMessage` (`seekTo` & `playVideo`) chỉ sau 100ms khi YouTube iframe chưa kịp nạp xong script, khiến lệnh bị rớt.
     - YouTube iframe ban đầu khởi tạo ở trạng thái Paused (`playerState: 2`), listener cũ bắt được và gán `audioPlaying = true, audioPaused = true` khiến giao diện kẹt ở trạng thái "Tạm dừng" / "Tiếp tục" trong khi âm thanh chưa hề phát.
     - Khi chuyển câu hỏi (Q1 sang Q2), thuộc tính `start=${timestamp}` nằm trực tiếp trong `iframe.src` khiến React thay đổi URL, ép trình duyệt reload lại toàn bộ iframe từ đầu, làm đứt đoạn phát âm thanh trên từng câu.
     - CSS ẩn iframe trước đó dùng `width: 1px; height: 1px; clip: rect(0,0,0,0)` kích hoạt cơ chế throttle / pause nền của trình duyệt Chromium.
   - **Giải pháp xử lý:**
     - Tách bỏ hoàn toàn query `start=${timestamp}` khỏi `iframe.src`; giữ nguyên iframe xuyên suốt bài thi, chuyển câu hoàn toàn qua `seekTo(timestamp, true)` và `playVideo()` trên IFrame API tức thì (<20ms).
     - Bổ sung cơ chế xếp hàng lệnh `pendingPlayRef` & bắt sự kiện `onReady`/`initialDelivery` từ YouTube; chỉ thực hiện lệnh khi player đã sẵn sàng 100%.
     - Sửa listener `playerState: 2`: chỉ đánh dấu `audioPaused = true` khi phiên nghe thực sự đang phát trước đó (`wasPlaying`).
     - Thêm cơ chế bảo vệ autoplay 2.5s: nếu trình duyệt chặn phát âm thanh tự động (do chưa có tương tác người dùng), giao diện tự động về trạng thái sẵn sàng `[▶] Phát băng gốc ETS Câu X` rõ ràng, không còn hiện tượng kẹt "Tạm dừng".
     - Chỉnh sửa CSS `.toeic-official-player-box.visually-hidden` sang chế độ off-screen chuẩn (`width: 320px; height: 180px; position: absolute; left: -9999px; opacity: 0; pointer-events: none;`).


7. **Thu Hồi 100% Ảnh Gốc & File Âm Thanh Nguyên Bản Từ Đề Thi Chính Thức ETS 2024:**
   - **Trích xuất ảnh gốc từ kho tư liệu ETS:**
     - Trích xuất và tải trực tiếp toàn bộ 18 bức ảnh gốc chính thức từ bộ đề ETS 2024 (Test 1, Test 2, Test 3), loại bỏ 100% ảnh stock / ảnh chế:
       - **ETS 2024 Test 01:** Q1 (người phụ nữ ngồi ăn tại bàn dã ngoại có đĩa thức ăn và xe cắm trại), Q2 (người đàn ông mặc áo khoác đứng cạnh xe trong tuyết), Q3 (trò chuyện trong phòng tranh), Q4 (quần áo bày bán dưới lều bạt), Q5 (bàn làm việc máy vi tính có chậu cây), Q6 (cánh cửa tháo khỏi khung bản lề).
       - **ETS 2024 Test 02:** Q1 (người phụ nữ áo kẻ ca rô đang cắm dây vào ổ điện trên tường), Q2 (người phụ nữ đang sắp xếp gối tựa trên ghế dài), Q3 (ghế xoay có bánh xe đặt cạnh quầy tủ), Q4 (củi gỗ chất đống cạnh hàng rào gỗ), Q5 (các gian lều bạt dựng trong bãi đỗ xe), Q6 (giá hành lý hai tầng trên tàu xe).
       - **ETS 2024 Test 03:** Q1 (cô gái cầm khăn lau trước lò nướng nhà bếp), Q2 (hướng mặt về kệ để đồ), Q3 (các nghệ sĩ quây quần thành vòng tròn chơi nhạc cụ), Q4 (các bộ dụng cụ đồ nghề bày ra bàn), Q5 (mái nhà đang thi công), Q6 (công trình kiến trúc bằng gỗ gần rặng cây).
     - Cập nhật cache-buster query parameter lên `?v=20261125-v7` trên toàn bộ đường dẫn ảnh.
   - **Tích hợp File Âm Thanh Gốc:**
     - Tải và lưu trữ các file âm thanh studio chính thức vào `public/audio/toeic/ets-2024-test-01-p1.mp3`, `ets-2024-test-02-p1.mp3`, `ets-2024-test-03-p1.mp3`.
     - Bổ sung lệnh `unMute` và `setVolume(100)` vào cơ chế điều khiển YouTube iframe, khắc phục triệt để hiện tượng trình duyệt tắt tiếng ngầm khi play.
   - **Điều tra nguyên nhân gốc rễ và Thiết lập Quy chuẩn kiểm định ảnh tự sinh:**
     - Lập báo cáo chi tiết nguyên nhân sai lệch của ảnh stock/tự sinh (lọc theo từ khóa tĩnh, bỏ qua động từ hành động cốt lõi, thiếu vắng các chi tiết bẫy của đáp án nhiễu).
     - Thiết lập Quy chuẩn căn chỉnh ngữ nghĩa 4 điểm (Semantic Alignment Contract) cho các đề thi mô phỏng tương lai.

8. **Chuẩn Hóa Giao Diện Phòng Thi Theo Format Đề Thi Thật ETS (Quiet UI & No Transcript Leak):**
   - **Part 1 (Photographs):**
     - Trong phòng thi, chỉ hiển thị hình ảnh câu hỏi và 4 nút chọn `(A)`, `(B)`, `(C)`, `(D)`.
     - Ẩn hoàn toàn câu chữ của 4 phương án đọc (người thi phải nghe audio để biết phương án).
     - Thêm chỉ dẫn âm thanh nhẹ nhàng: `🎧 Lắng nghe 4 câu mô tả (A, B, C, D) trong audio để chọn câu đúng nhất cho hình ảnh`.
   - **Part 2 (Question - Response):**
     - Trong phòng thi, ẩn hoàn toàn nội dung câu hỏi `questionText` và ẩn toàn bộ văn bản 3 phương án A, B, C.
     - Chỉ hiển thị số câu và 3 nút lựa chọn `(A)`, `(B)`, `(C)` chuẩn format ETS (bắt buộc thí sinh phải nghe câu hỏi và câu phản hồi trên audio).
     - Thêm chỉ dẫn âm thanh nhẹ nhàng: `🎧 Lắng nghe câu hỏi và 3 câu phản hồi (A, B, C) trong audio để chọn đáp án thích hợp`.
   - **Part 3 & Part 4 (Conversations & Talks):**
     - Ẩn transcript đoạn hội thoại/bài nói.
     - Hiển thị đầy đủ 3 câu hỏi và nội dung văn bản của 4 phương án A, B, C, D theo đúng chuẩn đề thi TOEIC.
   - **Trang Kết Quả & Ôn Tập (Review Mode):**
     - Hiển thị đầy đủ nội dung câu hỏi, transcript bài đọc, bản dịch tiếng Việt và giải thích bẫy đề thi cho tất cả các phần thi.
     - Chuẩn hóa loại bỏ nhãn trùng `(A) (A) ...` bằng hàm làm sạch văn bản `getCleanOptionText`.

## Xác minh kỹ thuật
- **CSS Ownership (`npm run check:css`):** 22 files, 1861 rules, 7250 declarations; 0 violations, 0 `!important`.
- **TypeScript (`npm run typecheck`):** 0 errors.
- **Unit & Strict Integrity Tests (`npx tsx --test tests/toeic-*.test.ts`):** 29/29 tests pass 100%.
