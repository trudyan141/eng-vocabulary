# Hợp đồng học và rubric ba chế độ

## Dùng chung

Buổi ngắn; người học biết việc tiếp theo; giúp theo bước; góp ý1 điểm tốt+1 điểm nên sửa; bản nâng cao mở khi muốn. Không ép thành người bản xứ, không xem câu dài/giọng native là tiêu chí duy nhất. Trình độ là ước lượng có đủ mẫu, không kết luận từ “hello”. Typed và speech có thể học tiếp; không có audio thì không có điểm pronunciation/fluency âm học.

Gợi ý tăng dần: ý tiếng Việt → cụm từ tiếng Anh → câu mẫu. Ghi mức hỗ trợ, không âm thầm trừ điểm. Lưu câu cần luyện lại; đánh dấu điều cải thiện bằng bằng chứng, không bằng điểm ngẫu nhiên khác giữa hai lần.

## Roleplay

- Đầu buổi chọn tình huống/cấp độ, hiện vai+bối cảnh thu gọn và2–3 mục tiêu cho người mới.
- AI nhập vai ngắn, không đọc toàn bộ bảng chấm ra loa. Chỉ tính objective ID thuộc scenario, unique, không tự lặp hay cộng unknown IDs; mục tiêu mới có ID riêng.
- Rubric: hoàn thành ý định giao tiếp, ngôn ngữ phù hợp, rõ nghĩa. “Mức đáp ứng bài này” khác CEFR/IELTS và khác điểm phát âm.
- Kết thúc có tóm tắt mục tiêu đạt/chưa đạt, lời nói làm bằng chứng và câu cần tập. Đề nghị mục tiêu mới không tự nối vòng không giới hạn.

## Opinions

- Có chọn chủ đề hoặc giữ nguyên câu hỏi nhập trực tiếp. Chế độ đã chọn không bị regex nội dung ghi đè.
- Tách “luyện có hướng dẫn” với “thảo luận” tự chọn. Khung ý–lý do–ví dụ–kết lại linh hoạt theo cấp độ; không ép A1 đủ4 phần.
- Hành động riêng: Nói lại / Hỏi sâu thêm / Câu hỏi khác / Kết buổi. “Yes, because…” và “I want to…” là nội dung trả lời bình thường; intent phải dựa hành động và ngữ cảnh, không prefix regex chung.
- Follow-up dựa câu trước và root question, không vòng lặp “try again”. Gợi ý/More hints có hành vi thật cho Opinions.
- Rubric: đúng câu hỏi, rõ lập trường, lý do/ví dụ, liên kết ý, từ vựng/ngữ pháp. Không grade quan điểm chính trị/đồng ý với AI như năng lực ngôn ngữ. Gợi ý viết lại giữ ý người học.
- Mỗi lần nói được giữ, so sánh cùng tiêu chí có bằng chứng. Không dùng checklist nhiệm vụ nhà hàng hay coi lượt sau tự nhiên tốt hơn.

## Your questions

- Intake cho dán danh sách/multiline. Enter xuống dòng; preview các câu nhận được và dòng cần kiểm tra, sửa/thêm/gộp/sắp xếp/xóa bản soạn trước xác nhận. Không bỏ dòng/câu không có dấu? hay đổi câu theo suy đoán. Cấp độ chọn riêng.
- Câu trùng chữ có ID riêng. Bộ câu hỏi đã chọn được giữ; câu trước/tiếp/bỏ qua/làm lại là hành động local xác định, không cần AI điều khiển index.
- “Câu 3/8 · Đã trả lời 2 · Bỏ qua 0” phân biệt vị trí và kết quả; đi qua một câu chưa thành đã trả lời. Retry giữ các attempts; quay lại câu không gán nhầm điểm.
- Phản hồi câu trước về muộn không đổi câu đang nhìn; giữ nội dung khi skip/next, không bỏ assessment mới chỉ vì sang câu tiếp. Câu cuối có kết thúc và summary rõ.
- Hai cách: luyện từng câu (hỗ trợ ngay) và giả lập phỏng vấn (góp ý sau). Khung bối cảnh–hành động–kết quả chỉ gợi ý cho câu trải nghiệm phù hợp; không bịa trải nghiệm của người học.
- Rubric: trả lời đúng/đủ ý câu hỏi, rõ ràng, có ví dụ khi phù hợp, tổ chức ý, ngôn ngữ. Kiến thức chuyên môn cần tiêu chí/nguồn riêng; không coi nhận xét ngôn ngữ là chứng nhận chuyên môn hay tuyển dụng.
- Có thể mở danh sách/tiếp tục local khi AI chưa khả dụng, gắn nhãn chưa có chấm AI; việc nghe còn tùy giọng trình duyệt. Không fake nội dung/điểm để đi tiếp.

