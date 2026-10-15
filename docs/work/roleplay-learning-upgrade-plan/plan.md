# Kế hoạch nâng cấp Speaking: Roleplay, Opinions và Your questions

Ngày khảo sát: **16/10/2026 · Bản 2, rà đủ ba chế độ**. Đây là đề xuất, chưa triển khai hay cài thêm thư viện. Giữ phong cách Chibi/Pami và bốn giao diện đã duyệt. Bản đầu thiên về Roleplay; bản này bổ sung quy trình, UI, chấm điểm, tiến độ và kiểm tra riêng cho Opinions/Your questions, đồng thời tính lại công sức.

## Đề xuất chính

Nâng cấp thành **một buổi luyện nói ngắn có hướng dẫn**: biết cần nói gì, được nghe rõ, có thời gian nghĩ, nhận một góp ý hữu ích, rồi luyện lại ngay. Thứ tự: **đúng và dễ dùng → phản hồi nhanh → nhận giọng nói ổn định → chấm có căn cứ → hội thoại trực tiếp nâng cao**.

Đợt đầu nên cải tiến ứng dụng hiện tại. Chỉ quyết định thêm dịch vụ nói chuyện thời gian thực sau khi đã đo tốc độ, độ chính xác và chi phí trên thiết bị thật.

| Kiểu bài | Mục đích học | Tiến độ và kết quả riêng |
|---|---|---|
| **Roleplay — Nhập vai** | Giao tiếp trong tình huống | Mục tiêu hoàn thành duy nhất, ứng xử đúng bối cảnh |
| **Opinions — Nêu quan điểm** | Nói rõ ý, lý do và ví dụ; thảo luận khi chọn | Câu hỏi gốc/câu hỏi tiếp, từng lần nói lại và góp ý lập luận/ngôn ngữ |
| **Your questions — Câu hỏi của bạn** | Luyện đúng danh sách do người học nhập | Câu hiện tại, số đã trả lời/bỏ qua, từng lần thử và phần cần ôn |

Micro, nhận giọng nói, giọng đọc, tốc độ, lỗi và bảo toàn dữ liệu dùng chung. Mỗi kiểu bài có quy trình học và tiêu chí nội dung riêng. Xem [kế hoạch chi tiết Opinions và Your questions](opinions-and-questions.md), gồm phát hiện code và bảng kiểm tra cho từng phần.


## 1. Những gì đã thấy trong ảnh và code

| Phát hiện | Tác động với người học | Việc nên làm |
|---|---|---|
| Ảnh hiển thị **4/3 mục tiêu**. Code thêm ID hoàn thành bằng `push`, còn giao diện đếm độ dài danh sách. | Người học không tin tiến độ; có thể báo hoàn thành sai. | Chỉ đếm ID duy nhất thuộc bộ mục tiêu thật; xử lý kết quả lặp, ID lạ, hai request trùng; tiến độ luôn trong 0–100%. Không sửa bằng cách chỉ che số vượt. |
| Lời giới thiệu tình huống chiếm một khối lớn, còn dấu `*` hiện nguyên trong ảnh. | Phải cuộn nhiều trước khi đến câu cần trả lời. | Tách “Bối cảnh / Vai của bạn / Mục tiêu” thành thẻ thu gọn; câu AI nói nằm riêng. Render định dạng nhất quán. |
| Có sidebar lịch sử và điều hướng chính; ô nhập dùng vị trí cố định theo điều hướng chính. | Cột hội thoại hẹp, ô nhập có thể tràn qua khu vực lịch sử, nhất là khi bàn phím mở. | Ô nhập thuộc cột hội thoại, lịch sử mở khi cần; kiểm tra bàn phím điện thoại và safe-area. |
| Mic có thể tự bật sau khi AI nói, kể cả sau lần thử TTS. | Người dùng chưa sẵn sàng vẫn bị nghe; dễ thu tiếng loa/môi trường. | Mặc định “Bấm để nói”; tự nghe lại chỉ khi bật chế độ rảnh tay. Hiển thị rõ trạng thái và nút dừng. |
| Nhận giọng nói hiện dựa vào Web Speech, mặc định `en-US`, có cơ chế restart và timeout im lặng. | Độ ổn định khác nhau theo thiết bị; người mới học ngập ngừng có thể bị cắt câu nếu bật tự gửi. | Cho sửa bản chép lời và tiếp tục nói; hỗ trợ ghi âm rồi gửi nếu nhận trực tiếp không hoạt động; thời gian chờ phù hợp người học. |
| Roleplay gửi **chữ nhận được + confidence**, không gửi bản âm thanh để chấm. Prompt vẫn hướng AI ước lượng phát âm. | Điểm phát âm chưa có căn cứ âm học; nhận nhầm chữ có thể khiến người học bị góp ý sai. | Tách nhận chữ khỏi đánh giá phát âm. Không có âm thanh/không đủ chất lượng thì ghi “Chưa đánh giá”, không tự gán điểm. |
| Điểm tổng hiện là mức đáp ứng so với cấp độ mục tiêu, với trọng số phát âm/từ vựng/cụm từ. | 100/100 có thể chỉ là đạt yêu cầu bài A1, không có nghĩa nói tiếng Anh hoàn hảo. | Đổi nhãn “Mức đáp ứng bài này”; tách khỏi ước lượng trình độ và điểm phát âm. |
| Mỗi lượt chờ JSON gồm câu trả lời, mục tiêu, gợi ý và đánh giá chi tiết; nhánh Edge của Roleplay đợi audio blob đầy đủ. | Có nhiều bước nối tiếp trước khi nghe câu đầu tiên. | Đo từng bước; trả lời ngắn trước, đánh giá chi tiết sau. Không suy ra đã chậm bao nhiêu chỉ từ code. |
| Endpoint TTS hiện có log một đoạn văn bản đầu vào. | Có thể đưa nội dung học riêng tư vào log máy chủ. | Bỏ nội dung văn bản khỏi log; chỉ đo thời gian, trạng thái, kích thước và lỗi an toàn. |

