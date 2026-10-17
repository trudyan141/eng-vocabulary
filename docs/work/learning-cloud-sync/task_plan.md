# Google login / cloud learning · triển khai local

Theo [plan đã duyệt](../learning-progress-cloud-plan/plan.md), người dùng cho phép triển khai toàn bộ và tự chọn phương án kỹ thuật. Nhánh `codex/learning-cloud-sync`, không push/deploy/merge/main. Giữ các thay đổi News/docs có sẵn; baseline và dirty patch tại `.local/learning-cloud-sync/`.

## Phạm vi nghiệm thu

| Giai đoạn | Đã làm trong code | Bằng chứng cần chốt |
|---|---|---|
| P0–P1 | DB5 additive, scoped canonical IDB, legacy guest migration có marker/transaction, giữ originals; outbox atomic, scoped localStorage projection, backup/recovery | Migration/abort/quota/backup/owner tests |
| P2 | News URL+contentHash/material/bookmark/read mark/cloze; writing drafts/answers; flashcard reviews/current card/weights; IPA attempts; focus/idle/wait timers | Reload và persistence từng family; giữ source pagination/profile cleanup |
| P3 | Google OAuth PKCE/SSR, callback/proxy, authenticated API, SQL RLS/RPC/CAS/replay/cursor/tombstones; guest adoption; offline queue; explicit conflict/account deletion | SQL isolated + API/unit + hai browser synthetic; live OAuth chờ env/console |
| P4 | `/skills/progress`: 7/30 ngày/all-time, timeline/Học tiếp và cột mốc có evidence/ruleVersion; không trộn thang điểm | Union intervals/replay/period/midnight; UI mobile/desktop/themes/zoom equivalent |
| P5 | Production build, browser journeys, fault injection, contracts, tiếng Việt manual/env | [Checkpoint/evidence](progress.md), [hướng dẫn manual](ENV-SETUP.md) |

## Quyết định đã chốt

- **Supabase + local-first**:3 env public, Google secret chỉ ở Supabase provider. SQL dùng4bảng envelope có owner/kind/key/revision +3RPC; giữ schema Reading/Speaking/Dictation/Skills trong từng entity. Không triển khai các bảng feature phác thảo cũ song song.
- Canonical v5 nằm ở `cloudEntities`; facade `getDB()` phân vùng toàn bộ repositories. Bản physical DB1–3 vẫn recoverable. Job staging/audioCache copy vào guest nhưng không sync. Dictation staging theo scope; không hiện staging A ở B.
- Local commit và queue cùng transaction. Legacy projection phải `await flushLearningStorage()` trước báo Saved. Generated Reading material/history/lease commit cùng fence. Writing/News cloze dùng loaded-version fence: remote pull khi editor còn mở không được lần gõ tiếp theo ghi đè âm thầm; lưu hai nhánh và báo Xung đột.
- Push coalesce snapshot theo entity, mutation UUID ổn định khi retry, CAS revision; pull paginate100, validate cả batch trước cursor. Owner transaction lock bảo đảm cursor không bỏ commit đến muộn. Session/owner kiểm tra trước gửi; scope đổi thì freeze/unmount/reload.
- Chỉ tự union Reading/Speaking khi identity/evidence/draft tương thích; mâu thuẫn giữ nhánh. First-check/rubric không chọn điểm cao hơn. UI có preview hai nhánh, chọn bản đang học, giữ cả hai trong recovery local/backup.
- News source list là **một preference entity có revision/CAS**, không phải mỗi source một SQL row. Xóa/reset là snapshot version mới; máy offline không tự ghi đè revision cũ, phải giải quyết conflict. Tránh tự union làm nguồn đã xóa xuất hiện lại. Feed cursor/cache không sync; xóa nguồn không xóa bài đã học.
- Từ mới tra/lưu từ Dictionary và Reading dùng ID ổn định theo normalized lemma; hai thiết bị offline gặp cùng từ sẽ xung đột cùng entity thay vì tạo hai từ mới. ID legacy/import vẫn giữ; guest/backup dedupe remap context/word references và giữ lịch ôn account hiện có.
- Progress: union thời gian thực đã commit, tách ratings/manual read marks/trợ giúp/unavailable. Streak/tổng từ là all-time; phút/reviews/timeline theo khoảng ngày. Cột mốc derive từ source IDs + ruleVersion, không tạo thành tích lịch sử từ snapshot thiếu evidence. Existing Skills assessment/adaptation giữ nguyên.
- Audio blobs/provider keys/token không upload. Recovery local không tự upload. Mỗi thiết bị có thể cần nhập key/chọn giọng lại. Không bật cloud recording hoặc chấm phát âm âm học cho chat.

## Sửa lỗi schema local v4 → v5

Database v4 tạo trong lúc development có thể thiếu cloud indexes. Nâng lên v5 để upgrade callback chạy lại và bổ sung indexes ngay cả khi stores đã tồn tại. Giữ nguyên canonical data, queue, conflict, cursor, marker và bản legacy; không xóa DB hoặc nhập backup để né lỗi. Regression phải phủ partial/healthy v4 và reload trên chính server3001 bằng profile giả lập.

## Cần chủ project làm manual

Theo [ENV-SETUP](ENV-SETUP.md): tạo project DEV, Google consent/client/provider, dán migration SQL vào đúng project, điền3env, restart/rebuild rồi test Google thật và hai thiết bị HTTPS. Không cần giao secret cho Codex. Mock/build/PostgreSQL isolated không chứng minh hosted Supabase/OAuth/microphone/PWA vật lý đã chạy.
