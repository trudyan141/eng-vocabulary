# Project documentation

Read only the row relevant to the task. Code defines current implementation; docs explain contracts and decisions.

| Question | Read |
|---|---|
| Tiêu chí chung cho mọi feature/bug: app học miễn phí, Gemini chấm khi cần, kết quả gọn | [Tiêu chí sản phẩm](product-principles.md) |
| Setup, local preview, verification | [development.md](development.md) |
| Quy trình feature/fix bug, chọn test, tiết kiệm token/context và giữ Git gọn | [Hướng dẫn tiếng Việt](quy-trinh-lam-viec.md) |
| Boundaries and entry points | [architecture.md](architecture.md) |
| Browser data, credentials, backup | [data-and-storage.md](data-and-storage.md) |
| Google login, multi-device sync and app-wide progress: local implementation / external manual setup | [ENV/manual setup](work/learning-cloud-sync/ENV-SETUP.md), [implementation checkpoint](work/learning-cloud-sync/progress.md), [design plan](work/learning-progress-cloud-plan/plan.md) |
| Chọn từ → Fast/Study toàn website | [Shared lookup checkpoint](work/shared-word-lookup/progress.md) |
| Dictionary, collection, flashcards | [features/vocabulary.md](features/vocabulary.md) |
| News and generated reading | [features/reading.md](features/reading.md) |
| Slow Reading paragraph translation / VI | [Translation checkpoint](work/reading-translation-speed/progress.md) |
| Reading / Dictation UI parity with Role: history, filters, themes | [UI checkpoint](work/reading-dictation-ui/progress.md), [scope and acceptance](work/reading-dictation-ui/task_plan.md) |
| Reading setup gọn theo Speaking | [Checkpoint](work/reading-compact-setup/progress.md) |
| Reading upgrade: setup, reader, comprehension, context review and local acceptance | [Reading START](work/reading-learning-upgrade/START.md), [feature ledger](work/reading-learning-upgrade/tasks.json) |
| YouTube dictation | [features/listening.md](features/listening.md) |
| Kế hoạch tạo MP3 hỏi–đáp và playlist file nghe (chưa code) | [Kết quả tra cứu](work/listening-mp3-playlist/findings.md), [plan Codex/Antigravity](work/listening-mp3-playlist/plan.md), [flow review](work/listening-mp3-playlist/review-flow.md) |
| Dictation tạo bài theo CEFR, nghe–chép, nháp/tổng kết/luyện lại | [Implementation START](work/dictation-generated-practice/START.md), [checkpoint](work/dictation-generated-practice/progress.md) |
| Roleplay, opinions, custom Q&A, IPA | [features/speaking.md](features/speaking.md), [IPA Gemini audio feedback](work/ipa-gemini-feedback/progress.md) |
| Read Aloud (`/speaking/read-aloud`) & Engine C trên máy Mac | [Hướng dẫn vận hành Engine C](../tools/speech-sidecar/README.md) |
| Chấm Speaking toàn bộ: điểm 0–100/CEFR, tiêu chí/cách sửa và Đánh giá lại — triển khai local | [Codex START](work/speaking-scoring-feedback-plan/START.md), [thay đổi thực tế](work/speaking-scoring-feedback-plan/implementation.md), [plan](work/speaking-scoring-feedback-plan/plan.md), [task ledger](work/speaking-scoring-feedback-plan/tasks.json), [checkpoint](work/speaking-scoring-feedback-plan/progress.md) |
| Kế hoạch tối ưu Speaking — chặng 1–3 dùng công cụ hiện có, model mới để chặng 4 trở đi | [Kế hoạch dễ đọc](work/speaking-recognition-accuracy/plan.md), [kiểm tra code và nguồn](work/speaking-recognition-accuracy/findings.md), [checkpoint](work/speaking-recognition-accuracy/progress.md) |
| Speaking upgrade: Roleplay + Opinions + Your questions (workspace/schema2 implemented locally; live/device acceptance separate) | [Current contract](features/speaking.md), [Speaking START](work/speaking-learning-upgrade/START.md), [feature ledger](work/speaking-learning-upgrade/tasks.json) |
| Shadowing theo chủ đề + cá nhân hóa từ assessment trong lộ trình — local implementation / acceptance | [Shadowing START](work/shadowing-plan/START.md), [checkpoint](work/shadowing-plan/progress.md), [feature ledger](work/shadowing-plan/tasks.json) |
| Settings and integrations | [features/settings.md](features/settings.md) |
| TTS: đã tối ưu một phần; hướng khác pending — chỉ đọc khi task liên quan | [Ghi chú issue](issues/tts-natural-voice-latency.md) |
| Theme, components, motion | [design/system.md](design/system.md), mandatory [CSS ownership](design/css-ownership.md) |
| UI/UX refresh: brighter Pami palette, plain utilities, objectives and Settings voice selection | [plan](work/ui-ux-refresh-2026-10-16/plan.md), [checkpoint](work/ui-ux-refresh-2026-10-16/progress.md) |
| Visual references and choices | [design/references.md](design/references.md) |
| Measurements and budgets | [performance/README.md](performance/README.md) |
| Skill provenance and activation | [agents.md](agents.md) |
| Approved v3 rebuild / Codex start | [ai/START.md](ai/START.md) |
| Current task / dependencies / evidence | [work/approved-rebuild-v3/progress.md](work/approved-rebuild-v3/progress.md), [single ledger](work/approved-rebuild-v3/tasks.json) |
| Scoped validation / code entry points | [ai/VALIDATION.md](ai/VALIDATION.md), [ai/SOURCE-MAP.md](ai/SOURCE-MAP.md) |
| Skills migration / assessment / roadmap / runner / progress | [Skills data](features/skills-data.md), [assessment](features/assessment.md), [roadmap](features/roadmap.md), [training](features/training.md), [progress](features/progress.md) |
| Làm lại Kiểm tra trình độ: 12 bộ Nghe + Nói A1→C2 — hướng dẫn sẵn sàng, chưa code | [Codex START](work/assessment-redesign-plan/START.md), [plan](work/assessment-redesign-plan/task_plan.md), [ledger](work/assessment-redesign-plan/tasks.json), [checkpoint](work/assessment-redesign-plan/progress.md) |

V3 was approved on15/10/2026; legacy completion notes are historical, not proof of v3 application acceptance.

Completed work belongs in `archive/`. Historical documents are not startup context. Update the relevant contract when behavior changes; do not repeat implementation details across documents.

Reading/Listening history, navigation và unified prompt follow-up: [checkpoint](work/practice-history-navigation/progress.md), [scope](work/practice-history-navigation/task_plan.md).
