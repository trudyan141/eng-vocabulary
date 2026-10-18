# Cách làm feature và sửa bug trong CoachMyEnglish

Mục tiêu: sửa đúng yêu cầu, kiểm tra đủ rủi ro, giữ dữ liệu và công việc đang có; mỗi lần tiếp tục chỉ cần một điểm bắt đầu ngắn. Không cần đọc cả kho tài liệu hoặc toàn bộ lịch sử chat.

Quy trình này đã được người dùng duyệt làm mặc định cho feature/fix bug trong repo. `AGENTS.md` yêu cầu tuân theo; skill `project-maintenance` chứa các bước thực thi ngắn. Việc nhỏ áp dụng bản gọn, không phát sinh bộ hồ sơ hoặc test không cần thiết.

Mọi plan và thay đổi tuân theo [tiêu chí sản phẩm](product-principles.md): app hỗ trợ học miễn phí, đánh giá hữu ích trong khả năng hiện có, Gemini là bước chấm cuối khi cần; không bắt thẩm định chuyên môn hoặc báo cáo độ tin cậy cho người học. Bằng chứng kiểm thử nội bộ trong quy trình bên dưới phục vụ sửa code và giữ dữ liệu, không phải hồ sơ bắt người học đọc để nhận kết quả.

## Luồng thực hiện

```mermaid
flowchart TD
    A[Nhận yêu cầu và tiêu chí đạt] --> B[Kiểm tra repo, nhánh, HEAD, thay đổi đang có]
    B --> C[Chọn đúng task và checkpoint hiện tại]
    C --> D[Đọc hợp đồng liên quan và tìm code bằng rg]
    D --> E{Loại công việc?}
    E -->|Bug| F[Tái hiện bằng fixture, xác định nguyên nhân]
    E -->|Feature| G[Chốt hành vi và trường hợp lỗi]
    F --> H[Thêm test hồi quy cho hành vi có rủi ro]
    G --> I[Sửa ở component hoặc service dùng chung]
    H --> I
    I --> J[Chạy kiểm tra theo vùng ảnh hưởng]
    J --> K{Đạt chưa?}
    K -->|Chưa| F
    K -->|Đạt| L[Xem diff, kiểm tra Git, ghi bằng chứng]
    L --> M[Cập nhật checkpoint ngắn và bàn giao]
```

Nếu trình xem Markdown không hiển thị Mermaid, đọc tương đương: **yêu cầu → xác nhận repo → chọn task → đọc đúng phần → tìm nguyên nhân/thiết kế → sửa → test → xem diff → checkpoint → bàn giao**. Không tự push, deploy, merge hay đổi main.

## Mỗi bước thực tế làm gì?

