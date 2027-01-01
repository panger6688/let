#!/usr/bin/env python3
"""
Best-in-Class Spoken English Recognition & Pronunciation Assessment Server (v3.8.36)
Stack:
  - Primary ASR: faster-whisper (default: large-v3-turbo on CUDA / small.en on CPU, int8 quantized)
  - Optional Phoneme Recognizer: allosaurus (narrow IPA phone output without ASR autocorrection)
  - Audio Transcoding: ffmpeg -> 16kHz mono PCM WAV
  - Scoring: LCS + Levenshtein word alignment + word probability + WPM fluency

Run locally:
  pip install -r requirements-speak.txt
  python3 speak_server.py

Env vars:
  SPEAK_HOST=0.0.0.0
  SPEAK_PORT=8767
  ASR_MODEL=small.en          # or large-v3-turbo / base.en / distil-large-v3
  ASR_DEVICE=auto             # auto | cpu | cuda
  ASR_COMPUTE=auto            # auto | int8 | float16
  ENABLE_ALLOSAURUS=1         # 1 to load allosaurus if installed
"""
import math
import os
import re
import shutil
import subprocess
import tempfile
import threading
import time
import wave
from typing import Any, Dict, List, Optional

from fastapi import FastAPI, File, Form, UploadFile
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

APP_VERSION = "3.8.36"
ASR_MODEL_NAME = os.environ.get("ASR_MODEL", "small.en")
ASR_DEVICE = os.environ.get("ASR_DEVICE", "auto")
ASR_COMPUTE = os.environ.get("ASR_COMPUTE", "auto")
ENABLE_ALLOSAURUS = os.environ.get("ENABLE_ALLOSAURUS", "1") == "1"

_WHISPER_MODEL = None
_WHISPER_ENGINE = "loading"
_WHISPER_ERROR = ""
_ALLOSAURUS_MODEL = None
_FFMPEG_BIN = shutil.which("ffmpeg")


def _init_engines() -> None:
    global _WHISPER_MODEL, _WHISPER_ENGINE, _WHISPER_ERROR, _ALLOSAURUS_MODEL
    try:
        from faster_whisper import WhisperModel  # type: ignore

        device = ASR_DEVICE
        compute = ASR_COMPUTE
        if device == "auto":
            try:
                import torch  # type: ignore
                device = "cuda" if torch.cuda.is_available() else "cpu"
            except Exception:
                device = "cpu"
        if compute == "auto":
            compute = "float16" if device == "cuda" else "int8"

        _WHISPER_MODEL = WhisperModel(ASR_MODEL_NAME, device=device, compute_type=compute)
        _WHISPER_ENGINE = f"faster-whisper:{ASR_MODEL_NAME}({device}/{compute})"
    except Exception as exc:
        _WHISPER_MODEL = None
        _WHISPER_ENGINE = "lightweight-fallback"
        _WHISPER_ERROR = str(exc)

    if ENABLE_ALLOSAURUS:
        try:
            from allosaurus.app import read_recognizer  # type: ignore
            _ALLOSAURUS_MODEL = read_recognizer()
        except Exception:
            _ALLOSAURUS_MODEL = None


def _clean_token(tok: str) -> str:
    return re.sub(r"[^a-z0-9'-]", "", (tok or "").lower())


def _levenshtein(a: str, b: str) -> int:
    m, n = len(a), len(b)
    if m == 0:
        return n
    if n == 0:
        return m
    prev = list(range(n + 1))
    cur = [0] * (n + 1)
    for i in range(1, m + 1):
        cur[0] = i
        ca = a[i - 1]
        for j in range(1, n + 1):
            cost = 0 if ca == b[j - 1] else 1
            cur[j] = min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost)
        prev, cur = cur, prev
    return prev[n]


