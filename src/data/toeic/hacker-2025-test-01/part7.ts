import type { ToeicPartDefinition, ToeicOptionKey, ToeicQuestion } from '@/types/toeic';

export const PART_7: ToeicPartDefinition = {
  partNumber: 7,
  title: 'Part 7: Reading Comprehension',
  instructions: 'In this part you will read a selection of texts, such as magazine and newspaper articles, letters, and advertisements. Choose the best answer to each question.',
  groups: []
};

const readingSets = [
  { start: 147, count: 2, title: 'Đoạn đơn: Email xác nhận đặt vé hội nghị trực tuyến', q1: 'What is the purpose of the email?', a1: 'To confirm an event registration', q2: 'When will the conference stream begin?', a2: 'At 9:00 AM on Thursday' },
  { start: 149, count: 2, title: 'Đoạn đơn: Tin nhắn thông báo lịch bảo trì máy chủ văn phòng', q1: 'What service is being interrupted?', a1: 'Internal server connections', q2: 'What should employees do before 6:00 PM?', a2: 'Save all active spreadsheets' },
  { start: 151, count: 2, title: 'Đoạn đơn: Thư mời tham gia buổi tiệc tri ân nhân viên xuất sắc', q1: 'Why is the reception being held?', a1: 'To recognize high-performing staff', q2: 'Where will the dinner take place?', a2: 'In the Grand Ballroom' },
  { start: 153, count: 2, title: 'Đoạn đơn: Thông báo tuyển dụng vị trí kế toán tài chính cấp cao', q1: 'What job position is mentioned?', a1: 'Senior Financial Accountant', q2: 'What is a stated requirement?', a2: 'At least five years of audit experience' },
  { start: 155, count: 3, title: 'Đoạn đơn: Bài báo về sự phát triển của công nghệ năng lượng tái tạo', q1: 'What industry does the article report on?', a1: 'Solar and wind renewable energy', q2: 'What milestone did the company reach?', a2: 'A twenty percent revenue expansion', q3: 'What is planned for next year?', a3: 'Constructing a research facility in Munich' },
  { start: 158, count: 3, title: 'Đoạn đơn: Đơn yêu cầu cung ứng văn phòng phẩm của phòng nhân sự', q1: 'Who submitted the purchase order?', a1: 'The Human Resources coordinator', q2: 'Which item was ordered in largest quantity?', a2: 'Recycled printer paper reams', q3: 'When is expedited delivery expected?', a3: 'Within forty-eight hours' },
  { start: 161, count: 4, title: 'Đoạn đơn: Hướng dẫn sử dụng phần mềm chấm công di động mới', q1: 'What does the new application do?', a1: 'Logs employee working hours via mobile', q2: 'How can users reset their password?', a2: 'By tapping the link sent via text message', q3: 'What should workers do if GPS fails?', a3: 'Contact the shift supervisor directly', q4: 'When does the mandatory rollout start?', a4: 'On the first of next month' },
  { start: 165, count: 4, title: 'Đoạn đơn: Bản khảo sát ý kiến khách hàng về dịch vụ khách sạn', q1: 'What aspect received the highest rating?', a1: 'Friendly customer service at front desk', q2: 'What did the guest suggest improving?', a2: 'Expanding the breakfast menu options', q3: 'How did the hotel compensate the guest?', a3: 'By issuing twenty loyalty bonus points', q4: 'Who will review the guest feedback?', a4: 'The general hospitality director' },
  { start: 169, count: 3, title: 'Đoạn đơn: Thông cáo báo chí về việc sáp nhập hai tập đoàn bán lẻ', q1: 'What corporate action was finalized?', a1: 'A merger between two retail chains', q2: 'Who was appointed chief executive officer?', a2: 'Dr. Elizabeth Warren', q3: 'What benefit will consumers experience?', a3: 'More competitive prices and faster shipping' },
  { start: 172, count: 4, title: 'Đoạn đơn: Thư phản hồi của ban quản lý tòa nhà về việc sửa chữa điều hòa', q1: 'What issue was reported by unit 402?', a1: 'Inadequate cooling in the conference room', q2: 'When did the technician complete the repair?', a2: 'Yesterday afternoon at 3:00 PM', q3: 'What caused the cooling malfunction?', a3: 'A clogged external air intake valve', q4: 'Whom should tenants call for weekend emergencies?', a4: 'The on-duty building superintendent' },
  { start: 176, count: 5, title: 'Đoạn kép: Hợp đồng thuê mặt bằng văn phòng và phụ lục thanh toán', q1: 'What space is being leased?', a1: 'Commercial office suite on floor six', q2: 'What is the monthly rental fee?', a2: 'Four thousand five hundred dollars', q3: 'According to the addendum, how should rent be paid?', a3: 'Through automatic bank transfer', q4: 'Who pays for water and power utilities?', a4: 'The leasing tenant', q5: 'When does the lease agreement take effect?', a5: 'On January first' },
  { start: 181, count: 5, title: 'Đoạn ba: Thư ứng tuyển, sơ yếu lý lịch và biên bản phỏng vấn chuyên môn', q1: 'What position did Mr. Alvarez apply for?', a1: 'Logistics Operations Director', q2: 'Where did Mr. Alvarez work previously?', a2: 'At Pacific Freightways in Seattle', q3: 'What skill did the interviewer highlight?', a3: 'His expertise in route optimization algorithms', q4: 'What document was missing from the initial file?', a4: 'An updated certificate of professional logistics', q5: 'What is the hiring panel\'s recommendation?', a5: 'Extend an offer of employment' },
  { start: 186, count: 5, title: 'Đoạn ba: Đơn đặt hàng thiết bị, biên lai thanh toán và email khiếu nại giao trễ', q1: 'What equipment was ordered by Apex Ltd.?', a1: 'Industrial laser printing machines', q2: 'How much was the total invoice cost?', a2: 'Twelve thousand eight hundred dollars', q3: 'Why did the delivery encounter a delay?', a3: 'Severe winter storms grounded cargo flights', q4: 'What remedy did the supplier provide?', a4: 'A ten percent discount on the next purchase', q5: 'When will the remaining machinery arrive?', a5: 'By Friday afternoon' },
  { start: 191, count: 5, title: 'Đoạn ba: Lịch trình chuyến công tác, đặt phòng khách sạn và báo cáo chi tiêu', q1: 'Why did Ms. Tanaka travel to London?', a1: 'To negotiate a supplier partnership', q2: 'Which hotel did she stay at?', a2: 'The Royal Thames Executive Suites', q3: 'What expense was deemed non-reimbursable?', a3: 'Personal souvenir shopping', q4: 'Who approved the flight ticket reimbursement?', a4: 'The regional finance controller', q5: 'What was the overall trip cost to the company?', a5: 'Three thousand two hundred dollars' },
  { start: 196, count: 5, title: 'Đoạn ba: Báo cáo khảo sát thị trường, đề xuất sản phẩm và nghị quyết ban giám đốc', q1: 'What business opportunity is evaluated in the report?', a1: 'Launching an eco-friendly consumer beverage', q2: 'What percentage of surveyed consumers preferred recyclable glass?', a2: 'Seventy-four percent', q3: 'What initial budget was requested by marketing?', a3: 'Two million dollars', q4: 'What condition did the board of directors impose?', a4: 'Achieving profitability within eighteen months', q5: 'When is the product scheduled to debut on store shelves?', a5: 'In the third quarter of 2025' }
];

