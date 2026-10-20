# Assessment · fixed-form-1

Ngày18/10/2026 đã triển khai local theo [gói thiết kế và checkpoint](../work/assessment-redesign-plan/START.md), [tiêu chí app học miễn phí](../product-principles.md). Kết quả gọn để chọn bài học; Gemini chấm audio Nói trực tiếp. Không yêu cầu báo cáo bằng chứng, confidence hay hiệu chuẩn chuyên gia trong UI.

## Bài mới

- Trang bắt đầu chỉ tiếp tục draft fixed-form mới; không dùng draft adaptive cũ làm nút tiếp tục mặc định. Link bài cũ hiển thị rõ định dạng cũ và nút “Bắt đầu bộ đề mới từ A1”, tạo assessmentId mới, giữ nguyên bài/lịch sử cũ. Các lựa chọn A–D ở cả hai luồng dùng chung ChoiceOptions, chữ và nhãn căn trái. [Entry/alignment checkpoint](../work/assessment-legacy-entry/progress.md).
- Entry và URLs giữ nguyên: `/skills/assessment`, `/listening`, `/speaking`, `/results`. Bài mới chọn nguyên một trong12bộ cố định bằng transaction; ưu tiên bộ ít dùng, tránh lặp ngay. Không lấy trình độ cũ để chọn câu đầu hoặc thay câu theo câu trả lời.
- Mỗi bộ24câu Nghe:12đoạn,2câu/đoạn,4lựa chọn A–D hoặc Không biết; mỗi mức A1→C2 có4câu. Phần Nói gồm6nhiệm vụ theo cùng thứ tự A1→C2, mỗi nhiệm vụ main+followup. Thời gian giới thiệu khoảng20–30phút, cho tạm nghỉ.
- Ngân hàng mới:288câu,144audio MP3 thật và72nhiệm vụ/144lượt Nói được biên soạn riêng; không ghép câu ngẫu nhiên từ720câu adaptive cũ. Source: `assessment-fixed-content.ts`, `assessment-speaking-content.ts`, registry `assessment-fixed-bank.ts`. Cả12form đầy đủ mới được registry nhận; không tạo đề/audio bằng AI khi bắt đầu bài.
- Mỗi đoạn phát asset đúng manifest/hash, tối đa2lượt phát hoàn chỉnh. Dừng/lỗi không tính lượt; không runtime TTS hoặc fallback sang script khác. Shared autoplay mặc định tắt; chỉ phát đoạn mới sau Submit khi đã bật, không phát khi mở/reload/resume. Đổi đoạn, Escape, background, route leave dừng audio.
- Hai lựa chọn chỉ lưu khi Nộp, cùng một transaction. Reload giữ đề, cursor, đáp án đã nộp và lượt phát. Thử lại lỗi lưu không chuyển bước hoặc báo lưu thành công giả.

## Chấm và bản thu

Nghe đúng/sai theo khóa option ID cố định. Khuyến nghị mức cao nhất trong chuỗi từ A1 liên tục đạt>=3/4; chưa đạt mức nào bắt đầu A1,24/24đạt C2. Không dùng adaptive band cũ. Với đáp án trái chiều/ranh giới, nút tổng hợp Gemini ở kết quả dùng key/model Settings; thành công lưu nguồn/model, không sửa correctness. Lỗi vẫn giữ kết quả rule-based và cho thử lại, không gọi AI trên reload. Sau khi đã áp dụng snapshot Nghe, mức của snapshot đó bất biến.

Nói thu audio thật bằng shared capture, không phụ thuộc ASR hoặc transcript. Nộp đợi recorder chốt Blob rồi lưu từng lượt/attempt. Sau main+followup, người dùng chọn Chấm; một request gửi hai attachment riêng (hoặc một audio+skip). Gemini chấm task/tương tác, từ-ngữ pháp, tổ chức ý, phát âm/dễ hiểu và fluency; im lặng/nhiễu không dùng được trả retry, không tạo điểm giả. Sáu task calls và một summary là đường đủ12lượt. Không đổi model hoặc fallback dịch vụ khác. Chấm và tổng kết dùng cấu hình suy luận nhanh có sẵn cho model hỗ trợ; model khác giữ cấu hình gốc. Khi chờ Gemini có thể chọn “Dừng chấm”; hủy/timeout không tạo điểm, giữ bản thu đã lưu để chấm lại. Chuyển tab hoặc nghe lại bản thu làm hủy yêu cầu cũng hiển thị thông báo để thử lại.

Endpoint riêng `/api/skills/assessment` có speaking-task/speaking-summary/listening-summary; body<=7MiB, tổng audio/task<=5MiB, validate IDs/MIME/base64/duration/score. Client kiểm tra identity/model; commit kiểm tra scope/revision/attempt. Lỗi request/lưu giữ bản thu hoặc kết quả staged để retry, không tự chấm lại khi mount. Không có key/mic vẫn làm và áp dụng Nghe; có thể lưu Nói để chấm sau hoặc chủ động kết thúc chỉ Nghe, Speaking=null.

