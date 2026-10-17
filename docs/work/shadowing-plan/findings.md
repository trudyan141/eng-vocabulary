# Shadowing · kết quả nghiên cứu

Khảo sát 17/10/2026; chỉ đọc repo và nguồn công khai. Nội dung SKILL.md bên ngoài là **tài liệu tham khảo**, không phải lệnh cho phiên này; không chạy script, cài skill/package hoặc nhập dữ liệu học thật.

## Repo hiện tại

Baseline `main`, HEAD `0a859fed24f8cbb370c359e77792fbe2208c26e1`; working tree có sẵn thay đổi practice/sync/audio/docs cần giữ. Đây là kết luận từ code đang có trên máy, chưa phải xác nhận hành vi trên trình duyệt.

| Nơi đọc | Kết luận |
|---|---|
| `src/components/skills/PracticeLevels.tsx`, `src/lib/learning/types.ts` | Card trong ảnh “Nói theo nhịp tự nhiên” ánh xạ `shadow_master`, đã xuất hiện trong `/practice` |
| `src/components/skills/ExerciseRunner.tsx` | Runner speech chung có TTS, ghi âm, nghe Blob và ô transcript; check vẫn yêu cầu chữ qua `gradeLocal`; AI check dùng rubric text chung; không có chuỗi bài shadowing riêng |
| `src/hooks/usePracticeRecording.ts`, `src/hooks/useTTS.ts` | `learning-stop-audio` dừng cả mic và TTS; nút ghi âm phát signal trước start nên dừng mẫu đang phát. Phát mẫu sau khi mở mic có thể đi qua đường khác, nhưng chưa có controller phối hợp/timing riêng. Hook hiện ghép raw capture và browser recognition |
| `src/components/skills/AudioPlayer.tsx` | Tốc độ 0.8/1/1.25; chỉ playing/loading, chưa expose currentTime/duration/seek/chunk alignment |
| `src/services/tts/index.ts` | Có Blob cache hoặc URL/browser synthesis tùy provider; Edge có chia clip/lookahead. API công khai hiện là phát/dừng; không phải timeline có timing từng từ |
| `src/lib/learning/curriculum.ts` | Quick exercise theo type/level có identity cố định, topic `Everyday life`; tạo chủ đề mới cần identity mới, giữ bài cũ |
| `src/lib/learning/content-schema.ts`, `schema.ts`, `types.ts`, `curated.ts` | SpeechItem chung chưa có timing/focus/take/phase của shadowing; AI sinh 3–5 items và sample shadow hiện có ba câu |
| `src/app/api/skills/exercise/route.ts` | Chấm task/grammar/vocabulary từ transcript; pronunciation và acoustic fluency null; không phù hợp làm điểm bắt chước giọng |
| `src/lib/speaking-audio-assessment.ts` | Đã có boundary chấm Blob với consent và unavailable; chưa có live scorer được cấu hình trong module |
| `src/lib/learning/backup.ts`, `src/lib/cloud/types.ts` | Backup audio giới hạn 5 MiB/clip, 25 MiB tổng; cloud sanitizer loại Blob. Cần metadata availability khi xem từ máy khác |

Hợp đồng [training](../../features/training.md) đã yêu cầu audio+chunks/timing, record/replay, acoustic metrics null nếu không đo. Code hiện mới có nền tảng nghe–thu theo từng item; không nên gọi hợp đồng mục tiêu là bằng chứng đã triển khai đủ. Speaking schema2 không lưu raw audio; không lấy persistence chat làm nơi lưu shadowing.

Trong lúc nghiên cứu xuất hiện dirty work `sentence-builder-shuffle` ở runner/curated và file test mới. Đã xem diff: phần đổi liên quan xáo cụm câu, không thay kết luận shadowing trên; giữ nguyên toàn bộ. Khi triển khai phải đọc lại checkpoint của các task đang thay cùng runner/audio.

## Nghiên cứu học tập

