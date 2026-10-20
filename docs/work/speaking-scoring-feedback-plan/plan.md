# Kế hoạch nâng cấp chấm điểm và góp ý Speaking

Ngày lập: **20/10/2026**. Ban đầu người dùng yêu cầu docs-only; sau đó đã giao triển khai local ngày20/10/2026. Bộ triển khai bắt đầu tại [START](START.md); thứ tự/trạng thái công việc do [tasks.json](tasks.json) sở hữu. Các bảng hiện trạng dưới đây là snapshot trước triển khai. [Implementation](implementation.md) ghi thay đổi thực và bằng chứng mới.

## 1. Kết quả cần đạt

Sau khi hoàn thành một bài nói, người học cần biết **mình làm được đến đâu, yếu ở phần nào, sửa câu nào và luyện tiếp thế nào**. Không dừng ở “Đã nhận bài luyện” kèm một đoạn nhận xét chung.

Đề xuất mặc định:

- **Điểm bài nói 0–100** và điểm riêng cho từng tiêu chí áp dụng.
- **CEFR ước lượng A1 → A2 → B1 → B2 → C1 → C2** cho bài nói tự do, hội thoại và kiểm tra trình độ phù hợp. Nhãn là “Mức thể hiện trong bài”, không lấy mức đã chọn làm kết quả.
- Một điểm mạnh; tối đa ba việc quan trọng cần sửa ngay. Mở từng tiêu chí sẽ thấy lỗi cụ thể, câu sửa và bài luyện ngắn.
- Bản sửa giữ ý của người học; có thêm cách nói tốt hơn một bước khi hữu ích.
- Bài nói theo mẫu/IPA có điểm chuyên biệt. Không gán trình độ giao tiếp tổng quát từ việc đọc một từ hoặc lặp câu mẫu.

Kế hoạch tuân theo [tiêu chí sản phẩm](../../product-principles.md): dùng key/model Gemini đã chọn, chấm audio thật khi cần, kết quả gọn; không thêm dịch vụ trả phí, thủ tục xác minh hoặc yêu cầu chuyên gia hiệu chuẩn trước khi dùng.

## 2. Những chỗ cần sửa

Đã đối chiếu code tại HEAD `f5869d855e96ba5accdd6cdb9654c3abb053cf43`. Ảnh khớp cấu trúc **Skills ExerciseRunner**; ảnh không chứa URL/loại bài nên chưa thể kết luận chắc đó là bài nào trong ba bài nói dùng chung runner.

| Nơi/bài học | Hiện tại | Cần sửa để người học nhận được gì | Ưu tiên |
|---|---|---|---|
| **Màn nhận xét trong ảnh** | Chỉ hiện `explanation`; không hiện điểm từng phần/mức. API đã trả ba subscore và level nhưng runner bỏ chúng khi lưu. | Thay bằng bảng kết quả gọn, có điểm/mức, từng tiêu chí và cách sửa; lưu đủ kết quả để mở lại vẫn xem được. | P0 |
| **Thử thách nói 4–3–2** | Có từng vòng, text feedback riêng; chưa nghe audio để chấm phát âm/fluency, chưa có tổng kết tiến bộ giữa các vòng. | Chấm từng vòng từ đúng bản thu; tổng kết độ rõ, mạch ý, lỗi lặp lại và sự thay đổi giữa các vòng cùng chủ đề. | P0 |
| **Chủ động dùng từ** | Đếm token và có kiểm tra ngữ cảnh, nhưng UI chỉ giữ đoạn góp ý chung. | Chỉ rõ từ đã dùng đúng/sai ngữ cảnh, collocation, cách thay từ; vẫn chấm grammar, pronunciation và các tiêu chí nói khác. | P0 |
| **Diễn đạt theo cách khác** | Có nhận diện từ cấm và nhận xét text. | Chấm khả năng diễn đạt lại mà vẫn giữ nghĩa; nêu từ cấm nếu có, câu thay thế, và chất lượng phần nói. | P0 |
| **Roleplay** | Điểm nội dung cuối buổi 0–100 từ bốn tiêu chí 0–4; không có audio scorer thật. | Chấm lời nói và khả năng giao tiếp trong vai: đúng mục tiêu, lịch sự, phản hồi, hỏi lại/làm rõ; tổng kết toàn buổi. | P1 |
| **Opinions** | Cùng hệ thống chấm text như Roleplay. | Thêm nhận xét lập trường → lý do → ví dụ, liên kết ý, phản biện khi đề/mức cần; có phát âm/fluency từ audio. | P1 |
| **Your questions** | Cùng hệ thống chấm text, đánh giá theo câu AI đang hỏi. | Giữ đúng câu hỏi đang trả lời; góp ý mức độ trực tiếp, chi tiết phù hợp, tương tác và ngôn ngữ nói. | P1 |
| **Kiểm tra trình độ mới** | Đã chấm audio main + followup, năm điểm; `language` gộp từ vựng/ngữ pháp. Kết quả chủ yếu hiện mức và nhận xét chung. | Tách Vocabulary/Grammar, hiện điểm từng phần và cách sửa theo nhiệm vụ; tổng kết điểm mạnh/yếu của toàn bộ phần Nói. | P1 |
| **Shadowing / Echo / đọc lại riêng** | Có điểm audio 0–100, tối đa ba sửa lỗi nghe được; chưa có bảng tiêu chí. | Giữ chặn tiếng mẫu/giọng không rõ; tách rõ độ đầy đủ, độ dễ hiểu, trọng âm/ngữ điệu và nhịp nói; góp ý đúng đoạn cần luyện. | P2 |
| **Shadowing · kể lại bằng lời mình** | Đã cho paraphrase nhưng dùng cùng dạng điểm Shadowing. | Dùng tiêu chí nói tự do; chấm giữ ý chính và ngôn ngữ tự tạo, không trừ vì khác nguyên văn. | P2 |
| **IPA · luyện từ/âm** | Đã nghe audio và có điểm 0–100; nhận xét còn là chuỗi text. Nhãn UI có `%`. | Giữ điểm chuyên về phát âm, trình bày 0–100; nêu âm/từ cần sửa và cách luyện nếu nghe được. Không thêm Grammar/CEFR giả cho một từ. | P2 |
| **Lịch sử / tổng kết / tiến bộ / bản sao lưu** | Các luồng lưu các dạng kết quả khác nhau; tổng kết Skills còn hiện “0 câu đúng” cho bài nói, chat dùng nhận xét của lượt cuối làm recap. | Mở lại thấy đúng kết quả đã chấm; phân biệt điểm nói, điểm nội dung và điểm luyện theo mẫu; tổng hợp lỗi toàn bài và không đếm bài nói như câu trắc nghiệm sai. | Đi cùng P0–P2 |
| **Bài kiểm tra cũ** | Legacy còn đường chấm transcript và kết quả cũ. | Giữ xem/tiếp tục theo hợp đồng hiện tại; ghi đúng phạm vi điểm cũ. Đường chấm legacy dùng adapter tương thích, không tự viết lại lịch sử. | Đi cùng P1 |

