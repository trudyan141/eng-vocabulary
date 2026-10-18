# Kế hoạch tối ưu Speaking — làm chắc chặng 1–3 bằng công cụ hiện có

**Cập nhật 18/10/2026 · Đã được yêu cầu triển khai local chặng 1–3 để dùng thử.**

Bản thử đã có luồng thu/chốt chữ chung, bản thu nghe lại và số đo, cùng phản hồi theo bài. Xem [hướng dẫn test](manual-test.md) và [checklist triển khai](task_plan.md). Kết quả thiết bị thật còn chờ bạn thử; chưa khẳng định tỷ lệ nhận giọng hoặc độ chính xác chấm đã tăng.

## 1. Phạm vi đã chốt

**Làm chặng 1–3 trước: thu ổn định → đo chất lượng và tối ưu tiếp → phản hồi đúng từng loại bài. Không thêm bất kỳ model mới nào trong ba chặng này, trên cả mobile lẫn desktop.**

Giữ bộ nhận giọng tích hợp của trình duyệt và các model/cấu hình chấm phản hồi mà app đang dùng. Tối ưu luồng xử lý, cấu hình thu, cách giữ chữ và cách phản hồi. Không đổi engine, thử model khác, tải model/WASM AI mới hoặc thêm dịch vụ xử lý bên ngoài trong đợt này.

Ưu tiên trình duyệt, người học không cài thêm ứng dụng. Không thêm phí API, gói đăng ký hoặc hạ tầng thuê. Phần AI đang có không được mặc định là miễn phí vô điều kiện: giữ model người dùng đã chọn, không tự chuyển gói tính phí hay tăng số lần gọi để chấm; không dùng được thì báo chưa chấm và giữ bài làm.

**Từ chặng 4 trở đi mới xem xét có cần thêm model hay không**, dựa trên thiếu hụt còn lại sau khi chặng 1–3 được đo và nghiệm thu. Nguồn GitHub đã khảo sát được giữ trong [findings](findings.md) và [research.json](evidence/research.json), không phải danh sách cài đặt cho đợt đầu.

## 2. Các chặng và kết quả mong đợi

| Chặng | Trọng tâm | Kết quả bàn giao |
|---|---|---|
| **1 — Thu ổn định** | Sửa code quản lý micro, chốt chữ, dừng/gửi/hủy và nghe lại. | Nói xong không bị mất đầu/cuối câu, không gửi lặp, không giữ micro sau khi rời bài; nháp được giữ khi có lỗi. |
| **2 — Đo rồi tối ưu tiếp** | Đo chất lượng bản thu và chữ nhận được trên công cụ hiện có, tìm đúng nguyên nhân rồi chỉnh từng phần. | Bảng trước/sau theo thiết bị và loại bài, chỉ ra thay đổi nào giúp ích, giới hạn nào còn do trình duyệt/micro/môi trường. |
| **3 — Phản hồi theo bài** | Tối ưu tiêu chí, dữ liệu gửi chấm và cách giải thích bằng luồng/model hiện có. | Góp ý phù hợp Roleplay, Opinions, Questions, Shadowing, IPA và Skills; không biến lỗi thu/nhận dạng thành lỗi của người học. |
| **4 — Xem xét nâng cấp sau** | Chỉ khi 1–3 đã nghiệm thu: xem phần nào còn thiếu và liệu model mới có giải quyết được không. | Một đề xuất riêng về lợi ích, dung lượng, RAM, độ chính xác và tính miễn phí; có thể kết luận chưa cần thêm model. |
| **5 trở đi — Nếu chọn nâng cấp** | Thử và tích hợp phương án được duyệt từ chặng 4. | Kiểm chứng riêng trên thiết bị thật; không tự đưa model vào app chỉ vì đã khảo sát. |

Chặng 1–3 có nghiệm thu riêng và phải dùng được trước khi bàn đến chặng 4. Không chờ thêm model mới để sửa những vấn đề hiện có.

## 3. Chặng 1 — Làm cho thu và nhận chữ ổn định

Code hiện có đã cho thấy hai tình huống cần xử lý: kết quả chữ cuối bị bỏ sau khi bấm Dừng, và engine sửa phần đầu câu sau lúc đổi con trỏ khiến chữ mới không được cập nhật. Đã tái hiện bằng sự kiện mô phỏng trên hook thật; chưa đo tần suất bằng micro thật. Chi tiết ở [bản kiểm tra](findings.md).

