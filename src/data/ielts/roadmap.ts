import type { IeltsGrammarMicroLesson, IeltsRoadmapStage } from '@/types/ielts';

export const IELTS_GRAMMAR_LESSONS: IeltsGrammarMicroLesson[] = [
  {
    id: 'g-svo-tenses',
    title: 'Bài 1: Cấu trúc câu SVO & 5 Thì Cốt Lõi IELTS',
    summaryVi:
      'Nắm trật tự Chủ ngữ – Động từ – Tân ngữ và biết chính xác khi nào dùng Hiện tại đơn, Quá khứ đơn, Hiện tại hoàn thành trong bài thi.',
    formulas: [
      'S + V (+ O)',
      'Quá khứ đơn: S + V2/ed (2015–2020)',
      'Hiện tại đơn: S + V(s/es)',
      'HTHT: S + have/has + V3/ed (since 2019)',
    ],
    rulePointsVi: [
      { label: 'Trật tự chuẩn', detail: 'Mọi câu tiếng Anh chuẩn đều bắt đầu bằng Chủ ngữ + Động từ (+ Tân ngữ).' },
      { label: 'Quá khứ đơn (V2/ed)', detail: 'Số liệu có mốc thời gian đã kết thúc trong quá khứ (2015–2020, in 2018) bắt buộc dùng Quá khứ đơn.' },
      { label: 'Hiện tại đơn (V/Vs)', detail: 'Dùng cho biểu đồ không ghi năm, mô tả quy trình (Process) hoặc thói quen Speaking Part 1.' },
      { label: 'Hiện tại hoàn thành (have/has + V3)', detail: 'Xu hướng kéo dài từ quá khứ tới hiện tại (since 2019, over the past five years).' },
    ],
    ruleVi:
      'Mọi câu tiếng Anh chuẩn đều bắt đầu bằng S + V (+ O). Trong Writing Task 1: số liệu trong quá khứ (2015–2020) bắt buộc dùng Quá khứ đơn; biểu đồ không ghi năm hoặc quy trình dùng Hiện tại đơn; xu hướng tính tới hiện tại dùng Hiện tại hoàn thành.',
    examples: [
      {
        en: 'Coal consumption fell sharply between 2015 and 2020.',
        vi: 'Tiêu thụ than giảm mạnh từ năm 2015 đến 2020. (Quá khứ đơn)',
      },
      {
        en: 'Urban forests have cooled several European neighbourhoods since 2021.',
        vi: 'Rừng đô thị đã làm mát nhiều khu phố châu Âu từ năm 2021. (Hiện tại hoàn thành)',
      },
    ],
    quizzes: [
      {
        question: 'Chọn đáp án đúng cho câu Writing Task 1 về năm 2018: "Solar power output ___ from 10% to 25% in 2018."',
        options: [
          { key: 'A', text: 'increases' },
          { key: 'B', text: 'increased' },
          { key: 'C', text: 'has increase' },
        ],
        correctKey: 'B',
        explanationVi: 'Có mốc thời gian đã kết thúc "in 2018" → bắt buộc chia Quá khứ đơn (increased).',
        translationVi: 'Sản lượng điện mặt trời đã tăng từ 10% lên 25% vào năm 2018.',
      },
      {
        question: 'Câu nào mô tả đúng một thói quen hàng ngày ở Speaking Part 1?',
        options: [
          { key: 'A', text: 'Every morning, I spend thirty minutes reading English news.' },
          { key: 'B', text: 'Every morning, I spending thirty minutes read English news.' },
          { key: 'C', text: 'Every morning, me spend thirty minutes reading English news.' },
        ],
        correctKey: 'A',
        explanationVi: 'Thói quen hiện tại dùng Hiện tại đơn chuẩn Chủ ngữ (I) + Động từ (spend).',
        translationVi: 'Mỗi buổi sáng, tôi dành ba mươi phút đọc tin tức tiếng Anh.',
      },
      {
        question: 'Chọn thì đúng với dấu hiệu "since 2019": "Electric bus usage ___ dramatically since 2019."',
        options: [
          { key: 'A', text: 'grew' },
          { key: 'B', text: 'has grown' },
          { key: 'C', text: 'will grew' },
        ],
        correctKey: 'B',
        explanationVi: '"since 2019" kéo dài tới hiện tại → dùng Hiện tại hoàn thành (has grown).',
        translationVi: 'Mức độ sử dụng xe buýt điện đã tăng mạnh mẽ kể từ năm 2019 đến nay.',
      },
    ],
  },
  {
    id: 'g-passive-voice',
    title: 'Bài 2: Câu Bị Động (Passive Voice) Cho Process & Map',
    summaryVi:
      'Công thức bắt buộc để mô tả quy trình sản xuất (Process Diagram) và sự thay đổi bản đồ (Map Task 1).',
    formulas: [
      'Hiện tại bị động: S + is / are + V3/ed',
      'Quá khứ bị động: S + was / were + V3/ed',
      'HTHT bị động: S + has / have been + V3/ed',
    ],
    rulePointsVi: [
      { label: 'Khi nào dùng Bị động?', detail: 'Khi đối tượng chịu tác động (chai thủy tinh, cây cầu, bến cảng) quan trọng hơn người thực hiện.' },
      { label: 'Process (Quy trình)', detail: 'Ưu tiên Hiện tại đơn bị động (are washed, is melted) vì mô tả quy trình lặp lại.' },
      { label: 'Map (Bản đồ đến nay)', detail: 'Sự thay đổi từ năm cũ tới hiện tại dùng HTHT bị động (has been replaced by / demolished).' },
    ],
    ruleVi:
      'Cấu trúc: Be + V3/ed (Ví dụ: is sorted, are melted, has been replaced). Khi đối tượng chịu tác động (chai thủy tinh, bến cảng) quan trọng hơn người làm, đưa đối tượng lên làm Chủ ngữ và chia Bị động.',
    examples: [
      {
        en: 'Used glass bottles are washed and crushed into fine pieces.',
        vi: 'Chai thủy tinh cũ được rửa sạch và nghiền thành mảnh nhỏ. (Hiện tại bị động)',
      },
      {
        en: 'The derelict docks have been replaced by a modern marina.',
        vi: 'Các bến tàu bỏ hoang đã được thay thế bằng bến du thuyền hiện đại. (HTHT bị động)',
      },
    ],
    quizzes: [
      {
        question: 'Chọn dạng đúng cho câu mô tả quy trình: "Next, the sorted glass ___ at 1,500 degrees Celsius."',
        options: [
          { key: 'A', text: 'melts it' },
          { key: 'B', text: 'is melted' },
          { key: 'C', text: 'are melting' },
        ],
        correctKey: 'B',
        explanationVi: 'Chủ ngữ "the sorted glass" không đếm được chịu tác động nung chảy → "is melted".',
        translationVi: 'Tiếp theo, phần thủy tinh đã phân loại được nung chảy ở nhiệt độ 1.500 độ C.',
      },
      {
        question: 'Câu mô tả bản đồ giữa năm 2000 và hiện tại: "The old fishing pier ___ with a passenger terminal."',
        options: [
          { key: 'A', text: 'has been replaced' },
          { key: 'B', text: 'has replaced' },
          { key: 'C', text: 'replace' },
        ],
        correctKey: 'A',
        explanationVi: 'Bến cá cũ ĐƯỢC thay thế từ 2000 tới nay → Hiện tại hoàn thành bị động (has been replaced).',
        translationVi: 'Bến tàu đánh cá cũ đã được thay thế bằng một nhà ga hành khách.',
      },
      {
        question: 'Chọn câu đúng cho Task 1 quy trình:',
        options: [
          { key: 'A', text: 'Finally, new bottles fill with juice and send to shops.' },
          { key: 'B', text: 'Finally, new bottles are filled with juice and delivered to shops.' },
          { key: 'C', text: 'Finally, new bottles is fill with juice.' },
        ],
        correctKey: 'B',
        explanationVi: '"new bottles" số nhiều chịu tác động → "are filled ... and delivered".',
        translationVi: 'Cuối cùng, những chai mới được chiết đầy nước trái cây và giao tới các cửa hàng.',
      },
    ],
  },
  {
    id: 'g-relative-clauses',
    title: 'Bài 3: Mệnh Đề Quan Hệ (Which / Who / That / Where)',
    summaryVi:
      'Cách nối 2 câu đơn rời rạc thành 1 câu phức tự nhiên để vượt ngưỡng Band 6.0+ tiêu chí Ngữ pháp.',
    formulas: [
      'Người + who + V',
      'Vật/Việc + which / that + V',
      'Nơi chốn + where + S + V',
      'Mệnh đề, which + V số ít (bình luận hệ quả)',
    ],
    rulePointsVi: [
      { label: 'who', detail: 'Thay thế cho danh từ chỉ người (Students who..., Citizens who...).' },
      { label: 'which / that', detail: 'Thay thế cho danh từ chỉ vật hoặc sự việc; sau dấu phẩy CHỈ dùng which (cấm dùng that).' },
      { label: 'where', detail: 'Thay cho địa điểm diễn ra hành động (...where families go cycling).' },
      { label: 'Bí kíp ăn điểm [, which + V]', detail: 'Đặt dấu phẩy cuối mệnh đề rồi thêm ", which + động từ số ít" để nêu kết quả.' },
    ],
    ruleVi:
      'Dùng "who" thay cho người, "which/that" thay cho vật/sự việc, "where" thay cho địa điểm. Đặc biệt dùng ", which + V" sau dấu phẩy để bình luận hệ quả của cả mệnh đề đứng trước.',
    examples: [
      {
        en: 'Students who practice active recall retain vocabulary much longer.',
        vi: 'Học sinh luyện chủ động gợi nhớ ghi nhớ từ vựng lâu hơn nhiều.',
      },
      {
        en: 'Many commuters drive alone, which worsens rush-hour congestion.',
        vi: 'Nhiều người đi làm lái xe một mình, điều này làm ùn tắc giờ cao điểm tệ hơn.',
      },
    ],
    quizzes: [
      {
        question: 'Điền từ quan hệ phù hợp: "Tree canopies release water vapour, ___ lowers the street temperature."',
        options: [
          { key: 'A', text: 'who' },
          { key: 'B', text: 'where' },
          { key: 'C', text: 'which' },
        ],
        correctKey: 'C',
        explanationVi: 'Thay thế cho hành động đứng trước dấu phẩy → bắt buộc dùng ", which".',
        translationVi: 'Tán cây giải phóng hơi nước, điều này giúp làm giảm nhiệt độ đường phố.',
      },
      {
        question: 'Điền từ quan hệ: "Citizens ___ recycle daily help cut landfill waste."',
        options: [
          { key: 'A', text: 'who' },
          { key: 'B', text: 'which' },
          { key: 'C', text: 'where' },
        ],
        correctKey: 'A',
        explanationVi: '"Citizens" là danh từ chỉ người đóng vai trò chủ ngữ → dùng "who".',
        translationVi: 'Những công dân tái chế hàng ngày góp phần giảm lượng rác thải ra bãi chôn lấp.',
      },
      {
        question: 'Điền từ quan hệ chỉ nơi chốn: "Hinchingbrooke Park is a quiet refuge ___ families go cycling."',
        options: [
          { key: 'A', text: 'which' },
          { key: 'B', text: 'who' },
          { key: 'C', text: 'where' },
        ],
        correctKey: 'C',
        explanationVi: 'Chỉ nơi diễn ra hành động ("families go cycling there") → dùng "where".',
        translationVi: 'Công viên Hinchingbrooke là nơi trú ẩn yên tĩnh, nơi các gia đình thường đến đạp xe.',
      },
    ],
  },
  {
    id: 'g-comparisons',
    title: 'Bài 4: Cấu Trúc So Sánh & Gấp Bội Số Liệu',
    summaryVi:
      'Xương sống để đạt điểm cao Task 1 khi so sánh giữa các nhóm tuổi, quốc gia hoặc năm.',
    formulas: [
      'Gấp bội: twice / three times as + adj + as',
      'Gấp hơn: three times higher than',
      'Đếm được số nhiều: fewer + N(s)',
      'Không đếm được: less + N(kđđ)',
    ],
    rulePointsVi: [
      { label: 'Gộp số liệu thay vì liệt kê rời rạc', detail: 'Đừng chỉ viết "A is 40%, B is 20%"; hãy gộp thành "A was twice as high as B".' },
      { label: 'fewer vs less', detail: 'fewer + danh từ đếm được số nhiều (fewer cars, fewer errors); less + danh từ không đếm được (less water, less pollution).' },
      { label: 'So sánh nhất', detail: 'Dùng "the highest proportion / the sharpest growth" để làm nổi bật nhóm dẫn đầu trong Overview.' },
    ],
    ruleVi:
      'Thay vì chỉ liệt kê rời rạc ("A is 40%, B is 20%"), hãy gộp bằng cấu trúc: "twice as high as", "three times higher than", "the highest proportion", "fewer + danh từ đếm được" vs "less + danh từ không đếm được".',
    examples: [
      {
        en: 'In 2015, coal output (54%) was three times as high as wind power (18%).',
        vi: 'Năm 2015, sản lượng than (54%) cao gấp ba lần điện gió (18%).',
      },
      {
        en: 'Far fewer teenagers read print newspapers compared with adults over 50.',
        vi: 'Ít thanh thiếu niên đọc báo giấy hơn hẳn so với người trên 50 tuổi.',
      },
    ],
    quizzes: [
      {
        question: 'Chọn câu đúng ngữ pháp khi so sánh danh từ đếm được số nhiều (cars):',
        options: [
          { key: 'A', text: 'fewer private cars than in 2010' },
          { key: 'B', text: 'less private cars than in 2010' },
          { key: 'C', text: 'much private cars than in 2010' },
        ],
        correctKey: 'A',
        explanationVi: '"cars" đếm được số nhiều → phải dùng "fewer".',
        translationVi: 'Số lượng ô tô cá nhân ít hơn so với năm 2010.',
      },
      {
        question: 'Điền cấu trúc gấp đôi đúng: "Wind output (42%) was more than twice ___ that of coal (18%)."',
        options: [
          { key: 'A', text: 'higher as' },
          { key: 'B', text: 'as high as' },
          { key: 'C', text: 'so high than' },
        ],
        correctKey: 'B',
        explanationVi: 'Cấu trúc chuẩn so sánh gấp bội: "twice as + adj + as".',
        translationVi: 'Sản lượng điện gió (42%) cao hơn gấp đôi so với sản lượng điện than (18%).',
      },
      {
        question: 'Chọn từ đúng cho danh từ không đếm được ("water"): "Micro-forests need far ___ water after two years."',
        options: [
          { key: 'A', text: 'less' },
          { key: 'B', text: 'fewer' },
          { key: 'C', text: 'many' },
        ],
        correctKey: 'A',
        explanationVi: '"water" không đếm được → dùng "less".',
        translationVi: 'Các khu rừng thu nhỏ cần ít nước hơn hẳn sau hai năm trồng.',
      },
    ],
  },
  {
    id: 'g-articles-countability',
    title: 'Bài 5: Mạo Từ (a / an / the) & Danh Từ Số Ít/Số Nhiều',
    summaryVi:
      'Tránh lỗi mất điểm phổ biến nhất ở cả Writing lẫn Listening/Reading Gap Fill.',
    formulas: [
      'Đếm được số ít: BẮT BUỘC có a / an / the',
      'an + âm nguyên âm (an hour, an honest)',
      'Không đếm được: KHÔNG thêm -s/-es, KHÔNG dùng a/an',
    ],
    rulePointsVi: [
      { label: 'Danh từ đếm được số ít', detail: 'KHÔNG BAO GIỜ đứng trơ trọi một mình — phải gắn a/an/the hoặc đổi sang số nhiều -s/-es.' },
      { label: 'Mẹo a vs an', detail: 'Dựa vào ÂM ĐỌC đầu tiên chứ không nhìn mặt chữ: "a university" (/j/), nhưng "an honest system" (âm câm /h/).' },
      { label: 'Nhóm KHÔNG ĐẾM ĐƯỢC hay bẫy', detail: 'information, advice, equipment, traffic, pollution, research, transport, evidence → KHÔNG bao giờ thêm -s!' },
    ],
    ruleVi:
      'Danh từ đếm được số ít KHÔNG BAO GIỜ đứng trơ trọi một mình (phải có a/an/the hoặc đổi sang số nhiều -s/-es). Các từ KHÔNG ĐẾM ĐƯỢC kinh điển trong IELTS: information, advice, equipment, traffic, pollution, research (không bao giờ thêm -s!).',
    examples: [
      {
        en: 'Urban trees trap microscopic particles of pollution.',
        vi: 'Cây đô thị giữ lại các hạt ô nhiễm siêu nhỏ. (pollution không đếm được)',
      },
      {
        en: 'Give each tree a digital record to track its health.',
        vi: 'Gắn cho mỗi cây một hồ sơ kỹ thuật số. (a digital record số ít đếm được)',
      },
    ],
    quizzes: [
      {
        question: 'Câu nào sau đây viết ĐÚNG chuẩn ngữ pháp IELTS?',
        options: [
          { key: 'A', text: 'Government should invest in modern equipments.' },
          { key: 'B', text: 'Governments should invest in modern equipment.' },
          { key: 'C', text: 'The informations in the chart are clear.' },
        ],
        correctKey: 'B',
        explanationVi: '"equipment" và "information" không đếm được nên không thêm -s.',
        translationVi: 'Các chính phủ nên đầu tư vào trang thiết bị hiện đại.',
      },
      {
        question: 'Chọn đáp án đúng cho câu: "Every school needs ___ honest assessment system."',
        options: [
          { key: 'A', text: 'a' },
          { key: 'B', text: 'an' },
          { key: 'C', text: 'many' },
        ],
        correctKey: 'B',
        explanationVi: '"honest" bắt đầu bằng âm câm /h/, phát âm nguyên âm /ˈɒnɪst/ → dùng "an".',
        translationVi: 'Mỗi trường học đều cần một hệ thống đánh giá trung thực.',
      },
      {
        question: 'Danh từ nào sau đây ĐẾM ĐƯỢC và có thể thêm -s?',
        options: [
          { key: 'A', text: 'solution' },
          { key: 'B', text: 'advice' },
          { key: 'C', text: 'pollution' },
        ],
        correctKey: 'A',
        explanationVi: '"solution" đếm được (solutions); advice & pollution không đếm được.',
        translationVi: '"solution" = giải pháp (đếm được, số nhiều là solutions); "advice" (lời khuyên) và "pollution" (ô nhiễm) là danh từ không đếm được.',
      },
    ],
  },
  {
    id: 'g-conjunctions',
    title: 'Bài 6: Liên Từ Tương Phản & Câu Điều Kiện',
    summaryVi:
      'Tránh lỗi viết sai kinh điển: dùng cùng lúc "Although... but..." hoặc nhầm giữa "Although" và "Despite".',
    formulas: [
      'Although / Even though / While + MỆNH ĐỀ (S + V)',
      'Despite / In spite of + CỤM DANH TỪ / V-ing',
      'CẤM: Although ..., but ... (chỉ chọn 1!)',
      'Điều kiện 2: If + QKĐ, S + would + V',
    ],
    rulePointsVi: [
      { label: 'Although vs Despite', detail: 'Sau chỗ trống có đủ Chủ ngữ + Động từ thì dùng Although/Even though; chỉ có Cụm danh từ hoặc V-ing thì dùng Despite/In spite of.' },
      { label: 'Lỗi nghiêm trọng', detail: 'KHÔNG BAO GIỜ đặt "but" ở vế sau khi đã có "Although" ở đầu câu.' },
      { label: 'Điều kiện loại 2 (Giả định hiện tại)', detail: 'Mệnh đề If chia Quá khứ đơn, vế chính dùng "would + V nguyên mẫu".' },
    ],
    ruleVi:
      'Although / Even though / While + MỆNH ĐỀ (S + V). Despite / In spite of + CỤM DANH TỪ / V-ing. Không bao giờ đặt "but" ở vế sau khi đã có "Although" ở đầu câu!',
    examples: [
      {
        en: 'Although AI tutors work 24/7, they cannot replace human empathy.',
        vi: 'Dù gia sư AI hoạt động 24/7, chúng không thể thay thế sự đồng cảm của con người.',
      },
      {
        en: 'Despite higher fuel taxes, city traffic remains congested.',
        vi: 'Mặc dù thuế nhiên liệu cao hơn, giao thông thành phố vẫn ùn tắc.',
      },
    ],
    quizzes: [
      {
        question: 'Chọn đáp án đúng để nối 2 vế: "___ the high initial cost, urban micro-forests save money long-term."',
        options: [
          { key: 'A', text: 'Although' },
          { key: 'B', text: 'Despite' },
          { key: 'C', text: 'However' },
        ],
        correctKey: 'B',
        explanationVi: 'Sau chỗ trống là cụm danh từ ("the high initial cost", không có động từ) → dùng "Despite".',
        translationVi: 'Mặc dù chi phí ban đầu cao, những khu rừng thu nhỏ trong đô thị giúp tiết kiệm tiền về dài hạn.',
      },
      {
        question: 'Sửa câu sai: "Although electric buses are expensive, but they reduce urban smog."',
        options: [
          { key: 'A', text: 'Bỏ chữ "but", chỉ giữ dấu phẩy' },
          { key: 'B', text: 'Đổi "Although" thành "Because"' },
          { key: 'C', text: 'Đổi "expensive" thành "costly" giữ nguyên "but"' },
        ],
        correctKey: 'A',
        explanationVi: 'Trong tiếng Anh không dùng cả "Although" và "but" trong cùng một câu.',
        translationVi: 'Câu chuẩn: "Although electric buses are expensive, they reduce urban smog." → Mặc dù xe buýt điện đắt đỏ, chúng giúp giảm khói bụi đô thị.',
      },
      {
        question: 'Chọn vế đúng cho điều kiện loại 2: "If cities built wider bike lanes, more commuters ___ cycling."',
        options: [
          { key: 'A', text: 'would try' },
          { key: 'B', text: 'tried' },
          { key: 'C', text: 'will tried' },
        ],
        correctKey: 'A',
        explanationVi: 'Điều kiện loại 2 giả định ở hiện tại ("If + QKĐ") → vế chính dùng "would + V nguyên mẫu".',
        translationVi: 'Nếu các thành phố xây dựng làn đường xe đạp rộng hơn, nhiều người đi làm sẽ thử đi xe đạp hơn.',
      },
    ],
  },
];

