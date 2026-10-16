# Kế hoạch nâng cấp Reading

Ngày khảo sát: 16/10/2026. Trạng thái: đề xuất để người dùng xem xét, chưa phê duyệt triển khai.

## Mục tiêu

Giúp người học chọn được bài vừa sức, đọc ít bị gián đoạn, hiểu vì sao trả lời sai và nhớ được một ít từ/cụm từ có ích sau mỗi bài. Giữ phong cách Chibi School Club / Pami Kitten và bốn cách hiển thị theme đã duyệt.

Phạm vi chính là `/reading/practice-reading` trong ảnh. Màn hình đọc dùng chung với tin tức nên các thay đổi ở trình đọc phải kiểm tra cả `/reading/today-news`. Không mở rộng thành dự án viết lại toàn bộ Reading, ebook hay lộ trình Skills.

## Đánh giá hiện tại

Đã có: tạo truyện/hội thoại, lịch sử, tra từ và IPA, nghĩa tiếng Việt, lưu từ, nghe từng đoạn/toàn bài, dịch đi kèm đoạn đang nghe, bài điền từ. Nên tiếp tục dùng các nền tảng này.

Các khoảng trống đáng làm:

| Hiện trạng | Tác động với người học | Hướng xử lý |
|---|---|---|
| Màn hình bắt đầu chủ yếu là ô nhập yêu cầu tự do | Phải biết viết yêu cầu và biết trình độ của mình | Chọn trình độ, thời lượng, sở thích; yêu cầu tự do là tùy chọn |
| Client chỉ gửi prompt/mode; API có thông số ngẫu nhiên cùng hướng dẫn suy đoán trong prompt | Trình độ và độ dài yêu cầu chưa được ràng buộc nhất quán | Một bộ lựa chọn rõ ràng xuyên suốt tạo bài; xác nhận trước khi tạo |
| Tiến độ đi theo đoạn audio hoặc đánh dấu thủ công | Đọc thầm chưa được phản ánh phù hợp; 100% không chứng minh hiểu bài | Tách vị trí đọc, trạng thái đã đọc và kết quả hiểu bài |
| Điền từ ẩn ngẫu nhiên; kết quả chủ yếu dựa trên màu | Chưa luyện đủ ý chính, chi tiết, suy luận; khó biết cần sửa gì | Bộ câu hỏi ngắn có dẫn chứng, giải thích và trạng thái bằng chữ |
| Từ được bấm từng từ, văn bản không cho chọn; dịch phụ thuộc audio | Khó học cụm từ và khó hỗ trợ người đọc thầm | Chọn cụm từ, tra nhanh, dịch câu/đoạn độc lập với nghe |
| Ảnh cho thấy Pami/bong bóng che một phần lịch sử | Khó nhìn và thao tác | Thu gọn khi học, tránh vùng nội dung/nút, mở tip theo yêu cầu |

Đây là khảo sát ảnh và mã nguồn, không phải kết quả kiểm thử trải nghiệm trực tiếp trên trình duyệt/thiết bị. Không kết luận độ tương phản hoặc mức tiến bộ học tập từ ảnh.

## Luồng học được đề xuất

Chọn bài → nhận một nhiệm vụ nhỏ → đọc → kiểm tra hiểu bài (tùy chế độ) → giữ lại từ cần học → chọn bài tiếp.

Hai cách học:

- **Đọc thư giãn:** nội dung dễ tiếp cận, công cụ hỗ trợ theo yêu cầu, không bắt buộc quiz hoặc đồng hồ.
- **Luyện đọc hiểu:** mục tiêu rõ, 3–5 câu hỏi phù hợp bài và trình độ; đáp án dựa vào nội dung bài.

Ví dụ phiên học khoảng 10 phút: chọn B1/du lịch/bài khoảng 5 phút → đọc tìm ý chính → làm 3 câu hỏi → xem câu dẫn chứng ở câu sai → giữ 3 cụm từ → đọc lại đoạn khó. Thời gian này là gợi ý, không phải giới hạn bắt buộc.

## Đợt 1 — Bắt đầu dễ, đọc thoải mái và ghi nhận đúng

Giá trị cao nhất, làm trước. Độ lớn tương đối: vừa.

