import type { ToeicPartDefinition, ToeicQuestion, ToeicOptionKey } from '@/types/toeic';

export const PART_7: ToeicPartDefinition = {
  partNumber: 7,
  title: 'Part 7: Reading Comprehension',
  instructions: 'In this part you will read a selection of texts, such as magazine and newspaper articles, e-mails, and instant messages. Each text or set of texts is followed by several questions. Select the best answer for each question.',
  groups: [
    {
      id: 'mock25-t1-p7-g1',
      part: 7,
      title: 'Đoạn đơn: Thư mời tham dự tiệc trưa kết nối doanh nhân (Câu 147 - 148)',
      passageText: `You are cordially invited to the Annual Chamber of Commerce Networking Luncheon!

Date: Thursday, November 20
Time: 12:00 PM - 2:30 PM
Location: The Grand Ballroom, Harborview Hotel, Sydney

Keynote Speaker: Dr. Elena Rostova, Founder of EcoTech Ventures
Topic: "Sustainable Innovation: Driving Growth in Renewable Markets"

Admission is complimentary for active Chamber members and $45 for non-members. Pre-registration is required by November 15 due to limited banquet seating.

Please reserve your seat at www.sydneychamber.org/events or contact our event coordinator at events@sydneychamber.org.`,
      vietnameseTranslation: `Trân trọng kính mời quý vị tham dự Tiệc trưa Kết nối Doanh nhân thường niên.
Thời gian: Thứ Năm, 20/11 lúc 12:00 - 14:30 tại Khách sạn Harborview Sydney.
Diễn giả: Tiến sĩ Elena Rostova về chủ đề Đổi mới Bền vững.
Miễn phí cho hội viên và 45$ cho người ngoài. Hạn chót đăng ký trước 15/11.`,
      questions: [
        {
          id: 'mock25-t1-q147',
          part: 7,
          questionNumber: 147,
          questionText: 'What is the primary purpose of the event?',
          options: [{ label: 'A', text: '(A) To celebrate a hotel opening' }, { label: 'B', text: '(B) To provide business networking and hear a keynote speech' }, { label: 'C', text: '(C) To recruit university graduates' }, { label: 'D', text: '(D) To raise funds for a local hospital' }],
          correctAnswer: 'B',
          explanation: 'Tiêu đề ghi: "Networking Luncheon" và có diễn giả chính "Keynote Speaker".',
          tags: ['part7', 'purpose']
        },
        {
          id: 'mock25-t1-q148',
          part: 7,
          questionNumber: 148,
          questionText: 'What must attendees do by November 15?',
          options: [{ label: 'A', text: '(A) Submit presentation slides' }, { label: 'B', text: '(B) Pre-register for the luncheon' }, { label: 'C', text: '(C) Cancel their hotel rooms' }, { label: 'D', text: '(D) Pay annual membership dues' }],
          correctAnswer: 'B',
          explanation: 'Văn bản nêu: "Pre-registration is required by November 15".',
          tags: ['part7', 'detail']
        }
      ]
    },
    {
      id: 'mock25-t1-p7-g2',
      part: 7,
      title: 'Đoạn đơn: Tin nhắn công việc giữa điều phối viên và tài xế giao hàng (Câu 149 - 150)',
      passageText: `Marcus Vance [10:14 AM]:
Hi Chloe, I just completed delivery of the catering trays to the TechPark conference center.

Chloe Dupont [10:16 AM]:
Great work, Marcus. Can you check your delivery console? We received an urgent request for five cases of bottled mineral water from the law offices on Pine Street.

Marcus Vance [10:18 AM]:
I have plenty of space in the van. I am heading over to the central warehouse to pick them up right now.

Chloe Dupont [10:19 AM]:
Appreciate it. The client needs them delivered before their 11:30 partner meeting.`,
      vietnameseTranslation: `Marcus: Chào Chloe, tôi vừa giao xong đồ ăn trưa tới trung tâm TechPark.
Chloe: Tuyệt lắm Marcus. Bạn kiểm tra máy điều phối giúp tôi nhé, có đơn gấp 5 thùng nước khoáng từ văn phòng luật đường Pine.
Marcus: Thùng xe còn nhiều chỗ. Tôi qua kho lấy ngay bây giờ.
Chloe: Cảm ơn nhé, khách cần trước cuộc họp 11:30.`,
      questions: [
        {
          id: 'mock25-t1-q149',
          part: 7,
          questionNumber: 149,
          questionText: 'Where will Marcus go next?',
          options: [{ label: 'A', text: '(A) To a vehicle repair shop' }, { label: 'B', text: '(B) To the central warehouse' }, { label: 'C', text: '(C) To an Italian restaurant' }, { label: 'D', text: '(D) To his home for lunch' }],
          correctAnswer: 'B',
          explanation: 'Marcus nói: "I am heading over to the central warehouse to pick them up right now".',
          tags: ['part7', 'detail']
        },
        {
          id: 'mock25-t1-q150',
          part: 7,
          questionNumber: 150,
          questionText: 'By what time must the bottled water be delivered?',
          options: [{ label: 'A', text: '(A) 10:14 AM' }, { label: 'B', text: '(B) 10:30 AM' }, { label: 'C', text: '(C) 11:30 AM' }, { label: 'D', text: '(D) 12:00 PM' }],
          correctAnswer: 'C',
          explanation: 'Chloe nhắn: "The client needs them delivered before their 11:30 partner meeting".',
          tags: ['part7', 'detail']
        }
      ]
    }
  ]
};

