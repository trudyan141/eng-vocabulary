# RDR-05 — Quiz có dẫn chứng và điểm trung thực

Phụ thuộc RDR-04. Đọc learning L4/L5, API A2/A4/A5, data D2/D3/D6/D7, UI U3 và validation fixtures.

## Kết quả

Question generation riêng, immutable sets/revisions/content hash, curated sets, guided quiz draft/submit/hint/retry/report, answer transaction + derived summary. Tạo câu hỏi sau bài đã save, lỗi chỉ ảnh hưởng quiz.

## Acceptance

- **AC05-1:** 3/4/5 MCQ theo level và required kinds; unique options/correct ID/evidence exact trong canonical block, quote/hash drift invalid rejected; invalid provider output không save partial set.
- **AC05-2:** Cùng revision reuse, regenerate explicit tạo revision mới giữ set/attempts cũ; late result/cancel/two-tab/failed commit không ghi đè hoặc nhân event. Legacy story không quiz đọc được.
- **AC05-3:** First answer bất biến, blank/draft/skip/report/help-before/help-after/retry/repeatExposure theo L5; denominator và null/incomplete đúng. Không hiện independent score khi có trợ giúp hoặc lấy latest score làm first-pass.
- **AC05-4:** Production journey sai→dẫn chứng→thử lại→summary→reload giữ kết quả; malformed import/collision bị reject trước write. User thấy giải thích VI và có thể bỏ câu không hợp lý mà không bị trừ điểm.

Checks PROVIDER/GENERATION/DATA/PROGRESS/FLOW; schema/grade/event replay unit và guided E2E có fixture ambiguous/UTF-16. Quality fixture được xem lại thủ công; không tuyên bố AI mọi câu đều đúng. Evidence `evidence/RDR-05.json`.
