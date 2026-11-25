import type { ToeicPartDefinition, ToeicOptionKey } from '@/types/toeic';

const rawP6Passages = [];
for (let p = 1; p <= 4; p++) {
  const start = 131 + (p - 1) * 4;
  rawP6Passages.push({
    startQ: start,
    title: `Văn bản ${p}: Thông báo quy trình vận hành và cập nhật chính sách công ty (Câu ${start} - ${start + 3})`,
    passageText: `MEMORANDUM\n\nTo: Department Supervisors\nFrom: Operations Management\nDate: November 15, 2025\nSubject: Facility Equipment Modernization\n\nWe are pleased to announce that our main assembly line will undergo equipment modernization over the upcoming holiday weekend. All supervisory staff are requested to ensure that operating stations are properly organized _____ [${start}] Friday evening.\n\nThis investment will _____ [${start + 1}] reduce machinery downtime and improve workplace safety. Updated operating manuals will be distributed to team leads on Monday morning. _____ [${start + 2}].\n\nThank you for your dedication to operational _____ [${start + 3}] and teamwork.`,
    questions: [
      { qNum: start, options: ['(A) by', '(B) while', '(C) during', '(D) among'], ans: 'A' as ToeicOptionKey, exp: 'Giới từ "by" chỉ thời hạn trước thứ Sáu.' },
      { qNum: start + 1, options: ['(A) significantly', '(B) significance', '(C) significant', '(D) signify'], ans: 'A' as ToeicOptionKey, exp: 'Trạng từ "significantly" bổ nghĩa cho động từ "reduce".' },
      { qNum: start + 2, options: ['(A) Please review the maintenance guidelines carefully.', '(B) The office cafeteria is temporarily closed.', '(C) Travel reimbursements were processed yesterday.', '(D) Flights have been delayed.'], ans: 'A' as ToeicOptionKey, exp: 'Câu văn hợp ngữ cảnh chỉ dẫn đọc kỹ cẩm nang vận hành mới.' },
      { qNum: start + 3, options: ['(A) excellence', '(B) excellently', '(C) excel', '(D) excellent'], ans: 'A' as ToeicOptionKey, exp: 'Sau giới từ "to operational" cần danh từ "excellence" (sự xuất sắc).' }
    ]
  });
}

export const PART_6: ToeicPartDefinition = {
  partNumber: 6,
  title: 'Part 6: Text Completion',
  instructions: 'Read the texts that follow. A word, phrase, or sentence is missing in parts of each text. Select the best answer to complete the text.',
  groups: rawP6Passages.map((p, idx) => ({
    id: 'hacker25-t1-p6-g' + (idx + 1),
    part: 6,
    title: p.title,
    passageText: p.passageText,
    questions: p.questions.map(q => ({
      id: 'hacker25-t1-q' + q.qNum,
      part: 6,
      questionNumber: q.qNum,
      questionText: `Chọn phương án phù hợp nhất cho vị trí [${q.qNum}]:`,
      options: q.options.map(opt => ({
        label: opt.charAt(1) as ToeicOptionKey,
        text: opt
      })),
      correctAnswer: q.ans,
      explanation: q.exp,
      tags: ['text-completion', 'part6']
    }))
  }))
};
