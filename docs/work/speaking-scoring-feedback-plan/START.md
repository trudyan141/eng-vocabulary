# Codex bắt đầu ở đây · Chấm điểm và góp ý Speaking

**Lệnh hiện tại20/10/2026: triển khai local theo ledger.** Người dùng bổ sung: mọi bài đi tới bước đánh giá cuối thực bằng Gemini khi cần; lỗi phải giữ bài/bản thu và có **Đánh giá lại**, không dead-end “không đánh giá được”. Không bịa điểm nếu dịch vụ lỗi hoặc đầu vào chưa có lời nói; recovery luôn cho đánh giá lại/thu lại.

Khi người dùng giao triển khai local, thực hiện trọn phạm vi đã giao; không xin duyệt lại từng bước/đổi nhỏ đã được bộ docs này quyết định. Không tự tạo chat, giao agent khác hoặc gửi prompt đi nơi khác.

## Bắt đầu / tiếp tục

1. Đọc root `AGENTS.md`, [tiêu chí sản phẩm](../../product-principles.md), [checkpoint](progress.md), rồi metadata và task cần làm trong [tasks.json](tasks.json). Xác nhận cwd/branch/HEAD/diff; giữ toàn bộ thay đổi đang có, kể cả docs chưa commit. Không reset/checkout về HEAD trong snapshot.
2. Nếu người dùng vẫn yêu cầu docs-only, chỉ sửa tài liệu. Khi có lệnh code, cập nhật `authorization` đúng lệnh đó; chọn task `in_progress`, hoặc task `pending` đầu tiên đủ dependencies theo thứ tự ledger. Chỉ một task có owner đang triển khai.
3. Mở đúng task card ở [tasks.md](tasks.md) và những contract trong `reads`. Dùng `rg` truy vết source/caller hiện tại; `plannedPaths` là file dự kiến, chưa có. Nếu code đã đổi so với snapshot, kiểm tra vùng đổi, không tin findings cũ như hiện trạng mới.
4. Hoàn thành một lát cắt có thể chạy, lưu và mở lại; chạy các check vùng ảnh hưởng của task. Sửa data/backup/cloud phải có test tương ứng ngay trong chặng, không để đến cuối.
5. Ghi evidence có hash/runtime/fixture/command/result/limit; cập nhật task và **thay** checkpoint ngắn trước ngắt hoặc chuyển chặng. Thiếu provider/device chỉ ghi đúng giới hạn, tiếp tục phần local độc lập đã được giao.

Ledger này chỉ quản lý feature Speaking scoring. Không sửa ledger rebuild v3 và không dùng `docs/ai/workflow.mjs next/context` để chọn các ID `SPK-S*`. Không viết thêm runner/tool chỉ để đọc ledger JSON.

## Đọc đúng phần

| Cần biết | Nguồn sở hữu |
|---|---|
| Mục tiêu, những bài/màn cần sửa, lý do | [plan.md](plan.md) |
| Phát hiện code ban đầu,14 vấn đề | [findings.md](findings.md) |
| Công việc, dependencies, read set, trạng thái | [tasks.json](tasks.json), [task cards](tasks.md) |
| Tiêu chí, trọng số, CEFR/IELTS, tổng bài | [rubric-contract.md](rubric-contract.md) |
| Envelope kết quả, lưu/khôi phục, audio sidecar, compatibility | [data-contract.md](data-contract.md) |
| Request/response, audio bounds, prompts, cancel/retry | [api-contract.md](api-contract.md) |
| Hành vi màn kết quả, copy, CSS owner, accessibility | [ui-contract.md](ui-contract.md) |
| Ca test, lệnh chạy, acceptance IDs và evidence | [validation.md](validation.md) |
| Prompt mẫu để người dùng giao việc ở chat khác | [handoff-prompt.md](handoff-prompt.md) |

## Phạm vi và điểm chốt

- Ba bài Skills: Sprint4–3–2, Chủ động dùng từ, Diễn đạt theo cách khác; ba mode hội thoại: Roleplay, Opinions, Your questions; kiểm tra trình độ fixed mới; Shadowing/Echo/retell; IPA. Giữ đường đọc legacy.
- Điểm0–100, CEFR khi loại bài phù hợp, góp ý từng tiêu chí có cách sửa/luyện tiếp. Không lấy target làm achieved, không đổi tuyến tính0–100→CEFR/IELTS, không suy phát âm/fluency từ chữ.
- Dùng Gemini key/model Settings và provider helper hiện có. Không dịch vụ/model/runtime trả phí mới, không tự chuyển model, không thẩm định chuyên gia hay báo cáo confidence bắt người học đọc.
- Giữ hội thoại tự nhiên, chấm cuối buổi; Skills Check chấm từng câu. Giữ source/content guards Shadowing và các kiểm soát thu âm hiện có. Không dùng task này để sửa hệ AEC, thay nhận dạng, thay mic hoặc thay ngân hàng đề.
- Mọi kết quả mới có cấu trúc chung; legacy vẫn được đọc theo version cũ. Giữ `vocabulary-app`, URLs, lịch sử, flashcards và cơ chế áp dụng lộ trình. Không reset/bulk regrade.
- Chỉ làm local. Không push/deploy/merge/đổi main, không dùng dữ liệu/key/bản thu học viên thật để làm fixture/log.

## Thứ tự bàn giao

Ledger giữ ID tương ứng12 bước của plan, nhưng đưa component chung **S5 trước S3** để Skills tích hợp được ngay: **S1 → S2 → S5 → S3 → S4 → S6 → S7 → S8 → S9 → S10 → S11 → S12**.

- P0: S1/S2/S5/S3/S4 — màn trong ảnh và ba bài Skills hoạt động, có lưu/restore và test phù hợp.
- P1: S6/S7/S8 — audio chat đúng lượt, ba mode hội thoại và fixed assessment; kiểm tra dữ liệu ngay từng task.
- P2: S9/S10 — tiêu chí phù hợp Shadowing/retell/IPA, không làm mất guards.
- Hoàn thiện: S11/S12 — tích hợp tiến bộ/backup/cloud/legacy, local acceptance, ghi rõ live/device đã hoặc chưa kiểm chứng.

`done` trong ledger nghĩa là deliverable và **required local checks** đã đạt, không đồng nghĩa đã triển khai production hoặc chấm giọng chuẩn trên mọi thiết bị. Live/device có trạng thái riêng trong evidence.

## Khi tài liệu khác nhau

Lệnh mới nhất của người dùng và root rules có ưu tiên cao nhất. `plan.md` sở hữu phạm vi/ý định; các `*-contract.md` trong gói này chốt chi tiết triển khai còn minh họa trong plan. Runtime hiện tại vẫn do `docs/features/*.md` và code mô tả, chưa bị docs đề xuất này thay thế. Cần chỉnh quyết định kỹ thuật nhỏ để tương thích code mới thì ghi lý do vào checkpoint/contract, không mở rộng feature.

Hiện trạng chức năng và điểm khác so với đặc tả ban đầu nằm trong [implementation](implementation.md). Evidence chuẩn bị docs cũ không thay cho kết quả chạy sau code.