export const IELTS_ROADMAP_STAGES: IeltsRoadmapStage[] = [
  {
    id: 'stage0',
    badge: 'Chặng 0 · Mất Gốc',
    title: 'Xây Nền Tảng Tiếng Anh Từ Con Số 0',
    bandRange: 'Band 0 → 3.5',
    durationHint: '4–6 tuần',
    warningNote:
      'Khuyến cáo cho người mới: Ở chặng này KHÔNG nên nhảy vào làm đề Cambridge Full Test ngay vì dễ bị ngợp và nản. Hãy hoàn thành 44 âm IPA, 6 Ngữ pháp sinh tồn và 300 Từ vựng gốc ngay bên dưới/trong 2 tab kế bên.',
    tasks: [
      {
        id: 's0-ipa',
        title: 'Làm chủ 44 âm IPA (Bảng phiên âm quốc tế Anh–Mỹ)',
        descriptionVi:
          'Học cách đọc đúng từng âm đơn/âm đôi trong từ điển để nghe bắt kịp từ khóa và không mất điểm tiêu chí Phát âm (Pronunciation).',
        href: '/speaking',
        ctaLabel: 'Mở luyện phát âm IPA →',
      },
      {
        id: 's0-grammar',
        title: 'Hoàn thành 6 bài Ngữ pháp sinh tồn IELTS (kèm 18 câu trắc nghiệm)',
        descriptionVi:
          'Học cấu trúc câu cơ bản, 5 thì hay gặp, Câu bị động, Mệnh đề quan hệ, So sánh số liệu, Mạo từ và Liên từ tương phản bằng tiếng Việt cực dễ hiểu.',
        tabTarget: 'grammar',
        ctaLabel: 'Học 6 Ngữ pháp ngay →',
        grammarLessonId: 'g-svo-tenses',
      },
      {
        id: 's0-vocab',
        title: 'Học & Kiểm tra 300 Từ vựng IELTS Gốc (từ ielts_core)',
        descriptionVi:
          'Bộ 300 từ nền tảng chia 10 chủ đề với IPA & ví dụ chuẩn, kèm 3 chế độ luyện (Flashcard lật thẻ, Quiz trắc nghiệm nghĩa, Điền từ chính tả) + lưu vào Sổ từ vựng.',
        tabTarget: 'vocab',
        ctaLabel: 'Mở 300 Từ & Kiểm tra →',
      },
    ],
  },
  {
    id: 'stage1',
    badge: 'Chặng 1 · Pre-IELTS',
    title: 'Hiểu Luật Chơi & Làm Quen Format 4 Kỹ Năng',
    bandRange: 'Band 3.5 → 5.0',
    durationHint: '6–8 tuần',
    tasks: [
      {
        id: 's1-listening-p1',
        title: 'Listening Part 1: Bắt thông tin đời sống (tên, số, ngày, giá)',
        descriptionVi:
          'Bấm nút "Format & Mẹo thi" trên trang Listening để hiểu mẹo tránh bẫy Distractor (người nói tự sửa thông tin) và luyện các bài Part 1 ở tốc độ 0.85x–1.0x.',
        href: '/ielts/listening',
        ctaLabel: 'Luyện Listening Part 1 →',
      },
      {
        id: 's1-reading-p1',
        title: 'Reading Passage 1: Luyện kỹ năng Skimming (đọc lướt ý chính) & Scanning (quét tìm số/tên)',
        descriptionVi:
          'Skimming giúp nắm ý tổng quan đoạn văn; Scanning là liếc mắt tìm nhanh năm/số/tên riêng. Hãy thực hành ngay với Passage 1 (Urban Micro-Forests, Lighthouse Keepers).',
        href: '/ielts/reading',
        ctaLabel: 'Luyện Reading Passage 1 →',
      },
      {
        id: 's1-speaking-p1',
        title: 'Speaking Part 1: Phản xạ 2–4 câu (tránh trả lời cụt 1 từ)',
        descriptionVi:
          'Thực hành 6 chủ đề quen thuộc (Học tập, Thói quen, Công nghệ, Chợ/Mua sắm) theo công thức: Trả lời trực tiếp + Lý do hoặc Ví dụ ngắn.',
        href: '/ielts/speaking',
        ctaLabel: 'Luyện Speaking Part 1 →',
      },
      {
        id: 's1-writing-overview',
        title: 'Writing Task 1: Viết Mở bài (Paraphrase đề) + Overview (Tóm tắt xu hướng chính)',
        descriptionVi:
          'Paraphrase là viết lại đề bài bằng từ đồng nghĩa; Overview là đoạn 2 câu chốt xu hướng lớn nhất của biểu đồ mà chưa liệt kê số liệu chi tiết.',
        href: '/ielts/writing',
        ctaLabel: 'Vào IELTS Writing →',
      },
    ],
  },
  {
    id: 'stage2',
    badge: 'Chặng 2 · Core IELTS',
    title: 'Chiến Thuật Đủ Dạng Bài & Bắt Từ Đồng Nghĩa (Paraphrase)',
    bandRange: 'Band 5.0 → 6.5',
    durationHint: '8 tuần',
    tasks: [
      {
        id: 's2-paraphrase',
        title: 'Chinh phục Phòng Tập Paraphrase & Collocations (30+ cặp kinh điển)',
        descriptionVi:
          'Đề thi IELTS thường thay từ khóa bằng cách diễn đạt khác (VD: "too costly" ↔ "financially impractical"). Vào tab Phòng Tập Paraphrase trong Reading để luyện nhận diện nhanh.',
        href: '/ielts/reading',
        ctaLabel: 'Mở Reading & Paraphrase →',
      },
      {
        id: 's2-reading-tfng',
        title: 'Xử lý dứt điểm dạng FALSE vs NOT GIVEN & Matching Headings (Nối tiêu đề đoạn)',
        descriptionVi:
          'Nhớ kỹ: FALSE = thông tin trong bài TRÁI NGƯỢC câu đề; NOT GIVEN = bài đọc KHÔNG ĐỀ CẬP. Hoàn thành Passage 2 & 3 và bấm nút "Dẫn chứng" để đối chiếu.',
        href: '/ielts/reading',
        ctaLabel: 'Luyện Passage 2 & 3 →',
      },
      {
        id: 's2-listening-distractor',
        title: 'Vượt bẫy Distractor (Part 2 Map Bản đồ & Part 3 Thảo luận)',
        descriptionVi:
          'Nghe nhận diện từ chuyển hướng ("Actually...", "Wait, let’s change...") và nắm ý kiến đồng thuận/bất đồng giữa sinh viên và giảng viên.',
        href: '/ielts/listening',
        ctaLabel: 'Luyện Part 2 & 3 →',
      },
      {
        id: 's2-speaking-vault',
        title: 'Xây 4 Câu Chuyện Cá Nhân cho Cue Card Part 2 & Quy tắc PEEL Part 3',
        descriptionVi:
          'Dùng "Kho Câu Chuyện Cá Nhân" trên Speaking Studio để dùng 1 câu chuyện thật trả lời linh hoạt nhiều đề, và luyện nói Part 3 theo khung PEEL (Point-Explain-Example-Link).',
        href: '/ielts/speaking',
        ctaLabel: 'Vào Speaking Studio →',
      },
    ],
  },
  {
    id: 'stage3',
    badge: 'Chặng 3 · Bứt Phá',
    title: 'Thi Thử Full Mock 4 Kỹ Năng & Quét Sạch Sổ Lỗi Sai',
    bandRange: 'Band 6.5 → 7.5+',
    durationHint: '4–6 tuần',
    tasks: [
      {
        id: 's3-mock-strict',
        title: 'Thi thử Full Mock 4 kỹ năng chế độ Strict (Nghe 1 lần, tắt kiểm tra chính tả)',
        descriptionVi:
          'Rèn sức bền ~165 phút liên tục theo đúng trình tự phòng thi máy thật (Listening → Reading → Writing → Speaking) với các bộ đề Cambridge 18–20.',
        href: '/ielts/mock',
        ctaLabel: 'Vào Kho Đề Thi Thử →',
      },
      {
        id: 's3-mistakes',
        title: 'Chữa sạch câu sai trong Sổ Tay Lỗi Sai (Mistake Book)',
        descriptionVi:
          'Xem lại toàn bộ câu từng sai ở Listening & Reading, phân loại nguyên nhân (dính bẫy Distractor / nhầm TFNG vs NG) và làm lại cho tới khi thành thạo.',
        href: '/ielts/mistakes',
        ctaLabel: 'Mở Sổ Tay Lỗi Sai →',
      },
      {
        id: 's3-writing-ai',
        title: 'Hoàn thiện Task 1 (150+ từ) & Task 2 (250+ từ) dưới áp lực 60 phút',
        descriptionVi:
          'Gửi bài viết nhận phân tích lỗi từng câu, phát hiện lỗi thiếu Overview/lạc đề và nâng cấp từ vựng lên Band 7.5–8.5+.',
        href: '/ielts/writing',
        ctaLabel: 'Luyện Writing bấm giờ →',
      },
    ],
  },
];
