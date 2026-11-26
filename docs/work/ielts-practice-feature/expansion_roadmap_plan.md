# Kế Hoạch Nâng Cấp IELTS (Đợt 2): Lộ Trình Cho Người Mới Từ Số 0 & Tinh Hoa Từ Các Repo IELTS

> **Trạng thái:** Bản kế hoạch đề xuất sau khi nghiên cứu sâu toàn bộ các repo IELTS mã nguồn mở và khung giáo trình chính thức của **British Council / IDP** để review & góp ý chi tiết trước khi code.

*(Bản đồng bộ trong repo của artifact `ielts_expansion_roadmap_plan.md`)*

## Phần 1: Kết Quả Nghiên Cứu Sâu (GitHub Repos & Internet)
- **Khung Giáo Trình Chuẩn British Council / IDP (Zero → 7.5+):** 4 Chặng tuần tự (*Chặng 0 Band 0–3.5* → *Chặng 1 Pre-IELTS 3.5–5.0* → *Chặng 2 Core 5.0–6.5* → *Chặng 3 Acceleration 6.5–7.5+*).
- **`sallowayma-git/IELTS-practice` (~2.4k ⭐):** Sổ Tay Lỗi Sai (*Mistake Book*) + Radar điểm yếu theo dạng câu hỏi + Backup/Restore JSON.
- **`VinceJan/ielts-claude-skills`:** Phân loại nguyên nhân sai (*Failure-Type Tagging*), Luyện ghép cặp đồng nghĩa (*Paraphrase Pairs*), Kho Câu Chuyện Cá Nhân (*Personal Story Bank* cho Speaking Part 2).
- **`mcxiaoxiao/openIELTS` (~707 ⭐):** Bộ Worksheet Thầy Simon + 10 mẫu câu & công thức Writing Task 1/2 cho người tự học 0 đồng.

## Phần 2: Lộ Trình Học IELTS Cho Người Mới Từ Con Số 0 (`/ielts/roadmap`)
- Bài Kiểm Tra Nhanh 5 Phút (12 câu) hoặc Chọn nhanh trình độ + Mục tiêu Band + Thời gian học/ngày.
- **Chặng 0 (Band 0 → 3.5):** 44 âm IPA (`/speaking`), 6 bài Ngữ pháp sinh tồn kèm micro-quiz, 300+ từ vựng cốt lõi lưu thẳng sang Flashcards (`/vocabulary/my-words`). Tạm hoãn thi Full Mock để tránh nản.
- **Chặng 1 (Band 3.5 → 5.0):** Làm quen Format (`IeltsFormatGuide`), Listening Part 1, Reading Skimming/Scanning Passage 1, Speaking Part 1 2–4 câu, Writing viết Introduction + Overview.
- **Chặng 2 (Band 5.0 → 6.5):** 9 dạng Reading (`TFNG vs NOT GIVEN`, `Matching Headings`), Bẫy Distractor, Paraphrase Gym, Task 2 4 đoạn & Speaking Part 2 Cue Card + Part 3 PEEL.
- **Chặng 3 (Band 6.5 → 7.5+):** Full Mock 4 kỹ năng (`/ielts/mock`), Sổ Lỗi Sai (`/ielts/mistakes`), AI sửa lỗi & nâng từ vựng.

## Phần 3: 5 Tính Năng Tinh Hoa Bổ Sung
1. **Sổ Tay Lỗi Sai Thông Minh (`/ielts/mistakes`):** Tự động lưu câu sai + Gắn nhãn nguyên nhân + Làm lại riêng câu từng sai.
2. **Phòng Tập Paraphrase & Collocations (`ParaphraseGym`):** 100+ cặp đồng nghĩa theo chủ đề + `+ Lưu Flashcard`.
3. **Kho Câu Chuyện Cá Nhân Speaking Part 2 (`Personal Story Vault`):** 4–5 câu chuyện thật xoay được nhiều Cue Card.
4. **Thư Viện Bí Kíp Ngữ Pháp & Công Thức Writing/Speaking (`IeltsCheatSheetModal`):** Tinh hoa Thầy Simon & 10 mẫu câu Band 7.0+.
5. **Radar Điểm Yếu 9 Dạng Bài & Gợi Ý Việc Cần Làm Trên `/ielts` Hub + Backup JSON an toàn.**

## Phần 4: Lộ Trình Triển Khai (4 Giai Đoạn A–D) & Quyết Định Đã Chốt
- Đặt Card **Lộ trình Từ Số 0 (`/ielts/roadmap`)** & **Sổ Lỗi Sai (`/ielts/mistakes`)** nổi bật ngay trên `/ielts` Hub.
- Cung cấp **cả 2 lựa chọn**: Bài Test Nhanh 12 câu (chọn ngẫu nhiên từ **ngân hàng 10 bộ đề = 120 câu hỏi**) VÀ nút chọn nhanh trình độ.
- Toàn bộ nội dung Chặng 0 (Ngữ pháp sinh tồn & hướng dẫn) viết bằng tiếng Việt dễ hiểu cho người mới mất gốc hoàn toàn.

- GĐ A: `src/types/ielts.ts`, `src/data/ielts/placement-bank.ts`, `src/data/ielts/roadmap.ts`, `src/lib/ielts/roadmap-storage.ts`, `src/app/ielts/roadmap/page.tsx`.
- GĐ B: `src/lib/ielts/mistakes.ts`, `src/app/ielts/mistakes/page.tsx`, `src/components/ielts/IeltsDashboard.tsx`.
- GĐ C: `src/data/ielts/paraphrases.ts`, `src/data/ielts/cheat-sheets.ts`, `src/components/ielts/ParaphraseGym.tsx`, `src/components/ielts/IeltsCheatSheetModal.tsx`.
- GĐ D: `src/components/ielts/SpeakingStudio.tsx`, `src/lib/ielts/storage.ts`, `tests/ielts-roadmap-mistakes.test.ts`.
