# Prompt giao việc cho Codex

Đây là **mẫu prompt**, chưa được gửi sang chat khác và không tự cấp quyền code trong lượt đang soạn docs. Người dùng có thể copy khi muốn bắt đầu triển khai.

> Hãy triển khai local trọn gói nâng cấp chấm điểm/góp ý Speaking theo `docs/work/speaking-scoring-feedback-plan/START.md`. Đọc checkpoint và ledger, rồi chỉ mở card/contracts của task hiện tại. Giữ mọi dirty work, dữ liệu và lịch sử đang có; không reset/checkout về snapshot.
>
> Làm lần lượt theo ledger: SPK-S01, SPK-S02, SPK-S05, SPK-S03, SPK-S04, SPK-S06, SPK-S07, SPK-S08, SPK-S09, SPK-S10, SPK-S11, SPK-S12. Mục tiêu: màn Skills trong ảnh và các bài Speaking liên quan có điểm0–100, CEFR khi phù hợp, điểm từng tiêu chí cùng lỗi/cách sửa/bài luyện tiếp. Audio thật mới được chấm phát âm/fluency; text có Điểm nội dung riêng. Không đổi tuyến tính điểm thành CEFR/IELTS.
>
> Dùng selected Gemini key/model và helper sẵn có. Giữ hội thoại chấm cuối buổi, đúng audio từng attempt, source/content guards Shadowing, IPA chỉ luyện âm; fixed result rubric mới không đổi manifest cũ. Kết quả lưu/restore/backup/cloud tương thích, không fake saved/score hoặc tự chấm lại lịch sử.
>
> Tự hoàn thiện implementation và kiểm tra local cần thiết trong phạm vi này, không dừng ở mock UI hoặc typecheck. Cập nhật ledger/checkpoint/evidence ở mỗi chặng, test dữ liệu ngay chặng liên quan. Khi thiếu live provider/physical device, ghi giới hạn đúng và tiếp tục phần local độc lập; không gọi mock là nghiệm thu giọng thật. Bàn giao kết quả cùng phần còn phải thử.
>
> Không push/deploy/merge/đổi main/reset hoặc tự giao agent khác. Không đọc/log/export key, nội dung hoặc bản thu học viên thật để làm fixture. Không sửa feature ngoài phạm vi hoặc thay engine nhận dạng/AEC/model trả phí.

Nếu chỉ muốn triển khai P0, thay câu đầu bằng “Chỉ triển khai P0: SPK-S01/S02/S05/S03/S04 và required data/UI checks tương ứng; các task khác giữ pending”. Không đánh dấu cả feature xong khi mới làm một chặng.