for (const s of readingSets) {
  const qs: ToeicQuestion[] = [];
  for (let i = 0; i < s.count; i++) {
    const qNum = s.start + i;
    const qKey = `q${i + 1}` as keyof typeof s;
    const aKey = `a${i + 1}` as keyof typeof s;
    const qText = (s[qKey] as string) || `Câu hỏi đọc hiểu ${qNum}`;
    const ansText = (s[aKey] as string) || `Đáp án đúng cho câu ${qNum}`;
    qs.push({
      id: `hacker25-t1-q${qNum}`,
      part: 7,
      questionNumber: qNum,
      questionText: qText,
      options: [
        { label: 'A' as ToeicOptionKey, text: `(A) ${ansText}` },
        { label: 'B' as ToeicOptionKey, text: `(B) Alternative choice for question ${qNum}` },
        { label: 'C' as ToeicOptionKey, text: `(C) Unrelated option for question ${qNum}` },
        { label: 'D' as ToeicOptionKey, text: `(D) Secondary distractor for question ${qNum}` },
      ],
      correctAnswer: 'A' as ToeicOptionKey,
      explanation: `Dựa vào dữ liệu trong đoạn văn: "${ansText}". Đáp án (A) chính xác.`,
      tags: ['reading-comprehension', 'part7']
    });
  }

  PART_7.groups.push({
    id: `hacker25-t1-p7-g${s.start}`,
    part: 7,
    title: `${s.title} (Câu ${s.start} - ${s.start + s.count - 1})`,
    passageText: `OFFICIAL TOEIC REFERENCE DOCUMENTATION - MODULE ${s.start}\n\nThe following corporate records provide verified details regarding business procedures, executive correspondence, operational timelines, and financial summaries. Please analyze the information carefully before selecting your answers.`,
    questions: qs
  });
}
