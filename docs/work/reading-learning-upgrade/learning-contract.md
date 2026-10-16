# Learning contract

Quy tắc sản phẩm v1 để triển khai/test được; không tuyên bố hiệu quả hay chứng nhận trình độ.

## L1 — Spec tạo bài

`ReadingSpecV1`: `schemaVersion:1`, `format:'story'|'conversation'`, `studyMode:'leisure'|'guided'`, `cefrLevel:A1..C2`, `durationMinutes:3|5|10`, `topic` (1–120 ký tự), `extraInstructions` (0–1000 ký tự). Các enum không nhận giá trị tùy ý. Giữ request cũ tương thích theo API contract.

Thông số explicit là nguồn duy nhất, không random level/duration và không yêu cầu AI suy đoán lại. Nhãn trình độ là mức **yêu cầu**, không chứng minh độ khó thực tế. `calculateTargetWordCount` hiện có là heuristic độ dài; đếm từ thực tế sau validate, chấp nhận 70–130% target. Không âm thầm cắt bài hoặc đổi mức để đạt độ dài. Đầu ra ngoài khoảng: lỗi có thể thử lại, không save/label đúng yêu cầu. `requestedDurationMinutes` giữ yêu cầu; `estimatedDurationMinutes = actualWords / CEFR_READING_SPEED[level]` làm tròn một chữ số để hiển thị ước tính. Không gọi đây là tốc độ đọc của người học.

## L2 — Canonical blocks và anchors

Một parser dùng chung cho story/conversation/news rendering, TTS mapping, bookmark và evidence. Story chia block theo đoạn/heading/image; plain text bỏ marker định dạng đang hỗ trợ nhưng không thay câu/từ. Chuẩn hóa NFC và CRLF→LF trước tính hash/offset; giữ khoảng trắng bên trong theo parser chốt ở RDR-00. Conversation một line là một block, giữ speaker riêng. Block nói được khác heading/image; không dùng TTS index làm block ID.

`contentHash` từ canonical format/title/blocks/speakers; `blockId` deterministic từ contentHash + ordinal + kind. Evidence/selection dùng UTF-16 `[start,end)` trên canonical plain text của block, kèm exact quote; `text.slice(start,end) === quote` phải đúng. Nếu contentHash khác thì không áp dụng quiz/bookmark/cụm vào nội dung mới. Dùng cùng function ở client/server; không tin offset do AI tự nói là hợp lệ.

Canonical hash payload có thứ tự field cố định `{format,title,blocks:[{kind,text,speaker?}]}`; không include block IDs, hash tự tham chiếu, image URL hoặc DOM markup. Heading giữ text; image có kind image/text rỗng, không nhận evidence. Conversation cần speaker trong block payload. API câu hỏi nhận đúng payload này cộng IDs rồi tính lại hash/IDs trước dùng. Parser/image renderer vẫn giữ URL/metadata riêng để render, không mất ảnh chỉ vì hash không chứa URL.

## L3 — Đọc và nhiệm vụ

Leisure không bắt buộc timer/quiz. Guided nhận một nhiệm vụ trước bài: “Tìm ý chính trước”, “Tìm thông tin…”; không lộ đáp án. Hỗ trợ luôn có, không phạt/hạ điểm đọc chỉ vì dịch. “Đã đọc xong” là tự báo cáo, độc lập nghe/scroll/quiz; có thể bỏ đánh dấu bằng thao tác rõ.

Mẹo dạng dữ liệu tĩnh có context: title prediction (không chấm); gist; scanning; đoán từ qua câu lân cận; tóm tắt ý; chọn bài dễ hơn. Chỉ mở theo yêu cầu, tối đa một mẹo mỗi panel; không nhắc lặp hoặc tạo streak pressure.

## L4 — Quiz

