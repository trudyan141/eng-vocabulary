# RDR-02 — Setup và tạo bài nhất quán

Phụ thuộc RDR-01. Đọc scope, UI U1, learning L1/L2, API A1/A4/A5, data D3/D4 và validation.

## Kết quả

Setup rõ level/duration/topic/format/studyMode; prompt tùy chọn; deterministic spec; generated story metadata/word count; generation coordinator/cancel/dedup/staging/save recovery. Hai bài mẫu nguyên gốc A2/B1 và planned quiz local được đưa vào module curated, không tự ghi lịch sử trước chọn.

## Acceptance

- **AC02-1:** UI gửi explicit spec; API không random/AI-infer lại level/duration; request legacy default ổn định; invalid fields/bounds/content/word count bị reject trước save. Metadata requested/estimated honest.
- **AC02-2:** Double click/Enter, two-tab cùng spec, cancel/change/new intent, timeout/429 và late response không duplicate/ghi đè. Request model chính xác như Settings, không key vào record/log/URL.
- **AC02-3:** Staging trước core/history; lỗi save/reload có recovery retry cùng story không provider call mới; không success trước readback/commit; history cũ không bị giới hạn50 làm mất.
- **AC02-4:** No key/offline mở được bài đã lưu và bài mẫu; không fake AI output hoặc seed history; chọn sample mới tạo record hợp lệ. Loading/error giữ spec, có Hủy và retry đúng hạn.

Checks: PROVIDER/GENERATION/DATA/UI; API fixture/unit và production browser double-submit/two tabs/staged quota. Extend existing reading-response tests; test mới reading-generation dự kiến. Evidence `evidence/RDR-02.json`.
