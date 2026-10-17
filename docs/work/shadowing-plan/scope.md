# Phạm vi và ranh giới

## Đầu ra bắt buộc

- Một mục **Shadowing · Nói theo mẫu**, giữ type `shadow_master` trong chín loại bài. Tạo theo chủ đề/mức học, sample nguyên bản A1–C2, lưu và mở lại bài riêng.
- Workspace: nghe hiểu → echo → nói bám khi mẫu còn chạy → thu/nghe so sánh → tổng kết. Có hiện/ẩn chữ, focus luyện, tự đánh dấu câu khó và không bắt transcript để lưu bản thu.
- Lộ trình: assessment/profile → policy shadowing → block 15 phút hiện có → mở đúng bài/ngày → lưu → đề xuất điều chỉnh phần chưa học. Không để phần này sau MVP.
- History/progress/backup/sync hoàn chỉnh trong phạm vi capability đã đo. UI và dữ liệu không phụ thuộc việc có key chấm phát âm.
- Toàn bộ các mở rộng trong [extensions.md](extensions.md) có task và nghiệm thu riêng; không bỏ quên hoặc coi chúng đã có từ mock.

## Phân chặng

| Chặng | Task | Kết quả |
|---|---|---|
| Nền tảng | SHD-00…SHD-03 | Rebaseline, hợp đồng thực thi, generation, controller audio |
| MVP tích hợp | SHD-04…SHD-08 | Persistence, workspace, test→roadmap, history/progress và production acceptance |
| Hoàn thiện plan | SHD-09…SHD-11 | Ôn/retell, media thật/A–B/timing, audio assessment tùy chọn |
| Nghiệm thu cuối | SHD-12 | Bằng chứng và bàn giao toàn phạm vi, giới hạn live rõ |

Task card là acceptance, không phải yêu cầu viết lại mọi file được liệt kê. Chọn thay đổi đủ nhỏ ở owner. Không thêm database/app/runner persistence thứ hai hoặc fork Roleplay thành bản sao.

## Những hành vi phải giữ

`/practice`, `/speaking`, `/skills/training?type=shadow_master&level=…` và deep link có roadmap/revision/day/exercise vẫn hoạt động. `/speaking/shadowing` là route mới dự kiến, dùng cùng resolver/learning core; không để route mới và route cũ tạo hai attempt cho cùng phiên. Back trả đúng nguồn thực tế, không chỉ suy từ type.

Giữ 56 ngày × 4 block, tổng60phút dự kiến/ngày; shadow/sprint luân phiên trong block15phút; ngày28/56 là assessment thay block, không thêm thời lượng. Không sửa spec/nội dung/bản thu đã mở khi người học đổi mức, model, retest hoặc áp dụng revision mới.

Progress phân biệt thời gian thực, traversal, skip, người học tự xác nhận và measured correctness. Không tạo điểm phát âm, CEFR, streak hay câu đúng từ việc phát audio/số từ/thời gian mở trang. Giữ shared runner refinements hiện có: sentence shuffle, Dictation parity/keyboard/tips, cleanup, owner storage.

## Quyết định đã chốt / cần kiểm chứng

Đã chốt: nâng `shadow_master`; một workflow dùng cả standalone/roadmap; core dùng TTS Settings, sample fallback có nhãn; acoustic null khi chưa phân tích; additive schema; không tự upload bản thu. Echo là bước chuẩn bị, không gắn nhãn nó thành shadowing.

Cần P0/SHD-00,03 kiểm chứng: playback+capture trên thiết bị/provider mục tiêu, seek/timing capability, giới hạn dung lượng codec. Chưa có bằng chứng thì chỉ bật capability thực, báo phần chưa hỗ trợ. Không dừng toàn bộ implementation chỉ vì chưa có thiết bị/service ngoài để nghiệm thu; tiếp tục các lát cắt local độc lập và giữ check ngoài ở pending.

Gói docs chưa chọn dịch vụ trả phí mới hoặc cấp quyền gọi provider thật. Core implementation dùng provider sẵn có theo Settings và hạ tầng repo; mọi mới phát sinh về dịch vụ/chi phí/retention ngoài hợp đồng được ghi cụ thể trước khi dùng. Không tự đặt một approval gate cho các sửa local đã được user giao.
