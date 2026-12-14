import modal

image = (
    modal.Image.debian_slim(python_version="3.11")
    .apt_install("ffmpeg", "git")
    .pip_install(
        "fastapi>=0.115.0",
        "uvicorn[standard]>=0.32.0",
        "python-multipart>=0.0.12",
        "python-dotenv>=1.0.1",
        "whisperx>=3.2.0",
        "allosaurus>=1.0.2",
        "torch>=2.2.0",
        "torchaudio>=2.2.0",
    )
    .add_local_file("app.py", remote_path="/root/app.py")
)

app = modal.App("coachmyenglish-speech-sidecar")


@app.function(
    image=image,
    gpu="T4",
    scaledown_window=120,
    secrets=[modal.Secret.from_name("speech-sidecar-secret")],
)
@modal.asgi_app()
def fastapi_app():
    import sys

    sys.path.insert(0, "/root")
    from app import app as web_app

    return web_app
