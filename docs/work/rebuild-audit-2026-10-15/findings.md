# Audit CoachMyEnglish — 15/10/2026

Phạm vi đã xác nhận trực tiếp: `/Users/trunglk/Documents/trung-github/eng-vocabulary`, branch `codex/local-app-rebuild`. Workspace Engineer Roadmap ban đầu là nhầm project; không có thay đổi ứng dụng ở đó. Phiên này tạo tài liệu, bằng chứng và prototype; chưa sửa ứng dụng hay publish.

## Cách kiểm tra và giới hạn

Đã lập inventory toàn bộ **145 file / 24.321 dòng** trong `src`, `scripts`, `tests`: **26 page routes, 12 API routes, 6 layouts**. Inventory gồm hash/import/export/size; đã đọc và truy vết sâu các đường assessment → profile → roadmap → training → progress, layout/theme/nav, storage/backup, audio và các entry/caller của tính năng cũ. Đây là audit kiến trúc và các luồng trọng yếu, không tuyên bố từng dòng trong mọi bộ dữ liệu IPA/từ vựng đều đã được đánh giá ngôn ngữ học.

Browser: app người dùng tại `localhost:3001`; production snapshot riêng tại `127.0.0.1:3115`, không copy `.env` hay dữ liệu trình duyệt. Các reproduction API dùng fixture tổng hợp và không gửi request Gemini. Browser app cũ kiểm tra Dictionary, Skills, Roadmap, Training, Progress, Settings, Reading, Speaking và Dictation. Không bấm microphone, không export dữ liệu thật, không xoá storage.

## Phát hiện ưu tiên

