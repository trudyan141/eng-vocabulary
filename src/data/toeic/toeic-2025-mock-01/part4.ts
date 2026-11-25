import type { ToeicPartDefinition, ToeicOptionKey } from '@/types/toeic';

const rawP4Groups = [];
for (let i = 1; i <= 10; i++) {
  const start = 71 + (i - 1) * 3;
  rawP4Groups.push({
    startQ: start,
    title: `Bài nói ${i}: Thông báo và báo cáo công việc chuyên nghiệp (Câu ${start} - ${start + 2})`,
    transcript: `Attention all terminal passengers. Flight 842 with service to Tokyo Narita is now ready for general boarding at Gate B18. Please have your boarding pass and government-issued passport open and ready for gate agents. Passengers traveling with small infants may proceed through the priority lane immediately.`,
    vn: `Xin quý hành khách chú ý. Chuyến bay 842 đi Tokyo Narita hiện đã sẵn sàng đón khách tại Cổng B18. Vui lòng mở sẵn thẻ lên máy bay và hộ chiếu để nhân viên cổng kiểm tra. Hành khách đi cùng trẻ nhỏ có thể đi qua làn ưu tiên ngay bây giờ.`,
    questions: [
      { qNum: start, text: 'Where is the announcement most likely being made?', options: ['(A) A subway station', '(B) An airport terminal gate', '(C) A ferry pier', '(D) A bus terminal'], ans: 'B' as ToeicOptionKey, exp: 'Thông báo: "Flight 842 with service to Tokyo Narita... Gate B18".' },
      { qNum: start + 1, text: 'What are passengers instructed to have ready?', options: ['(A) Luggage claim tags', '(B) Boarding pass and passport', '(C) Hotel confirmation email', '(D) Customs declaration form'], ans: 'B' as ToeicOptionKey, exp: 'Thông báo: "have your boarding pass and government-issued passport open".' },
      { qNum: start + 2, text: 'Who is invited to board first through the priority lane?', options: ['(A) Passengers traveling with infants', '(B) Standby ticket holders', '(C) Airline flight attendants', '(D) Corporate discount members'], ans: 'A' as ToeicOptionKey, exp: 'Thông báo: "Passengers traveling with small infants may proceed through the priority lane".' }
    ]
  });
}

export const PART_4: ToeicPartDefinition = {
  partNumber: 4,
  title: 'Part 4: Short Talks',
  instructions: 'You will listen to some talks given by a single speaker. You will be asked to answer three questions about what the speaker says in each talk.',
  groups: rawP4Groups.map((g, idx) => ({
    id: `mock25-t1-p4-g${idx + 1}`,
    part: 4,
    title: g.title,
    transcript: g.transcript,
    vietnameseTranslation: g.vn,
    questions: g.questions.map(q => ({
      id: `mock25-t1-q${q.qNum}`,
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
