# Tự kiểm tra Speaking sau khi triển khai local

Nhánh `feat/speaking-learning-upgrade`, URL `/speaking/roleplay`. Chưa push/deploy. Dùng server local của nhánh này, không kiểm trên Vercel vì bản đó chưa được cập nhật. Nếu cần khởi động: Node24, `npm run dev -- --port 3001` (chỉ dùng khi port còn trống). Có bản production thử riêng tại port3118 trong lúc Codex kiểm tra; xem checkpoint để biết còn chạy hay đã dừng.

Dữ liệu buổi học vẫn ở máy/trình duyệt đang dùng. Nên dùng profile thử nghiệm và câu giả cho các bài thử lỗi; không xóa/reset dữ liệu thật. Key/model/giọng đọc chọn tại Cài đặt. Không gửi key/cookie cho Codex khi báo lỗi.

## 1. Roleplay — khoảng3 phút

1. Chọn Roleplay, B1 và tình huống nhà hàng. Bắt đầu, mở bối cảnh để xem vai; mục tiêu phải là số hợp lệ, không có4/3.
2. Gõ `hello`, gửi. Trang vẫn dùng được. Bấm **Nhận góp ý nội dung**: câu ngắn vẫn có điểm và cách sửa theo từng tiêu chí quan sát được; không suy trình độ/phát âm từ bản chữ. Chế độ có hướng dẫn tự chấm sau phản hồi.
3. Trả lời một câu đầy đủ, nghe lại/chỉnh tốc độ. Mặc định không tự đọc và không tự mở mic; bật tự đọc nếu muốn.
4. Nói lại: câu trước còn nguyên. Đánh dấu cần ôn, kết buổi và tạo buổi ôn; bản cũ vẫn mở được trong lịch sử.

## 2. Opinions — khoảng3 phút

1. Chọn Opinions, nhập `Do you think daily practice is useful?`, bật **Dùng nguyên văn câu hỏi đã nhập**. Câu hỏi phải giữ nguyên.
2. Trả lời `Yes, because…` bằng một lý do thật. Đây là câu trả lời, không phải lệnh làm lại.
3. Mở gợi ý để thấy2–3 câu trả lời mẫu khác nhau cho đúng câu/lượt AI hiện tại; Đổi gợi ý lấy bộ khác. Bấm câu mẫu để đưa vào ô nhập, bấm loa để nghe. Khi chuyển lượt, câu mẫu cũ phải biến mất; mức hỗ trợ được lưu cùng lần thử.
4. Bấm **Nói lại**, rồi **Hỏi sâu thêm**. Câu hỏi sâu phải dựa câu trước. Dùng **Câu hỏi khác** để chủ động đổi bài.
5. Bấm icon cờ kết buổi, đọc lời nhận xét AI ở cuối chat và mở chi tiết điểm/cách sửa từng lần thử. Điểm này mô tả mẫu trả lời, không phải chứng nhận năng lực.

## 3. Your questions — khoảng4 phút

1. Dán danh sách có tiêu đề, câu không có dấu hỏi và hai câu trùng chữ. Enter phải xuống dòng.
2. Xem trước, sửa/gộp/sắp xếp/bỏ dòng rồi xác nhận. Không dòng nào bị tự lọc mất.
3. Trả lời câu1 hai lần, câu2 chỉ nhập nháp. Sang câu3 rồi quay lại: nháp câu2 vẫn còn. **Bỏ qua** không thành điểm0 hay “đã trả lời”.
4. Tải lại trang: đúng câu, bản nháp và hai lần thử. Chuyển câu không cần AI; ngắt mạng vẫn có thể luyện nhập/lưu, phản hồi AI ghi chưa khả dụng.
5. Chế độ tự luyện/phỏng vấn để góp ý cuối buổi. Câu cuối có **Kết buổi**; tổng kết phân biệt đã trả lời/chấm/bỏ qua/chưa chấm.

## 4. Mic và âm thanh thật — cần tự thử

