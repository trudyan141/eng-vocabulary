# Performance baseline hiện tại — 15/10/2026

Đây là baseline **trước kế hoạch mới**, không phải kết quả tối ưu của phiên này. Production snapshot từ working tree `codex/local-app-rebuild`, build `uqiKQQK_n8XkA6mFKppFF`, `next build --webpack`, Node 24.19.0; không copy `.env`. Next 16.1.1 / React 19.2.3 / Lighthouse 13.5.0 / Headless Chrome 155 trên macOS.

Cold navigation, empty browser storage, default theme, 412×823 DPR 1.75; simulated mobile CPU ×4, RTT 150ms, throughput 1638.4kbps. 3 lần/route, median và min–max. Không gọi Gemini hay micro. Không có page-level CrUX/RUM trong audit local. Số liệu cũ trong docs/performance/results.md khác build/runtime/route scope; không lấy làm before/after trực tiếp.

| Route | LCP median (min–max), giây | TBT median (min–max), ms | CLS median | Transfer median, KB | First-party JS, KB, run 1 | Accessibility |
|---|---:|---:|---:|---:|---:|---:|
| `/` | 3.74 (1.82–3.78) | 86 (64–87) | 0.000 | 645 | 241 | 96 |
| `/skills` | 3.47 (3.35–6.69) | 70 (64–82) | 0.000 | 656 | 240 | 96 |
| `/skills/roadmap` | 3.37 (3.37–3.39) | 71 (70–78) | 0.000 | 603 | 228 | 96 |
| `/skills/training` | 3.66 (3.62–3.68) | 84 (70–103) | 0.079 | 616 | 242 | 96 |
| `/skills/progress` | 3.38 (3.33–3.50) | 65 (58–88) | 0.000 | 608 | 229 | 96 |
| `/reading/practice-reading` | 3.26 (3.20–3.26) | 99 (95–109) | 0.000 | 575 | 225 | 96 |
| `/settings` | 3.11 (3.11–3.17) | 72 (62–88) | 0.000 | 533 | 194 | 96 |

## Kết luận có bằng chứng

Bảy route đều có LCP median trên 2.5s trong điều kiện lab này. Training có layout shift ~0.079; dưới ngưỡng 0.1 nhưng chưa tốt cho màn nhập liệu/audio. TBT <110ms trong samples; không được suy ra INP thật hoặc điện thoại yếu sẽ mượt. Audit accessibility 96 ở trạng thái đầu, không phải chứng nhận toàn bộ app.

Google Analytics là request ~180KB trên route training đo. Lighthouse báo màu mobile nav `#718096` trên trắng có contrast 4.01:1 ở chữ 10px, cần 4.5:1. Training run 1 có render-blocking estimate 410ms, unused JS estimate 120KiB; đây là ước tính công cụ, không cộng dồn thành lời hứa tiết kiệm.

Các nghi vấn cần trace khi triển khai: ba font family global; Motion/mascot và sparkle trong shell; image priority; route-level hydration; main-thread khi lưu lịch sử dài; video player; AI wait và retry model. Chưa tách A/B để gán toàn bộ LCP cho một thư viện cụ thể.

## Ngân sách đề xuất và cách đo tiếp

- Mobile field p75: LCP ≤2.5s, INP ≤200ms, CLS ≤0.1. Đây là [ngưỡng Web Vitals](https://web.dev/articles/vitals); lab không thay thế field.
- Lab gate cho build mới: median 3 cold runs cùng profile, LCP ≤2.5s trên các entry chính hoặc phải ghi ngoại lệ có trace; TBT ≤200ms, CLS mục tiêu ≤0.05 cho exercise player, không route nào >0.1.
- Dùng budget hiện có: first-party JS ≤300KB, total entry transfer ≤600KB; thêm font critical ≤100KB. Cần có exception document nếu tính năng loaded-content hợp lý vượt budget.
- Thêm routes Skills, assessment results và full content sessions vào script mặc định; hiện script bỏ toàn bộ Skills routes.
- Tách số đo UI/fixture khỏi provider latency. Đo input → feedback/save, mở bài đã có, generate cold, timeout/retry, audio start/stop, warm navigation. Đặt SLO gen sau khi có live provider baseline, không hứa sub-second từ tên model.
- Tách owner fixture 0/500/5.000 words, 100 sessions, bài đọc dài. Đo 10 phút session, background/resume, repeated audio, memory/long tasks; không seed vào DB thật.
- Profile matching feature; dynamic import renderer/chart/confetti/video theo nhu cầu; bỏ idle animation loop; scope fonts và client boundaries. Không prefetch/generate cả 56 ngày.
- iPhone Safari + Android Chrome thật, bàn phím/viewport/safe area, permission/micro, HTTPS PWA update/offline. Local service worker hiện chủ động không đăng ký trên localhost; không được gọi bài offline đã pass chỉ vì IndexedDB lưu được.

Raw reports giữ ở `.local/performance/audit-2026-10-15/`; compact [measurements.json](evidence/measurements.json) chứa conditions và 21 samples. App production snapshot audit được dừng khi giao báo cáo; prototype review dùng cổng riêng 3116.
