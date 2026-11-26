import type {
  IeltsListeningPart,
  IeltsMockTest,
  IeltsMockTestMeta,
  IeltsQuestion,
  IeltsReadingPassage,
  IeltsTranscriptLine,
} from '@/types/ielts';
import {
  IELTS_SPEAKING_PART1_DRILLS,
  IELTS_SPEAKING_PART2_DRILLS,
  IELTS_SPEAKING_PART3_DRILLS,
  IELTS_WRITING_DRILLS,
} from './drills';

function mkQ(
  id: string,
  num: number,
  type: IeltsQuestion['type'],
  prompt: string,
  correctAnswers: string[],
  explanationVi: string,
  seekSec: number,
  options?: IeltsQuestion['options'],
  translationVi?: string
): IeltsQuestion {
  return {
    id,
    questionNumber: num,
    type,
    prompt,
    options,
    correctAnswers,
    maxWords: type === 'gap_fill' || type === 'short_answer' ? 2 : undefined,
    allowNumber: true,
    audioSeekSeconds: seekSec,
    explanationVi,
    translationVi,
  };
}

function withTimedTranscript(
  testId: string,
  partNum: number,
  raw: Omit<IeltsTranscriptLine, 'id' | 'startSeconds' | 'endSeconds'>[]
): IeltsTranscriptLine[] {
  let cursor = 0;
  return raw.map((item, idx) => {
    const estDur = Math.max(4, Math.round(item.text.length / 13));
    const line: IeltsTranscriptLine = {
      id: `${testId}-t${partNum}-${idx + 1}`,
      ...item,
      startSeconds: cursor,
      endSeconds: cursor + estDur,
    };
    cursor += estDur;
    return line;
  });
}

