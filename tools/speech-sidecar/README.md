# Engine C — Speech Sidecar trên máy Mac (WhisperX + Allosaurus + GOP)

> **Engine C** là máy chủ phân tích phát âm chuyên sâu chạy tùy chọn trên máy Mac của bạn (hoặc triển khai riêng lên Modal / Docker).
> Khi Engine C chưa bật, CoachMyEnglish tự động chuyển mượt sang **Engine A (Web + Gemini)** hoặc **Engine B (ONNX trong trình duyệt)** — không bao giờ làm gián đoạn việc học.

---

## 1. Yêu cầu hệ thống trên máy Mac (Apple Silicon & Intel)

Kiểm tra nhanh trong Terminal:
```bash
brew --version
python3 --version
ffmpeg -version
```

Nếu chưa có **Python 3.11** hoặc **FFmpeg**, cài bằng Homebrew:
```bash
brew install python@3.11 ffmpeg
```

---

## 2. Cài đặt môi trường `.venv` (chỉ làm 1 lần)

Di chuyển vào thư mục `tools/speech-sidecar`:
```bash
cd tools/speech-sidecar
python3.11 -m venv .venv
source .venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt
```

Tạo file `.env` từ mẫu và đặt mã bảo mật (`SIDECAR_AUTH_TOKEN`):
```bash
cp .env.example .env
```
Mở `.env` và sửa:
```env
SIDECAR_AUTH_TOKEN=dat-mot-chuoi-bi-mat-dai-o-day
ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000,https://ten-domain-web-cua-ban.vercel.app
WHISPERX_MODEL=base.en
SIDECAR_MAX_CONCURRENCY=2
```

---

## 3. Bật / tắt nhanh Engine C trên máy Mac

Tại **thư mục gốc của dự án** (`eng-vocabulary`):
```bash
npm run sidecar:speech
```
- Để tắt server: nhấn `Ctrl + C` trong cửa sổ Terminal.
- Kiểm tra nhanh sức khỏe server:
```bash
curl -H "X-Sidecar-Token: dat-mot-chuoi-bi-mat-dai-o-day" http://127.0.0.1:8765/health
```
Kết quả mẫu:
```json
{"status":"ok","engine":"whisperx-allosaurus-gop","device":"cpu","maxConcurrency":2}
```

---

## 4. Mở HTTPS Tunnel để Điện thoại & Domain Web dùng chung máy Mac (Miễn phí)

Trình duyệt trên điện thoại hoặc trang web `https://...` không gọi thẳng được `http://localhost:8765` (do chính sách *Mixed Content*). Bạn chỉ cần mở 1 đường hầm HTTPS miễn phí:

### Cách 1: Tailscale Funnel (Dễ nhất, không cần mua domain)
1. Cài [Tailscale](https://tailscale.com/download/mac) và đăng nhập.
2. Bật server Engine C (`npm run sidecar:speech`).
3. Mở thêm 1 tab Terminal chạy:
   ```bash
   tailscale funnel 8765
   ```
4. Tailscale cấp cho máy Mac một URL HTTPS cố định dạng:
   `https://macbook-cua-ban.tailxxxx.ts.net`
5. Mở **Read Aloud → Cài đặt giọng & Engine** trên điện thoại hoặc web, dán URL trên + `X-Sidecar-Token`, bấm **Kiểm tra kết nối Engine C** → hiện 🟢 **Engine C · Máy Mac (Online)**.

### Cách 2: Cloudflare Tunnel (`cloudflared`)
Cài `cloudflared`:
```bash
brew install cloudflared
```
- **Quick Tunnel (test nhanh, link tạm):**
  ```bash
  cloudflared tunnel --url http://127.0.0.1:8765
  ```
  Copy URL `https://xxxx.trycloudflare.com` dán vào phần Cài đặt Engine C trong app.
- **Named Tunnel (nếu bạn có sẵn domain trên Cloudflare):**
  Trỏ subdomain cố định (ví dụ `https://speech-mac.tenmiencuaban.com`) về `http://127.0.0.1:8765` và thêm domain web của bạn vào `ALLOWED_ORIGINS` trong `.env`.

---

## 5. Triển khai lên Cloud (Tùy chọn nếu không muốn bật máy Mac 24/7)

Thư mục này đã có sẵn:
- **`Dockerfile`**: Chạy trên Hugging Face Spaces (CPU 16GB miễn phí) hoặc VPS riêng.
- **`modal_app.py`**: Chạy Serverless GPU T4 trên [Modal.com](https://modal.com):
  ```bash
  pip install modal
  modal token new
  modal secret create speech-sidecar-secret SIDECAR_AUTH_TOKEN=chuoi-bi-mat ALLOWED_ORIGINS=https://ten-domain-cua-ban.vercel.app
  modal deploy modal_app.py
  ```

---

## 6. Xử lý lỗi thường gặp trên macOS

- **Lỗi `ffmpeg is not installed`:** Chạy `brew install ffmpeg`, sau đó mở lại Terminal mới.
- **Lỗi `401 Invalid or missing X-Sidecar-Token`:** Kiểm tra token trong `tools/speech-sidecar/.env` khớp với token bạn nhập trong Cài đặt Read Aloud trên web.
- **Lỗi CORS khi gọi từ domain web:** Thêm đúng origin (không có dấu `/` ở cuối, ví dụ `https://my-app.vercel.app`) vào `ALLOWED_ORIGINS` trong `.env` và khởi động lại `npm run sidecar:speech`.
- **Lần đầu chấm hơi chậm (10–20 giây):** Lần chạy đầu tiên WhisperX và Allosaurus sẽ tải model về cache local (`~/.cache`); các lần sau sẽ nhanh hơn nhiều.
