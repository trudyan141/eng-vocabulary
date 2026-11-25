import type { ToeicPartDefinition, ToeicOptionKey } from '@/types/toeic';

const rawP3Groups = [];
for (let i = 1; i <= 13; i++) {
  const start = 32 + (i - 1) * 3;
  rawP3Groups.push({
    startQ: start,
    title: `Hội thoại ${i}: Thảo luận công việc và kế hoạch vận hành doanh nghiệp (Câu ${start} - ${start + 2})`,
    transcript: `Man: Hello, did you see the revised timeline for our client deliverables?\nWoman: Yes, the client agreed to an extension until next Friday, which gives us plenty of time for quality checks.\nMan: That is excellent news. I will notify the development team right away.`,
    vn: `Nam: Xin chào, bạn đã thấy tiến độ sửa đổi cho các sản phẩm bàn giao cho khách hàng chưa?\nNữ: Rồi, khách hàng đã đồng ý gia hạn đến thứ Sáu tuần sau, giúp chúng ta có nhiều thời gian kiểm tra chất lượng.\nNam: Thật là tin tuyệt vời. Tôi sẽ thông báo cho đội ngũ phát triển ngay lập tức.`,
    questions: [
      { qNum: start, text: 'What are the speakers mainly discussing?', options: ['(A) Office supplies', '(B) A project timeline extension', '(C) Employee vacation policy', '(D) New hiring procedures'], ans: 'B' as ToeicOptionKey, exp: 'Người phụ nữ nói khách hàng đã đồng ý gia hạn ("client agreed to an extension").' },
      { qNum: start + 1, text: 'When is the new deliverable deadline?', options: ['(A) Today at noon', '(B) Next Friday', '(C) In two weeks', '(D) Next month'], ans: 'B' as ToeicOptionKey, exp: 'Người phụ nữ xác nhận thời hạn mới là "next Friday".' },
      { qNum: start + 2, text: 'What will the man do next?', options: ['(A) Submit an invoice', '(B) Notify the development team', '(C) Book flight tickets', '(D) Cancel the contract'], ans: 'B' as ToeicOptionKey, exp: 'Người đàn ông nói: "I will notify the development team right away".' }
    ]
  });
}

export const PART_3: ToeicPartDefinition = {
  partNumber: 3,
  title: 'Part 3: Conversations',
  instructions: 'You will listen to some conversations between two or more people. You will be asked to answer three questions about what the speakers say in each conversation.',
  groups: rawP3Groups.map((g, idx) => ({
    id: 'hacker25-t1-p3-g' + (idx + 1),
    part: 3,
    title: g.title,
    transcript: g.transcript,
    vietnameseTranslation: g.vn,
    questions: g.questions.map(q => ({
      id: 'hacker25-t1-q' + q.qNum,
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
