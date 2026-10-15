# Hợp đồng UI, mic và giọng đọc

Đọc [design system](../../design/system.md) và giữ Chibi/Pami, token/theme/typography đã duyệt. Không tạo design system mới từ skill search. Hình phác trong plan là hướng tương tác, không phải screen đã hoàn thiện.

## Bố cục và thao tác

Cột chat ưu tiên nội dung; history mở/thu gọn phù hợp; ô nhập thuộc cột chat, không phủ sidebar. Bối cảnh nhập vai thu gọn; Opinions làm nổi câu hỏi+gợi ý cấu trúc; Questions có preview danh sách và điều hướng câu rõ. Bộ đếm và caption theo learning/data contract.

Nút nghe lại/chậm hơn/xem nghĩa và dịch/gợi ý chỉ hoạt động khi người dùng yêu cầu; giới hạn request trùng/kết quả muộn. Không hiển thị raw markdown hoặc mở đồng thời toàn bộ bản cải thiện1bậc/2bậc/native. Trạng thái gợi ý thực sự thay đổi được cho cả3 mode; không dùng handler chỉ nhận scenario cho Opinions.

Bàn phím/tab/focus, nhãn điều khiển, target44–48px, safe-area/mobile keyboard, 320/390/430/768/1280+, ba palette light+Night/system, reduced motion. Pami không che thông tin/nút đang học; không phát sound cue/voice không được opt-in.

## Chu kỳ điều khiển

Tách rõ idle → listening → transcript review/submitting → AI replying → speaking → idle và assessment pending độc lập. Nguyên tắc là một chủ sở hữu audio/mic/timer; không dựa nhiều boolean thiếu quan hệ. Chốt implementation sau đọc hooks/services hiện có; không fork một audio manager mới cho từng mode.

- Mặc định bấm để nói. Auto-listen/rảnh tay phải được chọn chủ động, có trạng thái và nút dừng. Tắt auto-speak không được tự kích hoạt mic bằng nhánh khác. TTS thất bại không tự coi là đồng ý mở mic.
- Transcript interim không ghi đè bản sửa tay. Review/nói tiếp/gửi/hủy rõ ràng. Không coi im lặng là next trong Questions; thời gian chờ không cắt từ cuối của người ngập ngừng.
- Stop/Escape/new session/load history/đổi câu/đổi mode/route leave/hidden tab hủy việc không còn đúng ngữ cảnh, pending playback, restart/auto-submit timer. Không tự gửi sau khi hủy.
- Nghe mẫu thì dừng recognition trước để loa không bị nhận thành câu trả lời. Bấm mic giữa TTS phải dừng phát theo chính sách rõ; ngắt lời full duplex chỉ ở task realtime được giao.
- Provider/TTS lỗi, denied/unsupported mic, track kết thúc, offline, response muộn đều có thông báo và typed fallback; không retry vô hạn.
- Stream reply hiển thị phần đã đủ nghĩa, chỉ phát câu hoàn chỉnh; final JSON/assessment/progress được validate trước cập nhật. Reconnect không lặp audio hay câu chat.

Không yêu cầu quyền mic trong test mock hoặc tự chấp nhận browser permission prompt. Device acceptance dùng thiết bị/profile thử nghiệm do người dùng cho phép, không đổi quyền profile cá nhân để test cho tiện.
