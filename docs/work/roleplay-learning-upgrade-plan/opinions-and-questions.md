# Bổ sung kế hoạch cho Opinions và Your questions

Bản rà soát 16/10/2026. Đây là kế hoạch, chưa sửa ứng dụng. Nằm trong [kế hoạch chung ba chế độ](plan.md); thay thế cách hiểu rằng cải thiện Roleplay là đủ cho cả màn hình Speaking.

## Phân biệt đúng ba mục đích

| Chế độ | Người học tập gì? | Kết quả cần nhận |
|---|---|---|
| Roleplay — Nhập vai | Giao tiếp trong tình huống: gọi món, hỏi đường, công việc | Hoàn thành nhiệm vụ và ứng xử phù hợp |
| Opinions — Nêu quan điểm | Nói rõ ý, đưa lý do và ví dụ, phản hồi câu hỏi tiếp | Diễn đạt mạch lạc, giải thích được quan điểm của chính mình |
| Your questions — Câu hỏi của bạn | Luyện lần lượt bộ câu hỏi do người học chọn | Trả lời từng câu tốt hơn và tiếp tục đúng chỗ đã dừng |

Nhận giọng nói, phát tiếng, bản nháp, trạng thái, lỗi, tốc độ, lịch sử và nguyên tắc chấm bằng chứng dùng chung. Cách hỏi, gợi ý, tiến độ, tiêu chí nội dung và tổng kết phải riêng theo chế độ.

## 1. Opinions: điều cần sửa và trải nghiệm mới

### Đã kiểm tra ở code

- Chế độ được giới thiệu là thảo luận, nhưng prompt `continueOpinion` yêu cầu **không hỏi câu tiếp**, luôn hỏi có muốn trả lời lại không. Hiện gần với chấm một câu hơn là phát triển hội thoại.
- Một câu dưới50 ký tự bắt đầu bằng `yes`, `sure`, `ok`, `i want to` có thể bị nhánh regex hiểu là yêu cầu làm lại, không đi vào đánh giá câu trả lời. Probe với câu tổng hợp “Yes, because daily practice helps me.” cho kết quả `classifiedAsRetry=true`.
- Nhánh server khai báo nhận lịch sử nhưng prompt hiện không đưa các lần trả lời trước vào; chưa đủ để so sánh lần 1/lần 2 hoặc hỏi tiếp nhất quán.
- Phản hồi chấm điểm được tự mở. Các mức câu cải thiện1 bậc/2 bậc/native cùng hiện có thể quá nhiều cho người mới.
- Nút gợi ý mới đi tới handler chỉ hoạt động khi có `scenario`; Opinions không có scenario, nên cần kiểm tra và làm rõ hành vi riêng, thay vì dùng chung nút mà không tác dụng.
- Chính sách auto-mic ở phần tạo câu hỏi và các lượt sau không đồng nhất; không nên lấy sự khác biệt này làm cách thiết kế chế độ học.

### Luồng được đề xuất

**Chọn chủ đề → xem câu hỏi → chuẩn bị ý → nói lần 1 → góp ý → nói lại hoặc mở rộng → tổng kết.**

1. Chọn chủ đề, cấp độ, thời lượng và cách luyện bằng nút; có lựa chọn nhập nguyên câu hỏi riêng. Nếu đã nhập câu hỏi thì giữ nguyên, không tự tạo câu khác từ chủ đề.
2. Màn hình chính giữ một câu hỏi nổi bật. Có “Xem nghĩa”, “Gợi ý ý tưởng” và thời gian chuẩn bị tùy chọn; không ép đếm ngược mặc định.
3. Gợi ý theo khung **Ý kiến → Lý do → Ví dụ → Kết lại**. A1/A2 chỉ cần ý kiến+một lý do; B1 thêm ví dụ; mức cao mới thử phản biện/so sánh. Khung là trợ giúp, không ép mọi câu phải đủ4 phần.
4. Sau lần trả lời, chỉ hiện một điểm làm tốt và một điều nên sửa. Có ví dụ viết lại giữ đúng quan điểm người học; bản nâng cao chỉ mở khi muốn xem.
5. Ba nút rõ ràng: **“Nói lại câu này” / “Hỏi sâu thêm” / “Câu hỏi khác”**. “Yes, because…” trong câu trả lời không được làm thay nhiệm vụ của các nút đó.
6. “Hỏi sâu thêm” dựa trên ý vừa nói, chẳng hạn “Can you give an example?”. Tùy chọn tranh luận nhẹ có thể hỏi về góc nhìn khác; không liên tục hỏi lại cùng một câu và không ép người học đổi ý.
7. Khi nói lại, giữ cả hai lần. Hiển thị một thay đổi có bằng chứng: thêm được ví dụ, dùng cấu trúc rõ hơn, sửa được lỗi nào. Không nói tiến bộ chỉ vì điểm AI ngẫu nhiên cao hơn.
8. Cuối buổi tổng kết ý đã diễn đạt, câu nối có thể dùng lại, và một mục cần luyện; không áp checklist nhiệm vụ nhà hàng vào Opinions.

