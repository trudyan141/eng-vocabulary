# UI v3 — Chibi School Club + Pami Kitten

15/10/2026. Bản này thay thế hướng visual Language Studio trong proposal đầu. Người dùng đã xác nhận layout structure ổn; giữ nguyên cấu trúc đó, chỉ làm lại visual/style và cập nhật plan. Đây là proposal/prototype, chưa triển khai app thật.

[Bản mẫu tương tác](design-review.html) tại `http://127.0.0.1:3116/design-review.html`. [Plan đầy đủ đã cập nhật](plan-vi.md). Bản mẫu có dữ liệu minh họa, interaction và sound hoạt động để review, không phải feature AI đã sửa.

## Định hướng

**Chibi School Club**: một câu lạc bộ học tiếng Anh tươi sáng, có Pami đồng hành. Ưu tiên học sinh khoảng 8–16 tuổi làm điểm xuất phát thiết kế; đây là giả định visual để tránh phong cách quá corporate hoặc quá mầm non, không khóa tuổi sử dụng hay thay chương trình B1/B2. Chữ nội dung vẫn đọc thoải mái với người lớn.

Giữ Today / Roadmap / Practice / Words / More, sidebar desktop, khối bài học chính, bốn bước của phiên học, cột progress phụ và focused lesson. Không đổi URL, workflow học hoặc 60 phút/ngày. Ví dụ “Chuyện vui ở trường” chỉ là nội dung minh họa cho UI.

Thay đổi gồm cả hình khối, type, nhân vật, icons, chiều sâu button và feedback; không chỉ phủ pastel lên UI cũ.

## Ba bảng màu sáng và một lựa chọn tối

| Theme | Background / hero | Primary button / chữ | Accent / wash | Vai trò |
|---|---|---|---|---|
| **A · Nắng Mật Ong**, đề xuất | `#FFFDF4` / `#FFF1C6` | `#FFC764` / `#593B12` | `#7550B4` / `#F0E7FB` | Ấm, vui và dễ đọc. Pami mèo kem + tai nghe tím làm điểm nhớ |
| **B · Vườn Hoa Anh Đào** | `#FFFAFC` / `#FFEDF4` | `#FFBBD0` / `#702A4C` | `#A54478` / `#FCE4F0` | Hồng hoa, bút/sticker và giấy trắng, dịu nhưng có contrast |
| **C · Mây Bạc Hà** | `#F6FDFF` / `#E5F8F0` | `#9CE3C9` / `#245F50` | `#256C84` / `#E0F3FA` | Xanh trong, mát và nhẹ, phối mây trời/mint |
| **D · Đêm Đom Đóm** | `#29243E` / `#4D3D55` | `#FFCE7C` / `#5D3912` | `#E5C6FF` / `#4D3D62` | Tuỳ chọn buổi tối cùng hình khối chibi; không là hướng mặc định |

Ink chung sáng `#44365D`, muted `#756882`, white surface, các vùng hỗ trợ mint/sky/pink. Chỉ dùng saturated color tại CTA/active/feedback; body text dùng màu tối, không chữ trắng trên pastel. Các cặp màu phải kiểm bằng contrast thực tế, không suy ra từ tên màu dễ thương.

## Typography và component

- **Nunito variable 400–900**, hỗ trợ tiếng Việt; dùng 800/900 cho heading, 600/700 cho body/controls. Prototype tự host hai WOFF2 Latin/Vietnamese tổng **52.192 bytes**, giữ OFL license. Không thêm Google Fonts network vào mỗi lần mở prototype.
- App thật: body/input 16–18px, line-height 1.6–1.9; control ≥14px; metadata 12px hạn chế. Prototype cô đọng một số metadata 9–11px ở mobile để so sánh hình dáng; không dùng các cỡ này làm chuẩn accessibility cho app thật.
- Button bo 14–16px, viền 2px và đáy 3–4px; nhấn chìm nhẹ 2px, không layout jump. Prototype giữ chiều cao button cố định ở pressed state; app thật phải giữ cùng contract. Icon control hit target tối thiểu 44px, mục tiêu 48px cho học sinh.
- Surface/panel bo 20–26px, nền trắng sạch, viền lavender dịu, bóng đáy thấp. List bài học giữ dạng danh sách rõ ràng, không biến mọi dòng thành viên kẹo.
- Icon SVG tròn, stroke thống nhất, icon nào có ý nghĩa thì luôn có label. Không dùng emoji hệ điều hành làm navigation hoặc vẽ mặt cười lên mọi control.
- Lookup, đọc IPA, transcript và settings vẫn cần bố cục gọn, chữ nghiêm túc; “chibi” không làm sai meaning hoặc làm chữ khó đọc.

## Pami và illustration system

Pami mới là **mèo chibi kem**, tai nghe tím, nơ bạc hà. User đã từ chối hình gấu trúc đỏ trước. Đã dùng imagegen tạo atlas9biểu cảm và avatar cận mặt, áp dụng đồng bộ hero/lesson/avatar/favicon bản review. Hình SVG cũ chỉ giữ làm lịch sử, không còn dùng trong UI.

[Xem đầy đủ bộ hình, trigger/copy, motion/sound, matrix11màn và acceptance mới](motion-sound-mascot-vi.md). File WebP tải thực tế tổng164.576bytes; giữ PNG master và prompt để tái tạo. Vào Cài đặt để thử9biểu cảm, hoặc hover/focus/click trên Pami và avatar.

Today giữ scene nhỏ cạnh nội dung; lesson dùng pose nhỏ cạnh feedback. Đúng/sai/hint/listening/complete/nhắc nghỉ có hình và chữ riêng. Không dùng mascot thay feedback bài học; không fake streak/điểm. Favicon/avatar review đã đổi, bộ icons PWA app thật vẫn cần xuất khi triển khai.