Bằng chứng code: `ObjectivesPanel.tsx:26–33`, `page.tsx:673` của Roleplay; `useSpeechInput.ts`; `calculateFinalScore` trong `roleplay/utils.ts:190`; `provider.server.ts`; `speakWithEdgeTTS` trong `tts/index.ts:426`; `api/tts/edge/route.ts`. Các bản sửa crash trước đó đã có kiểm tra riêng; không đồng nghĩa luồng học/điểm số đã đạt chất lượng giáo dục.

**Giới hạn khảo sát:** chưa benchmark độ trễ thật, chưa đo độ chính xác tiếng Anh giọng Việt, chưa chấm đối chiếu giáo viên. Các mục tiêu tốc độ phía dưới là mục tiêu thử nghiệm, không phải kết quả hiện tại.

## 2. Trải nghiệm học được đề xuất

### Một buổi Roleplay mẫu 5–10 phút

1. **Chọn tình huống:** gọi món, công việc, du lịch; chọn cấp độ và thời lượng bằng nút, không bắt nhớ cách viết prompt.
2. **Xem nhiệm vụ ngắn:** “Bạn là khách; gọi nước, gọi món, hỏi hóa đơn”. Chỉ đưa 2–3 mục tiêu cho người mới.
3. **Nghe một câu AI:** có nút nghe chậm, nghe lại, xem nghĩa tiếng Việt khi cần.
4. **Bấm nói:** hiển thị “Đang nghe bạn”; bản chép lời chạy trực tiếp. Có “Nói tiếp”, “Sửa chữ”, “Gửi”, “Hủy”. Không tự gửi khi người học chỉ tạm ngập ngừng.
5. **Nhận phản hồi ngắn:** AI tiếp tục nhập vai. Một lỗi quan trọng có thể xuất hiện dưới dạng “Gợi ý sửa”; không tự mở cả bảng chấm giữa mọi lượt.
6. **Luyện lại ngay:** “Nghe mẫu → Nói lại → So với lần trước”. Ví dụ “I want water” → “Could I have some water, please?” và giải thích ngắn vì sao lịch sự hơn.
7. **Kết buổi:** đã làm được gì, một điểm tốt, hai việc nên tập; lưu các câu cần ôn và tiếp tục buổi sau. Thử ôn lại ngày hôm sau rồi điều chỉnh lịch theo kết quả, không mặc định mọi người cần một lịch giống nhau.

### Hai mức hỗ trợ, độc lập với ba kiểu bài

| Chế độ | Cách học |
|---|---|
| **Có hướng dẫn** — mặc định | Bấm để nói; được xem nghĩa; gợi ý tăng dần; sửa ít nhưng rõ; không áp lực thời gian. |
| **Tự luyện** — tùy chọn | Ít ngắt để sửa, góp ý cuối đoạn/buổi; áp dụng thành nhập vai tự nhiên, thảo luận Opinions hoặc phỏng vấn bằng bộ câu hỏi. Rảnh tay/ngắt lời là lựa chọn riêng, không tự bật. |