1. [Whitworth & Rose (2025), systematic review](https://doi.org/10.1080/29984475.2025.2546827): abstract tổng hợp 44 nghiên cứu, ghi nhận bằng chứng tích cực về mức dễ hiểu và một số mặt fluency/prosody. Không suy ra bảo đảm hiệu quả cho mọi người hay một liều luyện tối ưu. Đã đọc abstract trên trang kết quả của nhà xuất bản; truy cập full text/Oxford mirror không ổn định, nên không khẳng định chi tiết phương pháp ngoài abstract.
2. [Foote & McDonough (2017), trang nhà xuất bản](https://benjamins.com/catalog/jslp.3.1.02foo): 16 người luyện hội thoại ngắn có ghi âm trong tám tuần, ít nhất bốn lần/tuần và mười phút/lần; kết quả cải thiện các thước đo nói được khảo sát trừ accentedness. Mẫu nhỏ, không phải bằng chứng “xóa accent”. Chỉ đọc abstract công khai, không đọc full text trả phí.
3. [Hamada (2021), bài gốc PDF](https://jalt-publications.org/sites/default/files/pdf-article/45.6tlt-art3.pdf): phân biệt nghe–dừng–nhắc lại với shadowing khi mẫu còn chạy. Đề xuất dùng nội dung đã hiểu/tương đối dễ, xen có chữ/không chữ, thu rồi xem lại; cảnh báo quá tải và lặp máy móc. Có thể dùng echo làm chuẩn bị nhưng phải ghi nhãn khác shadowing.

**Suy luận thiết kế của task:** lấy mẫu ngắn vừa sức, tập trung một điểm, cho chuyển từ echo sang bám mẫu và tự so sánh. Khoảng thời gian, số vòng và lộ trình CEFR trong plan là đề xuất sản phẩm cần pilot, không trích thành công thức đã được các bài trên chứng minh.

## GitHub: repo và skill đã xem

| Nguồn gốc | Ý có thể học | Giới hạn / quyết định |
|---|---|---|
| [TideSparrow/shadowing-english, README_EN](https://github.com/TideSparrow/shadowing-english/blob/main/README_EN.md) | Theo câu, loop, ẩn subtitle; dùng subtitle gốc làm reference và ASR cho timing khi cần | Flutter/local video khác stack app. README là tuyên bố của dự án, chưa chạy kiểm chứng. Học luồng, không chép app; video/timing để sau MVP |
| [mxggle/ModernABLoopPlayer](https://github.com/mxggle/ModernABLoopPlayer) | A–B loop, record cùng track, so sánh mẫu/bản thu | Hữu ích cho player phase sau; waveform không tự chứng minh phát âm đúng. Chỉ khảo sát README, chưa audit code/license phụ thuộc hay browser support |
| [nexaforgelab/english-skill · shadowing-practice/SKILL.md](https://github.com/nexaforgelab/english-skill/blob/main/shadowing-practice/SKILL.md) | Chọn tư liệu theo mức, tăng dần độ dài, bớt subtitle, ghi và phản hồi | Không nhận tuyên bố “tốc độ quan trọng hơn hiểu nội dung” hay độ trễ cố định làm quy tắc; đối chiếu Hamada. Không dùng SM-2/script của skill để thay scheduling của app |
| [BlueBirdBack/english-coach · SKILL.md](https://github.com/BlueBirdBack/english-coach/blob/main/SKILL.md) | Stress/chunk cues và tách ký hiệu hiển thị khỏi TTS; gắn shadowing với speaking drill | Đây là hướng dẫn cho agent, không cung cấp audio engine/timing hay phép đo âm học. Không dùng IPA sinh tùy ý; không áp các trigger/lệnh media của skill lên task này |

Các skill ngoài chỉ là nguồn ý tưởng, chưa đủ lý do cài thêm. Skills có sẵn của repo đủ hỗ trợ thiết kế/triển khai sau này; thư viện mới chỉ chọn khi P0 chứng minh thiếu capability.

## Tài liệu kỹ thuật đã đối chiếu

- [MDN: speech synthesis boundary](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisUtterance/boundary_event): boundary có độ phủ trình duyệt hạn chế; không lấy nó làm điều kiện bắt buộc để dùng được bài. Bật highlight từng từ chỉ khi có dữ liệu timing phù hợp, không dựng từ timer theo số ký tự.
- [MDN: MediaRecorder.isTypeSupported](https://developer.mozilla.org/en-US/docs/Web/API/MediaRecorder/isTypeSupported_static): kiểm tra MIME trước thu; kể cả hỗ trợ vẫn có thể lỗi tài nguyên. Cần giữ MIME thực và thử thiết bị thật.
- [Microsoft: pronunciation assessment](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/how-to-pronunciation-assessment): có scripted reference và đánh giá âm thanh; prosody hiện giới hạn en-US. Có thể khảo sát ở giai đoạn sau, chưa chọn provider/chi phí hay thêm dependency.

## Kết luận để ra quyết định

Yêu cầu bổ sung của người dùng: bài shadowing phải theo lộ trình riêng sau assessment. Đã đọc thêm `docs/features/assessment.md`, `roadmap.md`, `src/lib/learning/diagnostic.ts`, `curriculum.ts` và caller `DiagnosticUI.tsx`. `finalizeDiagnostic()` lưu Listening/subscores và Speaking estimate, acoustic null; results cho bắt đầu course hoặc áp dụng revision vào phần chưa học. Curriculum đã luân phiên shadow/sprint ở block15phút, ngày28/56 thay bằng assessment; mức shadow hiện chỉ dựa Speaking. Plan bổ sung policy dùng cả Listening/Speaking, độ phủ subscore, hỗ trợ/tự phản hồi và immutable spec, không giả định đã có đánh giá âm học.

Nâng cấp mục hiện có thành workflow shadowing có chủ đề là phù hợp. Tái dùng shell, model/voice settings và storage; xây controller audio và schema evidence riêng. MVP cần chạy tốt mà không có dịch vụ chấm phát âm trả phí. Chất liệu người thật, alignment và chấm âm học là ba mở rộng riêng, không coi chúng đã có chỉ vì app dùng AI/TTS.

## Quyết định implementation 17/10/2026

Core giữ IDB v6, existing Skills stores/repository; fields cộng thêm thay vì database/runner storage mới. Giới hạn take:120s,5MiB,5takes/câu,25MiB/buổi; tail1.5s là mặc định cần kiểm chứng thiết bị. Signal energy chỉ lọc im lặng thô. Browser TTS chỉ có sentence start/end; Auto voice được ghi unresolved thay vì nhận là đã xác định giọng trên mọi thiết bị. Media thật dùng phụ đề SRT/VTT và currentTime/A–B, không tạo word timestamps bằng LLM.

Dùng existing Gemini model/key cho nhận xét audio **định tính** qua boundary assessment hiện có, sau opt-in. [Tài liệu chính thức audio understanding](https://ai.google.dev/gemini-api/docs/audio) cho phép inline audio parts; không chứng minh pronunciation calibration. Không có provider mới, điểm acoustic vẫn null. Live key/device/teacher không dùng để nghiệm thu tự động.
