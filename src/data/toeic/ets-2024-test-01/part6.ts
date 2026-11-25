import type { ToeicPartDefinition } from '@/types/toeic';

export const PART_6: ToeicPartDefinition = {
  partNumber: 6,
  title: 'Part 6: Text Completion',
  instructions: 'Read the texts that follow. A word, phrase, or sentence is missing in parts of each text. Four answer choices for each question are given below the text. Select the best answer to complete the text.',
  groups: [
    {
      id: 'ets24-t1-p6-g1',
      part: 6,
      title: 'Internal Memo: Cybersecurity Protocol',
      passageText: `MEMORANDUM\nTo: All Staff Members\nFrom: Information Security Directorate\nDate: October 5\nSubject: Mandatory Password Security Updates\n\nStarting on Monday, November 1st, our company will implement a new multifactor authentication protocol for all network logins. This update is designed to _____ [131] unauthorized access to proprietary client databases.\n\nUnder the new security policy, employees will be required to change their passwords every ninety days. Passwords must be at least twelve characters in length and include a combination of letters, numbers, and special symbols. _____ [132].\n\nIf you experience any difficulties setting up the authentication application on your mobile device, please contact the IT Helpdesk immediately. The technical support staff is available _____ [133] the business day to provide personalized assistance.\n\nWe appreciate your prompt _____ [134] with these critical security measures to safeguard our enterprise infrastructure.`,
      questions: [
        {
          id: 'ets24-t1-q131',
          part: 6,
          questionNumber: 131,
          questionText: 'Select the best option for blank [131]:',
          options: [
            { label: 'A', text: '(A) prevent' },
            { label: 'B', text: '(B) prevention' },
            { label: 'C', text: '(C) preventable' },
            { label: 'D', text: '(D) preventively' },
          ],
          correctAnswer: 'A',
          vietnameseTranslation: 'Bản ghi nhớ nội bộ: Cập nhật an ninh mạng bắt buộc.\n[131] Cập nhật này nhằm ngăn chặn (prevent) việc truy cập trái phép.',
          explanation: 'Sau "is designed to" cần động từ nguyên mẫu có to (to + V-infinitive): "to prevent" (để ngăn chặn).',
          tags: ['text-completion', 'verb-form']
        },
        {
          id: 'ets24-t1-q132',
          part: 6,
          questionNumber: 132,
          questionText: 'Select the best sentence for blank [132]:',
          options: [
            { label: 'A', text: '(A) Consequently, the company cafeteria will extend its lunch hours.' },
            { label: 'B', text: '(B) In addition, repeated passwords from the past two years will not be permitted.' },
            { label: 'C', text: '(C) The printer on the third floor has been serviced.' },
            { label: 'D', text: '(D) New parking permits will be distributed next week.' },
          ],
          correctAnswer: 'B',
          vietnameseTranslation: '[132] Thêm vào đó, mật khẩu trùng lặp từ 2 năm qua sẽ không được chấp nhận.',
          explanation: 'Câu trước đang nói về yêu cầu mật khẩu mới (12 ký tự, số, ký tự đặc biệt). Câu (B) nối ý bổ sung (In addition) về quy tắc không lặp lại mật khẩu cũ.',
          tags: ['text-completion', 'sentence-insertion']
        },
        {
          id: 'ets24-t1-q133',
          part: 6,
          questionNumber: 133,
          questionText: 'Select the best option for blank [133]:',
          options: [
            { label: 'A', text: '(A) throughout' },
            { label: 'B', text: '(B) between' },
            { label: 'C', text: '(C) among' },
            { label: 'D', text: '(D) without' },
          ],
          correctAnswer: 'A',
          vietnameseTranslation: '[133] Đội ngũ hỗ trợ kỹ thuật sẵn sàng suốt (throughout) ngày làm việc.',
          explanation: '"throughout the business day" có nghĩa là "trong suốt cả ngày làm việc".',
          tags: ['text-completion', 'preposition']
        },
        {
          id: 'ets24-t1-q134',
          part: 6,
          questionNumber: 134,
          questionText: 'Select the best option for blank [134]:',
          options: [
            { label: 'A', text: '(A) compliance' },
            { label: 'B', text: '(B) complaint' },
            { label: 'C', text: '(C) complain' },
            { label: 'D', text: '(D) compliant' },
          ],
          correctAnswer: 'A',
          vietnameseTranslation: '[134] Chúng tôi đánh giá cao sự tuân thủ (compliance) nhanh chóng của bạn đối với các biện pháp bảo mật quan trọng này.',
          explanation: 'Sau tính từ "prompt" cần danh từ. "Compliance with" (sự tuân thủ đối với...). "Complaint" là lời phàn nàn.',
          tags: ['text-completion', 'vocabulary']
        }
      ]
    },
    {
      id: 'ets24-t1-p6-g2',
      part: 6,
      title: 'Customer Notification Email',
      passageText: `Dear Valued Customer,\n\nThank you for ordering with Horizon Electronics. We are writing to notify you that your recent order #89201 for the UltraHD Video Projector has been _____ [135] processed and dispatched from our primary distribution center in Chicago.\n\nOur delivery partner, SwiftFreight, anticipates that your package will arrive _____ [136] Thursday, October 18th. You can track your shipment in real time by clicking the link provided below.\n\n_____ [137]. Therefore, an adult signature will be required upon delivery. If no one is available to receive the package, the courier will leave a calling card with instructions for rescheduling pickup.\n\nIf you have questions regarding warranty registration or user manuals, please do not hesitate to contact our customer support team. We look forward to _____ [138] you again soon.\n\nSincerely,\nHorizon Logistics Team`,
      questions: [
        {
          id: 'ets24-t1-q135',
          part: 6,
          questionNumber: 135,
          questionText: 'Select the best option for blank [135]:',
          options: [
            { label: 'A', text: '(A) successful' },
            { label: 'B', text: '(B) successfully' },
            { label: 'C', text: '(C) success' },
            { label: 'D', text: '(D) succeed' },
          ],
          correctAnswer: 'B',
          vietnameseTranslation: '[135] Đơn hàng của bạn đã được xử lý thành công (successfully) và xuất kho.',
          explanation: 'Đứng giữa trợ động từ "has been" và phân từ hai "processed" cần phó từ bổ nghĩa: "successfully".',
          tags: ['text-completion', 'word-form']
        },
        {
          id: 'ets24-t1-q136',
          part: 6,
          questionNumber: 136,
          questionText: 'Select the best option for blank [136]:',
          options: [
            { label: 'A', text: '(A) at' },
            { label: 'B', text: '(B) on' },
            { label: 'C', text: '(C) in' },
            { label: 'D', text: '(D) of' },
          ],
          correctAnswer: 'B',
          vietnameseTranslation: '[136] Kiện hàng sẽ đến vào thứ Năm (on Thursday).',
          explanation: 'Đứng trước thứ trong tuần (Thursday) dùng giới từ "on".',
          tags: ['text-completion', 'preposition']
        },
        {
          id: 'ets24-t1-q137',
          part: 6,
          questionNumber: 137,
          questionText: 'Select the best sentence for blank [137]:',
          options: [
            { label: 'A', text: '(A) Please note that this electronic item is of high commercial value.' },
            { label: 'B', text: '(B) Our Chicago warehouse will be closed for inventory next week.' },
            { label: 'C', text: '(C) You may return unwanted clothing items within thirty days.' },
            { label: 'D', text: '(D) The tracking link has expired.' },
          ],
          correctAnswer: 'A',
          vietnameseTranslation: '[137] Xin lưu ý rằng thiết bị điện tử này có giá trị thương mại cao. Vì vậy cần chữ ký của người lớn khi nhận.',
          explanation: 'Câu tiếp theo có từ "Therefore, an adult signature will be required" giải thích lý do cần ký nhận là vì hàng có giá trị cao (A).',
          tags: ['text-completion', 'sentence-insertion']
        },
        {
          id: 'ets24-t1-q138',
          part: 6,
          questionNumber: 138,
          questionText: 'Select the best option for blank [138]:',
          options: [
            { label: 'A', text: '(A) serve' },
            { label: 'B', text: '(B) serving' },
            { label: 'C', text: '(C) service' },
            { label: 'D', text: '(D) served' },
          ],
          correctAnswer: 'B',
          vietnameseTranslation: '[138] Chúng tôi mong sớm được phục vụ (serving) bạn lần nữa.',
          explanation: 'Cấu trúc quen thuộc: "look forward to + V-ing". Do đó chọn "serving".',
          tags: ['text-completion', 'gerund']
        }
      ]
    },
    {
      id: 'ets24-t1-p6-g3',
      part: 6,
      title: 'Press Release: Sustainable Packaging Initiative',
      passageText: `FOR IMMEDIATE RELEASE\nSEATTLE — GreenValley Foods today announced an ambitious new corporate sustainability framework aimed at minimizing environmental waste across its consumer products.\n\nUnder this initiative, the company will transition one hundred percent of its beverage bottles to recycled ocean plastics by the end of next year. The transition will _____ [139] reduce greenhouse gas emissions associated with manufacturing.\n\n_____ [140]. In fact, preliminary consumer testing indicated that ninety-two percent of shoppers strongly preferred the newly designed compostable carton over traditional plastic wrappers.\n\nTo achieve these environmental objectives, GreenValley Foods has partnered with EcoMaterials Corp. Both companies will collaborate _____ [141] on research and development for renewable plant-based resins.\n\n"We believe environmental stewardship and corporate profitability can advance together," said CEO Marcus Vance. "We remain _____ [142] to setting new standards for sustainable business practices in our industry."`,
      questions: [
        {
          id: 'ets24-t1-q139',
          part: 6,
          questionNumber: 139,
          questionText: 'Select the best option for blank [139]:',
          options: [
            { label: 'A', text: '(A) significant' },
            { label: 'B', text: '(B) significantly' },
            { label: 'C', text: '(C) significance' },
            { label: 'D', text: '(D) signify' },
          ],
          correctAnswer: 'B',
          vietnameseTranslation: '[139] Việc chuyển đổi sẽ giảm đáng kể (significantly reduce) lượng khí thải nhà kính.',
          explanation: 'Bổ nghĩa cho động từ "reduce" cần phó từ "significantly".',
          tags: ['text-completion', 'word-form']
        },
        {
          id: 'ets24-t1-q140',
          part: 6,
          questionNumber: 140,
          questionText: 'Select the best sentence for blank [140]:',
          options: [
            { label: 'A', text: '(A) The change has already received overwhelming support from retail consumers.' },
            { label: 'B', text: '(B) Factory operating costs doubled during the previous winter season.' },
            { label: 'C', text: '(C) Several transport trucks were retired from active fleet duty.' },
            { label: 'D', text: '(D) Advertising budgets have been redirected to television commercials.' },
          ],
          correctAnswer: 'A',
          vietnameseTranslation: '[140] Sự thay đổi đã nhận được sự ủng hộ nhiệt tình từ người tiêu dùng bán lẻ.',
          explanation: 'Câu tiếp theo chứng minh: "In fact, preliminary consumer testing indicated that 92% preferred..." làm rõ sự ủng hộ của người tiêu dùng (A).',
          tags: ['text-completion', 'sentence-insertion']
        },
        {
          id: 'ets24-t1-q141',
          part: 6,
          questionNumber: 141,
          questionText: 'Select the best option for blank [141]:',
          options: [
            { label: 'A', text: '(A) closely' },
            { label: 'B', text: '(B) close' },
            { label: 'C', text: '(C) closest' },
            { label: 'D', text: '(D) closeness' },
          ],
          correctAnswer: 'A',
          vietnameseTranslation: '[141] Cả hai công ty sẽ hợp tác chặt chẽ (collaborate closely) về nghiên cứu và phát triển.',
          explanation: 'Cụm từ "collaborate closely" (hợp tác chặt chẽ) - phó từ "closely" bổ nghĩa cho động từ "collaborate".',
          tags: ['text-completion', 'collocation']
        },
        {
          id: 'ets24-t1-q142',
          part: 6,
          questionNumber: 142,
          questionText: 'Select the best option for blank [142]:',
          options: [
            { label: 'A', text: '(A) commitment' },
            { label: 'B', text: '(B) committed' },
            { label: 'C', text: '(C) commit' },
            { label: 'D', text: '(D) committing' },
          ],
          correctAnswer: 'B',
          vietnameseTranslation: '[142] Chúng tôi vẫn cam kết (remain committed to) thiết lập các tiêu chuẩn mới cho thực hành kinh doanh bền vững.',
          explanation: 'Cấu trúc "remain committed to + V-ing/Noun" mang nghĩa "tiếp tục cam kết với điều gì".',
          tags: ['text-completion', 'adjective']
        }
      ]
    },
    {
      id: 'ets24-t1-p6-g4',
      part: 6,
      title: 'Company Newsletter: Wellness Program',
      passageText: `WELLNESS AT WORK\nIssue 44 — Employee Health and Wellness Committee\n\nWe are delighted to announce the launch of our annual Employee Wellness Program beginning on November 10th. This year\'s program introduces several exciting new resources aimed at promoting work-life balance and physical fitness for all staff members.\n\nParticipants who log their daily physical activities on the corporate wellness mobile app can earn points toward gift cards and discounted gym memberships. _____ [143]. In addition, complimentary ergonomic consultations will be offered to help workers _____ [144] desk discomfort.\n\nAll full-time and part-time staff members are _____ [145] to enroll. Registration is free and takes only two minutes on the company intranet.\n\n_____ [146] you have questions regarding the program schedule, please contact Linda Ruiz in Employee Relations.`,
      questions: [
        {
          id: 'ets24-t1-q143',
          part: 6,
          questionNumber: 143,
          questionText: 'Select the best sentence for blank [143]:',
          options: [
            { label: 'A', text: '(A) The company cafeteria will be serving hot soups during the winter.' },
            { label: 'B', text: '(B) Top performers each month will also be recognized in the executive bulletin.' },
            { label: 'C', text: '(C) Parking passes must be renewed before Friday.' },
            { label: 'D', text: '(D) All international business trips have been approved.' },
          ],
          correctAnswer: 'B',
          vietnameseTranslation: '[143] Những người đạt thành tích cao nhất mỗi tháng cũng sẽ được vinh danh trong bản tin điều hành.',
          explanation: 'Đoạn trước đang nói về phần thưởng tích điểm đổi quà/thẻ gym. Câu (B) bổ sung phần thưởng vinh danh cho người tham gia tích cực.',
          tags: ['text-completion', 'sentence-insertion']
        },
        {
          id: 'ets24-t1-q144',
          part: 6,
          questionNumber: 144,
          questionText: 'Select the best option for blank [144]:',
          options: [
            { label: 'A', text: '(A) alleviate' },
            { label: 'B', text: '(B) alleviated' },
            { label: 'C', text: '(C) alleviation' },
            { label: 'D', text: '(D) alleviator' },
          ],
          correctAnswer: 'A',
          vietnameseTranslation: '[144] Giúp nhân viên làm giảm nhẹ (alleviate) sự khó chịu khi ngồi làm việc.',
          explanation: 'Cấu trúc "help someone (to) do something" -> "help workers alleviate desk discomfort" (động từ nguyên mẫu "alleviate").',
          tags: ['text-completion', 'verb-form']
        },
        {
          id: 'ets24-t1-q145',
          part: 6,
          questionNumber: 145,
          questionText: 'Select the best option for blank [145]:',
          options: [
            { label: 'A', text: '(A) eligible' },
            { label: 'B', text: '(B) capability' },
            { label: 'C', text: '(C) capable' },
            { label: 'D', text: '(D) eligibility' },
          ],
          correctAnswer: 'A',
          vietnameseTranslation: '[145] Tất cả nhân viên toàn thời gian và bán thời gian đều đủ điều kiện (eligible) để đăng ký.',
          explanation: 'Cấu trúc "be eligible to do something" (đủ điều kiện/tiêu chuẩn để làm gì).',
          tags: ['text-completion', 'adjective']
        },
        {
          id: 'ets24-t1-q146',
          part: 6,
          questionNumber: 146,
          questionText: 'Select the best option for blank [146]:',
          options: [
            { label: 'A', text: '(A) Should' },
            { label: 'B', text: '(B) Unless' },
            { label: 'C', text: '(C) Although' },
            { label: 'D', text: '(D) Despite' },
          ],
          correctAnswer: 'A',
          vietnameseTranslation: '[146] Nếu bạn có thắc mắc (Should you have questions), xin liên hệ Linda Ruiz.',
          explanation: 'Đảo ngữ câu điều kiện loại 1: "Should you have questions..." = "If you have questions...".',
          tags: ['text-completion', 'inversion']
        }
      ]
    }
  ]
};
