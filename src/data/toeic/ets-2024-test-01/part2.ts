import type { ToeicPartDefinition } from '@/types/toeic';

const rawPart2Data: {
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
    question: "How old is this building?",
    options: ["(A) To ship some materials.", "(B) About ten years old.", "(C) Company offices, I think."],
    correct: "B",
    translation: "Hỏi: Tòa nhà này bao nhiêu tuổi rồi?\n(A) Để vận chuyển một số vật liệu.\n(B) Khoảng mười năm tuổi.\n(C) Văn phòng công ty, tôi nghĩ vậy.",
    explanation: "Câu hỏi 'How old' hỏi về tuổi/niên hạn. Đáp án (B) nêu rõ khoảng thời gian cụ thể: Khoảng 10 năm.",
    tag: "wh-how"
  },
  {
    qNum: 8,
    question: "Can you come to my jazz performance tonight?",
    options: ["(A) I'm sorry, I was late for the meeting.", "(B) Mostly just local musicians.", "(C) Sure, I'll be there."],
    correct: "C",
    translation: "Hỏi: Bạn có thể đến buổi biểu diễn nhạc jazz của tôi tối nay không?\n(A) Tôi xin lỗi, tôi đã đến muộn cuộc họp.\n(B) Hầu như chỉ là các nhạc sĩ địa phương.\n(C) Chắc chắn rồi, tôi sẽ đến.",
    explanation: "Câu hỏi lời mời 'Can you come...'. Đáp án (C) đồng ý tham dự: 'Sure, I'll be there'.",
    tag: "invitation"
  },
  {
    qNum: 9,
    question: "Which apartment submitted a work order?",
    options: ["(A) It's what you did for a living.", "(B) Submit your assignment here.", "(C) It came from the tenants in B23."],
    correct: "C",
    translation: "Hỏi: Căn hộ nào đã gửi yêu cầu sửa chữa?\n(A) Đó là công việc kiếm sống của bạn.\n(B) Nộp bài tập của bạn ở đây.\n(C) Nó đến từ những người thuê ở phòng B23.",
    explanation: "Câu hỏi 'Which apartment' hỏi về căn hộ nào. Đáp án (C) chỉ rõ yêu cầu đến từ căn hộ B23.",
    tag: "wh-which"
  },
  {
    qNum: 10,
    question: "Will you contact the vendor about changing our delivery date?",
    options: ["(A) Of course, I'll take care of it.", "(B) An email receipt.", "(C) Could I get change for a dollar?"],
    correct: "A",
    translation: "Hỏi: Bạn sẽ liên hệ với nhà cung cấp về việc đổi ngày giao hàng chứ?\n(A) Tất nhiên rồi, tôi sẽ xử lý việc đó.\n(B) Biên lai qua email.\n(C) Tôi có thể đổi một đô la lấy tiền lẻ không?",
    explanation: "Câu hỏi nhờ vả 'Will you contact...'. Đáp án (A) nhận lời giúp đỡ: 'Of course, I'll take care of it'.",
    tag: "request"
  },
  {
    qNum: 11,
    question: "Why was the maintenance worker here?",
    options: ["(A) No, he didn't.", "(B) From three o'clock until four.", "(C) Because a light needed to be fixed."],
    correct: "C",
    translation: "Hỏi: Tại sao nhân viên bảo trì lại ở đây?\n(A) Không, anh ấy không làm vậy.\n(B) Từ 3 giờ đến 4 giờ.\n(C) Bởi vì một chiếc đèn cần được sửa.",
    explanation: "Câu hỏi 'Why' hỏi nguyên nhân. Đáp án (C) trả lời trực tiếp lý do với liên từ 'Because'.",
    tag: "wh-why"
  },
  {
    qNum: 12,
    question: "Did management make a hiring decision yet?",
    options: ["(A) Put it on the highest shelf.", "(B) The personnel department.", "(C) Yes, they chose Jacob Borgman."],
    correct: "C",
    translation: "Hỏi: Ban lãnh đạo đã đưa ra quyết định tuyển dụng chưa?\n(A) Hãy đặt nó lên kệ cao nhất.\n(B) Phòng nhân sự.\n(C) Rồi, họ đã chọn Jacob Borgman.",
    explanation: "Câu hỏi Yes/No 'Did management...'. Đáp án (C) xác nhận và cung cấp tên ứng viên được chọn.",
    tag: "yes-no"
  },
  {
    qNum: 13,
    question: "Do you want to eat here in our cafeteria or go out?",
    options: ["(A) He went there yesterday.", "(B) Well, maybe a sandwich.", "(C) Let's eat here."],
    correct: "C",
    translation: "Hỏi: Bạn muốn ăn ở căng tin công ty hay ra ngoài ăn?\n(A) Anh ấy đã đến đó hôm qua.\n(B) Chà, có lẽ là một chiếc bánh mì kẹp.\n(C) Chúng ta ăn ở đây đi.",
    explanation: "Câu hỏi lựa chọn Or-question. Đáp án (C) đưa ra quyết định chọn ăn tại căng tin.",
    tag: "choice"
  },
  {
    qNum: 14,
    question: "Didn't you email the employment contract to Mr. Patel yesterday?",
    options: ["(A) Yes, I would agree.", "(B) No, I'll send it now.", "(C) Check the employee manual."],
    correct: "B",
    translation: "Hỏi: Không phải bạn đã gửi email hợp đồng tuyển dụng cho ông Patel hôm qua rồi sao?\n(A) Vâng, tôi đồng ý.\n(B) Chưa, tôi sẽ gửi nó ngay bây giờ.\n(C) Kiểm tra sổ tay nhân viên.",
    explanation: "Câu hỏi phủ định quá khứ. Đáp án (B) xác nhận chưa gửi và sẽ gửi ngay lập tức.",
    tag: "negative"
  },
  {
    qNum: 15,
    question: "Our division's picnic is this Saturday, right?",
    options: ["(A) There's a lot of rain in the forecast.", "(B) Sure, I like salad.", "(C) At the end of this corridor."],
    correct: "A",
    translation: "Hỏi: Buổi dã ngoại của bộ phận chúng ta là thứ Bảy này đúng không?\n(A) Dự báo thời tiết có rất nhiều mưa.\n(B) Chắc chắn rồi, tôi thích món salad.\n(C) Ở cuối hành lang này.",
    explanation: "Câu hỏi đuôi xác nhận sự kiện. Đáp án (A) trả lời gián tiếp nhắc đến dự báo mưa có thể làm hoãn buổi dã ngoại.",
    tag: "tag-question"
  },
  {
    qNum: 16,
    question: "Would you like coffee or tea?",
    options: ["(A) Just water, please.", "(B) For a few dollars more.", "(C) A 15-minute break."],
    correct: "A",
    translation: "Hỏi: Bạn muốn dùng cà phê hay trà?\n(A) Cho tôi nước lọc thôi, làm ơn.\n(B) Thêm một vài đô-la nữa.\n(C) Nghỉ giải lao 15 phút.",
    explanation: "Câu hỏi lựa chọn đồ uống. Đáp án (A) đưa ra phương án thay thế lịch sự: 'Just water, please'.",
    tag: "choice"
  },
  {
    qNum: 17,
    question: "We achieved our sales targets this month.",
    options: ["(A) That's excellent news.", "(B) A few times a day.", "(C) To the end of April."],
    correct: "A",
    translation: "Hỏi: Tháng này chúng ta đã đạt được các mục tiêu doanh số rồi.\n(A) Đó là một tin tuyệt vời.\n(B) Vài lần một ngày.\n(C) Đến cuối tháng Tư.",
    explanation: "Câu trần thuật thông báo tin vui về doanh số. Đáp án (A) phản hồi tự nhiên bày tỏ sự phấn khởi: 'That's excellent news'.",
    tag: "statement"
  },
  {
    qNum: 18,
    question: "How often do you travel for your job?",
    options: ["(A) It turned out well.", "(B) Yes, I did find one.", "(C) About once a month."],
    correct: "C",
    translation: "Hỏi: Bạn có thường xuyên đi công tác cho công việc không?\n(A) Mọi chuyện diễn ra tốt đẹp.\n(B) Vâng, tôi đã tìm thấy một cái.\n(C) Khoảng một tháng một lần.",
    explanation: "Câu hỏi 'How often' hỏi tần suất. Đáp án (C) trả lời rõ ràng: 'About once a month'.",
    tag: "wh-how-often"
  },
  {
    qNum: 19,
    question: "We should hike the Wildflower Trail today.",
    options: ["(A) This seat is available.", "(B) I didn't bring boots.", "(C) At the visitors' center."],
    correct: "B",
    translation: "Hỏi: Hôm nay chúng ta nên đi bộ đường mòn Wildflower.\n(A) Chỗ ngồi này còn trống.\n(B) Tôi không mang giày đi bộ/bốt.\n(C) Tại trung tâm du khách.",
    explanation: "Câu đề xuất leo núi. Đáp án (B) đưa ra lý do từ chối khéo vì không có trang bị phù hợp.",
    tag: "suggestion"
  },
  {
    qNum: 20,
    question: "You've booked a hotel in London, haven't you?",
    options: ["(A) Very enjoyable, thanks.", "(B) He usually takes the train.", "(C) Yes, I made a reservation last week."],
    correct: "C",
    translation: "Hỏi: Bạn đã đặt phòng khách sạn ở London rồi đúng không?\n(A) Rất thú vị, cảm ơn.\n(B) Anh ấy thường đi tàu.\n(C) Rồi, tôi đã đặt phòng từ tuần trước.",
    explanation: "Câu hỏi đuôi xác nhận. Đáp án (C) xác nhận đã đặt xong phòng từ tuần trước.",
    tag: "tag-question"
  },
  {
    qNum: 21,
    question: "Are there any tickets left for tonight's concert?",
    options: ["(A) It's sold out.", "(B) He's a concert violinist.", "(C) They already left."],
    correct: "A",
    translation: "Hỏi: Còn vé nào cho buổi hòa nhạc tối nay không?\n(A) Vé đã bán hết rồi.\n(B) Anh ấy là một nghệ sĩ vĩ cầm hòa nhạc.\n(C) Họ đã rời đi rồi.",
    explanation: "Câu hỏi Yes/No về tình trạng vé. Đáp án (A) trả lời gián tiếp rằng buổi hòa nhạc đã hết vé ('sold out').",
    tag: "yes-no"
  },
  {
    qNum: 22,
    question: "Haven't you used this software before?",
    options: ["(A) Can I take your order?", "(B) I haven't had the chance.", "(C) About $40."],
    correct: "B",
    translation: "Hỏi: Bạn chưa từng dùng phần mềm này trước đây phải không?\n(A) Tôi có thể nhận đơn hàng của bạn không?\n(B) Tôi chưa có cơ hội dùng.\n(C) Khoảng 40 đô la.",
    explanation: "Câu hỏi phủ định xác nhận. Đáp án (B) trả lời đúng trọng tâm rằng chưa có cơ hội sử dụng.",
    tag: "negative"
  },
  {
    qNum: 23,
    question: "When is the new blender going to be released?",
    options: ["(A) Only with fruits and vegetables.", "(B) In the kitchen cabinet.", "(C) The prototype is still being tested."],
    correct: "C",
    translation: "Hỏi: Khi nào thì chiếc máy xay sinh tố mới sẽ được ra mắt?\n(A) Chỉ với trái cây và rau củ.\n(B) Trong tủ bếp.\n(C) Bản mẫu vẫn đang được thử nghiệm.",
    explanation: "Câu hỏi 'When' hỏi thời điểm. Đáp án (C) trả lời gián tiếp rằng sản phẩm vẫn đang thử nghiệm nên chưa có ngày phát hành cụ thể.",
    tag: "wh-when"
  },
  {
    qNum: 24,
    question: "Who is going to pick up our client from the airport?",
    options: ["(A) They decided to drive.", "(B) At Terminal 2.", "(C) It's a marketing position."],
    correct: "A",
    translation: "Hỏi: Ai sẽ đón khách hàng của chúng ta ở sân bay?\n(A) Họ đã quyết định tự lái xe tới.\n(B) Ở Nhà ga số 2.\n(C) Đó là một vị trí tiếp thị.",
    explanation: "Câu hỏi 'Who' hỏi ai đón khách. Đáp án (A) trả lời khách hàng tự lái xe nên không cần ai đón.",
    tag: "wh-who"
  },
  {
    qNum: 25,
    question: "Where are the red roses that came in this morning?",
    options: ["(A) About three liters of water.", "(B) No, I didn't check out the sale.", "(C) I needed some for a large bouquet."],
    correct: "C",
    translation: "Hỏi: Những bông hoa hồng đỏ nhập về sáng nay đâu rồi?\n(A) Khoảng ba lít nước.\n(B) Không, tôi chưa xem đợt giảm giá.\n(C) Tôi cần một ít để làm một bó hoa lớn.",
    explanation: "Câu hỏi 'Where' hỏi vị trí hoa hồng. Đáp án (C) trả lời gián tiếp giải thích người nói đã lấy một ít để cắm bó hoa lớn.",
    tag: "wh-where"
  },
  {
    qNum: 26,
    question: "This film has been nominated for several awards.",
    options: ["(A) Why don't we go see it?", "(B) After the announcement.", "(C) He made a great speech."],
    correct: "A",
    translation: "Hỏi: Bộ phim này đã được đề cử cho một vài giải thưởng.\n(A) Sao chúng ta không cùng đi xem nhỉ?\n(B) Sau thông báo.\n(C) Anh ấy đã có một bài phát biểu tuyệt vời.",
    explanation: "Câu trần thuật khen ngợi bộ phim. Đáp án (A) đưa ra đề xuất cùng đi xem rất phù hợp.",
    tag: "statement"
  },
  {
    qNum: 27,
    question: "Who's interested in starting a carpool program?",
    options: ["(A) Thanks, but I can't swim.", "(B) Clara's already organizing one.", "(C) It's a very interesting article."],
    correct: "B",
    translation: "Hỏi: Ai có hứng thú tham gia chương trình đi chung xe không?\n(A) Cảm ơn, nhưng tôi không biết bơi.\n(B) Clara đã đang tổ chức một nhóm rồi.\n(C) Đó là một bài báo rất thú vị.",
    explanation: "Hỏi ai quan tâm đến đi chung xe. Đáp án (B) thông báo Clara đã đang tổ chức nhóm.",
    tag: "wh-who"
  },
  {
    qNum: 28,
    question: "Where will I teach my workshop this month?",
    options: ["(A) We just sent an email to all instructors.", "(B) 5 to 7 months.", "(C) Yes, it's a beautiful building."],
    correct: "A",
    translation: "Hỏi: Tháng này tôi sẽ dạy buổi hội thảo ở đâu?\n(A) Chúng tôi vừa gửi email cho tất cả các giảng viên rồi.\n(B) 5 đến 7 tháng.\n(C) Vâng, đó là một tòa nhà đẹp.",
    explanation: "Câu hỏi 'Where' hỏi địa điểm. Đáp án (A) hướng dẫn kiểm tra thông tin địa điểm trong email vừa gửi.",
    tag: "wh-where"
  },
  {
    qNum: 29,
    question: "Why are we moving these sweaters to the back of the store?",
    options: ["(A) In the new shopping mall.", "(B) Yes, they come in other colors.", "(C) Our spring merchandise is arriving soon."],
    correct: "C",
    translation: "Hỏi: Tại sao chúng ta lại chuyển những chiếc áo len này ra phía sau cửa hàng?\n(A) Trong trung tâm mua sắm mới.\n(B) Vâng, chúng có các màu khác.\n(C) Hàng hóa mùa xuân sắp về tới rồi.",
    explanation: "Câu hỏi 'Why' hỏi nguyên nhân di chuyển hàng. Đáp án (C) giải thích cần nhường chỗ cho hàng mùa xuân sắp về.",
    tag: "wh-why"
  },
  {
    qNum: 30,
    question: "Would you be interested in working on some of these contracts?",
    options: ["(A) Thank you for meeting me.", "(B) A contact lens prescription.", "(C) I have very limited time."],
    correct: "C",
    translation: "Hỏi: Bạn có hứng thú làm việc với một vài hợp đồng này không?\n(A) Cảm ơn bạn đã gặp tôi.\n(B) Đơn thuốc kính áp tròng.\n(C) Tôi có rất ít thời gian.",
    explanation: "Lời mời tham gia công việc. Đáp án (C) khéo léo từ chối do quỹ thời gian hạn hẹp.",
    tag: "request"
  },
  {
    qNum: 31,
    question: "What type of job are you looking for?",
    options: ["(A) No, at ten A.M.", "(B) I really like working with computers.", "(C) Just a resume is needed."],
    correct: "B",
    translation: "Hỏi: Bạn đang tìm kiếm loại công việc như thế nào?\n(A) Không, lúc mười giờ sáng.\n(B) Tôi rất thích làm việc với máy tính.\n(C) Chỉ cần một bản sơ yếu lý lịch.",
    explanation: "Câu hỏi 'What type of job' hỏi định hướng công việc. Đáp án (B) nêu sở thích làm việc với máy tính/CNTT.",
    tag: "wh-what"
  }
];

export const PART_2: ToeicPartDefinition = {
  partNumber: 2,
  title: 'Part 2: Question - Response',
  instructions: 'You will hear a question or statement and three responses spoken in English. They will not be printed in your test book and will be spoken only once. Select the best response to the question or statement.',
  groups: rawPart2Data.map(item => ({
    id: `ets2024test01-p2-g${item.qNum}`,
    part: 2,
    questions: [
      {
        id: `ets2024test01-q${item.qNum}`,
        part: 2,
        questionNumber: item.qNum,
        questionText: item.question,
        options: item.options.map(opt => ({
          label: opt.charAt(1) as 'A' | 'B' | 'C',
          text: opt
        })),
        correctAnswer: item.correct,
        transcript: `${item.question}\n${item.options.join('\n')}`,
        vietnameseTranslation: item.translation,
        explanation: item.explanation,
        tags: ['question-response', item.tag]
      }
    ]
  }))
};
