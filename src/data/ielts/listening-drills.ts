import type { IeltsListeningPart } from '@/types/ielts';

export const IELTS_LISTENING_DRILLS: IeltsListeningPart[] = [
  {
    partNumber: 1,
    title: 'Part 1: Community Sports Centre Membership',
    context: 'Hội thoại đời sống giữa lễ tân và học viên đăng ký thẻ tập (có bẫy Distractor).',
    accent: 'UK',
    youtubeVideoId: '77eD3Fe2els',
    youtubeStartSeconds: 0,
    transcript: [
      { id: 'l1-1', speaker: 'Receptionist', text: 'Good morning, Riverside Sports Centre. How can I help you today?', translationVi: 'Chào buổi sáng, Trung tâm Thể thao Riverside. Tôi có thể giúp gì cho bạn?', startSeconds: 0, endSeconds: 4 },
      { id: 'l1-2', speaker: 'Liam', text: 'Hi! I’d like to sign up for the evening swimming pass. My surname is Callahan, spelt C-A-L-L-A-H-A-N.', translationVi: 'Chào chị! Tôi muốn đăng ký thẻ bơi buổi tối. Họ của tôi là Callahan.', startSeconds: 4, endSeconds: 11, isAnswerCue: true },
      { id: 'l1-3', speaker: 'Receptionist', text: 'Got it. And when would you like the membership to start? On the twelfth of May?', translationVi: 'Tôi ghi nhận rồi. Bạn muốn thẻ bắt đầu ngày 12 tháng 5 nhé?', startSeconds: 11, endSeconds: 16 },
      { id: 'l1-4', speaker: 'Liam', text: 'Actually, I’m away until Sunday, so let’s start on the fifteenth of May instead. Also, the off-peak plan is forty-five pounds, right?', translationVi: 'Thực ra tôi đi vắng tới Chủ nhật, nên bắt đầu ngày 15 tháng 5 nhé. Gói ngoài giờ cao điểm 45 bảng phải không?', startSeconds: 16, endSeconds: 24, isAnswerCue: true },
      { id: 'l1-5', speaker: 'Receptionist', text: 'That was last month’s rate. Since April it’s fifty-two pounds a month, including locker access.', translationVi: 'Đó là giá tháng trước. Từ tháng 4 là 52 bảng mỗi tháng, đã gồm tủ đồ.', startSeconds: 24, endSeconds: 31, isAnswerCue: true },
    ],
    groups: [
      {
        id: 'l-drill-1-form',
        title: 'Questions 1–3: Form Completion',
        instruction: 'Write ONE WORD AND/OR A NUMBER for each answer.',
        questionType: 'gap_fill',
        questions: [
          { id: 'l1-q1', questionNumber: 1, type: 'gap_fill', prompt: 'Applicant surname: ___', correctAnswers: ['Callahan'], maxWords: 1, allowNumber: false, audioSeekSeconds: 4, explanationVi: 'Liam đánh vần rõ ràng C-A-L-L-A-H-A-N.', translationVi: 'Họ của người đăng ký: Callahan.' },
          { id: 'l1-q2', questionNumber: 2, type: 'gap_fill', prompt: 'Membership start date: ___ May', correctAnswers: ['15', '15th', 'fifteenth'], maxWords: 1, allowNumber: true, audioSeekSeconds: 16, explanationVi: 'Bẫy Distractor: Lễ tân hỏi 12 May nhưng Liam sửa lại thành 15th May.', translationVi: 'Ngày bắt đầu thẻ thành viên: ngày 15 tháng 5.' },
          { id: 'l1-q3', questionNumber: 3, type: 'gap_fill', prompt: 'Current monthly fee: £___', correctAnswers: ['52', 'fifty-two'], maxWords: 1, allowNumber: true, audioSeekSeconds: 24, explanationVi: 'Bẫy Distractor: 45 bảng là giá cũ, giá hiện tại là 52 bảng.', translationVi: 'Mức phí hàng tháng hiện tại: 52 bảng Anh.' },
        ],
      },
    ],
  },
  {
    partNumber: 2,
    title: 'Part 2: Botanical Garden Map Labelling',
    context: 'Hướng dẫn viên giới thiệu sơ đồ Vườn Thực Vật (Map Labelling).',
    accent: 'AU',
    youtubeVideoId: 'mZ7uOtNgmX8',
    youtubeStartSeconds: 420,
    transcript: [
      { id: 'l2-1', speaker: 'Guide', text: 'Welcome to the Greenfield Botanical Garden. You are standing at the Main Gate at the bottom of the map.', translationVi: 'Chào mừng tới Vườn Thực Vật Greenfield. Bạn đang đứng ở Cổng Chính phía dưới bản đồ.', startSeconds: 0, endSeconds: 6 },
      { id: 'l2-2', speaker: 'Guide', text: 'Directly to your left, in the southwest corner marked A, is the Visitor Information Desk where you can pick up trail leaflets.', translationVi: 'Ngay bên trái bạn, ở góc Tây Nam ký hiệu A là Quầy Thông Tin.', startSeconds: 6, endSeconds: 14, isAnswerCue: true },
      { id: 'l2-3', speaker: 'Guide', text: 'If you walk straight north past the fountain, the Tropical Glasshouse sits on the top right corner at position C.', translationVi: 'Đi thẳng lên phía Bắc qua đài phun nước, Nhà Kính Nhiệt Đới ở góc trên bên phải tại vị trí C.', startSeconds: 14, endSeconds: 22, isAnswerCue: true },
    ],
    groups: [
      {
        id: 'l-drill-2-map',
        title: 'Questions 4–5: Map Labelling',
        instruction: 'Look at the simplified map below and write the correct letter A, B, C, or D.',
        questionType: 'map_diagram',
        visualSvg: `<svg viewBox="0 0 360 180" width="100%" height="180" role="img" aria-label="Botanical Garden Map">
          <rect x="8" y="8" width="344" height="164" rx="12" fill="none" stroke="currentColor" stroke-width="2" />
          <rect x="24" y="22" width="90" height="44" rx="8" fill="none" stroke="currentColor" stroke-dasharray="4 3" />
          <text x="69" y="49" text-anchor="middle" fill="currentColor" font-size="14" font-weight="700">B</text>
          <rect x="246" y="22" width="90" height="44" rx="8" fill="none" stroke="currentColor" stroke-dasharray="4 3" />
          <text x="291" y="49" text-anchor="middle" fill="currentColor" font-size="14" font-weight="700">C</text>
          <circle cx="180" cy="90" r="18" fill="none" stroke="currentColor" />
          <text x="180" y="94" text-anchor="middle" fill="currentColor" font-size="11">Fountain</text>
          <rect x="24" y="114" width="90" height="44" rx="8" fill="none" stroke="currentColor" stroke-dasharray="4 3" />
          <text x="69" y="141" text-anchor="middle" fill="currentColor" font-size="14" font-weight="700">A</text>
          <rect x="246" y="114" width="90" height="44" rx="8" fill="none" stroke="currentColor" stroke-dasharray="4 3" />
          <text x="291" y="141" text-anchor="middle" fill="currentColor" font-size="14" font-weight="700">D</text>
          <text x="180" y="164" text-anchor="middle" fill="currentColor" font-size="12" font-weight="700">▲ Main Gate (South)</text>
        </svg>`,
        questions: [
          { id: 'l2-q4', questionNumber: 4, type: 'map_diagram', prompt: 'Visitor Information Desk:', correctAnswers: ['A'], maxWords: 1, audioSeekSeconds: 6, explanationVi: 'Góc Tây Nam (trái dưới) ngay cạnh Main Gate là vị trí A.', translationVi: 'Quầy Thông tin Khách tham quan: A (Ngay bên trái bạn, ở góc Tây Nam ký hiệu A).' },
          { id: 'l2-q5', questionNumber: 5, type: 'map_diagram', prompt: 'Tropical Glasshouse:', correctAnswers: ['C'], maxWords: 1, audioSeekSeconds: 14, explanationVi: 'Đi lên phía Bắc qua đài phun nước, góc trên bên phải là C.', translationVi: 'Nhà Kính Nhiệt Đới: C (Đi thẳng lên phía Bắc qua đài phun nước, ở góc trên bên phải).' },
        ],
      },
    ],
  },
  {
    partNumber: 3,
    title: 'Part 3: Food Waste & Campus Bakery Project',
    context: 'Thảo luận học thuật 2 sinh viên về dự án giảm lãng phí thực phẩm (Cambridge 19 Topic).',
    accent: 'Mixed',
    youtubeVideoId: 'xXL1q3RSKzM',
    youtubeStartSeconds: 840,
    transcript: [
      { id: 'l3-1', speaker: 'Tutor', text: 'Have you decided how to structure the survey on surplus bakery bread?', translationVi: 'Hai em đã chốt cách thiết kế khảo sát về bánh mì dư chưa?', startSeconds: 0, endSeconds: 5 },
      { id: 'l3-2', speaker: 'Student', text: 'Initially we wanted to interview fifty supermarket managers, yet after checking response rates we switched to polling two hundred university students online.', translationVi: 'Ban đầu tụi em định phỏng vấn 50 quản lý siêu thị, nhưng sau khi xem tỷ lệ phản hồi tụi em đổi sang khảo sát online 200 sinh viên.', startSeconds: 5, endSeconds: 14, isAnswerCue: true },
      { id: 'l3-3', speaker: 'Tutor', text: 'Smart adjustment. And what surprised you most about the pilot data?', translationVi: 'Điều chỉnh hợp lý đấy. Điều gì làm em bất ngờ nhất ở dữ liệu thử nghiệm?', startSeconds: 14, endSeconds: 19 },
      { id: 'l3-4', speaker: 'Student', text: 'Over sixty percent were willing to buy leftover loaves if discounted by half after seven p.m., even though they rarely check best-before labels.', translationVi: 'Hơn 60% sẵn sàng mua bánh mì cuối ngày nếu giảm nửa giá sau 7 giờ tối.', startSeconds: 19, endSeconds: 28, isAnswerCue: true },
    ],
    groups: [
      {
        id: 'l-drill-3-mcq',
        title: 'Questions 6–7: Multiple Choice (Part 3 Agreement)',
        instruction: 'Choose the correct letter, A, B, or C.',
        questionType: 'mcq_single',
        questions: [
          {
            id: 'l3-q6', questionNumber: 6, type: 'mcq_single',
            prompt: 'Why did the students change their survey sample?',
            options: [
              { key: 'A', text: 'Supermarket managers declined interviews quickly' },
              { key: 'B', text: 'Expected response rates from managers were low' },
              { key: 'C', text: 'The tutor prohibited off-campus questionnaires' },
            ],
            correctAnswers: ['B'], audioSeekSeconds: 5,
            explanationVi: 'Sinh viên chuyển sang khảo sát sinh viên vì kiểm tra thấy tỷ lệ phản hồi thấp ("checking response rates").',
            translationVi: 'Vì sao sinh viên thay đổi mẫu khảo sát? → Tỷ lệ phản hồi dự kiến từ các quản lý siêu thị thấp (nên chuyển sang khảo sát 200 sinh viên đại học trực tuyến).',
          },
          {
            id: 'l3-q7', questionNumber: 7, type: 'mcq_single',
            prompt: 'What motivated most students to buy leftover bread in the pilot?',
            options: [
              { key: 'A', text: 'Clearer best-before packaging dates' },
              { key: 'B', text: 'Evening 50% price reductions' },
              { key: 'C', text: 'Environmental posters near tills' },
            ],
            correctAnswers: ['B'], audioSeekSeconds: 19,
            explanationVi: 'Hơn 60% mua vì được giảm một nửa giá ("discounted by half after seven p.m.").',
            translationVi: 'Điều gì thúc đẩy phần lớn sinh viên mua bánh mì còn lại trong thử nghiệm? → Chương trình giảm 50% giá vào buổi tối sau 7 giờ.',
          },
        ],
      },
    ],
  },
  {
    partNumber: 4,
    title: 'Part 4: Céide Fields Neolithic Lecture',
    context: 'Bài giảng khảo cổ học đại học (Cambridge 19 Part 4 Topic).',
    accent: 'UK',
    youtubeVideoId: 'bifPR4fgwQE',
    youtubeStartSeconds: 1260,
    transcript: [
      { id: 'l4-1', speaker: 'Lecturer', text: 'Located on the dramatic cliffs of County Mayo in Ireland, the Céide Fields preserve the oldest known stone-walled field systems in the world.', translationVi: 'Nằm trên vách đá hạt Mayo ở Ireland, Céide Fields lưu giữ hệ thống ruộng tường đá lâu đời nhất thế giới.', startSeconds: 0, endSeconds: 9, isAnswerCue: true },
      { id: 'l4-2', speaker: 'Lecturer', text: 'Around five thousand years ago, Neolithic farmers cleared dense pine forests to graze cattle inside rectangular enclosures.', translationVi: 'Khoảng 5.000 năm trước, nông dân thời đồ đá mới phát quang rừng thông để chăn nuôi gia súc.', startSeconds: 9, endSeconds: 17, isAnswerCue: true },
      { id: 'l4-3', speaker: 'Lecturer', text: 'Eventually, wetter climate conditions encouraged thick blanket peat to grow over the stone walls, sealing pollen and pottery beneath a protective natural layer.', translationVi: 'Sau đó khí hậu ẩm ướt khiến lớp than bùn dày phủ kín các bức tường đá.', startSeconds: 17, endSeconds: 27, isAnswerCue: true },
    ],
    groups: [
      {
        id: 'l-drill-4-notes',
        title: 'Questions 8–10: Lecture Notes Completion',
        instruction: 'Write ONE WORD ONLY for each answer.',
        questionType: 'gap_fill',
        questions: [
          { id: 'l4-q8', questionNumber: 8, type: 'gap_fill', prompt: 'Early farmers cleared ___ forests before building fields.', correctAnswers: ['pine'], maxWords: 1, allowNumber: false, audioSeekSeconds: 9, explanationVi: 'Giảng viên nói "cleared dense pine forests".', translationVi: 'Những người nông dân sơ khai đã phát quang rừng thông trước khi dựng cánh đồng.' },
          { id: 'l4-q9', questionNumber: 9, type: 'gap_fill', prompt: 'Rectangular enclosures were primarily used to graze ___.', correctAnswers: ['cattle'], maxWords: 1, allowNumber: false, audioSeekSeconds: 9, explanationVi: 'Dùng để chăn thả gia súc ("graze cattle").', translationVi: 'Các khu đất rào hình chữ nhật chủ yếu được dùng để chăn thả gia súc.' },
          { id: 'l4-q10', questionNumber: 10, type: 'gap_fill', prompt: 'Walls were later buried under a thick layer of blanket ___.', correctAnswers: ['peat'], maxWords: 1, allowNumber: false, audioSeekSeconds: 17, explanationVi: 'Lớp than bùn tự nhiên: peat.', translationVi: 'Các bức tường sau đó bị chôn vùi dưới một lớp than bùn phủ dày.' },
        ],
      },
    ],
  },
  {
    partNumber: 1,
    title: 'Part 1 (Actual Booking): Travel & Facility Enquiry',
    context: 'Luyện nghe đặt lịch tham quan & xác nhận ngày đóng cửa (tổng hợp đề mẫu CD-IELTS).',
    accent: 'UK',
    transcript: [
      { id: 'l5-1', speaker: 'Agent', text: 'Mountain Peak Tours speaking. Where were you hoping to travel this autumn — the coast, the mountains, or the lakes?', translationVi: 'Văn phòng Mountain Peak xin nghe. Bạn muốn đi biển, đi núi hay đi hồ mùa thu này?', startSeconds: 0, endSeconds: 6 },
      { id: 'l5-2', speaker: 'Caller', text: 'I’d love to book a three-day trip to the mountains. My surname is Whitfield, W-H-I-T-F-I-E-L-D, and my reference is 4021.', translationVi: 'Tôi muốn đặt tour đi núi 3 ngày. Họ tôi là Whitfield, mã số 4021.', startSeconds: 6, endSeconds: 15, isAnswerCue: true },
      { id: 'l5-3', speaker: 'Agent', text: 'Thank you, Mr Whitfield. Just remember our booking office is closed on Monday for staff training.', translationVi: 'Cảm ơn anh Whitfield. Lưu ý văn phòng đóng cửa vào Thứ Hai để đào tạo nhân viên.', startSeconds: 15, endSeconds: 22, isAnswerCue: true },
    ],
    groups: [
      {
        id: 'l-drill-5-mix',
        title: 'Questions 11–14: Mixed Listening Types',
        instruction: 'Answer questions 11–14 accurately.',
        questionType: 'gap_fill',
        questions: [
          {
            id: 'l5-q11', questionNumber: 11, type: 'mcq_single',
            prompt: 'Where does the caller want to travel?',
            options: [{ key: 'A', text: 'the coast' }, { key: 'B', text: 'the mountains' }, { key: 'C', text: 'the lakes' }],
            correctAnswers: ['B'], audioSeekSeconds: 6, explanationVi: 'Người gọi chọn the mountains → B.', translationVi: 'Người gọi muốn đi du lịch ở đâu? → Vùng núi (Tôi rất muốn đặt chuyến đi núi 3 ngày).',
          },
          { id: 'l5-q12', questionNumber: 12, type: 'gap_fill', prompt: 'Caller surname: ___', correctAnswers: ['Whitfield'], maxWords: 1, allowNumber: false, audioSeekSeconds: 6, explanationVi: 'Đánh vần W-H-I-T-F-I-E-L-D.', translationVi: 'Họ của người gọi: Whitfield.' },
          { id: 'l5-q13', questionNumber: 13, type: 'gap_fill', prompt: 'Reference number: ___', correctAnswers: ['4021'], maxWords: 1, allowNumber: true, audioSeekSeconds: 6, explanationVi: 'Mã số tham chiếu: 4021.', translationVi: 'Mã số tham chiếu: 4021.' },
          { id: 'l5-q14', questionNumber: 14, type: 'gap_fill', prompt: 'Day the booking office is closed: ___', correctAnswers: ['Monday'], maxWords: 1, allowNumber: false, audioSeekSeconds: 15, explanationVi: 'Đóng cửa vào Thứ Hai (Monday).', translationVi: 'Ngày văn phòng đặt tour đóng cửa: Thứ Hai (để đào tạo nhân viên).' },
        ],
      },
    ],
  },
];
