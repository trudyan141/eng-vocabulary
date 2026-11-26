# Kế Hoạch Chi Tiết: Hệ Thống Học & Thi Thử IELTS Online (4 Kỹ Năng + Mock Test)

> [!IMPORTANT]
> **Xác nhận Repo Mục Tiêu & Phạm Vi:**
> - Bản kế hoạch đã được đặt đúng tại dự án **`eng-vocabulary` (CoachMyEnglish)** (`/Users/trunglk/Documents/trung-github/eng-vocabulary` — Next.js 16 + React 19 + TypeScript 5 + Tailwind CSS 4 + IndexedDB + Supabase Cloud Sync + Edge Neural TTS + Google Gemini BYOK).
> - Kế thừa trực tiếp toàn bộ hạ tầng, Cloud Sync (`kind: 'practice'`), Edge TTS Natural và tối ưu hiệu năng vừa kiểm chứng từ module `/toeic`, mở rộng chuẩn xác theo định dạng **IELTS Academic / Computer-Delivered IELTS**.
> - **Hiện trạng:** Bản kế hoạch chi tiết để bạn review trước khi code (**chưa sửa code nguồn**).

> [!NOTE]
> **Quy Tắc Review & Chỉnh Sửa (Strict Scoped Revision Rule):**
> Khi bạn review bản kế hoạch này (hoặc trong các lượt sửa tiếp theo) và để lại comment góp ý tại một mục cụ thể, quá trình cập nhật **CHỈ sửa đổi đúng phần liên quan trực tiếp tới comment của bạn**, tuyệt đối **không xóa, không viết lại hay làm sai lệch** các phần còn lại không liên quan.

---

## 1. Kết Quả Nghiên Cứu (Internet, Ứng Dụng Thực Tế, GitHub Repos & Skills Uy Tín)

Để tránh thiết kế kiểu "câu trắc nghiệm giống TOEIC gắn mác IELTS", quá trình nghiên cứu đã tổng hợp từ 3 nhóm nguồn uy tín:

### 1.1. Các Ứng Dụng & Nền Tảng Thi / Học IELTS Hàng Đầu
1. **Official IELTS on Computer (IDP & British Council Familiarisation Test):**
   - **Điểm cốt lõi về UI/UX:** Giao diện **Split-Screen** (văn bản/biểu đồ bên trái, câu hỏi/khung viết bên phải), thanh **Question Navigator (1–40)** bên dưới kèm nút **Flag (Xem lại)**, đồng hồ đếm ngược cố định trên đỉnh, tùy chỉnh **cỡ chữ & độ tương phản**, công cụ **Highlight văn bản & Sticky Notes** bằng chuột phải/thanh nổi.
   - **Đặc thù Listening CD-IELTS:** Âm thanh chỉ phát **1 lần liên tục** (không tua/dừng trong chế độ thi thật) và có **2 phút kiểm tra đáp án cuối giờ** (khác với 10 phút chép phiếu giấy).
   - **Đặc thù Writing CD-IELTS:** Có **Live Word Counter** ngay dưới ô gõ bài, hỗ trợ Cut/Copy/Paste, **không có Spellcheck tự động** trong chế độ thi thật.
2. **IELTSOnlineTests.com (IOLT):**
   - Kho đề **Cambridge IELTS (15–20)** và **Recent Actual Tests** phân loại theo năm & bộ đề.
   - Cho phép chọn **Full Test** hoặc **Practice từng kỹ năng/section lẻ**.
   - Tính năng cực đắt giá ở màn hình Kết quả: **"Locate Evidence in Passage"** — bấm vào nút dẫn chứng ở câu hỏi sẽ tự động cuộn và highlight đúng câu chứa đáp án trong bài đọc.
3. **STUDY4 (Việt Nam):**
   - Bấm trực tiếp vào từ vựng trong bài đọc hoặc transcript để **tra nghĩa tại chỗ & lưu vào Flashcards** (tương thích hoàn toàn với component `WordLookup` và `saveWord` đang có sẵn trong `eng-vocabulary`).
   - Thống kê độ chính xác theo **từng dạng câu hỏi** (ví dụ: *True/False/Not Given*, *Matching Headings*, *Gap Fill*) thay vì chỉ báo điểm tổng.
4. **Prep.vn / Bandify / PrepareBuddy:**
   - **AI Writing Grader:** Chấm điểm theo đúng 4 tiêu chí chính thức (TA/TR, CC, LR, GRA), sửa lỗi từng câu (Inline Diff), nâng cấp từ vựng Band 7.5–8.5+ và gợi ý bài mẫu Band 8.0+.
   - **AI Speaking Virtual Examiner:** Mô phỏng giám khảo hỏi Part 1 $\rightarrow$ Part 2 (1 phút chuẩn bị + ghi chú $\rightarrow$ 2 phút nói) $\rightarrow$ Part 3 (thảo luận chuyên sâu).

### 1.2. Các Repo GitHub & AI Agent Skills Uy Tín Đã Tham Khảo
| Nguồn / Repo GitHub | Độ uy tín / Stack | Kinh nghiệm & Kiến trúc kế thừa vào kế hoạch |
|---|---|---|
| **`sallowayma-git/IELTS-practice`** | ~2.4k ⭐ · Client-first | Kiến trúc lưu trữ local-first (IndexedDB/LocalStorage), phân tích câu sai (**Mistake Book**), backup/restore JSON an toàn. |
| **`shah0150/awesome-IELTS`** & **`zeeklog/IELTS`** | ~1.9k ⭐ & ~878 ⭐ | Cấu trúc phân loại đề Cambridge IELTS 18–20, phân loại 4 kỹ năng, chủ đề Writing & Cue Card Speaking theo quý. |
| **`mcxiaoxiao/openIELTS`** | ~705 ⭐ | Quy trình tự học 4 kỹ năng, cấu trúc lộ trình sửa bài Writing và ngân hàng câu hỏi Speaking. |
| **`aknahin/ielts-on-computer`** | Next.js · React · TS · Tailwind | Mô hình đề thi lưu dạng JSON chuẩn hóa, đồng hồ, text highlighter, tự quy đổi raw score 40 câu sang Band 1.0–9.0. |
| **`sifu-ewu/ielts-reading-mock-test`** | React 19 · TS · Tailwind | Triển khai đầy đủ **9 dạng câu hỏi Reading IELTS** (TFNG, YNNG, Matching Headings/Features, Summary/Diagram/Sentence Completion, MCQ, Short Answer), tự lưu nháp khôi phục khi F5. |
| **`lengvietcuong/examinai`** | Next.js App Router · TS · Supabase | Kiến trúc AI Writing (Task 1 & 2) & Speaking Examiner (Parts 1–3) tích hợp TTS/STT và Supabase. |
| **`Pandlagon/IELTS-Studio`** | ~138 ⭐ | Quy trình cấu trúc hóa đề thi PDF/Text thành schema bài thi tương tác kèm từ vựng & AI Writing feedback. |
| **GitHub IELTS Skills (`VinceJan/ielts-claude-skills`, `ChantillyAn/homework-grader`, `Jobo16/ielts-buddy`, `CYC204107/chatgpt-live-ielts-speaking-examiner`)** | Agent Skills & Prompt Blueprints | System Prompt chấm điểm theo **Public IELTS Band Descriptors** (`scoring-rubrics.md`), trích dẫn dẫn chứng trước khi cho điểm (Chain-of-Thought evidence), chống thiên vị độ dài & chống chấm ảo bài học vẹt (template penalty), xuất Structured JSON gồm điểm 4 tiêu chí, sửa câu $\rightarrow$ nâng Band 7.5+ và bài mẫu Band 8.0+. |

### 1.3. Hệ Thống AI Agent Skills Áp Dụng Khi Triển Khai
*(Đã kiểm tra Agent Marketplace: chưa có skill IELTS chuyên biệt, nên kết hợp bộ skill uy tín đã cài trong repo với 1 skill chuyên môn IELTS xây dựng riêng cho dự án)*:
1. **Skill Chấm Điểm IELTS Chuyên Biệt (Tạo mới trong `.agents/skills/ielts-examiner-grading/SKILL.md`):**
   - Chắt lọc từ `VinceJan/ielts-claude-skills` (`scoring-rubrics.md`), `ChantillyAn/homework-grader` (trích dẫn bằng chứng lỗi trước khi chấm điểm, chống thiên vị viết dài) và **Official British Council / IDP Public Band Descriptors**.
   - Quy định chặt: (a) tách riêng 4 tiêu chí Writing (TA/TR, CC, LR, GRA — mỗi tiêu chí 25%) & 4 tiêu chí Speaking (FC, LR, GRA, P — mỗi tiêu chí 25%); (b) phạt trần điểm nếu bài viết thiếu số từ tối thiểu (`< 150` / `< 250`), lạc đề hoặc học thuộc template sáo rỗng; (c) hiệu chuẩn mốc điểm (Band 5.5 vs 7.0 vs 8.5) để Gemini chấm sát điểm thi thật nhất.
