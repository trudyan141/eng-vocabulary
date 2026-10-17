# Shadowing theo chủ đề · kế hoạch đề xuất

Ngày nghiên cứu: 17/10/2026. Người dùng đã đồng ý hướng sản phẩm và yêu cầu chuẩn bị docs cho toàn plan; **đã giao triển khai toàn plan local**. Điểm triển khai/tiếp tục hiện tại: [START.md](START.md) → [progress.md](progress.md) → [tasks.json](tasks.json). Nguồn khảo sát: [findings.md](findings.md).

Bản này lưu thiết kế và lý do ban đầu. Contracts/task cards được liên kết từ START là nguồn yêu cầu thực thi hiện tại, chia MVP và các mở rộng thành13task; không cần đọc lại toàn bộ research mỗi lần tiếp tục.

## Quyết định sản phẩm đề xuất

Nâng `shadow_master` hiện có thành **“Shadowing · Nói theo mẫu”**, giữ đúng một mục trong nhóm Speaking ở `/practice`. Hiện tại tên “Nói theo nhịp tự nhiên” khiến người học khó nhận ra shadowing. Có workspace riêng, dùng cách nhập chủ đề/chọn bài/lịch sử quen thuộc của Speaking; phần học là audio và transcript, không dùng chat làm trung tâm.

Ý tưởng người dùng là luồng chính: **chọn chủ đề → AI tạo mẫu vừa sức → nghe và nói bám theo giọng mẫu → nghe lại bản thu**. AI tạo nội dung một lần cho bài; không liên tục tạo câu trả lời như Roleplay. Một bài phải giữ nguyên script và mẫu âm thanh trong các lượt so sánh.

Giữ `shadow_master` và các URL `/skills/training?...` đang tồn tại. Không thêm loại bài thứ mười, không chuyển đổi lịch sử Roleplay thành shadowing, không sửa lộ trình đã mở. Route mới đề xuất `/speaking/shadowing`; thêm lối vào từ `/speaking` và đổi đích card hiện tại ở `/practice`. Link bài cũ/lộ trình vẫn mở đúng nội dung và quay về đúng nguồn.

## Cách học và mặc định

| Cách luyện | Vai trò | Phạm vi |
|---|---|---|
| Nghe–dừng–nhại từng câu (echo) | Làm quen nội dung, chuẩn bị cho shadowing | MVP, mặc định khởi động cho A1–A2; ghi nhãn đúng |
| Nói bám khi mẫu vẫn đang phát | Shadowing cốt lõi, nghe và nói gần đồng thời | MVP; không bắt chờ hết câu rồi mới nói |
| Hiện chữ → ẩn chữ | Giảm phụ thuộc đọc; có thể mở lại khi vấp | MVP, người học tự chọn, không ép bỏ chữ |
| Thu → nghe mẫu/nghe mình lần lượt | Tự nhận ra chỗ ngắt nhịp, từ chưa rõ | MVP, so sánh cùng câu/cùng bản mẫu |
| Tập trung một điểm mỗi lượt | Ví dụ trọng âm hoặc nối âm, tránh sửa mọi thứ cùng lúc | MVP, gợi ý luyện; không giả làm phát hiện lỗi từ giọng |
| Kể lại ý bằng lời mình | Chuyển từ bắt chước sang tự diễn đạt | Sau MVP, tùy chọn, có thể nối Roleplay |
| Clip người thật + A–B repeat | Tiếp xúc ngữ điệu thật và tự chọn chất liệu | Giai đoạn sau; cần nguồn/timing/quyền sử dụng rõ |
| Nhắc luyện lại đoạn đánh dấu | Ôn đoạn khó qua nhiều buổi | Sau MVP; không thay thuật toán flashcard |