Gợi ý ba mức: **ý bằng tiếng Việt → cụm từ tiếng Anh → câu mẫu đầy đủ**. Ghi lại đã dùng gợi ý để hiểu mức hỗ trợ; không âm thầm trừ điểm. Người mới cũng được chọn chủ đề khó nhưng hệ thống giải thích mức độ và cung cấp hỗ trợ.

### Luồng riêng cho Opinions và Your questions

**Opinions:** chọn/nhập câu hỏi → chuẩn bị ý → nói lần 1 → một góp ý cụ thể → **Nói lại / Hỏi sâu thêm / Câu hỏi khác** → tổng kết. Gợi ý theo Ý kiến–Lý do–Ví dụ, phù hợp cấp độ. Không coi “Yes, because…” là lệnh làm lại, không chấm theo việc đồng ý với AI. Giữ từng lần trả lời để so sánh có bằng chứng.

**Your questions:** dán danh sách → xem/chỉnh từng câu → luyện lần lượt → **Nói lại / Bỏ qua / Câu tiếp** → ôn câu yếu. Giữ nguyên bộ câu hỏi và chế độ đã chọn; Enter xuống dòng; hiển thị “Câu 3/8 · Đã trả lời2 · Bỏ qua0”; khôi phục đúng chỗ khi reload. Điều hướng danh sách không cần đợi AI; phản hồi đến muộn phải vào đúng câu/lần thử. Câu cuối có nút kết buổi rõ ràng.

Phát hiện mới từ code cần đưa vào đợt 0: từ khóa trong câu có thể ghi đè lựa chọn Questions; nhánh Opinions nhận nhầm câu trả lời bắt đầu “Yes…” là retry; custom chưa được khôi phục tự động như hai chế độ khác. Câu hỏi được lọc theo từng dòng chưa có xem trước; tiến độ dựa index khác bộ đếm; nhận xét có thể bị bỏ khi chuyển câu. Đây là rà code và hai probe điều kiện tổng hợp, chưa phải hành trình browser/live đầy đủ.

### Bố cục đề xuất

```text
[← Quay lại]  Gọi món · B1       [Bối cảnh] [Lịch sử] [Kết thúc]
[Mục tiêu: Gọi nước ●  Gọi món ○  Hỏi hóa đơn ○]

AI: Would you like something to drink?
[Nghe lại] [Chậm hơn] [Xem nghĩa]

Bạn: Could I have some water, please?
[Gợi ý sửa câu này]  [Luyện lại]

[Trạng thái: Đến lượt bạn — micro đang tắt]
[🎤 Bấm để nói]  [Gõ câu trả lời…]  [Gửi]
[Gợi ý từng bước]
```

Giữ màu, kiểu chữ và Pami hiện tại. Pami không che lời thoại, ô nhập hay nút dừng. Desktop có thể thu gọn lịch sử; mobile mở lịch sử dạng ngăn riêng. Khi mở bàn phím, trạng thái mic và nút gửi vẫn nhìn thấy. Nút biểu tượng có nhãn; kiểm tra cả bàn phím, màn hình nhỏ, reduced motion và mọi theme.

## 3. Tăng tốc mà vẫn đáng tin

**Đo trước:** từ lúc người học dừng nói đến lúc chữ hoàn tất, AI bắt đầu hiện chữ, và tiếng AI bắt đầu phát. Đo riêng nhận giọng nói, mạng, AI, TTS và chấm điểm; phân biệt lần đầu mở với lượt tiếp theo.

Ưu tiên thử theo thứ tự:

