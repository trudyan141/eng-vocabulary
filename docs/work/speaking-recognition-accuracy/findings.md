# Speaking recognition audit · bằng chứng và ghi chú triển khai

Đầu ra cho người đọc: [plan.md](plan.md). Đây là phụ lục audit **trước khi sửa**; các mô tả hook cũ bên dưới thuộc baseline, không phải hành vi bản thử mới. Trạng thái triển khai nằm ở [checkpoint](progress.md) và [evidence triển khai](evidence/implementation.json). Snapshot source tại HEAD `f499005e598748a4beed4b4e8cf43a18797cb2d5`; nhánh plan riêng. Quyết định hiện tại: chặng 1–3 chỉ tối ưu code/công cụ/model hiện có trên cả mobile và desktop; chặng 2 đo chất lượng thu và nhận chữ rồi tối ưu tiếp, chặng 3 tối ưu phản hồi theo bài. Mọi thử model mới, kể cả benchmark desktop, để chặng 4 trở đi. Các repo bên dưới là khảo sát đã có, không phải dependency cần cài. Khảo sát không cài thư viện/skill/model hoặc gọi provider bằng dữ liệu học; bản thử chặng 1–3 sau đó chỉ sửa code hiện có, không thêm dependency/model.

## Những đường gọi ở baseline trước triển khai

| Luồng | File chính | Kết luận từ source |
|---|---|---|
| Ba mode chat | [SpeakingWorkspace](../../../src/components/roleplay/SpeakingWorkspace.tsx), [capture hook](../../../src/hooks/useSpeakingCapture.ts), [dictation insertion](../../../src/lib/speaking-dictation.ts) | Dùng chung hook browser ASR, `en-US`, continuous/interim. Không MediaRecorder ở luồng này. `onText` nhận cả draft sau khi ghép vào caret làm original; chưa có kênh raw ASR/audio độc lập. |
| Chấm chat | [speaking-coach route](../../../src/app/api/speaking-coach/route.ts), [session definitions](../../../src/lib/speaking-learning.ts) | Feedback text rubric v3: Relevance, Organisation, Vocabulary, Grammar (0–4), acoustic null. Prompt đã phân biệt 3 mode và cấm suy ra phát âm/CEFR người học từ text; cần giữ điều này. |
| IPA | [IPAPracticeModal](../../../src/components/speaking/IPAPracticeModal.tsx) | Browser ASR và MediaRecorder riêng. `analyzePronunciation` dùng Levenshtein trên chữ, ưu tiên từ cuối; target xuất hiện ở bất kỳ đâu trong các từ nhận được có thể cho 100. Audio không tham gia tính điểm. Timer 400ms và stop/start cần tái hiện riêng; chưa kết luận lỗi thực trên thiết bị. |
| Shadowing capture | [audio-controller](../../../src/lib/shadowing/audio-controller.ts) | Raw capture bắt đầu trước playback, có tail 1500ms; đợi final dataavailable/onstop. Có cancellation, MIME fallback, giới hạn bytes/time. Constraints echoCancellation/noiseSuppression không chứng minh audio chỉ chứa người học. |
| Shadowing feedback | [adapter](../../../src/lib/shadowing/audio-assessment.ts), [API](../../../src/app/api/shadowing/assess/route.ts) | Có gửi audio/reference đến Gemini sau consent. Cố ý chỉ qualitative; pronunciation/fluency/prosody null. Đây không phải bộ chấm âm đã hiệu chuẩn hoặc đường bảo đảm miễn phí. |
| Skills / diagnostic | [usePracticeRecording](../../../src/hooks/usePracticeRecording.ts), [ExerciseRunner](../../../src/components/skills/ExerciseRunner.tsx), [DiagnosticUI](../../../src/components/skills/DiagnosticUI.tsx), [exercise API](../../../src/app/api/skills/exercise/route.ts), [assess API](../../../src/app/api/skills/assess/route.ts) | Hook thu Blob cục bộ + browser ASR. Diagnostic lưu recording nhưng chấm transcript. Assess route reexport exercise route. Chưa có metric acoustic; không suy ra từ blob chỉ vì blob tồn tại. |
| Audio provider boundary | [speaking-audio-assessment](../../../src/lib/speaking-audio-assessment.ts) | Có interface/validation/consent/abort và unavailable. Chat không cấu hình provider chấm âm. Shadowing dùng boundary này cho qualitative, không được mô tả là toàn app chưa hề có audio processing. |
| Hook cũ | [useSpeechInput](../../../src/hooks/useSpeechInput.ts) | Tìm caller dưới src không thấy ngoài định nghĩa. Không lấy logic confidence/restart của hook cũ làm mô tả chat hiện tại; không xoá chỉ trong task plan. |

