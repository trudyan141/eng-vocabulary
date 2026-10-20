# Speaking scoring · triển khai local ngày20/10/2026

## Kết quả người học nhận được

Sau khi chấm, người học thấy điểm0–100, mức CEFR khi loại bài phù hợp, điểm từng tiêu chí và cách sửa/luyện tiếp. Điểm tổng do code tính từ điểm thành phần; model không tự quyết định phép tính. Điểm0–100 không được đổi tuyến tính thành CEFR hoặc IELTS.

| Nhóm bài | Tiêu chí và trọng số | Chỗ triển khai |
|---|---|---|
| Sprint4–3–2, Vocab Activator, Forbidden Word, diagnostic legacy có audio | Phát âm20, trôi chảy20, từ vựng20, ngữ pháp20, mạch lạc10, đúng yêu cầu10 | `ExerciseRunner.tsx`, `DiagnosticUI.tsx`, API Skills |
| Roleplay, Opinions, Your questions có audio | Phát âm20, trôi chảy20, từ vựng15, ngữ pháp15, mạch lạc10, đúng yêu cầu10, tương tác10 | `SpeakingWorkspace.tsx`, `/api/speaking-coach` |
| Câu trả lời bằng chữ | Từ vựng30, ngữ pháp30, mạch lạc20, đúng yêu cầu20; nhãn Điểm nội dung | Cùng component/route, preset content |
| Kiểm tra trình độ fixed | Sáu tiêu chí như productive; gộp hai bản thu mỗi nhiệm vụ | `FixedDiagnostic.tsx`, `/api/skills/assessment` |
| Shadowing/Echo/đọc lại | Đúng và đủ nội dung25, phát âm25, trọng âm/ngữ điệu25, trôi chảy25 | `assess.server.ts`, `ShadowFeedback.tsx` |
| Kể lại ý bằng lời mình | Sáu tiêu chí productive; chấp nhận paraphrase | Cùng Shadowing route, mode retell |
| IPA từng từ/âm | Phát âm100; không CEFR/ngữ pháp chung | `IPAPracticeModal.tsx`, `/api/speaking/ipa/assess` |

Audio được chấm từ bản thu thực, kể cả Skills không có ASR. Câu gõ chỉ chấm nội dung; bản transcript sửa không thay thế lời nói đã thu để nâng điểm. Từng lượt chat không gán CEFR; tổng kết cuối buổi mới ước lượng khi có cơ sở. IPA/nói theo mẫu không suy ra trình độ Speaking tổng quát. IELTS chỉ là ước lượng theo descriptor bốn nhóm, không phải kết quả thi chính thức.

## Gemini và đường xử lý lỗi

- Dùng đúng key/model trong Settings. Không tự đổi model/dịch vụ.
- Các bài mở dùng Gemini để đánh giá thực. Phản hồi thiếu tiêu chí, partial/insufficient hoặc JSON sai được đánh giá cuối thêm tối đa một lượt cùng model và cùng input.
- Mỗi lần gọi tối đa45giây; vòng đánh giá thông thường có ngân sách95giây, client100giây, route110giây. Fixed summary giữ client55giây cho một lần tổng kết. Một số helper có retry lỗi mạng tạm thời theo policy hiện có, không có vòng gọi vô hạn.
- Key/mạng/hạn mức/lỗi định dạng còn lại: giữ bài, hiện thông báo ngắn và **Đánh giá lại**. Không có màn kết thúc chỉ báo “không đánh giá được”. Lỗi lưu hiện **Lưu kết quả** hoặc retry lưu tương ứng; không gọi Gemini lại cho kết quả đang giữ.
- Im lặng/thiếu bản thu không bị bịa thành điểm0 hay điểm mặc định. Vẫn có hướng thu lại/đánh giá lại và góp ý hợp lệ khi có thể; mất mạng không được báo thành đã chấm thành công.

## Cách sửa và luyện tiếp

Component chung `SpeakingAssessmentResult.tsx` hiển thị một điểm mạnh, tối đa ba ưu tiên, các mục tiêu chí mở được, câu gốc→câu sửa→giải thích, cách sửa và bài tập nhỏ. Có câu diễn đạt gợi ý giữ nguyên ý. Ví dụ nâng một mức phức tạp là trường tùy chọn; nhãn của ví dụ không phải CEFR của người học. Không ép model bịa lỗi nếu câu đúng. Pami nổi được ẩn khi có kết quả chấm để không che câu sửa/nút; không thay preference mascot của người học. Thanh đầu trang cho phép xuống dòng ở breakpoint mobile để nút không tràn khi zoom200%.