- Số câu tổng: A1/A2 3, B1/B2 4, C1/C2 5; câu hỏi/option tiếng Anh theo mức. Mỗi câu 3–4 lựa chọn khác nhau, đúng một đáp án. Không bắt người học nhập essay để đo Reading.
- A1/A2: một gist, một detail, một vocabulary-in-context. B1/B2: ba dạng đó + detail/reference. C1/C2: gist/detail/vocabulary/reference/inference; inference phải có evidence đủ để suy ra, không cần kiến thức ngoài bài.
- `QuestionSetV1` immutable: ID, contentHash, revision, source (`curated|ai`), generatedAt, questions. Question có stable ID, kind, stem, options `{id,text}`, correctOptionId, `hintVi`, `explanationVi`, evidence array `{blockId,start,end,quote}`. IDs không lấy từ option index sau shuffle. Shuffle nếu có phải seed cố định trong session.
- Validate: unique IDs/options, đáp án thuộc options, đủ số câu/types, nonempty bounded text, evidence hợp lệ và thuộc block text; giải thích/gợi ý VI không rỗng. Evidence chỉ là điều kiện cần, không chứng minh logic đúng; bộ fixture review thủ công có câu cố tình mơ hồ để kiểm tra report/skip.
- Tạo quiz riêng sau khi bài đã lưu; failure không rollback bài. Cùng bài/set reuse khi mở lại, không tự gọi AI mỗi lần mount. “Bộ câu hỏi khác” là intent mới, revision mới; giữ attempts/set cũ, không sửa đáp án của set đã làm.
- Bài cũ không quiz có CTA tạo khi người học chọn; bài mẫu có set biên soạn sẵn. Quiz mới không rewrite story content.

## L5 — Attempts, hỗ trợ và điểm

Session là một lần học bài; có thể resume. Đọc lại sau khi đã kết thúc tạo session mới, không xóa lần cũ. Answer draft thay đổi được trước submit. Submit commit một immutable answer event có UUID, questionSetId/questionId, optionId, submittedAt, ordinal, correct, helpUsed. Save lỗi thì giữ draft, chưa hiện kết quả đã lưu; retry cùng event ID không nhân đôi.

Lần trả lời đầu tiên của mỗi câu chỉ ghi một lần. Retry/gợi ý/show answer không ghi đè lần đầu. `helpUsed` là monotonic: bật dịch, giải thích, tra từ/cụm trong session hoặc xem hint/answer trước submit đều làm phiên không đủ điều kiện “không hỗ trợ”; chưa submit mà bật rồi tắt vẫn tính. Chỉ dùng metric này để giải thích bối cảnh, không thông điệp chê trách.

Result được derive từ event, không tin số score import/client gửi sẵn:

- `firstCorrect/validQuestionCount` chỉ có phần trăm khi mọi câu còn hợp lệ đã có first answer; nếu bỏ câu thường/chưa trả lời thì hiển thị incomplete và số đã làm, không phần trăm tổng gây hiểu lầm.
- Câu người dùng đánh dấu “chưa hợp lý” bị loại denominator, giữ reason flag nội bộ; không coi là làm sai. Nếu validQuestionCount <3, không dùng kết quả cho recommendation.
- Nếu có help trước first submit bất kỳ câu nào, ghi “Lần đầu — có hỗ trợ”; `independentFirstPassPercent=null`. Chỉ khi hoàn tất ≥3 câu hợp lệ và không help thì independentFirstPassPercent bằng tỷ lệ lần đầu.
- Sau thử lại hiển thị `latestCorrect` riêng; không lấy best/latest làm điểm độc lập. Session sau cùng bài đã xem đáp án gắn `repeatExposure=true`, không đủ điều kiện adaptation, dù help mới bằng 0.
- No quiz → null; không 0%, không 100% từ read completion. Báo cáo/skip không tự động gọi mạng.

## L6 — Cloze

Giữ tùy chọn ôn sau đọc; chọn 3–8 từ đơn hợp lệ từ vocabulary hoặc từ người dùng chọn thực sự xuất hiện trong bài, seed theo set/session để reload không đổi bài. Không rút ngẫu nhiên nhiều phần trăm toàn văn. Bỏ heading/speaker/image, không hide cả phrase ở v1 cloze; phrase ôn riêng. Normalize đáp án trim/case và bỏ dấu câu bao quanh theo parser, không tự bỏ từ hoặc chấm fuzzy. Cho retry, nhãn đúng/sai/đáp án bằng chữ và tổng số; điểm cloze tách quiz/adaptation.

