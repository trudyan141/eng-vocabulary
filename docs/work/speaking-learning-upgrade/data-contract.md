# Hợp đồng dữ liệu Speaking mới và cũ

Bắt buộc đọc [storage contract](../../data-and-storage.md) trước thay đổi lưu trữ/backup. Đây là mục tiêu thiết kế để SPK-00/02 chốt, chưa phải schema đã triển khai.

## Tương thích

- Giữ IndexedDB `vocabulary-app`, canonical localStorage Speaking keys từ `components/roleplay/utils.ts`, lịch sử/URL/settings và lịch flashcard. Xác nhận backup caller trong `src/lib/backup.ts` + `src/components/settings/DataManagement.tsx` trước sửa.
- Đổi dữ liệu theo hướng bổ sung và có version. Không rewrite hàng loạt bản ghi cũ chỉ để làm đẹp UI. Legacy finalScore/assessment giữ nguyên, gắn nhãn legacy estimate khi đọc; không chuyển âm thầm thành điểm âm thanh thật.
- Migration lặp lại không mất dữ liệu, không nhân đôi; bản ghi lỗi không kéo crash toàn trang và không bị tự xóa. Mở bản legacy không đòi các field mới.
- Không hiện “đã lưu” nếu thao tác lưu thất bại. localStorage/IndexedDB không chung transaction: xác định rõ bước nào có thể partial, giữ dữ liệu gốc và đường retry. Conflict/collision/import phải xử lý theo contract hiện có.

## Danh tính và phiên bản

Chốt tên field thực trong SPK-00/02; các khái niệm sau bắt buộc:

- Session có ID ổn định, speakingType rõ, schemaVersion, thời điểm cập nhật và revision để nhận diện ghi đè. Nội dung không tự quyết định mode.
- Question có ID riêng, originalText và thứ tự. Câu trùng chữ vẫn khác ID; sửa/sắp xếp không làm assessment chuyển sang câu khác. Opinions có rootQuestion và chuỗi follow-up riêng; Roleplay có objective ID hợp lệ.
- Attempt có ID riêng, sessionId, question/turn ID, nguồn typed/speech, bản trả lời gốc và bản chép lời người học xác nhận/sửa, nguồn sử dụng để chấm, hint usage và thời điểm. Retry tạo attempt mới, không xóa lần trước.
- Request/job có khóa gắn session+question+attempt+revision. UI loading/listening/speaking không tự thành trạng thái “đã làm/đã lưu”. Kết quả cũ chỉ được gắn đúng attempt hợp lệ; không đổi active question hay session mới.
- Trạng thái câu: chưa làm/đang làm/đã trả lời/bỏ qua/cần ôn. Số vị trí hiện tại khác số đã trả lời; skipped không thành điểm0. Đếm unique ID, không cộng số lần thử vào số câu hoàn thành.

## Assessment và tổng kết

Assessment có nguồn (text/audio/legacy), rubric/model version, assessed attempt ID, tiêu chí và bằng chứng, điểm có thể null, lý do chưa chấm, data quality. Dùng model text đã chọn cho các action hiện có; audio provider/model là lựa chọn riêng có provenance.

Ngữ pháp/nội dung có thể dùng bản chép lời đã xác nhận. Acoustic chỉ dùng âm thanh gốc thực đã được phép xử lý; bản sửa chữ không chứng minh phát âm đúng. Không lấy confidence ASR làm điểm phát âm. Mẫu thiếu/âm thanh lỗi → unavailable, không tự gán thấp hay fallback lên CEFR.

Giữ lần đầu/lần gần nhất và provenance; không thay toàn bộ kết quả bằng lượt mới nhất. Summary phân biệt số đã trả lời/đã chấm/bỏ qua/pending. Không so “tiến bộ” bằng hai điểm từ rubric khác mà không giải thích.

## Quyền riêng tư, bản ghi âm và backup

Không dump request/response chứa key, cookie, transcript, đoạn đầu câu TTS hay audio vào log/evidence. Chỉ metadata an toàn, elapsed time, result code và kích thước. Fixture tổng hợp, key giả; không đọc storage profile thật để seed test.

Lưu audio mặc định tắt; truyền đi để xử lý và lưu lâu dài là hai lựa chọn riêng. Chưa có quyết định audio/consent/retention thì không tự thêm lưu bản ghi. Backup mặc định không chứa credential; quyết định export audio phải có opt-in và kiểm tra kích thước/quota/collision. Các attempt mới không được làm mất legacy sessions ở export/import.

Acceptance storage: reload ba mode; pending/retry/quota/corrupt/legacy; ID trùng và câu trùng; hai tab ghi cùng phiên; export/import giữ lần thử/progress/cài đặt và không mang credentials. Chọn engine/schema sau khi xem implementation hiện tại, không tự yêu cầu đổi DB chỉ vì doc này có field mới.
