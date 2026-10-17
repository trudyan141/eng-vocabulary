# Plan nghiên cứu giọng đọc miễn phí cho CoachMyEnglish

**Quyết định hiện tại:** tối ưu Edge đã giải quyết một phần; người dùng đánh giá tạm ổn. Các hướng khác **pending, làm sau**, không tự triển khai. Xem [ghi chú issue và điều kiện mở lại](../../issues/tts-natural-voice-latency.md); chỉ đọc plan này khi cần nghiên cứu tiếp một hướng liên quan.

Ngày đối chiếu nguồn: **17/10/2026**. Phạm vi ban đầu: nghiên cứu Internet và đọc code. Server được chấp nhận nếu không phát sinh phí. Sau báo cáo, người dùng đã cho phép thực hiện **bước 1: tối ưu và đo lại Edge**; xem [kết quả local](../edge-tts-step1/findings.md). Các hướng đổi provider/dựng server bên dưới vẫn là đề xuất chưa triển khai.

## Kết luận để quyết định

Có những hướng khả thi để giọng đọc vừa tự nhiên vừa phản hồi nhanh hơn. Tuy nhiên, chưa có cơ sở cam kết một dịch vụ cloud **miễn phí không giới hạn, luôn nhanh trên mọi mạng và mọi thiết bị**. Muốn giữ chi phí bằng 0, cần chọn giữa hạn mức miễn phí, khả năng của thiết bị và công sức vận hành.

Đề xuất cho app này:

1. **Kiểm tra đường gọi Edge hiện tại trước.** Có một dịch vụ trung gian trong thư viện đang dùng; chưa nên kết luận độ chậm hoàn toàn do Microsoft.
2. **Thử Gemini Flash TTS và Azure Speech F0** nếu chấp nhận hạn mức. Đây là các ứng viên cloud chính thức; cần đo tốc độ thực tế trước khi chọn.
3. **Thử Kokoro chạy ngay trong trình duyệt** nếu muốn không bị tính tiền theo lượt đọc. Nếu điện thoại không chạy đủ nhanh, thử Pocket TTS/Kokoro trên máy có sẵn hoặc Oracle Always Free.
4. **Listening tạo và giữ âm thanh trước; Roleplay bắt đầu tạo giọng từ câu hoàn chỉnh đầu tiên.** Đây là hướng thiết kế cần kết hợp với bất kỳ bộ giọng nào.

Đây là thứ tự thử nghiệm đề xuất, chưa phải quyết định đổi provider mặc định.

## Những gì đã tìm thấy trong app

### Edge đang đi qua một trạm trung gian

Đường gọi trong bản dependency đang cài là:

```text
App → API hiện có của app → dịch vụ bun.hocgin.top → âm thanh trả về
```

App dùng `@hocgin/edge-tts@1.0.30`. Hàm mà app gọi chuyển tiếp nội dung sang dịch vụ trên; đoạn kết nối trực tiếp Microsoft có trong package nhưng không phải nhánh đang được chọn. Đã xác nhận đường gọi bằng một phép thử giả, chặn toàn bộ yêu cầu mạng; không gửi nội dung học hay gọi dịch vụ thật.

**Ý nghĩa:** thêm một nơi có thể chậm, xếp hàng hoặc mất kết nối. Chưa đo riêng từng chặng nên chưa thể nói bỏ trạm trung gian sẽ nhanh hơn bao nhiêu. Bước thử đầu tiên nên so sánh đường hiện tại với đường trực tiếp hoặc API chính thức, trên cùng câu và cùng điều kiện mạng.

### App đã có một số tối ưu, nhưng vẫn phải chờ

- Đã lưu âm thanh để dùng lại; với Edge, việc ghi bản lưu không chặn phát.
- Với văn bản dài, đã chia đoạn mở đầu ngắn và chuẩn bị trước một đoạn tiếp theo trong lúc đang đọc. Vì vậy, “thêm cache/chia đoạn” đơn thuần sẽ lặp lại việc đã làm.
- Mỗi đoạn vẫn phải được nhận đủ âm thanh rồi mới phát. Đây chưa phải nhận tới đâu phát tới đó.
- Bài Dictation tạo bằng AI đang gọi đọc lần lượt từng câu. Chuẩn bị đoạn kế tiếp bên trong một câu dài chưa đồng nghĩa với chuẩn bị **câu kế tiếp của bài**.
- Roleplay đã hiển thị chữ dần khi AI trả lời, nhưng chỉ bắt đầu gọi đọc sau khi nhận xong phản hồi. Có cơ hội cho khâu tạo giọng chạy sớm hơn; cần giữ nguyên kiểm tra phản hồi, dừng/hủy và tránh đọc lặp.