function buildListeningSetA(testId: string, year: number): IeltsListeningPart[] {
  // Part 1: Full 10-question dialogue covering Q1–Q10 verbatim
  const t1 = withTimedTranscript(testId, 1, [
    { speaker: 'Receptionist', text: 'Good morning, Riverside Sports Centre. How can I help you today?', translationVi: 'Chào buổi sáng, Trung tâm Thể thao Riverside. Tôi có thể giúp gì cho bạn?' },
    { speaker: 'Applicant', text: 'Hi, I would like an evening swimming membership. My surname is Callahan, spelt C-A-L-L-A-H-A-N.', translationVi: 'Chào chị, tôi muốn đăng ký thẻ bơi buổi tối. Họ tôi là Callahan.', isAnswerCue: true },
    { speaker: 'Receptionist', text: 'Got it. Shall we set your start date for the twelfth of May? Actually wait, you said next Monday?', translationVi: 'Rồi ạ. Mình đặt ngày bắt đầu là 12 tháng 5 nhé? Hay thứ Hai tới?' },
    { speaker: 'Applicant', text: 'Let us start on the fifteenth of May, and please book the evening sessions. Is the fee still forty-five pounds?', translationVi: 'Hãy bắt đầu ngày 15 tháng 5 và đặt giúp tôi khung buổi tối. Phí vẫn 45 bảng chứ?', isAnswerCue: true },
    { speaker: 'Receptionist', text: 'Since April the monthly fee is fifty-two pounds, plus a refundable locker deposit of ten pounds.', translationVi: 'Từ tháng 4 phí hàng tháng là 52 bảng, cộng thêm tiền cọc tủ đồ 10 bảng được hoàn lại.', isAnswerCue: true },
    { speaker: 'Applicant', text: 'Fine by me. My address is twenty-four Station Road, postcode CB4 8LP.', translationVi: 'Được thôi ạ. Địa chỉ nhà tôi là 24 đường Station, mã bưu chính CB4 8LP.', isAnswerCue: true },
    { speaker: 'Receptionist', text: 'Who should we list as your emergency contact, and do you have any medical condition to note?', translationVi: 'Chúng tôi nên ghi ai làm người liên hệ khẩn cấp, và bạn có lưu ý y tế nào không?' },
    { speaker: 'Applicant', text: 'Please put my sister down for emergencies, and note that I have mild asthma. I saw your poster at the library.', translationVi: 'Vui lòng ghi tên chị gái tôi làm liên hệ khẩn cấp và lưu ý tôi bị hen suyễn nhẹ. Tôi biết qua áp phích ở thư viện.', isAnswerCue: true },
  ]);

  const p1Questions: IeltsQuestion[] = [
    mkQ(`${testId}-l-1`, 1, 'gap_fill', 'Member surname: ___', ['Callahan'], 'Người đăng ký đánh vần họ Callahan.', t1[1].startSeconds! + 2, undefined, 'Họ hội viên: Callahan.'),
    mkQ(`${testId}-l-2`, 2, 'gap_fill', 'Membership start date: ___ May', ['15', '15th', 'fifteenth'], 'Ban đầu nhắc ngày 12 nhưng chốt 15 May.', t1[3].startSeconds! + 1, undefined, 'Ngày bắt đầu thẻ: 15 tháng 5.'),
    mkQ(`${testId}-l-3`, 3, 'gap_fill', 'Current monthly fee: £___', ['52', 'fifty-two'], '45 bảng là mức giá cũ; từ tháng 4 là 52 bảng.', t1[4].startSeconds! + 1, undefined, 'Phí hàng tháng hiện tại: £52.'),
    mkQ(`${testId}-l-4`, 4, 'gap_fill', 'Preferred swimming time: ___', ['evening'], 'Người gọi chọn suất bơi buổi tối (evening).', t1[1].startSeconds! + 1, undefined, 'Khung giờ bơi mong muốn: buổi tối (evening).'),
    mkQ(`${testId}-l-5`, 5, 'gap_fill', 'Refundable locker deposit: £___', ['10', 'ten'], 'Lễ tân nêu rõ tiền cọc tủ đồ hoàn lại là 10 bảng.', t1[4].startSeconds! + 3, undefined, 'Tiền đặt cọc tủ đồ: £10.'),
    mkQ(`${testId}-l-6`, 6, 'gap_fill', 'Street name: 24 ___ Road', ['Station'], 'Địa chỉ được đọc là 24 Station Road.', t1[5].startSeconds! + 1, undefined, 'Tên đường: Station Road.'),
    mkQ(`${testId}-l-7`, 7, 'gap_fill', 'Postcode: CB4 ___', ['8LP'], 'Mã bưu điện đầy đủ là CB4 8LP.', t1[5].startSeconds! + 3, undefined, 'Mã bưu chính: CB4 8LP.'),
    mkQ(`${testId}-l-8`, 8, 'gap_fill', 'Emergency contact relationship: ___', ['sister'], 'Người liên hệ khẩn cấp là chị gái (sister).', t1[7].startSeconds! + 1, undefined, 'Người liên hệ khẩn cấp: chị/em gái (sister).'),
    mkQ(`${testId}-l-9`, 9, 'gap_fill', 'Medical note: mild ___', ['asthma'], 'Lưu ý sức khỏe nhẹ: asthma.', t1[7].startSeconds! + 2, undefined, 'Ghi chú y tế: hen suyễn nhẹ (asthma).'),
    mkQ(`${testId}-l-10`, 10, 'gap_fill', 'Heard about sports centre via: ___', ['poster'], 'Người gọi thấy áp phích (poster) tại thư viện.', t1[7].startSeconds! + 4, undefined, 'Biết tới trung tâm qua: áp phích (poster).'),
  ];

  // Part 2: Map Labelling (A-E with real SVG!) + 5 distinct visitor guidance MCQs
  const t2 = withTimedTranscript(testId, 2, [
    { speaker: 'Guide', text: 'Welcome to the Botanical Heritage Park. You are standing at the South Main Gate at the bottom of your map.', translationVi: 'Chào mừng tới Công viên Thực vật Di sản. Bạn đang đứng ở Cổng Chính phía Nam dưới bản đồ.' },
    { speaker: 'Guide', text: 'First, on the bottom left at zone A is the Visitor Information Desk where everyone must collect a digital audio guide before walking past the central fountain.', translationVi: 'Đầu tiên ở góc trái dưới vị trí A là Quầy Thông tin, nơi mọi khách cần nhận máy thuyết minh trước khi qua đài phun nước trung tâm.', isAnswerCue: true },
    { speaker: 'Guide', text: 'Directly opposite on the bottom right, marked E, is the Lakeside Cafe, which closes at four thirty p.m. on rainy days.', translationVi: 'Đối diện phía dưới bên phải, ký hiệu E, là Quán cà phê Ven hồ, đóng cửa lúc 4:30 chiều ngày mưa.', isAnswerCue: true },
    { speaker: 'Guide', text: 'Walking north past the fountain, the heated Tropical Glasshouse is in the top left corner at B; please avoid using camera flashes inside to protect sensitive orchids.', translationVi: 'Đi thẳng lên bắc qua đài phun nước, Nhà kính Nhiệt đới ở góc trên bên trái tại B; xin không bật đèn flash khi chụp ảnh lan quý.', isAnswerCue: true },
    { speaker: 'Guide', text: 'Right next to the northern woodland fence, zone C holds the Picnic Lawn, while the Heritage Seed Vault sits on the top right corner at D.', translationVi: 'Sát hàng rào rừng phía bắc là Bãi Cỏ Dã Ngoại ở ô C, còn Kho Hạt Giống nằm ở góc trên bên phải tại ô D.', isAnswerCue: true },
    { speaker: 'Guide', text: 'Finally, wheelchair users can borrow electric scooters free of charge at the entrance, and guided herb talks leave every hour on the hour.', translationVi: 'Cuối cùng, khách đi xe lăn có thể mượn xe điện miễn phí ngay lối vào, và tour thuyết minh thảo mộc xuất phát đầu mỗi giờ.', isAnswerCue: true },
  ]);

  const botanicalMapSvg = `<svg viewBox="0 0 380 200" width="100%" height="200" role="img" aria-label="Botanical Heritage Park Map">
    <rect x="8" y="8" width="364" height="184" rx="12" fill="none" stroke="currentColor" stroke-width="2" />
    <text x="190" y="24" text-anchor="middle" fill="currentColor" font-size="11" font-weight="700">North Woodland Fence</text>
    <rect x="20" y="34" width="90" height="44" rx="8" fill="none" stroke="currentColor" stroke-dasharray="4 3" />
    <text x="65" y="61" text-anchor="middle" fill="currentColor" font-size="14" font-weight="800">B</text>
    <rect x="145" y="34" width="90" height="38" rx="8" fill="none" stroke="currentColor" stroke-dasharray="4 3" />
    <text x="190" y="58" text-anchor="middle" fill="currentColor" font-size="14" font-weight="800">C</text>
    <rect x="270" y="34" width="90" height="44" rx="8" fill="none" stroke="currentColor" stroke-dasharray="4 3" />
    <text x="315" y="61" text-anchor="middle" fill="currentColor" font-size="14" font-weight="800">D</text>
    <circle cx="190" cy="106" r="20" fill="none" stroke="currentColor" />
    <text x="190" y="110" text-anchor="middle" fill="currentColor" font-size="10" font-weight="700">Fountain</text>
    <rect x="20" y="132" width="90" height="42" rx="8" fill="none" stroke="currentColor" stroke-dasharray="4 3" />
    <text x="65" y="158" text-anchor="middle" fill="currentColor" font-size="14" font-weight="800">A</text>
    <rect x="270" y="132" width="90" height="42" rx="8" fill="none" stroke="currentColor" stroke-dasharray="4 3" />
    <text x="315" y="158" text-anchor="middle" fill="currentColor" font-size="14" font-weight="800">E</text>
    <text x="190" y="184" text-anchor="middle" fill="currentColor" font-size="12" font-weight="800">▲ South Main Gate</text>
  </svg>`;

  const p2MapQuestions: IeltsQuestion[] = [
    mkQ(`${testId}-l-11`, 11, 'map_diagram', 'Visitor Information Desk', ['A'], 'Hướng dẫn viên chỉ góc trái dưới là ô A.', t2[1].startSeconds! + 1, undefined, 'Quầy Thông tin: A (góc trái dưới cạnh cổng).'),
    mkQ(`${testId}-l-12`, 12, 'map_diagram', 'Tropical Glasshouse', ['B'], 'Nhà kính Nhiệt đới ở góc trên bên trái tại B.', t2[3].startSeconds! + 1, undefined, 'Nhà kính Nhiệt đới: B (góc trên bên trái).'),
    mkQ(`${testId}-l-13`, 13, 'map_diagram', 'Picnic Lawn', ['C'], 'Bãi Cỏ Dã Ngoại sát hàng rào phía bắc ở ô C.', t2[4].startSeconds! + 1, undefined, 'Bãi cỏ dã ngoại: C.'),
    mkQ(`${testId}-l-14`, 14, 'map_diagram', 'Heritage Seed Vault', ['D'], 'Kho Hạt Giống ở góc trên bên phải tại ô D.', t2[4].startSeconds! + 3, undefined, 'Kho hạt giống: D.'),
    mkQ(`${testId}-l-15`, 15, 'map_diagram', 'Lakeside Cafe', ['E'], 'Quán cà phê Ven hồ nằm ở góc dưới bên phải tại E.', t2[2].startSeconds! + 1, undefined, 'Quán cà phê Ven hồ: E.'),
  ];

  const p2McqQuestions: IeltsQuestion[] = [
    mkQ(`${testId}-l-16`, 16, 'mcq_single', 'What should all visitors collect before walking past the fountain?', ['B'], 'Khách cần nhận máy thuyết minh kỹ thuật số tại ô A.', t2[1].startSeconds! + 3, [
      { key: 'A', text: 'Printed garden maps' },
      { key: 'B', text: 'A digital audio guide' },
      { key: 'C', text: 'A free umbrella' },
    ], 'Khách cần lấy gì trước khi qua đài phun nước? → Máy thuyết minh kỹ thuật số.'),
    mkQ(`${testId}-l-17`, 17, 'mcq_single', 'When does the Lakeside Cafe close if it rains?', ['A'], 'Bài nói cho biết quán đóng lúc 4:30 chiều vào ngày mưa.', t2[2].startSeconds! + 2, [
      { key: 'A', text: '4:30 p.m.' },
      { key: 'B', text: '5:00 p.m.' },
      { key: 'C', text: '6:15 p.m.' },
    ], 'Quán cà phê đóng cửa mấy giờ khi trời mưa? → 4:30 chiều.'),
    mkQ(`${testId}-l-18`, 18, 'mcq_single', 'Why should visitors avoid using camera flashes in the glasshouse?', ['C'], 'Đèn flash ảnh hưởng tới các loài lan nhạy cảm ("sensitive orchids").', t2[3].startSeconds! + 4, [
      { key: 'A', text: 'It disturbs nesting birds' },
      { key: 'B', text: 'Glass mirrors reflect bright light' },
      { key: 'C', text: 'To protect sensitive orchids' },
    ], 'Tại sao không dùng flash trong nhà kính? → Để bảo vệ lan quý nhạy cảm.'),
    mkQ(`${testId}-l-19`, 19, 'mcq_single', 'What is provided free for wheelchair users at the entrance?', ['B'], 'Xe điện mượn miễn phí ("borrow electric scooters free of charge").', t2[5].startSeconds! + 1, [
      { key: 'A', text: 'Private tour staff' },
      { key: 'B', text: 'Electric scooters' },
      { key: 'C', text: 'Discount cafe vouchers' },
    ], 'Khách dùng xe lăn được hỗ trợ miễn phí phương tiện gì? → Xe scooter điện.'),
    mkQ(`${testId}-l-20`, 20, 'mcq_single', 'How often do the guided herb talks depart?', ['A'], 'Thuyết minh thảo mộc bắt đầu mỗi giờ đúng ("every hour on the hour").', t2[5].startSeconds! + 4, [
      { key: 'A', text: 'Every hour' },
      { key: 'B', text: 'Every thirty minutes' },
      { key: 'C', text: 'Twice each afternoon' },
    ], 'Tần suất các buổi thuyết minh về thảo mộc? → Mỗi tiếng một lần.'),
  ];

  // Part 3: Full 10-question Academic Tutorial covering Q21–Q30
  const t3 = withTimedTranscript(testId, 3, [
    { speaker: 'Tutor', text: 'Your rural education study looks promising, Maya, though fifty questionnaires will not give strong statistics. Let us increase the sample size in rural schools.', translationVi: 'Nghiên cứu giáo dục nông thôn của em rất triển vọng, Maya, nhưng 50 phiếu chưa đủ mạnh. Hãy tăng cỡ mẫu ở các trường nông thôn nhé.', isAnswerCue: true },
    { speaker: 'Student', text: 'Good idea. We also decided to compare data across two academic terms rather than a single exam week, and drop the expensive phone interviews.', translationVi: 'Ý hay ạ. Nhóm em cũng quyết định so sánh dữ liệu qua hai học kỳ thay vì 1 tuần thi, và bỏ phần phỏng vấn qua điện thoại tốn kém.', isAnswerCue: true },
    { speaker: 'Tutor', text: 'Smart move. Which software did you pick for coding student responses? OpenCode gave my last class trouble.', translationVi: 'Hợp lý đấy. Em chọn phần mềm nào để mã hóa câu trả lời? OpenCode từng gây lỗi ở lớp trước.', isAnswerCue: true },
    { speaker: 'Student', text: 'We selected TextGrid because the university already pays for department licences and exports directly to spreadsheets.', translationVi: 'Tụi em chọn TextGrid vì trường đã mua sẵn bản quyền khoa và xuất thẳng ra bảng tính được.', isAnswerCue: true },
    { speaker: 'Tutor', text: 'Make sure parents sign ethics consent forms before collecting any recording, and double-check Question 4 because its wording looked ambiguous.', translationVi: 'Nhớ xin chữ ký đồng thuận của phụ huynh trước khi thu âm, và rà lại Câu hỏi 4 vì câu chữ hơi mơ hồ.', isAnswerCue: true },
    { speaker: 'Student', text: 'Right, I will simplify Question 4 tonight, and my partner Daniel is preparing the chart slides for Friday’s seminar.', translationVi: 'Vâng, tối nay em sẽ viết đơn giản Câu 4 lại, còn bạn Daniel đang làm slide biểu đồ cho buổi hội thảo thứ Sáu.', isAnswerCue: true },
  ]);

  const p3Questions: IeltsQuestion[] = [
    mkQ(`${testId}-l-21`, 21, 'mcq_single', 'Why does the tutor advise expanding the sample?', ['A'], 'Giảng viên cho rằng 50 phiếu quá ít nên đề nghị tăng cỡ mẫu ở trường nông thôn.', t3[0].startSeconds! + 2, [
      { key: 'A', text: 'Increase the sample size in rural schools' },
      { key: 'B', text: 'Replace rural schools with city colleges' },
      { key: 'C', text: 'Reduce the survey to twenty pupils' },
    ], 'Giảng viên khuyên gì về mẫu nghiên cứu? → Tăng cỡ mẫu ở các trường nông thôn.'),
    mkQ(`${testId}-l-22`, 22, 'mcq_single', 'What timeframe will the students use to measure progress?', ['C'], 'Họ so sánh dữ liệu qua hai học kỳ ("two academic terms").', t3[1].startSeconds! + 1, [
      { key: 'A', text: 'A single midterm week' },
      { key: 'B', text: 'Five summer holidays' },
      { key: 'C', text: 'Compare data across two academic terms' },
    ], 'Nhóm sinh viên chọn mốc thời gian nào? → So sánh dữ liệu qua hai học kỳ.'),
    mkQ(`${testId}-l-23`, 23, 'mcq_single', 'Which method did the students decide to remove?', ['B'], 'Họ bỏ phần phỏng vấn điện thoại vì tốn kém.', t3[1].startSeconds! + 4, [
      { key: 'A', text: 'Paper quizzes' },
      { key: 'B', text: 'Expensive phone interviews' },
      { key: 'C', text: 'Classroom observations' },
    ], 'Phương pháp nào được quyết định loại bỏ? → Các cuộc phỏng vấn điện thoại tốn kém.'),
    mkQ(`${testId}-l-24`, 24, 'mcq_single', 'Why did the tutor warn against using OpenCode?', ['A'], 'Lớp trước của giảng viên từng gặp sự cố với OpenCode.', t3[2].startSeconds! + 2, [
      { key: 'A', text: 'Previous classes experienced technical trouble' },
      { key: 'B', text: 'It only accepts audio files' },
      { key: 'C', text: 'Its subscription expired last winter' },
    ], 'Tại sao giảng viên cảnh báo về OpenCode? → Lớp trước gặp trục trặc.'),
    mkQ(`${testId}-l-25`, 25, 'mcq_single', 'Why did the students choose TextGrid?', ['C'], 'Khoa đã có sẵn bản quyền TextGrid miễn phí cho sinh viên.', t3[3].startSeconds! + 1, [
      { key: 'A', text: 'It translates interviews automatically' },
      { key: 'B', text: 'It runs faster on mobile phones' },
      { key: 'C', text: 'The department already holds a licence' },
    ], 'Lý do chọn TextGrid là gì? → Khoa đã mua sẵn bản quyền.'),
    mkQ(`${testId}-l-26`, 26, 'mcq_single', 'What extra benefit does TextGrid offer the team?', ['B'], 'TextGrid xuất trực tiếp sang định dạng bảng tính.', t3[3].startSeconds! + 4, [
      { key: 'A', text: 'Automatic slide design' },
      { key: 'B', text: 'Direct spreadsheet export' },
      { key: 'C', text: 'Built-in grammar checking' },
    ], 'Lợi ích thêm của TextGrid là gì? → Xuất thẳng sang bảng tính.'),
    mkQ(`${testId}-l-27`, 27, 'mcq_single', 'Before recording audio, what must the students obtain?', ['A'], 'Cần xin chữ ký đồng thuận đạo đức của phụ huynh ("parents sign ethics consent forms").', t3[4].startSeconds! + 1, [
      { key: 'A', text: 'Signed consent forms from parents' },
      { key: 'B', text: 'Approval from local mayors' },
      { key: 'C', text: 'Backup microphones from IT' },
    ], 'Trước khi thu âm cần gì? → Phiếu đồng thuận có chữ ký phụ huynh.'),
    mkQ(`${testId}-l-28`, 28, 'mcq_single', 'Which survey item does the tutor criticise?', ['B'], 'Giảng viên nhận xét Câu hỏi 4 diễn đạt còn mơ hồ ("ambiguous").', t3[4].startSeconds! + 4, [
      { key: 'A', text: 'Question 1' },
      { key: 'B', text: 'Question 4' },
      { key: 'C', text: 'Question 9' },
    ], 'Câu hỏi nào trong phiếu bị góp ý? → Câu số 4.'),
    mkQ(`${testId}-l-29`, 29, 'mcq_single', 'What will Maya do later this evening?', ['A'], 'Maya hứa tối nay sẽ viết lại Câu 4 cho đơn giản dễ hiểu.', t3[5].startSeconds! + 1, [
      { key: 'A', text: 'Simplify Question 4 wording' },
      { key: 'B', text: 'Visit rural schools in person' },
      { key: 'C', text: 'Design poster flyers' },
    ], 'Maya sẽ làm gì tối nay? → Đơn giản hóa câu chữ Câu hỏi 4.'),
    mkQ(`${testId}-l-30`, 30, 'mcq_single', 'What task is Daniel responsible for before Friday?', ['C'], 'Daniel đang chuẩn bị các slide biểu đồ cho buổi seminar thứ Sáu.', t3[5].startSeconds! + 4, [
      { key: 'A', text: 'Transcribing parent emails' },
      { key: 'B', text: 'Booking the seminar hall' },
      { key: 'C', text: 'Preparing the chart slides' },
    ], 'Daniel phụ trách công việc gì cho thứ Sáu? → Chuẩn bị slide biểu đồ.'),
  ];

  // Part 4: Full 10-question Marine Ecology Lecture covering ALL 10 keywords in exact order Q31–Q40
  const t4 = withTimedTranscript(testId, 4, [
    { speaker: 'Lecturer', text: 'Good morning everyone. Today our marine ecology lecture examines how tropical coral reefs react to environmental stress.', translationVi: 'Chào buổi sáng các em. Bài giảng sinh thái biển hôm nay tìm hiểu cách các rạn san hô nhiệt đới phản ứng trước áp lực môi trường.', isAnswerCue: true },
    { speaker: 'Lecturer', text: 'First, even a one-degree rise in sea temperature forces reefs to expel microscopic partners. Global bleaching spiked dramatically in 1998 during an intense El Nino event.', translationVi: 'Thứ nhất, chỉ cần nhiệt độ nước biển tăng 1 độ cũng khiến san hô đẩy sinh vật cộng sinh ra ngoài. Hiện tượng tẩy trắng toàn cầu tăng vọt năm 1998.', isAnswerCue: true },
    { speaker: 'Lecturer', text: 'Because reefs shelter juvenile fish from predators, losses strike coastal fishing villages first, disrupting food supplies and shoreline storm protection.', translationVi: 'Vì rạn san hô che chắn cá con, thiệt hại đánh trực tiếp vào các làng chài ven biển (coastal) trước tiên.', isAnswerCue: true },
    { speaker: 'Lecturer', text: 'Reef survival also hinges on ocean currents delivering fresh plankton and maintaining adequate dissolved oxygen levels throughout warm shallow lagoons.', translationVi: 'Sự sống còn của rạn cũng phụ thuộc vào dòng hải lưu (currents) mang sinh vật phù du và duy trì nồng độ oxy (oxygen) hòa tan ổn định.', isAnswerCue: true },
    { speaker: 'Lecturer', text: 'Under normal conditions, symbiotic algae live inside coral tissues, supplying ninety percent of the energy corals need to build limestone skeletons.', translationVi: 'Trong điều kiện bình thường, tảo cộng sinh (algae) sống trong mô san hô cung cấp tới 90% năng lượng.', isAnswerCue: true },
    { speaker: 'Lecturer', text: 'To track damage faster, researchers now rely on high-resolution seafloor mapping powered by orbital satellites that monitor reef recovery across entire archipelagos.', translationVi: 'Để theo dõi thiệt hại nhanh hơn, nhà khoa học dùng kỹ thuật lập bản đồ (mapping) đáy biển bằng vệ tinh (satellites) giúp giám sát khả năng phục hồi (recovery).', isAnswerCue: true },
  ]);

  const p4Notes: { prompt: string; ans: string[]; lineIdx: number; exp: string; trans: string }[] = [
    { prompt: 'Tropical reefs composed of tiny marine animals known as ___.', ans: ['coral'], lineIdx: 0, exp: 'Mở đầu nhắc chủ đề rạn san hô (coral).', trans: 'Rạn san hô nhiệt đới (coral).' },
    { prompt: 'Bleaching is triggered by rising ocean ___.', ans: ['temperature'], lineIdx: 1, exp: 'Nhiệt độ nước biển tăng ("rise in sea temperature").', trans: 'Tẩy trắng xảy ra do nhiệt độ đại dương tăng.' },
    { prompt: 'A major global bleaching event peaked in ___.', ans: ['1998'], lineIdx: 1, exp: 'Giảng viên nêu rõ năm 1998.', trans: 'Đợt tẩy trắng lớn toàn cầu đạt đỉnh năm 1998.' },
    { prompt: 'Fishing communities in ___ areas suffer earliest losses.', ans: ['coastal'], lineIdx: 2, exp: 'Các làng chài ven biển: coastal.', trans: 'Cộng đồng đánh bắt ở khu vực ven biển (coastal) chịu thiệt hại sớm nhất.' },
    { prompt: 'Fresh plankton arrives via seasonal ocean ___.', ans: ['currents'], lineIdx: 3, exp: 'Dòng hải lưu: currents.', trans: 'Sinh vật phù du được đưa tới nhờ các dòng hải lưu (currents).' },
    { prompt: 'Warm shallow lagoons must preserve sufficient dissolved ___.', ans: ['oxygen'], lineIdx: 3, exp: 'Mực oxy hòa tan: oxygen.', trans: 'Đầm phá nông phải duy trì đủ lượng oxy (oxygen) hòa tan.' },
    { prompt: 'Limestone growth receives energy from symbiotic ___.', ans: ['algae'], lineIdx: 4, exp: 'Tảo cộng sinh: algae.', trans: 'Năng lượng tạo khung đá vôi lấy từ tảo (algae) cộng sinh.' },
    { prompt: 'Scientists speed up damage surveys through high-resolution seafloor ___.', ans: ['mapping'], lineIdx: 5, exp: 'Lập bản đồ đáy biển: mapping.', trans: 'Giới khoa học đẩy nhanh khảo sát bằng lập bản đồ (mapping) đáy biển.' },
    { prompt: 'Wide ocean imagery is gathered continuously by orbital ___.', ans: ['satellites'], lineIdx: 5, exp: 'Vệ tinh quỹ đạo: satellites.', trans: 'Ảnh đại dương diện rộng thu thập qua vệ tinh (satellites).' },
    { prompt: 'Tracking over five years helps verify natural reef ___.', ans: ['recovery'], lineIdx: 5, exp: 'Giám sát sự phục hồi của rạn: recovery.', trans: 'Theo dõi dài hạn xác nhận sự phục hồi (recovery) của rạn.' },
  ];

  const p4Questions = p4Notes.map((n, idx) =>
    mkQ(`${testId}-l-${31 + idx}`, 31 + idx, 'gap_fill', n.prompt, n.ans, n.exp, (t4[n.lineIdx]?.startSeconds ?? 0) + 1, undefined, n.trans)
  );

  return [
    {
      partNumber: 1,
      title: `Part 1: Riverside Sports Membership (${year})`,
      context: 'Hội thoại đăng ký thẻ thành viên trung tâm thể thao (Câu 1–10).',
      accent: 'UK',
      transcript: t1,
      groups: [{
        id: `${testId}-lg-1`,
        title: 'Questions 1–10: Form Completion',
        instruction: 'Write ONE WORD AND/OR A NUMBER for each answer.',
        questionType: 'gap_fill',
        questions: p1Questions,
      }],
    },
    {
      partNumber: 2,
      title: `Part 2: Botanical Heritage Park Map (${year})`,
      context: 'Độc thoại hướng dẫn bản đồ công viên & quy định tham quan (Câu 11–20).',
      accent: 'AU',
      transcript: t2,
      groups: [
        {
          id: `${testId}-lg-2-map`,
          title: 'Questions 11–15: Map Labelling',
          instruction: 'Write the correct letter, A–E, next to questions 11–15.',
          questionType: 'map_diagram',
          visualSvg: botanicalMapSvg,
          questions: p2MapQuestions,
        },
        {
          id: `${testId}-lg-2-mcq`,
          title: 'Questions 16–20: Visitor Information',
          instruction: 'Choose the correct letter, A, B, or C.',
          questionType: 'mcq_single',
          questions: p2McqQuestions,
        },
      ],
    },
    {
      partNumber: 3,
      title: `Part 3: Rural Education Research Tutorial (${year})`,
      context: 'Thảo luận giữa giảng viên và sinh viên về thiết kế khảo sát (Câu 21–30).',
      accent: 'Mixed',
      transcript: t3,
      groups: [{
        id: `${testId}-lg-3`,
        title: 'Questions 21–30: Multiple Choice',
        instruction: 'Choose the correct letter, A, B, or C.',
        questionType: 'mcq_single',
        questions: p3Questions,
      }],
    },
    {
      partNumber: 4,
      title: `Part 4: Tropical Marine Ecology Lecture (${year})`,
      context: 'Bài giảng đại học về bảo tồn và phục hồi rạn san hô (Câu 31–40).',
      accent: 'US',
      transcript: t4,
      groups: [{
        id: `${testId}-lg-4`,
        title: 'Questions 31–40: Lecture Notes Completion',
        instruction: 'Write ONE WORD AND/OR A NUMBER ONLY for each answer.',
        questionType: 'gap_fill',
        questions: p4Questions,
      }],
    },
  ];
}

