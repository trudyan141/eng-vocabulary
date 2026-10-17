# Test → Shadowing → lộ trình cá nhân

Contract hiện tại: [assessment](../../features/assessment.md), [roadmap](../../features/roadmap.md), [progress](../../features/progress.md). Không thay diagnostic thành bài chấm phát âm khi chưa có audio scorer.

## Policy v1

`shadowing-policy-1` là heuristic luyện tập có version, không phải diagnostic đã hiệu chuẩn. Input là immutable profile snapshot + validated subscores + goal/topic tự chọn + frozen word references + qualified practice evidence; output là recommendedLevel/support/focus/length preset và reason/source refs.

| Tình huống | Quyết định |
|---|---|
| Hai band Listening/Speaking hợp lệ | Mức shadowing khởi đầu lấy band thấp hơn; không sửa hai band trong profile |
| Chỉ có một band | Dùng làm mức thử, ghi thiếu dữ liệu kỹ năng còn lại |
| Cả hai null | A2 là mức thử có thể đổi, không gọi kết quả test |
| Subscore có ≥3 câu scorable | Có thể chọn một focus nghe từ nhóm yếu nhất theo tỷ lệ correct/total |
| Hòa nhiều subscore | Thứ tự cố định connected → detail → gist → context; đây là tie-break sản phẩm, không kết luận chẩn đoán |
| Thiếu độ phủ/confidence thấp | General focus + provisional label; không suy ra điểm yếu từ dữ liệu thiếu |
| Người học đổi mức/hỗ trợ | Lưu source self-selected riêng, không sửa diagnostic; spec đã mở giữ nguyên |

Connected weakness chỉ cho phép gợi ý tập nghe cụm/nối âm; không kết luận người học phát âm sai. Speaking từ transcript chỉ giúp chọn cấu trúc/ngôn ngữ. Acoustic null ở MVP, không parse free-text feedback để tạo lỗi IPA hay subscore.

Mỗi câu một focus: nghe cụm/word stress/pausing… Cues về cách đọc là hướng dẫn mẫu có provenance, không là lỗi đã phát hiện trên giọng người học. Không ép nguyên danh sách saved words vào mẫu vượt trình độ.

Length preset là khoảng mục tiêu, duration thật nullable đến khi audio phát/metadata có sẵn: A1 15–25s, A2 20–40s, B1–B2 30–60s, C1–C2 45–90s cho mẫu ngắn toàn bài. Không giả timestamp từ số từ. Echo/có chữ ưu tiên cho mới học; mọi mức có quyền đổi hỗ trợ. 1× mặc định; 0.8× khi cần và không auto chuyển lên nhanh khi chưa theo kịp.

## Intake và lộ trình

Results hiển thị một đề xuất shadowing ngắn có lý do; CTA hiện có bắt đầu lộ trình hoặc áp dụng phần chưa học vẫn là hành động chính. Goal/topic là tùy chọn gọn, không kéo dài test bắt buộc. Có thể thêm làm quen 2–3 câu sau test, bỏ qua được và không ảnh hưởng CEFR.

Giữ 56 ngày/four blocks60phút; shadow/sprint luân phiên trong15phút, ngày28/56 thay block bằng assessment. Topic lấy chủ đề tuần hoặc lựa chọn người học; spec đóng băng profile/policy/frozen words/goal source. Generate on open; cached content dùng lại, không eager generate cả56ngày.

Tuần1–2 làm quen,3–4 giảm hỗ trợ nếu sẵn sàng,5–6 bám đoạn dài hơn và ôn câu khó,7–8 đa dạng tình huống/retell tùy chọn. Progression phụ thuộc preset đầu vào và evidence, không tự tăng level theo số tuần. Bài15phút gồm nghe/echo/shadow/compare/review; 15phút là kế hoạch, không tự ghi thành activeMs.

Retest thêm profile snapshot. Chỉ áp dụng revision sau thao tác người học, cho phần chưa mở; có attempt/checkpoint/assessment liên kết thì frozen. Không đổi spec của bài đang học hoặc tạo duplicate completion khi quay lại phiên cũ.

## Thích nghi từ buổi luyện

Tách policy shadowing khỏi Adaptation v1 của bài objective; không áp ngưỡng accuracy85% vào bài self-reported/unscored. Một buổi đủ điều kiện là attempt khác nhau, đã commit, có tương tác shadow thực hoặc tự xác nhận có nhãn và có self-report; mở bài/nghe-only/skip/cancel/empty không đủ. Evidence type retained để tránh gọi self-report là measured.

Sau ba buổi mới kể từ lần review gần nhất, xem ba buổi đó: ≥2 `too-hard` → đề xuất giảm **một** yếu tố; ≥2 `comfortable` → đề xuất tăng nhẹ độ dài hoặc giảm một mức hỗ trợ; còn lại giữ. Không tự đổi CEFR. Nếu có cả tiến bộ và nhu cầu hỗ trợ, ưu tiên giảm hỗ trợ chỉ khi người học chọn; luôn cho giữ mức hiện tại.

Suggestion ID deterministic theo policy version + source attempt IDs. Người học Accept tạo revision cho unopened specs; Dismiss giữ cũ và đánh dấu batch đã xem để không nhắc lại vô hạn. Self-report thiếu thì hold, không hỏi thay bằng score AI đoán. Quyết định có reason/evidence IDs và source profile, không chỉ saved counter.

## Fixtures cần có

Synthetic A2 listening/B1 speaking/connected1of3 → A2+connected focus; B2/B2 đủ độ phủ → B2; missing speaking → provisional; cả hai null → A2 trial; total<3 → general; equal ratios tie deterministic; self-selected level không sửa profile; ba buổi distinct vs replay; two-too-hard/comfortable/hold; retest giữ opened/complete; 56×4/budgets/day28/56 đúng.