Một lần đo cũ ngày 15/10 ghi nhận đoạn mở đầu 201 ký tự mất khoảng 3,2–11,8 giây qua dependency này. Đó là bằng chứng lịch sử cho thấy thời gian dao động; **không phải số đo mới, cũng không tách được độ trễ của Microsoft với trạm trung gian**. Xem [điều tra cũ](../tts-speed-investigation/findings.md).

## So sánh các phương án

Các nhận xét về chất giọng là lý do để đưa vào thử nghe, chưa phải kết quả nghe so sánh trên thiết bị của người dùng.

| Phương án | Miễn phí theo cách nào? | Lợi ích chính | Đổi lại điều gì? | Ưu tiên |
|---|---|---|---|---|
| Tối ưu đường Edge hiện tại | Không mua API; dùng backend app đang có | Giữ giọng đang thích, giảm phần chờ do cách tích hợp nếu đo xác nhận | Vẫn phụ thuộc dịch vụ online và khả năng thay đổi của giao thức | Kiểm tra đầu tiên |
| Gemini Flash TTS | Gói API miễn phí, có hạn mức | Điều khiển cách đọc, có phát âm thanh dần | Quota/quyền truy cập tùy tài khoản; tốc độ phải đo | Nên thử |
| Azure Speech F0 | 500.000 ký tự Neural/tháng | API chính thức, có công cụ giảm độ trễ và điều khiển giọng | Cần tài khoản Azure, hạn mức tháng và số yêu cầu | Nên thử |
| Cloudflare Workers AI | 10.000 Neurons/ngày trên Free | Không tự vận hành máy; có Aura-2 và MeloTTS | Hạn mức khác nhau rất lớn theo model | Ứng viên phụ |
| Kokoro/Kitten chạy trong trình duyệt | Không có hóa đơn API hay thuê máy TTS | Không chờ mạng khi mô hình đã sẵn sàng | Tải ban đầu, RAM, pin và tốc độ tùy điện thoại | Nên thử |
| Pocket TTS/Kokoro trên máy có sẵn | Không phí API/thuê server | Chủ động bộ giọng; điện thoại không phải xử lý mô hình | Máy phải bật; vẫn dùng điện và Internet | Hợp dùng cá nhân |
| Pocket TTS/Kokoro trên Oracle Always Free | Máy chủ nằm trong hạn mức miễn phí | Có thể phục vụ điện thoại từ xa | Khó lấy máy khi hết tài nguyên, tự quản lý, có thể bị thu hồi khi ít dùng | Thử sau |
| Giọng tốt có sẵn của hệ điều hành | Không phí API | Nhẹ, thuận tiện nếu trình duyệt truy cập được giọng đó | Không đồng đều giữa thiết bị; không mở được mọi giọng Premium | Giữ làm lựa chọn |

### 1. Gemini Flash TTS: đáng thử vì app đã dùng Gemini

