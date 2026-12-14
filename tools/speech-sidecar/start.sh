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

echo "Đang khởi động Engine C (Speech Sidecar) tại http://127.0.0.1:8765 ..."
exec uvicorn app:app --host 0.0.0.0 --port 8765
