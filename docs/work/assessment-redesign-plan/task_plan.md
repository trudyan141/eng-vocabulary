# Kế hoạch làm lại Kiểm tra trình độ

**Trạng thái: đã triển khai local theo lệnh code trọn gói ngày18/10/2026.** [Checkpoint](progress.md) và [implementation evidence](implementation-evidence.json) là nguồn trạng thái hiện tại; nghiên cứu/đề xuất bên dưới là căn cứ thiết kế trước triển khai.

**Tiêu chí sản phẩm đã chốt ngày 18/10/2026:** áp dụng [nguyên tắc app học miễn phí](../../product-principles.md). Đánh giá để hỗ trợ học, trả kết quả gọn; khi cách hiện có không đáp ứng thì gửi Gemini chấm. Không bắt người chấm chuyên môn, hiệu chuẩn hoặc báo cáo bằng chứng/độ tin cậy làm điều kiện triển khai. Người dùng đã duyệt hướng triển khai và giao code trọn gói; không push/deploy/merge/reset hoặc tự delegation.

## 1. Phương án đề nghị

Soạn **12 bộ đề hoàn chỉnh có cả Nghe và Nói**. Mỗi bộ gồm **24 câu Nghe cố định + 6 nhiệm vụ Nói**, mỗi phần đi từ A1 đến C2. Chỉ random chọn cả bộ một lần; không dùng kết quả Nghe để chọn hoặc bỏ qua nhiệm vụ Nói.

Phần Nghe có thứ tự:

| Câu | Mức thiết kế | Số đoạn nghe | Số câu |
|---|---|---:|---:|
| 1–4 | A1 | 2 | 4 |
| 5–8 | A2 | 2 | 4 |
| 9–12 | B1 | 2 | 4 |
| 13–16 | B2 | 2 | 4 |
| 17–20 | C1 | 2 | 4 |
| 21–24 | C2 | 2 | 4 |

**Chỉ bốc ngẫu nhiên bộ đề lúc bắt đầu.** Sau đó giữ nguyên bộ, thứ tự, audio, câu hỏi, vị trí đáp án và quy tắc chấm. Không bốc từng câu khi đang làm, không bắt đầu B1, không nhảy mức theo câu vừa trả lời, không dùng kết quả cũ để bỏ qua phần dễ. Tải lại hoặc mở lại tiếp tục đúng đề và vị trí đã lưu.

Mỗi bộ có 12 đoạn nghe, mỗi đoạn đi kèm 2 câu hỏi khác nhau. Tổng nội dung cần duyệt cho 12 bộ: **288 câu Nghe, 144 đoạn nghe và 72 nhiệm vụ Nói**. Mỗi nhiệm vụ Nói có một yêu cầu chính và một câu hỏi tiếp nối cố định, tức 144 lượt hỏi Nói; phần audio đọc yêu cầu Nói, nếu có, là tài nguyên riêng và cũng phải kiểm tra mapping. Tận dụng câu cũ đạt chất lượng, viết lại hoặc tạo thêm phần thiếu, không nhân bản câu để đủ số.

Chọn 24 thay vì 12 câu để mỗi mức có 4 câu và 2 nguồn nghe, giảm việc kết luận từ một câu hoặc một đoạn duy nhất. **Mục tiêu thời lượng 12–18 phút**, đo lại bằng bài mẫu. Không tự tăng số câu hoặc thêm nhánh phụ giữa lượt làm; trường hợp quy tắc chấm chưa xử lý tốt thì Gemini tổng hợp mức học gợi ý.

Phần Nói dự kiến **8–12 phút**, tổng bài Nghe + Nói khoảng **20–30 phút**, đo lại trên đề mẫu. Người dùng có thể nghỉ giữa hai phần và tiếp tục cùng bộ. Mặc định giới thiệu bài đầy đủ Nghe + Nói; nếu chỉ làm Nghe thì hiển thị kết quả Nghe và nút làm phần Nói, không ép thu âm để xem điểm Nghe.

Hiển thị **hai kết quả độc lập: Nghe và Nói**, kèm gợi ý học ngắn. Không thêm chỉ số Đọc/Viết khi bài không đo các phần này; không lấy điểm Nghe nâng điểm Nói. Không bắt hiển thị bằng chứng, khoảng mức hoặc cảnh báo độ tin cậy.

