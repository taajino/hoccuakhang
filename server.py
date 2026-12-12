#!/usr/bin/env python3
"""
Local HTTP + VieNeu-TTS v3 Turbo (Giọng Ngọc Huyền) + Edge TTS Fallback Server
for "Góc Học Vui Của Khang"
- Serves static web files with Range support (Safari / iPad friendly).
- GET /api/tts?text=...&voice=Ngọc Huyền&rate=...
  * For VieNeu-TTS preset voices (default: "Ngọc Huyền"), synthesizes 48kHz speech
    offline via VieNeu-TTS v3 Turbo ONNX, encodes to crisp MP3 (96kbps) via ffmpeg,
    and caches permanently in audio/vieneu_cache/.
  * For Edge TTS voices (vi-VN-*), synthesizes via edge-tts and caches in audio/cache/.
"""

import asyncio
import hashlib
import json
import mimetypes
import os
import re
import shutil
import subprocess
import sys
import tempfile
import threading
import urllib.parse
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

# Prefer local HuggingFace cache so VieNeu loads fast without waiting on network
os.environ.setdefault("HF_HUB_OFFLINE", "1")
os.environ.setdefault("HF_HUB_DISABLE_SYMLINKS_WARNING", "1")

ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
VIENEU_CACHE_DIR = os.path.join(ROOT_DIR, "audio", "vieneu_cache")
EDGE_CACHE_DIR = os.path.join(ROOT_DIR, "audio", "cache")
os.makedirs(VIENEU_CACHE_DIR, exist_ok=True)
os.makedirs(EDGE_CACHE_DIR, exist_ok=True)

VIENEU_VOICES = {
    "Ngọc Huyền",
    "Trúc Ly",
    "Quỳnh Anh",
    "Mai Anh",
    "Ngọc Linh",
    "Đoan Trang",
    "Thùy Dung",
    "Thục Đoan",
    "Mỹ Duyên",
    "Thiện Minh",
    "Hải Đăng",
    "Thái Sơn",
}
EDGE_VOICES = {
    "vi-VN-HoaiMyNeural",
    "vi-VN-NamMinhNeural",
}
DEFAULT_VOICE = "Ngọc Huyền"

FFMPEG_BIN = shutil.which("ffmpeg") or (
    r"F:\Apps\iNew\ffmpeg\ffmpeg.exe" if os.path.exists(r"F:\Apps\iNew\ffmpeg\ffmpeg.exe") else None
)

_vieneu_engine = None
_vieneu_state = "loading"  # loading | ready | error
_vieneu_error = ""
_vieneu_lock = threading.Lock()
_cache_lock = threading.Lock()
_edge_sem = threading.Semaphore(2)


def get_vieneu_engine():
    global _vieneu_engine, _vieneu_state, _vieneu_error
    if _vieneu_engine is not None:
        return _vieneu_engine
    with _vieneu_lock:
        if _vieneu_engine is not None:
            return _vieneu_engine
        try:
            from vieneu import Vieneu
            print("[KhangWeb] Dang tai mo hinh VieNeu-TTS v3 Turbo (giong Ngoc Huyen)...", flush=True)
            eng = Vieneu(mode="v3turbo")
            _vieneu_engine = eng
            _vieneu_state = "ready"
            print("[KhangWeb] VieNeu-TTS v3 Turbo SAN SANG (giong mac dinh: Ngoc Huyen)!", flush=True)
        except Exception as exc:
            _vieneu_state = "error"
            _vieneu_error = str(exc)
            print(f"[KhangWeb] Loi tai VieNeu-TTS: {exc}", flush=True)
        return _vieneu_engine


def _prune_cache(cache_dir: str, max_files: int = 1500, keep_files: int = 1200):
    # shortcut: 1500-file cap, switch to LRU if multi-user
    with _cache_lock:
        try:
            entries = [e for e in os.scandir(cache_dir) if e.is_file() and not e.name.endswith(".tmp")]
        except OSError:
            return
        if len(entries) <= max_files:
            return
        entries.sort(key=lambda e: e.stat().st_mtime)
        for e in entries[: len(entries) - keep_files]:
            try:
                os.remove(e.path)
            except OSError:
                pass


def wav_to_mp3(wav_path: str, mp3_path: str) -> bool:
    if not FFMPEG_BIN:
        return False
    tmp_mp3 = mp3_path + ".tmp.mp3"
    cmd = [
        FFMPEG_BIN, "-y", "-hide_banner", "-loglevel", "error",
        "-i", wav_path,
        "-ac", "1", "-ar", "44100", "-b:a", "96k",
        tmp_mp3,
    ]
    res = subprocess.run(cmd, capture_output=True)
    if res.returncode == 0 and os.path.exists(tmp_mp3) and os.path.getsize(tmp_mp3) > 256:
        os.replace(tmp_mp3, mp3_path)
        return True
    if os.path.exists(tmp_mp3):
        os.remove(tmp_mp3)
    return False