function buildListeningSetB(testId: string, year: number): IeltsListeningPart[] {
  // Alternate authentic 40-question set (Library + Museum SVG Floor Plan + Bakery Waste Study + Urban Microclimate Lecture)
  const t1 = withTimedTranscript(testId, 1, [
    { speaker: 'Librarian', text: 'Welcome to Northgate City Library. Let me set up your borrower card. What is your full name?', translationVi: 'Chào mừng tới Thư viện Thành phố Northgate. Cho tôi xin họ tên để làm thẻ mượn sách nhé?' },
    { speaker: 'Member', text: 'Thanks! My first name is Clara and my surname is Whitfield, W-H-I-T-F-I-E-L-D. Wait — let me spell that cleanly: Whitfield.', translationVi: 'Cảm ơn! Tên tôi là Clara, họ Whitfield.', isAnswerCue: true },
    { speaker: 'Librarian', text: 'And what is your street address and contact number? Last month’s application listed Oak Street.', translationVi: 'Địa chỉ đường và số liên hệ hiện tại của bạn là gì? Hồ sơ cũ ghi Oak Street.' },
    { speaker: 'Member', text: 'We moved this winter to fourteen Cedar Avenue. My mobile number ends in 9421, and my postcode is NW3 6TR.', translationVi: 'Mùa đông này nhà tôi chuyển sang 14 đại lộ Cedar. Số đuôi điện thoại là 9421, mã bưu chính NW3 6TR.', isAnswerCue: true },
    { speaker: 'Librarian', text: 'Are you borrowing general fiction, or do you want access to our basement archive and Saturday printing workshop?', translationVi: 'Bạn muốn mượn tiểu thuyết thường hay cần quyền vào kho lưu trữ hầm và lớp in ấn thứ Bảy?' },
    { speaker: 'Member', text: 'I mainly study architecture, so archive access please. Saturday classes are full until Tuesday, so put me down for the Tuesday workshop instead.', translationVi: 'Tôi học ngành kiến trúc nên cho tôi đăng ký vào kho lưu trữ. Lớp thứ Bảy kín chỗ nên xếp tôi vào lớp thứ Ba nhé.', isAnswerCue: true },
    { speaker: 'Librarian', text: 'Noted. The standard card is free, though archive locker rental costs eight pounds per term, and loans must return every fourteen days.', translationVi: 'Đã ghi nhận. Thẻ thường miễn phí, thuê tủ kho lưu trữ giá 8 bảng mỗi kỳ, hạn trả sách là mỗi 14 ngày.', isAnswerCue: true },
    { speaker: 'Member', text: 'Got it. Also I arrived by bicycle today — can I lock it near the east courtyard?', translationVi: 'Tôi hiểu rồi. Hôm nay tôi đi xe đạp tới — tôi khóa xe ở sân phía đông được không?', isAnswerCue: true },
    { speaker: 'Librarian', text: 'Yes, the covered bike rack by the courtyard takes card access, and our volunteer guide is always at Desk Three.', translationVi: 'Được chứ, nhà xe có mái che ở sân đông quẹt thẻ là mở, và bạn tìm tình nguyện viên tại Bàn số 3.', isAnswerCue: true },
  ]);

  const p1Qs: IeltsQuestion[] = [
    mkQ(`${testId}-l-1`, 1, 'gap_fill', 'Applicant surname: ___', ['Whitfield'], 'Đánh vần W-H-I-T-F-I-E-L-D.', t1[1].startSeconds! + 2, undefined, 'Họ người đăng ký: Whitfield.'),
    mkQ(`${testId}-l-2`, 2, 'gap_fill', 'Current street address: 14 ___ Avenue', ['Cedar'], 'Chuyển từ Oak Street sang Cedar Avenue.', t1[3].startSeconds! + 1, undefined, 'Tên đường mới: Cedar Avenue.'),
    mkQ(`${testId}-l-3`, 3, 'gap_fill', 'Phone last four digits: ___', ['9421'], 'Số đuôi điện thoại 9421.', t1[3].startSeconds! + 2, undefined, '4 số cuối điện thoại: 9421.'),
    mkQ(`${testId}-l-4`, 4, 'gap_fill', 'Postcode: NW3 ___', ['6TR'], 'Mã bưu chính kết thúc bằng 6TR.', t1[3].startSeconds! + 4, undefined, 'Mã bưu chính: NW3 6TR.'),
    mkQ(`${testId}-l-5`, 5, 'gap_fill', 'Main subject studied: ___', ['architecture'], 'Ngành học chính: architecture.', t1[5].startSeconds! + 1, undefined, 'Ngành học: Kiến trúc (architecture).'),
    mkQ(`${testId}-l-6`, 6, 'gap_fill', 'Preferred workshop day: ___', ['Tuesday'], 'Đổi từ thứ Bảy (full) sang Tuesday.', t1[5].startSeconds! + 4, undefined, 'Ngày học workshop: Thứ Ba (Tuesday).'),
    mkQ(`${testId}-l-7`, 7, 'gap_fill', 'Archive locker fee per term: £___', ['8', 'eight'], 'Phí tủ lưu trữ: £8 mỗi kỳ.', t1[6].startSeconds! + 2, undefined, 'Phí thuê tủ: £8.'),
    mkQ(`${testId}-l-8`, 8, 'gap_fill', 'Standard loan duration: ___ days', ['14', 'fourteen'], 'Thời hạn mượn sách: 14 ngày.', t1[6].startSeconds! + 4, undefined, 'Hạn trả sách: 14 ngày.'),
    mkQ(`${testId}-l-9`, 9, 'gap_fill', 'Bicycle rack location: ___ courtyard', ['east'], 'Bãi để xe đạp nằm ở sân phía đông (east).', t1[7].startSeconds! + 2, undefined, 'Vị trí bãi xe: sân phía Đông (east).'),
    mkQ(`${testId}-l-10`, 10, 'gap_fill', 'Volunteer guide station: Desk ___', ['3', 'Three'], 'Tình nguyện viên trực tại Desk 3.', t1[8].startSeconds! + 3, undefined, 'Bàn hướng dẫn: Desk 3.'),
  ];

  const museumMapSvg = `<svg viewBox="0 0 380 200" width="100%" height="200" role="img" aria-label="Riverside Museum Ground Floor Plan">
    <rect x="8" y="8" width="364" height="184" rx="12" fill="none" stroke="currentColor" stroke-width="2" />
    <text x="190" y="24" text-anchor="middle" fill="currentColor" font-size="11" font-weight="700">North River Terrace</text>
    <rect x="20" y="34" width="90" height="44" rx="8" fill="none" stroke="currentColor" stroke-dasharray="4 3" />
    <text x="65" y="61" text-anchor="middle" fill="currentColor" font-size="14" font-weight="800">C</text>
    <rect x="145" y="34" width="90" height="38" rx="8" fill="none" stroke="currentColor" stroke-dasharray="4 3" />
    <text x="190" y="58" text-anchor="middle" fill="currentColor" font-size="14" font-weight="800">D</text>
    <rect x="270" y="34" width="90" height="44" rx="8" fill="none" stroke="currentColor" stroke-dasharray="4 3" />
    <text x="315" y="61" text-anchor="middle" fill="currentColor" font-size="14" font-weight="800">E</text>
    <rect x="150" y="92" width="80" height="28" rx="6" fill="none" stroke="currentColor" />
    <text x="190" y="110" text-anchor="middle" fill="currentColor" font-size="10" font-weight="700">Lobby Clock</text>
    <rect x="20" y="132" width="90" height="42" rx="8" fill="none" stroke="currentColor" stroke-dasharray="4 3" />
    <text x="65" y="158" text-anchor="middle" fill="currentColor" font-size="14" font-weight="800">A</text>
    <rect x="270" y="132" width="90" height="42" rx="8" fill="none" stroke="currentColor" stroke-dasharray="4 3" />
    <text x="315" y="158" text-anchor="middle" fill="currentColor" font-size="14" font-weight="800">B</text>
    <text x="190" y="184" text-anchor="middle" fill="currentColor" font-size="12" font-weight="800">▲ Street Entrance</text>
  </svg>`;

  const t2 = withTimedTranscript(testId, 2, [
    { speaker: 'Curator', text: 'Good afternoon and welcome to the Riverside Transport Museum. As you step inside the Street Entrance facing the Lobby Clock, notice our newly painted wing badges A through E.', translationVi: 'Chào buổi chiều tại Bảo tàng Giao thông Ven sông. Ngay từ cổng vào đối diện Đồng hồ Sảnh chính là các khu ký hiệu từ A tới E.' },
    { speaker: 'Curator', text: 'To your immediate left at zone A is our Lockers and Cloakroom, free for visitors storing bulky backpacks before entering the galleries.', translationVi: 'Ngay bên trái tại ô A là Phòng gửi đồ & tủ khóa miễn phí cho ba lô cỡ lớn.', isAnswerCue: true },
    { speaker: 'Curator', text: 'Over on the bottom right at B is the Souvenir Bookshop, where exhibition catalogues are discounted by twenty percent for museum members.', translationVi: 'Phía dưới bên phải tại ô B là Hiệu sách Lưu niệm, giảm giá 20% sách triển lãm cho hội viên.', isAnswerCue: true },
    { speaker: 'Curator', text: 'Past the Lobby Clock in the top left room at C sits the Steam Engine Hall; we ask guests not to touch the brass levers while restoration volunteers oil the wheels.', translationVi: 'Qua Đồng hồ Sảnh ở phòng trên cùng bên trái tại C là Khu Đầu máy Hơi nước; xin không chạm vào cần gạt đồng.', isAnswerCue: true },
    { speaker: 'Curator', text: 'In the centre facing North River Terrace at D is the Aviation Balcony, and finally the Electric Ferry Cinema occupies the top right corner at E, screening short documentaries every forty-five minutes.', translationVi: 'Chính giữa phía bắc tại D là Ban công Hàng không, còn Rạp Phà Điện nằm ở góc trên bên phải tại E, chiếu phim mỗi 45 phút.', isAnswerCue: true },
  ]);

  const p2MapQs: IeltsQuestion[] = [
    mkQ(`${testId}-l-11`, 11, 'map_diagram', 'Lockers and Cloakroom', ['A'], 'Bên trái ngay cổng vào ở ô A.', t2[1].startSeconds! + 1, undefined, 'Tủ gửi đồ: A.'),
    mkQ(`${testId}-l-12`, 12, 'map_diagram', 'Souvenir Bookshop', ['B'], 'Góc dưới bên phải tại ô B.', t2[2].startSeconds! + 1, undefined, 'Hiệu sách lưu niệm: B.'),
    mkQ(`${testId}-l-13`, 13, 'map_diagram', 'Steam Engine Hall', ['C'], 'Góc trên bên trái ở ô C.', t2[3].startSeconds! + 1, undefined, 'Phòng đầu máy hơi nước: C.'),
    mkQ(`${testId}-l-14`, 14, 'map_diagram', 'Aviation Balcony', ['D'], 'Chính giữa hướng ra sân sông tại ô D.', t2[4].startSeconds! + 1, undefined, 'Ban công Hàng không: D.'),
    mkQ(`${testId}-l-15`, 15, 'map_diagram', 'Electric Ferry Cinema', ['E'], 'Góc trên bên phải tại ô E.', t2[4].startSeconds! + 3, undefined, 'Rạp Phà Điện: E.'),
  ];

  const p2McqQs: IeltsQuestion[] = [
    mkQ(`${testId}-l-16`, 16, 'mcq_single', 'Why are visitors encouraged to use zone A before touring?', ['B'], 'Đề nghị gửi ba lô cồng kềnh trước khi vào phòng trưng bày.', t2[1].startSeconds! + 3, [
      { key: 'A', text: 'Phones must be turned off inside' },
      { key: 'B', text: 'To store bulky backpacks safely' },
      { key: 'C', text: 'To collect paper admission tickets' },
    ], 'Vì sao nên dùng khu A trước? → Cất giữ ba lô lớn gọn gàng.'),
    mkQ(`${testId}-l-17`, 17, 'mcq_single', 'What discount do museum members receive at the bookshop?', ['A'], 'Hội viên được giảm 20% sách triển lãm.', t2[2].startSeconds! + 3, [
      { key: 'A', text: '20% off catalogues' },
      { key: 'B', text: '50% off toy trains' },
      { key: 'C', text: 'Free coffee vouchers' },
    ], 'Hội viên được ưu đãi gì ở hiệu sách? → Giảm 20% sách triển lãm.'),
    mkQ(`${testId}-l-18`, 18, 'mcq_single', 'What rule applies inside the Steam Engine Hall?', ['C'], 'Cấm chạm vào các cần gạt đồng ("not to touch the brass levers").', t2[3].startSeconds! + 3, [
      { key: 'A', text: 'No umbrellas allowed' },
      { key: 'B', text: 'Wait outside during noon lunch' },
      { key: 'C', text: 'Do not touch brass levers' },
    ], 'Nội quy trong khu Đầu máy Hơi nước? → Không chạm tay vào cần đồng.'),
    mkQ(`${testId}-l-19`, 19, 'mcq_single', 'Who is currently servicing the steam engine wheels?', ['B'], 'Các tình nguyện viên phục chế ("restoration volunteers") đang tra dầu.', t2[3].startSeconds! + 5, [
      { key: 'A', text: 'External city builders' },
      { key: 'B', text: 'Restoration volunteers' },
      { key: 'C', text: 'Engineering undergraduates' },
    ], 'Ai đang bảo dưỡng bánh xe hơi nước? → Tình nguyện viên phục chế.'),
    mkQ(`${testId}-l-20`, 20, 'mcq_single', 'How often does the Electric Ferry Cinema run?', ['A'], 'Phim tài liệu chiếu 45 phút một lần.', t2[4].startSeconds! + 5, [
      { key: 'A', text: 'Every 45 minutes' },
      { key: 'B', text: 'Every 15 minutes' },
      { key: 'C', text: 'Only on Sunday evenings' },
    ], 'Lịch chiếu rạp Phà Điện? → Cứ 45 phút một suất.'),
  ];

  const t3 = withTimedTranscript(testId, 3, [
    { speaker: 'Tutor', text: 'So Sam and Priya, let us review your campus bakery food waste report before submission.', translationVi: 'Sam và Priya, mình cùng rà soát báo cáo chống lãng phí bánh mì trong trường trước khi nộp nhé.' },
    { speaker: 'Student', text: 'Initially we wanted fifty supermarket managers for interviews, yet after seeing low reply rates we polled two hundred university students online.', translationVi: 'Ban đầu tụi em định phỏng vấn 50 quản lý siêu thị, nhưng vì tỷ lệ trả lời thấp nên đã đổi sang khảo sát online 200 sinh viên.', isAnswerCue: true },
    { speaker: 'Tutor', text: 'Wise change. What was the sharpest finding in your questionnaire replies?', translationVi: 'Thay đổi sáng suốt. Phát hiện rõ rệt nhất từ khảo sát là gì?' },
    { speaker: 'Student', text: 'Over sixty percent were eager to buy unsold loaves if discounted by half after seven p.m., though almost nobody cared about green posters near tills.', translationVi: 'Hơn 60% sẵn sàng mua bánh mì cuối ngày nếu giảm 50% sau 7 giờ tối, trong khi hầu như chẳng ai để ý áp phích xanh gần quầy thu ngân.', isAnswerCue: true },
    { speaker: 'Tutor', text: 'Look closely at Table Two: your bar labels swapped Wednesday and Thursday leftovers, so fix that graphic before printing.', translationVi: 'Nhìn kỹ Bảng 2 nhé: nhãn cột đã bị tráo ngược giữa Thứ Tư và Thứ Năm, sửa lại biểu đồ trước khi in.', isAnswerCue: true },
    { speaker: 'Student', text: 'Thank you for catching that! Also the catering manager promised a freezer trial next month to keep surplus baguettes fresh.', translationVi: 'Cảm ơn thầy đã phát hiện! Quản lý căng tin cũng hứa thử nghiệm tủ đông tháng tới để giữ bánh mì còn tươi.', isAnswerCue: true },
  ]);

  const p3Qs: IeltsQuestion[] = [
    mkQ(`${testId}-l-21`, 21, 'mcq_single', 'Who did the students originally intend to interview?', ['A'], 'Ban đầu định phỏng vấn 50 quản lý siêu thị.', t3[1].startSeconds! + 1, [
      { key: 'A', text: 'Supermarket managers' },
      { key: 'B', text: 'Kitchen apprentices' },
      { key: 'C', text: 'Local farmers' },
    ], 'Ban đầu định phỏng vấn ai? → Quản lý siêu thị.'),
    mkQ(`${testId}-l-22`, 22, 'mcq_single', 'Why did they abandon manager interviews?', ['B'], 'Do tỷ lệ phản hồi thấp ("low reply rates").', t3[1].startSeconds! + 3, [
      { key: 'A', text: 'Head office forbade recordings' },
      { key: 'B', text: 'Response rates were too low' },
      { key: 'C', text: 'Travel costs exceeded budget' },
    ], 'Tại sao hủy phỏng vấn quản lý? → Tỷ lệ phản hồi thấp.'),
    mkQ(`${testId}-l-23`, 23, 'mcq_single', 'How many university students completed the online poll?', ['C'], 'Đã khảo sát 200 sinh viên ("two hundred university students").', t3[1].startSeconds! + 5, [
      { key: 'A', text: '50' },
      { key: 'B', text: '120' },
      { key: 'C', text: '200' },
    ], 'Bao nhiêu sinh viên tham gia khảo sát? → 200 sinh viên.'),
    mkQ(`${testId}-l-24`, 24, 'mcq_single', 'What percentage agreed to buy discounted evening bread?', ['B'], 'Hơn 60% ("Over sixty percent") sẵn sàng mua.', t3[3].startSeconds! + 1, [
      { key: 'A', text: 'Around 35%' },
      { key: 'B', text: 'Over 60%' },
      { key: 'C', text: 'Nearly 90%' },
    ], 'Tỷ lệ sẵn sàng mua bánh giảm giá buổi tối? → Trên 60%.'),
    mkQ(`${testId}-l-25`, 25, 'mcq_single', 'Which discount level appealed most to student buyers?', ['A'], 'Giảm một nửa giá ("discounted by half").', t3[3].startSeconds! + 2, [
      { key: 'A', text: 'A 50% evening reduction' },
      { key: 'B', text: 'Buy two get third free' },
      { key: 'C', text: 'A 10% loyalty stamp' },
    ], 'Mức giảm giá thu hút nhất? → Giảm nửa giá 50%.'),
    mkQ(`${testId}-l-26`, 26, 'mcq_single', 'When does the evening clearance pricing begin?', ['C'], 'Sau 7 giờ tối ("after seven p.m.").', t3[3].startSeconds! + 3, [
      { key: 'A', text: 'After 5 p.m.' },
      { key: 'B', text: 'After 6 p.m.' },
      { key: 'C', text: 'After 7 p.m.' },
    ], 'Giảm giá cuối ngày bắt đầu từ mấy giờ? → Sau 7 giờ tối.'),
    mkQ(`${testId}-l-27`, 27, 'mcq_single', 'What had almost zero influence on buyer choices?', ['B'], 'Áp phích bảo vệ môi trường gần quầy thu ngân hầu như vô tác dụng.', t3[3].startSeconds! + 5, [
      { key: 'A', text: 'Clear expiry dates' },
      { key: 'B', text: 'Green posters near tills' },
      { key: 'C', text: 'Smell of fresh baking' },
    ], 'Yếu tố nào ít tác động nhất? → Áp phích gần quầy thu ngân.'),
    mkQ(`${testId}-l-28`, 28, 'mcq_single', 'What error did the tutor notice in Table Two?', ['A'], 'Nhãn ngày Thứ Tư và Thứ Năm bị đảo ngược.', t3[4].startSeconds! + 2, [
      { key: 'A', text: 'Swapped weekday column labels' },
      { key: 'B', text: 'Missing currency symbols' },
      { key: 'C', text: 'Outdated 2019 figures' },
    ], 'Lỗi ở Bảng 2 là gì? → Đảo nhầm nhãn cột ngày trong tuần.'),
    mkQ(`${testId}-l-29`, 29, 'mcq_single', 'Which type of bread will be tested in next month’s trial?', ['C'], 'Bánh mì baguette dư ("surplus baguettes").', t3[5].startSeconds! + 3, [
      { key: 'A', text: 'Wholegrain muffins' },
      { key: 'B', text: 'Croissants' },
      { key: 'C', text: 'Surplus baguettes' },
    ], 'Loại bánh nào sẽ thử nghiệm bảo quản tháng sau? → Baguette còn dư.'),
    mkQ(`${testId}-l-30`, 30, 'mcq_single', 'What equipment will the catering manager test?', ['B'], 'Thử nghiệm tủ đông ("freezer trial").', t3[5].startSeconds! + 2, [
      { key: 'A', text: 'Solar ovens' },
      { key: 'B', text: 'A freezer storage trial' },
      { key: 'C', text: 'Mobile payment apps' },
    ], 'Quản lý căng tin hứa thử thiết bị gì? → Tủ đông bảo quản.'),
  ];

  const t4 = withTimedTranscript(testId, 4, [
    { speaker: 'Lecturer', text: 'Today we explore urban microclimates and why dense glass cities often trap summer heat far more intensely than surrounding farmland.', translationVi: 'Hôm nay chúng ta tìm hiểu vi khí hậu đô thị và lý do thành phố nhiều kính tích nhiệt mùa hè mạnh hơn vùng nông thôn.', isAnswerCue: true },
    { speaker: 'Lecturer', text: 'Dark asphalt roads absorb incoming solar radiation all afternoon, releasing stored energy slowly overnight and keeping street air warmer.', translationVi: 'Mặt đường nhựa sẫm màu (asphalt) hấp thụ bức xạ mặt trời suốt chiều và tỏa nhiệt chậm vào ban đêm.', isAnswerCue: true },
    { speaker: 'Lecturer', text: 'A proven antidote is planting multi-layered canopy shade along broad boulevards, where leaf moisture lowers afternoon pavement glare via natural evaporation.', translationVi: 'Cách hiệu quả là trồng tán cây nhiều tầng che bóng (shade) dọc đại lộ, làm mát nhờ sự bốc hơi (evaporation).', isAnswerCue: true },
    { speaker: 'Lecturer', text: 'Roof coatings also matter: switching black bitumen roofs to pale reflective white paint cut peak attic temperatures by eight degrees in Athens.', translationVi: 'Lớp sơn mái nhà rất quan trọng: sơn trắng phản xạ nhiệt giúp giảm đỉnh nhiệt tầng áp mái tới 8 độ ở Athens.', isAnswerCue: true },
    { speaker: 'Lecturer', text: 'Additionally, narrow pedestrian canals and porous stone tiles reduce stormwater flooding while helping evening sea breezes circulate inland.', translationVi: 'Ngoài ra gạch thấm nước (porous) và kênh hẹp giúp giảm ngập lụt và dẫn gió (breezes) biển thổi sâu vào nội đô.', isAnswerCue: true },
    { speaker: 'Lecturer', text: 'Cities linking satellite thermal sensors directly to neighbourhood clinics can warn elderly citizens early whenever nighttime temperatures fail to cool.', translationVi: 'Kết nối cảm biến nhiệt vệ tinh tới phòng khám giúp cảnh báo sớm cư dân cao tuổi (elderly) trước sóng nhiệt ban đêm.', isAnswerCue: true },
  ]);

  const p4Notes: { prompt: string; ans: string[]; lineIdx: number; exp: string; trans: string }[] = [
    { prompt: 'Surrounding rural ___ stays significantly cooler at night.', ans: ['farmland'], lineIdx: 0, exp: 'Vùng nông thôn xung quanh: farmland.', trans: 'Đất nông nghiệp ngoại ô mát hơn rõ rệt.' },
    { prompt: 'Dark ___ roads absorb solar heat through the afternoon.', ans: ['asphalt'], lineIdx: 1, exp: 'Đường nhựa tối màu: asphalt.', trans: 'Đường nhựa (asphalt) hấp thụ bức xạ nhiệt.' },
    { prompt: 'Multi-layered street trees cool air by casting wide ___.', ans: ['shade'], lineIdx: 2, exp: 'Tạo bóng râm rộng: shade.', trans: 'Cây xanh nhiều tầng tạo bóng mát (shade).' },
    { prompt: 'Moisture from green leaves lowers air warmth through natural ___.', ans: ['evaporation'], lineIdx: 2, exp: 'Sự bốc hơi tự nhiên: evaporation.', trans: 'Hơi ẩm từ lá làm mát qua quá trình bốc hơi (evaporation).' },
    { prompt: 'Applying reflective ___ paint lowers roof temperatures.', ans: ['white'], lineIdx: 3, exp: 'Sơn trắng phản xạ nhiệt: white.', trans: 'Sơn trắng (white) giúp phản xạ bức xạ mặt trời.' },
    { prompt: 'Attic temperatures in ___ dropped by up to eight degrees.', ans: ['Athens'], lineIdx: 3, exp: 'Thí nghiệm tại thành phố Athens.', trans: 'Nhiệt độ tầng mái tại Athens giảm tới 8 độ.' },
    { prompt: 'Drainage is improved by laying ___ stone tiles along paths.', ans: ['porous'], lineIdx: 4, exp: 'Đá lát thấm nước: porous.', trans: 'Lát gạch thấm nước (porous) giảm ngập úng.' },
    { prompt: 'Unblocked corridors invite cool evening sea ___ inland.', ans: ['breezes'], lineIdx: 4, exp: 'Gió biển mát ban đêm: breezes.', trans: 'Hành lang thông thoáng đón gió biển (breezes).' },
    { prompt: 'Cities connect thermal ___ directly with local clinics.', ans: ['sensors'], lineIdx: 5, exp: 'Cảm biến nhiệt: sensors.', trans: 'Kết nối cảm biến nhiệt (sensors) với trạm y tế.' },
    { prompt: 'Early heat alerts protect vulnerable ___ residents.', ans: ['elderly'], lineIdx: 5, exp: 'Nhóm cư dân cao tuổi: elderly.', trans: 'Cảnh báo sớm bảo vệ cư dân cao tuổi (elderly).' },
  ];

  const p4Qs = p4Notes.map((n, idx) =>
    mkQ(`${testId}-l-${31 + idx}`, 31 + idx, 'gap_fill', n.prompt, n.ans, n.exp, (t4[n.lineIdx]?.startSeconds ?? 0) + 1, undefined, n.trans)
  );

  return [
    {
      partNumber: 1,
      title: `Part 1: Northgate City Library Registration (${year})`,
      context: 'Hội thoại đăng ký thẻ thư viện & lớp học workshop cuối tuần (Câu 1–10).',
      accent: 'UK',
      transcript: t1,
      groups: [{
        id: `${testId}-lg-1`,
        title: 'Questions 1–10: Borrower Registration',
        instruction: 'Write ONE WORD AND/OR A NUMBER for each answer.',
        questionType: 'gap_fill',
        questions: p1Qs,
      }],
    },
    {
      partNumber: 2,
      title: `Part 2: Riverside Transport Museum Plan (${year})`,
      context: 'Hướng dẫn sơ đồ bảo tàng & nội quy phòng trưng bày (Câu 11–20).',
      accent: 'UK',
      transcript: t2,
      groups: [
        {
          id: `${testId}-lg-2-map`,
          title: 'Questions 11–15: Museum Floor Plan',
          instruction: 'Write the correct letter, A–E, next to questions 11–15.',
          questionType: 'map_diagram',
          visualSvg: museumMapSvg,
          questions: p2MapQs,
        },
        {
          id: `${testId}-lg-2-mcq`,
          title: 'Questions 16–20: Gallery Guidelines',
          instruction: 'Choose the correct letter, A, B, or C.',
          questionType: 'mcq_single',
          questions: p2McqQs,
        },
      ],
    },
    {
      partNumber: 3,
      title: `Part 3: Campus Bakery Food Waste Study (${year})`,
      context: 'Thảo luận đánh giá dữ liệu khảo sát & sửa biểu đồ nghiên cứu (Câu 21–30).',
      accent: 'Mixed',
      transcript: t3,
      groups: [{
        id: `${testId}-lg-3`,
        title: 'Questions 21–30: Tutorial Review',
        instruction: 'Choose the correct letter, A, B, or C.',
        questionType: 'mcq_single',
        questions: p3Qs,
      }],
    },
    {
      partNumber: 4,
      title: `Part 4: Urban Microclimates & City Cooling (${year})`,
      context: 'Bài giảng quy hoạch đô thị chống hiệu ứng đảo nhiệt (Câu 31–40).',
      accent: 'AU',
      transcript: t4,
      groups: [{
        id: `${testId}-lg-4`,
        title: 'Questions 31–40: Lecture Summary',
        instruction: 'Write ONE WORD ONLY for each answer.',
        questionType: 'gap_fill',
        questions: p4Qs,
      }],
    },
  ];
}

