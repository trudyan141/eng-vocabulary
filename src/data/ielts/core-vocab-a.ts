export interface IeltsCoreVocabItem {
  word: string;
  topic: string;
  ipa: string;
  meaningVi: string;
  example: string;
  exampleVi: string;
  exampleIpa: string;
}

export const CORE_VOCAB_A: IeltsCoreVocabItem[] = [
  {
    "word": "academic",
    "topic": "Học tập & Ngôn ngữ",
    "ipa": "/ˌækəˈdemik/",
    "meaningVi": "thuộc học thuật",
    "example": "Universities check your academic record before offering a scholarship.",
    "exampleVi": "Các trường đại học kiểm tra hồ sơ học tập của bạn trước khi cấp học bổng.",
    "exampleIpa": "/ˌjunəˈvɝsətiz ˈtʃɛk ˈjɔɹ ˌækəˈdɛmɪk ˈɹɛkɝd ˌbiˈfɔɹ ˈɔfɝɪŋ ˈeɪ ˈskɑɫɝˌʃɪp/"
  },
  {
    "word": "acquire",
    "topic": "Học tập & Ngôn ngữ",
    "ipa": "/əˈkwaiə/",
    "meaningVi": "tiếp thu, đạt được",
    "example": "Living abroad helps students acquire confidence when speaking English.",
    "exampleVi": "Sống ở nước ngoài giúp sinh viên rèn được sự tự tin khi nói tiếng Anh.",
    "exampleIpa": "/ˈɫɪvɪŋ əˈbɹɔd ˈhɛɫps ˈstudənts əˈkwaɪɝ ˈkɑnfədəns ˈhwɛn ˈspikɪŋ ˈɪŋɡɫɪʃ/"
  },
  {
    "word": "analysis",
    "topic": "Học tập & Ngôn ngữ",
    "ipa": "/əˈnæləsis/",
    "meaningVi": "sự phân tích",
    "example": "A quick cost analysis showed that repairing the old bus was cheaper.",
    "exampleVi": "Một phân tích chi phí nhanh cho thấy việc sửa chiếc xe buýt cũ rẻ hơn.",
    "exampleIpa": "/ˈeɪ ˈkwɪk ˈkɑst əˈnæɫəsəs ˈʃoʊd ˈðæt ɹiˈpɛɹɪŋ ˈðə ˈoʊɫd ˈbəs ˈwɑz ˈtʃipɝ/"
  },
  {
    "word": "approach",
    "topic": "Học tập & Ngôn ngữ",
    "ipa": "/əˈprəutʃ/",
    "meaningVi": "cách tiếp cận",
    "example": "My teacher uses a practical approach to explain complex grammar rules.",
    "exampleVi": "Giáo viên của tôi dùng cách tiếp cận thực tế để giải thích các quy tắc ngữ pháp khó.",
    "exampleIpa": "/ˈmaɪ ˈtitʃɝ ˈjusəz ˈeɪ ˈpɹæktəkəɫ əˈpɹoʊtʃ ˈtu ɪksˈpɫeɪn ˈkɑmpɫɛks ˈɡɹæmɝ ˈɹuɫz/"
  },
  {
    "word": "argument",
    "topic": "Học tập & Ngôn ngữ",
    "ipa": "/ˈɑːgjumənt/",
    "meaningVi": "luận điểm, tranh luận",
    "example": "Each paragraph should support your main argument with a clear example.",
    "exampleVi": "Mỗi đoạn văn nên hỗ trợ luận điểm chính của bạn bằng một ví dụ rõ ràng.",
    "exampleIpa": "/ˈitʃ ˈpæɹəˌɡɹæf ˈʃʊd səˈpɔɹt ˈjɔɹ ˈmeɪn ˈɑɹɡjəmənt ˈwɪð ˈeɪ ˈkɫɪɹ ɪɡˈzæmpəɫ/"
  },
  {
    "word": "assess",
    "topic": "Học tập & Ngôn ngữ",
    "ipa": "/əˈses/",
    "meaningVi": "đánh giá",
    "example": "Weekly quizzes help teachers assess how well students understand new topics.",
    "exampleVi": "Các bài kiểm tra nhỏ hàng tuần giúp giáo viên đánh giá mức độ hiểu bài mới của học sinh.",
    "exampleIpa": "/ˈwikɫi ˈkwɪzɪz ˈhɛɫp ˈtitʃɝz əˈsɛs ˈhaʊ ˈwɛɫ ˈstudənts ˌəndɝˈstænd ˈnju ˈtɑpɪks/"
  },
  {
    "word": "assignment",
    "topic": "Học tập & Ngôn ngữ",
    "ipa": "/əˈsainmənt/",
    "meaningVi": "bài tập được giao",
    "example": "I stayed in the library until nine to finish my group assignment.",
    "exampleVi": "Tôi ở lại thư viện đến chín giờ để làm xong bài tập nhóm.",
    "exampleIpa": "/ˈaɪ ˈsteɪd ˈɪn ˈðə ˈɫaɪbɹɛˌɹi ənˈtɪɫ ˈnaɪn ˈtu ˈfɪnɪʃ ˈmaɪ ˈɡɹup əˈsaɪnmənt/"
  },
  {
    "word": "attendance",
    "topic": "Học tập & Ngôn ngữ",
    "ipa": "/əˈtendəns/",
    "meaningVi": "sự tham dự, chuyên cần",
    "example": "Regular attendance in morning lectures keeps you from falling behind.",
    "exampleVi": "Việc đi học đầy đủ các buổi giảng sáng giúp bạn không bị tụt lại phía sau.",
    "exampleIpa": "/ˈɹeɪɡjəɫɝ əˈtɛndəns ˈɪn ˈmɔɹnɪŋ ˈɫɛktʃɝz ˈkips ˈju ˈfɹəm ˈfɑɫɪŋ bɪˈhaɪnd/"
  },
  {
    "word": "concept",
    "topic": "Học tập & Ngôn ngữ",
    "ipa": "/ˈkɒnsept/",
    "meaningVi": "khái niệm",
    "example": "A simple diagram makes this scientific concept much easier to remember.",
    "exampleVi": "Một sơ đồ đơn giản giúp khái niệm khoa học này dễ nhớ hơn nhiều.",
    "exampleIpa": "/ˈeɪ ˈsɪmpəɫ ˈdaɪəˌɡɹæm ˈmeɪks ˈðɪs ˌsaɪənˈtɪfɪk ˈkɑnsɛpt ˈmətʃ ˈiziɝ ˈtu ɹiˈmɛmbɝ/"
  },
  {
    "word": "concentrate",
    "topic": "Học tập & Ngôn ngữ",
    "ipa": "/ˈkɒnsəntreit/",
    "meaningVi": "tập trung",
    "example": "Turning off phone alerts helps me concentrate during evening study sessions.",
    "exampleVi": "Tắt thông báo điện thoại giúp tôi tập trung trong giờ tự học buổi tối.",
    "exampleIpa": "/ˈtɝnɪŋ ˈɔf ˈfoʊn əˈɫɝts ˈhɛɫps ˈmi ˈkɑnsənˌtɹeɪt ˈdɝɪŋ ˈivnɪŋ ˈstədi ˈsɛʃənz/"
  },
  {
    "word": "conclusion",
    "topic": "Học tập & Ngôn ngữ",
    "ipa": "/kənˈkluːʒən/",
    "meaningVi": "kết luận",
    "example": "Your conclusion should summarize your opinion without adding brand new facts.",
    "exampleVi": "Phần kết luận nên tóm tắt quan điểm của bạn mà không thêm thông tin hoàn toàn mới.",
    "exampleIpa": "/ˈjɔɹ kənˈkɫuʒən ˈʃʊd ˈsəmɝˌaɪz ˈjɔɹ əˈpɪnjən wɪˈðaʊt ˈædɪŋ ˈbɹænd ˈnju ˈfæks/"
  },
  {
    "word": "context",
    "topic": "Học tập & Ngôn ngữ",
    "ipa": "/ˈkɒntekst/",
    "meaningVi": "ngữ cảnh, bối cảnh",
    "example": "Reading the whole sentence helps you guess unfamiliar words from context.",
    "exampleVi": "Đọc cả câu giúp bạn đoán nghĩa từ lạ dựa vào ngữ cảnh.",
    "exampleIpa": "/ˈɹɛdɪŋ ˈðə ˈhoʊɫ ˈsɛntəns ˈhɛɫps ˈju ˈɡɛs ˌənfəˈmɪɫjɝ ˈwɝdz ˈfɹəm ˈkɑntɛkst/"
  },
  {
    "word": "creative",
    "topic": "Học tập & Ngôn ngữ",
    "ipa": "/kriːˈeitiv/",
    "meaningVi": "sáng tạo",
    "example": "Joining a school drama club encourages teenagers to express creative ideas.",
    "exampleVi": "Tham gia câu lạc bộ kịch ở trường khuyến khích thanh thiếu niên thể hiện ý tưởng sáng tạo.",
    "exampleIpa": "/ˈdʒɔɪnɪŋ ˈeɪ ˈskuɫ ˈdɹɑmə ˈkɫəb ɛnˈkɝɪdʒɪz ˈtiˌneɪdʒɝz ˈtu ɪksˈpɹɛs kɹiˈeɪtɪv aɪˈdiəz/"
  },
  {
    "word": "critical",
    "topic": "Học tập & Ngôn ngữ",
    "ipa": "/ˈkritikəl/",
    "meaningVi": "phản biện, then chốt",
    "example": "Good readers use critical thinking instead of believing every online headline.",
    "exampleVi": "Người đọc giỏi dùng tư duy phản biện thay vì tin mọi tiêu đề trên mạng.",
    "exampleIpa": "/ˈɡʊd ˈɹidɝz ˈjus ˈkɹɪtɪkəɫ ˈθɪŋkɪŋ ˌɪnˈstɛd ˈəv bɪˈɫivɪŋ ˈɛvɝi ˈɔnˌɫaɪn ˈhɛdˌɫaɪn/"
  },
  {
    "word": "curriculum",
    "topic": "Học tập & Ngôn ngữ",
    "ipa": "/kəˈrikjuləm/",
    "meaningVi": "chương trình giảng dạy",
    "example": "Many high schools have added financial literacy to the national curriculum.",
    "exampleVi": "Nhiều trường trung học đã bổ sung kiến thức tài chính vào chương trình giảng dạy quốc gia.",
    "exampleIpa": "/ˈmɛni ˈhaɪ ˈskuɫz ˈhæv ˈædəd ˌfaɪˈnænʃəɫ ˈɫɪtɝəsi ˈtu ˈðə ˈnæʃənəɫ kɝˈɪkjəɫəm/"
  },
  {
    "word": "debate",
    "topic": "Học tập & Ngôn ngữ",
    "ipa": "/diˈbeit/",
    "meaningVi": "tranh luận",
    "example": "Students held a lively debate about banning smartphones during class hours.",
    "exampleVi": "Học sinh tổ chức một cuộc tranh luận sôi nổi về việc cấm điện thoại trong giờ học.",
    "exampleIpa": "/ˈstudənts ˈhɛɫd ˈeɪ ˈɫaɪvɫi dəˈbeɪt əˈbaʊt ˈbænɪŋ ˈsmɑɹtˌfoʊnz ˈdɝɪŋ ˈkɫæs ˈaʊɝz/"
  },
  {
    "word": "define",
    "topic": "Học tập & Ngôn ngữ",
    "ipa": "/diˈfain/",
    "meaningVi": "định nghĩa",
    "example": "Before writing the essay, define the key terms in your own words.",
    "exampleVi": "Trước khi viết bài luận, hãy định nghĩa các thuật ngữ chính bằng lời của bạn.",
    "exampleIpa": "/ˌbiˈfɔɹ ˈɹaɪtɪŋ ˈðə ˈɛˌseɪ dɪˈfaɪn ˈðə ˈki ˈtɝmz ˈɪn ˈjɔɹ ˈoʊn ˈwɝdz/"
  },
  {
    "word": "demonstrate",
    "topic": "Học tập & Ngôn ngữ",
    "ipa": "/ˈdemənstreit/",
    "meaningVi": "chứng minh, minh họa",
    "example": "This experiment will demonstrate how clean filters remove dust from water.",
    "exampleVi": "Thí nghiệm này sẽ chứng minh cách bộ lọc sạch loại bỏ bụi bẩn khỏi nước.",
    "exampleIpa": "/ˈðɪs ɪkˈspɛɹəmənt ˈwɪɫ ˈdɛmənˌstɹeɪt ˈhaʊ ˈkɫin ˈfɪɫtɝz ɹiˈmuv ˈdəst ˈfɹəm ˈwɔtɝ/"
  },
  {
    "word": "discipline",
    "topic": "Học tập & Ngôn ngữ",
    "ipa": "/ˈdisiplin/",
    "meaningVi": "kỷ luật, ngành học",
    "example": "Learning a new language takes daily discipline more than rare talent.",
    "exampleVi": "Học một ngôn ngữ mới cần kỷ luật hàng ngày hơn là năng khiếu bẩm sinh.",
    "exampleIpa": "/ˈɫɝnɪŋ ˈeɪ ˈnju ˈɫæŋɡwədʒ ˈteɪks ˈdeɪɫi ˈdɪsəpɫən ˈmɔɹ ˈðæn ˈɹɛɹ ˈtæɫənt/"
  },
  {
    "word": "essay",
    "topic": "Học tập & Ngôn ngữ",
    "ipa": "/ˈɛˌseɪ/",
    "meaningVi": "bài luận",
    "example": "She spent two hours planning her essay before typing a single word.",
    "exampleVi": "Cô ấy dành hai tiếng lập dàn ý bài luận trước khi gõ một chữ nào.",
    "exampleIpa": "/ˈʃi ˈspɛnt ˈtu ˈaʊɝz ˈpɫænɪŋ ˈhɝ ˈɛˌseɪ ˌbiˈfɔɹ ˈtaɪpɪŋ ˈeɪ ˈsɪŋɡəɫ ˈwɝd/"
  },
  {
    "word": "formula",
    "topic": "Học tập & Ngôn ngữ",
    "ipa": "/ˈfɒːmjulə/",
    "meaningVi": "công thức",
    "example": "You do not need to memorize every math formula for the reading test.",
    "exampleVi": "Bạn không cần học thuộc lòng mọi công thức toán học cho bài thi đọc.",
    "exampleIpa": "/ˈju ˈdu ˈnɑt ˈnid ˈtu ˈmɛmɝˌaɪz ˈɛvɝi ˈmæθ ˈfɔɹmjəɫə ˈfɔɹ ˈðə ˈɹɛdɪŋ ˈtɛst/"
  },
  {
    "word": "guidance",
    "topic": "Học tập & Ngôn ngữ",
    "ipa": "/ˈgaidns/",
    "meaningVi": "sự hướng dẫn",
    "example": "With clear guidance from her tutor, Maya improved her writing quickly.",
    "exampleVi": "Nhờ sự hướng dẫn rõ ràng từ gia sư, Maya cải thiện kỹ năng viết rất nhanh.",
    "exampleIpa": "/ˈwɪð ˈkɫɪɹ ˈɡaɪdəns ˈfɹəm ˈhɝ ˈtutɝ ˈmaɪə ˌɪmˈpɹuvd ˈhɝ ˈɹaɪtɪŋ ˈkwɪkɫi/"
  },
  {
    "word": "identify",
    "topic": "Học tập & Ngôn ngữ",
    "ipa": "/aiˈdentifai/",
    "meaningVi": "nhận diện, xác định",
    "example": "Underline names and dates first to identify the right paragraph faster.",
    "exampleVi": "Gạch chân tên riêng và ngày tháng trước để xác định đúng đoạn văn nhanh hơn.",
    "exampleIpa": "/ˈəndɝˌɫaɪn ˈneɪmz ˈænd ˈdeɪts ˈfɝst ˈtu aɪˈdɛntəˌfaɪ ˈðə ˈɹaɪt ˈpæɹəˌɡɹæf ˈfæstɝ/"
  },
  {
    "word": "illustrate",
    "topic": "Học tập & Ngôn ngữ",
    "ipa": "/ˈiləstreit/",
    "meaningVi": "minh họa",
    "example": "The speaker told a short story to illustrate her point about teamwork.",
    "exampleVi": "Diễn giả kể một câu chuyện ngắn để minh họa cho luận điểm về làm việc nhóm.",
    "exampleIpa": "/ˈðə ˈspikɝ ˈtoʊɫd ˈeɪ ˈʃɔɹt ˈstɔɹi ˈtu ˈɪɫəˌstɹeɪt ˈhɝ ˈpɔɪnt əˈbaʊt ˈtimˌwɝk/"
  },
  {
    "word": "imitate",
    "topic": "Học tập & Ngôn ngữ",
    "ipa": "/ˈimiteit/",
    "meaningVi": "bắt chước",
    "example": "Beginners often imitate native speakers to improve their rhythm and stress.",
    "exampleVi": "Người mới học thường bắt chước người bản xứ để cải thiện nhịp điệu và trọng âm.",
    "exampleIpa": "/bɪˈɡɪnɝz ˈɔfən ˈɪməˌteɪt ˈneɪtɪv ˈspikɝz ˈtu ˌɪmˈpɹuv ˈðɛɹ ˈɹɪðəm ˈænd ˈstɹɛs/"
  },
  {
    "word": "instruct",
    "topic": "Học tập & Ngôn ngữ",
    "ipa": "/inˈstrʌkt/",
    "meaningVi": "chỉ dẫn, giảng dạy",
    "example": "Trained coaches instruct swimmers on safe breathing before deep water drills.",
    "exampleVi": "Huấn luyện viên chuyên môn hướng dẫn người bơi cách thở an toàn trước bài tập nước sâu.",
    "exampleIpa": "/ˈtɹeɪnd ˈkoʊtʃɪz ˌɪnˈstɹəkt ˈswɪmɝz ˈɑn ˈseɪf ˈbɹiðɪŋ ˌbiˈfɔɹ ˈdip ˈwɔtɝ ˈdɹɪɫz/"
  },
  {
    "word": "journal",
    "topic": "Học tập & Ngôn ngữ",
    "ipa": "/ˈdʒəːnəl/",
    "meaningVi": "tạp chí chuyên ngành",
    "example": "Keeping a daily English journal is a gentle way to practice writing.",
    "exampleVi": "Viết nhật ký tiếng Anh mỗi ngày là cách nhẹ nhàng để luyện viết.",
    "exampleIpa": "/ˈkipɪŋ ˈeɪ ˈdeɪɫi ˈɪŋɡɫɪʃ ˈdʒɝnəɫ ˈɪz ˈeɪ ˈdʒɛnəɫ ˈweɪ ˈtu ˈpɹæktəs ˈɹaɪtɪŋ/"
  },
  {
    "word": "lecture",
    "topic": "Học tập & Ngôn ngữ",
    "ipa": "/ˈlektʃə/",
    "meaningVi": "bài giảng đại học",
    "example": "Nearly two hundred students attended the Monday morning biology lecture.",
    "exampleVi": "Gần hai trăm sinh viên đã tham dự bài giảng sinh học sáng thứ Hai.",
    "exampleIpa": "/ˈnɪɹɫi ˈtu ˈhəndɝd ˈstudənts əˈtɛndɪd ˈðə ˈmənˌdeɪ ˈmɔɹnɪŋ baɪˈɑɫədʒi ˈɫɛktʃɝ/"
  },
  {
    "word": "literacy",
    "topic": "Học tập & Ngôn ngữ",
    "ipa": "/ˈlitərəsi/",
    "meaningVi": "khả năng đọc viết",
    "example": "Free community libraries play a vital role in boosting adult literacy.",
    "exampleVi": "Các thư viện cộng đồng miễn phí đóng vai trò thiết yếu giúp nâng cao khả năng đọc viết cho người lớn.",
    "exampleIpa": "/ˈfɹi kəmˈjunəti ˈɫaɪbɹɛˌɹiz ˈpɫeɪ ˈeɪ ˈvaɪtəɫ ˈɹoʊɫ ˈɪn ˈbustɪŋ ˈædəɫt ˈɫɪtɝəsi/"
  },
  {
    "word": "outline",
    "topic": "Học tập & Ngôn ngữ",
    "ipa": "/ˈautlain/",
    "meaningVi": "dàn ý, phác thảo",
    "example": "Always draft a quick outline so your ideas stay organized under time pressure.",
    "exampleVi": "Luôn phác thảo dàn ý nhanh để ý tưởng mạch lạc khi bị áp lực thời gian.",
    "exampleIpa": "/ˈɔɫˌweɪz ˈdɹæft ˈeɪ ˈkwɪk ˈaʊtˌɫaɪn ˈsoʊ ˈjɔɹ aɪˈdiəz ˈsteɪ ˈɔɹɡəˌnaɪzd ˈəndɝ ˈtaɪm ˈpɹɛʃɝ/"
  },
  {
    "word": "ability",
    "topic": "Đời sống & Giao tiếp",
    "ipa": "/əˈbiliti/",
    "meaningVi": "khả năng, năng lực",
    "example": "Consistent daily practice builds your ability to understand fast conversations.",
    "exampleVi": "Luyện tập đều đặn hàng ngày xây dựng khả năng nghe hiểu hội thoại nhanh.",
    "exampleIpa": "/kənˈsɪstənt ˈdeɪɫi ˈpɹæktəs ˈbɪɫdz ˈjɔɹ əˈbɪɫəˌti ˈtu ˌəndɝˈstænd ˈfæst ˌkɑnvɝˈseɪʃənz/"
  },
  {
    "word": "accurate",
    "topic": "Đời sống & Giao tiếp",
    "ipa": "/ˈækjurət/",
    "meaningVi": "chính xác",
    "example": "Double checking your spelling ensures your form answers remain accurate.",
    "exampleVi": "Kiểm tra lại chính tả giúp đảm bảo đáp án điền biểu mẫu của bạn luôn chính xác.",
    "exampleIpa": "/ˈdəbəɫ ˈtʃɛkɪŋ ˈjɔɹ ˈspɛɫɪŋ ɛnˈʃʊɹz ˈjɔɹ ˈfɔɹm ˈænsɝz ɹiˈmeɪn ˈækjɝət/"
  },
  {
    "word": "adapt",
    "topic": "Đời sống & Giao tiếp",
    "ipa": "/əˈdæpt/",
    "meaningVi": "thích nghi",
    "example": "Students quickly adapt to university life after joining campus clubs.",
    "exampleVi": "Sinh viên nhanh chóng thích nghi với đời sống đại học sau khi tham gia câu lạc bộ.",
    "exampleIpa": "/ˈstudənts ˈkwɪkɫi əˈdæpt ˈtu ˌjunəˈvɝsəti ˈɫaɪf ˈæftɝ ˈdʒɔɪnɪŋ ˈkæmpəs ˈkɫəbz/"
  },
  {
    "word": "advice",
    "topic": "Đời sống & Giao tiếp",
    "ipa": "/ədˈvais/",
    "meaningVi": "lời khuyên",
    "example": "My older brother gave me helpful advice before my first job interview.",
    "exampleVi": "Anh trai tôi đã cho tôi lời khuyên hữu ích trước buổi phỏng vấn việc làm đầu tiên.",
    "exampleIpa": "/ˈmaɪ ˈoʊɫdɝ ˈbɹəðɝ ˈɡeɪv ˈmi ˈhɛɫpfəɫ ædˈvaɪs ˌbiˈfɔɹ ˈmaɪ ˈfɝst ˈdʒɑb ˈɪntɝvˌju/"
  },
  {
    "word": "affect",
    "topic": "Đời sống & Giao tiếp",
    "ipa": "/əˈfekt/",
    "meaningVi": "ảnh hưởng",
    "example": "Lack of sleep can directly affect your focus during a morning exam.",
    "exampleVi": "Thiếu ngủ có thể ảnh hưởng trực tiếp tới sự tập trung trong buổi thi sáng.",
    "exampleIpa": "/ˈɫæk ˈəv ˈsɫip ˈkæn daɪˈɹɛkɫi əˈfɛkt ˈjɔɹ ˈfoʊkəs ˈdɝɪŋ ˈeɪ ˈmɔɹnɪŋ ɪɡˈzæm/"
  },
  {
    "word": "amount",
    "topic": "Đời sống & Giao tiếp",
    "ipa": "/əˈmaunt/",
    "meaningVi": "số lượng, lượng",
    "example": "Drinking the right amount of water keeps you alert through long study hours.",
    "exampleVi": "Uống đủ lượng nước giúp bạn tỉnh táo suốt nhiều giờ học dài.",
    "exampleIpa": "/ˈdɹɪŋkɪŋ ˈðə ˈɹaɪt əˈmaʊnt ˈəv ˈwɔtɝ ˈkips ˈju əˈɫɝt ˈθɹu ˈɫɔŋ ˈstədi ˈaʊɝz/"
  },
  {
    "word": "annual",
    "topic": "Đời sống & Giao tiếp",
    "ipa": "/ˈænjuəl/",
    "meaningVi": "hàng năm",
    "example": "The city holds an annual book fair in the central park every autumn.",
    "exampleVi": "Thành phố tổ chức hội chợ sách thường niên tại công viên trung tâm mỗi mùa thu.",
    "exampleIpa": "/ˈðə ˈsɪti ˈhoʊɫdz ˈæn ˈænjuəɫ ˈbʊk ˈfɛɹ ˈɪn ˈðə ˈsɛntɹəɫ ˈpɑɹk ˈɛvɝi ˈɔtəm/"
  },
  {
    "word": "anxious",
    "topic": "Đời sống & Giao tiếp",
    "ipa": "/ˈæŋʃəs/",
    "meaningVi": "lo âu, băn khoăn",
    "example": "Taking three slow breaths helps calm anxious students before speaking tests.",
    "exampleVi": "Hít thở chậm ba nhịp giúp học sinh đang lo âu bình tĩnh lại trước giờ thi nói.",
    "exampleIpa": "/ˈteɪkɪŋ ˈθɹi ˈsɫoʊ ˈbɹɛθs ˈhɛɫps ˈkɑɫm ˈæŋkʃəs ˈstudənts ˌbiˈfɔɹ ˈspikɪŋ ˈtɛsts/"
  },
  {
    "word": "apply",
    "topic": "Đời sống & Giao tiếp",
    "ipa": "/əˈplai/",
    "meaningVi": "áp dụng, nộp đơn",
    "example": "Many graduates apply for local internships right after finishing final exams.",
    "exampleVi": "Nhiều sinh viên mới tốt nghiệp nộp đơn thực tập ngay sau khi thi xong cuối kỳ.",
    "exampleIpa": "/ˈmɛni ˈɡɹædʒəˌweɪts əˈpɫaɪ ˈfɔɹ ˈɫoʊkəɫ ˈɪntɝnˌʃɪps ˈɹaɪt ˈæftɝ ˈfɪnɪʃɪŋ ˈfaɪnəɫ ɪɡˈzæmz/"
  },
  {
    "word": "arrange",
    "topic": "Đời sống & Giao tiếp",
    "ipa": "/əˈreindʒ/",
    "meaningVi": "sắp xếp",
    "example": "Let us arrange a meeting tomorrow afternoon to review our slides together.",
    "exampleVi": "Hãy sắp xếp một buổi gặp chiều mai để cùng rà soát lại bài thuyết trình.",
    "exampleIpa": "/ˈɫɛt ˈəs ɝˈeɪndʒ ˈeɪ ˈmitɪŋ təˈmɑˌɹoʊ ˌæftɝˈnun ˈtu ˌɹivˈju ˈaʊɝ ˈsɫaɪdz təˈɡɛðɝ/"
  },
  {
    "word": "attempt",
    "topic": "Đời sống & Giao tiếp",
    "ipa": "/əˈtempt/",
    "meaningVi": "nỗ lực, thử sức",
    "example": "Never feel discouraged if your first attempt at a mock test feels tough.",
    "exampleVi": "Đừng bao giờ nản lòng nếu lần thử sức đầu tiên với đề thi thử thấy khó.",
    "exampleIpa": "/ˈnɛvɝ ˈfiɫ dɪˈskɝədʒd ˈɪf ˈjɔɹ ˈfɝst əˈtɛmpt ˈæt ˈeɪ ˈmɑk ˈtɛst ˈfiɫz ˈtəf/"
  },
  {
    "word": "attention",
    "topic": "Đời sống & Giao tiếp",
    "ipa": "/əˈtenʃən/",
    "meaningVi": "sự chú ý",
    "example": "Paying close attention to speaker corrections helps you avoid listening traps.",
    "exampleVi": "Chú ý kỹ khi người nói tự đính chính giúp bạn tránh được bẫy bài nghe.",
    "exampleIpa": "/ˈpeɪɪŋ ˈkɫoʊs əˈtɛnʃən ˈtu ˈspikɝ kɝˈɛkʃənz ˈhɛɫps ˈju əˈvɔɪd ˈɫɪsənɪŋ ˈtɹæps/"
  },
  {
    "word": "attitude",
    "topic": "Đời sống & Giao tiếp",
    "ipa": "/ˈætitjuːd/",
    "meaningVi": "thái độ",
    "example": "A positive attitude turns small mistakes into useful lessons.",
    "exampleVi": "Thái độ tích cực biến những lỗi nhỏ thành bài học hữu ích.",
    "exampleIpa": "/ˈeɪ ˈpɑzətɪv ˈætəˌtud ˈtɝnz ˈsmɔɫ mɪˈsteɪks ˈɪntu ˈjusfəɫ ˈɫɛsənz/"
  },
  {
    "word": "available",
    "topic": "Đời sống & Giao tiếp",
    "ipa": "/əˈveiləbl/",
    "meaningVi": "có sẵn, rảnh rỗi",
    "example": "Fresh study rooms are available on the third floor after six in the evening.",
    "exampleVi": "Các phòng tự học còn trống luôn có sẵn trên tầng ba sau sáu giờ tối.",
    "exampleIpa": "/ˈfɹɛʃ ˈstədi ˈɹumz ˈɑɹ əˈveɪɫəbəɫ ˈɑn ˈðə ˈθɝd ˈfɫɔɹ ˈæftɝ ˈsɪks ˈɪn ˈðə ˈivnɪŋ/"
  },
  {
    "word": "average",
    "topic": "Đời sống & Giao tiếp",
    "ipa": "/ˈævəridʒ/",
    "meaningVi": "trung bình",
    "example": "On average, office workers spend forty minutes commuting each morning.",
    "exampleVi": "Tính trung bình, nhân viên văn phòng mất bốn mươi phút đi làm mỗi sáng.",
    "exampleIpa": "/ˈɑn ˈævɝɪdʒ ˈɔfɪs ˈwɝkɝz ˈspɛnd ˈfɔɹti ˈmɪnəts kəmˈjutɪŋ ˈitʃ ˈmɔɹnɪŋ/"
  },
  {
    "word": "avoid",
    "topic": "Đời sống & Giao tiếp",
    "ipa": "/əˈvɒid/",
    "meaningVi": "tránh né",
    "example": "Leave home early to avoid rush hour delays on the bridge.",
    "exampleVi": "Rời nhà sớm để tránh bị trễ vì tắc đường giờ cao điểm trên cầu.",
    "exampleIpa": "/ˈɫiv ˈhoʊm ˈɝɫi ˈtu əˈvɔɪd ˈɹəʃ ˈaʊɝ dɪˈɫeɪz ˈɑn ˈðə ˈbɹɪdʒ/"
  },
  {
    "word": "balance",
    "topic": "Đời sống & Giao tiếp",
    "ipa": "/ˈbæləns/",
    "meaningVi": "cân bằng",
    "example": "Young parents work hard to balance career goals with family dinners.",
    "exampleVi": "Các bậc cha mẹ trẻ cố gắng cân bằng mục tiêu sự nghiệp với bữa cơm gia đình.",
    "exampleIpa": "/ˈjəŋ ˈpɛɹənts ˈwɝk ˈhɑɹd ˈtu ˈbæɫəns kɝˈɪɹ ˈɡoʊɫz ˈwɪð ˈfæməɫi ˈdɪnɝz/"
  },
  {
    "word": "barely",
    "topic": "Đời sống & Giao tiếp",
    "ipa": "/ˈbeəli/",
    "meaningVi": "vừa đủ, hầu như không",
    "example": "Because of the thick morning fog, drivers could barely see the road signs.",
    "exampleVi": "Vì sương mù buổi sáng dày đặc, tài xế hầu như không thể thấy rõ biển báo đường.",
    "exampleIpa": "/bɪˈkɑz ˈəv ˈðə ˈθɪk ˈmɔɹnɪŋ ˈfɑɡ ˈdɹaɪvɝz ˈkʊd ˈbɛɹɫi ˈsi ˈðə ˈɹoʊd ˈsaɪnz/"
  },
  {
    "word": "benefit",
    "topic": "Đời sống & Giao tiếp",
    "ipa": "/ˈbenifit/",
    "meaningVi": "lợi ích",
    "example": "Regular cycling offers an immediate benefit for both heart health and mood.",
    "exampleVi": "Đạp xe đều đặn mang lại lợi ích tức thì cho cả sức khỏe tim mạch lẫn tâm trạng.",
    "exampleIpa": "/ˈɹeɪɡjəɫɝ ˈsaɪkəɫɪŋ ˈɔfɝz ˈæn ˌɪˈmiˌdiət ˈbɛnəfɪt ˈfɔɹ ˈboʊθ ˈhɑɹt ˈhɛɫθ ˈænd ˈmud/"
  },
  {
    "word": "calendar",
    "topic": "Đời sống & Giao tiếp",
    "ipa": "/ˈkælində/",
    "meaningVi": "lịch trình",
    "example": "Mark exam deadlines clearly on your phone calendar so nothing surprises you.",
    "exampleVi": "Đánh dấu rõ hạn chót thi cử trên lịch điện thoại để không bị bất ngờ.",
    "exampleIpa": "/ˈmɑɹk ɪɡˈzæm ˈdɛdˌɫaɪnz ˈkɫɪɹɫi ˈɑn ˈjɔɹ ˈfoʊn ˈkæɫəndɝ ˈsoʊ ˈnəθɪŋ səˈpɹaɪzɪz ˈju/"
  },
  {
    "word": "candidate",
    "topic": "Đời sống & Giao tiếp",
    "ipa": "/ˈkændideit/",
    "meaningVi": "thí sinh, ứng viên",
    "example": "Every exam candidate must bring a valid passport to the test centre.",
    "exampleVi": "Mỗi thí sinh dự thi phải mang theo hộ chiếu hợp lệ đến trung tâm thi.",
    "exampleIpa": "/ˈɛvɝi ɪɡˈzæm ˈkændədeɪt ˈməst ˈbɹɪŋ ˈeɪ ˈvæɫɪd ˈpæsˌpɔɹt ˈtu ˈðə ˈtɛst ˈsɛntɝ/"
  },
  {
    "word": "category",
    "topic": "Đời sống & Giao tiếp",
    "ipa": "/ˈkætigəri/",
    "meaningVi": "phân loại, hạng mục",
    "example": "Sort your mistake notes by question category to spot weak areas faster.",
    "exampleVi": "Phân loại ghi chú lỗi sai theo từng dạng câu hỏi để phát hiện điểm yếu nhanh hơn.",
    "exampleIpa": "/ˈsɔɹt ˈjɔɹ mɪˈsteɪk ˈnoʊts ˈbaɪ ˈkwɛstʃən ˈkætəˌɡɔɹi ˈtu ˈspɑt ˈwik ˈɛɹiəz ˈfæstɝ/"
  },
  {
    "word": "celebrate",
    "topic": "Đời sống & Giao tiếp",
    "ipa": "/ˈselibreit/",
    "meaningVi": "ăn mừng, kỷ niệm",
    "example": "Friends gathered for a warm dinner to celebrate Nina passing her driving test.",
    "exampleVi": "Bạn bè tụ họp ăn tối ấm cúng để ăn mừng Nina thi đỗ bằng lái xe.",
    "exampleIpa": "/ˈfɹɛndz ˈɡæðɝd ˈfɔɹ ˈeɪ ˈwɔɹm ˈdɪnɝ ˈtu ˈsɛɫəˌbɹeɪt ˈninə ˈpæsɪŋ ˈhɝ ˈdɹaɪvɪŋ ˈtɛst/"
  },
  {
    "word": "challenge",
    "topic": "Đời sống & Giao tiếp",
    "ipa": "/ˈtʃælindʒ/",
    "meaningVi": "thử thách",
    "example": "Speaking for two minutes without stopping is a common challenge for beginners.",
    "exampleVi": "Nói liên tục hai phút không ngắt quãng là thử thách phổ biến với người mới.",
    "exampleIpa": "/ˈspikɪŋ ˈfɔɹ ˈtu ˈmɪnəts wɪˈðaʊt ˈstɑpɪŋ ˈɪz ˈeɪ ˈkɑmən ˈtʃæɫəndʒ ˈfɔɹ bɪˈɡɪnɝz/"
  },
  {
    "word": "charity",
    "topic": "Đời sống & Giao tiếp",
    "ipa": "/ˈtʃæriti/",
    "meaningVi": "từ thiện",
    "example": "Local shops donated unsold winter coats to a neighbourhood charity.",
    "exampleVi": "Các cửa hàng địa phương quyên góp áo khoác mùa đông tồn cho một tổ chức từ thiện gần nhà.",
    "exampleIpa": "/ˈɫoʊkəɫ ˈʃɑps ˈdoʊˌneɪtɪd ənˈsoʊɫd ˈwɪntɝ ˈkoʊts ˈtu ˈeɪ ˈneɪbɝˌhʊd ˈtʃɛɹɪti/"
  },
  {
    "word": "combine",
    "topic": "Đời sống & Giao tiếp",
    "ipa": "/kəmˈbain/",
    "meaningVi": "kết hợp",
    "example": "You can combine short audio stories with walking to build a fun study habit.",
    "exampleVi": "Bạn có thể kết hợp nghe truyện âm thanh ngắn khi đi bộ để tạo thói quen học thú vị.",
    "exampleIpa": "/ˈju ˈkæn ˈkɑmbaɪn ˈʃɔɹt ˈɑdiˌoʊ ˈstɔɹiz ˈwɪð ˈwɔkɪŋ ˈtu ˈbɪɫd ˈeɪ ˈfən ˈstədi ˈhæbət/"
  },
  {
    "word": "confirm",
    "topic": "Đời sống & Giao tiếp",
    "ipa": "/kənˈfəːm/",
    "meaningVi": "xác nhận",
    "example": "The hotel sent an email to confirm our room booking for Friday night.",
    "exampleVi": "Khách sạn đã gửi email xác nhận đặt phòng của chúng tôi vào tối thứ Sáu.",
    "exampleIpa": "/ˈðə hoʊˈtɛɫ ˈsɛnt ˈæn iˈmeɪɫ ˈtu kənˈfɝm ˈaʊɝ ˈɹum ˈbʊkɪŋ ˈfɔɹ ˈfɹaɪˌdeɪ ˈnaɪt/"
  },
  {
    "word": "constant",
    "topic": "Đời sống & Giao tiếp",
    "ipa": "/ˈkɒnstənt/",
    "meaningVi": "liên tục, không đổi",
    "example": "Shops along main avenues deal with constant noise from delivery trucks.",
    "exampleVi": "Các cửa hàng dọc đại lộ chính phải chịu tiếng ồn liên tục từ xe giao hàng.",
    "exampleIpa": "/ˈʃɑps əˈɫɔŋ ˈmeɪn ˈævəˌnuz ˈdiɫ ˈwɪð ˈkɑnstənt ˈnɔɪz ˈfɹəm dɪˈɫɪvɝi ˈtɹəks/"
  },
  {
    "word": "convenient",
    "topic": "Đời sống & Giao tiếp",
    "ipa": "/kənˈviːnjənt/",
    "meaningVi": "thuận tiện",
    "example": "Taking the morning express train is much more convenient than parking downtown.",
    "exampleVi": "Đi tàu nhanh buổi sáng thuận tiện hơn nhiều so với việc tìm chỗ đậu xe trung tâm.",
    "exampleIpa": "/ˈteɪkɪŋ ˈðə ˈmɔɹnɪŋ ɪksˈpɹɛs ˈtɹeɪn ˈɪz ˈmətʃ ˈmɔɹ kənˈvinjənt ˈðæn ˈpɑɹkɪŋ ˈdaʊnˈtaʊn/"
  },
  {
    "word": "routine",
    "topic": "Đời sống & Giao tiếp",
    "ipa": "/ruːˈtiːn/",
    "meaningVi": "thói quen hằng ngày",
    "example": "Adding twenty words to your morning routine builds vocabulary without stress.",
    "exampleVi": "Thêm hai mươi từ mới vào thói quen buổi sáng giúp tăng vốn từ nhẹ nhàng.",
    "exampleIpa": "/ˈædɪŋ ˈtwɛni ˈwɝdz ˈtu ˈjɔɹ ˈmɔɹnɪŋ ɹuˈtin ˈbɪɫdz voʊˈkæbjəˌɫɛɹi wɪˈðaʊt ˈstɹɛs/"
  },
  {
    "word": "absorb",
    "topic": "Môi trường & Tự nhiên",
    "ipa": "/əbˈsɒːb/",
    "meaningVi": "hấp thụ",
    "example": "Deep oceans absorb huge amounts of carbon dioxide and heat from the air.",
    "exampleVi": "Đại dương sâu hấp thụ lượng lớn khí các-bon đi-ô-xít và nhiệt từ không khí.",
    "exampleIpa": "/ˈdip ˈoʊʃənz əbˈzɔɹb ˈhjudʒ əˈmaʊnts ˈəv ˈkɑɹbən daɪˈɑkˌsaɪd ˈænd ˈhit ˈfɹəm ˈðə ˈɛɹ/"
  },
  {
    "word": "agriculture",
    "topic": "Môi trường & Tự nhiên",
    "ipa": "/ˈægrikʌltʃə/",
    "meaningVi": "nông nghiệp",
    "example": "Modern agriculture uses drip watering to save fresh water in dry seasons.",
    "exampleVi": "Nông nghiệp hiện đại dùng tưới nhỏ giọt để tiết kiệm nước ngọt vào mùa khô.",
    "exampleIpa": "/ˈmɑdɝn ˈæɡɹɪˌkəɫtʃɝ ˈjusəz ˈdɹɪp ˈwɔtɝɪŋ ˈtu ˈseɪv ˈfɹɛʃ ˈwɔtɝ ˈɪn ˈdɹaɪ ˈsizənz/"
  },
  {
    "word": "altitude",
    "topic": "Môi trường & Tự nhiên",
    "ipa": "/ˈæltitjuːd/",
    "meaningVi": "độ cao",
    "example": "Mountain climbers walk slowly at high altitude because the air holds less oxygen.",
    "exampleVi": "Người leo núi bước chậm ở độ cao lớn vì không khí loãng oxy hơn.",
    "exampleIpa": "/ˈmaʊntən ˈkɫaɪmɝz ˈwɑk ˈsɫoʊɫi ˈæt ˈhaɪ ˈæɫtəˌtud bɪˈkɑz ˈðə ˈɛɹ ˈhoʊɫdz ˈɫɛs ˈɑksədʒən/"
  },
  {
    "word": "atmosphere",
    "topic": "Môi trường & Tự nhiên",
    "ipa": "/ˈætməsfiə/",
    "meaningVi": "bầu khí quyển",
    "example": "Trees help clean the atmosphere by trapping dust and releasing oxygen.",
    "exampleVi": "Cây xanh giúp làm sạch bầu khí quyển bằng cách giữ bụi và nhả oxy.",
    "exampleIpa": "/ˈtɹiz ˈhɛɫp ˈkɫin ˈðə ˈætməsˌfɪɹ ˈbaɪ ˈtɹæpɪŋ ˈdəst ˈænd ɹiˈɫisɪŋ ˈɑksədʒən/"
  },
  {
    "word": "climate",
    "topic": "Môi trường & Tự nhiên",
    "ipa": "/ˈklaimit/",
    "meaningVi": "khí hậu",
    "example": "Warm coastal regions enjoy a mild climate throughout most of the year.",
    "exampleVi": "Các vùng ven biển ấm áp có khí hậu ôn hòa suốt phần lớn năm.",
    "exampleIpa": "/ˈwɔɹm ˈkoʊstəɫ ˈɹidʒənz ˌɛnˈdʒɔɪ ˈeɪ ˈmaɪɫd ˈkɫaɪmət θɹuˈaʊt ˈmoʊs ˈəv ˈðə ˈjɪɹ/"
  },
  {
    "word": "collapse",
    "topic": "Môi trường & Tự nhiên",
    "ipa": "/kəˈlæps/",
    "meaningVi": "sụp đổ, suy sụp",
    "example": "Heavy winter snow caused the roof of the old barn to collapse.",
    "exampleVi": "Tuyết mùa đông dày nặng đã khiến mái nhà kho cũ bị sập.",
    "exampleIpa": "/ˈhɛvi ˈwɪntɝ ˈsnoʊ ˈkɑzd ˈðə ˈɹuf ˈəv ˈðə ˈoʊɫd ˈbɑɹn ˈtu kəˈɫæps/"
  },
  {
    "word": "conservation",
    "topic": "Môi trường & Tự nhiên",
    "ipa": "/ˌkɒnsəˈveiʃən/",
    "meaningVi": "sự bảo tồn",
    "example": "Coastal volunteers support turtle conservation by keeping nesting beaches dark at night.",
    "exampleVi": "Tình nguyện viên ven biển hỗ trợ bảo tồn rùa bằng cách giữ bãi biển đẻ trứng tối vào ban đêm.",
    "exampleIpa": "/ˈkoʊstəɫ ˌvɑɫənˈtɪɹz səˈpɔɹt ˈtɝtəɫ ˌkɑnsɝˈveɪʃən ˈbaɪ ˈkipɪŋ ˈnɛstɪŋ ˈbitʃəz ˈdɑɹk ˈæt ˈnaɪt/"
  },
  {
    "word": "coral",
    "topic": "Môi trường & Tự nhiên",
    "ipa": "/ˈkɒrəl/",
    "meaningVi": "san hô",
    "example": "Rising sea temperatures hurt colourful coral reefs along tropical coastlines.",
    "exampleVi": "Nhiệt độ nước biển tăng làm tổn hại các rạn san hô rực rỡ dọc bờ biển nhiệt đới.",
    "exampleIpa": "/ˈɹaɪzɪŋ ˈsi ˈtɛmpɝətʃɝz ˈhɝt kˈʌləfəl ˈkɔɹəɫ ˈɹifs əˈɫɔŋ ˈtɹɑpɪkəɫ ˈkoʊstˌɫaɪnz/"
  },
  {
    "word": "crude",
    "topic": "Môi trường & Tự nhiên",
    "ipa": "/kruːd/",
    "meaningVi": "thô (dầu thô)",
    "example": "Ships carry crude oil across oceans before factories turn it into petrol.",
    "exampleVi": "Tàu chở dầu thô vượt đại dương trước khi nhà máy tinh chế thành xăng.",
    "exampleIpa": "/ˈʃɪps ˈkæɹi ˈkɹud ˈɔɪɫ əˈkɹɔs ˈoʊʃənz ˌbiˈfɔɹ ˈfæktɝiz ˈtɝn ˈɪt ˈɪntu ˈpɛtɹoʊɫ/"
  },
  {
    "word": "damage",
    "topic": "Môi trường & Tự nhiên",
    "ipa": "/ˈdæmidʒ/",
    "meaningVi": "thiệt hại, hư hại",
    "example": "Strong autumn storms often cause severe damage to wooden coastal piers.",
    "exampleVi": "Những cơn bão mùa thu mạnh thường gây thiệt hại nặng cho cầu tàu gỗ ven biển.",
    "exampleIpa": "/ˈstɹɔŋ ˈɔtəm ˈstɔɹmz ˈɔfən ˈkɑz səˈvɪɹ ˈdæmədʒ ˈtu ˈwʊdən ˈkoʊstəɫ ˈpɪɹz/"
  },
  {
    "word": "decade",
    "topic": "Môi trường & Tự nhiên",
    "ipa": "/ˈdekeid/",
    "meaningVi": "thập kỷ (10 năm)",
    "example": "Over the past decade, home solar panels have become far cheaper to install.",
    "exampleVi": "Trong một thập kỷ qua, pin mặt trời lắp mái nhà đã rẻ hơn nhiều.",
    "exampleIpa": "/ˈoʊvɝ ˈðə ˈpæst ˈdɛkeɪd ˈhoʊm ˈsoʊɫɝ ˈpænəɫz ˈhæv bɪˈkəm ˈfɑɹ ˈtʃipɝ ˈtu ˌɪnˈstɔɫ/"
  },
  {
    "word": "decline",
    "topic": "Môi trường & Tự nhiên",
    "ipa": "/diˈklain/",
    "meaningVi": "suy giảm",
    "example": "Bird numbers continue to decline when wetland habitats disappear for new roads.",
    "exampleVi": "Số lượng chim tiếp tục suy giảm khi môi trường đất ngập nước biến mất để làm đường mới.",
    "exampleIpa": "/ˈbɝd ˈnəmbɝz kənˈtɪnju ˈtu dɪˈkɫaɪn ˈhwɛn ˈwɛtˌɫænd ˈhæbəˌtæts ˌdɪsəˈpiɹ ˈfɔɹ ˈnju ˈɹoʊdz/"
  },
  {
    "word": "drought",
    "topic": "Môi trường & Tự nhiên",
    "ipa": "/draut/",
    "meaningVi": "hạn hán",
    "example": "A long summer drought forced rural villages to share water from deep wells.",
    "exampleVi": "Đợt hạn hán mùa hè kéo dài buộc các làng nông thôn phải chia sẻ nước giếng sâu.",
    "exampleIpa": "/ˈeɪ ˈɫɔŋ ˈsəmɝ ˈdɹaʊt ˈfɔɹst ˈɹʊɹəɫ ˈvɪɫədʒəz ˈtu ˈʃɛɹ ˈwɔtɝ ˈfɹəm ˈdip ˈwɛɫz/"
  },
  {
    "word": "ecology",
    "topic": "Môi trường & Tự nhiên",
    "ipa": "/iːˈkɒlədʒi/",
    "meaningVi": "sinh thái học",
    "example": "College students visited a coastal marsh to study local bird ecology.",
    "exampleVi": "Sinh viên đại học tới đầm lầy ven biển để nghiên cứu sinh thái học loài chim bản địa.",
    "exampleIpa": "/ˈkɑɫɪdʒ ˈstudənts ˈvɪzɪtɪd ˈeɪ ˈkoʊstəɫ ˈmɑɹʃ ˈtu ˈstədi ˈɫoʊkəɫ ˈbɝd iˈkɑɫədʒi/"
  },
  {
    "word": "ecosystem",
    "topic": "Môi trường & Tự nhiên",
    "ipa": "/ˈiːkəuˌsistəm/",
    "meaningVi": "hệ sinh thái",
    "example": "Protecting bees helps keep the entire forest food ecosystem healthy.",
    "exampleVi": "Bảo vệ loài ong giúp giữ cho toàn bộ hệ sinh thái thực phẩm rừng khỏe mạnh.",
    "exampleIpa": "/pɹəˈtɛktɪŋ ˈbiz ˈhɛɫps ˈkip ˈðə ɪnˈtaɪɝ ˈfɔɹəst ˈfud ˈikoʊˌsɪstəm ˈhɛɫθi/"
  },
  {
    "word": "emission",
    "topic": "Môi trường & Tự nhiên",
    "ipa": "/iˈmiʃən/",
    "meaningVi": "sự phát thải, khí thải",
    "example": "Switching from coal to wind power cuts greenhouse gas emission sharply.",
    "exampleVi": "Chuyển từ than sang điện gió giúp cắt giảm mạnh lượng phát thải khí nhà kính.",
    "exampleIpa": "/ˈswɪtʃɪŋ ˈfɹəm ˈkoʊɫ ˈtu ˈwaɪnd ˈpaʊɝ ˈkəts ˈɡɹinˌhaʊs ˈɡæs ɪˈmɪʃən ˈʃɑɹpɫi/"
  },
  {
    "word": "environment",
    "topic": "Môi trường & Tự nhiên",
    "ipa": "/inˈvairənmənt/",
    "meaningVi": "môi trường",
    "example": "Bringing your own cloth bag helps protect the marine environment from plastic.",
    "exampleVi": "Mang theo túi vải riêng giúp bảo vệ môi trường biển khỏi rác nhựa.",
    "exampleIpa": "/ˈbɹɪŋɪŋ ˈjɔɹ ˈoʊn ˈkɫɔθ ˈbæɡ ˈhɛɫps pɹəˈtɛkt ˈðə mɝˈin ɪnˈvaɪɹənmənt ˈfɹəm ˈpɫæstɪk/"
  },
  {
    "word": "erosion",
    "topic": "Môi trường & Tự nhiên",
    "ipa": "/iˈrəuʒən/",
    "meaningVi": "xói mòn",
    "example": "Planting trees along steep riverbanks stops soil erosion during heavy rain.",
    "exampleVi": "Trồng cây dọc bờ sông dốc ngăn xói mòn đất khi mưa lớn.",
    "exampleIpa": "/ˈpɫæntɪŋ ˈtɹiz əˈɫɔŋ ˈstip ɹˈɪvəbˌæŋks ˈstɑps ˈsɔɪɫ ɪˈɹoʊʒən ˈdɝɪŋ ˈhɛvi ˈɹeɪn/"
  },
  {
    "word": "extinct",
    "topic": "Môi trường & Tự nhiên",
    "ipa": "/ikˈstiŋkt/",
    "meaningVi": "tuyệt chủng",
    "example": "Conservation laws work to keep rare island birds from becoming extinct.",
    "exampleVi": "Luật bảo tồn hoạt động nhằm giữ cho các loài chim đảo quý hiếm không bị tuyệt chủng.",
    "exampleIpa": "/ˌkɑnsɝˈveɪʃən ˈɫɔz ˈwɝk ˈtu ˈkip ˈɹɛɹ ˈaɪɫənd ˈbɝdz ˈfɹəm bɪˈkəmɪŋ ɪkˈstɪŋkt/"
  },
  {
    "word": "fertile",
    "topic": "Môi trường & Tự nhiên",
    "ipa": "/ˈfəːtail/",
    "meaningVi": "màu mỡ",
    "example": "River floods once left fertile mud across valley farms every spring.",
    "exampleVi": "Lũ sông xưa kia để lại lớp phù sa màu mỡ trên các trang trại thung lũng mỗi mùa xuân.",
    "exampleIpa": "/ˈɹɪvɝ ˈfɫədz ˈwəns ˈɫɛft ˈfɝtəɫ ˈməd əˈkɹɔs ˈvæɫi ˈfɑɹmz ˈɛvɝi ˈspɹɪŋ/"
  },
  {
    "word": "fossil",
    "topic": "Môi trường & Tự nhiên",
    "ipa": "/ˈfɒsəl/",
    "meaningVi": "hóa thạch",
    "example": "Museums display dinosaur fossil bones found inside dry desert cliffs.",
    "exampleVi": "Bảo tàng trưng bày xương hóa thạch khủng long được tìm thấy trong vách đá sa mạc khô.",
    "exampleIpa": "/ˈmjuziəmz dɪsˈpɫeɪ ˈdaɪnəˌsɔɹ ˈfɑsəɫ ˈboʊnz ˈfaʊnd ˈɪnˌsaɪd ˈdɹaɪ ˈdɛzɝt ˈkɫɪfs/"
  },
  {
    "word": "fuel",
    "topic": "Môi trường & Tự nhiên",
    "ipa": "/ˈfjuəl/",
    "meaningVi": "nhiên liệu",
    "example": "Electric city buses help towns save money on imported diesel fuel.",
    "exampleVi": "Xe buýt điện nội đô giúp thị trấn tiết kiệm tiền nhập khẩu nhiên liệu dầu diesel.",
    "exampleIpa": "/ɪˈɫɛktɹɪk ˈsɪti ˈbəsɪz ˈhɛɫp ˈtaʊnz ˈseɪv ˈməni ˈɑn ˌɪmˈpɔɹtɪd ˈdisəɫ ˈfjuəɫ/"
  },
  {
    "word": "glacier",
    "topic": "Môi trường & Tự nhiên",
    "ipa": "/ˈgleiʃə/",
    "meaningVi": "sông băng",
    "example": "Photographers noticed that the mountain glacier shrunk faster last summer.",
    "exampleVi": "Các nhiếp ảnh gia nhận thấy dòng sông băng trên núi tan thu hẹp nhanh hơn hè vừa rồi.",
    "exampleIpa": "/fəˈtɑɡɹəfɝz ˈnoʊtəst ˈðæt ˈðə ˈmaʊntən ˈɡɫeɪʃɝ ˈʃɹəŋk ˈfæstɝ ˈɫæs ˈsəmɝ/"
  },
  {
    "word": "habitat",
    "topic": "Môi trường & Tự nhiên",
    "ipa": "/ˈhæbitæt/",
    "meaningVi": "môi trường sống",
    "example": "Wetland parks give migrating ducks a safe winter habitat to rest.",
    "exampleVi": "Công viên đất ngập nước mang lại cho vịt di cư môi trường sống mùa đông an toàn để nghỉ chân.",
    "exampleIpa": "/ˈwɛtˌɫænd ˈpɑɹks ˈɡɪv ˈmaɪˌɡɹeɪtɪŋ ˈdəks ˈeɪ ˈseɪf ˈwɪntɝ ˈhæbəˌtæt ˈtu ˈɹɛst/"
  },
  {
    "word": "landscape",
    "topic": "Môi trường & Tự nhiên",
    "ipa": "/ˈlændskeip/",
    "meaningVi": "cảnh quan",
    "example": "Ancient stone walls still cross the green hillside landscape of Ireland.",
    "exampleVi": "Những bức tường đá cổ vẫn vắt ngang cảnh quan đồi xanh nước Ireland.",
    "exampleIpa": "/ˈeɪnʃənt ˈstoʊn ˈwɔɫz ˈstɪɫ ˈkɹɔs ˈðə ˈɡɹin ˈhɪɫˌsaɪd ˈɫænˌskeɪp ˈəv ˈaɪɝɫənd/"
  },
  {
    "word": "renewable",
    "topic": "Môi trường & Tự nhiên",
    "ipa": "/ɹɪnjˈuːəbəl/",
    "meaningVi": "năng lượng tái tạo",
    "example": "Wind turbines and rooftop solar are popular sources of renewable electricity.",
    "exampleVi": "Tuabin gió và điện mặt trời áp mái là những nguồn điện tái tạo phổ biến.",
    "exampleIpa": "/ˈwaɪnd ˈtɝbaɪnz ˈænd ˈɹufˌtɑp ˈsoʊɫɝ ˈɑɹ ˈpɑpjəɫɝ ˈsɔɹsəz ˈəv ɹiˈnuəbəɫ ɪˌɫɛkˈtɹɪsəti/"
  },
  {
    "word": "methane",
    "topic": "Môi trường & Tự nhiên",
    "ipa": "/ˈmeθein/",
    "meaningVi": "khí mê-tan",
    "example": "Food waste left in open dumps releases methane gas as it rots.",
    "exampleVi": "Rác thực phẩm bị bỏ ở bãi thải hở giải phóng khí mê-tan khi phân hủy.",
    "exampleIpa": "/ˈfud ˈweɪst ˈɫɛft ˈɪn ˈoʊpən ˈdəmps ɹɪˈɫisɪz ˈmɛˌθeɪn ˈɡæs ˈæz ˈɪt ˈɹɑts/"
  },
  {
    "word": "mineral",
    "topic": "Môi trường & Tự nhiên",
    "ipa": "/ˈminərəl/",
    "meaningVi": "khoáng chất",
    "example": "Clean mountain water often carries healthy natural mineral salts.",
    "exampleVi": "Nước núi sạch thường chứa các muối khoáng chất tự nhiên có lợi.",
    "exampleIpa": "/ˈkɫin ˈmaʊntən ˈwɔtɝ ˈɔfən ˈkæɹiz ˈhɛɫθi ˈnætʃɝəɫ ˈmɪnɝəɫ ˈsɔɫts/"
  },
  {
    "word": "organic",
    "topic": "Môi trường & Tự nhiên",
    "ipa": "/ɒːˈgænik/",
    "meaningVi": "hữu cơ",
    "example": "Weekend farmers markets sell fresh organic vegetables without chemical sprays.",
    "exampleVi": "Chợ nông sản cuối tuần bán rau hữu cơ tươi không dùng thuốc phun hóa chất.",
    "exampleIpa": "/ˈwiˌkɛnd ˈfɑɹmɝz ˈmɑɹkəts ˈsɛɫ ˈfɹɛʃ ɔɹˈɡænɪk ˈvɛdʒtəbəɫz wɪˈðaʊt ˈkɛməkəɫ ˈspɹeɪz/"
  },
  {
    "word": "pollution",
    "topic": "Môi trường & Tự nhiên",
    "ipa": "/pəˈluːʃən/",
    "meaningVi": "ô nhiễm",
    "example": "Stricter factory filters helped reduce air pollution across the industrial valley.",
    "exampleVi": "Bộ lọc nhà máy nghiêm ngặt hơn giúp giảm ô nhiễm không khí khắp thung lũng công nghiệp.",
    "exampleIpa": "/ˈstɹɪktɝ ˈfæktɝi ˈfɪɫtɝz ˈhɛɫpt ɹəˈdus ˈɛɹ pəˈɫuʃən əˈkɹɔs ˈðə ˌɪnˈdəstɹiəɫ ˈvæɫi/"
  },
  {
    "word": "access",
    "topic": "Công nghệ & Truyền thông",
    "ipa": "/ˈækses/",
    "meaningVi": "truy cập, tiếp cận",
    "example": "Library members get free online access to thousands of newspapers and digital books.",
    "exampleVi": "Thành viên thư viện được quyền truy cập trực tuyến miễn phí hàng ngàn báo và sách điện tử.",
    "exampleIpa": "/ˈɫaɪbɹɛˌɹi ˈmɛmbɝz ˈɡɛt ˈfɹi ˈɔnˌɫaɪn ˈækˌsɛs ˈtu ˈθaʊzəndz ˈəv ˈnuzˌpeɪpɝz ˈænd ˈdɪdʒətəɫ ˈbʊks/"
  },
  {
    "word": "allocate",
    "topic": "Công nghệ & Truyền thông",
    "ipa": "/ˈæləukeit/",
    "meaningVi": "phân bổ",
    "example": "City councils plan to allocate extra funds to build shaded walking paths.",
    "exampleVi": "Hội đồng thành phố dự kiến phân bổ thêm ngân sách để xây lối đi bộ rợp bóng cây.",
    "exampleIpa": "/ˈsɪti ˈkaʊnsəɫz ˈpɫæn ˈtu ˈæɫəˌkeɪt ˈɛkstɹə ˈfəndz ˈtu ˈbɪɫd ˈʃeɪdɪd ˈwɔkɪŋ ˈpæðz/"
  },
  {
    "word": "attach",
    "topic": "Công nghệ & Truyền thông",
    "ipa": "/əˈtætʃ/",
    "meaningVi": "đính kèm, gắn vào",
    "example": "Remember to attach your medical note before submitting the college form.",
    "exampleVi": "Nhớ đính kèm giấy xác nhận y tế trước khi nộp biểu mẫu cho trường.",
    "exampleIpa": "/ɹiˈmɛmbɝ ˈtu əˈtætʃ ˈjɔɹ ˈmɛdəkəɫ ˈnoʊt ˌbiˈfɔɹ səbˈmɪtɪŋ ˈðə ˈkɑɫɪdʒ ˈfɔɹm/"
  },
  {
    "word": "calculate",
    "topic": "Công nghệ & Truyền thông",
    "ipa": "/ˈkælkjuleit/",
    "meaningVi": "tính toán",
    "example": "This free app lets commuters calculate monthly fuel savings in seconds.",
    "exampleVi": "Ứng dụng miễn phí này giúp người đi làm tính toán tiền tiết kiệm xăng hàng tháng trong vài giây.",
    "exampleIpa": "/ˈðɪs ˈfɹi ˈæp ˈɫɛts kəmˈjutɝz ˈkæɫkjəˌɫeɪt ˈmənθɫi ˈfjuəɫ ˈseɪvɪŋz ˈɪn ˈsɛkəndz/"
  },
  {
    "word": "capacity",
    "topic": "Công nghệ & Truyền thông",
    "ipa": "/kəˈpæsiti/",
    "meaningVi": "sức chứa, công suất",
    "example": "The new train station has enough seating capacity for five hundred passengers.",
    "exampleVi": "Nhà ga tàu mới có đủ sức chứa chỗ ngồi cho năm trăm hành khách.",
    "exampleIpa": "/ˈðə ˈnju ˈtɹeɪn ˈsteɪʃən ˈhæz iˈnəf ˈsitɪŋ kəˈpæsəti ˈfɔɹ ˈfaɪv ˈhəndɝd ˈpæsəndʒɝz/"
  },
  {
    "word": "channel",
    "topic": "Công nghệ & Truyền thông",
    "ipa": "/ˈtʃænəl/",
    "meaningVi": "kênh truyền thông",
    "example": "You can subscribe to a science video channel to practice listening daily.",
    "exampleVi": "Bạn có thể đăng ký một kênh video khoa học để luyện nghe hàng ngày.",
    "exampleIpa": "/ˈju ˈkæn səbsˈkɹaɪb ˈtu ˈeɪ ˈsaɪəns ˈvɪdioʊ ˈtʃænəɫ ˈtu ˈpɹæktəs ˈɫɪsənɪŋ ˈdeɪɫi/"
  },
  {
    "word": "commercial",
    "topic": "Công nghệ & Truyền thông",
    "ipa": "/kəˈməːʃəl/",
    "meaningVi": "thuộc thương mại",
    "example": "Local bakeries avoided expensive television ads and grew through word of mouth rather than commercial campaigns.",
    "exampleVi": "Tiệm bánh địa phương tránh quảng cáo truyền hình đắt đỏ và phát triển nhờ truyền miệng thay vì chiến dịch thương mại.",
    "exampleIpa": "/ˈɫoʊkəɫ ˈbeɪkɝiz əˈvɔɪdɪd ɪkˈspɛnsɪv ˈtɛɫəˌvɪʒən ˈædz ˈænd ˈɡɹu ˈθɹu ˈwɝd ˈəv ˈmaʊθ ˈɹæðɝ ˈðæn kəˈmɝʃəɫ kæmˈpeɪnz/"
  },
  {
    "word": "component",
    "topic": "Công nghệ & Truyền thông",
    "ipa": "/kəmˈpəunənt/",
    "meaningVi": "linh kiện, thành phần",
    "example": "A tiny cooling fan is an essential component inside every laptop computer.",
    "exampleVi": "Quạt tản nhiệt nhỏ là linh kiện thiết yếu bên trong mọi máy tính xách tay.",
    "exampleIpa": "/ˈeɪ ˈtaɪni ˈkuɫɪŋ ˈfæn ˈɪz ˈæn ɛˈsɛnʃəɫ kəmˈpoʊnənt ˈɪnˌsaɪd ˈɛvɝi ˈɫæpˌtɑp kəmˈpjutɝ/"
  },
  {
    "word": "compound",
    "topic": "Công nghệ & Truyền thông",
    "ipa": "/kəmˈpaund/",
    "meaningVi": "hợp chất, phức hợp",
    "example": "Water is a simple chemical compound made of hydrogen and oxygen.",
    "exampleVi": "Nước là một hợp chất hóa học đơn giản tạo từ hydro và oxy.",
    "exampleIpa": "/ˈwɔtɝ ˈɪz ˈeɪ ˈsɪmpəɫ ˈkɛməkəɫ ˈkɑmpaʊnd ˈmeɪd ˈəv ˈhaɪdɹədʒən ˈænd ˈɑksədʒən/"
  },
  {
    "word": "connect",
    "topic": "Công nghệ & Truyền thông",
    "ipa": "/kəˈnekt/",
    "meaningVi": "kết nối",
    "example": "Fast village broadband helps remote workers connect smoothly with city teams.",
    "exampleVi": "Mạng băng thông rộng nhanh ở làng giúp người làm việc từ xa kết nối mượt mà với nhóm ở phố.",
    "exampleIpa": "/ˈfæst ˈvɪɫədʒ ˈbɹɔdˌbænd ˈhɛɫps ɹiˈmoʊt ˈwɝkɝz kəˈnɛkt ˈsmuðɫi ˈwɪð ˈsɪti ˈtimz/"
  },
  {
    "word": "consumer",
    "topic": "Công nghệ & Truyền thông",
    "ipa": "/kənˈsjuːmə/",
    "meaningVi": "người tiêu dùng",
    "example": "Clear unit pricing helps every consumer compare grocery deals fairly.",
    "exampleVi": "Niêm yết đơn giá rõ ràng giúp mọi người tiêu dùng so sánh khuyến mãi thực phẩm công bằng.",
    "exampleIpa": "/ˈkɫɪɹ ˈjunət ˈpɹaɪsɪŋ ˈhɛɫps ˈɛvɝi kənˈsumɝ kəmˈpɛɹ ˈɡɹoʊsɝi ˈdiɫz ˈfɛɹɫi/"
  },
  {
    "word": "convert",
    "topic": "Công nghệ & Truyền thông",
    "ipa": "/kənˈvəːt/",
    "meaningVi": "chuyển đổi",
    "example": "Solar panels on school roofs convert bright afternoon sunlight into power.",
    "exampleVi": "Tấm pin mặt trời trên mái trường chuyển đổi ánh nắng chiều rực rỡ thành điện năng.",
    "exampleIpa": "/ˈsoʊɫɝ ˈpænəɫz ˈɑn ˈskuɫ ˈɹufs ˈkɑnvɝt ˈbɹaɪt ˌæftɝˈnun ˈsənˌɫaɪt ˈɪntu ˈpaʊɝ/"
  },
  {
    "word": "data",
    "topic": "Công nghệ & Truyền thông",
    "ipa": "/ˈdeitə/",
    "meaningVi": "dữ liệu",
    "example": "Researchers check survey data carefully before publishing final health reports.",
    "exampleVi": "Các nhà nghiên cứu kiểm tra kỹ dữ liệu khảo sát trước khi công bố báo cáo sức khỏe.",
    "exampleIpa": "/ˈɹisɝtʃɝz ˈtʃɛk ˈsɝˌveɪ ˈdætə ˈkɛɹfəɫi ˌbiˈfɔɹ ˈpəbɫɪʃɪŋ ˈfaɪnəɫ ˈhɛɫθ ɹiˈpɔɹts/"
  },
  {
    "word": "device",
    "topic": "Công nghệ & Truyền thông",
    "ipa": "/diˈvais/",
    "meaningVi": "thiết bị",
    "example": "Keep your mobile device charged before heading out with digital tickets.",
    "exampleVi": "Giữ thiết bị di động của bạn đủ pin trước khi ra ngoài dùng vé điện tử.",
    "exampleIpa": "/ˈkip ˈjɔɹ ˈmoʊbəɫ dɪˈvaɪs ˈtʃɑɹdʒd ˌbiˈfɔɹ ˈhɛdɪŋ ˈaʊt ˈwɪð ˈdɪdʒətəɫ ˈtɪkəts/"
  },
  {
    "word": "digital",
    "topic": "Công nghệ & Truyền thông",
    "ipa": "/ˈdidʒitəl/",
    "meaningVi": "kỹ thuật số",
    "example": "Museums now lend digital audio guides to visitors at the front desk.",
    "exampleVi": "Bảo tàng hiện cho khách tham quan mượn máy thuyết minh kỹ thuật số tại quầy lễ tân.",
    "exampleIpa": "/ˈmjuziəmz ˈnaʊ ˈɫɛnd ˈdɪdʒətəɫ ˈɑdiˌoʊ ˈɡaɪdz ˈtu ˈvɪzɪtɝz ˈæt ˈðə ˈfɹənt ˈdɛsk/"
  },
  {
    "word": "electrical",
    "topic": "Công nghệ & Truyền thông",
    "ipa": "/iˈlektrikəl/",
    "meaningVi": "thuộc về điện",
    "example": "Call a qualified worker immediately if you smell burning near electrical sockets.",
    "exampleVi": "Gọi thợ có chuyên môn ngay nếu bạn ngửi thấy mùi khét gần ổ cắm điện.",
    "exampleIpa": "/ˈkɔɫ ˈeɪ ˈkwɑɫəˌfaɪd ˈwɝkɝ ˌɪˈmiˌdiətɫi ˈɪf ˈju ˈsmɛɫ ˈbɝnɪŋ ˈnɪɹ ɪˈɫɛktɹɪkəɫ ˈsɑkəts/"
  },
  {
    "word": "electronic",
    "topic": "Công nghệ & Truyền thông",
    "ipa": "/ˌilekˈtrɒnik/",
    "meaningVi": "điện tử",
    "example": "Airline passengers must switch off large electronic gear during landing.",
    "exampleVi": "Hành khách đi máy bay phải tắt các thiết bị điện tử cỡ lớn khi hạ cánh.",
    "exampleIpa": "/ˈɛɹˌɫaɪn ˈpæsəndʒɝz ˈməst ˈswɪtʃ ˈɔf ˈɫɑɹdʒ ˌɪˌɫɛkˈtɹɑnɪk ˈɡɪɹ ˈdɝɪŋ ˈɫændɪŋ/"
  },
  {
    "word": "feedback",
    "topic": "Công nghệ & Truyền thông",
    "ipa": "/ˈfiːdbæk/",
    "meaningVi": "phản hồi",
    "example": "Quick teacher feedback showed me exactly how to strengthen my conclusion.",
    "exampleVi": "Phản hồi nhanh của giáo viên chỉ rõ cho tôi cách củng cố phần kết luận.",
    "exampleIpa": "/ˈkwɪk ˈtitʃɝ ˈfidˌbæk ˈʃoʊd ˈmi ɪɡˈzæktɫi ˈhaʊ ˈtu ˈstɹɛŋθən ˈmaɪ kənˈkɫuʒən/"
  },
  {
    "word": "filter",
    "topic": "Công nghệ & Truyền thông",
    "ipa": "/ˈfiltə/",
    "meaningVi": "bộ lọc, lọc",
    "example": "Clean your coffee filter regularly so fresh water flows smoothly through.",
    "exampleVi": "Vệ sinh bộ lọc cà phê thường xuyên để nước sạch chảy qua trơn tru.",
    "exampleIpa": "/ˈkɫin ˈjɔɹ ˈkɑfi ˈfɪɫtɝ ˈɹɛɡjəɫɝɫi ˈsoʊ ˈfɹɛʃ ˈwɔtɝ ˈfɫoʊz ˈsmuðɫi ˈθɹu/"
  },
  {
    "word": "function",
    "topic": "Công nghệ & Truyền thông",
    "ipa": "/ˈfʌŋkʃən/",
    "meaningVi": "chức năng, vận hành",
    "example": "Good sleep helps your memory function sharply throughout busy school days.",
    "exampleVi": "Giấc ngủ ngon giúp trí nhớ của bạn vận hành sắc bén suốt những ngày học bận rộn.",
    "exampleIpa": "/ˈɡʊd ˈsɫip ˈhɛɫps ˈjɔɹ ˈmɛmɝi ˈfəŋkʃən ˈʃɑɹpɫi θɹuˈaʊt ˈbɪzi ˈskuɫ ˈdeɪz/"
  },
  {
    "word": "install",
    "topic": "Công nghệ & Truyền thông",
    "ipa": "/inˈstɒːl/",
    "meaningVi": "cài đặt, lắp đặt",
    "example": "Volunteers helped grandparents install video call apps on their tablets.",
    "exampleVi": "Tình nguyện viên giúp ông bà cài đặt ứng dụng gọi video trên máy tính bảng.",
    "exampleIpa": "/ˌvɑɫənˈtɪɹz ˈhɛɫpt ˈɡɹændˌpɛɹənts ˌɪnˈstɔɫ ˈvɪdioʊ ˈkɔɫ ˈæps ˈɑn ˈðɛɹ ˈtæbɫəts/"
  },
  {
    "word": "link",
    "topic": "Công nghệ & Truyền thông",
    "ipa": "/liŋk/",
    "meaningVi": "liên kết",
    "example": "Click the blue link below the chart to view the full weather table.",
    "exampleVi": "Nhấp vào liên kết màu xanh bên dưới biểu đồ để xem bảng thời tiết đầy đủ.",
    "exampleIpa": "/ˈkɫɪk ˈðə ˈbɫu ˈɫɪŋk biˈɫoʊ ˈðə ˈtʃɑɹt ˈtu ˈvju ˈðə ˈfʊɫ ˈwɛðɝ ˈteɪbəɫ/"
  },
  {
    "word": "medium",
    "topic": "Công nghệ & Truyền thông",
    "ipa": "/ˈmiːdiəm/",
    "meaningVi": "phương tiện truyền tải",
    "example": "Radio remains a trusted news medium for rural commuters during storms.",
    "exampleVi": "Đài phát thanh vẫn là phương tiện truyền tin đáng tin cậy cho người đi làm nông thôn khi bão về.",
    "exampleIpa": "/ˈɹeɪdiˌoʊ ɹiˈmeɪnz ˈeɪ ˈtɹəstɪd ˈnjuz ˈmidiəm ˈfɔɹ ˈɹʊɹəɫ kəmˈjutɝz ˈdɝɪŋ ˈstɔɹmz/"
  },
  {
    "word": "privacy",
    "topic": "Công nghệ & Truyền thông",
    "ipa": "/ˈpraivəsi/",
    "meaningVi": "quyền riêng tư",
    "example": "Strong passwords protect your family photos and personal privacy online.",
    "exampleVi": "Mật khẩu mạnh bảo vệ ảnh gia đình và quyền riêng tư cá nhân của bạn trên mạng.",
    "exampleIpa": "/ˈstɹɔŋ ˈpæsˌwɝdz pɹəˈtɛkt ˈjɔɹ ˈfæməɫi ˈfoʊˌtoʊz ˈænd ˈpɝsɪnəɫ ˈpɹaɪvəsi ˈɔnˌɫaɪn/"
  },
  {
    "word": "register",
    "topic": "Công nghệ & Truyền thông",
    "ipa": "/ˈredʒistə/",
    "meaningVi": "đăng ký",
    "example": "New residents can register for a free community library card online.",
    "exampleVi": "Cư dân mới có thể đăng ký thẻ thư viện cộng đồng miễn phí trực tuyến.",
    "exampleIpa": "/ˈnju ˈɹɛzɪdənts ˈkæn ˈɹɛdʒɪstɝ ˈfɔɹ ˈeɪ ˈfɹi kəmˈjunəti ˈɫaɪbɹɛˌɹi ˈkɑɹd ˈɔnˌɫaɪn/"
  },
  {
    "word": "signal",
    "topic": "Công nghệ & Truyền thông",
    "ipa": "/ˈsignl/",
    "meaningVi": "tín hiệu",
    "example": "Mobile phone signal often fades inside deep underground metro tunnels.",
    "exampleVi": "Tín hiệu điện thoại di động thường yếu đi bên trong đường hầm tàu điện ngầm sâu.",
    "exampleIpa": "/ˈmoʊbəɫ ˈfoʊn ˈsɪɡnəɫ ˈɔfən ˈfeɪdz ˈɪnˌsaɪd ˈdip ˈəndɝˌɡɹaʊnd ˈmɛˌtɹoʊ ˈtənəɫz/"
  },
  {
    "word": "subscribe",
    "topic": "Công nghệ & Truyền thông",
    "ipa": "/səbˈskraib/",
    "meaningVi": "đăng ký theo dõi",
    "example": "Thousands of listeners subscribe to daily news shows for morning practice.",
    "exampleVi": "Hàng ngàn thính giả đăng ký theo dõi chương trình tin tức hàng ngày để luyện nghe buổi sáng.",
    "exampleIpa": "/ˈθaʊzəndz ˈəv ˈɫɪsənɝz səbsˈkɹaɪb ˈtu ˈdeɪɫi ˈnjuz ˈʃoʊz ˈfɔɹ ˈmɔɹnɪŋ ˈpɹæktəs/"
  },
  {
    "word": "technique",
    "topic": "Công nghệ & Truyền thông",
    "ipa": "/tekˈniːk/",
    "meaningVi": "kỹ thuật",
    "example": "Active recall is a proven study technique for remembering new vocabulary.",
    "exampleVi": "Chủ động gợi nhớ là kỹ thuật học tập đã được chứng minh giúp nhớ từ vựng mới.",
    "exampleIpa": "/ˈæktɪv ˈɹiˌkɔɫ ˈɪz ˈeɪ ˈpɹuvən ˈstədi tɛkˈnik ˈfɔɹ ɹiˈmɛmbɝɪŋ ˈnju voʊˈkæbjəˌɫɛɹi/"
  },
  {
    "word": "transmit",
    "topic": "Công nghệ & Truyền thông",
    "ipa": "/trænsˈmit/",
    "meaningVi": "truyền tải",
    "example": "Coastal weather stations transmit wave warnings straight to fishing boats.",
    "exampleVi": "Trạm thời tiết ven biển truyền tải cảnh báo sóng trực tiếp tới các tàu đánh cá.",
    "exampleIpa": "/ˈkoʊstəɫ ˈwɛðɝ ˈsteɪʃənz tɹænzˈmɪt ˈweɪv ˈwɔɹnɪŋz ˈstɹeɪt ˈtu ˈfɪʃɪŋ ˈboʊts/"
  },
  {
    "word": "upgrade",
    "topic": "Công nghệ & Truyền thông",
    "ipa": "/ˈʌpgreid/",
    "meaningVi": "nâng cấp",
    "example": "Students paid a small fee to upgrade their train ticket to an express seat.",
    "exampleVi": "Sinh viên trả thêm phí nhỏ để nâng cấp vé tàu lên ghế tàu nhanh.",
    "exampleIpa": "/ˈstudənts ˈpeɪd ˈeɪ ˈsmɔɫ ˈfi ˈtu ˈəpˈɡɹeɪd ˈðɛɹ ˈtɹeɪn ˈtɪkət ˈtu ˈæn ɪksˈpɹɛs ˈsit/"
  },
  {
    "word": "abandon",
    "topic": "Đô thị & Giao thông",
    "ipa": "/əˈbændən/",
    "meaningVi": "bỏ rơi, bỏ hoang",
    "example": "Dry summers forced some hill farmers to abandon old stone cottages.",
    "exampleVi": "Mùa hè khô hạn buộc một số nông dân vùng đồi phải bỏ hoang những ngôi nhà đá cũ.",
    "exampleIpa": "/ˈdɹaɪ ˈsəmɝz ˈfɔɹst ˈsəm ˈhɪɫ ˈfɑɹmɝz ˈtu əˈbændən ˈoʊɫd ˈstoʊn ˈkɑtɪdʒɪz/"
  },
  {
    "word": "accommodation",
    "topic": "Đô thị & Giao thông",
    "ipa": "/əˌkɒməˈdeiʃən/",
    "meaningVi": "chỗ ở, nơi lưu trú",
    "example": "University housing desks help first-year students find safe accommodation nearby.",
    "exampleVi": "Phòng nhà ở đại học giúp sinh viên năm nhất tìm chỗ ở an toàn gần trường.",
    "exampleIpa": "/ˌjunəˈvɝsəti ˈhaʊzɪŋ ˈdɛsks ˈhɛɫp ˈfɝst ˈjɪɹ ˈstudənts ˈfaɪnd ˈseɪf əˌkɑməˈdeɪʃən ˈnɪɹˈbaɪ/"
  },
  {
    "word": "adjacent",
    "topic": "Đô thị & Giao thông",
    "ipa": "/əˈdʒeisənt/",
    "meaningVi": "liền kề, ngay cạnh",
    "example": "The coffee bar stands adjacent to the main campus bookstore.",
    "exampleVi": "Quầy cà phê nằm ngay sát cạnh hiệu sách chính của khu học xá.",
    "exampleIpa": "/ˈðə ˈkɑfi ˈbɑɹ ˈstændz əˈdʒeɪsənt ˈtu ˈðə ˈmeɪn ˈkæmpəs ˈbʊkˌstɔɹ/"
  },
  {
    "word": "architecture",
    "topic": "Đô thị & Giao thông",
    "ipa": "/ˈɑːkitektʃə/",
    "meaningVi": "kiến trúc",
    "example": "Visitors love walking past wooden harbour houses to admire classic architecture.",
    "exampleVi": "Du khách thích đi bộ ngang qua những ngôi nhà gỗ bến cảng để ngắm kiến trúc cổ điển.",
    "exampleIpa": "/ˈvɪzɪtɝz ˈɫəv ˈwɔkɪŋ ˈpæst ˈwʊdən ˈhɑɹbɝ ˈhaʊsəz ˈtu ædˈmaɪɹ ˈkɫæsɪk ˈɑɹkəˌtɛktʃɝ/"
  },
  {
    "word": "avenue",
    "topic": "Đô thị & Giao thông",
    "ipa": "/ˈævənjuː/",
    "meaningVi": "đại lộ",
    "example": "Tall plane trees shade both sides of the busy shopping avenue.",
    "exampleVi": "Những hàng cây tiêu huyền cao tỏa bóng râm hai bên đại lộ mua sắm sầm uất.",
    "exampleIpa": "/ˈtɔɫ ˈpɫeɪn ˈtɹiz ˈʃeɪd ˈboʊθ ˈsaɪdz ˈəv ˈðə ˈbɪzi ˈʃɑpɪŋ ˈævəˌnu/"
  },
  {
    "word": "boundary",
    "topic": "Đô thị & Giao thông",
    "ipa": "/ˈbaundri/",
    "meaningVi": "ranh giới",
    "example": "Checking work emails at dinner blurs the boundary between office and home.",
    "exampleVi": "Kiểm tra email công việc trong bữa tối làm mờ ranh giới giữa công sở và gia đình.",
    "exampleIpa": "/ˈtʃɛkɪŋ ˈwɝk iˈmeɪɫz ˈæt ˈdɪnɝ ˈbɫɝz ˈðə ˈbaʊndɝi bitˈwin ˈɔfɪs ˈænd ˈhoʊm/"
  },
  {
    "word": "commute",
    "topic": "Đô thị & Giao thông",
    "ipa": "/kəˈmjuːt/",
    "meaningVi": "đi lại hằng ngày (đi làm/học)",
    "example": "Living near a metro stop cuts my morning commute in half.",
    "exampleVi": "Sống gần ga tàu điện ngầm cắt giảm một nửa thời gian đi làm buổi sáng của tôi.",
    "exampleIpa": "/ˈɫɪvɪŋ ˈnɪɹ ˈeɪ ˈmɛˌtɹoʊ ˈstɑp ˈkəts ˈmaɪ ˈmɔɹnɪŋ kəmˈjut ˈɪn ˈhæf/"
  },
  {
    "word": "congested",
    "topic": "Đô thị & Giao thông",
    "ipa": "/kənˈdʒestid/",
    "meaningVi": "tắc nghẽn",
    "example": "Bridge lanes become heavily congested whenever heavy rain slows rush hour traffic.",
    "exampleVi": "Các làn cầu bị tắc nghẽn nghiêm trọng mỗi khi mưa lớn làm chậm dòng xe giờ cao điểm.",
    "exampleIpa": "/ˈbɹɪdʒ ˈɫeɪnz bɪˈkəm ˈhɛvəɫi kənˈdʒɛstəd hwɛˈnɛvɝ ˈhɛvi ˈɹeɪn ˈsɫoʊz ˈɹəʃ ˈaʊɝ ˈtɹæfɪk/"
  },
  {
    "word": "congestion",
    "topic": "Đô thị & Giao thông",
    "ipa": "/kənˈdʒestʃən/",
    "meaningVi": "sự ùn tắc",
    "example": "Clean tram lines help towns ease afternoon traffic congestion downtown.",
    "exampleVi": "Tuyến xe điện sạch giúp thị trấn giảm bớt ùn tắc giao thông buổi chiều khu trung tâm.",
    "exampleIpa": "/ˈkɫin ˈtɹæm ˈɫaɪnz ˈhɛɫp ˈtaʊnz ˈiz ˌæftɝˈnun ˈtɹæfɪk kənˈdʒɛstʃən ˈdaʊnˈtaʊn/"
  },
  {
    "word": "construct",
    "topic": "Đô thị & Giao thông",
    "ipa": "/kənˈstrʌkt/",
    "meaningVi": "xây dựng",
    "example": "Engineers plan to construct a wooden footbridge over the quiet canal.",
    "exampleVi": "Các kỹ sư dự kiến xây dựng một cây cầu đi bộ bằng gỗ bắc qua con kênh yên bình.",
    "exampleIpa": "/ˈɛndʒəˈnɪɹz ˈpɫæn ˈtu ˈkɑnstɹəkt ˈeɪ ˈwʊdən fˈʊtbɹɪdʒ ˈoʊvɝ ˈðə ˈkwaɪət kəˈnæɫ/"
  },
  {
    "word": "corridor",
    "topic": "Đô thị & Giao thông",
    "ipa": "/ˈkɒridɒː/",
    "meaningVi": "hành lang",
    "example": "Quiet reading rooms sit along the sunny east corridor of the library.",
    "exampleVi": "Các phòng đọc yên tĩnh nằm dọc hành lang phía đông ngập nắng của thư viện.",
    "exampleIpa": "/ˈkwaɪət ˈɹɛdɪŋ ˈɹumz ˈsɪt əˈɫɔŋ ˈðə ˈsəni ˈist ˈkɔɹədɝ ˈəv ˈðə ˈɫaɪbɹɛˌɹi/"
  },
  {
    "word": "crowded",
    "topic": "Đô thị & Giao thông",
    "ipa": "/ˈkraudid/",
    "meaningVi": "đông đúc",
    "example": "Saturday morning street markets get very crowded around nine o clock.",
    "exampleVi": "Chợ đường phố sáng thứ Bảy trở nên rất đông đúc vào khoảng chín giờ.",
    "exampleIpa": "/ˈsæˌtɪˌdeɪ ˈmɔɹnɪŋ ˈstɹit ˈmɑɹkəts ˈɡɛt ˈvɛɹi ˈkɹaʊdəd ɝˈaʊn ˈnaɪn ˈoʊ ˈkɫɑk/"
  },
  {
    "word": "demolish",
    "topic": "Đô thị & Giao thông",
    "ipa": "/diˈmɒliʃ/",
    "meaningVi": "phá dỡ",
    "example": "Workers will demolish the unsafe brick warehouse to build a community garden.",
    "exampleVi": "Công nhân sẽ phá dỡ nhà kho gạch mất an toàn để xây dựng vườn cộng đồng.",
    "exampleIpa": "/ˈwɝkɝz ˈwɪɫ dɪˈmɑɫɪʃ ˈðə ənˈseɪf ˈbɹɪk ˈwɛɹˌhaʊs ˈtu ˈbɪɫd ˈeɪ kəmˈjunəti ˈɡɑɹdən/"
  },
  {
    "word": "density",
    "topic": "Đô thị & Giao thông",
    "ipa": "/ˈdensiti/",
    "meaningVi": "mật độ",
    "example": "High building density leaves fewer parks unless planners protect green space.",
    "exampleVi": "Mật độ xây dựng cao khiến công viên ít đi trừ khi nhà quy hoạch bảo vệ mảng xanh.",
    "exampleIpa": "/ˈhaɪ ˈbɪɫdɪŋ ˈdɛnsəti ˈɫivz ˈfjuɝ ˈpɑɹks ənˈɫɛs ˈpɫænɝz pɹəˈtɛkt ˈɡɹin ˈspeɪs/"
  },
  {
    "word": "district",
    "topic": "Đô thị & Giao thông",
    "ipa": "/ˈdistrikt/",
    "meaningVi": "quận, khu vực",
    "example": "The old harbour district is now full of art galleries and bookshops.",
    "exampleVi": "Khu bến cảng cũ nay đầy ắp phòng trưng bày nghệ thuật và hiệu sách.",
    "exampleIpa": "/ˈðə ˈoʊɫd ˈhɑɹbɝ ˈdɪstɹɪkt ˈɪz ˈnaʊ ˈfʊɫ ˈəv ˈɑɹt ˈɡæɫɝiz ˈænd ˈbʊkˌʃɑps/"
  },
  {
    "word": "domestic",
    "topic": "Đô thị & Giao thông",
    "ipa": "/dəuˈmestik/",
    "meaningVi": "nội địa, trong nước",
    "example": "Domestic train travel grew rapidly after cheaper weekend fares launched.",
    "exampleVi": "Du lịch tàu hỏa nội địa tăng nhanh sau khi mở bán vé cuối tuần giá rẻ hơn.",
    "exampleIpa": "/dəˈmɛstɪk ˈtɹeɪn ˈtɹævəɫ ˈɡɹu ˈɹæpədɫi ˈæftɝ ˈtʃipɝ ˈwiˌkɛnd ˈfɛɹz ˈɫɔntʃt/"
  },
  {
    "word": "expand",
    "topic": "Đô thị & Giao thông",
    "ipa": "/ikˈspænd/",
    "meaningVi": "mở rộng",
    "example": "The town library hopes to expand its children reading corner next spring.",
    "exampleVi": "Thư viện thị trấn hy vọng mở rộng góc đọc cho trẻ em vào mùa xuân tới.",
    "exampleIpa": "/ˈðə ˈtaʊn ˈɫaɪbɹɛˌɹi ˈhoʊps ˈtu ɪkˈspænd ˈɪts ˈtʃɪɫdɹən ˈɹɛdɪŋ ˈkɔɹnɝ ˈnɛks ˈspɹɪŋ/"
  },
  {
    "word": "facility",
    "topic": "Đô thị & Giao thông",
    "ipa": "/fəˈsiliti/",
    "meaningVi": "cơ sở vật chất",
    "example": "The sports complex includes a modern swimming facility open until ten at night.",
    "exampleVi": "Khu liên hợp thể thao có cơ sở vật chất hồ bơi hiện đại mở cửa đến mười giờ tối.",
    "exampleIpa": "/ˈðə ˈspɔɹts ˈkɑmpɫɛks ˌɪnˈkɫudz ˈeɪ ˈmɑdɝn ˈswɪmɪŋ fəˈsɪɫɪti ˈoʊpən ənˈtɪɫ ˈtɛn ˈæt ˈnaɪt/"
  },
  {
    "word": "harbour",
    "topic": "Đô thị & Giao thông",
    "ipa": "/ˈhɑːbə/",
    "meaningVi": "bến cảng",
    "example": "Small fishing boats return to the quiet harbour before evening storms arrive.",
    "exampleVi": "Những chiếc thuyền cá nhỏ quay về bến cảng yên bình trước khi bão tối kéo đến.",
    "exampleIpa": "/ˈsmɔɫ ˈfɪʃɪŋ ˈboʊts ɹiˈtɝn ˈtu ˈðə ˈkwaɪət ˈhɑɹbɝ ˌbiˈfɔɹ ˈivnɪŋ ˈstɔɹmz ɝˈaɪv/"
  },
  {
    "word": "highway",
    "topic": "Đô thị & Giao thông",
    "ipa": "/ˈhaiwei/",
    "meaningVi": "đường cao tốc",
    "example": "Trucks carry fresh fruit along the coastal highway overnight to city markets.",
    "exampleVi": "Xe tải chở trái cây tươi dọc đường cao tốc ven biển suốt đêm tới các chợ thành phố.",
    "exampleIpa": "/ˈtɹəks ˈkæɹi ˈfɹɛʃ ˈfɹut əˈɫɔŋ ˈðə ˈkoʊstəɫ ˈhaɪˌweɪ ˈoʊvɝˈnaɪt ˈtu ˈsɪti ˈmɑɹkəts/"
  },
  {
    "word": "infrastructure",
    "topic": "Đô thị & Giao thông",
    "ipa": "/ˈinfrəstrʌktʃə/",
    "meaningVi": "cơ sở hạ tầng",
    "example": "Shaded street trees act like natural cooling infrastructure during hot summers.",
    "exampleVi": "Cây xanh có tán trên phố đóng vai trò như cơ sở hạ tầng làm mát tự nhiên vào mùa hè nóng.",
    "exampleIpa": "/ˈʃeɪdɪd ˈstɹit ˈtɹiz ˈækt ˈɫaɪk ˈnætʃɝəɫ ˈkuɫɪŋ ˌɪnfɹəˈstɹəktʃɝ ˈdɝɪŋ ˈhɑt ˈsəmɝz/"
  },
  {
    "word": "locate",
    "topic": "Đô thị & Giao thông",
    "ipa": "/ˈləukeit/",
    "meaningVi": "định vị, tọa lạc",
    "example": "Clear park signs help new visitors locate the main café easily.",
    "exampleVi": "Biển chỉ dẫn công viên rõ ràng giúp khách mới dễ dàng định vị quán cà phê chính.",
    "exampleIpa": "/ˈkɫɪɹ ˈpɑɹk ˈsaɪnz ˈhɛɫp ˈnju ˈvɪzɪtɝz ˈɫoʊˌkeɪt ˈðə ˈmeɪn kæˈfeɪ ˈizəɫi/"
  },
  {
    "word": "maintenance",
    "topic": "Đô thị & Giao thông",
    "ipa": "/ˈmeintənəns/",
    "meaningVi": "sự bảo trì",
    "example": "After two years, native tree plots need very little watering maintenance.",
    "exampleVi": "Sau hai năm, các mảng cây bản địa cần rất ít công chăm sóc bảo trì tưới nước.",
    "exampleIpa": "/ˈæftɝ ˈtu ˈjɪɹz ˈneɪtɪv ˈtɹi ˈpɫɑts ˈnid ˈvɛɹi ˈɫɪtəɫ ˈwɔtɝɪŋ ˈmeɪntənəns/"
  },
  {
    "word": "pavement",
    "topic": "Đô thị & Giao thông",
    "ipa": "/ˈpeivmənt/",
    "meaningVi": "vỉa hè",
    "example": "Wide stone pavement keeps school children safe from fast cars.",
    "exampleVi": "Vỉa hè lát đá rộng giữ an toàn cho học sinh khỏi dòng xe chạy nhanh.",
    "exampleIpa": "/ˈwaɪd ˈstoʊn ˈpeɪvmənt ˈkips ˈskuɫ ˈtʃɪɫdɹən ˈseɪf ˈfɹəm ˈfæst ˈkɑɹz/"
  },
  {
    "word": "pedestrian",
    "topic": "Đô thị & Giao thông",
    "ipa": "/pəˈdestriən/",
    "meaningVi": "người đi bộ",
    "example": "Turning main squares into pedestrian zones boosts footfall for small bakeries.",
    "exampleVi": "Biến quảng trường chính thành phố đi bộ giúp tăng lượng khách ghé các tiệm bánh nhỏ.",
    "exampleIpa": "/ˈtɝnɪŋ ˈmeɪn ˈskwɛɹz ˈɪntu pəˈdɛstɹiən ˈzoʊnz ˈbusts ˈfʊtˌfɔɫ ˈfɔɹ ˈsmɔɫ ˈbeɪkɝiz/"
  },
  {
    "word": "relocate",
    "topic": "Đô thị & Giao thông",
    "ipa": "/riːˈləukeit/",
    "meaningVi": "di dời",
    "example": "The city decided to relocate the central bus stop beside the train station.",
    "exampleVi": "Thành phố quyết định di dời trạm xe buýt trung tâm sang cạnh nhà ga tàu hỏa.",
    "exampleIpa": "/ˈðə ˈsɪti ˌdɪˈsaɪdɪd ˈtu ˌɹiˈɫoʊkeɪt ˈðə ˈsɛntɹəɫ ˈbəs ˈstɑp ˌbiˈsaɪd ˈðə ˈtɹeɪn ˈsteɪʃən/"
  },
  {
    "word": "resident",
    "topic": "Đô thị & Giao thông",
    "ipa": "/ˈrezidənt/",
    "meaningVi": "cư dân",
    "example": "Every local resident can vote on which park gets new benches this year.",
    "exampleVi": "Mỗi cư dân địa phương đều có quyền bình chọn công viên nào được lắp ghế mới năm nay.",
    "exampleIpa": "/ˈɛvɝi ˈɫoʊkəɫ ˈɹɛzɪdənt ˈkæn ˈvoʊt ˈɑn ˈhwɪtʃ ˈpɑɹk ˈɡɛts ˈnju ˈbɛntʃɪz ˈðɪs ˈjɪɹ/"
  },
  {
    "word": "route",
    "topic": "Đô thị & Giao thông",
    "ipa": "/ruːt/",
    "meaningVi": "tuyến đường",
    "example": "Cyclists prefer the quiet canal route over riding beside noisy trucks.",
    "exampleVi": "Người đi xe đạp thích tuyến đường dọc kênh yên tĩnh hơn là chạy cạnh xe tải ồn ào.",
    "exampleIpa": "/ˈsaɪkəɫɪs pɹəˈfɝ ˈðə ˈkwaɪət kəˈnæɫ ˈɹaʊt ˈoʊvɝ ˈɹaɪdɪŋ ˌbiˈsaɪd ˈnɔɪzi ˈtɹəks/"
  },
  {
    "word": "transit",
    "topic": "Đô thị & Giao thông",
    "ipa": "/ˈtrænsit/",
    "meaningVi": "quá cảnh, vận chuyển công cộng",
    "example": "Free weekend buses encourage families to choose public transit more often.",
    "exampleVi": "Xe buýt cuối tuần miễn phí khuyến khích các gia đình chọn giao thông công cộng thường xuyên hơn.",
    "exampleIpa": "/ˈfɹi ˈwiˌkɛnd ˈbəsɪz ɛnˈkɝɪdʒ ˈfæməɫiz ˈtu ˈtʃuz ˈpəbɫɪk ˈtɹænzɪt ˈmɔɹ ˈɔfən/"
  },
  {
    "word": "urban",
    "topic": "Đô thị & Giao thông",
    "ipa": "/ˈəːbən/",
    "meaningVi": "thuộc đô thị",
    "example": "Planting micro forests brings birds back into crowded urban areas.",
    "exampleVi": "Trồng các khu rừng thu nhỏ đưa chim chóc quay trở lại khu vực đô thị đông đúc.",
    "exampleIpa": "/ˈpɫæntɪŋ ˈmaɪˌkɹoʊ ˈfɔɹəsts ˈbɹɪŋz ˈbɝdz ˈbæk ˈɪntu ˈkɹaʊdəd ˈɝbən ˈɛɹiəz/"
  }
];