Thời lượng buổi mặc định 5–10 phút là lựa chọn UX cần thử với người học, không tuyên bố liều lượng tối ưu từ nghiên cứu. Mẫu ban đầu đề xuất A1 15–25 giây, A2 20–40 giây, B1–B2 30–60 giây, C1–C2 45–90 giây. Đây là khoảng thiết kế; thời lượng thật lấy từ audio, không đổi số từ thành timestamp. Tự chọn mức dễ hơn luôn có sẵn; A1–C2 là mức tác giả nhắm tới, không phải chứng nhận.

Một lượt tập trung vài câu, gợi ý lặp 2–3 lần và cho tiếp tục/luyện thêm; không khóa người học đến khi đạt 100%. Nói trễ sát giọng mẫu ở mức còn theo được, không áp một độ trễ 1–2 giây cho mọi người. Tốc độ khởi đầu 1×, cho giảm 0.8× rồi trở về tự nhiên khi sẵn sàng. Giữ nguyên giọng Settings trong bài; không tự đổi provider hay giọng để che lỗi.

## Luồng màn hình MVP

1. **Chọn bài.** Một ô chủ đề, mức CEFR nhận từ `/practice`, vài thẻ ví dụ, nút chính “Tạo bài shadowing”. Không key/lỗi mạng: giải thích và cho chọn bài biên soạn rõ nguồn. “Tiếp tục bài” và “Lịch sử” dùng mẫu tương tác chung. Không tự phát âm thanh khi tạo xong.
2. **Nghe và hiểu.** Chủ đề, mẫu ngắn, transcript tiếng Anh; nghĩa tiếng Việt mở khi cần. CTA “Nghe mẫu”, sau đó “Luyện từng câu”. Tập trung một câu có ngữ cảnh, không xếp toàn bộ cấu hình ra ngoài.
3. **Luyện từng câu.** Nghe câu → khoảng trống để nhại → nghe lại; “Nói bám theo mẫu” đưa sang bước tiếp. Ngắt cụm/trọng âm chỉ là gợi ý văn bản; bỏ ký hiệu khỏi đầu vào TTS.
4. **Shadowing.** Một CTA “Bắt đầu nói theo”; app phát mẫu, người học nói bám khi mẫu đang chạy. Thu âm là lựa chọn rõ ràng. Giữ nút Dừng và cho mở/ẩn chữ; không làm karaoke từng từ khi chưa có timing thật. Gợi ý tai nghe để giảm lọt giọng mẫu vào mic.
5. **So sánh.** “Nghe mẫu” / “Nghe mình” phát lần lượt, có “Thu lại” và tự đánh dấu câu khó. ASR không bắt buộc. Mỗi bản thu gắn đúng câu, lần thử, giọng/rate và phiên bản mẫu.
6. **Tổng kết.** Hiển thị số câu đã luyện, lượt nói theo, phút luyện thực, câu muốn luyện lại và tình trạng lưu. Một CTA “Luyện lại đoạn khó” hoặc “Về bài luyện” tùy còn đoạn được đánh dấu. Không dùng số “Câu đúng” của runner chung để kết luận chất lượng phát âm.

Mọi màn chỉ có một CTA chính tùy trạng thái. Tốc độ, số vòng, hướng dẫn và tùy chọn thu đặt trong Popup/Popover chung; giải thích ngắn dùng tooltip. Switch dùng `components/ui/Switch.tsx`. Dùng bốn theme/Pami/token hiện có, giữ tùy chọn âm báo và reduced motion. Không tạo một design system mới.

## Âm thanh: phải giải quyết trước UI hoàn chỉnh

**Rủi ro chính:** `learning-stop-audio` hiện dừng cả playback lẫn mic. Shadowing cần một chủ sở hữu phiên điều phối **một nguồn mẫu + một mic capture** có chủ đích. Đây là mở rộng hợp đồng audio, không phải bỏ cleanup toàn cục.

