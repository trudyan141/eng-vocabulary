# Kiểm tra bản local 5.2.0

Preview: http://127.0.0.1:3101 — branch `codex/local-app-rebuild`. Chưa push, deploy hoặc merge. Nếu server đã dừng: `npm run build` rồi `npm start -- --hostname 127.0.0.1 --port 3101`.

## Đã xác minh

- `npm run check`: docs/skill references, TypeScript, 14 data/audio/cache regression tests và ESLint đều qua.
- `npm run build`: production build qua.
- `npm run test:e2e`: 16 bài qua, có lưu successful trace và Event Timing/long-task samples (`npx playwright test --trace on`), trên viewport 390×844 và 1280×900. Provider được mock trong browser context riêng, không dùng API key thật.
- Test các luồng: theme và reload, navigation/overflow, News redirect, dictionary/save/reload collection, Reading history/cloze, Dictation answer, ba chế độ Speaking.
- Kiểm tra bằng mắt: Home/Settings light và dark, Speaking 360px, Practice 768px; reset viewport sau khi test. Screenshot Home ở `.local/screenshots/`.
- Ba skill trong `.agents/skills/` qua official skill metadata validator. Thông tin nguồn/revision tại `.agents/skill-sources.json`.
- Chạy lại công việc từ checkpoint, đối chiếu Git diff và kết quả cũ rồi tiếp tục đúng phần còn lại. Chưa kiểm thử discovery bằng ứng dụng Antigravity.
- Baseline/final mobile Lighthouse: xem [báo cáo](../../performance/results.md); JSON gốc ở `.local/performance/`.

## Bạn test khi dậy

1. Mở preview, đổi Light/Dark/System trong Settings.
2. Tra từ → Save → My Words → Flashcards / writing practice.
3. Tạo Reading bằng key của bạn; thử đọc, dịch, dừng/chuyển đoạn, exercise; kiểm tra bài cũ trên đúng origin chứa dữ liệu cũ.
4. Dán YouTube URL có captions, kiểm tra Dictation, replay, chuyển đoạn; thử trên điện thoại thật với bàn phím mở.
5. Speaking: thử Roleplay, Opinions, Your questions và quyền microphone; thử giọng Browser/Edge trên thiết bị của bạn.
6. Export backup; bản export không mang API key. Port 3101 là origin riêng, không tự thấy dữ liệu/key từ port hoặc domain khác.

## Giới hạn

Chưa chạy với key Gemini/Supadata/TTS thật, chưa xác minh chất lượng AI và độ trễ provider, microphone trên thiết bị thật, field INP/CrUX, iOS Safari, PWA install/update trên domain HTTPS, CI trên GitHub hay Antigravity UI. Hạ tầng đo và CI đã có nhưng không tự chứng minh các mục này đã qua. Không cam kết % tiết kiệm token.