## Kết quả, lịch sử và tương thích

Sau24câu route results đọc điểm Nghe ngay từ draft, không tự finalize. Áp dụng Nghe tạo immutable `profile:<assessmentId>:listening`; vẫn tiếp tục Nói cùng assessment. Hoàn tất/tự bỏ Nói tạo `profile:<assessmentId>:complete` một lần. Hai mức Nghe/Nói độc lập; không suy diễn Đọc/Viết hoặc tạo điểm Nói khi chưa chấm. Lịch sử nhóm theo assessment, không nhân đôi lượt vì hai snapshot. Results URL không assessmentId mở kết quả của profile diagnostic mới nhất.

Apply vào lộ trình mở lựa chọn rõ ràng: cập nhật phần chưa học giữ nguyên bài đã mở/hoàn tất; tạo lộ trình mới từ tuần 1 tạo toàn bộ mã bài mới nên không mang dấu hoàn thành cũ sang. Cả hai giữ lịch sử, lộ trình cũ và flashcards. Bài mới không reset/chấm lại lịch sử. Legacy tiếp tục dùng đường cũ/forward pairs; v2 vẫn retired. `createDiagnostic` tạo fixed; `createLegacyDiagnostic` chỉ phục vụ tương thích/fixtures. Không đổi DB version. [Data contract](../work/assessment-redesign-plan/data-contract.md), [verification và giới hạn](../work/assessment-redesign-plan/implementation-evidence.json).

## Legacy · chỉ dành phiên đã tồn tại

Các mục dưới đây ghi thuật toán/đề đã dùng trước fixed-form-1. Chúng không mô tả bài mới.

## Listening diagnostic v1 (not calibrated CAT)

Version an original/licensed item bank with IDs, audio script or reliable asset, level band, subskill tags (gist/detail/connected speech/vocabulary in context), answer key/alternatives and explanation. Runtime validate every item. A bank with insufficient coverage cannot claim a measured subscore.

Initial level B1 unless a valid previous diagnostic exists; deterministic non-repeating selection seeded by assessmentId. Start 4 coverage items (one per tag), then select unseen items near current band with least-covered tag. After each 3-answer block, ≥2 correct moves at most one band up, 0 correct at most one down; otherwise stay. Clamp A1–C2 and adapt only if bank coverage exists. Minimum 12 / max 20 items; stop after 12 if each tag has ≥3 scorable answers and the last two blocks keep the same band. Otherwise stop at 20 and flag low coverage/confidence. Insufficient bank ends with “chưa đủ dữ liệu”, not a fabricated B1/65. Store selection/scoring algorithm version. CEFR is an explained diagnostic estimate, never a certificate or IRT claim.

Subscores = actual correct/scorable answers per tag, with numerator/denominator and uncertainty. For diagnostic v1 the final estimate is the selector band at stopping, with coverage met; if stopped at max while unstable, label provisional/low confidence. Coverage not met means level=null, not a default level. Keep this transparent heuristic versioned; do not offset listening score by arbitrary constants. Unit-test selector/stopping/coverage independently of UI.

`coverage-band-2` keeps scoring, band distance and tag coverage priorities, then prefers less-used passages and least-recently-heard passages before the seeded item tie-break. Distinct question IDs can share a script across tags; this rotation prevents repeatedly selecting the same audio while alternatives exist at that band. Reuse remains possible with only three passages per band. Saved current items and past responses remain frozen; existing drafts use rotation when selecting their next item, and new drafts record the new algorithm version.

## Speaking and results

Use versioned tasks appropriate to observed band: story/description/opinion; topic, prep/time budget and rubric are explicit. Preserve editable transcript with provenance; retry does not overwrite finalized attempts. Transcript permits task fulfillment, vocabulary and grammar evaluation. Pronunciation/rhythm/fluency acoustics require recorded audio/timing and a provider that actually analyzes them; otherwise `null` / “Chưa đo”, never word-count/random 80/90. If timed transcript analysis is shown, label it as text/timing proxy.

Rubric score ranges, evidence excerpts/item references and limitations are validated. Provider failure offers retry or deterministic feedback only where defensible and clearly labelled; no passing synthetic evaluation. Results show listening and speaking independently, measured tags and source/confidence; do not infer reading/writing. No uniform passive-active-gap diagnosis for all users.

Retest appends finalized snapshot and asks whether to apply a new roadmap revision to unstarted work; in-progress/completed content remains stable. Target defaults B2 listening/speaking, 60 min/day, 8 weeks; no auto-upgrade to C1/C2. See [roadmap](roadmap.md).

Prove draft reload, deterministic selection/no repeats, coverage/stop bounds, transcript-only null acoustics, invalid response, retry/history append, retest preserving active exercise and result→day-one navigation. Genuine audio/provider evaluation remains a separately labelled integration check.

