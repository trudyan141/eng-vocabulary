# CoachMyEnglish

> **Câu lạc bộ tiếng Anh của Pami** · A modern, local-first English learning workspace built for deep practice, speaking confidence, and long-term vocabulary retention.

Built with **Next.js 16, React 19, TypeScript, and Tailwind CSS 4**. All learning data is stored directly in your browser's IndexedDB. Works completely offline and free for core features without requiring an API key. Optional Google Gemini AI enhances pronunciation assessment, interactive roleplay, and reading generation, while Microsoft Edge Neural TTS provides natural voice synthesis.

---

## ✨ Triết lý & Điểm nổi bật (Core Highlights)

- 🔒 **Local-first & Bảo mật dữ liệu**: Dữ liệu học tập (từ vựng, phiên luyện nghe, bài nói, tiến độ) lưu trữ cục bộ trong IndexedDB (`vocabulary-app` v6). Ứng dụng không thu thập thông tin cá nhân và không bắt buộc đăng nhập.
- 🆓 **Không rào cản (Zero-friction start)**: Tra từ điển, luyện phát âm IPA, làm bài nghe/chép chính tả và học theo bài mẫu có sẵn mà không cần API key hay tài khoản.
- 🔄 **Cơ chế dự phòng thông minh (Intelligent Fallbacks)**:
  - **Từ điển**: Free Dictionary API $\to$ Gemini AI tự động bù đắp định nghĩa và phiên âm IPA khi từ điển thiếu.
  - **Giọng đọc (TTS)**: Microsoft Edge Neural TTS (giọng đọc AI tự nhiên, độ trễ thấp, không cần key) $\to$ Giọng đọc trình duyệt (Web Speech API).
  - **Đánh giá AI**: Hỗ trợ nhập Google Gemini API key cá nhân (BYOK) để chấm điểm nói theo chuẩn CEFR, nhận xét phát âm và hội thoại nhập vai.
- 🐾 **Bạn đồng hành Pami (Chibi Mascot)**: Bé mèo Pami với nhiều sắc thái biểu cảm (idle, listening, correct, retry, celebrate), hiệu ứng âm thanh Kawaii nhẹ nhàng và triết lý giao diện tập trung (Quiet Learning UI).
- ☁️ **Đồng bộ đám mây đa thiết bị (Tùy chọn)**: Tích hợp Supabase và Google OAuth cho phép đồng bộ tiến độ học tập giữa nhiều thiết bị với cơ chế giải quyết xung đột 3 chiều (3-way merge) an toàn.

---

## 🗺️ Cấu trúc & Tính năng chính (Features & Navigation)

### 1. 🌟 Hôm nay & Lộ trình học tập (`/skills`)
- **Bàn làm việc hôm nay (`/skills`)**: Tổng hợp 4 phần học hàng ngày (Nghe, Nói, Đọc, Từ vựng), bộ đếm thời gian luyện tập chủ động, streak và thông điệp từ Pami.
- **Lộ trình cá nhân hóa (`/skills/roadmap`)**: Lộ trình 8 tuần thích ứng theo mục tiêu trình độ Listening & Speaking (A1 $\to$ C2).
- **Phòng luyện tập theo lộ trình (`/skills/training`)**: Trình làm bài tương tác từng bước theo giáo trình.
- **Biểu đồ tiến bộ (`/skills/progress`)**: Skill Radar Chart phân tích chi tiết các kỹ năng nghe, nói, từ vựng và lịch sử hoạt động.

### 2. 🎯 Kiểm tra trình độ CEFR (`/skills/assessment`)
- **12 bộ đề chuẩn hóa (A1–C2)**: Ngân hàng câu hỏi cố định gồm 180 đoạn nghe và 720 câu hỏi bao quát các kỹ năng (Ý chính, Chi tiết, Nối âm, Ngữ cảnh).
- **Đánh giá năng lực nói**: Thu âm câu trả lời, nhận diện giọng nói, phân tích transcript và chấm điểm theo rubric CEFR minh bạch.
- **Cập nhật lộ trình tự động**: Tự động đề xuất và điều chỉnh lộ trình học tương ứng với kết quả đánh giá.

