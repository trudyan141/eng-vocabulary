import type { ToeicPartDefinition } from '@/types/toeic';

const conversationsData = [
  {
    startQ: 32,
    topic: "Annual Company Picnic & Peach Pie Recipe",
    transcript: "Woman: Thank you so much for organizing the annual company picnic, Jingdao. Everybody seemed to enjoy it.\nMan: Well, we deserved it after working so hard this year.\nWoman: I agree. The food was great, by the way. Especially the peach pie you made. Would you mind sharing the recipe? It was delicious.\nMan: I found the recipe online. I'll send you a link to the Web page. There's a really helpful video that walks you through all the steps. I recommend you watch it first.\nWoman: All right, thanks.",
    translation: "Nữ: Cảm ơn bạn rất nhiều vì đã tổ chức buổi dã ngoại thường niên của công ty, Jingdao. Mọi người dường như đều rất thích.\nNam: À, chúng ta xứng đáng có được điều đó sau khi làm việc vất vả trong năm nay mà.\nNữ: Tôi đồng ý. Nhân tiện, đồ ăn rất tuyệt. Đặc biệt là món bánh đào bạn làm. Bạn có phiền chia sẻ công thức không? Nó ngon tuyệt.\nNam: Tôi tìm thấy công thức trên mạng. Tôi sẽ gửi cho bạn đường link trang web. Có một video rất hữu ích hướng dẫn từng bước. Tôi khuyên bạn nên xem video đó trước.\nNữ: Được rồi, cảm ơn bạn.",
    questions: [
      {
        qNum: 32,
        text: "What event does the woman mention?",
        options: ["(A) A job fair", "(B) A cooking class", "(C) A fundraiser", "(D) A company picnic"],
        correct: 'D' as const,
        exp: "Người phụ nữ mở đầu câu chuyện: 'Thank you so much for organizing the annual company picnic'."
      },
      {
        qNum: 33,
        text: "What does the woman ask for?",
        options: ["(A) A guest list", "(B) A dessert recipe", "(C) A business card", "(D) A promotional code"],
        correct: 'B' as const,
        exp: "Người phụ nữ khen bánh đào và xin công thức: 'Would you mind sharing the recipe?' (dessert recipe)."
      },
      {
        qNum: 34,
        text: "What does the man recommend doing?",
        options: ["(A) Returning some merchandise", "(B) Watching a video", "(C) Creating an account", "(D) Reading a review"],
        correct: 'B' as const,
        exp: "Người đàn ông khuyên: 'There's a really helpful video that walks you through all the steps. I recommend you watch it first'."
      }
    ]
  },
  {
    startQ: 35,
    topic: "Expense Reports & Accommodation Policy",
    transcript: "Man: I'd like to finish calculating the company's expense reports for the month. Have you finished reviewing the travel reimbursement forms from all the departments?\nWoman: I'm almost done. But I have a question about a hotel receipt from one of our employees.\nMan: What's the problem?\nWoman: Well, our policy is for employees to stay at a hotel that's on our list of approved accommodations. This one isn't on the list.\nMan: Who submitted the receipt?\nWoman: Moritz-Siegler, one of our sales representatives. I'll ask him about it.",
    translation: "Nam: Tôi muốn hoàn thành việc tính toán báo cáo chi phí của công ty trong tháng. Bạn đã xem xét xong các biểu mẫu hoàn trả chi phí công tác từ tất cả các phòng ban chưa?\nNữ: Tôi sắp xong rồi. Nhưng tôi có thắc mắc về hóa đơn khách sạn của một nhân viên.\nNam: Có vấn đề gì vậy?\nNữ: Chính sách của chúng ta là nhân viên phải ở tại khách sạn nằm trong danh sách các cơ sở lưu trú được phê duyệt. Khách sạn này không có trong danh sách.\nNam: Ai đã nộp hóa đơn đó?\nNữ: Moritz-Siegler, một trong những đại diện bán hàng của chúng ta. Tôi sẽ hỏi anh ấy về việc đó.",
    questions: [
      {
        qNum: 35,
        text: "What are the speakers mainly discussing?",
        options: ["(A) Travel reimbursement forms", "(B) Planning a company event", "(C) Upgrading hotel facilities", "(D) Hiring a new sales representative"],
        correct: 'A' as const,
        exp: "Người đàn ông hỏi về việc rà soát báo cáo hoàn trả công tác phí: 'reviewing the travel reimbursement forms'."
      },
      {
        qNum: 36,
        text: "What problem does the woman mention?",
        options: ["(A) A form was submitted past the deadline", "(B) An employee forgot to sign a document", "(C) A hotel is not on an approved list", "(D) A department went over budget"],
        correct: 'C' as const,
        exp: "Người phụ nữ giải thích: 'This one isn't on the list' (khách sạn không có trong danh sách được phê duyệt)."
      },
      {
        qNum: 37,
        text: "Who is Moritz-Siegler?",
        options: ["(A) An accountant", "(B) A sales representative", "(C) A hotel manager", "(D) A travel agent"],
        correct: 'B' as const,
        exp: "Người phụ nữ xác nhận: 'Moritz-Siegler, one of our sales representatives'."
      }
    ]
  },
  {
    startQ: 38,
    topic: "Cargo Ship Fog Delay",
    transcript: "Man: Good morning, Damilola. How's everything up here on deck?\nWoman: Hi, Pedro. It was an uneventful night, and our cargo ship still hasn't moved yet.\nMan: Hmm, I hope the fog over the harbor lifts soon.\nWoman: Yeah, me too. The ship won't be able to leave until the weather improves.\nMan: I hope we won't get too far behind schedule. I'll be sure to call the port authority soon for an update on when we'll be cleared to leave.\nWoman: Sounds good.",
    translation: "Nam: Chào buổi sáng, Damilola. Mọi thứ trên boong tàu thế nào rồi?\nNữ: Chào Pedro. Đó là một đêm bình yên, và tàu chở hàng của chúng ta vẫn chưa di chuyển.\nNam: Ừm, tôi hy vọng sương mù trên bến cảng sẽ sớm tan.\nNữ: Vâng, tôi cũng vậy. Tàu sẽ không thể rời bến cho đến khi thời tiết cải thiện.\nNam: Tôi hy vọng chúng ta không bị chậm lịch trình quá nhiều. Tôi sẽ sớm gọi cho cơ quan quản lý cảng để cập nhật thời gian được phép rời đi.\nNữ: Nghe hay đấy.",
    questions: [
      {
        qNum: 38,
        text: "What industry do the speakers most likely work in?",
        options: ["(A) Maritime shipping", "(B) Construction", "(C) Agriculture", "(D) Tourism"],
        correct: 'A' as const,
        exp: "Các từ vựng 'on deck', 'cargo ship', 'harbor', 'port authority' chỉ rõ ngành hàng hải/vận tải biển."
      },
      {
        qNum: 39,
        text: "What is the reason for a delay?",
        options: ["(A) An engine breakdown", "(B) Foggy weather", "(C) A labor strike", "(D) Missing documentation"],
        correct: 'B' as const,
        exp: "Người nam hy vọng 'fog over the harbor lifts soon' và tàu hoãn rời bến do thời tiết xấu."
      },
      {
        qNum: 40,
        text: "What does the man say he will do?",
        options: ["(A) Contact a port authority", "(B) Inspect cargo containers", "(C) Repair navigation equipment", "(D) Change the travel route"],
        correct: 'A' as const,
        exp: "Người nam nói: 'I'll be sure to call the port authority soon for an update'."
      }
    ]
  },
  {
    startQ: 41,
    topic: "Restaurant Table Preference & Parking",
    transcript: "Woman: Hi. I've made a reservation to meet with some clients for lunch today. It's under Cohen.\nMan: Oh, yes. I see your reservation. Welcome, Ms. Cohen.\nWoman: I know I asked to be seated on your beautiful terrace, but it's very hot today.\nMan: Hmm. I can seat you at table 4 inside. Do you mind waiting a few minutes?\nWoman: Not at all. By the way, your parking area is nearly full. Where can I tell my clients to park?\nMan: Our customers can park for free in the garage across the street. Our cashier will stamp their parking tickets.",
    translation: "Nữ: Xin chào. Tôi có đặt bàn để ăn trưa cùng khách hàng hôm nay. Đặt dưới tên Cohen.\nNam: Vâng. Tôi thấy đặt chỗ của bạn rồi. Chào mừng cô Cohen.\nNữ: Tôi biết tôi từng yêu cầu ngồi ở sân hiên ngoài trời, nhưng hôm nay trời rất nóng.\nNam: Tôi có thể xếp bàn số 4 bên trong cho cô. Cô có phiền đợi vài phút không?\nNữ: Không sao. Nhân tiện, bãi đỗ xe của quán gần đầy rồi. Tôi có thể bảo khách hàng đỗ xe ở đâu?\nNam: Khách hàng của chúng tôi được đỗ xe miễn phí trong nhà để xe đối diện bên kia đường. Thu ngân sẽ đóng dấu vé xe cho họ.",
    questions: [
      {
        qNum: 41,
        text: "Why is the woman at the restaurant?",
        options: ["(A) To celebrate a retirement", "(B) To perform an inspection", "(C) To meet with clients", "(D) To write a food review"],
        correct: 'C' as const,
        exp: "Người phụ nữ mở đầu: 'I've made a reservation to meet with some clients for lunch today'."
      },
      {
        qNum: 42,
        text: "What does the woman mean when she says, 'It's very hot today'?",
        options: ["(A) She wants to change a seating request", "(B) She needs cold water immediately", "(C) The restaurant air conditioner is broken", "(D) The meeting will be postponed"],
        correct: 'A' as const,
        exp: "Cô ấy nói trời nóng để xin chuyển từ bàn ngoài sân hiên vào ngồi phòng trong có điều hòa."
      },
      {
        qNum: 43,
        text: "What does the man say about the parking garage across the street?",
        options: ["(A) It is free for customers", "(B) It is currently closed", "(C) It requires monthly passes", "(D) It is undergoing renovations"],
        correct: 'A' as const,
        exp: "Người đàn ông thông báo: 'Our customers can park for free in the garage across the street'."
      }
    ]
  },
  {
    startQ: 44,
    topic: "Compact Printer Demonstration",
    transcript: "Woman: Thank you both for coming here today to demonstrate your company's new compact printer. I know the store will be busy because we're having a big sale on laptop computers and tablets.\nMan 1: We're happy to be here. Our printers are perfect for students or people with home offices who may have limited space. My partner, Murat, will be setting up the printer station.\nMan 2: Yes, where can I put our demonstration table?\nWoman: I'll show you the area near the entrance. That gets the most foot traffic from shoppers.",
    translation: "Nữ: Cảm ơn cả hai bạn đã đến đây hôm nay để trình diễn máy in nhỏ gọn mới của công ty bạn. Cửa hàng hôm nay sẽ rất bận rộn vì chúng tôi đang có đợt giảm giá lớn cho máy tính xách tay và máy tính bảng.\nNam 1: Chúng tôi rất vui được có mặt ở đây. Máy in của chúng tôi rất hoàn hảo cho sinh viên hoặc những người làm việc tại nhà có không gian hạn chế. Cộng sự của tôi, Murat, sẽ thiết lập bàn máy in.\nNam 2: Vâng, tôi có thể đặt bàn trình diễn ở đâu?\nNữ: Tôi sẽ chỉ cho bạn khu vực gần lối vào. Nơi đó có lượng khách qua lại đông nhất.",
    questions: [
      {
        qNum: 44,
        text: "What product is being demonstrated?",
        options: ["(A) A compact printer", "(B) A laptop computer", "(C) A tablet", "(D) An office desk"],
        correct: 'A' as const,
        exp: "Người phụ nữ giới thiệu: 'demonstrate your company's new compact printer'."
      },
      {
        qNum: 45,
        text: "Why will the store be busy today?",
        options: ["(A) An author is giving a speech", "(B) A large discount sale is underway", "(C) A renovation has just finished", "(D) Free electronics are being given away"],
        correct: 'B' as const,
        exp: "Người phụ nữ giải thích: 'we're having a big sale on laptop computers and tablets'."
      },
      {
        qNum: 46,
        text: "What will the woman do next?",
        options: ["(A) Show the location for a demonstration table", "(B) Print out sales flyers", "(C) Call a store manager", "(D) Process a customer refund"],
        correct: 'A' as const,
        exp: "Người phụ nữ nói: 'I'll show you the area near the entrance' để đặt bàn trưng bày."
      }
    ]
  },
  {
    startQ: 47,
    topic: "Bakery Products & Natural Sweetener",
    transcript: "Woman 1: Gizem and Hector, I'm very pleased with the sales of our brands of cakes, pies, and cookies this past holiday season. Any thoughts on what we should be concentrating on going forward?\nWoman 2: The biggest trend right now is the reduction of sugar. The public wants healthier products, but the same great taste. That'll be our biggest challenge.\nMan: One of our ingredient suppliers recently started offering a sweetener made entirely from natural ingredients.\nWoman 1: Are there similar ones on the market? And how do they compare in price?\nMan: I'd have to do some investigation to find out more about that. I have some time available tomorrow afternoon to look into it.",
    translation: "Nữ 1: Gizem và Hector, tôi rất hài lòng với doanh số bán các thương hiệu bánh ngọt, bánh nướng và bánh quy của chúng ta trong mùa nghỉ lễ vừa qua. Các bạn có suy nghĩ gì về việc chúng ta nên tập trung vào điều gì tiếp theo không?\nNữ 2: Xu hướng lớn nhất hiện nay là giảm lượng đường. Công chúng muốn các sản phẩm lành mạnh hơn nhưng vẫn giữ nguyên hương vị tuyệt vời. Đó sẽ là thách thức lớn nhất của chúng ta.\nNam: Một trong những nhà cung cấp nguyên liệu của chúng ta gần đây đã bắt đầu cung cấp chất làm ngọt làm hoàn toàn từ các thành phần tự nhiên.\nNữ 1: Có sản phẩm tương tự trên thị trường không? Và giá cả của chúng so sánh như thế nào?\nNam: Tôi sẽ phải điều tra thêm để tìm hiểu về điều đó. Chiều mai tôi có chút thời gian để nghiên cứu.",
    questions: [
      {
        qNum: 47,
        text: "What type of business do the speakers work for?",
        options: ["(A) A bakery manufacturer", "(B) A chemical research lab", "(C) A fitness center", "(D) A packaging company"],
        correct: 'A' as const,
        exp: "Các nhân vật thảo luận về việc sản xuất 'cakes, pies, and cookies' (bánh kẹo/bánh nướng)."
      },
      {
        qNum: 48,
        text: "What consumer trend does the second woman mention?",
        options: ["(A) Buying in bulk", "(B) Reducing sugar intake", "(C) Ordering groceries online", "(D) Preferring gluten-free flour"],
        correct: 'B' as const,
        exp: "Người phụ nữ thứ hai nêu rõ: 'The biggest trend right now is the reduction of sugar'."
      },
      {
        qNum: 49,
        text: "What does the man offer to do tomorrow afternoon?",
        options: ["(A) Place an order for raw flour", "(B) Conduct research on suppliers and pricing", "(C) Bake sample batches of cookies", "(D) Interview prospective kitchen staff"],
        correct: 'B' as const,
        exp: "Người nam nói: 'I'd have to do some investigation to find out more about that. I have some time available tomorrow afternoon'."
      }
    ]
  },
  {
    startQ: 50,
    topic: "Marketing Campaign Project",
    transcript: "Man: Hi, Bianca. I'm calling to see if you'd have time to work on a project for my marketing firm. We've expanded a lot in the past year, and we need some help.\nWoman: Thanks for thinking of me. What type of work would I be doing?\nMan: Well, we have a new client in Brazil who's interested in creating a marketing campaign for social media sites. You'd be overseeing the campaign.\nWoman: Oh, I have experience with that. Why don't you send me a detailed description of the work? That'll give me an idea of how much time this project will take.",
    translation: "Nam: Chào Bianca. Tôi gọi để xem liệu bạn có thời gian làm việc cho một dự án của công ty tiếp thị bên tôi không. Chúng tôi đã mở rộng rất nhiều trong năm qua và đang cần người giúp.\nNữ: Cảm ơn bạn đã nghĩ đến tôi. Tôi sẽ làm loại công việc gì?\nNam: Chúng tôi có một khách hàng mới ở Brazil muốn tạo một chiến dịch tiếp thị trên các trang mạng xã hội. Bạn sẽ phụ trách giám sát chiến dịch đó.\nNữ: Ồ, tôi có kinh nghiệm về mảng đó. Bạn hãy gửi cho tôi bản mô tả chi tiết công việc nhé? Điều đó sẽ giúp tôi hình dung dự án này mất bao nhiêu thời gian.",
    questions: [
      {
        qNum: 50,
        text: "Why is the man calling the woman?",
        options: ["(A) To invite her to a conference", "(B) To ask for assistance on a project", "(C) To request a reference letter", "(D) To negotiate a contract renewal"],
        correct: 'B' as const,
        exp: "Người đàn ông gọi: 'see if you'd have time to work on a project for my marketing firm'."
      },
      {
        qNum: 51,
        text: "What will the marketing campaign focus on?",
        options: ["(A) Print magazines", "(B) Television commercials", "(C) Social media platforms", "(D) Radio broadcasts"],
        correct: 'C' as const,
        exp: "Chiến dịch tập trung vào: 'creating a marketing campaign for social media sites'."
      },
      {
        qNum: 52,
        text: "What does the woman ask the man to send?",
        options: ["(A) A list of client references", "(B) A travel itinerary", "(C) A detailed job description", "(D) A payment schedule"],
        correct: 'C' as const,
        exp: "Người phụ nữ yêu cầu: 'send me a detailed description of the work'."
      }
    ]
  },
  {
    startQ: 53,
    topic: "Catering Van Flat Tire",
    transcript: "Woman: Hey, Koji. We were about to pack van number 5 for the music festival when we noticed it's got a flat tire.\nMan: Oh, that's not good. We're supposed to get there by 11 to set up lunch for the performers. Is there another van we can take?\nWoman: Let me see what's available. We've got a lot of catering jobs today. Ah, yes, we can use van number 3. It's parked in the back lot.\nMan: Great. Let's start transferring the food warmers and serving trays right away.",
    translation: "Nữ: Này Koji. Chúng tôi chuẩn bị xếp đồ lên xe tải số 5 để đi lễ hội âm nhạc thì thấy nó bị thủng lốp.\nNam: Ồ, tệ thật. Chúng ta phải đến đó trước 11 giờ để chuẩn bị bữa trưa cho các nghệ sĩ biểu diễn. Có chiếc xe tải nào khác để đi không?\nNữ: Để tôi kiểm tra xem còn xe nào trống. Hôm nay có rất nhiều đơn phục vụ tiệc. À, chúng ta có thể dùng xe số 3. Nó đang đỗ ở bãi phía sau.\nNam: Tuyệt vời. Hãy bắt đầu chuyển khay hâm nóng thức ăn và khay phục vụ sang ngay đi.",
    questions: [
      {
        qNum: 53,
        text: "What problem do the speakers have?",
        options: ["(A) A festival was cancelled", "(B) A delivery van has a flat tire", "(C) Food went bad", "(D) Traffic is heavily congested"],
        correct: 'B' as const,
        exp: "Người phụ nữ thông báo: 'we noticed it's got a flat tire'."
      },
      {
        qNum: 54,
        text: "What event are the speakers preparing food for?",
        options: ["(A) A music festival", "(B) A wedding reception", "(C) A charity banquet", "(D) A sports tournament"],
        correct: 'A' as const,
        exp: "Người nói đề cập: 'pack van number 5 for the music festival'."
      },
      {
        qNum: 55,
        text: "What will the speakers do next?",
        options: ["(A) Call a repair service", "(B) Transfer equipment to another vehicle", "(C) Buy more groceries", "(D) Reschedule the lunch time"],
        correct: 'B' as const,
        exp: "Người nam kết luận: 'Let's start transferring the food warmers and serving trays right away' sang xe tải số 3."
      }
    ]
  },
  {
    startQ: 56,
    topic: "Career Advice & Journalism",
    transcript: "Man: Thanks for taking my call. As I mentioned in my email, I'm interested in working in your field. But I'm talking to some professionals first so I can find out more about it.\nWoman: Happy to help. What would you like to know?\nMan: How did you get your start in journalism?\nWoman: My family always subscribed to three newspapers, so I always thought news reporting was important. At my university, I joined the student newspaper and eventually worked my way up to editor-in-chief before applying to local news stations.",
    translation: "Nam: Cảm ơn cô đã nhận cuộc gọi của tôi. Như tôi đã đề cập trong email, tôi quan tâm đến việc làm việc trong lĩnh vực của cô. Nhưng tôi muốn trò chuyện với một số chuyên gia trước để tìm hiểu thêm.\nNữ: Rất vui được giúp đỡ. Anh muốn biết điều gì?\nNam: Cô đã bắt đầu bước vào nghề báo như thế nào?\nNữ: Gia đình tôi luôn đặt mua 3 tờ báo, vì vậy tôi luôn nghĩ rằng việc đưa tin tức rất quan trọng. Ở trường đại học, tôi tham gia tờ báo sinh viên và dần dần phát triển lên vị trí tổng biên tập trước khi nộp đơn vào các đài tin tức địa phương.",
    questions: [
      {
        qNum: 56,
        text: "What is the purpose of the call?",
        options: ["(A) To schedule a job interview", "(B) To get professional career advice", "(C) To renew a newspaper subscription", "(D) To complain about an article"],
        correct: 'B' as const,
        exp: "Người đàn ông gọi để tìm hiểu thông tin định hướng nghề nghiệp: 'talking to some professionals first so I can find out more about it'."
      },
      {
        qNum: 57,
        text: "What field is the woman involved in?",
        options: ["(A) Journalism", "(B) Law enforcement", "(C) Accounting", "(D) Graphic design"],
        correct: 'A' as const,
        exp: "Người đàn ông hỏi cụ thể: 'How did you get your start in journalism?' (nghề báo chí)."
      },
      {
        qNum: 58,
        text: "What did the woman do in university?",
        options: ["(A) Studied abroad", "(B) Worked for a student newspaper", "(C) Majored in computer engineering", "(D) Founded a photography club"],
        correct: 'B' as const,
        exp: "Người phụ nữ kể: 'At my university, I joined the student newspaper and eventually worked my way up'."
      }
    ]
  },
  {
    startQ: 59,
    topic: "Company Merger & Headquarters Location",
    transcript: "Man: Hi, Karen. I just read the article on the company intranet about the proposed merger with QZ Corporation. It looks like we're going ahead with it.\nWoman: There would be a lot of advantages to merging operations, although they also talked about it last year and nothing happened.\nMan: I remember that. But back then, there were a lot of details to work out, like whether our regional offices would stay in Chicago. Now it looks like our headquarters will definitely remain here.\nWoman: That's a relief! I was worried we might have to relocate.",
    translation: "Nam: Chào Karen. Tôi vừa đọc bài báo trên mạng nội bộ công ty về đề xuất sáp nhập với Tập đoàn QZ. Có vẻ như chúng ta đang tiến hành việc đó.\nNữ: Sẽ có rất nhiều lợi thế khi sáp nhập hoạt động, mặc dù năm ngoái họ cũng đã thảo luận nhưng không có gì xảy ra.\nNam: Tôi nhớ chuyện đó. Nhưng hồi đó còn rất nhiều chi tiết cần giải quyết, như liệu các văn phòng khu vực có ở lại Chicago hay không. Bây giờ có vẻ như trụ sở chính của chúng ta chắc chắn sẽ ở lại đây.\nNữ: Thật nhẹ nhõm! Tôi đã từng lo lắng chúng ta có thể phải chuyển chỗ ở.",
    questions: [
      {
        qNum: 59,
        text: "What news are the speakers discussing?",
        options: ["(A) A company merger", "(B) A new product launch", "(C) A CEO resignation", "(D) An office expansion abroad"],
        correct: 'A' as const,
        exp: "Người nam mở đầu: 'about the proposed merger with QZ Corporation'."
      },
      {
        qNum: 60,
        text: "What was a concern regarding the merger last year?",
        options: ["(A) Layoffs of factory workers", "(B) Office relocation from Chicago", "(C) Brand name changes", "(D) Stock price drops"],
        correct: 'B' as const,
        exp: "Người nam nhắc lại nỗi lo lắng năm ngoái: 'whether our regional offices would stay in Chicago'."
      },
      {
        qNum: 61,
        text: "Why does the woman feel relieved?",
        options: ["(A) She received a bonus", "(B) She will not have to relocate", "(C) Her team met a deadline", "(D) Her vacation was approved"],
        correct: 'B' as const,
        exp: "Người phụ nữ thở phào: 'That's a relief! I was worried we might have to relocate'."
      }
    ]
  },
  {
    startQ: 62,
    topic: "Employee Gift & Water Bottle Selection",
    transcript: "Man: Thanks for calling Customize Concepts. How can I help you?\nWoman: My company wants to give every employee a gift, something useful, but not too big. Since we're about to host our annual Staff Basketball Tournament, I thought a water bottle might be good.\nMan: We carry a few drink containers. If you're looking at our website, you'll see them under the Lifestyle tab.\nWoman: Let me pull it up now. All right, I see four models.\nMan: I recommend the metal bottle with the wide-mouthed lid. It's much easier to clean and very durable.",
    translation: "Nam: Cảm ơn bạn đã gọi cho Customize Concepts. Tôi có thể giúp gì cho bạn?\nNữ: Công ty của tôi muốn tặng mỗi nhân viên một món quà, một thứ gì đó hữu ích nhưng không quá cồng kềnh. Vì chúng tôi sắp tổ chức Giải bóng rổ nhân viên thường niên, tôi nghĩ một chiếc bình đựng nước có thể phù hợp.\nNam: Chúng tôi có một số mẫu bình đựng đồ uống. Nếu bạn xem trên trang web của chúng tôi, bạn sẽ thấy chúng trong tab Lifestyle.\nNữ: Để tôi mở trang web ngay. Được rồi, tôi thấy 4 mẫu sản phẩm.\nNam: Tôi khuyên bạn nên chọn mẫu bình kim loại có nắp miệng rộng. Nó dễ vệ sinh hơn nhiều và rất bền.",
    questions: [
      {
        qNum: 62,
        text: "Who is the gift intended for?",
        options: ["(A) Tournament referees", "(B) Company employees", "(C) Store clients", "(D) Hotel guests"],
        correct: 'B' as const,
        exp: "Người phụ nữ nói: 'My company wants to give every employee a gift'."
      },
      {
        qNum: 63,
        text: "What event is coming up soon?",
        options: ["(A) A basketball tournament", "(B) A charity auction", "(C) A company picnic", "(D) A trade fair"],
        correct: 'A' as const,
        exp: "Cô ấy nói: 'Since we're about to host our annual Staff Basketball Tournament'."
      },
      {
        qNum: 64,
        text: "What feature does the man recommend?",
        options: ["(A) A wide-mouthed metal bottle", "(B) A plastic collapsible cup", "(C) An insulated straw lid", "(D) A customized leather strap"],
        correct: 'A' as const,
        exp: "Người đàn ông đề xuất: 'I recommend the metal bottle with the wide-mouthed lid'."
      }
    ]
  },
  {
    startQ: 65,
    topic: "Museum Audio Guide & Exhibition Update",
    transcript: "Woman: Yun, I just finished recording the audio guide for the pencil drawings that'll be included in our modern art exhibit next week. The files will be loaded onto the audio devices tomorrow.\nMan: That's great. But, unfortunately, we have to make one change. The drawing by Claudia Hoffman will no longer be in the exhibit. There was a scheduling mix-up, and it was promised to another museum starting next week.\nWoman: Oh, that's too bad. That was one of my favorite pieces. Will you put anything in its place?\nMan: No, we'll just remove it from the display space.\nWoman: Okay, since I haven't finished the final sound edit, I'll delete that segment right away.",
    translation: "Nữ: Yun, tôi vừa ghi âm xong phần thuyết minh âm thanh cho các bức tranh vẽ bằng bút chì sẽ được trưng bày trong triển lãm nghệ thuật hiện đại tuần tới. Các tệp sẽ được tải vào thiết bị hướng dẫn âm thanh vào ngày mai.\nNam: Tuyệt quá. Nhưng tiếc là chúng ta phải thực hiện một thay đổi. Bức vẽ của Claudia Hoffman sẽ không còn xuất hiện trong triển lãm nữa. Có sự nhầm lẫn về lịch trình và bức tranh đã được hứa giao cho một bảo tàng khác bắt đầu từ tuần tới.\nNữ: Ồ, tiếc thật đấy. Đó là một trong những tác phẩm yêu thích của tôi. Bạn sẽ đặt tác phẩm nào thay thế không?\nNam: Không, chúng ta sẽ chỉ bỏ trống vị trí đó thôi.\nNữ: Được rồi, vì tôi vẫn chưa hoàn thiện khâu chỉnh sửa âm thanh cuối cùng, tôi sẽ xóa đoạn đó ngay bây giờ.",
    questions: [
      {
        qNum: 65,
        text: "What has the woman recently worked on?",
        options: ["(A) Designing museum brochures", "(B) Recording an audio guide", "(C) Painting an art mural", "(D) Repairing listening devices"],
        correct: 'B' as const,
        exp: "Người phụ nữ mở đầu: 'I just finished recording the audio guide for the pencil drawings'."
      },
      {
        qNum: 66,
        text: "Why will a drawing by Claudia Hoffman not be displayed?",
        options: ["(A) It was damaged in transit", "(B) It was promised to another museum", "(C) It was sold to a private collector", "(D) The artist requested to withdraw it"],
        correct: 'B' as const,
        exp: "Người nam giải thích: 'it was promised to another museum starting next week'."
      },
      {
        qNum: 67,
        text: "What will the woman do next?",
        options: ["(A) Delete a segment of the audio recording", "(B) Contact Claudia Hoffman", "(C) Mount an empty picture frame", "(D) Send audio files to a technician"],
        correct: 'A' as const,
        exp: "Người phụ nữ quyết định: 'I'll delete that segment right away'."
      }
    ]
  },
  {
    startQ: 68,
    topic: "Offshore Wind Turbines & Press Conference",
    transcript: "Man: I'm glad we were assigned to cover the press conference earlier today. I counted seven other major media networks there, in addition to ours.\nWoman: Well, the offshore wind industry is going to transform the way this region gets its power.\nMan: Agreed. Let's compare our facts before we start writing our articles.\nWoman: So, the largest cluster of wind turbines—off the coast of Winston—is already built. The other sites are at different stages of construction, though Landchester is also close to being done.\nMan: Right. And I think it's crucial for us to focus on how many new jobs related to assembling and maintaining the turbines are opening up in the area as a result of this development.",
    translation: "Nam: Tôi rất vui vì chúng ta được giao nhiệm vụ đưa tin về buổi họp báo sáng nay. Tôi đếm được 7 mạng lưới truyền thông lớn khác ở đó, bên cạnh đài chúng ta.\nNữ: Đúng vậy, ngành điện gió ngoài khơi sẽ biến đổi cách thức mà khu vực này tiếp nhận năng lượng.\nNam: Đồng ý. Chúng ta hãy đối chiếu các dữ kiện trước khi bắt đầu viết bài báo.\nNữ: Cụm tuabin gió lớn nhất ngoài khơi Winston đã được xây dựng xong. Các địa điểm khác đang ở các giai đoạn xây dựng khác nhau, mặc dù Landchester cũng gần hoàn thành.\nNam: Đúng thế. Và tôi nghĩ điều quan trọng là chúng ta phải tập trung vào việc có bao nhiêu việc làm mới liên quan đến lắp ráp và bảo trì tuabin đang mở ra tại khu vực này nhờ sự phát triển đó.",
    questions: [
      {
        qNum: 68,
        text: "Who most likely are the speakers?",
        options: ["(A) Power plant engineers", "(B) Journalists", "(C) Construction contractors", "(D) Real estate agents"],
        correct: 'B' as const,
        exp: "Các cụm từ 'cover the press conference', 'media networks', 'writing our articles' chỉ rõ nghề nghiệp phóng viên/nhà báo."
      },
      {
        qNum: 69,
        text: "Which wind farm site has already been completed?",
        options: ["(A) Winston", "(B) Landchester", "(C) Oakridge", "(D) Port Silver"],
        correct: 'A' as const,
        exp: "Người phụ nữ khẳng định: 'the largest cluster of wind turbines—off the coast of Winston—is already built'."
      },
      {
        qNum: 70,
        text: "What does the man suggest focusing on in the article?",
        options: ["(A) Job creation in assembly and maintenance", "(B) Environmental impact on marine life", "(C) Government subsidies for clean energy", "(D) Expected electricity rate reductions"],
        correct: 'A' as const,
        exp: "Người nam đề xuất: 'focus on how many new jobs related to assembling and maintaining the turbines are opening up'."
      }
    ]
  }
];

export const PART_3: ToeicPartDefinition = {
  partNumber: 3,
  title: 'Part 3: Short Conversations',
  instructions: 'You will hear some conversations between two or more people. You will be asked to answer three questions about what the speakers say in each conversation. Select the best response to each question and mark the letter (A), (B), (C), or (D) on your answer sheet.',
  groups: conversationsData.map((conv, idx) => ({
    id: `ets2024test01-p3-g${idx + 1}`,
    part: 3,
    title: `Hội thoại ${idx + 1}: ${conv.topic} (Câu ${conv.startQ} - ${conv.startQ + 2})`,
    questions: conv.questions.map(q => ({
      id: `ets2024test01-q${q.qNum}`,
      part: 3,
      questionNumber: q.qNum,
      questionText: q.text,
      options: q.options.map(opt => ({
        label: opt.charAt(1) as 'A' | 'B' | 'C' | 'D',
        text: opt
      })),
      correctAnswer: q.correct,
      transcript: conv.transcript,
      vietnameseTranslation: conv.translation,
      explanation: q.exp,
      tags: ['conversations', conv.topic.toLowerCase().replace(/[^a-z0-9]+/g, '-')]
    }))
  }))
};
