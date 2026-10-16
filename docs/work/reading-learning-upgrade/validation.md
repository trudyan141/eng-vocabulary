# Validation và evidence

Áp dụng [risk-selected validation](../../ai/VALIDATION.md), npm/Node24 theo [development](../../development.md). Không regenerate lock, không dùng source test/mock làm live acceptance. Tên test mới trong packets là dự kiến, phải tạo và chạy rồi mới ghi pass.

## Bằng chứng theo task

| Task | Acceptance ở đâu | Kiểm tra bắt buộc |
|---|---|---|
| RDR-00 | packet AC00-1..3 | Xác nhận diff/runtime, baseline có kết quả/giới hạn, ba screen designs + scoped paths; DOCS |
| RDR-01 | AC01-1..4 | Typecheck, unit fake-indexeddb, v1/v2 upgrade, blocked/quota, backup preflight/idempotence, giữ Skills/Speaking/Words |
| RDR-02 | AC02-1..4 | Schema/API spec, provider errors/abort, count validation, two-tab/double Enter/stale jobs/save recovery, curated no-key |
| RDR-03 | AC03-1..4 | Production browser đọc thầm/resume/deep-link/mark/unread/delete, theme/mobile/keyboard/Pami, audio cleanup, save fail |
| RDR-04 | AC04-1..3 | Dịch không audio, concurrent selection/stale/cache/retry, missing provider, keyboard and touch aid panel, shared news regression |
| RDR-05 | AC05-1..4 | Question schema/evidence anchors/revisions, attempts/help/repeat/incomplete/report denominators, save/reload/import |
| RDR-06 | AC06-1..3 | Cloze seed/deterministic grade/retry/no color-only, no quiz-score contamination; integrated error/summary |
| RDR-07 | AC07-1..4 | Word/context/card transaction, phrase no fake entry, dedup/remap/delete/backup, calendar next-day review |
| RDR-08 | AC08-1..4 | Replay/interval union/hidden/pause/two-tab/timezone, recommendations boundaries/no profile change, truthful progress UI |
| RDR-09 | AC09-1..4 | `npm run check`, build, targeted production E2E + impacted full suite, feature docs/packet/evidence consistency, before/after perf |
| RDR-X1 | ACX1-1..3 | Explicit live/provider and physical device/HTTPS/PWA checks with separate status, không gating giả local completion |

## Bộ fixture tổng hợp

RDR-00 chốt tên/version rồi giữ ổn định để fingerprint. Không chụp tài khoản/key/nội dung người học thật.

1. `reading-core-v1`: hai bài mẫu nguyên gốc A2/B1, mỗi bài 3/4 MCQ reviewed; thêm synthetic story/conversation ở mỗi mức A1..C2 cho count/kind/length tests. Đánh dấu fixture mock không gọi provider.
2. `reading-legacy-v1`: canonical và legacy keys, %70/read100/unread, duplicate IDs, thiếu mode/vocabulary, corrupt story, missing story, >50 history. Không reset legacy progress vì mở bài mới.
3. `reading-anchors-v1`: repeated phrase, apostrophe/hyphen, bold/headings/images, conversation speaker, CRLF/NFC, emoji/UTF-16, range cross-block không hợp lệ, quote mismatch, contentHash drift.
4. `reading-quiz-v1`: đúng/sai/blank, hint trước submit, dịch/lookup trước quiz, help sau submit, skipped/reported, <3 valid, retry/repeated exposure, changed revision; injected invalid provider shapes và ambiguous question có nút report.
5. `reading-storage-v1`: quota/setItem/write/readback/IDB transaction fail, blocked version upgrade, import graph invalid ở section cuối, immutable ID collision, timestamp ties, word-ID remap, orphan context, deletion tombstone, double import, stale owner.
6. `reading-runtime-v1`: delayed requests10s/timeout/429/cancel, audio pending callback after navigation, hidden tab, session takeover, two simultaneous same-spec tabs, staged material recovery; fake keys từ literal synthetic.

Mỗi fixture có input hash và expected observable output, không chỉ snapshot implementation. Mock provider không được gắn nhãn đã kiểm chứng chất lượng AI thật. Reviewed fixture chứng minh đường chạy với nội dung đó, không phải tất cả câu AI.

## Production browser journeys