### 3. 📖 Tra từ & Sổ từ vựng (`/` & `/vocabulary`)
- **Tra từ thông minh (`/`)**: Tìm kiếm nhanh với gợi ý tự động (debounced autocomplete), phiên âm UK/US IPA, phát âm 2 giọng, nghĩa tiếng Việt, câu ví dụ kèm dịch nghĩa tiếng Việt trực quan dưới từng câu.
- **Sổ từ vựng cá nhân (`/vocabulary/my-words`)**: Quản lý từ đã lưu, lọc theo thẻ/trạng thái/CEFR, nghe phát âm và cập nhật IPA còn thiếu.
- **Thẻ ghi nhớ Flashcards (`/vocabulary/flashcards`)**: Luyện tập lặp lại ngắt quãng (Spaced Repetition) với hiệu ứng lật thẻ và đánh giá mức độ ghi nhớ.
- **Luyện tập từ vựng (`/exercise/[wordId]`)**: Bài tập tương tác chuyên sâu cho từng từ vựng cụ thể.

### 4. 🎧 Luyện nghe & Chép chính tả (`/listening` & `/practice`)
- **Daily Dictation (`/listening/daily-dictation`)**: Luyện nghe và chép chính tả từng câu với tính năng so khớp từ (diff checking), chấm điểm chính xác từng từ, gợi ý và phát lại audio chậm.
- **YouTube Dictation (`/practice`)**: Luyện chép chính tả trực tiếp từ video YouTube với phụ đề đồng bộ.
- **Interview MP3 Studio (`/listening/create-mp3`)**: Tạo và tải file MP3 cho câu hỏi/trả lời phỏng vấn bằng giọng đọc Edge Neural kèm lời bài hát karaoke (`.lrc`).
- **Lịch sử nghe & chép**: Theo dõi toàn bộ lịch sử bài đã làm và điểm số chi tiết.

### 5. 🎙️ Luyện nói & Phát âm (`/speaking`)
- **Read Aloud (`/speaking/read-aloud`)**: Tự mang bài đọc (dán chữ, `.txt`, `.md`, `.pdf`, `.docx` hoặc ảnh chụp OCR) vào luyện đọc từng đoạn hoặc liền mạch. Chấm 6 tiêu chí (phát âm/âm cuối, trọng âm từ, nhịp ngắt nghỉ, ngữ điệu và nối âm bật/tắt) với 3 Engine (A: Web + Gemini 2-pass, B: ONNX Wav2Vec2 GOP trên trình duyệt, C: Python Sidecar `WhisperX + Allosaurus + GOP`). Xem hướng dẫn bật Engine C trên máy Mac tại [tools/speech-sidecar/README.md](tools/speech-sidecar/README.md).
- **Shadowing Studio (`/speaking/shadowing`)**: Luyện nói bám đuổi (shadowing) theo giọng đọc mẫu bản xứ; hỗ trợ cô lập micro/tai nghe, phát hiện khoảng lặng/tiếng vọng DSP, xem dạng sóng âm thanh và nhận xét chi tiết.
- **AI Roleplay & Speaking Coach (`/speaking/roleplay`)**: Trò chuyện đối thoại với trợ lý AI theo nhiều kịch bản thực tế (phỏng vấn việc làm, gọi món, đàm phán, cuộc sống hàng ngày) với phản hồi thời gian thực và theo dõi mục tiêu giao tiếp.
- **Bảng phiên âm IPA 44 âm (`/speaking/ipa-pronounciation`)**: Bảng âm chuẩn quốc tế (nguyên âm đơn, nguyên âm đôi, phụ âm), nghe phát âm mẫu, thu âm thử giọng và nhận diện lỗi phát âm với AI.
- **Lịch sử & Kết quả đánh giá nói**: Lưu trữ các bản ghi âm và báo cáo phân tích phát âm qua từng ngày.

