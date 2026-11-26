import type {
  IeltsListeningPart,
  IeltsMockTest,
  IeltsMockTestMeta,
  IeltsQuestion,
  IeltsReadingPassage,
} from '@/types/ielts';
import {
  IELTS_SPEAKING_PART1_DRILLS,
  IELTS_SPEAKING_PART2_DRILLS,
  IELTS_SPEAKING_PART3_DRILLS,
  IELTS_WRITING_DRILLS,
} from './drills';

const YOUTUBE_BY_TEST: Record<string, { videoId: string; partStarts: [number, number, number, number] }> = {
  'cambridge-20-test-01': { videoId: 'xXL1q3RSKzM', partStarts: [0, 420, 840, 1260] },
  'cambridge-19-test-01': { videoId: '77eD3Fe2els', partStarts: [0, 420, 840, 1260] },
  'cambridge-18-test-01': { videoId: 'mZ7uOtNgmX8', partStarts: [0, 420, 840, 1260] },
  'ielts-actual-2025-01': { videoId: 'bifPR4fgwQE', partStarts: [0, 420, 840, 1260] },
  'ielts-forecast-2026-01': { videoId: 'wmc9LTOXxaI', partStarts: [0, 420, 840, 1260] },
};

function buildListeningParts(testId: string, year: number): IeltsListeningPart[] {
  const yt = YOUTUBE_BY_TEST[testId];
  const mkQ = (
    num: number,
    type: IeltsQuestion['type'],
    prompt: string,
    correctAnswers: string[],
    explanationVi: string,
    seekSec: number,
    options?: IeltsQuestion['options'],
    translationVi?: string
  ): IeltsQuestion => ({
    id: `${testId}-l-${num}`,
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
  });

  const p1Questions: IeltsQuestion[] = [
    mkQ(1, 'gap_fill', 'Member surname: ___', ['Callahan'], 'Người nói đánh vần họ Callahan.', 4, undefined, 'Họ của hội viên: Callahan.'),
    mkQ(2, 'gap_fill', 'Membership start date: ___ May', ['15', '15th'], 'Ban đầu hỏi 12 nhưng chốt 15 May.', 12, undefined, 'Ngày bắt đầu thẻ hội viên: ngày 15 tháng 5.'),
    mkQ(3, 'gap_fill', 'Monthly fee: £___', ['52'], 'Giá mới từ tháng 4 là 52 bảng.', 18, undefined, 'Phí hàng tháng: 52 bảng Anh.'),
    mkQ(4, 'gap_fill', 'Preferred swimming time: ___', ['evening'], 'Đăng ký suất bơi buổi tối (evening).', 24, undefined, 'Khung giờ bơi mong muốn: buổi tối (evening).'),
    mkQ(5, 'gap_fill', 'Locker deposit required: £___', ['10'], 'Tiền cọc tủ đồ hoàn lại là 10 bảng.', 30, undefined, 'Tiền đặt cọc tủ đồ yêu cầu: 10 bảng Anh.'),
    mkQ(6, 'gap_fill', 'Street name: ___ Road', ['Station'], 'Địa chỉ ở Station Road.', 35, undefined, 'Tên đường: Đường Station.'),
    mkQ(7, 'gap_fill', 'Postcode: CB4 ___', ['8LP'], 'Mã bưu điện kết thúc bằng 8LP.', 40, undefined, 'Mã bưu chính: CB4 8LP.'),
    mkQ(8, 'gap_fill', 'Emergency contact relationship: ___', ['sister'], 'Người liên hệ khẩn cấp là chị gái (sister).', 45, undefined, 'Mối quan hệ của người liên hệ khẩn cấp: chị/em gái (sister).'),
    mkQ(9, 'gap_fill', 'Medical note: mild ___', ['asthma'], 'Ghi chú y tế nhẹ là hen suyễn (asthma).', 50, undefined, 'Lưu ý y tế: hen suyễn nhẹ (mild asthma).'),
    mkQ(10, 'gap_fill', 'How heard about centre: ___', ['poster'], 'Biết đến trung tâm qua áp phích (poster).', 55, undefined, 'Biết đến trung tâm qua kênh nào: áp phích (poster).'),
  ];

  const p2Questions: IeltsQuestion[] = Array.from({ length: 10 }, (_, idx) => {
    const n = 11 + idx;
    if (n <= 15) {
      const letters = ['A', 'B', 'C', 'D', 'E'];
      return mkQ(
        n,
        'map_diagram',
        `Facility location ${n - 10} on the site map`,
        [letters[idx % letters.length]],
        `Hướng dẫn viên chỉ vị trí ${letters[idx % letters.length]} trên bản đồ.`,
        idx * 8,
        undefined,
        `Vị trí tiện ích số ${n - 10} trên bản đồ khu tham quan: ô ${letters[idx % letters.length]}.`
      );
    }
    return mkQ(
      n,
      'mcq_single',
      `Visitor guideline ${n}: What should guests do before entering?`,
      ['B'],
      'Đáp án B khớp thông tin hướng dẫn viên thông báo.',
      idx * 8,
      [
        { key: 'A', text: 'Leave bags at the main gate' },
        { key: 'B', text: 'Collect a digital audio guide' },
        { key: 'C', text: 'Book a morning slot online' },
      ],
      `Hướng dẫn khách tham quan ${n}: Khách cần làm gì trước khi vào? → Nhận một máy thuyết minh tự động kỹ thuật số.`
    );
  });

  const p3Questions: IeltsQuestion[] = Array.from({ length: 10 }, (_, idx) => {
    const n = 21 + idx;
    const ans = idx % 2 === 0 ? 'A' : 'C';
    return mkQ(
      n,
      'mcq_single',
      `Research seminar discussion ${n}: What do the tutor and student agree on?`,
      [ans],
      `Hai người đồng thuận phương án ${ans} sau khi loại bỏ các ý kiến cũ.`,
      idx * 9,
      [
        { key: 'A', text: 'Increase the sample size in rural schools' },
        { key: 'B', text: 'Remove the qualitative interview section' },
        { key: 'C', text: 'Compare data across two academic terms' },
      ],
      ans === 'A'
        ? `Thảo luận đồ án ${n}: Giảng viên và sinh viên đồng thuận điều gì? → Tăng cỡ mẫu nghiên cứu tại các trường nông thôn.`
        : `Thảo luận đồ án ${n}: Giảng viên và sinh viên đồng thuận điều gì? → So sánh dữ liệu xuyên suốt hai học kỳ.`
    );
  });

  const p4Questions: IeltsQuestion[] = Array.from({ length: 10 }, (_, idx) => {
    const n = 31 + idx;
    const answers = [
      'coral',
      'temperature',
      '1998',
      'coastal',
      'currents',
      'oxygen',
      'algae',
      'mapping',
      'satellites',
      'recovery',
    ];
    return mkQ(
      n,
      'gap_fill',
      `Lecture note ${n}: Marine ecosystems depend heavily on ___`,
      [answers[idx]],
      `Giảng viên nhấn mạnh từ khóa "${answers[idx]}" trong bài giảng học thuật.`,
      idx * 10,
      undefined,
      `Ghi chú bài giảng ${n}: Hệ sinh thái biển phụ thuộc lớn vào "${answers[idx]}" (theo nội dung bài giảng).`
    );
  });

  return [
    {
      partNumber: 1,
      title: `Part 1: Community Sports & Leisure Registration (${year})`,
      context: 'Hội thoại 2 người đăng ký dịch vụ công cộng (Câu 1–10).',
      accent: 'UK',
      youtubeVideoId: yt?.videoId,
      youtubeStartSeconds: yt?.partStarts[0],
      transcript: [
        {
          id: `${testId}-t1-1`,
          speaker: 'Receptionist',
          text: 'Good morning, Riverside Sports Centre. Can I take your surname and preferred start date?',
          translationVi: 'Chào buổi sáng, Trung tâm Thể thao Riverside. Cho tôi xin họ và ngày bắt đầu nhé?',
          startSeconds: 0,
          endSeconds: 6,
        },
        {
          id: `${testId}-t1-2`,
          speaker: 'Applicant',
          text: 'My surname is Callahan, and let’s start on the 15th of May for the evening swimming pass at 52 pounds.',
          translationVi: 'Họ của tôi là Callahan, bắt đầu ngày 15/5 với gói bơi tối giá 52 bảng.',
          startSeconds: 6,
          endSeconds: 18,
          isAnswerCue: true,
        },
      ],
      groups: [
        {
          id: `${testId}-lg-1`,
          title: 'Questions 1–10: Form Completion',
          instruction: 'Write ONE WORD AND/OR A NUMBER for each answer.',
          questionType: 'gap_fill',
          questions: p1Questions,
        },
      ],
    },
    {
      partNumber: 2,
      title: `Part 2: Botanical & Heritage Park Orientation (${year})`,
      context: 'Độc thoại hướng dẫn sơ đồ khu tham quan (Câu 11–20).',
      accent: 'AU',
      youtubeVideoId: yt?.videoId,
      youtubeStartSeconds: yt?.partStarts[1],
      transcript: [
        {
          id: `${testId}-t2-1`,
          speaker: 'Guide',
          text: 'Welcome to the Botanical Park. Please collect a digital audio guide before walking past the fountain toward zones A through E.',
          translationVi: 'Chào mừng tới Công viên Thực vật. Vui lòng nhận máy thuyết minh trước khi qua đài phun nước.',
          startSeconds: 0,
          endSeconds: 12,
          isAnswerCue: true,
        },
      ],
      groups: [
        {
          id: `${testId}-lg-2`,
          title: 'Questions 11–20: Map Labelling & Multiple Choice',
          instruction: 'Choose the correct letter A–E or A–C.',
          questionType: 'map_diagram',
          questions: p2Questions,
        },
      ],
    },
    {
      partNumber: 3,
      title: `Part 3: Academic Research Tutorial (${year})`,
      context: 'Thảo luận giữa giảng viên và sinh viên về đồ án nghiên cứu (Câu 21–30).',
      accent: 'Mixed',
      youtubeVideoId: yt?.videoId,
      youtubeStartSeconds: yt?.partStarts[2],
      transcript: [
        {
          id: `${testId}-t3-1`,
          speaker: 'Tutor',
          text: 'Your draft looks promising, though we should increase the sample size in rural schools.',
          translationVi: 'Bản nháp của em rất triển vọng, nhưng chúng ta nên tăng cỡ mẫu ở các trường nông thôn.',
          startSeconds: 0,
          endSeconds: 8,
          isAnswerCue: true,
        },
        {
          id: `${testId}-t3-2`,
          speaker: 'Student',
          text: 'Agreed, and comparing data across two academic terms will make the trend clearer.',
          translationVi: 'Em đồng ý, và so sánh dữ liệu qua 2 học kỳ sẽ giúp xu hướng rõ hơn.',
          startSeconds: 8,
          endSeconds: 16,
          isAnswerCue: true,
        },
      ],
      groups: [
        {
          id: `${testId}-lg-3`,
          title: 'Questions 21–30: Multiple Choice',
          instruction: 'Choose the correct letter, A, B, or C.',
          questionType: 'mcq_single',
          questions: p3Questions,
        },
      ],
    },
    {
      partNumber: 4,
      title: `Part 4: Marine Ecology Lecture (${year})`,
      context: 'Bài giảng đại học về hệ sinh thái biển và phục hồi rạn san hô (Câu 31–40).',
      accent: 'US',
      youtubeVideoId: yt?.videoId,
      youtubeStartSeconds: yt?.partStarts[3],
      transcript: [
        {
          id: `${testId}-t4-1`,
          speaker: 'Lecturer',
          text: 'Today we examine how coral reefs respond to rising ocean temperature, shifts in currents, and coastal oxygen levels, using satellites for recovery mapping.',
          translationVi: 'Hôm nay chúng ta tìm hiểu cách rạn san hô phản ứng trước nhiệt độ đại dương tăng và việc dùng vệ tinh lập bản đồ phục hồi.',
          startSeconds: 0,
          endSeconds: 16,
          isAnswerCue: true,
        },
      ],
      groups: [
        {
          id: `${testId}-lg-4`,
          title: 'Questions 31–40: Lecture Notes Completion',
          instruction: 'Write ONE WORD ONLY for each answer.',
          questionType: 'gap_fill',
          questions: p4Questions,
        },
      ],
    },
  ];
}

