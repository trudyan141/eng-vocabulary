# RDR-04 — Trợ giúp đọc độc lập audio

Phụ thuộc RDR-03. Đọc UI U2, learning L3/L5/L7, API A3/A4, data span/help events và existing translation/lookup contracts.

## Kết quả

Chọn câu/đoạn, gợi ý → tách cấu trúc → dịch; quick gloss giữ lối mở Word Study đầy đủ. Dịch không cần bật nghe; mẹo tĩnh theo ngữ cảnh. Session ghi helpUsed để quiz phân biệt hỗ trợ. Phrase selection UI có thể dùng trước save phrase ở RDR-07.

## Acceptance

- **AC04-1:** Đọc thầm mở dịch/trợ giúp được; selection canonical range đúng; no-key/provider error có phương án đọc tiếp/dịch hiện có hoặc nhập nghĩa thủ công, không nội dung giả.
- **AC04-2:** Chọn nhanh nhiều đoạn/từ, đóng/unmount/change story/cancel không nhận stale result; success cache bounded, lỗi retry được, hỗ trợ shared subscriber không abort lẫn nhau.
- **AC04-3:** Bàn phím/touch/selection fallback/focus return hoạt động; audio không tự phát do mở hỗ trợ; help events save đúng và news translation/dictionary attribution/IPA không hồi quy.

Checks PROVIDER/UI/AUDIO/PROGRESS + translation-response/reading-translation và E2E fast selection/dictionary recovery. Evidence `evidence/RDR-04.json`.
