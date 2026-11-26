export interface IeltsCheatSheetSection {
  id: string;
  title: string;
  subtitle: string;
  formulas?: string[];
  items: {
    label: string;
    detail: string;
    lines?: { tag: string; text: string }[];
    exampleEn?: string;
    exampleVi?: string;
  }[];
}

export const IELTS_CHEAT_SHEETS: IeltsCheatSheetSection[] = [
  {
    id: 'cs-task1-charts',
    title: 'Task 1: Công thức Biểu đồ (Line / Bar / Pie / Table)',
    subtitle: 'Bố cục 4 đoạn chuẩn Thầy Simon (openIELTS): Intro → Overview → Body 1 → Body 2',
    formulas: [
      'Intro: Paraphrase đề bài (1–2 câu)',
      'Overview: Xu hướng chính + Dẫn đầu (KHÔNG ghi số liệu!)',
      'Body 1 & 2: Nhóm số liệu + So sánh gấp bội',
    ],
    items: [
      {
        label: '1. Introduction (1–2 câu mở bài)',
        detail: 'Viết lại đề bài bằng cách thay từ đồng nghĩa và đổi khung năm.',
        lines: [
          { tag: 'Đổi động từ', text: '"shows" → "illustrates / compares / provides data on"' },
          { tag: 'Đổi đại lượng', text: '"percentage of..." → "the proportion / share of..."' },
          { tag: 'Đổi thời gian', text: '"from X to Y" → "between X and Y / over a X-year period"' },
        ],
        exampleEn: 'The bar chart compares the proportions of electricity produced from coal, wind, and solar energy between 2015 and 2024.',
        exampleVi: 'Biểu đồ cột so sánh tỷ trọng điện sản xuất từ than, gió và mặt trời từ năm 2015 đến 2024.',
      },
      {
        label: '2. Overview (Bắt buộc 2 câu — Không ghi số liệu chi tiết!)',
        detail: 'Tóm tắt 2 điểm nổi bật nhất của toàn biểu đồ. Thiếu Overview bị khống chế <= 5.5 Task Achievement.',
        lines: [
          { tag: 'Câu 1 (Xu hướng)', text: 'Nhóm nào tăng mạnh, nhóm nào giảm suốt giai đoạn.' },
          { tag: 'Câu 2 (Nổi bật)', text: 'Đối tượng nào cao nhất hoặc vượt lên dẫn đầu vào cuối kỳ.' },
        ],
        exampleEn: 'Overall, fossil fuel usage declined steadily, whereas renewable sources expanded markedly, with wind becoming dominant by the end of the period.',
        exampleVi: 'Nhìn chung, việc sử dụng nhiên liệu hóa thạch giảm đều, trong khi năng lượng tái tạo mở rộng đáng kể với điện gió vươn lên chiếm ưu thế cuối kỳ.',
      },
      {
        label: '3. Từ vựng Tăng / Giảm / Vượt qua',
        detail: 'Tránh lặp lại mỗi từ "increase / decrease".',
        lines: [
          { tag: 'Tăng', text: 'climb steadily, surge, double, more than triple' },
          { tag: 'Giảm', text: 'drop sharply, halve (giảm một nửa), decline gradually' },
          { tag: 'Vượt qua', text: 'overtake, surpass (vượt lên trên đối tượng khác)' },
        ],
        exampleEn: 'Coal generation fell by half to 18%, while solar output more than tripled to reach 28%.',
        exampleVi: 'Sản lượng than giảm một nửa xuống 18%, trong khi điện mặt trời tăng hơn gấp ba lần lên mức 28%.',
      },
    ],
  },
  {
    id: 'cs-task1-map-process',
    title: 'Task 1: Công thức Map (Bản đồ) & Process (Quy trình)',
    subtitle: 'Trọng tâm Câu Bị Động (Passive Voice) & Từ chỉ Phương Hướng / Trình tự',
    formulas: [
      'Map quá khứ → nay: has / have been + V3',
      'Process lặp lại: is / are + V3',
      'Once [A] has been [V3], [B] is [V3]',
    ],
    items: [
      {
        label: '1. Động từ biến đổi Bản đồ (Map)',
        detail: 'Dùng đúng động từ chỉ thay đổi vật lý theo từng khu vực:',
        lines: [
          { tag: 'Phá bỏ', text: 'be demolished / cleared / knocked down' },
          { tag: 'Thay thế', text: 'be replaced by / give way to' },
          { tag: 'Xây mới', text: 'be constructed / erected / opened' },
          { tag: 'Mở rộng / Dời', text: 'be expanded / widened / relocated' },
        ],
        exampleEn: 'The derelict docks in the north were demolished to make way for a landscaped café promenade.',
        exampleVi: 'Các bến tàu bỏ hoang ở phía bắc đã bị phá dỡ để nhường chỗ cho lối dạo bộ quán cà phê cảnh quan.',
      },
      {
        label: '2. Cụm định vị phương hướng',
        detail: 'Xác định tọa độ chính xác so với điểm trung tâm:',
        lines: [
          { tag: 'La bàn', text: 'in the northern section / to the south-west of' },
          { tag: 'Vị trí gần', text: 'adjacent to (ngay sát cạnh) / opposite (đối diện)' },
          { tag: 'Dọc theo', text: 'running along the waterfront / beside the main road' },
        ],
      },
      {
        label: '3. Trình tự Quy trình (Process — Chia Hiện tại đơn Bị động)',
        detail: 'Nối các bước bằng từ nối tuần tự rõ ràng:',
        lines: [
          { tag: 'Bước đầu', text: 'In the initial stage / Initially' },
          { tag: 'Tiếp theo', text: 'Subsequently / Following this / Once [A] has been [V3], [B] is...' },
          { tag: 'Kết thúc', text: 'Finally / Ultimately' },
        ],
        exampleEn: 'Once the bottles have been washed, they are sorted by colour and crushed into fine cullet.',
        exampleVi: 'Sau khi các chai đã được rửa sạch, chúng được phân loại theo màu sắc và nghiền thành vụn thủy tinh mịn.',
      },
    ],
  },
  {
    id: 'cs-task2-essays',
    title: 'Task 2: Khung 4 Đoạn Cho 5 Dạng Bài Luận (Band 7.0+)',
    subtitle: 'Trả lời đủ mọi vế đề bài, mỗi đoạn thân bài 1 luận điểm chính + giải thích + ví dụ',
    formulas: [
      '1. Introduction (2 câu: Paraphrase + Thesis)',
      '2. Body 1 (Topic Sentence → Explain → Example)',
      '3. Body 2 (Topic Sentence → Explain → Example)',
      '4. Conclusion (Khẳng định lại, không thêm ý mới)',
    ],
    items: [
      {
        label: '1. Agree / Disagree (Opinion)',
        detail: 'Chốt rõ mức độ đồng ý ngay từ câu Thesis mở bài.',
        lines: [
          { tag: 'Intro', text: 'Nêu rõ bạn đồng ý hoàn toàn hay một phần.' },
          { tag: 'Body 1', text: 'Lý do thứ nhất (hoặc thừa nhận mặt kia rồi phản bác).' },
          { tag: 'Body 2', text: 'Lý do mạnh nhất bảo vệ quan điểm của bạn + ví dụ cụ thể.' },
        ],
      },
      {
        label: '2. Discuss Both Views & Give Your Opinion',
        detail: 'Phân tích công bằng 2 chiều trước khi chốt lập trường.',
        lines: [
          { tag: 'Body 1', text: 'Phân tích quan điểm bạn KHÔNG nghiêng về một cách khách quan.' },
          { tag: 'Body 2', text: 'Phân tích quan điểm bạn ỦNG HỘ ("Nevertheless, I contend that...").' },
          { tag: 'Conclusion', text: 'Khẳng định lại quan điểm nghiêng về bên nào.' },
        ],
      },
      {
        label: '3. Causes & Effects / Problems & Solutions',
        detail: 'Giữ cân xứng giữa hai đoạn thân bài.',
        lines: [
          { tag: 'Body 1', text: '2 nguyên nhân (hoặc vấn đề) chính + giải thích ngắn.' },
          { tag: 'Body 2', text: '2 hệ quả (hoặc giải pháp tương ứng trực tiếp với từng vấn đề).' },
        ],
      },
    ],
  },
  {
    id: 'cs-grammar-band7',
    title: '10 Mẫu Câu Phức & Từ Nối Ăn Điểm Band 7.0+',
    subtitle: 'Áp dụng tự nhiên 2–3 cấu trúc trong bài Writing hoặc Speaking Part 3 (tránh lạm dụng máy móc)',
    formulas: [
      'While + S + V, S + V',
      'Mệnh đề, which + V số ít',
      'Having + V3, S + V',
      'Stem from + N (Bắt nguồn từ)',
    ],
    items: [
      {
        label: '1. Mệnh đề nhượng bộ (While / Although)',
        detail: 'Đối chiếu 2 xu hướng hoặc 2 quan điểm trong 1 câu phức.',
        exampleEn: 'While AI tutors improve grading speed, they lack emotional empathy.',
        exampleVi: 'Trong khi gia sư AI cải thiện tốc độ chấm điểm, chúng thiếu sự thấu cảm cảm xúc.',
      },
      {
        label: '2. Mệnh đề quan hệ bổ sung (, which + V)',
        detail: 'Giải thích hệ quả của cả sự việc đứng trước dấu phẩy.',
        exampleEn: 'Work emails follow staff home, which erodes family relaxation time.',
        exampleVi: 'Email công việc theo nhân viên về tận nhà, điều này bào mòn thời gian thư giãn gia đình.',
      },
      {
        label: '3. Rút gọn phân từ (Having + V3 / V-ing)',
        detail: 'Diễn đạt chuỗi hành động súc tích ở Task 1 Process & Task 2.',
        exampleEn: 'Having passed its second summer, a micro-forest requires minimal watering.',
        exampleVi: 'Sau khi trải qua mùa hè thứ hai, khu rừng thu nhỏ đòi hỏi rất ít việc tưới nước.',
      },
      {
        label: '4. Cụm nguyên nhân học thuật (Stem from / Fuel)',
        detail: 'Thay thế "because" để đa dạng hóa từ vựng Band 7+.',
        exampleEn: 'This shift stems primarily from escalating living costs.',
        exampleVi: 'Sự chuyển dịch này chủ yếu bắt nguồn từ chi phí sinh hoạt leo thang.',
      },
    ],
  },
];