def get_or_create_vieneu(text: str, voice: str) -> tuple[str, str]:
    clean_text = " ".join(text.strip().split())[:420]
    if voice not in VIENEU_VOICES:
        voice = DEFAULT_VOICE
    key = hashlib.sha1(f"v3turbo|{voice}|{clean_text}".encode("utf-8")).hexdigest()[:20]
    mp3_path = os.path.join(VIENEU_CACHE_DIR, f"{key}.mp3")
    wav_cache = os.path.join(VIENEU_CACHE_DIR, f"{key}.wav")

    if os.path.exists(mp3_path) and os.path.getsize(mp3_path) > 256:
        return mp3_path, "audio/mpeg"
    if os.path.exists(wav_cache) and os.path.getsize(wav_cache) > 512:
        return wav_cache, "audio/wav"

    eng = get_vieneu_engine()
    if eng is None:
        raise RuntimeError(f"VieNeu-TTS chua san sang: {_vieneu_error}")

    with _vieneu_lock:
        # Re-check cache after acquiring lock
        if os.path.exists(mp3_path) and os.path.getsize(mp3_path) > 256:
            return mp3_path, "audio/mpeg"
        _prune_cache(VIENEU_CACHE_DIR)
        audio = eng.infer(clean_text, voice=voice)
        with tempfile.NamedTemporaryFile(suffix=".wav", delete=False, dir=VIENEU_CACHE_DIR) as tf:
            tmp_wav = tf.name
        try:
            eng.save(audio, tmp_wav)
            if wav_to_mp3(tmp_wav, mp3_path):
                os.remove(tmp_wav)
                return mp3_path, "audio/mpeg"
            os.replace(tmp_wav, wav_cache)
            return wav_cache, "audio/wav"
        except Exception:
            if os.path.exists(tmp_wav):
                os.remove(tmp_wav)
            raise


def sanitize_edge_rate(raw_rate: str) -> str:
    if not raw_rate:
        return "-10%"
    raw_rate = raw_rate.strip()
    if re.fullmatch(r"[+-]\d{1,2}%", raw_rate):
        return raw_rate
    try:
        val = max(0.65, min(1.25, float(raw_rate)))
        pct = int(round((val - 1.0) * 100))
        return f"{pct:+d}%"
    except ValueError:
        return "-10%"


def get_or_create_edge(text: str, voice: str, rate: str) -> tuple[str, str]:
    import edge_tts

    clean_text = " ".join(text.strip().split())[:420]
    safe_rate = sanitize_edge_rate(rate)
    key = hashlib.sha1(f"{voice}|{safe_rate}|{clean_text}".encode("utf-8")).hexdigest()[:20]
    out_path = os.path.join(EDGE_CACHE_DIR, f"{key}.mp3")
    if os.path.exists(out_path) and os.path.getsize(out_path) >= 128:
        return out_path, "audio/mpeg"
    with _edge_sem:
        if os.path.exists(out_path) and os.path.getsize(out_path) >= 128:
            return out_path, "audio/mpeg"
        _prune_cache(EDGE_CACHE_DIR)
        with tempfile.NamedTemporaryFile(suffix=".mp3", delete=False, dir=EDGE_CACHE_DIR) as tf:
            tmp_path = tf.name
        try:
            async def _run():
                comm = edge_tts.Communicate(text=clean_text, voice=voice, rate=safe_rate)
                await comm.save(tmp_path)
            asyncio.run(_run())
            with _cache_lock:
                if os.path.exists(out_path) and os.path.getsize(out_path) >= 128:
                    os.remove(tmp_path)
                else:
                    os.replace(tmp_path, out_path)
        except Exception:
            if os.path.exists(tmp_path):
                os.remove(tmp_path)
            raise
    return out_path, "audio/mpeg"