1. Màn hình đầu có **Tiếp tục bài đang đọc** và **Tạo bài mới**. Bộ chọn: trình độ A1–C2 kèm giải thích dễ hiểu, bài khoảng 3/5/10 phút, chủ đề, truyện/hội thoại. Nếu chưa biết trình độ, gợi ý điểm bắt đầu có thể đổi; không trình bày như đánh giá năng lực.
2. Nút chính có chữ **Tạo bài đọc**; ô “Muốn đọc gì thêm?” thu gọn. Gợi ý chủ đề kế thừa trình độ/thời lượng đang chọn. Nếu yêu cầu tự do mâu thuẫn lựa chọn, hiển thị bản tóm tắt đã diễn giải để người dùng sửa trước khi tạo; không âm thầm đổi mức.
3. Khi tạo: khóa thao tác trùng, hủy được, bỏ qua kết quả đến muộn; lỗi giữ lựa chọn và có thử lại. Bài lưu sẵn vẫn mở được khi chưa cấu hình AI; có thể bổ sung một số bài mẫu biên soạn nguyên gốc để bắt đầu.
4. Bài đọc là trung tâm: thu lịch sử khi vào bài, cột chữ khoảng 65–75 ký tự/dòng ở desktop; mặc định theo thiết kế dự án 18px/1.8, cho tăng cỡ chữ và giãn dòng. Thanh gọn: Quay lại, Nghe, Cỡ chữ, Trợ giúp; chức năng phụ trong “Thêm”. Mobile dùng bảng công cụ gọn, không che bàn phím/nội dung.
5. Pami vẫn có mặt nhưng không tự bật bong bóng che bài/lịch sử khi đang học; nút “Mẹo đọc” mở theo yêu cầu. Giữ tùy chọn kéo/ẩn, giảm chuyển động và âm thanh mặc định tắt.
6. Lưu vị trí đọc thầm, tiếp tục đúng đoạn. Có nút “Đã đọc xong” độc lập với audio. Vị trí quan sát được chỉ là dấu trang, không gọi là mức hiểu bài; không tự coi cuộn xuống cuối là học xong. Nhãn cũ “đã đọc” giữ ý nghĩa cũ, không tạo điểm hiểu bài cho lịch sử cũ.
7. Tra từ dùng được bằng bàn phím; nút đủ lớn; trạng thái chọn truyện/hội thoại có tên và trạng thái cho công cụ hỗ trợ. Xóa lịch sử thao tác được trên cảm ứng và bàn phím.

**Đạt khi:** tạo được bài từ lựa chọn có sẵn mà không gõ prompt; lựa chọn không bị ngẫu nhiên ghi đè; đọc thầm rồi mở lại đúng chỗ; audio không quyết định hoàn thành; Pami không che thao tác; bốn theme và mobile dùng được. Thời lượng ghi “ước tính”; cấp CEFR do AI gợi ý không phải chứng chỉ hay band IELTS.

## Đợt 2 — Học cách hiểu bài

Giá trị học tập cao nhất. Độ lớn tương đối: lớn; phụ thuộc đợt 1.

1. Trước bài, một nhiệm vụ rất ngắn, ví dụ “Đọc lướt để chọn ý chính”; từ vựng khởi động chỉ mở khi muốn, tránh lộ đáp án.
2. Sau bài, 3–5 câu hỏi tổng cộng, không phải mỗi loại 3–5 câu: ý chính, tìm chi tiết, từ trong ngữ cảnh; mức cao hơn thêm suy luận hoặc từ nối/tham chiếu. Đọc thư giãn có thể bỏ qua toàn bộ.
3. Mỗi câu có đáp án, đoạn/câu dẫn chứng và giải thích tiếng Việt. Trả lời sai → gợi ý quay lại đúng đoạn → thử lại → xem lời giải. Ghi riêng lần đầu và lần có gợi ý, tránh biến điểm sau trợ giúp thành năng lực độc lập.
4. Nút “Giải thích câu này” có các nấc: gợi ý ý nghĩa → tách cụm/cấu trúc → dịch. Dịch câu/đoạn hoạt động khi không phát audio. Người học luôn chủ động bật hỗ trợ; không khóa dịch để ép học.
5. Bài điền từ trở thành tùy chọn ôn sau đọc; ưu tiên từ/cụm có giá trị, số lượng hữu hạn, có thể thử lại, hiển thị đúng/sai/đáp án bằng chữ. Không làm hỏng bài đang đọc bằng quá nhiều chỗ trống.
6. AI chỉ tạo câu hỏi được kiểm tra cấu trúc và dẫn chứng tồn tại trong bài. Có “Câu hỏi chưa hợp lý” để bỏ qua mà không bị trừ điểm. Kiểm tra máy không chứng minh câu hỏi hết mơ hồ: cần bộ bài/câu hỏi mẫu được xem lại thủ công, xử lý từ chối/tạo lại khi lỗi.