## Hai tình huống đã tái hiện

Audit thực thi source hook sau TypeScript transpilation, stub React lifecycle và browser ports; không mount app và không dùng mic. Script tại `.local/speaking-recognition-accuracy/audit.cjs`; kết quả [capture-audit.json](evidence/capture-audit.json).

1. Emit interim `I want` → gọi `stop()` → emit final `I want some water`: source gọi `abort`, xoá handler, draft chỉ còn interim. Xác nhận event này bị bỏ, không xác nhận tần suất xảy ra trên browser thật. `submit()` còn đọc draft trước `captureStop()`, nên chỉ đổi abort thành stop mà không đổi orchestration chưa đủ.
2. Emit `I want` → reanchor caret → engine sửa thành `I would like some water`: `consumed` không còn là prefix, guard returns; không có callback cập nhật. Cần giữ an toàn trước sửa tay mà vẫn tiếp nhận revision hợp lệ của engine.

Lệnh chạy trên Node24.14.1: `node .local/speaking-recognition-accuracy/audit.cjs` → 2/2 assertions đạt, xác nhận hành vi hiện có. Đây là audit finding, không phải regression test chứng minh đã fix.

API semantics: [abort](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition/abort) không cố trả result; [stop](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition/stop) cố trả result dựa trên phần đã thu. Stop bình thường cần chờ settlement giới hạn; hủy/navigation vẫn abort và bỏ sự kiện cũ.

## Cách thay ở đúng owner sau duyệt

- Giữ một capture lifecycle dùng chung: permission/preparing/recording/finalizing/ready/cancelled/error. ASR adapters nhận cùng nguồn audio do app sở hữu khi engine hỗ trợ; Web Speech legacy không được giả định dùng được cùng MediaStream trên mọi browser.
- Chat, Skills và IPA cùng core nhưng policy khác về turn length, silence, reference và retention. Shadowing giữ playback/capture controller phối hợp hai chiều; không ép thành chat stop-TTS vì đang cần phát mẫu.
- Normal stop và cancel khác nhau; đợi final chunks/ASR hoặc deadline rồi mới snapshot submit. Epoch/session/owner fencing tiếp tục chặn callback từ lượt cũ. Core thay đổi phải có failing regressions và test production các callers.
- Các state interim/final/edit tách biệt; lưu recognition raw, confirmed text, edits, audio-to-text association và engine/model/rubric version. Không lấy draft đã có chữ gõ sẵn làm raw speech. Đo fluency trên timeline gốc, không trên audio đã VAD cắt im lặng.
- Chặng 1–3 kiểm tra MIME/duration/sample rate/channel thật khi cần; không đổi nhãn để giả resample. Giữ đường audio gốc và bản xử lý riêng nếu thử xử lý tín hiệu; A/B AEC/noise suppression bằng chức năng browser hiện có. Đo mức tín hiệu/thiếu đầu cuối không phải đo phát âm. Chưa ấn định một bộ constraints tốt cho mọi thiết bị. Worker/lazy model loading, cache model và GPU device-lost là ghi chú chặng 4+, không thêm vào đợt đầu.
- Không mớm toàn câu đáp án cho decoder trong bài chấm đọc; ASR độc lập trước rồi mới so reference. Alignment chỉ căn thời gian, không tự là điểm phát âm. ASR confidence/GOP/DTW cũng cần calibration; không tự chuyển thành xác suất đúng hoặc điểm 0–100.
- Chặng 1–3 không đối chiếu bằng model ASR thứ hai và không đổi engine. Nếu chặng 4 được chọn nghiên cứu model, mới xem xét benchmark cùng audio/decoding/quantization; engine nhanh không mặc nhiên tăng accuracy.

