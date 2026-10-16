# RDR-X1 — Live provider và thiết bị (acceptance riêng)

Phụ thuộc RDR-09. Mặc định deferred; chỉ chạy khi người dùng giao kiểm tra live/device hoặc có môi trường/ủy quyền tương ứng. Không dùng credentials từng xuất hiện trong chat hoặc ghi key/nội dung học riêng tư vào artifact.

## Acceptance

- **ACX1-1:** Provider/model thực đã chọn tạo story/conversation ở các mức/độ dài đại diện, questions/evidence/assist chất lượng đủ dùng; ghi model/date/status/latency và lỗi giới hạn, không ghi key/private output. Không nâng claim mock thành live.
- **ACX1-2:** Thiết bị thật có browser/version/orientation/touch/mobile keyboard/safe areas, reader/quiz/selection/Pami/audio navigation; HTTPS/PWA/offline chỉ pass khi được chạy, từng phần status riêng.
- **ACX1-3:** Manual checklist cập nhật issues và điều kiện tái hiện tổng hợp; phần không truy cập được ghi unavailable/partial. Không tuyên bố tăng năng lực/band từ demo ngắn.

Evidence `evidence/RDR-X1.json` khi chạy. Thiếu device/provider không ngăn hoàn tất local code/fixture và không lý do bịa pass hoặc tự tạo deployment.