function buildReadingSetA(testId: string): IeltsReadingPassage[] {
  const p1ParaA =
    'Across rapidly warming cities, municipal planners are turning tiny patches of unused asphalt into dense pockets of native woodland known as micro-forests. First pioneered by Japanese botanist Akira Miyawaki in the 1970s, the method packs up to thirty native tree and shrub species into an area no larger than a tennis court.';
  const p1ParaB =
    'Unlike conventional urban parks where trees are spaced wide apart, Miyawaki plots rely on intense competition for sunlight. Saplings grow up to ten times faster during their first three years, forming a multi-layered canopy that shades pavements and traps airborne particulates. Measurements in Utrecht showed surface temperatures inside a three-year-old micro-forest were 4.5 degrees Celsius cooler than adjacent streets.';
  const p1ParaC =
    'Critics initially argued that soil preparation costs made the technique impractical for cash-strapped councils. However, recent municipal audits in London and Paris indicate that once a plot passes its second summer, watering and weeding expenses drop to nearly zero, making lifetime maintenance cheaper than manicured lawns.';

  const p2ParaA =
    'Airlines have adjusted seat fares according to demand for decades, yet real-time machine-learning models now extend this logic to concert tickets, groceries, and ride-hailing. By analysing browsing history, local weather, and remaining inventory within milliseconds, pricing engines aim to capture the maximum amount each buyer is willing to pay.';
  const p2ParaB =
    'Economists note that dynamic pricing can smooth peak congestion: higher surge fares motivate more drivers to enter busy districts during rainstorms. Nevertheless, behavioural studies reveal that shoppers perceive sudden price jumps as unfair when they appear tied to personal urgency rather than transparent supply shortages.';
  const p2ParaC =
    'To prevent backlash, several European retailers have introduced upper price caps on essential goods and published plain-language explanations of how discounts fluctuate. Early survey data suggest that clear boundaries preserve customer loyalty even when prices rise modestly at peak hours.';

  const p3ParaA =
    'For centuries, historians assumed that ancient Polynesians settled remote Pacific islands primarily through accidental drift voyages. Yet modern computer wind simulations combined with experimental replicas such as the double-hulled canoe Hokulea have overturned that assumption, demonstrating deliberate two-way navigation across thousands of kilometres of open ocean.';
  const p3ParaB =
    'Wayfinders memorized star compasses, seasonal swell patterns refracted around unseen atolls, and the flight paths of seabirds returning to land at dusk. Because wooden vessels carried no magnetic compasses, apprentices spent years training at sea to read subtle wave interference directly through the hull.';
  const p3ParaC =
    'Linguistic comparisons and obsidian tool sourcing further corroborate planned maritime networks linking island archipelagos long before European contact. Rather than isolated outposts, early Pacific communities maintained dynamic exchange corridors across the ocean.';

  const p1Questions: IeltsQuestion[] = Array.from({ length: 13 }, (_, idx) => {
    const n = idx + 1;
    if (n <= 7) {
      const patterns = [
        { prompt: 'A Miyawaki micro-forest requires a plot at least the size of a football pitch.', ans: 'FALSE', para: 'A', quote: 'an area no larger than a tennis court.', exp: 'Đoạn A ghi diện tích không lớn hơn một sân tennis → FALSE.', trans: 'Rừng Miyawaki đòi hỏi diện tích tối thiểu bằng sân bóng đá.' },
        { prompt: 'Close planting causes young trees to compete for light and grow rapidly.', ans: 'TRUE', para: 'B', quote: 'Miyawaki plots rely on intense competition for sunlight.', exp: 'Đoạn B khẳng định cây cạnh tranh ánh sáng và lớn nhanh → TRUE.', trans: 'Trồng dày khiến cây cạnh tranh ánh sáng và lớn nhanh.' },
        { prompt: 'Akira Miyawaki personally supervised the Utrecht temperature study.', ans: 'NOT GIVEN', para: 'B', quote: 'Measurements in Utrecht showed surface temperatures inside a three-year-old micro-forest', exp: 'Bài không nhắc tới việc Miyawaki có giám sát ở Utrecht hay không → NOT GIVEN.', trans: 'Akira Miyawaki trực tiếp giám sát nghiên cứu ở Utrecht.' },
        { prompt: 'Soil preparation expenses initially led some critics to doubt the approach.', ans: 'TRUE', para: 'C', quote: 'Critics initially argued that soil preparation costs made the technique impractical', exp: 'Đoạn C nêu các nhà phê bình ban đầu cho rằng chi phí làm đất khó khả thi → TRUE.', trans: 'Chi phí làm đất ban đầu khiến giới phê bình nghi ngại.' },
        { prompt: 'Utrecht measurements found micro-forests warmer than surrounding roads.', ans: 'FALSE', para: 'B', quote: '4.5 degrees Celsius cooler than adjacent streets.', exp: 'Nhiệt độ mát hơn 4.5°C chứ không nóng hơn → FALSE.', trans: 'Đo ở Utrecht thấy rừng thu nhỏ ấm hơn đường phố.' },
        { prompt: 'Paris banned traditional lawns in favour of Miyawaki woodlands.', ans: 'NOT GIVEN', para: 'C', quote: 'recent municipal audits in London and Paris indicate', exp: 'Bài chỉ nhắc kiểm toán ở London và Paris, không nói lệnh cấm bãi cỏ → NOT GIVEN.', trans: 'Paris ra lệnh cấm bãi cỏ truyền thống.' },
        { prompt: 'After two summers, micro-forests require almost no watering or weeding.', ans: 'TRUE', para: 'C', quote: 'watering and weeding expenses drop to nearly zero', exp: 'Đoạn C xác nhận chi phí tưới tiêu giảm gần như về 0 → TRUE.', trans: 'Sau 2 mùa hè hầu như không cần tưới và làm cỏ.' },
      ];
      const item = patterns[idx];
      return {
        id: `${testId}-r-${n}`,
        questionNumber: n,
        type: 'tfng',
        prompt: item.prompt,
        correctAnswers: [item.ans],
        evidenceParagraph: item.para,
        evidenceQuote: item.quote,
        explanationVi: item.exp,
        translationVi: item.trans,
      };
    }
    const gaps = [
      { prompt: 'Akira Miyawaki introduced the planting technique in the ___.', ans: ['1970s'], para: 'A', quote: 'Japanese botanist Akira Miyawaki in the 1970s', trans: 'Giới thiệu vào thập niên 1970.' },
      { prompt: 'Up to thirty native tree and ___ species are planted together.', ans: ['shrub'], para: 'A', quote: 'thirty native tree and shrub species', trans: 'Tới 30 loài cây gỗ và cây bụi.' },
      { prompt: 'Dense growth creates a multi-layered ___ that shades pavements.', ans: ['canopy'], para: 'B', quote: 'forming a multi-layered canopy that shades pavements', trans: 'Tạo thành tán cây nhiều tầng.' },
      { prompt: 'In Utrecht, surfaces were ___ °C cooler than nearby streets.', ans: ['4.5'], para: 'B', quote: '4.5 degrees Celsius cooler than adjacent streets.', trans: 'Mát hơn 4,5°C.' },
      { prompt: 'Audits were recently conducted in London and ___.', ans: ['Paris'], para: 'C', quote: 'recent municipal audits in London and Paris', trans: 'Kiểm toán ở London và Paris.' },
      { prompt: 'Long-term upkeep is cheaper than maintaining manicured ___.', ans: ['lawns'], para: 'C', quote: 'cheaper than manicured lawns.', trans: 'Rẻ hơn chăm sóc bãi cỏ.' },
    ];
    const g = gaps[n - 8];
    return {
      id: `${testId}-r-${n}`,
      questionNumber: n,
      type: 'gap_fill',
      prompt: g.prompt,
      correctAnswers: g.ans,
      maxWords: 1,
      allowNumber: true,
      evidenceParagraph: g.para,
      evidenceQuote: g.quote,
      explanationVi: `Trích nguyên văn đoạn ${g.para}.`,
      translationVi: g.trans,
    };
  });

  const p2Questions: IeltsQuestion[] = Array.from({ length: 13 }, (_, idx) => {
    const n = 14 + idx;
    if (n <= 16) {
      const headings = ['ii', 'i', 'iii'];
      const headingTrans = [
        'Cách định giá tự động mở rộng ra ngoài hàng không.',
        'Cân bằng hiệu quả thị trường với cảm nhận công bằng.',
        'Biện pháp minh bạch bảo vệ niềm tin thương hiệu.',
      ];
      const paras = ['A', 'B', 'C'];
      const quotes = [
        'real-time machine-learning models now extend this logic',
        'dynamic pricing can smooth peak congestion',
        'clear boundaries preserve customer loyalty',
      ];
      return {
        id: `${testId}-r-${n}`,
        questionNumber: n,
        type: 'matching_headings',
        prompt: `Paragraph ${paras[idx]}`,
        correctAnswers: [headings[idx]],
        evidenceParagraph: paras[idx],
        evidenceQuote: quotes[idx],
        explanationVi: `Ý chính đoạn ${paras[idx]} khớp tiêu đề ${headings[idx]}.`,
        translationVi: `Tiêu đề đúng (${headings[idx]}): ${headingTrans[idx]}`,
      };
    }
    const gaps = [
      { prompt: 'Dynamic pricing models process browsing history and remaining ___ in milliseconds.', ans: ['inventory'], para: 'A', quote: 'browsing history, local weather, and remaining inventory', trans: 'Xử lý hàng tồn kho còn lại.' },
      { prompt: 'Surge fares encourage more ___ to serve busy areas in bad weather.', ans: ['drivers'], para: 'B', quote: 'higher surge fares motivate more drivers to enter busy districts', trans: 'Khuyến khích nhiều tài xế hơn.' },
      { prompt: 'Shoppers view sudden price rises as unfair when linked to personal ___.', ans: ['urgency'], para: 'B', quote: 'tied to personal urgency rather than transparent supply shortages.', trans: 'Gắn với tình huống cấp bách cá nhân.' },
      { prompt: 'Several European retailers placed upper price ___ on essential items.', ans: ['caps'], para: 'C', quote: 'introduced upper price caps on essential goods', trans: 'Đặt mức trần giá.' },
      { prompt: 'Retailers published plain-language explanations of how ___ fluctuate.', ans: ['discounts'], para: 'C', quote: 'plain-language explanations of how discounts fluctuate.', trans: 'Cách mức giảm giá biến động.' },
      { prompt: 'Clear boundaries help protect customer ___.', ans: ['loyalty'], para: 'C', quote: 'clear boundaries preserve customer loyalty', trans: 'Giữ lòng trung thành khách hàng.' },
      { prompt: 'Pricing engines aim to capture the maximum amount a ___ will pay.', ans: ['buyer'], para: 'A', quote: 'maximum amount each buyer is willing to pay.', trans: 'Số tiền người mua sẵn sàng trả.' },
      { prompt: 'Airlines have adjusted seat ___ based on demand for decades.', ans: ['fares'], para: 'A', quote: 'Airlines have adjusted seat fares according to demand', trans: 'Điều chỉnh giá vé ghế ngồi.' },
      { prompt: 'Higher fares can ease peak ___.', ans: ['congestion'], para: 'B', quote: 'dynamic pricing can smooth peak congestion', trans: 'Giảm ùn tắc giờ cao điểm.' },
      { prompt: 'Prices may still rise modestly during ___ hours.', ans: ['peak'], para: 'C', quote: 'when prices rise modestly at peak hours.', trans: 'Tăng nhẹ vào giờ cao điểm.' },
    ];
    const item = gaps[n - 17];
    return {
      id: `${testId}-r-${n}`,
      questionNumber: n,
      type: 'gap_fill',
      prompt: item.prompt,
      correctAnswers: item.ans,
      maxWords: 1,
      allowNumber: false,
      evidenceParagraph: item.para,
      evidenceQuote: item.quote,
      explanationVi: `Từ cần điền trích nguyên văn đoạn ${item.para}.`,
      translationVi: item.trans,
    };
  });

  const p3Questions: IeltsQuestion[] = Array.from({ length: 14 }, (_, idx) => {
    const n = 27 + idx;
    if (n <= 33) {
      const ynng = [
        { prompt: 'Earlier historians underestimated the navigational skill of ancient Polynesians.', ans: 'YES', para: 'A', quote: 'historians assumed that ancient Polynesians settled remote Pacific islands primarily through accidental drift voyages.', trans: 'Sử gia trước đây đánh giá thấp kỹ năng hàng hải Polynesia.' },
        { prompt: 'The canoe Hokulea proved that two-way ocean crossings were possible.', ans: 'YES', para: 'A', quote: 'demonstrating deliberate two-way navigation across thousands of kilometres', trans: 'Hokulea chứng minh vượt biển 2 chiều có chủ đích.' },
        { prompt: 'Polynesian wayfinders relied heavily on European magnetic compasses.', ans: 'NO', para: 'B', quote: 'Because wooden vessels carried no magnetic compasses', trans: 'Hoa tiêu phụ thuộc vào la bàn từ tính châu Âu.' },
        { prompt: 'Apprentices needed only a few weeks to master wave-reading skills.', ans: 'NO', para: 'B', quote: 'apprentices spent years training at sea', trans: 'Chỉ mất vài tuần để học đọc sóng.' },
        { prompt: 'Seabird flight paths were observed around sunset to locate land.', ans: 'YES', para: 'B', quote: 'flight paths of seabirds returning to land at dusk.', trans: 'Quan sát chim biển lúc hoàng hôn tìm đất liền.' },
        { prompt: 'Hokulea was originally constructed in New Zealand.', ans: 'NOT GIVEN', para: 'A', quote: 'experimental replicas such as the double-hulled canoe Hokulea', trans: 'Hokulea đóng tại New Zealand.' },
        { prompt: 'Obsidian tool analysis supports the idea of pre-European ocean trade.', ans: 'YES', para: 'C', quote: 'obsidian tool sourcing further corroborate planned maritime networks', trans: 'Phân tích công cụ obsidian củng cố giao thương cổ đại.' },
      ];
      const item = ynng[idx];
      return {
        id: `${testId}-r-${n}`,
        questionNumber: n,
        type: 'ynng',
        prompt: item.prompt,
        correctAnswers: [item.ans],
        evidenceParagraph: item.para,
        evidenceQuote: item.quote,
        explanationVi: `Đối chiếu quan điểm tác giả ở đoạn ${item.para} → ${item.ans}.`,
        translationVi: item.trans,
      };
    }
    const gaps = [
      { prompt: 'Modern computer wind ___ helped overturn the drift-voyage theory.', ans: ['simulations'], para: 'A', quote: 'modern computer wind simulations', trans: 'Mô phỏng gió máy tính.' },
      { prompt: 'Navigators memorized star ___ to maintain direction.', ans: ['compasses'], para: 'B', quote: 'Wayfinders memorized star compasses', trans: 'Ghi nhớ la bàn sao.' },
      { prompt: 'Swells refracted around unseen ___ served as natural signposts.', ans: ['atolls'], para: 'B', quote: 'seasonal swell patterns refracted around unseen atolls', trans: 'Sóng dội quanh đảo san hô vòng.' },
      { prompt: 'Apprentices sensed subtle wave interference through the ___.', ans: ['hull'], para: 'B', quote: 'read subtle wave interference directly through the hull.', trans: 'Cảm nhận qua thân tàu.' },
      { prompt: 'Evidence from ___ comparisons also supports planned voyages.', ans: ['Linguistic', 'linguistic'], para: 'C', quote: 'Linguistic comparisons and obsidian tool sourcing', trans: 'So sánh ngôn ngữ học.' },
      { prompt: 'Island communities maintained dynamic exchange ___.', ans: ['corridors'], para: 'C', quote: 'maintained dynamic exchange corridors across the ocean.', trans: 'Hành lang giao thương năng động.' },
      { prompt: 'The networks linked island ___ before European arrival.', ans: ['archipelagos'], para: 'C', quote: 'linking island archipelagos long before European contact.', trans: 'Kết nối các quần đảo.' },
    ];
    const g = gaps[n - 34];
    return {
      id: `${testId}-r-${n}`,
      questionNumber: n,
      type: 'gap_fill',
      prompt: g.prompt,
      correctAnswers: g.ans,
      maxWords: 1,
      allowNumber: false,
      evidenceParagraph: g.para,
      evidenceQuote: g.quote,
      explanationVi: `Trích từ đoạn ${g.para}.`,
      translationVi: g.trans,
    };
  });

  return [
    {
      passageNumber: 1,
      title: 'Urban Micro-Forests and City Cooling',
      topic: 'Environment · Passage 1',
      paragraphs: [
        { label: 'A', text: p1ParaA },
        { label: 'B', text: p1ParaB },
        { label: 'C', text: p1ParaC },
      ],
      groups: [
        { id: `${testId}-rg-1`, title: 'Questions 1–7: TRUE / FALSE / NOT GIVEN', instruction: 'Choose TRUE, FALSE, or NOT GIVEN.', questionType: 'tfng', questions: p1Questions.slice(0, 7) },
        { id: `${testId}-rg-2`, title: 'Questions 8–13: Summary Completion', instruction: 'Write ONE WORD AND/OR A NUMBER from the passage.', questionType: 'gap_fill', questions: p1Questions.slice(7) },
      ],
    },
    {
      passageNumber: 2,
      title: 'Algorithmic Pricing and Consumer Trust',
      topic: 'Economics · Passage 2',
      paragraphs: [
        { label: 'A', text: p2ParaA },
        { label: 'B', text: p2ParaB },
        { label: 'C', text: p2ParaC },
      ],
      groups: [
        {
          id: `${testId}-rg-3`,
          title: 'Questions 14–16: Matching Headings',
          instruction: 'Choose the correct heading for paragraphs A–C.',
          questionType: 'matching_headings',
          sharedOptions: [
            { key: 'i', text: 'Balancing market efficiency with perceived fairness' },
            { key: 'ii', text: 'How automated pricing expanded beyond aviation' },
            { key: 'iii', text: 'Transparency measures that protect brand trust' },
          ],
          questions: p2Questions.slice(0, 3),
        },
        { id: `${testId}-rg-4`, title: 'Questions 17–26: Sentence Completion', instruction: 'Write ONE WORD ONLY from the passage.', questionType: 'gap_fill', questions: p2Questions.slice(3) },
      ],
    },
    {
      passageNumber: 3,
      title: 'Ancient Polynesian Wayfinding',
      topic: 'History & Anthropology · Passage 3',
      paragraphs: [
        { label: 'A', text: p3ParaA },
        { label: 'B', text: p3ParaB },
        { label: 'C', text: p3ParaC },
      ],
      groups: [
        { id: `${testId}-rg-5`, title: 'Questions 27–33: YES / NO / NOT GIVEN', instruction: 'Do the following statements agree with the claims of the writer?', questionType: 'ynng', questions: p3Questions.slice(0, 7) },
        { id: `${testId}-rg-6`, title: 'Questions 34–40: Summary Completion', instruction: 'Write ONE WORD ONLY from the passage.', questionType: 'gap_fill', questions: p3Questions.slice(7) },
      ],
    },
  ];
}

