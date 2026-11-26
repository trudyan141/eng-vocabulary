import type { IeltsDrillSkillType } from '@/app/api/ielts/drill/generate/route';

export type IeltsGuideKey = 'listening' | 'speaking' | 'reading' | 'writing' | 'mock';

export interface IeltsFormatSectionItem {
  label: string;
  detail: string;
}

export interface IeltsGlossaryItem {
  term: string;
  meaningVi: string;
  practiceStepsVi: string[];
  appLinks: { label: string; href: string }[];
  aiDrillSkill: IeltsDrillSkillType;
}

export interface IeltsFormatGuideSpec {
  key: IeltsGuideKey;
  title: string;
  subtitle: string;
  duration: string;
  questionCount: string;
  sections: IeltsFormatSectionItem[];
  rulesAndPitfalls: string[];
  tips: string[];
  glossary: IeltsGlossaryItem[];
}

export const IELTS_BEGINNER_GLOSSARY: IeltsGlossaryItem[] = [
  {
    term: 'Skimming & Scanning (Đọc lướt ý chính & Quét tìm từ khóa)',
    meaningVi:
      'Skimming là đọc nhanh câu đầu/câu cuối mỗi đoạn trong 60–90 giây để nắm bố cục toàn bài. Scanning là liếc mắt tìm nhanh tên riêng, năm, con số % mà không đọc từng chữ.',
    practiceStepsVi: [
      'Bước 1 (90 giây đầu): Chỉ đọc Tiêu đề + Câu chủ đề (câu đầu) từng đoạn A, B, C để gắn nhãn ý chính trong đầu.',
      'Bước 2 (Quét Scanning): Gạch chân tên riêng, năm, số liệu ở câu hỏi rồi quét mắt hình chữ Z trên bài đọc để khoanh vùng đúng đoạn.',
      'Bước 3 (Tứ bộ pháp Tinh Đọc): Chưa vội xem đáp án — gạch từ mới, tách câu dài rồi mới chấm và ghi lại cặp Paraphrase.',
    ],
    appLinks: [
      { label: 'Luyện Đọc Hiểu App (/reading/practice-reading)', href: '/reading/practice-reading' },
      { label: 'Luyện Passage Reading (/ielts/reading)', href: '/ielts/reading' },
    ],
    aiDrillSkill: 'skimming_scanning',
  },
  {
    term: 'Paraphrase (Bắt cặp đồng nghĩa)',
    meaningVi:
      'Câu hỏi IELTS hiếm khi dùng lại nguyên văn từ khóa trong bài đọc/bài nghe mà đổi sang từ đồng nghĩa hoặc cấu trúc khác (VD: "too expensive" ↔ "financially impractical").',
    practiceStepsVi: [
      'Bước 1: Đọc câu hỏi trước và gạch chân 2 từ khóa cốt lõi (danh từ/động từ chính).',
      'Bước 2: Tự nghĩ 1–2 cách diễn đạt đồng nghĩa trước khi nhìn vào bài đọc/bài nghe.',
      'Bước 3: Lưu các cặp hay gặp vào Flashcards (tab Phòng Tập Paraphrase) để tăng phản xạ tự nhiên.',
    ],
    appLinks: [
      { label: 'Mở Phòng Tập Paraphrase (/ielts/reading)', href: '/ielts/reading' },
      { label: 'Ôn Flashcards (/vocabulary/flashcards)', href: '/vocabulary/flashcards' },
    ],
    aiDrillSkill: 'paraphrase_trap',
  },
  {
    term: 'Distractor (Bẫy thông tin nhiễu Listening)',
    meaningVi:
      'Người nói trong bài nghe cố tình đưa ra đáp án bẫy trước (VD: "Tuesday") rồi tự đính chính ngay sau đó ("Actually, let’s change it to Thursday").',
    practiceStepsVi: [
      'Bước 1 (Tinh nghe 3 bước): Nghe trọn 1 lượt KHÔNG nhìn chữ để làm quen tốc độ.',
      'Bước 2 (Chép chính tả câu sai): Dừng đúng đoạn vừa sai, bật Dictation chép lại chính xác những gì nghe được để thấy âm nuốt/tự sửa.',
      'Bước 3: Nghe lại câu đáp án đó ở tốc độ 1.0x rồi 1.15x cho tới khi bắt được tức thì.',
    ],
    appLinks: [
      { label: 'Nghe chép chính tả Dictation (/listening/daily-dictation)', href: '/listening/daily-dictation' },
      { label: 'Luyện Nghe IELTS (/ielts/listening)', href: '/ielts/listening' },
    ],
    aiDrillSkill: 'listening_distractor',
  },
  {
    term: 'FALSE / NO vs NOT GIVEN',
    meaningVi:
      'FALSE (hoặc NO): thông tin trong bài TRÁI NGƯỢC trực tiếp với câu đề. NOT GIVEN: bài đọc KHÔNG HỀ ĐỀ CẬP (tuyệt đối không tự suy diễn theo kiến thức cá nhân).',
    practiceStepsVi: [
      'Bước 1: Chia câu hỏi thành 3 mảnh [Chủ ngữ] – [Hành động] – [Mức độ/So sánh] (nhất là các chữ "all, never, more than, only").',
      'Bước 2: Quét tìm đúng câu dẫn chứng trong bài đọc rồi đối chiếu từng mảnh.',
      'Bước 3: Mảnh đó bị phủ định hoặc ngược số liệu → FALSE. Mảnh đó hoàn toàn vắng mặt trong câu văn → NOT GIVEN.',
    ],
    appLinks: [
      { label: 'Thực hành Passage TFNG (/ielts/reading)', href: '/ielts/reading' },
      { label: 'Xem lỗi hay nhầm (/ielts/mistakes)', href: '/ielts/mistakes' },
    ],
    aiDrillSkill: 'tfng_logic',
  },
  {
    term: 'Overview (Writing Task 1)',
    meaningVi:
      'Đoạn tóm tắt 2–3 câu nêu xu hướng chung hoặc điểm nổi bật nhất của biểu đồ/bản đồ/quy trình mà KHÔNG liệt kê số liệu chi tiết. Thiếu Overview sẽ bị khống chế điểm <= 5.5.',
    practiceStepsVi: [
      'Bước 1: Nhìn toàn bộ biểu đồ trong 30 giây, chỉ hỏi 2 câu: Đường nào tăng/giảm rõ nhất? Đối tượng nào cao nhất/vượt lên dẫn đầu?',
      'Bước 2: Viết ngay đoạn Overview ở ngay dưới câu Mở bài trước khi viết số liệu ở 2 đoạn Thân bài.',
      'Bước 3: Kiểm tra lại bằng AI Grader xem tiêu chí Task Achievement đã đủ Overview rõ ràng chưa.',
    ],
    appLinks: [
      { label: 'Thực hành Viết Biểu đồ SVG (/ielts/writing)', href: '/ielts/writing' },
    ],
    aiDrillSkill: 'writing_overview',
  },
  {
    term: 'Cue Card & Quy tắc PEEL (Speaking Parts 2–3)',
    meaningVi:
      'Cue Card là thẻ đề bài Part 2 (1 phút ghi nháp từ khóa + 2 phút nói liên tục). Quy tắc PEEL cho Part 3 gồm: Point (Nêu ý) → Explain (Giải thích) → Example (Ví dụ) → Link (Chốt ý).',
    practiceStepsVi: [
      'Bước 1: Chuẩn bị phát âm rõ phụ âm cuối và ngữ điệu qua bài tập 44 âm IPA & Shadowing (nhại giọng).',
      'Bước 2: Viết 4–5 Câu chuyện Cá Nhân thật trong Story Vault rồi biến hóa cho nhiều Cue Card thay vì học vẹt.',
      'Bước 3: Bấm đồng hồ 1 phút chuẩn bị từ khóa + 2 phút thu âm tự nghe lại để giảm ngập ngừng.',
    ],
    appLinks: [
      { label: 'Luyện Shadowing Nhại Giọng (/speaking/shadowing)', href: '/speaking/shadowing' },
      { label: 'Luyện 44 Âm IPA (/speaking/ipa-pronounciation)', href: '/speaking/ipa-pronounciation' },
      { label: 'Speaking Studio (/ielts/speaking)', href: '/ielts/speaking' },
    ],
    aiDrillSkill: 'speaking_peel',
  },
];

