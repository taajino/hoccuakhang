#!/usr/bin/env python3
"""
Pre-generate Vietnamese speech MP3 library using VieNeu-TTS v3 Turbo
Voice: "Ngọc Huyền" (Nữ · Bắc · Giọng đọc tự nhiên, 48kHz -> MP3 96kbps)
Saves audio files in audio/huyen/*.mp3 and updates js/audio_manifest.js incrementally.
"""

import hashlib
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time

os.environ.setdefault("HF_HUB_OFFLINE", "1")
os.environ.setdefault("HF_HUB_DISABLE_SYMLINKS_WARNING", "1")

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "audio", "huyen")
MANIFEST_JS = os.path.join(ROOT, "js", "audio_manifest.js")
DATA_JS = os.path.join(ROOT, "js", "data.js")

VOICE = "Ngọc Huyền"
FFMPEG_BIN = shutil.which("ffmpeg") or (
    r"F:\Apps\iNew\ffmpeg\ffmpeg.exe" if os.path.exists(r"F:\Apps\iNew\ffmpeg\ffmpeg.exe") else None
)


def extract_phrases_prioritized() -> list[str]:
    """Extract all spoken phrases ordered by priority (Greeting -> 5W Jobs -> Sentences -> Vocab -> Stories -> Self-care -> Calm/Hands)."""
    node_code = r"""
    global.window = {};
    require(process.argv[1]);
    require(process.argv[2]);
    const D = window.AppData;
    const list = [];
    const seen = new Set();
    const add = (t) => {
      if (!t || typeof t !== 'string') return;
      const clean = t.trim().replace(/\s+/g, ' ');
      if (clean && !seen.has(clean)) {
        seen.add(clean);
        list.push(clean);
      }
    };

    // 1. Core greetings & celebrations & breathing
    add('Chào Khang ngoan! Hôm nay mình cùng chơi và học từng chút một thật vui nhé!');
    add('Khang giỏi quá! Con vừa nhận được ngôi sao thưởng!');
    add('Chào Khang! Con muốn uống sữa ạ.');
    add('Hít vào thật sâu...');
    add('Thổi bong bóng từ từ... phù...');

    // 2. Jobs 5W (priority: name, Q, Q+A, and WHO quiz prompts)
    const wKeys = ['who', 'what', 'where', 'when', 'why'];
    D.jobs5W.forEach(job => {
      add(job.name);
      wKeys.forEach(k => {
        add(job[k].q);
        add(`${job[k].q} ${job[k].a}`);
        add(`Đúng rồi! ${job[k].a}`);
      });
    });
    [
      'Ai là người mặc áo trắng khám bệnh ở bệnh viện?',
      'Ai là người dạy con hát và đọc truyện ở trường mầm non?',
      'Ai là người phun nước dập tắt lửa và cứu người?',
      'Ai là người thổi còi chỉ đường ngoài ngã tư phố?',
      'Ai là người đội mũ trắng cao nấu nhiều món ăn ngon?',
      'Ai là người đội nón lá trồng lúa và trồng rau sạch?',
      'Ai là người cầm vô lăng lái chiếc xe buýt chở khách?',
      'Ai là người xếp gạch xây nên những ngôi nhà đẹp?',
      'Ai là người dùng kéo và lược cắt tóc gọn gàng cho con?',
      'Ai là người chạy xe chở hộp đồ giao đến tận cửa nhà?',
      'Ai là người tính tiền và bán đồ trong siêu thị?',
      'Ai là người quét rác giữ đường phố và công viên sạch sẽ?',
      'Ai là người trông xe và giữ an toàn ở cổng trường học?',
      'Ai là người khám và chữa sâu răng giúp hàm răng trắng khỏe?',
      'Ai là người đo nhiệt độ, dán băng và chăm sóc người bệnh?',
      'Ai là người cầm cờ lê bơm lốp và sửa xe máy, ô tô?',
      'Ai là người ngồi máy khâu cắt vải may quần áo đẹp?',
      'Ai là người lái chiếc máy bay bay cao trên bầu trời?',
      'Ai là người khám bệnh và chăm sóc cho các bạn chó mèo?',
      'Ai là người nhào bột nướng bánh mì và làm bánh sinh nhật?',
    ].forEach(add);

    // 3. Sentence builder parts & examples
    D.sentenceSubjects.forEach(x => add(x.text));
    D.sentenceVerbs.forEach(x => add(x.text));
    D.sentenceObjects.forEach(x => add(x.text));
    D.shortToFullExamples.forEach(x => add(x.full));

    // 4. Vocabulary words, sentences, quiz prompts & new vocab games
    D.vocabCards.forEach(c => {
      add(c.word);
      add(c.sentence);
      add(`Khang ơi, con chỉ vào ${c.word} nào!`);
    });
    if (Array.isArray(D.riddleQuizzes)) {
      D.riddleQuizzes.forEach(r => { add(r.clue); add(r.explain); });
    }
    if (Array.isArray(D.matchPairs)) {
      D.matchPairs.forEach(m => { add(m.prompt); add(m.explain); });
    }
    ['food', 'animal', 'vehicle', 'clothes', 'home', 'nature', 'toy', 'body'].forEach(cid => {
      const cat = D.vocabCategories.find(c => c.id === cid);
      if (cat) add(`Hình nào không thuộc nhóm ${cat.name}?`);
    });
    if (Array.isArray(D.sortGroups)) {
      const cardById = new Map(D.vocabCards.map(c => [c.id, c]));
      D.sortGroups.forEach(g => {
        add(`Hình nào không thuộc nhóm ${g.name}?`);
        add(`Gợi ý nhé: ${g.rule}!`);
        g.itemIds.forEach(id => {
          const card = cardById.get(id);
          if (card) {
            add(`${card.word} thuộc nhóm nào?`);
            add(`Đúng rồi! ${card.word} là ${g.name}!`);
          }
        });
      });
    }
    add('Khang ơi, con chạm mở từng ô rồi đoán xem bên dưới là hình gì nào!');

    // 5. Stories 3 steps
    D.stories.forEach(st => {
      st.steps.forEach(step => {
        add(`${step.cue}. ${step.text}`);
      });
    });
    add('Chuyện này xảy ra sau nhé. Mình tìm xem việc nào làm trước nào!');

    // 6. Routines
    D.routines.forEach(rt => {
      rt.steps.forEach((st, idx) => {
        add(`Bước ${idx + 1}. ${st.title}. ${st.tip}`);
      });
    });

    // 7. Emotions & replacements & Strong hands
    D.emotions.forEach(emo => {
      add(`${emo.label}. Mẹ hiểu rồi, con không cần nói con đi ngủ đâu, mình chọn câu nói hay nhé.`);
      emo.replacements.forEach(r => add(r.text));
    });
    D.strongHandsActivities.forEach(a => add(a.prompt));

    // 8. Movement 30-min workout cheers & station end cue
    if (Array.isArray(D.movementPlans)) {
      D.movementPlans.forEach(plan => {
        plan.stations.forEach(st => add(st.cheer));
      });
    }
    add('Hết giờ chặng này rồi! Khang tập giỏi lắm, mình chuyển sang chặng tiếp theo nhé!');

    // 9. Bài của cô (đếm số, màu sắc, trong/ngoài, lấy 2 món, con vật, gia đình)
    window.AppLessonData.phrases().forEach(add);

    console.log(JSON.stringify(list));
    """
    res = subprocess.run(
        ["node", "-e", node_code, DATA_JS, os.path.join(ROOT, "js", "lessons.js")],
        capture_output=True,
        text=True,
        encoding="utf-8",
        check=True,
    )
    return json.loads(res.stdout)