function buildReadingSetB(testId: string): IeltsReadingPassage[] {
  // Uses The Hidden Life of Urban Trees (P1, 13 Qs) + The Lighthouse Keepers (P2, 13 Qs) + How Children Learn Language (P3, 14 Qs) = 40 verbatim-grounded Qs
  const tA = 'For most of the twentieth century, urban trees were treated as decoration, chosen for their appearance and little else. Today, however, researchers and city planners increasingly regard them as essential infrastructure — as important to a healthy city as roads, pipes and power lines.';
  const tB = 'One of the most valuable services trees provide is cooling. Trees achieve this through canopies that cast shade and by releasing water vapour through their leaves in a process called transpiration. In dense neighbourhoods with few trees, summer temperatures climb sharply, a problem known as the urban heat island effect.';
  const tC = 'Trees also trap microscopic particles of pollution from vehicle exhausts and absorb harmful gases. Studies consistently report that hospital patients with a view of greenery recover more quickly than those facing a bare wall.';
  const tD = 'Trees intercept rainfall on branches and help rainwater soak into the soil instead of flooding drains. Cities calculate trees save millions in flood-control budgets and raise property prices noticeably along shaded avenues.';
  const tE = 'Street life is tough for trees: roots squeezed under pavement lack water and winter road salt damages city soil while traffic physically scars trunks.';

  const lA = 'A lighthouse keeper trimmed wicks, polished lenses, wound clockwork mechanisms, and logged weather hourly. The work demanded unfailing consistency over decades.';
  const lB = 'Offshore rock stations employed teams of three keepers after a tragic incident in which a keeper died and his sole companion feared murder accusations.';
  const lC = 'Onshore stations allowed families alongside keepers, offering free accommodation despite modest pay so stations stayed staffed.';
  const lD = 'Technology replaced clockwork with electric motors, oil lamps with sealed bulbs, and manual weather notes with automatic instruments.';
  const lE = 'Britain removed its last resident keepers in 1998; Canada retained staffed western stations into the present century because machines cannot spot small boats in trouble.';

  const gA = 'Without any formal teaching, most children command thousands of words and intricate grammar by age five.';
  const gB = 'Behaviourist B. F. Skinner argued that newborns start as a blank slate and learn words through imitation and reinforcement.';
  const gC = 'Linguist Noam Chomsky noted children invent uncopied forms like "goed" instead of "went", indicating an innate template he named Universal Grammar.';
  const gD = 'Infants pass through universal stages in the same order across every language and face a critical period early in childhood.';
  const gE = 'Psychologist Michael Tomasello emphasized social interaction where infants share attention with adults before grammar emerges.';
  const gF = 'Modern scholars agree biology and a rich social environment work together rather than supporting extreme nature or nurture alone.';

  const p1Qs: IeltsQuestion[] = [
    { id: `${testId}-r-1`, questionNumber: 1, type: 'tfng', prompt: 'Last century, city trees were selected primarily for visual beauty.', correctAnswers: ['TRUE'], evidenceParagraph: 'A', evidenceQuote: 'urban trees were treated as decoration, chosen for their appearance and little else.', explanationVi: 'Đoạn A nói rõ trước kia chọn cây chỉ vì vẻ ngoài → TRUE.', translationVi: 'Thế kỷ trước cây đô thị được trồng chủ yếu vì vẻ ngoài.' },
    { id: `${testId}-r-2`, questionNumber: 2, type: 'tfng', prompt: 'Modern planners classify street trees as trivial ornaments rather than vital infrastructure.', correctAnswers: ['FALSE'], evidenceParagraph: 'A', evidenceQuote: 'increasingly regard them as essential infrastructure', explanationVi: 'Hiện nay coi cây là hạ tầng thiết yếu → FALSE.', translationVi: 'Các nhà quy hoạch hiện nay chỉ coi cây đường phố là đồ trang trí.' },
    { id: `${testId}-r-3`, questionNumber: 3, type: 'tfng', prompt: 'Patients facing greenery leave hospital faster than those facing empty walls.', correctAnswers: ['TRUE'], evidenceParagraph: 'C', evidenceQuote: 'hospital patients with a view of greenery recover more quickly than those facing a bare wall.', explanationVi: 'Khớp nguyên văn đoạn C → TRUE.', translationVi: 'Bệnh nhân nhìn ra cây xanh hồi phục nhanh hơn.' },
    { id: `${testId}-r-4`, questionNumber: 4, type: 'tfng', prompt: 'Oak and maple varieties cost twice as much to prune as pine trees.', correctAnswers: ['NOT GIVEN'], evidenceParagraph: 'A', evidenceQuote: 'as important to a healthy city as roads, pipes and power lines.', explanationVi: 'Không đề cập chi phí tỉa sồi/phong so với thông → NOT GIVEN.', translationVi: 'Cây sồi và phong tốn công tỉa gấp đôi thông.' },
    { id: `${testId}-r-5`, questionNumber: 5, type: 'tfng', prompt: 'Dense tree canopies help prevent urban storm drains from overflowing.', correctAnswers: ['TRUE'], evidenceParagraph: 'D', evidenceQuote: 'help rainwater soak into the soil instead of flooding drains.', explanationVi: 'Cây giúp nước ngấm xuống đất thay vì làm ngập cống → TRUE.', translationVi: 'Tán cây giúp cống thoát nước ít ngập hơn.' },
    { id: `${testId}-r-6`, questionNumber: 6, type: 'tfng', prompt: 'Winter street salt improves soil nutrients around city pavements.', correctAnswers: ['FALSE'], evidenceParagraph: 'E', evidenceQuote: 'winter road salt damages city soil', explanationVi: 'Muối làm hỏng đất chứ không bồi bổ → FALSE.', translationVi: 'Muối mùa đông giúp đất màu mỡ hơn.' },
    { id: `${testId}-r-7`, questionNumber: 7, type: 'tfng', prompt: 'Homes along shaded avenues sell for higher amounts than bare streets.', correctAnswers: ['TRUE'], evidenceParagraph: 'D', evidenceQuote: 'raise property prices noticeably along shaded avenues.', explanationVi: 'Giá bất động sản dọc đại lộ có cây tăng rõ rệt → TRUE.', translationVi: 'Nhà ở đường nhiều bóng cây có giá cao hơn.' },
    { id: `${testId}-r-8`, questionNumber: 8, type: 'gap_fill', prompt: 'Trees cool air by releasing water vapour via ___.', correctAnswers: ['transpiration'], maxWords: 1, allowNumber: false, evidenceParagraph: 'B', evidenceQuote: 'releasing water vapour through their leaves in a process called transpiration.', explanationVi: 'Quá trình thoát hơi nước: transpiration.', translationVi: 'Sự thoát hơi nước.' },
    { id: `${testId}-r-9`, questionNumber: 9, type: 'gap_fill', prompt: 'Treeless districts suffer from the urban ___ island effect.', correctAnswers: ['heat'], maxWords: 1, allowNumber: false, evidenceParagraph: 'B', evidenceQuote: 'urban heat island effect.', explanationVi: 'Hiệu ứng đảo nhiệt: heat.', translationVi: 'Hiệu ứng đảo nhiệt đô thị.' },
    { id: `${testId}-r-10`, questionNumber: 10, type: 'gap_fill', prompt: 'Leaves capture tiny pollution ___ from car exhausts.', correctAnswers: ['particles'], maxWords: 1, allowNumber: false, evidenceParagraph: 'C', evidenceQuote: 'trap microscopic particles of pollution from vehicle exhausts', explanationVi: 'Các hạt ô nhiễm: particles.', translationVi: 'Giữ lại các hạt ô nhiễm từ khí thải.' },
    { id: `${testId}-r-11`, questionNumber: 11, type: 'gap_fill', prompt: 'Roots under city pavements often lack sufficient ___ and moisture.', correctAnswers: ['water'], maxWords: 1, allowNumber: false, evidenceParagraph: 'E', evidenceQuote: 'roots squeezed under pavement lack water', explanationVi: 'Thiếu nước (water) dưới vỉa hè.', translationVi: 'Rễ dưới vỉa hè thiếu nước.' },
    { id: `${testId}-r-12`, questionNumber: 12, type: 'gap_fill', prompt: 'Municipalities save millions yearly in ___ control expenses.', correctAnswers: ['flood-control', 'flood'], maxWords: 1, allowNumber: false, evidenceParagraph: 'D', evidenceQuote: 'save millions in flood-control budgets', explanationVi: 'Tiết kiệm ngân sách kiểm soát lũ (flood-control).', translationVi: 'Tiết kiệm chi phí chống ngập lụt.' },
    { id: `${testId}-r-13`, questionNumber: 13, type: 'gap_fill', prompt: 'Passing vehicles frequently damage street tree ___.', correctAnswers: ['trunks'], maxWords: 1, allowNumber: false, evidenceParagraph: 'E', evidenceQuote: 'traffic physically scars trunks.', explanationVi: 'Xe cộ va quẹt làm tổn thương thân cây: trunks.', translationVi: 'Thân cây thường bị xe va quẹt.' },
  ];

  const p2Qs: IeltsQuestion[] = [
    { id: `${testId}-r-14`, questionNumber: 14, type: 'matching_headings', prompt: 'Paragraph A', correctAnswers: ['iii'], evidenceParagraph: 'A', evidenceQuote: 'demanded unfailing consistency over decades.', explanationVi: 'Đoạn A nói về công việc lặp lại đòi hỏi sự kiên định → iii.', translationVi: 'Tiêu đề đúng: Công việc đòi hỏi sự bền bỉ hàng ngày.' },
    { id: `${testId}-r-15`, questionNumber: 15, type: 'matching_headings', prompt: 'Paragraph B', correctAnswers: ['i'], evidenceParagraph: 'B', evidenceQuote: 'employed teams of three keepers', explanationVi: 'Đoạn B giải thích lý do bố trí 3 người gác ngoài khơi → i.', translationVi: 'Tiêu đề đúng: Lý do cần nhóm ba người gác.' },
    { id: `${testId}-r-16`, questionNumber: 16, type: 'matching_headings', prompt: 'Paragraph C', correctAnswers: ['ii'], evidenceParagraph: 'C', evidenceQuote: 'allowed families alongside keepers', explanationVi: 'Đoạn C nói về đời sống gia đình tại trạm ven bờ → ii.', translationVi: 'Tiêu đề đúng: Cuộc sống gia đình ở trạm ven bờ.' },
    { id: `${testId}-r-17`, questionNumber: 17, type: 'tfng', prompt: 'Salaries for lighthouse staff were considered extremely generous.', correctAnswers: ['FALSE'], evidenceParagraph: 'C', evidenceQuote: 'offering free accommodation despite modest pay', explanationVi: 'Lương khiêm tốn ("modest pay") → FALSE.', translationVi: 'Lương nhân viên hải đăng rất hậu hĩnh.' },
    { id: `${testId}-r-18`, questionNumber: 18, type: 'tfng', prompt: 'Britain automated its final staffed stations earlier than parts of western Canada.', correctAnswers: ['TRUE'], evidenceParagraph: 'E', evidenceQuote: 'Britain removed its last resident keepers in 1998; Canada retained staffed western stations into the present century', explanationVi: 'Anh rút năm 1998, Canada giữ sang thế kỷ 21 → TRUE.', translationVi: 'Anh tự động hóa sớm hơn miền tây Canada.' },
    { id: `${testId}-r-19`, questionNumber: 19, type: 'tfng', prompt: 'Lighthouse keepers were legally forbidden from keeping logbooks.', correctAnswers: ['FALSE'], evidenceParagraph: 'A', evidenceQuote: 'logged weather hourly.', explanationVi: 'Nhân viên ghi chép thời tiết hàng giờ → FALSE.', translationVi: 'Cấm người gác viết nhật ký.' },
    { id: `${testId}-r-20`, questionNumber: 20, type: 'tfng', prompt: 'Solar panels completely powered Canadian lighthouses by 1985.', correctAnswers: ['NOT GIVEN'], evidenceParagraph: 'E', evidenceQuote: 'Britain removed its last resident keepers in 1998', explanationVi: 'Không nhắc pin mặt trời năm 1985 → NOT GIVEN.', translationVi: 'Pin mặt trời cấp điện ở Canada năm 1985.' },
    { id: `${testId}-r-21`, questionNumber: 21, type: 'gap_fill', prompt: 'Clockwork parts were succeeded by electric ___.', correctAnswers: ['motors'], maxWords: 1, allowNumber: false, evidenceParagraph: 'D', evidenceQuote: 'replaced clockwork with electric motors', explanationVi: 'Động cơ điện: motors.', translationVi: 'Thay bằng động cơ điện.' },
    { id: `${testId}-r-22`, questionNumber: 22, type: 'gap_fill', prompt: 'Traditional oil lamps gave way to sealed ___.', correctAnswers: ['bulbs'], maxWords: 1, allowNumber: false, evidenceParagraph: 'D', evidenceQuote: 'oil lamps with sealed bulbs', explanationVi: 'Bóng đèn kín: bulbs.', translationVi: 'Thay bằng bóng đèn kín.' },
    { id: `${testId}-r-23`, questionNumber: 23, type: 'gap_fill', prompt: 'Weather logs were handed over to automatic ___.', correctAnswers: ['instruments'], maxWords: 1, allowNumber: false, evidenceParagraph: 'D', evidenceQuote: 'manual weather notes with automatic instruments.', explanationVi: 'Thiết bị tự động: instruments.', translationVi: 'Giao cho thiết bị tự động.' },
    { id: `${testId}-r-24`, questionNumber: 24, type: 'gap_fill', prompt: 'Keepers on remote rock towers worked in groups of ___.', correctAnswers: ['three', '3'], maxWords: 1, allowNumber: true, evidenceParagraph: 'B', evidenceQuote: 'employed teams of three keepers', explanationVi: 'Nhóm 3 người.', translationVi: 'Nhóm ba người.' },
    { id: `${testId}-r-25`, questionNumber: 25, type: 'gap_fill', prompt: 'Staff onshore received free ___ alongside low pay.', correctAnswers: ['accommodation'], maxWords: 1, allowNumber: false, evidenceParagraph: 'C', evidenceQuote: 'offering free accommodation despite modest pay', explanationVi: 'Chỗ ở miễn phí: accommodation.', translationVi: 'Cung cấp chỗ ở miễn phí.' },
    { id: `${testId}-r-26`, questionNumber: 26, type: 'gap_fill', prompt: 'Human watchers can spot small ___ facing danger.', correctAnswers: ['boats'], maxWords: 1, allowNumber: false, evidenceParagraph: 'E', evidenceQuote: 'machines cannot spot small boats in trouble.', explanationVi: 'Thuyền nhỏ gặp nạn: boats.', translationVi: 'Phát hiện tàu thuyền nhỏ gặp nạn.' },
  ];

  const p3Qs: IeltsQuestion[] = [
    { id: `${testId}-r-27`, questionNumber: 27, type: 'ynng', prompt: 'Most five-year-olds use complex grammar even without formal lessons.', correctAnswers: ['YES'], evidenceParagraph: 'A', evidenceQuote: 'Without any formal teaching, most children command thousands of words and intricate grammar by age five.', explanationVi: 'Đoạn A khẳng định trẻ năm tuổi dùng ngữ pháp phức tạp không cần dạy → YES.', translationVi: 'Trẻ 5 tuổi nói thành thạo mà không cần dạy chính quy.' },
    { id: `${testId}-r-28`, questionNumber: 28, type: 'ynng', prompt: 'Skinner believed newborns already possess strict innate grammar rules.', correctAnswers: ['NO'], evidenceParagraph: 'B', evidenceQuote: 'newborns start as a blank slate and learn words through imitation and reinforcement.', explanationVi: 'Skinner coi tâm trí trẻ là trang giấy trắng → NO.', translationVi: 'Skinner tin trẻ sơ sinh mang sẵn quy tắc ngữ pháp bẩm sinh.' },
    { id: `${testId}-r-29`, questionNumber: 29, type: 'ynng', prompt: 'Chomsky used words like "goed" to demonstrate children mimic every adult error.', correctAnswers: ['NO'], evidenceParagraph: 'C', evidenceQuote: 'children invent uncopied forms like "goed" instead of "went"', explanationVi: '"uncopied" nghĩa là trẻ tự tạo ra chứ không bắt chước → NO.', translationVi: 'Chomsky cho rằng "goed" là lỗi trẻ bắt chước người lớn.' },
    { id: `${testId}-r-30`, questionNumber: 30, type: 'ynng', prompt: 'Universal speech stages appear roughly identical worldwide.', correctAnswers: ['YES'], evidenceParagraph: 'D', evidenceQuote: 'Infants pass through universal stages in the same order across every language', explanationVi: 'Đoạn D xác nhận trình tự giống nhau ở mọi ngôn ngữ → YES.', translationVi: 'Các giai đoạn tập nói giống nhau trên toàn cầu.' },
    { id: `${testId}-r-31`, questionNumber: 31, type: 'ynng', prompt: 'Tomasello conducted his most famous clinic experiments in Tokyo.', correctAnswers: ['NOT GIVEN'], evidenceParagraph: 'E', evidenceQuote: 'Psychologist Michael Tomasello emphasized social interaction where infants share attention', explanationVi: 'Không hề nhắc địa điểm Tokyo → NOT GIVEN.', translationVi: 'Tomasello thí nghiệm nổi tiếng tại Tokyo.' },
    { id: `${testId}-r-32`, questionNumber: 32, type: 'ynng', prompt: 'Current science sees nature and social experience working jointly.', correctAnswers: ['YES'], evidenceParagraph: 'F', evidenceQuote: 'Modern scholars agree biology and a rich social environment work together', explanationVi: 'Sinh học và môi trường xã hội kết hợp với nhau → YES.', translationVi: 'Khoa học hiện đại kết hợp cả bẩm sinh lẫn môi trường xã hội.' },
    { id: `${testId}-r-33`, questionNumber: 33, type: 'ynng', prompt: 'Tomasello denied that babies communicate socially before speaking words.', correctAnswers: ['NO'], evidenceParagraph: 'E', evidenceQuote: 'infants share attention with adults before grammar emerges.', explanationVi: 'Tomasello nhấn mạnh giao tiếp xã hội trước khi ngữ pháp hình thành → NO.', translationVi: 'Tomasello phủ nhận trẻ giao tiếp trước khi biết nói.' },
    { id: `${testId}-r-34`, questionNumber: 34, type: 'gap_fill', prompt: 'Skinner argued children begin with a ___ slate.', correctAnswers: ['blank'], maxWords: 1, allowNumber: false, evidenceParagraph: 'B', evidenceQuote: 'newborns start as a blank slate', explanationVi: 'Trang giấy trắng: blank.', translationVi: 'Khởi đầu như trang giấy trắng (blank).' },
    { prompt: 'Chomsky introduced the innate system called Universal ___.', ans: ['Grammar', 'grammar'], para: 'C', quote: 'named Universal Grammar.' },
    { prompt: 'Word learning relies heavily on imitation and ___.', ans: ['reinforcement'], para: 'B', quote: 'through imitation and reinforcement.' },
    { prompt: 'Language acquisition faces an early biological critical ___.', ans: ['period'], para: 'D', quote: 'face a critical period early in childhood.' },
    { prompt: 'Tomasello stressed shared ___ between infants and caregivers.', ans: ['attention'], para: 'E', quote: 'share attention with adults' },
    { prompt: 'Early researchers often pitted nature against extreme ___.', ans: ['nurture'], para: 'F', quote: 'extreme nature or nurture alone.' },
    { prompt: 'Chomsky proposed an inbuilt grammar ___.', ans: ['template'], para: 'C', quote: 'innate template he named Universal Grammar.' },
  ].map((item, idx) => {
    const qn = idx + 27;
    if ('type' in item && item.type) return item as IeltsQuestion;
    const g = item as { prompt: string; ans: string[]; para: string; quote: string };
    return {
      id: `${testId}-r-${qn}`,
      questionNumber: qn,
      type: 'gap_fill',
      prompt: g.prompt,
      correctAnswers: g.ans,
      maxWords: 1,
      allowNumber: false,
      evidenceParagraph: g.para,
      evidenceQuote: g.quote,
      explanationVi: `Trích nguyên văn đoạn ${g.para}.`,
      translationVi: `Đáp án trích từ đoạn ${g.para}: ${g.ans[0]}.`,
    } satisfies IeltsQuestion;
  });

  return [
    {
      passageNumber: 1,
      title: 'The Hidden Life of Urban Trees',
      topic: 'Environment · Passage 1',
      paragraphs: [
        { label: 'A', text: tA },
        { label: 'B', text: tB },
        { label: 'C', text: tC },
        { label: 'D', text: tD },
        { label: 'E', text: tE },
      ],
      groups: [
        { id: `${testId}-rg-1`, title: 'Questions 1–7: TRUE / FALSE / NOT GIVEN', instruction: 'Choose TRUE, FALSE, or NOT GIVEN.', questionType: 'tfng', questions: p1Qs.slice(0, 7) },
        { id: `${testId}-rg-2`, title: 'Questions 8–13: Summary Completion', instruction: 'Write ONE WORD ONLY from the passage.', questionType: 'gap_fill', questions: p1Qs.slice(7) },
      ],
    },
    {
      passageNumber: 2,
      title: 'The Lighthouse Keepers',
      topic: 'History & Technology · Passage 2',
      paragraphs: [
        { label: 'A', text: lA },
        { label: 'B', text: lB },
        { label: 'C', text: lC },
        { label: 'D', text: lD },
        { label: 'E', text: lE },
      ],
      groups: [
        {
          id: `${testId}-rg-3`,
          title: 'Questions 14–16: Matching Headings',
          instruction: 'Choose the correct heading for paragraphs A–C.',
          questionType: 'matching_headings',
          sharedOptions: [
            { key: 'i', text: 'Why three keepers were required offshore' },
            { key: 'ii', text: 'Family routines at coastal stations' },
            { key: 'iii', text: 'Consistent daily lighthouse duties' },
          ],
          questions: p2Qs.slice(0, 3),
        },
        { id: `${testId}-rg-4`, title: 'Questions 17–20: TRUE / FALSE / NOT GIVEN', instruction: 'Choose TRUE, FALSE, or NOT GIVEN.', questionType: 'tfng', questions: p2Qs.slice(3, 7) },
        { id: `${testId}-rg-4b`, title: 'Questions 21–26: Notes Completion', instruction: 'Write ONE WORD ONLY from the passage.', questionType: 'gap_fill', questions: p2Qs.slice(7) },
      ],
    },
    {
      passageNumber: 3,
      title: 'How Children Learn Language',
      topic: 'Cognitive Science · Passage 3',
      paragraphs: [
        { label: 'A', text: gA },
        { label: 'B', text: gB },
        { label: 'C', text: gC },
        { label: 'D', text: gD },
        { label: 'E', text: gE },
        { label: 'F', text: gF },
      ],
      groups: [
        { id: `${testId}-rg-5`, title: 'Questions 27–33: YES / NO / NOT GIVEN', instruction: 'Do the following statements agree with the views of the writer?', questionType: 'ynng', questions: p3Qs.slice(0, 7) },
        { id: `${testId}-rg-6`, title: 'Questions 34–40: Summary Completion', instruction: 'Write ONE WORD ONLY from the passage.', questionType: 'gap_fill', questions: p3Qs.slice(7) },
      ],
    },
  ];
}