| ID | Mức | Phát hiện / hậu quả | Bằng chứng |
|---|---|---|---|
| F01 | P0 | Chưa có generation pipeline bài học theo roadmap. Link chỉ có `type`, không có plan/day/exercise ID; training dùng mảng câu mẫu. Đổi roadmap không tạo nội dung mới và không gắn attempt vào mục đang học. | [roadmap](../../../src/app/skills/roadmap/page.tsx#L21), [training](../../../src/app/skills/training/page.tsx#L65); `api/skills/exercise` chỉ evaluate; không có caller `/api/skills/roadmap` trong UI. |
| F02 | P0 | Fallback quảng bá 8 tuần nhưng chỉ có 4 tuần, 7 planned exercises, không có lịch 56 ngày/60 phút. Target còn tự nâng theo level thay vì giữ mục tiêu người học. | [service](../../../src/services/skillAssessment.ts#L224); gọi production `/api/skills/roadmap` bằng fixture trả `estimatedWeeks=8`, `weeks.length=4`. |
| F03 | P0 | Training không commit kết quả vào roadmap, không cập nhật `completedExercises`, unlock tuần hay daily session. Không có durable checkpoint câu trả lời trong training. | [training](../../../src/app/skills/training/page.tsx#L260), [types](../../../src/types/skills.ts#L69); search write sites không có writer completion. |
| F04 | P0 | Loại bài trong plan/type không khớp renderer. 4–3–2 bị đổi sang shadowing; Forbidden Word/Sentence Builder sang Vocab Activator; vocab-in-context rơi vào dictation. Deep link `?type=forbidden_word` có shell nhưng không có bài. | [switch](../../../src/app/skills/roadmap/page.tsx#L21), [TrainingTab](../../../src/app/skills/training/page.tsx#L27); browser production đã tái hiện màn trống. |
| F05 | P0 | Chấm điểm fallback có thể báo thành công dù chưa làm: shadow rỗng được 80; forbidden rỗng được 90. AI schema chỉ `JSON.parse`, chưa validate nội dung/range/type. | [exercise API](../../../src/app/api/skills/exercise/route.ts#L15); reproduction API ở `evidence/api-reproductions.json`. |
| F06 | P0 | Progress dùng số gán sẵn: streak 14 ngày, 12.5 giờ, badges/milestones; “before” radar = “now” trừ hằng số; reading/writing suy ra từ kỹ năng khác. Đây không phải lịch sử học thật. | [progress](../../../src/app/skills/progress/page.tsx#L15), [navigation](../../../src/components/Navigation.tsx#L190), [dashboard](../../../src/app/skills/page.tsx). |
| F07 | P1 | Assessment chưa là adaptive CAT: đi tuần tự 9 câu, level theo tỉ lệ đúng chung; speaking chỉ gửi transcript nhưng vẫn gán pronunciation/fluency. Heuristic offline dựa độ dài và random. | [listening](../../../src/app/skills/assessment/listening/page.tsx#L20), [assess API](../../../src/app/api/skills/assess/route.ts#L22). |
| F08 | P1 | Retest tạo history mới chỉ một snapshot, thay roadmap; thiếu listening vẫn mặc định B1/65. Listening subscore gán offset chứ không đo từng kỹ năng. | [finalizeAssessment](../../../src/app/skills/assessment/speaking/page.tsx#L191). |
| F09 | P1 | Skills không dùng SettingsProvider để truyền BYOK đã lưu; request assess/evaluate chỉ Content-Type. API có thể âm thầm fallback dù user đã cấu hình key trong browser. Không có deadline/abort chung; thử nhiều model tuần tự. | [request assess](../../../src/app/skills/assessment/speaking/page.tsx#L150), [request evaluate](../../../src/app/skills/training/page.tsx#L266), [model list](../../../src/constants/ai.ts). Không kết luận key nào của user hợp lệ vì chưa dùng key thật. |
| F10 | P1 | Hydration mismatch khi roadmap có localStorage khác fallback SSR. useState initializer đọc browser storage trong render; Roadmap còn ghi storage khi render. | [RoadmapPage](../../../src/app/skills/roadmap/page.tsx#L11); browser console đã ghi mismatch server/client trên dữ liệu có sẵn. |
| F11 | P1 | Dark/palette chỉ lưu thuộc tính; `globals.css` đã mất các selector override theme/palette. Browser chọn Dark: `data-theme=dark`, body vẫn `rgb(255,253,249)` và ink `rgb(45,52,54)`. Hardcoded màu còn ở nav/training/progress. | [CSS](../../../src/app/globals.css#L4), [SettingsProvider](../../../src/components/SettingsProvider.tsx#L44); screenshot `evidence/dark-selected-still-light.png`. |
| F12 | P1 | Mobile nav `slice(0,5)` bỏ Dictionary, Settings và không có More. “Courses & CEFR” dẫn vào assessment; training/progress thiếu active nav match. 10px labels và màu muted fail contrast. | [Navigation](../../../src/components/Navigation.tsx#L202); browser 390px; Lighthouse contrast 4.01 thay vì 4.5 ở labels. |
| F13 | P1 | Backup chưa bao gồm `coach_skill_profile`, `coach_learning_roadmap` hoặc training attempts. Skills save nuốt lỗi setItem rồi UI có thể tiếp tục như đã lưu. | [dataTransfer](../../../src/services/dataTransfer.ts#L27), [skill save](../../../src/services/skillAssessment.ts#L194). |
| F14 | P1 | Source mới bypass audio lifecycle đã có: training tự tạo recognition/TTS, không có unmount cleanup; mascot infinite motion chưa dùng JS reduced-motion; sparkle RAF vẫn chạy khi không có hạt. Sound default bật, setter không có caller settings. | [training](../../../src/app/skills/training/page.tsx#L197), [ChibiMascot](../../../src/components/manga/ChibiMascot.tsx#L113), [SparkleCursor](../../../src/components/manga/SparkleCursor.tsx#L108), [KawaiiSound](../../../src/components/manga/KawaiiSound.ts#L8). Mức CPU/pin của từng hiệu ứng chưa trace tách riêng. |
| F15 | P1 | Docs báo “Completed All Phases”, nhưng không có acceptance cho tạo bài/chấm/lưu/mở khoá; 14 unit tests chỉ audio/data. E2E không cover Skills; assertion desktop nav còn kỳ vọng 5 mục, source hiện 7. | [checkpoint cũ](../chibi-manga-skills-assessment/progress.md), [tests](../../../tests/e2e/app.spec.ts#L25). |
| F16 | P1 | Production mobile hiện LCP median 3.11–3.74s; training CLS median 0.079, max 0.079; A11y 96 ở bảy route đo. Google Analytics ~180KB trên navigation đo. | [measurements](performance.md); không gọi đây là field CWV. |

## Những phần nên giữ và cải tiến tiếp

Dictionary hiện đã có same-origin endpoint, deadline và guard request cũ; không mặc định vẫn là lỗi treo của checkpoint trước. Shared SettingsProvider, TTS cancellation/epoch, Reading storage canonical keys, backup credential stripping, audio/data tests, route compatibility và performance scripts có giá trị. Tránh viết lại các phần này chỉ vì đổi giao diện.

Reading/Roleplay/Dictation/IPA là stateful screens lớn và có nhiều timer/audio/storage. Chỉ tách theo boundary có regression test: reader/player/history, conversation state, dictation session, pronunciation recording. Không đổi thuật toán flashcard trong redesign; `useFlashcards` hiện dùng trọng số phiên học, khác helper SM2, cần mô tả đúng trước khi làm feature lịch ôn mới.

## Kiểm tra đã chạy

- `npm run check`: pass docs, typecheck, 14/14 tests và lint trên source hiện tại trước khi thêm tài liệu audit cuối.
- Snapshot production `next build --webpack`: pass; Node v24.19.0, build `uqiKQQK_n8XkA6mFKppFF`.
- 21 Lighthouse navigations: 7 routes × 3; [báo cáo](performance.md).
- Browser mobile/desktop và API fixture: như các bằng chứng trên. Không test microphone thật, provider live, production PWA/HTTPS, thiết bị iPhone/Android thật hay field INP.
- `git diff --check`: phát hiện lỗi whitespace có sẵn `src/app/globals.css:226: new blank line at EOF`; audit không sửa file nguồn đó.

Bằng chứng dài giữ ở `.local/audit-2026-10-15/` và `.local/performance/audit-2026-10-15/`. Bản tóm tắt, API fixture và ảnh quan trọng được giữ trong thư mục `evidence` của task này. Không lưu keys hoặc transcript thật.
