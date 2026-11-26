import type { IeltsWritingTask } from '@/types/ielts';

export const IELTS_WRITING_DRILLS: IeltsWritingTask[] = [
  {
    id: 'w-task1-renewables-2025',
    taskNumber: 1,
    title: 'Task 1 (Bar Chart): Electricity Generation by Source (2015–2024)',
    category: 'Bar Chart · Energy',
    chartType: 'bar',
    minWords: 150,
    recommendedMinutes: 20,
    prompt:
      'The chart below shows the percentage of electricity generated from solar, wind, and coal in a European country in 2015, 2020, and 2024. Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.',
    visualSummary: 'Coal fell from 54% (2015) to 36% (2020) and 18% (2024). Wind rose from 18% to 29% and 42%. Solar climbed steadily from 8% to 17% and 28%.',
    visualSvg: `<svg viewBox="0 0 420 220" width="100%" height="220" role="img" aria-label="Electricity Generation Chart 2015 2020 2024">
      <text x="210" y="18" text-anchor="middle" fill="currentColor" font-size="13" font-weight="700">Electricity Share (%) — 2015 vs 2020 vs 2024</text>
      <line x1="46" y1="180" x2="395" y2="180" stroke="currentColor" stroke-width="1.5" />
      <line x1="46" y1="35" x2="46" y2="180" stroke="currentColor" stroke-width="1.5" />
      <text x="38" y="180" text-anchor="end" fill="currentColor" font-size="10">0%</text>
      <text x="38" y="130" text-anchor="end" fill="currentColor" font-size="10">20%</text>
      <text x="38" y="80" text-anchor="end" fill="currentColor" font-size="10">40%</text>
      <text x="38" y="38" text-anchor="end" fill="currentColor" font-size="10">60%</text>
      <rect x="65" y="45" width="22" height="135" fill="#64748b" />
      <rect x="90" y="135" width="22" height="45" fill="#0ea5e9" />
      <rect x="115" y="160" width="22" height="20" fill="#f59e0b" />
      <text x="101" y="196" text-anchor="middle" fill="currentColor" font-size="11" font-weight="700">2015 (54 / 18 / 8)</text>
      <rect x="175" y="90" width="22" height="90" fill="#64748b" />
      <rect x="200" y="107.5" width="22" height="72.5" fill="#0ea5e9" />
      <rect x="225" y="137.5" width="22" height="42.5" fill="#f59e0b" />
      <text x="211" y="196" text-anchor="middle" fill="currentColor" font-size="11" font-weight="700">2020 (36 / 29 / 17)</text>
      <rect x="285" y="135" width="22" height="45" fill="#64748b" />
      <rect x="310" y="75" width="22" height="105" fill="#0ea5e9" />
      <rect x="335" y="110" width="22" height="70" fill="#f59e0b" />
      <text x="321" y="196" text-anchor="middle" fill="currentColor" font-size="11" font-weight="700">2024 (18 / 42 / 28)</text>
      <rect x="95" y="205" width="10" height="10" fill="#64748b" /><text x="109" y="214" fill="currentColor" font-size="11">Coal</text>
      <rect x="175" y="205" width="10" height="10" fill="#0ea5e9" /><text x="189" y="214" fill="currentColor" font-size="11">Wind</text>
      <rect x="255" y="205" width="10" height="10" fill="#f59e0b" /><text x="269" y="214" fill="currentColor" font-size="11">Solar</text>
    </svg>`,
    outlineHintsVi: [
      'Overview: Điện than giảm mạnh liên tục, trong khi gió & mặt trời tăng nhanh; đến 2024 điện gió vượt lên dẫn đầu.',
      'Body 1: So sánh năm 2015 (Coal 54%, áp đảo Wind 18% và Solar 8%).',
      'Body 2: Diễn biến 2020–2024 (Coal giảm còn 18%, Wind đạt đỉnh 42%, Solar tăng gấp 3.5 lần lên 28%).',
    ],
    modelEssayBand8:
      'The bar chart compares the proportions of electricity generated from coal, wind, and solar power in a European nation across three selected years: 2015, 2020, and 2024.\n\nOverall, the country experienced a marked transition away from fossil fuel toward renewable energy. While coal declined steadily throughout the period, both wind and solar power expanded substantially, with wind overtaking coal to become the primary electricity source by 2024.\n\nIn 2015, coal accounted for more than half of total electricity output at 54%, three times the figure for wind (18%) and nearly seven times that of solar (8%). By 2020, however, coal’s share had dropped sharply by 18 percentage points to 36%, whereas wind and solar climbed to 29% and 17% respectively.\n\nThis shift accelerated in 2024. Coal generation fell by half again to just 18%, making it the smallest of the three sources. Meanwhile, wind power surged to a peak of 42%, and solar electricity more than tripled compared with its 2015 level to reach 28%.',
    keyVocabulary: [
      { word: 'marked transition', meaningVi: 'sự chuyển dịch rõ rệt' },
      { word: 'overtake', meaningVi: 'vượt qua về tỷ trọng' },
      { word: 'percentage points', meaningVi: 'điểm phần trăm' },
    ],
  },
  {
    id: 'w-task1-crime-line',
    taskNumber: 1,
    title: 'Task 1 (Line Graph): City Centre Crime Trends (2013–2022)',
    category: 'Line Graph · Society',
    chartType: 'line',
    minWords: 150,
    recommendedMinutes: 20,
    prompt:
      'The line graph shows the number of reported incidents of burglary, car theft, and robbery in Newport city centre between 2013 and 2022. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    visualSummary: 'Burglary dropped sharply from 3,400 (2013) to 1,400 (2022). Car theft fell from 2,800 to 2,100. Robbery remained lowest and stable between 600 and 850.',
    visualSvg: `<svg viewBox="0 0 420 210" width="100%" height="210" role="img" aria-label="Newport Crime Line Graph 2013 to 2022">
      <text x="210" y="18" text-anchor="middle" fill="currentColor" font-size="13" font-weight="700">Reported Crimes in Newport (2013–2022)</text>
      <line x1="50" y1="175" x2="390" y2="175" stroke="currentColor" stroke-width="1.5" />
      <line x1="50" y1="35" x2="50" y2="175" stroke="currentColor" stroke-width="1.5" />
      <text x="44" y="175" text-anchor="end" fill="currentColor" font-size="10">0</text>
      <text x="44" y="128" text-anchor="end" fill="currentColor" font-size="10">1500</text>
      <text x="44" y="82" text-anchor="end" fill="currentColor" font-size="10">3000</text>
      <polyline fill="none" stroke="#ef4444" stroke-width="2.5" points="65,65 170,80 275,112 375,130" />
      <polyline fill="none" stroke="#0ea5e9" stroke-width="2.5" points="65,86 170,96 275,100 375,108" />
      <polyline fill="none" stroke="#22c55e" stroke-width="2.5" points="65,152 170,148 275,154 375,150" />
      <text x="65" y="190" text-anchor="middle" fill="currentColor" font-size="10">2013</text>
      <text x="170" y="190" text-anchor="middle" fill="currentColor" font-size="10">2016</text>
      <text x="275" y="190" text-anchor="middle" fill="currentColor" font-size="10">2019</text>
      <text x="375" y="190" text-anchor="middle" fill="currentColor" font-size="10">2022</text>
      <text x="95" y="204" fill="#ef4444" font-size="11" font-weight="700">— Burglary</text>
      <text x="185" y="204" fill="#0ea5e9" font-size="11" font-weight="700">— Car Theft</text>
      <text x="280" y="204" fill="#22c55e" font-size="11" font-weight="700">— Robbery</text>
    </svg>`,
    outlineHintsVi: [
      'Overview: Trộm cắp nhà ở (Burglary) giảm mạnh nhất; trộm xe giảm nhẹ rồi vượt Burglary thành loại cao nhất cuối kỳ; cướp giật (Robbery) thấp và ổn định.',
      'Body 1: So sánh điểm đầu 2013 và xu hướng đến 2018.',
      'Body 2: Diễn biến giai đoạn 2019–2022 (điểm giao cắt giữa Burglary và Car Theft).',
    ],
    modelEssayBand8:
      'The line graph illustrates annual figures for three categories of crime — burglary, car theft, and robbery — in Newport city centre from 2013 to 2022.\n\nOverall, burglary saw a dramatic downward trend, whereas car theft declined more modestly to become the most common offence by the end of the decade. In contrast, robbery remained relatively stable at the lowest level throughout.\n\nIn 2013, burglary was by far the largest issue, with roughly 3,400 reported incidents compared with 2,800 cases of car theft. Over the next six years, however, burglary fell steeply, dropping below car theft around 2018. By 2022, burglary figures had more than halved to approximately 1,400.\n\nMeanwhile, car theft decreased only gradually from 2,800 to about 2,100 incidents over the same timeframe. Robbery fluctuated narrowly between 600 and 850 cases per year, showing no significant long-term change.',
    keyVocabulary: [
      { word: 'steep downward trend', meaningVi: 'xu hướng giảm mạnh' },
      { word: 'more than halved', meaningVi: 'giảm hơn một nửa' },
      { word: 'fluctuate narrowly', meaningVi: 'dao động trong biên độ hẹp' },
    ],
  },
  {
    id: 'w-task1-harbour-map',
    taskNumber: 1,
    title: 'Task 1 (Map Comparison): Porthampton Harbour (2000 vs Present)',
    category: 'Map · Urban Redevelopment',
    chartType: 'map',
    minWords: 150,
    recommendedMinutes: 20,
    prompt:
      'The maps below show Porthampton Harbour in 2000 and the present day. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    visualSummary: '2000: Unused derelict docks, fishing boats at pier, public beach in the south, small car park. Present: Marinas/yachts, café promenade replacing unused docks, private hotel replacing part of public beach, expanded lifeboat station & car park.',
    visualSvg: `<svg viewBox="0 0 420 190" width="100%" height="190" role="img" aria-label="Porthampton Harbour Maps 2000 vs Present">
      <rect x="8" y="8" width="194" height="174" rx="10" fill="none" stroke="currentColor" stroke-width="1.5" />
      <text x="105" y="26" text-anchor="middle" fill="currentColor" font-size="12" font-weight="800">Porthampton 2000</text>
      <rect x="24" y="42" width="100" height="36" rx="6" fill="none" stroke="currentColor" stroke-dasharray="3 3" />
      <text x="74" y="64" text-anchor="middle" fill="currentColor" font-size="10">Derelict Docks</text>
      <rect x="24" y="92" width="85" height="34" rx="6" fill="none" stroke="currentColor" />
      <text x="66" y="113" text-anchor="middle" fill="currentColor" font-size="10">Fishing Pier</text>
      <rect x="24" y="138" width="160" height="30" rx="6" fill="none" stroke="currentColor" />
      <text x="104" y="157" text-anchor="middle" fill="currentColor" font-size="10">Public Beach + Small Car Park</text>
      <rect x="218" y="8" width="194" height="174" rx="10" fill="none" stroke="currentColor" stroke-width="1.5" />
      <text x="315" y="26" text-anchor="middle" fill="currentColor" font-size="12" font-weight="800">Present Day</text>
      <rect x="234" y="42" width="100" height="36" rx="6" fill="none" stroke="currentColor" />
      <text x="284" y="64" text-anchor="middle" fill="currentColor" font-size="10">Cafés &amp; Yacht Marina</text>
      <rect x="234" y="92" width="85" height="34" rx="6" fill="none" stroke="currentColor" />
      <text x="276" y="113" text-anchor="middle" fill="currentColor" font-size="10">Passenger Ferry Pier</text>
      <rect x="234" y="138" width="160" height="30" rx="6" fill="none" stroke="currentColor" />
      <text x="314" y="157" text-anchor="middle" fill="currentColor" font-size="10">Hotel + Expanded Car Park</text>
    </svg>`,
    outlineHintsVi: [
      'Overview: Cảng được hiện đại hóa mạnh theo hướng du lịch & thương mại, thay thế các bến tàu bỏ hoang bằng khu ẩm thực, du thuyền và khách sạn.',
      'Body 1 (Khu phía Bắc & Trung tâm): Bến bỏ hoang -> Marina & Quán cà phê; Bến cá -> Bến phà hành khách.',
      'Body 2 (Khu phía Nam): Bãi biển công cộng thu hẹp nhường chỗ cho khách sạn mới và bãi đậu xe mở rộng.',
    ],
    modelEssayBand8:
      'The two maps illustrate the major redevelopment of Porthampton Harbour between 2000 and the present day.\n\nOverall, the harbour has been transformed from an industrial, largely neglected waterfront into a modernized tourist and passenger hub featuring commercial dining, yacht facilities, and a hotel.\n\nIn the northern section, the derelict docks visible in 2000 have been cleared and replaced with a landscaped café promenade alongside a marina for private yachts. Adjacent to this, the original fishing pier has been upgraded to accommodate passenger ferries, while vehicular access along the waterfront has been widened.\n\nTo the south, much of the former public beach has been repurposed for the construction of a private waterfront hotel. In addition, the small car park serving beachgoers in 2000 has been substantially expanded to handle increased visitor traffic.',
    keyVocabulary: [
      { word: 'be transformed from A into B', meaningVi: 'được cải tạo từ A thành B' },
      { word: 'derelict', meaningVi: 'bỏ hoang, xuống cấp' },
      { word: 'repurpose', meaningVi: 'chuyển đổi công năng' },
    ],
  },
  {
    id: 'w-task1-glass-process',
    taskNumber: 1,
    title: 'Task 1 (Process Diagram): Glass Bottle Recycling',
    category: 'Process · Manufacturing',
    chartType: 'process',
    minWords: 150,
    recommendedMinutes: 20,
    prompt:
      'The diagram below shows how used glass bottles are recycled and manufactured into new ones. Summarise the information by selecting and reporting the main features.',
    visualSummary: '6 circular stages: 1) Collection points -> 2) Cleaning & colour sorting -> 3) Crushing into cullet -> 4) Melting in furnace (1500°C) -> 5) Moulding into new bottles -> 6) Filling & supermarket distribution.',
    visualSvg: `<svg viewBox="0 0 420 150" width="100%" height="150" role="img" aria-label="Glass Bottle Recycling Process">
      <text x="210" y="18" text-anchor="middle" fill="currentColor" font-size="13" font-weight="700">Circular Process: Glass Recycling (6 Stages)</text>
      <rect x="14" y="42" width="115" height="36" rx="8" fill="none" stroke="currentColor" /><text x="71" y="64" text-anchor="middle" fill="currentColor" font-size="10">1. Collection Bins</text>
      <rect x="152" y="42" width="115" height="36" rx="8" fill="none" stroke="currentColor" /><text x="209" y="64" text-anchor="middle" fill="currentColor" font-size="10">2. Wash &amp; Colour Sort</text>
      <rect x="290" y="42" width="115" height="36" rx="8" fill="none" stroke="currentColor" /><text x="347" y="64" text-anchor="middle" fill="currentColor" font-size="10">3. Crush into Cullet</text>
      <rect x="290" y="100" width="115" height="36" rx="8" fill="none" stroke="currentColor" /><text x="347" y="122" text-anchor="middle" fill="currentColor" font-size="10">4. Melt at 1,500°C</text>
      <rect x="152" y="100" width="115" height="36" rx="8" fill="none" stroke="currentColor" /><text x="209" y="122" text-anchor="middle" fill="currentColor" font-size="10">5. Blow Moulding</text>
      <rect x="14" y="100" width="115" height="36" rx="8" fill="none" stroke="currentColor" /><text x="71" y="122" text-anchor="middle" fill="currentColor" font-size="10">6. Fill &amp; Retail Sale</text>
    </svg>`,
    outlineHintsVi: [
      'Overview: Quy trình khép kín gồm 6 bước chính, bắt đầu từ thu gom chai cũ tại hộ gia đình/điểm tập kết và kết thúc bằng phân phối chai mới ra siêu thị.',
      'Body 1 (Bước 1–3): Thu gom -> Rửa sạch & phân loại màu -> Nghiền thành mảnh thủy tinh nhỏ (cullet).',
      'Body 2 (Bước 4–6): Nung chảy ở 1.500°C -> Thổi khuôn tạo chai mới -> Đóng gói bán lẻ.',
    ],
    modelEssayBand8:
      'The diagram outlines the circular manufacturing process through which discarded glass bottles are collected, processed, and transformed into new containers.\n\nOverall, the cycle consists of six distinct stages spanning collection, sorting, thermal melting, and retail redistribution, requiring both mechanical cleaning and high-temperature moulding.\n\nIn the initial phase, used bottles are deposited into neighbourhood recycling bins and transported to a central cleaning plant. There, they undergo high-pressure washing to remove labels and residues before being sorted by colour — clear, green, and brown. The sorted bottles are then crushed into fine pieces called cullet.\n\nDuring the subsequent stage, the crushed glass is fed into an industrial furnace heated to 1,500 degrees Celsius until it becomes molten liquid. This liquid glass is poured into automated moulds where compressed air shapes it into new bottles. Finally, the cooled containers are filled with beverages and delivered back to supermarkets for consumer purchase.',
    keyVocabulary: [
      { word: 'circular process', meaningVi: 'quy trình khép kín' },
      { word: 'undergo high-pressure washing', meaningVi: 'trải qua khâu rửa áp lực cao' },
      { word: 'molten liquid', meaningVi: 'chất lỏng nóng chảy' },
    ],
  },
  {
    id: 'w-task2-ai-education-2025',
    taskNumber: 2,
    title: 'Task 2 (Discussion): AI Tutors vs Human Teachers (2025–2026)',
    category: 'Technology & Education',
    chartType: 'essay',
    minWords: 250,
    recommendedMinutes: 40,
    prompt:
      'Some people believe that artificial intelligence tutors will eventually replace human teachers in schools, while others argue that human educators remain irreplaceable. Discuss both views and give your own opinion. Write at least 250 words.',
    outlineHintsVi: [
      'Introduction: Paraphrase 2 luồng ý kiến + nêu quan điểm (AI hỗ trợ đắc lực nhưng không thay thế con người).',
      'Body 1: Lợi thế AI (cá nhân hóa tốc độ, chấm bài tự động, tiếp cận vùng xa).',
      'Body 2: Vai trò không thể thay thế của giáo viên (cảm xúc, kỹ năng xã hội, truyền cảm hứng).',
    ],
    modelEssayBand8:
      'Advances in artificial intelligence have enabled adaptive learning platforms capable of tutoring students around the clock. While some observers predict that such systems could eventually replace classroom teachers, I believe that AI should function as a teaching assistant rather than a substitute for human educators.\n\nProponents of AI-led instruction highlight its unmatched efficiency and scalability. Intelligent tutoring software can diagnose individual knowledge gaps within seconds and tailor exercises to each learner’s pace, something a single teacher managing thirty students struggles to achieve. Furthermore, automated grading frees educators from repetitive administrative tasks and widens access to quality exam preparation in remote areas where qualified staff are scarce.\n\nNevertheless, education encompasses far more than transferring factual information. Human teachers read subtle emotional cues, notice when a pupil is losing confidence, and adapt their encouragement accordingly. In addition, classrooms foster collaboration, debate, and ethical judgement through real-time human interaction. A screen cannot model empathy, resolve peer conflicts, or inspire curiosity in the way an attentive mentor does.\n\nIn conclusion, although AI tutors offer powerful personalized support, they lack the emotional intelligence and social presence central to schooling. Combining digital tools with human guidance therefore offers the most effective path forward.',
    keyVocabulary: [
      { word: 'adaptive learning platform', meaningVi: 'nền tảng học thích ứng' },
      { word: 'emotional cues', meaningVi: 'tín hiệu cảm xúc' },
    ],
  },
  {
    id: 'w-task2-taxes-actual-2025',
    taskNumber: 2,
    title: 'Task 2 (Agree/Disagree): Paying Taxes vs Keeping Earnings',
    category: 'Government & Economy · Actual 2025',
    chartType: 'essay',
    minWords: 250,
    recommendedMinutes: 40,
    prompt:
      'Some people believe that citizens should be allowed to keep all the money they earn and should not have to pay taxes to the state. To what extent do you agree or disagree?',
    outlineHintsVi: [
      'Introduction: Phản đối hoàn toàn (Strong disagreement) — thuế là nền tảng duy trì hạ tầng và an sinh.',
      'Body 1: Thừa nhận tâm lý muốn giữ thu nhập (khuyến khích lao động), nhưng hệ lụy khi thiếu ngân sách công.',
      'Body 2: Vai trò không thể thay thế của thuế (y tế, giáo dục, đường sá, người yếu thế).',
    ],
    modelEssayBand8:
      'Although keeping one’s entire income sounds appealing at first glance, abolishing taxation would rapidly undermine the public infrastructure upon which modern societies depend. I strongly disagree with the idea that individuals should pay no taxes to the state.\n\nAdmittedly, workers often feel frustrated when a substantial share of their salary is deducted before reaching their bank account. Supporters of zero taxation argue that letting people spend or invest every dollar they earn would boost personal motivation and private consumption. However, this perspective overlooks the shared services that private spending alone cannot reliably sustain.\n\nTaxes pool national resources to fund roads, public transit, universal healthcare, and state schools — assets that raise productivity across the entire economy. Even wealthy citizens who pay for private clinics rely on publicly financed power grids, emergency fire brigades, and educated employees. Moreover, progressive taxation acts as a crucial safety net, preventing extreme poverty and social instability among the elderly or disabled.\n\nIn conclusion, while governments should certainly minimize wasteful bureaucracy and ensure transparent spending, eliminating taxes altogether is neither practical nor fair. Fair taxation remains the cornerstone of a cohesive and prosperous society.',
    keyVocabulary: [
      { word: 'progressive taxation', meaningVi: 'thuế lũy tiến' },
      { word: 'social safety net', meaningVi: 'mạng lưới an sinh xã hội' },
    ],
  },
  {
    id: 'w-task2-family-time-2025',
    taskNumber: 2,
    title: 'Task 2 (Causes & Effects): Less Time With Family',
    category: 'Society & Lifestyle · Actual 2025',
    chartType: 'essay',
    minWords: 250,
    recommendedMinutes: 40,
    prompt:
      'In many countries, people are spending more and more time away from their families. Why is this happening? What are the effects on the people themselves and their families?',
    outlineHintsVi: [
      'Body 1 (Nguyên nhân): Chi phí sinh hoạt tăng cao buộc làm thêm giờ + giao thông ùn tắc + thói quen dùng thiết bị số.',
      'Body 2 (Hệ quả): Căng thẳng tâm lý/kiệt sức cho bản thân người lao động + xa cách tình cảm giữa cha mẹ và con cái.',
    ],
    modelEssayBand8:
      'Across both developing and industrialised nations, family members are sharing fewer hours together under the same roof. This shift stems primarily from escalating living costs and digital workplace demands, and it carries troubling consequences for both individuals and household cohesion.\n\nA major driver behind this trend is economic pressure. Rising housing, childcare, and healthcare expenses compel many adults to work overtime or take on second jobs simply to maintain basic living standards. Compounding this issue, smartphones and cloud messaging keep employees tethered to office emails long after commuting home, blurring the boundary between professional duty and domestic life.\n\nThe repercussions are felt on two levels. For individuals, relentless work schedules without meaningful family downtime fuel chronic stress, sleep deprivation, and emotional burnout. Within the family unit, children deprived of regular parental conversation often struggle with emotional regulation, while elderly relatives may experience heightened loneliness. Over time, missed shared meals weaken mutual trust and communication.\n\nIn summary, financial pressures and constant connectivity explain why people spend more hours apart from loved ones, resulting in personal exhaustion and eroded family bonds.',
    keyVocabulary: [
      { word: 'tethered to office emails', meaningVi: 'bị trói buộc vào email công việc' },
      { word: 'emotional burnout', meaningVi: 'kiệt quệ cảm xúc' },
    ],
  },
  {
    id: 'w-task2-environment-action-2026',
    taskNumber: 2,
    title: 'Task 2 (Discussion): Individual Action vs Global Solutions',
    category: 'Environment · Forecast 2026',
    chartType: 'essay',
    minWords: 250,
    recommendedMinutes: 40,
    prompt:
      'Some people think environmental problems are too big for individuals to solve, while others believe these problems cannot be solved unless individuals take action. Discuss both views and give your own opinion.',
    outlineHintsVi: [
      'Body 1 (Vai trò chính phủ & tập đoàn): Quy mô phát thải công nghiệp cần luật pháp và công nghệ cấp quốc gia.',
      'Body 2 (Vai trò cá nhân): Tiêu dùng xanh tạo áp lực thị trường + thay đổi văn hóa chính trị.',
    ],
    modelEssayBand8:
      'Climate change and biodiversity loss are planetary challenges, sparking debate over whether ordinary citizens can meaningfully influence environmental outcomes. While government legislation and corporate reform are indispensable, I contend that individual action remains an essential catalyst for systemic change.\n\nOn the one hand, critics note that household recycling or shorter showers appear negligible beside heavy industrial emissions. Coal-fired power plants, global shipping fleets, and agricultural supply chains generate the vast majority of greenhouse gases. Only sovereign governments possess the authority to enforce carbon taxes, subsidise clean energy grids, and protect endangered ecosystems through binding treaties.\n\nOn the other hand, collective consumer habits actively reshape corporate priorities. When millions of citizens reduce meat consumption, favour public transit, or boycott excessive plastic packaging, businesses are forced to redesign products to retain market share. Furthermore, environmentally engaged voters elect policymakers willing to pass ambitious climate targets in the first place.\n\nIn conclusion, tackling ecological crises requires a dual approach: strong regulatory frameworks from the top down reinforced by conscious everyday choices from the bottom up.',
    keyVocabulary: [
      { word: 'systemic change', meaningVi: 'thay đổi mang tính hệ thống' },
      { word: 'binding treaties', meaningVi: 'hiệp ước mang tính ràng buộc' },
    ],
  },
];
