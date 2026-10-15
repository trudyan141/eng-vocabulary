# Checkpoint triển khai Speaking

Ngày 16/10/2026. **DOCS_READY_AWAITING_START — chỉ tài liệu, chưa claim task hoặc code.**

Repo eng-vocabulary; branch quan sát fix/roleplay-client-crash; HEAD c8877fde01f7bfe32e03445a18bacb55d34b3d4f. Checkout có sẵn sửa Reading, Dictionary, Translation và Roleplay từ các việc khác. Giữ nguyên; quan sát lại khi tiếp tục vì có công việc đồng thời. Không lấy trạng thái cũ làm lệnh checkout/reset.

Scope: nâng cấp Roleplay + Opinions + Your questions theo plan bản2. Phần hỏi đáp/tiến độ/rubric riêng từng chế độ; audio/tốc độ/lịch sử dùng chung. Ước lượng18–28 ngày công là dự kiến, không phải deadline.

Ledger duy nhất: tasks.json trong thư mục này. Hiện task lõi SPK-00…SPK-11 đều pending; SPK-X1 (cuộc gọi) deferred. Không task nào done/in_progress và không có owner. Kế hoạch không tự cấp quyền thực hiện.

**Thao tác tiếp:** khi người dùng bảo triển khai, đọc START→tasks.json→tasks/SPK-00.md, xác nhận dirty diff và tạo baseline/decision record. Chưa được yêu cầu thì dừng ở trạng thái đã chuẩn bị docs. Không bắt đầu SPK-01 hay tự chọn provider.

Điểm chưa quyết định: provider ASR/chấm phát âm, ngân sách mới, ghi/lưu audio, bằng chứng physical-device. Theo decisions.md; không chặn phần local/fixture độc lập khi có lệnh triển khai, cũng không giả kết quả thật bằng mock.

Kiểm tra chuẩn bị docs và giới hạn được ghi trong preparation-evidence.json sau khi hoàn tất. Đây là kiểm tra packet tài liệu, không phải acceptance của sản phẩm. Các test115/lần generateScenario thành công trước đó thuộc sửa crash với input cũ, không chứng minh gói nâng cấp này đã xong.

Chuẩn bị hoàn tất: packet consistency PASS (12 task lõi,1 optional deferred,39 acceptance IDs; DAG/paths/links/status/authorization đúng), npm run check:docs PASS gồm6workflow tests, git diff --check PASS. Không task nào được claim; không test/build/provider/device acceptance của feature được tuyên bố. Các artifact và fingerprint docs xem preparation-evidence.json.