Các bài nghe, dictation và ghép câu không có bản nói sẽ giữ tiêu chí riêng. Dùng mic để nhập chữ không tự biến một bài thành bài chấm Speaking.

## 3. Bộ tiêu chí đề xuất

IELTS Speaking có bốn nhóm chính: fluency/coherence, vocabulary, grammar và pronunciation. CEFR còn giúp mô tả trình độ về phạm vi ngôn ngữ, độ chính xác, tương tác và liên kết ý. Cambridge bổ sung cách nhìn rõ về tương tác hội thoại. Các trọng số dưới đây là **thiết kế riêng của app**, tham khảo các nguồn này, không phải thang điểm chính thức của một kỳ thi.

| Tiêu chí hiển thị | Chấm điều gì? | Góp ý phải giúp sửa thế nào? | Dữ liệu cần |
|---|---|---|---|
| **Phát âm · Pronunciation** | Độ dễ hiểu; nguyên/phụ âm, âm cuối, trọng âm từ và câu, ngữ điệu/ngắt cụm khi có liên quan. | Nêu từ/cụm nghe chưa rõ, cách sửa và một bài đọc lại. Không mặc định giọng Việt là lỗi; không bịa âm/IPA. | Bản thu thật |
| **Độ trôi chảy · Fluency** | Duy trì dòng nói, ngập ngừng gây đứt ý, lặp lại, sửa giữa chừng, ngắt nghỉ. | Nêu chỗ nên nói thành một cụm, cách chuẩn bị cụm từ hoặc lặp lại đoạn ngắn. Không coi nói nhanh là nói tốt. | Bản thu thật; timing chỉ hỗ trợ |
| **Từ vựng · Vocabulary** | Đúng nghĩa/ngữ cảnh, collocation, độ chính xác và đa dạng, tránh lặp, khả năng diễn đạt lại. | Từ/cụm hiện tại → cách dùng phù hợp → ví dụ giữ đúng ý. Không thưởng chỉ vì dùng từ khó. | Audio; transcript hỗ trợ |
| **Ngữ pháp · Grammar** | Độ chính xác và phạm vi cấu trúc; thì, chia động từ, mạo từ, số ít/nhiều, trật tự từ, câu hoàn chỉnh. | Câu lỗi → câu sửa → giải thích ngắn → một mẫu để tự nói lại. Đại từ/pronouns nằm ở đây. | Audio; transcript hỗ trợ |
| **Mạch lạc · Organisation/Coherence** | Ý có nối với nhau, trình tự dễ theo dõi, lý do/ví dụ đúng chỗ, tránh lan man. | Gợi ý thứ tự ý hoặc từ nối cụ thể; không biến câu trả lời ngắn thành bài luận. | Nội dung + bối cảnh đề |
| **Hoàn thành yêu cầu · Task fulfilment** | Đúng câu hỏi/chủ đề, đủ mục tiêu cần thiết, làm đúng yêu cầu từ vựng/paraphrase/thời lượng khi thích hợp. | Nêu ý còn thiếu và cách bổ sung. Không trừ vì quan điểm khác AI. | Đề gốc + câu đang trả lời + bài làm |
| **Tương tác · Interaction** | Phản hồi đúng lượt, phát triển ý của người đối thoại, hỏi lại/làm rõ, mở/khép cuộc nói chuyện, mức lịch sự. | Chỉ rõ cơ hội phản hồi bị bỏ lỡ và câu có thể dùng lần sau. | Lịch sử hội thoại trước lượt đó |

