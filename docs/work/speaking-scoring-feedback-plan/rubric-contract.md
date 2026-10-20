# Hợp đồng tiêu chí và tổng hợp điểm

Sở hữu các quyết định chấm của S1/S3/S4/S7/S8/S9/S10. [Plan](plan.md) giải thích cho người đọc; [data](data-contract.md) định nghĩa shape; [API](api-contract.md) định nghĩa đường chấm. Các trọng số là thiết kế học tập của app, không phải chứng chỉ.

## R1 · Preset và criterion ID

Điểm thành phần là số nguyên0–100 hoặc null. Các ID cố định, không dùng tên tiếng Việt làm khóa. `coherence` là tổ chức/liên kết ý; `fluency` là dòng nói nghe được; `prosody` là trọng âm/nhịp/ngữ điệu. Không chấm một lỗi hai lần chỉ để hạ điểm.

| Preset / rubricVersion mới | Đúng bộ tiêu chí có trọng số | Áp dụng |
|---|---|---|
| `productive` / `productive-audio-1` | pronunciation20, fluency20, vocabulary20, grammar20, coherence10, task10 | Sprint, Activator, Forbidden, retell bằng lời mình |
| `dialogue` / `dialogue-audio-1` | pronunciation20, fluency20, vocabulary15, grammar15, coherence10, task10, interaction10 | Cả ba mode chat |
| `placement` / `fixed-speaking-2` | pronunciation20, fluency20, vocabulary20, grammar20, coherence10, task10 | Mỗi task main+followup của fixed assessment |
| `content` / `content-text-1` | vocabulary30, grammar30, coherence20, task20 | Bài gõ chữ hoặc người học chọn chấm nội dung |
| `scripted` / `shadow-audio-5` | content25, pronunciation25, prosody25, fluency25 | Shadow/Echo/solo đọc mẫu |
| `ipa` / `ipa-audio-3` | pronunciation100 | Một từ/âm đang luyện |

Con số trong bảng là phần trăm; mỗi hàng bằng100. Cho `source:text` chỉ preset content. Audio dùng đúng preset theo route/task; client không được yêu cầu preset khác để né ràng buộc. Retell dùng productive, không dùng scripted exact-match. Không nâng số version cũ rồi đổi nghĩa fields tại chỗ.

## R2 · Hành vi của từng tiêu chí

| ID | Quan sát và phản hồi cần có |
|---|---|
| pronunciation | Độ dễ hiểu; âm/từ/cụm nào gây khó hiểu và cách tập. Chấp nhận biến thể accent hợp lệ; không chấm mức giống người bản ngữ. Chỉ phán xét âm/ngữ điệu từ audio. |
| fluency | Duy trì dòng nói, ngắt cụm/ngập ngừng/lặp gây gián đoạn; cho một bài luyện cụm. Không quy số từ/phút hoặc thời lượng timer thành điểm. |
| vocabulary | Chính xác, phù hợp ngữ cảnh/collocation, range, paraphrase. Từ khó dùng sai không được thưởng. Activator cần kiểm tra từ đích trong câu thực tế. |
| grammar | Accuracy và range vừa với nhiệm vụ; gồm đại từ, thì, agreement, mạo từ, số nhiều, cấu trúc. Chỉ sửa lỗi thực tế, không ép câu phức tạp ở A1. |
| coherence | Trình tự ý và liên kết đủ cho loại câu trả lời. Câu ngắn đúng vẫn có thể mạch lạc; không yêu cầu bài luận. |
| task | Đúng câu hỏi hiện tại, mục tiêu và ràng buộc. Chấm nội dung/ý định giao tiếp, không chấm quan điểm hoặc kiến thức chuyên môn. |
| interaction | Dùng các lượt trước đó để xét phản hồi, hỏi lại/làm rõ, lịch sự, phát triển/khép hội thoại. Không cần thấy lượt tương lai. |
| content | Bài scripted đọc đúng/đủ nội dung tham chiếu; cho phép lỗi nghe/ASR bất định theo guards đang có. Đây không phải vocabulary chủ động. |
| prosody | Trọng âm từ/câu, ngữ điệu và cách chia cụm của bản thu. Không tuyên bố đồng bộ với audio mẫu nếu request chỉ chứa text tham chiếu. |