- Roleplay/thảo luận Opinions có câu tiếp ngắn; Your questions chuyển câu trực tiếp từ danh sách đã xác nhận, không gọi AI chỉ để điều hướng. Chỉ xin bảng đánh giá dài khi người học bấm “Sửa câu này”, sau vài lượt hoặc cuối buổi. Đây là lựa chọn sản phẩm cần thử với người học.
- Nếu cần tách hai tác vụ: câu trả lời/mục tiêu đi trước; đánh giá đi sau và chỉ cập nhật đúng câu cũ. Không đổi model người dùng đã chọn; không thêm request chấm điểm ở mọi lượt một cách mặc định.
- Hiện chữ theo phần và phát từng câu hoàn chỉnh khi có thể. Không render JSON đang dở; câu cuối cùng và cập nhật mục tiêu phải được kiểm tra hợp lệ. Lỗi giữa chừng không được thành “đã lưu/đã chấm”.
- Chuẩn bị micro/audio sau thao tác chủ động, tránh khởi tạo lại không cần thiết. Đánh giá việc chia nhỏ TTS ở nhánh Roleplay; helper chia câu có ở nhánh khác nhưng không nên giả định Roleplay đã dùng.
- Dùng ID riêng cho mỗi lượt và khóa gửi trùng; hủy request/timer khi sang buổi khác; kết quả về muộn không được ghi đè buổi mới.
- Chỉ dùng lại nội dung tình huống mẫu được biên soạn sẵn. Không cache chung các câu trả lời riêng tư giữa người dùng.

**Mục tiêu thử nghiệm:** phản hồi trạng thái <200 ms; tiếng trả lời bắt đầu trung vị ≤3 giây, 95% lượt ≤6 giây cho lượt 10–20 giây trên cấu hình mạng/thiết bị đã chọn. Đây là mục tiêu nội bộ cần điều chỉnh sau baseline. Nếu không đạt, báo rõ bước nào chiếm thời gian, không hứa “nhanh gấp X lần”.

## 4. Nhận giọng nói và chấm điểm

### Nhận đúng lời người học

Web Speech tiếp tục là lựa chọn nhẹ khi hoạt động tốt. So sánh với một dịch vụ nhận âm thanh có truyền kết quả trực tiếp; chỉ cân nhắc chạy mô hình trên máy khi có nhu cầu chi phí/quyền riêng tư hoặc offline rõ ràng. VAD chỉ giúp biết có tiếng nói và khoảng lặng; **không tự hiểu người học đã nói xong ý**.

Bộ thử đề xuất: khoảng 100 câu tiếng Anh của người Việt từ người tham gia đồng ý, nhiều cấp độ, điện thoại/laptop, môi trường yên/ồn vừa. Giữ bản tham chiếu do người kiểm tra xác nhận. Thử giọng địa phương, tên món, từ cuối câu, tự sửa câu và khoảng ngập ngừng. Không sử dụng lại bản ghi người dùng sẵn có nếu chưa được đồng ý.

So sánh: tỷ lệ từ nhận sai (càng thấp càng tốt), số câu bị cắt sớm, độ trễ, pin/bộ nhớ, chi phí mỗi buổi 10 phút. Bản chép lời sửa tay được đánh dấu; không lấy văn bản đã sửa làm bằng chứng rằng người học đã phát âm đúng.

### Chấm điểm có căn cứ

| Phần đánh giá | Dữ liệu cần | Cách hiện |
|---|---|---|
| Đạt nhiệm vụ giao tiếp | Nội dung lời nói và mục tiêu hợp lệ | “Bạn đã gọi nước lịch sự” kèm câu làm bằng chứng; không tính lặp mục tiêu. |
| Ngữ pháp, từ vựng, sự phù hợp | Bản chép lời đã xác nhận, bối cảnh | Một lỗi cụ thể, câu sửa giữ ý người học; ước lượng trình độ chỉ sau đủ mẫu. |
| Phát âm | **Âm thanh thật**, dịch vụ/mô hình đánh giá phù hợp | Từ/âm cần tập, cách đọc mẫu, nói lại. Không có dữ liệu thì “Chưa đánh giá”. |
| Nhịp nói, ngắt nghỉ | Âm thanh, mốc thời gian và chất lượng thu | Góp ý dễ hiểu; không quy đổi tốc độ nói đơn thuần thành trình độ. |

Câu “hello” chỉ đủ nhận xét về câu chào; chưa đủ để kết luận CEFR hoặc IELTS. Nhãn “ước lượng phục vụ luyện tập”, không thể hiện như kết quả thi chính thức. Điểm “đạt mục tiêu B1” phải tách khỏi “trình độ B1” và “phát âm 80/100”.