### 6. 📰 Luyện đọc & Tin tức (`/reading` & `/news`)
- **Đọc báo tiếng Anh (`/reading/today-news`)**: Đọc tin tức thời sự hàng ngày từ các nguồn báo quốc tế uy tín (VNExpress International, BBC...), tích hợp tra từ nhanh khi bấm vào từ và dịch đoạn văn tiếng Việt.
- **Bài đọc theo trình độ (`/reading/practice-reading`)**: Các câu chuyện và bài đọc biên soạn hoặc sinh bởi AI theo cấp độ CEFR kèm câu hỏi đọc hiểu (quizzes) và bài tập điền từ (cloze tests).
- **Lịch sử bài đọc**: Thống kê số lượng bài đã đọc và từ vựng học được từ bài đọc.

### 7. ⚙️ Cài đặt & Cá nhân hóa (`/settings`)
- **Giao diện**: 4 chủ đề (Pami Kitten / Chibi School Club v3, Light, Dark - Đêm Đom Đóm, System) và 3 bảng màu (Nắng Mật Ong, Vườn Hoa Anh Đào, Mây Bạc Hà).
- **Công nghệ giọng đọc (TTS)**: Microsoft Edge Neural TTS (Emma, Guy, Jenny, Sonia, Brian...) với tính năng chia nhỏ chunk phát ngay lập tức và Giọng đọc thiết bị (Web Speech API) kèm bảng chẩn đoán.
- **Tích hợp AI**: Cấu hình Google Gemini API Key và tùy chọn model (`gemini-2.5-flash`, v.v.).
- **Sao lưu & Đồng bộ**: Xuất/nhập file JSON sao lưu an toàn (loại trừ thông tin nhạy cảm), kiểm tra dung lượng IndexedDB, đăng nhập Google qua Supabase.
- **Cài đặt ứng dụng (PWA)**: Hỗ trợ cài đặt như ứng dụng native trên iOS, Android, macOS và Windows.

---

## 🛠️ Công nghệ sử dụng (Tech Stack)