export const IELTS_FORMAT_GUIDES: Record<IeltsGuideKey, IeltsFormatGuideSpec> = {
  listening: {
    key: 'listening',
    title: 'Format & Hướng dẫn Luyện IELTS Listening',
    subtitle: '4 Parts · 40 câu · Chỉ nghe 1 lần khi thi thật',
    duration: '~30 phút nghe + 2 phút kiểm tra (CD-IELTS)',
    questionCount: '40 câu hỏi (10 câu / Part)',
    sections: [
      { label: 'Part 1 (Câu 1–10)', detail: 'Hội thoại 2 người trong ngữ cảnh đời sống (đặt phòng, CLB). Kiểm tra tên, số điện thoại, ngày, giá.' },
      { label: 'Part 2 (Câu 11–20)', detail: 'Độc thoại 1 người giới thiệu địa điểm/bản đồ (Map Labelling) hoặc hướng dẫn công cộng.' },
      { label: 'Part 3 (Câu 21–30)', detail: 'Thảo luận học thuật 2–3 người (sinh viên & giảng viên). Nhiều bẫy đồng thuận/tự sửa.' },
      { label: 'Part 4 (Câu 31–40)', detail: 'Bài giảng đại học (độc thoại) không nghỉ giữa chừng. Bám tiêu đề phụ & từ khóa nối ý.' },
    ],
    rulesAndPitfalls: [
      'Đọc kỹ giới hạn từ (NO MORE THAN TWO WORDS AND/OR A NUMBER). Gõ dư 1 từ bị tính sai.',
      'Cẩn thận bẫy Distractor và chính tả số ít/số nhiều (-s/-es).',
    ],
    tips: [
      'Dùng 30 giây trước mỗi phần để đoán từ loại cần điền (tên riêng, số tiền, danh từ).',
      'Kết hợp luyện Nghe Chép Chính Tả (/listening/daily-dictation) cho các câu bị mất chữ.',
    ],
    glossary: IELTS_BEGINNER_GLOSSARY.filter((g) => g.aiDrillSkill === 'listening_distractor' || g.aiDrillSkill === 'paraphrase_trap'),
  },
  speaking: {
    key: 'speaking',
    title: 'Format & Hướng dẫn Luyện IELTS Speaking',
    subtitle: '3 Parts · 11–14 phút · Phỏng vấn trực tiếp 1-1',
    duration: '11–14 phút',
    questionCount: '3 Parts liên hoàn',
    sections: [
      { label: 'Part 1 (4–5 phút)', detail: 'Hỏi đáp cá nhân quen thuộc. Trả lời 2–4 câu/hỏi, tự nhiên.' },
      { label: 'Part 2 (3–4 phút)', detail: 'Cue Card: 1 phút chuẩn bị ghi từ khóa → 1–2 phút nói độc thoại.' },
      { label: 'Part 3 (4–5 phút)', detail: 'Thảo luận trừu tượng mở rộng từ Part 2 theo cấu trúc PEEL.' },
    ],
    rulesAndPitfalls: [
      '4 tiêu chí (25% mỗi tiêu chí): Fluency & Coherence, Lexical Resource, Grammar, Pronunciation.',
      'Tránh học vẹt bài mẫu dài dòng — hãy dùng Câu chuyện thật + Shadowing.',
    ],
    tips: [
      'Luyện IPA (/speaking/ipa-pronounciation) + Shadowing (/speaking/shadowing) 10 phút/ngày để cải thiện âm cuối và trọng âm.',
    ],
    glossary: IELTS_BEGINNER_GLOSSARY.filter((g) => g.aiDrillSkill === 'speaking_peel'),
  },
  reading: {
    key: 'reading',
    title: 'Format & Hướng dẫn Luyện IELTS Reading',
    subtitle: '3 Passages · 40 câu · 60 phút',
    duration: '60 phút',
    questionCount: '40 câu (~2.200–2.750 từ)',
    sections: [
      { label: 'Passage 1 (1–13)', detail: 'Mô tả thực tế, nên hoàn thành trong 15–17 phút.' },
      { label: 'Passage 2 (14–26)', detail: 'Khoa học ứng dụng / xã hội, hay có Matching Headings.' },
      { label: 'Passage 3 (27–40)', detail: 'Văn bản tranh luận học thuật sâu, hay có YNNG & Summary.' },
    ],
    rulesAndPitfalls: [
      'Phân biệt FALSE (trái ngược) vs NOT GIVEN (không đề cập).',
      'Gap Fill phải chép nguyên dạng từ trong bài đọc đúng giới hạn từ.',
    ],
    tips: [
      'Áp dụng Tứ Bộ Pháp Tinh Đọc (Skim 90s → Scan từ khóa → Tách câu dài → Lưu Paraphrase).',
    ],
    glossary: IELTS_BEGINNER_GLOSSARY.filter(
      (g) => g.aiDrillSkill === 'skimming_scanning' || g.aiDrillSkill === 'tfng_logic' || g.aiDrillSkill === 'paraphrase_trap'
    ),
  },
  writing: {
    key: 'writing',
    title: 'Format & Hướng dẫn Luyện IELTS Writing',
    subtitle: '2 Tasks · 60 phút · Task 2 chiếm 2/3 điểm',
    duration: '60 phút (20p Task 1 + 40p Task 2)',
    questionCount: '2 bài viết học thuật',
    sections: [
      { label: 'Task 1 (150+ từ)', detail: 'Biểu đồ, Bản đồ, Quy trình. Khách quan, bắt buộc có Overview.' },
      { label: 'Task 2 (250+ từ)', detail: 'Bài luận học thuật 4 đoạn (Opinion, Discussion, Pros/Cons, Causes/Solutions).' },
    ],
    rulesAndPitfalls: [
      'Thiếu Overview ở Task 1 bị khống chế <= 5.5 Task Achievement.',
      'Viết thiếu số từ tối thiểu hoặc thiếu 1 vế câu hỏi bị trừ điểm nặng.',
    ],
    tips: [
      'Luôn lập dàn ý 3 phút trước khi gõ và đọc kỹ Công thức Thầy Simon ngay trên thanh công cụ.',
    ],
    glossary: IELTS_BEGINNER_GLOSSARY.filter((g) => g.aiDrillSkill === 'writing_overview' || g.aiDrillSkill === 'paraphrase_trap'),
  },
  mock: {
    key: 'mock',
    title: 'Phương Pháp Luyện & Thuật Ngữ IELTS (Từ Số 0)',
    subtitle: 'Tích hợp giáo trình chuẩn & công cụ sẵn có trong CoachMyEnglish',
    duration: 'Lộ trình 4 Chặng / Thi thử ~165 phút',
    questionCount: '6 kỹ thuật cốt lõi + Luyện AI theo yêu cầu',
    sections: [
      { label: '1. Listening (32 phút)', detail: '4 Parts / 40 câu — Chống bẫy Distractor & Luyện Dictation.' },
      { label: '2. Reading (60 phút)', detail: '3 Passages / 40 câu — Skimming, Scanning, Paraphrase & TFNG.' },
      { label: '3. Writing (60 phút)', detail: 'Task 1 Overview + Task 2 4 đoạn chuẩn.' },
      { label: '4. Speaking (14 phút)', detail: '44 IPA + Shadowing + Story Vault & PEEL.' },
    ],
    rulesAndPitfalls: [
      'Người mới mất gốc nên học Chặng 0 (/ielts/roadmap) trước khi thi Full Mock.',
    ],
    tips: [
      'Mỗi thẻ kỹ thuật bên dưới đều có sẵn 3 bước tự luyện chi tiết, link tới công cụ trong app và nút "AI Tạo Bài Luyện Ngay".',
    ],
    glossary: IELTS_BEGINNER_GLOSSARY,
  },
};
