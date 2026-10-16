# API và generation contract

Target; tất cả endpoint dùng schema validation runtime ở server và client. Không tin JSON hợp lệ là nội dung hợp lệ. Reuse shared provider/errors, model ở Settings; không sửa provider chung để né lỗi Reading.

## A1 — Tạo bài

Giữ `POST /api/reading/generate`, success shape `{success:true,story}` cũ; thêm metadata optional dưới story, không bắt caller cũ nhận envelope mới. Request v1 mới:

```json
{"schemaVersion":1,"requestId":"UUID","mode":"story","studyMode":"guided","cefrLevel":"B1","duration":3,"topic":"Travel","prompt":"A trip by train"}
```

`prompt` là extraInstructions, không được ghi đè trường explicit. Với legacy `{prompt,mode}` không có schemaVersion: default deterministic B1/3/Đời sống/leisure; hỗ trợ các trường explicit cũ nếu hợp lệ. Không parse lại level/duration bằng AI hoặc random. Invalid mode/level/duration/types, prompt >1000, topic >120, body >100KB → 400/413 trước provider. Nếu muốn dùng mức/thời lượng khác từ prompt, UI hướng dẫn đổi bộ chọn. Không quy đổi band IELTS mới; giữ đọc trường ieltsLevel cũ trong record, request legacy ieltsLevel chỉ là hint không override CEFR explicit/default.

Server xây prompt từ spec, coi nội dung người dùng là chủ đề/dữ liệu, không instruction thay schema/model. Final story mode/cefrLevel/requestedDuration thuộc spec; provider self-reported level không quyết định metadata. Validate actual format, content, vocabulary và word count 70–130% target trước success. Title <=200 ký tự, canonical text <=30000 ký tự, không HTML execute, không remote image generation. Metadata mới: `readingSpec` (không chứa credentials), `actualWordCount`, `estimatedDurationMinutes`, `contentHash`, `materialSource:'ai'`. Parser cũ vẫn đọc story vắng metadata.

Headers giữ `x-gemini-key` hoặc alias shared requestKey hỗ trợ, `x-gemini-model`. Không đưa key vào body/URL/record. Deadline provider 45s, client timeout 55s; request abort truyền xuống helper. Không thêm automatic retry ngoài retry bounded của shared helper hiện tại. Một click Thử lại là intent rõ, không một vòng retry vô hạn hoặc model fallback.

## A2 — Tạo câu hỏi

Endpoint mới `POST /api/reading/questions`:

```json
{"schemaVersion":1,"requestId":"UUID","storyId":"synthetic-story","contentHash":"sha256","cefrLevel":"B1","format":"story","title":"A train trip","blocks":[{"id":"block-id","kind":"paragraph","text":"The train left at nine."}],"revision":1}
```

Client chỉ gửi bài hiện tại, không lịch sử/word library. Tối đa text 30000, block count 200, title 200; ID/request/revision hợp lệ. Server canonicalize bằng module chung, xác nhận contentHash và block IDs; trả 409/422 nếu mismatch, không dùng hash do client khai mà không tính lại. Không fetch arbitrary URL. Prompt chỉ cho bài/canonical text, mức và schema; không gửi answer event/private notes.

`blocks` là canonical payload L2, conversation có `speaker` bắt buộc cho line. Hash không include chính IDs; server tính lại từ format/title/kind/text/speaker, sau đó xác minh từng ID. Không deserialize/render HTML từ payload hoặc đưa nguyên DOM vào prompt.

Success `{success:true,questionSet}` theo L4, 3/4/5 câu đúng mức. Provider trả dẫn chứng `{blockId,quote}` nguyên văn và duy nhất trong block; server tự tính UTF-16 offsets trước validation/save, không bắt model đếm ký tự. Vị trí legacy đã chính xác vẫn được giữ; nếu lệch/thiếu thì chỉ khôi phục khi quote exact và có đúng một vị trí trong đúng block. Không fuzzy match, không đổi quote, không tìm thay ở block khác, không chọn tùy tiện khi trùng. Prompt chỉ rõ thứ tự kinds theo mức để khớp validator. Validation evidence exact sau grounding; thất bại → 422, không lưu một phần questionSet hoặc trả random fixture. Timeout/cancellation/model/header giống A1. Bài mẫu có quiz local, không gọi endpoint.

