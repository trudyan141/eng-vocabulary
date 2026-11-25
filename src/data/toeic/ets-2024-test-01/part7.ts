import type { ToeicPartDefinition, ToeicQuestionGroup } from '@/types/toeic';

const part7Groups: ToeicQuestionGroup[] = [
  // 147-148: Text message chat (Single passage)
  {
    id: 'ets24-t1-p7-g1',
    part: 7,
    title: 'Online Chat Discussion (Questions 147-148)',
    passageText: `Online Message Discussion\n\n[10:14 AM] Mark Larson:\nHi Rachel, did the courier deliver the client contracts from Apex Media yet?\n\n[10:16 AM] Rachel Kim:\nNot yet. The delivery driver called earlier to say that Interstate 5 has heavy delays due to road construction. He expects to arrive around 11:30 AM.\n\n[10:18 AM] Mark Larson:\nI see. In that case, I will go ahead and start the budget meeting without the physical copies. I have the digital PDF on my tablet.\n\n[10:19 AM] Rachel Kim:\nSounds good. As soon as the hard copies arrive, I will scan the signature page and email it to legal.`,
    questions: [
      {
        id: 'ets24-t1-q147',
        part: 7,
        questionNumber: 147,
        questionText: 'Why is the delivery delayed?',
        options: [
          { label: 'A', text: '(A) The courier got lost' },
          { label: 'B', text: '(B) Road work is causing traffic delays' },
          { label: 'C', text: '(C) The contracts were printed incorrectly' },
          { label: 'D', text: '(D) The client canceled the delivery' },
        ],
        correctAnswer: 'B',
        vietnameseTranslation: 'Tại sao việc giao hàng bị chậm trễ?\n(B) Việc thi công đường sá gây kẹt xe.',
        explanation: 'Rachel giải thích: "Interstate 5 has heavy delays due to road construction".',
        tags: ['reading', 'detail']
      },
      {
        id: 'ets24-t1-q148',
        part: 7,
        questionNumber: 148,
        questionText: 'What does Mark Larson plan to use during his budget meeting?',
        options: [
          { label: 'A', text: '(A) A digital document on his tablet' },
          { label: 'B', text: '(B) Printed handouts from legal' },
          { label: 'C', text: '(C) A presentation on a laptop' },
          { label: 'D', text: '(D) A paper notebook' },
        ],
        correctAnswer: 'A',
        vietnameseTranslation: 'Mark Larson dự định dùng gì trong cuộc họp ngân sách?\n(A) Một tài liệu kỹ thuật số trên máy tính bảng.',
        explanation: 'Mark nói: "I have the digital PDF on my tablet".',
        tags: ['reading', 'detail']
      }
    ]
  },
  // 149-150: Job advertisement (Single passage)
  {
    id: 'ets24-t1-p7-g2',
    part: 7,
    title: 'Job Posting: Senior Data Analyst (Questions 149-150)',
    passageText: `Apex FinTech Solutions — Career Opportunity\nPosition: Senior Data Analyst\nLocation: Chicago, IL (Hybrid: 2 days in office, 3 days remote)\n\nKey Responsibilities:\n• Design and execute statistical data models to identify trends in commercial lending.\n• Prepare monthly automated business intelligence dashboards for executive leadership.\n• Collaborate with software engineering teams to optimize database query performance.\n\nQualifications:\n• Bachelor\'s degree in Computer Science, Statistics, or related quantitative field.\n• Minimum of 4 years of proven experience with SQL and Python data libraries.\n• Excellent verbal and written communication skills.\n\nCompensation & Benefits:\n• Competitive salary commensurate with experience.\n• Comprehensive health, dental, and vision insurance.\n• 401(k) retirement plan with 5% employer matching.\n\nTo apply, please submit your resume and portfolio of data visualization projects to careers@apexfintech.com by November 15th.`,
    questions: [
      {
        id: 'ets24-t1-q149',
        part: 7,
        questionNumber: 149,
        questionText: 'What work arrangement does this position offer?',
        options: [
          { label: 'A', text: '(A) Fully on-site in Chicago' },
          { label: 'B', text: '(B) 100% remote worldwide' },
          { label: 'C', text: '(C) A hybrid schedule with two office days' },
          { label: 'D', text: '(D) Evening shift only' },
        ],
        correctAnswer: 'C',
        vietnameseTranslation: 'Vị trí này đưa ra hình thức làm việc nào?\n(C) Lịch làm việc kết hợp hybrid với 2 ngày tại văn phòng.',
        explanation: 'Thông báo ghi rõ: "Hybrid: 2 days in office, 3 days remote".',
        tags: ['reading', 'detail']
      },
      {
        id: 'ets24-t1-q150',
        part: 7,
        questionNumber: 150,
        questionText: 'What must applicants submit in addition to their resume?',
        options: [
          { label: 'A', text: '(A) Three letters of recommendation' },
          { label: 'B', text: '(B) A portfolio of data visualization projects' },
          { label: 'C', text: '(C) Certified university transcripts' },
          { label: 'D', text: '(D) A copy of their driver\'s license' },
        ],
        correctAnswer: 'B',
        vietnameseTranslation: 'Ứng viên phải nộp tài liệu gì kèm theo sơ yếu lý lịch?\n(B) Danh mục các dự án trực quan hóa dữ liệu.',
        explanation: 'Mục hướng dẫn nộp đơn: "submit your resume and portfolio of data visualization projects".',
        tags: ['reading', 'detail']
      }
    ]
  },
  // 151-152: Business Email (Single passage)
  {
    id: 'ets24-t1-p7-g3',
    part: 7,
    title: 'Email: Catering Confirmation (Questions 151-152)',
    passageText: `To: Greg Thompson <greg@thompsonlaw.com>\nFrom: Maria Santos <maria@bellacatering.com>\nDate: October 12\nSubject: Luncheon Order Confirmation - October 24th\n\nDear Mr. Thompson,\n\nThank you for choosing Bella Catering for your upcoming partners\' luncheon on October 24th. This email confirms the details of your order for twenty-four boxed gourmet meals.\n\nAs per your request, the order includes twelve roasted chicken breast boxes, eight grilled salmon boxes, and four gluten-free vegetarian boxes. Each boxed meal will come with our seasonal garden salad, artisan bread, and a bottled fruit infusion.\n\nOur delivery van will arrive at your 4th floor reception area between 11:30 AM and 11:45 AM. If you need to make any modifications to dietary counts or delivery timing, please notify us no later than 5:00 PM on October 21st.\n\nWarm regards,\nMaria Santos\nEvent Coordinator, Bella Catering`,
    questions: [
      {
        id: 'ets24-t1-q151',
        part: 7,
        questionNumber: 151,
        questionText: 'What is the total number of boxed meals ordered?',
        options: [
          { label: 'A', text: '(A) 12' },
          { label: 'B', text: '(B) 18' },
          { label: 'C', text: '(C) 24' },
          { label: 'D', text: '(D) 30' },
        ],
        correctAnswer: 'C',
        vietnameseTranslation: 'Tổng số suất ăn đóng hộp được đặt là bao nhiêu?\n(C) 24 suất.',
        explanation: 'Đoạn 1 nêu: "confirms the details of your order for twenty-four boxed gourmet meals".',
        tags: ['reading', 'detail']
      },
      {
        id: 'ets24-t1-q152',
        part: 7,
        questionNumber: 152,
        questionText: 'What is the deadline for requesting changes to the order?',
        options: [
          { label: 'A', text: '(A) October 12' },
          { label: 'B', text: '(B) October 21' },
          { label: 'C', text: '(C) October 24' },
          { label: 'D', text: '(D) October 28' },
        ],
        correctAnswer: 'B',
        vietnameseTranslation: 'Hạn chót để yêu cầu thay đổi đơn hàng là khi nào?\n(B) Ngày 21 tháng 10.',
        explanation: 'Email dặn: "notify us no later than 5:00 PM on October 21st".',
        tags: ['reading', 'detail']
      }
    ]
  },
  // 153-155: Product Review and Warranty (Single passage)
  {
    id: 'ets24-t1-p7-g4',
    part: 7,
    title: 'Customer Review & Warranty (Questions 153-155)',
    passageText: `TechReviewHub — Verified Customer Feedback\nProduct: SoundMax ANC-800 Wireless Headphones\nRating: ★★★★☆ (4/5 Stars)\nReviewer: David Chang, Boston, MA\n\nI purchased the SoundMax ANC-800 headphones three months ago for my daily subway commute and occasional transatlantic flights. Overall, the active noise-cancellation is remarkably effective at muting train rumble and airplane engine noise. The battery life easily surpasses thirty hours on a single charge, which matches the manufacturer\'s claims.\n\nMy only slight grievance is with the ear cushion padding. After approximately two hours of continuous listening, the headband feels slightly tight around the temples. Fortunately, SoundMax customer support informed me that magnetic replaceable memory foam cushions are available for purchase on their website.\n\nNote: If you register your product on the SoundMax mobile portal within thirty days of purchase, the standard one-year warranty is automatically extended to two years free of charge.`,
    questions: [
      {
        id: 'ets24-t1-q153',
        part: 7,
        questionNumber: 153,
        questionText: 'What feature of the headphones does the reviewer praise?',
        options: [
          { label: 'A', text: '(A) The low purchase price' },
          { label: 'B', text: '(B) The noise-cancellation and battery life' },
          { label: 'C', text: '(C) The bright color options' },
          { label: 'D', text: '(D) The built-in FM radio' },
        ],
        correctAnswer: 'B',
        vietnameseTranslation: 'Người đánh giá khen ngợi tính năng nào của tai nghe?\n(B) Tính năng chống ồn và thời lượng pin.',
        explanation: 'Bài viết khen: "active noise-cancellation is remarkably effective... battery life easily surpasses thirty hours".',
        tags: ['reading', 'detail']
      },
      {
        id: 'ets24-t1-q154',
        part: 7,
        questionNumber: 154,
        questionText: 'The word "grievance" in paragraph 2 is closest in meaning to:',
        options: [
          { label: 'A', text: '(A) complaint' },
          { label: 'B', text: '(B) tragedy' },
          { label: 'C', text: '(C) surprise' },
          { label: 'D', text: '(D) compliment' },
        ],
        correctAnswer: 'A',
        vietnameseTranslation: 'Từ "grievance" trong đoạn 2 gần nghĩa nhất với từ nào?\n(A) complaint (lời phàn nàn/không hài lòng).',
        explanation: '"grievance" ở đây nghĩa là điều chưa hài lòng/phàn nàn nhỏ ("slight grievance").',
        tags: ['reading', 'vocabulary']
      },
      {
        id: 'ets24-t1-q155',
        part: 7,
        questionNumber: 155,
        questionText: 'How can buyers receive an extended two-year warranty?',
        options: [
          { label: 'A', text: '(A) By writing an online product review' },
          { label: 'B', text: '(B) By registering on the portal within thirty days' },
          { label: 'C', text: '(C) By paying an additional $20 service fee' },
          { label: 'D', text: '(D) By mailing a physical warranty card' },
        ],
        correctAnswer: 'B',
        vietnameseTranslation: 'Làm thế nào để người mua được gia hạn bảo hành 2 năm?\n(B) Bằng cách đăng ký trên cổng thông tin trong vòng 30 ngày.',
        explanation: 'Cuối bài ghi: "register your product on the SoundMax mobile portal within thirty days of purchase".',
        tags: ['reading', 'detail']
      }
    ]
  },
  // 156-158: Company Policy Announcement (Single passage)
  {
    id: 'ets24-t1-p7-g5',
    part: 7,
    title: 'Policy Announcement: Business Travel Expenses (Questions 156-158)',
    passageText: `Vortex Global Logistics — Internal Policy Announcement\nSubject: Revisions to Corporate Travel Reimbursement Guidelines\nEffective Date: January 1\n\nTo all corporate travelers:\n\nPlease review the updated travel and entertainment expense policy that takes effect on January 1. Key adjustments include:\n\n1. Meal Allowances: The per diem meal allowance for domestic travel has been increased from $65 to $80 per day. For international travel, the per diem allowance will be calibrated according to current State Department foreign destination rates.\n\n2. Transportation: Employees traveling on company business must utilize standard economy class airfare for flights under six hours. Business class booking is permitted exclusively for non-stop international flights exceeding eight continuous hours.\n\n3. Receipt Submission: Digital itemized receipts must be uploaded to the Expensify portal within seven calendar days of returning from a business trip. Credit card billing summaries alone will no longer be accepted as valid documentation.\n\nQuestions regarding policy clarification may be directed to accounting@vortexlogistics.com.`,
    questions: [
      {
        id: 'ets24-t1-q156',
        part: 7,
        questionNumber: 156,
        questionText: 'What change has been made to the domestic meal allowance?',
        options: [
          { label: 'A', text: '(A) It was eliminated completely' },
          { label: 'B', text: '(B) It was raised to $80 per day' },
          { label: 'C', text: '(C) It now requires CEO approval' },
          { label: 'D', text: '(D) It includes alcoholic beverages' },
        ],
        correctAnswer: 'B',
        vietnameseTranslation: 'Thay đổi nào đã được thực hiện đối với phụ cấp ăn uống trong nước?\n(B) Được tăng lên 80 đô la mỗi ngày.',
        explanation: 'Mục 1 ghi: "increased from $65 to $80 per day".',
        tags: ['reading', 'detail']
      },
      {
        id: 'ets24-t1-q157',
        part: 7,
        questionNumber: 157,
        questionText: 'When is business class air travel allowed?',
        options: [
          { label: 'A', text: '(A) On all domestic cross-country flights' },
          { label: 'B', text: '(B) On international flights over eight continuous hours' },
          { label: 'C', text: '(C) When traveling with executive clients' },
          { label: 'D', text: '(D) For weekend emergency departures' },
        ],
        correctAnswer: 'B',
        vietnameseTranslation: 'Khi nào nhân viên được phép đặt vé máy bay hạng thương gia?\n(B) Trên các chuyến bay quốc tế kéo dài hơn 8 giờ liên tục.',
        explanation: 'Mục 2 ghi: "permitted exclusively for non-stop international flights exceeding eight continuous hours".',
        tags: ['reading', 'detail']
      },
      {
        id: 'ets24-t1-q158',
        part: 7,
        questionNumber: 158,
        questionText: 'What is required for expense reimbursement submissions?',
        options: [
          { label: 'A', text: '(A) Paper receipts mailed to headquarters' },
          { label: 'B', text: '(B) Digital itemized receipts uploaded within seven days' },
          { label: 'C', text: '(C) A signed letter from the hotel manager' },
          { label: 'D', text: '(D) A credit card billing summary' },
        ],
        correctAnswer: 'B',
        vietnameseTranslation: 'Yêu cầu gì khi nộp hồ sơ hoàn trả chi phí?\n(B) Hóa đơn chi tiết kỹ thuật số được tải lên trong vòng 7 ngày.',
        explanation: 'Mục 3 ghi: "Digital itemized receipts must be uploaded to the Expensify portal within seven calendar days".',
        tags: ['reading', 'detail']
      }
    ]
  },
  // 159-161: Building Notice (Single passage)
  {
    id: 'ets24-t1-p7-g5b',
    part: 7,
    title: 'Building Notice: Parking Lot Resurfacing (Questions 159-161)',
    passageText: `Apex Plaza Management — Facility Notice\nDate: October 8\nSubject: East Parking Structure Maintenance and Temporary Closures\n\nPlease be advised that annual maintenance and concrete resurfacing of the East Parking Garage will commence on Saturday, October 19th, and conclude on Wednesday, October 23rd.\n\nDuring this five-day period, all three levels of the East Parking Structure will be closed to vehicle access. Tenant employees who hold reserved permits for the East Structure may park in the West Outdoor Surface Lot without any additional surcharge. Simply display your regular parking hangtag on your rearview mirror.\n\nOvernight parking will be strictly prohibited during construction. Any vehicles remaining in the East Structure after 10:00 PM on Friday, October 18th, will be towed to the municipal impound lot at the owner\'s expense.\n\nWe apologize for this temporary disruption as we complete these critical infrastructure upgrades. Direct questions to facilities@apexplaza.com.`,
    questions: [
      {
        id: 'ets24-t1-q159',
        part: 7,
        questionNumber: 159,
        questionText: 'What is the purpose of the notice?',
        options: [
          { label: 'A', text: '(A) To announce a rate increase for parking permits' },
          { label: 'B', text: '(B) To notify tenants of a temporary parking garage closure' },
          { label: 'C', text: '(C) To recruit parking enforcement officers' },
          { label: 'D', text: '(D) To introduce new electric vehicle charging stations' },
        ],
        correctAnswer: 'B',
        vietnameseTranslation: 'Mục đích của thông báo là gì?\n(B) Thông báo cho khách thuê về việc đóng cửa tạm thời nhà để xe.',
        explanation: 'Thông báo: "East Parking Structure Maintenance and Temporary Closures".',
        tags: ['reading', 'detail']
      },
      {
        id: 'ets24-t1-q160',
        part: 7,
        questionNumber: 160,
        questionText: 'Where may permit holders park during the maintenance period?',
        options: [
          { label: 'A', text: '(A) On public city streets' },
          { label: 'B', text: '(B) In the West Outdoor Surface Lot' },
          { label: 'C', text: '(C) At an underground municipal garage' },
          { label: 'D', text: '(D) Behind the shopping mall' },
        ],
        correctAnswer: 'B',
        vietnameseTranslation: 'Người có thẻ đỗ xe có thể đỗ ở đâu trong thời gian bảo trì?\n(B) Tại bãi đỗ xe ngoài trời phía Tây (West Outdoor Surface Lot).',
        explanation: 'Đoạn 2 ghi: "may park in the West Outdoor Surface Lot without any additional surcharge".',
        tags: ['reading', 'detail']
      },
      {
        id: 'ets24-t1-q161',
        part: 7,
        questionNumber: 161,
        questionText: 'What will happen to cars left in the East Structure after 10:00 PM on October 18th?',
        options: [
          { label: 'A', text: '(A) They will receive a parking citation' },
          { label: 'B', text: '(B) They will be towed at the owner\'s expense' },
          { label: 'C', text: '(C) They will be locked inside until Wednesday' },
          { label: 'D', text: '(D) They will be relocated to the basement' },
        ],
        correctAnswer: 'B',
        vietnameseTranslation: 'Điều gì sẽ xảy ra với các xe còn lại sau 10 giờ tối ngày 18/10?\n(B) Chúng sẽ bị kéo đi và chủ xe phải chịu phí.',
        explanation: 'Đoạn 3 ghi: "will be towed to the municipal impound lot at the owner\'s expense".',
        tags: ['reading', 'detail']
      }
    ]
  },
  // 162-164: Technology Article (Single passage)
  {
    id: 'ets24-t1-p7-g5c',
    part: 7,
    title: 'Technology Article: Warehouse Robotics (Questions 162-164)',
    passageText: `Modern Supply Chain Review — Industry Insight\nAutomating the Last Mile: How Autonomous Robots are Transforming E-Commerce\nBy Jonathan Rivera\n\nAcross North American logistics hubs, major e-commerce distributors are investing heavily in automated mobile robots (AMRs) to counteract persistent warehouse labor shortages. Traditional fulfillment centers historically required pickers to walk up to twelve miles per eight-hour shift to retrieve merchandise from extensive shelving aisles.\n\nNow, intelligent robotic shelving systems carry entire modular shelving pods directly to stationary human packing stations. The results have been transformative: leading retailer GlobalPack recently reported that implementing AMRs slashed order fulfillment times from four hours down to just forty-five minutes, while reducing packing error rates by seventy-five percent.\n\nHowever, the transition requires substantial initial capital outlay. Industry analyst Brenda Lee estimates that a fleet of fifty AMRs and associated guidance software costs upwards of $1.5 million. Nonetheless, most enterprise logistics firms project a full return on investment within eighteen to twenty-four months through lowered operational overhead.`,
    questions: [
      {
        id: 'ets24-t1-q162',
        part: 7,
        questionNumber: 162,
        questionText: 'What main challenge led distributors to adopt autonomous robots?',
        options: [
          { label: 'A', text: '(A) Escalating fuel prices' },
          { label: 'B', text: '(B) Persistent warehouse labor shortages' },
          { label: 'C', text: '(C) Government environmental regulations' },
          { label: 'D', text: '(D) High property rental rates' },
        ],
        correctAnswer: 'B',
        vietnameseTranslation: 'Thách thức chính nào thúc đẩy các nhà phân phối sử dụng robot tự hành?\n(B) Sự thiếu hụt lao động nhà kho kéo dài.',
        explanation: 'Đoạn 1 nêu: "to counteract persistent warehouse labor shortages".',
        tags: ['reading', 'detail']
      },
      {
        id: 'ets24-t1-q163',
        part: 7,
        questionNumber: 163,
        questionText: 'According to the article, what benefit did GlobalPack experience?',
        options: [
          { label: 'A', text: '(A) Order fulfillment times dropped to forty-five minutes' },
          { label: 'B', text: '(B) Warehouse electricity consumption fell by fifty percent' },
          { label: 'C', text: '(C) Worker wages increased by twenty percent' },
          { label: 'D', text: '(D) Product prices were reduced' },
        ],
        correctAnswer: 'A',
        vietnameseTranslation: 'Theo bài báo, GlobalPack đã đạt được lợi ích gì?\n(A) Thời gian hoàn tất đơn hàng giảm xuống còn 45 phút.',
        explanation: 'Đoạn 2 nêu: "slashed order fulfillment times from four hours down to just forty-five minutes".',
        tags: ['reading', 'detail']
      },
      {
        id: 'ets24-t1-q164',
        part: 7,
        questionNumber: 164,
        questionText: 'What is the projected return on investment period for AMR implementation?',
        options: [
          { label: 'A', text: '(A) 6 to 12 months' },
          { label: 'B', text: '(B) 18 to 24 months' },
          { label: 'C', text: '(C) 3 to 5 years' },
          { label: 'D', text: '(D) Over 10 years' },
        ],
        correctAnswer: 'B',
        vietnameseTranslation: 'Thời gian hoàn vốn đầu tư dự kiến cho việc triển khai robot là bao lâu?\n(B) 18 đến 24 tháng.',
        explanation: 'Đoạn cuối nêu: "project a full return on investment within eighteen to twenty-four months".',
        tags: ['reading', 'detail']
      }
    ]
  },
  // 165-167: Business Letter (Single passage)
  {
    id: 'ets24-t1-p7-g5d',
    part: 7,
    title: 'Business Letter: Lease Renewal (Questions 165-167)',
    passageText: `Crestview Commercial Properties\n100 Waterfront Way, Suite 400, Seattle, WA\n\nNovember 1\n\nMr. Raymond Vance\nManaging Director, Vance Financial Consulting\n450 Harbor Boulevard, Suite 300\nSeattle, WA\n\nDear Mr. Vance,\n\nWe value our five-year partnership with Vance Financial Consulting as an anchor tenant of Harbor Tower. As your current commercial lease agreement is set to expire on March 31 of next year, we are writing to present our renewal terms.\n\nWe are pleased to offer a three-year lease extension with a modest annual adjustment of three percent, significantly below the prevailing downtown commercial market average. Additionally, as an incentive for early renewal prior to December 15th, Crestview will provide a $15,000 tenant improvement allowance toward interior painting and modern LED lighting upgrades in your third-floor office.\n\nPlease find the renewal proposal documentation enclosed. If you wish to discuss lease restructuring or space reconfiguration, I would welcome the opportunity to meet with you in person.\n\nSincerely,\nKaren Lindqvist\nSenior Commercial Leasing Manager, Crestview Properties`,
    questions: [
      {
        id: 'ets24-t1-q165',
        part: 7,
        questionNumber: 165,
        questionText: 'When does Vance Financial Consulting\'s current lease expire?',
        options: [
          { label: 'A', text: '(A) November 1' },
          { label: 'B', text: '(B) December 15' },
          { label: 'C', text: '(C) March 31' },
          { label: 'D', text: '(D) June 30' },
        ],
        correctAnswer: 'C',
        vietnameseTranslation: 'Hợp đồng thuê hiện tại của Vance Financial Consulting hết hạn khi nào?\n(C) Ngày 31 tháng 3 năm sau.',
        explanation: 'Bức thư ghi: "lease agreement is set to expire on March 31 of next year".',
        tags: ['reading', 'detail']
      },
      {
        id: 'ets24-t1-q166',
        part: 7,
        questionNumber: 166,
        questionText: 'What bonus is offered for renewing before December 15th?',
        options: [
          { label: 'A', text: '(A) Free parking spaces for all executives' },
          { label: 'B', text: '(B) A $15,000 tenant improvement allowance' },
          { label: 'C', text: '(C) Two months of rent-free occupancy' },
          { label: 'D', text: '(D) Free daily janitorial services' },
        ],
        correctAnswer: 'B',
        vietnameseTranslation: 'Khoản ưu đãi nào được đưa ra nếu gia hạn trước ngày 15/12?\n(B) Khoản trợ cấp cải tạo văn phòng trị giá 15.000 đô la.',
        explanation: 'Đoạn 2 ghi: "a $15,000 tenant improvement allowance toward interior painting and modern LED lighting upgrades".',
        tags: ['reading', 'detail']
      },
      {
        id: 'ets24-t1-q167',
        part: 7,
        questionNumber: 167,
        questionText: 'The word "prevailing" in paragraph 2 is closest in meaning to:',
        options: [
          { label: 'A', text: '(A) current' },
          { label: 'B', text: '(B) historic' },
          { label: 'C', text: '(C) declining' },
          { label: 'D', text: '(D) unpredictable' },
        ],
        correctAnswer: 'A',
        vietnameseTranslation: 'Từ "prevailing" trong đoạn 2 gần nghĩa nhất với từ nào?\n(A) current (hiện hành, đang thịnh hành).',
        explanation: '"prevailing market average" = mức trung bình thị trường hiện hành (current).',
        tags: ['reading', 'vocabulary']
      }
    ]
  },
  // 168-171: Internal Memo (Single passage)
  {
    id: 'ets24-t1-p7-g5e',
    part: 7,
    title: 'Internal Memo: Professional Development Workshops (Questions 168-171)',
    passageText: `MEMORANDUM\nTo: All Department Heads and Project Managers\nFrom: HR Talent Development Directorate\nDate: September 15\nSubject: Fourth-Quarter Professional Development Series\n\nWe are pleased to publish the schedule for our Q4 Professional Development Workshops. These interactive sessions are funded through our employee learning grant and are open to all full-time personnel.\n\nSchedule Overview:\n1. Advanced Data Visualization with PowerBI — October 12, 10:00 AM - 12:30 PM (Lab 302)\nInstructor: Marcus Chen, Senior BI Analyst\n\n2. Cross-Cultural Client Communication — October 26, 02:00 PM - 04:30 PM (Conference Room B)\nInstructor: Dr. Sophia Alvarez, International Business Consultant\n\n3. Agile Project Management Principles — November 9, 09:30 AM - 12:00 PM (Training Center A)\nInstructor: Derek Hoffman, Certified Scrum Master\n\n4. Executive Negotiation Strategies — November 23, 01:30 PM - 04:00 PM (Executive Boardroom)\nInstructor: Laura Thorne, Corporate Legal Counsel\n\nEnrollment Details:\nEach session is capped at eighteen participants to maintain interactive group dialogue. Registration opens on the company intranet on Monday, September 23 at 09:00 AM. In past quarters, seats filled within twenty-four hours, so early registration is strongly recommended.\n\nParticipants who complete three or more workshops during this series will receive a Certificate in Professional Leadership.`,
    questions: [
      {
        id: 'ets24-t1-q168',
        part: 7,
        questionNumber: 168,
        questionText: 'Who is eligible to participate in the workshops?',
        options: [
          { label: 'A', text: '(A) Executive directors only' },
          { label: 'B', text: '(B) All full-time personnel' },
          { label: 'C', text: '(C) IT staff exclusively' },
          { label: 'D', text: '(D) External interns' },
        ],
        correctAnswer: 'B',
        vietnameseTranslation: 'Ai đủ điều kiện tham gia các buổi hội thảo?\n(B) Toàn bộ nhân viên làm việc toàn thời gian (All full-time personnel).',
        explanation: 'Đoạn 1 nêu: "open to all full-time personnel".',
        tags: ['reading', 'detail']
      },
      {
        id: 'ets24-t1-q169',
        part: 7,
        questionNumber: 169,
        questionText: 'Which workshop takes place on November 9?',
        options: [
          { label: 'A', text: '(A) Advanced Data Visualization' },
          { label: 'B', text: '(B) Cross-Cultural Client Communication' },
          { label: 'C', text: '(C) Agile Project Management Principles' },
          { label: 'D', text: '(D) Executive Negotiation Strategies' },
        ],
        correctAnswer: 'C',
        vietnameseTranslation: 'Hội thảo nào diễn ra vào ngày 9 tháng 11?\n(C) Agile Project Management Principles.',
        explanation: 'Lịch trình: "3. Agile Project Management Principles — November 9".',
        tags: ['reading', 'detail']
      },
      {
        id: 'ets24-t1-q170',
        part: 7,
        questionNumber: 170,
        questionText: 'What is the maximum number of participants per workshop?',
        options: [
          { label: 'A', text: '(A) 12' },
          { label: 'B', text: '(B) 18' },
          { label: 'C', text: '(C) 24' },
          { label: 'D', text: '(D) 30' },
        ],
        correctAnswer: 'B',
        vietnameseTranslation: 'Số lượng người tham gia tối đa mỗi buổi là bao nhiêu?\n(B) 18 người.',
        explanation: 'Mục đăng ký nêu: "Each session is capped at eighteen participants".',
        tags: ['reading', 'detail']
      },
      {
        id: 'ets24-t1-q171',
        part: 7,
        questionNumber: 171,
        questionText: 'How can an employee earn a Certificate in Professional Leadership?',
        options: [
          { label: 'A', text: '(A) By passing a comprehensive written exam' },
          { label: 'B', text: '(B) By completing three or more workshops' },
          { label: 'C', text: '(C) By submitting a capstone project' },
          { label: 'D', text: '(D) By teaching one of the sessions' },
        ],
        correctAnswer: 'B',
        vietnameseTranslation: 'Làm thế nào để nhân viên nhận Chứng chỉ Lãnh đạo Chuyên nghiệp?\n(B) Bằng cách hoàn thành từ 3 buổi hội thảo trở lên.',
        explanation: 'Cuối thông báo: "complete three or more workshops during this series will receive a Certificate in Professional Leadership".',
        tags: ['reading', 'detail']
      }
    ]
  },
  // 172-175: Customer Survey / Feedback Report (Single passage)
  {
    id: 'ets24-t1-p7-g5f',
    part: 7,
    title: 'Customer Satisfaction Evaluation: Airline In-flight Service (Questions 172-175)',
    passageText: `AeroVista International — Passenger Experience Survey Summary\nQuarterly Review: Long-Haul International Fleet\n\nOverview:\nDuring the third quarter, AeroVista collected post-flight digital survey responses from 4,200 passengers traveling on transatlantic routes connecting London Heathrow (LHR) and Chicago O\'Hare (ORD).\n\nKey Survey Findings:\n1. Cabin Cleanliness & Comfort: 91% satisfaction rating. Passengers commended the newly installed ergonomic leather seats and improved lumbar support in Premium Economy.\n\n2. In-Flight Entertainment (IFE): 88% satisfaction rating. High praise was recorded for the expanded library of international cinema and high-speed satellite Wi-Fi.\n\n3. Dining & Beverage Quality: 74% satisfaction rating. While complimentary beverages and pre-ordered vegetarian options received positive remarks, several respondents noted that breakfast choices on early morning arrivals lacked variety.\n\n4. Flight Crew Courtesy: 95% satisfaction rating, representing the highest recorded rating across all operational categories this year.\n\nRecommendations for Q4:\n• Partner with regional artisan bakeries to revamp morning breakfast bakery baskets.\n• Implement digital meal pre-selection on the AeroVista mobile app up to 24 hours prior to departure.`,
    questions: [
      {
        id: 'ets24-t1-q172',
        part: 7,
        questionNumber: 172,
        questionText: 'What flight route was evaluated in this survey?',
        options: [
          { label: 'A', text: '(A) New York to Paris' },
          { label: 'B', text: '(B) London Heathrow to Chicago O\'Hare' },
          { label: 'C', text: '(C) Tokyo to San Francisco' },
          { label: 'D', text: '(D) Sydney to Los Angeles' },
        ],
        correctAnswer: 'B',
        vietnameseTranslation: 'Tuyến bay nào được đánh giá trong cuộc khảo sát này?\n(B) London Heathrow đến Chicago O\'Hare.',
        explanation: 'Đoạn đầu ghi: "connecting London Heathrow (LHR) and Chicago O\'Hare (ORD)".',
        tags: ['reading', 'detail']
      },
      {
        id: 'ets24-t1-q173',
        part: 7,
        questionNumber: 173,
        questionText: 'Which category received the highest passenger satisfaction rating?',
        options: [
          { label: 'A', text: '(A) Cabin Cleanliness & Comfort' },
          { label: 'B', text: '(B) In-Flight Entertainment' },
          { label: 'C', text: '(C) Dining & Beverage Quality' },
          { label: 'D', text: '(D) Flight Crew Courtesy' },
        ],
        correctAnswer: 'D',
        vietnameseTranslation: 'Hạng mục nào nhận được mức độ hài lòng cao nhất của hành khách?\n(D) Sự nhã nhặn của phi hành đoàn (Flight Crew Courtesy - 95%).',
        explanation: 'Mục 4 ghi: "Flight Crew Courtesy: 95% satisfaction rating, representing the highest recorded rating".',
        tags: ['reading', 'detail']
      },
      {
        id: 'ets24-t1-q174',
        part: 7,
        questionNumber: 174,
        questionText: 'What criticism did passengers express regarding in-flight dining?',
        options: [
          { label: 'A', text: '(A) Food was served cold' },
          { label: 'B', text: '(B) Breakfast choices lacked sufficient variety' },
          { label: 'C', text: '(C) Portions were too small' },
          { label: 'D', text: '(D) Drink refills were not offered' },
        ],
        correctAnswer: 'B',
        vietnameseTranslation: 'Hành khách đưa ra lời phê bình nào về dịch vụ ăn uống trên chuyến bay?\n(B) Các lựa chọn bữa sáng thiếu sự đa dạng.',
        explanation: 'Mục 3 ghi: "several respondents noted that breakfast choices on early morning arrivals lacked variety".',
        tags: ['reading', 'detail']
      },
      {
        id: 'ets24-t1-q175',
        part: 7,
        questionNumber: 175,
        questionText: 'What is planned for the AeroVista mobile app in Q4?',
        options: [
          { label: 'A', text: '(A) Baggage tracking updates' },
          { label: 'B', text: '(B) Digital meal pre-selection up to 24 hours in advance' },
          { label: 'C', text: '(C) Automatic hotel reservations' },
          { label: 'D', text: '(D) Live in-flight chat with the flight deck' },
        ],
        correctAnswer: 'B',
        vietnameseTranslation: 'Điều gì được lên kế hoạch cho ứng dụng di động AeroVista trong quý 4?\n(B) Đặt trước bữa ăn kỹ thuật số lên đến 24 giờ trước khi khởi hành.',
        explanation: 'Khuyến nghị: "Implement digital meal pre-selection on the AeroVista mobile app up to 24 hours prior to departure".',
        tags: ['reading', 'detail']
      }
    ]
  },
  // 176-180: Double Passage (Questions 176-180)
  {
    id: 'ets24-t1-p7-g6',
    part: 7,
    title: 'Double Passage: Conference Schedule & Attendee Email (Questions 176-180)',
    passageText: `Document 1: Conference Program Schedule\n\nPacific Green Building Summit — Hyatt Regency, Seattle\nDate: Thursday, November 14\n\nRoom A (Grand Ballroom):\n• 09:00 - 10:30: Keynote: Urban Decarbonization by 2035 — Dr. Elena Vance\n• 11:00 - 12:30: Mass Timber High-Rise Architecture — Thomas Cole, Architect\n• 14:00 - 15:30: Solar Façade Engineering in High-Density Cities — Kenji Sato\n\nRoom B (Cedar Hall):\n• 09:00 - 10:30: Stormwater Management in Commercial Complexes — Sarah Jenkins\n• 11:00 - 12:30: Smart HVAC IoT Optimization for Energy Efficiency — Rachel Patel\n• 14:00 - 15:30: Sustainable Sourcing for Interior Building Materials — David Kim\n\nNote: All registered attendees are invited to the networking cocktail reception at 16:00 in the Garden Terrace.\n\n---\n\nDocument 2: Attendee Email\n\nTo: Conference Organizing Committee <info@greenbuildingsummit.org>\nFrom: Liam Gallagher <liam@gallagherengineers.com>\nDate: November 15\nSubject: Feedback on Summit Sessions\n\nDear Organizers,\n\nI attended the Pacific Green Building Summit yesterday and wanted to express my sincere appreciation for the well-curated agenda. In particular, the morning session by Rachel Patel on HVAC IoT optimization offered immediate, actionable insights that our mechanical engineering firm plans to implement on upcoming municipal hospital projects.\n\nUnfortunately, due to a delayed client conference call at 2:00 PM, I missed Kenji Sato\'s afternoon presentation in the Grand Ballroom. Could you please let me know if audio recordings or slide presentation decks will be made available to registered attendees on the summit portal?\n\nThank you for organizing such a valuable industry event.\n\nBest regards,\nLiam Gallagher\nSenior Mechanical Engineer, Gallagher Engineering Associates`,
    questions: [
      {
        id: 'ets24-t1-q176',
        part: 7,
        questionNumber: 176,
        questionText: 'Where did the Pacific Green Building Summit take place?',
        options: [
          { label: 'A', text: '(A) Vancouver' },
          { label: 'B', text: '(B) Seattle' },
          { label: 'C', text: '(C) Portland' },
          { label: 'D', text: '(D) San Francisco' },
        ],
        correctAnswer: 'B',
        vietnameseTranslation: 'Hội nghị Pacific Green Building Summit diễn ra ở đâu?\n(B) Seattle.',
        explanation: 'Tiêu đề tài liệu 1 ghi: "Hyatt Regency, Seattle".',
        tags: ['reading', 'detail']
      },
      {
        id: 'ets24-t1-q177',
        part: 7,
        questionNumber: 177,
        questionText: 'Which session did Liam Gallagher attend in the morning?',
        options: [
          { label: 'A', text: '(A) Urban Decarbonization' },
          { label: 'B', text: '(B) Smart HVAC IoT Optimization' },
          { label: 'C', text: '(C) Stormwater Management' },
          { label: 'D', text: '(D) Mass Timber High-Rise' },
        ],
        correctAnswer: 'B',
        vietnameseTranslation: 'Phiên thảo luận nào Liam Gallagher đã tham dự vào buổi sáng?\n(B) Smart HVAC IoT Optimization.',
        explanation: 'Email tài liệu 2 ghi: "the morning session by Rachel Patel on HVAC IoT optimization".',
        tags: ['reading', 'cross-reference']
      },
      {
        id: 'ets24-t1-q178',
        part: 7,
        questionNumber: 178,
        questionText: 'In which room was Rachel Patel\'s presentation held?',
        options: [
          { label: 'A', text: '(A) Grand Ballroom' },
          { label: 'B', text: '(B) Cedar Hall' },
          { label: 'C', text: '(C) Garden Terrace' },
          { label: 'D', text: '(D) Executive Suite 3' },
        ],
        correctAnswer: 'B',
        vietnameseTranslation: 'Bài thuyết trình của Rachel Patel được tổ chức ở phòng nào?\n(B) Cedar Hall.',
        explanation: 'Đối chiếu lịch trình ở tài liệu 1: Rachel Patel diễn thuyết lúc 11:00 tại Cedar Hall (Room B).',
        tags: ['reading', 'cross-reference']
      },
      {
        id: 'ets24-t1-q179',
        part: 7,
        questionNumber: 179,
        questionText: 'Why did Liam Gallagher miss the 14:00 session by Kenji Sato?',
        options: [
          { label: 'A', text: '(A) His flight was delayed' },
          { label: 'B', text: '(B) He had an urgent client conference call' },
          { label: 'C', text: '(C) The presentation room was full' },
          { label: 'D', text: '(D) He had to leave for the airport' },
        ],
        correctAnswer: 'B',
        vietnameseTranslation: 'Tại sao Liam Gallagher bỏ lỡ phiên 14:00 của Kenji Sato?\n(B) Anh ấy có một cuộc gọi hội nghị khẩn với khách hàng.',
        explanation: 'Tài liệu 2 nêu lý do: "due to a delayed client conference call at 2:00 PM".',
        tags: ['reading', 'detail']
      },
      {
        id: 'ets24-t1-q180',
        part: 7,
        questionNumber: 180,
        questionText: 'What request does Liam Gallagher make in his email?',
        options: [
          { label: 'A', text: '(A) A refund of his registration fee' },
          { label: 'B', text: '(B) Access to presentation recordings or slide decks' },
          { label: 'C', text: '(C) An invitation to next year\'s summit' },
          { label: 'D', text: '(D) A certificate of attendance' },
        ],
        correctAnswer: 'B',
        vietnameseTranslation: 'Liam Gallagher đưa ra yêu cầu gì trong email của mình?\n(B) Được xem bản ghi âm hoặc tài liệu slide bài giảng.',
        explanation: 'Email hỏi: "Could you please let me know if audio recordings or slide presentation decks will be made available".',
        tags: ['reading', 'detail']
      }
    ]
  },
  // 181-185: Double Passage (Questions 181-185)
  {
    id: 'ets24-t1-p7-g7',
    part: 7,
    title: 'Double Passage: Office Equipment Catalog & Order Form (Questions 181-185)',
    passageText: `Document 1: Commercial Equipment Catalog\n\nApex Office Furnishings — Ergonomic Series\n\nModel A101 — ErgoPlus Desk Chair\n• Mesh backrest with adjustable lumbar support.\n• 4D armrests, pneumatic height adjustment.\n• Regular Price: $280 | Bulk Order (10+ units): $240 each\n\nModel B204 — ProLift Motorized Standing Desk (60x30 inch)\n• Dual electric motors, programmable memory height settings.\n• Anti-collision safety sensor, cable management tray.\n• Regular Price: $550 | Bulk Order (10+ units): $480 each\n\nModel C305 — Dual Monitor Spring Arm Mount\n• Heavy-duty aluminum alloy, supports up to 32-inch monitors.\n• Integrated USB 3.0 passthrough ports.\n• Regular Price: $120 | Bulk Order (10+ units): $100 each\n\nSpecial Promotion: Orders exceeding $5,000 qualify for free white-glove on-site assembly.\n\n---\n\nDocument 2: Purchase Order Form\n\nOrder # PO-9942\nClient: Beacon Media Group, 450 Lexington Ave, New York, NY\nDate: October 18\nContact: Amanda Brooks (abrooks@beaconmedia.com)\n\nItems Ordered:\n1. Model A101 (ErgoPlus Desk Chair) — Quantity: 15 units\n2. Model B204 (ProLift Motorized Standing Desk) — Quantity: 15 units\n3. Model C305 (Dual Monitor Spring Arm Mount) — Quantity: 15 units\n\nDelivery Instructions:\nDeliver to 8th floor loading dock on Tuesday, November 5th between 08:00 AM and 11:00 AM. Building security access has been pre-cleared for Apex delivery personnel.`,
    questions: [
      {
        id: 'ets24-t1-q181',
        part: 7,
        questionNumber: 181,
        questionText: 'What price per unit will Beacon Media pay for Model A101 chairs?',
        options: [
          { label: 'A', text: '(A) $280' },
          { label: 'B', text: '(B) $240' },
          { label: 'C', text: '(C) $200' },
          { label: 'D', text: '(D) $180' },
        ],
        correctAnswer: 'B',
        vietnameseTranslation: 'Beacon Media sẽ trả đơn giá bao nhiêu cho ghế Model A101?\n(B) $240.',
        explanation: 'Beacon Media đặt 15 chiếc (>10 chiếc), nên áp dụng giá mua sỉ bulk order: $240/chiếc.',
        tags: ['reading', 'cross-reference']
      },
      {
        id: 'ets24-t1-q182',
        part: 7,
        questionNumber: 182,
        questionText: 'What feature is included with Model B204 standing desks?',
        options: [
          { label: 'A', text: '(A) Manual crank handle' },
          { label: 'B', text: '(B) Built-in wireless smartphone charging pad' },
          { label: 'C', text: '(C) Anti-collision safety sensor and memory height settings' },
          { label: 'D', text: '(D) Solid oak desktop' },
        ],
        correctAnswer: 'C',
        vietnameseTranslation: 'Tính năng nào có ở bàn đứng Model B204?\n(C) Cảm biến chống va chạm và bộ nhớ cài đặt độ cao.',
        explanation: 'Tài liệu 1 nêu: "programmable memory height settings, Anti-collision safety sensor".',
        tags: ['reading', 'detail']
      },
      {
        id: 'ets24-t1-q183',
        part: 7,
        questionNumber: 183,
        questionText: 'What special service will Beacon Media automatically qualify for?',
        options: [
          { label: 'A', text: '(A) Free on-site assembly' },
          { label: 'B', text: '(B) A complimentary executive leather chair' },
          { label: 'C', text: '(C) Extended five-year warranty' },
          { label: 'D', text: '(D) Free future office moves' },
        ],
        correctAnswer: 'A',
        vietnameseTranslation: 'Beacon Media sẽ tự động đủ điều kiện hưởng dịch vụ đặc biệt nào?\n(A) Miễn phí lắp ráp tận nơi (Free on-site assembly).',
        explanation: 'Tổng đơn hàng: 15x240 + 15x480 + 15x100 = 3600 + 7200 + 1500 = $12,300 (vượt mức $5,000), nên được "free white-glove on-site assembly".',
        tags: ['reading', 'cross-reference']
      },
      {
        id: 'ets24-t1-q184',
        part: 7,
        questionNumber: 184,
        questionText: 'When is the delivery scheduled to arrive?',
        options: [
          { label: 'A', text: '(A) October 18' },
          { label: 'B', text: '(B) October 24' },
          { label: 'C', text: '(C) November 5th between 08:00 AM and 11:00 AM' },
          { label: 'D', text: '(D) November 15th' },
        ],
        correctAnswer: 'C',
        vietnameseTranslation: 'Chuyến giao hàng dự kiến tới khi nào?\n(C) Ngày 5 tháng 11 từ 8:00 đến 11:00 sáng.',
        explanation: 'Tài liệu 2 ghi: "Tuesday, November 5th between 08:00 AM and 11:00 AM".',
        tags: ['reading', 'detail']
      },
      {
        id: 'ets24-t1-q185',
        part: 7,
        questionNumber: 185,
        questionText: 'Who placed the purchase order for Beacon Media?',
        options: [
          { label: 'A', text: '(A) Amanda Brooks' },
          { label: 'B', text: '(B) Greg Thompson' },
          { label: 'C', text: '(C) Liam Gallagher' },
          { label: 'D', text: '(D) Maria Santos' },
        ],
        correctAnswer: 'A',
        vietnameseTranslation: 'Ai đã đặt đơn hàng cho Beacon Media?\n(A) Amanda Brooks.',
        explanation: 'Người liên hệ trong phiếu đặt hàng là "Contact: Amanda Brooks".',
        tags: ['reading', 'detail']
      }
    ]
  },
  // 186-190: Triple Passage (Questions 186-190)
  {
    id: 'ets24-t1-p7-g8',
    part: 7,
    title: 'Triple Passage: Tech Support Portal, Ticket, & Feedback (Questions 186-190)',
    passageText: `Document 1: IT Support Service Level Agreement (SLA)\n\nNexar Systems Internal IT Helpdesk Protocols:\n• Priority 1 (Critical): Total system outage affecting entire department. Target resolution: Under 2 hours.\n• Priority 2 (High): Individual hardware or software malfunction preventing core work. Target resolution: Under 6 hours.\n• Priority 3 (Standard): Routine software installation, password reset, or equipment upgrade. Target resolution: Within 24 business hours.\n• Priority 4 (Low): General inquiry or ergonomic accessory requests. Target resolution: Within 48 business hours.\n\n---\n\nDocument 2: Helpdesk Ticket Submission\n\nTicket ID: #TK-8814\nSubmitted By: Caroline Miller (Marketing Specialist)\nDate: Tuesday, September 10, 09:15 AM\nAssigned Category: Priority 2 (High)\nTechnician: Jason Reed\n\nIssue Description:\nMy laptop screen has started flickering violently and displaying vertical color bars whenever I launch high-resolution graphic editing software. I am scheduled to deliver a client brand presentation tomorrow at 10:00 AM, so I am currently unable to finalize the promotional video render.\n\nTechnician Resolution Note (September 10, 01:30 PM):\nInspected hardware. The graphics processing unit (GPU) cooling fan had failed, causing thermal throttling. Replaced cooling module and verified video rendering benchmarks under full load. Returned workstation to user at 02:00 PM.\n\n---\n\nDocument 3: Customer Satisfaction Survey\n\nSurvey for Ticket: #TK-8814\nUser: Caroline Miller\nRating: 5/5 Stars\nComments:\nJason Reed resolved the hardware failure in under five hours, well within the target window. He was courteous, kept me updated during the diagnostic testing, and ensured I could complete my video project before the presentation deadline. Excellent support service!`,
    questions: [
      {
        id: 'ets24-t1-q186',
        part: 7,
        questionNumber: 186,
        questionText: 'According to Document 1, what is the target resolution time for Priority 2 tickets?',
        options: [
          { label: 'A', text: '(A) Under 2 hours' },
          { label: 'B', text: '(B) Under 6 hours' },
          { label: 'C', text: '(C) Within 24 business hours' },
          { label: 'D', text: '(D) Within 48 business hours' },
        ],
        correctAnswer: 'B',
        vietnameseTranslation: 'Theo tài liệu 1, thời gian xử lý mục tiêu cho sự cố Mức ưu tiên 2 là gì?\n(B) Dưới 6 giờ.',
        explanation: 'Tài liệu 1 nêu: "Priority 2 (High)... Target resolution: Under 6 hours".',
        tags: ['reading', 'detail']
      },
      {
        id: 'ets24-t1-q187',
        part: 7,
        questionNumber: 187,
        questionText: 'What problem did Caroline Miller report in her ticket?',
        options: [
          { label: 'A', text: '(A) She forgot her login credentials' },
          { label: 'B', text: '(B) Her laptop screen flickered during graphic editing' },
          { label: 'C', text: '(C) Her internet connection was disconnected' },
          { label: 'D', text: '(D) Her printer was out of toner' },
        ],
        correctAnswer: 'B',
        vietnameseTranslation: 'Caroline Miller đã báo cáo sự cố gì trong phiếu yêu cầu?\n(B) Màn hình laptop bị giật nhấp nháy khi mở phần mềm chỉnh sửa đồ họa.',
        explanation: 'Mô tả trong ticket: "My laptop screen has started flickering violently... whenever I launch high-resolution graphic editing software".',
        tags: ['reading', 'detail']
      },
      {
        id: 'ets24-t1-q188',
        part: 7,
        questionNumber: 188,
        questionText: 'What was the underlying hardware cause diagnosed by technician Jason Reed?',
        options: [
          { label: 'A', text: '(A) A defective power adapter' },
          { label: 'B', text: '(B) A cracked LCD screen' },
          { label: 'C', text: '(C) A failed GPU cooling fan' },
          { label: 'D', text: '(D) An outdated operating system' },
        ],
        correctAnswer: 'C',
        vietnameseTranslation: 'Nguyên nhân phần cứng cơ bản mà kỹ thuật viên Jason Reed đã chẩn đoán là gì?\n(C) Quạt tản nhiệt của bộ xử lý đồ họa (GPU) bị hỏng.',
        explanation: 'Tài liệu 2 ghi: "The graphics processing unit (GPU) cooling fan had failed".',
        tags: ['reading', 'detail']
      },
      {
        id: 'ets24-t1-q189',
        part: 7,
        questionNumber: 189,
        questionText: 'At approximately what time was the repaired computer returned to Caroline Miller?',
        options: [
          { label: 'A', text: '(A) 09:15 AM' },
          { label: 'B', text: '(B) 10:00 AM' },
          { label: 'C', text: '(C) 01:30 PM' },
          { label: 'D', text: '(D) 02:00 PM' },
        ],
        correctAnswer: 'D',
        vietnameseTranslation: 'Máy tính sửa xong đã được trả lại cho Caroline Miller vào khoảng mấy giờ?\n(D) 2:00 chiều (02:00 PM).',
        explanation: 'Tài liệu 2 ghi: "Returned workstation to user at 02:00 PM".',
        tags: ['reading', 'detail']
      },
      {
        id: 'ets24-t1-q190',
        part: 7,
        questionNumber: 190,
        questionText: 'What rating did Caroline Miller give in her satisfaction survey?',
        options: [
          { label: 'A', text: '(A) 1/5' },
          { label: 'B', text: '(B) 3/5' },
          { label: 'C', text: '(C) 4/5' },
          { label: 'D', text: '(D) 5/5' },
        ],
        correctAnswer: 'D',
        vietnameseTranslation: 'Caroline Miller đã cho điểm đánh giá mấy sao trong khảo sát hài lòng?\n(D) 5/5 sao.',
        explanation: 'Tài liệu 3 ghi: "Rating: 5/5 Stars".',
        tags: ['reading', 'detail']
      }
    ]
  },
  // 191-195: Triple Passage (Questions 191-195)
  {
    id: 'ets24-t1-p7-g9',
    part: 7,
    title: 'Triple Passage: Restaurant Chain Expansion (Questions 191-195)',
    passageText: `Document 1: Commercial Lease Press Release\n\nVerona Bistro Group Expands to Austin, Texas\nAUSTIN — Renowned Italian dining chain Verona Bistro announced today that it has signed a ten-year commercial lease for the ground floor retail space at the newly constructed Austin Commerce Tower on 6th Street. The 4,500-square-foot flagship location will feature an open-concept exhibition kitchen, a wood-fired pizza hearth, and an expansive 60-seat outdoor patio.\n\nVerona Bistro has appointed award-winning culinary director Chef Antonio Rossi to curate the Austin menu, blending classic northern Italian cuisine with locally sourced Texas farm ingredients. Grand opening celebrations are scheduled for early March.\n\n---\n\nDocument 2: Construction Permit Schedule\n\nCity of Austin — Commercial Development Board\nProject: Austin Commerce Tower Tenant Build-out (Suite 100 — Verona Bistro)\nGeneral Contractor: Hill Country Commercial Builders\n\nPhase Schedule:\n• Demolition and plumbing rough-in: Complete by November 30\n• Commercial kitchen hood & ventilation installation: Complete by January 15\n• Interior millwork, tiling, and lighting fixtures: Complete by February 15\n• Final health and fire safety inspection: Scheduled for February 26\n\n---\n\nDocument 3: Supplier Inquiry Email\n\nTo: Chef Antonio Rossi <arossi@veronabistro.com>\nFrom: Clara Vance <clara@lone-star-organics.com>\nDate: January 20\nSubject: Farm-to-Table Produce Partnership\n\nDear Chef Rossi,\n\nWe read with great excitement about Verona Bistro\'s upcoming flagship opening on 6th Street this March. Lone Star Organics is a certified sustainable farm located just thirty miles outside Austin.\n\nWe specialize in heirloom tomatoes, organic Tuscan kale, rosemary, and cold-pressed extra virgin olive oil. Our delivery vehicles service downtown Austin restaurants six mornings a week, ensuring produce arrives within four hours of harvest.\n\nI would be delighted to bring a tasting sample basket to your temporary development office at Austin Commerce Tower next week. Please let me know if Tuesday afternoon suits your schedule.\n\nWarm regards,\nClara Vance\nDirector of Business Development, Lone Star Organics`,
    questions: [
      {
        id: 'ets24-t1-q191',
        part: 7,
        questionNumber: 191,
        questionText: 'Where will the new Verona Bistro flagship location be located?',
        options: [
          { label: 'A', text: '(A) Dallas, Texas' },
          { label: 'B', text: '(B) Austin, Texas' },
          { label: 'C', text: '(C) Houston, Texas' },
          { label: 'D', text: '(D) San Antonio, Texas' },
        ],
        correctAnswer: 'B',
        vietnameseTranslation: 'Nhà hàng Verona Bistro mới sẽ tọa lạc ở đâu?\n(B) Austin, Texas.',
        explanation: 'Tài liệu 1 nêu: "Verona Bistro Group Expands to Austin, Texas".',
        tags: ['reading', 'detail']
      },
      {
        id: 'ets24-t1-q192',
        part: 7,
        questionNumber: 192,
        questionText: 'Who was appointed culinary director for the Austin restaurant?',
        options: [
          { label: 'A', text: '(A) Chef Antonio Rossi' },
          { label: 'B', text: '(B) Clara Vance' },
          { label: 'C', text: '(C) David Kim' },
          { label: 'D', text: '(D) Kenji Sato' },
        ],
        correctAnswer: 'A',
        vietnameseTranslation: 'Ai được bổ nhiệm làm giám đốc ẩm thực cho nhà hàng ở Austin?\n(A) Bếp trưởng Antonio Rossi.',
        explanation: 'Tài liệu 1 ghi: "Chef Antonio Rossi to curate the Austin menu".',
        tags: ['reading', 'detail']
      },
      {
        id: 'ets24-t1-q193',
        part: 7,
        questionNumber: 193,
        questionText: 'When is the final health and fire safety inspection scheduled?',
        options: [
          { label: 'A', text: '(A) November 30' },
          { label: 'B', text: '(B) January 15' },
          { label: 'C', text: '(C) February 15' },
          { label: 'D', text: '(D) February 26' },
        ],
        correctAnswer: 'D',
        vietnameseTranslation: 'Cuộc thanh tra an toàn phòng cháy và y tế cuối cùng dự kiến diễn ra khi nào?\n(D) Ngày 26 tháng 2.',
        explanation: 'Tài liệu 2 ghi: "Final health and fire safety inspection: Scheduled for February 26".',
        tags: ['reading', 'detail']
      },
      {
        id: 'ets24-t1-q194',
        part: 7,
        questionNumber: 194,
        questionText: 'What type of business does Clara Vance represent?',
        options: [
          { label: 'A', text: '(A) An architectural design agency' },
          { label: 'B', text: '(B) An organic farm and produce supplier' },
          { label: 'C', text: '(C) A commercial kitchen appliance manufacturer' },
          { label: 'D', text: '(D) An advertising agency' },
        ],
        correctAnswer: 'B',
        vietnameseTranslation: 'Clara Vance đại diện cho loại hình doanh nghiệp nào?\n(B) Trang trại hữu cơ và nhà cung cấp nông sản.',
        explanation: 'Tài liệu 3 ghi: "Lone Star Organics is a certified sustainable farm".',
        tags: ['reading', 'detail']
      },
      {
        id: 'ets24-t1-q195',
        part: 7,
        questionNumber: 195,
        questionText: 'What does Clara Vance offer to bring to Chef Rossi next week?',
        options: [
          { label: 'A', text: '(A) A formal catering contract' },
          { label: 'B', text: '(B) A tasting sample basket of organic produce' },
          { label: 'C', text: '(C) Architectural blueprints' },
          { label: 'D', text: '(D) An employment application' },
        ],
        correctAnswer: 'B',
        vietnameseTranslation: 'Clara Vance đề xuất mang gì đến cho Bếp trưởng Rossi vào tuần tới?\n(B) Một giỏ mẫu nông sản hữu cơ để nếm thử.',
        explanation: 'Tài liệu 3 ghi: "bring a tasting sample basket to your temporary development office".',
        tags: ['reading', 'detail']
      }
    ]
  },
  // 196-200: Triple Passage (Questions 196-200)
  {
    id: 'ets24-t1-p7-g10',
    part: 7,
    title: 'Triple Passage: Corporate Hotel RFP, Proposal, & Award Letter (Questions 196-200)',
    passageText: `Document 1: Request for Proposals (RFP)\n\nGlobal Health Pharma — Annual Executive Retreat RFP\nEvent Dates: September 18 - 21\nRequirements:\n• Accommodation: 45 executive single-occupancy rooms.\n• Meeting Facilities: 1 main plenary hall equipped with dual projection screens; 3 breakout discussion rooms.\n• Dining: Breakfast buffet daily, 1 welcome dinner, 1 formal gala banquet.\n• Recreational amenities: Fitness center, on-site spa, and scenic walking trails preferred.\n• Submission Deadline: May 15\n\n---\n\nDocument 2: Hotel Proposal Summary\n\nHighland Mountain Resort & Conference Center — Banff, Canada\nProposal Submitted by: Valerie Moreau (Director of Sales)\nDate: May 12\n\nPackage Details:\n• 45 Mountain View Deluxe King rooms at special corporate rate of $220/night.\n• Grand Alpine Ballroom (seats up to 100) included at zero additional room rental charge.\n• 3 Cedar Breakout suites equipped with 4K video conference monitors.\n• Full American breakfast buffet included in room rate.\n• Welcome barbecue dinner on the mountain terrace ($45/person); Gala awards dinner in Glacier Dining Room ($75/person).\n• Complimentary access to heated outdoor mineral pools, athletic club, and 10 km private forest hiking trails.\n\n---\n\nDocument 3: Contract Award Letter\n\nGlobal Health Pharma — Headquarters\nJune 2\nTo: Valerie Moreau, Highland Mountain Resort\n\nDear Ms. Moreau,\n\nOn behalf of Global Health Pharma, I am pleased to inform you that Highland Mountain Resort has been selected as the venue for our upcoming Executive Retreat from September 18 to 21.\n\nOur evaluation committee was thoroughly impressed by your comprehensive proposal, particularly the inclusion of the Grand Alpine Ballroom without rental surcharge and the complimentary access to your nature trails and mineral pools.\n\nEnclosed is our signed master services agreement along with our corporate credit deposit of twenty-five percent. Our event coordinator, Marcus Chen, will be in touch next week to review banquet menu selections.\n\nSincerely,\nEleanor Vance\nVice President of Human Resources & Corporate Operations`,
    questions: [
      {
        id: 'ets24-t1-q196',
        part: 7,
        questionNumber: 196,
        questionText: 'How many guest rooms did Global Health Pharma request for their retreat?',
        options: [
          { label: 'A', text: '(A) 30' },
          { label: 'B', text: '(B) 45' },
          { label: 'C', text: '(C) 60' },
          { label: 'D', text: '(D) 100' },
        ],
        correctAnswer: 'B',
        vietnameseTranslation: 'Global Health Pharma đã yêu cầu bao nhiêu phòng cho chuyến nghỉ dưỡng?\n(B) 45 phòng.',
        explanation: 'Tài liệu 1 ghi: "Accommodation: 45 executive single-occupancy rooms".',
        tags: ['reading', 'detail']
      },
      {
        id: 'ets24-t1-q197',
        part: 7,
        questionNumber: 197,
        questionText: 'Where is Highland Mountain Resort located?',
        options: [
          { label: 'A', text: '(A) Seattle, USA' },
          { label: 'B', text: '(B) Banff, Canada' },
          { label: 'C', text: '(C) Geneva, Switzerland' },
          { label: 'D', text: '(D) Aspen, USA' },
        ],
        correctAnswer: 'B',
        vietnameseTranslation: 'Highland Mountain Resort tọa lạc ở đâu?\n(B) Banff, Canada.',
        explanation: 'Tài liệu 2 ghi: "Highland Mountain Resort & Conference Center — Banff, Canada".',
        tags: ['reading', 'detail']
      },
      {
        id: 'ets24-t1-q198',
        part: 7,
        questionNumber: 198,
        questionText: 'What cost advantage did Highland Mountain Resort offer in their proposal?',
        options: [
          { label: 'A', text: '(A) Free airport helicopter transfers' },
          { label: 'B', text: '(B) The main ballroom was provided with zero rental charge' },
          { label: 'C', text: '(C) Free dinners for all attendees' },
          { label: 'D', text: '(D) A 50% discount on alcohol' },
        ],
        correctAnswer: 'B',
        vietnameseTranslation: 'Khu nghỉ dưỡng Highland Mountain Resort đã đưa ra lợi thế chi phí nào trong bản đề xuất?\n(B) Phòng đại tiệc chính được cung cấp miễn phí tiền thuê hội trường.',
        explanation: 'Tài liệu 2 ghi: "Grand Alpine Ballroom included at zero additional room rental charge". Tài liệu 3 cũng khen ngợi điều này.',
        tags: ['reading', 'cross-reference']
      },
      {
        id: 'ets24-t1-q199',
        part: 7,
        questionNumber: 199,
        questionText: 'What deposit amount was sent with the signed agreement?',
        options: [
          { label: 'A', text: '(A) Ten percent' },
          { label: 'B', text: '(B) Twenty-five percent' },
          { label: 'C', text: '(C) Fifty percent' },
          { label: 'D', text: '(D) Full prepayment' },
        ],
        correctAnswer: 'B',
        vietnameseTranslation: 'Số tiền đặt cọc được gửi cùng hợp đồng đã ký là bao nhiêu?\n(B) 25% (twenty-five percent).',
        explanation: 'Tài liệu 3 ghi: "credit deposit of twenty-five percent".',
        tags: ['reading', 'detail']
      },
      {
        id: 'ets24-t1-q200',
        part: 7,
        questionNumber: 200,
        questionText: 'Who will contact Ms. Moreau next week to finalize banquet menus?',
        options: [
          { label: 'A', text: '(A) Eleanor Vance' },
          { label: 'B', text: '(B) Marcus Chen' },
          { label: 'C', text: '(C) Jason Reed' },
          { label: 'D', text: '(D) Antonio Rossi' },
        ],
        correctAnswer: 'B',
        vietnameseTranslation: 'Ai sẽ liên hệ với cô Moreau vào tuần tới để chốt thực đơn tiệc?\n(B) Marcus Chen.',
        explanation: 'Tài liệu 3 ghi: "Our event coordinator, Marcus Chen, will be in touch next week to review banquet menu selections".',
        tags: ['reading', 'detail']
      }
    ]
  }
];

export const PART_7: ToeicPartDefinition = {
  partNumber: 7,
  title: 'Part 7: Reading Comprehension',
  instructions: 'In this part you will read a selection of texts, such as magazine and newspaper articles, e-mails, and instant messages. Each text or set of texts is followed by several questions. Select the best answer for each question.',
  groups: part7Groups
};