## 2. Ngân hàng hiện tại đáp ứng đến đâu?

Ngân hàng gốc hiện nằm trong mã TypeScript; IndexedDB lưu lượt làm và tiến độ. Khảo sát trực tiếp phiên bản đang được chọn cho bài mới cho thấy:

| Nội dung | Hiện tại | Đánh giá |
|---|---|---|
| Số bộ / số câu | 10 bộ × 72 = 720 câu | Đủ số lượng thô, chưa phải 12 bộ hoàn chỉnh theo yêu cầu |
| Phân bố mức | Mỗi bộ có đủ A1–C2, 12 câu/mức | Có nguyên liệu để tuyển chọn |
| Độ đa dạng | 180 đoạn theo mức, phát triển từ 30 tình huống gốc; 3 tình huống/bộ | Nhiều đoạn là cùng tình huống được viết dài hơn qua 6 mức |
| Cách làm thực tế | Chọn thích ứng 12–20 câu, mặc định bắt đầu B1 | Không đáp ứng thứ tự dễ → khó cố định |
| Loại câu | 540 trắc nghiệm bốn lựa chọn, 180 chép chính tả | Chép chính tả đưa thêm yếu tố viết/chính tả vào điểm Nghe |
| Speaking | 10 chủ đề riêng, một chủ đề/lượt; nằm ngoài 720 câu Nghe | Chưa có bộ nhiệm vụ Nói A1–C2 và nhiều mẫu thể hiện năng lực |
| Chấm Speaking | AI nhận transcript đã xác nhận; audio không được gửi bởi luồng assessment hiện tại | Chưa đo phát âm, độ trôi chảy âm thanh; không đủ để gọi là đánh giá Nói đầy đủ |
| Nhãn độ khó | Nhãn do tác giả đặt; chưa có dữ liệu hiệu chuẩn | Chưa đủ cơ sở coi 12 bộ là tương đương hoặc đo chính xác CEFR |

Các bản sửa trước đã thêm bằng chứng cho đáp án và sửa nội dung dùng chung. Tuy nhiên, **đúng cấu trúc dữ liệu và đáp án có trong script chưa chứng minh độ khó hoặc chất lượng đo trình độ**. Chẳng hạn, đoạn mang nhãn C2 hiện dài khoảng 89–106 từ, dùng nhiều khung lập luận giống nhau; phải đánh giá lại nội dung lẫn audio thực tế, không giữ nhãn chỉ vì câu dài hoặc từ khó.

Khảo sát còn phát hiện lỗi ở cách suy ra kết quả: mô phỏng 10 đúng / 20 câu theo mẫu xen kẽ đúng–sai có thể kết thúc ở **C2, trạng thái provisional**; mô phỏng sai toàn bộ vẫn trả **A1, coverage-met**. Đây là bằng chứng về hành vi thuật toán, không phải nghiên cứu trên người học. Vì vậy phải thay cả cách chọn đề và chấm mức. [Chi tiết và đầu vào khảo sát](findings.md).

**Kết luận:** 720 câu là nguyên liệu cho Nghe, chưa đáp ứng ngay bộ đánh giá Nghe + Nói theo thiết kế mới. **Có thể dùng AI tạo thêm hoặc viết lại**, không coi 720 là giới hạn. Ưu tiên lấp đúng phần thiếu trong ma trận rồi rà chất lượng; riêng Nói phải soạn bộ nhiệm vụ mới, không chuyển đáp án trắc nghiệm thành bài nói hoặc lấy một điểm IPA làm trình độ Speaking.

## 3. Tham khảo các bài kiểm tra khác

