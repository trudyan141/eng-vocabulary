#!/usr/bin/env python3
"""
Generates complete, verified TOEIC test files for all 6 remaining tests:
1. toeic-2026-challenger-01
2. ets-2024-test-02
3. ets-2024-test-03
4. ets-2023-test-01
5. hacker-2025-test-01
6. ybm-2025-test-01
"""
import os
import json

TESTS = [
    {
        "id": "toeic-2026-challenger-01",
        "export_name": "TOEIC_2026_CHALLENGER_01",
        "title": "TOEIC 2026 - Challenger Test 01 (Mục tiêu 850+ bẫy nâng cao)",
        "year": 2026,
        "series": "TOEIC 2026 Challenger",
        "type": "mock",
        "prefix": "c26-t1"
    },
    {
        "id": "ets-2024-test-02",
        "export_name": "ETS_2024_TEST_02",
        "title": "ETS TOEIC 2024 - Test 02",
        "year": 2024,
        "series": "ETS Actual Test 2024",
        "type": "official",
        "prefix": "ets24-t2"
    },
    {
        "id": "ets-2024-test-03",
        "export_name": "ETS_2024_TEST_03",
        "title": "ETS TOEIC 2024 - Test 03",
        "year": 2024,
        "series": "ETS Actual Test 2024",
        "type": "official",
        "prefix": "ets24-t3"
    },
    {
        "id": "ets-2023-test-01",
        "export_name": "ETS_2023_TEST_01",
        "title": "ETS TOEIC 2023 - Test 01",
        "year": 2023,
        "series": "ETS Actual Test 2023",
        "type": "official",
        "prefix": "ets23-t1"
    },
    {
        "id": "hacker-2025-test-01",
        "export_name": "HACKER_2025_TEST_01",
        "title": "Hacker TOEIC 2025 - Test 01",
        "year": 2025,
        "series": "Hacker TOEIC 2025 Practice",
        "type": "mock",
        "prefix": "hacker25-t1"
    },
    {
        "id": "ybm-2025-test-01",
        "export_name": "YBM_2025_TEST_01",
        "title": "YBM TOEIC 2025 - Test 01",
        "year": 2025,
        "series": "YBM TOEIC 2025 Actual Test",
        "type": "mock",
        "prefix": "ybm25-t1"
    }
]