- Tách điều khiển raw `MediaRecorder` khỏi SpeechRecognition. MVP thu raw audio + nghe lại, không cần chạy nhận dạng cùng lúc mẫu. ASR tùy chọn chạy riêng sau lượt hoặc trên bản thu nếu có provider hỗ trợ; không tự upload âm thanh.
- Controller có phase chuẩn bị/đang phát/đang thu/so sánh/lỗi và token hủy cho cả phiên. Nguồn phát và capture có thể cùng hoạt động trong phase shadowing; lượt nghe so sánh chỉ có một nguồn phát. Tất cả audio ngoài phiên vẫn phải dừng.
- Start cue (nếu bật) kết thúc trước capture; mic sẵn sàng rồi mới phát mẫu. Lưu mốc actual recorder start và actual audio playing; đoạn chờ provider không tính là đã shadow. Giữ phần đuôi để người học nói hết, có giới hạn và Dừng chủ động.
- Stop/Escape/tab ẩn/rời route/logout dừng cả mẫu, mic, recognition nếu có, timer và request. Permission/provider trả muộn không được bật lại audio/mic. Đổi tốc độ khi đang thu kết thúc lượt trước; không trộn hai tốc độ trong một bản thu.
- Dùng capability adapter cho provider hiện có: audio Blob/URL, phát được, seek được, boundary/timing có hay không. Không coi `useTTS()` hiện tại đã cung cấp timeline; nó chỉ trả trạng thái phát/chờ.
- MVP dùng **câu ngắn làm đơn vị audio**: mỗi câu là một clip/utterance hoàn chỉnh, nói bám ngay trong câu. Có thể luyện cả đoạn liên tục khi provider cho full clip ổn định; không hứa phát liền mạch nếu chỉ nối các lượt TTS có khoảng chờ. Không cắt giữa thought group chỉ để vừa giới hạn ký tự.
- Blob/URL provider: giữ đúng asset cho các lượt của cùng câu; cache có thể bị evict, khi đó báo cần chuẩn bị lại. Tốc độ phát trên cùng asset nếu adapter hỗ trợ; nếu phải synth lại thì ghi asset/rate mới, không giả là cùng mẫu.
- Browser TTS: hỗ trợ echo và shadow theo utterance, làm nổi **câu** bằng start/end; không hứa seek A–B, download hay karaoke từng từ. Nếu thiết bị không phát + thu đồng thời ổn định, cung cấp echo/không thu có nhãn; không tính thành bằng chứng shadowing có ghi âm.
- Chọn codec bằng `MediaRecorder.isTypeSupported`, giữ MIME thật, xử lý recorder error/empty Blob và playback failure. Không ép mọi thiết bị dùng WebM. Không gọi mock là bằng chứng Safari/iPhone thật.

## Dữ liệu và chấm phản hồi

Tái dùng Skills repository và phạm vi owner hiện tại. Mở rộng schema **cộng thêm**, có validator/backup/cloud projection tương ứng; không thêm database riêng. Chỉ tăng DB version nếu cần store/index mới và xác nhận version thực tế trước khi làm.

| Nhóm | Dữ liệu đề xuất |
|---|---|
| Nội dung bất biến | `shadowingVersion`, lesson/exercise/content ID, chủ đề/mức, source/model/promptVersion, sentence ID/text, chunk spans và một focus luyện mỗi câu |
| Audio tham chiếu | provider/voice/model/locale, rate, asset key/hash nếu có; duration/boundary từ nguồn thật hoặc null; provenance timing rõ, không nhận timestamp LLM bịa |
| Checkpoint | phase, sentence ID, transcript visibility, tốc độ, các lượt/đoạn đã luyện, câu đánh dấu khó, attempt/revision/epoch hiện có |
| Evidence lượt thử | stable take ID, câu/mode, trạng thái nghe/thu/hủy, actual timing và recordedMs, Blob local nếu có, availability, transcript source nếu có, tự đánh giá |
| Feedback | tự so sánh; transcript coverage nếu có ASR phải ghi là đối chiếu chữ; pronunciation/fluency/prosody null khi chưa có bộ chấm audio |

