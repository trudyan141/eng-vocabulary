# RDR-00 — Baseline, screen designs và ranh giới triển khai

Phụ thuộc: không. Đọc START, scope, UI/audio, data D1, source map và validation; xem các sourcePaths trong ledger. Chỉ bắt đầu task ứng dụng khi có lệnh triển khai.

## Kết quả

- Xác nhận dirty baseline, code/version/schema hiện tại; đọc diff file chung Speaking trước sửa. Không đổi branch để khớp snapshot.
- Chốt ba màn hình Setup/Workspace/Summary bằng bản xem trước hoặc wireframes chi tiết có empty/loading/error, dùng synthetic data ghi demo. Giữ theme/Pami; ghi quyết định ngắn, không thêm bước approval không có trong lệnh giao việc.
- Chốt module/parser/anchors, fixtures version và vị trí mới; baseline hiện tại có kết quả/giới hạn, không coi test cũ là chứng minh feature mới. Xác nhận actual DB version trước migration RDR-01.

## Acceptance

- **AC00-1:** Evidence có branch/HEAD/dirty files, Node24/npm, affected source/lock hashes; baseline checks và failure được ghi đúng, không xóa công việc sẵn có.
- **AC00-2:** Ba màn hình có thứ tự chức năng rõ, mobile/desktop và trạng thái lỗi/không key; design phù hợp UI contract, data demo không được claim persistence.
- **AC00-3:** Ledger/source map/decisions cập nhật theo code thật; fixtures xác định, task kế tiếp RDR-01 và không còn quyết định dữ liệu ngầm cản triển khai.

Kiểm tra: DOCS, baseline typecheck/target Reading tests cần thiết và ghi lỗi trước tồn tại. Không bắt full release suite ở bước này. Artifacts quyết định/design nằm task folder, hình/log lớn dưới `.local/`. Evidence `evidence/RDR-00.json` chỉ sau chạy.