| Thành phần | Công nghệ / Thư viện |
|---|---|
| **Framework** | [Next.js 16](https://nextjs.org/) (App Router), [React 19](https://react.dev/), [TypeScript 5](https://www.typescriptlang.org/) |
| **Styling & UI** | [Tailwind CSS 4](https://tailwindcss.com/), [Framer Motion](https://www.framer.com/motion/), [Lucide React](https://lucide.dev/), [Sonner](https://sonner.emilkowal.ski/), [Canvas Confetti](https://www.kirilv.com/canvas-confetti/) |
| **Lưu trữ dữ liệu** | [IndexedDB (`idb`)](https://github.com/jakearchibald/idb) (Database `vocabulary-app` v6, Local-first) |
| **Đồng bộ đám mây** | [Supabase](https://supabase.com/) (`@supabase/supabase-js`, `@supabase/ssr`), Google OAuth |
| **Trí tuệ nhân tạo** | [Google Generative AI SDK](https://www.npmjs.com/package/@google/generative-ai) (Gemini 2.5 Flash) |
| **Tổng hợp giọng nói (TTS)** | Microsoft Edge Neural TTS (WebSocket streaming), Browser Web Speech API |
| **Xử lý âm thanh** | Web Audio API, AudioWorklet DSP, MediaRecorder |
| **Media & Parsing** | Cheerio, node-html-parser, youtube-transcript-plus, react-player, react-youtube |
| **Kiểm thử & Chất lượng** | Node test runner (`tsx --test`), Playwright E2E, ESLint 9 |

---

## 🚀 Hướng dẫn cài đặt & Khởi chạy (Getting Started)

### Yêu cầu hệ thống
- **Node.js**: Phiên bản `>= 22.19.0` (Khuyến nghị **Node 24 LTS**, xem `.nvmrc`).
- **Trình quản lý gói**: `npm` phiên bản 11+.

### Cài đặt và chạy môi trường dev

```sh
# 1. Cài đặt dependencies
npm ci

# 2. Khởi chạy dev server
npm run dev
```

Mở trình duyệt tại [http://localhost:3000](http://localhost:3000) (hoặc `http://127.0.0.1:3000`).

### Build phiên bản production

```sh
# Kiểm tra toàn bộ mã nguồn
npm run check

# Tạo bản build production
npm run build

# Khởi chạy bản production
npm start
```

---

## 🧪 Các lệnh kiểm tra & Công cụ (Available Scripts)

- `npm run check`: Chạy toàn bộ quy trình kiểm tra gồm docs, CSS ownership, TypeScript typecheck, unit tests và ESLint.
- `npm test`: Chạy toàn bộ 500+ bài kiểm thử tự động (`tsx --test tests/*.test.ts`).
- `npm run check:css`: Kiểm tra tính toàn vẹn và sở hữu CSS (CSS ownership, không trùng lặp, không `!important`).
- `npm run check:docs`: Xác thực các liên kết và tính nhất quán của tài liệu kỹ thuật.
- `npm run bench:edge-tts`: Đo lường và kiểm tra hiệu năng streaming của dịch vụ Edge Neural TTS.
- `npm run test:e2e`: Chạy bài kiểm thử End-to-End với Playwright trên môi trường sandbox cô lập.

---

## 📂 Cấu trúc thư mục (Project Structure)

```text
eng-vocabulary/
├── src/
│   ├── app/                    # Next.js App Router (pages & API routes)
│   │   ├── api/                # Backend API endpoints (TTS, Gemini, Dictionary, Cloud Sync...)
│   │   ├── listening/          # Giao diện Luyện nghe, Dictation, Interview MP3
│   │   ├── reading/            # Giao diện Đọc báo, Luyện đọc theo cấp độ
│   │   ├── skills/             # Hôm nay, Lộ trình, Luyện tập, Đánh giá trình độ
│   │   ├── speaking/           # Shadowing, AI Roleplay, Phát âm IPA
│   │   ├── vocabulary/         # Sổ từ vựng, Flashcards, Bài tập từ
│   │   ├── settings/           # Cài đặt giao diện, giọng đọc, AI, cloud sync
│   │   └── page.tsx            # Trang tra từ điển thông minh (Search / Home)
│   ├── components/             # React components chia theo tính năng
│   │   ├── manga/              # Mascot Pami Chibi, âm thanh Kawaii & hiệu ứng
│   │   ├── ui/                 # Thiết kế hệ thống UI (Button, Card, Switch, Popup...)
│   │   ├── cloud/              # Giao diện tài khoản & giải quyết xung đột sync
│   │   ├── listening/          # Components luyện nghe & karaoke transcript
│   │   ├── reading/            # Components đọc hiểu & dịch đoạn
│   │   ├── roleplay/           # Trợ lý nói chuyện AI & phản hồi trực tiếp
│   │   ├── shadowing/          # Components phòng thu âm Shadowing & waveform
│   │   └── skills/             # Radar chart, câu hỏi đánh giá & tiến trình
│   ├── lib/                    # Core business logic, storage schema, DSP audio
│   └── services/               # API clients, dictionary services, translations
├── docs/                       # Tài liệu kỹ thuật, kiến trúc và quy trình
├── tests/                      # 500+ Automated Unit & Integration tests
└── public/                     # Ảnh, audio tĩnh, biểu tượng và PWA manifest
```

---

## 📖 Tài liệu liên quan (Documentation)

- [Chỉ mục tài liệu](docs/README.md)
- [Tiêu chí sản phẩm & Triết lý thiết kế](docs/product-principles.md)
- [Hướng dẫn phát triển & Thiết lập local](docs/development.md)
- [Quy trình làm việc](docs/quy-trinh-lam-viec.md)
- [Hợp đồng dữ liệu & Cơ chế lưu trữ](docs/data-and-storage.md)
- [Kiến trúc hệ thống](docs/architecture.md)
- [Hệ thống thiết kế & Phong cách UI](docs/design/system.md)
- [Hướng dẫn cho AI Agents](AGENTS.md)