Không lấy điểm grammar/vocabulary của `/api/skills/exercise` làm điểm shadowing: đọc lại nguyên mẫu không chứng minh khả năng tự nói. Cần nhánh rubric riêng cho `shadow_master`; MVP chỉ ghi evidence và hướng dẫn tự nghe, không gọi AI text scorer chung mặc định.

Cho lưu lượt audio hợp lệ mà không bắt gõ transcript. Bản thu im lặng/rỗng không đủ để tính luyện nói; kích thước Blob không chứng minh có giọng. Kiểm tra tín hiệu có thể lọc im lặng thô nhưng không chứng minh người học nói đúng hay phân biệt hoàn toàn tiếng mẫu lọt mic. Cho luyện không thu, lưu là người học tự xác nhận; text-only lưu riêng, không thành acoustic mastery. Skip/cancel/error không tính như đã nói xong.

Phiên mới theo topic phải có ID mới; `standalone()` hiện dùng ID cố định theo profile/type/level và không đủ cho “tạo bài khác”. Không ghi đè bài đã mở. Spec mới được version, nội dung cũ có adapter chỉ đọc và nhãn khả năng tương ứng.

Giữ bản thu trên thiết bị, không đưa Blob vào outbox; thiết bị khác chỉ thấy metadata/“Bản thu ở thiết bị ban đầu”. Backup hiện giới hạn 5 MiB/clip, 25 MiB tổng: phải giữ giới hạn hoặc thay đổi có thiết kế riêng, không lặng lẽ bỏ bản thu khi export. Đặt giới hạn các bản thu **mới** ngay trước triển khai theo dung lượng đo từ codec; nếu đầy cho xóa/xuất/ghi không lưu có nhãn, không tự xóa lịch sử cũ. Chỉ hiện “Đã lưu” sau commit, retry không thêm completion event thứ hai.

## Các chặng triển khai

### Shadowing cá nhân hóa trong lộ trình · yêu cầu bổ sung 17/10/2026

**Phạm vi MVP bắt buộc:** Shadowing có cả luyện tự do và bài trong lộ trình được tạo từ kết quả assessment của từng người. Không để tích hợp lộ trình thành tính năng mở rộng sau MVP.

Repo đã luân phiên `shadow_master` / `speaking_sprint_432` ở block thứ ba 15 phút mỗi ngày. Tuy nhiên hiện `buildCourse()` chỉ lấy Speaking band, chủ đề tuần cố định và từ đã lưu; chưa có policy chuyên biệt cho shadowing. Nâng chất lượng block này, giữ 8 tuần × 7 ngày × 4 block và tổng dự kiến 60 phút/ngày. Ngày28/56 tiếp tục dùng block đó cho assessment; không cộng thêm 15 phút shadowing hay bỏ bài sprint.

Luồng đề xuất: **hoàn thành test → profile snapshot có nguồn/độ tin cậy → xem đề xuất shadowing → bắt đầu lộ trình (hoặc áp dụng vào phần chưa học) → tạo đúng bài khi mở → luyện/lưu → điều chỉnh bài chưa mở từ bằng chứng mới**. Trang kết quả giải thích ngắn như “Bắt đầu bằng câu ngắn, có chữ; ưu tiên nghe rõ cụm từ” và cho đổi mức luyện. Không tự thay lộ trình đang học sau retest.