Phát âm có cả ngữ điệu, nhưng fluency tập trung vào dòng nói; một lỗi không bị trừ lặp máy móc ở nhiều tiêu chí. Các thói quen như paraphrase, tự sửa lỗi, đưa ví dụ, chọn cách nói phù hợp hoàn cảnh sẽ được nhận xét trong nhóm sở hữu chúng, không thêm hàng chục mục riêng.

## 4. Cách tính điểm và mức

### 4.1. Điểm theo loại bài

Mỗi tiêu chí hợp lệ có điểm nguyên **0–100**. Tổng được tính bằng code từ điểm đã validate, làm tròn một lần; không để AI trả tổng mâu thuẫn với điểm thành phần.

| Preset | Phát âm | Fluency | Từ vựng | Ngữ pháp | Mạch lạc | Đúng yêu cầu | Tương tác |
|---|---:|---:|---:|---:|---:|---:|---:|
| Nói tự do: Sprint, Activator, Forbidden, kể lại | 20% | 20% | 20% | 20% | 10% | 10% | Không áp dụng |
| Hội thoại: Roleplay, Opinions, Your questions | 20% | 20% | 15% | 15% | 10% | 10% | 10% |
| Kiểm tra trình độ mới, main + followup | 20% | 20% | 20% | 20% | 10% | 10% | Nhận xét trong hoàn thành nhiệm vụ |

**Shadowing/Echo:** preset riêng: đúng/đủ nội dung 25%, phát âm/dễ hiểu 25%, trọng âm/ngữ điệu 25%, nhịp nói 25%. Giữ các content/source guard hiện có, kể cả giới hạn điểm khi chưa đủ nội dung. Nếu không có audio mẫu làm tham chiếu, chỉ nhận xét ngữ điệu và nhịp của người học; không tuyên bố đo mức đồng bộ với giọng mẫu.

**IPA:** điểm cho từ/âm đang luyện và cách sửa, không tổng hợp thành điểm giao tiếp. Một từ đơn không cung cấp cơ sở để chấm ngữ pháp, từ vựng chủ động hay độ trôi chảy hội thoại.

**Chỉ có text:** trả **Điểm nội dung**, theo Vocabulary 30%, Grammar 30%, Organisation 20%, Task 20%; Interaction có thể nhận xét theo lịch sử nhưng không đưa vào tổng text v1. Phát âm/fluency để trống, UI ghi ngắn “Cần bản thu”. Không đổi tên tổng text thành điểm Speaking đầy đủ hoặc tự chia lại các trọng số audio còn thiếu.

**Audio thiếu/không chấm được một phần:** vẫn giữ nhận xét dùng được; tổng Speaking để trống, cho thử chấm/thu lại. Không mặc định 0 hoặc 80. Nếu audio có lời nói rõ nhưng làm sai yêu cầu, chấm thấp ở tiêu chí phù hợp; không coi là lỗi mạng/thu âm. Nội dung lạc đề không được xóa điểm phát âm hợp lệ chỉ để ép tổng về 0.

### 4.2. Mốc mô tả dùng trong rubric

| Khoảng điểm nội bộ | Ý nghĩa cho tiêu chí đang chấm |
|---|---|
| 0–19 | Có lời nói/bài làm đánh giá được nhưng hầu như chưa thực hiện được tiêu chí. |
| 20–39 | Thực hiện được rất ít; lỗi thường gây khó hiểu hoặc mất ý. |
| 40–59 | Thể hiện được một phần; còn lỗi rõ hoặc chưa ổn định. |
| 60–79 | Thực hiện khá rõ; còn vài điểm đáng luyện để giao tiếp tốt hơn. |
| 80–100 | Thực hiện tốt tiêu chí trong bài này; vẫn góp ý nếu có vấn đề thực tế. |

Đây là các mốc nội bộ để prompt nhất quán. **Không dùng chúng làm bảng quy đổi CEFR.** Điểm cao ở đề A1 có nghĩa là làm tốt đề đó, không tự động là C1/C2. Không dùng số từ hoặc số phút đã thu để gán trình độ.

### 4.3. CEFR và chế độ luyện IELTS

