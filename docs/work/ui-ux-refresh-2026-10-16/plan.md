# Kế hoạch sửa giao diện và giọng đọc · 16/10/2026

Người dùng đã yêu cầu triển khai bản kế hoạch này. Mọi thay đổi giữ local và bảo toàn dữ liệu đang có.

## 1. Mục tiêu của lần sửa này

Làm ứng dụng sáng, gọn, rõ ràng và đồng bộ trên điện thoại lẫn máy tính. Giữ nhân vật mèo Pami, các chức năng học và bốn giao diện màu Sunshine/Sakura/Mint/Night. Làm mới cách trình bày, giảm những khung/nút/trang trí không giúp ích cho việc học.

Không làm mất từ vựng, lịch sử, bài đã lưu, bản nháp hoặc tiến trình học. Giữ các đường dẫn đang dùng.

## 2. Sửa icon loa và dịch trong tin nhắn

**Hiện tại:** loa và dịch đều nằm trong ô vuông có nền và viền. Hai icon nhỏ nhưng chiếm cả một hàng cao, cùng màu nên khó phân biệt.

**Sẽ sửa:**
- Bỏ nền, viền và bóng của hai ô vuông. Chỉ để icon loa và icon dịch ngay bên dưới nội dung.
- Loa màu xanh teal; dịch màu tím. Icon khoảng18–20px, khoảng cách gọn và đều.
- Không chừa một khoảng trống lớn dưới câu chat chỉ để chứa icon.
- Khi đọc sẽ có dấu hiệu đang đọc; khi đang dịch sẽ có dấu hiệu chờ. Có tên chức năng khi rê chuột hoặc dùng trình đọc màn hình.
- Nhìn gọn nhưng vẫn dễ chạm trên điện thoại và dùng được bằng bàn phím. Vùng chạm không chồng lên icon bên cạnh.
- Giữ cách dịch đã làm: bản dịch tiếng Việt nhỏ hơn, in nghiêng, nằm ngay dưới câu gốc; bấm lại để ẩn/hiện.

Áp dụng giống nhau cho Roleplay, Opinions và Questions, ở cả tin nhắn AI và người học.

## 3. Sửa phần Mục tiêu và bảng bật ra

**Hiện tại:** “Mục tiêu3/3” bị bọc như một nút lớn. Bảng bật ra có khoảng đệm dày và mỗi mục tiêu lại được bọc trong một thẻ xanh lớn, khiến chữ và khung chiếm quá nhiều diện tích.

**Sẽ sửa phần tiêu đề:**
- Hiển thị một dòng gọn: icon mục tiêu + “Mục tiêu3/3” + mũi tên nhỏ.
- Bỏ nền, viền và bóng bao quanh dòng này.
- Khi hoàn thành, số lượng và dấu kiểm có màu xanh; vẫn đọc được trạng thái bằng chữ.

**Sẽ sửa bảng mục tiêu:**
- Chỉ dùng một bảng nền sáng, viền nhẹ, khoảng đệm12–16px.
- Mỗi mục là một dòng gồm dấu kiểm ở bên trái và nội dung bên phải. Nội dung dài tự xuống dòng thẳng hàng.
- Bỏ các thẻ xanh lớn bao quanh từng mục. Mục hoàn thành dùng dấu kiểm và chữ xanh vừa đủ.
- Chữ khoảng14–15px, giãn dòng dễ đọc; khoảng cách giữa các mục8–10px.
- Trên máy tính: bảng mở gần dòng “Mục tiêu”, rộng tối đa khoảng320–360px và không tràn mép màn hình.
- Trên điện thoại: nếu bảng nhỏ sẽ che nội dung hoặc không đủ chỗ, dùng bảng mở từ dưới lên, có nút đóng và chừa khoảng an toàn ở đáy.
- Bấm ngoài hoặc Escape để đóng; không làm mất vị trí nhập tin nhắn.

## 4. Làm màu sắc tươi sáng hơn

