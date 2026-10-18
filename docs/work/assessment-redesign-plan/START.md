# Codex bắt đầu ở đây · Làm lại Kiểm tra trình độ

**Lệnh hiện tại ngày 18/10/2026: người dùng đã giao CODE TRỌN GÓI local, sau đó bàn giao để test một lần.** Đã được sửa source/tests/ngân hàng/audio trong phạm vi plan; triển khai theo ledger này, không cần xin duyệt lại từng quyết định đã ghi trong gói.

## Bắt đầu / tiếp tục

1. Đọc `AGENTS.md`, [tiêu chí sản phẩm](../../product-principles.md), [checkpoint](progress.md), rồi [tasks.json](tasks.json). Xác nhận repo/branch/HEAD và dirty diff; giữ công việc đang có. Không checkout/reset về HEAD được ghi trong snapshot.
2. Nếu yêu cầu vẫn là docs-only, dừng ở tài liệu. Khi có lệnh code: cập nhật `authorization` trong ledger theo đúng phạm vi được giao; chọn task `in_progress` hoặc task `pending` đầu tiên đủ dependencies. Một task đang làm, không tự giao agent khác.
3. Đọc đúng mục có ID của task trong [tasks.md](tasks.md), chỉ mở contracts trong `reads`, source trong `sourcePaths` và callers trực tiếp. `plannedPaths` là đường dẫn dự kiến, chưa tồn tại. Không nạp lại toàn bộ research hay các task cũ.
4. Làm trọn task, chạy kiểm tra vùng ảnh hưởng theo [validation.md](validation.md). Không dừng ở mock UI hoặc chỉ soạn đủ số câu. Chỉ bật ngân hàng mới cho bài mới sau khi đủ cả 12 bộ và đường chạy đã qua kiểm tra.
5. Trước khi ngắt: ghi kết quả kiểm tra gọn, cập nhật status/evidence/remaining trong ledger và **thay** checkpoint hiện tại. Khi tiếp tục, xác nhận input còn khớp rồi làm đúng bước còn thiếu.

## Đọc tài liệu nào?

| Cần biết | Nguồn sở hữu |
|---|---|
| Quy mô, lý do và chủ đề | [task_plan.md](task_plan.md); không cần đọc nghiên cứu lại khi triển khai |
| Đề, audio, nhiệm vụ Nói, mã định danh | [content-contract.md](content-contract.md) |
| Lưu bài, phiên bản, backup/cloud, tương thích cũ | [data-contract.md](data-contract.md) |
| Nghe/Nói, Gemini, chấm mức, kết quả, UI | [flow-contract.md](flow-contract.md) |
| Thứ tự công việc, file và điều kiện xong | [tasks.md](tasks.md), [tasks.json](tasks.json) |
| Fixture, lệnh và nghiệm thu | [validation.md](validation.md) |
| Đầu vào lúc đóng gói, không phải kết quả chạy app | [preparation-snapshot.json](preparation-snapshot.json) |

## Ranh giới

- 12 bộ, mỗi bộ 24 câu Nghe +6 nhiệm vụ Nói/12 lượt trả lời; cả hai phần A1→C2. Chọn nguyên bộ một lần, không chọn lại câu hoặc phần Nói theo đáp án/mức cũ.
- App hỗ trợ học miễn phí. Cách chấm sẵn có dùng được thì dùng; Gemini là bước cuối khi cần, có thể chấm Nói từ audio trực tiếp. Kết quả gọn; không yêu cầu chuyên gia, hiệu chuẩn, trích dẫn/timestamp/confidence hoặc bài xác minh.
- Giữ URL, `vocabulary-app`, lịch sử, flashcards, lộ trình và phiên cũ; không reset/chấm lại dữ liệu cũ. Lỗi request/lưu thì giữ bài và cho thử lại, không bịa điểm.
- Không push/deploy/merge/đổi main; không model/dịch vụ trả phí mới, không tự đổi model Settings. Không đọc/export/log key hoặc nội dung người học thật.
- Đây là ledger riêng của feature assessment. Không sửa ledger rebuild v3, không chạy `docs/ai/workflow.mjs next/context` để chọn các ID `ASR-*`; không tự viết router/tool mới chỉ để đọc ledger này.

[Feature contract](../../features/assessment.md) mô tả fixed runtime hiện tại; kiểm tra checkpoint/evidence để biết kết quả nghiệm thu. Preparation snapshot và evidence.json cũ chỉ là bằng chứng soạn plan.

## Phạm vi lệnh triển khai

> Triển khai local feature Kiểm tra trình độ theo `docs/work/assessment-redesign-plan/START.md`, đọc checkpoint và ledger, làm lần lượt ASR-01…ASR-07. Giữ dirty work và dữ liệu cũ; 12 bộ cố định A1→C2, mỗi bộ24câu Nghe +6nhiệm vụ Nói, Gemini chấm khi cần, kết quả gọn. Hoàn thiện đủ ngân hàng, flow, lưu/backup/cloud và kiểm tra theo gói; không chỉ dựng UI hay một đề mẫu rồi dừng. Không push/deploy/merge/reset hoặc tự giao agent khác.

Phạm vi này đã được người dùng giao; không tự mở rộng sang rebuild hoặc feature khác.
