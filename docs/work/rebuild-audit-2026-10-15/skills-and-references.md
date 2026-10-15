# Skill/MCP research — nguồn GitHub kiểm tra ngày 15/10/2026

Visual direction mới nhất là **Chibi School Club**, theo yêu cầu user sau khi duyệt layout. Xem [UI v2 và research bổ sung](chibi-ui-update-vi.md); lựa chọn Language Studio và các references người lớn bên dưới là lịch sử của proposal v1, không còn là style mục tiêu.

Star và thời điểm push lấy trực tiếp GitHub API, không dùng số cũ trong plan. Đây là độ phổ biến ở cấp **repo**, không phải số người dùng của từng skill, bảo chứng chất lượng, hoặc bằng chứng giảm token. Không thể chứng minh “được nhiều người dùng” chỉ từ stars. Đã đối chiếu owner, source/README, activity, installed provenance; các source được nghiên cứu không tự trở thành instructions đang chạy.

| Nguồn | Stars | Push gần nhất UTC | Quyết định |
|---|---:|---|---|
| [anthropics/skills](https://github.com/anthropics/skills) | 181,200 | 2026-10-09 | Giữ frontend-design đang có; định hướng và critique theo brief. Không mặc định bundle rộng. |
| [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | 32,436 | 2026-10-14 | Giữ bản React đã vendored; dùng web-design-guidelines cho review, performance theo touched boundary. |
| [addyosmani/web-quality-skills](https://github.com/addyosmani/web-quality-skills) | 2,941 | 2026-08-24 | Đề xuất thêm performance + core-web-vitals vào project, pin revision. Đo trước, trace bottleneck, đo lại. |
| [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | 135,899 | 2026-10-15 | Đã cài trong project; dùng search theo màn hình/theme khi có câu hỏi thiết kế, không dump toàn bộ CSV. |
| [obra/superpowers](https://github.com/obra/superpowers) | 299,217 | 2026-10-10 | Tham khảo systematic-debugging và verification-before-completion. Không bật toàn framework/hooks hoặc auto-delegate. |
| [gastownhall/beads](https://github.com/gastownhall/beads) | 27,887 | 2026-10-14 | Task graph/memory tool, không phải UI skill. Chưa có .beads ở project này; không đưa thêm tracker song song chỉ để tiết kiệm token. |
| [Fission-AI/OpenSpec](https://github.com/Fission-AI/OpenSpec) | 71,972 | 2026-10-15 | Spec/change tooling, không phải design skill. Chưa cần thêm một hệ thống trạng thái ngoài docs/work hiện tại. |
| [openai/skills](https://github.com/openai/skills) | 28,077 | 2026-09-08 | Nguồn chính thức để đóng gói và validate skill; skill-creator/installer đã có trên host. |
| [gsd-build/get-shit-done](https://github.com/gsd-build/get-shit-done) | 64,295 | 2026-05-31 | Bản repository này hiện archived; không chọn làm nền tảng mới. Không kết luận mọi fork/GSD đều archived. |
| [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail) | 163,697 | 2026-10-15 | Đánh giá bổ sung sau; popularity lớn chưa chứng minh tiết kiệm tokens ở task/host này. Không thêm hooks theo mặc định. |
| [OthmanAdi/planning-with-files](https://github.com/OthmanAdi/planning-with-files) | 27,456 | 2026-10-14 | Giữ ý tưởng file-based recovery, dùng project-maintenance ngắn đã có. Không nhập nguyên skill ~39.8KB/hooks/tần suất reread. |
| [muratcankoylan/Agent-Skills-for-Context-Engineering](https://github.com/muratcankoylan/Agent-Skills-for-Context-Engineering) | 18,136 | 2026-10-12 | Tham khảo context-compression/artifact trail; task summary có path/decisions/checks/next operation. |
| [Nutlope/inspo](https://github.com/Nutlope/inspo) | 896 | 2026-10-01 | MCP tham chiếu thiết kế, không phải runtime dependency hoặc template app chức năng hoàn chỉnh. |

## Bộ tối thiểu đề xuất

1. `project-maintenance` của repo làm entry workflow cho cả hai host, bổ sung feature acceptance và evidence validity. Đây là một nguồn workflow duy nhất.
2. `frontend-design` + `ui-ux-pro-max` khi quyết định bố cục/visual; `web-design-guidelines` khi review UI. Chỉ đọc references/rules liên quan.
3. `vercel-react-best-practices` khi đụng React/Next; `performance` + `core-web-vitals` cho phép đo/trace. UI kit không thay thế kiểm thử dữ liệu và thao tác thật.
4. Dùng phương pháp systematic debugging cho bug; không cần cài nhiều orchestrator/memory framework cùng lúc. Chưa cài mới các skill ứng viên trong audit này. Existing vendored revisions nằm ở `.agents/skill-sources.json`; current research revisions ở [skill-research.json](evidence/skill-research.json).

Favicon không cần một “favicon skill” ít kiểm chứng: dùng frontend-design để chốt mark vector riêng, kiểm ở 16/32px, light/dark, Apple/maskable và manifest. Lucide là icon library hiện có, Motion là library đã có, không gọi nhầm hai thứ đó là skill. Rive/3D/Spline không cần cho luồng luyện tập hiện tại.

## Inspo đã thực hiện

Đã chạy lệnh người dùng yêu cầu với phiên bản chốt `npx -y inspo-mcp@0.1.16 install`. Installer báo Codex đã registered; tự thêm cấu hình Claude Desktop; in hướng dẫn Zed nhưng không viết Zed. Không thêm dependency vào app. Client cần restart để nạp server vừa cấu hình; phiên này đã gọi được hosted MCP chính thức trực tiếp qua protocol, không chờ discovery mới.

Đã gọi `recommend`, hai `search_screens`, `get_screen` + `get_design_system` cho ba reference và xem capture thực:

| Reference | Phần học hỏi | Áp dụng ở app |
|---|---|---|
| [Brilliant](https://brilliant.org), [DESIGN.md](https://inspomcp.dev/d/brilliant-org/DESIGN.md) | Hành động học là trung tâm, phân cấp rõ | Một mục tiêu, một CTA chính, phản hồi bài làm rõ |
| [Babbel](https://babbel.com), [DESIGN.md](https://inspomcp.dev/d/babbel-com/DESIGN.md) | Nội dung gắn tình huống cuộc sống; chọn mục tiêu dễ hiểu | Chủ đề mỗi buổi, nội dung hợp người lớn, tên bài cụ thể |
| [Superlist](https://www.superlist.com), [DESIGN.md](https://inspomcp.dev/d/superlist-com/DESIGN.md) | Sidebar, today queue, tổ chức tác vụ | Hôm nay → lộ trình → lesson; một nơi trở lại đúng việc |

Captures được Inspo ghi ngày 04/05, 18/05 và 01/06/2026; tra cứu ngày 15/10 không biến chúng thành capture mới. Chúng chủ yếu là landing references; không gọi là app template có sẵn backend, không sao chép thương hiệu/font thương mại/spacing hero vào lesson screen. Palette roles tự động là heuristic: capture Superlist và bảng palette có thể khác, nên quyết định dựa trên màn đã xem và contrast kiểm lại.

Kết quả MCP nguyên bản giữ trong `.local/audit-2026-10-15/inspo-*.json`. [Bản mẫu](design-review.html) là thiết kế riêng cho nhiệm vụ của CoachMyEnglish, không copy screenshot thành UI.

## Nguồn chính thức cho workflow chung

- [OpenAI AGENTS.md](https://learn.chatgpt.com/docs/agent-configuration/agents-md), [Build skills](https://learn.chatgpt.com/docs/build-skills): instructions theo scope, mô tả skill ngắn, tài nguyên nạp khi cần.
- [OpenAI: rethinking skills and prompts](https://developers.openai.com/blog/rethinking-skills-and-prompts-for-gpt-6-astra): cắt scaffolding dư và progressive disclosure. Không suy ra phần trăm tiết kiệm cho project này.
- [Antigravity skills](https://antigravity.google/docs/skills/), [rules](https://antigravity.google/docs/rules/): `.agents/skills` được hỗ trợ; discovery phụ thuộc surface/version, cần xác minh trên host thật.
- [Antigravity workflows](https://antigravity.google/docs/ide/workflows/): nguồn hiện tại báo legacy workflows thay đổi/retire 19/10/2026; URL cũ có thông báo ngày khác. Vì vậy kế hoạch dùng Agent Skills chuẩn và xác nhận discovery thực tế, không xây thêm phụ thuộc vào legacy slash workflow.

Không hứa agent “không bao giờ quên”. Mục tiêu là khi mất context, khôi phục đúng task bằng artifact ngắn đã được kiểm chứng, tránh quay lại điều tra từ đầu.