Công việc:

- **Tách Dừng và Hủy.** Dừng để hoàn tất câu thì chờ kết quả cuối trong thời gian giới hạn. Hủy/rời bài thì ngắt ngay và bỏ phản hồi cũ. Bấm Gửi chỉ lấy bản chữ sau khi đã chốt, tránh gửi chữ tạm còn thiếu.
- **Giữ chữ khi engine sửa lại câu.** Chữ tạm thay thế đúng đoạn, không nhân đôi; đổi con trỏ hoặc sửa tay vẫn giữ được phần đang có. Tách chữ máy nghe với phần người học đã chỉnh.
- **Quản lý một lượt micro rõ ràng.** Chặn bấm lặp, kết quả đến trễ và lượt cũ ghi vào bài mới. Dừng/rời trang/tab ẩn phải giải phóng micro và tài nguyên.
- **Thu/nghe lại bằng chức năng sẵn có của trình duyệt.** Giữ bản thu tạm có giới hạn để kiểm tra; đợi file thu hoàn tất trước khi cho nghe lại. Không lưu dài hạn hay upload audio tự động.
- **Phối hợp với giọng đọc mẫu.** Chat và IPA dừng tiếng mẫu trước khi thu. Shadowing nói cùng mẫu giữ luồng riêng vì cần vừa phát vừa thu; không áp cách dừng tiếng mẫu của chat vào chế độ này.
- **Giữ đường tiếp tục khi có lỗi.** Thiếu quyền mic, trình duyệt không nhận chữ hoặc mạng gián đoạn thì giữ nháp; cho nghe lại/nhập chữ khi thiết bị hỗ trợ thu. Không tự tải engine thay thế.

**Điều kiện đạt:** các tình huống mất chữ, dừng/gửi, kết quả trễ, đổi con trỏ, sửa tay, từ chối quyền, rời bài và thu lại có test hành vi; kiểm tra đường gọi chung ở các phần học bị ảnh hưởng. Ghi riêng kết quả mobile/desktop thật, không gọi test mô phỏng là đã chứng minh giọng thật.

## 4. Chặng 2 — Đo chất lượng giọng thu rồi tối ưu tiếp

Ở chặng này, “chất lượng giọng thu” là **máy thu có rõ và nhận đúng điều người học nói không**. Nó không phải điểm giọng hay, giọng bản xứ hoặc phát âm đúng từng âm.

### Đo những gì?

| Nhóm đo | Cần quan sát | Dùng kết quả để làm gì? |
|---|---|---|
| Bản thu | Có tín hiệu không, quá nhỏ, quá lớn/rè, bị mất đầu/cuối, thời lượng, kích thước file. | Chỉnh thời điểm bắt đầu/dừng, giới hạn thu và hướng dẫn vị trí micro. |
| Môi trường | Phòng yên/quạt/TV, tai nghe/loa ngoài, tiếng mẫu lọt mic. | Phân biệt lỗi môi trường với lỗi code; tránh chấm khi nguồn tiếng không rõ. |
| Chữ nhận được | Sai/thiếu/lặp từ, số, tên riêng, phủ định, câu ngắn/dài và chỗ tự sửa. | Phân biệt chữ bị mất do app với chữ engine nghe sai. Không tự sửa ngữ pháp trước khi chấm. |
| Tốc độ và độ ổn định | Thời gian mở mic, đợi chốt chữ, độ trễ khi nói dài, nhiều lượt liên tiếp, dấu hiệu nóng máy/đơ/tải lại. | Giảm xử lý và giữ bộ nhớ có giới hạn; đo lại đúng luồng đã thay đổi. |

Không cần model mới để đo mức tín hiệu, thời gian và lỗi ghép chữ. Tuy nhiên, mức âm lượng không phân biệt chắc chắn tiếng người với quạt/loa; chỉ dùng như dấu hiệu hỗ trợ. Độ tin cậy do trình duyệt trả về, nếu có, cũng không được đổi thành điểm phát âm.

### Vòng tối ưu