| Nguồn chính thức | Thông tin đã kiểm tra | Áp dụng vào đề xuất |
|---|---|---|
| [EF SET Quick Check](https://www.efset.org/quick-check/) | 20 câu, 15 phút; đọc/ngữ pháp/từ vựng và nghe; chỉ ước lượng nhóm beginner/intermediate/advanced | Bài ngắn cần diễn đạt giới hạn của kết quả |
| [EF SET 50](https://www.efset.org/ef-set-50/) | 50 phút, đọc và nghe; nhà cung cấp mô tả thiết kế thích ứng và kết quả CEFR | Không hứa độ chắc chắn tương đương bài dài chỉ bằng vài câu/mức |
| [British Council LearnEnglish](https://learnenglish.britishcouncil.org/english-levels/online-english-level-test) | Trắc nghiệm ba lựa chọn về ngữ pháp, từ vựng, cách diễn đạt; kết quả gần đúng để chọn tài liệu | Phải công bố đúng kỹ năng thực sự được đo |
| [EnglishScore Core Skills](https://www.englishscore.com/test/core-skills) | Dưới 40 phút, ngữ pháp/từ vựng/đọc/nghe; nghe độc thoại và hội thoại, mức cao xét thái độ và lập luận | Độ khó phải đến từ nhiệm vụ nghe, không chỉ kéo dài script |
| [EnglishScore Speaking](https://www.englishscore.com/test/speaking) | 10–15 phút; đọc thành tiếng, nghe–nhắc lại, trả lời có hướng dẫn; xét phát âm, fluency và giao tiếp | Thu nhiều dạng bằng chứng từ lời nói thật; đọc đúng một câu chưa đủ đại diện khả năng giao tiếp |
| [Cambridge: assessing speaking](https://www.cambridgeenglish.org/images/168619-assessing-speaking-performance-at-level-b2.pdf) | Rà ngữ pháp/từ vựng, tổ chức lời nói, phát âm và tương tác | Rubric cần nhiều chiều và bằng chứng ở nhiều nhiệm vụ; không lấy số từ làm điểm Nói |

Đây là tham khảo về thiết kế và cách công bố kết quả, không sao chép đề hay lấy chuẩn điểm của họ áp vào app. Các nguồn không quy định mọi bài kiểm tra đều phải bắt đầu A1. **Thứ tự A1 → C2 cố định là lựa chọn sản phẩm theo yêu cầu của bạn.** Độ chính xác còn phụ thuộc chất lượng câu, ngưỡng điểm và kiểm chứng thực tế. [Hướng dẫn liên kết bài thi với CEFR của Council of Europe](https://www.coe.int/en/web/common-european-framework-reference-languages/relating-examinations-to-the-cefr).

## 4. Tiêu chí biên soạn từng mức

Tham khảo mô tả Nghe trong [CEFR Companion Volume, trang 48–52](https://rm.coe.int/cefr-companion-volume-with-new-descriptors-2020/16809ea0d4) để viết nhiệm vụ phù hợp. Bảng dưới là định hướng biên soạn; kiểm tra câu hỏi/đáp án và dùng Gemini hỗ trợ khi cần, không bắt thẩm định chuyên môn:

| Mức | Trọng tâm câu hỏi |
|---|---|
| A1 | Nhận biết người, vật, giờ, nơi trong lời nói chậm, rõ |
| A2 | Hiểu thông tin và thay đổi đơn giản trong sinh hoạt |
| B1 | Nắm ý chính, lý do, trình tự trong tình huống quen thuộc |
| B2 | Theo dõi quan điểm, đối chiếu lựa chọn và lập luận |
| C1 | Nhận ra hàm ý, thái độ và quan hệ không nói thẳng |
| C2 | Phân biệt sắc thái tinh tế trong lời nói tự nhiên phức tạp |

Không dùng một mẫu “có thay đổi nhưng kết quả chưa chắc chắn” làm đáp án xuyên suốt. Không biến cùng một sự kiện A1 thành C2 chỉ bằng thêm mệnh đề. Các mức trong một đề dùng tình huống khác nhau; hai câu chung audio phải hỏi hai điểm khác nhau.

Trắc nghiệm có 4 lựa chọn, một đáp án rõ nhất. Câu nhiễu phải hợp ngữ cảnh nhưng sai theo audio; tránh lựa chọn vô lý khiến người làm đoán bằng mẹo. Đáp án đúng không luôn dài nhất, không có chu kỳ A–B–C–D dễ nhận ra. Câu chữ và lựa chọn ở A1/A2 phải ngắn, tránh vô tình biến thành bài đọc khó. Không cho xem transcript hoặc giải thích trước khi hoàn tất.

Phần chép chính tả chuyển sang luyện tập riêng. Bài Nghe chính có thêm “Không biết” để người làm không phải đoán; lựa chọn này được ghi nhận riêng nhưng không tính đúng.

## 5. Khung chủ đề cho 12 bộ

Đây là **khung soạn đề**, chưa phải các đề đã viết hoặc duyệt. Mỗi ô cần hai đoạn độc lập ở từng mức, trải đều bối cảnh cá nhân, học tập, công việc và cộng đồng; không yêu cầu kiến thức chuyên ngành.

| Bộ | A1–A2: thông tin cụ thể | B1–B2: giải thích / quan điểm | C1–C2: hàm ý / sắc thái |
|---|---|---|---|
| 01 | Lịch học, mua đồ | Đổi kế hoạch chuyến đi, làm việc nhóm | Đánh giá một chương trình cộng đồng |
| 02 | Chỉ đường, cuộc hẹn | Trải nghiệm khóa học, dịch vụ | Phỏng vấn về cách đưa ra quyết định |
| 03 | Gia đình, giờ tàu | Học từ xa, thảo luận ngân sách | Bình luận về bằng chứng và thiên kiến |
| 04 | Đồ ăn, lịch thư viện | Tổ chức sự kiện, lựa chọn địa điểm | Tranh luận về bảo tồn và thay đổi |
| 05 | Cửa hàng, thời tiết | Trải nghiệm công việc, giao thông | Phỏng vấn về sáng tạo và giới hạn |
| 06 | Thể thao, khách sạn | Thói quen số, giải quyết hiểu lầm | Thảo luận về công nghệ và trách nhiệm |
| 07 | Sở thích, bưu kiện | Hoạt động tình nguyện, học kỹ năng | Quan điểm về tác động của chính sách |
| 08 | Nhà ở, lịch xe | Sửa chữa, kế hoạch học tập | Phản biện cách diễn giải một khảo sát |
| 09 | Quần áo, giờ mở cửa | Trải nghiệm du lịch, bảo tàng | Nhận xét về bản sắc và cách kể chuyện |
| 10 | Bạn bè, mua vé | Thay đổi dịch vụ, hợp tác dự án | Phỏng vấn về lòng tin và bất đồng |
| 11 | Công viên, việc nhà | Chọn khóa học, không gian công cộng | Thảo luận lợi ích ngắn và dài hạn |
| 12 | Đồ dùng, điểm hẹn | Dịch vụ khách hàng, sinh hoạt đô thị | Bình luận về thành công và nguyên nhân |

Cả 12 bộ dùng cùng ma trận 24 câu, cơ cấu độc thoại/hội thoại và phạm vi thời lượng. Không lấy cùng audio thay tên người rồi tính thành bộ mới. Độ tương đương giữa các bộ là mục tiêu phải đo, chưa phải điều đã chứng minh.

## 6. Đảm bảo audio – câu hỏi – đáp án khớp

Mỗi đoạn được đóng gói với script, file âm thanh, hai câu hỏi, lựa chọn, đáp án, mức thiết kế và phiên bản. Ghi chú giải thích có thể dùng khi hữu ích để soạn/sửa câu, không bắt lập hồ sơ bằng chứng. Tạo audio trước khi phát hành đề, kiểm tra khớp nội dung rồi giữ cố định. Nếu sửa script phải tạo lại audio, kiểm tra các câu liên quan và tăng phiên bản.

Kiểm tra tự động toàn bộ **144 file** và các câu liên quan để bắt ID trùng, file thiếu, script/audio lệch, đáp án ngoài lựa chọn và lựa chọn trùng. Kiểm tra câu có một đáp án rõ, trả lời được từ audio; dùng Gemini hỗ trợ soát nội dung khi quy tắc đơn giản không đủ. Nghe lại các phần dễ lỗi như số/giờ/ngày, đổi người nói và đoạn kết, mở rộng kiểm tra khi phát hiện sai; không bắt thuê người chấm hoặc nghe thủ công toàn bộ như điều kiện phát hành.

Mỗi mức có hai audio; màn làm bài ghi rõ một đoạn có hai câu để người làm hiểu việc dùng chung audio. Cache gắn với nội dung, phiên bản và cấu hình giọng. Sang đoạn mới, dừng và hủy yêu cầu cũ; phản hồi trễ không được phát audio của câu trước. Audio lỗi cho thử lại hoặc tạm dừng, không ghi thành câu sai.

Đề xuất chuẩn làm bài: mỗi đoạn nghe tối đa hai lượt hoàn chỉnh, tốc độ và giọng đã duyệt theo đề; dừng/tải lỗi không mất lượt nghe. Nếu có chế độ nghe chậm/không giới hạn để hỗ trợ, ghi rõ điều kiện làm bài và không trộn kết quả với chế độ chuẩn. Không ghi đè cài đặt luyện tập của người dùng. Tự đọc câu mới vẫn theo tùy chọn hiện có, mặc định tắt.

### Tuyển chọn / viết lại / tạo thêm nội dung

Lập danh mục 720 câu hiện có theo mức, kỹ năng con và tình huống; mỗi câu được phân loại giữ / cần sửa / loại khỏi đề mới. Chỉ chốt số câu tái sử dụng sau khi rà, không mặc định cả 720 câu đều đạt. Bảo toàn bản cũ để đọc lịch sử.

AI hỗ trợ **biên soạn trước khi phát hành** theo ô còn thiếu: script, câu hỏi, câu nhiễu và rubric Nói. Nội dung mới qua kiểm tra schema, rà trùng/ngữ nghĩa, khớp audio/đáp án rồi thêm vào đề cố định. Lưu phiên bản và trạng thái kiểm tra cần thiết; không bắt chuyên gia duyệt hoặc hồ sơ bằng chứng. Gemini có thể hỗ trợ cả soạn, rà và chấm. Không generate lại đề hoặc đáp án trong lượt kiểm tra đang làm.

Mỗi nhiệm vụ Nói có mục tiêu giao tiếp, yêu cầu chính/tiếp nối cố định, điều kiện chuẩn bị, thời lượng, tiêu chí theo mức và các ví dụ thể hiện năng lực để người chấm tham chiếu. Ví dụ không phải đáp án phải học thuộc; chấp nhận nhiều ý kiến, kinh nghiệm thật hoặc tình huống giả định. Đề Nói không tiết lộ lời giải từ phần Nghe vừa làm.

## 7. Cách chấm đề xuất

**Bỏ việc lấy mức cuối của thuật toán chọn câu làm kết quả.** Lưu và hiển thị số đúng trên 4 ở từng mức, sau đó xét cả hồ sơ A1–C2.

Ngưỡng khởi đầu: 3–4/4 là làm tốt tại mức đó từ cả hai đoạn; 2/4 cần luyện thêm; 0–1/4 chưa làm tốt mức này. Đây là quy tắc hỗ trợ chọn bài học và có thể điều chỉnh khi thấy kết quả chưa hợp lý.

Mức gợi ý xét kết quả từ thấp đến cao; câu khó đúng lẻ tẻ không tự nâng mức. Nếu hồ sơ trái chiều hoặc cách chấm sẵn có chưa xử lý tốt, gửi Gemini tổng hợp đề/câu trả lời/số đúng theo mức để chọn một mức học gợi ý. Đáp án đúng/sai vẫn theo khóa đáp án cố định. Không bắt Gemini trả trích dẫn, mốc thời gian, confidence hoặc báo cáo bằng chứng.

| Ví dụ đúng theo A1 / A2 / B1 / B2 / C1 / C2 | Cách diễn giải dự kiến |
|---|---|
| 4 / 4 / 3 / 1 / 0 / 0 | Nghe B1; gợi ý luyện tiếp B1 → B2 |
| 4 / 3 / 2 / 1 / 0 / 0 | Nghe A2; gợi ý luyện tiếp A2 → B1 |
| 2 / 2 / 2 / 2 / 2 / 2 | Gemini tổng hợp mức học gợi ý, không tự nâng C2 theo số vòng |
| 0 / 0 / 0 / 0 / 0 / 0 | Gợi ý bắt đầu học từ A1 |
| 1 / 4 / 3 / 1 / 0 / 0 | Gemini tổng hợp mức học gợi ý từ toàn bài |
| 4 / 4 / 4 / 4 / 4 / 4 | Nghe C2; gợi ý bài luyện nâng cao |

Trang kết quả trả mức Nghe, số đúng và một gợi ý luyện tiếp; chi tiết từng mức có thể để trong phần xem thêm nếu hữu ích. Không bắt hiển thị “ước lượng/chưa chắc chắn/chưa hiệu chuẩn”, khoảng mức hoặc bài xác minh. Kết quả phục vụ học tập, không tự quy đổi thành chứng chỉ IELTS/TOEIC.

Kiểm tra các mẫu trả lời để tránh lỗi chấm/nâng mức đã gặp, thử đề mẫu để chỉnh thời lượng và câu khó hiểu. Đối chiếu chuyên môn hoặc khảo sát người học có thể làm sau nếu cần, không phải điều kiện chặn tính năng.

## 8. Thiết kế phần Nói

Mỗi bộ có 6 nhiệm vụ cố định, theo thứ tự từ dễ tới khó. Mỗi nhiệm vụ gồm **hai lượt trả lời ngắn**: yêu cầu chính rồi một câu hỏi tiếp nối đã soạn trước, giúp quan sát phản hồi thay vì chỉ đọc bài chuẩn bị. Không phát sinh câu hỏi AI ngẫu nhiên giữa bài.

| Nhiệm vụ | Mức thiết kế | Việc cần làm | Thời lượng gợi ý cho câu trả lời chính |
|---|---|---|---|
| S1 | A1 | Giới thiệu người / sở thích / việc thường ngày, trả lời chi tiết đơn giản | 20–30 giây |
| S2 | A2 | Xử lý tình huống hằng ngày như hẹn giờ, hỏi dịch vụ, đổi kế hoạch | 30–45 giây |
| S3 | B1 | Kể trải nghiệm hoặc tình huống giả định, trình tự và lý do | 45–60 giây |
| S4 | B2 | So sánh hai lựa chọn, nêu quan điểm và bảo vệ lựa chọn | 60–75 giây |
| S5 | C1 | Cân nhắc hai quan điểm, điều kiện và hệ quả; trả lời ý kiến phản biện | 60–90 giây |
| S6 | C2 | Xử lý sắc thái, giới hạn của lập luận, điều chỉnh cách diễn đạt theo bối cảnh | 60–90 giây |

Lượt tiếp nối khoảng 10–20 giây; thời gian chuẩn bị tăng từ khoảng 10 đến 30 giây tùy nhiệm vụ, chốt sau đề mẫu. Đây là khung điều hành bài, **không phải tiêu chí chấm đủ thời gian là đạt**. Người chưa trả lời được có thể chọn bỏ qua, được ghi nhận riêng; lỗi micro/audio không tính là không biết. Câu hỏi tiếp nối được viết để vẫn có nghĩa với các câu trả lời khác nhau; dạng trao đổi theo kịch bản chỉ quan sát một phần năng lực tương tác, không tương đương hội thoại tự do với giám khảo.

### Chấm từ bản thu thật

Luồng assessment hiện tại chỉ chấm chữ. Dùng cách đánh giá hiện có khi phù hợp; nếu không đáp ứng thì **gửi Gemini audio gốc của từng lượt, đề và rubric gọn để chấm**. Có thể gọi Gemini trực tiếp cho phần phát âm/fluency vì app chưa có cách chấm khác phù hợp, tái dùng đường gửi audio/model hiện có trong IPA/Shadowing với schema assessment riêng. Không cần xây bộ chấm âm học hoặc hiệu chuẩn trước; không lấy điểm IPA 0–100 quy đổi máy móc thành Speaking.

Rubric gọn gồm: hoàn thành nhiệm vụ/tương tác; từ vựng/ngữ pháp; tổ chức ý; độ dễ hiểu/phát âm; độ trôi chảy. Gemini trả điểm/mức, nhận xét ngắn và gợi ý luyện; **không yêu cầu câu trích, timestamp, confidence hay hồ sơ bằng chứng**. Đánh giá độ dễ hiểu, không yêu cầu bắt chước giọng bản ngữ. Không suy phát âm từ transcript hoặc chỉ dùng lượng từ để cho điểm.

ASR hỗ trợ nội dung; bản thu là nguồn chấm phần Nói. Transcript đã sửa có thể nhận phản hồi ngôn ngữ riêng, không thay bản thu được chấm. Nếu thiếu bản thu thì mời thu âm; nếu thiếu key hoặc request thất bại thì hướng dẫn ngắn và cho thử lại. Chế độ gõ trả nhận xét ngôn ngữ, không gán điểm phát âm. Không hiển thị hàng loạt chỉ số “chưa đo” hoặc cảnh báo độ tin cậy.

Thử micro không tính điểm. Đề chuẩn có thời gian chuẩn bị và một bản nộp cho mỗi lượt; lỗi kỹ thuật được thu lại, không trừ năng lực. Trạng thái im lặng, âm thanh quá nhỏ/nhiễu, audio từ loa lẫn vào hoặc ghi âm bị cắt phải được phân biệt với câu trả lời yếu nhưng nghe rõ. Cho kiểm tra và gửi lại khi chất lượng không đủ; lỗi provider giữ bản thu để thử chấm lại. Không phát sinh điểm hoặc ghi đè kết quả đã có khi chấm thất bại.

Tổng hợp các nhiệm vụ để trả một mức Nói và gợi ý học; Gemini có thể đảm nhiệm bước chấm/tổng hợp cuối khi quy tắc đơn giản không đủ. **Mức trên nhiệm vụ không tự trở thành mức của người làm**; không tự nâng điểm vì trả lời dài. Chấp nhận kết quả AI hỗ trợ học và hiển thị trực tiếp, không bắt có chuyên gia xác nhận, khoảng mức hay giải thích thiếu bằng chứng trước khi trả kết quả.

### Kiểm tra để dùng tốt

Kiểm tra gửi đúng bản thu/đề, nhận kết quả đúng schema và miền điểm, gắn đúng lượt làm; thử câu trả lời tốt/yếu/lạc đề và lỗi âm thanh để tránh sai rõ ràng. Kết quả tốt lên nhờ sửa lỗi, prompt và phản hồi người dùng; không yêu cầu hai giám khảo, nghiên cứu độ đồng thuận hay bộ dữ liệu hiệu chuẩn mới cho dùng.

Dùng key/model Gemini đã chọn, giữ kết quả hợp lệ để tránh gọi chấm lại không cần thiết. Không cam kết phần trăm chính xác chưa đo, không yêu cầu người học xem bằng chứng. Khi request/lưu thật sự lỗi, giữ bài và báo “Chưa chấm được, thử lại”; không tạo điểm mặc định hoặc mất bài.

Bài kiểm tra phục vụ chọn bài học; không ép làm thêm bài xác minh hoặc kéo dài bài vì độ chắc chắn. Có thể gợi ý bài luyện tiếp phù hợp sau kết quả. Giữ kiểm tra kỹ thuật theo rủi ro, không biến thành quy trình thi chứng chỉ.

## 9. Luồng người dùng và bảo toàn dữ liệu

1. Trang chuẩn bị nói rõ “24 câu Nghe + 6 nhiệm vụ Nói, từ cơ bản đến nâng cao”; một nút chính bắt đầu, thử loa/micro không tính điểm và giải thích ngắn việc gửi bản thu khi nộp chấm AI.
2. Bốc một bộ hoàn chỉnh trong nhóm chưa làm; khi hết 12 bộ mở vòng mới, tránh bộ vừa làm. Lưu toàn bộ danh sách câu/audio Nghe, nhiệm vụ/lượt hỏi Nói và phiên bản rubric ngay đầu lượt.
3. Làm lần lượt 12 màn audio, mỗi màn 2 câu; hiển thị số câu đã nộp / 24. Nộp lưu hai câu trong cùng giao dịch trước khi chuyển màn; lỗi lưu giữ nguyên đáp án để thử lại. Chọn đáp án chưa nộp chỉ là trạng thái tạm.
4. Hoàn tất Nghe có thể xem kết quả phần này hoặc tiếp tục Nói cùng bộ; Nói lưu từng lượt khi nộp, cho nghỉ/tiếp tục ở ranh giới lượt. Chỉ nói hoàn tất cả hai phần khi có đủ bài đã nộp và trạng thái chấm rõ ràng. Gõ chữ là luyện ngôn ngữ, không thay bài thi Nói.
5. Làm lại tạo lượt mới; chỉ áp dụng kết quả vào lộ trình khi người dùng chọn.

Giữ URL, IndexedDB `vocabulary-app`, lịch sử, flashcard và lộ trình đang học. Phiên cũ tiếp tục theo phiên bản của nó, được ghi rõ phương pháp cũ; không đổi đề giữa chừng, không chấm lại hoặc xóa điểm cũ. Phiên mới giữ nguyên cả bộ và phiên bản chấm trong suốt lượt làm. Mọi bổ sung schema/backup/cloud phải đọc hợp đồng dữ liệu và có kiểm tra tương thích trước khi triển khai.

Bản thu nhiều lượt phải có giới hạn dung lượng, cách phục hồi và quyền gửi audio rõ ràng ở thao tác nộp; giữ quy tắc audio cục bộ, không đưa blob/key vào cloud outbox hay log. Chỉ lưu kết quả, liên kết lượt làm và metadata cần thiết như model/phiên bản; không bắt lưu trích đoạn/timestamp/confidence. Lỗi chấm không thành điểm 0 hoặc mức mặc định; không lấy trung bình chữ A1–C2 giữa Nghe và Nói.

Màn chuẩn bị, đang làm, tiếp tục, lỗi audio/lưu và kết quả phải theo design system; một hành động chính, hướng dẫn/cài đặt trong popup dùng chung. Nghiệm thu mobile/desktop/zoom 200%, bàn phím, theme và trạng thái dài/lỗi; không chỉ kiểm tra trang mở đầu.

## 10. Thứ tự khi được giao bắt đầu code

| Chặng | Sản phẩm bàn giao / điều kiện qua chặng |
|---|---|
| 1. Đề mẫu ·ASR-01 | Viết đủ form01 với24 câu Nghe/12audio và6 nhiệm vụ Nói/12lượt; registry/validator riêng, chưa đổi bài mới của người dùng |
| 2. Dữ liệu ·ASR-02 | Tương thích24câu mới/20câu legacy, lưu/reload/backup/cloud, revision/owner/idempotency |
| 3. Đường chạy trọn bộ ·ASR-03…05 | Nghe cố định, chấm Nói bằng Gemini, partial/full results, course và UI; đo thời lượng, sửa lỗi form01 trước khi nhân rộng |
| 4. Đủ12bộ ·ASR-06 | Hoàn thiện11form còn lại: tổng288câu Nghe/144audio/72nhiệm vụ Nói, kiểm tra khớp nội dung và đa dạng |
| 5. Nghiệm thu/bật bài mới ·ASR-07 | Production integration, legacy regressions, UI và storage; đủ12bộ mới chuyển registry bài mới, không chờ chuyên gia/hiệu chuẩn |

Hợp đồng triển khai có quyết định cụ thể ở [content-contract.md](content-contract.md), [data-contract.md](data-contract.md), [flow-contract.md](flow-contract.md); công việc và kiểm tra ở [tasks.json](tasks.json)/[tasks.md](tasks.md)/[validation.md](validation.md). Không tạo ledger cạnh tranh hoặc thêm task vào rebuild v3.

Các kiểm tra bắt buộc khi triển khai: đề có đúng 24 câu, đủ 4 câu/mức, thứ tự không giảm; đổi đáp án không đổi câu kế tiếp; reload không đổi bộ; mọi đáp án đúng/sai được chấm theo câu đã lưu; các mẫu kết quả ở mục 7 không tái hiện lỗi nâng mức; tạm dừng/lỗi không tính sai; không mất lịch sử khi backup/cloud.

Với Nói: đủ 6 nhiệm vụ/12 lượt hỏi đúng thứ tự, không chọn theo điểm Nghe; chỉ dùng audio của lượt đã nộp; transcript sửa không thay bản thu được chấm; im lặng/nhiễu/lỗi/thiếu key không tạo mức giả; kết quả đến trễ không gắn vào lần thu mới; chấm hoặc lưu thất bại cho thử lại mà không mất bản đã nộp. Kiểm chứng audio/provider/thiết bị thật và độ chính xác được ghi riêng với kiểm tra mock.

**Phạm vi gói hướng dẫn:** 12 bộ hoàn chỉnh, mỗi bộ **24 câu Nghe + 6 nhiệm vụ Nói (12 lượt trả lời)**, cả hai phần A1 → C2; chỉ random cả bộ một lần;12audio Nghe/bộ,2câu/audio. Tuyển chọn/sửa/generate có kiểm tra; chấm Nói từ audio thật, Gemini là bước cuối khi cần; kết quả Nghe/Nói gọn. Không yêu cầu hồ sơ bằng chứng, chuyên gia hay hiển thị độ tin cậy. Người dùng đã giao code trọn gói ngày18/10/2026; implementation và nghiệm thu local ở [checkpoint](progress.md), [START](START.md) và ledger. Các mục khảo sát/đề xuất ở trên ghi lại căn cứ trước triển khai.
