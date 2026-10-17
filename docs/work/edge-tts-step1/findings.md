# Tối ưu Edge TTS · bước 1 · 17/10/2026

Đã chuyển việc tạo giọng Edge ở local từ dịch vụ trung gian của thư viện sang kết nối trực tiếp Microsoft. Không cần API key hay thuê thêm server; dùng API hiện có của app. Chưa deploy.

## Kết quả đo trước/sau

Cùng giọng **Emma US**, tốc độ/cao độ mặc định, ba câu thử giả có nội dung cố định. Mỗi độ dài được đo ba lần trên mỗi đường; đổi thứ tự trước/sau giữa các vòng để giảm ảnh hưởng mạng. Hai đường đã được chạy thử trước đó, nên đây không phải phép đo khởi động cloud hoàn toàn lạnh.

| Nội dung thử | Đường cũ: trung vị nhận đủ âm thanh | Đường trực tiếp: trung vị | Số lần thành công cũ → mới |
|---|---:|---:|---:|
| Câu ngắn, 87 ký tự | 2,18 giây | 0,62 giây | 3/3 → 3/3 |
| Đoạn mở đầu, 205 ký tự | 6,99 giây | 1,14 giây | 3/3 → 3/3 |
| Đoạn dài, 590 ký tự | 4,76 giây* | 0,93 giây | 2/3 → 3/3 |

\* Trung vị đoạn dài của đường cũ chỉ tính hai lần hoàn tất; lần còn lại vượt hạn 15 giây. Không bỏ qua lần lỗi khi đánh giá độ ổn định. Mẫu nhỏ này không chứng minh mọi thời điểm đều đạt cùng tốc độ.

Trên **API production local của app**, chín yêu cầu tiếp theo đều thành công: trung vị câu ngắn **0,78 giây**, mở đầu **0,85 giây**, đoạn dài **1,02 giây**. Đây là thời gian lấy âm thanh qua API, chưa phải thời gian từ gửi câu Roleplay đến nghe tiếng; AI tạo câu trả lời là một khâu riêng.

Đo thêm từ **bấm Nghe thử đến sự kiện bắt đầu phát của trình duyệt**, bằng mẫu Settings 99 ký tự và cache app trống mỗi vòng:

| Trình duyệt Chromium | Lần đầu, trung vị (khoảng) | Phát lại từ cache, trung vị | Gọi API thật |
|---|---:|---:|---:|
| Desktop | 818 ms (803–898 ms) | 18 ms | 3/3 thành công |
| Mobile giả lập | 815 ms (753–982 ms) | 19 ms | 3/3 thành công |

Đây là sự kiện phát thực tế với MP3 từ Edge, không phải nhận xét chất giọng bằng tai hay thử điện thoại thật. Cache trống phía app không đồng nghĩa dịch vụ Microsoft khởi động lạnh. Chưa có phép đo trình duyệt trước sửa để so sánh trực tiếp. Bằng chứng đầy đủ được ghi tại [evidence.json](evidence.json). Không dùng số liệu của ngày 15/10 làm kết quả cho lần sửa này.

## Nguyên nhân và thay đổi

Thư viện cũ `@hocgin/edge-tts@1.0.30` luôn gửi nội dung sang `bun.hocgin.top/speak` và nhận lại JSON chứa âm thanh. Vì vậy tốc độ phụ thuộc thêm dịch vụ trung gian, đồng thời phần hủy của app không đóng được yêu cầu bên trong thư viện.

Đường mới nối thẳng tới dịch vụ Read Aloud Microsoft, thu âm thanh thành một clip và trả MP3 qua cùng URL `/api/tts/edge`. Hủy hoặc quá hạn sẽ đóng kết nối thật. Lỗi, âm thanh thiếu/hỏng và yêu cầu không hợp lệ được báo rõ, không tự chuyển provider. Chỉ trả thông tin thời gian qua header chẩn đoán; không ghi nội dung học hay phản hồi upstream vào log.