**Đạt khi:** người học trả lời sai biết cần đọc lại câu nào và hiểu vì sao; điểm được lưu đúng sau tải lại; lỗi AI không làm mất bài; bài cũ chưa có câu hỏi vẫn đọc được; không suy ra CEFR/band từ vài câu quiz.

## Đợt 3 — Nhớ lâu và chọn bài tiếp vừa sức

Độ lớn tương đối: vừa đến lớn; làm sau khi đợt 2 có dữ liệu đáng tin.

1. Chọn cả cụm như “take part in”, xem nghĩa theo ngữ cảnh, giữ câu gốc và liên kết bài đọc. Tra nhanh gọn, “Xem chi tiết” mới mở bảng đầy đủ hiện có. Không xây từ điển mới.
2. Cuối bài gợi ý giữ khoảng 3–5 từ/cụm người dùng thấy hữu ích. Từ đơn tích hợp luồng Words/flashcards sẵn có; xác định mô hình lưu cụm từ trước khi triển khai. Không đổi cách xếp lịch flashcard hiện tại.
3. Tiến bộ cho biết đã đọc gì, kết quả hiểu bài lần đầu, dạng câu hay sai, từ đã ôn. Thời gian chỉ tính khi phiên hoạt động, tách nghe/dịch/tạm dừng; không dùng tốc độ đơn lẻ làm thước đo năng lực.
4. Hỏi “Dễ / Vừa / Khó” sau bài; kết hợp nhiều phiên cùng mức, kết quả hiểu bài và nhu cầu trợ giúp để gợi ý bài tiếp. Người học quyết định; số lần tra từ chỉ là tín hiệu phụ, không đồng nghĩa không biết từ.
5. Một ngày sau có thể hiển thị mục ôn trong app: vài từ và một câu nhớ ý chính. Thông báo ngoài app chỉ khi người dùng chủ động bật, không tạo nhắc nhở tự động trong bước khảo sát này.

**Đạt khi:** từ đã lưu có ngữ cảnh và không trùng; lịch sử cũ còn đủ; đề xuất giải thích được và đổi được; tiến bộ không bịa điểm cho phiên không có quiz.

## Mẹo đọc tích hợp

| Tình huống | Mẹo ngắn | Cách thực hành |
|---|---|---|
| Trước bài | Xem tiêu đề, đoán chủ đề | Một lựa chọn dự đoán, không chấm điểm |
| Tìm ý chính | Lượt đầu đọc để biết bài nói gì, chưa cần hiểu từng từ | Một câu hỏi ý chính, không đồng hồ bắt buộc |
| Tìm chi tiết | Xác định đang tìm tên, thời gian hay lý do | Tìm câu dẫn chứng phù hợp |
| Gặp từ lạ | Đọc câu trước/sau rồi đoán; tra khi từ đó cản ý nghĩa | Hỗ trợ mở theo yêu cầu |
| Sau bài | Tự kể lại 1–2 ý chính, có thể bằng tiếng Việt | Tùy chọn; không chấm bằng tiếng Anh nếu mục tiêu chỉ là Reading |
| Đọc quá khó | Chọn bài dễ hơn hoặc ngắn hơn | Một nút gợi ý, không thông điệp chê trách |

Các lựa chọn 3–5 câu hỏi, 3–5 cụm từ, độ dài cột và phiên khoảng 10 phút là đề xuất sản phẩm cần thử với người dùng, không phải định luật học tập.

British Council có cấu trúc chuẩn bị → bài đọc → bài kiểm tra hiểu, đồng thời khuyến khích đọc vì hứng thú mà không bắt buộc mọi bài đều có câu hỏi. Cách tách hai chế độ ở trên là tổng hợp cho sản phẩm này, không phải họ xác nhận hiệu quả app.