class KhangAppHandler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, format, *args):
        sys.stdout.write(f"[KhangWeb] {self.address_string()} - {format % args}\n")

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

        if path == "/api/health":
            payload = json.dumps({
                "ok": True,
                "engine": "vieneu-v3turbo",
                "vieneu_state": _vieneu_state,
                "default_voice": DEFAULT_VOICE,
                "vieneu_voices": sorted(VIENEU_VOICES),
                "edge_voices": sorted(EDGE_VOICES),
            }, ensure_ascii=False).encode("utf-8")
            self.send_response(HTTPStatus.OK)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(payload)))
            self.end_headers()
            try:
                self.wfile.write(payload)
            except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
                pass
            return

        if path == "/api/tts":
            qs = urllib.parse.parse_qs(parsed.query)
            text = (qs.get("text") or [""])[0].strip()
            voice = (qs.get("voice") or [DEFAULT_VOICE])[0].strip()
            rate = (qs.get("rate") or ["-10%"])[0].strip()
            if not text:
                self.send_error(HTTPStatus.BAD_REQUEST, "Missing text parameter")
                return
            try:
                if voice in EDGE_VOICES:
                    audio_path, mime = get_or_create_edge(text, voice, rate)
                else:
                    audio_path, mime = get_or_create_vieneu(text, voice)
                self.serve_file(audio_path, mime, cache_control="public, max-age=86400")
            except Exception as exc:
                err = json.dumps({"error": str(exc)}, ensure_ascii=False).encode("utf-8")
                self.send_response(HTTPStatus.INTERNAL_SERVER_ERROR)
                self.send_header("Content-Type", "application/json; charset=utf-8")
                self.send_header("Content-Length", str(len(err)))
                self.end_headers()
                try:
                    self.wfile.write(err)
                except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
                    pass
            return

        rel_path = urllib.parse.unquote(path.lstrip("/"))
        if not rel_path or rel_path.endswith("/"):
            rel_path = os.path.join(rel_path, "index.html")
        real_root = os.path.realpath(ROOT_DIR)
        full_path = os.path.realpath(os.path.join(real_root, rel_path))
        try:
            in_root = os.path.commonpath([real_root, full_path]) == real_root
        except ValueError:
            in_root = False
        rel_norm = os.path.relpath(full_path, real_root).replace("\\", "/") if in_root else ""
        allowed = (
            in_root
            and not any(part.startswith(".") for part in rel_norm.split("/"))
            and (
                rel_norm in ("index.html", "styles.css", "favicon.ico")
                or rel_norm.startswith(("js/", "assets/", "audio/"))
            )
            and os.path.isfile(full_path)
        )
        if not allowed:
            self.send_error(HTTPStatus.NOT_FOUND, "File not found")
            return

        ctype, _ = mimetypes.guess_type(full_path)
        if full_path.endswith(".js"):
            ctype = "application/javascript; charset=utf-8"
        elif full_path.endswith(".css"):
            ctype = "text/css; charset=utf-8"
        elif full_path.endswith(".html"):
            ctype = "text/html; charset=utf-8"
        elif full_path.endswith(".mp3"):
            ctype = "audio/mpeg"
        elif full_path.endswith(".wav"):
            ctype = "audio/wav"
        elif not ctype:
            ctype = "application/octet-stream"

        cache_ctrl = "public, max-age=86400" if full_path.endswith((".mp3", ".wav", ".png", ".jpg", ".webp")) else "no-cache"
        self.serve_file(full_path, ctype, cache_control=cache_ctrl)

    def serve_file(self, filepath: str, content_type: str, cache_control: str = "no-cache"):
        file_size = os.path.getsize(filepath)
        range_header = self.headers.get("Range")

        if range_header and range_header.startswith("bytes="):
            m = re.match(r"bytes=(\d*)-(\d*)", range_header)
            if m and (m.group(1) or m.group(2)):
                if not m.group(1) and m.group(2):
                    suffix_len = int(m.group(2))
                    if suffix_len <= 0 or file_size == 0:
                        self.send_response(HTTPStatus.REQUESTED_RANGE_NOT_SATISFIABLE)
                        self.send_header("Content-Range", f"bytes */{file_size}")
                        self.send_header("Content-Length", "0")
                        self.end_headers()
                        return
                    start = max(0, file_size - suffix_len)
                    end = file_size - 1
                else:
                    start = int(m.group(1))
                    end = int(m.group(2)) if m.group(2) else file_size - 1
                    end = min(end, file_size - 1)
                if start >= file_size or start > end:
                    self.send_response(HTTPStatus.REQUESTED_RANGE_NOT_SATISFIABLE)
                    self.send_header("Content-Range", f"bytes */{file_size}")
                    self.send_header("Content-Length", "0")
                    self.end_headers()
                    return
                length = end - start + 1
                self.send_response(HTTPStatus.PARTIAL_CONTENT)
                self.send_header("Content-Type", content_type)
                self.send_header("Accept-Ranges", "bytes")
                self.send_header("Content-Range", f"bytes {start}-{end}/{file_size}")
                self.send_header("Content-Length", str(length))
                self.send_header("Cache-Control", cache_control)
                self.end_headers()
                try:
                    with open(filepath, "rb") as f:
                        f.seek(start)
                        self.wfile.write(f.read(length))
                except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
                    pass
                return

        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", content_type)
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Length", str(file_size))
        self.send_header("Cache-Control", cache_control)
        self.end_headers()
        try:
            with open(filepath, "rb") as f:
                while True:
                    chunk = f.read(65536)
                    if not chunk:
                        break
                    self.wfile.write(chunk)
        except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
            pass


def parse_cli_args(argv: list[str]) -> tuple[str, int]:
    host = "127.0.0.1" if "--local" in argv else "0.0.0.0"
    port = 8088
    for arg in argv:
        if arg.isdigit():
            port = int(arg)
            break
    return host, port


def main():
    host, port = parse_cli_args(sys.argv[1:])
    # Pre-warm VieNeu-TTS in background thread while HTTP server starts immediately
    threading.Thread(target=get_vieneu_engine, daemon=True).start()
    server = ThreadingHTTPServer((host, port), KhangAppHandler)
    print(f"Goc Hoc Vui Cua Khang (VieNeu-TTS Ngoc Huyen Server) dang chay tai http://{host}:{port}", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nDa dung may chu.")


if __name__ == "__main__":
    main()