Giọng, tốc độ và cao độ được truyền từ lựa chọn hiện có; cache và cách chia đoạn phía app tiếp tục dùng khóa cũ. Không thay đổi lưu trữ hoặc dữ liệu học. Thay dependency cũ bằng `ws` trực tiếp cũng bỏ được 94 package bắc cầu không còn cần thiết.

## Những lỗi đã bắt được khi kiểm tra

- Bản build đầu biên dịch thành công nhưng thực thi lỗi vì Next đóng gói phần native tùy chọn của WebSocket (`mask is not a function`). Đã chuyển `ws` sang `serverExternalPackages`, thêm xử lý lỗi gửi socket và build/đo lại API thật thành công. Có test tái hiện lỗi gửi trước khi sửa và xác nhận sau sửa.
- Fixture trình duyệt cũ ghi thẳng vào store Settings cũ, không đi qua cách lưu theo tài khoản hiện nay. Đã sửa fixture dùng giao diện Settings và xác nhận lưu sau reload. Radio lưu bất đồng bộ được kiểm tra bằng click rồi chờ trạng thái; nội dung mở đầu Roleplay giữ đúng hai dòng xuống hàng vốn có. Không sửa app/storage để đáp ứng fixture lỗi thời.
- Script benchmark ban đầu dùng top-level await trong dự án CommonJS; đã sửa cách khởi chạy. Phần tổng hợp cũng được sửa để lấy trung vị đúng khi có hai lần thành công. Các hàng đo gốc được giữ nguyên.

## Phạm vi đã và chưa chứng minh

Đã qua 25 test provider/API/vòng đời âm thanh/chia đoạn, typecheck, lint theo phạm vi và production build. Mười trường hợp trình duyệt với âm thanh giả bao phủ Settings, Roleplay, Opinions, Your questions, Dictation, cache, hủy/rời trang/tab ẩn và phản hồi muộn; hai trường hợp live riêng đo sáu vòng bằng Edge thật. Bản production local dùng cho cả API và trình duyệt. Không đổi UI/CSS/storage.

Mỗi clip vẫn nhận đủ rồi mới phát. Phát âm thanh từng phần khi đang tải, chuẩn bị câu Dictation kế tiếp và phát Roleplay trước khi AI trả lời xong chưa thuộc thay đổi này. Chưa nghiệm thu iPhone/Android thật hoặc chất giọng bằng tai người dùng. Giao thức Edge miễn phí có thể thay đổi; các số đo không phải cam kết độ trễ hay tính sẵn có lâu dài.

## Thử local và đo lại

Preview riêng của task: [Settings](http://127.0.0.1:3192/settings). Chọn **Edge Neural → Emma (US Natural)** rồi nghe thử; cài đặt ở origin này tách với các preview cũ.

Lệnh đo dùng hoàn toàn câu giả cố định, không đọc key hay nội dung học:

```sh
npm run bench:edge-tts -- --mode compare --runs 3 --output .local/edge-tts-step1/paired-new.json
npm run bench:edge-tts -- --mode api --url http://127.0.0.1:3192 --runs 3 --output .local/edge-tts-step1/api-new.json
```

`compare` gửi câu giả tới cả đường trung gian cũ và Microsoft; đây chỉ là công cụ so sánh, không phải fallback trong app. Hãy dùng Node24. Kiểm tra trình duyệt live cần bật riêng `LIVE_EDGE_TTS=1`; các test thường dùng âm thanh giả để không phụ thuộc dịch vụ ngoài.

Tham chiếu giao thức: [client Node Edge](https://github.com/SchneeHertz/node-edge-tts/blob/master/src/edge-tts.ts), [hằng số edge-tts](https://github.com/rany2/edge-tts/blob/master/src/edge_tts/constants.py). Cấu hình đóng gói theo [Next.js serverExternalPackages](https://nextjs.org/docs/app/api-reference/config/next-config-js/serverExternalPackages).