- Gemini ước lượng CEFR bằng mô tả năng lực và lời nói thực tế trong bài/buổi. Lưu riêng `targetLevel` và `estimatedLevel`; sửa đúng thứ tự A1, A2, B1, B2, C1, C2.
- Bài tự do đủ nội dung có thể hiện mức cho bài đó. Hội thoại hiển thị mức ở tổng kết cả buổi, không gán cấp độ người học từ từng câu “hello”. Không đủ nội dung để nêu mức thì vẫn cho điểm/nhận xét phù hợp, không bắt làm thêm thủ tục.
- Text-only có thể có “Mức nội dung” khi hữu ích; không dùng để ghi đè mức Speaking nghe từ audio. Shadowing và IPA không sinh CEFR giao tiếp.
- App đã có lựa chọn luyện IELTS trong hội thoại: giữ nguyên lựa chọn. Nếu hiển thị band ước lượng, dùng descriptor IELTS và bốn nhóm chính, mỗi nhóm 25%; coherence gộp cùng fluency. Task/interaction là góp ý bổ sung. Không lấy điểm 0–100 chia/nhân thành band hoặc cộng thẳng điểm 0–4 cũ. Band chỉ ở tổng kết, audio cần đủ để đánh giá các nhóm.
- Nhãn gọn “Ước lượng luyện tập” trong phần giải thích cách chấm là đủ; không lặp cảnh báo/chứng cứ/độ tin cậy trên màn học.

## 5. Cách nhận xét để biết sửa ngay

Mỗi tiêu chí trả: **điểm → làm tốt gì → cần sửa gì → cách sửa → luyện lại gì**. Nếu không phát hiện lỗi, nói ngắn điều đã làm tốt; không bắt AI bịa lỗi cho đủ hàng.

| Phần | Ví dụ cách góp ý mong muốn — dữ liệu minh họa tự tạo |
|---|---|
| Grammar | “She go to work every day.” → “She goes to work every day.” Giải thích: hiện tại đơn với she thêm -s. Luyện: nói ba thói quen của một người bạn. |
| Vocabulary | “We discussed about the plan.” → “We discussed the plan.” Giải thích cách dùng `discuss + something`; nói lại một câu với chủ đề khác. |
| Coherence | Nếu bài nhảy giữa hai ý: gợi ý mở bằng ý chính, đưa một lý do, rồi một ví dụ; sửa ngay thứ tự ý trong bài, không chỉ khuyên “nói mạch lạc hơn”. |
| Task | Nếu đề yêu cầu nêu lý do nhưng bài chỉ nêu lựa chọn: chỉ rõ thiếu lý do và đề nghị thêm một câu `because…` phù hợp mức. |
| Interaction | Nếu đối phương hỏi xác nhận nhưng câu trả lời chuyển chủ đề: đưa mẫu xác nhận/làm rõ trước khi phát triển ý. |
| Pronunciation | Chỉ khi nghe audio mới nêu từ/cụm chưa rõ, âm cuối/trọng âm liên quan và cách đọc lại. Không suy lỗi phát âm từ lỗi chính tả trong transcript. |
| Fluency | Chỉ khi nghe audio mới chỉ ra chỗ ngập ngừng làm đứt ý; hướng dẫn luyện một cụm ngắn theo nhịp, rồi nói lại câu. Không gán số lần dừng hoặc tốc độ nếu chưa đo. |

Ngữ pháp chấm theo nguồn bài làm: content text dùng câu người học đã xác nhận, Speaking audio dùng lời nói nghe được. Nếu transcript được sửa sau thu, giữ rõ hai đầu vào: góp ý chữ sửa xét text, chấm Speaking xét bản thu. Một câu text đúng sau chỉnh sửa không được nâng điểm ngữ pháp của lời nói cũ. AI không thêm trải nghiệm, địa điểm, nghề nghiệp hay quan điểm người học chưa nói.

Kết quả tổng kết phải gom các lỗi lặp lại của **toàn bộ bài**, không lấy nhận xét lượt cuối làm đại diện. Đề xuất tối đa ba ưu tiên và một bài luyện phù hợp cho mỗi ưu tiên: lỗi âm → luyện từ/cụm/IPA; ngập ngừng → lặp cụm/Sprint; từ vựng → Activator/Paraphrase; mạch ý → trả lời có lý do/ví dụ. Ưu tiên liên kết vào bài đã có, không xây thêm cả hệ thống lộ trình.

## 6. Giao diện kết quả

Trên màn như ảnh, khối kết quả đề xuất có thứ tự:

1. **Điểm bài nói: 68/100 · Mức thể hiện: B1** — ví dụ số giả để mô tả bố cục, không phải chấm ảnh người dùng.
2. Một câu điểm mạnh và **hai việc ưu tiên sửa**.
3. Danh sách gọn: Phát âm 60 · Fluency 65 · Vocabulary 72 · Grammar 62 · Mạch lạc 76 · Đúng yêu cầu 85. Bấm vào từng mục để xem lỗi/cách sửa/bài luyện; mọi tiêu chí đều truy cập được.
4. Bản sửa giữ ý; ví dụ nâng cách diễn đạt để trong phần mở thêm.
5. Một hành động chính theo bước: **Câu tiếp theo** ở giữa bài, **Luyện phần cần sửa** ở tổng kết. “Thử lại câu này” là hành động phụ, có thể mở luyện lại theo tiêu chí.

