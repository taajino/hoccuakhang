"""Phiên âm các video bài học (Zalo) -> zalo_lessons/transcripts/<id>.txt, + 4 khung hình/video. Chỉ đọc thư mục video."""
import os, subprocess, sys, time, hashlib, json
SRC = r"E:\Zalo Data\media\1792373333567424703\ZaloDownloads\video"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "zalo_lessons")
OUT = os.path.abspath(OUT)
for d in ("audio", "transcripts", "frames"):
    os.makedirs(os.path.join(OUT, d), exist_ok=True)
from faster_whisper import WhisperModel
try:
    import ctranslate2
    gpu = ctranslate2.get_cuda_device_count() > 0
except Exception:
    gpu = False
model = WhisperModel(sys.argv[1] if len(sys.argv) > 1 else "small", device="cuda" if gpu else "cpu",
                     compute_type="float16" if gpu else "int8")
print("device:", "cuda" if gpu else "cpu", flush=True)
files = []
for r, _, fs in os.walk(SRC):
    for f in fs:
        if f.startswith("."):
            continue
        p = os.path.join(r, f)
        files.append((os.path.getsize(p), hashlib.md5(open(p, "rb").read(1 << 20)).hexdigest(), f, p))
seen, todo = set(), []
for size, h, f, p in sorted(files, key=lambda x: x[2]):
    if (size, h) in seen:  # bỏ bản trùng
        continue
    seen.add((size, h)); todo.append((f, p))
print("videos:", len(todo), flush=True)
t0 = time.time()
for i, (f, p) in enumerate(todo, 1):
    txt = os.path.join(OUT, "transcripts", f + ".txt")
    if os.path.exists(txt):
        continue
    wav = os.path.join(OUT, "audio", f + ".wav")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", p, "-vn", "-ac", "1", "-ar", "16000", wav], check=False)
    # 4 khung hình đều nhau
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p],
                               capture_output=True, text=True).stdout.strip() or 0)
    for k in range(4):
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-ss", str(dur * (k + 0.5) / 4), "-i", p, "-frames:v", "1",
                        "-vf", "scale=480:-1", os.path.join(OUT, "frames", f"{f}_{k}.jpg")], check=False)
    if not os.path.exists(wav):
        open(txt, "w", encoding="utf-8").write("[không có âm thanh]\n"); continue
    import wave, numpy as np  # tự đọc wav vì PyAV trong máy không khớp faster_whisper
    with wave.open(wav) as w:
        audio = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768.0
    segs, _ = model.transcribe(audio, language="vi", vad_filter=True, beam_size=1)
    lines = [f"[{s.start:6.1f}] {s.text.strip()}" for s in segs]
    open(txt, "w", encoding="utf-8").write(f"# {f} ({dur:.0f}s)\n" + "\n".join(lines) + "\n")
    os.remove(wav)
    print(f"{i}/{len(todo)} {f} {dur:.0f}s done, elapsed {time.time()-t0:.0f}s", flush=True)
print("ALL DONE", flush=True)