| Đầu vào | Dùng để thiết kế bài | Giới hạn |
|---|---|---|
| Listening band + source/confidence | Mức khó nghe, độ dài mẫu ban đầu | Null/coverage thấp giữ là tạm thời, không biến default thành điểm test |
| Speaking estimate từ transcript | Độ phức tạp từ/câu để người học theo được | Không suy thành năng lực bắt chước, phát âm hoặc ngữ điệu |
| Listening subscores có độ phủ | Chọn gợi ý luyện phù hợp; ví dụ yếu connected speech thì chú ý nghe các cụm/nối âm | Yếu nghe nối âm không có nghĩa đã phát hiện lỗi phát âm nối âm |
| Mục tiêu và chủ đề người học tự chọn | Tình huống giao tiếp, từ hữu ích trong nội dung | Chủ đề để trống dùng chủ đề tuần hiện có; không cần kéo dài bài test để hỏi lại |
| Từ đã lưu + buổi luyện trước | Đưa một ít từ phù hợp vào ngữ cảnh, chọn câu đã đánh dấu để ôn | Frozen word IDs; không nhồi từ vượt mức hoặc đổi lịch flashcard |
| Audio assessment nếu thật sự có | Trọng tâm sửa âm/ngữ điệu có bằng chứng | MVP chưa có scorer; trường này null, không phân tích giọng từ transcript |

**Policy khởi đầu đề xuất `shadowing-policy-1` (heuristic sản phẩm, chưa hiệu chuẩn):**

- Có cả hai band hợp lệ: lấy band thấp hơn làm mức nội dung ban đầu cho shadowing vì cần phối hợp nghe và nói. Đây là mức luyện đề xuất riêng; không hạ/sửa Listening hoặc Speaking trong profile. Nếu confidence thấp, gắn nhãn tạm thời và cho thử dễ hơn.
- Chỉ có một band: dùng band đó để mở bài thử, nhãn chưa đủ dữ liệu cho kỹ năng còn lại. Cả hai thiếu: mức thử A2 có thể đổi; không báo là kết quả test.
- Chỉ dùng subscore có ít nhất ba câu scorable như hợp đồng diagnostic hiện tại. Chọn một focus ưu tiên từ dữ liệu đủ độ phủ; nếu hòa/thiếu thì dùng bài làm quen chung, không bịa điểm yếu. Lưu source item/profile references và lý do chọn.
- Độ dài câu/đoạn, cách khởi động có chữ/echo và gợi ý trọng tâm lấy từ preset theo mức. Tốc độ bắt đầu 1× với mẫu ngắn vừa sức; giảm 0.8× khi người học cần, không ép nghe nhanh để chứng minh trình độ.
- Có thể thêm **bài làm quen shadowing tùy chọn** 2–3 câu sau test: thử nghe/echo/nói bám, chọn “Theo kịp / Hơi khó / Quá khó”, thử mic nếu muốn. Dùng để chọn hỗ trợ và độ dài; không tính vào CEFR hay bắt có mic mới tạo được lộ trình. Không mở rộng bài test bắt buộc ở MVP.

Ví dụ synthetic: Listening A2, Speaking B1 từ transcript, connected speech 1/3 → shadowing khởi đầu A2, câu ngắn có nghĩa rõ, gợi ý nghe cụm nối âm, echo trước khi bám mẫu, có thể ẩn chữ sau. Người Listening B2/Speaking B2 với đủ độ phủ → mẫu B2 dài hơn trong khoảng thiết kế, vào nói bám sớm hơn. Cả hai vẫn giữ quyền mở chữ, giảm tốc độ và luyện lại.

**Tiến triển 8 tuần có điều kiện:** tuần1–2 làm quen/nhại/bám câu ngắn; tuần3–4 bám cụm dài hơn và thử ẩn chữ; tuần5–6 duy trì nhịp đoạn dài hơn, ôn câu khó; tuần7–8 biến đổi chủ đề và có bước nói lại ý tùy chọn. Các mốc là định hướng, không tự tăng độ khó theo lịch nếu người học còn thấy quá khó; bắt đầu ở mức cao không phải quay lại bài nhập môn giống mọi người. Retest giữa/cuối kỳ giữ vị trí hiện tại.