Activator giữ target words cố định, chỉ ghi nhận contextual use. Với text còn kiểm tra cả từ thực có trong câu, tránh badge do substring/từ model tự liệt kê. Forbidden Word xét paraphrase và từ cần tránh; lỗi yêu cầu không tự xóa điểm phát âm độc lập. Sprint chấm từng vòng đã chốt, không dùng thời gian/word count thay bằng chứng trôi chảy.

## Chấm cuối buổi và lịch sử

Chat giữ hội thoại tự nhiên, không chấm giữa buổi. Cuối buổi chấm từng attempt với đúng bản thu của attempt, tối đa hai job song song, rồi Gemini tổng kết toàn bộ kết quả. Không dùng góp ý câu cuối làm tổng kết. Nhóm audio/text/rubric/target/model khác nhau tách riêng; bỏ sót/partial không thành0. Continue bỏ recap hiện hành khi thêm lượt. Reload không tự gọi chấm lại lịch sử đã lưu.

Skills phải có kết quả đánh giá đã lưu trước khi Next/Hoàn thành của câu nói. Bỏ qua vẫn là bỏ qua; hỗ trợ vẫn được ghi nhận. Kết quả hoàn tất hiện số câu/vòng đã luyện thay cho0câu đúng giả.

Fixed placement giữ nguyên manifest/bank version1, thêm nested rubric fixed-speaking-2 tách vocabulary và grammar. Không chia đôi language cũ để giả dữ liệu mới. Kết quả Nghe, Nói và thao tác áp dụng lộ trình vẫn tách riêng.

Shadowing giữ source/content/coverage guards, cap tổng và nhãn Điểm tham khảo khi người học xác nhận nguồn chưa rõ. Không tự chấm hàng loạt bản thu cũ khi mở history. Nút đánh giá lại trên buổi hoàn tất cập nhật đúng take đã chọn, không ghi đè buổi luyện mới hay tạo event học trùng.

## Lưu trữ và tương thích

Giữ IndexedDB `vocabulary-app`, URLs, lịch sử, scheduling và dữ liệu cũ. Các assessment mới là field bổ sung có version; validate trước render/save/import/sync. Legacy tiếp tục có đường đọc theo version cũ, không tự biến thành bảng điểm mới. Compatibility adapters nằm ở các boundary/caller hiện có, không có module adapters.ts riêng.

Chat audio nằm local-only trong `cloudEntities` với kind speakingAudio: scope/session/attempt/take,5MiB/take,25MiB/session, không outbox/cloud/adoption/backup. Giữ để retry đúng bản thu sau reload trên thiết bị gốc; xóa sidecar khi xóa session. Chưa có cơ chế tự dọn khác. Không dùng bản thu cuối cho câu gõ hoặc cho toàn buổi. Skills so câu đã trim khi phục hồi bản thu hoặc lưu lại kết quả; khoảng trắng đầu/cuối không làm mất liên kết bản thu hoặc gọi AI thừa. Backup Skills vẫn mang Blob theo contract cũ; import collision remap nested IDs, giữ originSubject và fingerprint ban đầu. IPA chỉ word row giữ assessment, sound row giữ phép tính aggregate cũ.

## Kiểm tra và giới hạn

Kết quả lệnh, hashes, runtime/build và ảnh kiểm tra nằm trong [evidence](evidence.json), trạng thái task trong [ledger](tasks.json). Logs synthetic được ignore tại `.local/speaking-scoring-feedback-plan/`. Xem [checkpoint](progress.md) cho trạng thái cuối hiện tại.

Các fixture API/browser kiểm tra contract, retry, lưu và UI; không chứng minh Gemini thực nghe/chấm chính xác. Chưa có kiểm tra thành công với key thật, microphone vật lý, Safari/iOS/Android thật hay PWA offline thực tế. Không publish, push, merge, reset dữ liệu hoặc dùng nội dung học viên thật.

Hai lỗi ngoài phạm vi đã thấy trong suite toàn repo: test curated Forbidden Word yêu cầu sáu script khác nhau nhưng bank hiện trả một script; test Reading import CSS qua Node chưa có loader. Hai file nguồn đó không thay đổi trong task này. Các lỗi do thay đổi mới đã được sửa và có test hồi quy tương ứng; không gọi toàn suite là pass.
