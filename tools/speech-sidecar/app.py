import asyncio
import hmac
import json
import os
import shutil
import subprocess
import tempfile
from pathlib import Path
from typing import Any, Optional

from dotenv import load_dotenv
from fastapi import FastAPI, File, Form, Header, HTTPException, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware

load_dotenv()

SIDECAR_AUTH_TOKEN = os.getenv("SIDECAR_AUTH_TOKEN", "").strip()
ALLOWED_ORIGINS = [
    origin.strip()
    for origin in os.getenv(
        "ALLOWED_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000"
    ).split(",")
    if origin.strip()
]
MAX_UPLOAD_BYTES = 25 * 1024 * 1024
MAX_CONCURRENCY = int(os.getenv("SIDECAR_MAX_CONCURRENCY", "2"))

app = FastAPI(
    title="CoachMyEnglish Speech Sidecar (Engine C)",
    version="1.0.0",
    docs_url=None,
    redoc_url=None,
    openapi_url=None,
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "X-Sidecar-Token"],
)

semaphore = asyncio.Semaphore(MAX_CONCURRENCY)

# Lazy-loaded model singletons
_whisperx_model: Any = None
_align_model: Any = None
_align_metadata: Any = None
_allosaurus_model: Any = None


def verify_token(request: Request, x_sidecar_token: Optional[str]) -> None:
    if SIDECAR_AUTH_TOKEN:
        provided = (x_sidecar_token or "").strip()
        if not hmac.compare_digest(provided.encode("utf-8"), SIDECAR_AUTH_TOKEN.encode("utf-8")):
            raise HTTPException(status_code=401, detail="Invalid or missing X-Sidecar-Token")
        return

    # If no token is configured, allow direct loopback requests only (never tunneled/remote traffic)
    client_host = request.client.host if request.client else ""
    forwarded = request.headers.get("x-forwarded-for") or request.headers.get("cf-connecting-ip") or request.headers.get("forwarded")
    if client_host not in ("127.0.0.1", "::1", "localhost") or forwarded:
        raise HTTPException(
            status_code=401,
            detail="SIDECAR_AUTH_TOKEN must be configured in .env for tunnel/remote access",
        )


_device_cache: Optional[str] = None


def get_device() -> str:
    global _device_cache
    if _device_cache is not None:
        return _device_cache
    try:
        import torch

        if torch.cuda.is_available():
            _device_cache = "cuda"
            return _device_cache
        # WhisperX/CTranslate2 runs most reliably on CPU on Apple Silicon; PyTorch can use CPU
    except Exception:
        pass
    _device_cache = "cpu"
    return _device_cache


def get_models():
    global _whisperx_model, _align_model, _align_metadata, _allosaurus_model
    device = get_device()
    if _whisperx_model is None:
        import whisperx

        compute_type = "float16" if device == "cuda" else "int8"
        model_size = os.getenv("WHISPERX_MODEL", "base.en")
        _whisperx_model = whisperx.load_model(
            model_size, device, compute_type=compute_type
        )
        _align_model, _align_metadata = whisperx.load_align_model(
            language_code="en", device=device
        )
    if _allosaurus_model is None:
        try:
            from allosaurus.app import read_recognizer

            _allosaurus_model = read_recognizer()
        except Exception:
            _allosaurus_model = False
    return _whisperx_model, _align_model, _align_metadata, _allosaurus_model, device


def convert_to_wav_16k(src_path: str, dst_path: str) -> None:
    if not shutil.which("ffmpeg"):
        raise HTTPException(status_code=500, detail="ffmpeg is not installed on host")
    cmd = [
        "ffmpeg",
        "-y",
        "-i",
        src_path,
        "-ac",
        "1",
        "-ar",
        "16000",
        "-f",
        "wav",
        dst_path,
    ]
    proc = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    if proc.returncode != 0:
        raise HTTPException(status_code=400, detail="Could not decode audio with ffmpeg")


@app.get("/")
async def root():
    return {
        "service": "CoachMyEnglish Speech Sidecar (Engine C)",
        "status": "ok",
        "endpoints": ["/health", "/analyze"],
    }


@app.get("/health")
async def health(request: Request, x_sidecar_token: Optional[str] = Header(default=None)):
    verify_token(request, x_sidecar_token)
    return {
        "status": "ok",
        "engine": "whisperx-allosaurus-gop",
        "device": get_device(),
        "maxConcurrency": MAX_CONCURRENCY,
    }