### UI riêng

```text
[Nêu quan điểm · B1]      [Luyện có hướng dẫn / Thảo luận]
Should students study online?
[Xem nghĩa] [Gợi ý: Ý kiến → Lý do → Ví dụ]

[Lần 1] Câu trả lời của bạn...
✓ Bạn đã nêu rõ lựa chọn.
→ Hãy thêm một ví dụ cụ thể.

[Nói lại] [Hỏi sâu thêm] [Câu hỏi khác] [Kết buổi]
[Micro đang tắt] [Bấm để nói / Gõ câu trả lời]
```

### Chấm riêng

Đúng trọng tâm câu hỏi; có lý do/ví dụ phù hợp cấp độ; liên kết ý; ngữ pháp/từ vựng. Không chấm quan điểm đồng ý hay trái ýAI, không đồng nhất “nói dài hơn” với “nói tốt hơn”. Mẫu ngắn hoặc chủ đề thiếu thông tin phải nêu giới hạn, không tự gán trình độ chắc chắn. Chấm phát âm/nhịp nói chỉ khi có dữ liệu âm thanh đủ chất lượng, như nguyên tắc chung.

## 2. Your questions: điều cần sửa và trải nghiệm mới

### Đã kiểm tra ở code

- WelcomeScreen có thể **đổi chế độ đã chọn** sang Opinions nếu nội dung có “what do you”, “what are”, “do you think”… Probe xác nhận danh sách tổng hợp bắt đầu “What do you enjoy…” bị chuyển từ `custom_qa` sang `opinions`.
- Danh sách được tách từng dòng và giữ dòng giống câu hỏi theo dấu`?` hoặc từ mở đầu tiếng Anh. Đây là bộ lọc thô; câu bị xuống dòng, tiêu đề và ngôn ngữ khác cần màn hình xem trước. Hiện có thể bỏ câu không khớp mà không xác nhận với người dùng.
- Enter đang gửi cả form; ở ô nhập danh sách nhiều dòng, người dùng phải nhớ Shift+Enter. Cần Enter xuống dòng, nút “Bắt đầu” riêng và shortcut gửi được ghi rõ nếu có.
- Quick prompts của Your questions đang dùng chung danh sách Roleplay, chưa phù hợp nhập bộ câu hỏi.
- Danh sách câu được lưu, nhưng effect khôi phục phiên tự động chỉ xét `scenario` hoặc `opinionQuestion`; phiên custom chưa được khôi phục giống hai chế độ kia. Không đồng nghĩa dữ liệu đã bị xóa: vẫn có lịch sử để mở thủ công.
- Tiến độ dùng completedIds trong khi câu đang làm dùng currentQuestionIndex. Các dòng trước có thể được đánh dấu hoàn thành theo index mà bộ đếm không tăng tương ứng; “đã đi qua” chưa chắc “đã trả lời”.
- Mỗi câu dùng chính nội dung làm ID ở panel; hai câu có chữ giống nhau cần ID độc lập để không gộp tiến độ hay trùng key.
- Người học nói “next”/“retry” phải gọi AI để quyết định điều hướng. Sang câu tiếp hiện thay câu AI và bỏ đánh giá mới của lượt đó, nên chưa bảo toàn phản hồi của câu trước trong trường hợp kết hợp đánh giá+chuyển câu.
- Câu cuối không có nhánh kết buổi rõ ràng khi provider trả `navigation=next` mà không còn nextQ. Cần trạng thái kết thúc có chủ đích.
- `finalScore` bị thay bằng điểm lượt mới nhất; chưa có kết quả theo từng câu/lần thử và tổng kết bộ câu hỏi đủ nghĩa.
- Quyền đọc lịch sử/ghi nhận xét cần gắn với đúng câu+lần thử. Trường messageId và vị trí assessmentId hiện không đồng nhất trong custom; chưa kết luận mất hiển thị vì UI tra assessment bằng ID, nhưng cần hợp đồng liên kết thống nhất để tránh gán nhầm khi mở rộng.