1. Ghi số đo nền sau chặng 1 bằng câu luyện không có thông tin riêng tư; người nghe ghi lại điều thực sự nghe được để đối chiếu chữ. Có các tình huống câu ngắn, câu dài, dừng nghĩ, tự sửa và tiếng nền.
2. Phân loại vấn đề: thu âm, code xử lý chữ, trình duyệt/dịch vụ nhận dạng hay môi trường. Ví dụ chữ cuối có trong bản thu nhưng app gửi trước khi chốt thì sửa luồng gửi; không quy thành người học phát âm kém.
3. Chỉnh từng yếu tố bằng API sẵn có: thời điểm thu/dừng, thời gian chờ kết quả cuối, cấu hình khử vọng/lọc ồn nếu trình duyệt hỗ trợ, cách ghép đoạn và giải phóng bộ nhớ. So cấu hình trước/sau; không mặc định lọc ồn càng mạnh càng tốt.
4. Đo lại vùng bị thay đổi trên thiết bị tương ứng. Không giữ thay đổi chỉ vì cảm giác “có vẻ nghe tốt hơn”; ghi rõ có lợi, không đổi hay gây tác dụng phụ.

Bắt đầu với bộ tình huống nhỏ trên Chrome/Edge desktop, Safari iPhone và Chrome Android; ghi thiết bị/browser đã thử, mạng và môi trường để so sánh có ý nghĩa. Khi cần thêm giọng người thật, dùng người tình nguyện và câu luyện đã đồng ý, không tự lấy lịch sử/audio học thật làm dữ liệu nghiên cứu. So cùng bản thu khi có thể; nếu phải thu lại thì ghi rõ đó là các lượt khác nhau, không gọi là thử cùng đầu vào.

**Điều kiện đạt:** có bảng trước/sau, hết lỗi code đã xác nhận, không làm tăng mất chữ/thu nhầm hoặc tăng tải đáng kể trên mobile. Đo và công bố giới hạn còn lại của bộ nhận dạng hiện tại; chưa đạt thì tiếp tục vòng tối ưu trong chặng 2. Không đặt điều kiện phải có một mức tăng độ chính xác giả định mới được hoàn thành.

## 5. Chặng 3 — Tối ưu phản hồi đúng từng loại bài

Dùng luồng phản hồi và model người dùng đang chọn trong app. Tối ưu tiêu chí, prompt, dữ liệu đầu vào và cách hiển thị; không đổi model, thêm bộ chấm âm mới hoặc tự tăng số lần gọi. Chat tiếp tục góp ý khi kết thúc buổi, không khôi phục kiểu chấm liên tục giữa hội thoại.

| Phần học | Phản hồi nên tập trung | Ranh giới cần giữ |
|---|---|---|
| **Roleplay** | Hoàn thành mục tiêu giao tiếp, diễn đạt phù hợp vai, từ/ngữ pháp trong tình huống. | Chấp nhận nhiều cách trả lời; không bắt giống một câu mẫu. Đoạn chữ chưa chắc phải được xác nhận trước khi dùng để chấm. |
| **Opinions** | Quan điểm rõ, lý do, ví dụ phù hợp trình độ và cách nối ý. | Không chấm theo việc đồng ý với quan điểm của AI; cho người học dừng nghĩ, không lấy tốc độ nói làm điểm tốt/xấu. |
| **Your questions** | Trả lời đúng câu hỏi, đủ chi tiết cần thiết và diễn đạt rõ. | Câu ngắn vẫn có thể đạt; tên riêng/từ chuyên ngành không bị tự thay rồi tính thành lỗi của người học. |
| **Shadowing** | Nghe lại bản thu, đối chiếu câu khi có transcript đủ tin cậy, nhận xét khác biệt quan sát được. | Tách đọc lại sau mẫu với nói cùng mẫu. Không thêm ASR/model mới; không có transcript thì không ép đối chiếu chữ. Tiếng mẫu lọt mic thì chưa chấm phần âm. Nhận xét Gemini hiện có vẫn chỉ tuỳ chọn theo đồng ý hiện tại. |
| **IPA / luyện từ** | Nghe mẫu, thu, nghe lại và cho biết bộ nhận dạng có nhận ra từ đích không. | Sửa cách diễn đạt để không gọi độ giống chữ là độ đúng âm. Chưa khẳng định đúng/sai âm cụ thể hoặc “phát âm hoàn hảo”. Điểm cũ giữ nguyên ý nghĩa lịch sử. |
| **Speaking assessment / Skills** | Tiêu chí đúng bài: kể chuyện, dùng từ trong ngữ cảnh, trả lời yêu cầu… | Phân biệt bài nói, bài gõ và chữ đã chỉnh; không suy ra phát âm hay toàn bộ khả năng Speaking từ transcript. |

