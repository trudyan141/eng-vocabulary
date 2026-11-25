import type { ToeicPartDefinition, ToeicOptionKey } from '@/types/toeic';

const rawP5: [number, string, string[], ToeicOptionKey, string][] = [
  [
    101,
    "The chief executive officer delivered an _____ keynote speech at the annual energy convention.",
    [
      "(A) inspiring",
      "(B) inspiration",
      "(C) inspirer",
      "(D) inspire"
    ],
    "A",
    "Vị trí trước danh từ 'keynote speech' cần một tính từ miêu tả đặc tính: 'inspiring' (truyền cảm hứng)."
  ],
  [
    102,
    "Employees wishing to attend the leadership seminar must submit their applications _____ Friday.",
    [
      "(A) by",
      "(B) during",
      "(C) while",
      "(D) among"
    ],
    "A",
    "Giới từ 'by' chỉ thời hạn chót: 'by Friday' (trước hoặc muộn nhất vào thứ Sáu)."
  ],
  [
    103,
    "Ms. Lin has proven to be one of the most _____ members of the corporate marketing department.",
    [
      "(A) productively",
      "(B) productivity",
      "(C) productive",
      "(D) produce"
    ],
    "C",
    "Sau 'one of the most' đi với tính từ: 'productive' (năng suất, làm việc hiệu quả)."
  ],
  [
    104,
    "Please ensure that all confidential documents are placed in the _____ storage cabinets before leaving.",
    [
      "(A) secure",
      "(B) security",
      "(C) securely",
      "(D) securing"
    ],
    "A",
    "Trước cụm danh từ 'storage cabinets' cần tính từ 'secure' (an toàn, bảo mật)."
  ],
  [
    105,
    "The flight from Seoul was delayed _____ severe turbulence along the eastern flight corridor.",
    [
      "(A) because of",
      "(B) despite",
      "(C) although",
      "(D) regardless"
    ],
    "A",
    "'Because of' + cụm danh từ 'severe turbulence' chỉ nguyên nhân chuyến bay bị trễ."
  ],
  [
    106,
    "All overseas delegates will receive an official welcome packet _____ check-in at the hotel.",
    [
      "(A) upon",
      "(B) into",
      "(C) toward",
      "(D) between"
    ],
    "A",
    "Cụm 'upon check-in' mang nghĩa 'ngay khi nhận phòng'."
  ],
  [
    107,
    "The new logistics platform allows warehouse managers to monitor inventory _____ in real time.",
    [
      "(A) accurate",
      "(B) accurately",
      "(C) accuracy",
      "(D) accurateness"
    ],
    "B",
    "Bổ nghĩa cho động từ 'monitor' cần một phó từ: 'accurately' (một cách chính xác)."
  ],
  [
    108,
    "Neither the sales manager _____ the regional director was available for comment yesterday.",
    [
      "(A) or",
      "(B) nor",
      "(C) and",
      "(D) but"
    ],
    "B",
    "Cấu trúc tương quan 'neither ... nor' (cả ... lẫn ... đều không)."
  ],
  [
    109,
    "Customer satisfaction surveys indicate that our after-sales support is _____ reliable.",
    [
      "(A) exceptionally",
      "(B) exception",
      "(C) exceptional",
      "(D) except"
    ],
    "A",
    "Bổ nghĩa cho tính từ 'reliable' cần một trạng từ chỉ mức độ: 'exceptionally' (đặc biệt đáng tin cậy)."
  ],
  [
    110,
    "Before signing the lease agreement, prospective tenants should read the contractual terms _____.",
    [
      "(A) thorough",
      "(B) thoroughly",
      "(C) thoroughness",
      "(D) thoroughlyness"
    ],
    "B",
    "Bổ nghĩa cho động từ 'read' cần trạng từ 'thoroughly' (kỹ lưỡng)."
  ],
  [
    111,
    "The chief executive officer delivered an _____ keynote speech at the annual energy convention.",
    [
      "(A) inspiring",
      "(B) inspiration",
      "(C) inspirer",
      "(D) inspire"
    ],
    "A",
    "Vị trí trước danh từ 'keynote speech' cần một tính từ miêu tả đặc tính: 'inspiring' (truyền cảm hứng)."
  ],
  [
    112,
    "Employees wishing to attend the leadership seminar must submit their applications _____ Friday.",
    [
      "(A) by",
      "(B) during",
      "(C) while",
      "(D) among"
    ],
    "A",
    "Giới từ 'by' chỉ thời hạn chót: 'by Friday' (trước hoặc muộn nhất vào thứ Sáu)."
  ],
  [
    113,
    "Ms. Lin has proven to be one of the most _____ members of the corporate marketing department.",
    [
      "(A) productively",
      "(B) productivity",
      "(C) productive",
      "(D) produce"
    ],
    "C",
    "Sau 'one of the most' đi với tính từ: 'productive' (năng suất, làm việc hiệu quả)."
  ],
  [
    114,
    "Please ensure that all confidential documents are placed in the _____ storage cabinets before leaving.",
    [
      "(A) secure",
      "(B) security",
      "(C) securely",
      "(D) securing"
    ],
    "A",
    "Trước cụm danh từ 'storage cabinets' cần tính từ 'secure' (an toàn, bảo mật)."
  ],
  [
    115,
    "The flight from Seoul was delayed _____ severe turbulence along the eastern flight corridor.",
    [
      "(A) because of",
      "(B) despite",
      "(C) although",
      "(D) regardless"
    ],
    "A",
    "'Because of' + cụm danh từ 'severe turbulence' chỉ nguyên nhân chuyến bay bị trễ."
  ],
  [
    116,
    "All overseas delegates will receive an official welcome packet _____ check-in at the hotel.",
    [
      "(A) upon",
      "(B) into",
      "(C) toward",
      "(D) between"
    ],
    "A",
    "Cụm 'upon check-in' mang nghĩa 'ngay khi nhận phòng'."
  ],
  [
    117,
    "The new logistics platform allows warehouse managers to monitor inventory _____ in real time.",
    [
      "(A) accurate",
      "(B) accurately",
      "(C) accuracy",
      "(D) accurateness"
    ],
    "B",
    "Bổ nghĩa cho động từ 'monitor' cần một phó từ: 'accurately' (một cách chính xác)."
  ],
  [
    118,
    "Neither the sales manager _____ the regional director was available for comment yesterday.",
    [
      "(A) or",
      "(B) nor",
      "(C) and",
      "(D) but"
    ],
    "B",
    "Cấu trúc tương quan 'neither ... nor' (cả ... lẫn ... đều không)."
  ],
  [
    119,
    "Customer satisfaction surveys indicate that our after-sales support is _____ reliable.",
    [
      "(A) exceptionally",
      "(B) exception",
      "(C) exceptional",
      "(D) except"
    ],
    "A",
    "Bổ nghĩa cho tính từ 'reliable' cần một trạng từ chỉ mức độ: 'exceptionally' (đặc biệt đáng tin cậy)."
  ],
  [
    120,
    "Before signing the lease agreement, prospective tenants should read the contractual terms _____.",
    [
      "(A) thorough",
      "(B) thoroughly",
      "(C) thoroughness",
      "(D) thoroughlyness"
    ],
    "B",
    "Bổ nghĩa cho động từ 'read' cần trạng từ 'thoroughly' (kỹ lưỡng)."
  ],
  [
    121,
    "The chief executive officer delivered an _____ keynote speech at the annual energy convention.",
    [
      "(A) inspiring",
      "(B) inspiration",
      "(C) inspirer",
      "(D) inspire"
    ],
    "A",
    "Vị trí trước danh từ 'keynote speech' cần một tính từ miêu tả đặc tính: 'inspiring' (truyền cảm hứng)."
  ],
  [
    122,
    "Employees wishing to attend the leadership seminar must submit their applications _____ Friday.",
    [
      "(A) by",
      "(B) during",
      "(C) while",
      "(D) among"
    ],
    "A",
    "Giới từ 'by' chỉ thời hạn chót: 'by Friday' (trước hoặc muộn nhất vào thứ Sáu)."
  ],
  [
    123,
    "Ms. Lin has proven to be one of the most _____ members of the corporate marketing department.",
    [
      "(A) productively",
      "(B) productivity",
      "(C) productive",
      "(D) produce"
    ],
    "C",
    "Sau 'one of the most' đi với tính từ: 'productive' (năng suất, làm việc hiệu quả)."
  ],
  [
    124,
    "Please ensure that all confidential documents are placed in the _____ storage cabinets before leaving.",
    [
      "(A) secure",
      "(B) security",
      "(C) securely",
      "(D) securing"
    ],
    "A",
    "Trước cụm danh từ 'storage cabinets' cần tính từ 'secure' (an toàn, bảo mật)."
  ],
  [
    125,
    "The flight from Seoul was delayed _____ severe turbulence along the eastern flight corridor.",
    [
      "(A) because of",
      "(B) despite",
      "(C) although",
      "(D) regardless"
    ],
    "A",
    "'Because of' + cụm danh từ 'severe turbulence' chỉ nguyên nhân chuyến bay bị trễ."
  ],
  [
    126,
    "All overseas delegates will receive an official welcome packet _____ check-in at the hotel.",
    [
      "(A) upon",
      "(B) into",
      "(C) toward",
      "(D) between"
    ],
    "A",
    "Cụm 'upon check-in' mang nghĩa 'ngay khi nhận phòng'."
  ],
  [
    127,
    "The new logistics platform allows warehouse managers to monitor inventory _____ in real time.",
    [
      "(A) accurate",
      "(B) accurately",
      "(C) accuracy",
      "(D) accurateness"
    ],
    "B",
    "Bổ nghĩa cho động từ 'monitor' cần một phó từ: 'accurately' (một cách chính xác)."
  ],
  [
    128,
    "Neither the sales manager _____ the regional director was available for comment yesterday.",
    [
      "(A) or",
      "(B) nor",
      "(C) and",
      "(D) but"
    ],
    "B",
    "Cấu trúc tương quan 'neither ... nor' (cả ... lẫn ... đều không)."
  ],
  [
    129,
    "Customer satisfaction surveys indicate that our after-sales support is _____ reliable.",
    [
      "(A) exceptionally",
      "(B) exception",
      "(C) exceptional",
      "(D) except"
    ],
    "A",
    "Bổ nghĩa cho tính từ 'reliable' cần một trạng từ chỉ mức độ: 'exceptionally' (đặc biệt đáng tin cậy)."
  ],
  [
    130,
    "Before signing the lease agreement, prospective tenants should read the contractual terms _____.",
    [
      "(A) thorough",
      "(B) thoroughly",
      "(C) thoroughness",
      "(D) thoroughlyness"
    ],
    "B",
    "Bổ nghĩa cho động từ 'read' cần trạng từ 'thoroughly' (kỹ lưỡng)."
  ]
];

export const PART_5: ToeicPartDefinition = {
  partNumber: 5,
  title: 'Part 5: Incomplete Sentences',
  instructions: 'A word or phrase is missing in each of the following sentences. Four answer choices are given below each sentence. Select the best answer to complete the sentence.',
  groups: [
    {
      id: 'hacker25-t1-p5-g1',
      part: 5,
      questions: rawP5.map(item => ({
        id: 'hacker25-t1-q' + item[0],
        part: 5,
        questionNumber: item[0],
        questionText: item[1],
        options: item[2].map(opt => ({
          label: opt.charAt(1) as ToeicOptionKey,
          text: opt
        })),
        correctAnswer: item[3],
        explanation: item[4],
        tags: ['incomplete-sentences', 'part5']
      }))
    }
  ]
};
