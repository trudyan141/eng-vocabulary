# SHD-02 · Tạo bài theo chủ đề và sample A1–C2

Phase: foundation. Dependencies: SHD-01. Status/owner/evidence chỉ ở [tasks.json](../tasks.json).

## Đọc đúng phạm vi

- [scope.md](../scope.md)
- [data-contract.md](../data-contract.md)

## Điểm vào source

- `src/lib/learning/content-schema.ts`
- `src/lib/learning/generation.ts`
- `src/lib/learning/curated.ts`
- `src/app/api/skills/generate/route.ts`
- `src/lib/learning/client.ts`
- `src/lib/learning/provider.server.ts`

## Thực hiện

1. Sinh đoạn gốc có câu/chunks/focus/meaning phù hợp policy+topic, text TTS sạch và provenance đúng.
2. Dùng selected Gemini model/key, lease/epoch/dedupe/deadline/cancel hiện có; user data không thành instruction.
3. Sample nguyên bản đủ A1–C2; no-key/error cho lựa chọn fallback rõ, save retry không regenerate content thành công.

## Điều kiện đạt

- New topic khác identity, repeated create/reload cùng intent chỉ một canonical content.
- Invalid schema/timing bịa/model mismatch/late result không trở thành ready; pending reload recover được.

Acceptance IDs: SH-A02.

## Kiểm tra và dừng

- Generation/API/schema synthetic tests, two-tab lease, storage-fail retry; live generation check tách biệt.
- Chỉ bắt đầu code sau lệnh triển khai. Theo [validation](../validation.md), ghi evidence/hash/runtime/fixture/limits trước local_verified; không gắn live/device pass từ mock.
- Trước khi dừng cập nhật ledger + [checkpoint](../progress.md): quyết định, failure, remaining và thao tác tiếp.