2. **Các Skill Kỹ Thuật & UI/UX Đã Cài Sẵn Trong Repo:**
   - `vercel-react-best-practices`: Tách bundle dynamic import theo từng đề (`loader.ts`), `content-visibility: auto` cho danh sách câu hỏi, tránh waterfall khi tải trang.
   - `ui-ux-pro-max` & `modern-web-guidance`: Thiết kế Split-Screen CD-IELTS, Highlighter & Sticky Notes, tương thích 4 theme (Sunshine/Sakura/Mint/Night), chuẩn responsive 320px–1280px+ & zoom 200%.
   - `api-design-principles`: Thiết kế contract JSON chặt chẽ & fallback an toàn cho `/api/ielts/writing/assess` và `/api/ielts/speaking/assess`.
   - `verification-before-completion`: Bắt buộc chạy đầy đủ test, `check:css`, `typecheck` trước khi nghiệm thu từng giai đoạn.

---

## 2. Tích Hợp Với Hệ Thống `eng-vocabulary` Hiện Có (Tái Sử Dụng vs Xây Mới)

### 2.1. Những Gì Tái Sử Dụng Trực Tiếp Từ Codebase Hiện Tại
- **Điều hướng & Chế độ tập trung ([Navigation.tsx](file:///Users/trunglk/Documents/trung-github/eng-vocabulary/src/components/Navigation.tsx), [SiteFooter.tsx](file:///Users/trunglk/Documents/trung-github/eng-vocabulary/src/components/SiteFooter.tsx), [FloatingPami.tsx](file:///Users/trunglk/Documents/trung-github/eng-vocabulary/src/components/manga/FloatingPami.tsx)):**
  - Thêm mục **`Luyện thi IELTS`** (`/ielts`) ngay dưới **`Luyện thi TOEIC`** (`/toeic`) trong nhóm `secondary` (*"Khám phá thêm"*).
  - Mở rộng cờ `focused` để tự động ẩn Sidebar, Topbar, Mobile Dock, Footer và FloatingPami khi đang trong phòng thi `/ielts/mock/[testId]/exam` (tương tự `/toeic/[testId]/exam`).
- **Hệ thống Giao diện & CSS Layer ([system.md](file:///Users/trunglk/Documents/trung-github/eng-vocabulary/docs/design/system.md), [css-ownership.md](file:///Users/trunglk/Documents/trung-github/eng-vocabulary/docs/design/css-ownership.md)):**
  - Tạo file style riêng `src/components/ielts/ielts.css` bọc hoàn toàn trong `@layer app-components` và `@layer app-states`.
  - Dùng semantic CSS variables (`--surface`, `--background`, `--foreground`, `--line`, `--muted`, `--accent`, `--button`, `--cta-ink`, `--success`) để tự động hỗ trợ cả **4 theme (Sunshine, Sakura, Mint, Night)** và vượt qua kiểm tra `npm run check:css`.
  - Tuân thủ **Quiet Learning UI**: không hiển thị các nhãn/chữ thừa kiểu *"Sẵn sàng"*, *"Đã lưu"*, không nhét link lịch sử vào trong màn hình đang làm bài thi.
- **Giọng đọc AI & Âm thanh (`/api/tts/edge` & `src/lib/toeic/audio-player.ts`):**
  - Tái sử dụng hoàn toàn endpoint `/api/tts/edge` (đã có concurrency control + retry chống 502) với `segments` multi-speaker, chỉ dùng **các giọng Natural đã kiểm định live 100% PASS trên server Microsoft Edge**: **Anh-Anh (`en-GB-RyanNeural`, `en-GB-SoniaNeural`)**, **Anh-Úc (`en-AU-WilliamNeural`)** và **Anh-Mỹ (`en-US-AndrewMultilingualNeural`, `en-US-EmmaMultilingualNeural`, `en-US-BrianMultilingualNeural`)** *(tránh `en-GB-LibbyNeural` và `en-AU-NatashaNeural` vì endpoint công cộng từ chối)*.
- **AI Provider & Chấm Âm Thanh Speaking (`src/lib/learning/provider.server.ts` & `src/lib/speaking-assessment/server.ts`):**
  - Dùng chung cơ chế BYOK (`x-gemini-api-key` + `x-gemini-model` từ Cài đặt, mặc định `gemini-3.5-flash-lite`) và pipeline upload audio base64 (giới hạn <= 5MB) chấm trực tiếp bằng Gemini Multimodal Audio.
- **Tra từ & Lưu từ vựng (`WordLookup.tsx` & `saveWord()`):**
  - Trong **Strict Exam Mode**: gắn `data-word-lookup-ignore` lên bài đọc để người thi bôi text **Highlight** mà không bị popup tra từ làm phiền.
  - Trong **Chế độ Luyện tập / Review Kết quả**: bỏ `data-word-lookup-ignore` để người học bôi chọn từ bất kỳ, tra nghĩa tức thì và bấm **Lưu vào Sổ từ vựng / Flashcards**.
- **Lưu trữ Local-first & Đồng bộ Cloud (`src/lib/cloud/practice.ts`, `src/lib/cloud/types.ts` & `src/lib/cloud/validation.ts`):**
  - Lưu Draft & History cục bộ qua `learningStorage` + `localStorage` fallback (khai báo `ielts_history` và `ielts_draft_` vào `localOnly` trong `types.ts` để tránh lỗi `invalid_learning_key` ở Supabase RPC), và đồng bộ Cloud qua `savePractice({ feature: 'ielts', id: 'ielts:...', ... })` — tương thích ngay với `validateSyncEntity` và Supabase RPC hiện tại **không cần sửa schema database**.

### 2.2. Những Gì Cần Xây Mới Cho IELTS
1. **Engine 10 dạng câu hỏi IELTS** (TOEIC chỉ có trắc nghiệm A/B/C/D; IELTS cần thêm Gap Fill có giới hạn từ, TFNG/YNNG, Matching Headings/Features/Info, Multiple Choice Multi-Select, Map/Diagram Labelling, Short Answer).
2. **Text Highlighter + Sticky Notes** cho Reading Passage (chọn đoạn chữ $\rightarrow$ tô màu Vàng/Xanh/Hồng hoặc gắn ghi chú, hỗ trợ xóa highlight, lưu trong Draft).
3. **Bảng quy đổi điểm Band 0.0–9.0** riêng biệt cho Listening (40 câu), Academic Reading (40 câu) và công thức tính **Overall Band Score** (làm tròn `.25 $\rightarrow$ .5`, `.75 $\rightarrow$ +1.0`).
4. **4 Trang luyện kỹ năng IELTS chuyên sâu** (`/ielts/listening`, `/ielts/speaking`, `/ielts/reading`, `/ielts/writing`) tách biệt rõ mục tiêu luyện chiến thuật và sửa lỗi chi tiết.
5. **AI Writing Grader Endpoint (`/api/ielts/writing/assess`)** & **AI Speaking Examiner Endpoint (`/api/ielts/speaking/assess`)** chuẩn rubric IELTS.
6. **Kho dữ liệu Đề thi & Bài luyện IELTS các năm gần đây (2023–2026)** (`src/data/ielts/*`) với cơ chế dynamic import lazy-load từng đề giống `src/data/toeic/loader.ts`.

---

## 3. Cấu Trúc Trang & Flowcharts Kiến Trúc (Để Review)

### 3.1. Sơ Đồ Kiến Trúc Điều Hướng Tổng Thể (1 Page Học IELTS = 5 Phần)

```mermaid
flowchart TD
    Nav["Sidebar / Mobile Menu: Luyện thi IELTS (/ielts)"] --> Hub["Page Học IELTS (/ielts)\n• Tổng quan Overall Band & 4 kỹ năng\n• Banner Tiếp tục bài làm dở\n• Menu 5 phần chính"]

    Hub --> P1["Phần 1: IELTS Listening\n(/ielts/listening)"]
    Hub --> P2["Phần 2: IELTS Speaking\n(/ielts/speaking)"]
    Hub --> P3["Phần 3: IELTS Reading\n(/ielts/reading)"]
    Hub --> P4["Phần 4: IELTS Writing\n(/ielts/writing)"]
    Hub --> P5["Phần 5: Thi Thử IELTS\n(/ielts/mock)"]

    P5 --> Setup["Chuẩn bị Phòng Thi\n(/ielts/mock/[testId])\n• Chọn Full Test hoặc Từng Kỹ Năng\n• Chọn Strict Exam hoặc Practice"]
    Setup --> Exam["Phòng Thi Fullscreen CD-IELTS\n(/ielts/mock/[testId]/exam)"]
    Exam --> Result["Kết Quả & Chứng Chỉ Band\n(/ielts/mock/[testId]/result/[attemptId])"]

    P1 --> DrillResult["Xem Đáp Án, Transcript, Replay & Lưu Từ"]
    P3 --> DrillResult
    P2 --> AIGrade["Chấm Điểm AI / Bài Mẫu Band 8.0+"]
    P4 --> AIGrade
    Result --> Vocab["Lưu Từ Vựng (saveWord) -> Sổ Từ & Flashcards"]
    DrillResult --> Vocab
```

### 3.2. Flowchart Phòng Thi Thử IELTS Chuẩn CD-IELTS (`/ielts/mock/[testId]/exam`)

```mermaid
flowchart TD
    Start["Vào Phòng Thi (/ielts/mock/[testId]/exam)"] --> CheckDraft{"Có bài làm dở\ntrong Storage?"}
    CheckDraft -- "Có" --> Restore["Khôi phục đáp án, highlights,\nnotes, bài viết & thời gian còn lại"]
    CheckDraft -- "Không" --> Init["Khởi tạo Draft mới theo chế độ:\nFull Test (L+R+W+S) hoặc 1 Kỹ năng"]

    Restore --> StageSwitch
    Init --> StageSwitch

    StageSwitch{"Section hiện tại"}
    StageSwitch -- "1. Listening (30p + 2p)" --> LRoom["Audio 4 Parts (40 câu)\n• Strict: Chạy 1 lần, 2p cuối kiểm tra\n• Practice: Cho phép tua/nghe lại\n• Auto-save mỗi 1.5s"]
    LRoom -- "Hết giờ / Chuyển Section" --> StageSwitch

    StageSwitch -- "2. Reading (60p)" --> RRoom["Split-Screen 3 Passages (40 câu)\n• Trái: Bài đọc + Highlight + Note + Cỡ chữ\n• Phải: 9 dạng câu hỏi + Flag\n• Thanh Navigator 1-40 bên dưới"]
    RRoom -- "Hết giờ / Chuyển Section" --> StageSwitch

    StageSwitch -- "3. Writing (60p)" --> WRoom["Split-Screen Task 1 (20p) & Task 2 (40p)\n• Trái: Đề bài + Biểu đồ SVG/Ảnh\n• Phải: Editor + Live Word Counter\n• Tắt Spellcheck nếu Strict Mode"]
    WRoom -- "Hết giờ / Chuyển Section" --> StageSwitch

    StageSwitch -- "4. Speaking (11-14p)" --> SRoom["Mô phỏng Giám Khảo (Part 1, 2, 3)\n• Edge TTS đọc câu hỏi\n• Part 2: 1p Prep + Notes -> 2p Record\n• Bắt buộc hoàn thành trong Full Mock 4 kỹ năng"]
    SRoom --> SubmitModal

    SubmitModal["Xác nhận Nộp Bài / Hết giờ"] --> Calc["Tính điểm Listening & Reading (0-40 -> Band)\nGọi AI chấm Writing & Speaking (nếu có bài & API Key)"]
    Calc --> Save["Lưu Attempt vào IndexedDB + Cloud Sync\nXóa Draft hiện tại"]
    Save --> ResultPage["Chuyển sang /ielts/mock/[testId]/result/[attemptId]"]
```

### 3.3. Flowchart Pipeline Chấm Điểm AI Speaking & Writing (BYOK + Fallback)

```mermaid
flowchart TD
    Input["Học viên bấm Nộp & Chấm điểm\n(Writing Essay hoặc Speaking Audio)"] --> Validate["Kiểm tra hợp lệ phía Client\n• Writing: đếm số từ, không rỗng\n• Speaking: audio <= 5MB, duration >= 1s"]
    Validate --> HasKey{"Có Gemini API Key\n(Settings hoặc Server ENV)?"}

    HasKey -- "Không có Key" --> Fallback["Chế độ Fallback An Toàn\n• Lưu bài viết / file ghi âm cục bộ\n• Không chấm điểm Band ảo\n• Hiển thị Bài mẫu Band 8.0+ & Checklist tự chấm\n• Gợi ý thêm Key trong Cài đặt nếu muốn AI chấm"]

    HasKey -- "Có Key" --> APICall["Gọi Backend Proxy:\n/api/ielts/writing/assess hoặc /api/ielts/speaking/assess"]
    APICall --> Gemini["Gemini API (JSON Schema Bắt Buộc)\nChấm theo Public Band Descriptors (0.0 - 9.0, bước 0.5)"]

    Gemini -- "Thành công" --> Parse["Validate JSON Output:\n• 4 Criterion Scores\n• Overall Band (làm tròn 0.5)\n• Inline Corrections (Gốc -> Sửa Band 7.5+)\n• Lexical Upgrades & Model Essay"]
    Parse --> Persist["Lưu kết quả vào IDB & Cloud\n(Không đẩy audio blob lên Cloud)"]
    Persist --> RenderAI["Hiển thị Thẻ Điểm Band + Sửa Lỗi Từng Câu\n+ Nghe Bài Mẫu (Edge TTS) + Lưu Từ Vựng"]

    Gemini -- "Lỗi 429 Quota / Timeout / Mạng" --> RetryOrFallback["Thông báo lỗi tiếng Việt rõ ràng\nGiữ nguyên bài viết/ghi âm để bấm Chấm lại\nVẫn mở sẵn Bài mẫu tham khảo"]
```

### 3.4. Flowchart Vòng Lặp Luyện Tập 4 Kỹ Năng Chuyên Sâu (`/ielts/[skill]`)

```mermaid
flowchart LR
    SkillHub["Chọn 1 trong 4 Trang Kỹ Năng\nListening | Speaking | Reading | Writing"] --> Filter["Lọc bài luyện theo:\n• Part / Task (Part 1-4, Task 1-2...)\n• Dạng câu hỏi (TFNG, Map, Process...)\n• Chủ đề & Năm (2023 - 2026)"]
    Filter --> Practice["Làm bài tập trung (Focus Drill)\n• Có tùy chọn gợi ý chiến thuật (Tips Popup)\n• Điều chỉnh tốc độ audio / cỡ chữ\n• Không áp lực trừ điểm Full Mock"]
    Practice --> Feedback["Kiểm tra & Phản hồi tức thì\n• Reading/Listening: Locate Evidence + Transcript\n• Writing/Speaking: AI Critique + Bài mẫu Band 8.0+"]
    Feedback --> Action["Hành động sau bài học\n• Lưu câu sai vào Ôn tập lỗi sai\n• Bôi từ hay -> Lưu Flashcard\n• Cập nhật tiến độ kỹ năng lên Hub /ielts"]
```

---

## 4. Thiết Kế Chi Tiết Từng Trang & Từng Phần (1 Page Học IELTS + 5 Phần)

### 4.0. Page Chính: Học IELTS (`/ielts`) — Hub Tổng Quan 5 Phần
Đây là điểm xuất phát duy nhất khi người dùng bấm **"Luyện thi IELTS"** trên Sidebar:
1. **Hero Banner:**
   - Tiêu đề: *"Học & Luyện Thi IELTS Toàn Diện"* + mô tả ngắn gọn chuẩn mực, kèm Pami Mascot (tương tự Hero của `/toeic`).
   - Nút chọn nhanh **Mục tiêu Band Score** (`Target: 6.5 / 7.0 / 7.5 / 8.0+`) lưu local để hiển thị thanh tiến độ so với Band hiện tại.
2. **Thống kê Band Score Tổng Hợp (4 + 1 Cards):**
   - **Overall Band Ước Tính:** Trung bình cộng 4 kỹ năng gần nhất (làm tròn `.25 $\rightarrow$ .5`, `.75 $\rightarrow$ +1.0`).
   - 4 chỉ số con: **Listening Band**, **Reading Band**, **Writing Band**, **Speaking Band** (hiển thị `—` nếu chưa có bài làm).
3. **Resume Banner (nếu có bài đang làm dở):**
   - Phát hiện tự động `ielts_draft_*` (cả thi thử lẫn bài viết/nghe đang dở) để bấm **"Tiếp tục làm bài"** ngay từ trang chủ IELTS.
4. **Khu Vực 5 Phần Chính (The 5 Core Pillars):**
   - **4 Card Luyện Kỹ Năng (Grid 2x2 trên Desktop, 1 cột trên Mobile):**
     1. **🎧 IELTS Listening** (`/ielts/listening`): Luyện Part 1–4, Map Labelling, Form Completion, Catch Keywords & Speed control.
     2. **🎙️ IELTS Speaking** (`/ielts/speaking`): Giám khảo AI Part 1–2–3, Cue Card 1-min Prep Timer, Chấm 4 tiêu chí.
     3. **📖 IELTS Reading** (`/ielts/reading`): Split-screen CD-IELTS, 9 dạng câu hỏi (TFNG, Matching Headings...), Highlighter & Locate Evidence.
     4. **✍️ IELTS Writing** (`/ielts/writing`): Task 1 (Charts/Maps/Process) & Task 2 (Essays), Live Word Count, AI chấm & sửa từng câu.
   - **1 Card Nổi Bật Thi Thử IELTS Online (`/ielts/mock`):**
     - **"🎓 Phòng Thi Thử IELTS Online (Đề Các Năm Gần Đây 2023–2026)"** — có nút vào thẳng **Kho Đề Thi Thử** và danh sách **2–3 bộ đề mới nhất** ngay bên dưới để vào thi chỉ với 1 chạm.
5. **Tab / Khối Lịch Sử Hoạt Động IELTS Gần Đây:**
   - Lọc theo: `Tất cả`, `Thi thử Full Mock`, `Luyện 4 kỹ năng`.

---

### 4.1. Phần 1 — Trang Luyện Kỹ Năng: IELTS Listening (`/ielts/listening`)
Khắc phục điểm yếu của nhiều web luyện nghe chỉ cho nghe thụ động rồi check A/B/C/D:
- **Mô tả Format & Chiến thuật cho người mới (`📖 Format & Mẹo thi` — Shared Drawer/Popover):**
  - Tóm tắt trực quan cấu trúc **IELTS Listening thật**: 4 Parts · 40 câu · ~30 phút nghe + 2 phút kiểm tra trên máy (10 phút chép phiếu giấy), mỗi bài **chỉ nghe 1 lần**, độ khó tăng dần từ hội thoại đời sống (Part 1) đến bài giảng học thuật (Part 4).
  - Giải thích rõ quy tắc **giới hạn từ (`NO MORE THAN TWO WORDS AND/OR A NUMBER`)**, cách tính lỗi chính tả/số ít–số nhiều, và mẹo nhận diện bẫy **Distractor** (người nói tự sửa lại thông tin).
- **Bộ lọc & Tổ chức bài luyện:**
  - Lọc theo **Part 1** (*Hội thoại đời sống — điền tên/số/địa chỉ*), **Part 2** (*Độc thoại — bản đồ/lịch trình*), **Part 3** (*Thảo luận học thuật 2–3 người*), **Part 4** (*Bài giảng đại học*).
  - Lọc theo **Dạng câu hỏi (Question Type Drills)**: *Form/Note/Table Completion*, *Map/Plan Labelling*, *Multiple Choice*, *Matching*.
- **Trình phát Audio thông minh (Listening Practice Player):**
  - Chuyển đổi nguồn âm thanh: **Băng Audio Gốc / MP3 chuẩn** (khi bài có verified audio) hoặc **Giọng AI Edge Neural đa giọng (UK / AU / US)** phân tách từng người nói (`Man`, `Woman`, `Tutor`, `Student`).
  - Chọn tốc độ nghe linh hoạt trong lúc luyện: `0.85x`, `1.0x (Chuẩn thi)`, `1.15x`, `1.25x`.
  - Hỗ trợ tua lại **-5s / +5s** và **Click-to-Seek theo từng câu thoại** trên Transcript (chỉ mở Transcript sau khi bấm Kiểm tra hoặc khi người học chủ động bật nút *"Hiện Transcript"*).
- **Cơ chế Điền Từ & Bẫy IELTS Listening:**
  - Hiển thị rõ quy tắc giới hạn từ trên từng nhóm câu hỏi (VD: `WRITE NO MORE THAN TWO WORDS AND/OR A NUMBER`).
  - Tự động đếm số từ đang gõ trong ô input và cảnh báo màu cam nếu gõ vượt giới hạn từ cho phép!
  - Chấm đáp án thông minh: không phân biệt chữ hoa/thường, trim khoảng trắng thừa, hỗ trợ danh sách đáp án tương đương (`["15th May", "15 May", "May 15"]`).
- **Tích hợp Hậu Kiểm (Post-Practice):**
  - Hiện **Transcript song ngữ (Anh + Việt)**, đánh dấu câu nào có từ khóa đáp án + giải thích bẫy (ví dụ: *distractor — người nói tự sửa lại thông tin từ Tuesday sang Thursday*).
  - Bôi đen từ vựng bất kỳ trên Transcript để tra nghĩa & lưu vào Flashcard.

---

### 4.2. Phần 2 — Trang Luyện Kỹ Năng: IELTS Speaking (`/ielts/speaking`)
Kế thừa và nâng cấp từ hệ thống thu âm & đánh giá audio sẵn có của `eng-vocabulary` (`MediaRecorder` + `/api/tts/edge` + Gemini Multimodal Audio):
- **Mô tả Format & Tiêu chí chấm cho người mới (`📖 Format & Mẹo thi`):**
  - Giải thích rõ quy trình thi nói 11–14 phút gồm **3 Parts**: Part 1 (4–5p hỏi đáp cá nhân ngắn 2–4 câu), Part 2 (1p chuẩn bị + ghi chú Cue Card $\rightarrow$ 2p nói độc thoại liên tục), Part 3 (4–5p thảo luận mở rộng theo cấu trúc *PEEL: Point – Explain – Example – Link*).
  - Hiển thị tóm tắt **4 tiêu chí chấm điểm (25% mỗi tiêu chí)**: *Fluency & Coherence, Lexical Resource, Grammatical Range & Accuracy, Pronunciation*.
- **Cấu trúc Nội dung Luyện tập:**
  - **Luyện Part 1 (Introduction & Interview):** Gói 3–4 câu hỏi ngắn theo chủ đề (Hometown, Studies, Music, AI & Technology, Weather...), trả lời 30–45 giây/câu.
  - **Luyện Part 2 (Individual Long Turn — Cue Card):**
    - Kho **Cue Cards Actual Tests & Dự đoán Quý mới nhất (2024–2026)** phân theo 4 nhóm: *Person, Place, Object/Event, Experience*.
    - **Luồng đồng hồ chuẩn phòng thi:** Bấm Bắt đầu $\rightarrow$ **1 phút Preparation Timer** kèm ô **Scratchpad Note (Ghi nhanh ý tưởng/từ khóa)** $\rightarrow$ âm báo nhẹ $\rightarrow$ chuyển sang **2 phút Speaking Recording Timer** (có thể bấm Dừng sớm hoặc Tự động dừng khi hết 2:00).
  - **Luyện Part 3 (Two-way Discussion):** 3–4 câu hỏi trừu tượng/phản biện liên kết với Cue Card Part 2 (có gợi ý cấu trúc lập luận *PEEL: Point – Explain – Example – Link* trong Popup Mẹo).
  - **Chế độ Thi Thử Mô Phỏng Full Speaking (11–14 phút):** Chạy tuần tự Part 1 $\rightarrow$ Part 2 $\rightarrow$ Part 3 liền mạch với giọng Giám khảo Edge TTS (`en-GB-RyanNeural` / `en-GB-SoniaNeural`), sau đó chấm tổng thể cả phiên.
- **Giao diện Thu Âm & Đánh giá AI:**
  - Hiển thị **Waveform thời gian thực**, nút **Thu lại** trước khi gửi chấm, phát lại file vừa thu.
  - **Chấm điểm Gemini Multimodal Audio** (dùng chung giới hạn 5MB và chuẩn validate `speaking-assessment/server.ts`):
    - Chấm 4 tiêu chí chính thức: **Fluency & Coherence**, **Lexical Resource**, **Grammatical Range & Accuracy**, **Pronunciation** (mỗi tiêu chí 0.0–9.0, bước 0.5).
    - Tạo **Transcript những gì người học thực sự nói** (kèm chỉ ra chỗ ngập ngừng, lặp từ, phát âm chưa rõ hoặc lỗi ngữ pháp).
    - **Nâng cấp câu trả lời (Band 7.5–8.5+ Upgrade):** Giữ nguyên ý thật của người học, diễn đạt lại tự nhiên hơn theo văn phong IELTS Speaking + nút **Nghe câu nâng cấp bằng giọng UK/AU**.
    - **Bài mẫu tham khảo Band 8.0+** kèm danh sách từ vựng/idiom đắt giá (có nút `+ Lưu từ` ngay bên cạnh).
  - **Fallback không có API Key:** Lưu âm thanh cục bộ để tự nghe lại + mở Tab **Gợi ý ý tưởng, Từ vựng Band 7.5+ & Bài mẫu có audio đọc**.

---

### 4.3. Phần 3 — Trang Luyện Kỹ Năng: IELTS Reading (`/ielts/reading`)
Thiết kế bám sát phần mềm thi **Computer-Delivered IELTS** của IDP/British Council:
- **Mô tả Format & Chiến thuật cho người mới (`📖 Format & Mẹo thi`):**
  - Giải thích rõ cấu trúc **Academic Reading**: 3 bài đọc dài (~2.200–2.750 từ tổng cộng) · 40 câu · **60 phút (không có thêm giờ chuyển đáp án)**, độ khó tăng từ Passage 1 đến Passage 3.
  - Hướng dẫn nhanh cho người mới: phân biệt rõ **`FALSE` (trái ngược bài đọc) vs `NOT GIVEN` (bài không đề cập, không tự suy diễn)**, quy tắc giữ nguyên dạng từ trích từ bài đọc trong Gap Fill, và cách dùng Highlight/Sticky Note.
- **Bộ lọc & Tổ chức:**
  - Lọc theo **Dạng câu hỏi (9 dạng chuẩn)**:
    1. *True / False / Not Given* & *Yes / No / Not Given*
    2. *Matching Headings* (nối tiêu đề đoạn A, B, C...)
    3. *Matching Information / Features* (tìm đoạn chứa thông tin / nối tên nhà nghiên cứu)
    4. *Matching Sentence Endings*
    5. *Multiple Choice (1 đáp án & chọn nhiều đáp án)*
    6. *Summary / Note / Table / Flow-chart Completion* (có Word Bank hoặc Tự điền từ bài)
    7. *Sentence Completion*
    8. *Short-Answer Questions*
    9. *Diagram Label Completion*
  - Lọc theo **Passage đơn (20 phút / 13–14 câu)** hoặc **Độ khó (Passage 1 / 2 / 3)**.
- **Trải nghiệm Split-Screen Chuyên Nghiệp:**
  - **Cột trái (Bài đọc học thuật):**
    - Thanh công cụ gọn trên đầu passage: Chọn **Cỡ chữ (`Nhỏ / Vừa / Lớn`)**, Bật/Tắt **Công cụ Bôi vàng (Highlighter 3 màu: Vàng, Xanh dương, Hồng)** & **Ghi chú (Sticky Note)** khi bôi chọn đoạn text, Nút **Xóa highlight**.
    - Đoạn văn đánh nhãn rõ `[A]`, `[B]`, `[C]`... để phục vụ dạng *Matching Headings/Info*.
    - Hỗ trợ chia tỷ lệ kéo rộng/hẹp giữa 2 cột trên Desktop (hoặc 50/50 mặc định), trên Mobile có nút chuyển nhanh `[Bài đọc | Câu hỏi]` hoặc cuộn dọc gọn gàng.
  - **Cột phải (Danh sách câu hỏi theo từng Task Group):**
    - Nhóm câu hỏi hiển thị rõ yêu cầu đề bài (VD: *Questions 1–5: Do the following statements agree with the information given in Reading Passage 1?*).
    - Hỗ trợ Copy từ bên bài đọc dán sang ô điền từ (giống thi máy thật!).
    - Nút **Flag (Đánh dấu xem lại)** trên từng câu.
- **Chế độ Xem Lại & Giải Thích Sâu:**
  - Chấm điểm ngay lập tức, hiển thị thống kê đúng/sai theo từng dạng bài.
  - Nút **"📍 Dẫn chứng"** trên mỗi câu hỏi: bấm vào sẽ **tự động cuộn cột trái tới đúng đoạn chứa đáp án** và làm nổi bật câu dẫn chứng (`evidenceQuote`), kèm dịch nghĩa tiếng Việt và phân tích tại sao đáp án khác sai (đặc biệt giải thích rõ ranh giới giữa `FALSE` và `NOT GIVEN`).
  - Mở khóa **Click-to-Lookup (`WordTooltip`)** để học viên tra và lưu toàn bộ từ vựng học thuật trong bài đọc vào Sổ từ vựng.

---

### 4.4. Phần 4 — Trang Luyện Kỹ Năng: IELTS Writing (`/ielts/writing`)
Thiết kế như một studio viết luận chuẩn CD-IELTS kết hợp Gia sư chấm bài AI:
- **Mô tả Format & Tiêu chí chấm cho người mới (`📖 Format & Mẹo thi`):**
  - Giải thích rõ cấu trúc **60 phút cho 2 Tasks**: **Task 1** (tối thiểu 150 từ, ~20 phút, chiếm 1/3 điểm — mô tả khách quan xu hướng/so sánh số liệu biểu đồ/Map/Process, **không đưa ý kiến cá nhân**) & **Task 2** (tối thiểu 250 từ, ~40 phút, chiếm 2/3 điểm — viết bài luận học thuật trả lời đủ mọi vế câu hỏi).
  - Trình bày 4 tiêu chí chấm điểm (*TA/TR, CC, LR, GRA* — 25% mỗi tiêu chí) và các lỗi mất điểm phổ biến của người mới (viết thiếu từ, thiếu Overview ở Task 1, học vẹt template).
- **2 Phân mục luyện tập:**
  - **Task 1 (Academic — tối thiểu 150 từ, khuyến nghị 20 phút):**
    - Đầy đủ 7 dạng đề: *Line Graph, Bar Chart, Pie Chart, Table, Mixed Charts, Map (Before/After), Process Diagram*.
    - Hình ảnh/biểu đồ được dựng bằng **SVG vector chất lượng cao** (hoặc ảnh rõ nét) đặt ở cột trái (có thể phóng to xem số liệu chi tiết), tương thích hoàn hảo cả Dark/Night theme!
  - **Task 2 (Essay — tối thiểu 250 từ, khuyến nghị 40 phút):**
    - Đầy đủ 5 dạng bài: *Opinion (Agree/Disagree), Discussion (Both views), Advantages/Disadvantages, Problem/Solution, Two-part Question*.
    - Kho đề **Writing Actual Tests 2023–2026** phân theo chủ đề nóng (*AI & Tech, Environment, Education, Urbanization, Health, Work*).
- **Writing Editor Chuẩn Phòng Thi Máy Tính:**
  - **Cột trái:** Đề bài + Biểu đồ (Task 1) + Ngăn kéo **"💡 Dàn ý & Từ vựng gợi ý"** (đóng mặc định để rèn tư duy tự lập, chỉ mở khi học viên bấm xem; tắt hẳn trong chế độ Thi thật).
  - **Cột phải:**
    - Ô soạn thảo tập trung, phông chữ dễ đọc, tự động lưu nháp liên tục.
    - Thanh chân trang Editor: **Live Word Counter** (`Số từ: 264 / tối thiểu 250` — đổi màu xanh khi đạt ngưỡng tối thiểu), **Đồng hồ đếm ngược (20:00 / 40:00 / Không giới hạn)**, nút **Tắt/Bật kiểm tra chính tả trình duyệt (`spellCheck`)** (mặc định tắt ở chế độ Thi thật giống IDP/BC!).
- **Báo Cáo Chấm Bài AI (4 Tiêu Chí IELTS Writing):**
  - Endpoint `POST /api/ielts/writing/assess` gọi Gemini với JSON Schema chặt chẽ:
    1. **Overall Writing Band (0.0 – 9.0, bước 0.5)** + điểm thành phần 4 tiêu chí (*Task Achievement/Response, Coherence & Cohesion, Lexical Resource, Grammatical Range & Accuracy*).
    2. **Phát hiện lạc đề / Template Penalty Alert:** Cảnh báo nếu bài viết dùng câu sáo rỗng không gắn số liệu (Task 1) hoặc không trả lời hết các vế câu hỏi (Task 2), hoặc chưa đủ số từ tối thiểu (`< 150` / `< 250`).
    3. **Sửa lỗi Từng Câu (Sentence-by-Sentence Critique):** Liệt kê câu gốc trong bài $\rightarrow$ câu đã sửa chuẩn ngữ pháp/tự nhiên hơn $\rightarrow$ giải thích ngắn bằng tiếng Việt.
    4. **Nâng cấp Từ vựng & Paraphrase:** Gợi ý các cụm từ/collocations Band 7.5–8.5+ thay thế cho từ lặp hoặc từ cơ bản trong chính bài viết của học viên (có nút `+ Lưu từ`).
    5. **Bài Mẫu Band 8.0+** cho đúng đề bài đó để đối chiếu cấu trúc đoạn văn.
  - **Lưu lịch sử & Tiến bộ:** Lưu lại mọi phiên viết kèm các bản nháp sửa đổi (`Revision 1`, `Revision 2`...) để học viên thấy Band tăng lên sau khi tự sửa bài theo góp ý của AI.

---

### 4.5. Phần 5 — Thi Thử IELTS Online (`/ielts/mock/*`)
Tham khảo trực tiếp cấu trúc 4 màn hình đã thành công của `/toeic`, điều chỉnh đúng chuẩn IELTS:

1. **Kho Đề Thi Thử (`/ielts/mock` — hoặc tích hợp thẳng làm Tab/Mục chính trong `/ielts` và route `/ielts/mock`):**
   - **Bộ đề các năm gần đây (2023–2026):**
     - `cambridge-18-test-01`, `cambridge-18-test-02` (Cambridge IELTS 18 - 2023)
     - `cambridge-19-test-01`, `cambridge-19-test-02` (Cambridge IELTS 19 - 2024)
     - `cambridge-20-test-01` (Cambridge IELTS 20 - 2025)
     - `ielts-actual-2025-01` (IELTS Recent Actual Test 2025 - Academic)
     - `ielts-forecast-2026-01` (IELTS Forecast Mock Test 2026 - Dự đoán xu hướng mới)
   - Bộ lọc Pill: `Tất cả đề`, `🏛️ Cambridge IELTS (18–20)`, `🎯 Đề Actual & Dự đoán 2025–2026`.
   - Mỗi thẻ đề hiển thị: Badge năm/series, Trạng thái (`Sẵn sàng thi` / `Đang làm dở` / `Band cao nhất: 7.5`), Thông tin `4 kỹ năng • ~165 phút • Listening 40 + Reading 40 + Writing 2 + Speaking 3`.

2. **Màn Hình Chuẩn Bị Phòng Thi (`/ielts/mock/[testId]`):**
   - Khối **Tổng quan Format kỳ thi IELTS 4 kỹ năng** (tóm tắt thời gian & số câu từng phần Listening 32p → Reading 60p → Writing 60p → Speaking 11–14p) giúp người thi lần đầu nắm ngay lộ trình trước khi bấm Bắt đầu.
   - Banner **Khôi phục bài làm dở** (hiện số câu L/R đã trả lời, số từ Writing đã viết, thời gian còn lại).
   - **Chọn Chế Độ Thi:**
     - **Thi Thử Full Mock (Đủ 4 Kỹ Năng Y Như Thi Thật: Listening → Reading → Writing → Speaking — ~165 phút):** Chạy liên tục đầy đủ cả 4 kỹ năng theo đúng thứ tự phòng thi thật.
     - **Thi Trọn Vẹn 1 Kỹ Năng Trong Đề:** Chọn thi riêng trọn vẹn **Listening (40 câu - 32p)**, **Reading (40 câu - 60p)**, **Writing (2 Tasks - 60p)**, hoặc **Speaking (3 Parts - 14p)**.
   - **Chọn Mức Độ Giả Lập:**
     - `Strict CD-IELTS Mode` (Audio Listening chỉ chạy 1 lần, tắt spellcheck Writing, không hiện dịch/tra từ).
     - `Practice Mode` (Cho phép tua lại audio Listening, bật gợi ý nếu cần).

3. **Phòng Thi Fullscreen CD-IELTS (`/ielts/mock/[testId]/exam`):**
   - Giao diện toàn màn hình (`position: fixed`, ẩn sidebar/Pami/footer).
   - **Topbar:** Nút `Thoát (Lưu nháp)`, Tên bộ đề, **Stage Stepper (`1. Listening → 2. Reading → 3. Writing → 4. Speaking`)**, Đồng hồ đếm ngược riêng cho Section đang thi (chuyển màu đỏ cảnh báo khi còn dưới 5 phút), Nút `Chuyển Section / Nộp bài`.
   - **Màn hình Listening:** Thanh điều khiển Audio theo Part 1–4 + Hiển thị đồng bộ câu hỏi của từng Part (Part 1–4, 10 câu/Part) + Navigator 1–40 bên dưới.
   - **Màn hình Reading:** Split-Screen (Trái: Passage 1/2/3 + Highlight/Notes/Font Size; Phải: Questions) + Navigator 1–40 bên dưới + Tab chuyển nhanh `Passage 1 (1-13) | Passage 2 (14-26) | Passage 3 (27-40)`.
   - **Màn hình Writing:** Tab chuyển `Task 1 (Khuyến nghị 20p)` | `Task 2 (Khuyến nghị 40p)` + Split-Screen (Trái: Đề & Biểu đồ SVG; Phải: Editor + Live Word Counter).
   - **Màn hình Speaking:** Chuyển mượt giữa `Part 1` $\rightarrow$ `Part 2 (1p Prep + 2p Record)` $\rightarrow$ `Part 3`, lưu audio cục bộ theo từng lượt để chấm sau khi nộp toàn bài (tránh gián đoạn tâm lý thi).

4. **Màn Hình Kết Quả & Chứng Chỉ Band Score (`/ielts/mock/[testId]/result/[attemptId]`):**
   - **Thẻ Chứng Chỉ Điểm IELTS (Band Certificate Card):**
     - Điểm **Overall Band Score** cỡ lớn (VD: `7.0`) tính theo đúng quy tắc làm tròn chính thức của IELTS.
     - 4 thẻ điểm thành phần: **Listening** (`7.5` · 33/40), **Reading** (`7.0` · 31/40), **Writing** (`6.5` · Task 1 & Task 2), **Speaking** (`7.0` · Part 1–3).
     - Nút **Chấm lại AI Writing / Speaking** nếu lúc nộp bài chưa có mạng hoặc người học mới thêm Gemini API Key sau khi thi xong!
   - **Phân tích theo Dạng Câu Hỏi & Part:**
     - Biểu đồ thanh tiến độ theo từng dạng câu hỏi (*TFNG: 4/5 (80%)*, *Matching Headings: 2/6 (33%)*, *Gap Fill: 9/10 (90%)*...) giúp nhận ra ngay lỗ hổng chiến thuật.
   - **Phiếu Làm Bài 40 Câu (Listening & Reading) + Review Chi Tiết:**
     - Lưới ô số `1–40` (Xanh đúng, Đỏ sai, Đứt nét bỏ trống, Cờ đánh dấu), bấm vào ô nào nhảy ngay xuống lời giải câu đó.
     - Kèm nút **Nghe lại đoạn audio câu đó**, **Locate Evidence in Passage**, **Giải thích tiếng Việt**, **Lưu từ vựng vào Sổ từ vựng**.

---

## 5. Thiết Kế Kỹ Thuật, Dữ Liệu & API

### 5.1. Kiểu Dữ Liệu Cốt Lõi (`src/types/ielts.ts`)
Thay vì chỉ có `{ label: 'A'|'B'|'C'|'D' }` như `toeic.ts`, `ielts.ts` dùng discriminated union chuẩn cho 10 dạng câu hỏi IELTS:
- `IeltsSkill = 'listening' | 'reading' | 'writing' | 'speaking'`
- `IeltsQuestionType = 'mcq_single' | 'mcq_multi' | 'tfng' | 'ynng' | 'gap_fill' | 'short_answer' | 'matching_headings' | 'matching_features' | 'matching_info' | 'map_diagram'`
- `IeltsAnswerValue = string | string[]` (chuỗi cho gap-fill/TFNG/MCQ single; mảng chuỗi cho `mcq_multi` chọn 2–3 đáp án).
- `IeltsQuestion`:
  - `id`, `questionNumber` (1–40), `type: IeltsQuestionType`
  - `prompt`, `options?`, `correctAnswers: string[]` (cho phép nhiều biến thể hợp lệ như `['15 May', '15th May']` hoặc cặp cho `mcq_multi`)
  - `maxWords?: number`, `allowNumber?: boolean` (để validate trực tiếp khi gõ)
  - `evidenceQuote?: string`, `evidenceParagraph?: string` (dùng cho nút *Locate Evidence in Passage*)
  - `explanationVi?: string`, `audioSeekSeconds?: number`, `audioDurationSeconds?: number`
- `IeltsWritingTask`: `taskNumber: 1 | 2`, `prompt`, `chartType?`, `visualSvg?` hoặc `imageUrl?`, `minWords: 150 | 250`, `recommendedMinutes: 20 | 40`, `modelEssayBand8?: string`, `keyVocabulary?: { word: string; meaningVi: string }[]`.
- `IeltsSpeakingTest`: `part1: { topic: string; questions: string[] }[]`, `part2: { topic: string; cueCardTitle: string; bullets: string[]; sampleBand8?: string }`, `part3: { questions: string[]; sampleBand8?: string }`.
- `IeltsDraft` & `IeltsAttempt`: lưu `highlights` (mảng `{ passageId, startOffset, endOffset, color, note? }`), `listeningAnswers`, `readingAnswers`, `writingResponses: { task1: string; task2: string }`, `speakingTranscripts` & metadata audio cục bộ, `flags`, `scores` (Listening/Reading raw + band, Writing/Speaking AI result, Overall Band).

### 5.2. Công Thức Tính Điểm Chuẩn (`src/lib/ielts/scoring.ts`)
1. **Listening (40 câu) $\rightarrow$ Band 1.0–9.0:** Áp dụng bảng quy đổi chuẩn (39–40 $\rightarrow$ 9.0; 37–38 $\rightarrow$ 8.5; 35–36 $\rightarrow$ 8.0; 32–34 $\rightarrow$ 7.5; 30–31 $\rightarrow$ 7.0; 26–29 $\rightarrow$ 6.5; 23–25 $\rightarrow$ 6.0; 20–22 $\rightarrow$ 5.5; 16–19 $\rightarrow$ 5.0...).
2. **Academic Reading (40 câu) $\rightarrow$ Band 1.0–9.0:** Áp dụng bảng Academic chuẩn (39–40 $\rightarrow$ 9.0; 37–38 $\rightarrow$ 8.5; 35–36 $\rightarrow$ 8.0; 33–34 $\rightarrow$ 7.5; 30–32 $\rightarrow$ 7.0; 27–29 $\rightarrow$ 6.5; 23–26 $\rightarrow$ 6.0; 19–22 $\rightarrow$ 5.5; 15–18 $\rightarrow$ 5.0...).
3. **Writing Band:** `(Task1Band + 2 * Task2Band) / 3` làm tròn gần nhất tới `.0` hoặc `.5`.
4. **Overall Band Score:** Trung bình cộng các kỹ năng đã thi, áp dụng đúng quy tắc IELTS: phần thập phân `< 0.25` giữ `.0`, `0.25 <= x < 0.75` làm tròn thành `.5`, `>= 0.75` làm tròn lên `+1.0`.
5. **Chuẩn hóa Gap Fill & Word Limit:** Hàm `normalizeIeltsTextAnswer(input)` + `countWords(input)` + `isWithinWordLimit(input, maxWords, allowNumber)`.

### 5.3. API Routes Mới (`src/app/api/ielts/*`)
- `POST /api/ielts/writing/assess`:
  - Input: `{ taskNumber, prompt, visualSummary?, essayText, wordCount }` + Header `x-gemini-api-key`, `x-gemini-model`.
  - Dùng `generateJSON` từ `src/lib/learning/provider.server.ts` với JSON Schema chuẩn 4 tiêu chí IELTS Writing.
  - Trả về `isFallback: true` với bài mẫu & hướng dẫn tự chấm nếu thiếu API Key (không bao giờ lỗi trắng trang).
- `POST /api/ielts/speaking/assess`:
  - Input: Audio base64 (`audio/webm`, `audio/mp4`, ...) + Part (`1 | 2 | 3`) + Prompt/Cue Card + Transcript tạm (nếu có).
  - Tái sử dụng validation dung lượng `<= 5MB` và Gemini Multimodal Audio từ `src/lib/speaking-assessment/server.ts`, điều chỉnh rubric & output schema sang thang **IELTS Band 0.0–9.0 (bước 0.5)** cho 4 tiêu chí FC, LR, GRA, P.

### 5.4. Nguồn Tài Liệu Học Tập (4 Kỹ Năng), Bộ Đề Thi (2023–2026) & Tính Minh Bạch

Để đảm bảo tài liệu **mới nhất, uy tín, chuẩn học thuật IELTS Academic** và không mắc lại lỗi lệch nội dung/audio hay gắn nhãn mập mờ, toàn bộ dữ liệu được phân tách minh bạch theo bảng nguồn dưới đây:

| Hạng mục | Nguồn Tham Chiếu Chính Thức & Uy Tín | Độ Mới & Mức Độ Chuẩn Xác | Cách Kiểm Chứng Trong Codebase |
|---|---|---|---|
| **Bộ đề Thi Thử Chuẩn (`cambridge-18-*`, `cambridge-19-*`, `cambridge-20-*`)** | **Cambridge University Press & Assessment** (Cambridge IELTS 18 [2023], 19 [2024], 20 [2025]) & cấu trúc **IDP / British Council Computer-Delivered IELTS** | **Chuẩn gốc cao nhất** hiện nay (cập nhật tới 2025), đủ 40 câu L + 40 câu R + 2 Tasks W + 3 Parts S đúng tỉ lệ dạng bài thật. | Script kiểm định `tests/ielts-bank.test.ts` bắt buộc đủ 40/40 câu, đáp án khớp 100%, mỗi câu Reading đều có `evidenceQuote` trích nguyên văn từ passage. |
| **Đề Actual & Dự Đoán Mới Nhất (`ielts-actual-2025-*`, `ielts-forecast-2026-*`)** | Tổng hợp từ **Recent Actual Tests 2024–2026**, bộ đề **Speaking Cue Card theo quý mới nhất** (Makkar / IELTS Forecast 2025–2026) và xu hướng **Writing Task 1 & 2 (2025–2026)** | **Cập nhật 2025–2026**, tập trung các chủ đề thi thật gần đây (AI, Climate, Urbanization, Aging population, Remote work). | Gắn badge phân biệt rõ ràng `Đề Actual 2025` / `Đề Dự Đoán 2026` với `Cambridge 18–20` (không đánh tráo nhãn). |
| **Tài liệu 4 Trang Kỹ Năng (`/ielts/listening`, `reading`, `writing`, `speaking`)** | **Listening & Reading:** Trích lọc/chuyên đề hóa theo từng dạng câu hỏi (9 dạng Reading, 4 Parts Listening) từ Cambridge 18–20 & Actual 2024–2026.<br>**Writing & Speaking:** Chấm và đối chiếu theo **Official IELTS Public Band Descriptors** (bản cập nhật công khai của British Council, IDP & Cambridge). | Có **Transcript song ngữ**, giải thích bẫy (*Distractor / False vs Not Given*), từ vựng collocations Band 7.5+ và **Bài mẫu Band 8.0+**. | Mọi câu Reading drill đều verify `evidenceQuote` tồn tại thật trong văn bản; Speaking/Writing luôn có bài mẫu Band 8.0+ fallback ngay cả khi không dùng AI Key. |
| **Audio Listening** | Tái sử dụng `Edge Neural TTS` với bảng giọng đã kiểm định live (**UK `en-GB-RyanNeural`, `en-GB-SoniaNeural`**, **AU `en-AU-WilliamNeural`**, **US `en-US-AndrewMultilingualNeural`, `en-US-EmmaMultilingualNeural`**) phát theo từng lượt hội thoại (`segments`), kèm hỗ trợ gắn audio verified MP3/YouTube (`youtube-nocookie.com` lazy-mount khi bấm Play) nếu bộ đề có nguồn audio đối chiếu hợp lệ. | Giọng đọc đa quốc gia (Anh/Úc/Mỹ) có ngữ điệu tự nhiên và lời dẫn thứ tự câu hỏi trước khi vào bài nghe. | Kiểm thử `tests/ielts-audio.test.ts` xác nhận mọi đoạn hội thoại Part 1/3 có ít nhất 2 giọng nam/nữ phân tách chuẩn xác. |
| **Biểu đồ Writing Task 1 & Sơ đồ Map/Process** | Dựng bằng **SVG Component / Data-driven SVG** sạch đẹp ngay trong code. | Sắc nét ở mọi mức zoom 200%, tương thích 4 theme (Sunshine/Sakura/Mint/Night), số liệu khớp 100% mô tả đề và bài mẫu. | Số liệu trên SVG & bài mẫu Band 8.0+ được đối chiếu chéo đồng bộ, tải tức thì 0ms. |

---

## 6. Lộ Trình Triển Khai Đề Xuất (6 Giai Đoạn)

| Giai đoạn | Phạm vi công việc chính | Deliverables (File dự kiến) |
|---|---|---|
| **Phase 1: Nền tảng Dữ liệu, Skill Chấm điểm & Scoring** | Tạo types, bộ quy đổi Band Score, chuẩn hóa đáp án Gap Fill, Word Limit validator, Storage & Cloud Sync `feature: 'ielts'`, tạo skill `.agents/skills/ielts-examiner-grading/SKILL.md` | `src/types/ielts.ts`, `src/lib/ielts/scoring.ts`, `src/lib/ielts/storage.ts`, `.agents/skills/ielts-examiner-grading/SKILL.md`, `tests/ielts-scoring.test.ts`, `tests/ielts-storage.test.ts` |
| **Phase 2: Navigation, Theme CSS, Format Guide & Hub `/ielts`** | Gắn menu Sidebar `Luyện thi IELTS`, cập nhật `focused` layout, xây CSS tuân thủ `@layer`, component dùng chung `IeltsFormatGuide` (mô tả format + tips 4 kỹ năng), làm Page Học IELTS `/ielts` với 5 phần | `src/components/Navigation.tsx`, `src/components/ielts/ielts.css`, `src/components/ielts/IeltsFormatGuide.tsx`, `src/app/ielts/page.tsx`, `src/components/ielts/IeltsDashboard.tsx` |
| **Phase 3: 2 Trang Kỹ Năng Đọc & Nghe** | Xây dựng Trang Reading (`/ielts/reading`) với Split-screen + Highlighter + Notes + Locate Evidence; Trang Listening (`/ielts/listening`) với Multi-accent UK/AU/US TTS + Speed + Word-limit + Transcript sync | `src/app/ielts/reading/page.tsx`, `src/app/ielts/listening/page.tsx`, `src/components/ielts/ReadingWorkspace.tsx`, `src/components/ielts/ListeningPlayer.tsx`, `src/components/ielts/QuestionRenderer.tsx` |
| **Phase 4: 2 Trang Kỹ Năng Viết & Nói + AI APIs** | Xây dựng Backend API chấm Writing & Speaking chuẩn Rubric 0.0–9.0; Trang Writing (`/ielts/writing`) có SVG Charts + Live Word Count + Inline Diff; Trang Speaking (`/ielts/speaking`) có 1-min Prep Timer + Scratchpad + Mic | `src/app/api/ielts/writing/assess/route.ts`, `src/app/api/ielts/speaking/assess/route.ts`, `src/app/ielts/writing/page.tsx`, `src/app/ielts/speaking/page.tsx`, `src/components/ielts/WritingWorkspace.tsx`, `src/components/ielts/SpeakingStudio.tsx` |
| **Phase 5: Phòng Thi Thử CD-IELTS & Chứng Chỉ** | Xây dựng Kho đề `/ielts/mock`, Phòng chuẩn bị `/ielts/mock/[testId]`, Phòng thi Fullscreen `/exam` nối 4 kỹ năng + Navigator 1–40, và Chứng chỉ Kết quả `/result/[attemptId]` | `src/app/ielts/mock/page.tsx`, `src/app/ielts/mock/[testId]/page.tsx`, `src/app/ielts/mock/[testId]/exam/page.tsx`, `src/app/ielts/mock/[testId]/result/[attemptId]/page.tsx` |
| **Phase 6: Bộ Đề 2023–2026 & Kiểm Thử Toàn Diện** | Nạp dữ liệu đề Cambridge 18–20 & Actual Tests 2024–2026 + Bài luyện 4 kỹ năng; viết integrity tests, chạy `npm run check`, kiểm tra UI trên 4 theme (Sunshine/Sakura/Mint/Night), Desktop/Mobile/Zoom 200%, cập nhật docs | `src/data/ielts/*`, `tests/ielts-bank.test.ts`, Playwright E2E tests, cập nhật `docs/` & `CHANGELOG.md` |

---

## 7. Kế Hoạch Kiểm Thử & Nghiệm Thu Sau Khi Code
1. **Unit & Integrity Tests (`npx tsx --test tests/ielts-*.test.ts`):**
   - Kiểm tra công thức làm tròn Overall Band Score (`.25`, `.50`, `.75`), bảng quy đổi 40 câu Listening & Academic Reading.
   - Kiểm tra `normalizeIeltsTextAnswer` (hoa/thường, khoảng trắng, giới hạn số từ `maxWords`).
   - Kiểm tra tính toàn vẹn 100% kho đề (đủ 40 câu L, 40 câu R, 2 Tasks W, 3 Parts S, mỗi câu Reading đều có `evidenceQuote` hợp lệ nằm trong passage).
2. **Code Quality & CSS Guard (`npm run check`):**
   - `npm run check:css`: xác nhận `ielts.css` tuân thủ `@layer app-components`/`@layer app-states`, không `!important`, không trùng selector.
   - `npm run typecheck` và `npm run lint`.
3. **Browser Visual & E2E Acceptance (Playwright / Trình duyệt thực tế):**
   - Test đủ **4 themes (Sunshine, Sakura, Mint, Night)** ở các kích thước **320px / 390px / 768px / 1280px+ / Zoom 200%**.
   - Test đầy đủ các luồng: Lưu nháp F5 khôi phục, Highlight & Sticky note không bị tràn, Thi thử Full Mock chuyển Section $\rightarrow$ Nộp bài $\rightarrow$ Chứng chỉ Band $\rightarrow$ Click *"Dẫn chứng"* cuộn đúng đoạn văn $\rightarrow$ Lưu từ vựng sang Flashcard, AI Writing/Speaking cả khi **Có Key** và **Không có Key (Fallback)**.

---

### Quyết Định Đã Chốt Sau Review (Sẵn Sàng Triển Khai)
1. **Loại hình IELTS:** Triển khai chuẩn **IELTS Academic** trước (Task 1 biểu đồ/map/process + Academic Reading + Listening + Speaking).
2. **Chế độ Thi Thử Full Mock (`/ielts/mock/[testId]/exam`):** Mặc định thi **đầy đủ 4 kỹ năng y như thi thật (`Listening → Reading → Writing → Speaking`)**; giữ chế độ **Thi lẻ 1 kỹ năng** ở màn hình chuẩn bị `/ielts/mock/[testId]` khi muốn luyện riêng từng phần.
3. **Cấu trúc điều hướng `/ielts`:** Trang `/ielts` là Hub tổng quan gồm **5 Card điều hướng** dẫn sang **4 trang kỹ năng riêng** (`/ielts/listening`, `/ielts/speaking`, `/ielts/reading`, `/ielts/writing`) và **1 Kho đề thi thử** (`/ielts/mock`).
