from __future__ import annotations

import hashlib
import os
from contextlib import asynccontextmanager
from pathlib import Path

import numpy as np
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from mlx_audio.audio_io import write as audio_write
from mlx_audio.tts.utils import load
from pydantic import BaseModel, Field

MODEL_ID = os.getenv(
    "QWEN_TTS_MODEL",
    "mlx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign-8bit",
)
VOICE_DESCRIPTION = os.getenv(
    "QWEN_TTS_VOICE",
    (
        "A clear, calm Indian English male primary-school teacher with a gentle, mature "
        "baritone voice. Keep the pitch, volume, pace, and tone even from start to finish. Use neutral "
        "classroom intonation with minimal melody and no dramatic rises, falls, character "
        "voices, excitement, singing, or emotional modulation. When the text contains "
        "isolated lowercase phonics chunks such as sh, ch, th, b, c, g, k, m, n, p, r, "
        "a, i, o, ee, or oo, pronounce the phoneme sound, never the letter name. Clip "
        "consonants cleanly. Never add an uh or ah vowel after a consonant: p must be the "
        "short p sound, n must be the n sound, and ch must be the ch sound. "
        "Speak clearly, calmly, and consistently with brief natural pauses."
    ),
)
CACHE_DIR = Path(os.getenv("QWEN_TTS_CACHE", ".local-tts-cache"))


class SpeechRequest(BaseModel):
    input: str = Field(min_length=1, max_length=2400)
    speed: float = Field(default=0.82, ge=0.5, le=1.25)


model = None


def get_model():
    global model
    if model is None:
        print(f"Loading local Qwen voice model: {MODEL_ID}", flush=True)
        model = load(MODEL_ID)
        print("Qwen voice is ready at http://127.0.0.1:8000", flush=True)
    return model


@asynccontextmanager
async def lifespan(_: FastAPI):
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    get_model()
    yield


app = FastAPI(title="SoundSteps Local Qwen TTS", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


def voice_description(speed: float) -> str:
    if speed <= 0.65:
        return f"{VOICE_DESCRIPTION} Speak slowly and separate the syllables clearly."
    if speed >= 1.0:
        return f"{VOICE_DESCRIPTION} Use a slightly brisk but clear pace."
    return VOICE_DESCRIPTION


def cache_path(text: str, speed: float) -> Path:
    digest = hashlib.sha256(
        f"{MODEL_ID}\n{voice_description(speed)}\n{text}".encode("utf-8")
    ).hexdigest()
    return CACHE_DIR / f"{digest}.wav"


def synthesize(text: str, speed: float) -> Path:
    output_path = cache_path(text, speed)
    if output_path.exists():
        return output_path

    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    results = list(
            get_model().generate(
                text=text,
                instruct=voice_description(speed),
            lang_code="English",
            temperature=0.2,
            top_k=10,
            top_p=0.8,
            repetition_penalty=1.1,
            max_tokens=1800,
        )
    )
    if not results:
        raise RuntimeError("Qwen returned no audio")

    audio = np.concatenate([np.asarray(result.audio) for result in results])
    audio_write(str(output_path), audio, results[0].sample_rate, format="wav")
    return output_path


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ready", "model": MODEL_ID}


@app.post("/v1/audio/speech")
async def create_speech(request: SpeechRequest) -> FileResponse:
    try:
        path = synthesize(request.input.strip(), request.speed)
        return FileResponse(path, media_type="audio/wav", filename="speech.wav")
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error)) from error


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="127.0.0.1", port=8000)
