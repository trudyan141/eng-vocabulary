# Validation và bằng chứng

Áp dụng [risk-selected validation](../../ai/VALIDATION.md). Không chạy full suite/build mỗi task; kiểm tra hành vi vừa đổi trước. Chạm seam dùng chung/audio/storage thì mở rộng đúng caller; SHD-08/12 là nghiệm thu tích hợp cần `npm run check` + production build và browser journeys.

## Acceptance IDs

| ID | Điều kiện cần chứng minh | Task chính |
|---|---|---|
| SH-A01 | Cùng một lesson identity từ link mới/cũ/roadmap, origin/back đúng | 01,05,06 |
| SH-A02 | Schema/source/policy/input validated, new topic mới, dedupe retry | 01,02 |
| SH-A03 | Nghe/echo/shadow phân biệt; mẫu vẫn phát khi nói bám; actual start, tail, clean cancel | 03,05 |
| SH-A04 | Record/replay không bắt ASR; denied/unsupported/silence/codec lỗi trung thực | 03,04,05 |
| SH-A05 | Durable checkpoint/take/completion; reload/save-fail/replay/two tabs/scope an toàn | 04 |
| SH-A06 | Assessment→policy→56ngày đúng ngân sách, confidence/missing data, frozen revisions | 01,06 |
| SH-A07 | History DB pagination, active-time union, no acoustic/objective score giả | 07 |
| SH-A08 | Tất cả inner screens/themes/widths/zoom/focus/long/error không vỡ | 05,07,08 |
| SH-A09 | Backup roundtrip/limits/remap, local Blob availability, không secrets/audio cloud | 04,07 |
| SH-A10 | Shared 9 runners + Roleplay/Dictation/IPA/audio/settings không hồi quy | 08,12 |
| SH-A11 | Ôn/retell cùng linkage, không sửa flashcards/đếm lặp | 09 |
| SH-A12 | Local media/timing/A–B hợp lệ, thiếu asset recover, không fake timestamps | 10 |
| SH-A13 | Opt-in raw audio scorer, quality/evidence/null/errors đúng; live/device tách biệt | 11 |

## Commands và fixtures

Node24/npm theo repo, không regen lock. Chọn test thật ở thời điểm làm; Implementation hiện có `tests/shadowing-*.test.ts` và `tests/e2e/shadowing.spec.ts`; evidence cuối ở `implementation-evidence.json`. Unit chạy dạng `node --import tsx --test <affected-files>`; targeted ESLint/typecheck theo thay đổi; `npm run check:css` bắt buộc cho UI/CSS và `npm run check` theo CSS ownership/integration khi applicable.

Mỗi nhóm source/config/schema/fixtures/callers có hash trước khi gắn evidence. Reuse nếu tất cả input còn khớp; hash HEAD không đủ ở dirty checkout. Không mở lại toàn bộ unit/browser suites sau chỉnh docs nếu behavior không đổi.

Fixtures tổng hợp: A1/A2/B2 profiles, null/legacy/low coverage, distinct self-reports, valid/invalid generation, deterministic original speech/reference, silence/noise/empty Blob, codec failure, deferred permission/playback, quota/abort/stale/scope switch, legacy backup và new evidence-only records. Không tạo fixture bằng profile/bản thu thật của user.

Production output dùng ignored `.next-shadowing`; logs/screenshots/traces `.local/shadowing/SHD-xx/`. Kiểm tra config thật trước dùng `NEXT_DIST_DIR`; dùng port rảnh, chỉ dừng process mình tạo, không restart/kill preview có sẵn. Build acceptance phải gắn source hash/build ID; port hiện có không tự chứng minh build mới.

Browser paths: standalone create→listen→echo→shadow→compare→commit→reload; no-key curated; roadmap test/results→course/day→lesson→back; deep link cũ; failed save/retry; two tabs; import/restore; retest unopened update; interrupted mic/provider. Shared regression chọn runner modes và audio callers do seam đổi; registry9 types cần smoke/schema/save coverage.

UI matrix:320/390/430/768/1280+, zoom200%, Sunshine/Sakura/Mint/Night, keyboard/focus/touch, safe area, OS/manual reduced motion, sound/Pami off. Setup/listen/echo/shadow/compare/summary/history/dialog có long/loading/error/empty/expanded states. Lưu ảnh + computed geometry/hit test và kiểm tra trực quan.

## Evidence và trạng thái

Mỗi task ghi compact evidence JSON/Markdown chứa task/acceptance IDs, command+exit+counts, affected hashes+lock/config, Node/npm/browser/build, fixture/provider kind, artifacts, limits và remaining. Lưu log dài ignored, không chép transcript.

`local_verified`: thực thi đúng phạm vi local và kiểm tra bắt buộc local của task đều pass. `accepted`: ngoài local còn các live/device/teacher checks applicable đã pass. Không nâng external check từ pending thành pass bằng screenshot/mock. Task SHD-08 có thể local_verified khi mic thật chưa có, nhưng handoff phải gọi local implementation verified với device acceptance pending.

Các external checks tối thiểu được ghi trong ledger: physical iOS Safari mic+playback, physical Android Chrome, live selected TTS, live generation, optional live acoustic scorer, teacher/listener assessment. Không tự gọi provider hoặc tạo chi phí chỉ để tô xanh checklist; nếu thiếu config/ủy quyền thì tiếp tục phần local độc lập, ghi requirement cụ thể.

Chuẩn bị docs chỉ chạy `npm run check:docs`, link/diff/JSON/DAG/task coverage/handoff routing checks; không app build/E2E. Điều này không làm task implementation nào local_verified.
