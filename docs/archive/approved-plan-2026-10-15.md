# Kế hoạch cải tổ CoachMyEnglish — bản chờ duyệt

Ngày khảo sát: 15/10/2026. Repo: `/Users/trunglk/Documents/trung-github/eng-vocabulary`. Commit khảo sát: `426c888`.

Đề xuất: giữ nền Next.js/React/Tailwind và dữ liệu học hiện có; làm theo thứ tự **workflow agents → môi trường và số đo gốc → thiết kế mẫu → chuyển từng tính năng → tối ưu và chống tái diễn**.

Đây là tài liệu đề xuất, chưa triển khai thay đổi sản phẩm hay cài Inspo/skill mới. Không cam kết phần trăm tiết kiệm token hoặc tăng tốc khi chưa có baseline.

## 1. Hiện trạng đã xác minh

Kiểm kê toàn bộ `src`: 103 tệp, 20.208 dòng; 17 trang và 8 API routes. Đã rà cấu trúc/imports, nơi quản lý state, gọi API và lưu dữ liệu trên toàn bộ các lớp; đọc sâu các luồng tra từ, flashcards, Reading, Speaking, Dictation, TTS, settings, export/import, layout và PWA. Đây là khảo sát kiến trúc để lập kế hoạch, chưa phải xác nhận mọi dòng code đều đúng hay audit bảo mật toàn diện. Dependency và output sinh tự động không được coi là code sản phẩm để đọc lại.

| Mảng | Phát hiện | Hệ quả / việc cần làm |
|---|---|---|
| Stack | Next.js 16.1.1, React 19.2.3, Tailwind 4; README còn ghi Next.js 14 | Cập nhật hướng dẫn theo code và lệnh thực tế |
| Tài liệu | Chưa có `docs/`, `AGENTS.md`, `GEMINI.md`; hướng dẫn nằm ở README, AGENT_GUIDE, AGENT_INSTALL_GUIDE, SECURITY, task, CHANGELOG | Tạo một hệ tài liệu có chỉ mục và nguồn chuẩn |
| Bộ agent | `.agent` chứa 36 skills, 10 rules, 3 workflows; khoảng 18.163 dòng Markdown; đang bị `.gitignore` loại trừ | Khó tái tạo trên máy khác; nhiều skill cho stack repo không dùng; không có nghĩa tất cả 18.163 dòng đều tự động được nạp |
| Tính tương thích | Rules hiện dùng `activation:`; tài liệu Antigravity hiện yêu cầu `trigger:` cho rule dạng module | Kiểm tra phiên bản client, sửa định dạng và kiểm thử discovery thực tế |
| Công việc cũ | `task.md` để nhiều hạng mục Settings/Custom Q&A chưa xong dù code đã có | Agent mới có thể làm lại việc đã hoàn thành |
| UI | Dark mode bị cố định trong root layout; có field `theme` nhưng chưa có cơ chế theme tương ứng; màu và bố cục hardcode nhiều nơi | Xây design tokens và cơ chế theme xuyên suốt |
| Font | Layout nạp Inter vào `--font-inter`, CSS lại tham chiếu `--font-geist-sans` và có Arial fallback | Sửa một nguồn font thống nhất, kiểm tra cả tiếng Việt và IPA |
| Navigation | Mobile có 6 mục, nhãn 10px; nhiều màn học dùng layout fixed riêng | Thiết kế lại điều hướng, vùng chạm, safe area và bàn phím |
| Trùng logic | `/news` và `/reading/today-news` chứa nhiều logic nguồn tin/cache/reader tương tự | Chọn một implementation chuẩn, giữ liên kết cũ bằng điều hướng tương thích |
| Component lớn | Speaking page 1.185 dòng, ArticleReader 1.140 dòng | Tách theo trách nhiệm và vòng đời; không chia chỉ để đạt số dòng tùy ý |
| Dữ liệu Reading | Trang lưu bài bằng `story_<id>`, export/import dùng `reading_story_<id>` | Có nguy cơ backup thiếu bài / import không được màn Reading tìm thấy; cần regression test |
| Backup API key | Export xóa Gemini/ElevenLabs/Murf key nhưng chưa xóa `supadataApiKey` | Bổ sung lọc tất cả credential theo schema, kiểm thử với key giả |
| Flashcards | Có thư viện SM-2 nhưng hook đang chọn thẻ bằng trọng số trong RAM | Cần chốt hành vi mong muốn; không tự thay thuật toán trong đợt đổi giao diện |
| PWA | SW cache vài asset, navigation/API đi network; version SW v4.0.0 khác package v5.1.0 | Mô tả chính xác mức offline, kiểm tra cập nhật cache thay vì hứa offline toàn bộ |
| Kiểm thử | Chưa thấy test suite `.test`/`.spec` trong `src`, scripts chỉ dev/build/start/lint | Thêm kiểm thử bảo vệ các luồng có rủi ro khi refactor |
| Môi trường | TypeScript thiếu `_tsc.js`/`typescript.js`; ESLint thiếu file plugin React Hooks | Chưa chạy được lint/typecheck/build để kết luận chất lượng code hoặc đo bundle hiện tại |

