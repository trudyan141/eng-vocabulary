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
    question: 'Why is there no flour on the shelf?',
    options: [
      "(A) Because it's out of stock.",
      '(B) Those roses smell nice.',
      '(C) No, the other cake.',
    ],
    correct: 'A',
    translation:
      'Hỏi: Tại sao không có bột mì trên kệ?\n(A) Bởi vì nó đã hết hàng.\n(B) Mấy bông hồng đó thơm quá.\n(C) Không, cái bánh kia cơ.',
    explanation: 'Câu hỏi "Why" hỏi nguyên nhân hết bột (flour). Đáp án (A) trả lời "Because it\'s out of stock" (và tránh bẫy đồng âm flour/flower -> roses).',
    tag: 'wh-why',
  },
  {
    qNum: 8,
    question: 'When will the catering company arrive?',
    options: [
      "(A) At 4 o'clock.",
      "(B) That's a delicious flavor.",
      '(C) Many vegetarian options.',
    ],
    correct: 'A',
    translation:
      'Hỏi: Khi nào công ty phục vụ đồ ăn sẽ đến?\n(A) Lúc 4 giờ.\n(B) Đó là một hương vị ngon tuyệt.\n(C) Nhiều món chay lựa chọn.',
    explanation: 'Câu hỏi "When" hỏi thời gian -> Đáp án (A) "At 4 o\'clock".',
    tag: 'wh-when',
  },
  {
    qNum: 9,
    question: "When's the meeting scheduled to start?",
    options: [
      '(A) At a networking event.',
      '(B) I started this job six years ago.',
      '(C) Right after lunch.',
    ],
    correct: 'C',
    translation:
      'Hỏi: Cuộc họp dự kiến bắt đầu lúc nào?\n(A) Tại một sự kiện kết nối.\n(B) Tôi bắt đầu công việc này sáu năm trước.\n(C) Ngay sau bữa trưa.',
    explanation: 'Câu hỏi "When" hỏi thời điểm bắt đầu -> Đáp án (C) "Right after lunch".',
    tag: 'wh-when',
  },
  {
    qNum: 10,
    question: 'How much will the repairs cost?',
    options: [
      '(A) I have two pairs of shoes.',
      '(B) Around $200.',
      '(C) The restaurant downtown.',
    ],
    correct: 'B',
    translation:
      'Hỏi: Chi phí sửa chữa hết bao nhiêu?\n(A) Tôi có hai đôi giày.\n(B) Khoảng 200 đô la.\n(C) Nhà hàng ở trung tâm thành phố.',
    explanation: 'Câu hỏi "How much" hỏi chi phí -> Đáp án (B) "Around $200".',
    tag: 'wh-how',
  },
  {
    qNum: 11,
    question: "You went to the dentist this morning, didn't you?",
    options: [
      "(A) Oh, I've already had breakfast.",
      '(B) Yes, for an annual checkup.',
      "(C) Let's take the bus.",
    ],
    correct: 'B',
    translation:
      'Hỏi: Sáng nay bạn đã đi khám nha sĩ phải không?\n(A) Ồ, tôi đã ăn sáng rồi.\n(B) Vâng, đi khám định kỳ hàng năm.',
    explanation: 'Câu hỏi đuôi xác nhận việc đi nha sĩ -> Đáp án (B) xác nhận "Yes" và nêu lý do.',
    tag: 'tag-question',
  },
  {
    qNum: 12,
    question: 'Where should we put the new printer?',
    options: [
      '(A) In the corner by the stairs.',
      '(B) The third page of the document.',
      '(C) A reusable ink cartridge.',
    ],
    correct: 'A',
    translation:
      'Hỏi: Chúng ta nên đặt chiếc máy in mới ở đâu?\n(A) Ở góc gần cầu thang.\n(B) Trang thứ ba của tài liệu.\n(C) Hộp mực tái sử dụng.',
    explanation: 'Câu hỏi "Where" hỏi vị trí đặt máy in -> Đáp án (A) chỉ địa điểm cụ thể.',
    tag: 'wh-where',
  },
  {
    qNum: 13,
    question: 'What type of plant do you have in your office?',
    options: [
      '(A) Whenever I sit at my desk.',
      '(B) Thanks, I just bought it.',
      "(C) One that doesn't require much water.",
    ],
    correct: 'C',
    translation:
      'Hỏi: Bạn trồng loại cây nào trong văn phòng vậy?\n(A) Bất cứ khi nào tôi ngồi ở bàn.\n(B) Cảm ơn, tôi mới mua nó đấy.\n(C) Một loại cây không cần tưới nhiều nước.',
    explanation: 'Câu hỏi "What type of plant" -> Đáp án (C) dùng đại từ "One" thay thế "a plant".',
    tag: 'wh-what',
  },
  {
    qNum: 14,
    question: 'There was a sale at the furniture store.',
    options: [
      "(A) No, it wasn't in storage.",
      '(B) Did you buy anything?',
      '(C) Some old receipts.',
    ],
    correct: 'B',
    translation:
      'Câu nói: Cửa hàng nội thất vừa có đợt giảm giá.\n(A) Không, nó không ở trong kho.\n(B) Bạn có mua món gì không?\n(C) Một vài hóa đơn cũ.',
    explanation: 'Câu trần thuật về đợt khuyến mãi -> Đáp án (B) hỏi tiếp tự nhiên: "Bạn có mua gì không?".',
    tag: 'statement',
  },
  {
    qNum: 15,
    question: 'Can you show me how to submit a tech help ticket?',
    options: [
      '(A) Let me send you the link.',
      '(B) A broken power cable.',
      '(C) No, over 10 minutes.',
    ],
    correct: 'A',
    translation:
      'Hỏi: Bạn chỉ tôi cách gửi yêu cầu hỗ trợ kỹ thuật được không?\n(A) Để tôi gửi cho bạn đường liên kết nhé.\n(B) Một dây nguồn bị hỏng.\n(C) Không, hơn 10 phút.',
    explanation: 'Câu nhờ hướng dẫn gửi phiếu hỗ trợ -> Đáp án (A) đồng ý giúp bằng cách gửi link.',
    tag: 'request',
  },
  {
    qNum: 16,
    question: 'Where is the power button on this device?',
    options: [
      "(A) I've never used that model before.",
      '(B) €10 per hour.',
      '(C) We charge more for color photographs.',
    ],
    correct: 'A',
    translation:
      'Hỏi: Nút nguồn trên thiết bị này nằm ở đâu?\n(A) Tôi chưa từng dùng mẫu máy đó bao giờ.\n(B) 10 euro mỗi giờ.\n(C) Chúng tôi tính phí cao hơn cho ảnh màu.',
    explanation: 'Đáp án gián tiếp kiểu "I don\'t know": chưa từng sử dụng mẫu máy này nên không rõ vị trí nút.',
    tag: 'wh-where',
  },
  {
    qNum: 17,
    question: 'Do you want to take a walk now or would later be better?',
    options: [
      '(A) A nearby lake.',
      "(B) I'm free to walk now.",
      "(C) No, I don't use a fitness tracker.",
    ],
    correct: 'B',
    translation:
      'Hỏi: Bạn muốn đi dạo ngay bây giờ hay để lát nữa thì tốt hơn?\n(A) Một cái hồ gần đây.\n(B) Bây giờ tôi rảnh để đi dạo đấy.\n(C) Không, tôi không dùng thiết bị theo dõi sức khỏe.',
    explanation: 'Câu hỏi lựa chọn "now or later" -> Đáp án (B) chọn phương án đầu tiên ("now").',
    tag: 'choice-question',
  },
  {
    qNum: 18,
    question: 'I ordered some new equipment for the factory.',
    options: [
      '(A) The news program on channel 10.',
      "(B) Great, I can't wait to use it.",
      '(C) The car dealership.',
    ],
    correct: 'B',
    translation:
      'Câu nói: Tôi đã đặt mua thêm thiết bị mới cho nhà máy.\n(A) Chương trình thời sự trên kênh 10.\n(B) Tuyệt quá, tôi nóng lòng muốn dùng thử nó.',
    explanation: 'Phản hồi tích cực với thông báo đặt thiết bị mới ("equipment" -> "it").',
    tag: 'statement',
  },
  {
    qNum: 19,
    question: "There's a nice place to rent on Mercer Street.",
    options: [
      '(A) I just renewed my current lease.',
      '(B) It was a great show.',
      '(C) A standard rental application.',
    ],
    correct: 'A',
    translation:
      'Câu nói: Có một chỗ cho thuê khá ổn trên đường Mercer.\n(A) Tôi vừa mới gia hạn hợp đồng thuê nhà hiện tại rồi.\n(B) Đó là một buổi diễn tuyệt vời.\n(C) Một đơn xin thuê tiêu chuẩn.',
    explanation: 'Gợi ý chỗ thuê mới -> Đáp án (A) khéo léo cho biết vừa gia hạn hợp đồng chỗ cũ.',
    tag: 'statement',
  },
  {
    qNum: 20,
    question: 'Is the heating system working?',
    options: [
      "(A) Yes, that's my website.",
      '(B) A 5 km run.',
      '(C) I just called maintenance.',
    ],
    correct: 'C',
    translation:
      'Hỏi: Hệ thống sưởi có đang hoạt động không?\n(A) Đúng rồi, đó là trang web của tôi.\n(B) Cuộc chạy bộ 5 km.\n(C) Tôi vừa mới gọi bên bảo trì rồi.',
    explanation: 'Phản hồi gián tiếp ngụ ý hệ thống đang hỏng nên phải gọi đội bảo trì đến xử lý.',
    tag: 'yes-no',
  },
  {
    qNum: 21,
    question: "Isn't the road work in front of city hall finished yet?",
    options: [
      '(A) I just finished my conference presentation.',
      '(B) A lot of traffic in the evening.',
      '(C) No, they still have another month to go.',
    ],
    correct: 'C',
    translation:
      'Hỏi: Công trình sửa đường trước tòa thị chính vẫn chưa xong sao?\n(A) Tôi vừa hoàn thành bài thuyết trình hội nghị.\n(B) Rất đông xe cộ vào buổi tối.\n(C) Chưa, họ vẫn còn phải làm thêm một tháng nữa.',
    explanation: 'Câu hỏi phủ định về tiến độ làm đường -> Đáp án (C) xác nhận chưa xong, còn 1 tháng nữa.',
    tag: 'negative-question',
  },
  {
    qNum: 22,
    question: 'Who will lead the new employee training today?',
    options: [
      "(A) We're using a recorded video.",
      '(B) Yes, right after lunch.',
      '(C) Classroom 124.',
    ],
    correct: 'A',
    translation:
      'Hỏi: Hôm nay ai sẽ phụ trách hướng dẫn buổi đào tạo nhân viên mới?\n(A) Chúng ta sẽ dùng video đã ghi hình sẵn.\n(B) Vâng, ngay sau bữa trưa.\n(C) Phòng học 124.',
    explanation: 'Câu hỏi "Who" trả lời gián tiếp là không có người trực tiếp hướng dẫn mà dùng video thu sẵn.',
    tag: 'wh-who',
  },
  {
    qNum: 23,
    question: 'Is the safety inspection scheduled for this month or next month?',
    options: [
      '(A) I thought I saved the file.',
      '(B) The factory supervisor.',
      "(C) It's this Wednesday.",
    ],
    correct: 'C',
    translation:
      'Hỏi: Đợt kiểm tra an toàn được lên lịch vào tháng này hay tháng sau?\n(A) Tôi tưởng mình đã lưu tệp rồi chứ.\n(B) Giám sát nhà máy.\n(C) Vào thứ Tư tuần này.',
    explanation: 'Câu hỏi lựa chọn thời điểm -> Đáp án (C) chốt cụ thể là thứ Tư tuần này.',
    tag: 'choice-question',
  },
  {
    qNum: 24,
    question: 'When is the harvest festival taking place?',
    options: [
      "(A) It's a week from tomorrow.",
      '(B) Sure, I can take it.',
      '(C) The park next to the art museum.',
    ],
    correct: 'A',
    translation:
      'Hỏi: Lễ hội thu hoạch sẽ diễn ra khi nào?\n(A) Một tuần kể từ ngày mai.\n(B) Chắc chắn rồi, tôi cầm giúp được.\n(C) Công viên cạnh bảo tàng nghệ thuật.',
    explanation: 'Câu hỏi "When" -> Đáp án (A) chỉ thời điểm "a week from tomorrow".',
    tag: 'wh-when',
  },
  {
    qNum: 25,
    question: 'Was your new laptop expensive?',
    options: [
      '(A) Do you have a new password?',
      '(B) I had a discount coupon.',
      '(C) On top of the cabinet.',
    ],
    correct: 'B',
    translation:
      'Hỏi: Chiếc laptop mới của bạn có đắt không?\n(A) Bạn có mật khẩu mới chưa?\n(B) Tôi có phiếu giảm giá.',
    explanation: 'Câu hỏi Yes/No về giá -> Đáp án (B) trả lời gián tiếp nhờ có mã giảm giá nên không quá đắt.',
    tag: 'yes-no',
  },
  {
    qNum: 26,
    question: "Why don't we go on our camping trip next weekend?",
    options: [
      '(A) Yes, that table lamp is quite nice.',
      '(B) Should we go left or right?',
      '(C) I have a performance scheduled with my band.',
    ],
    correct: 'C',
    translation:
      'Hỏi: Sao chúng ta không đi cắm trại vào cuối tuần tới nhỉ?\n(A) Vâng, cái đèn bàn đó khá đẹp.\n(B) Chúng ta nên rẽ trái hay phải?\n(C) Tôi có lịch biểu diễn với ban nhạc của mình rồi.',
    explanation: 'Đề nghị đi chơi -> Đáp án (C) từ chối khéo vì đã có lịch biểu diễn bận.',
    tag: 'suggestion',
  },
  {
    qNum: 27,
    question: "The workshop for this afternoon was postponed, wasn't it?",
    options: [
      '(A) At the post office.',
      "(B) I haven't checked my email.",
      '(C) A ticket for 2:00 please.',
    ],
    correct: 'B',
    translation:
      'Hỏi: Buổi hội thảo chiều nay bị hoãn rồi phải không?\n(A) Ở bưu điện.\n(B) Tôi vẫn chưa kiểm tra email.',
    explanation: 'Đáp án gián tiếp kiểu chưa check email nên chưa xác nhận được tin hoãn.',
    tag: 'tag-question',
  },
  {
    qNum: 28,
    question: 'How were our production figures last month?',
    options: [
      '(A) They produce electric cars.',
      '(B) 9:00 in the morning.',
      '(C) We were closed down for a week.',
    ],
    correct: 'C',
    translation:
      'Hỏi: Số liệu sản xuất tháng trước của chúng ta thế nào?\n(A) Họ sản xuất xe ô tô điện.\n(B) 9 giờ sáng.\n(C) Chúng tôi đã phải đóng cửa mất một tuần.',
    explanation: 'Câu hỏi về kết quả sản xuất tháng trước -> Đáp án (C) nêu lý do bị sụt giảm do đóng cửa 1 tuần.',
    tag: 'wh-how',
  },
  {
    qNum: 29,
    question: 'When can I see the speech therapist?',
    options: [
      '(A) A 1-hour session.',
      '(B) Just a microphone.',
      '(C) How about tomorrow afternoon?',
    ],
    correct: 'C',
    translation:
      'Hỏi: Khi nào tôi có thể gặp chuyên viên trị liệu ngôn ngữ?\n(A) Một buổi kéo dài 1 tiếng.\n(B) Chỉ cần một chiếc micro.\n(C) Chiều ngày mai thì sao?',
    explanation: 'Câu hỏi "When" -> Đáp án (C) gợi ý lịch hẹn vào chiều mai.',
    tag: 'wh-when',
  },
  {
    qNum: 30,
    question: "Aren't you picking up the clients from the airport?",
    options: [
      '(A) A product demonstration.',
      '(B) No, I believe Tomiko is doing that.',
      '(C) He prefers an aisle seat.',
    ],
    correct: 'B',
    translation:
      'Hỏi: Không phải bạn sẽ đi đón khách hàng ở sân bay sao?\n(A) Một buổi giới thiệu sản phẩm.\n(B) Không, tôi nghĩ là Tomiko sẽ làm việc đó.\n(C) Anh ấy thích ghế cạnh lối đi hơn.',
    explanation: 'Câu hỏi phủ định -> Đáp án (B) đính chính rằng Tomiko phụ trách đón khách.',
    tag: 'negative-question',
  },
  {
    qNum: 31,
    question: 'How was your morning client meeting?',
    options: [
      "(A) It's great to meet you.",
      '(B) No, over in conference room two.',
      '(C) The contract is now officially signed.',
    ],
    correct: 'C',
    translation:
      'Hỏi: Cuộc họp với khách hàng sáng nay của bạn thế nào?\n(A) Rất vui được gặp bạn.\n(B) Không, ở phòng họp số hai kia.\n(C) Hợp đồng hiện đã được ký kết chính thức rồi.',
    explanation: 'Câu hỏi đánh giá kết quả cuộc họp -> Đáp án (C) báo tin vui hợp đồng đã ký xong.',
    tag: 'wh-how',
  },
];

export const PART_2: ToeicPartDefinition = {
  partNumber: 2,
  title: 'Part 2: Question - Response',
  instructions:
    'You will hear a question or statement and three responses spoken in English. They will not be printed in your test book and will be spoken only once. Select the best response to the question or statement.',
  groups: rawP2.map((item) => ({
    id: `ets24-t3-p2-g${item.qNum}`,
    part: 2,
    questions: [
      {
        id: `ets24-t3-q${item.qNum}`,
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