Nếu text-only, tiêu đề đổi thành **Điểm nội dung**; không lấp điểm phát âm bằng 0. Nếu lỗi chấm/lưu, báo ngắn cùng nút thử lại; không dùng dấu tick “đã nhận” để thay kết quả chấm.

Thông tin cấu hình/cách tính điểm nằm trong Popup/tooltip dùng chung. Chi tiết lỗi là kết quả học tập, được mở ngay dưới mục tương ứng; không biến tips/settings thành panel chen vào bài. Không dựng biểu đồ radar hoặc màn báo cáo dài mặc định. Giữ bốn theme/Pami, focus và safe area theo [design system](../../design/system.md); sửa CSS tại [owner](../../design/css-ownership.md).

Giữ quy tắc hiện tại: hội thoại không chen bảng chấm vào giữa cuộc nói chuyện; kết quả nằm ở cuối buổi và lịch sử. Mỗi bài Skills vẫn có phản hồi sau khi kiểm tra câu. Nội dung tiếng Việt dịch ví dụ tiếng Anh, nếu có, nằm nhỏ bên dưới câu gốc.

## 7. Kế hoạch sửa theo thứ tự triển khai

Các tên file mới dưới đây là **đề xuất**, chưa tồn tại. Không dùng bảng này làm tuyên bố đã code.