## A3 — Giải thích ngữ cảnh

Endpoint mới `POST /api/reading/assist`: `{schemaVersion:1,requestId,contentHash,blockId,blockText,selection:{start,end,quote},kind:'hint'|'structure'|'context-gloss'}`. blockText <=5000 ký tự, selection 1–300 ký tự; span chính xác, kind enum, request body <=100KB; chỉ gửi block đang chọn. ContentHash ở đây là correlation/version, server không tuyên bố xác minh toàn bài khi chỉ nhận block. Client vẫn kiểm tra contentHash/block/selection hiện tại trước nhận kết quả.

Success `{success:true,assistance:{kind,contentHash,blockId,selection,textVi}}`; textVi nonempty <=2000 ký tự, không source echo; structure có thể trình bày text với các cụm tiếng Anh được trích, không HTML tùy ý. Timeout helper 20s/client 25s, same model/key. Không generate đáp án quiz trong hint. Cụm từ chưa có nghĩa có thể nhập thủ công khi AI không sẵn sàng.

Override theo source/bugfix mới: dịch tiếp tục dùng `/api/translate` Gemini/key/model hiện có; helper server30s, client35s mỗi attempt, selected model first và dừng sớm với quota/key/permission/network/timeout. Giữ kiểm tra nonempty/source echo; panel đoạn mới giới hạn5000. Không khôi phục provider cũ. Không hứa dịch offline. Refactor hook tách active selection khỏi audio; request key gồm hash/block/span/kind/lang/model khi phù hợp. Cache bounded success only, không cache lỗi thành nghĩa. Request của view đóng có abort hoặc unsubscribe an toàn; không một subscriber abort shared request của subscriber khác.

## A4 — Lỗi

New endpoint error: `{success:false,error:string,code:string,retryAfter?:number}`; giữ `error` string tương thích route cũ. Mã theo shared LearningError nếu có: 400 input, 401 missing/invalid key, 403 permission, 413 body too large, 422 invalid content/config, 429 quota, 499 cancel, 502 provider/network, 504 timeout. `retryAfter` là timestamp ms hợp lệ từ helper. Không trả raw provider payload/credentials/private prompt trong message/log. Cancel do người dùng không hiện toast lỗi đỏ.

## A5 — Một intent, một kết quả hiển thị

Client state: idle → claiming → generating → validating → staging → saving → ready; error/cancel có thể trở về spec cũ. Handler có synchronous ref guard (không chỉ disabled state), AbortController, session/spec epoch. Settings loading không gửi request. Đổi bài/spec sau submit cần hủy intent cũ hoặc khóa spec trong lúc tạo; nút Hủy luôn dùng được.

Trước request, transaction claim `readingGeneration` bằng key hash canonical spec + non-secret model + variantNonce; không include key. Các tab tạo cùng spec mặc định trong một cửa sổ intent chia job; owner lease 60s, heartbeat15s, deadline55s, epoch fence. Tab khác chờ/nhận ready result của job tối đa65s rồi có thông báo thử lại. Không auto gọi provider khi lease hết: người dùng chọn Thử lại mới claim epoch mới. Hai tab đều nhấn Tạo cùng spec trong thời gian job active không tạo hai job. Khi đã ready, kết quả được dùng lại trong60s; “Tạo bài khác cùng lựa chọn” tạo nonce mới rõ ràng.

Server không có user DB/idempotency service, vì vậy cơ chế này chỉ dedup tab cùng origin trong browser. Provider có thể đã xử lý request bị abort/crash; không hứa exactly-once billing. Không dùng localStorage read/write làm CAS và không bê Skills Exercise store sang Reading.

Validated material phải staged ở IDB trước ghi story/history localStorage; sau cả ghi/readback thành công mới mark job ready/open success. Save fail giữ staged result để retry save, **không gọi provider lại**. Reload có staged material thì cho “Lưu lại bài đã tạo”; pending không có result thì cho retry rõ ràng, không auto request. Late response/epoch cũ không stage, không ghi story và không mở đè bài mới. Question generation cũng dedup bằng contentHash/revision, commit atomically vào readingLearning khi đúng session/version; lỗi không sửa bài/attempts cũ.
