import type {
  IeltsSpeakingPart1Topic,
  IeltsSpeakingPart2CueCard,
  IeltsSpeakingPart3,
} from '@/types/ielts';

export const IELTS_SPEAKING_PART1_DRILLS: IeltsSpeakingPart1Topic[] = [
  {
    id: 's-p1-work-study',
    topic: 'Work, Studies & Routine',
    questions: [
      'Do you work or are you a student?',
      'What do you enjoy most about your current routine?',
      'Would you like to change anything about your schedule in the future?',
    ],
    sampleAnswers: [
      {
        question: 'What do you enjoy most about your current routine?',
        answerBand8:
          'What I appreciate most is having a quiet hour early in the morning before emails start arriving. It lets me focus on deep reading and plan my priorities calmly.',
      },
    ],
  },
  {
    id: 's-p1-boredom',
    topic: 'Feeling Bored (Actual 2025)',
    questions: [
      'Do you often feel bored in your daily life?',
      'What kinds of tasks make you feel bored most quickly?',
      'What do you usually do when you feel bored?',
    ],
    sampleAnswers: [
      {
        question: 'What do you usually do when you feel bored?',
        answerBand8:
          'Whenever monotony kicks in, I try to step away from screens for twenty minutes and go for a brisk walk or listen to an engaging podcast while tidying my desk.',
      },
    ],
  },
  {
    id: 's-p1-tech-tablets',
    topic: 'Computers & Tablets (Actual 2025)',
    questions: [
      'Do you use a computer or tablet every day?',
      'What was the first computer you ever used like?',
      'What would your life be like without computers?',
    ],
    sampleAnswers: [
      {
        question: 'Do you use a computer or tablet every day?',
        answerBand8:
          'Yes, practically constantly. My laptop is where I write reports and attend meetings, while a tablet helps me annotate academic articles on the commute.',
      },
    ],
  },
  {
    id: 's-p1-markets',
    topic: 'Street Markets (Actual 2025)',
    questions: [
      'What do people usually buy at street markets in your country?',
      'Do you prefer shopping at street markets or big shopping malls?',
      'Are street markets still popular among young people?',
    ],
    sampleAnswers: [
      {
        question: 'Do you prefer shopping at street markets or big shopping malls?',
        answerBand8:
          'For fresh produce and street food, local open-air markets are unbeatable because everything is affordable and lively, though malls win on rainy afternoons.',
      },
    ],
  },
  {
    id: 's-p1-lost-found',
    topic: 'Lost and Found (Actual 2025)',
    questions: [
      'Have you ever lost your keys or an important item?',
      'What would you do if you found someone else’s wallet or phone?',
      'How can people prevent losing everyday items?',
    ],
    sampleAnswers: [
      {
        question: 'What would you do if you found someone else’s wallet or phone?',
        answerBand8:
          'If I found it inside a café or station, I’d hand it straight to the staff or security desk; otherwise I’d check for an ID card or contact local police.',
      },
    ],
  },
  {
    id: 's-p1-flowers',
    topic: 'Flowers & Nature (Actual 2025)',
    questions: [
      'Do you like having flowers or plants in your home?',
      'On what occasions do people give flowers in Vietnam?',
      'Have you ever tried growing any flowers yourself?',
    ],
    sampleAnswers: [
      {
        question: 'On what occasions do people give flowers in Vietnam?',
        answerBand8:
          'Flowers play a huge role in milestones such as graduation ceremonies, Teachers’ Day, and Lunar New Year, when peach blossoms or yellow apricot branches brighten every living room.',
      },
    ],
  },
];