Phản hồi chung nên có một điều làm tốt, một ưu tiên cải thiện, ví dụ sửa giữ đúng ý và cách luyện lại. Nếu lỗi có thể do thu/nhận dạng, dùng lời giải thích phù hợp như “đoạn này chưa nghe rõ, hãy kiểm tra lại”, thay vì kết luận người học sai.

**Tách ba loại bằng chứng:** bản thu gốc, chữ máy nghe và chữ đã xác nhận/chỉnh sửa. Chữ đã sửa có thể dùng chấm nội dung nhưng không làm thay đổi bằng chứng âm thanh. Chặng 1–3 chỉ đưa số đo âm thanh quan sát được; chưa tạo điểm phát âm, trọng âm, ngữ điệu hoặc fluency âm học mới. Không gộp thành điểm Speaking tổng, không quy đổi sang CEFR/IELTS mới. Thiếu dữ liệu là “Chưa đo/Chưa đủ dữ liệu”, không phải 0 điểm.

**Điều kiện đạt:** kiểm tra đủ các mode với câu ngắn/dài, khác quan điểm, tên riêng, transcript nghe nhầm/chỉnh tay và lỗi dịch vụ. Góp ý đúng tiêu chí, bằng chứng khớp bài, không bịa lỗi âm học. Thiếu cấu hình phản hồi đang dùng thì giữ bài làm và báo chưa chấm; không tự chuyển provider.

## 6. Nghiệm thu chặng 1–3

| Mặt kiểm tra | Bằng chứng cần có |
|---|---|
| Code thu/nhận chữ | Test đúng lỗi trước/sau, đặc biệt kết quả cuối, đổi con trỏ, gửi lặp, hủy và phản hồi trễ. |
| Thu và nhận giọng thật | Bảng chất lượng bản thu/chữ/tốc độ theo thiết bị, môi trường và loại bài; ghi rõ phần chưa thử. Không dùng chỉ số tổng che lỗi nghiêm trọng ở một nhóm máy. |
| Phản hồi | Các bài mẫu có người đọc đối chiếu; phân biệt lỗi nội dung, lỗi nhận chữ và dữ liệu chưa đủ. Không dùng bộ thử phát âm đã hiệu chuẩn làm điều kiện cho việc sửa thu âm đơn thuần. |
| Mobile và tài nguyên | Network/bundle không thêm model, runtime/WASM AI hoặc tải nền; nhiều lượt thu không tích luỹ bộ nhớ không giới hạn. Có kiểm tra dừng/rời bài, tai nghe/loa ngoài và gián đoạn trên máy thật. |
| UI và dữ liệu | Đủ màn thu/chờ/đọc lại/lỗi/tổng kết ở mobile, desktop, zoom 200%, bốn theme; nháp/lịch sử/lưu thất bại/khôi phục vẫn đúng. |
| Miễn phí | Không model/provider mới, không dịch vụ thuê, không tự đổi gói tính phí hoặc phát sinh lượt chấm bổ sung. Các điều kiện mạng/quota của dịch vụ hiện có được giải thích đúng. |

Mỗi chặng kiểm tra vùng ảnh hưởng trước, rồi mới mở rộng theo rủi ro âm thanh/dữ liệu dùng chung. Không đợi đến chặng 5 mới nghiệm thu bản tối ưu không model. Nếu kết quả chưa đủ, ghi phần thiếu và bước tối ưu tiếp theo, không báo đã nhận/chấm chính xác hơn khi chưa có số đo.

## 7. Chặng 4 trở đi — Để sau khi có kết quả thực tế

Chưa tải, cài, chạy thử hoặc benchmark model mới trong chặng 1–3, kể cả chỉ thử riêng trên desktop. Whisper, Transformers.js, Silero, Sherpa, Qwen và các repo chấm âm trong tài liệu nghiên cứu đều nằm ngoài đợt đầu.

