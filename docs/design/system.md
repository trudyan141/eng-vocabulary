# Approved design system · Chibi School Club v3

**User approved 15/10/2026. This is the implementation target; app CSS may still be legacy until W2/W4 acceptance.** Keep the reviewed layout. The old cool-paper/blue workspace, manga tokens and red-panda assets are superseded. [Visual reference](../work/rebuild-audit-2026-10-15/design-review.html) is static demo data, not production code or storage. Product behaviour comes from feature contracts.

## Semantic tokens

| Token | Sunshine default | Sakura | Mint | Night |
|---|---|---|---|---|
| paper | #FFFEF9 | #FFFAFC | #F7FFFC | #242034 |
| surface | #FFFFFF | #FFFFFF | #FFFFFF | #302940 |
| ink | #302642 | #302642 | #302642 | #FFF7FF |
| muted | #70617F | #70617F | #70617F | #C4B4D2 |
| accent / wash | #7041C4 / #EFE7FF | #AC326B / #FFE3EF | #146A89 / #DDF4FF | #DDB4FF / #453057 |
| primary / foreground | #FFCA45 / #4F3510 | #FFABC6 / #64233F | #77DFC0 / #164D3F | #FFD05E / #51330B |
| primary base | #D9A328 | #DC7A9E | #4BAF91 | #B88A2E |
| hero / line | #FFF0BE / #EBC15E | #FFE7EF / #ED9FB9 | #DCF9EC / #89CEB4 | #4B392E / #947143 |
| outline | #E2D9EF | #F1D4E2 | #CFE8DE | #544460 |
| success | #147657 | #147657 | #147657 | #86E3B5 |

Use semantic foreground/background pairs; never globally invert `text-white`. Palette Sunshine/Sakura/Mint independent of light/dark/system. Night is the shared dark rendering of the selected palette. Migrate historic appearance preferences explicitly; preserve voice/provider preferences. Theme bootstrap prevents flash/hydration mismatch; no browser-storage reads/writes during SSR render.

## Type/layout/primitives

Self-host Nunito variable Latin+Vietnamese (existing approved WOFF2+OFL assets under audit/assets, total52192bytes). IPA requires tested glyph fallback. Body/input16–18px, control≥14px, metadata≥12px sparingly, reader18px/1.8lineheight, headings26–32px/700–800. Body weight500, labels600–700; avoid bolding all supporting copy. Prototype's smaller metadata is not a production standard.

Spacing4/8/12/16/24/32. Main/sidebar/grid remain as reviewed: desktop primary five learning destinations with secondary tools; mobile Today/Roadmap/Practice/Words/More, Dictionary shortcut, all old features reachable. `/` Dictionary, `/skills` Today; preserve legacy URLs/redirects. Focused lesson has compact back/save controls, no dock crowding input. Account for mobile keyboard and safe-area.

Primary buttons radius12–16px, border2px/base3–4px, pressed transform2px with fixed height. Secondary buttons use a light outline without the heavy base; utility icons have no persistent fill/border/shadow, with visible keyboard focus and adequate hit areas. Panels20–26px, soft base shadow. Ordered lesson rows stay lists, not ornamental candy cards everywhere. Shared semantic icons+labels; icon hit target44–48px, visible focus, proper link/button/dialog/switch semantics. Every family covers loading/empty/error/disabled/success/offline/provider-unavailable, not a pretty ready state only.

## Pami, motion and sound

Approved identity: ivory chibi **kitten**, lavender headphones, mint bow. Use [generated delivery assets/prompts](../work/rebuild-audit-2026-10-15/assets/mascot-generation.md). Approved original PNG masters are1254². Avatar is exported384²; responsive atlases384²/768²/native1254² preserve alpha and use density-aware source selection. The native atlas is418²per pose, not infinite detail; inspect actual rendered sizes and transfer cost. Ship WebP derivatives, not PNG masters; keep dimensions/aspect ratio reserved to prevent CLS. Same identity in Today/avatar/lesson/brand; export/test dedicated16/32/favicon/apple/maskable assets in W4-SETTINGS.