export const IELTS_SPEAKING_PART2_DRILLS: IeltsSpeakingPart2CueCard[] = [
  {
    id: 's-p2-skill-learned',
    category: 'Experience',
    topic: 'A useful skill you learned recently',
    cueCardTitle: 'Describe a useful skill that you learned recently.',
    bullets: [
      'What the skill is',
      'Where and how you learned it',
      'Why you decided to learn it',
      'And explain how this skill has helped you in daily life or work.',
    ],
    prepIdeasVi: [
      'Kỹ năng: Time-blocking / Nấu ăn lành mạnh / Sửa ảnh / Thuyết trình.',
      'Cách học: Xem workshop online, thực hành hàng tuần, điều chỉnh khi phát sinh việc gấp.',
    ],
    sampleBand8:
      'I’d like to talk about time-blocking, a productivity skill I picked up about six months ago. Before that, I used to keep a messy to-do list and constantly felt overwhelmed by unfinished tasks. I learned the method after watching a workshop by a project manager who explained how dividing the day into dedicated 90-minute focus blocks prevents constant context switching. Over time, this habit dramatically reduced my evening stress and helped me finish major projects well ahead of deadlines.',
    vocabulary: [
      { word: 'context switching', meaningVi: 'chuyển đổi qua lại giữa nhiều việc' },
      { word: 'ahead of deadlines', meaningVi: 'trước thời hạn' },
    ],
  },
  {
    id: 's-p2-useful-app',
    category: 'Object/Event',
    topic: 'A program or app you use regularly (2025)',
    cueCardTitle: 'Describe a program or app on your computer or phone that you find useful.',
    bullets: [
      'What app or program it is',
      'How often and where you use it',
      'How you first discovered it',
      'And explain why you find it so helpful.',
    ],
    prepIdeasVi: [
      'Ứng dụng: Anki/Flashcard, Notion, Google Maps, hoặc app học tiếng Anh.',
      'Lợi ích: Đồng bộ đa thiết bị, tiết kiệm thời gian ôn tập trên xe buýt.',
    ],
    sampleBand8:
      'One application I rely on virtually every single day is a spaced-repetition flashcard app I installed two years ago. A senior colleague recommended it when I was struggling to remember academic vocabulary. Rather than cramming dozens of words before an exam, the algorithm schedules reviews right before I am about to forget them. Spending just ten minutes over morning coffee has expanded my active vocabulary effortlessly.',
    vocabulary: [
      { word: 'spaced repetition', meaningVi: 'lặp lại ngắt quãng' },
      { word: 'cram', meaningVi: 'học nhồi nhét' },
    ],
  },
  {
    id: 's-p2-business-person',
    category: 'Person',
    topic: 'A person who runs a successful business (2025)',
    cueCardTitle: 'Describe a person you know who has a successful business.',
    bullets: [
      'Who this person is',
      'What kind of business they run',
      'How you know them',
      'And explain why you think their business succeeds.',
    ],
    prepIdeasVi: [
      'Nhân vật: Anh họ / người bạn mở tiệm cà phê rang xay hoặc xưởng thiết kế nhỏ.',
      'Bí quyết thành công: Chăm chút chất lượng sản phẩm, lắng nghe phản hồi khách hàng.',
    ],
    sampleBand8:
      'I’d like to describe my cousin Minh, who runs an independent specialty coffee roastery in Da Nang. Five years ago, he started with a tiny street cart near a university campus before expanding into two cosy cafés and supplying beans to local restaurants. What sets his business apart is his obsession with consistency: he sources directly from highland farmers and trains every barista personally. Customers immediately notice the genuine warmth alongside the quality.',
    vocabulary: [
      { word: 'set apart', meaningVi: 'tạo sự khác biệt' },
      { word: 'source directly', meaningVi: 'nhập hàng trực tiếp từ nguồn' },
    ],
  },
  {
    id: 's-p2-quiet-place',
    category: 'Place',
    topic: 'A quiet place you enjoy visiting (2025)',
    cueCardTitle: 'Describe a quiet place you like to go to relax or focus.',
    bullets: [
      'Where this place is',
      'How often you go there',
      'What you do while you are there',
      'And explain how you feel in this place.',
    ],
    prepIdeasVi: [
      'Địa điểm: Tầng 3 thư viện thành phố / góc công viên ven hồ sáng sớm.',
      'Cảm xúc: Tách biệt tiếng ồn giao thông, đầu óc thông suốt.',
    ],
    sampleBand8:
      'Whenever city noise gets overwhelming, my favourite refuge is the botanical corner behind the public library. Unlike busy cafés full of blender noise, that garden only has rustling bamboo leaves and distant birdsong. I usually head there on Sunday mornings with a paperback novel and a flask of tea. After just an hour sitting under the shade, my mind feels noticeably clearer for the week ahead.',
    vocabulary: [
      { word: 'favourite refuge', meaningVi: 'chốn bình yên yêu thích' },
      { word: 'noticeably clearer', meaningVi: 'tỉnh táo hơn rõ rệt' },
    ],
  },
  {
    id: 's-p2-invention',
    category: 'Object/Event',
    topic: 'An invention that changed the world positively',
    cueCardTitle: 'Describe an invention that has changed the world in a positive way.',
    bullets: [
      'What the invention is',
      'Who invented or developed it',
      'How it changed everyday life',
      'And explain why its impact is mainly positive.',
    ],
    prepIdeasVi: [
      'Phát minh: Pin năng lượng mặt trời / Kháng sinh Penicillin / Định vị GPS.',
      'Tác động: Cứu sống hàng triệu người hoặc kết nối vùng sâu vùng xa.',
    ],
    sampleBand8:
      'If I had to pick one transformative invention, it would be antibiotics — starting with Alexander Fleming’s discovery of penicillin in 1928. Before antibiotics, a minor scratch or routine dental infection could turn fatal within days. Modern medicine now handles surgeries and bacterial illnesses with vastly higher survival rates, adding decades to average human life expectancy.',
    vocabulary: [
      { word: 'transformative', meaningVi: 'mang tính biến đổi sâu sắc' },
      { word: 'life expectancy', meaningVi: 'tuổi thọ trung bình' },
    ],
  },
  {
    id: 's-p2-effective-ad',
    category: 'Object/Event',
    topic: 'An effective advertisement you saw recently (2025)',
    cueCardTitle: 'Describe an advertisement you saw or heard recently that you found effective.',
    bullets: [
      'What product or service was advertised',
      'Where you saw it',
      'What happened in the advertisement',
      'And explain why it worked well.',
    ],
    prepIdeasVi: [
      'Quảng cáo: Video kể chuyện cảm động ngày Tết / chiến dịch bảo vệ môi trường.',
      'Điểm mạnh: Không nhồi nhét giá bán mà chạm tới cảm xúc gia đình.',
    ],
    sampleBand8:
      'Recently I watched a two-minute video advertisement for an electric motorbike brand before a cinema screening. Rather than shouting technical specs, it followed a father waking up silently at dawn to drop his daughter off for university exams without waking the whole alley. The quiet motor reinforced the brand’s promise effortlessly, making it genuinely memorable.',
    vocabulary: [
      { word: 'technical specs', meaningVi: 'thông số kỹ thuật' },
      { word: 'genuinely memorable', meaningVi: 'đáng nhớ một cách tự nhiên' },
    ],
  },
];