Google đang liệt kê gói miễn phí cho một số model Flash TTS, gồm `gemini-3.8-flash-tts`, `gemini-3.8-flash-lite-tts` và `gemini-3.1-flash-tts-preview`. Việc app dùng Gemini tạo chữ không tự làm giọng Gemini xuất hiện; vẫn cần tích hợp riêng và kiểm tra model được phép dùng. Chỉ dùng dự án thực sự ở Free tier để đáp ứng yêu cầu không phát sinh tiền. [Bảng giá Gemini](https://ai.google.dev/gemini-api/docs/pricing).

Tài liệu hiện tại hỗ trợ điều khiển cách đọc và phát âm thanh dần. Như vậy đây là ứng viên cho cả bài nghe diễn cảm lẫn phản hồi hội thoại. Cần thử xem câu đầu đến đủ nhanh hay không; chữ “low latency” trong giới thiệu chưa chứng minh tốc độ tại Việt Nam. [Tài liệu tạo giọng](https://ai.google.dev/gemini-api/docs/speech-generation).

Không chốt quota bằng một con số lấy từ bài hướng dẫn cũ: Google yêu cầu xem hạn mức thực của dự án trong AI Studio và không bảo đảm công suất thực tế luôn bằng hạn mức niêm yết. [Hạn mức Gemini](https://ai.google.dev/gemini-api/docs/rate-limits). Gói miễn phí có điều kiện sử dụng dữ liệu khác gói trả phí; việc gửi nội dung sang TTS mới cần được thể hiện rõ trong lựa chọn provider.

**Đánh giá:** ứng viên thử sớm cho nhu cầu có cảm xúc. Không mặc định coi là thay Edge sẽ lập tức nhanh hơn.

Còn một hướng lớn hơn là **Gemini Live**, để AI nghe–nói trực tiếp thay vì tạo câu chữ rồi gọi một bộ TTS rời. Google có model Live ở Free tier; quyền/quota vẫn phải kiểm tra. Đây là ứng viên thử riêng cho Roleplay nếu muốn hội thoại tự nhiên hơn, nhưng phải thiết kế lại phần mic, lượt nói, bản chữ và lưu phiên. Không nên gộp vào một lần tối ưu giọng nhỏ. [Khả năng Live API](https://ai.google.dev/gemini-api/docs/live-api/capabilities), [giá theo model](https://ai.google.dev/gemini-api/docs/pricing).

### 2. Azure Speech F0: đường chính thức để thử giọng Microsoft

Azure niêm yết **500.000 ký tự Neural miễn phí mỗi tháng** ở F0. Đây là gói miễn phí theo hạn mức, khác việc dùng tiền khuyến mại vài tuần. Cần kiểm tra điều kiện tài khoản/subscription và chọn đúng resource F0; không coi mọi giọng HD hay mọi tính năng đều nằm trong gói này. [Giá Azure Speech](https://azure.microsoft.com/en-us/pricing/details/speech/).

F0 giới hạn **20 yêu cầu trong 60 giây**. Chia một câu thành quá nhiều mẩu hoặc phục vụ nhiều người cùng lúc có thể chạm giới hạn này. [Quota Azure Speech](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/speech-services-quotas-and-limits).

Azure có hướng dẫn phát ngay từ phần âm thanh đầu và chuẩn bị kết nối trước. Một số voice hỗ trợ phong cách đọc, nhấn giọng và nhịp điệu qua SSML. Chọn giọng thực sự có quyền dùng rồi thử nghe, không suy ra mọi voice mang tên tương tự Edge sẽ có cùng quyền/tính năng. [Giảm độ trễ](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/how-to-lower-speech-synthesis-latency), [điều khiển giọng](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/speech-synthesis-markup-voice).

**Đánh giá:** đáng thử cho dùng cá nhân nếu hạn mức đủ. Không cần dựng máy inference riêng.

### 3. Cloudflare: tiện, nhưng phải chọn đúng model

Workers AI Free có **10.000 Neurons/ngày**, dùng chung cho các model trong tài khoản; vượt hạn mức trên Free thì yêu cầu thất bại và phải nâng gói mới dùng thêm. Theo bảng quy đổi hiện tại, nếu toàn bộ quota chỉ dùng Aura-2 thì tương đương khoảng **3.666 ký tự/ngày**; MeloTTS tương đương khoảng **537 phút âm thanh/ngày**. Đây là phép tính từ bảng giá, chưa tính tài nguyên dùng cho model khác hay giới hạn khác của nền tảng. [Giá và hạn mức Cloudflare](https://developers.cloudflare.com/workers-ai/platform/pricing/).

Aura-2 được mô tả có nhịp đọc, biểu cảm theo ngữ cảnh và trả luồng âm thanh. MeloTTS có chi phí quota thấp hơn nhiều nhưng cần nghe so sánh riêng; không suy ra hai giọng có chất lượng ngang nhau. [Aura-2](https://developers.cloudflare.com/workers-ai/models/aura-2-en/), [MeloTTS](https://developers.cloudflare.com/workers-ai/models/melotts/).

**Đánh giá:** MeloTTS đáng thử nếu dùng nhiều; Aura-2 hợp một phép thử ngắn hoặc nhu cầu ít. Giữ gói Free, không tự bật trả phí khi hết quota.

### 4. Chạy ngay trên thiết bị: hướng tránh phụ thuộc quota

**Kokoro** có thư viện chạy hoàn toàn trong trình duyệt và nhận văn bản dần để tạo các đoạn âm thanh. Model có giấy phép Apache 2.0. Đây là ứng viên đầu tiên cho tiếng Anh khi muốn không thuê server TTS. [Kokoro.js](https://raw.githubusercontent.com/hexgrad/kokoro/main/kokoro.js/README.md), [model gốc](https://huggingface.co/hexgrad/Kokoro-82M).

Lần đầu phải tải mô hình: bản nén phổ biến khoảng **92,4 MB**, bản đầy đủ **326 MB**, chưa tính tệp giọng và bộ chạy. Không nên hứa một con số tải nhỏ duy nhất cho mọi thiết bị; bản chạy nhanh và chất lượng tốt cần được chọn qua thử nghiệm. [Các tệp Kokoro ONNX](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/tree/main/onnx).

**KittenTTS 0.8** có bản nano nén khoảng **25 MB**, phù hợp đưa vào thử khi điện thoại gặp khó với Kokoro. Cần chọn đúng dòng nhẹ: KittenTTS 2 mới là dòng lớn hơn, khoảng 506 MiB ở bản nhỏ, và có tính năng biểu cảm riêng. Không gán tính năng của bản 2 cho bản nano 0.8. [Các dòng KittenTTS](https://github.com/KittenML/KittenTTS).

“Chạy trên máy” vẫn có chi phí pin, RAM và thời gian chuẩn bị. Cần chỉ tải khi người học chọn chế độ này, giữ mô hình sẵn trong buổi học và báo rõ trạng thái sẵn sàng. Sau khi tải đủ có thể tạo giọng không cần gọi cloud; điều này không làm phần AI tạo nội dung của app tự trở thành offline.

**Đánh giá:** triển vọng tốt cho chi phí lâu dài; iPhone và Android thật là điều kiện quyết định, không lấy kết quả laptop để cam kết.

### 5. Server miễn phí hoặc máy có sẵn

**Máy đang có:** có thể chạy Kokoro hoặc **Pocket TTS** để điện thoại gửi câu sang đọc. Pocket TTS hỗ trợ CPU và phát âm thanh dần; nhóm phát triển báo khoảng 200 ms tới đoạn đầu và nhanh hơn thời gian phát trên MacBook Air M4. Đó là số liệu của họ trên phần cứng cụ thể, chưa phải kết quả cho máy người dùng hay VM miễn phí. [Pocket TTS](https://github.com/kyutai-labs/pocket-tts).

**Oracle Always Free:** tài liệu hiện tại nêu mức tương đương **2 OCPU, RAM 12 GB** cho tài khoản Always Free; không dùng con số 4 core/24 GB của các bài cũ làm cơ sở. Có trường hợp không tạo được máy vì hết tài nguyên và máy ít dùng có thể bị thu hồi. [Tài nguyên Always Free](https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm).

**Đánh giá:** phù hợp thử bộ giọng mà không bắt điện thoại gánh mô hình. Chỉ chọn Oracle sau khi xác nhận cấp được máy, model chạy đủ nhanh và tài nguyên đều thuộc miễn phí. Không nâng Pay As You Go để giải quyết việc hết máy. Dùng máy có sẵn tránh tiền thuê nhưng vẫn tiêu thụ điện/mạng và phụ thuộc thời gian máy bật.

### 6. Browser native: cải thiện có giới hạn

API trình duyệt cung cấp lựa chọn voice, tốc độ, cao độ và âm lượng; không có nút chuẩn chung để biến mọi giọng thành vui, buồn hay diễn cảm. Sửa dấu câu có thể giúp ngắt nghỉ nhưng không thay được năng lực của bộ giọng. [Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisUtterance).

Giọng browser có thể là giọng trên máy hoặc giọng online, vì vậy không phải giọng browser nào cũng tức thì/offline. Trên WebKit có báo cáo chưa hiển thị đủ giọng đã tải; cài Ava Premium không bảo đảm website dùng được. App đã có công cụ kiểm tra danh sách giọng thật. [Giọng local/online](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisVoice/localService), [báo cáo WebKit](https://bugs.webkit.org/show_bug.cgi?id=290497).

**Đánh giá:** nên giữ cho từ ngắn hoặc người thích độ phản hồi hiện có. Không đầu tư tiếp vào chỉnh pitch/dấu câu với kỳ vọng đạt chất giọng AI diễn cảm.

## Những hướng chưa nên chọn làm nền tảng chính

| Hướng | Vì sao chưa phù hợp mục tiêu này? |
|---|---|
| Hugging Face CPU Spaces | Tài liệu hiện tại yêu cầu gói trả phí để tạo Gradio/Docker compute thông thường, dù CPU Basic không tính tiền theo giờ. Không còn có thể mặc định gọi đây là server miễn phí cho tài khoản mới. [Spaces](https://huggingface.co/docs/hub/spaces-overview). |
| Hugging Face ZeroGPU | Có ngoại lệ miễn phí cho tài khoản đủ điều kiện, nhưng tài khoản Free có 5 phút GPU/ngày và hàng đợi. Hợp thử model/tạo bài nghe trước hơn hội thoại liên tục. [ZeroGPU](https://huggingface.co/docs/hub/spaces-zerogpu). |
| Render Free | Ngủ sau 15 phút không có truy cập, khởi động lại khoảng một phút: trực tiếp làm hỏng mục tiêu phản hồi nhanh. [Render Free](https://render.com/docs/free). |
| Supertonic làm lựa chọn mặc định mới | Có bản chạy trên thiết bị, nhưng repository chính thức đã lưu trữ và ngừng phát triển/hỗ trợ. Có thể khảo sát sau nếu các ứng viên khác không đạt. [Thông báo dự án](https://github.com/supertone-oss-archive/supertonic). |
| Thêm thẻ điều khiển cảm xúc tùy ý vào Edge | `edge-tts` ghi rõ dịch vụ hạn chế SSML tùy chỉnh. Tính năng Azure SSML không tự áp dụng được cho đường Edge miễn phí. [Giới hạn Edge](https://github.com/rany2/edge-tts#custom-ssml). |

Không đưa cách luân phiên tài khoản/key để vượt quota vào plan. Các gói tiền khuyến mại có ngày hết hạn cũng không được xem là phương án miễn phí lâu dài.

## Plan tối ưu trải nghiệm trước khi đổi toàn bộ bộ giọng

### Listening: biết trước nội dung thì chuẩn bị giọng trước

Đề xuất chuẩn bị âm thanh cho câu sắp nghe trong lúc người học đọc hướng dẫn hoặc làm câu hiện tại. Giữ lại âm thanh đã tạo để nghe lại không phải xin lần nữa. Với bài mẫu cố định, có thể cung cấp sẵn bản âm thanh đã tạo và kiểm tra chất lượng; cách này không giải quyết các câu Roleplay chưa tồn tại.

Chỉ chuẩn bị số câu cần thiết, tôn trọng voice/tốc độ đã chọn. Nếu đổi giọng hoặc hủy bài phải hủy phần chuẩn bị cũ; chưa tải/tạo xong thì chưa báo bài nghe sẵn sàng. Dữ liệu học, lịch sử và bản sao lưu hiện có phải được giữ nguyên.

**Kỳ vọng:** giảm rõ các lần chờ giữa câu và khi nghe lại. Chưa có số phần trăm cải thiện vì chưa triển khai/đo.

### Roleplay: để AI tạo chữ và bộ giọng làm việc gối nhau

Hiện tại: đợi AI trả lời xong → bắt đầu tạo âm thanh → đợi đủ đoạn → phát.

Đề xuất: AI đã có câu hoàn chỉnh đầu tiên → chuẩn bị/tạo âm thanh câu đó trong lúc AI viết tiếp → phát khi đủ sẵn sàng → chuẩn bị câu sau khi câu trước đang đọc.

Nên thử **tạo âm thanh sớm nhưng vẫn chờ xác nhận phản hồi** trước; chỉ phát trước khi toàn bộ phản hồi hoàn tất nếu đã có quy tắc rõ cho luồng bị ngắt/lỗi. Không đọc từng từ rời rạc: sẽ làm giảm nhịp điệu và có thể tăng số yêu cầu. Cần giữ một giọng xuyên suốt lượt nói, không tự đổi từ browser sang Edge giữa câu.

**Kỳ vọng:** người học nghe sớm hơn mà vẫn giữ ngữ điệu theo câu. Không sửa được việc AI chưa tạo ra chữ đầu tiên; phải đo riêng thời gian AI và thời gian bộ giọng.

## Thứ tự thử sau khi người dùng chọn hướng

| Bước | Việc cần làm | Kết quả cần có để quyết định |
|---|---|---|
| 1 | Đo đường Edge hiện tại, tách chờ AI/chờ âm thanh/chờ phát; so sánh đường không qua trạm trung gian | Biết nút thắt nằm ở đâu và có nên giữ giọng Edge |
| 2 | Thử nghe ngắn Gemini Flash TTS, Azure F0 và Kokoro trên cùng bộ câu; chỉ thêm Cloudflare nếu quota/tài khoản phù hợp hơn | Chọn 1–2 ứng viên theo tai nghe và độ chờ thực tế |
| 3 | Thử chuẩn bị trước cho Listening và tạo giọng sớm cho Roleplay bằng ứng viên thắng | Chứng minh thay đổi giải quyết đúng hai trải nghiệm |
| 4 | Nếu điện thoại chạy model chậm hoặc quota cloud không đủ: thử Pocket TTS/Kokoro trên máy có sẵn; Oracle sau đó | Xác nhận có phương án server thật sự miễn phí và đủ nhanh |
| 5 | Chỉ tích hợp chính thức phương án đạt tiêu chí | Một mặc định đơn giản, lựa chọn khác trong Settings, lỗi/hết quota được báo rõ |

Không cần triển khai tất cả provider. Dừng nhánh thử nếu giọng không hợp tai, điều kiện miễn phí không đạt hoặc thiết bị chạy không ổn.

### Tiêu chí thử dễ hiểu

- **Chất giọng:** cùng khoảng 10 câu tiếng Anh gồm câu hỏi, câu dài, vui/ngạc nhiên, số và tên riêng; nghe không nhìn tên provider để chọn. Ưu tiên phát âm đúng và nhịp tự nhiên, không chỉ giọng nghe “mượt”.
- **Tốc độ:** mục tiêu thử là bắt đầu nghe trong khoảng 1 giây sau khi câu đã sẵn sàng ở máy/kết nối đã chuẩn bị; 95% lượt dưới 2 giây. Đây là mục tiêu lựa chọn, không phải kết quả hay cam kết. Tách riêng lần đầu tải mô hình/đánh thức server với các lượt sau; ghi cả chờ từ lúc gửi câu Roleplay.
- **Độ đều:** thử khoảng 50 lượt ngắn trên mỗi ứng viên còn lại; ghi lần chậm/lỗi và khoảng ngừng ngoài ý muốn giữa câu. Mẫu này dùng để sàng lọc, không bảo đảm mọi thời điểm sau đó.
- **Thiết bị:** laptop và điện thoại thật, Wi-Fi và mạng di động; kiểm tra mic sau phát, dừng, rời trang, đổi giọng, phản hồi đến muộn và mở lại buổi học.
- **Miễn phí:** xác nhận đúng tier và quota của tài khoản thật trước khi bật. Hết hạn mức phải dừng hoặc cho người học chọn phương án khác; không tự mua thêm, nâng gói hay chuyển sang model tính phí. Giới hạn tải/băng thông/lưu trữ liên quan cũng phải nằm trong phạm vi miễn phí.

## Trạng thái và giới hạn nghiên cứu

Đã đọc đường gọi TTS, Speaking và Dictation hiện hành; đối chiếu nguồn chính thức của model/nền tảng; xác minh trạm trung gian bằng dữ liệu giả. **Chưa nghe so sánh các engine, đo latency live mới, kiểm tra quyền/quota tài khoản hay chạy thử trên điện thoại thật.** Vì vậy báo cáo đề xuất phép thử, không tuyên bố phương án nào đã nhanh hơn trên app.

Điểm bắt đầu tiếp tục: [checkpoint](progress.md). Các file thực thi của app và dependency chưa thay đổi.
