# Checkpoint hiện hành · News follow-up17/10/2026

Đợt khảo sát/docs-only bên dưới đã kết thúc trước yêu cầu code. Triển khai tiếp theo nằm ở [cloud implementation](../learning-cloud-sync/progress.md); cấu hình manual hiện hành tại [ENV-SETUP](../learning-cloud-sync/ENV-SETUP.md).
Mục tiêu: rà thay đổi mới `/reading/today-news` và cập nhật đúng plan/docs cloud; chỉ tài liệu, không code tính năng hoặc cấu hình cloud. Hoàn tất cập nhật [plan3.3](plan.md#33-news-sau-nâng-cấp-nguồn-pagination-và-ảnh--rà-lại1710), inventory News, bảng cloud sources, manual test4.9 và acceptance News; [Reading contract](../../features/reading.md) giải thích rõ persistence hiện tại/target.

Branch `codex/update-cloud-sync-plan`, HEAD `4ce538d1f34dda6824469d647416ba9f57f3410f`. Giữ nguyên mọi dirty cloud-plan trước đó và News page/API/extractor/image/CSS/tests/docs của task news-sources-pagination. Không sửa source/package/DB/main, không delegation/push/deploy.

Kết luận: popup sources + Load more12cards/nguồn, bound300listing links, server cache5phút, browser list cache cũ bỏ qua; profile-image cleanup không rewrite raw caches. News vẫn ArticleReader, chỉ có source preferences và hai active-article cache keys, chưa sidecar/history/bookmark/cloud. Source URL identity/delete-reset tombstones/backup phải bổ sung; offsets/cache local-only; source delete không xóa bài học. Clean-image/parser version phải ổn định trước hash/spans; material/detail response guard và proposed article deep link cần cho resume thật. Không xây lại UI/pagination/ảnh đã có. Google manual setup mục4 vẫn đúng, chỉ thêm kịch bản News test sau implementation.

Evidence: [inputs](audit-inputs.json) latestFollowup18inputs; base full audit giữ snapshot cũ và ghi changed inputs, không gọi toàn bộ fingerprint cũ còn hợp lệ. [validation](evidence.json): Node24.19.0/npm10.9.2; check:docs pass206docs/23tasks/29routes/6workflow tests, diff whitespace/task links/scoped source hashes pass. Không app build/unit/E2E/CSS rerun vì không sửa app/UI. Race/cache findings là source-derived, chưa runtime-reproduce; không nhận prior News browser/live evidence làm cloud acceptance.

Bước tiếp: người dùng xem plan3.3 và manual4; khi yêu cầu implementation thì recheck baseline/schema/source changes, bắt đầu P0/scoped IDB migration. Chưa có code login/sync, SQL/env hoặc live/device/PWA acceptance.