export const IELTS_SPEAKING_PART3_DRILLS: IeltsSpeakingPart3[] = [
  {
    id: 's-p3-lifelong-learning',
    linkedCueCardId: 's-p2-skill-learned',
    topic: 'Lifelong Learning & Workplace Skills',
    questions: [
      'Why do adults today need to keep learning new skills compared with previous generations?',
      'Do online courses teach practical skills as effectively as face-to-face classes?',
    ],
    peelHintsVi: [
      'Point: Trả lời trực tiếp quan điểm.',
      'Explain: Tốc độ tự động hóa & AI buộc người đi làm cập nhật liên tục.',
      'Example: Nhân viên marketing cần biết phân tích dữ liệu.',
      'Link: Chốt lại vai trò học tập suốt đời.',
    ],
    sampleBand8:
      'Unlike past decades when a single degree could sustain a forty-year career, rapid automation means job requirements evolve every few years. Consequently, continuous upskilling is no longer optional but essential for long-term career resilience.',
  },
  {
    id: 's-p3-apps-generations',
    linkedCueCardId: 's-p2-useful-app',
    topic: 'Digital Apps & Screen Time Across Generations',
    questions: [
      'What are the main differences between older and younger generations when using apps?',
      'Should parents set strict limits on how long teenagers spend on digital devices?',
    ],
    peelHintsVi: [
      'Point: Thế hệ trẻ dùng đa nhiệm nhanh, người lớn tuổi ưu tiên giao diện đơn giản rõ ràng.',
      'Explain: Khác biệt thói quen tiếp xúc công nghệ từ nhỏ.',
    ],
    sampleBand8:
      'Younger users tend to adopt new interfaces intuitively by trial and error, whereas older adults often value clear visual menus and reliable customer support. Rather than banning screens completely, families benefit most from shared device-free hours.',
  },
  {
    id: 's-p3-entrepreneurship',
    linkedCueCardId: 's-p2-business-person',
    topic: 'Entrepreneurship & Small Businesses',
    questions: [
      'What are the biggest challenges young entrepreneurs face when launching a start-up today?',
      'Should universities offer mandatory courses in financial management and business?',
    ],
    peelHintsVi: [
      'Point: Vốn khởi nghiệp, cạnh tranh trực tuyến khốc liệt và thiếu kinh nghiệm dòng tiền.',
    ],
    sampleBand8:
      'Launching a new venture today is deceptively accessible online, yet surviving intense price competition and managing cash flow remain daunting for first-time founders. Practical finance modules at university would certainly prevent avoidable early mistakes.',
  },
  {
    id: 's-p3-urban-quiet',
    linkedCueCardId: 's-p2-quiet-place',
    topic: 'City Noise & Public Green Spaces',
    questions: [
      'Why is finding quiet space becoming harder in major cities?',
      'Is it the government’s responsibility to build public parks, or should private developers contribute?',
    ],
    peelHintsVi: [
      'Point: Mật độ dân số + xây dựng liên tục khiến đô thị ồn ào; cần cả quy hoạch nhà nước lẫn trách nhiệm doanh nghiệp.',
    ],
    sampleBand8:
      'Rapid urbanisation concentrates traffic and construction into dense corridors, shrinking peaceful pockets. While municipalities must zone protected parkland, requiring property developers to include green courtyards ensures neighbourhoods remain liveable.',
  },
  {
    id: 's-p3-science-speed',
    linkedCueCardId: 's-p2-invention',
    topic: 'Technological Progress & Ethics',
    questions: [
      'Do you think scientific inventions today develop too fast for society to regulate?',
      'Which recent invention might have caused both major benefits and unforeseen problems?',
    ],
    peelHintsVi: [
      'Point: Pháp luật thường đi sau công nghệ (AI, mạng xã hội), cần đối thoại sớm giữa kỹ sư và nhà lập pháp.',
    ],
    sampleBand8:
      'Innovation routinely outpaces legislation, as seen with generative AI and algorithmic feeds. Early collaboration between researchers and policymakers helps societies capture productivity gains without eroding privacy or public trust.',
  },
  {
    id: 's-p3-advertising-ethics',
    linkedCueCardId: 's-p2-effective-ad',
    topic: 'Advertising & Consumer Protection',
    questions: [
      'How do social media advertisements influence people’s buying habits differently from TV commercials?',
      'Do you agree that advertisements aimed at young children should be banned?',
    ],
    peelHintsVi: [
      'Point: Quảng cáo mạng xã hội nhắm trúng hành vi cá nhân thông qua người có ảnh hưởng (KOLs).',
    ],
    sampleBand8:
      'Unlike traditional broadcasts that reach everyone identically, digital ads leverage browsing data and relatable influencers, making impulse purchases feel like recommendations from a friend. Tighter safeguards for children’s media are therefore justified.',
  },
];