## Motion và phản hồi

Đã làm thật trong prototype: đúng/sai/trống,5câu cố định, retry/skip/next/completion, chime opt-in, browser speech/dừng/rate, lật thẻ/filter, nghĩa từ/lưu mẫu, chart và gallery9poses. Nhắc nghỉ sau45giây không thao tác chỉ trong lesson, không tiếng; user có thể tắt Pami. Không ghi vào dữ liệu học thật.

Animation ngắn theo thao tác, không loop idle. OS/manual reduced motion tắt chuyển động nhưng giữ chữ/pose/state. Sound tắt lần đầu, lưu lựa chọn prototype riêng; không autoplaynav/hover. Mute/Escape/nav/tabhidden dừng playback; không chồng giọng đọc và chime. [Đặc tả v3](motion-sound-mascot-vi.md) là nguồn chi tiết duy nhất cho phần này.

## GitHub và website reference đã kiểm tra

Stars đọc GitHub API15/10/2026, là popularity cấp repo, không phải bảo chứng phù hợp hoặc số active users. Metadata ở [chibi-research.json](evidence/chibi-research.json).

| Nguồn | Stars | Cách dùng |
|---|---:|---|
| [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | 135.910 | Skill đã có; search style/color/typography, lọc kết quả theo brief và contrast |
| [Anthropic skills](https://github.com/anthropics/skills) | 181.205 | Nguồn frontend-design để giữ tính thống nhất và visual critique |
| [daisyUI](https://github.com/saadeghi/daisyui) | 42.594 | Có [official skill](https://github.com/saadeghi/daisyui/tree/master/skills/daisyui); tham khảo semantic themes/form states. Skill gốc auto-trigger rộng cho HTML/JSX, chỉ cân nhắc bật khi thực sự chọn daisyUI; chưa cài vào project |
| [Fluent UI Emoji](https://github.com/microsoft/fluentui-emoji) | 10.161 | Tham khảo rounded shape và color grouping; chưa copy/bundle asset của repo |
| [Neobrutalism components](https://github.com/ekmas/neobrutalism-components) | 5.603 | Tham khảo pressed/base-shadow mechanics; làm mềm outlines thay vì lấy black border thô |
| [React Kawaii](https://github.com/elizabetdev/react-kawaii) | 2.957 | SVG moods/expressions, phù hợp cuteness; push gần nhất2025, không gọi là repo vừa cập nhật. Không thêm dependency vào app |

[Duolingo: building character](https://blog.duolingo.com/building-character/): nhân vật và UI dùng chung một ngôn ngữ hình khối. [Studycat](https://studycat.com): illustration và buttons lớn, học qua hoạt động. [Lingokids brand](https://lingokids.com/blog/posts/lingokids-new-brand-identity-kids-entertainment): hệ nhân vật/màu nhất quán. Chỉ lấy nguyên tắc thiết kế, không sao chép nhân vật/logo hay claims kinh doanh. Đã mở site/capture để nhìn hình khối và hierarchy thực tế; capture không chứng minh tương tác bên trong app.

Inspo đã tìm education/playful và trả Duolingo/Babbel/Brilliant; không có match kids-specific mới đủ mạnh để coi là template trẻ em hoàn chỉnh. Search ui-ux-pro-max nhận diện đúng Kids Learning/claymorphism nhưng trả phần landing “Contact sales” không phù hợp; đã loại khỏi đề xuất vì layout user đã duyệt. Typography search “rounded vietnamese” cũng có font không phù hợp body; chọn Nunito đã kiểm nguồn Google Fonts/OFL thực tế, không auto-apply top result.

## Triển khai và nghiệm thu UI mới

| Gói | Kết quả cần giao |
|---|---|
| V1 · Tokens/type | Chốt paletteA mặc định, font tự host, semantic foreground/background, app light/dark/system và palette; giữ old URLs/navigation |
| V2 · Pami/brand/primitives | Hoàn thiện poses và mark, button/input/player/badge/feedback state, budget asset; không tái tạo ornament riêng cho từng màn |
| V3 · Đường học hoàn chỉnh | Áp dụng Today→Roadmap→Generate→Lesson→Save→Next; child-friendly copy nhưng generation/persistence vẫn theo functional plan |
| V4 · Toàn bộ trang | Mapping từng nhóm trong26routes sang cùng visual system; không bỏ Dictionary/Reader/IPA/Settings/old practice |
| V5 · QA/tinh chỉnh | 320/390/430/tablet/desktop, contrast, keyboard, screen reader labels, reduced-motion, real keyboard/mic + matched production perf |

Giữ các gói data/function W0–W5 trong plan chính. Visual V1/V2 đi vào W2 và V3/V4 xuyên W3/W4; V5 đi cùng W5. Không tách thành một dự án skin độc lập mà bỏ bugs.

Acceptance bổ sung: layout vẫn giống cấu trúc đã duyệt; ba theme sáng khác nhau rõ nhưng không đổi meaning; mascot không đè chữ/input/CTA; primary action trong viewport đầu trên mobile; visual cues có cả text/icon; pressed state không làm nhảy layout; mood không cần motion để hiểu; mọi route có empty/error/loading/success theo cùng hệ thống. Perf budget vẫn giữ theo plan chính, art dùng atlas/avatar WebP đã giới hạn và SVG icons, không nạp thư viện animation.

Các số đo Lighthouse ở audit trước là baseline app cũ; không phải performance claim của skin chibi. Source app, save dữ liệu và backend chưa thay đổi trong phiên revision này.
