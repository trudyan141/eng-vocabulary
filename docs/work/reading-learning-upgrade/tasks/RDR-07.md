# RDR-07 — Lưu ngữ cảnh từ/cụm và ôn nhẹ

Phụ thuộc RDR-06. Đọc learning L7, data D5/D6/D7, UI U3 và Word Study/Words callers.

## Kết quả

Context selection, save word với sentence/source và phrase vào Reading Review; next-day review trong app. Word/card/context atomic cho word mới; existing word/card bảo toàn. Không xây dictionary/flashcard engine mới.

## Acceptance

- **AC07-1:** Một word mới có dictionary entry + card factory hiện có + context commit chung; thất bại bất kỳ phần nào không false saved. Existing word thêm context không reset card/meaning; duplicate click/reload không tạo word/context mới.
- **AC07-2:** Phrase nhiều từ có nghĩa ngữ cảnh được người dùng chấp nhận/nhập; source span chính xác; không fake dictionary/IPA hoặc thêm Words card. Context nhiều bài còn đủ và dedup đúng.
- **AC07-3:** Review ngày địa phương kế tiếp, reveal/mark reviewed/skip/manual review và timezone change không nhân nhắc; không external notification, không đổi Words schedule.
- **AC07-4:** Backup roundtrip/remap word IDs/merge contexts/reviews/delete-story giữ saved Words/cards; orphan word link có recover UI; corpus legacy vẫn mở/tra được.

Checks DATA/PROGRESS/UI; transaction failure, phrase normalization, timezone/calendar unit và context/review E2E. Evidence `evidence/RDR-07.json`.