Single detailed trigger/copy/sound reference: [v3 interaction matrix](../work/rebuild-audit-2026-10-15/motion-sound-mascot-vi.md). Nine poses: idle/hover/love/listening/correct/retry/complete/reminder/thinking. These are generated expression frames + CSS transforms, not a skeletal rig. Hover/focus/tap equivalents; friendly guidance, no shame/streak pressure. Hero≈220–245px desktop/106–126px mobile; lesson pose small and never obscures input/CTA. No global cursor sparkles/canvas/idle loop.

Action motion: press100–150ms, panel/feedback200–280ms, check300ms, avatar400ms, cheer550ms, max8stars <1s. Transform/opacity only, do not wait for animation before Next. OS/manual reduced motion removes JS/CSS motion/particles but keeps pose/text/state. User can hide Pami; idle45s reminder only foreground unsolved/unpaused practice, no sound, dismisses on interaction. Lesson focus overrides nonessential greetings.

Cue sound off on first use; explicit opt-in persisted via shared settings. User-initiated lesson TTS remains separate. No load/nav/hover/reminder autoplay. At most one playback owner; mute/Escape/nav/background/rate/theme cancel pending/active audio and mic/timers as applicable. Bound cue duration/voices, avoid overlap with spoken lesson. Correct feedback follows validated grade; completion celebration follows successful persistence. All outcomes have text/icon when sound/motion disabled.

## Visual acceptance

All 26existing routes and dynamic catalogue examples,320/390/430/768/desktop, three light palettes+Night/system; actual contrast (normal text4.5:1, large3:1), keyboard/focus, touch, safe-area/keyboard, long Vietnamese+IPA, no overflow/covered actions/pressed reflow. Test new assets at actual sizes and performance under production build. Prototype snapshots/contrast pairs are references, not certification for React UI.

## User follow-up · 15/10/2026
The user subsequently requested a draggable floating Pami with occasional emotional encouragement, superseding the earlier fixed-only/no-idle-expression choice. One global companion replaces the tiny page-heading/lesson-buddy duplicates; large hero/gallery poses remain contextual. Position uses a separate non-learning local preference, clamps to viewport/keyboard/mobile dock, avoids focused controls and supports arrows/Home/reset/hide. Occasional foreground expressions are silent, bounded to5s, skipped during lessons/audio/input/dialogs and suppressed by OS/manual reduced motion; learning feedback still supplies pose/text. No screen-wide animation or autoplay sound.

## Follow-up: illustrated feature navigation and Pami tap
Reading/Speaking/Listening/Words feature links share Practice's surface, outlined base, small icon and themed Pami illustration. Floating Pami tap/Enter cycles six distinct friendly poses, finite gestures and complete messages (8s reading window); occasional expressions remain5s and silent. Reduced motion retains pose/text. The Pami menu exposes the shared sound opt-in/mute; muted bubble explains how to enable. Click cues are locally synthesized meow/purr/chirp (no key/network), bounded under0.5s, same single playback owner as other cues; no sounds on drag, hover or idle. Desktop positioning stays outside sidebar; bubbles flip below near the viewport top.

## Companion visibility scope · 15/10/2026
`mascotEnabled` controls only the draggable floating Pami, its greetings and reminders. Switching it off or choosing “Ẩn Pami” must preserve Pami artwork in activity/feature cards, heroes, lessons and the expression gallery. The reusable `ChibiMascot` renders contextual artwork independently of this preference; `FloatingPami` owns the visibility gate. Reduced motion and cue-sound preferences keep their separate behavior.

Floating Pami, its message and menu share a layer above the desktop sidebar (45 vs40), while navigation/modal overlays at50+ retain priority. Verify hit targets where the companion menu extends over the sidebar, rather than checking z-index alone.

## Action roles and recording · 16/10/2026
All button families use explicit semantic `data-intent`: primary = selected theme CTA (Sunshine honey/Sakura rose/Mint green/Night amber); secondary = surface with a theme outline; success = green completion; warning = amber review/skip/restart; danger = rose/red deletion; ghost = transparent icon/art controls. Shared Button supports all six. Labels/icons still communicate meaning without color. Active recording overrides its idle role with a red record state and bounded pulse; reduced motion keeps red/icon/text but removes pulse. Native tooltip/accessibility labels remain on icon actions. Toast success/error/warning/info use the same semantic pairs. Cue sounds stay opt-in and never play on load/navigation; user start tone finishes before actual capture, user stop tone follows microphone release. Silent cancellation on Escape/mute/navigation/background remains available.