Mỗi criterion có `positive`, `advice`, `practice`; `corrections` có thể rỗng nếu không nghe/thấy lỗi. Các sửa lỗi có thể gồm câu/cụm gốc và câu sửa, nhưng không bắt quote/timestamp như điều kiện thành công. Không bịa IPA; cần IPA thực thì tra dictionary→Gemini theo hệ hiện có, ngoài đường chấm nếu chưa cần.

## R3 · Công thức, partial và missing

1. Validate đúng preset/bộ criterion và miền điểm trước mọi phép tính; không clamp dữ liệu invalid thành điểm hợp lệ. Chuỗi `"80"`, NaN, điểm lẻ từ model khi yêu cầu integer, thiếu/trùng criterion đều là invalid response.
2. `rawScore = sum(score[id] * weight[id]) / 100`; `overallScore = Math.round(rawScore)` khi mọi criterion có trọng số đều có điểm. Không làm tròn từng tích hoặc thay trọng số tùy phần bị thiếu.
3. `usable`: mọi criterion áp dụng có điểm, overall tính được. `partial`: ít nhất một criterion thiếu vì thật sự chưa đánh giá được; giữ điểm/góp ý hữu ích, overall null. `insufficient`: không đánh giá được bài, mọi điểm/overall/level null, không sinh corrections; một lời chỉ dẫn thu/làm lại.
4. Thiếu key/mạng/quota/JSON lỗi là lỗi request, không tạo `insufficient` giả để đánh dấu đã chấm. `skipped` không có assessment/điểm, không lấy0 làm đại diện.
5. Lời nói rõ nhưng sai đề hoặc yếu: điểm thấp ở tiêu chí tương ứng, không yêu cầu thu lại chỉ vì học viên làm sai. Với productive/dialogue, không xóa điểm pronunciation hợp lệ để ép overall0. Nội dung lạc đề không được báo là lỗi kỹ thuật.
6. Text-only tạo content score riêng; không giả audio/phonetics, không gộp với audio để nâng tổng.

Fixture công thức tự tạo: productive P60/F65/V72/G62/C76/T85 → `67.9` → **68**. Cùng điểm nhưng thiếu P → overall null. Sáu criterion100 →100; tất cả0 có lời nói đánh giá được →0. Null không bao giờ tự thành0.

## R4 · Luật bổ sung theo bài

- **Sprint:** task giữ cùng topic và các vòng đã freeze; score từng vòng theo productive. Tổng điểm các vòng lấy trung bình các vòng fully-scored cùng rubric/source; hiển thị coverage nếu còn vòng chưa chấm/bỏ qua. So sánh tiêu chí giữa các vòng cùng preset; không kết luận fluency tiến bộ từ bài ngắn/nhanh hơn. Mặc định không thêm request summary nếu kết quả mỗi vòng đủ dựng phần so sánh.
- **Activator:** giữ token/inflection matching local, `contextWords` chỉ nhận từ trong frozen target set dùng đúng ngữ cảnh. Grammar/Vocabulary và task không phạt nhân đôi cùng token. Giữ `wordIds`/badge semantics hiện có.
- **Forbidden:** local whole-token matching vẫn là nguồn xác định từ cấm. Task xét tuân thủ và giữ nghĩa; Vocabulary xét paraphrase/ngữ cảnh. Không báo trúng từ cấm chỉ vì một substring; không trừ máy móc nhiều lần cùng vi phạm.
- **Opinions:** xét lập trường/lý do/ví dụ khi đề và target cần; không chấm người học có đồng ý với AI hay không. Không bắt mọi câu đều có phản biện.
- **Roleplay:** xét mục tiêu giao tiếp và register trong tình huống; giữ completed objective IDs thực, không phát sinh mục tiêu mới từ chấm điểm.
- **Custom QA:** theo AI utterance đang được trả lời; root topic chỉ là bối cảnh. Không dùng lượt tiếp theo để hồi tố câu hỏi.
- **Placement:** main+followup một task; một lượt skip vẫn chấm phần có audio, task phản ánh ý đã làm. Không có audio ở cả hai thì task không có score. Mức đề là target, không phải CEFR đạt.
- **Scripted:** sau tính raw score áp dụng các source/content/coverage guard hiện có. Uncertain source/không tách được lời người học → không có điểm; mismatch/wrong-language được xác nhận giữ0 theo guard; partial coverage giữ cap hiện hành. Lưu rawScore và overall cuối nếu cần giải thích cap, không hiển thị chúng như hai điểm cạnh tranh.
- **Retell:** source/speech-identity guards vẫn áp dụng, nhưng bỏ exact-word coverage cap. Nói lại bằng từ khác đúng ý là hợp lệ. Không dùng thay đổi rubric để sửa AEC/đường thu.
- **IPA:** sai rõ một từ vẫn có thể có điểm thấp; silence/noise/không nghe rõ → null. Không sinh grammar, fluency hoặc CEFR. Threshold màu giữ hiện tại: <50 đỏ,50–80 cam,>80 xanh; không lấy threshold Shadowing để đổi IPA.