## Trọn buổi và ôn

Tạm dừng/reload khôi phục đúng mode+câu+draft/lần thử. Kết buổi không đồng nghĩa đã trả lời hết hoặc mọi điểm đã về. Tổng kết chỉ dùng dữ liệu đã lưu và label pending/unavailable; chọn ôn câu yếu có phiên mới/link provenance, không ghi đè bản gốc. Không tự kích hoạt reminder/automation ngoài phạm vi.

## User correction · feedback and alternatives

User requested meaningful grading of short replies and restoration of2–3 complete answer alternatives. This supersedes the progressive VN idea/phrase/single model presentation for the main hint control. Hints bind to the current AI turn in Roleplay and question ID in other modes. Guided mode automatically assesses after reply; independent mode remains explicit/end-of-session. Rubric v2 does not use a word-count cutoff: observable text criteria receive justified scores individually, unavailable criteria remain null with a reason. No acoustic/proficiency score from text. Legacy rubric v1 records remain unchanged and can be regraded explicitly.

Latest compact revision supersedes the nullable v2 contract for newly generated intelligible text feedback: rubricv3 requires four justified numeric text scores; a short greeting/fragment may score low on task relevance/completeness rather than be excluded. Truly unintelligible input remains insufficient with a concrete retry instruction. No acoustic score is fabricated. Finish grades missing/incomplete attempts sequentially against their own question/preceding AI utterance, then shows a conversational recap of actual per-attempt AI feedback as the last chat message. Recap does not call a separate model or invent a proficiency/session score. All attempts remain available in expandable details. Hint alternatives are cached per current turn but usage is counted only when opened/used; panels close on the next turn and are not fetched automatically on local navigation.

Coaching polish: feedback belongs directly after its learner utterance and before the next character response. Show a corrected version and a faithful one-step-harder practice sentence with a short explanation; no claim to certify the speaker's CEFR from one reply. Bot conversation streams independently of grading, generates no hint alternatives on its critical path; opening hints requests3 alternatives for the current utterance. Known objective IDs only, unique completion, colored pass feedback/toast only on a new validated reply (never duplicate/reload). New feedback requires an upgrade; older records without it remain readable and use their faithful rewrite.

16/10/2026 user override: feedback is end-only across Roleplay/Opinions/Your questions, replacing earlier guided auto-grade and worksheet/navigation requirements. Simple Questions uses one AI-generated opening from the learner prompt and natural follow-up chat. No grade request during normal turns; premature provider completion signals are ignored unless corroborated by complete Roleplay objectives/closing or explicit learner end. Scores summarize actual text rubrics only. Legacy history/attempts remain preserved. Historical assertions about mid-turn grading, worksheet preview, navigation or context dropdown are superseded. The coaching-polish, speaking-compact-history, speaking-learning and roleplay-crash browser suites now follow this contract, with shared synthetic configured-provider fixtures and zero-grade assertions during ordinary turns; speaking-audio-finish and shared audio/recording regressions retain complementary coverage.
