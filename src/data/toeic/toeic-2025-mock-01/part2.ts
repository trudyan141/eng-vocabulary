import type { ToeicPartDefinition } from '@/types/toeic';

const rawP2: [number, string, string[], 'A' | 'B' | 'C', string][] = [
  [
    7,
    "Where will the new tech seminar take place this Thursday?",
    [
      "(A) In the main auditorium on the third floor.",
      "(B) Yes, around ten o'clock.",
      "(C) To discuss cloud infrastructure."
    ],
    "A",
    "Hỏi Where (nơi chốn). Đáp án (A) chỉ vị trí cụ thể."
  ],
  [
    8,
    "When is the final draft of the marketing campaign due?",
    [
      "(A) By next Tuesday afternoon.",
      "(B) In the design studio.",
      "(C) Mr. Davis reviewed it."
    ],
    "A",
    "Hỏi When (thời gian). (A) chỉ thời điểm hạn chót nộp bài."
  ],
  [
    9,
    "Who is responsible for inspecting the new server equipment?",
    [
      "(A) Only for forty minutes.",
      "(B) Ms. Patel from IT support.",
      "(C) Yes, they were installed."
    ],
    "B",
    "Hỏi Who (người phụ trách). (B) chỉ đích danh nhân sự IT."
  ],
  [
    10,
    "Why hasn't the supplier delivered the office monitors yet?",
    [
      "(A) Severe winter weather delayed transit.",
      "(B) A box of HDMI cables.",
      "(C) No, tomorrow morning."
    ],
    "A",
    "Hỏi Why (lý do). (A) giải thích do thời tiết làm chậm trễ vận chuyển."
  ],
  [
    11,
    "How can employees enroll in the company dental plan?",
    [
      "(A) Log in to the HR intranet portal.",
      "(B) About three hundred dollars.",
      "(C) Twice a year."
    ],
    "A",
    "Hỏi How (cách thức). (A) hướng dẫn các bước đăng nhập cổng HR."
  ],
  [
    12,
    "Would you like me to proofread the quarterly financial statement?",
    [
      "(A) That would be a huge help, thank you.",
      "(B) Yes, the numbers were large.",
      "(C) On page forty-five."
    ],
    "A",
    "Câu đề nghị giúp đỡ. (A) nhận lời cảm ơn lịch sự."
  ],
  [
    13,
    "Could you reserve a taxi for our client arriving at six?",
    [
      "(A) I already booked a ride ten minutes ago.",
      "(B) In the international terminal.",
      "(C) The meeting went very well."
    ],
    "A",
    "Yêu cầu đặt xe. (A) trả lời gián tiếp rằng đã đặt xong rồi."
  ],
  [
    14,
    "Which catering package did the planning committee select?",
    [
      "(A) The Mediterranean buffet option.",
      "(B) About fifty guests attended.",
      "(C) Delicious food, I agree."
    ],
    "A",
    "Hỏi Which package (gói nào). (A) nêu tên gói buffet cụ thể."
  ],
  [
    15,
    "Haven't you submitted your annual leave request yet?",
    [
      "(A) My manager hasn't signed off on it yet.",
      "(B) In the employee lounge.",
      "(C) Next month's schedule."
    ],
    "A",
    "Câu hỏi phủ định. (A) giải thích lý do quản lý chưa ký duyệt."
  ],
  [
    16,
    "Do you prefer the virtual conference or the in-person summit?",
    [
      "(A) The virtual one saves travel time.",
      "(B) Yes, conference rooms are ready.",
      "(C) Tickets cost fifty dollars."
    ],
    "A",
    "Câu hỏi lựa chọn. (A) đưa ra lý do thích họp online hơn."
  ],
  [
    17,
    "Why did the software upgrade take so much longer than expected?",
    [
      "(A) We encountered an unexpected database bug.",
      "(B) Yes, version four is live.",
      "(C) In the computer lab."
    ],
    "A",
    "Hỏi Why (nguyên nhân chậm). (A) giải thích lỗi cơ sở dữ liệu."
  ],
  [
    18,
    "Who designed the cover graphic for our annual product catalog?",
    [
      "(A) Our freelance illustrator in Seoul.",
      "(B) Printed on glossy cardstock.",
      "(C) Next quarter's catalog."
    ],
    "A",
    "Hỏi Who (ai thiết kế). (A) nêu danh tính họa sĩ tự do."
  ],
  [
    19,
    "When can we expect the shipment of raw materials from the port?",
    [
      "(A) The logistics manager said Friday morning.",
      "(B) In twenty large containers.",
      "(C) To manufacture solar panels."
    ],
    "A",
    "Hỏi When (khi nào có hàng). (A) nêu thời gian sáng thứ Sáu."
  ],
  [
    20,
    "Should we order extra chairs for the training seminar, or is twenty enough?",
    [
      "(A) Twenty should be plenty for this group.",
      "(B) The trainer was very engaging.",
      "(C) On the second floor."
    ],
    "A",
    "Câu hỏi lựa chọn số lượng ghế. (A) khẳng định 20 chiếc là đủ."
  ],
  [
    21,
    "Isn't the quarterly budget review scheduled for two o'clock?",
    [
      "(A) Actually, it was moved to three-thirty.",
      "(B) In the conference ledger.",
      "(C) Under five thousand dollars."
    ],
    "A",
    "Xác nhận giờ họp. (A) thông báo giờ dời sang 3:30."
  ],
  [
    22,
    "Where did you file the signed nondisclosure agreements?",
    [
      "(A) In the encrypted legal folder on the server.",
      "(B) With our new consulting client.",
      "(C) Yes, both parties signed."
    ],
    "A",
    "Hỏi Where (file lưu ở đâu). (A) chỉ thư mục bảo mật trên server."
  ],
  [
    23,
    "The air conditioning in room 402 isn't cooling properly.",
    [
      "(A) I'll call building maintenance right away.",
      "(B) Yes, it's quite warm outside today.",
      "(C) Room four hundred and two."
    ],
    "A",
    "Phản ánh sự cố kỹ thuật. (A) đưa ra giải pháp liên hệ ban quản lý."
  ],
  [
    24,
    "What time does the last express train to the airport depart?",
    [
      "(A) At eleven forty-five tonight.",
      "(B) A single ticket costs twelve euros.",
      "(C) From platform number four."
    ],
    "A",
    "Hỏi What time. (A) chỉ thời gian xuất bến 11:45."
  ],
  [
    25,
    "Why is the underground parking facility closed today?",
    [
      "(A) Maintenance crews are resurfacing the asphalt.",
      "(B) Only for company executives.",
      "(C) Park your vehicle over there."
    ],
    "A",
    "Hỏi Why (bãi đỗ xe đóng cửa). (A) giải thích bảo trì đổ nhựa đường."
  ],
  [
    26,
    "How often are the safety valves inspected by technicians?",
    [
      "(A) Every three months without exception.",
      "(B) With high-pressure steam.",
      "(C) Yes, they passed inspection."
    ],
    "A",
    "Hỏi How often (tần suất). (A) trả lời 3 tháng một lần."
  ],
  [
    27,
    "Will the keynote speech be recorded for remote attendees?",
    [
      "(A) Yes, it will be uploaded to our portal.",
      "(B) An experienced guest speaker.",
      "(C) In the main convention hall."
    ],
    "A",
    "Hỏi ghi hình bài phát biểu. (A) xác nhận có và sẽ đăng tải lên web."
  ],
  [
    28,
    "Can you review these inventory figures before the board meeting?",
    [
      "(A) Sure, let me grab my reading glasses.",
      "(B) The meeting begins shortly.",
      "(C) Twenty percent increase."
    ],
    "A",
    "Lời nhờ vả. (A) đồng ý ngay."
  ],
  [
    29,
    "Where can I pick up the badge for the expo tomorrow?",
    [
      "(A) At the pre-registration desk near gate A.",
      "(B) Valid for all three exhibition days.",
      "(C) Yes, I brought my photo ID."
    ],
    "A",
    "Hỏi Where (nhận thẻ hội chợ). (A) chỉ bàn đăng ký trước cổng A."
  ],
  [
    30,
    "The graphic design agency sent over three different brand logos.",
    [
      "(A) Let's schedule a meeting to vote on the best one.",
      "(B) A very reasonable invoice.",
      "(C) The logo was printed clearly."
    ],
    "A",
    "Thông báo đối tác gửi logo. (A) đề xuất họp biểu quyết chọn mẫu."
  ],
  [
    31,
    "Didn't Ms. Kowalski arrange the venue for the retirement dinner?",
    [
      "(A) No, Carlos handled all the reservations.",
      "(B) She retired after thirty years.",
      "(C) At an Italian restaurant downtown."
    ],
    "A",
    "Hỏi xác nhận người đặt tiệc. (A) đính chính Carlos đã làm việc đó."
  ]
];

export const PART_2: ToeicPartDefinition = {
  partNumber: 2,
  title: 'Part 2: Question - Response',
  instructions: 'You will listen to a question or statement and three responses. Select the best response to the question or statement.',
  groups: rawP2.map(item => ({
    id: `mock25-t1-p2-g${item[0]}`,
    part: 2,
    questions: [
      {
        id: `mock25-t1-q${item[0]}`,
        part: 2,
        questionNumber: item[0],
        questionText: item[1],
        options: item[2].map((opt: string) => ({
          label: opt.charAt(1) as 'A' | 'B' | 'C',
          text: opt
        })),
        correctAnswer: item[3] as 'A' | 'B' | 'C',
        transcript: item[1] + '\n' + item[2].join('\n'),
        explanation: item[4],
        tags: ['question-response', 'listening']
      }
    ]
  }))
};