function buildReadingPassages(testId: string): IeltsReadingPassage[] {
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
      const patterns: { prompt: string; ans: string; para: string; quote: string; exp: string; trans: string }[] = [
        {
          prompt: 'A Miyawaki micro-forest requires a plot at least the size of a football pitch.',
          ans: 'FALSE',
          para: 'A',
          quote: 'an area no larger than a tennis court.',
          exp: 'Đoạn A ghi diện tích không lớn hơn một sân tennis → FALSE.',
          trans: 'Một khu rừng thu nhỏ Miyawaki đòi hỏi mảnh đất tối thiểu bằng kích thước một sân bóng đá.',
        },
        {
          prompt: 'Close planting causes young trees to compete for light and grow rapidly.',
          ans: 'TRUE',
          para: 'B',
          quote: 'Miyawaki plots rely on intense competition for sunlight.',
          exp: 'Đoạn B khẳng định cây cạnh tranh ánh sáng và lớn nhanh → TRUE.',
          trans: 'Việc trồng dày khiến cây non phải cạnh tranh ánh sáng và phát triển rất nhanh.',
        },
        {
          prompt: 'Akira Miyawaki personally supervised the Utrecht temperature study.',
          ans: 'NOT GIVEN',
          para: 'B',
          quote: 'Measurements in Utrecht showed surface temperatures inside a three-year-old micro-forest',
          exp: 'Bài không nhắc tới việc Miyawaki có giám sát nghiên cứu ở Utrecht hay không → NOT GIVEN.',
          trans: 'Ông Akira Miyawaki đã trực tiếp giám sát nghiên cứu đo nhiệt độ tại Utrecht.',
        },
        {
          prompt: 'Soil preparation expenses initially led some critics to doubt the approach.',
          ans: 'TRUE',
          para: 'C',
          quote: 'Critics initially argued that soil preparation costs made the technique impractical',
          exp: 'Đoạn C nêu rõ các nhà phê bình ban đầu cho rằng chi phí làm đất khiến phương pháp khó khả thi → TRUE.',
          trans: 'Chi phí chuẩn bị đất ban đầu từng khiến một số nhà phê bình nghi ngờ tính khả thi của phương pháp này.',
        },
        {
          prompt: 'Utrecht measurements found micro-forests warmer than surrounding roads.',
          ans: 'FALSE',
          para: 'B',
          quote: '4.5 degrees Celsius cooler than adjacent streets.',
          exp: 'Nhiệt độ mát hơn 4.5°C chứ không nóng hơn → FALSE.',
          trans: 'Các phép đo ở Utrecht cho thấy rừng thu nhỏ ấm hơn những con đường xung quanh.',
        },
        {
          prompt: 'Paris banned traditional lawns in favour of Miyawaki woodlands.',
          ans: 'NOT GIVEN',
          para: 'C',
          quote: 'recent municipal audits in London and Paris indicate',
          exp: 'Bài chỉ nhắc kiểm toán ở London và Paris, không nói lệnh cấm bãi cỏ → NOT GIVEN.',
          trans: 'Paris đã cấm các bãi cỏ truyền thống để ưu tiên rừng cây Miyawaki.',
        },
        {
          prompt: 'After two summers, micro-forests require almost no watering or weeding.',
          ans: 'TRUE',
          para: 'C',
          quote: 'watering and weeding expenses drop to nearly zero',
          exp: 'Đoạn C xác nhận chi phí tưới nước và làm cỏ giảm gần như về 0 → TRUE.',
          trans: 'Sau hai mùa hè, các khu rừng thu nhỏ hầu như không cần tưới nước hay làm cỏ nữa.',
        },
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
    const gaps: { prompt: string; ans: string[]; para: string; quote: string; trans: string }[] = [
      { prompt: 'Akira Miyawaki introduced the planting technique in the ___.', ans: ['1970s'], para: 'A', quote: 'Japanese botanist Akira Miyawaki in the 1970s', trans: 'Akira Miyawaki đã giới thiệu kỹ thuật trồng cây này vào thập niên 1970.' },
      { prompt: 'Up to thirty native tree and ___ species are planted together.', ans: ['shrub'], para: 'A', quote: 'thirty native tree and shrub species', trans: 'Có tới ba mươi loài cây thân gỗ và cây bụi bản địa được trồng chung với nhau.' },
      { prompt: 'Dense growth creates a multi-layered ___ that shades pavements.', ans: ['canopy'], para: 'B', quote: 'forming a multi-layered canopy that shades pavements', trans: 'Sự sinh trưởng dày đặc tạo thành tán cây nhiều tầng che bóng mát cho vỉa hè.' },
      { prompt: 'In Utrecht, surfaces were ___ °C cooler than nearby streets.', ans: ['4.5'], para: 'B', quote: '4.5 degrees Celsius cooler than adjacent streets.', trans: 'Tại Utrecht, bề mặt mát hơn 4,5°C so với các con đường gần đó.' },
      { prompt: 'Audits were recently conducted in London and ___.', ans: ['Paris'], para: 'C', quote: 'recent municipal audits in London and Paris', trans: 'Các cuộc kiểm toán gần đây được thực hiện tại London và Paris.' },
      { prompt: 'Long-term upkeep is cheaper than maintaining manicured ___.', ans: ['lawns'], para: 'C', quote: 'cheaper than manicured lawns.', trans: 'Việc duy tu dài hạn rẻ hơn so với chăm sóc những bãi cỏ cắt tỉa.' },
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
      explanationVi: `Thông tin trích nguyên văn từ đoạn ${g.para}.`,
      translationVi: g.trans,
    };
  });

  const p2Questions: IeltsQuestion[] = Array.from({ length: 13 }, (_, idx) => {
    const n = 14 + idx;
    if (n <= 16) {
      const headings = ['ii', 'i', 'iii'];
      const headingTrans = [
        'Cách định giá tự động mở rộng ra ngoài lĩnh vực hàng không.',
        'Cân bằng hiệu quả thị trường với cảm nhận công bằng.',
        'Các biện pháp minh bạch giúp bảo vệ niềm tin thương hiệu.',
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
        explanationVi: `Ý chính của đoạn ${paras[idx]} khớp tiêu đề ${headings[idx]}.`,
        translationVi: `Tiêu đề đúng (${headings[idx]}): ${headingTrans[idx]}`,
      };
    }
    const gaps = [
      { prompt: 'Dynamic pricing models process browsing history and remaining ___ in milliseconds.', ans: ['inventory'], para: 'A', quote: 'browsing history, local weather, and remaining inventory', trans: 'Các mô hình định giá linh hoạt xử lý lịch sử duyệt web và lượng hàng tồn kho còn lại chỉ trong vài mili-giây.' },
      { prompt: 'Surge fares encourage more ___ to serve busy areas in bad weather.', ans: ['drivers'], para: 'B', quote: 'higher surge fares motivate more drivers to enter busy districts', trans: 'Giá cước tăng cao khuyến khích nhiều tài xế hơn phục vụ các khu vực đông đúc khi thời tiết xấu.' },
      { prompt: 'Shoppers view sudden price rises as unfair when linked to personal ___.', ans: ['urgency'], para: 'B', quote: 'tied to personal urgency rather than transparent supply shortages.', trans: 'Người mua coi việc tăng giá đột ngột là bất công khi nó gắn liền với tình huống cấp bách cá nhân.' },
      { prompt: 'Several European retailers placed upper price ___ on essential items.', ans: ['caps'], para: 'C', quote: 'introduced upper price caps on essential goods', trans: 'Một số nhà bán lẻ châu Âu đã đặt mức trần giá đối với các mặt hàng thiết yếu.' },
      { prompt: 'Retailers published plain-language explanations of how ___ fluctuate.', ans: ['discounts'], para: 'C', quote: 'plain-language explanations of how discounts fluctuate.', trans: 'Các nhà bán lẻ đã công bố giải thích bằng ngôn ngữ dễ hiểu về cách mức giảm giá biến động.' },
      { prompt: 'Clear boundaries help protect customer ___.', ans: ['loyalty'], para: 'C', quote: 'clear boundaries preserve customer loyalty', trans: 'Những ranh giới rõ ràng giúp bảo vệ lòng trung thành của khách hàng.' },
      { prompt: 'Pricing engines aim to capture the maximum amount a ___ will pay.', ans: ['buyer'], para: 'A', quote: 'maximum amount each buyer is willing to pay.', trans: 'Công cụ định giá nhằm thu về mức giá tối đa mà một người mua sẵn sàng chi trả.' },
      { prompt: 'Airlines have adjusted seat ___ based on demand for decades.', ans: ['fares'], para: 'A', quote: 'Airlines have adjusted seat fares according to demand', trans: 'Các hãng hàng không đã điều chỉnh giá vé ghế ngồi dựa theo nhu cầu suốt nhiều thập kỷ.' },
      { prompt: 'Higher fares can ease peak ___.', ans: ['congestion'], para: 'B', quote: 'dynamic pricing can smooth peak congestion', trans: 'Giá cước cao hơn có thể làm dịu bớt tình trạng tắc nghẽn giờ cao điểm.' },
      { prompt: 'Prices may still rise modestly during ___ hours.', ans: ['peak'], para: 'C', quote: 'when prices rise modestly at peak hours.', trans: 'Giá cả vẫn có thể tăng nhẹ trong những khung giờ cao điểm.' },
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
      explanationVi: `Từ cần điền lấy nguyên văn từ đoạn ${item.para}.`,
      translationVi: item.trans,
    };
  });

  const p3Questions: IeltsQuestion[] = Array.from({ length: 14 }, (_, idx) => {
    const n = 27 + idx;
    if (n <= 33) {
      const ynng = [
        { prompt: 'Earlier historians underestimated the navigational skill of ancient Polynesians.', ans: 'YES', para: 'A', quote: 'historians assumed that ancient Polynesians settled remote Pacific islands primarily through accidental drift voyages.', trans: 'Các sử gia trước đây đã đánh giá thấp kỹ năng hàng hải của người Polynesia cổ đại.' },
        { prompt: 'The canoe Hokulea proved that two-way ocean crossings were possible.', ans: 'YES', para: 'A', quote: 'demonstrating deliberate two-way navigation across thousands of kilometres', trans: 'Thuyền độc mộc đôi Hokulea đã chứng minh các chuyến vượt đại dương hai chiều là hoàn toàn khả thi.' },
        { prompt: 'Polynesian wayfinders relied heavily on European magnetic compasses.', ans: 'NO', para: 'B', quote: 'Because wooden vessels carried no magnetic compasses', trans: 'Những hoa tiêu người Polynesia phụ thuộc nhiều vào la bàn từ tính của châu Âu.' },
        { prompt: 'Apprentices needed only a few weeks to master wave-reading skills.', ans: 'NO', para: 'B', quote: 'apprentices spent years training at sea', trans: 'Người học việc chỉ mất vài tuần để thành thạo kỹ năng đọc sóng.' },
        { prompt: 'Seabird flight paths were observed around sunset to locate land.', ans: 'YES', para: 'B', quote: 'flight paths of seabirds returning to land at dusk.', trans: 'Đường bay của chim biển được quan sát vào lúc hoàng hôn để xác định hướng đất liền.' },
        { prompt: 'Hokulea was originally constructed in New Zealand.', ans: 'NOT GIVEN', para: 'A', quote: 'experimental replicas such as the double-hulled canoe Hokulea', trans: 'Thuyền Hokulea ban đầu được đóng tại New Zealand.' },
        { prompt: 'Obsidian tool analysis supports the idea of pre-European ocean trade.', ans: 'YES', para: 'C', quote: 'obsidian tool sourcing further corroborate planned maritime networks', trans: 'Phân tích công cụ đá núi lửa obsidian củng cố nhận định về giao thương đường biển trước thời châu Âu.' },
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
      { prompt: 'Modern computer wind ___ helped overturn the drift-voyage theory.', ans: ['simulations'], para: 'A', quote: 'modern computer wind simulations', trans: 'Các mô phỏng gió bằng máy tính hiện đại đã góp phần bác bỏ giả thuyết trôi dạt ngẫu nhiên.' },
      { prompt: 'Navigators memorized star ___ to maintain direction.', ans: ['compasses'], para: 'B', quote: 'Wayfinders memorized star compasses', trans: 'Những người dẫn đường đã ghi nhớ la bàn sao để giữ đúng phương hướng.' },
      { prompt: 'Swells refracted around unseen ___ served as natural signposts.', ans: ['atolls'], para: 'B', quote: 'seasonal swell patterns refracted around unseen atolls', trans: 'Những đợt sóng dội quanh các đảo san hô vòng khuất tầm nhìn đóng vai trò như cột mốc tự nhiên.' },
      { prompt: 'Apprentices sensed subtle wave interference through the ___.', ans: ['hull'], para: 'B', quote: 'read subtle wave interference directly through the hull.', trans: 'Người học việc cảm nhận sự giao thoa sóng tinh vi qua thân tàu.' },
      { prompt: 'Evidence from ___ comparisons also supports planned voyages.', ans: ['Linguistic', 'linguistic'], para: 'C', quote: 'Linguistic comparisons and obsidian tool sourcing', trans: 'Bằng chứng từ so sánh ngôn ngữ học cũng củng cố cho giả thuyết về những chuyến hải hành có chủ đích.' },
      { prompt: 'Island communities maintained dynamic exchange ___.', ans: ['corridors'], para: 'C', quote: 'maintained dynamic exchange corridors across the ocean.', trans: 'Các cộng đồng trên đảo đã duy trì những hành lang giao thương năng động.' },
      { prompt: 'The networks linked island ___ before European arrival.', ans: ['archipelagos'], para: 'C', quote: 'linking island archipelagos long before European contact.', trans: 'Mạng lưới này kết nối các quần đảo với nhau từ trước khi người châu Âu đặt chân tới.' },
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
        {
          id: `${testId}-rg-1`,
          title: 'Questions 1–7: TRUE / FALSE / NOT GIVEN',
          instruction: 'Choose TRUE, FALSE, or NOT GIVEN.',
          questionType: 'tfng',
          questions: p1Questions.slice(0, 7),
        },
        {
          id: `${testId}-rg-2`,
          title: 'Questions 8–13: Summary Completion',
          instruction: 'Write ONE WORD AND/OR A NUMBER from the passage.',
          questionType: 'gap_fill',
          questions: p1Questions.slice(7),
        },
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
        {
          id: `${testId}-rg-4`,
          title: 'Questions 17–26: Sentence Completion',
          instruction: 'Write ONE WORD ONLY from the passage.',
          questionType: 'gap_fill',
          questions: p2Questions.slice(3),
        },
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
        {
          id: `${testId}-rg-5`,
          title: 'Questions 27–33: YES / NO / NOT GIVEN',
          instruction: 'Do the following statements agree with the claims of the writer?',
          questionType: 'ynng',
          questions: p3Questions.slice(0, 7),
        },
        {
          id: `${testId}-rg-6`,
          title: 'Questions 34–40: Summary Completion',
          instruction: 'Write ONE WORD ONLY from the passage.',
          questionType: 'gap_fill',
          questions: p3Questions.slice(7),
        },
      ],
    },
  ];
}