**Góp ý đã chốt:** tham khảo mức độ tươi sáng, màu có sức sống, đường viền rõ và phản hồi bấm vui của Duolingo/ELSA. Giữ màu và hình ảnh riêng của Pami; không sao chép bố cục, logo, mascot hoặc bộ màu nhận diện của hai app đó.

**Hiện tại:** quá nhiều vùng tím nhạt, màu phụ tương tự nhau, nền và nút khó tạo thứ tự chú ý.

**Sẽ sửa:**
- Dùng nền trắng hoặc trắng ấm rất nhẹ làm nền chính của nội dung học.
- Dùng vàng mật ong cho hành động chính như “Bắt đầu” và “Gửi”.
- Dùng xanh teal cho nghe/loa, tím cho dịch, đỏ coral cho mic và trạng thái ghi âm.
- Dùng xanh lá cho hoàn thành; thao tác xóa vẫn có màu cảnh báo và xác nhận.
- Giảm các mảng màu lớn không cần thiết; đưa màu vào đúng chỗ cần chú ý.
- Giữ bốn theme nhưng chỉnh lại từng cặp màu nền/chữ. Giao diện tối sẽ có bộ màu phù hợp riêng.
- Đo độ tương phản trước khi chốt; không dùng chữ trắng nhỏ trên nền vàng hoặc xanh sáng khó đọc.

Các màu đề xuất ban đầu: nền#FFFEFB, bề mặt#FFFFFF, chữ#302642, vàng#FFC64B, loa#087F73, dịch#7440CE, mic#C93252. Đây là màu để dựng mẫu và kiểm tra, chưa phải bộ màu cuối cùng.

## 5. Sửa chữ, khoảng cách và cách dùng nút trên toàn ứng dụng

**Sẽ sửa:**
- Giữ font Nunito có tiếng Việt, giảm tình trạng gần như mọi dòng đều in đậm.
- Nội dung học dùng cỡ16–17px; tiêu đề rõ hơn; thông tin phụ nhỏ hơn nhưng vẫn đọc được.
- Dùng khoảng cách thống nhất4/8/12/16/24/32px. Không để mỗi trang tự thêm khoảng đệm khác nhau.
- Chỉ thao tác chính mới dùng nút có nền nổi bật.
- Các tiện ích như loa, dịch, mở tùy chọn và xóa dùng icon hoặc chữ gọn phù hợp.
- Danh sách và thông tin phụ không bị bọc thành nhiều lớp thẻ lồng nhau.
- Sửa quy tắc CSS toàn cục đang ép nền/màu của mọi nút phụ, để icon không tự bị biến lại thành nút có nền.
- Gộp các quy tắc CSS trùng hoặc ghi đè nhau; tạo một cách dùng chung cho icon, nút, badge, bảng bật ra và thẻ lịch sử.

Thẻ lịch sử vẫn giữ tên bài, badge loại bài, badge cấp độ, tiến trình và thao tác xóa; chỉnh kích thước và khoảng cách để đồng bộ với Reading.

## 6. Làm Pami sắc nét hơn

**Đã tìm thấy:** ảnh nhiều tư thế loại nhỏ có384×384px chia thành9ô, tức mỗi tư thế chỉ128×128px. Một số nơi đang phóng tư thế đó lên150px hoặc lớn hơn; màn hình Retina cần nhiều điểm ảnh hơn nữa. Đây là một nguyên nhân gây mờ.

**Sẽ sửa:**
- Xuất lại avatar và từng tư thế từ ảnh gốc chất lượng cao đang có trong dự án.
- Chuẩn bị ảnh phù hợp cho kích thước nhỏ, vừa và lớn; chọn ảnh theo kích thước hiển thị và độ nét màn hình.
- Không dùng một ô ảnh128px rồi kéo lớn cho mọi nơi.
- Kiểm tra Pami ở avatar, thẻ tính năng, trang chính và nhân vật nổi trên màn hình thực tế.
- Giữ đúng Pami hiện tại, nền trong suốt và tỉ lệ; không đổi sang nhân vật khác.
- Nếu ảnh gốc không đủ chi tiết cho hình lớn, cần tạo bản nguồn lớn phù hợp hoặc giảm kích thước hiển thị; chỉ phóng to ảnh cũ sẽ không phục hồi chi tiết.