def _transcode_to_wav16k(src_path: str, dst_path: str) -> float:
    """Convert uploaded audio (webm/ogg/mp3/wav) to 16kHz mono WAV and return duration in seconds."""
    converted = False
    if _FFMPEG_BIN:
        proc = subprocess.run(
            [_FFMPEG_BIN, "-y", "-i", src_path, "-ac", "1", "-ar", "16000", "-f", "wav", dst_path],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            timeout=30,
        )
        converted = (proc.returncode == 0 and os.path.exists(dst_path))
    if not converted:
        # Pure-Python PyAV (bundled with faster-whisper) fallback — no external ffmpeg.exe needed on Windows!
        try:
            import av  # type: ignore
            resampler = av.AudioResampler(format="s16", layout="mono", rate=16000)
            pcm_chunks = []
            with av.open(src_path) as container:
                for frame in container.decode(audio=0):
                    for rf in resampler.resample(frame):
                        pcm_chunks.append(rf.to_ndarray().tobytes())
            if pcm_chunks:
                with wave.open(dst_path, "wb") as wf:
                    wf.setnchannels(1)
                    wf.setsampwidth(2)
                    wf.setframerate(16000)
                    wf.writeframes(b"".join(pcm_chunks))
                converted = True
        except Exception:
            pass
    if not converted:
        shutil.copy2(src_path, dst_path)

    try:
        with wave.open(dst_path, "rb") as wf:
            frames = wf.getnframes()
            rate = wf.getframerate() or 16000
            return round(frames / float(rate), 2)
    except Exception:
        return 0.0


