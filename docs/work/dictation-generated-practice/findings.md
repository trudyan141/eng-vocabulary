# Kết luận triển khai

Đề xuất đã được duyệt17/10/2026. Phạm vi và nghiệm thu ở [task_plan](task_plan.md); hành vi chuẩn ở [contract](contract.md). Đây là kết luận hiện tại, thay snapshot khảo sát trước implementation.

## Quyết định chính

- Hai nguồn YouTube/generated dùng chung workspace/history/lượt chép; bộ phát riêng. Generated là array câu hoàn chỉnh và CEFR yêu cầu, không cắt Reading theo dấu chấm, không bịa video timing.
- Chấm Levenshtein trên từ đã chuẩn hóa giúp thiếu/thừa một từ không đánh lệch cả phần sau. Lần chấm đầu bất biến, hỗ trợ ghi trước khi mở đáp án, summary/review không biến skip/mark thủ công thành điểm nghe hiểu.
- Legacy manual marks từng chỉ nằm trong history index. Adapter mang chúng vào trường riêng khi nâng cấp session; không thay completed IDs hoặc bịa graded progress. Backup merge giữ draft/bookmark/view/review local, hợp immutable events và từ chối conflict trước khi ghi dữ liệu khác.
- Staged material sống trong sessionStorage, không export; retry sửa cả history index nếu canonical material còn sau partial I/O. Web Locks chống tạo trùng concurrent same spec; storage revision/tombstone bảo vệ tab cũ và bài đã xóa. Không hứa atomic cross-process khi browser không có Locks.
- TTS dùng unified selected Settings voice/provider, không fallback âm thầm; speed override chỉ có ở đường hỗ trợ. Repeat/hidden/Escape/theme/route cleanup có fixture kiểm chứng. Full transcript có nghe toàn bài; không autoplay khi load/reload.

Người dùng yêu cầu dùng player sẵn có theo ảnh2: Skills AudioPlayer và Dictation hiện cùng render LessonAudioPlayer; logic phát vẫn do caller sở hữu, không copy UI hoặc tạo một TTS owner thứ hai. Shared rate hit target được nâng lên44px. Preview3184 chạy production để giữ đúng origin người dùng đang mở.

## Follow-up che đáp án, transcript và nút

Người dùng báo đáp án tự hiện sau khi đã mở transcript. Nguyên nhân là UI dùng trực tiếp `attempt.hint=3` (metadata hỗ trợ bền vững) làm trạng thái mở đáp án. Hiện presentation gợi ý là state riêng, chỉ mở sau thao tác gợi ý thành công; chuyển view/reload đóng lại, metadata đánh giá vẫn giữ nguyên. Chấm sai chỉ hiện từ khớp và dấu sao; không đưa lời giải vào nhãn accessibility.

Full transcript tham khảo ảnh người dùng: desktop hai cột player/câu hiện tại và danh sách; mobile xếp dọc, danh sách cuộn riêng; chọn câu/phím tắt, đánh dấu câu đang phát, tự cuộn tùy chọn, dịch mặc định tắt, lặp opt-in. Audio hook cung cấp activeIndex và loop trong cùng cơ chế epoch/cancel, không tạo owner mới.

Các nút summary/back/modal trước đây chỉ có data-intent nên computed padding0/border0/shadow none. Dùng lại club-button/secondary để có đệm và đế nổi chuẩn; không thêm patch shadow riêng. Regression trước sửa fail2/2 ở masking, cùng computed-style baseline xác nhận nút mất hình dáng.

## Lỗi đã tái hiện và sửa

- Production thao tác nhanh làm local input dùng lại giá trị câu trước trong khoảng async save → effect đổi index. Regression fail ở cả mobile/desktop. Hiện draft UI map theo sentence ID, textarea keyed theo câu và disabled trong transition; kết quả check cũng keyed theo câu. Cùng hành trình và reload review đã pass trên production mới.
- Hai tab cùng tạo có thể gọi AI hai lần nếu tab trước hoàn tất trong lúc tab sau đang tính SHA-256. Mốc bắt đầu yêu cầu hiện được lấy trước bước hash bất đồng bộ; fixture cố tình trì hoãn digest kiểm tra đúng cửa sổ race này.
- 200% zoom làm tab ba chế độ chồng chữ: owning mode modifier cho wrap và toolbar owner cho wrap; production geometry kiểm lại không tràn và các popup vẫn tới được.
- Các lỗi test fixture khác (Settings hydration/DB readiness, exact label text chứa giá trị textarea/select, Next route announcer, chọn link sau fixed workspace) đã phân biệt bằng trace và sửa locator/điểm chờ. Không đổi app để che fixture sai.
- Node24 Homebrew là x64 trong khi native dependencies arm64; dùng Node24.14.1 arm64 đã có ở nvm, không cài lại package hoặc sửa lockfile.

## Follow-up luyện tuần tự

Yêu cầu mới thay các quyết định gợi ý trước: không hiện mọi từ khớp; chỉ prefix đúng + một từ sai gần nhất, suffix vẫn che kể cả từ khớp. nearestDictationFeedback dùng aligned grade nên hỗ trợ thiếu/thừa/lặp từ, không thay thuật toán chấm. Mỗi lần sai có lộ một từ nên assistance được ghi sau first-check event; bấm hint không tạo sự kiện Check hoặc điểm đúng giả.

Bỏ Skip/arrows/keyboard navigation. Picker chỉ hiển thị trạng thái, transcript có cursor cục bộ nên chọn câu tham khảo không đổi bookmark. Auto-next mặc định true, cuối bài summary; bật/tắt/hidden/popup/theme/input tiếp tục hủy timer cũ. Không xóa legacy skip/history/first events.

[DailyDictation At home1](https://dailydictation.com/exercises/english-conversations/1-at-home-1.399/listen-and-type) được đọc qua web: phần tương tác cần JavaScript. CUA báo local browser use disabled; không xác nhận đã thao tác site live. Hành vi mới dựa mô tả và ảnh rõ ràng người dùng. Không lấy nội dung bài ngoài làm samples.

## Follow-up compact creation UI

User supplied Reading/Roleplay screenshots to replace the long Dictation form. Header/source tabs centered, paired level/count selectors, tinted topic textarea and shared practice-submit44×44 Button, chips/options footer, compact sample rows. Count moved outside popup; extra instructions remain inside shared Popup. Existing prefs/spec/cancel/errors/staged save/sample behavior unchanged. Changes limited to Dictation setup owner and its E2E; existing dirty Reading compact setup is reference, preserved unchanged.

## Tham khảo và giới hạn

[DailyDictation Short Talk 5](https://dailydictation.com/exercises/toeic/short-talk-5.1044/listen-and-type) đã được xem qua browser có JavaScript: chọn đoạn, tốc độ, replay key, repeat/gap và transcript. Chỉ tham khảo tương tác. Hai bài mẫu trong repo được viết mới.

Bằng chứng cuối ở [evidence.json](evidence.json). Mock provider/audio và desktop/mobile emulation không chứng minh Gemini/YouTube/TTS thật, physical mobile hoặc PWA. Không dùng key hay nội dung học thật trong fixture. Preview3184 giữ origin người dùng đang mở;3185 chỉ dùng fixtures cô lập; server3178/data cũ không bị sửa/reset.