- Chrome máy tính, Android Chrome và Safari iPhone thật: cho phép mic, nói chậm/ngập ngừng; dừng, sửa chữ, bấm mic để nói tiếp rồi gửi. Từ đã xóa không tự xuất hiện lại.
- Từ chối quyền/không nghe thấy tiếng/mất mạng: có giải thích và vẫn gõ được; không tự restart hoặc tự gửi.
- Nghe câu mẫu phải dừng mic. Bấm mic giữa lúc đọc phải dừng loa. Escape/Dừng/đổi câu/buổi/lịch sử/route/tab nền phải dừng hoạt động cũ.
- Giọng/tốc độ theo lựa chọn Cài đặt; lỗi provider không tự chuyển sang giọng khác. “Tự đọc” là opt-in. Tự gửi chỉ khi đã bật trong Cài đặt và bật thêm cho buổi hiện tại; không đồng nghĩa tự mở mic.
- Nếu bản chữ nhận sai, chỉnh trước khi gửi. Chưa có engine mới hay chấm phát âm từ audio; hiện chỉ góp ý bản chữ.

## 5. Lưu và backup

- Chờ **Đã lưu trên máy** rồi tải lại. Nếu báo chưa lưu, giữ trang và thử lưu lại/sao chép bản chữ; không đóng ngay.
- Mở cùng phiên ở hai tab, sửa cả hai: tab cũ phải báo xung đột, không ghi đè im lặng. Sao chép bản nháp trước khi bấm mở bản mới.
- Cài đặt → Export Data, import vào profile thử nghiệm khác. Mở lịch sử Speaking, kiểm đúng câu/lần thử/bản nháp. Import trùng không đè tiến độ local mới hơn. Backup không chứa key.
- Kiểm mobile với bàn phím thật, bốn theme, chữ dài, nút dưới cùng không bị che. Tắt chuyển động/Pami/âm hiệu ứng theo sở thích; nếu Pami che chữ ở vị trí đang cuộn, kéo sang vùng trống hoặc ẩn companion rồi báo vị trí/thiết bị để hoàn tất acceptance; artwork và bản chữ vẫn có.

## Khi báo lỗi

Gửi mode, bước thao tác, trình duyệt/thiết bị, thông báo lỗi và status/code của request. Không gửi key, cookie, toàn bộ storage hay nội dung học riêng tư. Các cổng cần thêm dữ liệu thật ở [bảng benchmark](provider-device-benchmark.md): accuracy STT, tốc độ live/chi phí và đối chiếu chấm với giáo viên chưa được nghiệm thu tự động.

## Giao diện chat sau phản hồi của người dùng

AI bên trái, bạn bên phải; vùng tin nhắn cuộn riêng, ô nhập neo dưới. Bấm mục tiêu/vai/giọng đọc để mở chi tiết. Dưới mỗi câu của bạn, mở **Góp ý & lần thử** để yêu cầu góp ý hoặc đánh dấu ôn. Các icon dưới ô nhập dùng để nói lại, chuyển câu, hỏi sâu và kết buổi; di chuột xem tooltip. Enter gửi, Shift+Enter xuống dòng (bộ câu hỏi ban đầu vẫn Enter xuống dòng). Pami là avatar đầu chat, không có overlay che tin nhắn.

## Kiểm lại ba lỗi feedback/caret/hints

Gửi `Good morning I am ready To`: góp ý phải chỉ rõ phần thiếu, đưa câu sửa và chấm những tiêu chí có bằng chứng, không xóa hết điểm chỉ vì ngắn. Với kết quả cũ dùng rubric v1, bấm **Chấm lại câu này** để nhận đánh giá v3, hoặc bấm kết buổi để chấm bổ sung những kết quả còn thiếu. Không ghi đè hàng loạt các buổi khác. Chế độ tự luyện/phỏng vấn vẫn chỉ chấm khi yêu cầu/cuối buổi.

Nhập câu có sẵn, đặt con trỏ giữa câu rồi bật mic; thử bôi chọn một từ và đọc từ thay thế. Bản nhận tạm có thể đổi nhưng không được nhân đôi, phần sau con trỏ phải giữ nguyên. Di chuyển con trỏ lúc đang nghe: lời tiếp theo chèn vào vị trí mới. Đây là thao tác cần thử thêm trên mic/thiết bị thật.