Đề xuất thử **Azure Pronunciation Assessment** cho phần phát âm vì có SDK/mẫu chính thức và phân tích âm thanh. Tách bài đọc câu mẫu khỏi hội thoại tự do; chế độ tự do có đặc điểm nhận chữ riêng. Dịch vụ này vẫn chịu ảnh hưởng tiếng ồn, chất lượng mic và nhận chữ; cần đối chiếu giáo viên, không coi là đáp án tuyệt đối. Chấm nhịp/ngữ điệu hiện có giới hạn locale, cần kiểm tra khi chốt thiết kế. [Tài liệu sử dụng](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/how-to-pronunciation-assessment), [giới hạn đánh giá](https://learn.microsoft.com/en-us/azure/foundry/responsible-ai/speech-service/pronunciation-assessment/characteristics-and-limitations-pronunciation-assessment).

Trước khi ra mắt, lấy một tập mẫu có người chấm đối chiếu; xem các trường hợp bất đồng và ưu tiên không chấm sai người học vì ASR nghe nhầm. Âm thanh không đạt chất lượng phải được xin thu lại, không tự biến thành điểm thấp. Lưu tối thiểu cần thiết; bản ghi âm chỉ lưu khi người học chọn, có chính sách xóa/giới hạn lưu rõ ràng; giữ tương thích lịch sử cũ bằng thay đổi bổ sung.

## 5. GitHub: dự án đáng tham khảo và vai trò thật

Số sao lấy qua GitHub API ngày 16/10/2026; có thể thay đổi sau đó. Các repo dưới đây không bị archive tại thời điểm đọc và có cập nhật mã trong tháng 9–10/2026. Sao phản ánh độ quan tâm, không chứng minh nhận giọng Việt tốt hay chấm phát âm chính xác. Phải thử đúng thiết bị/ngôn ngữ và kiểm tra giấy phép của **mô hình** riêng với thư viện.

| Repo/skill | Sao khảo sát | Phù hợp với phần nào | Quyết định đề xuất |
|---|---:|---|---|
| [Vercel Agent Skills](https://github.com/vercel-labs/agent-skills) | 32.486 | React/Next.js và kiểm tra giao diện | Áp dụng hướng dẫn đang có trong repo; không cần cài trùng. |
| [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | 136.235 | Bố cục, khả năng tiếp cận, tương tác | Dùng để rà trải nghiệm; giữ thiết kế Pami đã duyệt. Bản local đã có, không tự cập nhật upstream. |
| [Silero VAD](https://github.com/snakers4/silero-vad) | 10.443 | Phát hiện đoạn nói/khoảng lặng | Ứng viên thử cho trải nghiệm mic; không phải công cụ nhận chữ hay chấm phát âm. |
| [whisper.cpp](https://github.com/ggml-org/whisper.cpp) | 54.419 | Nhận âm thanh trên thiết bị/máy chủ riêng; có ví dụ WebAssembly | Dùng đối chứng/prototype khi cần tự vận hành. Đo thời gian tải model, pin và tài nguyên; không mặc định nhanh trên điện thoại hay nhét ngay vào Vercel. |
| [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx) | 15.302 | Nhận giọng nói, VAD và các mô hình chạy nhiều nền tảng | Ứng viên cho hướng local/streaming; lựa model sau benchmark. |
| [Transformers.js](https://github.com/huggingface/transformers.js) | 16.349 | Chạy mô hình âm thanh trong trình duyệt | Lựa chọn thử nghiệm web; tải model và khả năng thiết bị là điều kiện cần đo. Chưa đưa vào đợt đầu. |
| [LiveKit Agents](https://github.com/livekit/agents) | 14.757 | Hội thoại thời gian thực, ngắt lời, điều phối nhận chữ–AI–giọng đọc | Ưu tiên prototype nếu chọn nâng cấp kiểu cuộc gọi; framework không thay thế chấm phát âm. Cần hạ tầng phiên/chi phí riêng. |
| [Pipecat](https://github.com/pipecat-ai/pipecat) | 16.512 | Framework hội thoại âm thanh/video, nhiều lựa chọn dịch vụ | Phương án thay LiveKit nếu hợp đội vận hành. Chỉ chọn một framework khi có nhu cầu thật. |
| [Azure Speech SDK samples](https://github.com/Azure-Samples/cognitive-services-speech-sdk) | 3.455 | Mẫu tích hợp chính thức cho nhận/chấm giọng nói | Ít sao hơn nhưng đúng bài toán đánh giá phát âm; ưu tiên độ phù hợp và nguồn chính thức. Dịch vụ cloud tính phí dù mã mẫu MIT. |
| [LiveKit Agent Skills](https://github.com/livekit/agent-skills) | 71 | Skill chính chủ hỗ trợ xây LiveKit Agents | Không gọi là skill nhiều sao; chỉ cân nhắc khi đã chọn LiveKit. Không cài chỉ để đủ danh sách. |

Giấy phép snapshot: LiveKit Agents/sherpa-onnx/Transformers.js Apache-2.0; Pipecat BSD-2-Clause; whisper.cpp/Silero/UI-UX/Azure samples/LiveKit skill MIT. GitHub API không phân loại được license cấp repo Vercel ở lần đọc này; README ghi MIT, cần xác nhận phạm vi file/version khi tái sử dụng. Giấy phép mô hình turn-detection của LiveKit khác framework; không gộp thành Apache cho toàn bộ stack.

Một hướng khác để thử riêng là **Gemini Live**, phù hợp hệ sinh thái đang dùng. Đây là model/chế độ âm thanh khác model tạo văn bản: phải có lựa chọn riêng, không tự chuyển model đang lưu của người học. Nếu nối trình duyệt trực tiếp thì dùng token ngắn hạn do backend cấp; cần kiểm soát thời lượng phiên và chi phí. Không triển khai cùng lúc LiveKit, Pipecat và Gemini Live chỉ để “có đủ”. [Hướng dẫn Gemini Live](https://ai.google.dev/gemini-api/docs/live-api/capabilities), [token ngắn hạn](https://ai.google.dev/gemini-api/docs/live-api/ephemeral-tokens).

## 6. Thứ tự triển khai và điều kiện hoàn thành

Ước lượng sơ bộ cho một người triển khai quen codebase; bao gồm kiểm tra, chưa tính thời gian chờ thử trên thiết bị/người tham gia hoặc cấp quyền dịch vụ. Không phải cam kết lịch.

| Đợt | Công việc người dùng nhìn thấy | Công sức dự kiến | Chỉ chuyển tiếp khi |
|---|---|---:|---|
| **0 — Tính đúng cả ba chế độ** | Chọn đúng chế độ, không nhận nhầm “Yes…”, mục tiêu không lặp, giữ bản nháp và phiên Questions sau reload | 2–3 ngày | Probe định tuyến+retry được chuyển thành regression; request lặp/đổi buổi/kết quả muộn không ghi đè dữ liệu; có baseline. |
| **1 — UI và thao tác chung** | Ô nhập đúng cột, mic rõ trạng thái, lịch sử gọn, gợi ý theo bước, bố cục tùy kiểu bài | 3–5 ngày | Người mới dùng được cả ba kiểu; mobile+keyboard không che nút, đủ bốn theme. |
| **2 — Opinions có phương pháp** | Khung ý–lý do–ví dụ; nói lại hoặc hỏi sâu; so sánh từng lần; góp ý không thiên vị quan điểm | 3–4 ngày | Không lặp câu hỏi do câu trả lời “Yes…”; giữ đúng câu gốc/lần thử; gợi ý, tổng kết và lỗi hoạt động riêng. |
| **3 — Your questions dùng được trọn buổi** | Xem/chỉnh danh sách, câu trước/tiếp/bỏ qua, luyện lại, khôi phục, kết câu cuối và ôn câu yếu | 3–5 ngày | Không mất/gộp câu trùng; tiến độ phân biệt trả lời/bỏ qua; nhận xét gắn đúng câu/lần thử; reload/backup an toàn. |
| **4 — Tốc độ và nhận giọng nói** | Câu trả lời đến trước bảng chấm; nghe chậm/lại; sửa nhận chữ; đo và so sánh dịch vụ | 4–6 ngày | Thử cả câu Roleplay ngắn, Opinions dài và Questions có ngập ngừng; không cắt câu; báo độ trễ/độ chính xác/chi phí theo từng kiểu. |
| **5 — Chấm, ôn và kiểm tra tích hợp** | Ba tiêu chí nội dung riêng; chấm âm thanh có bằng chứng; lưu lần thử và tổng kết phù hợp | 3–5 ngày | Đối chiếu người chấm; không có điểm phát âm giả; buổi dở/lịch sử cũ/backup và hành trình đủ ba kiểu đều qua thử. |
| **Sau đó — Như cuộc gọi** — tùy chọn | Ngắt lờiAI, đổi lượt tự nhiên, rảnh tay chủ động | Prototype3–5 ngày; production ước lượng sau | Thử nghiệm tốt hơn phương án hiện có và chi phí chấp nhận được; device/mic/mất mạng/khôi phục đạt yêu cầu. |

**Gói khuyến nghị cập nhật:** đợt 0–5 khoảng **18–28 ngày công** cho đủ ba chế độ, gồm kiểm tra tích hợp trong từng đợt. Ước lượng này **thay thế12–20 ngày** của bản đầu thiên về Roleplay; không cộng cơ học hai bản. Chưa tính thời gian chờ người tham gia/thiết bị hoặc quyền dịch vụ. Sau mỗi đợt có bản local để review; phát hành là quyết định riêng. Hạng mục như cuộc gọi có thể bỏ qua.

### Cách chọn chi phí

- **Giữ chi phí thấp:** tiếp tục model/giọng đọc hiện tại, cải tiến UI và luồng; chỉ xin chấm sâu khi cần/cuối buổi. Hạn chế là chất lượng nhận trực tiếp vẫn phụ thuộc trình duyệt.
- **Cân bằng — đề xuất để thử:** giữ Gemini cho nội dung; thử dịch vụ nhận/chấm âm thanh tốt hơn, chỉ dùng phần đánh giá chuyên sâu khi cần. Không tự bật dịch vụ trả phí cho mọi người.
- **Trải nghiệm cao:** hội thoại thời gian thực + chấm âm thanh riêng; cần giới hạn thời lượng/ngân sách và theo dõi vận hành.

Chưa đưa giá tiền cố định vì phụ thuộc provider, vùng, model và mức sử dụng. Khi benchmark, báo: **chi phí mỗi buổi 10 phút = nhận âm thanh + AI + phát giọng + phần chấm bổ sung + hạ tầng**. Mã nguồn mở không có nghĩa không tốn máy chủ hoặc tải model.

## 7. Tiêu chí dễ kiểm tra khi nghiệm thu

- Không còn 4/3 hay tiến độ >100%; đạt nhiệm vụ có câu minh chứng.
- Chọn Questions không bị nội dung “What do you…” chuyển sang Opinions; câu “Yes, because…” vẫn là câu trả lời.
- Opinions có nói lại/hỏi sâu/câu khác, giữ từng lần và chấm lập luận/ngôn ngữ thay vì lập trường.
- Questions có xem trước danh sách, điều hướng tức thì, trạng thái trả lời/bỏ qua riêng, đúng câu sau reload và kết buổi ở câu cuối.
- Kiểm tra riêng cho cả ba chế độ: [ma trận nghiệm thu](opinions-and-questions.md). Test mở màn hình hoặc schemaAPI không thay cho kiểm tra một buổi học đầy đủ.
- Mở bàn phím điện thoại vẫn bấm được micro/dừng/gửi; Pami không che nội dung.
- Mic không tự bật ngoài chế độ người học đã chọn; dừng/thoát/ẩn tab phải dọn audio, timer và request.
- Bị nghe sai có thể sửa hoặc nói lại; mạng lỗi không làm mất câu đang soạn; gửi lại không nhân đôi hội thoại.
- Không tạo điểm phát âm từ confidence hay chữ gõ; phản hồi thiếu dữ liệu được nói rõ.
- So sánh tốc độ trên cùng model, mạng, thiết bị và nội dung; báo trung vị và những lượt chậm, không chỉ chọn lần nhanh nhất.
- Tập ASR/chấm điểm có giọng Việt, người mới ngập ngừng, tiếng ồn vừa, khoảng lặng và âm thanh rỗng. Dùng dữ liệu tổng hợp hoặc có đồng ý, không xuất thông tin học riêng tư.
- Lịch sử, URL, cài đặt và dữ liệu học cũ được giữ. Cấu trúc mới bổ sung có migration/backup kiểm tra riêng.
- Người học biết “mình sửa được gì” và có thể nói lại câu tốt hơn; đây là tiêu chí học chính, bên cạnh tốc độ và điểm.

## Nguồn và mức xác minh

Repo/star/activity/license: snapshot GitHub REST API công khai; metadata đã lưu trong `github-research.json`. Đọc README từ repo gốc và tài liệu Microsoft/Google/MDN. Chưa clone/chạy model/cài skill; không chứng nhận chất lượng ASR hoặc scoring của từng sản phẩm. Web Speech có giới hạn hỗ trợ trình duyệt: [MDN](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition/start). Các phương án bên ngoài mới ở mức phù hợp để thử, chưa được chọn triển khai.
