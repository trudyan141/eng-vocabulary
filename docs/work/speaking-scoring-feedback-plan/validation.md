# Kiểm thử và điều kiện nghiệm thu

Đây là checklist nghiệm thu. Kết quả chạy thực và giới hạn hiện tại nằm trong [implementation](implementation.md), [checkpoint](progress.md) và [evidence](evidence.json); checklist tự nó không phải bằng chứng pass. Evidence soạn docs ban đầu chỉ là static audit. Tuân theo [risk-selected validation](../../ai/VALIDATION.md), dùng Node24/npm, logs `.local/speaking-scoring-feedback-plan/`, build `.next-speaking-scoring` được ignore.

## Acceptance IDs dùng trong ledger

| ID | Điều kiện phải chứng minh |
|---|---|
| SCORE | Preset/weights đúng; tổng code tính, round cuối;0/100/null/partial và source không bị đổi nghĩa; scripted cap giữ được. |
| LEVEL | Target≠achieved; CEFR không từ bảng%; dialogue level chỉ summary; IPA/scripted không CEFR; IELTS descriptor/half-band và null khi thiếu. |
| API | Versioned branch và legacy, bounded body/audio, correct IDs/model/hash, malformed output bị reject trước save, không leak content. |
| LIFECYCLE | Final snapshot, abort/deadline/late result, duplicate-click single-flight, max2chat jobs, staged save retry0provider calls. |
| SKILLS | Cả3productive types: score/feedback/constraint/sprint rounds, audio-ASR trống, hint/skip/Next/save/reload/summary không0correct giả. |
| CHAT | Ba mode giữ đúng current utterance, natural reply/end/Continue, audio đúng từng attempt, text/audio summary riêng và final-only. |
| PLACEMENT | Sáu task/main+followup/skip/cancel/retry; result2tách language nhưng manifest1giữ; old/new reload, Listening/Apply roadmap không hồi quy. |
| SHADOW | Scripted/retell đúng preset, source/content/coverage guard và Điểm tham khảo; no history regrade loop; live identity không suy từ mock. |
| IPA | Audio3/legacy, only pronunciation, `/100`, correct thresholds, latest-take/save-only/sound average; insufficient không ghi score giả. |
| DATA | Nested validators/roundtrip, scope/revision/tombstone, sidecar crash/quota, backup/cloud no raw chat audio/key; legacy vẫn đọc được. |
| UI | Shared renderer và từng family đúng labels/CTA; responsive/theme/zoom/keyboard/expanded/error/loading; screenshot+geometry+focus. |
| PROGRESS | Source/preset/rubric/target compatibility, completion≠accuracy, assisted/contextWords/badges đúng, không auto đổi profile từ practice. |
| HANDOFF | Evidence còn khớp input, source docs đúng, no code/runtime/live claim từ docs/mock; current checkpoint/ledger và giới hạn rõ. |

## Bộ fixture synthetic tối thiểu

Không lưu nguyên văn ảnh người dùng hoặc dùng bản thu học viên thật. Có thể dùng synthetic text/audio tự tạo và fixtures hiện có được kiểm tra đúng mục đích.