Nguồn: [B1 Reading](https://learnenglish.britishcouncil.org/skills/reading/b1-reading), [Reading for gist, scanning và đọc thường xuyên](https://www.britishcouncil.org/voices-magazine/how-help-english-learners-read-more-quickly).

## Repo và skill nên tham khảo

Số sao là số làm tròn trang GitHub hiển thị khi tra cứu 16/10/2026, có thể thay đổi và khác cache tìm kiếm. Đã xem README/tài liệu chính chủ, chưa chạy hay kiểm toán các dự án. Sao phản ánh sự quan tâm, không chứng minh hiệu quả sư phạm. Không có một repo nào dưới đây đủ để bê nguyên thành Reading của dự án.

| Nguồn | Sao xấp xỉ | Điểm đáng học | Cách dùng phù hợp |
|---|---:|---|---|
| [Readest](https://github.com/readest/readest) | 25.3k | Tùy chỉnh chữ/bố cục, đánh dấu/ghi chú, từ điển, công cụ tập trung | Tham khảo trải nghiệm đọc; không cần nhập cả hệ thống ebook. AGPL-3.0 |
| [Lute v3](https://github.com/LuteOrg/lute-v3) + [manual](https://luteorg.github.io/lute-manual/) | 1.6k | Học qua văn bản, thuật ngữ nhiều từ, liên hệ dạng gốc và câu ví dụ | Tham khảo học cụm và ngữ cảnh; Python/Flask nên không phải gói cắm thẳng Next.js. MIT |
| [LinguaCafe](https://github.com/simjanos-dev/LinguaCafe) | 1.5k | Đọc → tra từ → ôn lại | Tham khảo vòng học liền mạch; không đưa hệ thống server riêng vào app. GPL-3.0 |
| [Vercel Agent Skills](https://github.com/vercel-labs/agent-skills) | 32.5k | React/Next.js, kiểm tra giao diện, thao tác bàn phím và hiệu năng | Nguồn Vercel chính chủ; repo đã có các skill tương ứng, ưu tiên dùng hiện có. MIT |
| [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | 136.2k | Tra cứu hướng dẫn bố cục, chữ, tương tác | Repo cộng đồng; bản local đã có. Áp dụng trong design system Chibi đã duyệt, không tạo lại theme. MIT |

Ưu tiên Readest cho giao diện đọc, Lute/LinguaCafe cho học từ trong ngữ cảnh, Vercel cho kiểm tra triển khai. Skill là công cụ hỗ trợ người làm app, không phải tính năng dạy Reading. Không cần cài thêm skill cho kế hoạch hiện tại. Nếu tái sử dụng mã thì đánh giá license cụ thể trước; đề xuất này chỉ học ý tưởng và hành vi.

## Thứ tự và điều kiện triển khai

1. Duyệt phạm vi/luồng, rồi làm bản xem trước ba màn hình: bắt đầu, đang đọc, kết quả. Bản xem trước dùng nội dung tổng hợp và được ghi nhãn demo.
2. Đợt 1: chọn bài và trình đọc, sửa độ nhất quán tham số và lưu vị trí; kiểm tra hồi quy bài cũ/tin tức.
3. Đợt 2: thêm câu hỏi có dẫn chứng và hỗ trợ nhiều nấc; thử nội dung ở A1/A2/B1/B2/C1/C2, câu trả lời sai, câu hỏi mơ hồ, lỗi AI.
4. Đợt 3: nối ngữ cảnh từ/cụm, ôn và gợi ý bài tiếp sau khi dữ liệu đợt 2 đáng tin.

Chưa cam kết số ngày: đợt 2 phụ thuộc chất lượng câu hỏi AI và quyết định mô hình dữ liệu. Mỗi đợt có thể nghiệm thu riêng, không cần chờ làm cả ba.

Đo trước/sau bằng khả năng bắt đầu không cần hướng dẫn, tiếp tục đúng bài, hoàn thành mục tiêu đọc, hiểu và sửa lỗi với dẫn chứng. Kết quả học tập cần quan sát nhiều phiên với nội dung tương đương và câu hỏi mới; không dùng tỷ lệ bấm xong hoặc điểm làm lại làm bằng chứng tăng năng lực.

Khi triển khai: bảo toàn IndexedDB, history/URL cũ và lịch flashcard; trường mới bổ sung, bài cũ vẫn hợp lệ. Chỉ báo đã lưu sau ghi thành công; thử lỗi quota, tải lại, import/export và merge bằng dữ liệu tổng hợp. Bài mẫu offline cần kiểm tra riêng, không mặc định app đã hỗ trợ offline đầy đủ.

Kiểm tra theo [VALIDATION](../../ai/VALIDATION.md): UI mobile/desktop, bàn phím, ba palette sáng + Night, giảm chuyển động, loading/empty/error; DATA cho thay đổi lưu trữ; PROVIDER/GENERATION cho AI; AUDIO cho nghe/dừng/rời trang; FLOW cho hành trình đầy đủ. Mock/build thành công không thay kiểm tra nhà cung cấp thật hoặc thiết bị thật.

Các mục để sau: nhập ebook/PDF, thư viện lớn, chat AI vô hạn, chế độ thi IELTS đầy đủ, phân tích tự động nâng band và thay lịch flashcard. Ưu tiên ba đợt trên trước khi mở thêm phạm vi.