## 7. Sửa cách chọn giọng đọc mặc định

**Vị trí đã chốt:** toàn bộ chọn giọng, tự động chọn giọng, tên giọng đang dùng, nghe thử và tải lại danh sách đều nằm trong Settings hiện có. Speaking chỉ dùng cài đặt chung; không thêm bộ chọn giọng hoặc bảng cài đặt giọng vào Speaking.

**Kết quả kiểm tra hiện tại:** trong Chrome thử nghiệm riêng trên máy này có Samantha, Daniel, Karen… nhưng chưa thấy giọng được cung cấp dưới tên Natural/Neural/Enhanced/Premium. Chưa thực hiện nghe so sánh chất lượng. Danh sách trên điện thoại hoặc browser khác có thể khác.

**Sẽ làm với giọng browser:**
1. Đợi browser tải danh sách giọng thực sự có trên thiết bị.
2. Thêm lựa chọn dễ hiểu: “Tự động chọn giọng tiếng Anh”.
3. Dùng cùng một cách chọn trên điện thoại và máy tính: ưu tiên giọng nâng cao phù hợp giọng Anh/Mỹ nếu thiết bị thực sự cung cấp; nếu không có thì dùng giọng tiêu chuẩn phù hợp.
4. Hiển thị tên giọng đang dùng và cho nghe thử, đổi giọng, tải lại danh sách.
5. Giữ lựa chọn người dùng đã lưu. Nếu giọng đã chọn không còn tồn tại, thông báo rõ để chọn lại.
6. Bỏ cách tự đánh giá một giọng là tốt chỉ vì tên có Google/Microsoft hoặc một từ khóa bất kỳ.

Với danh sách đã kiểm tra, giọng Mỹ dự phòng sẽ là Samantha; không quảng cáo đó là giọng neural đã được xác minh.

**Nếu muốn giọng neural đồng đều hơn giữa các thiết bị:** đánh giá Edge TTS đang có sẵn trong project, gồm AvaNeural. Cần nghe thử và kiểm tra hoạt động trên thiết bị trước khi đề xuất làm mặc định. Đây là giọng từ dịch vụ qua mạng, khác với giọng browser có sẵn.

App không thể tự cài giọng vào hệ điều hành bằng cách thêm một tên trong code. Giọng tự nhiên trong chức năng Read Aloud của Edge cũng chưa chắc được website gọi qua Web Speech. Vì vậy, chỉ đặt mặc định sau khi xác minh giọng thực sự dùng được; không thêm một lựa chọn đẹp tên nhưng bấm không đọc.

## 8. Skill sẽ dùng để hỗ trợ lần sửa

Số sao kiểm tra ngày16/10/2026, có thể thay đổi:

