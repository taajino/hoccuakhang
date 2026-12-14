/* ============================================================
   Bài của cô — các bài tập lấy từ video buổi học của bé:
   đếm số · màu sắc · trong/ngoài · lấy 2 món · con vật · về gia đình.
   Mọi câu nói cố định đều liệt kê trong phrases() để tạo mp3 giọng Ngọc Huyền.
   ============================================================ */
(function () {
  'use strict';

  const NUM = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín', 'mười',
    'mười một', 'mười hai', 'mười ba', 'mười bốn', 'mười lăm', 'mười sáu', 'mười bảy', 'mười tám', 'mười chín', 'hai mươi'];
  const lc = (s) => s.charAt(0).toLowerCase() + s.slice(1);
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  const OBJ = [
    { id: 'ball', icon: '⚽', cl: 'quả bóng' },
    { id: 'star', icon: '⭐', cl: 'ngôi sao' },
    { id: 'apple', icon: '🍎', cl: 'quả táo' },
    { id: 'car', icon: '🚗', cl: 'chiếc xe' },
  ];
  const COUNT_TOTALS = [5, 10, 15, 20];

  const COLORS = [
    { id: 'red', name: 'đỏ', hex: '#e53935' }, { id: 'blue', name: 'xanh dương', hex: '#1e88e5' },
    { id: 'green', name: 'xanh lá cây', hex: '#43a047' }, { id: 'yellow', name: 'vàng', hex: '#fdd835' },
    { id: 'orange', name: 'cam', hex: '#fb8c00' }, { id: 'purple', name: 'tím', hex: '#8e24aa' },
    { id: 'pink', name: 'hồng', hex: '#f48fb1' }, { id: 'white', name: 'trắng', hex: '#ffffff' },
    { id: 'gray', name: 'xám', hex: '#9e9e9e' }, { id: 'black', name: 'đen', hex: '#212121' },
    { id: 'brown', name: 'nâu', hex: '#6d4c41' },
  ];

  const POS = [{ id: 'in', t: 'bên trong' }, { id: 'out', t: 'bên ngoài' }];

  // lấy 2 món: id thẻ ảnh trong vocabCards
  const PAIRS = [
    ['v_bat', 'v_coc'], ['v_thia', 'v_caidua'], ['v_keo', 'v_butchi'], ['v_sach', 'v_quabong'],
    ['v_vit', 'v_chuoi'], ['v_cho', 'v_meo'], ['v_tao', 'v_cam'], ['v_gaubong', 'v_quabong'],
    ['v_coc', 'v_chuoi'], ['v_bat', 'v_vit'], ['v_keo', 'v_sach'], ['v_tao', 'v_thia'],
    ['v_meo', 'v_vit'], ['v_caidua', 'v_bat'], ['v_butchi', 'v_coc'], ['v_cam', 'v_cho'],
  ];
  const FETCH_POOL = ['v_bat', 'v_coc', 'v_thia', 'v_caidua', 'v_keo', 'v_butchi', 'v_sach', 'v_quabong',
    'v_gaubong', 'v_vit', 'v_meo', 'v_cho', 'v_chuoi', 'v_tao', 'v_cam'];

  const HABITAT = {
    house: { t: 'trong nhà', label: 'Trong nhà', icon: '🏠' },
    farm: { t: 'ở nông trại', label: 'Ở nông trại', icon: '🌾' },
    forest: { t: 'trong rừng', label: 'Trong rừng', icon: '🌳' },
    water: { t: 'dưới nước', label: 'Dưới nước', icon: '🌊' },
  };
  const FOODS = {
    'xương': { icon: '🍖', g: 'meat' }, 'cá': { icon: '🐟', g: 'meat' }, 'thịt': { icon: '🥩', g: 'meat' },
    'thóc': { icon: '🌾', g: 'plant' }, 'cỏ': { icon: '🌱', g: 'plant' }, 'cà rốt': { icon: '🥕', g: 'plant' },
    'chuối': { icon: '🍌', g: 'plant' }, 'lá cây': { icon: '🍃', g: 'plant' }, 'lá tre': { icon: '🍃', g: 'plant' },
    'cám': { icon: '🍚', g: 'plant' },
  };
  const SOUNDS = ['gâu gâu', 'meo meo', 'ò ó o', 'cạp cạp', 'ụt ịt', 'ùm bò', 'gầm gừ'];
  const ANIMALS = [
    { id: 'v_cho', home: 'house', food: 'xương', sound: 'gâu gâu' },
    { id: 'v_meo', home: 'house', food: 'cá', sound: 'meo meo' },
    { id: 'v_tho', home: 'house', food: 'cà rốt' },
    { id: 'v_ga', home: 'farm', food: 'thóc', sound: 'ò ó o' },
    { id: 'v_vit', home: 'farm', sound: 'cạp cạp' },
    { id: 'v_bo', home: 'farm', food: 'cỏ', sound: 'ùm bò' },
    { id: 'v_lon', home: 'farm', food: 'cám', sound: 'ụt ịt' },
    { id: 'v_ngua', home: 'farm', food: 'cỏ' },
    { id: 'v_cuu', home: 'farm', food: 'cỏ' },
    { id: 'v_ho', home: 'forest', food: 'thịt', sound: 'gầm gừ' },
    { id: 'v_sutu', home: 'forest', food: 'thịt', sound: 'gầm gừ' },
    { id: 'v_voi', home: 'forest', food: 'cỏ' },
    { id: 'v_khi', home: 'forest', food: 'chuối' },
    { id: 'v_huoucaoco', home: 'forest', food: 'lá cây' },
    { id: 'v_gautruc', home: 'forest', food: 'lá tre' },
    { id: 'v_ca', home: 'water' },
    { id: 'v_caheo', home: 'water' },
  ];

  const FAMILY_Q = [
    { id: 'name', q: 'Con tên là gì?' },
    { id: 'age', q: 'Năm nay con mấy tuổi?' },
    { id: 'school', q: 'Con học trường nào?' },
    { id: 'members', q: 'Nhà con có mấy người?' },
    { id: 'dad', q: 'Bố con tên là gì?' },
    { id: 'mom', q: 'Mẹ con tên là gì?' },
    { id: 'sibling', q: 'Em bé tên là gì?' },
    { id: 'born', q: 'Ai sinh ra con?', fixed: 'Mẹ sinh ra con.' },
  ];

  const WRONG = 'Mình thử lại nhé!';
  const DONE = 'Con xong rồi! Rất giỏi luôn!';
  const SEQ = 'Con chạm từng cái và đếm cùng cô nhé!';

  const cardOf = (id) => (window.AppData.vocabCards || []).find((c) => c.id === id);
  const wordOf = (id) => (cardOf(id) ? cardOf(id).word : id);
  const pairText = (p) => `${lc(wordOf(p[0]))} và ${lc(wordOf(p[1]))}`;

  /* ---------- Toàn bộ câu nói cố định (cho bộ tạo mp3) ---------- */
  function phrases() {
    const out = [WRONG, DONE, SEQ];
    for (let i = 1; i <= 20; i++) out.push(NUM[i]);
    OBJ.forEach((o) => {
      COUNT_TOTALS.forEach((n) => out.push(`Có tất cả ${NUM[n]} ${o.cl}!`));
      out.push(`Có mấy ${o.cl}?`);
      for (let n = 1; n <= 10; n++) out.push(`Đúng rồi! Có ${NUM[n]} ${o.cl}.`);
      POS.forEach((p) => { out.push(`Thả ${o.cl} ${p.t} rổ.`); out.push(`Đúng rồi! ${cap(o.cl)} ở ${p.t} rổ.`); });
    });
    COLORS.forEach((c) => {
      out.push(`Chạm vào bóng màu ${c.name}.`);
      out.push(`Đúng rồi! Đây là màu ${c.name}.`);
    });
    out.push('Đây là màu gì?');
    PAIRS.forEach((p) => { out.push(`Con lấy ${pairText(p)} cho cô.`); out.push(`Đúng rồi! ${pairText(p)}.`); });
    ANIMALS.forEach((a) => {
      const w = wordOf(a.id);
      out.push(`${w} sống ở đâu?`); out.push(`Đúng rồi! ${w} sống ${HABITAT[a.home].t}.`);
      if (a.food) { out.push(`${w} ăn gì?`); out.push(`Đúng rồi! ${w} ăn ${a.food}.`); }
      if (a.sound) { out.push(`${w} kêu thế nào?`); out.push(`Đúng rồi! ${w} kêu ${a.sound}.`); }
    });
    FAMILY_Q.forEach((f) => { out.push(f.q); if (f.fixed) out.push(f.fixed); });
    return out;
  }
  window.AppLessonData = { phrases };

  if (typeof document === 'undefined') return; // chạy trong node: chỉ cần dữ liệu

  /* ---------- Trạng thái & tiện ích ---------- */
  const Sp = window.AppSpeech;
  const S = window.AppStorage;
  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const rnd = (n) => Math.floor(Math.random() * n);
  const shuffle = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = rnd(i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; };

  const decks = {};
  function draw(key, items) { // bốc không lặp cho tới khi hết bộ
    const d = decks[key] || (decks[key] = { left: [], last: null });
    if (!d.left.length) {
      d.left = shuffle(items);
      if (d.left.length > 1 && d.left[d.left.length - 1] === d.last) d.left.unshift(d.left.pop());
    }
    d.last = d.left.pop();
    return d.last;
  }

  const TABS = [
    { id: 'count', label: '🔢 Đếm số' }, { id: 'color', label: '🎨 Màu sắc' },
    { id: 'inout', label: '🧺 Trong – Ngoài' }, { id: 'fetch', label: '🧩 Lấy 2 món' },
    { id: 'animal', label: '🐾 Con vật' }, { id: 'family', label: '👨‍👩‍👦 Về con' },
  ];
  const st = { tab: 'count', total: 10, counted: new Set(), obj: 0, q: null, picked: [], dim: new Set(), done: false, token: 0 };

  const root = () => document.getElementById('mainStage');
  const alive = () => !!document.querySelector('[data-ls-root]');
  const say = (t) => (Sp ? Sp.speak(t) : Promise.resolve());

  function star(label) {
    const total = S.addStar('lesson', label, 1);
    const el = document.getElementById('starCount');
    if (el) el.textContent = total;
    Sp.playGentleChime();
  }

  /* ---------- Tạo câu hỏi ---------- */
  function newQuestion() {
    const tok = ++st.token;
    st.picked = []; st.dim = new Set(); st.done = false;
    const t = st.tab;
    if (t === 'count') {
      const o = OBJ[draw('cobj', OBJ.map((_, i) => i))];
      const n = draw('cn', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
      const opts = new Set([n]);
      while (opts.size < 3) { const x = n + rnd(5) - 2; if (x >= 1 && x <= 10) opts.add(x); }
      st.q = { kind: 'count', o, n, speak: `Có mấy ${o.cl}?`, ok: `Đúng rồi! Có ${NUM[n]} ${o.cl}.`, need: 1,
        options: shuffle([...opts]).map((v) => ({ id: String(v), html: `<span class="ls-num">${v}</span><span class="ls-numw">${NUM[v]}</span>`, good: v === n })) };
    } else if (t === 'color') {
      const c = COLORS[draw('col', COLORS.map((_, i) => i))];
      const others = shuffle(COLORS.filter((x) => x.id !== c.id)).slice(0, 3);
      if (Math.random() < 0.5) {
        st.q = { kind: 'color', c, speak: `Chạm vào bóng màu ${c.name}.`, ok: `Đúng rồi! Đây là màu ${c.name}.`, need: 1,
          options: shuffle([c, ...others]).map((x) => ({ id: x.id, html: `<span class="ls-ball" style="background:${x.hex}"></span>`, good: x.id === c.id })) };
      } else {
        st.q = { kind: 'colorname', c, speak: 'Đây là màu gì?', ok: `Đúng rồi! Đây là màu ${c.name}.`, need: 1,
          options: shuffle([c, ...others]).map((x) => ({ id: x.id, html: `<span class="ls-name">${esc(x.name)}</span>`, good: x.id === c.id })) };
      }
    } else if (t === 'inout') {
      const o = OBJ[draw('iobj', OBJ.map((_, i) => i))];
      const p = POS[draw('ipos', [0, 1, 0, 1])];
      st.q = { kind: 'zone', o, p, speak: `Thả ${o.cl} ${p.t} rổ.`, ok: `Đúng rồi! ${cap(o.cl)} ở ${p.t} rổ.`, need: 1, placed: '' };
    } else if (t === 'fetch') {
      const pair = PAIRS[draw('pair', PAIRS.map((_, i) => i))];
      const extra = shuffle(FETCH_POOL.filter((x) => !pair.includes(x))).slice(0, 2);
      st.q = { kind: 'fetch', speak: `Con lấy ${pairText(pair)} cho cô.`, ok: `Đúng rồi! ${pairText(pair)}.`, need: 2,
        options: shuffle([...pair, ...extra]).map((id) => ({ id, card: cardOf(id), good: pair.includes(id) })) };
    } else if (t === 'animal') {
      const a = ANIMALS[draw('an', ANIMALS.map((_, i) => i))];
      const kinds = ['home'];
      if (a.food) kinds.push('food');
      if (a.sound) kinds.push('sound');
      const k = kinds[rnd(kinds.length)];
      const w = wordOf(a.id);
      const card = cardOf(a.id);
      let q;
      if (k === 'home') {
        q = { speak: `${w} sống ở đâu?`, ok: `Đúng rồi! ${w} sống ${HABITAT[a.home].t}.`,
          options: Object.keys(HABITAT).map((h) => ({ id: h, html: `<span class="ls-ico">${HABITAT[h].icon}</span><span class="ls-name">${HABITAT[h].label}</span>`, good: h === a.home })) };
      } else if (k === 'food') {
        const f = FOODS[a.food];
        const pool = Object.keys(FOODS).filter((x) => FOODS[x].g !== f.g);
        const dis = shuffle(pool).slice(0, 3);
        q = { speak: `${w} ăn gì?`, ok: `Đúng rồi! ${w} ăn ${a.food}.`,
          options: shuffle([a.food, ...dis]).map((x) => ({ id: x, html: `<span class="ls-ico">${FOODS[x].icon}</span><span class="ls-name">${esc(x)}</span>`, good: x === a.food })) };
      } else {
        const dis = shuffle(SOUNDS.filter((x) => x !== a.sound)).slice(0, 3);
        q = { speak: `${w} kêu thế nào?`, ok: `Đúng rồi! ${w} kêu ${a.sound}.`,
          options: shuffle([a.sound, ...dis]).map((x) => ({ id: x, html: `<span class="ls-ico">🔊</span><span class="ls-name">${esc(x)}</span>`, good: x === a.sound })) };
      }
      st.q = { kind: 'animal', card, need: 1, ...q };
    } else {
      st.q = null;
    }
    return tok;
  }

  /* ---------- Hiển thị ---------- */
  const famKey = 'khangFamily';
  const famGet = () => { try { return JSON.parse(localStorage.getItem(famKey)) || {}; } catch (e) { return {}; } };
  function famAnswer(f, fam) {
    if (f.fixed) return f.fixed;
    const v = (fam[f.id] || '').trim();
    if (f.id === 'name') return `Con tên là ${v || (S.getState().settings.childName || 'Khang')}.`;
    if (!v) return '';
    return ({ age: `Con ${v} tuổi.`, school: `Con học trường ${v}.`, members: `Nhà con có ${v} người.`,
      dad: `Bố con tên là ${v}.`, mom: `Mẹ con tên là ${v}.`, sibling: `Em bé tên là ${v}.` })[f.id];
  }

  function bodyCount() {
    const o = OBJ[st.obj];
    const objBar = OBJ.map((x, i) => `<button class="game-mode-pill ${st.obj === i ? 'active' : ''}" data-ls="obj" data-v="${i}">${x.icon}</button>`).join('');
    const totBar = COUNT_TOTALS.map((n) => `<button class="game-mode-pill ${st.total === n ? 'active' : ''}" data-ls="total" data-v="${n}">Đếm ${n}</button>`).join('');
    const items = Array.from({ length: st.total }, (_, i) =>
      `<button class="ls-item ${st.counted.has(i) ? 'on' : ''}" data-ls="item" data-v="${i}"><span>${o.icon}</span><b>${st.counted.has(i) ? i + 1 : ''}</b></button>`).join('');
    if (st.q && st.q.kind === 'count') {
      return `<div class="ls-sub">${objBar}<span class="ls-sep"></span>${totBar}</div>
        ${quizHtml()}
        <div class="ls-actions"><button class="btn-soft" data-ls="reset-count">🔢 Quay lại tập đếm</button></div>`;
    }
    return `<div class="ls-sub">${objBar}<span class="ls-sep"></span>${totBar}</div>
      <p class="quiz-prompt">👆 Con chạm từng ${esc(o.cl)} và đếm cùng cô nhé! <span class="deck-count-pill">${st.counted.size}/${st.total}</span></p>
      <div class="ls-items n${st.total}">${items}</div>
      <div class="ls-actions"><button class="btn-soft" data-ls="reset-count">🔄 Đếm lại</button>
      <button class="btn-primary" data-ls="count-quiz">❓ Có mấy ${esc(o.cl)}?</button></div>`;
  }

  function quizHtml() {
    const q = st.q;
    if (!q) return '';
    if (q.kind === 'zone') return zoneHtml();
    let opts;
    if (q.kind === 'fetch') {
      opts = q.options.map((op) => `<button class="quiz-card ls-card ${st.picked.includes(op.id) ? 'sel' : ''} ${st.dim.has(op.id) ? 'dimmed' : ''}" data-ls="pick" data-v="${op.id}">
        <div class="vocab-visual quiz-photo-frame"><img src="${esc(op.card.image)}" alt="${esc(op.card.word)}" /></div>
        <div class="quiz-word-label">${esc(op.card.word)}</div></button>`).join('');
    } else {
      opts = q.options.map((op) => `<button class="quiz-card ls-card ls-opt ${st.dim.has(op.id) ? 'dimmed' : ''} ${st.done && op.good ? 'correct' : ''}" data-ls="pick" data-v="${esc(op.id)}">${op.html}</button>`).join('');
    }
    let head = '';
    if (q.kind === 'animal' && q.card) head = `<div class="ls-photo"><img src="${esc(q.card.image)}" alt="${esc(q.card.word)}" /></div>`;
    if (q.kind === 'colorname') head = `<div class="ls-bigball" style="background:${q.c.hex}"></div>`;
    if (q.kind === 'count') head = `<div class="ls-showitems">${Array.from({ length: q.n }, () => `<span>${q.o.icon}</span>`).join('')}</div>`;
    return `<div class="ls-q"><p class="quiz-prompt">🎓 ${esc(q.speak)}</p>${head}
      <div class="quiz-options opts-${q.options.length === 3 ? 3 : 4} ls-opts">${opts}</div>
      <div class="ls-actions"><button class="btn-primary btn-success" data-ls="repeat">🔊 Nghe lại</button>
      <button class="btn-soft" data-ls="next">➡️ Câu khác</button></div></div>`;
  }

  function zoneHtml() {
    const q = st.q;
    const inside = q.placed === 'in' ? `<span class="ls-drop">${q.o.icon}</span>` : '';
    const outside = q.placed === 'out' ? `<span class="ls-drop">${q.o.icon}</span>` : '';
    return `<div class="ls-q"><p class="quiz-prompt">🎓 ${esc(q.speak)}</p>
      <div class="ls-outer" data-ls="zone" data-v="out"><span class="ls-zlabel">Bên ngoài</span>${outside}
        <div class="ls-basket" data-ls="zone" data-v="in"><span class="ls-zlabel">🧺 Bên trong rổ</span>${inside}</div></div>
      <div class="ls-actions"><button class="btn-primary btn-success" data-ls="repeat">🔊 Nghe lại</button>
      <button class="btn-soft" data-ls="next">➡️ Câu khác</button></div></div>`;
  }

  function bodyFamily() {
    const fam = famGet();
    const fld = (id, label, ph) => `<label class="ls-fld">${label}<input data-fam="${id}" value="${esc(fam[id] || '')}" placeholder="${ph}" /></label>`;
    const cards = FAMILY_Q.map((f, i) => {
      const a = famAnswer(f, fam);
      return `<div class="ls-fam"><div class="ls-famq">🙋 ${esc(f.q)}</div>
        <div class="ls-fama">${a ? esc(a) : '<i>Bố mẹ điền thông tin bên dưới để có câu mẫu</i>'}</div>
        <div class="ls-actions"><button class="btn-soft" data-ls="fam-ask" data-v="${i}">🔊 Cô hỏi</button>
        <button class="btn-soft" data-ls="fam-ans" data-v="${i}" ${a ? '' : 'disabled'}>🗣️ Câu mẫu</button>
        <button class="btn-primary btn-success" data-ls="fam-ok" data-v="${i}">✅ Con nói được</button></div></div>`;
    }).join('');
    return `<p class="quiz-prompt">Cô hỏi – con trả lời nguyên câu nhé! Con nói xong, bố mẹ bấm ✅.</p><div class="ls-famgrid">${cards}</div>
      <details class="ls-edit"><summary>✏️ Bố mẹ điền thông tin của bé (chỉ lưu trên máy này)</summary>
      <div class="ls-form">${fld('age', 'Tuổi', 'ví dụ: ba')}${fld('school', 'Trường', 'tên trường')}${fld('members', 'Số người trong nhà', 'ví dụ: năm')}
      ${fld('dad', 'Tên bố', '')}${fld('mom', 'Tên mẹ', '')}${fld('sibling', 'Tên em bé (nếu có)', '')}
      <button class="btn-primary" data-ls="fam-save">💾 Lưu</button></div></details>`;
  }

  function render() {
    if (st.tab !== 'count' && st.tab !== 'family' && !st.q) newQuestion();
    const tabs = TABS.map((t) => `<button class="game-mode-pill ${st.tab === t.id ? 'active' : ''}" data-ls="tab" data-v="${t.id}">${t.label}</button>`).join('');
    let body;
    if (st.tab === 'count') body = bodyCount();
    else if (st.tab === 'family') body = bodyFamily();
    else body = quizHtml();
    setTimeout(() => { if (alive() && st.q && st.tab !== 'count' && st.tab !== 'family' && !st.spoken) { st.spoken = true; say(st.q.speak); } }, 350);
    return `<section class="panel quiz-box" data-ls-root>
      <h2 class="ls-title">🎓 Bài của cô <small>— luyện đúng các bài ở lớp</small></h2>
      <div class="game-mode-bar">${tabs}</div>${body}</section>`;
  }

  function redraw() { const r = root(); if (r && alive()) r.innerHTML = render(); }
  function go(tab) {
    st.tab = tab; st.q = null; st.spoken = false; st.counted = new Set(); st.token++;
    if (Sp) Sp.stopSpeaking();
    redraw();
  }
  function next() { newQuestion(); st.spoken = true; redraw(); say(st.q.speak); }

  async function correct(label) {
    st.done = true;
    const tok = st.token;
    star(label);
    redraw();
    await say(st.q.ok);
    await new Promise((r) => setTimeout(r, 600));
    if (tok === st.token && alive()) next();
  }
  function wrong(id) {
    st.dim.add(id);
    st.picked = [];
    redraw();
    say(WRONG).then(() => { if (alive() && st.q) say(st.q.speak); });
  }

  /* ---------- Sự kiện (ủy quyền, gắn một lần) ---------- */
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-ls]');
    if (!el || !alive()) return;
    e.stopPropagation(); // vùng trong rổ nằm trong vùng ngoài rổ
    const a = el.dataset.ls, v = el.dataset.v;
    if (a === 'tab') return go(v);
    if (a === 'obj') { st.obj = +v; st.counted = new Set(); st.q = null; return redraw(); }
    if (a === 'total') { st.total = +v; st.counted = new Set(); st.q = null; return redraw(); }
    if (a === 'reset-count') { st.counted = new Set(); st.q = null; return redraw(); }
    if (a === 'item') {
      const i = +v;
      if (st.counted.has(i)) return;
      st.counted.add(i);
      redraw();
      if (st.counted.size === st.total) {
        const o = OBJ[st.obj];
        star(`Đếm ${st.total}`);
        say(`Có tất cả ${NUM[st.total]} ${o.cl}!`);
      } else say(NUM[st.counted.size]);
      return;
    }
    if (a === 'count-quiz') {
      newQuestion();
      const o = OBJ[st.obj]; // hỏi đúng loại đồ vật bé vừa đếm
      Object.assign(st.q, { o, speak: `Có mấy ${o.cl}?`, ok: `Đúng rồi! Có ${NUM[st.q.n]} ${o.cl}.` });
      redraw();
      return say(st.q.speak);
    }
    if (a === 'repeat') return st.q && say(st.q.speak);
    if (a === 'next') return next();
    if (a === 'zone') {
      const q = st.q;
      if (!q || st.done) return;
      if (v === q.p.id) { q.placed = v; return correct(`Trong/ngoài: ${q.o.cl}`); }
      return wrong('z');
    }
    if (a === 'pick') {
      const q = st.q;
      if (!q || st.done) return;
      const op = q.options.find((o) => String(o.id) === v);
      if (q.need === 1) return op.good ? correct(`Bài của cô: ${q.kind}`) : wrong(String(op.id));
      if (st.picked.includes(op.id)) st.picked = st.picked.filter((x) => x !== op.id);
      else st.picked.push(op.id);
      redraw();
      if (st.picked.length === 2) {
        const okAll = st.picked.every((id) => q.options.find((o) => o.id === id).good);
        if (okAll) return correct('Lấy 2 món');
        st.picked = []; st.dim = new Set(); redraw();
        say(WRONG).then(() => alive() && say(q.speak));
      }
      return;
    }
    if (a === 'fam-ask') return say(FAMILY_Q[+v].q);
    if (a === 'fam-ans') return say(famAnswer(FAMILY_Q[+v], famGet()));
    if (a === 'fam-ok') { star(`Trả lời: ${FAMILY_Q[+v].q}`); return say(DONE); }
    if (a === 'fam-save') {
      const fam = {};
      document.querySelectorAll('[data-fam]').forEach((i) => { fam[i.dataset.fam] = i.value.trim(); });
      localStorage.setItem(famKey, JSON.stringify(fam));
      return redraw();
    }
  }, true);

  window.AppLessons = { render, phrases };
})();
