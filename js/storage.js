/* ============================================================
   Storage Module — Lưu cài đặt Edge TTS, sao thưởng, thẻ ảnh thật & nhật ký
   ============================================================ */

(function () {
  const STORAGE_KEY = 'khang_learning_app_v3';
  const LEGACY_KEY = 'khang_learning_app_v2';

  const DEFAULT_STATE = {
    settings: {
      childName: 'Khang',
      ttsVoice: 'Ngọc Huyền', // VieNeu-TTS v3 Turbo default
      speechRate: 0.95,
      soundEffects: true,
      calmMotion: false,
    },
    stars: 0,
    stats: {
      sentence: 0,
      vocab: 0,
      jobs5w: 0,
      story: 0,
      selfcare: 0,
      calm: 0,
      hands: 0,
      movement: 0,
    },
    logs: [],
    customCards: [],
    diaries: [],
    teacch: {
      nowId: 'eat',
      nextId: 'play_car',
      minutes: 10,
    },
  };

  function deepMerge(target, source) {
    const out = Array.isArray(target) ? [...target] : { ...target };
    if (!source || typeof source !== 'object' || Array.isArray(source)) return out;
    Object.keys(source).forEach((key) => {
      const tVal = target[key];
      const sVal = source[key];
      if (Array.isArray(tVal)) {
        out[key] = Array.isArray(sVal) ? sVal : [...tVal];
      } else if (tVal && typeof tVal === 'object') {
        out[key] = sVal && typeof sVal === 'object' && !Array.isArray(sVal)
          ? deepMerge(tVal, sVal)
          : deepMerge(tVal, {});
      } else if (sVal !== undefined) {
        out[key] = sVal;
      }
    });
    return out;
  }

  let state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_KEY);
      if (!raw) return JSON.parse(JSON.stringify(DEFAULT_STATE));
      const parsed = JSON.parse(raw);
      return deepMerge(DEFAULT_STATE, parsed);
    } catch (e) {
      console.warn('Không đọc được dữ liệu lưu cục bộ:', e);
      return JSON.parse(JSON.stringify(DEFAULT_STATE));
    }
  }

  function saveState(candidate = state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(candidate));
      return true;
    } catch (e) {
      console.error('Lỗi lưu dữ liệu:', e);
      return false;
    }
  }

  function todayStr() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function nowTimeStr() {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  function addStar(category, label, amount = 1) {
    state.stars = (state.stars || 0) + amount;
    if (state.stats[category] !== undefined) {
      state.stats[category] += amount;
    }
    state.logs.unshift({
      date: todayStr(),
      time: nowTimeStr(),
      category,
      label,
    });
    if (state.logs.length > 150) {
      state.logs = state.logs.slice(0, 150);
    }
    saveState();
    return state.stars;
  }

  function updateSettings(partial) {
    state.settings = { ...state.settings, ...partial };
    saveState();
  }

  function addCustomCard(card) {
    const nextState = {
      ...state,
      customCards: [{ id: 'custom_' + Date.now(), ...card }, ...state.customCards],
    };
    if (!saveState(nextState)) return false;
    state = nextState;
    return true;
  }

  function deleteCustomCard(id) {
    state.customCards = state.customCards.filter((c) => c.id !== id);
    saveState();
  }

  function saveDiary(diary) {
    const entry = {
      id: diary.id || 'diary_' + Date.now(),
      date: diary.date || todayStr(),
      title: diary.title || `Ngày ${todayStr()}`,
      steps: diary.steps,
    };
    const nextDiaries = [...state.diaries];
    const idx = nextDiaries.findIndex((d) => d.id === entry.id);
    if (idx >= 0) {
      nextDiaries[idx] = entry;
    } else {
      nextDiaries.unshift(entry);
    }
    const nextState = { ...state, diaries: nextDiaries };
    if (!saveState(nextState)) return false;
    state = nextState;
    return true;
  }

  function deleteDiary(id) {
    state.diaries = state.diaries.filter((d) => d.id !== id);
    saveState();
  }

  function updateTeacch(partial) {
    state.teacch = { ...state.teacch, ...partial };
    saveState();
  }

  function exportJSON() {
    return JSON.stringify(state, null, 2);
  }

  function importJSON(jsonText) {
    const parsed = JSON.parse(jsonText);
    // Thiếu phần nào thì deepMerge điền rỗng, tức là xoá dữ liệu đang có: chỉ nhận đúng file sao lưu.
    if (!parsed || !parsed.settings || !['logs', 'customCards', 'diaries'].every((k) => Array.isArray(parsed[k]))) {
      throw new Error('Không phải file sao lưu của trang này');
    }
    const nextState = deepMerge(DEFAULT_STATE, parsed);
    if (!saveState(nextState)) return false;
    state = nextState;
    return true;
  }

  function resetStarsOnly() {
    state.stars = 0;
    state.stats = { sentence: 0, vocab: 0, jobs5w: 0, story: 0, selfcare: 0, calm: 0, hands: 0, movement: 0 };
    state.logs = [];
    saveState();
  }

  function compressImageFile(file, maxSize = 400) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let { width, height } = img;
          if (width > height && width > maxSize) {
            height = Math.round((height * maxSize) / width);
            width = maxSize;
          } else if (height >= width && height > maxSize) {
            width = Math.round((width * maxSize) / height);
            height = maxSize;
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.8));
        };
        img.onerror = reject;
        img.src = reader.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  window.AppStorage = {
    getState: () => state,
    addStar,
    updateSettings,
    addCustomCard,
    deleteCustomCard,
    saveDiary,
    deleteDiary,
    updateTeacch,
    exportJSON,
    importJSON,
    resetStarsOnly,
    compressImageFile,
    todayStr,
  };
})();
