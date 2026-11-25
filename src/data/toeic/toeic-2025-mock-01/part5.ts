import type { ToeicPartDefinition, ToeicOptionKey } from '@/types/toeic';

const rawP5: [number, string, string[], ToeicOptionKey, string][] = [
  [
    101,
    "Customer service representatives must respond to client inquiries _____ and with complete professionalism.",
    [
      "(A) prompt",
      "(B) promptly",
      "(C) promptness",
      "(D) prompter"
    ],
    "B",
    "Cần phó từ 'promptly' bổ nghĩa cho động từ 'respond'."
  ],
  [
    102,
    "The regional director decided to travel by train _____ flight cancellations caused by dense fog.",
    [
      "(A) because of",
      "(B) although",
      "(C) in spite",
      "(D) whereas"
    ],
    "A",
    "Cụm danh từ 'flight cancellations' đi kèm giới từ 'because of'."
  ],
  [
    103,
    "The newly upgraded corporate auditorium has _____ seating capacity than the old auditorium.",
    [
      "(A) great",
      "(B) greater",
      "(C) greatest",
      "(D) greatly"
    ],
    "B",
    "So sánh hơn 'greater' đi với liên từ so sánh 'than'."
  ],
  [
    104,
    "Please ensure that all travel reimbursement forms are submitted directly to _____ department manager.",
    [
      "(A) you",
      "(B) yours",
      "(C) your",
      "(D) yourself"
    ],
    "C",
    "Đứng trước danh từ 'department manager' cần tính từ sở hữu 'your'."
  ],
  [
    105,
    "The software engineering team worked _____ to ensure the mobile app update launched without bugs.",
    [
      "(A) diligently",
      "(B) diligent",
      "(C) diligence",
      "(D) most diligent"
    ],
    "A",
    "Cần phó từ 'diligently' (chăm chỉ, cần mẫn) bổ nghĩa cho 'worked'."
  ],
  [
    106,
    "Dr. Alvarez will _____ the opening speech at the International Renewable Energy Symposium.",
    [
      "(A) deliver",
      "(B) participate",
      "(C) attend",
      "(D) discuss"
    ],
    "A",
    "Collocation: 'deliver a speech / presentation' mang nghĩa phát biểu."
  ],
  [
    107,
    "The warranty covers hardware replacements for three years _____ the date of initial activation.",
    [
      "(A) from",
      "(B) between",
      "(C) among",
      "(D) onto"
    ],
    "A",
    "Giới từ 'from' chỉ mốc thời gian bắt đầu bảo hành."
  ],
  [
    108,
    "Staff members should notify building security _____ they lose their electronic entrance card.",
    [
      "(A) if",
      "(B) so",
      "(C) whether",
      "(D) unless"
    ],
    "A",
    "Liên từ điều kiện 'if' (nếu đánh mất thẻ vào cửa)."
  ],
  [
    109,
    "The marketing brochure contains _____ descriptions of all upcoming luxury resort properties.",
    [
      "(A) detail",
      "(B) detailed",
      "(C) detailing",
      "(D) in detail"
    ],
    "B",
    "Cần tính từ 'detailed' (chi tiết) bổ nghĩa cho danh từ 'descriptions'."
  ],
  [
    110,
    "Sales figures for the hybrid vehicles increased _____ during the third quarter of this year.",
    [
      "(A) substantially",
      "(B) substantial",
      "(C) substance",
      "(D) substantiate"
    ],
    "A",
    "Cần phó từ 'substantially' (đáng kể) bổ nghĩa cho động từ 'increased'."
  ],
  [
    111,
    "Neither the lead architect _____ the contractor was satisfied with the initial concrete pouring.",
    [
      "(A) or",
      "(B) nor",
      "(C) and",
      "(D) but"
    ],
    "B",
    "Cặp liên từ tương quan: 'Neither ... nor ...'."
  ],
  [
    112,
    "Mr. Yamamoto has earned the _____ of all his colleagues through years of ethical leadership.",
    [
      "(A) respect",
      "(B) respected",
      "(C) respectful",
      "(D) respectably"
    ],
    "A",
    "Sau mạo từ 'the' cần một danh từ 'respect' (sự tôn trọng)."
  ],
  [
    113,
    "Conference attendees are _____ to wear their identification badges at all times inside the hall.",
    [
      "(A) required",
      "(B) require",
      "(C) requiring",
      "(D) requirement"
    ],
    "A",
    "Thể bị động: 'are required to do something' (được yêu cầu làm gì)."
  ],
  [
    114,
    "The express delivery van arrived much _____ than the warehouse supervisor had estimated.",
    [
      "(A) soon",
      "(B) sooner",
      "(C) soonest",
      "(D) soonish"
    ],
    "B",
    "So sánh hơn 'sooner' kết hợp với 'than'."
  ],
  [
    115,
    "Please review the attached contract _____ before adding your digital signature.",
    [
      "(A) carefully",
      "(B) careful",
      "(C) caring",
      "(D) cared"
    ],
    "A",
    "Cần phó từ 'carefully' bổ nghĩa cho động từ 'review'."
  ],
  [
    116,
    "The chief financial officer expressed _____ optimism regarding next year's market revenue.",
    [
      "(A) cautious",
      "(B) caution",
      "(C) cautiously",
      "(D) cautionary"
    ],
    "A",
    "Cần tính từ 'cautious' bổ nghĩa cho danh từ 'optimism'."
  ],
  [
    117,
    "_____ the severe winter blizzard, all train routes operated on their normal schedules.",
    [
      "(A) Despite",
      "(B) Although",
      "(C) Even though",
      "(D) Furthermore"
    ],
    "A",
    "Cụm danh từ 'the severe winter blizzard' đi với 'Despite' (Mặc dù)."
  ],
  [
    118,
    "Ms. Nguyen was promoted to head supervisor because she handled emergency orders _____.",
    [
      "(A) efficiently",
      "(B) efficient",
      "(C) efficiency",
      "(D) efficacies"
    ],
    "A",
    "Phó từ 'efficiently' bổ nghĩa cho động từ 'handled'."
  ],
  [
    119,
    "All interns must complete the mandatory occupational safety module _____ Friday at noon.",
    [
      "(A) by",
      "(B) on",
      "(C) during",
      "(D) at"
    ],
    "A",
    "Giới từ 'by' mang nghĩa 'trước hoặc muộn nhất vào thời điểm'."
  ],
  [
    120,
    "The newly designed ergonomic office chairs are remarkably _____ for long computer sessions.",
    [
      "(A) comfortable",
      "(B) comfort",
      "(C) comfortably",
      "(D) comforting"
    ],
    "A",
    "Sau liên động từ 'are' và trạng từ 'remarkably' cần tính từ 'comfortable'."
  ],
  [
    121,
    "The pharmaceutical company is conducting clinical trials to _____ the drug's effectiveness.",
    [
      "(A) verify",
      "(B) verification",
      "(C) verifiable",
      "(D) verifiably"
    ],
    "A",
    "Cấu trúc chỉ mục đích 'to + V nguyên mẫu': 'to verify' (để xác minh)."
  ],
  [
    122,
    "Online orders placed before two o'clock are _____ dispatched on the exact same business day.",
    [
      "(A) normally",
      "(B) normal",
      "(C) normality",
      "(D) normalize"
    ],
    "A",
    "Trạng từ tần suất 'normally' đứng trước động từ phân từ 'dispatched'."
  ],
  [
    123,
    "Anyone _____ has questions regarding healthcare coverage should consult human resources.",
    [
      "(A) who",
      "(B) whom",
      "(C) whose",
      "(D) which"
    ],
    "A",
    "Đại từ quan hệ chỉ người làm chủ ngữ: 'who'."
  ],
  [
    124,
    "The quarterly audit revealed that energy consumption had fallen _____ across all factories.",
    [
      "(A) dramatically",
      "(B) dramatic",
      "(C) drama",
      "(D) dramatize"
    ],
    "A",
    "Phó từ 'dramatically' (đột ngột, đáng kể) bổ nghĩa cho động từ 'had fallen'."
  ],
  [
    125,
    "Due to unexpected system maintenance, email access will be unavailable _____ 2:00 AM and 4:00 AM.",
    [
      "(A) between",
      "(B) among",
      "(C) through",
      "(D) either"
    ],
    "A",
    "Cặp giới từ 'between ... and ...'."
  ],
  [
    126,
    "The head chef inspects all raw produce _____ before authorizing food preparation.",
    [
      "(A) personally",
      "(B) personal",
      "(C) personality",
      "(D) personalize"
    ],
    "A",
    "Phó từ 'personally' (đích thân) bổ nghĩa cho 'inspects'."
  ],
  [
    127,
    "Neither defective machinery _____ untrained personnel are permitted in the assembly bay.",
    [
      "(A) nor",
      "(B) or",
      "(C) but",
      "(D) also"
    ],
    "A",
    "Cặp tương quan 'Neither ... nor ...'."
  ],
  [
    128,
    "The city municipality plans to _____ pedestrian walkability in the central shopping district.",
    [
      "(A) improve",
      "(B) improvement",
      "(C) improved",
      "(D) improver"
    ],
    "A",
    "Sau 'plans to' cần động từ nguyên mẫu 'improve'."
  ],
  [
    129,
    "The hotel provides complimentary airport shuttle transportation for all _____ guests.",
    [
      "(A) registered",
      "(B) registering",
      "(C) registers",
      "(D) registration"
    ],
    "A",
    "Phân từ 'registered' đóng vai trò tính từ (khách đã đăng ký)."
  ],
  [
    130,
    "The executive committee will reach a final investment decision _____ the end of this month.",
    [
      "(A) by",
      "(B) upon",
      "(C) off",
      "(D) from"
    ],
    "A",
    "Giới từ 'by' chỉ thời hạn chót: 'by the end of this month'."
  ]
];

export const PART_5: ToeicPartDefinition = {
  partNumber: 5,
  title: 'Part 5: Incomplete Sentences',
  instructions: 'A word or phrase is missing in each of the sentences below. Four answer choices are given below each sentence. Select the best answer to complete the sentence.',
  groups: [
    {
      id: 'mock25-t1-p5-g1',
      part: 5,
      questions: rawP5.map(item => ({
        id: `mock25-t1-q${item[0]}`,
        part: 5,
        questionNumber: item[0],
        questionText: item[1],
        options: item[2].map((opt: string) => ({
          label: opt.charAt(1) as ToeicOptionKey,
          text: opt
        })),
        correctAnswer: item[3] as ToeicOptionKey,
        explanation: item[4],
        tags: ['grammar', 'vocabulary', 'part5']
      }))
    }
  ]
};