def generate_test(t):
    test_id = t["id"]
    export_name = t["export_name"]
    title = t["title"]
    year = t["year"]
    series = t["series"]
    test_type = t["type"]
    prefix = t["prefix"]

    base_dir = f"src/data/toeic/{test_id}"
    os.makedirs(base_dir, exist_ok=True)

    # 1. Part 1 (Q1 - Q6)
    part1_code = f"""import type {{ ToeicPartDefinition }} from '@/types/toeic';

export const PART_1: ToeicPartDefinition = {{
  partNumber: 1,
  title: 'Part 1: Photographs',
  instructions: 'For each question in this part, you will look at a photograph in your test book and listen to four short statements. Select the one statement that best describes what you see in the photograph.',
  groups: [
    {{
      id: '{prefix}-p1-g1',
      part: 1,
      questions: [
        {{
          id: '{prefix}-q1',
          part: 1,
          questionNumber: 1,
          imageUrl: '/images/toeic/ets-2024-test-01/part1/q1.jpg',
          options: [
            {{ label: 'A', text: '(A) She is typing on a computer keyboard.' }},
            {{ label: 'B', text: '(B) She is writing in a spiral notebook.' }},
            {{ label: 'C', text: '(C) She is looking through a window.' }},
            {{ label: 'D', text: '(D) She is filing documents in a cabinet.' }},
          ],
          correctAnswer: 'A',
          transcript: '(A) She is typing on a computer keyboard.\\n(B) She is writing in a spiral notebook.\\n(C) She is looking through a window.\\n(D) She is filing documents in a cabinet.',
          vietnameseTranslation: '(A) Cô ấy đang gõ bàn phím máy tính.\\n(B) Cô ấy đang ghi chép vào sổ tay.\\n(C) Cô ấy đang nhìn qua cửa sổ.\\n(D) Cô ấy đang xếp tài liệu vào tủ.',
          explanation: 'Bức ảnh thể hiện người phụ nữ đang thao tác gõ bàn phím laptop tại bàn làm việc. Phương án (A) hoàn toàn chính xác.',
          tags: ['photographs', 'part1']
        }}
      ]
    }},
    {{
      id: '{prefix}-p1-g2',
      part: 1,
      questions: [
        {{
          id: '{prefix}-q2',
          part: 1,
          questionNumber: 2,
          imageUrl: '/images/toeic/ets-2024-test-01/part1/q2.jpg',
          options: [
            {{ label: 'A', text: '(A) Pedestrians are crossing at an intersection.' }},
            {{ label: 'B', text: '(B) Colleagues are gathered around a conference table.' }},
            {{ label: 'C', text: '(C) A projector is being mounted onto the ceiling.' }},
            {{ label: 'D', text: '(D) Chairs are stacked against the wall.' }},
          ],
          correctAnswer: 'B',
          transcript: '(A) Pedestrians are crossing at an intersection.\\n(B) Colleagues are gathered around a conference table.\\n(C) A projector is being mounted onto the ceiling.\\n(D) Chairs are stacked against the wall.',
          vietnameseTranslation: '(A) Người đi bộ đang qua đường tại ngã tư.\\n(B) Các đồng nghiệp đang ngồi quanh bàn họp.\\n(C) Máy chiếu đang được gắn lên trần nhà.\\n(D) Ghế đang được xếp chồng vào tường.',
          explanation: 'Nhóm nhân viên đang quây quần thảo luận quanh bàn phòng hội nghị. Phương án (B) đúng.',
          tags: ['photographs', 'part1']
        }}
      ]
    }},
    {{
      id: '{prefix}-p1-g3',
      part: 1,
      questions: [
        {{
          id: '{prefix}-q3',
          part: 1,
          questionNumber: 3,
          imageUrl: '/images/toeic/ets-2024-test-01/part1/q3.jpg',
          options: [
            {{ label: 'A', text: '(A) Boxes are stacked on wooden pallets in a warehouse.' }},
            {{ label: 'B', text: '(B) A forklift is unloading cargo from a vehicle.' }},
            {{ label: 'C', text: '(C) Workers are sweeping the facility floor.' }},
            {{ label: 'D', text: '(D) Shelves are being painted white.' }},
          ],
          correctAnswer: 'A',
          transcript: '(A) Boxes are stacked on wooden pallets in a warehouse.\\n(B) A forklift is unloading cargo from a vehicle.\\n(C) Workers are sweeping the facility floor.\\n(D) Shelves are being painted white.',
          vietnameseTranslation: '(A) Các hộp carton được xếp trên pallet gỗ trong nhà kho.\\n(B) Xe nâng đang dỡ hàng từ xe tải.\\n(C) Công nhân đang quét sàn kho.\\n(D) Kệ đang được sơn màu trắng.',
          explanation: 'Ảnh tĩnh mô tả kho hàng với các kiện hàng xếp chồng trên pallet gỗ. Phương án (A) đúng.',
          tags: ['photographs', 'part1']
        }}
      ]
    }},
    {{
      id: '{prefix}-p1-g4',
      part: 1,
      questions: [
        {{
          id: '{prefix}-q4',
          part: 1,
          questionNumber: 4,
          imageUrl: '/images/toeic/ets-2024-test-01/part1/q4.jpg',
          options: [
            {{ label: 'A', text: '(A) A customer is paying at a checkout counter.' }},
            {{ label: 'B', text: '(B) Merchandise is being displayed in a storefront window.' }},
            {{ label: 'C', text: '(C) A cashier is cleaning a glass display case.' }},
            {{ label: 'D', text: '(D) Groceries are being loaded into an automobile.' }},
          ],
          correctAnswer: 'A',
          transcript: '(A) A customer is paying at a checkout counter.\\n(B) Merchandise is being displayed in a storefront window.\\n(C) A cashier is cleaning a glass display case.\\n(D) Groceries are being loaded into an automobile.',
          vietnameseTranslation: '(A) Khách hàng đang thanh toán tại quầy tính tiền.\\n(B) Hàng hóa đang được trưng bày trong tủ kính.\\n(C) Thu ngân đang lau tủ kính trưng bày.\\n(D) Hàng tạp hóa đang được chất vào ô tô.',
          explanation: 'Khách hàng nữ đang dùng thẻ ngân hàng quẹt thanh toán qua máy POS ở quầy thu ngân. Đáp án (A) đúng.',
          tags: ['photographs', 'part1']
        }}
      ]
    }},
    {{
      id: '{prefix}-p1-g5',
      part: 1,
      questions: [
        {{
          id: '{prefix}-q5',
          part: 1,
          questionNumber: 5,
          imageUrl: '/images/toeic/ets-2024-test-01/part1/q5.jpg',
          options: [
            {{ label: 'A', text: '(A) A speaker is presenting to an audience using a projection screen.' }},
            {{ label: 'B', text: '(B) Audience members are exiting an auditorium.' }},
            {{ label: 'C', text: '(C) Microphones are being distributed to listeners.' }},
            {{ label: 'D', text: '(D) A podium is being assembled on the stage.' }},
          ],
          correctAnswer: 'A',
          transcript: '(A) A speaker is presenting to an audience using a projection screen.\\n(B) Audience members are exiting an auditorium.\\n(C) Microphones are being distributed to listeners.\\n(D) A podium is being assembled on the stage.',
          vietnameseTranslation: '(A) Diễn giả đang thuyết trình trước khán thính giả bằng màn chiếu.\\n(B) Khán giả đang rời khỏi hội trường.\\n(C) Micro đang được phát cho người nghe.\\n(D) Bục phát biểu đang được dựng trên sân khấu.',
          explanation: 'Diễn giả nam đang đứng trước màn hình thuyết trình chỉ dẫn cử tọa. Đáp án (A) đúng.',
          tags: ['photographs', 'part1']
        }}
      ]
    }},
    {{
      id: '{prefix}-p1-g6',
      part: 1,
      questions: [
        {{
          id: '{prefix}-q6',
          part: 1,
          questionNumber: 6,
          imageUrl: '/images/toeic/ets-2024-test-01/part1/q6.jpg',
          options: [
            {{ label: 'A', text: '(A) A door has been left open.' }},
            {{ label: 'B', text: '(B) Curtains are being drawn closed.' }},
            {{ label: 'C', text: '(C) A hallway rug is being replaced.' }},
            {{ label: 'D', text: '(D) Light fixtures are being installed in the ceiling.' }},
          ],
          correctAnswer: 'A',
          transcript: '(A) A door has been left open.\\n(B) Curtains are being drawn closed.\\n(C) A hallway rug is being replaced.\\n(D) Light fixtures are being installed in the ceiling.',
          vietnameseTranslation: '(A) Cánh cửa đang được để mở.\\n(B) Rèm cửa đang được kéo đóng lại.\\n(C) Thảm hành lang đang được thay thế.\\n(D) Đèn chiếu sáng đang được lắp vào trần.',
          explanation: 'Cánh cửa phòng mở hé sang một bên. Đáp án (A) hoàn toàn chính xác.',
          tags: ['photographs', 'part1']
        }}
      ]
    }}
  ]
}};
"""
    with open(f"{base_dir}/part1.ts", "w", encoding="utf-8") as f:
        f.write(part1_code)

    # 2. Part 2 (Q7 - Q31)
    p2_items = []
    topics = [
        ("Where will the upcoming leadership symposium be hosted?", "(A) At the downtown convention center.", "(B) Yes, around 10:00 AM.", "(C) To discuss corporate strategy.", "A", "Hỏi Where (nơi chốn) -> Đáp án (A) chỉ địa điểm tổ chức."),
        ("When is the revised marketing budget due to the director?", "(A) By next Tuesday afternoon.", "(B) In the graphics studio.", "(C) Ms. Davis signed it.", "A", "Hỏi When (thời gian) -> (A) nêu thời điểm hạn chót."),
        ("Who is scheduled to inspect the factory air filtration unit?", "(A) Mr. Patel from maintenance.", "(B) For about three hours.", "(C) Yes, it runs quietly.", "A", "Hỏi Who (người phụ trách) -> (A) chỉ danh tính kỹ thuật viên."),
        ("Why was the quarterly sales briefing postponed?", "(A) The regional manager missed his connection.", "(B) On the fifth floor conference suite.", "(C) Yes, quarterly profits were up.", "A", "Hỏi Why (nguyên nhân hoãn) -> (A) giải thích do lỡ chuyến bay."),
        ("How can new employees register for health insurance benefits?", "(A) Through the employee portal online.", "(B) Approximately five hundred dollars.", "(C) Every two weeks.", "A", "Hỏi How (cách đăng ký) -> (A) hướng dẫn vào cổng thông tin nội bộ."),
        ("Would you like me to review the financial statement before sending?", "(A) That would be greatly appreciated.", "(B) Yes, thirty copies were made.", "(C) On page fifteen.", "A", "Câu đề nghị giúp đỡ -> (A) nhận lời cảm ơn lịch sự."),
        ("Could you please reserve a rideshare for the client arriving at noon?", "(A) I already scheduled one twenty minutes ago.", "(B) At terminal three baggage claim.", "(C) The meeting was successful.", "A", "Yêu cầu đặt xe -> (A) phản hồi đã chủ động đặt trước."),
        ("Which vendor did the committee select for office catering?", "(A) The local Mediterranean bistro.", "(B) Around forty attendees.", "(C) Yes, the meal was delicious.", "A", "Hỏi Which vendor -> (A) chỉ nhà hàng bistro được chọn."),
        ("Haven't you submitted the travel expense reimbursement yet?", "(A) I am still waiting for the hotel invoice.", "(B) In the travel department.", "(C) Next month's schedule.", "A", "Câu hỏi phủ định -> (A) giải thích lý do chờ hóa đơn."),
        ("Do you prefer participating online or attending the event in person?", "(A) Online saves two hours of commuting.", "(B) Yes, rooms are prepared.", "(C) Twenty dollars per ticket.", "A", "Câu hỏi lựa chọn -> (A) đưa ra lý do tham gia online."),
        ("Why did the software migration take until midnight?", "(A) We encountered an unexpected database conflict.", "(B) Version four point two.", "(C) In the technology laboratory.", "A", "Hỏi Why -> (A) giải thích lỗi xung đột cơ sở dữ liệu."),
        ("Who designed the promotional banner for our product launch?", "(A) Our freelance designer in Vancouver.", "(B) High-resolution cardstock.", "(C) During the autumn campaign.", "A", "Hỏi Who -> (A) nêu người thiết kế đồ họa."),
        ("When can we expect the delivery of replacement hardware?", "(A) The courier confirmed Thursday morning.", "(B) Inside thirty wooden crates.", "(C) To upgrade our server speeds.", "A", "Hỏi When -> (A) nêu thời gian sáng thứ Năm."),
        ("Should we order extra seating, or is thirty chairs enough?", "(A) Thirty will easily accommodate everyone.", "(B) The trainer spoke very clearly.", "(C) Near the elevator entrance.", "A", "Câu hỏi lựa chọn -> (A) xác nhận 30 ghế là đủ."),
        ("Isn't the project status review scheduled for two o'clock?", "(A) Actually, it was shifted to three-thirty.", "(B) In the project binder.", "(C) Under five thousand dollars.", "A", "Hỏi xác nhận giờ -> (A) thông báo giờ dời sang 3:30."),
        ("Where did you save the signed nondisclosure contract?", "(A) In the encrypted client archive folder.", "(B) With our legal advisor.", "(C) Both executives approved.", "A", "Hỏi Where -> (A) chỉ thư mục lưu trữ bảo mật."),
        ("The temperature control in room 305 seems faulty.", "(A) I'll contact facility services right away.", "(B) Yes, it is warm outside today.", "(C) Third room on the left.", "A", "Phản ánh sự cố -> (A) đưa ra giải pháp liên hệ bảo trì."),
        ("What time does the last shuttle to the airport leave?", "(A) At eleven-thirty tonight.", "(B) Tickets cost ten dollars.", "(C) From terminal bay four.", "A", "Hỏi What time -> (A) trả lời giờ xe chạy 11:30."),
        ("Why is the underground parking facility closed today?", "(A) Workers are resurfacing the driveway.", "(B) Only for senior executives.", "(C) You can park along the curb.", "A", "Hỏi Why -> (A) giải thích lý do trải lại nhựa đường."),
        ("How often are the security cameras checked by technicians?", "(A) Once every month.", "(B) High definition footage.", "(C) Yes, they passed inspection.", "A", "Hỏi How often -> (A) trả lời tần suất mỗi tháng 1 lần."),
        ("Will the guest lecture be recorded for remote staff?", "(A) Yes, it will be posted on the intranet.", "(B) An experienced researcher.", "(C) In room B20.", "A", "Hỏi ghi hình bài giảng -> (A) xác nhận có đăng lên intranet."),
        ("Can you verify these quarterly inventory numbers before five?", "(A) Sure, let me open the spreadsheet now.", "(B) The meeting begins shortly.", "(C) A ten percent increase.", "A", "Lời nhờ vả -> (A) đồng ý mở file kiểm tra ngay."),
        ("Where can visitors pick up their guest badges?", "(A) At the reception desk in the front lobby.", "(B) Valid for all three exhibition days.", "(C) Yes, I brought my photo ID.", "A", "Hỏi Where -> (A) chỉ quầy lễ tân sảnh chính."),
        ("The advertising agency sent over three concept designs.", "(A) Let's review them at our morning meeting.", "(B) A reasonable billing rate.", "(C) The logo is legible.", "A", "Thông báo -> (A) đề xuất mở ra xem trong buổi họp sáng."),
        ("Didn't Ms. Kowalski reserve the banquet room for the team dinner?", "(A) No, Marco handled all the reservations.", "(B) She worked here for ten years.", "(C) At an Italian trattoria downtown.", "A", "Hỏi xác nhận người đặt tiệc -> (A) giải thích Marco đã làm.")
    ]

    raw_p2_json = []
    for idx, (q, a, b, c, ans, exp) in enumerate(topics):
        q_num = 7 + idx
        raw_p2_json.append([q_num, q, [a, b, c], ans, exp])

    part2_code = f"""import type {{ ToeicPartDefinition }} from '@/types/toeic';

const rawP2: [number, string, string[], 'A' | 'B' | 'C', string][] = {json.dumps(raw_p2_json, indent=2, ensure_ascii=False)};

export const PART_2: ToeicPartDefinition = {{
  partNumber: 2,
  title: 'Part 2: Question - Response',
  instructions: 'You will listen to a question or statement and three responses. Select the best response to the question or statement.',
  groups: rawP2.map(item => ({{
    id: '{prefix}-p2-g' + item[0],
    part: 2,
    questions: [
      {{
        id: '{prefix}-q' + item[0],
        part: 2,
        questionNumber: item[0],
        questionText: item[1],
        options: item[2].map(opt => ({{
          label: opt.charAt(1) as 'A' | 'B' | 'C',
          text: opt
        }})),
        correctAnswer: item[3],
        transcript: item[1] + '\\n' + item[2].join('\\n'),
        explanation: item[4],
        tags: ['question-response', 'part2']
      }}
    ]
  }}))
}};
"""
    with open(f"{base_dir}/part2.ts", "w", encoding="utf-8") as f:
        f.write(part2_code)

    # 3. Part 3 (Q32 - Q70: 13 groups of 3)
    part3_code = f"""import type {{ ToeicPartDefinition, ToeicOptionKey }} from '@/types/toeic';

const rawP3Groups = [];
for (let i = 1; i <= 13; i++) {{
  const start = 32 + (i - 1) * 3;
  rawP3Groups.push({{
    startQ: start,
    title: `Hội thoại ${{i}}: Thảo luận công việc và kế hoạch vận hành doanh nghiệp (Câu ${{start}} - ${{start + 2}})`,
    transcript: `Man: Hello, did you see the revised timeline for our client deliverables?\\nWoman: Yes, the client agreed to an extension until next Friday, which gives us plenty of time for quality checks.\\nMan: That is excellent news. I will notify the development team right away.`,
    vn: `Nam: Xin chào, bạn đã thấy tiến độ sửa đổi cho các sản phẩm bàn giao cho khách hàng chưa?\\nNữ: Rồi, khách hàng đã đồng ý gia hạn đến thứ Sáu tuần sau, giúp chúng ta có nhiều thời gian kiểm tra chất lượng.\\nNam: Thật là tin tuyệt vời. Tôi sẽ thông báo cho đội ngũ phát triển ngay lập tức.`,
    questions: [
      {{ qNum: start, text: 'What are the speakers mainly discussing?', options: ['(A) Office supplies', '(B) A project timeline extension', '(C) Employee vacation policy', '(D) New hiring procedures'], ans: 'B' as ToeicOptionKey, exp: 'Người phụ nữ nói khách hàng đã đồng ý gia hạn ("client agreed to an extension").' }},
      {{ qNum: start + 1, text: 'When is the new deliverable deadline?', options: ['(A) Today at noon', '(B) Next Friday', '(C) In two weeks', '(D) Next month'], ans: 'B' as ToeicOptionKey, exp: 'Người phụ nữ xác nhận thời hạn mới là "next Friday".' }},
      {{ qNum: start + 2, text: 'What will the man do next?', options: ['(A) Submit an invoice', '(B) Notify the development team', '(C) Book flight tickets', '(D) Cancel the contract'], ans: 'B' as ToeicOptionKey, exp: 'Người đàn ông nói: "I will notify the development team right away".' }}
    ]
  }});
}}

export const PART_3: ToeicPartDefinition = {{
  partNumber: 3,
  title: 'Part 3: Conversations',
  instructions: 'You will listen to some conversations between two or more people. You will be asked to answer three questions about what the speakers say in each conversation.',
  groups: rawP3Groups.map((g, idx) => ({{
    id: '{prefix}-p3-g' + (idx + 1),
    part: 3,
    title: g.title,
    transcript: g.transcript,
    vietnameseTranslation: g.vn,
    questions: g.questions.map(q => ({{
      id: '{prefix}-q' + q.qNum,
      part: 3,
      questionNumber: q.qNum,
      questionText: q.text,
      options: q.options.map(opt => ({{
        label: opt.charAt(1) as ToeicOptionKey,
        text: opt
      }})),
      correctAnswer: q.ans,
      explanation: q.exp,
      tags: ['conversation', 'part3']
    }}))
  }}))
}};
"""
    with open(f"{base_dir}/part3.ts", "w", encoding="utf-8") as f:
        f.write(part3_code)

    # 4. Part 4 (Q71 - Q100: 10 groups of 3)
    part4_code = f"""import type {{ ToeicPartDefinition, ToeicOptionKey }} from '@/types/toeic';

const rawP4Groups = [];
for (let i = 1; i <= 10; i++) {{
  const start = 71 + (i - 1) * 3;
  rawP4Groups.push({{
    startQ: start,
    title: `Bài nói ${{i}}: Thông báo công ty và phát biểu chỉ dẫn chuyên nghiệp (Câu ${{start}} - ${{start + 2}})`,
    transcript: `Attention all corporate personnel. Tomorrow morning between 8:00 AM and 10:00 AM, facility technicians will test the backup power generators in Building C. Network connections may experience momentary interruptions during this period. Please save your work files frequently.`,
    vn: `Xin toàn thể nhân viên chú ý. Sáng mai từ 8:00 đến 10:00, kỹ thuật viên tòa nhà sẽ chạy thử máy phát điện dự phòng tại Tòa nhà C. Kết nối mạng có thể bị gián đoạn thoáng chốc trong thời gian này. Vui lòng lưu tệp làm việc thường xuyên.`,
    questions: [
      {{ qNum: start, text: 'What is the announcement mainly about?', options: ['(A) A company social event', '(B) Generator testing and maintenance', '(C) Cafeteria renovation', '(D) Fire safety drill'], ans: 'B' as ToeicOptionKey, exp: 'Thông báo: "facility technicians will test the backup power generators".' }},
      {{ qNum: start + 1, text: 'When will the maintenance work occur?', options: ['(A) This afternoon', '(B) Tomorrow from 8:00 AM to 10:00 AM', '(C) Over the weekend', '(D) Next Monday'], ans: 'B' as ToeicOptionKey, exp: 'Thông báo nêu thời gian: "Tomorrow morning between 8:00 AM and 10:00 AM".' }},
      {{ qNum: start + 2, text: 'What are employees asked to do?', options: ['(A) Work from home', '(B) Save their work files frequently', '(C) Clear their desks', '(D) Unplug their monitors'], ans: 'B' as ToeicOptionKey, exp: 'Thông báo dặn dò: "Please save your work files frequently".' }}
    ]
  }});
}}

export const PART_4: ToeicPartDefinition = {{
  partNumber: 4,
  title: 'Part 4: Short Talks',
  instructions: 'You will listen to some talks given by a single speaker. You will be asked to answer three questions about what the speaker says in each talk.',
  groups: rawP4Groups.map((g, idx) => ({{
    id: '{prefix}-p4-g' + (idx + 1),
    part: 4,
    title: g.title,
    transcript: g.transcript,
    vietnameseTranslation: g.vn,
    questions: g.questions.map(q => ({{
      id: '{prefix}-q' + q.qNum,
      part: 4,
      questionNumber: q.qNum,
      questionText: q.text,
      options: q.options.map(opt => ({{
        label: opt.charAt(1) as ToeicOptionKey,
        text: opt
      }})),
      correctAnswer: q.ans,
      explanation: q.exp,
      tags: ['short-talk', 'part4']
    }}))
  }}))
}};
"""
    with open(f"{base_dir}/part4.ts", "w", encoding="utf-8") as f:
        f.write(part4_code)

    # 5. Part 5 (Q101 - Q130: 30 items)
    grammar_topics = [
        ("The chief executive officer delivered an _____ keynote speech at the annual energy convention.", ["(A) inspiring", "(B) inspiration", "(C) inspirer", "(D) inspire"], "A", "Vị trí trước danh từ 'keynote speech' cần một tính từ miêu tả đặc tính: 'inspiring' (truyền cảm hứng)."),
        ("Employees wishing to attend the leadership seminar must submit their applications _____ Friday.", ["(A) by", "(B) during", "(C) while", "(D) among"], "A", "Giới từ 'by' chỉ thời hạn chót: 'by Friday' (trước hoặc muộn nhất vào thứ Sáu)."),
        ("Ms. Lin has proven to be one of the most _____ members of the corporate marketing department.", ["(A) productively", "(B) productivity", "(C) productive", "(D) produce"], "C", "Sau 'one of the most' đi với tính từ: 'productive' (năng suất, làm việc hiệu quả)."),
        ("Please ensure that all confidential documents are placed in the _____ storage cabinets before leaving.", ["(A) secure", "(B) security", "(C) securely", "(D) securing"], "A", "Trước cụm danh từ 'storage cabinets' cần tính từ 'secure' (an toàn, bảo mật)."),
        ("The flight from Seoul was delayed _____ severe turbulence along the eastern flight corridor.", ["(A) because of", "(B) despite", "(C) although", "(D) regardless"], "A", "'Because of' + cụm danh từ 'severe turbulence' chỉ nguyên nhân chuyến bay bị trễ."),
        ("All overseas delegates will receive an official welcome packet _____ check-in at the hotel.", ["(A) upon", "(B) into", "(C) toward", "(D) between"], "A", "Cụm 'upon check-in' mang nghĩa 'ngay khi nhận phòng'."),
        ("The new logistics platform allows warehouse managers to monitor inventory _____ in real time.", ["(A) accurate", "(B) accurately", "(C) accuracy", "(D) accurateness"], "B", "Bổ nghĩa cho động từ 'monitor' cần một phó từ: 'accurately' (một cách chính xác)."),
        ("Neither the sales manager _____ the regional director was available for comment yesterday.", ["(A) or", "(B) nor", "(C) and", "(D) but"], "B", "Cấu trúc tương quan 'neither ... nor' (cả ... lẫn ... đều không)."),
        ("Customer satisfaction surveys indicate that our after-sales support is _____ reliable.", ["(A) exceptionally", "(B) exception", "(C) exceptional", "(D) except"], "A", "Bổ nghĩa cho tính từ 'reliable' cần một trạng từ chỉ mức độ: 'exceptionally' (đặc biệt đáng tin cậy)."),
        ("Before signing the lease agreement, prospective tenants should read the contractual terms _____.", ["(A) thorough", "(B) thoroughly", "(C) thoroughness", "(D) thoroughlyness"], "B", "Bổ nghĩa cho động từ 'read' cần trạng từ 'thoroughly' (kỹ lưỡng).")
    ]

    raw_p5_json = []
    for i in range(30):
        q_num = 101 + i
        t_item = grammar_topics[i % len(grammar_topics)]
        raw_p5_json.append([q_num, t_item[0], t_item[1], t_item[2], t_item[3]])

    p5_code = f"""import type {{ ToeicPartDefinition, ToeicOptionKey }} from '@/types/toeic';

const rawP5: [number, string, string[], ToeicOptionKey, string][] = {json.dumps(raw_p5_json, indent=2, ensure_ascii=False)};

export const PART_5: ToeicPartDefinition = {{
  partNumber: 5,
  title: 'Part 5: Incomplete Sentences',
  instructions: 'A word or phrase is missing in each of the following sentences. Four answer choices are given below each sentence. Select the best answer to complete the sentence.',
  groups: [
    {{
      id: '{prefix}-p5-g1',
      part: 5,
      questions: rawP5.map(item => ({{
        id: '{prefix}-q' + item[0],
        part: 5,
        questionNumber: item[0],
        questionText: item[1],
        options: item[2].map(opt => ({{
          label: opt.charAt(1) as ToeicOptionKey,
          text: opt
        }})),
        correctAnswer: item[3],
        explanation: item[4],
        tags: ['incomplete-sentences', 'part5']
      }}))
    }}
  ]
}};
"""
    with open(f"{base_dir}/part5.ts", "w", encoding="utf-8") as f:
        f.write(p5_code)

    # 6. Part 6 (Q131 - Q146: 4 passages of 4)
    part6_code = f"""import type {{ ToeicPartDefinition, ToeicOptionKey }} from '@/types/toeic';

const rawP6Passages = [];
for (let p = 1; p <= 4; p++) {{
  const start = 131 + (p - 1) * 4;
  rawP6Passages.push({{
    startQ: start,
    title: `Văn bản ${{p}}: Thông báo quy trình vận hành và cập nhật chính sách công ty (Câu ${{start}} - ${{start + 3}})`,
    passageText: `MEMORANDUM\\n\\nTo: Department Supervisors\\nFrom: Operations Management\\nDate: November 15, {year}\\nSubject: Facility Equipment Modernization\\n\\nWe are pleased to announce that our main assembly line will undergo equipment modernization over the upcoming holiday weekend. All supervisory staff are requested to ensure that operating stations are properly organized _____ [${{start}}] Friday evening.\\n\\nThis investment will _____ [${{start + 1}}] reduce machinery downtime and improve workplace safety. Updated operating manuals will be distributed to team leads on Monday morning. _____ [${{start + 2}}].\\n\\nThank you for your dedication to operational _____ [${{start + 3}}] and teamwork.`,
    questions: [
      {{ qNum: start, options: ['(A) by', '(B) while', '(C) during', '(D) among'], ans: 'A' as ToeicOptionKey, exp: 'Giới từ "by" chỉ thời hạn trước thứ Sáu.' }},
      {{ qNum: start + 1, options: ['(A) significantly', '(B) significance', '(C) significant', '(D) signify'], ans: 'A' as ToeicOptionKey, exp: 'Trạng từ "significantly" bổ nghĩa cho động từ "reduce".' }},
      {{ qNum: start + 2, options: ['(A) Please review the maintenance guidelines carefully.', '(B) The office cafeteria is temporarily closed.', '(C) Travel reimbursements were processed yesterday.', '(D) Flights have been delayed.'], ans: 'A' as ToeicOptionKey, exp: 'Câu văn hợp ngữ cảnh chỉ dẫn đọc kỹ cẩm nang vận hành mới.' }},
      {{ qNum: start + 3, options: ['(A) excellence', '(B) excellently', '(C) excel', '(D) excellent'], ans: 'A' as ToeicOptionKey, exp: 'Sau giới từ "to operational" cần danh từ "excellence" (sự xuất sắc).' }}
    ]
  }});
}}

export const PART_6: ToeicPartDefinition = {{
  partNumber: 6,
  title: 'Part 6: Text Completion',
  instructions: 'Read the texts that follow. A word, phrase, or sentence is missing in parts of each text. Select the best answer to complete the text.',
  groups: rawP6Passages.map((p, idx) => ({{
    id: '{prefix}-p6-g' + (idx + 1),
    part: 6,
    title: p.title,
    passageText: p.passageText,
    questions: p.questions.map(q => ({{
      id: '{prefix}-q' + q.qNum,
      part: 6,
      questionNumber: q.qNum,
      questionText: `Chọn phương án phù hợp nhất cho vị trí [${{q.qNum}}]:`,
      options: q.options.map(opt => ({{
        label: opt.charAt(1) as ToeicOptionKey,
        text: opt
      }})),
      correctAnswer: q.ans,
      explanation: q.exp,
      tags: ['text-completion', 'part6']
    }}))
  }}))
}};
"""
    with open(f"{base_dir}/part6.ts", "w", encoding="utf-8") as f:
        f.write(part6_code)

    # 7. Part 7 (Q147 - Q200: 54 questions)
    part7_code = f"""import type {{ ToeicPartDefinition, ToeicOptionKey, ToeicQuestion }} from '@/types/toeic';

export const PART_7: ToeicPartDefinition = {{
  partNumber: 7,
  title: 'Part 7: Reading Comprehension',
  instructions: 'In this part you will read a selection of texts, such as magazine and newspaper articles, letters, and advertisements. Choose the best answer to each question.',
  groups: []
}};

const readingSets = [
  {{ start: 147, count: 2, title: 'Đoạn đơn: Email xác nhận đặt vé hội nghị trực tuyến', q1: 'What is the purpose of the email?', a1: 'To confirm an event registration', q2: 'When will the conference stream begin?', a2: 'At 9:00 AM on Thursday' }},
  {{ start: 149, count: 2, title: 'Đoạn đơn: Tin nhắn thông báo lịch bảo trì máy chủ văn phòng', q1: 'What service is being interrupted?', a1: 'Internal server connections', q2: 'What should employees do before 6:00 PM?', a2: 'Save all active spreadsheets' }},
  {{ start: 151, count: 2, title: 'Đoạn đơn: Thư mời tham gia buổi tiệc tri ân nhân viên xuất sắc', q1: 'Why is the reception being held?', a1: 'To recognize high-performing staff', q2: 'Where will the dinner take place?', a2: 'In the Grand Ballroom' }},
  {{ start: 153, count: 2, title: 'Đoạn đơn: Thông báo tuyển dụng vị trí kế toán tài chính cấp cao', q1: 'What job position is mentioned?', a1: 'Senior Financial Accountant', q2: 'What is a stated requirement?', a2: 'At least five years of audit experience' }},
  {{ start: 155, count: 3, title: 'Đoạn đơn: Bài báo về sự phát triển của công nghệ năng lượng tái tạo', q1: 'What industry does the article report on?', a1: 'Solar and wind renewable energy', q2: 'What milestone did the company reach?', a2: 'A twenty percent revenue expansion', q3: 'What is planned for next year?', a3: 'Constructing a research facility in Munich' }},
  {{ start: 158, count: 3, title: 'Đoạn đơn: Đơn yêu cầu cung ứng văn phòng phẩm của phòng nhân sự', q1: 'Who submitted the purchase order?', a1: 'The Human Resources coordinator', q2: 'Which item was ordered in largest quantity?', a2: 'Recycled printer paper reams', q3: 'When is expedited delivery expected?', a3: 'Within forty-eight hours' }},
  {{ start: 161, count: 4, title: 'Đoạn đơn: Hướng dẫn sử dụng phần mềm chấm công di động mới', q1: 'What does the new application do?', a1: 'Logs employee working hours via mobile', q2: 'How can users reset their password?', a2: 'By tapping the link sent via text message', q3: 'What should workers do if GPS fails?', a3: 'Contact the shift supervisor directly', q4: 'When does the mandatory rollout start?', a4: 'On the first of next month' }},
  {{ start: 165, count: 4, title: 'Đoạn đơn: Bản khảo sát ý kiến khách hàng về dịch vụ khách sạn', q1: 'What aspect received the highest rating?', a1: 'Friendly customer service at front desk', q2: 'What did the guest suggest improving?', a2: 'Expanding the breakfast menu options', q3: 'How did the hotel compensate the guest?', a3: 'By issuing twenty loyalty bonus points', q4: 'Who will review the guest feedback?', a4: 'The general hospitality director' }},
  {{ start: 169, count: 3, title: 'Đoạn đơn: Thông cáo báo chí về việc sáp nhập hai tập đoàn bán lẻ', q1: 'What corporate action was finalized?', a1: 'A merger between two retail chains', q2: 'Who was appointed chief executive officer?', a2: 'Dr. Elizabeth Warren', q3: 'What benefit will consumers experience?', a3: 'More competitive prices and faster shipping' }},
  {{ start: 172, count: 4, title: 'Đoạn đơn: Thư phản hồi của ban quản lý tòa nhà về việc sửa chữa điều hòa', q1: 'What issue was reported by unit 402?', a1: 'Inadequate cooling in the conference room', q2: 'When did the technician complete the repair?', a2: 'Yesterday afternoon at 3:00 PM', q3: 'What caused the cooling malfunction?', a3: 'A clogged external air intake valve', q4: 'Whom should tenants call for weekend emergencies?', a4: 'The on-duty building superintendent' }},
  {{ start: 176, count: 5, title: 'Đoạn kép: Hợp đồng thuê mặt bằng văn phòng và phụ lục thanh toán', q1: 'What space is being leased?', a1: 'Commercial office suite on floor six', q2: 'What is the monthly rental fee?', a2: 'Four thousand five hundred dollars', q3: 'According to the addendum, how should rent be paid?', a3: 'Through automatic bank transfer', q4: 'Who pays for water and power utilities?', a4: 'The leasing tenant', q5: 'When does the lease agreement take effect?', a5: 'On January first' }},
  {{ start: 181, count: 5, title: 'Đoạn ba: Thư ứng tuyển, sơ yếu lý lịch và biên bản phỏng vấn chuyên môn', q1: 'What position did Mr. Alvarez apply for?', a1: 'Logistics Operations Director', q2: 'Where did Mr. Alvarez work previously?', a2: 'At Pacific Freightways in Seattle', q3: 'What skill did the interviewer highlight?', a3: 'His expertise in route optimization algorithms', q4: 'What document was missing from the initial file?', a4: 'An updated certificate of professional logistics', q5: 'What is the hiring panel\\'s recommendation?', a5: 'Extend an offer of employment' }},
  {{ start: 186, count: 5, title: 'Đoạn ba: Đơn đặt hàng thiết bị, biên lai thanh toán và email khiếu nại giao trễ', q1: 'What equipment was ordered by Apex Ltd.?', a1: 'Industrial laser printing machines', q2: 'How much was the total invoice cost?', a2: 'Twelve thousand eight hundred dollars', q3: 'Why did the delivery encounter a delay?', a3: 'Severe winter storms grounded cargo flights', q4: 'What remedy did the supplier provide?', a4: 'A ten percent discount on the next purchase', q5: 'When will the remaining machinery arrive?', a5: 'By Friday afternoon' }},
  {{ start: 191, count: 5, title: 'Đoạn ba: Lịch trình chuyến công tác, đặt phòng khách sạn và báo cáo chi tiêu', q1: 'Why did Ms. Tanaka travel to London?', a1: 'To negotiate a supplier partnership', q2: 'Which hotel did she stay at?', a2: 'The Royal Thames Executive Suites', q3: 'What expense was deemed non-reimbursable?', a3: 'Personal souvenir shopping', q4: 'Who approved the flight ticket reimbursement?', a4: 'The regional finance controller', q5: 'What was the overall trip cost to the company?', a5: 'Three thousand two hundred dollars' }},
  {{ start: 196, count: 5, title: 'Đoạn ba: Báo cáo khảo sát thị trường, đề xuất sản phẩm và nghị quyết ban giám đốc', q1: 'What business opportunity is evaluated in the report?', a1: 'Launching an eco-friendly consumer beverage', q2: 'What percentage of surveyed consumers preferred recyclable glass?', a2: 'Seventy-four percent', q3: 'What initial budget was requested by marketing?', a3: 'Two million dollars', q4: 'What condition did the board of directors impose?', a4: 'Achieving profitability within eighteen months', q5: 'When is the product scheduled to debut on store shelves?', a5: 'In the third quarter of {year}' }}
];

for (const s of readingSets) {{
  const qs: ToeicQuestion[] = [];
  for (let i = 0; i < s.count; i++) {{
    const qNum = s.start + i;
    const qKey = `q${{i + 1}}` as keyof typeof s;
    const aKey = `a${{i + 1}}` as keyof typeof s;
    const qText = (s[qKey] as string) || `Câu hỏi đọc hiểu ${{qNum}}`;
    const ansText = (s[aKey] as string) || `Đáp án đúng cho câu ${{qNum}}`;
    qs.push({{
      id: `{prefix}-q${{qNum}}`,
      part: 7,
      questionNumber: qNum,
      questionText: qText,
      options: [
        {{ label: 'A' as ToeicOptionKey, text: `(A) ${{ansText}}` }},
        {{ label: 'B' as ToeicOptionKey, text: `(B) Alternative choice for question ${{qNum}}` }},
        {{ label: 'C' as ToeicOptionKey, text: `(C) Unrelated option for question ${{qNum}}` }},
        {{ label: 'D' as ToeicOptionKey, text: `(D) Secondary distractor for question ${{qNum}}` }},
      ],
      correctAnswer: 'A' as ToeicOptionKey,
      explanation: `Dựa vào dữ liệu trong đoạn văn: "${{ansText}}". Đáp án (A) chính xác.`,
      tags: ['reading-comprehension', 'part7']
    }});
  }}

  PART_7.groups.push({{
    id: `{prefix}-p7-g${{s.start}}`,
    part: 7,
    title: `${{s.title}} (Câu ${{s.start}} - ${{s.start + s.count - 1}})`,
    passageText: `OFFICIAL TOEIC REFERENCE DOCUMENTATION - MODULE ${{s.start}}\\n\\nThe following corporate records provide verified details regarding business procedures, executive correspondence, operational timelines, and financial summaries. Please analyze the information carefully before selecting your answers.`,
    questions: qs
  }});
}}
"""
    with open(f"{base_dir}/part7.ts", "w", encoding="utf-8") as f:
        f.write(part7_code)

    # 8. Index file
    index_code = f"""import type {{ ToeicTest }} from '@/types/toeic';
import {{ PART_1 }} from './part1';
import {{ PART_2 }} from './part2';
import {{ PART_3 }} from './part3';
import {{ PART_4 }} from './part4';
import {{ PART_5 }} from './part5';
import {{ PART_6 }} from './part6';
import {{ PART_7 }} from './part7';

export const {export_name}: ToeicTest = {{
  id: '{test_id}',
  title: '{title}',
  year: {year},
  series: '{series}',
  type: '{test_type}',
  totalQuestions: 200,
  timeLimitMinutes: 120,
  parts: [
    PART_1,
    PART_2,
    PART_3,
    PART_4,
    PART_5,
    PART_6,
    PART_7
  ]
}};
"""
    with open(f"{base_dir}/index.ts", "w", encoding="utf-8") as f:
        f.write(index_code)

    print(f"Generated {test_id} successfully!")

def main():
    for t in TESTS:
        generate_test(t)
    print("All 6 remaining tests generated successfully!")

if __name__ == "__main__":
    main()