@app.post("/analyze")
async def analyze(
    request: Request,
    audio: UploadFile = File(...),
    paragraphs_json: str = Form(default="[]"),
    linking_spots_json: str = Form(default="[]"),
    x_sidecar_token: Optional[str] = Header(default=None),
):
    verify_token(request, x_sidecar_token)
    chunks: list[bytes] = []
    total_bytes = 0
    while True:
        chunk = await audio.read(1024 * 1024)
        if not chunk:
            break
        total_bytes += len(chunk)
        if total_bytes > MAX_UPLOAD_BYTES:
            raise HTTPException(status_code=413, detail="Audio exceeds 25 MB limit")
        chunks.append(chunk)
    raw_bytes = b"".join(chunks)
    if not raw_bytes:
        raise HTTPException(status_code=400, detail="Audio missing")

    try:
        paragraphs = json.loads(paragraphs_json)
        linking_spots = json.loads(linking_spots_json)
    except Exception:
        paragraphs = []
        linking_spots = []

    async with semaphore:
        with tempfile.TemporaryDirectory() as tmpdir:
            src_path = str(Path(tmpdir) / "input_audio")
            wav_path = str(Path(tmpdir) / "audio_16k.wav")
            Path(src_path).write_bytes(raw_bytes)
            convert_to_wav_16k(src_path, wav_path)

            def _run_pipeline():
                import whisperx

                wx_model, align_model, align_meta, allo_model, device = get_models()
                audio_arr = whisperx.load_audio(wav_path)
                result = wx_model.transcribe(audio_arr, batch_size=8, language="en")
                aligned = whisperx.align(
                    result["segments"],
                    align_model,
                    align_meta,
                    audio_arr,
                    device,
                    return_char_alignments=False,
                )

                word_timings = []
                flat_words = []
                for p_idx, p_text in enumerate(paragraphs):
                    for w_idx, w in enumerate(str(p_text).split()):
                        flat_words.append((p_idx, w_idx, w))

                aligned_words = []
                for seg in aligned.get("segments", []):
                    for w in seg.get("words", []):
                        if "start" in w and "end" in w:
                            aligned_words.append(w)

                for idx, w in enumerate(aligned_words):
                    p_idx, w_idx, _ = (
                        flat_words[idx]
                        if idx < len(flat_words)
                        else (0, idx, w.get("word", ""))
                    )
                    word_timings.append(
                        {
                            "paragraphIndex": p_idx,
                            "wordIndex": w_idx,
                            "word": w.get("word", ""),
                            "startMs": int(round(w["start"] * 1000)),
                            "endMs": int(round(w["end"] * 1000)),
                            "confidence": float(w.get("score", 0.85)),
                        }
                    )

                gap_warnings = []
                for spot in linking_spots[:20]:
                    p_idx = spot.get("paragraphIndex", 0)
                    s_idx = spot.get("wordStartIndex", 0)
                    e_idx = spot.get("wordEndIndex", 0)
                    t_a = next(
                        (
                            t
                            for t in word_timings
                            if t["paragraphIndex"] == p_idx and t["wordIndex"] == s_idx
                        ),
                        None,
                    )
                    t_b = next(
                        (
                            t
                            for t in word_timings
                            if t["paragraphIndex"] == p_idx and t["wordIndex"] == e_idx
                        ),
                        None,
                    )
                    if t_a and t_b:
                        gap_ms = max(0, t_b["startMs"] - t_a["endMs"])
                        if gap_ms > 120:
                            gap_warnings.append(
                                {"phrase": spot.get("phrase", ""), "gapMs": gap_ms}
                            )

                allosaurus_phones = ""
                if allo_model:
                    try:
                        allosaurus_phones = str(allo_model.recognize(wav_path, "eng"))
                    except Exception:
                        allosaurus_phones = ""

                scores = [t["confidence"] for t in word_timings if "confidence" in t]
                avg_conf = int(round((sum(scores) / len(scores)) * 100)) if scores else 80

                return {
                    "wordTimings": word_timings,
                    "allosaurusPhones": allosaurus_phones[:1500],
                    "gapWarnings": gap_warnings,
                    "gopSummary": {
                        "accuracy": avg_conf,
                        "fluency": max(0, min(100, avg_conf - len(gap_warnings) * 3)),
                    },
                }

            return await asyncio.to_thread(_run_pipeline)
