# Reading upgrade checkpoint

Ngày 16/10/2026, Asia/Ho_Chi_Minh. Task family: `reading-learning-upgrade`.

Hiện tại: bộ docs triển khai đã hoàn tất và kiểm tra. Quyền trong lượt này: docs-only. Chưa claim/chạy task ứng dụng; RDR-00 là task đầu tiên khi được giao implement.

Điểm vào: [START](START.md) → [ledger](tasks.json) → [RDR-00](tasks/RDR-00.md). Status/dependencies/evidence ứng dụng chỉ nằm ledger. Bản kế hoạch người dùng đọc ở [plan gốc](../reading-learning-upgrade-plan/task_plan.md); prompt giao việc ở [HANDOFF](HANDOFF.md).

Quyết định: giữ Chibi/Pami, hai study modes, explicit spec, completion độc lập TTS/quiz; additive learning data trong DB hiện có và giữ story/history legacy; quiz có evidence/first-attempt/help flags; phrase ôn riêng Reading, Words schedule không đổi. Cả ba đợt chia RDR-00..09, live/device ở X1 riêng.

Baseline: `feat/speaking-learning-upgrade` @ `6900499c497f5a53ad85138feacafe1a4e6c3dce`, shared/Speaking dirty có sẵn. Không checkout/reset về baseline. [Findings](findings.md) chỉ ra các điểm giao thoa; preparation evidence không hoàn tất task app.

Failure/limits: chưa chạy app/build/provider/device hoặc migration; không bịa acceptance từ docs. Source map và tên module mới là target chưa tồn tại.

Verification: Node24.14.1/npm11.11.0; `npm run check:docs` đạt (links/skill metadata, rebuild workflow check và 6/6 workflow tests). Reading packet structural check đạt: 11 tasks, 40 acceptance IDs, DAG acyclic, observed sourcePaths tồn tại, chỉ RDR-00 đủ phụ thuộc để bắt đầu. `git diff --check` đạt. Đây là navigation dry-run trên disk, không một Codex session khác hay application test.

Evidence: `preparation-evidence.json`; logs/checker dưới ignored `.local/reading-learning-upgrade/docs/`. Không có application evidence trong ledger. Trạng thái ứng dụng trong tasks.json vẫn pending/deferred.

Thao tác tiếp: khi người dùng giao implement, xác nhận Git diff hiện tại, ghi authorization, claim RDR-00 và thực hiện packet. Có thể copy prompt HANDOFF cho cả ba đợt hoặc giới hạn đợt1; không cần kể lại transcript.