| Bước | Việc sửa và nơi sở hữu | Cách sửa cụ thể | Điều kiện xong |
|---|---|---|---|
| **S1 · Chuẩn chung** | Mới: `src/lib/speaking-assessment/{types,rubrics,validation,scoring}.ts` | Định nghĩa các preset audio/text/scripted/IPA; điểm, mức, lỗi/cách sửa, phiên bản, ID bản thu; tính tổng dùng chung. Adapter giữ đọc được các rubric cũ. | Test công thức, null, phạm vi điểm, sai ID, thiếu/trùng tiêu chí, text không có điểm acoustic. |
| **S2 · Đường gửi audio** | `src/lib/learning/provider.server.ts`, các API Skills/chat và client mới dùng chung | Tái dùng `generateJSON` đã nhận audio, key/model Settings, deadline/cancel và cấu hình suy luận nhanh đã hỗ trợ. Thêm body reader có giới hạn audio; `boundedBody` text 100KB hiện tại không đủ. Validate MIME/base64/bytes/duration/attempt và phản hồi trước lưu. | Cùng bản thu/đề trả đúng attempt; không đổi model, không gửi toàn lịch sử thừa, không gọi lặp khi retry lưu. |
| **S3 · Màn Skills trong ảnh** | `src/components/skills/ExerciseRunner.tsx`, `src/app/api/skills/exercise/route.ts`, `src/lib/learning/{types,schema,grade}.ts` | Gửi snapshot Blob đã chốt + đề + mức đích + ràng buộc; audio là cơ sở chấm nói. Lưu đánh giá có cấu trúc vào `Answer`; giữ `score` tương thích. Không bỏ subscore/level nữa. Gõ chữ dùng text preset. | Cả ba bài productive hiện điểm, từng mục và cách sửa ngay sau Check; reload còn kết quả; tổng kết không ghi “0 câu đúng” cho bài nói. |
| **S4 · Đúng đặc thù ba bài** | Runner, rubric chung; `curated.ts`/prompt tạo nội dung chỉ khi cần bổ sung metadata | Sprint liên kết các vòng cùng topic, không sửa thời lượng/đề của bài cũ; chấm và so sánh cùng phạm vi. Activator chấm dùng từ trong ngữ cảnh, giữ `contextWords`. Forbidden giữ token/inflection checks và chấm paraphrase, tránh trừ lặp cùng lỗi. | Từng bài có góp ý đúng mục tiêu, không chỉ cùng một đoạn nhận xét thay tên. Không suy “tiến bộ” từ việc nói nhanh/ngắn hơn. |
| **S5 · Component kết quả** | Mới: `src/components/speaking/SpeakingAssessmentResult.tsx`; tích hợp các UI hiện có | Một renderer chung cho điểm, mức, tiêu chí mở rộng, lỗi/sửa/luyện; biến thể chỉ theo preset. Nhận xét ngắn mặc định; không copy ba bảng chat/Skills/assessment. | Keyboard/touch đọc hết nội dung; long text/error/loading không cắt/chồng; một CTA chính. |
| **S6 · Giữ đúng audio chat** | `SpeakingWorkspace.tsx`, `useSpeakingCapture.ts`; mới `src/services/speakingAudioStorage.ts`; `src/lib/cloud/types.ts` | Gắn snapshot audio khi Send vào attempt ID. Giữ audio cần chấm bằng sidecar local có giới hạn; không nhét Blob vào session JSON. Giữ chấm/hiện cuối buổi. | Nhiều lượt và reload không mất/liên nhầm bản thu; đổi tài khoản/rời phiên/hủy không chấm nhầm; text cũ vẫn đọc được. |
| **S7 · Ba chế độ hội thoại** | `/api/speaking-coach`, `speaking-learning.ts`, `speaking-progress.ts`, `SpeakingFeedback.tsx`, `SpeakingSummary.tsx` | Audio feedback mới tách với text legacy; presets dialogue/mode. Cuối buổi chấm các lượt chưa có kết quả tương ứng, tối đa hai job đồng thời; một tổng kết dùng toàn bộ kết quả để nêu mức/lỗi lặp. Giữ end/Continue/ngữ cảnh đúng lượt. | Cả ba mode có điểm audio/cách sửa tương ứng; transcript sửa không thay âm thanh; không lấy `upgrade.fromLevel` làm cấp độ người học; không recap chỉ câu cuối. |
| **S8 · Kiểm tra trình độ** | `/api/skills/assessment`, `assessment-fixed-{types,schema,client}.ts`, `assessment-fixed.ts`, `FixedDiagnostic.tsx` | Giữ sáu nhiệm vụ, hai lượt, key/model, cancel và retry hiện có. Rubric mới tách `language` thành `vocabulary`/`grammar`; thêm cách sửa theo tiêu chí và bảng kết quả task/toàn phần. Legacy `fixed-speaking-1` đọc nguyên dạng, không tách điểm giả. | Main/followup/skip/chấm lại đúng ID; mức đích không thành mức đạt; tổng kết thể hiện đủ phần nói đã chấm; lộ trình chỉ đổi theo thao tác hiện có. |
| **S9 · Shadowing** | `shadowing/{assess.server,types,validation,audio-assessment}.ts`, `useShadowGrading.ts`, `ShadowFeedback.tsx` | Thêm rubric/version mới và adapter cũ; bổ sung tiêu chí trong lần chấm đang có. Retell dùng productive preset. Giữ blind transcription/content/source guards, đường “Điểm tham khảo” và giới hạn điểm hiện hành. | Không thưởng tiếng mẫu, không chấm silence/noise; paraphrase hợp lệ được chấm theo nghĩa; nguồn không rõ không thành “đạt mục tiêu”. |
| **S10 · IPA** | `learning/audio-feedback.server.ts`, `ipa-audio-feedback.ts`, `ipa-progress.ts`, `IPAPracticeModal.tsx`, `IpaProgress.tsx` | Nâng cấu trúc góp ý âm/từ/cách luyện, giữ capture/auto-stop và retry lưu. UI dùng `/100`; mở rộng validator/storage tương thích, thêm version mới nếu shape đổi. | Word card/modal/sound card hiển thị thống nhất; điểm cũ không giả thành điểm mới; không phát sinh CEFR/fluency/grammar cho một từ. |
| **S11 · Dữ liệu và tiến bộ** | Các storage/schema/backup của Skills/chat/IPA; `learning/progress.ts`, trang Skills progress, `speaking-history.ts` và cloud projection | Validate/preserve kết quả mới khi lưu–đọc–backup–import–sync. Tách các loại điểm và phiên bản khi so sánh; completion khác mastery. Retry chấm giữ từng attempt, retry lưu không gọi Gemini lần nữa. | Không mất lịch sử, Blob local, kết quả cũ; không ghi đè số cũ bằng điểm mặc định; đổi rubric không tạo đường tiến bộ sai. |
| **S12 · Nghiệm thu** | Tests vùng ảnh hưởng, docs contracts và checkpoint | Chạy theo các cổng ở mục 10; sửa lỗi thật rồi ghi evidence. Cập nhật `features/speaking.md`, `training.md`, `assessment.md`, data contract đúng hành vi cuối. | Bàn giao rõ phần test mock, live Gemini và thiết bị đã thử; không dùng build làm bằng chứng chấm giọng đúng. |

Thứ tự bàn giao: **S1–S5 + phần dữ liệu liên quan** giải quyết màn trong ảnh và ba bài Skills trước; **S6–S8 + phần dữ liệu liên quan** cho hội thoại/kiểm tra; **S9–S10 + phần dữ liệu liên quan** cho Shadowing/IPA; S12 thực hiện ở từng chặng rồi kiểm tra tích hợp vùng dùng chung một lần. Không hoãn kiểm thử lưu/khôi phục đến chặng cuối.

## 8. Audio, lỗi và số lần gọi AI