| Skill | Mức phổ biến | Vai trò |
|---|---:|---|
| [Impeccable](https://github.com/pbakaus/impeccable) | Khoảng81,8nghìn sao | Đề xuất bổ sung làm công cụ chính để đánh giá bố cục, lược bỏ chi tiết dư, sửa màu và hoàn thiện giao diện. |
| [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | Khoảng136,4nghìn sao | Dự án đã có. Dùng tra cứu quy tắc về mobile, responsive, màu, icon và khả năng tiếp cận. |
| [frontend-design](https://github.com/anthropics/skills/tree/main/skills/frontend-design) | Khoảng181,5nghìn sao cho cả repository anthropics/skills | Tham khảo cách xây dựng phong cách, chữ và phân cấp nội dung. Phiên bản local frontend-design đã có sẵn. |

Đã cài Impeccable4.6.0 vào thư mục skill cá nhân và dùng hướng dẫn rà soát; không thêm hook hoặc dependency runtime vào ứng dụng. Chọn skill theo độ phù hợp và nội dung, không coi số sao là bảo đảm ứng dụng sẽ đẹp.

## 9. Thứ tự thực hiện

### Bước1 — Dựng mẫu cụ thể để nhìn thấy hướng sửa

Dựng mẫu ở điện thoại390px và máy tính1280px, gồm:
- Chat với loa/dịch không có khung nút.
- Mục tiêu khi đóng và khi mở.
- Thẻ lịch sử cùng màu sắc mới.
- Pami ở kích thước hiển thị thực tế.

Mẫu này giúp so sánh trước/sau trước khi đổi diện rộng toàn project.

### Bước2 — Sửa Speaking trước

Sửa icon, quy tắc nút dùng chung, popup mục tiêu, khoảng cách và chữ. Áp dụng giống nhau cho Roleplay, Opinions và Questions; giữ nguyên nghe, dịch, ghi âm và lưu lịch sử.

### Bước3 — Sửa Pami và lựa chọn giọng đọc

Xuất ảnh phù hợp, thêm chế độ chọn giọng tự động trung thực với danh sách thiết bị, kiểm tra nghe/dừng/chuyển giọng. Đọc hợp đồng dữ liệu trước nếu phải thay cách lưu cài đặt giọng.

### Bước4 — Đồng bộ các phần còn lại

Áp dụng cùng quy tắc màu, chữ, icon, nút và popup cho Reading, Listening, Vocabulary, Skills, Settings và các trang còn lại. Không để Speaking mới nhưng các màn khác vẫn dùng kiểu cũ.

### Bước5 — Kiểm tra trước khi giao

- Điện thoại và máy tính ở320/390/430/768/1280px trở lên.
- Cả bốn theme, chữ tiếng Việt dài, IPA, phóng to chữ và bàn phím điện thoại.
- Icon dễ chạm, có focus bàn phím, không có nút bị che hoặc nội dung tràn ngang.
- Nghe/dừng/nghe lại, dịch lỗi/thử lại, mic, bản nháp, lịch sử và backup vẫn hoạt động.
- Chụp ảnh giao diện thật, kiểm tra độ tương phản, độ nét Pami và xem lại bằng mắt.
- Chạy kiểm tra code, build và kiểm thử trình duyệt phù hợp. Chất lượng giọng thật cần nghe thử riêng; bài test giả lập không chứng minh giọng tự nhiên.

## 10. Phạm vi triển khai và bằng chứng

Đã triển khai shared màu/viền/chữ/nút toàn app, utility icon trong suốt với màu theo chức năng, bảng mục tiêu gọn trên mobile/desktop, ảnh Pami xuất từ master và chọn nguồn theo mật độ. Settings hiện có chứa Auto, danh sách giọng đầy đủ, tên giọng thực được chọn, nghe thử/dừng, tốc độ và trạng thái giọng không còn khả dụng. Speaking không có bộ chọn giọng.

Impeccable4.6.0 đã cài bằng skill-installer; đã đọc hướng dẫn và chạy rà soát theo phạm vi hiện có. Không đổi mascot/brand để sao chép Duolingo/ELSA; chỉ áp dụng độ tươi, viền rõ và phản hồi thao tác vào hệ Pami. Không đổi schema hoặc reset preference đã lưu khi mở app.

Kết quả kiểm tra, ảnh và giới hạn xem [checkpoint](progress.md) và [ghi nhận](findings.md). Giữ mọi thay đổi local, không push/deploy/reset dữ liệu hoặc giao việc cho agent khác. Chất lượng giọng thật vẫn phải nghe thử trên thiết bị; không coi test giả lập là bằng chứng neural/natural.

Nguồn về giọng đọc: [MDN getVoices](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis/getVoices), [MDN localService](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisVoice/localService), [Microsoft Read Aloud](https://support.microsoft.com/en-us/edge/use-immersive-reader-in-microsoft-edge?form=MA13I2), [Apple system voice settings](https://support.apple.com/en-euro/guide/mac-help/mchlp2290/mac).

## Bổ sung đã triển khai: kéo Pami, bóng card và chữ không có hộp

Theo ảnh phản hồi mới: kéo/thả Pami thủ công không chạy lại phần tự tránh nội dung nên không giật về góc khác; vị trí thả được lưu và đọc lại. Viền/bóng card lấy theo màu nền riêng thay vì tím chung. Từ gợi ý và “Explore this word” dùng chữ/icon trần, không nền/viền/bo góc kiểu nút. Dòng từ đã lưu có khoảng đệm ngang16px và đường phân cách đơn giản. Quy tắc này đã thêm vào design/system.md. Menu Pami đổi hướng khi gần mép trái/trên và đáy theo dock đang hiển thị.


## Bổ sung yêu cầu UI ngày 16/10: gọn, đúng theme, giữ vị trí Pami
Gợi ý chat rộng theo nội dung, giới hạn theo màn hình, chữ căn trái và padding vừa đủ; không kéo toàn chiều ngang hay bọc câu ngắn thành nút lớn. Nút phát Reading nằm cạnh dòng đầu. UK/US là nhãn + IPA + loa gọn, không ô nền. Thẻ phát âm tiếng Việt dùng màu theme. Tra từ có nghĩa tiếng Việt riêng, tải lại khi lỗi và lưu vào DB cùng từ, bổ sung từ cũ thiếu nghĩa mà giữ lịch flashcard. Pami không tự né chữ/nút/focus; người dùng đặt đâu giữ đó, chỉ giới hạn mép màn hình. Quy tắc CSS: sửa tại nơi sở hữu, kiểm tra cascade/computed style, không chồng override để vá.

## Đã sửa bổ sung: tab, nút gửi và cập nhật từ cũ
Speaking và Reading dùng cùng tab chữ/icon gọn với gạch dưới cho loại đang chọn, bỏ các lớp nền/nút lồng nhau. Nút gửi vuông44px, icon20px căn giữa, cách đều mép ô nhập. Switch VI gồm icon/nhãn/thanh gạt cùng một hàng, thanh gạt không bị min-height của button chung làm lệch. Bỏ giải thích tính điểm/ngày hợp lệ và chọn múi giờ kỹ thuật khỏi card thống kê; vẫn tính theo múi giờ thiết bị. Từ cũ thiếu nghĩa/cách đọc có nút cập nhật ngay trong card mở rộng, lưu phần tải được, giữ lịch ôn và cho thử lại khi còn thiếu hoặc lỗi ghi.

## Bổ sung đã được duyệt: switch dùng chung và IPA dự phòng

- Dùng switch viên thuốc ở hình tham chiếu làm chuẩn: track48×28, núm22px, vùng bấm tối thiểu44px. Tất cả switch ở Settings, Reading và Speaking dùng cùng component; checkbox xác nhận vẫn giữ đúng chức năng checkbox.
- Tên từ trong phần tra cứu/chi tiết kèm IPA ngay cạnh, tự xuống dòng khi màn hình hẹp. Không giấu dữ liệu IPA đang có.
- Từ điển không có IPA thì gọi Gemini. Model đã chọn trả lỗi/rỗng/sai dữ liệu thì lần lượt thử các model tạo văn bản mà key liệt kê và các model cấu hình sẵn, mỗi model một lần; thử hết mới báo chưa có. Áp dụng helper chung cho IPA, phát âm tiếng Việt và dịch. Không đổi lựa chọn model đã lưu.
- Lưu bổ sung dữ liệu nhận được vào từ đã lưu bằng transaction, không ghi đè nội dung cũ hoặc tạo lại từ đã xóa. Xử lý cả lúc người học bấm lưu trước khi IPA tải xong.
- Rules/AST kiểm tra không cho viết role switch riêng ngoài component chung. Không đưa thông tin bí mật vào tài liệu hoặc log.
