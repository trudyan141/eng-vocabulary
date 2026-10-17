# Triển khai chặng 1–3 · không model mới

Người dùng đã yêu cầu lập docs và triển khai local để test. [Plan](plan.md) là phạm vi sản phẩm; file này là checklist triển khai hiện tại. Giữ branch/HEAD và docs đã có; không push/deploy/merge/commit/reset/delegation.

## Phạm vi và nghiệm thu

- [x] Chặng 1: capture controller dùng chung cho chat/Skills/IPA; Dừng chờ final/end có deadline, Hủy bỏ ngay; Gửi đợi snapshot cuối; caret/interim/stale/double-start/permission/hidden/unmount có hồi quy. Shadowing giữ orchestration phát + thu riêng và tái dùng raw recorder có giới hạn.
- [x] Thu Blob tạm có MIME fallback, byte/time limits, đợi final chunks và giải phóng tài nguyên. Không giữ audio chat lâu dài, không upload ngầm hoặc thay schema để chuẩn bị model.
- [x] Chặng 2: đo tín hiệu bằng Web Audio sẵn có, thời lượng/bytes/timing và trạng thái chốt chữ. Popup chung xem/nghe lại/số đo, chế độ thu chuẩn/đối chiếu cục bộ; không gọi số đo là điểm phát âm. Snapshot xuất chỉ số đo không chứa transcript/audio/credentials. Bảng trước/sau synthetic riêng; bảng thiết bị thật để người dùng test.
- [x] Chặng 3: giữ selected model/end-only/call frequency; prompt và feedback dùng đúng câu AI đang trả lời + tiêu chí từng mode; dữ liệu chữ gốc/chữ sửa rõ ràng. IPA giữ công thức lịch sử nhưng đổi copy cho đúng độ khớp chữ; không khẳng định sai âm/Perfect. Shadowing feedback giữ consent/qualitative/null metrics; Skills phản hồi theo task thực.
- [x] Kiểm tra unit/API theo phần ảnh hưởng, typecheck/lint/docs/CSS; production build và E2E các caller/shared audio/data boundaries có rủi ro; xem mobile/desktop/zoom200/themes/focus/long/error/finalizing. Không dùng fixture chứng minh thiết bị/provider thật.
- [x] Bàn giao production preview local, manual-test và evidence/hashes/runtime; giữ server cho người dùng test. Chặng 4+ chưa làm.

## Điểm vào code

`useSpeakingCapture` → `SpeakingWorkspace` → `/api/speaking-coach`; `usePracticeRecording` → DiagnosticUI/ExerciseRunner; IPAPracticeModal; Shadow audio-controller/ShadowLessonView. Nguyên nhân baseline: stop/abort xoá final handlers; reanchor dùng startsWith bỏ revision; Skills snapshot trước final; IPA lifecycle riêng/timer400ms và copy từ text similarity.

## Chính sách kỹ thuật

Một owner cho raw recorder/ASR lifecycle; normal finish và cancel khác nhau; guard async bằng identity/epoch. Browser ASR có thể dùng luồng/vendor riêng, không hứa audio constraints điều khiển ASR. Đo RMS/peak/clipping là tín hiệu, không phân biệt người/loa/noise hay fluency. Audio tối đa5MiB; chat tối đa3phút, IPA15giây, Skills giữ tối đa10phút; codec nhẹ khi hỗ trợ, stop an toàn nếu byte cap. Shadow giữ2phút/5MiB/25MiB buổi.

## Evidence

Baseline synthetic audit đã có, chỉ dùng khi hashes khớp. Lỗi mới phải có test chỉ ra trước sửa; lưu summary logs ở `.local/speaking-recognition-accuracy/`. Bằng chứng triển khai mới tách `evidence/implementation.json` khỏi research/plan verification cũ. Physical/live/model accuracy chưa đo; không chặn triển khai local vì cần người dùng test phần đó.

## Phần cần bạn nghiệm thu

- [ ] Thử giọng thật trên máy đang dùng và điện thoại: chất lượng chữ, mất đầu/cuối, nhiều lượt liên tiếp, độ trễ, nóng máy/đơ.
- [ ] Đối chiếu thu chuẩn/thu đối chiếu trong phòng yên và có tiếng nền; điền bảng trong manual-test. Chưa có dữ liệu này để chọn cấu hình tốt hơn mặc định.
- [ ] Đọc góp ý từ model đang chọn với bài thật để đánh giá mức hữu ích. Test API/mock không thay người nghe hoặc người chấm.

Bản triển khai local cung cấp công cụ và sửa lỗi đã xác nhận. Chặng 2 vẫn tiếp tục sau test thực tế; chưa nghiệm thu độ chính xác giọng thật và chưa bắt đầu chặng 4.