def _align_and_score(
    ref_text: str,
    hyp_words: List[Dict[str, Any]],
    duration_sec: float,
) -> Dict[str, Any]:
    ref_raw = [t for t in re.split(r"\s+", (ref_text or "").strip()) if t]
    ref_norm = [_clean_token(t) for t in ref_raw]

    hyp_clean = [
        {
            "raw": str(w.get("word", "")).strip(),
            "norm": _clean_token(str(w.get("word", ""))),
            "conf": float(w.get("prob", 0.92)),
            "start": float(w.get("start", 0.0)),
            "end": float(w.get("end", 0.0)),
        }
        for w in hyp_words
        if _clean_token(str(w.get("word", "")))
    ]

    m, n = len(hyp_clean), len(ref_norm)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m - 1, -1, -1):
        for j in range(n - 1, -1, -1):
            if hyp_clean[i]["norm"] and hyp_clean[i]["norm"] == ref_norm[j]:
                dp[i][j] = dp[i + 1][j + 1] + 1
            else:
                dp[i][j] = dp[i + 1][j] if dp[i + 1][j] >= dp[i][j + 1] else dp[i][j + 1]

    ops: List[Dict[str, Any]] = []
    i = j = 0
    while i < m and j < n:
        if hyp_clean[i]["norm"] and hyp_clean[i]["norm"] == ref_norm[j]:
            conf = hyp_clean[i]["conf"]
            ops.append({
                "status": "ok" if conf >= 0.62 else "low_conf",
                "ref": ref_raw[j],
                "hyp": hyp_clean[i]["raw"],
                "conf": round(conf, 3),
                "start": hyp_clean[i]["start"],
                "end": hyp_clean[i]["end"],
            })
            i += 1
            j += 1
        elif dp[i + 1][j] >= dp[i][j + 1]:
            ops.append({
                "status": "extra",
                "ref": "",
                "hyp": hyp_clean[i]["raw"],
                "norm": hyp_clean[i]["norm"],
                "conf": round(hyp_clean[i]["conf"], 3),
                "start": hyp_clean[i]["start"],
                "end": hyp_clean[i]["end"],
            })
            i += 1
        else:
            ops.append({
                "status": "miss",
                "ref": ref_raw[j],
                "hyp": "",
                "norm": ref_norm[j],
                "conf": 0.0,
                "start": 0.0,
                "end": 0.0,
            })
            j += 1
    while i < m:
        ops.append({
            "status": "extra",
            "ref": "",
            "hyp": hyp_clean[i]["raw"],
            "norm": hyp_clean[i]["norm"],
            "conf": round(hyp_clean[i]["conf"], 3),
            "start": hyp_clean[i]["start"],
            "end": hyp_clean[i]["end"],
        })
        i += 1
    while j < n:
        ops.append({
            "status": "miss",
            "ref": ref_raw[j],
            "hyp": "",
            "norm": ref_norm[j],
            "conf": 0.0,
            "start": 0.0,
            "end": 0.0,
        })
        j += 1

    # Pair adjacent extra + miss for near-miss pronunciation/spelling (Levenshtein <= 2)
    final_words: List[Dict[str, Any]] = []
    idx = 0
    while idx < len(ops):
        if ops[idx]["status"] in ("ok", "low_conf"):
            final_words.append(ops[idx])
            idx += 1
            continue
        extras, misses = [], []
        while idx < len(ops) and ops[idx]["status"] in ("extra", "miss"):
            if ops[idx]["status"] == "extra":
                extras.append(ops[idx])
            else:
                misses.append(ops[idx])
            idx += 1
        used_e = set()
        typo_map: Dict[int, Dict[str, Any]] = {}
        for mi, mo in enumerate(misses):
            best_ei, best_d = -1, 3
            for ei, eo in enumerate(extras):
                if ei in used_e:
                    continue
                a, b = eo.get("norm", ""), mo.get("norm", "")
                if not a or not b:
                    continue
                max_d = 1 if max(len(a), len(b)) <= 3 else 2
                d = _levenshtein(a, b)
                if 1 <= d <= max_d and d < best_d:
                    best_d = d
                    best_ei = ei
            if best_ei != -1:
                used_e.add(best_ei)
                typo_map[mi] = extras[best_ei]
        for ei, eo in enumerate(extras):
            if ei not in used_e:
                final_words.append({
                    "status": "extra", "ref": "", "hyp": eo["hyp"],
                    "conf": eo["conf"], "start": eo["start"], "end": eo["end"],
                })
        for mi, mo in enumerate(misses):
            if mi in typo_map:
                eo = typo_map[mi]
                final_words.append({
                    "status": "typo", "ref": mo["ref"], "hyp": eo["hyp"],
                    "conf": eo["conf"], "start": eo["start"], "end": eo["end"],
                })
            else:
                final_words.append({
                    "status": "miss", "ref": mo["ref"], "hyp": "",
                    "conf": 0.0, "start": 0.0, "end": 0.0,
                })

    # Compute 4 metrics
    ref_cnt = max(1, len(ref_raw))
    ok_cnt = sum(1 for w in final_words if w["status"] == "ok")
    low_cnt = sum(1 for w in final_words if w["status"] == "low_conf")
    typo_cnt = sum(1 for w in final_words if w["status"] == "typo")
    extra_cnt = sum(1 for w in final_words if w["status"] == "extra")

    completeness = round(min(100.0, ((ok_cnt + low_cnt + 0.5 * typo_cnt) / ref_cnt) * 100.0), 1)
    acc_raw = ((ok_cnt + 0.72 * low_cnt + 0.45 * typo_cnt) / max(1, ref_cnt + 0.35 * extra_cnt)) * 100.0
    accuracy = round(max(0.0, min(100.0, acc_raw)), 1)

    spoken_words = max(1, len(hyp_clean))
    wpm = int(round((spoken_words / duration_sec) * 60.0)) if duration_sec >= 0.4 else 0
    if wpm == 0:
        fluency = 80.0 if ok_cnt > 0 else 0.0
    elif 105 <= wpm <= 175:
        fluency = 96.0
    else:
        dist = min(abs(wpm - 105), abs(wpm - 175))
        fluency = round(max(45.0, 96.0 - dist * 0.45), 1)

    overall = round(accuracy * 0.55 + completeness * 0.30 + fluency * 0.15, 1)
    return {
        "overall_score": overall,
        "accuracy_score": accuracy,
        "completeness_score": completeness,
        "fluency_score": fluency,
        "wpm": wpm,
        "words": final_words,
    }