## Implemented form rotation ·15/10/2026
New assessments choose among10 corrected authored forms (`authored-placement-6-form-1`…`10`),72 question items per form across six bands/four tags (720 current items,180 levelled passages) and10 speaking topics. Least-used form selection plus random ties runs in the assessment write transaction, so ten fresh sessions cover all forms. Each assessment freezes its starting bankVersion and currentItemId; reload uses the same adaptive item. Original72item `original-diagnostic-1` and720items each from v2/v3/v4/v5 are retained for historical lookup. Forms are original practice diagnostics with shared item scaffolds, not calibrated independent exam forms. No AI key is required for listening tests; optional AI still evaluates submitted speaking text under the existing boundary.

### Content correction ·18/10/2026

V2 contained unsupported purpose claims in fact-only A1 questions and generic gist/context answers across unrelated passages. V3 uses reviewed situation-specific summaries, vocabulary targets actually present in the audio, relevant distractors and an exact `evidence` quote per question. Validation rejects missing evidence/duplicate choices; results can show the supporting audio quote after completion. See [audit checkpoint](../work/assessment-content-audit/progress.md).

V2 drafts are retained but cannot resume/submit/finalize; their route explains the content defect and links to preparation for a fresh test. They do not appear as a resumable draft. V2 results remain visible with a retest warning and cannot generate/revise a course from that result screen. New tests ignore v2 profiles when choosing their starting band. Existing profiles, responses, recordings and active courses are never silently regraded, overwritten or reset. Original-bank compatibility remains unchanged.

V4 removes the shared B1 closing sentence and other cross-situation endings using30authored scene-specific follow-ups/preferences/outcomes. V3 remains valid for already-presented content. After a v3 draft's next accepted answer, the same transaction records optional `selectionBankVersion` for its matching v4 form and selects future questions there. The current item and submitted responses remain tied to their original IDs/scripts/answers; no restart or regrade. V3/v4 counterparts share a logical selection identity to avoid asking an answered question again. At that stage only same-form v3→v4 selection upgrades were registered; backups/cloud preserve the optional field. [Variety checkpoint](../work/assessment-passage-variety/progress.md).

V5 replaces shared context answers and three generic advanced-detail answers with scene-specific purpose meanings, spoken vocabulary and literal outcome excerpts. Every band has30different context/detail answers; no full spoken sentence is reused between unrelated situations. Exact normalized question/answer/options signatures cannot be asked twice within one adaptive test, even under another band ID. Straight/curly apostrophes normalize consistently in dictation grading. [Full alignment audit](../work/assessment-full-alignment/progress.md).

Before v6, future-selection upgrades were same-form v3/v4→v5, including existing v3 drafts that already selected v4. Previously stored v3→v4 pairs remain valid. The starting bank, frozen current item and past responses never change; the next accepted answer atomically records the newer selection bank. Historical content and correctness remain available without regrading or forced restart.
Roadmap always exposes placement/retest plus source profile and latest result. Results require explicit application to revise unstarted work; no automatic course replacement. Assessment hero Pami is52px mobile/64px desktop, positioned top-right without a large greeting bubble.

Diagnostic Speaking shares the bounded capture owner and local measurement/replay Popup. Submission awaits final text and recording bytes before save/evaluation; editing/cancellation cannot submit a stale take. Existing recording persistence/backup contracts remain, with no database migration. AI still evaluates confirmed text via the selected existing model; acoustic scores stay null. [Capture implementation and manual test](../work/speaking-recognition-accuracy/manual-test.md).

Listening exposes the shared saved autoplay switch in its Tùy chọn nghe Popup. Ctrl/Cmd+Enter manually replays the current question, including when autoplay is off. Enabling the switch does not replay the current question immediately; disabling cancels pending autoplay.

## Four-choice format ·18/10/2026

V6 keeps the720question scripts/prompts/keys/supporting quotes and adds a scene-authored fourth distractor to all540multiple-choice items. Choices display A–D as full-width rows at every viewport; dictation items keep their text response. Answer positions rotate across A–D. Existing v3/v4/v5 sessions keep their frozen current question and old responses; only after the next accepted answer do future selections use the matching v6 form. All previous forward same-form pairs remain valid.

This bank is authored practice content with an explicit CEFR heuristic, not an official exam or a psychometrically calibrated placement measure. Four options reduce uniform random guessing from1/3to1/4but do not prove difficulty or CEFR validity. [Basis, official format references and limits](../work/assessment-four-choices/findings.md), [checkpoint](../work/assessment-four-choices/progress.md).

After the Listening section is complete, results offer the shared “Xem lời thoại” icon to review that saved form’s full scripts in a scrollable Popup. Active test passages never expose this icon; legacy completed results use only the scripts for submitted questions.

## Structured Speaking assessment · 20/10/2026

New fixed task results include `fixed-speaking-2` with separate vocabulary and grammar, while immutable form manifests stay `fixed-speaking-1`. Both actual recordings are graded; six task results feed a Gemini CEFR recap and0–100 criterion breakdown. Legacy diagnostic speaking also uses the common audio/content assessment and retry flow. Recording/history/listening/explicit roadmap application remain separate. Failed requests keep recordings and expose **Đánh giá lại**; failed saves keep the validated result for storage retry. [Implementation and limits](../work/speaking-scoring-feedback-plan/implementation.md).