## Nguồn công khai đã khảo sát · chỉ dùng xem xét từ chặng 4

Metadata [research.json](evidence/research.json) lấy trực tiếp GitHub REST/Hugging Face API, chỉ chọn trường công khai. Sao và pushed_at có thể thay đổi; pushed_at không chứng minh release đã được test. Không có API credential. Python urllib ban đầu lỗi kết nối, đã lấy được bằng curl; không cài CA, sửa SSL hoặc thay environment.

- [Transformers.js](https://github.com/huggingface/transformers.js): runtime Apache-2.0; WASM/WebGPU, quantized models và custom asset paths. README không chứng minh mọi browser chạy được mọi model. Cần test exact model/backend/dtype trên thiết bị.
- [Xenova base.en](https://huggingface.co/Xenova/whisper-base.en), [small.en](https://huggingface.co/Xenova/whisper-small.en): Apache-2.0 được khai báo ở model card/API, revision có trong metadata. [onnx-community base.en](https://huggingface.co/onnx-community/whisper-base.en) không có license field trong snapshot API; không mặc định giấy phép runtime bao phủ nó. Chọn Xenova làm ứng viên thử trước; kiểm tra notice/upstream license khi đóng gói.
- [Whisper.cpp](https://github.com/ggml-org/whisper.cpp) / [faster-whisper](https://github.com/SYSTRAN/faster-whisper): MIT source, tuỳ chọn self-host trên máy sẵn có. Số RAM/dung lượng của whisper.cpp không áp dụng thẳng sang ONNX/browser. Chưa tải model lớn, chưa benchmark hoặc chọn default.
- [Silero](https://github.com/snakers4/silero-vad) MIT, [wrapper license](https://raw.githubusercontent.com/ricky0123/vad/master/LICENSE) ISC + model notice MIT. GitHub API báo NOASSERTION cho wrapper; đã đọc LICENSE, không coi NOASSERTION là miễn phí không rõ nguồn. Không xuất số VAD accuracy thành phoneme accuracy.
- [Sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx): Apache-2.0 source, có nhiều model/backend/platform. Chưa chọn weights/license cụ thể, nên chỉ là dự phòng khảo sát.
- [GOPT](https://github.com/YuanGongND/gopt): BSD-3-Clause source; nghiên cứu có điểm sentence PCC0.742 trên SpeechOcean762. PCC không phải 74,2% độ chính xác, không phải bằng chứng cho giọng Việt. Repo cập nhật cuối trong snapshot 2023, README cảnh báo bug inference; chưa chọn production, chưa xác minh toàn bộ weight/feature/data dependencies. Không đề xuất training trên dịch vụ thuê.
- [OpenPronounce](https://github.com/Halleck45/OpenPronounce): MIT source, self-host CPU; README nêu hai checkpoints khoảng 1,2GB mỗi cái, phụ thuộc ffmpeg/espeak-ng và giới hạn với accent/noise/children. Tuyên bố calibration tiếng Anh của tác giả chưa được xác minh độc lập trong app. Giấy phép code không tự bao phủ mọi weights/binary. Chưa chọn đóng gói hoặc production.
- [llama.cpp](https://github.com/ggml-org/llama.cpp) MIT + [Qwen3-4B](https://huggingface.co/Qwen/Qwen3-4B) Apache-2.0: chỉ là ứng viên cho text feedback/conversation cục bộ trên phần cứng có sẵn. Không suy ra acoustic scoring; không âm thầm thay selected Gemini model trong flow hiện tại. Muốn thêm local provider cần schema validation, timeout/cancel, provenance, secret/privacy boundaries và rubric evaluation riêng. Public app không thể trỏ localhost để dùng máy của chủ app; kết nối companion/HTTPS/auth/origin phải thiết kế riêng nếu hướng này được duyệt, không mở endpoint cá nhân công khai.
- [HF skills](https://github.com/huggingface/skills) Apache-2.0 source có transformers-js/local-model/evaluation workflows. Chỉ tham khảo danh mục/skill được link, chưa cài. Không chọn Jobs/SageMaker/Spaces compute làm giải pháp free. [Anthropic skills](https://github.com/anthropics/skills) có license theo nội dung; không coi cả kho là một thư viện nghe giọng và không cài nguyên bộ.

[Qwen3-1.7B](https://huggingface.co/Qwen/Qwen3-1.7B) Apache-2.0 chỉ giữ làm nguồn cho chặng 4 trở đi; chặng 3 dùng model phản hồi người dùng đang chọn, không thay bằng Qwen. [Bản ONNX cộng đồng](https://huggingface.co/onnx-community/Qwen3-1.7B-ONNX) có đường chạy bằng Transformers.js nhưng snapshot metadata chưa khai báo license; không mặc định được phép đóng gói chỉ vì bản gốc Apache. Nếu sau này chọn hướng đó mới xác minh notice hoặc chuyển đổi weights hợp lệ. Chưa tải/chạy/đo chất lượng model; không thử trên mobile hoặc desktop trong chặng 1–3.

## Quyết định tài nguyên mobile · theo góp ý người dùng

Không cài app native vẫn có thể tải JS/WASM/model lớn; cache và worker không chứng minh an toàn bộ nhớ. Chỉ đọc metadata Hugging Face, không tải binary: hai file encoder + merged decoder quantized của base.en là 23.200.856 + 53.707.027 bytes (73,3 MiB), small.en là 92.324.819 + 156.780.181 bytes (237,6 MiB). Chưa tính runtime/tokenizer/JS và chưa đo working memory. Số byte và URL API lưu trong [research.json](evidence/research.json).

Plan dùng Web Speech hiện có + capture/caret/finalize tốt hơn; chặng 1–3 không thêm model/runtime/WASM AI trên cả mobile và desktop. Không ASR thì thu/nghe lại/gõ; giải thích Web Speech có thể dùng dịch vụ mạng. Transformers.js/Whisper/Silero/Qwen chỉ là nguồn cho chặng 4 trở đi, không benchmark ở đợt đầu. Không đưa vào app bundle/PWA precache/tải nền. Muốn xem xét model về sau phải dựa trên kết quả đo chặng 2 và nghiệm thu 1–3; không coi phát hiện WebGPU hoặc deviceMemory là đủ an toàn.

Nguồn giới hạn: [ONNX Runtime Web large models](https://onnxruntime.ai/docs/tutorials/web/large-models.html) nêu ràng buộc bộ nhớ/browser và cache; [HF WebGPU](https://huggingface.co/docs/transformers.js/guides/webgpu), [dtypes](https://huggingface.co/docs/transformers.js/guides/dtypes); [MDN deviceMemory](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/deviceMemory) cho thấy API hỗ trợ hạn chế và giá trị chỉ là ước lượng. Không xác nhận một ngưỡng RAM hay một model an toàn cho mọi mobile. Chưa test crash, latency, RAM/GPU hoặc thiết bị thật.

Các kết luận “nên thử”, thứ tự ưu tiên và ngưỡng trong plan là đề xuất của cuộc audit, không phải cam kết từ tác giả repo. Chưa có xếp hạng “engine chính xác nhất cho người học Việt” dựa trên đo lường trong app.

## Data/verification khi triển khai

Đã đọc [data contract](../../data-and-storage.md) và [speaking contract](../../features/speaking.md). Không migration trong task này. Schema bổ sung phải giữ raw legacy/score/draft/history, audio local-only và giới hạn backup; owner/scope/cancellation/quota/failed save được test trước khi báo saved. Chưa đổi database version để chuẩn bị trước.

Lộ trình kiểm tra đã dùng sau duyệt: bắt đầu failing tests cho late-final/reanchor và finalize/submit, rồi test permission/error/stale/abort. Mở rộng theo shared audio/data risk: production journeys ba mode, IPA, Skills, Shadowing; import/reload/quota/owner nếu giữ audio mới. UI đổi cần skill UI/CSS ownership và check:css + bốn theme/mobile/desktop/zoom200%. Physical mic/ASR/model calibration là bằng chứng riêng, không thay bằng browser mock.

Bằng chứng lượt lập kế hoạch cũ ở [verification.json](evidence/verification.json) chỉ bao phủ audit/docs. Bản triển khai mới có controller/recorder chung, snapshot sau finalize, quality popup, rubric theo bài và kiểm tra production riêng trong [implementation.json](evidence/implementation.json). Không dùng evidence plan cũ làm chứng nhận code mới.
