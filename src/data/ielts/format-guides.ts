export type IeltsGuideKey = 'listening' | 'speaking' | 'reading' | 'writing' | 'mock';

export interface IeltsFormatSectionItem {
  label: string;
  detail: string;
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
}

export const IELTS_FORMAT_GUIDES: Record<IeltsGuideKey, IeltsFormatGuideSpec> = {
  listening: {
    key: 'listening',
    title: 'Format & Mẹo thi IELTS Listening',
    subtitle: '4 Parts · 40 câu · Chỉ nghe 1 lần khi thi thật',
    duration: '~30 phút nghe + 2 phút kiểm tra (CD-IELTS)',
    questionCount: '40 câu hỏi (10 câu / Part)',
    sections: [
      {
        label: 'Part 1 (Câu 1–10)',
        detail: 'Hội thoại 2 người trong ngữ cảnh đời sống (đặt phòng, đăng ký CLB, hỏi thông tin). Thường kiểm tra điền tên, số điện thoại, ngày tháng, giá tiền.',
      },
      {
        label: 'Part 2 (Câu 11–20)',
        detail: 'Độc thoại 1 người giới thiệu địa điểm/sự kiện công cộng. Hay gặp dạng bản đồ (Map Labelling) hoặc trắc nghiệm.',
      },
      {
        label: 'Part 3 (Câu 21–30)',
        detail: 'Thảo luận học thuật 2–3 người (sinh viên & giảng viên bàn về đồ án/nghiên cứu). Tốc độ nhanh và nhiều bẫy đồng thuận/phản đối.',
      },
      {
        label: 'Part 4 (Câu 31–40)',
        detail: 'Bài giảng đại học (độc thoại học thuật) không nghỉ giữa chừng. Cần bám sát tiêu đề phụ và từ khóa nối ý.',
      },
    ],
    rulesAndPitfalls: [
      'Luôn đọc kỹ giới hạn từ (VD: NO MORE THAN TWO WORDS AND/OR A NUMBER). Gõ dư 1 từ sẽ bị tính sai.',
      'Cẩn thận bẫy Distractor: người nói thường đưa ra thông tin rồi tự sửa lại ngay sau đó (VD: "Tuesday... oh sorry, let’s make it Thursday").',
      'Chú ý số ít/số nhiều (-s/-es) và chính tả chuẩn Anh hoặc Mỹ.',
    ],
    tips: [
      'Tận dụng 30 giây trước mỗi đoạn để gạch chân từ khóa và dự đoán từ loại cần điền (danh từ, số, động từ).',
      'Khi luyện tập, bật tốc độ 1.0x để làm quen nhịp chuẩn trước khi thử 1.15x.',
    ],
  },
  speaking: {
    key: 'speaking',
    title: 'Format & Mẹo thi IELTS Speaking',
    subtitle: '3 Parts · 11–14 phút · Phỏng vấn trực tiếp 1-1',
    duration: '11–14 phút',
    questionCount: '3 Parts liên hoàn',
    sections: [
      {
        label: 'Part 1 — Introduction & Interview (4–5 phút)',
        detail: 'Giám khảo hỏi 2–3 chủ đề quen thuộc (quê quán, học tập, công việc, sở thích). Trả lời tự nhiên dài 2–4 câu/hỏi, tránh trả lời cộc lốc 1 từ.',
      },
      {
        label: 'Part 2 — Individual Long Turn (3–4 phút)',
        detail: 'Nhận Cue Card + giấy nháp: có đúng 1 phút chuẩn bị (viết từ khóa ngắn), sau đó nói liên tục 1–2 phút về chủ đề được giao.',
      },
      {
        label: 'Part 3 — Two-way Discussion (4–5 phút)',
        detail: 'Câu hỏi thảo luận trừu tượng/xã hội mở rộng từ chủ đề Part 2. Cần phân tích nguyên nhân, so sánh, dự đoán tương lai.',
      },
    ],
    rulesAndPitfalls: [
      '4 tiêu chí chấm (mỗi tiêu chí 25%): Fluency & Coherence, Lexical Resource, Grammatical Range & Accuracy, Pronunciation.',
      'Đừng học thuộc bài mẫu máy móc — giám khảo dễ nhận ra và trừ điểm Fluency/Coherence.',
      'Không cần nói giọng Anh/Mỹ bản xứ tuyệt đối; quan trọng là phát âm rõ, có trọng âm từ và ngữ điệu tự nhiên.',
    ],
    tips: [
      'Part 3 áp dụng công thức PEEL: Point (Nêu ý) → Explain (Giải thích) → Example (Ví dụ) → Link (Chốt ý).',
      'Trong 1 phút chuẩn bị Part 2, chỉ ghi các từ khóa gợi ý (wh-questions), không viết thành câu hoàn chỉnh.',
    ],
  },
  reading: {
    key: 'reading',
    title: 'Format & Mẹo thi IELTS Academic Reading',
    subtitle: '3 Passages · 40 câu · 60 phút (không có thêm giờ chép đáp án)',
    duration: '60 phút',
    questionCount: '40 câu (~2.200–2.750 từ tổng cộng)',
    sections: [
      {
        label: 'Passage 1 (Câu 1–13)',
        detail: 'Bài đọc mô tả/thực tế dễ tiếp cận nhất. Mục tiêu nên hoàn thành trong ~15–17 phút để dành thời gian cho Passage 2 & 3.',
      },
      {
        label: 'Passage 2 (Câu 14–26)',
        detail: 'Chủ đề xã hội/khoa học ứng dụng, thường có dạng Matching Headings hoặc Matching Information.',
      },
      {
        label: 'Passage 3 (Câu 27–40)',
        detail: 'Văn bản học thuật chuyên sâu hoặc tranh luận quan điểm (hay có YES / NO / NOT GIVEN và Summary Completion).',
      },
    ],
    rulesAndPitfalls: [
      'Phân biệt sống còn: FALSE / NO = thông tin trong bài TRÁI NGƯỢC hoàn toàn với câu hỏi. NOT GIVEN = bài đọc KHÔNG ĐỀ CẬP (tuyệt đối không tự suy diễn theo kiến thức ngoài).',
      'Với dạng Gap Fill trích từ bài đọc, phải giữ nguyên dạng từ như trong bài và tuân thủ đúng giới hạn từ.',
    ],
    tips: [
      'Dùng công cụ Highlight (bôi vàng từ khóa) và Sticky Note ngay trên bài đọc để định vị nhanh.',
      'Đa số câu TFNG, MCQ và Gap Fill xuất hiện theo đúng thứ tự từ trên xuống dưới trong bài đọc.',
    ],
  },
  writing: {
    key: 'writing',
    title: 'Format & Mẹo thi IELTS Academic Writing',
    subtitle: '2 Tasks · 60 phút · Task 2 chiếm 2/3 tổng điểm Writing',
    duration: '60 phút (Khuyến nghị: 20p Task 1 + 40p Task 2)',
    questionCount: '2 bài viết học thuật',
    sections: [
      {
        label: 'Task 1 (Tối thiểu 150 từ · ~20 phút · 1/3 điểm)',
        detail: 'Mô tả, so sánh số liệu biểu đồ (Line, Bar, Pie, Table, Mixed), bản đồ (Map) hoặc quy trình (Process). Viết khách quan, tuyệt đối KHÔNG đưa ý kiến cá nhân.',
      },
      {
        label: 'Task 2 (Tối thiểu 250 từ · ~40 phút · 2/3 điểm)',
        detail: 'Viết bài luận học thuật về vấn đề xã hội/giáo dục/công nghệ (Opinion, Discussion, Advantage/Disadvantage, Problem/Solution, Two-part).',
      },
    ],
    rulesAndPitfalls: [
      '4 tiêu chí chấm (25% mỗi tiêu chí): Task Achievement/Response, Coherence & Cohesion, Lexical Resource, Grammatical Range & Accuracy.',
      'Task 1 bắt buộc phải có đoạn Overview tóm tắt xu hướng/điểm nổi bật nhất — thiếu Overview điểm Task Achievement bị khống chế <= 5.5.',
      'Viết dưới 150 từ (Task 1) hoặc 250 từ (Task 2), hoặc trả lời thiếu 1 vế câu hỏi đều bị trừ điểm nặng.',
    ],
    tips: [
      'Nên làm Task 2 trước hoặc canh đúng 20 phút cho Task 1 để không bị thiếu giờ cho Task 2 (chiếm 2/3 điểm).',
      'Chế độ thi máy thật tắt kiểm tra chính tả trình duyệt (spellcheck), hãy dành 3–5 phút cuối soát lỗi chính tả & chia thì.',
    ],
  },
  mock: {
    key: 'mock',
    title: 'Cấu trúc Phòng Thi Thử IELTS Academic (4 Kỹ Năng)',
    subtitle: 'Trải nghiệm chuẩn Computer-Delivered IELTS (IDP / British Council)',
    duration: 'Tổng ~165 phút (Listening → Reading → Writing → Speaking)',
    questionCount: 'Listening 40 · Reading 40 · Writing 2 · Speaking 3 Parts',
    sections: [
      {
        label: '1. Listening (32 phút)',
        detail: '4 Parts / 40 câu. Chế độ Strict phát 1 lần liên tục kèm 2 phút kiểm tra đáp án cuối giờ.',
      },
      {
        label: '2. Reading (60 phút)',
        detail: '3 Passages / 40 câu trên giao diện Split-Screen kèm Highlight, Sticky Note và Navigator 1–40.',
      },
      {
        label: '3. Writing (60 phút)',
        detail: 'Task 1 (150+ từ) & Task 2 (250+ từ) có Live Word Counter và tắt Spellcheck ở chế độ Strict.',
      },
      {
        label: '4. Speaking (11–14 phút)',
        detail: 'Giám khảo AI hỏi lần lượt Part 1 → Part 2 (1p chuẩn bị + 2p nói) → Part 3 và chấm tổng hợp cuối buổi.',
      },
    ],
    rulesAndPitfalls: [
      'Điểm Overall Band là trung bình cộng 4 kỹ năng, làm tròn theo chuẩn IELTS (.25 → .5, .75 → +1.0).',
      'Bài làm tự động lưu nháp liên tục (Auto-save) để không mất dữ liệu nếu lỡ tải lại trang.',
    ],
    tips: [
      'Nếu chưa đủ ~3 tiếng liên tục, bạn có thể chọn chế độ "Thi trọn vẹn 1 kỹ năng" ngay tại màn hình chuẩn bị.',
    ],
  },
};
