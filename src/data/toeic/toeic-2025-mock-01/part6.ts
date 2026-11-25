import type { ToeicPartDefinition } from '@/types/toeic';

export const PART_6: ToeicPartDefinition = {
  partNumber: 6,
  title: 'Part 6: Text Completion',
  instructions: 'Read the texts that follow. A word, phrase, or sentence is missing in parts of each text. Four answer choices for each question are given below the text. Select the best answer to complete the text.',
  groups: [
    {
      id: 'mock25-t1-p6-g1',
      part: 6,
      title: 'Email thông báo nâng cấp hạ tầng bảo mật dữ liệu công ty (Câu 131 - 134)',
      passageText: `To: All Staff <all-staff@vortextech.com>
From: IT Security Directorate <security@vortextech.com>
Date: October 14, 2025
Subject: Important: Multi-Factor Authentication Upgrade

Dear Colleagues,

As part of our continuous commitment to protecting customer data and proprietary assets, Vortex Technologies will deploy an upgraded authentication framework this weekend. Beginning Monday morning, all employees will be required to verify their identities using a mobile authenticator app _____ [131] logging in.

This new measure will _____ [132] enhance network protection against phishing and unauthorized access. Please download the corporate security app on your smartphone before Friday afternoon. _____ [133].

Should you encounter any connectivity disruptions, our dedicated IT support team will be available _____ [134] the weekend via live chat.

Thank you for your cooperation,
IT Security Operations`,
      vietnameseTranslation: `Kính gửi toàn thể nhân viên,
Như một phần trong cam kết liên tục nhằm bảo vệ dữ liệu khách hàng và tài sản độc quyền, Vortex Technologies sẽ triển khai khung xác thực nâng cấp vào cuối tuần này. Bắt đầu từ sáng thứ Hai, tất cả nhân viên sẽ phải xác minh danh tính bằng ứng dụng xác thực trên điện thoại khi đăng nhập.

Biện pháp mới này sẽ tăng cường đáng kể khả năng bảo vệ mạng trước tấn công lừa đảo và truy cập trái phép. Vui lòng tải ứng dụng bảo mật của công ty về điện thoại trước chiều thứ Sáu. Hướng dẫn chi tiết từng bước được đính kèm trong email này.

Nếu quý vị gặp bất kỳ sự cố kết nối nào, đội ngũ hỗ trợ IT chuyên trách sẽ túc trực xuyên suốt cuối tuần qua live chat.`,
      questions: [
        {
          id: 'mock25-t1-q131',
          part: 6,
          questionNumber: 131,
          questionText: 'Chọn phương án phù hợp nhất cho vị trí [131]:',
          options: [{ label: 'A', text: '(A) when' }, { label: 'B', text: '(B) during' }, { label: 'C', text: '(C) despite' }, { label: 'D', text: '(D) between' }],
          correctAnswer: 'A',
          explanation: "'When + V-ing': 'when logging in' (khi đăng nhập). 'During' đi với danh từ.",
          tags: ['part6', 'conjunction']
        },
        {
          id: 'mock25-t1-q132',
          part: 6,
          questionNumber: 132,
          questionText: 'Chọn phương án phù hợp nhất cho vị trí [132]:',
          options: [{ label: 'A', text: '(A) substantially' }, { label: 'B', text: '(B) substance' }, { label: 'C', text: '(C) substantial' }, { label: 'D', text: '(D) substantiate' }],
          correctAnswer: 'A',
          explanation: "Phó từ 'substantially' (đáng kể) bổ nghĩa cho động từ 'enhance'.",
          tags: ['part6', 'adverb']
        },
        {
          id: 'mock25-t1-q133',
          part: 6,
          questionNumber: 133,
          questionText: 'Chọn câu văn phù hợp nhất cho vị trí [133]:',
          options: [
            { label: 'A', text: '(A) Step-by-step setup instructions are attached to this email.' },
            { label: 'B', text: '(B) The annual company picnic has been postponed.' },
            { label: 'C', text: '(C) All printer ink cartridges have been replaced.' },
            { label: 'D', text: '(D) Parking permits must be renewed annually.' }
          ],
          correctAnswer: 'A',
          explanation: "Câu trước yêu cầu tải ứng dụng bảo mật, câu A kết nối hợp lý bằng việc cung cấp hướng dẫn cài đặt chi tiết.",
          tags: ['part6', 'sentence-insertion']
        },
        {
          id: 'mock25-t1-q134',
          part: 6,
          questionNumber: 134,
          questionText: 'Chọn phương án phù hợp nhất cho vị trí [134]:',
          options: [{ label: 'A', text: '(A) throughout' }, { label: 'B', text: '(B) onto' }, { label: 'C', text: '(C) among' }, { label: 'D', text: '(D) toward' }],
          correctAnswer: 'A',
          explanation: "Giới từ 'throughout' chỉ thời gian kéo dài liên tục: 'throughout the weekend' (xuyên suốt cuối tuần).",
          tags: ['part6', 'preposition']
        }
      ]
    },
    {
      id: 'mock25-t1-p6-g2',
      part: 6,
      title: 'Thông cáo báo chí: Khởi công trung tâm logistics thông minh tại Đà Nẵng (Câu 135 - 138)',
      passageText: `DA NANG - Apex Logistics today officially commenced construction of its premier smart distribution hub in the Hoa Khanh Industrial Zone. The state-of-the-art facility will feature automated sorting lines and solar-powered cooling systems.

The facility is scheduled to become fully _____ [135] by the third quarter of next year. Once finished, it will cut regional freight delivery durations by nearly thirty percent. _____ [136].

Local municipal leaders praised the initiative for creating over four hundred skilled technical jobs. Apex Logistics has pledged to recruit personnel _____ [137] from local polytechnic universities.

Candidates interested in engineering and logistics positions may submit their applications _____ [138] through the company careers portal starting next month.`,
      vietnameseTranslation: `ĐÀ NẴNG - Apex Logistics hôm nay chính thức khởi công trung tâm phân phối thông minh hàng đầu tại KCN Hòa Khánh. Dự án hiện đại này sẽ có dây chuyền phân loại tự động và hệ thống làm mát bằng năng lượng mặt trời.

Cơ sở này dự kiến sẽ đi vào hoạt động toàn diện vào quý 3 năm sau. Khi hoàn thành, trung tâm sẽ rút ngắn thời gian giao hàng trong vùng gần 30%. Điều này sẽ mang lại lợi ích to lớn cho các doanh nghiệp thương mại điện tử địa phương.

Lãnh đạo chính quyền địa phương biểu dương sáng kiến vì tạo ra hơn 400 việc làm kỹ thuật chất lượng cao. Apex Logistics cam kết sẽ tuyển dụng nhân sự trực tiếp từ các trường đại học bách khoa địa phương. Ứng viên quan tâm có thể nộp hồ sơ trực tuyến qua cổng tuyển dụng bắt đầu từ tháng tới.`,
      questions: [
        {
          id: 'mock25-t1-q135',
          part: 6,
          questionNumber: 135,
          questionText: 'Chọn phương án phù hợp nhất cho vị trí [135]:',
          options: [{ label: 'A', text: '(A) operational' }, { label: 'B', text: '(B) operation' }, { label: 'C', text: '(C) operate' }, { label: 'D', text: '(D) operatic' }],
          correctAnswer: 'A',
          explanation: "Sau linking verb 'become fully' cần tính từ 'operational' (đi vào hoạt động).",
          tags: ['part6', 'adjective']
        },
        {
          id: 'mock25-t1-q136',
          part: 6,
          questionNumber: 136,
          questionText: 'Chọn câu văn phù hợp nhất cho vị trí [136]:',
          options: [
            { label: 'A', text: '(A) This will greatly benefit local e-commerce retailers.' },
            { label: 'B', text: '(B) The company reported lower quarterly earnings.' },
            { label: 'C', text: '(C) International flights were temporarily grounded.' },
            { label: 'D', text: '(D) Hotel room rates will decrease next winter.' }
          ],
          correctAnswer: 'A',
          explanation: "Câu trước nói việc rút ngắn 30% thời gian giao hàng, câu A kết nối hợp lý bằng việc chỉ ra lợi ích cho các đơn vị bán lẻ thương mại điện tử.",
          tags: ['part6', 'sentence-insertion']
        },
        {
          id: 'mock25-t1-q137',
          part: 6,
          questionNumber: 137,
          questionText: 'Chọn phương án phù hợp nhất cho vị trí [137]:',
          options: [{ label: 'A', text: '(A) directly' }, { label: 'B', text: '(B) direct' }, { label: 'C', text: '(C) direction' }, { label: 'D', text: '(D) director' }],
          correctAnswer: 'A',
          explanation: "Phó từ 'directly' bổ nghĩa cho động từ 'recruit'.",
          tags: ['part6', 'adverb']
        },
        {
          id: 'mock25-t1-q138',
          part: 6,
          questionNumber: 138,
          questionText: 'Chọn phương án phù hợp nhất cho vị trí [138]:',
          options: [{ label: 'A', text: '(A) online' }, { label: 'B', text: '(B) onlining' }, { label: 'C', text: '(C) onlined' }, { label: 'D', text: '(D) to online' }],
          correctAnswer: 'A',
          explanation: "Trạng từ 'online' bổ nghĩa cho hành động 'submit their applications online'.",
          tags: ['part6', 'adverb']
        }
      ]
    },
    {
      id: 'mock25-t1-p6-g3',
      part: 6,
      title: 'Thông báo: Nâng cấp thang máy tòa nhà văn phòng (Câu 139 - 142)',
      passageText: `NOTICE: Scheduled Elevator Modernization
Building Management Office - Century Plaza

Please be advised that modernization work on the North Tower passenger elevators will begin on November 3. Crews will replace hoist cables and update the computerized dispatch system.

During this period, elevator bank B will be _____ [139] taken out of service. Two freight elevators will be converted to accommodate passenger traffic during peak morning and evening hours.

We anticipate that wait times may be slightly _____ [140] than normal. _____ [141].

We apologize for any temporary inconvenience and appreciate your _____ [142] as we improve building safety.`,
      vietnameseTranslation: `THÔNG BÁO: Hiện đại hóa thang máy theo kế hoạch.
Thang máy tháp Bắc sẽ được bảo trì từ 3/11. Thang cụm B sẽ tạm thời ngừng hoạt động. Thời gian chờ thang máy có thể hơi dài hơn bình thường. Chúng tôi khuyến khích nhân viên sử dụng cầu thang bộ cho các tầng thấp. Xin cảm ơn sự kiên nhẫn của quý vị.`,
      questions: [
        {
          id: 'mock25-t1-q139',
          part: 6,
          questionNumber: 139,
          questionText: 'Chọn phương án phù hợp nhất cho vị trí [139]:',
          options: [{ label: 'A', text: '(A) temporarily' }, { label: 'B', text: '(B) temporary' }, { label: 'C', text: '(C) temporal' }, { label: 'D', text: '(D) temporize' }],
          correctAnswer: 'A',
          explanation: "Phó từ 'temporarily' (tạm thời) bổ nghĩa cho cụm 'taken out of service'.",
          tags: ['part6', 'adverb']
        },
        {
          id: 'mock25-t1-q140',
          part: 6,
          questionNumber: 140,
          questionText: 'Chọn phương án phù hợp nhất cho vị trí [140]:',
          options: [{ label: 'A', text: '(A) longer' }, { label: 'B', text: '(B) longest' }, { label: 'C', text: '(C) long' }, { label: 'D', text: '(D) longing' }],
          correctAnswer: 'A',
          explanation: "So sánh hơn 'longer' đi với 'than normal'.",
          tags: ['part6', 'comparison']
        },
        {
          id: 'mock25-t1-q141',
          part: 6,
          questionNumber: 141,
          questionText: 'Chọn câu văn phù hợp nhất cho vị trí [141]:',
          options: [
            { label: 'A', text: '(A) Tenants are encouraged to use stairwells for lower floors.' },
            { label: 'B', text: '(B) Parking garage fees will increase next semester.' },
            { label: 'C', text: '(C) The cafeteria will introduce a new vegan menu.' },
            { label: 'D', text: '(D) The annual fire drill was completed successfully.' }
          ],
          correctAnswer: 'A',
          explanation: "Khi thang máy đông người chờ, khuyến khích đi thang bộ cho các tầng thấp là hợp logic nhất.",
          tags: ['part6', 'sentence-insertion']
        },
        {
          id: 'mock25-t1-q142',
          part: 6,
          questionNumber: 142,
          questionText: 'Chọn phương án phù hợp nhất cho vị trí [142]:',
          options: [{ label: 'A', text: '(A) patience' }, { label: 'B', text: '(B) patient' }, { label: 'C', text: '(C) patiently' }, { label: 'D', text: '(D) patientness' }],
          correctAnswer: 'A',
          explanation: "Sau tính từ sở hữu 'your' cần danh từ 'patience' (sự kiên nhẫn).",
          tags: ['part6', 'noun']
        }
      ]
    },
    {
      id: 'mock25-t1-p6-g4',
      part: 6,
      title: 'Đánh giá ứng dụng quản lý dự án trên tạp chí công nghệ (Câu 143 - 146)',
      passageText: `TechReview Monthly - Software Spotlight: FlowTrack 4.0

In today's fast-paced hybrid working environment, efficient team collaboration is essential. FlowTrack 4.0 delivers a comprehensive suite of cloud productivity tools designed to _____ [143] project workflows.

The platform's standout feature is its predictive task scheduling module. By analyzing past project completion times, it _____ [144] estimates delivery dates with impressive precision.

Furthermore, user onboarding is seamless. _____ [145].

At an affordable subscription rate of twelve dollars per seat, FlowTrack 4.0 represents an _____ [146] value for small and mid-sized enterprises alike.`,
      vietnameseTranslation: `Đánh giá phần mềm FlowTrack 4.0:
Trong môi trường làm việc kết hợp ngày nay, sự cộng tác hiệu quả là rất cần thiết. FlowTrack 4.0 cung cấp bộ công cụ toàn diện nhằm hợp lý hóa quy trình dự án.
Tính năng nổi bật là phân tích thời gian quá khứ để ước tính ngày bàn giao tự động. Việc hướng dẫn người dùng mới cũng rất dễ dàng. Hầu hết các thành viên có thể làm quen trong vòng chưa đầy 1 giờ. Với mức giá 12$/người, đây là giá trị xuất sắc cho doanh nghiệp.`,
      questions: [
        {
          id: 'mock25-t1-q143',
          part: 6,
          questionNumber: 143,
          questionText: 'Chọn phương án phù hợp nhất cho vị trí [143]:',
          options: [{ label: 'A', text: '(A) streamline' }, { label: 'B', text: '(B) streamlined' }, { label: 'C', text: '(C) streamlining' }, { label: 'D', text: '(D) streamliner' }],
          correctAnswer: 'A',
          explanation: "Cấu trúc 'designed to + V nguyên thể': 'to streamline' (hợp lý hóa, tối ưu hóa quy trình).",
          tags: ['part6', 'verb']
        },
        {
          id: 'mock25-t1-q144',
          part: 6,
          questionNumber: 144,
          questionText: 'Chọn phương án phù hợp nhất cho vị trí [144]:',
          options: [{ label: 'A', text: '(A) automatically' }, { label: 'B', text: '(B) automatic' }, { label: 'C', text: '(C) automation' }, { label: 'D', text: '(D) automaton' }],
          correctAnswer: 'A',
          explanation: "Phó từ 'automatically' (tự động) bổ nghĩa cho động từ 'estimates'.",
          tags: ['part6', 'adverb']
        },
        {
          id: 'mock25-t1-q145',
          part: 6,
          questionNumber: 145,
          questionText: 'Chọn câu văn phù hợp nhất cho vị trí [145]:',
          options: [
            { label: 'A', text: '(A) Most team members can master the interface in under an hour.' },
            { label: 'B', text: '(B) Laptop replacement batteries have been discontinued.' },
            { label: 'C', text: '(C) The developer canceled all upcoming conferences.' },
            { label: 'D', text: '(D) Customers must provide their own servers.' }
          ],
          correctAnswer: 'A',
          explanation: "Sau câu khen ngợi việc làm quen phần mềm dễ dàng, câu A nhấn mạnh thành viên làm chủ giao diện dưới 1 giờ.",
          tags: ['part6', 'sentence-insertion']
        },
        {
          id: 'mock25-t1-q146',
          part: 6,
          questionNumber: 146,
          questionText: 'Chọn phương án phù hợp nhất cho vị trí [146]:',
          options: [{ label: 'A', text: '(A) exceptional' }, { label: 'B', text: '(B) exception' }, { label: 'C', text: '(C) exceptionally' }, { label: 'D', text: '(D) excepting' }],
          correctAnswer: 'A',
          explanation: "Cần tính từ 'exceptional' (xuất sắc, đặc biệt) đứng sau 'an' và bổ nghĩa cho 'value'.",
          tags: ['part6', 'adjective']
        }
      ]
    }
  ]
};