def key_for(text: str) -> str:
    return hashlib.sha1(f"v3turbo|{VOICE}|{text}".encode("utf-8")).hexdigest()[:16]


def write_manifest(phrases: list[str]) -> int:
    manifest = {}
    for p in phrases:
        k = key_for(p)
        rel = f"audio/huyen/{k}.mp3"
        if os.path.exists(os.path.join(ROOT, rel)):
            manifest[p] = rel
            manifest[f"{VOICE}|{p}"] = rel
    js_content = (
        f"// Auto-generated VieNeu-TTS v3 Turbo audio manifest (Voice: {VOICE})\n"
        f"window.AUDIO_MANIFEST_VOICE = {json.dumps(VOICE, ensure_ascii=False)};\n"
        "window.AUDIO_MANIFEST = "
        + json.dumps(manifest, ensure_ascii=False, indent=2)
        + ";\n"
    )
    tmp = MANIFEST_JS + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        f.write(js_content)
    os.replace(tmp, MANIFEST_JS)
    return len(set(manifest.values()))


def wav_to_mp3(wav_path: str, mp3_path: str) -> bool:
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


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    phrases = extract_phrases_prioritized()
    if "--manifest-only" in sys.argv:
        cnt = write_manifest(phrases)
        print(f"MANIFEST_READY: {cnt}/{len(phrases)} files ({VOICE})", flush=True)
        return

    if not FFMPEG_BIN:
        raise RuntimeError("ffmpeg not found on PATH!")

    from vieneu import Vieneu
    t0 = time.time()
    print(f"Loading VieNeu-TTS v3 Turbo for {len(phrases)} phrases (voice: {VOICE})...", flush=True)
    tts = Vieneu(mode="v3turbo")
    print(f"Model ready in {time.time() - t0:.1f}s.", flush=True)

    generated = 0
    skipped = 0
    failed = 0
    total = len(phrases)
    t_start = time.time()

    with tempfile.TemporaryDirectory() as tmpdir:
        tmp_wav = os.path.join(tmpdir, "out.wav")
        for idx, text in enumerate(phrases, 1):
            k = key_for(text)
            mp3_path = os.path.join(OUT_DIR, f"{k}.mp3")
            if os.path.exists(mp3_path) and os.path.getsize(mp3_path) > 256:
                skipped += 1
                continue
            try:
                audio = tts.infer(text, voice=VOICE)
                tts.save(audio, tmp_wav)
                if wav_to_mp3(tmp_wav, mp3_path):
                    generated += 1
                else:
                    failed += 1
            except Exception as exc:
                failed += 1
                print(f"ERR [{idx}] {text[:40]}: {exc}", file=sys.stderr, flush=True)

            if (generated + skipped) % 25 == 0 or idx == total:
                ready = write_manifest(phrases)
                elapsed = time.time() - t_start
                print(f"Progress: {idx}/{total} (ready={ready}, new={generated}, skip={skipped}, err={failed}, {elapsed:.1f}s)", flush=True)

    ready = write_manifest(phrases)
    print(f"DONE: {ready}/{total} VieNeu-TTS ({VOICE}) MP3 files ready in {time.time() - t_start:.1f}s!", flush=True)


if __name__ == "__main__":
    main()