Đã xem bản deploy từ link README; URL chuyển đến `coachmyenglish.vercel.app`. Đây chỉ là đối chiếu giao diện, chưa chứng minh bản deploy cùng commit với checkout và chưa đo performance bằng trace.

Khi thử build, Next.js tự chạy bước cài TypeScript. Thay đổi phát sinh ở `package.json` và `package-lock.json` đã được hoàn nguyên; kiểm tra Git sau đó sạch. Dependency local vẫn cần được dựng lại có kiểm soát ở giai đoạn triển khai.

Nguồn về định dạng rules: [Antigravity Rules](https://antigravity.google/docs/rules/). Nguồn về mốc chuyển đổi: [Workflows to skills migration](https://antigravity.google/docs/migration/workflows-to-skills/) thông báo workflow cũ ngừng hoạt động **19/10/2026**.

## 2. Bộ skill nên chọn

Số sao được đọc trực tiếp từ GitHub API ngày 15/10/2026. Cột push là lần push gần nhất của **repo**, theo UTC, không khẳng định từng skill trong repo vừa thay đổi. Stars là tín hiệu cộng đồng; không phải số người dùng hoặc bảo đảm chất lượng.

| Nguồn gốc | Stars | Push repo gần nhất (UTC) | Phần có ích cho project | Quyết định đề xuất |
|---|---:|---|---|---|
| [OthmanAdi/planning-with-files](https://github.com/OthmanAdi/planning-with-files) | 27.456 | 14/10/2026 | Plan, phát hiện, tiến độ tồn tại trên disk để tiếp tục sau mất context | Dùng cơ chế planning theo task; chọn đường tích hợp nhẹ phù hợp từng host |
| [muratcankoylan/Agent-Skills-for-Context-Engineering](https://github.com/muratcankoylan/Agent-Skills-for-Context-Engineering) | 18.136 | 12/10/2026 | `filesystem-context`, `context-compression`, `context-optimization` | Tham khảo khi thiết kế workflow; không bật cả bộ cho mọi lần sửa code |
| [obra/superpowers](https://github.com/obra/superpowers) | 299.164 | 10/10/2026 | `systematic-debugging`, `verification-before-completion` | Chọn lọc quy trình tìm nguyên nhân và xác minh; không cài toàn framework mặc định |
| [anthropics/skills](https://github.com/anthropics/skills) | 181.157 | 09/10/2026 | `frontend-design`, `webapp-testing` | Dùng frontend-design đang có; thêm/testing theo nhu cầu |
| [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | 135.848 | 14/10/2026 | `ui-ux-pro-max`: tra style, typography, màu, UX, motion và hướng dẫn theo stack | Thay bản cũ của project bằng bản được rà soát; tránh nhiều bản trùng tên |
| [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | 32.428 | 14/10/2026 | `vercel-react-best-practices`, `web-design-guidelines`; composition khi cần | Bổ sung React performance; tái dùng guideline đã có |
| [addyosmani/web-quality-skills](https://github.com/addyosmani/web-quality-skills) | 2.940 | 24/08/2026 | `performance`, `core-web-vitals`, `accessibility` | Tái dùng performance đang có; đọc thêm đúng nhánh cần đo |
| [openai/skills](https://github.com/openai/skills) | 28.072 | 08/09/2026 | Catalog chính thức và công cụ tạo skill cho Codex | Dùng công cụ sẵn có để đóng gói workflow riêng của repo |

Tín hiệu sử dụng bổ sung từ skills.sh: [frontend-design khoảng 987,6K lượt cài](https://skills.sh/anthropics/skills/frontend-design), [React best practices khoảng 801,4K](https://skills.sh/vercel-labs/agent-skills/vercel-react-best-practices), [UI UX Pro Max khoảng 396,3K](https://skills.sh/nextlevelbuilder/ui-ux-pro-max-skill/ui-ux-pro-max), [planning-with-files khoảng 45,7K](https://skills.sh/othmanadi/planning-with-files/planning-with-files). Đây là số lượt cài do registry hiển thị, không phải người dùng duy nhất hay người dùng hoạt động.

**Cách dùng gọn:** mỗi việc chọn một workflow chủ đạo. Thiết kế dùng frontend-design; UI UX Pro Max chỉ tra phần cần thiết; web-design-guidelines dùng ở bước review. Tối ưu dùng performance để đo, rồi tra rule React liên quan. Context Engineering là tài liệu thiết kế hệ thống, không cần nạp thường trực.

Planning-with-files hiện có hooks và cadence ghi/đọc khá dày. Cần kiểm tra đường tích hợp Codex/Antigravity thực tế; không mặc định hook dành cho host này cũng chạy ở host kia. Nếu chỉ cần kế hoạch và bàn giao, ưu tiên skill nội bộ ngắn sử dụng mô hình file-backed của nó, ghi rõ nguồn/license và những phần đã điều chỉnh. Không bật cơ chế tự tiếp tục sau hoàn thành hoặc đọc lịch sử chat khi chưa có nhu cầu.

Mọi skill bổ sung sẽ được rà nội dung, lưu nguồn + commit/version và phạm vi cài đặt; ưu tiên phạm vi project. Tái dùng skill global đã có thay vì cài thêm bản trùng. Những skill Vue/MongoDB/NestJS/Docker… không phục vụ code hiện tại sẽ được đưa khỏi vùng discovery của project, giữ bản cũ trong archive.

## 3. Workflow tài liệu dùng lâu dài

Mục tiêu: agent vào một task biết **cần đọc gì, đã làm gì, vì sao, bước tiếp theo là gì**. Không phải đọc cả repo hoặc cả docs ở mọi lượt.

```text
AGENTS.md                      Quy tắc tối thiểu + chỉ đường theo loại việc
.agents/skills/                Các workflow đã chọn, dùng chung khi host hỗ trợ
docs/
  README.md                    Chỉ mục: câu hỏi nào → tài liệu nào
  architecture.md              Ranh giới UI / hooks / services / API
  development.md               Setup và lệnh kiểm tra có thật
  data-and-storage.md          Schema, storage keys, export/import, migration
  features/                    Vocabulary / Reading / Listening / Speaking / Settings
  design/                      Tokens, component states, flow, motion, reference
  performance/                 Budget + bản tóm tắt baseline và kết quả
  decisions/                   Chỉ lưu quyết định khó suy ra từ code
  work/<task-id>/
    task_plan.md               Mục tiêu, phạm vi, tiêu chí xong, các chặng
    findings.md                Phát hiện + bằng chứng cần giữ
    progress.md                Đã làm / kiểm tra / lỗi / bước tiếp theo
  archive/                     Lịch sử cũ, không nạp khi bắt đầu task
```

Không tạo hai bản hướng dẫn nội dung giống nhau cho hai agents. Antigravity hiện hỗ trợ `AGENTS.md` và `.agents/skills`; xác minh discovery trên phiên bản đang dùng. Chỉ thêm adapter/GEMINI.md mỏng nếu client thực tế cần, và adapter dẫn về nguồn chuẩn. [Tài liệu Antigravity Skills](https://antigravity.google/docs/skills?app=antigravity-ide).

Luồng tác vụ:

1. Đọc quy tắc ngắn, task được chỉ định, Git status/diff và checkpoint mới nhất.
2. Theo chỉ mục đọc tài liệu của đúng tính năng; mở source liên quan bằng tìm kiếm có mục tiêu.
3. Sửa theo phạm vi và tiêu chí đã thống nhất; task nhỏ có thể chỉ dùng một ghi chú ngắn.
4. Chạy kiểm tra tương ứng, ghi kết quả kèm commit/diff và điều kiện môi trường.
5. Cập nhật checkpoint khi xong một chặng, trước chuyển agent hoặc sau phát hiện quan trọng.
6. Chỉ sửa docs khi hành vi, contract, setup hoặc quyết định thực sự đổi; archive khi task xong.

Checkpoint lưu: mục tiêu, phần đã xong, file/commit thay đổi, quyết định, kiểm tra đã chạy, lỗi còn lại, thử nghiệm thất bại và bước tiếp theo. Không chép nguyên transcript hoặc terminal log dài vào checkpoint.

Chống thao tác trùng: kiểm tra trạng thái Git trước khi tin ghi chú cũ; mỗi task có ID/owner/branch riêng; một người/agent chịu trách nhiệm ghi task đó. Nếu Codex và Antigravity làm đồng thời, dùng branch/worktree riêng và phân công phạm vi file. Bằng chứng test chỉ tái dùng khi code, config, dependencies và điều kiện liên quan còn khớp; final checks vẫn chạy trên thay đổi cuối cùng.

Ngân sách đề xuất cho **tài liệu riêng của repo**: AGENTS.md khoảng 500–800 tokens; phần tài liệu khởi động cộng lại khoảng 2.000 tokens trước khi tải nhánh liên quan. Đây không bao gồm prompt hệ thống/tool schema của ứng dụng. Tài liệu feature dài thì chia theo chủ đề, không cắt mất invariant để đạt số tokens.

Kiểm chứng bằng 3 tình huống: sửa bug nhỏ, thêm một thay đổi UI, và chuyển task đang dở từ Codex sang Antigravity. Agent nhận bàn giao phải biết mục tiêu, file đã đổi, kiểm tra đã chạy, lỗi còn lại và hành động kế tiếp mà không phải đọc lại toàn project.

Đo input/output/cached tokens riêng khi client cung cấp usage. Nếu không có usage, chỉ báo proxy như số file đọc, lượng text và số tool calls; không gọi đó là tokens chính xác. Mục tiêu là giảm tổng chi phí hoàn tất task, gồm cả công đọc lại và sửa sai.

Hướng này phù hợp với [hướng dẫn OpenAI về skill descriptions và progressive disclosure](https://developers.openai.com/blog/rethinking-skills-and-prompts-for-gpt-6-astra): hướng dẫn gọn và chỉ đọc tài liệu khi đúng tác vụ.

## 4. Hướng làm lại UI/UX

Giả định thiết kế: người Việt học tiếng Anh trên điện thoại, thường mở app cho một việc ngắn; cần vào bài nhanh, đọc rõ và nghe/nói ổn định. Các khả năng hiện có vẫn là phạm vi sản phẩm chính.

| Phương án | Cảm giác | Ưu / đánh đổi |
|---|---|---|
| A — Học tập trung, đề xuất chọn | Nền sáng sạch, chữ rõ, xanh lam/xanh ngọc làm điểm nhấn; có dark/system | Hợp tra từ, đọc bài dài, làm bài và kiểm soát motion |
| B — Học thân thiện | Màu tươi, hình khối mềm, phản hồi hoàn thành rõ | Hấp dẫn hơn nhưng cần tiết chế để tránh nhiễu hoặc tăng asset |
| C — Tập trung với nền tối | Phát triển nhận diện hiện có, giảm glow/gradient, làm lại phân cấp | Thay đổi thị giác ít hơn; vẫn cần kiểm tra tương phản và theme sáng |

Đã gọi hosted Inspo bằng `recommend` và `search_screens`. Kết quả giáo dục có Duolingo, Babbel, Brilliant; nhóm gọn/tập trung có Flomo và Superlist. Đây là **reference để nghiên cứu**, chưa phải template đã chọn hay bộ màn hình app đã xác minh. Catalogue có nhiều landing pages; không bê hero hoặc khoảng cách của trang marketing vào màn học.

Ứng dụng vào sản phẩm:

- Trang đầu: tra từ dễ thấy, truy cập học tiếp từ dữ liệu có thật, các bài học được nhóm rõ.
- Tra từ → nghe → xem nghĩa → lưu → mở ôn tập: một luồng nối liền, giảm chuyển màn không cần thiết.
- Reading: chữ 16–18px, line-height phù hợp; audio controls dễ chạm; tra từ trên mobile bằng sheet/popover được kiểm tra với selection và bàn phím.
- Dictation: video, câu đang luyện, nút phát lại và ô trả lời có thứ tự rõ; bảo vệ đáp án khi chuyển câu.
- Speaking: phân biệt rõ đang nghe / đang gửi / đang phát / đã dừng / lỗi; feedback chi tiết mở theo nhu cầu.
- Settings: nhóm âm thanh, tích hợp, dữ liệu và giao diện; hướng dẫn API key xuất hiện ở đúng tính năng cần nó.
- Navigation: thử cấu trúc tối đa 4–5 mục mobile, giữ deep links cũ; kiểm tra safe area, màn nhỏ và bàn phím che nút.

Design system: semantic tokens cho màu/spacing/type/radius/elevation; light/dark/system thật; một hệ icon thống nhất; đủ loading/error/empty/success/disabled/focus states. Font được kiểm tra tiếng Việt và IPA trước khi chốt.

Motion chỉ hỗ trợ thao tác: lật thẻ, mở sheet, đổi trạng thái microphone, xác nhận lưu. Ưu tiên CSS transform/opacity, hỗ trợ reduced motion. Không thêm thư viện animation lớn hoặc WebGL chỉ để trang đẹp hơn.

Brand/favicon: tạo biểu tượng đơn giản nhận ra ở 16px, thống nhất favicon SVG/ICO/PNG, Apple touch icon và PWA icons 192/512 với vùng maskable. Dùng frontend-design/UI UX Pro Max và asset SVG phù hợp; chưa có lý do cài một skill favicon riêng chưa được kiểm chứng. Có thể giữ gợi ý nhận diện từ mascot hiện tại nếu bạn muốn.

Đầu ra trước rollout: 3 hướng moodboard gọn và mẫu tương tác mobile cho Home/Tra từ, Reading, Speaking; chọn một hướng làm chuẩn cho các màn còn lại.

## 5. Inspo và công cụ đo — phân biệt với skill

| Công cụ | Stars GitHub | Vai trò |
|---|---:|---|
| [Nutlope/inspo](https://github.com/Nutlope/inspo) | 896 | MCP tìm ảnh/reference và design system của website |
| [ChromeDevTools/chrome-devtools-mcp](https://github.com/ChromeDevTools/chrome-devtools-mcp) | 53.546 | Ghi trace, phân tích main thread/network và tương tác |

Inspo không phải thư viện UI runtime. [README installer](https://github.com/Nutlope/inspo/blob/main/apps/mcp/README.md) xác nhận có Codex trong danh sách client tự nhận diện; chưa liệt kê Antigravity, nên không hứa lệnh install tự cấu hình được cả hai.

Sau khi duyệt: kiểm tra phiên bản package, chạy `npx -y inspo-mcp install --dry-run`, giới hạn client cần dùng, rồi cài cấu hình tương ứng. Antigravity sẽ dùng endpoint/stdio theo khả năng MCP của phiên bản thực tế. Chỉ bật khi làm thiết kế, lưu shortlist vào docs để không tìm lại mỗi task.

Có thể giới hạn output bằng profile lite/text và maxTokens; khi cần đánh giá thị giác thì lấy đúng vài ảnh đã chọn. Trong lần nghiên cứu này đã dùng hosted endpoint chỉ đọc, chưa cài cấu hình MCP lên máy.

## 6. Đo và tối ưu mobile

### Lấy baseline trước khi sửa

Khôi phục dependencies từ lockfile bằng quy trình sạch và chọn Node LTS tương thích. Chạy lint/typecheck/build thành công hoặc ghi rõ lỗi code tồn tại; bổ sung scripts còn thiếu. Đo trên production build `build + start`, không dùng dev server làm kết luận tốc độ.

Đo các hành trình: trang đầu/tra từ, từ đã lưu/flashcards, đọc bài + tra từ + TTS, Dictation, Speaking và Settings. Dùng fixture cố định cho so sánh UI; tách thời gian backend/nhà cung cấp AI/audio khỏi thời gian phản hồi giao diện.

Ghi rõ browser/tool version, viewport, CPU/network profile, cache lạnh/ấm và dữ liệu mẫu. Mỗi số đo headline chạy ít nhất 3 lần cùng điều kiện, báo median và khoảng dao động. Dùng Chrome mobile emulation để tái lập, rồi kiểm tra Android tầm trung và iPhone/Safari thật khi có thiết bị, nhất là mic/audio/PWA.

DevTools performance trace để tìm nguyên nhân; Lighthouse CLI/CI để kiểm tra navigation và hồi quy; interaction trace cho thao tác thật; CrUX/RUM nếu có dữ liệu người dùng. Navigation Lighthouse không thay thế phép đo INP. Không có CrUX được ghi là chưa có dữ liệu, không phải đã pass.

### Các giả thuyết ưu tiên cần kiểm chứng

| Quan sát từ code | Cách xác minh | Hướng xử lý nếu xác nhận |
|---|---|---|
| ArticleReader có hai đường translate cùng đoạn, trong effect và vòng phát audio | Đếm request khi bật auto-translate, đổi đoạn và bấm nhanh | Một luồng điều phối, cache/dedupe, bỏ kết quả lỗi thời |
| useSettings tải voices trong effect và còn gọi khi đổi provider; mỗi consumer giữ state riêng | Network log và React Profiler khi đổi provider/chuyển trang | Tách settings khỏi voice catalogue, cache và chia sẻ state đúng phạm vi |
| Reading/Speaking chứa state và render cây nội dung lớn | Profile nhập chữ, cuộn bài dài, xem session nhiều lượt | Tách vùng cập nhật; chỉ dùng memo/virtualization khi trace chứng minh cần |
| Provider TTS import tập trung; video/SDK có thể tăng tải | Bundle analyzer theo route, network coverage | Lazy load phần thực sự nặng; ReactPlayer đã dynamic import thì không làm lại cùng việc |
| Package có Three/R3F và vài parser không thấy được import trong source hiện tại | Dependency/import/build audit | Dọn dependency thừa nếu xác minh; không kết luận chúng đang vào bundle mobile |
| News scraper đợi lấy OG image của các bài thiếu ảnh | Timing server và waterfall của nguồn cố định | Cache metadata, giới hạn concurrency/thời gian, trả nội dung sớm khi phù hợp |
| Lưu session/history bằng localStorage và serialize toàn bộ | Long-task trace với lịch sử dài, đo thao tác ghi | Giảm ghi trùng, gom ghi có flush bảo toàn dữ liệu; cân nhắc IndexedDB cho dữ liệu lớn |
| Audio dùng global state, abort, timer, blob URL; Dictation tạo timer theo câu | Test phát/dừng/chuyển trang/chuyển câu nhanh và theo dõi tài nguyên | Hủy timer/request đúng vòng đời, giải phóng URL, xử lý kết thúc/cancel nhất quán |
| Nhiều ảnh, font chưa nối đúng biến, blur/shimmer | Trace LCP/CLS/paint, thống kê asset đang tải | Sửa tài nguyên LCP, kích thước ảnh, font và hiệu ứng theo bằng chứng |
| Service worker chủ yếu đi network | Kiểm tra cache lạnh/ấm, mất mạng và nâng phiên bản | Chính sách cache/version đúng phạm vi; không cache API key hoặc phản hồi riêng tư tùy tiện |

### Tiêu chí nghiệm thu

- Hướng tới Core Web Vitals p75 mobile: LCP ≤ 2,5 giây, INP ≤ 200ms, CLS ≤ 0,1. Đây là mục tiêu field, xác nhận khi đủ dữ liệu người dùng. [Ngưỡng chính thức](https://web.dev/articles/vitals).
- Lab trước/sau cùng điều kiện, có trace và số liệu; interaction trace riêng cho gõ đáp án, bật mic, tra từ và chuyển câu. Không gọi median lab là p75 field.
- Ngân sách JS/CSS/network theo route chốt sau baseline; mức mở đầu để thảo luận là JS nén khoảng 300KB cho các route nội dung chính, ngoại lệ SDK/video phải ghi rõ.
- Chuyển màn và gõ không bị đứng do xử lý nội bộ; chỉ báo tải xuất hiện khi chờ dịch vụ. Độ trễ nhà cung cấp AI/TTS đo riêng.
- Không mất bài/lịch sử khi reload, import/export hoặc nâng phiên bản. Không có phát audio trùng, gửi câu trùng hay timer cũ dừng nhầm câu mới trong các test tái hiện.
- CI lưu kết quả kiểm tra và cảnh báo hồi quy theo budget đã thống nhất, thay vì chạy audit diện rộng lặp lại sau mọi sửa nhỏ.

## 7. Thứ tự triển khai và điểm duyệt

| Giai đoạn | Việc chính | Đầu ra bạn có thể kiểm tra |
|---|---|---|
| 1 — Workflow AI | Sàng lọc tài liệu/skills cũ; AGENTS + docs index; checkpoint theo task; thử bàn giao Codex ↔ Antigravity | Bộ docs gọn, ví dụ task, kết quả thử resume và chi phí đọc context |
| 2 — Nền chạy và baseline | Dựng dependency đúng lock; kiểm tra nền; fixture và test dữ liệu cần thiết; đo production build | Danh sách lỗi thật, bảng số đo ban đầu, danh sách bottleneck có bằng chứng |
| 3 — Thiết kế để duyệt | Cấu hình Inspo; shortlist reference; tokens/theme/motion; mẫu mobile cho các luồng chính | Moodboard, prototype, đề xuất favicon và so sánh A/B/C |
| 4 — Chuyển UI từng phần | Shell/theme → tra từ/vocabulary → Reading → Dictation → Speaking/IPA → Settings/brand/PWA | Từng đợt thay đổi nhỏ có preview, dữ liệu và deep links được bảo vệ |
| 5 — Tối ưu và bàn giao | Xử lý bottleneck đã đo, đo lại, regression tests, CI, đồng bộ docs | Bảng trước/sau, test report, workflow dùng cho feature/bug tiếp theo |

Ưu tiên xử lý lệch storage keys và export credential trước các refactor đụng dữ liệu. Chốt riêng yêu cầu spaced repetition trước khi đổi thuật toán. Tiếp tục dùng kiến trúc hiện có; các dependency UI/state mới chỉ thêm nếu giải quyết nhu cầu cụ thể và được chứng minh đáng giá.

Phạm vi đề nghị duyệt: lộ trình 5 giai đoạn, bộ skill chọn lọc, phương án UI A làm hướng ưu tiên. Sau khi có prototype, chốt giao diện trước khi nhân rộng. Chưa deploy production, đổi schema dữ liệu diện rộng hoặc cài hàng loạt framework trong bước lập kế hoạch này.