Trong nhập vai, sau câu hỏi về đồ uống phải có2–3 lựa chọn đồ uống; khi AI hỏi tráng miệng thì đổi sang lựa chọn tráng miệng. Kết quả gợi ý của lượt cũ về muộn không được ghi đè. Cache dạng gợi ý từng bước cũ chưa có nhãn alternatives không được tái dùng như bộ trả lời mới.

## Kiểm bản gọn / lịch sử / dịch / các ô ghi âm

Bản mới thay **Thao tác buổi học** bằng các icon trực tiếp dưới ô nhập: bóng đèn mở/đóng gợi ý, mũi tên vòng nói lại, cờ kết buổi; Opinions có hỏi sâu, Questions có trước/tiếp/bỏ qua. Di chuột lên icon xem tooltip; Tab có focus/tên truy cập. Gợi ý chỉ mở khi bấm,3 cách trả lời trong khung thấp, không che chat. Kết buổi xem lời tổng kết AI ở cuối chat; hệ thống chấm bổ sung cả kết quả cũ thiếu điểm. Dùng tiếp buổi hoặc mở chi tiết từng lần thử nếu muốn sửa/ôn.

Back về Speaking → Your speaking coach phải cho chọn dạng khác. Bấm lịch sử **bên trong coach**, tìm kiếm/lọc dạng bài, buổi đã kết thúc/đang luyện, tiến trình/cần ôn và chuyển trang. Tiếp tục mở đúng bản nháp; hoàn thành mục tiêu và kết buổi là hai trạng thái riêng. Bài cũ thiếu bằng chứng tiến trình ghi chưa có dữ liệu.

Bấm icon dịch trong Opinions/Questions. Mọi bản dịch dùng Gemini theo key/model trong Cài đặt, gồm cả Reading và Dictionary. Không có cấu hình hợp lệ hoặc gặp giới hạn dịch vụ phải có lời giải thích/thử lại, không hiện tiếng Anh như đã dịch. Chuyển câu không giữ bản dịch câu cũ.

Kiểm thêm Skills → các bài nói và Assessment → Speaking: đặt con trỏ giữa câu, ghi âm, bôi chọn từ để thay, di chuyển con trỏ lúc đang nghe; phần chữ sau con trỏ giữ nguyên, nhận tạm không nhân đôi. Gõ sửa tay dừng nhận chữ cũ; nghe lại bản ghi vẫn dùng được. ASR thật trên Chrome/Safari và độ chính xác của điểm AI vẫn cần manual, các fixture không chứng minh chất lượng provider.

## Kiểm bản góp ý / phản hồi / màu / xóa lịch sử mới nhất

1. Trong chế độ có hướng dẫn, gửi `Good morning I am flying to London`. Góp ý và câu mẫu nâng cấp phải ở ngay dưới câu của bạn, trước phản hồi tiếp theo của AI. Câu mẫu giữ đúng ý, diễn đạt rõ/lịch sự hơn một bước; nhãn A1→A2 chỉ mô tả độ khó của câu mẫu. Mở chi tiết thấy điểm, câu sửa và hai nút **Chấm lại** / **Cần ôn** nhỏ, ngang hàng, khác màu. Thử tương tự trong Opinions và Your questions.
2. Theo dõi phản hồi AI: chữ bắt đầu hiện khi đang nhận, không đợi đủ cả bộ gợi ý. Bấm bóng đèn mới tải2–3 cách trả lời đúng lượt. Nếu mạng ngắt giữa chừng, giữ bản chữ và cho thử lại; đoạn chưa hoàn tất không được đánh dấu đã trả lời xong hay tính mục tiêu.
3. Hoàn thành một mục tiêu Roleplay: mục đó chuyển xanh và có toast xanh. Cùng mục tiêu không được báo thành công lại khi trả lời thêm hoặc reload.
4. Bật âm hiệu ứng trong Cài đặt. Bấm mic: có âm bắt đầu, nút đỏ và viền nhịp nhẹ; bấm dừng có âm kết thúc. Tắt âm hiệu ứng phải im lặng, giảm chuyển động phải bỏ nhịp. Kiểm cả coach, Skills, Assessment và IPA; đổi trang/Escape/tab nền phải dọn mic/âm thanh. Micro thật và Safari cần tự thử.
5. Mở lịch sử trong coach, bấm thùng rác ở một buổi, thử **Giữ lại**, rồi **Xóa**. Chỉ buổi được chọn mất; buổi khác giữ nguyên. Một tab cũ đang mở buổi bị xóa không được tự lưu làm nó xuất hiện lại. Nếu cần phục hồi, import bản backup có buổi đó.
6. Xem bốn theme: nút chính dùng màu chủ đạo của theme, thao tác phụ màu tím/xanh dịu, hoàn thành xanh lá, cần ôn/bỏ qua màu vàng, xóa màu đỏ. Kiểm focus bàn phím và nút ghi âm trên màn hình nhỏ.

