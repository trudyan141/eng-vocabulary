import type { ToeicPartDefinition } from '@/types/toeic';

const rawP2: {
  qNum: number;
  question: string;
  options: [string, string, string];
  correct: 'A' | 'B' | 'C';
  translation: string;
  explanation: string;
  tag: string;
}[] = [
  {
    qNum: 7,
    question: 'Have the machines on the factory floor been cleaned?',
    options: [
      '(A) No, not yet.',
      "(B) It's in the shipping container.",
      '(C) I just put it in the trash bin.',
    ],
    correct: 'A',
    translation:
      'Hỏi: Máy móc trên sàn nhà xưởng đã được vệ sinh chưa?\n(A) Chưa, vẫn chưa.\n(B) Nó ở trong thùng vận chuyển.\n(C) Tôi vừa bỏ nó vào thùng rác.',
    explanation: 'Câu hỏi Yes/No về tiến độ vệ sinh máy móc. Đáp án (A) trả lời trực tiếp "No, not yet".',
    tag: 'yes-no',
  },
  {
    qNum: 8,
    question: 'How much will the budget increase next year?',
    options: [
      '(A) About 10 percent.',
      '(B) Three hours, I think.',
      "(C) At the bank's main branch.",
    ],
    correct: 'A',
    translation:
      'Hỏi: Ngân sách năm tới sẽ tăng bao nhiêu?\n(A) Khoảng 10 phần trăm.\n(B) Ba tiếng, tôi nghĩ vậy.\n(C) Tại chi nhánh chính của ngân hàng.',
    explanation: 'Câu hỏi "How much" hỏi mức tăng ngân sách. Đáp án (A) nêu rõ tỉ lệ phần trăm.',
    tag: 'wh-how',
  },
  {
    qNum: 9,
    question: "You're going to water the plants before you leave, aren't you?",
    options: [
      '(A) I walked the whole way.',
      '(B) Yes, right after lunch.',
      '(C) In the break room.',
    ],
    correct: 'B',
    translation:
      'Hỏi: Bạn sẽ tưới cây trước khi rời đi phải không?\n(A) Tôi đã đi bộ cả quãng đường.\n(B) Vâng, ngay sau bữa trưa.\n(C) Trong phòng nghỉ.',
    explanation: 'Câu hỏi đuôi xác nhận hành động sắp làm. Đáp án (B) đồng ý và nêu thời điểm cụ thể.',
    tag: 'tag-question',
  },
  {
    qNum: 10,
    question: "Aren't you going to schedule an eye doctor appointment?",
    options: [
      '(A) Those glasses look nice on you.',
      '(B) I already scheduled one.',
      '(C) The seminar is three days long.',
    ],
    correct: 'B',
    translation:
      'Hỏi: Bạn không định đặt lịch hẹn với bác sĩ mắt sao?\n(A) Cặp kính đó hợp với bạn đấy.\n(B) Tôi đã đặt lịch rồi.\n(C) Hội thảo kéo dài ba ngày.',
    explanation: 'Câu hỏi phủ định nhắc đặt lịch hẹn. Đáp án (B) phản hồi đã đặt rồi.',
    tag: 'negative-question',
  },
  {
    qNum: 11,
    question: "I'm going to try to fix this printer.",
    options: [
      "(A) You're right. It doesn't fit.",
      '(B) Double-sided copies.',
      '(C) Are you sure it can be repaired?',
    ],
    correct: 'C',
    translation:
      'Câu nói: Tôi sẽ thử sửa chiếc máy in này.\n(A) Bạn đúng rồi. Nó không vừa.\n(B) Bản sao hai mặt.\n(C) Bạn có chắc là nó sửa được không?',
    explanation: 'Câu trần thuật về ý định sửa máy. Đáp án (C) đặt câu hỏi phản hồi hợp lý ("repaired" đồng nghĩa "fix").',
    tag: 'statement',
  },
  {
    qNum: 12,
    question: 'What should we do with these brochures?',
    options: [
      '(A) A trip to the seashore.',
      '(B) Yes, I found it already.',
      "(C) I'll leave them at the front desk.",
    ],
    correct: 'C',
    translation:
      'Hỏi: Chúng ta nên làm gì với những cuốn tờ rơi này?\n(A) Một chuyến đi ra bờ biển.\n(B) Vâng, tôi tìm thấy rồi.\n(C) Tôi sẽ để chúng ở quầy lễ tân.',
    explanation: 'Câu hỏi "What should we do" về cách xử lý tờ rơi ("these brochures" -> "them").',
    tag: 'wh-what',
  },
  {
    qNum: 13,
    question: 'Has the policy meeting been rescheduled?',
    options: [
      '(A) We have lots of desk calendar designs.',
      "(B) Yes, it's happening tomorrow instead.",
      '(C) This soup I ordered is delicious.',
    ],
    correct: 'B',
    translation:
      'Hỏi: Cuộc họp về chính sách đã được dời lịch chưa?\n(A) Chúng tôi có nhiều mẫu lịch để bàn.\n(B) Rồi, thay vào đó cuộc họp sẽ diễn ra vào ngày mai.',
      explanation: 'Câu hỏi Yes/No về việc đổi lịch họp. Đáp án (B) xác nhận "Yes" và nêu ngày mới.',
    tag: 'yes-no',
  },
  {
    qNum: 14,
    question: "Why don't we stop by the office cafeteria on our way to the workshop?",
    options: [
      '(A) Sure, we have time for that.',
      '(B) A full-service buffet.',
      '(C) The topic is professional networking.',
    ],
    correct: 'A',
    translation:
      'Hỏi: Sao chúng ta không ghé qua căng-tin văn phòng trên đường đến hội thảo?\n(A) Chắc chắn rồi, chúng ta còn thời gian cho việc đó.\n(B) Một bữa tiệc tự chọn phục vụ đầy đủ.\n(C) Chủ đề là kết nối mạng lưới nghề nghiệp.',
    explanation: 'Câu đề nghị "Why don\'t we...". Đáp án (A) đồng ý và giải thích còn đủ thời gian.',
    tag: 'suggestion',
  },
  {
    qNum: 15,
    question: 'Have you tried our famous pasta dish?',
    options: [
      '(A) We need a table for five.',
      '(B) Yes, it was delicious.',
      "(C) I'll try to make it on time.",
    ],
    correct: 'B',
    translation:
      'Hỏi: Bạn đã thử món mì Ý nổi tiếng của chúng tôi chưa?\n(A) Chúng tôi cần bàn cho năm người.\n(B) Rồi, nó rất ngon.',
    explanation: 'Câu hỏi trải nghiệm ăn món pasta. Đáp án (B) khen món ăn ngon ("delicious").',
    tag: 'yes-no',
  },
  {
    qNum: 16,
    question: "Who's the opening act at tonight's concert?",
    options: [
      '(A) Could you turn up the volume?',
      '(B) A jazz singer from France.',
      '(C) The position has been filled.',
    ],
    correct: 'B',
    translation:
      'Hỏi: Ai là người biểu diễn mở màn tại buổi hòa nhạc tối nay?\n(A) Bạn tăng âm lượng lên được không?\n(B) Một ca sĩ nhạc jazz đến từ Pháp.\n(C) Vị trí đó đã được tuyển xong.',
    explanation: 'Câu hỏi "Who" hỏi nghệ sĩ mở màn. Đáp án (B) chỉ danh tính ca sĩ.',
    tag: 'wh-who',
  },
  {
    qNum: 17,
    question: 'When do the product demonstrations start?',
    options: [
      '(A) The schedule was emailed last Friday.',
      '(B) Some innovative features.',
      '(C) In room 202, I think.',
    ],
    correct: 'A',
    translation:
      'Hỏi: Khi nào buổi giới thiệu sản phẩm bắt đầu?\n(A) Lịch trình đã được gửi qua email thứ Sáu tuần trước.\n(B) Một số tính năng đổi mới.\n(C) Ở phòng 202, tôi nghĩ vậy.',
    explanation: 'Câu hỏi "When" trả lời gián tiếp bằng cách chỉ nơi xem lịch trình ("The schedule was emailed").',
    tag: 'wh-when',
  },
  {
    qNum: 18,
    question: "I tried updating the website, but it didn't work.",
    options: [
      '(A) That date works for me.',
      '(B) Usually our online reviews.',
      '(C) Just send me the changes you want.',
    ],
    correct: 'C',
    translation:
      'Câu nói: Tôi đã thử cập nhật trang web nhưng không được.\n(A) Ngày đó hợp với tôi.\n(B) Thường là các đánh giá trực tuyến của chúng tôi.\n(C) Cứ gửi cho tôi những thay đổi bạn muốn nhé.',
    explanation: 'Phản hồi đề nghị hỗ trợ chỉnh sửa trang web thay cho người nói.',
    tag: 'statement',
  },
  {
    qNum: 19,
    question: 'Did you hire a new welding specialist?',
    options: [
      "(A) The part's back-ordered.",
      '(B) Yes, he starts tomorrow.',
      '(C) No, it should be higher.',
    ],
    correct: 'B',
    translation:
      'Hỏi: Bạn đã tuyển được chuyên viên hàn mới chưa?\n(A) Linh kiện đang bị đặt hàng trễ.\n(B) Rồi, anh ấy bắt đầu làm từ ngày mai.\n(C) Không, nó nên cao hơn.',
    explanation: 'Đáp án (B) trả lời trực tiếp "Yes" và nêu ngày nhận việc. (A) & (C) bẫy đồng âm "hire/higher".',
    tag: 'yes-no',
  },
  {
    qNum: 20,
    question: 'How was the color palette for the lobby chosen?',
    options: [
      '(A) Blue and orange.',
      '(B) It was fine, thanks.',
      "(C) I wasn't involved.",
    ],
    correct: 'C',
    translation:
      'Hỏi: Bảng màu cho khu vực sảnh đã được chọn như thế nào?\n(A) Xanh dương và cam.\n(B) Ổn lắm, cảm ơn.\n(C) Tôi không tham gia vào việc đó.',
    explanation: 'Câu hỏi "How" trả lời gián tiếp kiểu TOEIC: người nghe không tham gia nên không rõ.',
    tag: 'wh-how',
  },
  {
    qNum: 21,
    question: 'When are we ordering more supplies for the office?',
    options: [
      '(A) In the storage closet.',
      '(B) Next week on Monday.',
      '(C) The new desk looks great.',
    ],
    correct: 'B',
    translation:
      'Hỏi: Khi nào chúng ta đặt thêm văn phòng phẩm cho văn phòng?\n(A) Trong tủ chứa đồ.\n(B) Thứ Hai tuần sau.\n(C) Chiếc bàn mới trông rất đẹp.',
    explanation: 'Câu hỏi "When" -> Đáp án (B) chỉ rõ ngày đặt hàng "Next week on Monday".',
    tag: 'wh-when',
  },
  {
    qNum: 22,
    question: 'The battery for the water pump is going to be solar-powered, right?',
    options: [
      "(A) We're still in the planning stages.",
      '(B) $140 per year.',
      "(C) Yes, I'd love a glass of water.",
    ],
    correct: 'A',
    translation:
      'Hỏi: Pin cho máy bơm nước sẽ chạy bằng năng lượng mặt trời đúng không?\n(A) Chúng tôi vẫn đang trong giai đoạn lập kế hoạch.\n(B) 140 đô mỗi năm.\n(C) Vâng, tôi muốn xin một ly nước.',
    explanation: 'Câu trả lời gián tiếp cho biết chưa chốt phương án vì đang ở bước lên kế hoạch.',
    tag: 'tag-question',
  },
  {
    qNum: 23,
    question: 'Where can I buy a charger for this laptop?',
    options: [
      "(A) Around three o'clock.",
      '(B) I can order one for you.',
      '(C) A limited return policy.',
    ],
    correct: 'B',
    translation:
      'Hỏi: Tôi có thể mua bộ sạc cho chiếc laptop này ở đâu?\n(A) Khoảng ba giờ.\n(B) Tôi có thể đặt mua giúp bạn một cái.',
    explanation: 'Câu hỏi "Where" nhưng người nghe đề nghị giúp đặt mua hộ -> đáp án đúng theo ngữ cảnh.',
    tag: 'wh-where',
  },
  {
    qNum: 24,
    question: 'Do I need to reserve a meeting room?',
    options: [
      '(A) Yes, let me show you how.',
      '(B) The service is good.',
      '(C) My slide presentation.',
    ],
    correct: 'A',
    translation:
      'Hỏi: Tôi có cần đặt trước phòng họp không?\n(A) Có, để tôi chỉ bạn cách đặt.\n(B) Dịch vụ rất tốt.\n(C) Bài thuyết trình slide của tôi.',
    explanation: 'Đáp án (A) xác nhận "Yes" và hướng dẫn cách đặt phòng.',
    tag: 'yes-no',
  },
  {
    qNum: 25,
    question: "When's the new department director supposed to start?",
    options: [
      "(A) It's an hour long.",
      "(B) Ms. Pavlova isn't retiring for several weeks.",
      "(C) No, that department's upstairs.",
    ],
    correct: 'B',
    translation:
      'Hỏi: Khi nào trưởng phòng mới dự kiến bắt đầu làm việc?\n(A) Nó dài một tiếng.\n(B) Bà Pavlova phải vài tuần nữa mới nghỉ hưu.\n(C) Không, phòng ban đó ở tầng trên.',
    explanation: 'Đáp án gián tiếp (B): trưởng phòng hiện tại chưa nghỉ hưu trong vài tuần tới nên chưa bắt đầu ngay.',
    tag: 'wh-when',
  },
  {
    qNum: 26,
    question: 'Should I deliver these pizzas or will you?',
    options: [
      "(A) No thanks, I'm not hungry.",
      '(B) $10 for two.',
      "(C) They're being picked up.",
    ],
    correct: 'C',
    translation:
      'Hỏi: Tôi nên đi giao mấy chiếc pizza này hay bạn sẽ đi?\n(A) Không cảm ơn, tôi không đói.\n(B) 10 đô hai chiếc.\n(C) Khách sẽ tự đến lấy chúng.',
    explanation: 'Câu hỏi lựa chọn A hay B -> Đáp án (C) đưa ra phương án thứ ba ("đến lấy trực tiếp").',
    tag: 'choice-question',
  },
  {
    qNum: 27,
    question: "This month's shipment schedule has been revised.",
    options: [
      "(A) I couldn't find them either.",
      '(B) Which dates have been changed?',
      '(C) $2 per pound.',
    ],
    correct: 'B',
    translation:
      'Câu nói: Lịch giao hàng tháng này đã được điều chỉnh lại.\n(A) Tôi cũng không tìm thấy chúng.\n(B) Những ngày nào đã bị thay đổi vậy?\n(C) 2 đô mỗi pound.',
    explanation: 'Hỏi tiếp thông tin chi tiết về những ngày bị sửa đổi ("revised" -> "changed").',
    tag: 'statement',
  },
  {
    qNum: 28,
    question: 'How much will the repairs cost?',
    options: [
      '(A) The work is covered under the warranty plan.',
      "(B) Yes, it's also available in red.",
      '(C) In about two weeks.',
    ],
    correct: 'A',
    translation:
      'Hỏi: Chi phí sửa chữa sẽ hết bao nhiêu?\n(A) Việc sửa chữa được bảo hành chi trả theo gói bảo hành.\n(B) Vâng, nó cũng có màu đỏ.\n(C) Khoảng hai tuần nữa.',
    explanation: 'Câu hỏi giá cả ("How much") được trả lời gián tiếp là nằm trong chế độ bảo hành (không mất phí).',
    tag: 'wh-how',
  },
  {
    qNum: 29,
    question: "Why don't we provide more samples of the wallpaper patterns?",
    options: [
      '(A) The newspaper is delivered daily.',
      '(B) An interior design course.',
      '(C) There are plenty in the binders.',
    ],
    correct: 'C',
    translation:
      'Hỏi: Sao chúng ta không cung cấp thêm mẫu họa tiết giấy dán tường?\n(A) Báo được giao hàng ngày.\n(B) Một khóa học thiết kế nội thất.\n(C) Trong các tập hồ sơ đã có rất nhiều rồi.',
    explanation: 'Đề nghị thêm mẫu giấy -> Đáp án (C) từ chối khéo vì đã có sẵn nhiều trong tập hồ sơ.',
    tag: 'suggestion',
  },
  {
    qNum: 30,
    question: 'Can you give me a tour of the property this afternoon?',
    options: [
      "(A) Sorry, I won't have time until tomorrow.",
      '(B) It has a very modern design.',
      '(C) A house on Maple Street.',
    ],
    correct: 'A',
    translation:
      'Hỏi: Chiều nay bạn dẫn tôi đi tham quan căn nhà được không?\n(A) Xin lỗi, phải đến ngày mai tôi mới có thời gian.\n(B) Nó có thiết kế rất hiện đại.\n(C) Một ngôi nhà trên đường Maple.',
    explanation: 'Lời nhờ từ chối lịch sự kèm lý do bận đến ngày mai.',
    tag: 'request',
  },
  {
    qNum: 31,
    question: "Who's scheduled to test the product today?",
    options: [
      "(A) We're waiting for confirmation.",
      "(B) It's a great album, right?",
      '(C) About six weeks ago.',
    ],
    correct: 'A',
    translation:
      'Hỏi: Hôm nay ai được phân công kiểm thử sản phẩm?\n(A) Chúng tôi đang chờ xác nhận.\n(B) Đó là một album hay đúng không?\n(C) Khoảng sáu tuần trước.',
    explanation: 'Câu hỏi "Who" trả lời gián tiếp bằng trạng thái đang chờ xác nhận.',
    tag: 'wh-who',
  },
];

export const PART_2: ToeicPartDefinition = {
  partNumber: 2,
  title: 'Part 2: Question - Response',
  instructions:
    'You will hear a question or statement and three responses spoken in English. They will not be printed in your test book and will be spoken only once. Select the best response to the question or statement.',
  groups: rawP2.map((item) => ({
    id: `ets24-t2-p2-g${item.qNum}`,
    part: 2,
    questions: [
      {
        id: `ets24-t2-q${item.qNum}`,
        part: 2,
        questionNumber: item.qNum,
        questionText: item.question,
        options: item.options.map((opt) => ({
          label: opt.charAt(1) as 'A' | 'B' | 'C',
          text: opt,
        })),
        correctAnswer: item.correct,
        transcript: `${item.question}\n${item.options.join('\n')}`,
        vietnameseTranslation: item.translation,
        explanation: item.explanation,
        tags: ['question-response', 'part2', item.tag],
      },
    ],
  })),
};
