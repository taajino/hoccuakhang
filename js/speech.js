/* ============================================================
   VieNeu-TTS v3 Turbo (Giọng Ngọc Huyền) Audio Engine
   Ưu tiên 4 tầng:
   1. Giọng ghi âm riêng của bố mẹ (nếu thẻ ảnh thật có audioData)
   2. Kho MP3 VieNeu-TTS giọng Ngọc Huyền đã sinh sẵn (audio/huyen/*.mp3 — 0ms, chạy cả offline!)
   3. VieNeu-TTS Live Server cục bộ /api/tts (đọc mọi câu ghép mới / nhật ký / đổi giọng, tự cache đĩa!)
   4. Dự phòng Web Speech trình duyệt chỉ khi mở file:// câu tự gõ chưa sinh sẵn
   ============================================================ */

(function () {
  let audioCtx = null;
  let sharedAudio = null;
  let audioUnlocked = false;
  let currentFinish = null;
  let sequenceToken = 0;
  let ttsServerInfo = { ok: false, engine: '', vieneu_state: 'unknown' };
  const blobUrlCache = new Map();
  const SILENT_WAV = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

  function getSharedAudio() {
    if (!sharedAudio) {
      sharedAudio = new Audio();
      sharedAudio.playsInline = true;
      sharedAudio.setAttribute('playsinline', '');
      sharedAudio.preload = 'auto';
    }
    return sharedAudio;
  }

  function unlockAudioOnGesture() {
    ensureAudioCtx();
    if (audioUnlocked) return;
    // Prime unlock on a throwaway element so sharedAudio is never muted/overwritten mid-playback
    const primer = new Audio(SILENT_WAV);
    primer.muted = true;
    const p = primer.play();
    if (p && typeof p.then === 'function') {
      p.then(() => {
        audioUnlocked = true;
        primer.pause();
      }).catch(() => {});
    } else {
      audioUnlocked = true;
    }
  }

  ['pointerdown', 'touchstart', 'keydown'].forEach((evt) => {
    window.addEventListener(evt, unlockAudioOnGesture, { capture: true, passive: true });
  });

  function normalizeText(text) {
    return String(text || '')
      .trim()
      .replace(/\s+/g, ' ');
  }

  function isHttpOrigin() {
    return window.location.protocol === 'http:' || window.location.protocol === 'https:';
  }

  async function checkTtsServer() {
    if (!isHttpOrigin()) {
      ttsServerInfo = { ok: false, engine: 'offline', vieneu_state: 'offline' };
      return ttsServerInfo;
    }
    try {
      const res = await fetch('/api/health', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        ttsServerInfo = data || { ok: false };
        return ttsServerInfo;
      }
    } catch (e) {}
    ttsServerInfo = { ok: false, engine: 'offline', vieneu_state: 'offline' };
    return ttsServerInfo;
  }

  checkTtsServer();

  function stopSpeaking() {
    sequenceToken++;
    if (currentFinish) {
      const fn = currentFinish;
      currentFinish = null;
      fn(false);
    }
    if (sharedAudio) {
      try {
        sharedAudio.onended = null;
        sharedAudio.onerror = null;
        sharedAudio.pause();
        sharedAudio.currentTime = 0;
      } catch (e) {}
    }
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {}
    }
  }

  function playAudioSrc(src, playbackRate = 1.0) {
    return new Promise((resolve) => {
      if (!src) return resolve(false);
      if (currentFinish) {
        const prev = currentFinish;
        currentFinish = null;
        prev(false);
      }
      const audio = getSharedAudio();
      audio.onended = null;
      audio.onerror = null;
      try {
        audio.pause();
      } catch (e) {}
      audio.muted = false;
      audio.src = src;
      audio.playbackRate = Math.max(0.75, Math.min(1.2, playbackRate));
      let done = false;
      const finish = (ok) => {
        if (!done) {
          done = true;
          if (currentFinish === finish) currentFinish = null;
          audio.onended = null;
          audio.onerror = null;
          resolve(ok);
        }
      };
      currentFinish = finish;
      audio.onended = () => finish(true);
      audio.onerror = () => finish(false);
      const p = audio.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          audioUnlocked = true;
        }).catch(() => finish(false));
      }
    });
  }

  function lookupPreGenerated(text, voice) {
    const manifest = window.AUDIO_MANIFEST || {};
    const manifestVoice = window.AUDIO_MANIFEST_VOICE || 'Ngọc Huyền';
    const clean = normalizeText(text);
    const keyWithVoice = `${voice}|${clean}`;
    if (manifest[keyWithVoice]) return manifest[keyWithVoice];
    if (voice === manifestVoice && manifest[clean]) return manifest[clean];
    return null;
  }

  function fallbackBrowserSpeak(text, rate = 0.88) {
    return new Promise((resolve) => {
      if (!('speechSynthesis' in window)) return resolve();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'vi-VN';
      utter.rate = rate;
      const voices = window.speechSynthesis.getVoices() || [];
      const vi = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('vi'));
      if (vi) utter.voice = vi;
      let settled = false;
      const done = () => {
        if (!settled) {
          settled = true;
          resolve();
        }
      };
      utter.onend = done;
      utter.onerror = done;
      setTimeout(done, Math.max(1800, text.length * 140) + 2000);
      window.speechSynthesis.speak(utter);
    });
  }

  async function speak(text, opts = {}) {
    const clean = normalizeText(text);
    if (!clean && !opts.audioData) return;

    if (opts.cancel !== false) {
      stopSpeaking();
    }
    const myToken = sequenceToken;

    const settings = window.AppStorage.getState().settings;
    const voice = opts.voice || settings.ttsVoice || 'Ngọc Huyền';
    const userRate = opts.rate || settings.speechRate || 0.95;

    // 1. Giọng ghi âm riêng của bố mẹ
    if (opts.audioData) {
      const ok = await playAudioSrc(opts.audioData, 1.0);
      if (ok || myToken !== sequenceToken) return;
    }

    // 2. Kho MP3 VieNeu-TTS giọng Ngọc Huyền đã sinh sẵn (offline-ready, 0ms!)
    const pregenPath = lookupPreGenerated(clean, voice);
    if (pregenPath) {
      const ok = await playAudioSrc(pregenPath, userRate);
      if (ok || myToken !== sequenceToken) return;
    }

    // 3. VieNeu-TTS / Edge TTS live qua server cục bộ /api/tts (cache đĩa tự động)
    if (!ttsServerInfo.ok && isHttpOrigin()) {
      await checkTtsServer();
    }
    if (ttsServerInfo.ok && myToken === sequenceToken) {
      const cacheKey = `${voice}|${clean}`;
      let srcUrl = blobUrlCache.get(cacheKey);
      if (!srcUrl) {
        const apiUrl = `/api/tts?text=${encodeURIComponent(clean)}&voice=${encodeURIComponent(voice)}&rate=%2B0%25`;
        try {
          const resp = await fetch(apiUrl);
          if (resp.ok) {
            const blob = await resp.blob();
            if (blobUrlCache.size >= 120) {
              const oldestKey = blobUrlCache.keys().next().value;
              URL.revokeObjectURL(blobUrlCache.get(oldestKey));
              blobUrlCache.delete(oldestKey);
            }
            srcUrl = URL.createObjectURL(blob);
            blobUrlCache.set(cacheKey, srcUrl);
          }
        } catch (e) {}
      }
      if (srcUrl && myToken === sequenceToken) {
        const ok = await playAudioSrc(srcUrl, userRate);
        if (ok || myToken !== sequenceToken) return;
      }
    }

    // 4. Fallback trình duyệt nếu không chạy server & câu chưa có trong kho MP3
    if (myToken === sequenceToken) {
      await fallbackBrowserSpeak(clean, userRate);
    }
  }

  async function speakSequence(items, onStep) {
    stopSpeaking();
    const myToken = sequenceToken;
    for (let i = 0; i < items.length; i++) {
      if (myToken !== sequenceToken) break;
      if (onStep) onStep(i);
      const item = items[i];
      const text = typeof item === 'string' ? item : item.text;
      const audioData = typeof item === 'object' ? item.audioData : null;
      await speak(text, { cancel: false, audioData });
      if (myToken !== sequenceToken) break;
      await new Promise((r) => setTimeout(r, 240));
    }
    if (myToken === sequenceToken && onStep) onStep(-1);
  }

  function ensureAudioCtx() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return audioCtx;
  }

  function playSoftTap() {
    if (!window.AppStorage.getState().settings.soundEffects) return;
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, now);
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  function playGentleChime() {
    if (!window.AppStorage.getState().settings.soundEffects) return;
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      const start = ctx.currentTime + idx * 0.11;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.085, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.36);
    });
  }

  window.AppSpeech = {
    speak,
    speakSequence,
    stopSpeaking,
    checkTtsServer,
    getServerInfo: () => ttsServerInfo,
    playSoftTap,
    playGentleChime,
  };
})();