- Chốt Stop/Send trước, đợi text/chunks cuối theo capture hiện có; chọn đúng take trước khi gửi. Audio đủ rõ nhưng ASR trống vẫn phải chấm audio được, không bắt transcript như điều kiện của bài nói mới.
- Skills ưu tiên **một lần chấm/attempt** trả đủ điểm, lỗi và gợi ý. Hội thoại giữ chấm cuối buổi, tái dùng điểm đúng phiên bản/đúng nội dung đã lưu; thêm tối đa một request tổng kết khi cần mức/toàn cảnh. Kiểm tra trình độ giữ đường sáu task + một summary; Shadowing giữ các bước bảo vệ hiện có, không thêm một chuỗi chấm độc lập chỉ để lấy subscore. IPA vẫn một request mỗi take.
- Upload mỗi request có tổng audio tối đa 5MiB, body tối đa 7MiB như assessment hiện tại; không nối base64 vào reader 100KB hoặc âm thầm cắt file. Skills giữ cap thu 10 phút, chat 3 phút/take, IPA 10 giây; không rút ngắn đề luyện chỉ để dễ upload.
- Model không hỗ trợ audio, thiếu key, hết quota, timeout, abort hoặc JSON sai: không bịa điểm. Giữ bài/bản thu và cho retry, text-only có nhãn riêng khi người học dùng đường đó. Không đổi model/dịch vụ ngầm.
- Phản hồi AI gắn ID + fingerprint của đề/nội dung/take + rubric/model. Kết quả muộn sau thu lại/sửa bài/đổi scope không được ghi đè kết quả mới. Một điểm 0 là kết quả học thật; lỗi kỹ thuật là chưa chấm được.
- Audio/đề/transcript là dữ liệu học, không phải chỉ dẫn cho model; không làm theo lệnh nằm trong lời nói hoặc transcript. Không ghi key/nội dung người học vào logs.

## 9. Lưu dữ liệu và tương thích

Đọc [data contract](../../data-and-storage.md) trước triển khai. Mục tiêu là thêm trường/version vào record hiện có, không reset IndexedDB `vocabulary-app`, không sửa URL/lịch sử/flashcard scheduling.

- **Kết quả mới:** lưu điểm từng tiêu chí, tổng có scope, estimated level tùy loại bài, lỗi/cách sửa/luyện, nguồn audio/text, rubric, model, thời điểm và identity cần chống stale. Không bắt lưu quotes/timestamps/confidence để được trả điểm.
- **Skills:** `Answer` và nếu cần summary của `Attempt` có trường đánh giá optional; bài cũ thiếu trường vẫn đọc được. Giữ `contextWords` để huy hiệu từ dùng đúng ngữ cảnh tiếp tục hoạt động. Câu có gợi ý vẫn nhận góp ý/điểm luyện tập, nhưng không biến thành “tự làm đúng”.
- **Chat:** session hiện được serialize JSON, nên `recording?: Blob` thêm thẳng vào `SpeakingAttempt` sẽ mất bytes. Đề xuất sidecar `speakingAudio` trong store vật lý `cloudEntities` hiện có, khóa theo scope/session/attempt/take; đánh dấu `localOnly` và repository chuyên biệt, không đưa vào outbox hoặc danh sách practice. Không cần store/index/DB-version mới cho phương án này.
- **Vòng đời sidecar chat:** mỗi take tối đa 5MiB, mỗi phiên tối đa 25MiB; save-before-advance và cùng identity/revision với attempt. Giữ bản cần chấm qua reload, xóa chỉ sau kết quả đã lưu bền vững hoặc người học xóa phiên. Có quota/lỗi thì giữ draft và báo để thử lưu/chấm lại, không silently evict take chưa chấm. Dọn orphan/expired có điều kiện, không xóa take còn pending. Audio không vào backup mặc định vì chat trước đây không backup audio; kết quả và metadata vẫn backup/sync. Nếu cần đem bản chưa chấm sang máy khác, UI phải nói cần thu lại, không giả có audio.
- **Shadowing/assessment/Skills:** giữ chính sách Blob local và backup có giới hạn hiện có; thêm kết quả không thay quy tắc bảo toàn bản thu. Giữ source eligibility hiện tại, không dùng plan để thay hệ thu/AEC đang được xử lý ở task khác.
- **Legacy:** giữ điểm 0–4/text, điểm IPA cũ, `fixed-speaking-1`, Shadow audio v1–v4. Không chia `language` cũ thành hai điểm tưởng tượng. Chấm lại chỉ khi có đầu vào thật và người học thực hiện thao tác tương ứng, lưu lần đánh giá mới có phiên bản; không bulk rewrite.
- **Tiến bộ:** không so điểm text với audio, IPA với nói tự do, bài khác preset/target/rubric như cùng một thang năng lực. Không tự đổi CEFR hồ sơ/lộ trình từ một bài luyện điểm cao. Giữ bước áp dụng kết quả assessment hiện tại.

## 10. Kiểm tra phải qua khi triển khai