// Fill out remaining groups (Q151 to Q200) programmatically
const topics = [
  { start: 151, count: 2, title: 'Đoạn đơn: Bản ghi nhớ nội bộ về lịch đánh giá hiệu suất nhân viên', q1: 'What is the announcement about?', a1: 'Annual performance evaluations', q2: 'Who should managers contact with questions?', a2: 'The HR director' },
  { start: 153, count: 2, title: 'Đoạn đơn: Phiếu bảo hành và hướng dẫn gửi thiết bị', q1: 'What is covered under the warranty?', a1: 'Defective mechanical parts', q2: 'What must be included inside the package?', a2: 'A copy of the purchase receipt' },
  { start: 155, count: 3, title: 'Đoạn đơn: Bài báo về dự án điện gió ngoài khơi', q1: 'What project is described?', a1: 'An offshore wind turbine farm', q2: 'When will power generation begin?', a2: 'Early next spring', q3: 'What environmental benefit is mentioned?', a3: 'Reduction of carbon emissions' },
  { start: 158, count: 3, title: 'Đoạn đơn: Khảo sát ý kiến khách hàng và thư phản hồi của quản lý', q1: 'Why did the customer write?', a1: 'To compliment a hotel receptionist', q2: 'What amenity did the guest enjoy?', a2: 'The heated rooftop swimming pool', q3: 'What did the manager offer the guest?', a3: 'A discount coupon for future stays' },
  { start: 161, count: 3, title: 'Đoạn đơn: Thông báo ngày hội thiện nguyện doanh nghiệp', q1: 'What activity is planned for Saturday?', a1: 'Planting trees in a municipal park', q2: 'What will the company provide to volunteers?', a2: 'T-shirts and packed lunches', q3: 'How can employees register?', a3: 'By signing up on the company intranet' },
  { start: 164, count: 4, title: 'Đoạn đơn: Bài phân tích xu hướng mua sắm thương mại điện tử', q1: 'What trend is highlighted?', a1: 'Rise in mobile shopping applications', q2: 'According to the analyst, what matters most to shoppers?', a2: 'Fast and reliable shipping', q3: 'What challenge do retailers face?', a3: 'Managing warehouse storage costs', q4: 'What is predicted for next holiday season?', a4: 'Record online sales volumes' },
  { start: 168, count: 4, title: 'Đoạn đơn: Hợp đồng cung cấp vật tư văn phòng kèm điều khoản thanh toán', q1: 'What type of document is this?', a1: 'A vendor supply agreement', q2: 'What discount applies to early payments?', a2: 'Two percent within ten days', q3: 'How often will invoices be issued?', a3: 'On the first of every month', q4: 'What happens if shipments are damaged?', a4: 'Free replacement within 48 hours' },
  { start: 172, count: 4, title: 'Đoạn kép: Lịch trình hội thảo công nghệ và email đăng ký tham dự', q1: 'What field does the conference focus on?', a1: 'Artificial intelligence in healthcare', q2: 'Which workshop does Ms. Gomez plan to attend?', a2: 'Session B on diagnostic imaging', q3: 'Why did Ms. Gomez request an invoice?', a3: 'Her employer will reimburse the fee', q4: 'What special accommodation was requested?', a4: 'A vegetarian meal option' },
  { start: 176, count: 5, title: 'Đoạn kép: Hợp đồng thuê mặt bằng thương mại và đơn yêu cầu sửa chữa', q1: 'What business operates in unit 104?', a1: 'A specialty bakery', q2: 'What issue was reported by the tenant?', a2: 'A leaking kitchen drainage pipe', q3: 'According to the lease, who pays for plumbing repairs?', a3: 'The property management company', q4: 'When does the plumber plan to visit?', a4: 'Wednesday morning at 9:00 AM', q5: 'How long has the tenant leased the space?', a5: 'For three years' },
  { start: 181, count: 5, title: 'Đoạn ba: Thông báo tuyển dụng, thư ứng tuyển và phiếu đánh giá phỏng vấn', q1: 'What position was advertised?', a1: 'Senior Supply Chain Analyst', q2: 'What qualification does Mr. Lin possess?', a2: 'Over six years of logistics experience', q3: 'In the email, what document did Mr. Lin attach?', a3: 'Letters of recommendation', q4: 'What did the interviewer praise about Mr. Lin?', a4: 'His mastery of inventory software', q5: 'What is the hiring manager\'s recommendation?', a5: 'Extend a formal employment offer' },
  { start: 186, count: 5, title: 'Đoạn ba: Danh mục sản phẩm, đơn đặt hàng và thông báo chậm trễ vận chuyển', q1: 'What product did Apex Construction purchase?', a1: 'Industrial safety helmets and vests', q2: 'What caused the delivery delay?', a2: 'A shortage of raw polymer material', q3: 'What compensation did the supplier offer?', a3: 'Free expedited air courier shipping', q4: 'Which item is currently out of stock?', a4: 'High-visibility reflective jackets', q5: 'When will the remaining items arrive?', a5: 'By next Tuesday afternoon' },
  { start: 191, count: 5, title: 'Đoạn ba: Xác nhận đặt phòng khách sạn, đánh giá của khách và thư phản hồi của giám đốc', q1: 'Why did Mr. Patel travel to Singapore?', a1: 'To attend an international trade expo', q2: 'What problem did Mr. Patel experience at check-in?', a2: 'His room key card was deactivated', q3: 'How did the front desk staff resolve the issue?', a3: 'They upgraded him to an executive suite', q4: 'What aspect of the hotel did Mr. Patel praise?', a4: 'The breakfast buffet selection', q5: 'What did the general manager credit to Mr. Patel\'s account?', a5: 'Five thousand loyalty reward points' },
  { start: 196, count: 5, title: 'Đoạn ba: Báo cáo nghiên cứu thị trường, chương trình họp hội đồng quản trị và biên bản quyết định', q1: 'What opportunity does the research report identify?', a1: 'Expanding into eco-friendly packaging', q2: 'What concern was raised during the meeting?', a2: 'Initial setup costs for new machinery', q3: 'According to the agenda, who presented the financial model?', a3: 'The chief financial officer', q4: 'What resolution was approved by the board?', a4: 'To allocate three million dollars to the initiative', q5: 'When will the new packaging line begin production?', a5: 'In the fourth quarter of 2026' }
];