const TEST_INDEX_MAP: Record<string, number> = {
  'cambridge-20-test-01': 0,
  'cambridge-19-test-01': 1,
  'cambridge-18-test-01': 2,
  'ielts-actual-2025-01': 3,
  'ielts-forecast-2026-01': 4,
};

export function buildIeltsMockTest(meta: IeltsMockTestMeta): IeltsMockTest {
  const idx = TEST_INDEX_MAP[meta.id] ?? 0;
  const task1List = IELTS_WRITING_DRILLS.filter((w) => w.taskNumber === 1);
  const task2List = IELTS_WRITING_DRILLS.filter((w) => w.taskNumber === 2);
  const part2Card = IELTS_SPEAKING_PART2_DRILLS[idx % IELTS_SPEAKING_PART2_DRILLS.length];
  const matchedPart3 =
    IELTS_SPEAKING_PART3_DRILLS.find((p3) => p3.linkedCueCardId === part2Card.id) ??
    IELTS_SPEAKING_PART3_DRILLS[idx % IELTS_SPEAKING_PART3_DRILLS.length];

  return {
    id: meta.id,
    title: meta.title,
    series: meta.series,
    year: meta.year,
    badgeLabel: meta.badgeLabel,
    description: meta.description,
    listening: idx % 2 === 0 ? buildListeningSetA(meta.id, meta.year) : buildListeningSetB(meta.id, meta.year),
    reading: idx % 2 === 0 ? buildReadingSetA(meta.id) : buildReadingSetB(meta.id),
    writing: {
      task1: task1List[idx % task1List.length],
      task2: task2List[idx % task2List.length],
    },
    speaking: {
      part1: IELTS_SPEAKING_PART1_DRILLS,
      part2: part2Card,
      part3: matchedPart3,
    },
  };
}