| Fixture/case | Mục đích và expected behavior |
|---|---|
| Productive6scores60/65/72/62/76/85 | Overall68; mỗi criterion mở được advice/practice. |
| Same missing pronunciation | Overall null, giữ các điểm khác; không rescale thành80. |
| Coherent short answer | Có score/feedback hợp lệ, không cứng nhắc đòi minimum words; level nullable. |
| Edited transcript vs weaker original audio | Audio score không nâng bằng câu đã sửa; text score tách rõ. |
| Audio speech with ASR empty | Audio grading vẫn chạy ở Skills/placement; chat không bịa transcript gửi reply, giữ recovery path. |
| Usable but off-topic | Task thấp, pronunciation hợp lệ không bị xóa; không retry như noise. |
| Silence/noise/overlap | Insufficient, score null; không overwrite prior good result hoặc mark mastery. |
| Two chat takes with different bytes | Provider từng operation nhận đúng bytes/IDs; reload pending lấy đúng sidecar, không dùng Blob cuối cho cả hai. |
| Text+audio mixed chat | Hai summary scope riêng; không average nội dung text vào Speaking tổng. |
| Target A1 with excellent sample | Target và estimated tách riêng; không assert80→C1 bằng công thức. Test stub level riêng. |
| Sprint with three frozen rounds | Per-round scores/time riêng, comparison đúng cùng rubric; skipped/missing không tính0. |
| Target word merely listed / forbidden substring | Không cho contextWords sai; whole-token matching không báo nhầm. |
| Scripted matching/unrelated/Vietnamese/echo/uncertain | Giữ expected guard hiện tại, cap đúng; insufficient vs actual0được phân biệt. |
| Retell semantic paraphrase | Không exact-match penalty; source guards vẫn chạy. |
| IPA scores49/50/80/81 + old audio2/text | Đỏ/cam/cam/xanh, `/100`, không biến score cũ thành result3. |
| Fixed v1 manifest + v2 result | Draft/result/backup valid, grammar/vocabulary riêng; legacy language không tự chia. |
| Request success then storage throw | Result visible/staged, retry chỉ commit, call count không tăng. |
| Retake/edit/Continue/delete/scope switch before late response | Không stale commit/resurrection; cleanup đúng owner, không mất result/draft mới. |
| Sidecar1/5/25MiB boundaries | Đúng byte cap, crash points được recovery; pending take không evict. |
| Invalid JSON/duplicate criteria/wrong IDs/NaN/out-of-range/wrong source |422/no save, không clamp/fake fallback; no body/key logs. |
| Legacy/new conflicting cloud values | Conflict/recovery giữ hai bản, không timestamp-overwrite mù; membership summary không khớp thì không current. |

API/mock fixture chỉ chứng minh app nối đúng dữ liệu và xử lý kết quả. Nó không kiểm tra Gemini có nghe đúng, người học có phát âm đúng, hoặc source heuristic phân biệt được giọng thật.

## Lệnh và phạm vi chạy

Trước khi chạy xác nhận Node24 từ `.nvmrc` hoặc runtime đã cấu hình. Không đổi package/lock/toolchain để chỉ lấy version. `npm test` hiện glob toàn tests; muốn test hẹp dùng `npx --no-install tsx --test` với file cụ thể.

| Vùng sửa | Lệnh/nhóm test bắt đầu |
|---|---|
| S1 new pure logic | Sau khi tạo file: `npx --no-install tsx --test tests/speaking-assessment.test.ts` |
| S2 transport/API | New `speaking-assessment-api.test.ts` + existing `learning-provider.test.ts`, `speaking-coach-api.test.ts` theo route bị sửa |
| Skills | `npx --no-install tsx --test tests/learning-grade.test.ts tests/learning-schema.test.ts tests/learning-storage.test.ts tests/learning-backup.test.ts tests/learning-progress.test.ts` và ca mới Skills audio |
| Chat | Existing `speaking-learning.test.ts`, `speaking-progress.test.ts`, `speaking-audio-assessment.test.ts`, `speaking-history.test.ts`, `speaking-coach-api.test.ts`; new `speaking-audio-storage.test.ts` |
| Placement | `npx --no-install tsx --test tests/assessment-fixed-api.test.ts tests/assessment-fixed.test.ts tests/learning-backup.test.ts` |
| Shadowing | Existing `shadowing-provider.test.ts`, `shadowing-content-guard.test.ts`, `shadowing-source-guard.test.ts`, `shadowing-storage.test.ts`, `cloud-shadow-recordings.test.ts`; audio controller regression nếu boundary thay |
| IPA | `npx --no-install tsx --test tests/ipa-audio-feedback.test.ts tests/ipa-progress.test.ts tests/ipa-auto-stop.test.ts` |
| Cross feature DATA/PROGRESS | `learning-schema.test.ts`, `learning-backup.test.ts`, `cloud-sync.test.ts`, `cloud-progress.test.ts`, relevant backup/history tests theo caller diff |
| Typed code | `npm run typecheck`, scoped `npx --no-install eslint` với file thay đổi |
| UI/CSS | `npm run check:css`, production build và E2E theo family; không lấy static CSS check làm UI acceptance |
| Docs/handoff | `npm run check:docs`, `git diff --check`, final status/ignore/input fingerprints |

