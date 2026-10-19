# Cloud learning · bàn giao local 17/10/2026

Follow-up19/10/2026: [Shadowing local Blob retention + removal-conflict guard](../shadowing-score-audit/progress.md), with new synthetic pull/conflict/recovery regressions. Earlier baseline evidence below does not cover this change.
**Code local P0–P5 đã hoàn tất.** Nhánh `codex/learning-cloud-sync`, HEAD `4ce538d1f34dda6824469d647416ba9f57f3410f`; main giữ cùng HEAD, không push/merge/deploy. Thay đổi News/planning có trước được giữ; snapshot `.local/learning-cloud-sync/pre-existing.patch` và `pre-existing-status.txt`. Không delegation, không truy cập secret hoặc dữ liệu người học thật.

[Phạm vi/quyết định](task_plan.md) · [kết luận](findings.md) · [bằng chứng và hashes](evidence.json) · **[ENV-SETUP.md tiếng Việt](ENV-SETUP.md)**.

## Thiết lập cloud thật · bước4–5

User xác nhận env ở `.env`, không phải `.env.local`. Hai public Supabase vars hiện có, URL/key format hợp lệ; chỉ sửa `NEXT_PUBLIC_APP_URL` về `http://localhost:3001`, giữ các giá trị khác. Đã restart3001 bằng webpack/cache riêng với env thật; session API200 `configured:true`, anonymous. Không in/lưu key hoặc nội dung env vào evidence.

User đã chạy SQL manual; kiểm tra lại RPC trả401/42501 permission denied với anonymous (không còn404/PGRST202), xác nhận RPC hiện resolve và chặn khách. App session200 configured:true. GoTrue settings vẫn `external.google:false` ở đúng project từ `.env`; cần Enable+Save Google tại project đó trước thử login. Chưa có proof login Google/authenticated multi-device sync thật. Local browser use vẫn disabled; không in keys/learner content. [Readiness hiện tại](live-setup-evidence.json).

## Sửa lỗi localhost:3001 · schema v5

App có thể đã tạo v4 trong lúc development trước khi index contract đầy đủ; mở lại cùng version4 không chạy `upgrade`, nên `reloadProjection`/sync counts gọi index không tồn tại. Đã tái hiện2NotFoundError trước sửa, nâng DB5 và tạo index thiếu trên cả store đang tồn tại. Không rewrite entities/outbox/conflicts/cursor/migration marker hoặc legacy records.43data regressions và6native-browser cases (partial/healthy v4, mobile/desktop, reload) qua trên chính `http://localhost:3001`. [Bằng chứng hiện hành](index-repair-evidence.json).

Dev3001 cũ còn lỗi ChunkLoadError/file generated validator malformed. Đã giữ bản generated hỏng trong `.local`, chỉ loại file generated lỗi và khởi động lại đúng3001 với webpack + `.next-local-3001`; không chạm server khác/dữ liệu browser. Test đầu có lỗi probe gọi objectStore sau transaction complete; đã sửa fixture, final6/6 qua.3001 được giữ chạy để user refresh. Khi tự restart dùng `NEXT_DIST_DIR=.next-local-3001 npm run dev -- --webpack --hostname 0.0.0.0 --port 3001`. Giữ đúng originlocalhost để thấy dữ liệu cũ; đóng tab app cũ nếu upgrade bị chặn, không xóa IndexedDB. Typecheck/lint/docs/diff và hashes của bản sửa nằm trong evidence riêng; SQL/env không thay đổi.

Đã triển khai Google/Supabase SSR/API/RLS; DB5 scoped với migration recoverable, outbox atomic/offline retry/CAS/cursor/tombstones, guest adoption, conflict preview/choice/recovery và account deletion. Reading/News/Nghe/Speaking3mode/Skills/từ vựng/flashcards/Viết/IPA có persistence và evidence phù hợp. Progress7/30/all + Học tiếp/cột mốc, union thời gian, không biến manual marks/rating/unavailable/correction-assisted thành mastery. News source preferences dùng whole-list CAS để giữ ý định reset/xóa; pagination/profile cleanup mới giữ nguyên. Legacy IDs/lịch ôn/Reading spans giữ nguyên; từ mới có normalized stable IDs.

Bằng chứng baseline trước sửa lỗi3001 (schema v4, không tái sử dụng như build v5): `npm run check` qua docs/workflow/CSS/typecheck/lint và274unit (2SQL cases skip có chủ đích); progress-only clock-skew delta qua7focused tests thay6case cũ. SQL trên PostgreSQL15 cô lập qua2cases RLS/owner/CAS/replay/tombstones/account deletion/100+5pagination. Final production webpack build `.next-cloud-sync` qua,289build input hashes khớp. Browser final58cases:52pass,0fail,6intentional skips (backupdesktop và5viewportcases đã chạy trong desktop project). Phủ all9Skillsrunners, all3Speakingdrafts, Reading/Dictation reload, cross-browser material/first-answer/draft, open-editor conflict/choice, writing assistance, backup, News pagination/images/errors,4themes/320–1280px/200%layout equivalent. Reading quiz/context/review bổ sung4cases trên build cuối được ghi trong evidence. Đã xem ảnh mobile progress/conflict; chuỗi dài không tràn.

