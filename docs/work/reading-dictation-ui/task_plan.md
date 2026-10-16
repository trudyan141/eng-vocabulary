# Reading / Dictation UI parity

Phạm vi được giao: cập nhật plan/docs theo source hiện tại, sau đó chỉnh UI Reading practice và Daily Dictation theo Role hiện tại; history tìm kiếm/lọc/phân trang, compact setup, theme và mobile drawer. Không triển khai quiz/schema/migration/recommendation trong plan Reading lớn.

Baseline: clean main @8b87ff86bf22d9ed55b200f8d275ba17dabc28bc; làm trên nhánh local feat/reading-dictation-ui, giữ main.

## Thực hiện

1. Dò source thực tế: SpeakingWorkspace/SpeakingHistory, Reading inline sidebar/setup, Dictation HistorySidebar/NewSessionView/player/input; globals và CSS owners.
2. Reuse filter/pagination controls giữa Role/Reading/Dictation. Shared history cards cho Reading/Dictation; domain metadata riêng. Sidebar desktop ở setup, khi vào bài tập trung nội dung; history có nút mở drawer trên mobile/lesson, Escape/focus return/inert.
3. Reading lọc title, dạng truyện/hội thoại, CEFR và tiến trình. Dictation lọc title, level và tiến trình; không bịa CEFR hoặc score. Tám items/trang, tìm không dấu, reset page khi lọc, trạng thái empty/không match.
4. Compact setup dùng practice-mode-tabs/practice-submit/shared semantic controls. Dictation active player/input/transcript theo theme; không thay transcript/provider/grading/storage keys/scheduling. Giữ mở/xóa/mark read/complete hiện có.
5. CSS một owner trong app-components; không patch !important, không di chuyển Pami theo element geometry (rule mới). Test production responsive/theme/keyboard/history/filter/load/delete và regression Role/Reading.

## Nghiệm thu

History filter và pagination thực sự đổi danh sách; reset không phá dữ liệu; drawer keyboard đóng/return focus. Setup và active session không overflow320/390/430/768/1280, Sunshine/Sakura/Mint/Night; utility buttons transparent, CTA theme đúng. npm run check:css, npm run check, production build và affected E2E. Mock YouTube/provider không là live acceptance.

## User follow-up: scroll and video size

Bound the main scroller to the workspace height, overriding generic lesson-page auto margins/760px width at the owning scoped rule. Verify actual wheel movement and final paragraph visibility with50-paragraph story/conversation, not only horizontal overflow. Dictation desktop video receives60% of full lesson width and should exceed550×300 at1280; stack below1100. Verify narrow Check reachability and70-line transcript wheel-to-end. History filtering/scroll remains independent.