**Điều chỉnh từ buổi học:** lưu self-report, mode thực, thời gian luyện, câu đánh dấu, recording availability và assessment nếu có. Đề xuất review sau ba buổi shadowing có tương tác thực; nếu hai trong ba buổi tự báo quá khó, giảm một yếu tố (độ dài/hỗ trợ), nếu hai trong ba theo kịp thì gợi ý giảm hỗ trợ hoặc tăng nhẹ độ dài. Mỗi lần chỉ đổi một yếu tố, cho người học giữ mức cũ, log policy version/reason. Không tự nâng CEFR hoặc kết luận mastered từ lượt mở bài, số phút, ASR similarity hay tiếng mẫu lọt mic. Đây là thử nghiệm policy cần pilot, không phải công thức nghiên cứu đã xác nhận.

Mỗi spec lộ trình mới đóng băng `profileRevisionId`, `policyVersion`, mức shadowing, focus/reason/evidence references và từ/chủ đề được chọn. Nội dung chỉ sinh khi mở bài, không gọi AI cho cả56ngày. Thay đổi policy/assessment tạo revision cho phần chưa mở; bài đang học/đã học và liên kết cũ giữ nguyên. Không đưa blob/audio riêng tư hoặc chuỗi feedback chưa chuẩn hóa vào prompt lộ trình.

**Tác động triển khai:** P1 thêm selector/policy thuần và schema cho personalization, `curriculum.ts` binding profile/spec; P2 thêm preview ở `DiagnosticResults`/`CourseStart`, entry từ ngày học và back đúng origin; P3 lưu immutable references/revision cùng evidence; P4 kiểm tra hai profile khác nhau tạo bài khác phù hợp, thiếu band/subscore không bịa, test → tạo lộ trình → mở đúng ngày → luyện → reload, retest giữ nguyên bài đã mở, tuần4/8 không vượt ngân sách. Kiểm tra shared runner trên chín loại vẫn bắt buộc.

| Chặng | Công việc và file liên quan | Điều kiện đạt |
|---|---|---|
| P0 · kiểm chứng audio | Spike local bằng fixtures tổng hợp, kiểm tra `usePracticeRecording`, `useTTS`, `services/tts`; thử playback + capture trên desktop và thiết bị thật | Nghe + thu đồng thời hoạt động trên ma trận thiết bị mục tiêu, cleanup đúng; ghi rõ nhánh capability/fallback. Nếu chưa đạt, chỉ công bố echo, chưa gọi full shadowing sẵn sàng |
| P1 · lesson + identity | `lib/learning/types.ts`, `schema.ts`, `content-schema.ts`, `generation.ts`, `curriculum.ts`, `api/skills/generate`; module shadowing riêng cho schema/adapter | Tạo topic khác thành bài khác, server/client validate, sai schema/timeout/retry không phá phiên cũ; sample theo level và nguồn rõ |
| P2 · player + workspace | `components/shadowing/*`, route `/speaking/shadowing`, dispatch từ `ExerciseRunner`; dùng `PracticeWorkspace`, `LessonAudioPlayer`, Popup, thẻ mẫu/lịch sử hiện có | Trọn luồng nghe → echo → shadow → so sánh → tổng kết; link legacy/lộ trình dùng cùng workspace, giữ origin/back. Không copy nguyên Roleplay hoặc viết runner thứ hai có persistence riêng |
| P3 · lưu/khôi phục | Skills repository/checkpoint/commit, validation/backup, cloud sanitizer, history/progress adapters | Reload đúng câu/phase; take cũ nghe lại được khi Blob local còn; stale/save fail/two tabs/import idempotent; owner tách biệt, không mất dữ liệu cũ |
| P4 · nghiệm thu MVP | Tests hẹp sau đó integration/production UI do chạm audio/data dùng chung | Đạt ma trận dưới; ghi riêng live-provider/device còn thiếu |
| P5 · mở rộng | clip người thật, A–B và alignment thật, ôn đoạn khó, kể lại ý/nối Roleplay, audio assessment tùy chọn | Chỉ làm sau khi MVP hữu dụng; không kéo vào chặng đầu |

