#!/usr/bin/env bash
set -euo pipefail

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$DIR"

if [ -d ".venv" ]; then
  # shellcheck disable=SC1091
  source ".venv/bin/activate"
fi

if ! command -v uvicorn >/dev/null 2>&1; then
  echo "Chưa cài uvicorn trong môi trường Python. Xem hướng dẫn tại tools/speech-sidecar/README.md"
  exit 1
fi

if ! command -v ffmpeg >/dev/null 2>&1; then
  echo "Cảnh báo: Chưa có ffmpeg trên máy (POST /analyze sẽ lỗi 500). Cài bằng: brew install ffmpeg"
fi

if ! python3 -c "import whisperx" >/dev/null 2>&1; then
  echo "Cảnh báo: Chưa cài whisperx trong môi trường Python hiện tại (POST /analyze sẽ lỗi 500). Xem tools/speech-sidecar/README.md để tạo .venv và cài requirements.txt"
fi

HOST="${SIDECAR_HOST:-127.0.0.1}"
PORT="${SIDECAR_PORT:-8765}"
echo "Đang khởi động Engine C (Speech Sidecar) tại http://${HOST}:${PORT} ..."
exec uvicorn app:app --host "$HOST" --port "$PORT"