## User-directed bright refinement · 16/10/2026
User requests the brightness, clear borders and friendly action response associated with Duolingo/ELSA, while retaining a distinct Pami kitten identity and original layout/branding. Updated semantic pairs above apply across feature routes; honey/rose/mint primary actions remain differentiated from calm learning surfaces. Audio utility is teal (#066C62 light / #87E5C8 dark), translation is violet or palette-appropriate purple/rose, with named icons and visible states beyond color. Plain icons never inherit filled secondary-button decoration. Standard Pami asset generation uses original masters, not the low-resolution shipped avatar as its source.

Speaking objectives use a plain text/icon trigger and one compact native dialog: desktop anchored panel, mobile bottom panel; normal list rows rather than nested green cards. Escape/outside/close restore focus. All voice selection, actual Auto resolution and previews belong to existing Settings; Speaking only consumes shared settings and exposes per-message play/translation.


## Card depth, plain text actions and manual Pami placement · 16/10/2026
Card fill owns its border/base/shadow tone via --card-fill/--card-edge. Blue, rose, mint and honey cards must not inherit a universal lilac shadow; white surfaces use a neutral surface-derived edge. Shared cards and custom colored cards set their own fill token, including inline background styles. Primary action depth remains distinct from card depth.

Do not decorate ordinary words, suggestions or inline links as filled/outlined button tiles. Use actual anchors for navigation and semantic buttons for in-place actions, styled as plain text/icon actions when no primary/selection/destructive emphasis is needed. A control's HTML button semantics do not require visible button furniture. Saved-word rows retain clear horizontal padding and keyboard focus, with a simple divider rather than individual rounded button boxes.

Pami placement belongs to the learner. Drag/drop, arrows and restored positions only clamp to viewport edges. Never inspect buttons, text, headings, focused inputs, sidebars or dock geometry to relocate Pami. Focus, navigation, new content and mood changes must not move it. Only explicit Home/reset chooses the default corner; viewport resizing can clamp an off-screen position.

## Compact panels and CSS ownership · user corrections 16/10/2026
- Popups and suggestion panels size to their content (`fit-content` with a responsive maximum), not full width by default. Use modest 8–12px internal padding when needed; short choices do not need large filled pills, empty toolbar rows or nested cards. Keep meaningful touch targets without inflating visible decoration. Long text wraps; content must remain accessible on small screens.
- Reading paragraph playback sits beside the first line, including headings. Do not vertically center it against a multiline paragraph or let shared button minimum heights shift the glyph down.
- UK/US pronunciation is a compact inline label, IPA and plain audio icon, without a padded colored tile. Vietnamese pronunciation may have a modest card using semantic theme surface/line/text tokens, never arbitrary dark gradients in light themes.
- Headword Vietnamese meaning is separate from pronunciation and translated definitions. Show loading, retry and actual save errors; persist the optional gloss with the word, including enrichment of old records, without changing IDs, examples or flashcard schedules.
- Each component/state has one owning CSS rule. Before styling, inspect existing selectors, utility classes, `data-intent` minimum sizes, media queries and computed styles. Modify/remove superseded declarations instead of stacking late overrides or escalating `!important`. Scope shared controls explicitly; verify computed layout on mobile/desktop and all themes, especially first-line alignment, padding, panel widths and transparent utilities. Do not let generic button/card selectors accidentally restyle inline actions.

## Practice controls and learner-facing copy · 16/10/2026
Speaking and Reading mode selectors share flat, content-sized text/icon tabs with a single active underline; avoid nested filled/outlined button tiles or marking all modes primary. Keep selection visible via `aria-pressed` and focus. Prompt submit controls share a fixed44×44px border-box with zero internal padding, centered20px SVG and equal inset from the prompt edges. Remove superseded mode/submit selectors rather than adding competing overrides.

A switch's label, icon and track sit in one inline-flex center-aligned control. Size the track/thumb independently from the44px interaction target; generic button height/background rules must not alter the track. Expose checked state and support keyboard activation.

Progress cards show useful learning results without implementation/scoring-ledger explanations or a technical timezone selector. Use the device timezone consistently. Saved words missing Vietnamese meaning or pronunciation expose a compact explicit update action with loading, partial success and retry; preserve existing notes, record identity, examples and review scheduling. Do not display success until the DB write completes.

## Mandatory CSS ownership
All new UI work and fixes follow [CSS ownership contract](css-ownership.md), including its layer order, component owners, zero-importance/zero-duplicate rule and computed-style/browser checks. `npm run check:css` is included in `npm run check`. Saved-word UK/US IPA stays immediately beneath its respective speaker in the always-visible card header, independently of expansion.

## Contextual UI review

Áp dụng cho mọi feature/fix/polish có thay đổi UI, kể cả thay đổi nhỏ:

- Dùng skill UI/UX phù hợp (`ui-ux-pro-max`; thêm `impeccable` khi cần rà độ hài hòa/phân cấp). Đọc quy tắc và xem UI hiện tại trước khi chọn cách sửa; chạy skill không thay thế việc đánh giá kết quả render.
- Đánh giá toàn bộ cụm: nền cha, nền con, màu chữ/viền/icon, phân cấp và khoảng cách. Dùng màu semantic và tông kế thừa từ trạng thái/theme. Không thêm thẻ trắng/nền trung tính cố định vào khối màu chỉ để nhấn mạnh một đoạn. Ưu tiên kiểu chữ, khoảng cách và đường phân cách nhẹ; chỉ thêm nền riêng khi có mục đích rõ và hòa hợp với nền cha.
- Nội dung học liên quan trực tiếp phải ở cạnh nhau: bản dịch dưới câu gốc, transcript trên giải thích. Popup dành cho thao tác cần focus riêng hoặc settings/tips, không phải mặc định cho bản dịch một câu.
- Kiểm tra render trên production ở đúng vị trí sử dụng, không chỉ đọc CSS hoặc xem ảnh setup. Rà các trạng thái thực sự bị ảnh hưởng: trước/sau trả lời, đúng/sai, loading/error/retry, disabled, bản dịch mở/ẩn và nhiều câu dài cùng mở. Nhãn lựa chọn (A., B., …) không tách dòng; câu gốc/bản dịch vẫn đọc rõ sau khi khóa đáp án. Bao phủ bốn theme, mobile/desktop và zoom200%; xem ảnh ít nhất của đúng/sai ở theme sáng và tối, kiểm tra geometry/contrast/focus.
- Trước bàn giao ghi skill đã áp dụng, ảnh/viewport/state đã xem và giới hạn kiểm chứng trong checkpoint. Build/lint hoặc detector pass không đủ để khẳng định giao diện đẹp, hài hòa hoặc đã nghiệm thu.

## Sentence translation placement

Ưu tiên hiển thị bản dịch tiếng Việt bằng dòng chữ nhỏ ngay bên dưới câu tiếng Anh tương ứng, trong cùng nội dung/lựa chọn. Đây là nội dung học song ngữ, không phải settings/tips nên không áp dụng quy tắc popup cho nó. Icon dịch là thao tác riêng, không chọn/nộp đáp án. “Đang dịch…” phải chiếm đúng vị trí bản dịch, trong cùng khối/ô lựa chọn; không để trạng thái tải nằm ngoài rồi chuyển nội dung vào trong khi xong. Mỗi câu có lỗi/thử lại tại chỗ; chỉ dịch khi được yêu cầu, có thể ẩn/hiện lại và giữ bản dịch trong câu hiện tại. Không mở modal chỉ để đọc bản dịch một câu, trừ khi người dùng yêu cầu rõ. Kiểm tra câu dài, nhiều lựa chọn cùng mở, mobile/desktop/zoom200% và các theme.

## Button groups and spacing

- Các hành động liên quan đặt trong cùng một action group dùng flex/grid và `gap` nhất quán (mặc định12px, tối thiểu8px cả ngang lẫn dọc). Tách cụm nút khỏi đoạn văn/kết quả và khối kế tiếp bằng khoảng cách rõ ràng, thường16–24px; không để mép nút dính nhau hoặc dính nội dung.
- Desktop/tablet còn đủ chiều rộng thì các nút cùng nhóm nằm trên cùng một hàng, căn hàng và giữ kích thước theo nhãn. Không tách nút điều kiện ra ngoài wrapper, dùng block riêng hoặc ép full-width khiến nút xuống hàng vô lý. Chỉ wrap khi tổng chiều rộng nút + gap vượt không gian thực tế; mobile hoặc zoom lớn có thể xuống hàng với row-gap đầy đủ, không cắt nhãn hay tràn ngang.
- Rà **cả trước và sau thao tác**: nút mới xuất hiện, nhãn đổi dài hơn, loading/disabled/success/error. Ví dụ “Đã áp dụng · áp dụng lại” và “Mở lộ trình” phải cùng nhóm; khi desktop đủ chỗ phải cùng hàng, khi wrap vẫn cách nhau rõ ràng.
- Xác nhận bằng render/geometry trên desktop, mobile và zoom200%, không suy đoán từ JSX. Sửa wrapper/owner hiện có; không vá bằng margin rời rạc trên từng nút hoặc thêm CSS cạnh tranh. Giữ một hành động chính và thứ tự bàn phím trùng thứ tự nhìn thấy.

## Feature UI acceptance

Áp dụng cho mọi feature mới hoặc sửa UI, gồm tất cả màn hình con và trạng thái của feature. Mục tiêu là người học biết đang ở đâu, cần làm gì và đi tiếp thế nào, không cần hiểu cấu hình kỹ thuật.

- Settings và tips dùng popup/popover, hoặc tooltip cho giải thích ngắn; không render panel cấu hình/mẹo inline làm đẩy, co, lệch hay đổi chiều rộng nội dung chính. Popup tương tác có tiêu đề, nút đóng, Escape, quản lý focus/khôi phục focus, hỗ trợ touch và keyboard, giới hạn chiều cao/scroll riêng và safe area. Không đặt form/nút tương tác bên trong tooltip. Dùng component popup dùng chung.
- Mỗi màn có một hành động chính rõ ràng. Chỉ đưa lựa chọn cần cho bước hiện tại ra ngoài; cấu hình nâng cao, công cụ ít dùng và thống kê đặt sau disclosure/menu có nhãn dễ hiểu, mặc định đóng. Không dồn tất cả chức năng vào thanh công cụ hoặc form dài.
- Giữ mặc định hợp lý, câu chữ ngắn, thứ tự thao tác tuyến tính. Tận dụng component và mẫu tương tác đang dùng; không sinh thêm biến thể chỉ để trang trí. Chức năng cần thiết vẫn tìm được bằng bàn phím/touch.
- Kiểm tra trực quan setup **và** reader/editor, hỗ trợ, bài tập, tổng kết, lịch sử và dialog liên quan. Không coi build/typecheck hoặc một ảnh setup là đủ nghiệm thu UI.
- Bắt buộc kiểm tra 320/390/430/768/1280+, zoom200%, chữ Việt/IPA/tên dài, dữ liệu rỗng/nhiều, loading/error/disabled và mở hết panel. Không tràn ngang, cắt chữ/nút, chồng lớp che thao tác, mất vùng cuộn hoặc cố định chiều cao khiến nội dung không tới được.
- CSS sửa tại owner, có bằng chứng computed geometry/hit testing, ảnh trên build production và kiểm tra focus/keyboard/theme. Chỉ bàn giao manual test khi các màn trong phạm vi đã qua các kiểm tra này; thiếu kiểm chứng phải ghi rõ, không tuyên bố UI hoàn tất.

## Quiet learning UI · user rule 19/10/2026

- Do not create visible paragraphs/badges for routine function descriptions or idle/save/internal status: “Sẵn sàng”, “Đã lưu”, “Tiến độ đã được lưu”, “lưu trên thiết bị”, model/policy bookkeeping, or explanatory text repeating what an action does. The control and result should communicate the behavior. Remove at the owning JSX, not with broad CSS selectors.
- Keep routine save announcements screen-reader-only when useful. Keep actionable errors, missing configuration/retry, actual learning results, question/progress counts and recording/loading indicators when needed to prevent duplicate or unsafe interaction. Do not hide save failure or say saved before commit.
- While practising, hide lesson-history links/triggers; history belongs in the setup/archive or completed summary. Shadowing recordings/results have one outer panel grouping the heading and individual take cards; practice-again is separate.
- Disclosures/settings/tooltips may hold technical/privacy explanations when useful. Do not replace removed prose with new warnings, empty placeholder space or another status label. This user rule supersedes older instructions that required such prose in the learning canvas.