const TEST_INDEX_MAP: Record<string, number> = {
  'cambridge-20-test-01': 0,
  'cambridge-19-test-01': 1,
  'cambridge-18-test-01': 2,
  'ielts-actual-2025-01': 3,
  'ielts-forecast-2026-01': 0,
};

export function buildIeltsMockTest(meta: IeltsMockTestMeta): IeltsMockTest {
  const idx = TEST_INDEX_MAP[meta.id] ?? 0;
  const task1List = IELTS_WRITING_DRILLS.filter((w) => w.taskNumber === 1);
  const task2List = IELTS_WRITING_DRILLS.filter((w) => w.taskNumber === 2);

  return {
    id: meta.id,
    title: meta.title,
    series: meta.series,
    year: meta.year,
    badgeLabel: meta.badgeLabel,
    description: meta.description,
    listening: buildListeningParts(meta.id, meta.year),
    reading: buildReadingPassages(meta.id),
    writing: {
      task1: task1List[idx % task1List.length],
      task2: task2List[idx % task2List.length],
    },
    speaking: {
      part1: IELTS_SPEAKING_PART1_DRILLS,
      part2: IELTS_SPEAKING_PART2_DRILLS[idx % IELTS_SPEAKING_PART2_DRILLS.length],
      part3: IELTS_SPEAKING_PART3_DRILLS[idx % IELTS_SPEAKING_PART3_DRILLS.length],
    },
  };
}