### Luồng được đề xuất

**Dán câu hỏi → xem/chỉnh danh sách → luyện từng câu → nói lại hoặc chuyển câu → ôn câu yếu → tổng kết.**

1. Màn hình nhập danh sách có ví dụ phù hợp: giao tiếp hằng ngày, câu hỏi công việc, chuẩn bị thuyết trình. Mỗi câu được hiển thị thành thẻ sau khi phân tích.
2. Trước khi bắt đầu, báo “Nhận được8 câu;2 dòng cần bạn kiểm tra”. Cho sửa, thêm, gộp dòng, sắp xếp, xóa câu trong bản soạn; không âm thầm bỏ dòng hoặc thay nội dung. Danh sách chưa xác nhận vẫn được giữ.
3. Chọn cấp độ bằng trường riêng. Chữ “B1” hay nội dung câu hỏi không được tự đổi chế độ người học đã chọn.
4. Mỗi câu có ID ổn định, trạng thái riêng: **Chưa làm / Đang làm / Đã trả lời / Bỏ qua / Cần luyện lại**. Không dùng thứ tự hay nội dung làm khóa duy nhất.
5. Thanh đầu ghi **“Đang ở câu 3/8 · Đã trả lời2 · Bỏ qua0”**. Có nút câu trước, câu tiếp, danh sách; không cần chat “Next question please” để điều hướng.
6. Gửi câu trả lời sẽ giữ bản thử của câu đó. Góp ý gồm điều đã làm tốt, một điểm sửa, và ví dụ; có “Nói lại” mà không xóa lần trước. Kết quả đến muộn được đưa về đúng câu/lần thử, không kéo người học về màn hình cũ.
7. Có **“Bỏ qua”** rõ ràng; không chấm0 cho câu bỏ qua và không tự hiểu im lặng là đồng ý chuyển câu.
8. Câu cuối hiện **“Kết thúc & xem tổng kết”**. Lưu tiến độ, mở lại đúng câu, phân biệt kết buổi với làm hết câu. Buổi dở vẫn có thể tiếp tục.
9. Tổng kết theo từng câu: đã trả lời gì, đang cần sửa gì, lần đầu/lần gần nhất; chọn “Ôn3 câu cần tập lại”. Câu bỏ qua, thiếu âm thanh và đang chờ chấm được tách khỏi số câu đã chấm.

### Hai cách luyện theo nhu cầu

- **Luyện từng câu:** gợi ý/giải thích ngay, nói lại thoải mái; mặc định phù hợp người học.
- **Giả lập phỏng vấn:** mỗi lần một câu, hạn chế gợi ý, góp ý cuối đoạn/buổi, thời gian tùy chọn. Gợi ý khung “Bối cảnh → việc bạn làm → kết quả” chỉ khi gặp câu hỏi trải nghiệm phù hợp, không ép dùng cho mọi câu.

Bộ câu hỏi người dùng nhập không cầnAI để xác định câu tiếp. Có thể cho mở bộ câu hỏi và luyện/nghe bằng giọng trình duyệt khả dụng khi chưa cấu hìnhAI; phải ghi rõ chưa có đánh giá AI, không tạo kết quả giả. Đây là hạng mục trải nghiệm cần thử, không hứa giọng hệ thống có sẵn trên mọi máy.

### UI riêng

```text
[Câu hỏi của bạn · B1]        [Đang ở câu 3/8]
[Danh sách: 2 đã trả lời · 0 bỏ qua · 1 đang làm]
Tell me about a time you solved a difficult problem.
[Nghe câu hỏi] [Xem nghĩa] [Gợi ý cách tổ chức câu trả lời]

[Lần 1] Câu trả lời...
[Góp ý] [Nói lại]

[Câu trước] [Bỏ qua] [Câu tiếp] [Tạm dừng]
[Micro đang tắt] [Bấm để nói / Gõ câu trả lời]
```

### Chấm riêng

Trả lời đúng câu hỏi và đủ phần được hỏi; rõ ý/có ví dụ nếu cần; tổ chức câu; ngôn ngữ. Câu hỏi kiến thức chuyên môn không mặc định cho AI tự chứng nhận đúng/sai; nếu người học cung cấp tiêu chí/đáp án thì dùng riêng để đối chiếu và nói rõ phần nào là nhận xét ngôn ngữ. Không tự bịa kinh nghiệm cá nhân trong câu viết lại; gợi ý bổ sung phải được ghi là ví dụ. Phát âm và nhịp nói cần âm thanh thật.

