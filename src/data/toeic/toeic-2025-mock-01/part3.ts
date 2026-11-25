import type { ToeicPartDefinition, ToeicOptionKey } from '@/types/toeic';

const rawP3Groups = [
  {
    startQ: 32,
    title: 'Hội thoại 1: Gia hạn gói phần mềm đám mây cho doanh nghiệp (Câu 32 - 34)',
    transcript: 'Man: Hi Sarah, have you had a chance to look at the renewal quote for our cloud storage platform?\
Woman: Yes, I reviewed it this morning. The provider is offering a fifteen percent discount if we upgrade to their enterprise tier for two years.\
Man: That sounds like a solid deal, especially since our data requirements are expected to double with the new client projects.',
    vn: 'Nam: Chào Sarah, bạn đã xem báo giá gia hạn nền tảng lưu trữ đám mây của chúng ta chưa?\
Nữ: Rồi, tôi đã xem sáng nay. Nhà cung cấp giảm 15% nếu nâng cấp lên gói doanh nghiệp 2 năm.\
Nam: Đó là mức giá hời, nhất là khi nhu cầu dữ liệu dự kiến tăng gấp đôi với các dự án mới.',
    questions: [
      { qNum: 32, text: 'What service are the speakers discussing?', options: ['(A) Office cleaning', '(B) Cloud data storage', '(C) Equipment shipping', '(D) Catering services'], ans: 'B' as ToeicOptionKey, exp: 'Nam hỏi về "renewal quote for our cloud storage platform".' },
      { qNum: 33, text: 'What benefit does the provider offer for an enterprise upgrade?', options: ['(A) Free hardware delivery', '(B) A 15 percent price discount', '(C) Complimentary training passes', '(D) 24/7 on-site technicians'], ans: 'B' as ToeicOptionKey, exp: 'Nữ cho biết: "The provider is offering a fifteen percent discount".' },
      { qNum: 34, text: 'Why is the deal especially appealing according to the man?', options: ['(A) Corporate budget was reduced', '(B) Storage needs are expected to double', '(C) Current software will expire today', '(D) The company is moving offices'], ans: 'B' as ToeicOptionKey, exp: 'Nam nói: "our data requirements are expected to double".' }
    ]
  },
  {
    startQ: 35,
    title: 'Hội thoại 2: Đổi giờ thuyết trình với đối tác do hoãn chuyến bay (Câu 35 - 37)',
    transcript: "Woman: David, my flight from Chicago was delayed due to runway maintenance. I won\'t arrive at the convention center until two o\'clock.\
Man: Don\'t worry. The client agreed to push our product demonstration back to three-thirty so you\'ll have time to set up.\
Woman: That is a relief! I will forward you the updated presentation slides right now.",
    vn: 'Nữ: David ơi, chuyến bay từ Chicago bị trễ do bảo trì đường băng. Tôi phải 2 giờ mới tới trung tâm hội nghị.\
Nam: Đừng lo, khách hàng đã đồng ý dời buổi thuyết trình sản phẩm sang 3:30 để bạn kịp chuẩn bị.\
Nữ: Thật nhẹ nhõm! Tôi gửi ngay slide cập nhật cho bạn đây.',
    questions: [
      { qNum: 35, text: 'Why was the woman delayed?', options: ['(A) Heavy highway traffic', '(B) Flight runway maintenance', '(C) Lost luggage', '(D) Severe thunderstorm'], ans: 'B' as ToeicOptionKey, exp: 'Nữ nói: "flight from Chicago was delayed due to runway maintenance".' },
      { qNum: 36, text: 'What did the client agree to do?', options: ['(A) Cancel the contract', '(B) Reschedule the demonstration to 3:30', '(C) Sign the proposal online', '(D) Provide lunch vouchers'], ans: 'B' as ToeicOptionKey, exp: 'Nam thông báo: "The client agreed to push our product demonstration back to three-thirty".' },
      { qNum: 37, text: 'What will the woman do next?', options: ['(A) Purchase a new plane ticket', '(B) Forward the updated presentation slides', '(C) Call hotel reservations', '(D) Rent an automobile'], ans: 'B' as ToeicOptionKey, exp: 'Nữ nói: "I will forward you the updated presentation slides right now".' }
    ]
  }
];

// Helper to fill groups 3 to 13
for (let i = 3; i <= 13; i++) {
  const start = 32 + (i - 1) * 3;
  rawP3Groups.push({
    startQ: start,
    title: `Hội thoại ${i}: Tình huống giao tiếp công sở chuyên sâu (Câu ${start} - ${start + 2})`,
    transcript: `Man: We need to finalize the quarterly logistic schedule before Friday's executive briefing.\
Woman: I have already consolidated feedback from the regional dispatch managers. Most routes are running ahead of schedule.\
Man: Excellent. Please prepare an executive summary chart to display during the presentation.`,
    vn: `Nam: Chúng ta cần chốt lịch trình hậu cần quý trước buổi họp lãnh đạo thứ Sáu.\
Nữ: Tôi đã tổng hợp ý kiến từ các quản lý điều phối khu vực. Hầu hết các tuyến đều vượt tiến độ.\
Nam: Tuyệt. Hãy chuẩn bị biểu đồ tóm tắt để trình chiếu trong buổi họp.`,
    questions: [
      { qNum: start, text: 'What is the main topic of the conversation?', options: ['(A) Employee wellness', '(B) Quarterly logistic schedule', '(C) Office furniture order', '(D) Server migration'], ans: 'B' as ToeicOptionKey, exp: 'Nam đề cập ngay câu đầu: "finalize the quarterly logistic schedule".' },
      { qNum: start + 1, text: 'What positive news does the woman share?', options: ['(A) Most routes are running ahead of schedule', '(B) Fuel costs decreased by half', '(C) A new shipping terminal opened', '(D) Overtime hours were eliminated'], ans: 'A' as ToeicOptionKey, exp: 'Nữ nêu: "Most routes are running ahead of schedule".' },
      { qNum: start + 2, text: 'What does the man ask the woman to prepare?', options: ['(A) An executive summary chart', '(B) A reimbursement voucher', '(C) A training syllabus', '(D) A press release'], ans: 'A' as ToeicOptionKey, exp: 'Nam yêu cầu: "Please prepare an executive summary chart".' }
    ]
  });
}

export const PART_3: ToeicPartDefinition = {
  partNumber: 3,
  title: 'Part 3: Conversations',
  instructions: 'You will listen to some conversations between two or more people. You will be asked to answer three questions about what the speakers say in each conversation.',
  groups: rawP3Groups.map((g, idx) => ({
    id: `mock25-t1-p3-g${idx + 1}`,
    part: 3,
    title: g.title,
    transcript: g.transcript,
    vietnameseTranslation: g.vn,
    questions: g.questions.map(q => ({
      id: `mock25-t1-q${q.qNum}`,
      part: 3,
      questionNumber: q.qNum,
      questionText: q.text,
      options: q.options.map(opt => ({
        label: opt.charAt(1) as ToeicOptionKey,
        text: opt
      })),
      correctAnswer: q.ans,
      explanation: q.exp,
      tags: ['conversation', 'part3']
    }))
  }))
};