Khi 1–3 đã nghiệm thu, dùng số đo để trả lời: vấn đề nào còn do engine hiện tại, người học cần tính năng nào mà code hiện có không làm được, và lợi ích có đáng với dung lượng/RAM không? Khi đó mới lập đề xuất thử model miễn phí, ưu tiên trình duyệt và mobile, không yêu cầu cài ứng dụng khác. Có thể chọn không thêm model nếu lợi ích không đủ.

Muốn đưa ra điểm từng âm hoặc fluency âm học, chặng này mới cần bộ dữ liệu lớn hơn, người nghe độc lập, thang chấm và đánh giá sai lệch theo giọng/thiết bị. Repo nhiều sao, chữ nhận đúng hoặc điểm demo không thay cho kiểm chứng. Giữ số đo dung lượng đã khảo sát ở [findings](findings.md) để đánh giá chi phí tài nguyên sau này; chưa dùng nó để chọn model ngay.

## 8. Dữ liệu và trạng thái kế hoạch

Giữ database `vocabulary-app`, lịch sử, URL, flashcard và điểm cũ. Nếu bổ sung bằng chứng thu/chữ thì theo phiên bản, không ghi đè ý nghĩa kết quả cũ. Chat mặc định dùng audio tạm có giới hạn và xoá khi không còn cần; giữ chính sách bản thu Shadowing hiện có. Không tự đồng bộ hoặc đưa audio vào cloud.

Chặng 1 phải chọn giới hạn thời lượng/dung lượng phù hợp từng loại bài, kể cả Opinions dài. Nháp và audio có trạng thái lưu riêng, chỉ báo đã lưu sau khi hoàn tất; lỗi dung lượng không làm mất chữ. Không ghi credentials, transcript hoặc audio học thật vào log kiểm tra.

Giao diện dùng component chung, một hành động chính theo trạng thái; cài đặt/giải thích nằm trong popup và không đẩy bố cục. Khi sửa UI phải theo CSS ownership, focus, giảm chuyển động và chạy kiểm tra CSS/responsive/theme tương ứng.

Theo yêu cầu của bạn, code chặng 1–3 đã được triển khai local để test. Không thay model/dependency, không tải WASM AI. Chặng 2 đã có công cụ đo và cấu hình thu đối chiếu; việc tối ưu tiếp dựa trên giọng và thiết bị thật còn cần vòng test của bạn. Phản hồi chặng 3 đã chỉnh tiêu chí/đầu vào, nhưng test mô phỏng không chứng minh chất lượng model thật. Chặng 4 chưa triển khai.

### Điều chỉnh sau test IPA

Người dùng yêu cầu Gemini nghe trực tiếp bản thu vì đối chiếu chữ không đủ hữu ích. IPA bổ sung **nhận xét âm thanh theo yêu cầu**, dùng model/key Gemini đã có như Shadowing; đây là một lượt gọi do người dùng chủ động chọn, không tự gửi khi thu xong. Không cần model mới hoặc WASM. Bản thu quá nhỏ/không có transcript vẫn có thể gửi để xin nhận xét, nhưng Gemini phải được phép trả “chưa đủ rõ”. Không hứa miễn phí nếu dự án/key đã bật tính phí; không tự đổi gói/model/dịch vụ. Chi tiết triển khai/test ở [checkpoint IPA](../ipa-gemini-feedback/progress.md).

### Điều chỉnh luồng IPA theo UI tiến độ

Theo góp ý tiếp theo, Thu và chấm nay tự dừng sau từ ngắn rồi gửi tới Gemini; lời giải thích ngắn nằm trước thao tác, bỏ popup đồng ý mỗi từ. Phần trăm là điểm luyện tập AI ước lượng, có nhãn AI, không phải xác suất phát âm đúng. Dưới50đỏ,50–80cam,trên80xanh; lưu theo account và queue đồng bộ; insufficient giữ điểm cũ. Lượt mới không dùng ASR text similarity để tự gán100. [Checkpoint hiện tại](../ipa-gemini-feedback/progress.md) và [cách test](../ipa-gemini-feedback/manual-test.md).