`components/shadowing/*` và route mới là vị trí đề xuất, chưa tồn tại. CSS mới có owner/layer duy nhất, đăng ký trong CSS ownership; shared player/shell giữ owner hiện tại. Khi làm P2 cần trích orchestration dùng chung thay vì nhân bản logic lưu của `ExerciseRunner`. Không sửa các runner còn lại ngoài seam bắt buộc; kiểm tra hồi quy seam đó trên cả chín loại.

Chấm audio nâng cao là tùy chọn P5 qua boundary `speaking-audio-assessment.ts` hiện có. Trước khi chọn dịch vụ phải thử trên mẫu đọc thật có reference, tiếng ồn/silence/giọng mẫu lọt mic và nhiều giọng người Việt; kiểm tra tương quan với giáo viên, locale, chi phí và quyền gửi audio. Azure là một ứng viên có tài liệu scripted assessment/prosody; chưa phải quyết định tích hợp hay yêu cầu cài key mới cho MVP.

## Nghiệm thu khi triển khai

- **Học đúng:** người dùng nhận ra chữ Shadowing; có nghe–nhại và bám audio thật; cùng bản mẫu khi so sánh; mở/ẩn chữ; thu lại không mất nhầm take; nghe-only/text-only/echo không bị báo là phát âm đã đạt.
- **AI:** chọn đúng Gemini model Settings, hủy/retry đúng phiên, lỗi schema/quota/network có phục hồi; lưu thành công mới mở học. Dữ liệu chủ đề là data, không phải system instruction. Không sinh IPA/timestamp thiếu căn cứ.
- **Audio:** synthetic race tests cho permission pending, start thực, recorder stop/ondataavailable, tail, mute/rate/hidden/Escape/navigation, late provider; Blob rỗng/silence/codec lỗi; không để mic/sample/replay ngoài phiên tranh nhau. Chạy hồi quy Roleplay/Dictation/IPA vì dùng chung audio.
- **Data:** roundtrip bài cũ/mới, reload, scope switch, hai tab, quota/transaction abort, duplicate completion, backup giới hạn audio, sync không chứa credentials/Blob và thiết bị khác báo thiếu recording đúng. Không dùng dữ liệu học thật.
- **UI:** setup, nghe, echo, shadow, compare, tổng kết, lịch sử và mọi Popup; 320/390/430/768/1280+, zoom200%, bốn theme, focus/keyboard, long Vietnamese, loading/error/denied/unsupported/expanded. Không tràn/chồng/cắt/mất scroll. `npm run check:css` bắt buộc nếu đổi UI/CSS.
- **Kiểm tra theo rủi ro:** unit/schema/controller/repository trước; integration và E2E production khi các phần nối nhau; build chỉ ở nghiệm thu implementation, không build cho bản kế hoạch này. Dùng Node24/npm, output `.next-shadowing`, logs/evidence `.local/shadowing-*`. Chỉ tái chạy khi input đổi hoặc còn lỗi.
- **Đánh giá hữu ích:** pilot vài người học ở các mức khác nhau; xem họ có bắt đầu được, theo kịp, nghe ra một điểm cần sửa và muốn luyện lại không. Nếu đo tiến bộ, dùng bài chưa luyện + đánh giá người nghe trước/sau; không suy diễn từ streak hay số phút.

## Thứ tự ưu tiên

Làm trọn MVP chủ đề + echo + shadowing + thu/so sánh + lịch sử trước. Hoãn YouTube/import video, waveform phức tạp, karaoke từng từ, nhiều giọng trong một bài và điểm phát âm AI. Chưa có ước lượng ngày cố định: kết quả P0 và việc tích hợp persistence dùng chung quyết định effort thực tế.