- New user/no key → bài mẫu → đọc thầm → mark → reload → đúng trạng thái; không tự gieo lịch sử demo.
- Setup explicit A2/3 → double Enter/click trong khi pending → một job → cancel/change spec → response cũ không mở đè. Two tabs same origin đều chọn cùng spec, chỉ một active request. Lease timeout/retry có epoch fence.
- AI material validate xong nhưng localStorage fail → staged result giữ lại → retry save không thêm provider call; không saved toast trước commit/readback.
- Existing canonical+legacy history → mở story qua query → đúng bookmark và paragraph; audio start/pause/resume/stop/skip → đổi bài/rời tab → silence, không thay completion.
- Guided → first wrong → evidence/hint → retry correct → summary ghi đúng lần đầu/after-help; reload giữ immutable attempt, duplicate submit không nhân event.
- Dịch không audio; chọn từ/cụm rất nhanh rồi đóng → không nhận text cũ; phrase save/review ngày hôm sau bằng fake clock. Word save existing không đổi card schedule.
- Export/import same file hai lần → no duplicate attempts/contexts/time; backup cũ và thiếu learning không xóa local; invalid nested question/span hoặc conflict không viết bất kỳ section nào.
- News reader vẫn có nguồn/ảnh/lookup/dịch/audio/Back như trước; không có fake quiz session hoặc Reading generation call khi mở tin.

## UI/audio matrix

320/390/430/768/1280+; Sunshine/Sakura/Mint sáng + Night/system; keyboard-only và touch, visible focus/accessible names, long Vietnamese+IPA, zoom200%, không overflow/CTA che, mobile keyboard/safe areas. Pami visible/hidden, menu/bubble cạnh lịch sử, OS/manual reduced motion, sound off/on, no autoplay. Audio navigation/background/cancel/repeat/rate/theme/mute và callback đến muộn. Lưu screenshot/state theo family, không claim physical-device từ emulation.

## Cách chạy

Docs-only preparation: `npm run check:docs`, feature ledger/DAG/packet refs review và `git diff --check`; không cần build app. Khi code, dùng đúng scripts repo; targeted `npx tsx --test tests/<tệp thực sự đã tạo>.test.ts` và `npx playwright test tests/e2e/<tệp thực sự đã tạo>.spec.ts` để khoanh vùng trước full suite. Không dán lệnh có placeholder rồi ghi đã chạy.

Build production ở output/port riêng được xác nhận, không reuse app3101/3102 chỉ vì đang mở. Tuân theo development về `NEXT_DIST_DIR`, mode webpack nếu chọn; ghi command thực và build ID. Chỉ dừng process tự mở; không đụng server/session Speaking. Cho E2E output/report đường dẫn riêng nếu chạy cùng workspace. Chạy full `npm run check`/build/local E2E khi tích hợp RDR-09, không lặp full suite sau mọi sửa nhỏ.

Hiệu năng RDR-00 ghi baseline phù hợp route Reading nếu preview/build khớp; RDR-09 so cùng runtime/build-mode/fixture/device-profile, 3 lượt cold median/range, JS transfer/LCP/CLS và lookup/typing/selection không lag. Không giữ regression vô giải thích; nếu không có baseline đúng input thì ghi unavailable và đo current, không bịa phần trăm cải thiện. Không đặt thêm thư viện editor/chart/animation nặng cho các controls đơn giản.

## Evidence format và done

Lưu compact JSON dưới `evidence/RDR-xx.json`; log/screenshots/traces lớn ở ignored `.local/reading-learning-upgrade/<task-id>/`. Ghi taskId, acceptance IDs, result pass/fail/partial/unavailable, command, actual runtime/npm/browser/build/mode/fixture/viewport/provider, sha256 của affected source/callers/contracts/config/tests/lock, artifact paths và limits. Không dump text bài/answer/private notes vào report.

`done` chỉ khi mọi acceptance bắt buộc task đó có pass và dependencies done. `partial` nếu còn bắt buộc chưa chứng minh; ghi thao tác độc lập kế tiếp. Evidence chuẩn bị docs không hoàn tất task ứng dụng. Task X1 có thể deferred/partial độc lập; kết luận RDR-09 phải ghi local implemented vs live/device unverified. Không yêu cầu live key để làm tiếp việc local đã giao.

Một phiên Codex mới phải từ START→progress→ledger→packet xác định được việc tiếp theo mà không cần transcript. Kiểm tra này trong lượt docs là dry-run điều hướng trên disk, không tuyên bố có session độc lập hoặc Antigravity đã chạy.
