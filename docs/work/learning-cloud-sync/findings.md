# Kết luận kỹ thuật

Các hợp đồng hiện hành Reading sidecar/UTF16, Dictation first-check và Speaking schema2 được giữ; phần cần thêm là owner-scoped storage, durable queue, missing practice evidence và UI/account/cloud transport. Không dùng prototype như persistence hoặc AI evidence.

Các lỗi đã tìm và sửa khi kiểm chứng: outbox quota phải abort toàn canonical transaction; generated Reading material/history phải commit cùng lease; projection rollback phải phục hồi committed cache; import backup repeated với word remap phải preflight sau mapper; Speaking backup cũ không được gỡ tombstone; feedback unavailable không được hiển thị Perfect; editor đã mở phải kiểm tra version sau remote pull; local staged Dictation không được rò qua account khác. Phản hồi ack/pull không hợp lệ phải giữ queue/cursor, không partial apply.

Source preferences dùng whole-list CAS có conflict branches để chống resurrection; không tự union URL list khi người dùng vừa reset. Các từ mới có normalized deterministic IDs; legacy/import IDs không bị đổi hàng loạt. Conflict giữ evidence trong backup recovery để người dùng có đường khôi phục.

Live Google/hosted Supabase chỉ có thể kiểm chứng sau khi chủ project thiết lập env/provider/SQL; không tạo cloud project/deploy hoặc truy cập dữ liệu học thật. Các bài kiểm tra dùng isolated synthetic fixtures. Offline queue dùng được khi app đã mở; cold offline navigation/physical PWA vẫn theo service worker hiện hành và cần test thực tế riêng.

Writing lưu cả dấu đã thấy correction, giữ sau sửa câu/reload. Bài chấm lỗi provider là unavailable; một câu sửa theo gợi ý không trở thành evidence “độc lập” chỉ vì lần chấm sau đúng. Grammar/target-token check không chứng minh hiểu nghĩa hay trình độ tiếng Anh tổng thể.

Schema follow-up: index definitions introduced during v4 development need an additive v5 bump for existing databases. Check/create indexes on existing stores, not only on newly created stores. Reproduced partial-v4 NotFoundErrors and verified in-place preservation. Dev3001 generated-cache failures were separate from this schema bug; final webpack/isolated-cache native-browser run passed.
