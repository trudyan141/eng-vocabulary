# Hợp đồng giao diện kết quả

Phạm vi là kết quả chấm, không thiết kế lại setup/composer/player. Theo [design system](../../design/system.md), [CSS ownership](../../design/css-ownership.md), Quiet UI, safe area và reduced motion hiện tại. Cùng chức năng dùng cùng component.

## U1 · Renderer dùng chung

File `src/components/speaking/SpeakingAssessmentResult.tsx`, stylesheet owner `speaking-assessment-result.css` trong cùng thư mục, selector prefix riêng ở layer `app-components`. Owner đã đăng ký trong docs CSS. Caller chỉ sở hữu khoảng cách ngoài/đặt khối; không copy markup, không style child selector chung từ stylesheet route.

Input gồm assessment hoặc adapter view model legacy, render context (`item|session|history`), pending/error/save state và callback retry/save/practice do parent sở hữu. Component không gọi Gemini, không tự lưu và không biết key. Rubric quyết định hàng nào hiện, không tự chế score thiếu.

Thứ tự đọc:

1. Tên điểm và số `/100`; level nếu đủ điều kiện. Tên audio productive/dialogue/placement là **Điểm bài nói**; content là **Điểm nội dung**; scripted là **Điểm nói theo mẫu**; IPA là **Điểm luyện âm**.
2. Một câu điểm mạnh, tối đa3việc ưu tiên. Không thêm đoạn mô tả routine “đã nhận/đã lưu/đang dùng model”.
3. Các tiêu chí gọn có tên, số/100; mở từng mục thấy positive, correction, advice và practice. Nội dung dài mở được, không clamp vĩnh viễn lỗi/câu sửa.
4. Câu sửa giữ ý; ví dụ nâng cấp đặt sau disclosure nếu có. Không thay transcript gốc bằng bản sửa.
5. Hành động theo màn: Next/hoàn thành hiện tại là primary khi đang làm Skills; tổng kết có **Luyện phần cần sửa**, dẫn vào bài sẵn có. Retry/regrade là secondary, không tạo hai nút primary.

Màu chỉ hỗ trợ, luôn có nhãn/số; không gọi score là `% phát âm chuẩn`. IPA đổi số hiển thị thành `/100` trong modal/word/sound card nhưng giữ progressbar aria-valuemin/max0/100 và threshold màu hiện có.

## U2 · Các trạng thái phải thể hiện

| State | Cách hiển thị |
|---|---|
| usable | Điểm, tiêu chí và góp ý thật; không tick “đã nhận” thay điểm |
| partial | Điểm thành phần đã có; tổng `—`, thông báo ngắn phần cần bản thu/chấm lại; không tính lại weights |
| insufficient | “Chưa chấm được” và một hướng thu/làm lại; không điểm0 |
| typed-only | “Điểm nội dung”; nếu cần hai dòng pronunciation/fluency dùng `Cần bản thu`, không có progressbar0 |
| pending | Loading tại khối/chức năng, disabled chống bấm lặp; Dừng chấm nơi luồng hiện có hỗ trợ |
| request error | Một lỗi có hành động thử lại, giữ câu/bản thu; không đè feedback tốt cũ bằng lỗi |
| valid result, save failed | Kết quả vẫn nhìn được, lỗi lưu và nút **Lưu kết quả**; không nhãn đã lưu trước commit |
| missing local audio | Kết quả đã chấm vẫn đọc được; nếu cần chấm mới thì “Thu lại để chấm”, không giả playback |
| legacy | Đúng điểm/nhãn cũ, thiếu phần thì không bịa; regrade explicit nếu có đầu vào phù hợp |

Thông tin cách tính điểm/model/privacy ở Popup/tooltip chung, không status paragraph luôn chiếm chỗ. Actionable error, trạng thái đang chấm và kết quả học thật được giữ. Nội dung sửa lỗi là learning result nên mở inline được; advanced settings/tips không chen form đẩy layout bài.

## U3 · Tích hợp từng màn

- **Skills:** sau Check hiện result cùng câu đang làm; Retry tạo lượt mới khi nộp thật. Completion nói hiển thị số vòng/câu đã luyện, score/coverage và ưu tiên, không “0/N câu đúng”. Các bài objective giữ summary hiện tại. Dùng gợi ý vẫn được chấm nhưng không tính self-work objective accuracy.
- **Chat:** không lộ đánh giá giữa hội thoại. Result/recap nằm trong final coach cuối transcript; từng câu mở để xem ở tổng kết. Continue giữ lịch sử, summary được invalidated/recomputed đúng snapshot; active practice không thêm history links.
- **Placement:** giữ task review/recording/cancel UI; sau chấm có result task. Results cuối có bảng breakdown và ưu tiên toàn phần Nói, tách phần Nghe. Khối Nghe/Apply roadmap giữ semantics hiện tại.
- **Shadowing:** kết quả trong panel recordings/results hiện có. Giữ blocked reason, sourceReview và nhãn **Điểm tham khảo**; đổi renderer không làm source uncertain thành đạt mục tiêu. Retell có nhãn kể lại và không trình bày exact-match như một lỗi.
- **IPA:** cùng phần progress trên word/sound/modal, detailed correction trong modal; không thêm bảy tiêu chí rỗng cho một từ. Không đổi cách trung bình sound score thành phần trăm hoàn thành curriculum.
- **History/progress:** chỉ summary/setup/archive mới có điều hướng history phù hợp; mở bài không tự chấm. Score audio/text/scripted/IPA có loại rõ, target badge khác estimated level.

## U4 · Hành động luyện tiếp

Map theo tiêu chí: pronunciation→luyện từ/âm hoặc đọc lại cụm; fluency→Sprint/lặp cụm; vocabulary→Activator/Forbidden; coherence/task/interaction→bài hiện tại hoặc hội thoại phù hợp. Dùng URL builder/ID hiện có, giữ origin/level/context cần thiết; không hardcode URL sai, không tự thay target/roadmap hoặc mở mic.

Nếu không map chắc tới một IPA sound cụ thể, hành động chỉ là luyện lại cụm/bài; không bịa sound/IPA để tạo liên kết. Không sinh bài AI mới chỉ vì người học mở disclosure. Click luyện lại mới tạo attempt/bài theo semantics hiện có.

## U5 · Acceptance giao diện

Production320/390/430/768/1280+, zoom200%, Sunshine/Sakura/Mint/Night. Thử câu Việt/Anh/IPA dài, mục rỗng, điểm0/100/null, error/loading, mở tất cả details, keyboard focus và mobile keyboard. Không horizontal overflow, cắt nút/chữ, che CTA, mất scroll hoặc focus sau retry/open/close.

Accordion dùng semantics details/summary hoặc shared accessible disclosure; aria-expanded/focus đúng. Touch target≥44px, focus nhìn thấy, tab order cùng thứ tự đọc; phần cập nhật điểm có aria-live gọn, không đọc lại cả feedback dài. Popup hỗ trợ Escape/focus restore/safe area; body/chrome không có hai vùng cuộn cạnh tranh. Ghi screenshot+geometry evidence theo validation, không nghiệm thu từ JSX/build.