Tên test **new** là file cần viết lúc triển khai, chưa có trong lượt docs. Không chạy lệnh new test rồi báo missing file như bug app. Các nhóm là điểm bắt đầu; widen khi shared/data risk, failure hoặc required integration. S11 dùng lại evidence đã khớp; không lặp cả suite vô điều kiện.

Build production với `NEXT_DIST_DIR=.next-speaking-scoring npm run build`; nếu tooling sinh include trong tsconfig, kiểm tra và chỉ bỏ generated additions của chính build, giữ thay đổi hợp lệ khác. Khởi động port còn trống và ghi process/build ID của mình. Test E2E dùng `E2E_BASE_URL=http://127.0.0.1:PORT` để tránh runner tự reuse preview cũ.

Browser tests hiện có làm điểm mở rộng: `tests/e2e/learning.spec.ts`, `speaking-audio-finish.spec.ts`, `speaking-compact-history.spec.ts`, `assessment-fixed.spec.ts`, `shadowing-auto-grade.spec.ts`, `shadowing-capture-mode.spec.ts`, `ipa-audio-feedback.spec.ts`, `backup.spec.ts`, `cloud-learning.spec.ts`. Có thể thêm `tests/e2e/speaking-scoring.spec.ts` cho hành trình mới. Historical tests đang assert worksheet/per-turn/draft behavior đã bị supersede phải đối chiếu contracts trước, không sửa app ngược để làm fixture cũ pass.

## Kiểm tra UI production theo family

Families: Skills feedback+completion; chat recap+history cả3mode; placement task+final; Shadow/scripted+retell; IPA modal+word/sound. 320/390/430/768/1280+, zoom200%,4themes; error/loading/disabled/partial/long/expanded. Dùng state assertions/computed geometry/hit test để phát hiện overflow/clipping/covered action, inspect ảnh final mobile+desktop mỗi family. Keyboard/focus/details/Popup/reduced motion và safe area phải giữ.

Audio lifecycle: start/stop/finalize, repeated take, cancel/hidden/route leave, late ASR/provider, release tracks/URLs, không tự đọc lại history. Các trường hợp giữ capture engine hiện có có thể reuse tests matching hash, nhưng changed orchestration phải test lại.

## Live Gemini và thiết bị

Sau khi local integration đạt, hướng dẫn người kiểm thử tự thu bài mới: một câu rõ, câu mắc lỗi, câu ngắn, bài lệch đề, silence và trường hợp transcript sửa; dùng selected key/model hiện có. Kiểm tra feedback dựa đúng take, sửa lỗi hữu ích và không chấm tiếng mẫu. Không đọc/export learner recordings thật để gắn vào evidence, không lưu key/content/response body.

Live/device statuses: `not_run`, `pass`, `fail`, `partial` kèm điều kiện thực. Chrome viewport emulation không phải iPhone/Safari/Android/PWA. Không bắt chuyên gia hiệu chuẩn hoặc learner evidence report; điều này không bỏ kiểm thử schema/lưu/trộn bản thu. Nếu external unavailable, ghi giới hạn và làm phần local độc lập đã giao, không bịa pass.

## Evidence và checkpoint

Mỗi task có compact evidence JSON trong thư mục task; gợi ý `evidence/SPK-S03.json` **tạo lúc triển khai**. Ghi task ID, command+exit/count, hashes source/callers/config/fixtures, runtime, build ID, provider mock/live, viewports, artifacts và limits. Không transcript/key/raw audio trong JSON/log. `.local/` chứa logs/screenshots/traces ignored.

Ledger task chỉ `done` khi các acceptance IDs trong task đã có required-local evidence; link trực tiếp file evidence thật. S12 ghi riêng các external chưa chạy và lỗi còn mở. Kết thúc cập nhật source contracts đúng thay đổi đã làm và checkpoint ngắn có next operation. Không dùng [evidence docs](evidence.json) làm bằng chứng feature đã hoạt động.