## Kiểm bố cục giống Reading mới nhất

Trên desktop, mở coach: lịch sử bên trái, nút New Speaking màu chủ đạo, bộ lọc mặc định thu gọn và các thẻ có tiến trình. Mở bộ lọc, tìm/lọc rồi thu lại: kết quả vẫn giữ; đổi trang không rời buổi hiện tại. Cuộn danh sách dài: tiêu đề/nút tạo/bộ lọc vẫn ở phía trên. Chọn buổi khác phải lưu nháp trước khi chuyển và mở đúng câu/draft. Xóa buổi đang mở thì quay về form tạo bài, không tự tạo lại bản đã xóa.

Trên điện thoại, icon lịch sử mở drawer; Escape/nút đóng trả focus về icon, không thao tác xuyên vào chat. Back dạng mũi tên quay về Speaking, lần vào coach mới cho chọn loại khác. Màn tạo bài chọn Roleplay/Opinions/Your questions dạng tab; gửi bằng icon trong ô nhập, Questions vẫn xem trước danh sách rồi xác nhận. Input chat chỉ còn mic và Gửi: đang thu mic đỏ đổi sang Dừng; đang chờ AI thì Gửi đổi thành Hủy phản hồi. Không còn nút Stop thứ ba cạnh hai nút này. Thử bốn theme, màn320px và bàn phím thật.

## 16/10/2026 · latest end-only/simple-chat follow-up
Use the latest local preview linked in progress.md. Roleplay: create a synthetic/new scene, confirm context appears before opening message and selected voice reads that order; reload must stay silent. Observe pending preparation vs actual playing, cancel via global Stop/Escape; turn off auto-read in voice settings if desired. Start/stop mic: red control remains, verbose success/listening copy is removed; actual permission/provider errors remain.

For all3modes, send a greeting and several ordinary answers: no feedback/scoring block or grade calls before completion. A bot flag alone must not finish a1/3objective lesson. Say/type `end conversation` to finish explicitly; a natural learner goodbye may finish with bot farewell. Once all Roleplay objectives are achieved, a validated final closing can finish automatically. Recap shows actual turn/objective count, a text-rubric average/coverage, details and missing-grade retry. It does not certify pronunciation or overall CEFR/IELTS. Continue and reload must keep the session open.

Opinions and Questions: choose mode, type a topic/question (including random), press Start once. No worksheet/reordering/confirmation, per-turn grading, or navigation/follow-up/finish icon strip. Configure Gemini for AI-generated openings; failed generation keeps the prompt for retry. Start another session/back and reopen the exact URL: draft/history remains. Check speaker feedback in Dictionary/Reading/Skills/IPA/Settings as well; the shared global status covers these TTS callers. OS/manual reduced motion keeps status readable without pulse/spin. Actual selected provider latency, physical mic and device audio still require manual verification.

## Per-message actions and history badges · 16/10/2026
Use current3124preview. In each of Roleplay, Opinions and Your questions: play opening/AI reply/your own answer; translate each separately with configured Gemini; verify Vietnamese under the original, smaller italic text, hide/show without another request. Check retry on failure, Escape/navigation while pending, selected voice/speed and shared stop. Return to history: each card shows a mode icon+name badge and CEFR/IELTS badge; verify on mobile drawer and full archive. Production synthetic checks cover UI wiring; actual voice/provider quality still needs this manual check.
