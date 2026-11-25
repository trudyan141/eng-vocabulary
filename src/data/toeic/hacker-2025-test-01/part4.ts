import type { ToeicPartDefinition, ToeicOptionKey } from '@/types/toeic';

const rawP4Groups = [];
for (let i = 1; i <= 10; i++) {
  const start = 71 + (i - 1) * 3;
  rawP4Groups.push({
    startQ: start,
    title: `Bài nói ${i}: Thông báo công ty và phát biểu chỉ dẫn chuyên nghiệp (Câu ${start} - ${start + 2})`,
    transcript: `Attention all corporate personnel. Tomorrow morning between 8:00 AM and 10:00 AM, facility technicians will test the backup power generators in Building C. Network connections may experience momentary interruptions during this period. Please save your work files frequently.`,
    vn: `Xin toàn thể nhân viên chú ý. Sáng mai từ 8:00 đến 10:00, kỹ thuật viên tòa nhà sẽ chạy thử máy phát điện dự phòng tại Tòa nhà C. Kết nối mạng có thể bị gián đoạn thoáng chốc trong thời gian này. Vui lòng lưu tệp làm việc thường xuyên.`,
    questions: [
      { qNum: start, text: 'What is the announcement mainly about?', options: ['(A) A company social event', '(B) Generator testing and maintenance', '(C) Cafeteria renovation', '(D) Fire safety drill'], ans: 'B' as ToeicOptionKey, exp: 'Thông báo: "facility technicians will test the backup power generators".' },
      { qNum: start + 1, text: 'When will the maintenance work occur?', options: ['(A) This afternoon', '(B) Tomorrow from 8:00 AM to 10:00 AM', '(C) Over the weekend', '(D) Next Monday'], ans: 'B' as ToeicOptionKey, exp: 'Thông báo nêu thời gian: "Tomorrow morning between 8:00 AM and 10:00 AM".' },
      { qNum: start + 2, text: 'What are employees asked to do?', options: ['(A) Work from home', '(B) Save their work files frequently', '(C) Clear their desks', '(D) Unplug their monitors'], ans: 'B' as ToeicOptionKey, exp: 'Thông báo dặn dò: "Please save your work files frequently".' }
    ]
  });
}

export const PART_4: ToeicPartDefinition = {
  partNumber: 4,
  title: 'Part 4: Short Talks',
  instructions: 'You will listen to some talks given by a single speaker. You will be asked to answer three questions about what the speaker says in each talk.',
  groups: rawP4Groups.map((g, idx) => ({
    id: 'hacker25-t1-p4-g' + (idx + 1),
    part: 4,
    title: g.title,
    transcript: g.transcript,
    vietnameseTranslation: g.vn,
    questions: g.questions.map(q => ({
      id: 'hacker25-t1-q' + q.qNum,
      part: 4,
      questionNumber: q.qNum,
      questionText: q.text,
      options: q.options.map(opt => ({
        label: opt.charAt(1) as ToeicOptionKey,
        text: opt
      })),
      correctAnswer: q.ans,
      explanation: q.exp,
      tags: ['short-talk', 'part4']
    }))
  }))
};