app = FastAPI(title="LD Speak ASR & Pronunciation Server", version=APP_VERSION)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup():
    threading.Thread(target=_init_engines, daemon=True).start()


@app.get("/health")
@app.get("/api/speak/health")
def health():
    return {
        "ok": True,
        "service": "ld-speak-asr",
        "version": APP_VERSION,
        "engine": _WHISPER_ENGINE,
        "model": ASR_MODEL_NAME,
        "allosaurus": _ALLOSAURUS_MODEL is not None,
        "ffmpeg": bool(_FFMPEG_BIN),
        "error": _WHISPER_ERROR,
    }


@app.post("/api/speak/assess")
@app.post("/assess")
async def assess_speech(
    audio: UploadFile = File(...),
    reference: str = Form(""),
    accent: str = Form("us"),
    transcript_hint: str = Form(""),
):
    t0 = time.perf_counter()
    suffix = os.path.splitext(audio.filename or "rec.webm")[1] or ".webm"
    raw_bytes = await audio.read()

    with tempfile.TemporaryDirectory(prefix="ld_speak_") as td:
        src_path = os.path.join(td, "in" + suffix)
        wav_path = os.path.join(td, "out_16k.wav")
        with open(src_path, "wb") as f:
            f.write(raw_bytes)

        duration_sec = _transcode_to_wav16k(src_path, wav_path)

        transcript = ""
        hyp_words: List[Dict[str, Any]] = []
        heard_ipa = ""

        if _WHISPER_MODEL is not None:
            segments, _info = _WHISPER_MODEL.transcribe(
                wav_path,
                language="en",
                beam_size=5,
                vad_filter=True,
                word_timestamps=True,
            )
            seg_texts = []
            for seg in segments:
                seg_texts.append((seg.text or "").strip())
                if getattr(seg, "words", None):
                    for w in seg.words:
                        hyp_words.append({
                            "word": (w.word or "").strip(),
                            "prob": float(getattr(w, "probability", 0.9)),
                            "start": round(float(getattr(w, "start", 0.0)), 2),
                            "end": round(float(getattr(w, "end", 0.0)), 2),
                        })
            transcript = " ".join(t for t in seg_texts if t).strip()
        else:
            transcript = (transcript_hint or "").strip()
            for tok in re.split(r"\s+", transcript):
                if tok:
                    hyp_words.append({"word": tok, "prob": 0.88, "start": 0.0, "end": 0.0})

        if _ALLOSAURUS_MODEL is not None:
            try:
                heard_ipa = str(_ALLOSAURUS_MODEL.recognize(wav_path, lang_id="eng") or "").strip()
            except Exception:
                heard_ipa = ""

    scored = _align_and_score(reference, hyp_words, duration_sec)
    elapsed_ms = int((time.perf_counter() - t0) * 1000)

    return {
        "ok": True,
        "engine": _WHISPER_ENGINE,
        "accent": accent,
        "transcript": transcript,
        "reference": reference,
        "heard_ipa": heard_ipa,
        "duration_sec": duration_sec,
        "elapsed_ms": elapsed_ms,
        **scored,
    }


BASE_DIR = os.path.dirname(os.path.abspath(__file__))


@app.get("/")
def serve_index():
    html_file = os.path.join(BASE_DIR, "let's do it.html")
    if os.path.exists(html_file):
        return FileResponse(html_file, media_type="text/html; charset=utf-8")
    return JSONResponse({"ok": True, "message": "LD Speak ASR Server running. Put let's do it.html in the same folder."})


app.mount("/", StaticFiles(directory=BASE_DIR), name="static")


if __name__ == "__main__":
    host = os.environ.get("SPEAK_HOST", "0.0.0.0")
    port = int(os.environ.get("SPEAK_PORT", "8767"))
    uvicorn.run(app, host=host, port=port, log_level="info")