1. **Hiểu đầu ra.** Ví dụ: cả Roleplay, Opinions, Questions tự đọc câu AI mới bằng giọng Settings; dừng/rời bài phải hủy; mở lại lịch sử không đọc lại toàn bộ tin cũ.
2. **Chụp trạng thái Git.** Xem nhánh/HEAD, danh sách file và diff liên quan. Phân biệt thay đổi có sẵn với thay đổi của task; không reset hoặc ghi đè công việc trước.
3. **Chọn điểm vào.** Feature/bug thường: từ [mục lục](README.md) tới hợp đồng feature và checkpoint của task. Rebuild v3: dùng [START](ai/START.md), `node docs/ai/workflow.mjs next` rồi `context TASK_ID`; chỉ có một ledger rebuild.
4. **Đọc theo đường gọi.** Dùng `rg` tìm handler/hook/service thật sự chạy, đọc caller và phụ thuộc trực tiếp. Chỉ mở tài liệu storage nếu sửa lưu trữ, CSS ownership nếu sửa giao diện. Không đọc mọi tài liệu theo thói quen.
5. **Chứng minh nguyên nhân trước khi sửa bug.** Dùng dữ liệu giả, test lỗi trước rồi mới sửa. Với lỗi đơn giản ít rủi ro, kiểm tra trực tiếp có thể đủ; không tạo test chỉ để lặp lại từng dòng implementation.
6. **UI phải đơn giản và rõ ngay từ thiết kế.** Chốt một hành động chính mỗi màn; settings/tips nằm trong popup/popover (tooltip chỉ cho giải thích ngắn), không làm đổi layout chính; tránh form/toolbar dày đặc. Rà cả màn hình bên trong (reader, trợ giúp, câu hỏi, tổng kết…), không chỉ trang bắt đầu. Trước bàn giao xem bản production ở mobile/desktop/zoom200%, trạng thái dài/lỗi/loading/mở panel; không tràn, cắt, chồng hoặc mất scroll. Chi tiết bắt buộc ở [UI acceptance](design/system.md#feature-ui-acceptance).
7. **Sửa tại nơi sở hữu hành vi.** Ba chế độ dùng chung chat thì sửa luồng chung. Không copy ba phiên bản hoặc thêm CSS đè lên CSS cũ.
8. **Kiểm tra đúng rủi ro.** Chạy test hẹp trước để phản hồi nhanh; khi đạt, chạy kiểm tra tích hợp cần thiết. Lỗi test phải được phân biệt là lỗi app, fixture cũ, hay môi trường.
9. **Bàn giao có bằng chứng.** Ghi lệnh/kết quả, hash đầu vào, build/runtime/fixture, phần chưa kiểm tra. Chỉ nói đã pass khi thực sự có kết quả. Không gọi test mock là đã kiểm chứng giọng thật trên điện thoại.

## Chọn test thế nào để không tốn công vô ích?

Bảng này là hướng dẫn nhanh; [VALIDATION](ai/VALIDATION.md) là nơi quy định chi tiết, tránh sao chép cả ma trận vào mỗi task.

| Thay đổi | Kiểm tra phù hợp |
|---|---|
| Chỉ docs/rule/ignore | `check:docs`, đường dẫn docs, `git check-ignore`, xác nhận source không bị ẩn; không build app chỉ vì sửa chữ |
| Logic hoặc API | Test unit/integration vùng ảnh hưởng, typecheck/lint; fixture lỗi/abort nếu liên quan |
| Luồng chat/âm thanh | Test trình duyệt trên build production: cả chế độ bị ảnh hưởng, mở đầu/phản hồi, dừng/lặp lại, reload, mic, rời trang, tab ẩn, phản hồi muộn |
| UI/CSS | `check:css` và kiểm tra responsive/theme/focus/keyboard/trạng thái lỗi; sửa đúng owner |
| Storage/backup | Đọc data contract, test migration/transaction/reload/merge/thất bại; không dùng dữ liệu học thật |
| Một luồng feature lớn | Check tích hợp và build, E2E production của hành trình; phần provider/device thật ghi riêng |

Quy tắc mặc định cho các lần làm sau:

- Bắt đầu bằng test đúng hành vi bị sửa và caller liên quan. Bug nhỏ không tự động chạy toàn bộ unit, E2E, build hay performance audit.
- Chỉ mở rộng khi đụng luồng dùng chung/dữ liệu/migration/backup, test lỗi cho thấy ảnh hưởng rộng hơn, còn nghi vấn, hoặc đang nghiệm thu tích hợp/release có yêu cầu bắt buộc. Nêu lý do cụ thể trước khi mở rộng; không lấy số lượng test làm mục tiêu.
- Khi đã pass, tái dùng bằng chứng nếu code/caller/config/fixture/runtime liên quan chưa đổi. Chỉ chạy lại phần bị ảnh hưởng; không chạy lại tất cả sau mỗi chỉnh sửa.
- Lưu log dài ở `.local/`, đọc exit code/số pass-fail/tóm tắt trước. Chỉ mở đúng đoạn lỗi cần điều tra; không đổ hoặc đọc lại toàn bộ log pass.
- Chỉ sửa docs/rules thì kiểm tra docs/link và diff; không build/test app nếu không đổi hành vi chạy. Không bớt kiểm tra bắt buộc ở ranh giới có rủi ro để tiết kiệm token.

Test chạy bằng máy chủ yếu tốn thời gian máy; token chủ yếu tốn ở việc viết test, điều phối công cụ và đọc kết quả. Chọn đúng phạm vi và đọc log gọn giúp giảm cả token lẫn thời gian chờ. Hash giúp biết bằng chứng cũ còn dùng được không. Chi tiết ở [VALIDATION](ai/VALIDATION.md#scope-and-token-budget).

## Nhiều file để làm gì, đọc file nào?

| File/nhóm | Vai trò | Khi nào đọc/cập nhật |
|---|---|---|
| `AGENTS.md` | Các quy tắc ngắn, luôn áp dụng | Điểm vào mỗi phiên; chỉ thêm rule bền vững |
| `docs/README.md` | Mục lục chọn tài liệu | Tra đúng dòng liên quan |
| `docs/features/*.md` | Hợp đồng hành vi đã triển khai | Chỉ feature đang sửa; cập nhật khi hành vi đổi |
| `docs/work/<task>/progress.md` | Checkpoint hiện tại: đã làm, lỗi, bước tiếp | Đọc khi bắt đầu/tiếp tục; thay nội dung cũ bằng tóm tắt hiện tại |
| `task_plan.md`, `findings.md` | Phạm vi task lớn và kết luận điều tra | Chỉ task nhiều bước; bug nhỏ dùng một note |
| Evidence trong thư mục task | Lệnh, kết quả, hash, giới hạn | Đọc khi cần tái dùng hoặc đánh giá test |
| `.local/<task>/` | Log dài, ảnh, trace, file tạm | Chỉ mở đoạn cần chẩn đoán; không đưa vào Git |
| `docs/archive/` và ghi chú lịch sử | Tham khảo cũ | Không nạp mặc định khi resume |
| `.agents/skills/*/SKILL.md` | Cách xử lý một loại công việc | Chỉ skill áp dụng cho task, đọc một lần trong phiên |

Có nhiều file trên đĩa không đồng nghĩa tất cả đều vào context. Tốn token chủ yếu do mở file quá rộng, log quá dài và đọc lại cùng nội dung. Checkpoint dài kiểu nhật ký nối tiếp cũng làm mỗi lần resume ngày càng đắt.

## Quy tắc tối ưu đang áp dụng

- **Một checkpoint hiện tại, một nguồn sự thật cho mỗi vấn đề.** Không tạo thêm ledger cạnh ledger task đang dùng. Task mới chỉ có checkpoint riêng khi thực sự có phạm vi riêng; liên kết thay vì chép hợp đồng feature vào nhiều nơi.
- **Checkpoint gọn:** mục tiêu, nhánh/HEAD, thay đổi có sẵn cần giữ, quyết định/nguyên nhân, file liên quan, bằng chứng còn hợp lệ, lỗi còn mở, lệnh tiếp theo. Không chép toàn bộ chat, không nối thêm mọi lần chạy vào đầu vào resume.
- **Tìm trước, đọc sau:** `rg --files`, `rg -n` rồi xem đúng đoạn. Chỉ đọc cả file khi cần hiểu đầy đủ luồng. Gộp các truy vấn độc lập, lưu log dài ra `.local/` và xem phần lỗi/kết luận.
- **Giữ vùng sửa nhỏ.** Không tranh thủ refactor, đổi dependency hoặc sửa task khác nếu không cần để giải quyết yêu cầu.
- **Skill vừa đủ.** Hiện có project-maintenance, systematic-debugging, verification-before-completion và skill React/UI liên quan. Không cài thêm chỉ vì repo nhiều sao. Chỉ nghiên cứu/cài khi có thiếu hụt rõ ràng; kiểm tra nguồn, quyền, quy tắc xung đột, và ghi nguồn trong `docs/agents.md`/skill-sources khi thực sự thay đổi skill.
- **Không tự chia agent.** Repo yêu cầu có ủy quyền hiện tại của người dùng. Không dùng thêm agent để giải quyết một việc nhỏ và làm tăng context.
- **Trước hết phiên/compaction:** ghi checkpoint và evidence trước. Khi tiếp tục: kiểm tra trạng thái thực tế với checkpoint, không chạy lại từ đầu và không tin bằng chứng nếu hash đã khác.

Mẫu checkpoint ngắn:

```text
Mục tiêu: ...
Nhánh/HEAD và thay đổi cần giữ: ...
Đã xác định/sửa: ...
File liên quan: ...
Kiểm tra: lệnh + kết quả; evidence chứa hash/runtime/build/fixture
Còn thiếu hoặc lỗi: ...
Bước tiếp theo: một thao tác cụ thể
```

## Vì sao Git từng hiện hơn 4.000 file?

Ảnh người dùng gửi hiển thị số **file đang chờ xử lý trong working tree**, không phải số commit phải push. Kiểm tra ngày 16/10/2026 tìm thấy 4.434 file trong bốn output build `.next-speaking-*`. Cấu hình cho phép `NEXT_DIST_DIR`, nhưng ignore cũ chỉ liệt kê `.next` và `.next-v3`; các tên output mới bị lọt.

Đã thống nhất trong `.gitignore` và `AGENTS.md`:

| Giữ trong Git | Bỏ qua trong Git |
|---|---|
| Source, tests/fixture tái sử dụng, docs/contract, cấu hình, package-lock, asset app cần chạy | `.next/`, mọi `.next-*/`, `node_modules/`, `.local/`, coverage, báo cáo Playwright/test, `__pycache__/`, bytecode Python, `.env*` |

Build riêng dùng tên `.next-<task>`. Log/ảnh/trace/file thử dùng `.local/<task>/`. Không ignore cả `docs/`, `tests/`, `.agents/` hoặc file source chỉ để con số nhỏ đi. File generated đã tracked cần bỏ khỏi index đúng đường dẫn (giữ file trên máy); thêm ignore đơn thuần không có tác dụng với file đã tracked. Ba bytecode Python cũ được xử lý theo cách đó; script nguồn vẫn được theo dõi.

Kiểm tra trước bàn giao: `git status --short`, `git check-ignore <đường-dẫn-generated>` và xem diff đúng file. Số còn lại là công việc thật đang dang dở; không tự commit/push, xóa hay giấu chúng. Tài liệu này mô tả luồng tối ưu mới; các checkpoint lịch sử dài chưa được tự động viết lại hoặc xóa hàng loạt.