## 3. Tốc độ: áp dụng khác nhau cho từng phần

| Chế độ | Việc phải phản hồi ngay | Việc có thể chạy sau |
|---|---|---|
| Roleplay | Câu nhập vai ngắn, thay đổi mục tiêu hợp lệ | Góp ý sâu và tổng kết |
| Opinions | Nút nói lại/câu hỏi khác phản hồi ngay; câu hỏi tiếp theo ngắn khi chọn thảo luận | Phân tích lý do/ví dụ và so sánh lần thử |
| Your questions | Câu trước/tiếp/bỏ qua lấy từ danh sách đã lưu, không chờAI | Chấm câu vừa trả lời; kết quả luôn gắn đúng câu+lần thử |

Giữ request/content/feedback/draft tách đúng phiên. Dịch vụ nhận/chấm âm thanh dùng chung; ngân sách khác theo số câu/lần thử. Không tự bật đánh giá trả phí mọi lượt. Giữ model văn bản đã chọn, không chuyển sang model Live ngầm.

## 4. Kiểm tra nghiệm thu riêng

| Phần | Tình huống bắt buộc | Kết quả mong muốn |
|---|---|---|
| Chọn chế độ | Chọn Questions, nhập “What do you…”, “Do you think…”; chọn Roleplay nhưng có từ opinion | Chế độ người học chọn được giữ; chỉ đề nghị đổi nếu có lý do, không tự đổi |
| Opinions | “Yes, because…” là một câu trả lời có lý do | Được xử lý như nội dung trả lời, không tự lặp câu hỏi |
| Opinions | Nói lại hai lần, rồi hỏi sâu thêm | Giữ từng lần và câu hỏi gốc; chỉ so sánh dữ liệu đúng; không lặp gợi ý hoặc phản hồi sai buổi |
| Opinions | Hai câu trả lời trái quan điểm nhưng diễn đạt tương đương | Không thưởng/phạt dựa trên lập trường; góp ý ngôn ngữ/lập luận có dẫn chứng |
| Opinions | Gợi ý mới, lỗi mạng, thiếu đánh giá, câu trả lời rất ngắn | Hành vi rõ; giữ bản nháp; không sinh điểm chắc chắn khi thiếu dữ liệu |
| Questions | Danh sách có tiêu đề, đánh số, câu nhiều dòng, câu trùng, câu không có?, tiếng Việt | Có xem trước và chỉnh; không âm thầm bỏ; mỗi câu có ID riêng |
| Questions | Enter trong danh sách | Xuống dòng, không gửi form ngoài ý muốn |
| Questions | Nói lại câu 2, bỏ qua câu 3, quay lại câu 1 | Đúng câu/đúng lần; số đang ở/đã trả lời/bỏ qua nhất quán |
| Questions | Chuyển câu khi điểm câu trước đang về | Không mất phản hồi, không gán nhầm hay tự nhảy câu |
| Questions | Câu cuối và reload khi đang dở | Kết buổi rõ; mở lại đúng câu và giữ các lần thử, điểm, trạng thái |
| Cả ba | Mic bị từ chối, thiết bị không hỗ trợ, âm thanh lỗi, văn bản gõ, hai lần gửi | Có đường học tiếp, không điểm phát âm giả hoặc request trùng |
| Cả ba | Lịch sử cũ, backup, đổi chế độ trong lúc chờ, mobile+keyboard, bốn theme | Dữ liệu không mất, kết quả muộn không ghi đè; thao tác nhìn thấy/bấm được |

Các probe mới chỉ chứng minh hai điều kiện định tuyến của code. Chưa chạy browser/live Gemini cho luồng Opinions/Questions đầy đủ. Các test mở màn hình hiện có và sáu test schema không phải bằng chứng rằng toàn bộ trải nghiệm học ở cả ba chế độ đã đúng.

## 5. Lịch đề xuất cập nhật

Kế hoạch chung đã được viết lại thành6 đợt: tính đúng cả3 chế độ → UI chung → Opinions → Questions → giọng nói/tốc độ → chấm/ôn và kiểm tra tích hợp. Tổng sơ bộ **18–28 ngày công**, thay 12–20 ngày của bản thiên về Roleplay trước. Giữ hạng mục “như cuộc gọi” là tùy chọn sau. Repo/skill và nguồn GitHub trong plan chung vẫn áp dụng; chúng không cung cấp sẵn quy trình học hoặc rubric Opinions/Questions phù hợp cho ứng dụng này.
