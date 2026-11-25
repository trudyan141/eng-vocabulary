import type { ToeicPartDefinition } from '@/types/toeic';

const rawP2: [number, string, string[], 'A' | 'B' | 'C', string][] = [
  [
    7,
    "Where will the upcoming leadership symposium be hosted?",
    [
      "(A) At the downtown convention center.",
      "(B) Yes, around 10:00 AM.",
      "(C) To discuss corporate strategy."
    ],
    "A",
    "Hỏi Where (nơi chốn) -> Đáp án (A) chỉ địa điểm tổ chức."
  ],
  [
    8,
    "When is the revised marketing budget due to the director?",
    [
      "(A) By next Tuesday afternoon.",
      "(B) In the graphics studio.",
      "(C) Ms. Davis signed it."
    ],
    "A",
    "Hỏi When (thời gian) -> (A) nêu thời điểm hạn chót."
  ],
  [
    9,
    "Who is scheduled to inspect the factory air filtration unit?",
    [
      "(A) Mr. Patel from maintenance.",
      "(B) For about three hours.",
      "(C) Yes, it runs quietly."
    ],
    "A",
    "Hỏi Who (người phụ trách) -> (A) chỉ danh tính kỹ thuật viên."
  ],
  [
    10,
    "Why was the quarterly sales briefing postponed?",
    [
      "(A) The regional manager missed his connection.",
      "(B) On the fifth floor conference suite.",
      "(C) Yes, quarterly profits were up."
    ],
    "A",
    "Hỏi Why (nguyên nhân hoãn) -> (A) giải thích do lỡ chuyến bay."
  ],
  [
    11,
    "How can new employees register for health insurance benefits?",
    [
      "(A) Through the employee portal online.",
      "(B) Approximately five hundred dollars.",
      "(C) Every two weeks."
    ],
    "A",
    "Hỏi How (cách đăng ký) -> (A) hướng dẫn vào cổng thông tin nội bộ."
  ],
  [
    12,
    "Would you like me to review the financial statement before sending?",
    [
      "(A) That would be greatly appreciated.",
      "(B) Yes, thirty copies were made.",
      "(C) On page fifteen."
    ],
    "A",
    "Câu đề nghị giúp đỡ -> (A) nhận lời cảm ơn lịch sự."
  ],
  [
    13,
    "Could you please reserve a rideshare for the client arriving at noon?",
    [
      "(A) I already scheduled one twenty minutes ago.",
      "(B) At terminal three baggage claim.",
      "(C) The meeting was successful."
    ],
    "A",
    "Yêu cầu đặt xe -> (A) phản hồi đã chủ động đặt trước."
  ],
  [
    14,
    "Which vendor did the committee select for office catering?",
    [
      "(A) The local Mediterranean bistro.",
      "(B) Around forty attendees.",
      "(C) Yes, the meal was delicious."
    ],
    "A",
    "Hỏi Which vendor -> (A) chỉ nhà hàng bistro được chọn."
  ],
  [
    15,
    "Haven't you submitted the travel expense reimbursement yet?",
    [
      "(A) I am still waiting for the hotel invoice.",
      "(B) In the travel department.",
      "(C) Next month's schedule."
    ],
    "A",
    "Câu hỏi phủ định -> (A) giải thích lý do chờ hóa đơn."
  ],
  [
    16,
    "Do you prefer participating online or attending the event in person?",
    [
      "(A) Online saves two hours of commuting.",
      "(B) Yes, rooms are prepared.",
      "(C) Twenty dollars per ticket."
    ],
    "A",
    "Câu hỏi lựa chọn -> (A) đưa ra lý do tham gia online."
  ],
  [
    17,
    "Why did the software migration take until midnight?",
    [
      "(A) We encountered an unexpected database conflict.",
      "(B) Version four point two.",
      "(C) In the technology laboratory."
    ],
    "A",
    "Hỏi Why -> (A) giải thích lỗi xung đột cơ sở dữ liệu."
  ],
  [
    18,
    "Who designed the promotional banner for our product launch?",
    [
      "(A) Our freelance designer in Vancouver.",
      "(B) High-resolution cardstock.",
      "(C) During the autumn campaign."
    ],
    "A",
    "Hỏi Who -> (A) nêu người thiết kế đồ họa."
  ],
  [
    19,
    "When can we expect the delivery of replacement hardware?",
    [
      "(A) The courier confirmed Thursday morning.",
      "(B) Inside thirty wooden crates.",
      "(C) To upgrade our server speeds."
    ],
    "A",
    "Hỏi When -> (A) nêu thời gian sáng thứ Năm."
  ],
  [
    20,
    "Should we order extra seating, or is thirty chairs enough?",
    [
      "(A) Thirty will easily accommodate everyone.",
      "(B) The trainer spoke very clearly.",
      "(C) Near the elevator entrance."
    ],
    "A",
    "Câu hỏi lựa chọn -> (A) xác nhận 30 ghế là đủ."
  ],
  [
    21,
    "Isn't the project status review scheduled for two o'clock?",
    [
      "(A) Actually, it was shifted to three-thirty.",
      "(B) In the project binder.",
      "(C) Under five thousand dollars."
    ],
    "A",
    "Hỏi xác nhận giờ -> (A) thông báo giờ dời sang 3:30."
  ],
  [
    22,
    "Where did you save the signed nondisclosure contract?",
    [
      "(A) In the encrypted client archive folder.",
      "(B) With our legal advisor.",
      "(C) Both executives approved."
    ],
    "A",
    "Hỏi Where -> (A) chỉ thư mục lưu trữ bảo mật."
  ],
  [
    23,
    "The temperature control in room 305 seems faulty.",
    [
      "(A) I'll contact facility services right away.",
      "(B) Yes, it is warm outside today.",
      "(C) Third room on the left."
    ],
    "A",
    "Phản ánh sự cố -> (A) đưa ra giải pháp liên hệ bảo trì."
  ],
  [
    24,
    "What time does the last shuttle to the airport leave?",
    [
      "(A) At eleven-thirty tonight.",
      "(B) Tickets cost ten dollars.",
      "(C) From terminal bay four."
    ],
    "A",
    "Hỏi What time -> (A) trả lời giờ xe chạy 11:30."
  ],
  [
    25,
    "Why is the underground parking facility closed today?",
    [
      "(A) Workers are resurfacing the driveway.",
      "(B) Only for senior executives.",
      "(C) You can park along the curb."
    ],
    "A",
    "Hỏi Why -> (A) giải thích lý do trải lại nhựa đường."
  ],
  [
    26,
    "How often are the security cameras checked by technicians?",
    [
      "(A) Once every month.",
      "(B) High definition footage.",
      "(C) Yes, they passed inspection."
    ],
    "A",
    "Hỏi How often -> (A) trả lời tần suất mỗi tháng 1 lần."
  ],
  [
    27,
    "Will the guest lecture be recorded for remote staff?",
    [
      "(A) Yes, it will be posted on the intranet.",
      "(B) An experienced researcher.",
      "(C) In room B20."
    ],
    "A",
    "Hỏi ghi hình bài giảng -> (A) xác nhận có đăng lên intranet."
  ],
  [
    28,
    "Can you verify these quarterly inventory numbers before five?",
    [
      "(A) Sure, let me open the spreadsheet now.",
      "(B) The meeting begins shortly.",
      "(C) A ten percent increase."
    ],
    "A",
    "Lời nhờ vả -> (A) đồng ý mở file kiểm tra ngay."
  ],
  [
    29,
    "Where can visitors pick up their guest badges?",
    [
      "(A) At the reception desk in the front lobby.",
      "(B) Valid for all three exhibition days.",
      "(C) Yes, I brought my photo ID."
    ],
    "A",
    "Hỏi Where -> (A) chỉ quầy lễ tân sảnh chính."
  ],
  [
    30,
    "The advertising agency sent over three concept designs.",
    [
      "(A) Let's review them at our morning meeting.",
      "(B) A reasonable billing rate.",
      "(C) The logo is legible."
    ],
    "A",
    "Thông báo -> (A) đề xuất mở ra xem trong buổi họp sáng."
  ],
  [
    31,
    "Didn't Ms. Kowalski reserve the banquet room for the team dinner?",
    [
      "(A) No, Marco handled all the reservations.",
      "(B) She worked here for ten years.",
      "(C) At an Italian trattoria downtown."
    ],
    "A",
    "Hỏi xác nhận người đặt tiệc -> (A) giải thích Marco đã làm."
  ]
];

export const PART_2: ToeicPartDefinition = {
  partNumber: 2,
  title: 'Part 2: Question - Response',
  instructions: 'You will listen to a question or statement and three responses. Select the best response to the question or statement.',
  groups: rawP2.map(item => ({
    id: 'hacker25-t1-p2-g' + item[0],
    part: 2,
    questions: [
      {
        id: 'hacker25-t1-q' + item[0],
        part: 2,
        questionNumber: item[0],
        questionText: item[1],
        options: item[2].map(opt => ({
          label: opt.charAt(1) as 'A' | 'B' | 'C',
          text: opt
        })),
        correctAnswer: item[3],
        transcript: item[1] + '\n' + item[2].join('\n'),
        explanation: item[4],
        tags: ['question-response', 'part2']
      }
    ]
  }))
};
