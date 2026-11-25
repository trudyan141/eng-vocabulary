import type { ToeicPartDefinition } from '@/types/toeic';

const rawPart5 = [
  {
    qNum: 101,
    sentence: "Customer service representatives must respond to client inquiries _____ and with complete professionalism.",
    options: ["(A) prompt", "(B) promptly", "(C) promptness", "(D) prompter"],
    correct: 'B' as const,
    translation: "Các đại diện chăm sóc khách hàng phải phản hồi các thắc mắc của khách hàng một cách nhanh chóng và hoàn toàn chuyên nghiệp.",
    explanation: "Cần một phó từ (adverb) bổ nghĩa cho động từ 'respond'. 'Promptly' là phó từ có nghĩa là 'một cách nhanh chóng, kịp thời'.",
    tag: "word-form"
  },
  {
    qNum: 102,
    sentence: "Mr. Henderson decided to travel to the regional branch by train _____ flight cancellations caused by dense fog.",
    options: ["(A) because of", "(B) although", "(C) in spite", "(D) whereas"],
    correct: 'A' as const,
    translation: "Ông Henderson đã quyết định đi tàu đến chi nhánh khu vực vì các chuyến bay bị hủy do sương mù dày đặc.",
    explanation: "'Flight cancellations...' là cụm danh từ (noun phrase), do đó cần dùng giới từ 'because of' để chỉ nguyên nhân. 'Although' và 'whereas' đi với mệnh đề.",
    tag: "preposition"
  },
  {
    qNum: 103,
    sentence: "The newly renovated corporate auditorium has _____ seating capacity than the old facility.",
    options: ["(A) great", "(B) greater", "(C) greatest", "(D) greatly"],
    correct: 'B' as const,
    translation: "Hội trường công ty mới được cải tạo có sức chứa chỗ ngồi lớn hơn cơ sở cũ.",
    explanation: "Có liên từ so sánh 'than', cấu trúc so sánh hơn của tính từ ngắn 'great' là 'greater'.",
    tag: "comparison"
  },
  {
    qNum: 104,
    sentence: "Please make sure that all expense reimbursement forms are signed by _____ department supervisor.",
    options: ["(A) you", "(B) yours", "(C) your", "(D) yourself"],
    correct: 'C' as const,
    translation: "Vui lòng đảm bảo rằng tất cả các biểu mẫu hoàn trả chi phí đều có chữ ký của người giám sát bộ phận của bạn.",
    explanation: "Đứng trước cụm danh từ 'department supervisor' cần một tính từ sở hữu (possessive adjective) 'your'.",
    tag: "pronoun"
  },
  {
    qNum: 105,
    sentence: "The project team worked _____ through the weekend to ensure the proposal met Monday's submission deadline.",
    options: ["(A) diligently", "(B) diligent", "(C) diligence", "(D) more diligent"],
    correct: 'A' as const,
    translation: "Đội ngũ dự án đã làm việc siêng năng suốt kỳ nghỉ cuối tuần để đảm bảo bản đề xuất kịp hạn nộp vào thứ Hai.",
    explanation: "Bổ nghĩa cho động từ 'worked' cần một phó từ (adverb). 'Diligently' có nghĩa là 'một cách chăm chỉ, cần mẫn'.",
    tag: "word-form"
  },
  {
    qNum: 106,
    sentence: "Dr. Alvarez will _____ the keynote lecture at the International Renewable Energy Symposium in Geneva.",
    options: ["(A) deliver", "(B) participate", "(C) attend", "(D) discuss"],
    correct: 'A' as const,
    translation: "Tiến sĩ Alvarez sẽ đọc bài giảng khai mạc tại Hội nghị Chuyên đề Năng lượng Tái tạo Quốc tế ở Geneva.",
    explanation: "Cụm cố định (collocation): 'deliver a lecture / speech / presentation' mang nghĩa 'đọc bài phát biểu/bài giảng'.",
    tag: "collocation"
  },
  {
    qNum: 107,
    sentence: "The warranty covers mechanical repairs for three years _____ the date of initial purchase.",
    options: ["(A) from", "(B) upon", "(C) during", "(D) between"],
    correct: 'A' as const,
    translation: "Bảo hành bao gồm sửa chữa cơ khí trong 3 năm kể từ ngày mua ban đầu.",
    explanation: "Cụm chỉ mốc thời gian bắt đầu tính bảo hành: 'for [khoảng thời gian] from the date of...'.",
    tag: "preposition"
  },
  {
    qNum: 108,
    sentence: "Our engineering department is looking for an _____ specialist to oversee the installation of industrial robotics.",
    options: ["(A) experience", "(B) experiencing", "(C) experienced", "(D) experiences"],
    correct: 'C' as const,
    translation: "Bộ phận kỹ thuật của chúng tôi đang tìm kiếm một chuyên gia giàu kinh nghiệm để giám sát việc lắp đặt robot công nghiệp.",
    explanation: "Cần một tính từ (adjective) mang nghĩa bị động/tính chất đứng trước danh từ 'specialist'. 'Experienced' = 'giàu kinh nghiệm'.",
    tag: "participle"
  },
  {
    qNum: 109,
    sentence: "Participants in the leadership workshop are encouraged to ask questions _____ the question-and-answer period.",
    options: ["(A) during", "(B) while", "(C) whereas", "(D) throughout of"],
    correct: 'A' as const,
    translation: "Những người tham gia hội thảo lãnh đạo được khuyến khích đặt câu hỏi trong suốt khoảng thời gian hỏi đáp.",
    explanation: "'The question-and-answer period' là cụm danh từ chỉ một khoảng thời gian sự kiện, đi với giới từ 'during'.",
    tag: "preposition"
  },
  {
    qNum: 110,
    sentence: "Because the traffic was unusually light, Ms. Chen arrived at the airport _____ than she had anticipated.",
    options: ["(A) early", "(B) earlier", "(C) earliest", "(D) earliness"],
    correct: 'B' as const,
    translation: "Vì giao thông thông thoáng bất thường, cô Chen đã đến sân bay sớm hơn dự kiến.",
    explanation: "Có 'than' nên dùng dạng so sánh hơn 'earlier'.",
    tag: "comparison"
  },
  {
    qNum: 111,
    sentence: "All employees must present their digital security badge upon _____ the research laboratory.",
    options: ["(A) entering", "(B) entered", "(C) entrance", "(D) enter"],
    correct: 'A' as const,
    translation: "Tất cả nhân viên phải xuất trình thẻ an ninh kỹ thuật số khi bước vào phòng thí nghiệm nghiên cứu.",
    explanation: "Sau giới từ 'upon' (mang nghĩa 'ngay khi') đi với danh động từ V-ing có tân ngữ: 'upon entering the research laboratory'.",
    tag: "gerund"
  },
  {
    qNum: 112,
    sentence: "The marketing director praised the creative team for their _____ contributions to the rebranding campaign.",
    options: ["(A) exceptional", "(B) exception", "(C) exceptionally", "(D) except"],
    correct: 'A' as const,
    translation: "Giám đốc tiếp thị đã khen ngợi đội ngũ sáng tạo vì những đóng góp xuất sắc của họ cho chiến dịch tái định vị thương hiệu.",
    explanation: "Đứng trước danh từ 'contributions' cần một tính từ bổ nghĩa: 'exceptional' (xuất sắc, nổi bật).",
    tag: "word-form"
  },
  {
    qNum: 113,
    sentence: "Neither the design drafts _____ the budget estimates have been approved by the executive committee.",
    options: ["(A) or", "(B) nor", "(C) and", "(D) but"],
    correct: 'B' as const,
    translation: "Cả bản thiết kế lẫn ước tính ngân sách đều chưa được ban điều hành phê duyệt.",
    explanation: "Cặp liên từ tương quan chuẩn ngữ pháp: 'Neither ... nor ...' (cả ... lẫn ... đều không).",
    tag: "conjunction"
  },
  {
    qNum: 114,
    sentence: "The hotel offers a complimentary shuttle bus that operates _____ between the terminals and the resort.",
    options: ["(A) regular", "(B) regularly", "(C) regularity", "(D) regularize"],
    correct: 'B' as const,
    translation: "Khách sạn cung cấp xe đưa đón miễn phí hoạt động đều đặn giữa các nhà ga và khu nghỉ dưỡng.",
    explanation: "Bổ nghĩa cho động từ 'operates' cần một phó từ: 'regularly' (đều đặn, thường xuyên).",
    tag: "word-form"
  },
  {
    qNum: 115,
    sentence: "Subscribers who renew their annual contract before December 1st will receive a twenty percent discount on _____ billing.",
    options: ["(A) their", "(B) they", "(C) them", "(D) theirs"],
    correct: 'A' as const,
    translation: "Những người đăng ký gia hạn hợp đồng hàng năm trước ngày 1 tháng 12 sẽ được giảm 20% trên hóa đơn thanh toán của họ.",
    explanation: "Đứng trước danh từ 'billing' cần tính từ sở hữu 'their' thay thế cho danh từ số nhiều 'Subscribers'.",
    tag: "pronoun"
  },
  {
    qNum: 116,
    sentence: "The manufacturing facility was temporarily closed so that technicians could _____ routine equipment maintenance.",
    options: ["(A) perform", "(B) performance", "(C) performing", "(D) performed"],
    correct: 'A' as const,
    translation: "Cơ sở sản xuất tạm thời đóng cửa để các kỹ thuật viên có thể thực hiện bảo trì thiết bị định kỳ.",
    explanation: "Sau trợ động từ khuyết thiếu 'could' luôn là động từ nguyên mẫu không 'to' (bare infinitive) 'perform'.",
    tag: "verb-form"
  },
  {
    qNum: 117,
    sentence: "The CEO announced that bonuses would be distributed _____ all full-time staff members at the end of the fiscal year.",
    options: ["(A) among", "(B) between", "(C) through", "(D) toward"],
    correct: 'A' as const,
    translation: "Tổng giám đốc đã thông báo rằng tiền thưởng sẽ được phân phối cho tất cả các nhân viên toàn thời gian vào cuối năm tài chính.",
    explanation: "Phân phát/chia sẻ giữa nhiều người (từ 3 người trở lên) dùng giới từ 'among' ('between' thường dùng cho 2 đối tượng).",
    tag: "preposition"
  },
  {
    qNum: 118,
    sentence: "Ms. Tanaka's presentation was so _____ that several prospective clients immediately requested private demonstrations.",
    options: ["(A) persuade", "(B) persuasion", "(C) persuasive", "(D) persuasively"],
    correct: 'C' as const,
    translation: "Bài thuyết trình của cô Tanaka có sức thuyết phục đến mức nhiều khách hàng tiềm năng đã yêu cầu trình diễn riêng ngay lập tức.",
    explanation: "Cấu trúc 'so + adj + that'. Sau động từ to be 'was' cần một tính từ 'persuasive' (có tính thuyết phục).",
    tag: "word-form"
  },
  {
    qNum: 119,
    sentence: "Tickets for the charity benefit dinner are _____ online and at the box office window.",
    options: ["(A) available", "(B) availability", "(C) avail", "(D) availably"],
    correct: 'A' as const,
    translation: "Vé cho bữa tối gây quỹ từ thiện có sẵn trực tuyến và tại quầy bán vé.",
    explanation: "Sau to be 'are' cần tính từ 'available' (có sẵn, có thể mua được).",
    tag: "word-form"
  },
  {
    qNum: 120,
    sentence: "Despite _____ heavy snow in the mountain pass, the supply truck delivered the medical cargo on schedule.",
    options: ["(A) encounter", "(B) encountering", "(C) encountered", "(D) encounters"],
    correct: 'B' as const,
    translation: "Mặc dù gặp tuyết rơi dày đặc ở đèo núi, xe tải tiếp tế vẫn giao hàng y tế đúng lịch trình.",
    explanation: "Sau giới từ 'Despite' là danh từ hoặc danh động từ V-ing: 'encountering heavy snow'.",
    tag: "gerund"
  },
  {
    qNum: 121,
    sentence: "The human resources department has introduced an online system to _____ the employee leave request process.",
    options: ["(A) streamline", "(B) eliminate", "(C) terminate", "(D) postpone"],
    correct: 'A' as const,
    translation: "Phòng nhân sự đã giới thiệu một hệ thống trực tuyến nhằm tinh gọn quy trình yêu cầu nghỉ phép của nhân viên.",
    explanation: "Từ vựng: 'streamline' (tinh gọn, hợp lý hóa quy trình). Các từ còn lại: 'eliminate' (loại bỏ), 'terminate' (chấm dứt), 'postpone' (trì hoãn).",
    tag: "vocabulary"
  },
  {
    qNum: 122,
    sentence: "Flight attendants instructed passengers to remain seated _____ the aircraft came to a complete stop at the terminal gate.",
    options: ["(A) until", "(B) unless", "(C) despite", "(D) during"],
    correct: 'A' as const,
    translation: "Các tiếp viên hàng không hướng dẫn hành khách ngồi yên tại chỗ cho đến khi máy bay dừng hẳn tại cổng nhà ga.",
    explanation: "Liên từ chỉ mốc thời gian kết thúc của một hành động tiếp diễn: 'until' (cho đến khi).",
    tag: "conjunction"
  },
  {
    qNum: 123,
    sentence: "Mr. Kowalski proved to be a highly _____ candidate for the senior mechanical engineering role.",
    options: ["(A) qualified", "(B) qualify", "(C) qualification", "(D) qualifying"],
    correct: 'A' as const,
    translation: "Ông Kowalski đã chứng tỏ mình là một ứng viên có trình độ chuyên môn cao cho vai trò kỹ sư cơ khí cao cấp.",
    explanation: "Cần tính từ bổ nghĩa cho danh từ 'candidate'. 'Highly qualified' là cụm cố định nghĩa là 'có trình độ chuyên môn cao'.",
    tag: "collocation"
  },
  {
    qNum: 124,
    sentence: "The financial advisor suggested that the firm _____ its investment portfolio across international emerging markets.",
    options: ["(A) diversify", "(B) diversified", "(C) diversification", "(D) diversifying"],
    correct: 'A' as const,
    translation: "Cố vấn tài chính gợi ý rằng công ty nên đa dạng hóa danh mục đầu tư trên khắp các thị trường mới nổi quốc tế.",
    explanation: "Cấu trúc giả định thức (Subjunctive mood) với động từ 'suggest that + S + (should) + V-infinitive'. Do đó chọn 'diversify'.",
    tag: "subjunctive"
  },
  {
    qNum: 125,
    sentence: "Please verify all postal addresses carefully, as incorrect zip codes may _____ deliveries by several days.",
    options: ["(A) delay", "(B) advance", "(C) accelerate", "(D) confirm"],
    correct: 'A' as const,
    translation: "Vui lòng xác minh kỹ tất cả các địa chỉ bưu chính, vì mã zip không chính xác có thể làm chậm trễ việc giao hàng vài ngày.",
    explanation: "Từ vựng: 'delay' (làm chậm trễ). Sai mã bưu chính dẫn đến việc giao hàng bị chậm.",
    tag: "vocabulary"
  },
  {
    qNum: 126,
    sentence: "The company's stock value rose significantly _____ the announcement of the merger with Apex Media.",
    options: ["(A) following", "(B) follow", "(C) followed", "(D) follows"],
    correct: 'A' as const,
    translation: "Giá trị cổ phiếu của công ty đã tăng đáng kể sau thông báo sáp nhập với Apex Media.",
    explanation: "'Following' đóng vai trò là một giới từ (preposition) mang nghĩa 'sau khi, tiếp theo sau' (tương đương 'after').",
    tag: "preposition"
  },
  {
    qNum: 127,
    sentence: "Neither Ms. Vance nor Mr. Gallagher _____ able to attend the emergency safety board review yesterday.",
    options: ["(A) were", "(B) was", "(C) are", "(D) have been"],
    correct: 'B' as const,
    translation: "Cả cô Vance lẫn ông Gallagher đều không thể tham dự buổi đánh giá của ban an toàn khẩn cấp ngày hôm qua.",
    explanation: "Hòa hợp chủ vị với 'Neither A nor B': động từ chia theo chủ ngữ B (Mr. Gallagher - số ít). Có 'yesterday' nên dùng quá khứ đơn 'was'.",
    tag: "subject-verb-agreement"
  },
  {
    qNum: 128,
    sentence: "The software update includes enhanced encryption features to ensure that user credentials remain completely _____.",
    options: ["(A) confidential", "(B) confidentially", "(C) confidence", "(D) confidentialities"],
    correct: 'A' as const,
    translation: "Bản cập nhật phần mềm bao gồm các tính năng mã hóa nâng cao để đảm bảo rằng thông tin xác thực của người dùng luôn hoàn toàn bảo mật.",
    explanation: "Sau linking verb 'remain' là tính từ: 'confidential' (mang tính bảo mật, bí mật).",
    tag: "linking-verb"
  },
  {
    qNum: 129,
    sentence: "Members of the sales division were commended for exceeding their annual sales targets _____ challenging economic conditions.",
    options: ["(A) in spite of", "(B) even though", "(C) whereas", "(D) regarding"],
    correct: 'A' as const,
    translation: "Các thành viên của bộ phận bán hàng đã được khen thưởng vì đã vượt chỉ tiêu doanh số hàng năm bất chấp điều kiện kinh tế khó khăn.",
    explanation: "'Challenging economic conditions' là cụm danh từ mang nghĩa tương phản, dùng giới từ 'in spite of' (mặc dù, bất chấp).",
    tag: "preposition"
  },
  {
    qNum: 130,
    sentence: "The research laboratory will remain closed for ventilation servicing _____ further notice from the property management team.",
    options: ["(A) until", "(B) along", "(C) between", "(D) except"],
    correct: 'A' as const,
    translation: "Phòng thí nghiệm nghiên cứu sẽ tiếp tục đóng cửa để bảo dưỡng thông gió cho đến khi có thông báo mới từ ban quản lý tòa nhà.",
    explanation: "Cụm thành ngữ kinh doanh quen thuộc: 'until further notice' (cho đến khi có thông báo mới).",
    tag: "collocation"
  }
];

export const PART_5: ToeicPartDefinition = {
  partNumber: 5,
  title: 'Part 5: Incomplete Sentences',
  instructions: 'A word or phrase is missing in each of the sentences below. Four answer choices are given below each sentence. Select the best answer to complete the sentence.',
  groups: rawPart5.map(q => ({
    id: `ets24-t1-p5-g${q.qNum}`,
    part: 5,
    questions: [
      {
        id: `ets24-t1-q${q.qNum}`,
        part: 5,
        questionNumber: q.qNum,
        questionText: q.sentence,
        options: [
          { label: 'A', text: q.options[0] },
          { label: 'B', text: q.options[1] },
          { label: 'C', text: q.options[2] },
          { label: 'D', text: q.options[3] },
        ],
        correctAnswer: q.correct,
        transcript: q.sentence,
        vietnameseTranslation: q.translation,
        explanation: q.explanation,
        tags: ['incomplete-sentences', q.tag]
      }
    ]
  }))
};