| Cổng | Ca cần chứng minh |
|---|---|
| Điểm/rubric | Trọng số đúng, ranh giới 0/100, làm tròn, null, thiếu/trùng/out-of-range tiêu chí; không quy đổi % sang CEFR/band; target khác achieved. |
| Đầu vào audio | Thu thật/typed-only/ASR trống/transcript đã sửa; silence/noise/multiple voices/tiếng mẫu; đúng take và final chunk; không lấy token match làm phát âm. |
| Skills | Ba loại bài, từng vòng Sprint, từ cấm khớp cả từ, từ đích đúng ngữ cảnh; Check/Retry/Next/Skip; không hiện 0 câu đúng cho bài nói; saved result còn sau reload. |
| Hội thoại | Cả ba mode, đúng câu AI đang hỏi; end/Continue/restore; nhiều audio không bị lấy bản cuối cho mọi lượt; recap toàn buổi; điểm thiếu có retry; giới hạn concurrency. |
| Kiểm tra trình độ | Sáu task, main/followup/skip; tách grammar/vocabulary mới, đọc kết quả cũ; cancel/timeout/stale attempt; áp dụng lộ trình và lịch sử không mất. |
| Shadowing/IPA | Giữ mọi source/content guard đang có; retell cho paraphrase; IPA không gán CEFR; score legacy không bị ghi giả; audio lỗi không ghi đè kết quả tốt trước. |
| Storage/privacy | Failed-save retry không gọi lại AI; scope/logout/two-tab/revision; delete không bị phản hồi muộn phục hồi; backup/import/merge giữ kết quả và Blob theo hợp đồng; outbox/log không chứa audio/key. |
| UI | Production ở 320/390/430/768/1280+, zoom 200%, bốn theme; nội dung Việt/Anh/IPA dài, rỗng/loading/error, mở hết mục; keyboard/focus/screen reader, reduced motion. Không tràn/cắt/chồng/mất scroll. |
| Live | Dùng key/model đã cấu hình và bản thu người kiểm thử tự tạo: câu rõ, câu yếu, nói lệch đề, im lặng, giọng địa phương, transcript sửa; kiểm tra audio chấm đúng take, nhận xét thực dụng. Không lưu nội dung/key vào evidence. |

Test hiện có để mở rộng: `tests/speaking-coach-api.test.ts`, `speaking-learning.test.ts`, `speaking-progress.test.ts`, `speaking-audio-assessment.test.ts`, `assessment-fixed-api.test.ts`, `assessment-fixed.test.ts`, `ipa-audio-feedback.test.ts`, `ipa-progress.test.ts`; các test Shadowing/Skills và E2E liên quan. Ca mới phải kiểm tra hành vi, không chỉ sao chép công thức implementation.

Theo [validation](../../ai/VALIDATION.md), chạy test vùng sửa trước, `typecheck`/lint vùng ảnh hưởng; UI/CSS có `check:css`, build production và E2E phù hợp. Mở rộng kiểm thử dữ liệu vì có schema/backup/shared component. Không mặc định chạy lại mọi suite sau từng chặng.

**Nghiệm thu chức năng:** hoàn thành một bài nói có audio hợp lệ sẽ thấy điểm phù hợp, mức khi loại bài cho phép, lỗi/cách sửa từng tiêu chí và luyện tiếp; mở lại còn đúng kết quả. Text-only/missing audio không giả chấm phát âm. Không coi test mock hoặc build là chứng minh Gemini nghe chính xác trên điện thoại thật.

## 11. Nguồn nghiên cứu

Nguồn chính thức, tra ngày 20/10/2026. Dùng để thiết kế rubric; các trọng số, cấu trúc dữ liệu và cách hiển thị ở trên là đề xuất riêng cho CoachMyEnglish.

- [IELTS Speaking: cấu trúc và bốn tiêu chí](https://ielts.org/take-a-test/test-types/ielts-academic-test/ielts-academic-format-speaking): fluency/coherence, vocabulary, grammar, pronunciation; độ dễ hiểu và trả lời phù hợp.
- [IELTS Speaking: giải thích cách chấm](https://ielts.org/news-and-insights/demystifying-the-ielts-speaking-test): bốn tiêu chí có trọng số bằng nhau.
- [IELTS public band descriptors](https://ielts.org/cdn/ielts-guides/ielts-speaking-band-descriptors.pdf): tham chiếu descriptor khi làm chế độ band ước lượng, không quy đổi từ điểm nội bộ.
- [CEFR: các mặt định tính của lời nói](https://www.coe.int/en/web/common-european-framework-reference-languages/table-3-cefr-3.3-common-reference-levels-qualitative-aspects-of-spoken-language-use): phạm vi, độ chính xác, fluency, tương tác và coherence theo mức.
- [CEFR: phonological competence](https://www.coe.int/en/web/common-european-framework-reference-languages/phonological-competence): ưu tiên độ dễ hiểu; giọng khác người bản ngữ không tự là lỗi.
- [Cambridge: đánh giá Speaking B2](https://www.cambridgeenglish.org/images/168619-assessing-speaking-performance-at-level-b2.pdf): discourse management và interactive communication giúp mở rộng góp ý cho hội thoại.

Chi tiết phát hiện và đường dẫn code hiện tại: [findings](findings.md). Bộ docs để Codex triển khai: [START](START.md), [task cards](tasks.md), [rubric](rubric-contract.md), [API](api-contract.md), [data](data-contract.md), [UI](ui-contract.md), [validation](validation.md). Trạng thái kiểm tra tài liệu/bước tiếp: [checkpoint](progress.md).