## L7 — Context và ôn

Lưu source story ID/contentHash/block/span + câu gốc; nghĩa phải phân biệt gloss ngữ cảnh với dictionary definition. Từ đơn reuse Word Study hiện có (dictionary cần hợp lệ mới Save); có quick gloss và “Xem chi tiết”. Với từ đã lưu, thêm context, không reset word/card.

Cụm nhiều từ được save khi người dùng chọn và nhập/chấp nhận nghĩa ngữ cảnh; không phụ thuộc dictionary entry giả. Saved phrase nằm ở Reading Review, chưa vào Words/flashcards toàn app. Dedup bằng NFC+casefold+gộp whitespace (giữ apostrophe/hyphen); context khác vẫn được giữ. Không tự lấy nguyên vocabulary AI làm saved list.

Ôn nhẹ trong app: mục vừa lưu đến hạn từ ngày lịch địa phương kế tiếp; mỗi item có prompt câu gốc che từ/cụm và nút hiện nghĩa; “Đã ôn” ghi reviewedAt. V1 chỉ nhắc một lần cho một context, sau đó có thể ôn lại thủ công; không xây SRS mới hoặc sửa lịch Words. Đổi timezone không khiến một context đã ôn trở lại chưa ôn. Không tạo external notification.

## L8 — Tiến bộ và bài tiếp

Thống kê derive từ commit: số bài tự đánh dấu xong, số quiz hoàn tất, first pass có/không hỗ trợ, dạng hay sai, context đã ôn. Phân biệt session/bài distinct; không cộng một bài đọc lại thành nhiều bài khác nhau. Active time là ước lượng hoạt động, không chứng minh mắt đang đọc; tách `readMs`, `listenMs`, `assistanceMs`, `quizMs`; mỗi thời điểm chỉ thuộc một loại.

Tính thời gian khi visible, foreground session, không pause, có tương tác trong 60s gần nhất; flush khoảng 15s, trên pause/visibility/route. Union interval để không double count hai tab; mở lâu không tương tác dừng, không backfill lúc hidden/crash. Không tự tính WPM hay xếp hạng tốc độ.

Nếu interval các loại chồng nhau do nhiều tab/import, chia theo boundaries rồi chọn priority quiz → assistance → listen → read cho từng phần, total là union. Không cộng tổng từng loại trước khi resolve overlap; pause không tạo interval. Union/priority phải cho cùng output bất kể thứ tự input.

Recommendation v1 chỉ dùng ba session hợp lệ mới nhất ở cùng CEFR, khác story, không help, không repeatExposure, đủ ≥3 câu hợp lệ và completed. Ngoài ra không có recommendation tăng/giảm tự động. Tự đánh giá Dễ/Vừa/Khó là tùy chọn và luôn có nút tự chọn mức.

- Cả ba ≥80%, ít nhất hai đánh giá “Dễ”, không đánh giá “Khó”: gợi ý tăng **một** mức (C2 thì giữ).
- Ít nhất hai <60% hoặc ít nhất hai đánh giá “Khó”: gợi ý giảm một mức hoặc bài ngắn hơn (A1 thì chỉ ngắn hơn).
- Các trường hợp còn lại: giữ mức, ưu tiên dạng câu sai nhiều nhất; tie theo gist→detail→vocabulary→reference→inference.
- Recommendation giải thích dựa vào ba bài nào bằng ID/title tại runtime, không export title private vào evidence. Chấp nhận suggestion mới đổi spec; không tự đổi profile/đặt bài/tạo request.

Ngưỡng này cần điều chỉnh qua thử dùng sau release; test boundary deterministic. Bài mới ở mức khác chưa đủ ba phiên thì hiện “Chưa đủ dữ liệu để gợi ý mức”, không suy ra từ số lần tra từ.
