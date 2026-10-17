# Kết luận kỹ thuật

Các hợp đồng hiện hành Reading sidecar/UTF16, Dictation first-check và Speaking schema2 được giữ; phần cần thêm là owner-scoped storage, durable queue, missing practice evidence và UI/account/cloud transport. Không dùng prototype như persistence hoặc AI evidence.

Các lỗi đã tìm và sửa khi kiểm chứng: outbox quota phải abort toàn canonical transaction; generated Reading material/history phải commit cùng lease; projection rollback phải phục hồi committed cache; import backup repeated với word remap phải preflight sau mapper; Speaking backup cũ không được gỡ tombstone; feedback unavailable không được hiển thị Perfect; editor đã mở phải kiểm tra version sau remote pull; local staged Dictation không được rò qua account khác. Phản hồi ack/pull không hợp lệ phải giữ queue/cursor, không partial apply.

Source preferences dùng whole-list CAS có conflict branches để chống resurrection; không tự union URL list khi người dùng vừa reset. Các từ mới có normalized deterministic IDs; legacy/import IDs không bị đổi hàng loạt. Conflict giữ evidence trong backup recovery để người dùng có đường khôi phục.

Live Google/hosted Supabase chỉ có thể kiểm chứng sau khi chủ project thiết lập env/provider/SQL; không tạo cloud project/deploy hoặc truy cập dữ liệu học thật. Các bài kiểm tra dùng isolated synthetic fixtures. Offline queue dùng được khi app đã mở; cold offline navigation/physical PWA vẫn theo service worker hiện hành và cần test thực tế riêng.

Writing lưu cả dấu đã thấy correction, giữ sau sửa câu/reload. Bài chấm lỗi provider là unavailable; một câu sửa theo gợi ý không trở thành evidence “độc lập” chỉ vì lần chấm sau đúng. Grammar/target-token check không chứng minh hiểu nghĩa hay trình độ tiếng Anh tổng thể.

Schema follow-up: index definitions introduced during v4 development need an additive v5 bump for existing databases. Check/create indexes on existing stores, not only on newly created stores. Reproduced partial-v4 NotFoundErrors and verified in-place preservation. Dev3001 generated-cache failures were separate from this schema bug; final webpack/isolated-cache native-browser run passed.

UI/UX & Merge Flow follow-up (17/10/2026):
1. Dev origin matching: Trong môi trường phát triển cục bộ, người dùng có thể mở ứng dụng bằng `localhost`, `127.0.0.1` hoặc `0.0.0.0`. Cần so khớp host tương đương để tránh lỗi 403 Origin mismatch khi gọi API sync hoặc callback.
2. Clean OAuth callback URL: Tham số `code` và `state` của OAuth provider cần được làm sạch bằng `window.history.replaceState` ngay sau khi nạp session để tránh lộ thông tin và giữ URL sạch sẽ.
3. Tách biệt Staging và Sync: Thao tác gộp dữ liệu khách (Guest adoption) chỉ nên chuẩn bị và nạp entities vào hàng đợi local `cloudOutbox` (`adoptGuest()`) kèm giao diện đối chiếu so sánh trực quan (Compare). Việc gửi mutations lên máy chủ lưu vào cơ sở dữ liệu phải do người dùng chủ động bấm "Đồng bộ ngay".
4. Tối ưu hóa thị giác (Declutter): Việc hiển thị cùng lúc nhiều khối thẻ số liệu và banner thông báo lớn trên màn hình Cài đặt gây cảm giác chật chội và rối mắt. Gom các chi tiết này vào một Modal riêng biệt (`[Dữ liệu tài khoản]`) giúp màn hình chính giữ được sự thoáng đãng, tuân thủ nguyên tắc thiết kế tối giản của ứng dụng.

