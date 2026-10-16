# RDR-01 — Schema, repository, migration và backup

Phụ thuộc RDR-00. Đọc data contract, learning L2/L4/L5/L7, API A5, validation DATA; source trong ledger và storage callers/tests.

## Kết quả

Types/validators/canonical blocks, additive stores `readingLearning`/`readingGeneration`, transactional repository + lease/epoch, checked writes. Tích hợp reading.learning và preferences với backup preflight/merge, giữ legacy history/story và không sửa Speaking behavior. Đây là nền để features ghi record hợp lệ, không hardcode UI demo.

## Acceptance

- **AC01-1:** Upgrade v1/v2 tới version mới bảo toàn Words/cards/settings/audio/Skills; blocked/retry/versionchange không data reset; tests version assertion hiện có được cập nhật đúng.
- **AC01-2:** Runtime schema/reference/hash/spans hợp lệ; transaction stale/failed save và dedup event/lease fence được chứng minh; invalid record không được ghi.
- **AC01-3:** Backup cũ/mới roundtrip và double import giữ local progress/immutable history, settings secrets, Speaking; graph/conflict/nested invalid bị chặn trước mọi write; partial I/O không success giả.
- **AC01-4:** Test fixtures legacy/canonical/duplicate/missing/>50 history, tombstone/ID conflict/word remap có expected outputs; không migration ghi trên mount hay silent trim histories.

Checks: DATA/PROGRESS/GENERATION, `npm run typecheck`, targeted Reading storage/schema + existing data-contracts/learning-storage/backup tests. Dùng fake-indexeddb và isolated browser khi kiểm upgrade/blocked/quota. Evidence `evidence/RDR-01.json`. Không để backup hỗ trợ schema mới làm việc cuối feature sau khi đã ghi data mới.
