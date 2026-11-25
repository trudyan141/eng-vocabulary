import type { ToeicPartDefinition } from '@/types/toeic';

const talksData = [
  {
    startQ: 71,
    topic: "Parking Lot Repaving Notice",
    transcript: "You have reached the information line for the Cranbury management office. On Monday, April 12th, maintenance work will begin to repave the entire parking area adjacent to our building's main entrance. All Cranbury residents must move their vehicles from their designated parking spots before 8:00 A.M. on Monday. Any vehicles still left in place after 8:00 A.M. will be towed at the vehicle owner's expense. A map of alternative parking areas has been mailed to residents and is also posted in the building lobby.",
    translation: "Bạn đã gọi đến đường dây thông tin của văn phòng quản lý Cranbury. Vào thứ Hai, ngày 12 tháng 4, công tác bảo trì sẽ bắt đầu để trải lại toàn bộ mặt đường khu vực đỗ xe liền kề lối vào chính của tòa nhà chúng ta. Tất cả cư dân Cranbury phải di chuyển phương tiện khỏi các vị trí đỗ được chỉ định trước 8:00 sáng thứ Hai. Bất kỳ phương tiện nào còn để lại sau 8:00 sáng sẽ bị kéo đi với chi phí do chủ xe chịu. Bản đồ các khu vực đỗ xe thay thế đã được gửi qua đường bưu điện cho cư dân và cũng được niêm yết tại sảnh tòa nhà.",
    questions: [
      {
        qNum: 71,
        text: "Where does the announcement most likely take place?",
        options: ["(A) At an apartment complex", "(B) At an airport terminal", "(C) At a shopping center", "(D) At a sports stadium"],
        correct: 'A' as const,
        exp: "Thông báo từ ban quản lý khu chung cư gửi tới các cư dân ('residents') về bãi đỗ xe."
      },
      {
        qNum: 72,
        text: "What will happen on Monday, April 12th?",
        options: ["(A) A parking lot will be repaved", "(B) Trash pickup will be delayed", "(C) An elevator will be serviced", "(D) Security gates will be replaced"],
        correct: 'A' as const,
        exp: "Người nói thông báo: 'maintenance work will begin to repave the entire parking area'."
      },
      {
        qNum: 73,
        text: "What are listeners instructed to do before 8:00 A.M.?",
        options: ["(A) Move their vehicles", "(B) Pay a maintenance fee", "(C) Visit the management office", "(D) Return a visitor parking pass"],
        correct: 'A' as const,
        exp: "Thông báo yêu cầu: 'All Cranbury residents must move their vehicles from their designated parking spots before 8:00 A.M.'."
      }
    ]
  },
  {
    startQ: 74,
    topic: "Home Improvement Podcast: Roof Repairs",
    transcript: "Welcome to Your House Works. On today's episode, we'll go over how you can maintain and make minor repairs to the roof of your home. The first thing to do is to invest in a few special tools, like a trowel and crowbar. It's important to choose some that are high quality because you'll use them for many years. With your trowel and some roof cement, you can fix cracked or missing shingles before leaks cause water damage to your ceilings. Next, let's talk about safety precautions before climbing a ladder.",
    translation: "Chào mừng quý vị đến với chương trình Your House Works. Trong tập hôm nay, chúng tôi sẽ hướng dẫn cách quý vị có thể bảo trì và tự sửa chữa nhỏ cho mái nhà của mình. Điều đầu tiên cần làm là đầu tư vào một số dụng cụ chuyên dụng, chẳng hạn như bay xây dựng và xà beng. Điều quan trọng là phải chọn những dụng cụ chất lượng cao vì bạn sẽ sử dụng chúng trong nhiều năm. Với chiếc bay và một ít xi măng chống thấm mái, bạn có thể trám các tấm ngói bị nứt hoặc thiếu trước khi nước rò rỉ gây hư hại cho trần nhà. Tiếp theo, hãy nói về các biện pháp phòng ngừa an toàn trước khi leo lên thang.",
    questions: [
      {
        qNum: 74,
        text: "What is the topic of today's podcast episode?",
        options: ["(A) Landscaping design", "(B) Roof maintenance and repairs", "(C) Installing solar panels", "(D) Painting interior walls"],
        correct: 'B' as const,
        exp: "Người nói mở đầu chủ đề: 'how you can maintain and make minor repairs to the roof of your home'."
      },
      {
        qNum: 75,
        text: "What tool does the speaker recommend using with roof cement?",
        options: ["(A) A trowel", "(B) A hammer", "(C) A drill", "(D) A paintbrush"],
        correct: 'A' as const,
        exp: "Người nói khuyên: 'With your trowel and some roof cement, you can fix cracked or missing shingles'."
      },
      {
        qNum: 76,
        text: "What will the speaker discuss next?",
        options: ["(A) Safety precautions on ladders", "(B) Product warranties", "(C) Local building codes", "(D) Hiring certified contractors"],
        correct: 'A' as const,
        exp: "Người nói chuyển ý: 'Next, let's talk about safety precautions before climbing a ladder'."
      }
    ]
  },
  {
    startQ: 77,
    topic: "Botanical Conservatory Tour",
    transcript: "Welcome, everyone, to the Wallingford Conservatory. As your tour guide today, I'm delighted to show you our world-renowned collection of exotic flowers and tropical plants. Before we begin walking through the rainforest pavilion, I want to remind everyone that world-renowned botanist Samantha Hughes will be giving a special lecture on caring for flowering orchid plants at two o'clock in the community room. Also, Samantha's work is featured in a new documentary film called Orchid Caretakers, which is available for purchase in our conservatory's online gift shop. Let's begin our tour.",
    translation: "Chào mừng mọi người đến với Nhà kính Wallingford. Với tư cách là hướng dẫn viên của quý vị hôm nay, tôi rất vui mừng được giới thiệu bộ sưu tập hoa quý và cây nhiệt đới nổi tiếng thế giới của chúng tôi. Trước khi bắt đầu đi dạo qua khu rừng nhiệt đới, tôi muốn nhắc mọi người rằng nhà thực vật học nổi tiếng thế giới Samantha Hughes sẽ có buổi diễn thuyết đặc biệt về việc chăm sóc cây hoa lan lúc 2 giờ chiều tại phòng sinh hoạt cộng đồng. Ngoài ra, công trình nghiên cứu của Samantha cũng được giới thiệu trong bộ phim tài liệu mới có tựa đề Orchid Caretakers, hiện có bán tại cửa hàng quà lưu niệm trực tuyến của nhà kính chúng tôi. Bây giờ hãy cùng bắt đầu chuyến tham quan.",
    questions: [
      {
        qNum: 77,
        text: "Where is the talk taking place?",
        options: ["(A) At a botanical conservatory", "(B) At an aquarium", "(C) At an art museum", "(D) At a history library"],
        correct: 'A' as const,
        exp: "Hướng dẫn viên mở đầu: 'Welcome, everyone, to the Wallingford Conservatory'."
      },
      {
        qNum: 78,
        text: "Who is Samantha Hughes?",
        options: ["(A) A botanist", "(B) A landscape architect", "(C) A film producer", "(D) A park ranger"],
        correct: 'A' as const,
        exp: "Người nói giới thiệu: 'world-renowned botanist Samantha Hughes'."
      },
      {
        qNum: 79,
        text: "What item can listeners purchase in the online shop?",
        options: ["(A) A documentary film", "(B) A potted orchid", "(C) Gardening gloves", "(D) An exhibition catalog"],
        correct: 'A' as const,
        exp: "Thông báo cho biết: 'documentary film called Orchid Caretakers, which is available for purchase in our conservatory's online gift shop'."
      }
    ]
  },
  {
    startQ: 80,
    topic: "Benefit Concert: Community Center Repairs",
    transcript: "Before the benefit concert begins, I want to thank all of you for supporting the Hillcaster Community Center. As you know, our facilities have been in need of some repairs for quite a while. So far, we've raised 5,000 dollars in ticket sales, but we haven't quite reached our goal yet. So during the concert, I want to encourage you to buy food and drinks from the concession stand. Eighty percent of the proceeds will go to construction at the Hillcaster Community Center. Enjoy the music!",
    translation: "Trước khi buổi hòa nhạc gây quỹ bắt đầu, tôi muốn cảm ơn tất cả quý vị đã ủng hộ Trung tâm Cộng đồng Hillcaster. Như quý vị đã biết, cơ sở vật chất của chúng ta đã cần được sửa chữa trong một thời gian khá dài. Cho đến nay, chúng tôi đã quyên góp được 5.000 đô la từ tiền bán vé, nhưng vẫn chưa đạt được mục tiêu. Vì vậy, trong suốt buổi hòa nhạc, tôi khuyến khích quý vị mua đồ ăn và thức uống tại quầy phục vụ. 80% số tiền thu được sẽ được dành cho việc xây dựng tại Trung tâm Cộng đồng Hillcaster. Chúc quý vị thưởng thức âm nhạc vui vẻ!",
    questions: [
      {
        qNum: 80,
        text: "What event is taking place?",
        options: ["(A) A benefit concert", "(B) A sports competition", "(C) A graduation ceremony", "(D) A film festival"],
        correct: 'A' as const,
        exp: "Người nói mở đầu: 'Before the benefit concert begins'."
      },
      {
        qNum: 81,
        text: "What will the funds raised be used for?",
        options: ["(A) Facility repairs and construction", "(B) Staff training workshops", "(C) Purchasing musical instruments", "(D) Community athletic equipment"],
        correct: 'A' as const,
        exp: "Số tiền quyên góp được sẽ dùng cho 'facilities have been in need of some repairs' và 'construction at the Hillcaster Community Center'."
      },
      {
        qNum: 82,
        text: "What are listeners encouraged to do during the event?",
        options: ["(A) Buy items from the concession stand", "(B) Sign up for volunteer work", "(C) Fill out a feedback survey", "(D) Meet the band members"],
        correct: 'A' as const,
        exp: "Người nói kêu gọi: 'encourage you to buy food and drinks from the concession stand'."
      }
    ]
  },
  {
    startQ: 83,
    topic: "Time Management Workshop for Business Owners",
    transcript: "Thank you all for attending today's workshop. Erina Kimura and I will be conducting the session, and we'll be focusing on using time efficiently as a business owner. Planning and spending your time wisely is a key factor to business success. During the presentation, I'll be referring to documents from the packet you were handed as you arrived. If you don't have one yet, Erina's at the back of the room distributing them. Okay, then, to start off, let's look at the daily scheduling template on page three.",
    translation: "Cảm ơn tất cả quý vị đã tham dự buổi hội thảo hôm nay. Erina Kimura và tôi sẽ chủ trì buổi học này, và chúng tôi sẽ tập trung vào việc sử dụng thời gian hiệu quả với tư cách là chủ doanh nghiệp. Lập kế hoạch và sử dụng thời gian một cách khôn ngoan là yếu tố then chốt dẫn đến thành công trong kinh doanh. Trong suốt bài thuyết trình, tôi sẽ đề cập đến các tài liệu trong tập hồ sơ mà quý vị đã được phát khi đến nơi. Nếu ai chưa có tài liệu, Erina đang ở phía cuối phòng phát tài liệu. Được rồi, để bắt đầu, hãy xem mẫu lịch trình hàng ngày ở trang số ba.",
    questions: [
      {
        qNum: 83,
        text: "Who is the workshop designed for?",
        options: ["(A) Business owners", "(B) University applicants", "(C) Software developers", "(D) Real estate investors"],
        correct: 'A' as const,
        exp: "Người nói nhấn mạnh đối tượng: 'focusing on using time efficiently as a business owner'."
      },
      {
        qNum: 84,
        text: "What will the speakers refer to during the presentation?",
        options: ["(A) A packet of documents", "(B) An online video", "(C) A textbook chapter", "(D) A customer database"],
        correct: 'A' as const,
        exp: "Người thuyết trình cho hay: 'I'll be referring to documents from the packet you were handed as you arrived'."
      },
      {
        qNum: 85,
        text: "Where is Erina Kimura located?",
        options: ["(A) At the back of the room", "(B) In the lobby", "(C) On the stage", "(D) In the registration office"],
        correct: 'A' as const,
        exp: "Người nói chỉ dẫn: 'Erina's at the back of the room distributing them'."
      }
    ]
  },
  {
    startQ: 86,
    topic: "Archaeological Excavation Site",
    transcript: "Good afternoon, visitors. Today we are standing near the eastern excavation trench of the archaeological site. Just last month, our team of researchers uncovered the remains of a fifth-century stone marketplace. This discovery has provided fascinating new insights into ancient trade routes across the Mediterranean. As we walk along the perimeter, please stay behind the safety ropes and do not touch any artifacts. At the end of our tour, we'll visit the on-site laboratory where you can see ceramic pottery being cataloged.",
    translation: "Chào buổi chiều quý khách tham quan. Hôm nay chúng ta đang đứng gần hố khai quật phía đông của di chỉ khảo cổ học. Mới tháng trước, nhóm nghiên cứu của chúng tôi đã phát hiện ra tàn tích của một khu chợ bằng đá thế kỷ thứ năm. Khám phá này đã cung cấp những hiểu biết mới hấp dẫn về các tuyến đường thương mại cổ đại qua Địa Trung Hải. Khi chúng ta đi dọc theo chu vi khu vực, vui lòng đứng sau dây thừng an toàn và không chạm vào bất kỳ hiện vật nào. Vào cuối chuyến tham quan, chúng ta sẽ ghé thăm phòng thí nghiệm tại chỗ, nơi quý vị có thể thấy đồ gốm sứ đang được phân loại.",
    questions: [
      {
        qNum: 86,
        text: "What was recently uncovered at the archaeological site?",
        options: ["(A) A stone marketplace", "(B) A royal palace", "(C) An underground temple", "(D) A defensive fortress"],
        correct: 'A' as const,
        exp: "Hướng dẫn viên thông báo: 'uncovered the remains of a fifth-century stone marketplace'."
      },
      {
        qNum: 87,
        text: "What are visitors asked to do?",
        options: ["(A) Stay behind safety ropes", "(B) Turn off mobile phones", "(C) Wear protective hard hats", "(D) Avoid taking flash photos"],
        correct: 'A' as const,
        exp: "Quy định tham quan: 'please stay behind the safety ropes and do not touch any artifacts'."
      },
      {
        qNum: 88,
        text: "What will visitors see at the on-site laboratory?",
        options: ["(A) Ceramic pottery being cataloged", "(B) Coins being cleaned", "(C) Sculptures being restored", "(D) Digital 3D scans of the site"],
        correct: 'A' as const,
        exp: "Người hướng dẫn cho biết: 'visit the on-site laboratory where you can see ceramic pottery being cataloged'."
      }
    ]
  },
  {
    startQ: 89,
    topic: "Parker Auto Parts Radio Advertising Campaign",
    transcript: "As you all know, our agency has just won an important contract with Parker Auto Parts Company. We'll be developing two 30-second ads for local radio stations to be released next month, and two additional 20-second ads for the following month. Now, I know it's a tight schedule, but this is a priority. The client has actually started trying to work on this internally, so there's a rough ad script we can start editing. Let's open that file now and divide up the tasks.",
    translation: "Như tất cả các bạn đã biết, công ty chúng ta vừa giành được một hợp đồng quan trọng với Công ty Parker Auto Parts. Chúng ta sẽ phát triển hai đoạn quảng cáo dài 30 giây cho các đài phát thanh địa phương để phát sóng vào tháng tới, và thêm hai đoạn quảng cáo 20 giây cho tháng tiếp theo. Tôi biết lịch trình rất gấp, nhưng đây là một ưu tiên hàng đầu. Khách hàng thực tế đã bắt đầu xây dựng nội dung nội bộ rồi, vì vậy đã có sẵn một kịch bản quảng cáo thô mà chúng ta có thể bắt đầu chỉnh sửa. Bây giờ chúng ta hãy mở tệp đó ra và phân chia nhiệm vụ nhé.",
    questions: [
      {
        qNum: 89,
        text: "Who is the agency's new client?",
        options: ["(A) Parker Auto Parts Company", "(B) Kingston Electronics", "(C) Highland Furniture", "(D) Apex Banking Group"],
        correct: 'A' as const,
        exp: "Người nói công bố: 'our agency has just won an important contract with Parker Auto Parts Company'."
      },
      {
        qNum: 90,
        text: "What media will the advertisements be produced for?",
        options: ["(A) Radio stations", "(B) Television networks", "(C) Billboards", "(D) Social media influencers"],
        correct: 'A' as const,
        exp: "Đoạn quảng cáo sẽ được phát trên: 'local radio stations'."
      },
      {
        qNum: 91,
        text: "What does the speaker suggest doing right away?",
        options: ["(A) Editing a rough script provided by the client", "(B) Auditioning voice actors", "(C) Booking studio recording time", "(D) Requesting an advance payment"],
        correct: 'A' as const,
        exp: "Người nói đề xuất: 'there's a rough ad script we can start editing. Let's open that file now'."
      }
    ]
  },
  {
    startQ: 92,
    topic: "Hospital Break Room Nutrition Policy",
    transcript: "Excuse me, nurses. Your attention, please. I've been receiving complaints about the free snacks in the hospital break rooms. Some staff members have noted that healthy options like fruit and yogurt are constantly running out, while sugary processed snacks remain unconsumed. Starting next Monday, our dietary services department will increase our deliveries of fresh fruit baskets and granola bars to each floor's break room. If you have specific dietary suggestions or allergies, please send an email to the wellness committee by Friday.",
    translation: "Xin lỗi các điều dưỡng viên, xin vui lòng chú ý một chút. Tôi đã nhận được các ý kiến phản ánh về đồ ăn nhẹ miễn phí trong các phòng nghỉ của bệnh viện. Một số nhân viên nhận thấy các lựa chọn lành mạnh như trái cây và sữa chua liên tục bị hết, trong khi các món ăn vặt nhiều đường đã qua chế biến lại không ai ăn. Bắt đầu từ thứ Hai tới, bộ phận dịch vụ dinh dưỡng của chúng tôi sẽ tăng cường giao các giỏ trái cây tươi và thanh ngũ cốc granola đến phòng nghỉ của từng tầng. Nếu quý vị có đề xuất chế độ ăn uống cụ thể hoặc bị dị ứng, vui lòng gửi email cho ủy ban chăm sóc sức khỏe trước thứ Sáu.",
    questions: [
      {
        qNum: 92,
        text: "Where do the listeners most likely work?",
        options: ["(A) At a hospital", "(B) At a restaurant", "(C) At a grocery store", "(D) At an electronics store"],
        correct: 'A' as const,
        exp: "Người nói mở đầu gửi thông điệp tới: 'Excuse me, nurses... in the hospital break rooms'."
      },
      {
        qNum: 93,
        text: "What problem was reported about the break rooms?",
        options: ["(A) Healthy snack options run out quickly", "(B) The refrigerator is broken", "(C) The coffee maker needed cleaning", "(D) Trash was not collected"],
        correct: 'A' as const,
        exp: "Phản ánh từ nhân viên: 'healthy options like fruit and yogurt are constantly running out'."
      },
      {
        qNum: 94,
        text: "What should listeners do by Friday?",
        options: ["(A) Send dietary suggestions to a committee", "(B) Clean out their personal lockers", "(C) Sign a new employment contract", "(D) Register for a medical training course"],
        correct: 'A' as const,
        exp: "Người thông báo nhắc: 'If you have specific dietary suggestions or allergies, please send an email to the wellness committee by Friday'."
      }
    ]
  },
  {
    startQ: 95,
    topic: "Lakeville Park Renovation Celebration",
    transcript: "As mayor of Lakeville, I'm pleased to welcome you to the celebration for our town's newly renovated Lakeville Park. There are a lot of new areas to explore, so we've planned a short hike. We'll be walking around the pond and along the renovated walking trail. We'll end our walk on the hill on the north side of the park. There we'll be having some free snacks and ice cream. For those of you taking photos, don't forget to tag the town's social media page so we can share them.",
    translation: "Với tư cách là thị trưởng Lakeville, tôi rất vui mừng chào đón quý vị đến tham dự buổi lễ kỷ niệm Công viên Lakeville vừa được cải tạo của thị trấn chúng ta. Có rất nhiều khu vực mới để khám phá, vì vậy chúng tôi đã lên kế hoạch cho một chuyến đi bộ ngắn. Chúng ta sẽ đi dạo quanh hồ nước và dọc theo con đường đi bộ mới được cải tạo. Chúng ta sẽ kết thúc chuyến đi bộ trên ngọn đồi ở phía bắc của công viên. Tại đó, chúng ta sẽ có đồ ăn nhẹ và kem miễn phí. Đối với những ai chụp ảnh, đừng quên gắn thẻ trang mạng xã hội của thị trấn để chúng tôi có thể chia sẻ lại nhé.",
    questions: [
      {
        qNum: 95,
        text: "Who is giving the speech?",
        options: ["(A) The town mayor", "(B) A construction contractor", "(C) A landscape designer", "(D) A park tour guide"],
        correct: 'A' as const,
        exp: "Người nói giới thiệu chức vụ: 'As mayor of Lakeville'."
      },
      {
        qNum: 96,
        text: "What activity is planned for attendees?",
        options: ["(A) A walk around a pond and walking trail", "(B) A boat race across the lake", "(C) A tree-planting ceremony", "(D) An outdoor film screening"],
        correct: 'A' as const,
        exp: "Kế hoạch cho người tham gia: 'we've planned a short hike. We'll be walking around the pond and along the renovated walking trail'."
      },
      {
        qNum: 97,
        text: "What are attendees asked to do with their photos?",
        options: ["(A) Tag the town's social media page", "(B) Enter a photography contest", "(C) Email them to a local newspaper", "(D) Print them for a town hall display"],
        correct: 'A' as const,
        exp: "Thị trưởng đề nghị: 'don't forget to tag the town's social media page so we can share them'."
      }
    ]
  },
  {
    startQ: 98,
    topic: "Soil Testing for Vegetable Gardens",
    transcript: "Thanks, everyone, for attending today's free public lecture, sponsored by the Springfield Farmers' Association. So, we've received lots of requests for information on growing a vegetable garden. People want to know how to keep their garden healthy and get the vegetables they want. The first thing we recommend is regular soil testing. Since this is September, all soil samples in the next six weeks should be taken from the same depth, as seen on this chart. Oh, and before you leave today, please sign up for our mailing list to stay informed of future lectures.",
    translation: "Cảm ơn mọi người đã tham dự buổi diễn thuyết công cộng miễn phí ngày hôm nay, do Hiệp hội Nông dân Springfield tài trợ. Chúng tôi đã nhận được rất nhiều yêu cầu cung cấp thông tin về cách trồng một vườn rau. Mọi người muốn biết cách giữ cho khu vườn của họ khỏe mạnh và thu hoạch được các loại rau mong muốn. Điều đầu tiên chúng tôi khuyên là phải thường xuyên kiểm tra đất. Vì hiện tại đang là tháng Chín, tất cả các mẫu đất trong sáu tuần tới nên được lấy từ cùng một độ sâu như minh họa trên biểu đồ này. Ồ, và trước khi ra về hôm nay, xin vui lòng đăng ký vào danh sách nhận thư của chúng tôi để cập nhật thông tin về các buổi diễn thuyết trong tương lai.",
    questions: [
      {
        qNum: 98,
        text: "Who is sponsoring the lecture?",
        options: ["(A) Springfield Farmers' Association", "(B) A garden tool manufacturer", "(C) A local university biology department", "(D) An organic supermarket chain"],
        correct: 'A' as const,
        exp: "Người nói cảm ơn đơn vị tài trợ: 'sponsored by the Springfield Farmers' Association'."
      },
      {
        qNum: 99,
        text: "What does the speaker recommend for keeping a vegetable garden healthy?",
        options: ["(A) Regular soil testing", "(B) Installing drip irrigation", "(C) Using chemical pesticides", "(D) Planting seeds earlier in spring"],
        correct: 'A' as const,
        exp: "Lời khuyên đầu tiên của diễn giả: 'The first thing we recommend is regular soil testing'."
      },
      {
        qNum: 100,
        text: "What are attendees asked to do before leaving?",
        options: ["(A) Sign up for a mailing list", "(B) Buy a sample testing kit", "(C) Pick up a complimentary seed packet", "(D) Submit an evaluation form"],
        correct: 'A' as const,
        exp: "Thông báo kết thúc: 'please sign up for our mailing list to stay informed of future lectures'."
      }
    ]
  }
];

export const PART_4: ToeicPartDefinition = {
  partNumber: 4,
  title: 'Part 4: Short Talks',
  instructions: 'You will hear some talks given by a single speaker. You will be asked to answer three questions about what the speaker says in each talk. Select the best response to each question and mark the letter (A), (B), (C), or (D) on your answer sheet.',
  groups: talksData.map((talk, idx) => ({
    id: `ets2024test01-p4-g${idx + 1}`,
    part: 4,
    title: `Bài nói ${idx + 1}: ${talk.topic} (Câu ${talk.startQ} - ${talk.startQ + 2})`,
    questions: talk.questions.map(q => ({
      id: `ets2024test01-q${q.qNum}`,
      part: 4,
      questionNumber: q.qNum,
      questionText: q.text,
      options: q.options.map(opt => ({
        label: opt.charAt(1) as 'A' | 'B' | 'C' | 'D',
        text: opt
      })),
      correctAnswer: q.correct,
      transcript: talk.transcript,
      vietnameseTranslation: talk.translation,
      explanation: q.exp,
      tags: ['short-talks', talk.topic.toLowerCase().replace(/[^a-z0-9]+/g, '-')]
    }))
  }))
};
