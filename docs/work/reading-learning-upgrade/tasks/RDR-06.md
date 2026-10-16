# RDR-06 — Ôn điền từ và summary hoàn chỉnh

Phụ thuộc RDR-05. Đọc learning L5/L6, UI U3/states, data session persistence và validation.

## Kết quả

Cloze optional sau đọc, seeded 3–8 eligible words, đúng/sai bằng chữ, retry; Summary tách đọc/quiz/cloze/assistance. Leisure không bị ép quiz, tùy chọn tóm tắt và tự đánh giá lưu được. Bản nháp cloze phải resume ổn định (thêm session field có schema/backup nếu cần, cùng lần).

## Acceptance

- **AC06-1:** Seed/word mapping/normalization xác định qua reload, không hide speaker/heading/image, không nhiều blank làm phá văn bản; thiếu vocabulary vẫn có empty state hoặc chọn eligible words được kiểm, không vòng random vô hạn.
- **AC06-2:** Check/retry/result có chữ, keyboard/focus/mobile hoạt động; đổi bài/rời route dừng audio; cloze không sửa quiz score/first attempt/adaptation hoặc read mark.
- **AC06-3:** Summary leisure/guided/incomplete/reported/assisted/save-failed đúng, tự đánh giá/tóm tắt lưu sau commit; CTA đọc lại/ôn/chọn tiếp dẫn đúng. Không fake score khi không quiz.

Checks UI/AUDIO/PROGRESS/DATA, deterministic cloze unit + summary production E2E. Evidence `evidence/RDR-06.json`.
