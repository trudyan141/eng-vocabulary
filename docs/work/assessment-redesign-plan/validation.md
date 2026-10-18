# Kiểm tra theo chặng

Đây là hướng dẫn cho lượt triển khai sau, **không phải danh sách đã chạy/pass**. Dùng Node24/npm, giữ lock; logs/ảnh/trace ở ignored `.local/assessment-redesign-plan/implementation/`. Theo [validation chung](../../ai/VALIDATION.md), không chạy full suite/build sau từng chỉnh sửa.

## Bộ fixture tối thiểu

| Nhóm | Hành vi phải chứng minh |
|---|---|
| Nội dung |12form, mỗi form24q/12passage/6task/12turn, A1→C2, tag/options/IDs đúng, assets/hashes đủ, không duplicate câu kết/khóa trả lời vô nghĩa |
| Luồng |1form được chọn một lần, response không đổi thứ tự; Nghe đủ24, Nói đủ12turn; play/skip riêng; resume/reload đúng manifest |
| Transaction | submit pair nguyên tử, double-click idempotent, stale tab/revision/owner bị chặn, quota/commit lỗi giữ input |
| Chấm | Các mẫu F2; đáp án theo optionId; AI không đổi correctness; task/summary score finite/range/level đúng, không mặc định khi lỗi |
| Audio | đúng file/bytes/prompt; hai câu chung đoạn có chủ ý; stop/replay/ended-count/error/hidden/route-change; late response không phát/gắn bản cũ |
| Nói | raw audio không ASR vẫn gửi được; text sửa không thay audio; multi-attachment đúng; thu lại/lỗi/skip/im lặng/task tốt/yếu/lạc đề; summary/save retry không chấm lại task |
| Kết quả | Nghe riêng trong draft; apply listening snapshot rồi complete snapshot idempotent, history nhóm; no mic/key không mất Nghe; course active/completed giữ nguyên |
| Tương thích | original/v2retired/v3…v6draft/results không đổi; forward pairs cũ còn đúng;24new/20legacy; backup/import/remap/merge; cloud không audio/key, remote metadata thiếu file có phục hồi |

Fixtures dùng fake-indexeddb và browser context riêng, synthetic credentials/learner answers/audio được tạo cho test. Không seed/chạy migration trong browser profile của người dùng hoặc dùng lịch sử thật từ localhost:3000 làm fixture.

## Lệnh và phạm vi

Đường dẫn test mới dưới đây là **dự kiến**; chỉ chạy khi đã tạo test phù hợp. Nên thêm vào file test hiện có nếu cùng hành vi, không tạo nhiều test chỉ soi từng dòng implementation.

| Chặng | Checks chính |
|---|---|
| ASR-01 | Test pure bank/content và file assets; `tests/assessment-fixed-content.test.ts` dự kiến; xác nhận snapshot legacy không đổi |
| ASR-02 | `tests/learning-schema.test.ts`, `learning-backup.test.ts`, cloud sync/validation affected; thêm fixed storage tests; `npm run typecheck` |
| ASR-03 | `learning-diagnostic.test.ts` legacy +fixed selector/scorer/storage tests; production browser Nghe form01/audio/skip/reload/save-failure |
| ASR-04 | API/provider schema/payload/cancel/error tests; `speaking-audio-assessment.test.ts` và IPA/Shadow regressions khi sửa shared audio transport |
| ASR-05 | `learning-curriculum.test.ts`, fixed finalization/history tests, production end-to-end form01/partial→full→course; `npm run check:css`, typecheck/lint affected |
| ASR-06 | Whole-bank validation288questions/144assets, grading với mọi key/skip, selection đủ12forms; browser từng passage/form với media fixture rõ ràng |
| ASR-07 | `npm run check`, `npm run build`, rồi production E2E vùng assessment/legacy/shared bị ảnh hưởng; không lấy build cũ để nghiệm thu code mới |

Lệnh unit ví dụ: `node --import tsx --test tests/learning-diagnostic.test.ts tests/learning-schema.test.ts tests/learning-backup.test.ts`. Không chạy glob không tồn tại rồi coi thiếu test là pass.

Browser example sau khi có spec mới: `E2E_BASE_URL=http://127.0.0.1:<owned-port> npx playwright test tests/e2e/assessment-fixed.spec.ts`. Dùng production server/build riêng, không tắt server đang có của người dùng; stop process do mình tạo khi xong. Webpack fallback chỉ dùng khi cần chẩn đoán và ghi rõ loại build.

## UI và service thật

- Chụp/kiểm tra intro, Nghe2câu, Nói main/followup, partial/final results, history/tiếp tục và popup ở320/390/430/768/1280+, zoom200%,4theme, focus/keyboard/reduced motion. Cover loading/error/no audio/denied mic/no key/text dài/expanded.
- Đo geometry/focus và xem ảnh thực tế; pass build/mock không thay kiểm tra UI. CSS sửa tại owner, không `!important`/selector đè.
- File authored và actual playback phải khớp. Browser synthetic media kiểm tra mapping/cleanup; live TTS/Gemini/microphone chỉ ghi pass khi thực sự chạy bằng công cụ/key được phép. Có thể dùng sample tổng hợp thay learner audio thật.
- Physical iOS/Android, cloud account thật hoặc Gemini live chưa chạy thì ghi trạng thái nội bộ riêng. Không bắt chuyên gia/hiệu chuẩn hay bộ dữ liệu nghiên cứu để hoàn thành local feature; không biến thiếu device access thành chuỗi hỏi xin phép cho việc local độc lập.

## Evidence kỹ thuật và điều kiện done

Mỗi task ghi một record ngắn: command/result, affected hashes/runtime/build/fixture, artifacts và phần chưa chạy. Tái dùng khi input khớp; không rerun checks không đổi. Đây là evidence sửa code, **không phải** hồ sơ chấm điểm bắt learner/API cung cấp.

`done` đòi deliverable thật +checks task đạt +evidence không rỗng; chưa có audio thật/12form chưa đủ thì còn pending, không thay bằng placeholder. API route dùng Gemini thật trong implementation; mocked test chỉ là mock. Không tự nâng external tests sang pass, không tuyên bố phần trăm chính xác hoặc chứng chỉ.

Lượt chuẩn bị docs ban đầu chỉ chạy docs checks. Người dùng đã giao code trọn gói tiếp theo; các checks ứng dụng và giới hạn thực tế được ghi trong implementation-evidence.json.