Lỗi đã sửa trong quá trình verify: outbox abort/rollback; generated Reading atomic lease; backup word remap; account-scoped staging; editor remote-version fence; conflict long-text overflow; correction assistance/future-clock milestones. Các lần fail fixture (guest chưa migrate, reload race, locator đụng Next announcer) đã sửa và final rerun qua. Build/typecheck song song từng lỗi generated types; final build/typecheck chạy tuần tự qua. Logs/traces/screenshots ở `.local/learning-cloud-sync/`, không coi các lần fail cũ là acceptance.

**Việc còn lại của chủ project:** làm các bước console/SQL/3env trong ENV-SETUP, restart/rebuild với env thật, test Google/hosted Supabase/hai thiết bị HTTPS thật. Không có live OAuth, microphone, physical PWA/provider proof từ mock. Build kiểm thử dùng public env synthetic, không dùng để login thật. Ghi âm/API keys/job runtime giữ local; máy mới có thể cần cấu hình lại.

Server3138 và PostgreSQL55439 do task mở được dừng sau kiểm tra; server khác không bị chạm; riêng3001 đã restart theo yêu cầu sửa lỗi hiện tại. Code chưa commit, sẵn để chủ repo test manual. Nếu có lỗi manual, tiếp tục task này từ bước tái hiện với fixture phù hợp; không chạy lại rebuild ledger lịch sử hoặc reset dữ liệu.

## Nâng cấp UI/UX, OAuth Flow & Staged Guest Merge (17/10/2026)

1. **Hỗ trợ Host linh hoạt cho OAuth Local Dev**:
   - `auth-server.ts`, `auth/callback/route.ts`, `api/cloud/sync/route.ts` và `AccountSettings.tsx` hỗ trợ nhận diện tương đương giữa các dev origins (`localhost`, `127.0.0.1`, `0.0.0.0`) cùng port, không từ chối origin request khi mở qua IP thay vì localhost.
2. **Nút Đăng nhập & Google Avatar trên Header Navigation**:
   - `Navigation.tsx`: Thay thế biểu tượng mascot tĩnh bằng nút "Đăng nhập" (khi ở chế độ khách) hoặc Google avatar kèm menu dropdown tài khoản (khi đã đăng nhập).
   - Bấm đăng nhập trên header trực tiếp mở Google OAuth popup/redirect (`redirectTo: ${location.origin}/auth/callback`) mà không chuyển hướng vòng qua trang `/settings`.
3. **Làm sạch URL sau OAuth Callback**:
   - `CloudProvider.tsx`: Thêm logic tự động làm sạch `?code=...` và `state=...` bằng `window.history.replaceState` sau khi xử lý đăng nhập, giữ URL sạch sẽ mà không reload trang.
4. **Màn hình Loading Pami Chibi Anime**:
   - `CloudProvider.tsx` + `globals.css`: Khi mở ứng dụng và hydrate dữ liệu cloud, hiển thị màn hình loading Pami với avatar anime, hiệu ứng phát sáng nhẹ, ngôi sao lấp lánh và 3 dấu chấm chuyển động mềm mại (`pami-loading-screen`).
5. **So sánh chi tiết (Compare Preview) khi Gộp dữ liệu khách**:
   - `sync.ts`: Thêm `getGuestAdoptionPreview()` và `getScopeStats()` để tính toán chính xác số từ vựng, thẻ flashcard, bài học của cả 2 phía khách và tài khoản.
   - Modal "Gộp dữ liệu khách" hiển thị bảng so sánh 2 cột: **Máy khách (Trên máy)** vs **Tài khoản (Cloud)** kèm dự kiến kết quả sau khi gộp (`+X từ mới`, `Y từ trùng đã có`, `+Z thẻ ôn tập`, `0 xung đột`).
6. **Quy trình Staged Merge (Gộp chỉ chuẩn bị → Bấm Đồng bộ mới gửi API)**:
   - Thao tác trong Modal ("Xác nhận gộp") chỉ chạy `adoptGuest()` để nạp vào hàng đợi `cloudOutbox` trên máy. Không gọi `cloud.sync()` và không reload trang.
   - Người dùng quay về màn hình chính, nút **"Đồng bộ ngay (X)"** chuyển sang trạng thái Primary nổi bật. Khi người dùng bấm **"Đồng bộ ngay"**, ứng dụng mới gửi mutations lên `/api/cloud/sync` để ghi vào cơ sở dữ liệu Supabase.
7. **Tối ưu hóa UI/UX Cài đặt (Declutter)**:
   - Thu gọn 3 thẻ thống kê kích thước lớn và banner khách vào một nút bấm **`[Dữ liệu tài khoản (X từ)]`** mở Modal chi tiết, giữ cho thẻ "Tài khoản & đồng bộ" trên trang Cài đặt gọn gàng, thoáng đãng và không bị chật chội.
8. **Kiểm tra & Hồi quy**:
   - Thêm unit test `guest adoption preview compares guest words, account words, overlaps and staged entities accurately` vào `tests/cloud-sync.test.ts` (8/8 tests pass).
   - Chạy `npm run check` qua toàn bộ: `check:docs`, `check:css` (1311 rules), `typecheck` (0 errors), 281 tests (279 pass, 0 fail, 2 skipped) và `lint`.

