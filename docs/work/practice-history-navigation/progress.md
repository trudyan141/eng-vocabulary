# Current checkpoint

Hoàn thành local ngày17/10/2026 trên feat/reading-dictation-ui @7a3a69c7f6c85927f12aac5ba4b792486074ba8b. Preserve tất cả dirty Dictation/Reading trước; không delegation/reset/commit/push/deploy/merge.

Đã thêm badge nguồn/loại+level trong history Reading/Dictation; sidebar và mobile More tách Đọc/Nghe. Hai route /reading/history và /listening/history dùng canonical services/actions hiện có, filters/page lưu URL và resume explicit session/story. Link đến archive nằm cuối history rail giống Speaking; theo correction không có FeatureLink history card trên hubs.

Theo yêu cầu mới nhất, cả Speaking/Reading/Listening archive dùng chung PracticeHistoryPage, HistoryLessonCard/Grid/Badge: nút chuẩn Quay lại/Bài mới, heading có icon, filter panel, card surface có border/shadow,2 cột desktop/1 mobile. Embedded rail giữ layout gọn. Floating Pami ẩn trong cả3 archive theo behavior Speaking có sẵn để không che nội dung; preference không đổi.

Reading/Dictation bỏ creation-options popup: một textarea tối đa1000 chars chứa chủ đề và toàn bộ yêu cầu. Shared lossless adapter chia topic<=120 + extraInstructions theo newline/word boundary, giữ đầy đủ text gửi Gemini qua contract hiện có. Legacy prompt extra được gộp lại, selected level/count/duration/format/studyMode giữ nguyên; lesson controls/quiz không bỏ. Không đổi schema/storage/backup trong follow-up này.

Verification: check242 unit+docs/CSS/typecheck/lint pass trước final UI polish; production regression48 pass; Speaking4 pass. Sau final shared badge/Pami: production build, full lint, CSS ownership1220rules/4586declarations, typecheck và14 targeted E2E pass. Đã xem screenshots Reading desktop light, Listening mobile dark và Speaking archive mobile; E2E checks5 widths/four palettes/zoom200%, badges/filter/page URL/open/delete/mark/draft/new/no hub card/full request. Một lỗi JSX lúc chuyển shared badge đã được sửa; final build/lint/E2E pass. Evidence chi tiết: evidence.json. Logs/screenshots ignored .local/practice-history-navigation/; synthetic fixtures only, provider mocked, không claim live Gemini/audio/device/PWA. CUA unavailable do browser setting; browser checks bằng local Playwright.

Preview cuối: http://127.0.0.1:3184 trên .next-dictation-production. Test server3185 dừng sau kiểm tra; các server khác không đụng. Generated .next-dictation includes được gỡ riêng khỏi tsconfig sau build, typecheck pass. Không còn bước implementation chờ; user có thể test3 routes /speaking/history /reading/history /listening/history.