## R5 · CEFR và IELTS

- Bậc đúng thứ tự A1/A2/B1/B2/C1/C2. `targetLevel` thuộc đề/cấu hình; `estimatedLevel` là output nullable. Không copy target hoặc tra bảng overallScore để ra level.
- Productive/placement có thể trả CEFR cho bài có lời nói đủ để nhận xét. Dialogue **từng lượt** không gán level, chỉ tổng kết buổi mới có; scripted/IPA luôn null. Không cần một ngưỡng word-count cứng hoặc bước xác minh mới.
- Content text có level tùy chọn nhưng UI ghi “Mức nội dung”, không cập nhật acoustic profile. Câu ngắn chưa đủ nêu level vẫn có score/feedback cho phần quan sát được.
- Dialogue ở mode IELTS vẫn có điểm app0–100. Summary có thể thêm `ieltsEstimate` theo descriptor bốn nhóm: fluency+coherence, vocabulary, grammar, pronunciation; mỗi nhóm25%. Model trả từng band descriptor-based, code lấy trung bình và làm tròn half-band; không scale từ0–100 hoặc0–4. Không có đủ audio để xét bốn nhóm thì bỏ band, giữ kết quả khác hữu ích.
- Giá trị criterion band của IELTS estimate là integer0–9; overall ở bước0.5. Band0 chỉ khi có cơ sở từ phần thi thực, không dùng0 thay missing. Chỉ hiện nhãn “IELTS ước lượng”, không gọi là kết quả thi chính thức.

## R6 · Tổng kết nhiều lượt và nhiều nguồn

Audio và content text có summary riêng. Trong một summary, chỉ cộng kết quả fully-scored cùng preset/rubric/source; mỗi bài/lượt trọng số như nhau, không lấy độ dài để thưởng. Trung bình từng criterion rồi tính weighted total, chỉ làm tròn ở điểm hiển thị cuối. Coverage ghi riêng số assessed/eligible/skipped; không đưa missing vào mẫu số như0.

Summary chỉ dựa trên snapshot IDs+inputHash của thành viên đã chốt. Có điểm partial/missing thì có thể hiện điểm tạm tính của các lượt đủ, kèm `x/y` ngắn; không gọi đó là toàn bộ kỹ năng. Không gộp0–4 legacy với0–100 mới. CEFR/band từ model summary dùng kết quả/audio-context tương ứng, không số học quy đổi.

Một summary request có thể nhận cả nhóm audio và nhóm text nhưng phải trả hai phần tách biệt, level có scope rõ; không dùng text sửa sau thu để nâng mức nói. Tối đa ba priority toàn bài, rút từ lỗi lặp/quan trọng; không lấy feedback cuối làm recap. Khi Continue có lượt mới, snapshot summary cũ không còn là kết quả hiện hành; lưu/đọc history cũ vẫn an toàn.