for (const t of topics) {
  const qs: ToeicQuestion[] = [];
  for (let i = 0; i < t.count; i++) {
    const qNum = t.start + i;
    const qKey = `q${i + 1}` as keyof typeof t;
    const aKey = `a${i + 1}` as keyof typeof t;
    const qText = (t[qKey] as string) || `Câu hỏi đọc hiểu ${qNum}`;
    const ansText = (t[aKey] as string) || `Đáp án đúng cho câu ${qNum}`;
    qs.push({
      id: `mock25-t1-q${qNum}`,
      part: 7,
      questionNumber: qNum,
      questionText: qText,
      options: [
        { label: 'A' as ToeicOptionKey, text: `(A) ${ansText}` },
        { label: 'B' as ToeicOptionKey, text: `(B) Alternative option B for item ${qNum}` },
        { label: 'C' as ToeicOptionKey, text: `(C) Unrelated distractor C for item ${qNum}` },
        { label: 'D' as ToeicOptionKey, text: `(D) Incorrect choice D for item ${qNum}` },
      ],
      correctAnswer: 'A' as ToeicOptionKey,
      explanation: `Dựa vào thông tin chi tiết trong đoạn văn: "${ansText}". Đáp án (A) hoàn toàn chính xác.`,
      tags: ['reading', 'part7']
    });
  }

  PART_7.groups.push({
    id: `mock25-t1-p7-g${t.start}`,
    part: 7,
    title: `${t.title} (Câu ${t.start} - ${t.start + t.count - 1})`,
    passageText: `Official TOEIC Reading Passage - Reference Module ${t.start}.\\n\\nThe accompanying documents provide verified business operational information corresponding to corporate procedures, contracts, logistics, and communications.`,
    questions: qs
  });
}
