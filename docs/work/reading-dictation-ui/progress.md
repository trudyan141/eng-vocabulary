# Current checkpoint

Mục tiêu: Reading/Dictation UI parity với Role; follow-up đã sửa lỗi không cuộn và video Dictation nhỏ. Nhánh `feat/reading-dictation-ui` @`8b87ff86bf22d9ed55b200f8d275ba17dabc28bc`; giữ toàn bộ dirty work, main/data không đổi.

Root cause: globals `.lesson-page` auto margin/max-width760 thắng main cùng specificity, khiến main dài5245px trong shell720px, wheel scrollTop0 và video bị chia đôi từ760px. Owner main hiện có parent-scoped rule, height100%, min-height0, margin0/max-widthnone. Dictation60/40 desktop, stack dưới1100px. Không patch CSS hoặc đổi storage.

Verification follow-up:3 regression fail đúng symptom trên build cũ;16 E2E pass trên production build `vlbwCX_IK1GYKQozdJLDu`, gồm actual wheel đến đoạn cuối story/conversation, Dictation bottom controls/transcript và video>550×300 tại1280. `npm run check` đạt (CSS/docs/typecheck/189 unit/lint), build webpack đạt, bốn theme có ảnh mới. Geometry sau sửa main720/scrollHeight5245 và wheel scrollTop1000. Evidence hiện tại: [scroll-evidence.json](scroll-evidence.json); evidence.json là kết quả UI trước follow-up, không tái dùng input cũ.

Preview hiện tại: `http://127.0.0.1:3178/reading/practice-reading` và `/listening/daily-dictation`, output `.next-reading-dictation-scroll`. Restart cùng origin nên dữ liệu giữ nguyên; người dùng reload rồi mở lại bài từ History. Test server3179 được dừng; không dừng server khác.

Giới hạn: synthetic isolated fixtures, video mạng bị chặn trong ảnh test; chưa live provider/YouTube playback/physical mobile/PWA. Không triển khai full RDR learning feature. Long logs/ảnh `.local/reading-dictation-ui/scroll-*`.

Tiếp theo: người dùng kiểm tra preview đã reload; nếu có phản hồi thì đối chiếu hash và chạy lại đúng checks ảnh hưởng. Không reset dữ liệu hoặc restart từ plan cũ.
