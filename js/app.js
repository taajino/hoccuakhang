/* ============================================================
   Góc Học Vui Của Khang v2 — Main Interactive Application
   - Hình ảnh minh họa đa sắc (Storybook Images + Colorful Vector SVG)
   - Thẻ Nghề Nghiệp Đủ 5W (Who / What / Where / When / Why + Đố vui 5W)
   - Âm thanh Edge TTS tiếng Việt tự nhiên (Offline MP3 + Live Server)
   ============================================================ */

(function () {
  const S = window.AppStorage;
  const Sp = window.AppSpeech;
  const D = window.AppData;
  const Art = window.AppArt;

  const W_META = [
    { key: 'who',   code: 'WHO',   label: 'AI?',      cls: 'w-who' },
    { key: 'what',  code: 'WHAT',  label: 'LÀM GÌ?',  cls: 'w-what' },
    { key: 'where', code: 'WHERE', label: 'Ở ĐÂU?',   cls: 'w-where' },
    { key: 'when',  code: 'WHEN',  label: 'KHI NÀO?', cls: 'w-when' },
    { key: 'why',   code: 'WHY',   label: 'TẠI SAO?', cls: 'w-why' },
  ];

  const ui = {
    view: 'home', // home | sentence | vocab | jobs5w | selfcare | calm
    sentenceTab: 'builder',
    sentenceObjGroup: 'all',
    selSubject: D.sentenceSubjects[0],
    selVerb: D.sentenceVerbs[1],
    selObject: D.sentenceObjects[0],

    vocabTab: 'explore', // explore | quiz | story | diary
    vocabCategory: 'all',
    spotlightCard: D.vocabCards[0],
    quizMode: 'find', // find | sort | riddle | match | odd | peek
    riddleGroup: 'daily', // daily | all | animal | other
    quizChoiceCount: 4,
    quizCategory: 'all',
    quizTarget: null,
    quizAnchor: null,
    quizOptions: [],
    quizPromptHtml: '',
    quizPromptSpeak: '',
    quizCorrectSpeak: '',
    quizWrongToast: '',
    quizStarLabel: '',
    quizLastKey: '',
    quizCorrectId: '',
    quizAnswerBanner: '',
    quizDeckProgress: '',
    quizRoundToken: 0,
    decks: {},
    deckLastKey: {},
    childLocked: false,
    quizDimmed: new Set(),
    quizLocked: false,
    quizAutoNextTimer: null,
    peekOpened: new Set(),
    peekRevealed: false,
    peekRewarded: false,
    sortPresetId: D.sortPresets[0].id,
    sortGroupsActive: [],
    sortQueue: [],
    sortIdx: 0,
    sortPlaced: {},
    sortLocked: false,
    sortLastCorrectGroupId: '',

    // Thẻ Nghề 5W
    jobsTab: 'learn', // learn | quiz5w
    jobPhotoMode: 'real', // 'real' (ảnh chụp thực tế - mặc định) | 'art' (tranh vẽ)
    jobGroupFilter: 'all', // all | 1 | 2
    selectedJobId: D.jobs5W[0].id,
    jobSpeakMode: 'qa', // 'qa' (câu hỏi + đáp án) | 'q_only' (chỉ hỏi để bé tự trả lời)
    activeWKey: '',
    quiz5wFilter: 'all', // all | who | what | where | when | why
    quiz5wCurrent: null, // { job, wKey, options: [{ id, isCorrect, label, image, icon }] }
    quiz5wDimmed: new Set(),
    quiz5wLocked: false,
    quiz5wAutoTimer: null,

    storyId: D.stories[0].id,
    storyMode: 'tell',
    storyActiveIdx: -1,
    storyShuffled: [],
    storyPickedOrder: [],

    diaryDraft: {
      title: '',
      steps: [
        { icon: '🌅', image: 'assets/stories_real/st_morning_step1.jpg', art: 'bed', imageData: '', text: '' },
        { icon: '☀️', image: 'assets/diary_real/d_park.jpg', art: 'park', imageData: '', text: '' },
        { icon: '🌙', image: 'assets/vocab_real/v_om.jpg', art: 'hug', imageData: '', text: '' },
      ],
    },

    selfcareTab: 'meal',
    mealTotalBites: 5,
    mealDoneBites: [],
    mealRewardId: D.mealRewards[0].id,
    mealMinutes: 15,
    mealSecondsLeft: 15 * 60,
    mealRunning: false,
    mealInterval: null,

    routineId: D.routines[0].id,
    routineDoneSteps: new Set(),

    calmTab: 'doodle',
    selectedEmotionId: D.emotions[0].id,
    breathRunning: false,
    breathPhaseText: 'Sẵn sàng',
    breathPhaseClass: '',
    breathCyclesTotal: 3,
    breathCyclesDone: 0,
    breathTimeouts: [],

    teacchSecondsLeft: (S.getState().teacch.minutes || 10) * 60,
    teacchRunning: false,
    teacchInterval: null,

    // Bài tập vận động 30 phút
    movePlanId: D.movementPlans[0].id,
    moveStationIdx: 0,
    moveDoneMap: {}, // { 'mv_1_0': true, ... }
    moveSecondsLeft: D.movementPlans[0].stations[0].minutes * 60,
    moveRunning: false,
    moveInterval: null,

    parentTab: 'settings',
    tempPhotoData: '',
    tempAudioData: '',
    isRecording: false,
    mediaRecorder: null,
  };

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function childName() {
    return S.getState().settings.childName || 'Khang';
  }

  function personalize(text) {
    return String(text || '').replace(/Khang/g, childName());
  }

  function allVocabCards() {
    const custom = S.getState().customCards.map((c) => ({
      id: c.id,
      category: c.category || 'custom',
      icon: '📷',
      color: '#E0F2F1',
      imageData: c.imageData || '',
      audioData: c.audioData || '',
      word: c.word,
      sentence: c.sentence || `Đây là ${c.word}.`,
      isCustom: true,
    }));
    return [...custom, ...D.vocabCards];
  }

  function allSentenceObjects() {
    const custom = S.getState().customCards.map((c) => ({
      id: c.id,
      group: 'custom',
      icon: '📷',
      color: '#E0F2F1',
      imageData: c.imageData || '',
      audioData: c.audioData || '',
      text: `${c.word.toLowerCase()} ạ`,
    }));
    return [...D.sentenceObjects, ...custom];
  }

  const DIARY_DEFAULT_PHOTOS = [
    'assets/stories_real/st_morning_step1.jpg',
    'assets/diary_real/d_park.jpg',
    'assets/vocab_real/v_om.jpg',
  ];

  function resolveDiaryPhoto(step, idx) {
    if (step && step.image) return step.image;
    const matchEv = step && step.text && D.diaryQuickEvents.find((ev) => ev.text === step.text);
    if (matchEv && matchEv.image) return matchEv.image;
    return DIARY_DEFAULT_PHOTOS[idx] || DIARY_DEFAULT_PHOTOS[0];
  }

  function allStories() {
    const diaries = S.getState().diaries.map((d) => ({
      id: d.id,
      title: `Nhật ký: ${d.title}`,
      icon: '📔',
      isDiary: true,
      date: d.date,
      steps: [
        { cue: 'Đầu tiên', image: resolveDiaryPhoto(d.steps[0], 0), art: d.steps[0]?.art || 'bed', icon: d.steps[0]?.icon || '🌅', imageData: d.steps[0]?.imageData || '', text: d.steps[0]?.text || 'Đầu tiên con...' },
        { cue: 'Tiếp theo', image: resolveDiaryPhoto(d.steps[1], 1), art: d.steps[1]?.art || 'park', icon: d.steps[1]?.icon || '☀️', imageData: d.steps[1]?.imageData || '', text: d.steps[1]?.text || 'Tiếp theo con...' },
        { cue: 'Cuối cùng', image: resolveDiaryPhoto(d.steps[2], 2), art: d.steps[2]?.art || 'hug', icon: d.steps[2]?.icon || '🌙', imageData: d.steps[2]?.imageData || '', text: d.steps[2]?.text || 'Cuối cùng con...' },
      ],
    }));
    return [...diaries, ...D.stories];
  }

  function showToast(msg) {
    const el = document.getElementById('toastBanner');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('show'), 2600);
  }

  function showCelebration(emoji, title, desc, speakMsg) {
    Sp.playGentleChime();
    const modal = document.getElementById('celebrationModal');
    document.getElementById('celebrationEmoji').textContent = emoji || '🌟';
    document.getElementById('celebrationTitle').textContent = personalize(title);
    document.getElementById('celebrationDesc').textContent = personalize(desc);
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    if (speakMsg) Sp.speak(personalize(speakMsg));
  }

  function closeCelebration() {
    const modal = document.getElementById('celebrationModal');
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  }

  function rewardStar(category, label, amount = 1, celebrate = false) {
    const total = S.addStar(category, label, amount);
    document.getElementById('starCount').textContent = total;
    if (celebrate) {
      showCelebration(
        '🌟',
        `${childName()} giỏi quá!`,
        `Con vừa nhận thêm ${amount} ngôi sao cho "${label}".`,
        `${childName()} giỏi quá! Con vừa nhận được ngôi sao thưởng!`
      );
    } else {
      Sp.playGentleChime();
      showToast(`⭐ +${amount} sao cho ${childName()}! (${label})`);
    }
  }

  function syncChrome() {
    const st = S.getState();
    document.getElementById('starCount').textContent = st.stars || 0;
    document.querySelectorAll('[data-child-name]').forEach((el) => {
      el.textContent = childName();
    });
    document.title = `Góc Học Vui Của ${childName()}`;
    document.body.classList.toggle('calm-motion', !!st.settings.calmMotion);
    document.body.classList.toggle('child-locked', !!ui.childLocked);

    document.querySelectorAll('#topNav .nav-pill').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === ui.view);
    });
  }

  function setView(viewName, subTab) {
    if (ui.childLocked) {
      showToast('🔒 Đang khóa trò chơi! Bố mẹ nhấn GIỮ nút Mở khóa 1,5 giây để đổi góc học nhé.');
      return;
    }
    Sp.stopSpeaking();
    stopBreathCycle(false);
    ui.quizRoundToken++;
    clearTimeout(ui.quizAutoNextTimer);
    clearTimeout(ui.quiz5wAutoTimer);
    ui.view = viewName;
    if (subTab) {
      if (viewName === 'sentence') ui.sentenceTab = subTab;
      if (viewName === 'vocab') ui.vocabTab = subTab;
      if (viewName === 'jobs5w') ui.jobsTab = subTab;
      if (viewName === 'selfcare') ui.selfcareTab = subTab;
      if (viewName === 'calm') ui.calmTab = subTab;
    }
    syncChrome();
    renderMain();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderMain() {
    const stage = document.getElementById('mainStage');
    if (ui.view === 'home') stage.innerHTML = renderHome();
    else if (ui.view === 'sentence') stage.innerHTML = renderSentenceView();
    else if (ui.view === 'vocab') stage.innerHTML = renderVocabView();
    else if (ui.view === 'jobs5w') stage.innerHTML = renderJobs5WView();
    else if (ui.view === 'selfcare') stage.innerHTML = renderSelfcareView();
    else if (ui.view === 'calm') stage.innerHTML = renderCalmView();
    else if (ui.view === 'movement') stage.innerHTML = renderMovementView();
    else if (ui.view === 'lesson') stage.innerHTML = window.AppLessons.render();
    bindStageEvents();
  }

  /* ============================================================
     1. HOME VIEW — 5 Góc Sắc Màu Với Tranh Minh Họa Storybook
     ============================================================ */
  function renderHome() {
    const t = S.getState().teacch;
    const nowTask = D.teacchTasks.find((x) => x.id === t.nowId) || D.teacchTasks[0];
    const nextTask = D.teacchTasks.find((x) => x.id === t.nextId) || D.teacchTasks[10];

    return `
      <section class="home-hero">
        <div>
          <h1>Chào ${esc(childName())}! Hôm nay mình học gì nào? 🌈</h1>
          <p>Ảnh chụp thực tế rõ nét · Giọng đọc Ngọc Huyền (VieNeu-TTS) tự nhiên · Học từng bước nhỏ thật vui.</p>
        </div>
        <button class="btn-primary btn-lg" style="--accent: #2185d0" data-action="greet-child">
          🔊 Chào ${esc(childName())} nào
        </button>
      </section>

      <section class="home-grid">
        <button class="corner-card t-sentence" data-go-view="sentence">
          <div class="corner-top">
            <div class="corner-artwork"><img src="assets/corners/noi_cau.jpg" alt="Tập nói câu đầy đủ" /></div>
            <div>
              <span class="corner-tag" style="color:#1565c0">Mục 2 · Giao tiếp</span>
              <h2>Tập Nói Câu Đầy Đủ</h2>
            </div>
          </div>
          <p>Ghép câu 3–5 từ trực quan để con nói trọn câu thay vì nói tắt.</p>
          <div class="corner-chips">
            <span class="chip">Ghép câu 3 bước</span>
            <span class="chip">Nói tắt → Đủ câu</span>
          </div>
        </button>

        <button class="corner-card t-vocab" data-go-view="vocab">
          <div class="corner-top">
            <div class="corner-artwork"><img src="assets/corners/tu_vung.jpg" alt="Học từ và kể chuyện" /></div>
            <div>
              <span class="corner-tag" style="color:#176b48">Mục 2 mở rộng</span>
              <h2>Từ Vựng &amp; Kể Chuyện</h2>
            </div>
          </div>
          <p>201 ảnh thực tế, 6 trò chơi mở rộng vốn từ &amp; đố công dụng, 6 truyện 3 bước và nhật ký.</p>
          <div class="corner-chips">
            <span class="chip">201 ảnh thực tế</span>
            <span class="chip">~200 câu đố công dụng</span>
            <span class="chip">Xếp theo nhóm</span>
          </div>
        </button>

        <button class="corner-card t-jobs" data-go-view="jobs5w">
          <div class="corner-top">
            <div class="corner-artwork"><img src="assets/corners/nghe_5w.jpg" alt="Thẻ nghề nghiệp 5W" /></div>
            <div>
              <span class="corner-tag" style="color:#ad1457">Mới · Tư duy 5W</span>
              <h2>Thẻ Nghề Nghiệp 5W</h2>
            </div>
          </div>
          <p>20 nghề phổ thông đủ 5 câu hỏi: Ai · Làm gì · Ở đâu · Khi nào · Tại sao.</p>
          <div class="corner-chips">
            <span class="chip">100 ảnh thực tế</span>
            <span class="chip">20 nghề · 5W</span>
            <span class="chip">Đố vui 5W</span>
          </div>
        </button>

        <button class="corner-card t-selfcare" data-go-view="selfcare">
          <div class="corner-top">
            <div class="corner-artwork"><img src="assets/corners/tu_lap.jpg" alt="Giờ ăn tập trung và tự lập" /></div>
            <div>
              <span class="corner-tag" style="color:#bf4c0b">Mục 4 · Tự phục vụ</span>
              <h2>Giờ Ăn &amp; Tự Lập</h2>
            </div>
          </div>
          <p>Chia nhỏ bữa ăn thành chặng thưởng sao, đồng hồ êm dịu và quy trình tự lập.</p>
          <div class="corner-chips">
            <span class="chip">Đồng hồ giờ ăn</span>
            <span class="chip">Rửa tay · Mặc đồ</span>
          </div>
        </button>

        <button class="corner-card t-calm" data-go-view="calm">
          <div class="corner-top">
            <div class="corner-artwork"><img src="assets/corners/ha_nhiet.jpg" alt="Khi con dỗi và đôi tay khỏe" /></div>
            <div>
              <span class="corner-tag" style="color:#4b36a8">Mục 5 · Hành vi</span>
              <h2>Hạ Nhiệt &amp; Đôi Tay</h2>
            </div>
          </div>
          <p>Câu thay "con đi ngủ" khi dỗi, thổi bong bóng và 8 trò tăng lực bàn tay.</p>
          <div class="corner-chips">
            <span class="chip">Thay câu dỗi</span>
            <span class="chip">Đôi tay khỏe</span>
            <span class="chip">TEACCH</span>
          </div>
        </button>

        <button class="corner-card t-move" data-go-view="movement">
          <div class="corner-top">
            <div class="corner-artwork"><img src="assets/corners/van_dong.jpg" alt="Bài tập vận động 30 phút" /></div>
            <div>
              <span class="corner-tag" style="color:#00695c">Mới · 30 phút/buổi</span>
              <h2>Bài Tập Vận Động 30p</h2>
            </div>
          </div>
          <p>5 giáo án vận động điều hòa cảm giác 30 phút (6 chặng/buổi) có đồng hồ đếm giờ.</p>
          <div class="corner-chips">
            <span class="chip">5 buổi × 30 phút</span>
            <span class="chip">Khỏe tay &amp; tập trung</span>
          </div>
        </button>
      </section>

      <section class="home-quick-bar">
        <div class="quick-flow">
          <span>📋 Lịch hiện tại của ${esc(childName())}:</span>
          <span class="flow-pill now"><strong>Bây giờ:</strong> ${nowTask.icon} ${esc(nowTask.label)}</span>
          <span>➜</span>
          <span class="flow-pill next"><strong>Tiếp theo:</strong> ${nextTask.icon} ${esc(nextTask.label)}</span>
        </div>
        <button class="btn-soft" data-go-view="calm" data-go-tab="teacch">Mở Bảng Bây giờ – Tiếp theo</button>
      </section>
    `;
  }

  /* ============================================================
     2. JOBS 5W VIEW — THẺ NGHỀ NGHIỆP ĐỦ 5W (WHO-WHAT-WHERE-WHEN-WHY)
     ============================================================ */
  function getJobImage(job) {
    return ui.jobPhotoMode === 'art' && job.artImage ? job.artImage : job.image;
  }

  function renderJobs5WView() {
    return `
      <div class="section-header">
        <div>
          <h1 class="section-title" style="color:var(--c-jobs)">👩‍⚕️ Thẻ Nghề Nghiệp Đủ 5W (Ảnh Thực Tế)</h1>
          <p class="section-sub">Luyện hỏi – đáp câu dài bằng <strong>ảnh chụp thực tế</strong> qua 5 câu hỏi vàng: <strong>Ai · Làm gì · Ở đâu · Khi nào · Tại sao</strong>.</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="cat-pill ${ui.jobPhotoMode === 'real' ? 'active' : ''}" style="${ui.jobPhotoMode === 'real' ? 'background:var(--c-jobs);border-color:var(--c-jobs);color:#fff;' : ''}" data-job-photo-mode="real">
            📷 Ảnh thực tế
          </button>
          <button class="cat-pill ${ui.jobPhotoMode === 'art' ? 'active' : ''}" style="${ui.jobPhotoMode === 'art' ? 'background:var(--c-jobs);border-color:var(--c-jobs);color:#fff;' : ''}" data-job-photo-mode="art">
            🎨 Tranh minh họa
          </button>
        </div>
      </div>

      <div class="sub-tabs" style="--accent: var(--c-jobs)">
        <button class="sub-tab ${ui.jobsTab === 'learn' ? 'active' : ''}" data-jobs-tab="learn">📷 Khám phá 20 nghề (Đủ 5W)</button>
        <button class="sub-tab ${ui.jobsTab === 'quiz5w' ? 'active' : ''}" data-jobs-tab="quiz5w">🎯 Đố vui 5W (Nhìn ảnh thật)</button>
      </div>

      ${ui.jobsTab === 'learn' ? renderJobsLearn() : renderJobs5WQuiz()}
    `;
  }

  function renderJobsLearn() {
    const visibleJobs =
      ui.jobGroupFilter === '1'
        ? D.jobs5W.filter((j) => (j.group || 1) === 1)
        : ui.jobGroupFilter === '2'
        ? D.jobs5W.filter((j) => j.group === 2)
        : D.jobs5W;
    const job = visibleJobs.find((j) => j.id === ui.selectedJobId) || visibleJobs[0] || D.jobs5W[0];
    ui.selectedJobId = job.id;

    return `
      <div class="cat-pills" style="margin-bottom:12px;">
        <button class="cat-pill ${ui.jobGroupFilter === 'all' ? 'active' : ''}" style="${ui.jobGroupFilter === 'all' ? 'background:var(--c-jobs);border-color:var(--c-jobs);color:#fff;' : ''}" data-job-group="all">🌈 Tất cả 20 nghề</button>
        <button class="cat-pill ${ui.jobGroupFilter === '1' ? 'active' : ''}" style="${ui.jobGroupFilter === '1' ? 'background:var(--c-jobs);border-color:var(--c-jobs);color:#fff;' : ''}" data-job-group="1">⭐ Bộ 1: 10 nghề quen thuộc</button>
        <button class="cat-pill ${ui.jobGroupFilter === '2' ? 'active' : ''}" style="${ui.jobGroupFilter === '2' ? 'background:var(--c-jobs);border-color:var(--c-jobs);color:#fff;' : ''}" data-job-group="2">✨ Bộ 2: 10 nghề đời sống mới</button>
      </div>

      <div class="job-strip">
        ${visibleJobs
          .map(
            (j) => `
          <button class="job-strip-btn ${j.id === job.id ? 'active' : ''}" data-pick-job="${j.id}">
            <div class="job-thumb"><img src="${getJobImage(j)}" alt="${esc(j.name)}" /></div>
            <span>${esc(j.name)}</span>
          </button>`
          )
          .join('')}
      </div>

      <div class="panel">
        <div class="job-stage">
          <div class="job-hero-card" style="background:${job.color};border-color:${job.accent}55;">
            <div class="job-hero-img">
              <img src="${getJobImage(job)}" alt="${esc(job.name)}" />
            </div>
            <h2 class="job-hero-title" style="color:${job.accent}">${esc(job.name)}</h2>

            <div style="display:flex;gap:6px;margin-bottom:12px;flex-wrap:wrap;justify-content:center;">
              <button class="mini-pick" style="${ui.jobSpeakMode === 'qa' ? `background:${job.accent};color:#fff;border-color:${job.accent};` : ''}" data-job-speak-mode="qa">
                🔊 Đọc Hỏi + Đáp
              </button>
              <button class="mini-pick" style="${ui.jobSpeakMode === 'q_only' ? `background:${job.accent};color:#fff;border-color:${job.accent};` : ''}" data-job-speak-mode="q_only">
                ❓ Chỉ đọc Câu hỏi
              </button>
            </div>

            <div style="display:flex;flex-direction:column;gap:10px;width:100%;">
              <button class="btn-primary btn-jobs" style="width:100%;--accent:${job.accent}" data-action="speak-all-5w">
                🔊 Đọc trọn bộ 5W
              </button>
              <button class="btn-primary btn-success" style="width:100%" data-action="reward-job-5w">
                ⭐ ${esc(childName())} trả lời được rồi! (+1 ⭐)
              </button>
            </div>
          </div>

          <div>
            <div class="note-box" style="margin-bottom:14px;">
              💡 <strong>Cách dạy 5W bằng ảnh thực tế:</strong> Mỗi ô <strong>Ai · Làm gì · Ở đâu · Khi nào · Tại sao</strong> đều có ảnh chụp thật gần gũi đời sống. Chạm từng ô để nghe giọng Cô Ngọc Huyền đọc chậm rõ nhé!
            </div>

            <div class="fivew-grid" id="fivewGrid">
              ${W_META.map((m) => {
                const info = job[m.key];
                const wPhoto = m.key === 'who' ? getJobImage(job) : info.photo;
                return `
                  <button class="fivew-card ${m.cls} ${ui.activeWKey === m.key ? 'speaking' : ''}" data-speak-w="${m.key}">
                    ${
                      wPhoto
                        ? `<div class="fivew-photo"><img src="${wPhoto}" alt="${esc(m.label)}" /></div>`
                        : ''
                    }
                    <div class="fivew-text">
                      <span class="w-pill">${info.icon} ${m.code} · ${m.label}</span>
                      <span class="w-question">❓ ${esc(info.q)}</span>
                      <span class="w-answer">💬 ${esc(info.a)}</span>
                    </div>
                  </button>`;
              }).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function build5WQuizQuestion(speakNow = true) {
    ui.quizRoundToken++;
    clearTimeout(ui.quiz5wAutoTimer);
    const wKeys = ui.quiz5wFilter === 'all' ? ['who', 'what', 'where', 'when', 'why'] : [ui.quiz5wFilter];
    const wKey = wKeys[Math.floor(Math.random() * wKeys.length)];
    const targetJob = drawFromDeck(`jobs5w_${ui.quiz5wFilter}`, D.jobs5W, (j) => j.id).item || D.jobs5W[0];
    const otherJobs = fisherYates(D.jobs5W.filter((j) => j.id !== targetJob.id)).slice(0, 2);
    const chosen = [targetJob, ...otherJobs];

    let promptText = '';
    let options = [];

    if (wKey === 'who') {
      const whoQMap = {
        job_bac_si: 'Ai là người mặc áo trắng khám bệnh ở bệnh viện?',
        job_co_giao: 'Ai là người dạy con hát và đọc truyện ở trường mầm non?',
        job_cuu_hoa: 'Ai là người phun nước dập tắt lửa và cứu người?',
        job_canh_sat: 'Ai là người thổi còi chỉ đường ngoài ngã tư phố?',
        job_dau_bep: 'Ai là người đội mũ trắng cao nấu nhiều món ăn ngon?',
        job_nong_dan: 'Ai là người đội nón lá trồng lúa và trồng rau sạch?',
        job_lai_xe: 'Ai là người cầm vô lăng lái chiếc xe buýt chở khách?',
        job_tho_xay: 'Ai là người xếp gạch xây nên những ngôi nhà đẹp?',
        job_cat_toc: 'Ai là người dùng kéo và lược cắt tóc gọn gàng cho con?',
        job_giao_hang: 'Ai là người chạy xe chở hộp đồ giao đến tận cửa nhà?',
        job_ban_hang: 'Ai là người tính tiền và bán đồ trong siêu thị?',
        job_lao_cong: 'Ai là người quét rác giữ đường phố và công viên sạch sẽ?',
        job_bao_ve: 'Ai là người trông xe và giữ an toàn ở cổng trường học?',
        job_nha_si: 'Ai là người khám và chữa sâu răng giúp hàm răng trắng khỏe?',
        job_y_ta: 'Ai là người đo nhiệt độ, dán băng và chăm sóc người bệnh?',
        job_sua_xe: 'Ai là người cầm cờ lê bơm lốp và sửa xe máy, ô tô?',
        job_tho_may: 'Ai là người ngồi máy khâu cắt vải may quần áo đẹp?',
        job_phi_cong: 'Ai là người lái chiếc máy bay bay cao trên bầu trời?',
        job_thu_y: 'Ai là người khám bệnh và chăm sóc cho các bạn chó mèo?',
        job_lam_banh: 'Ai là người nhào bột nướng bánh mì và làm bánh sinh nhật?',
      };
      promptText = whoQMap[targetJob.id] || targetJob.who.q;
      options = chosen
        .map((j) => ({
          id: j.id,
          isCorrect: j.id === targetJob.id,
          label: j.name,
          image: getJobImage(j),
          icon: j.who.icon,
          answerSpeak: `Đúng rồi! ${j.who.a}`,
        }))
        .sort(() => Math.random() - 0.5);
    } else {
      promptText = targetJob[wKey].q;
      options = chosen
        .map((j) => ({
          id: j.id,
          isCorrect: j.id === targetJob.id,
          label: j[wKey].a,
          image: j[wKey].photo || '',
          icon: j[wKey].icon,
          color: j.color,
          answerSpeak: `Đúng rồi! ${j[wKey].a}`,
        }))
        .sort(() => Math.random() - 0.5);
    }

    ui.quiz5wCurrent = { job: targetJob, wKey, promptText, options };
    ui.quiz5wDimmed = new Set();
    ui.quiz5wLocked = false;
    if (speakNow) {
      Sp.speak(promptText);
    }
  }

  function renderJobs5WQuiz() {
    if (!ui.quiz5wCurrent) build5WQuizQuestion(false);
    const q = ui.quiz5wCurrent;
    const meta = W_META.find((m) => m.key === q.wKey) || W_META[0];

    return `
      <div class="panel quiz-box">
        <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin-bottom:16px;">
          <button class="cat-pill ${ui.quiz5wFilter === 'all' ? 'active' : ''}" style="${ui.quiz5wFilter === 'all' ? 'background:var(--c-jobs);border-color:var(--c-jobs);' : ''}" data-q5w-filter="all">🌈 Cả 5W</button>
          ${W_META.map(
            (m) => `
            <button class="cat-pill ${ui.quiz5wFilter === m.key ? 'active' : ''}" style="${ui.quiz5wFilter === m.key ? 'background:var(--c-jobs);border-color:var(--c-jobs);' : ''}" data-q5w-filter="${m.key}">${m.code} (${m.label})</button>`
          ).join('')}
        </div>

        ${
          q.wKey !== 'who'
            ? `<div style="display:flex;flex-direction:column;align-items:center;margin-bottom:12px;">
                <div class="job-hero-img" style="width:160px;height:160px;margin-bottom:8px;">
                  <img src="${getJobImage(q.job)}" alt="${esc(q.job.name)}" />
                </div>
                <span class="w-pill" style="background:var(--c-jobs)">${meta.code} · ${meta.label} — ${esc(q.job.name)}</span>
              </div>`
            : `<div style="margin-bottom:10px;"><span class="w-pill" style="background:var(--w-who)">❓ WHO · ĐOÁN XEM LÀ AI?</span></div>`
        }

        <p class="quiz-prompt" style="color:#ad1457">👂 ${esc(q.promptText)}</p>

        <div class="quiz5w-options">
          ${q.options
            .map(
              (opt) => `
            <button class="quiz5w-card ${ui.quiz5wDimmed.has(opt.id) ? 'dimmed' : ''}" style="${opt.color ? `background:${opt.color}` : ''}" data-q5w-pick="${opt.id}">
              ${
                opt.image
                  ? `<div style="width:138px;height:138px;border-radius:18px;overflow:hidden;border:3px solid #fff;box-shadow:var(--shadow-card);"><img src="${opt.image}" alt="${esc(opt.label)}" style="width:100%;height:100%;object-fit:cover;display:block" /></div>`
                  : `<div style="font-size:46px;line-height:1">${opt.icon}</div>`
              }
              <div style="font-size:${q.wKey === 'who' ? '19px' : '15.5px'};font-weight:900;line-height:1.35">${esc(opt.label)}</div>
            </button>`
            )
            .join('')}
        </div>

        <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;">
          <button class="btn-primary btn-jobs" data-action="q5w-repeat">🔊 Nghe lại câu hỏi</button>
          <button class="btn-soft" data-action="q5w-next">➡️ Câu đố 5W tiếp theo</button>
        </div>
      </div>
    `;
  }

  /* ============================================================
     3. SENTENCE BUILDER VIEW (MỤC 2A)
     ============================================================ */
  function renderSentenceView() {
    const fullSentence = [ui.selSubject?.text, ui.selVerb?.text, ui.selObject?.text]
      .filter(Boolean)
      .join(' ');

    const allObjs = allSentenceObjects();
    const filteredObjs =
      ui.sentenceObjGroup === 'all'
        ? allObjs
        : allObjs.filter((o) => o.group === ui.sentenceObjGroup);

    const builderHTML = `
      <div class="sentence-strip">
        <div class="sentence-slots" id="sentenceSlots">
          ${renderSlotChip(ui.selSubject, 0, '1. Ai?')}
          ${renderSlotChip(ui.selVerb, 1, '2. Muốn làm gì?')}
          ${renderSlotChip(ui.selObject, 2, '3. Cái gì?')}
        </div>
        <p class="sentence-full-text">🗣️ "${esc(fullSentence || 'Chạm chọn 3 thẻ bên dưới để ghép câu nhé!')}"</p>
        <div class="sentence-actions">
          <button class="btn-primary btn-lg" style="--accent: var(--c-sentence)" data-action="speak-sentence-slow">
            🔊 Đọc chậm từng từ
          </button>
          <button class="btn-outline btn-lg" data-action="speak-sentence-full">
            🗣️ Đọc liền cả câu
          </button>
          <button class="btn-primary btn-lg btn-success" data-action="reward-sentence">
            ⭐ ${esc(childName())} nói được rồi! (+1 ⭐)
          </button>
          <button class="btn-soft" data-action="clear-sentence">↺ Chọn lại</button>
        </div>
      </div>

      <div class="builder-columns">
        <div class="builder-col">
          <div class="col-badge step1">1️⃣ Ai nói / gọi ai?</div>
          <div class="word-grid">
            ${D.sentenceSubjects
              .map(
                (item) => `
              <button class="word-tile ${ui.selSubject?.id === item.id ? 'selected' : ''}" data-pick-subject="${item.id}">
                <div class="tile-art">${Art.renderArt(item)}</div>
                <span>${esc(item.text)}</span>
              </button>`
              )
              .join('')}
          </div>
        </div>

        <div class="builder-col">
          <div class="col-badge step2">2️⃣ Muốn làm gì?</div>
          <div class="word-grid">
            ${D.sentenceVerbs
              .map(
                (item) => `
              <button class="word-tile ${ui.selVerb?.id === item.id ? 'selected' : ''}" data-pick-verb="${item.id}">
                <div class="tile-art">${Art.renderArt(item)}</div>
                <span>${esc(item.text)}</span>
              </button>`
              )
              .join('')}
          </div>
        </div>

        <div class="builder-col">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
            <div class="col-badge step3" style="margin:0">3️⃣ Món / Đồ vật gì?</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              ${[
                { id: 'all', label: 'Tất cả' },
                { id: 'food', label: 'Ăn uống' },
                { id: 'play', label: 'Đồ chơi' },
                { id: 'daily', label: 'Sinh hoạt' },
                { id: 'custom', label: '📷 Của bé' },
              ]
                .map(
                  (g) => `
                <button class="mini-pick" style="${
                    ui.sentenceObjGroup === g.id
                      ? 'background:var(--c-sentence);color:#fff;border-color:var(--c-sentence);'
                      : ''
                  }" data-obj-group="${g.id}">${g.label}</button>`
                )
                .join('')}
            </div>
          </div>
          <div class="word-grid cols-3">
            ${
              filteredObjs.length
                ? filteredObjs
                    .map(
                      (item) => `
                <button class="word-tile ${ui.selObject?.id === item.id ? 'selected' : ''}" data-pick-object="${item.id}">
                  <div class="tile-art">${Art.renderArt(item)}</div>
                  <span>${esc(item.text)}</span>
                </button>`
                    )
                    .join('')
                : `<p class="muted" style="grid-column:1/-1">Chưa có thẻ ảnh thật nào. Nhấn giữ nút "🔒 Phụ huynh" 2 giây để thêm ảnh món đồ ${esc(childName())} thích nhé!</p>`
            }
          </div>
        </div>
      </div>
    `;

    const startersHTML = `
      <div class="panel">
        <div class="note-box">
          💡 <strong>Mẹo cho bố mẹ:</strong> Khi ${esc(childName())} nói tắt (ví dụ chỉ nói <em>"Sữa!"</em> hoặc <em>"Mở!"</em>), bố mẹ chạm thẻ mẫu để phát giọng đọc dịu dàng, mỉm cười làm mẫu chậm rồi chờ 5 giây cho con nhắc lại.
        </div>
        <div class="starter-grid">
          ${D.shortToFullExamples
            .map(
              (ex, i) => `
            <button class="starter-card" style="background:${ex.color || '#fff'}" data-speak-starter="${i}">
              <div class="tile-art" style="width:64px;height:64px">${Art.renderArt(ex)}</div>
              <div>
                <div class="starter-short">${esc(ex.short)}</div>
                <div class="starter-full">➜ "${esc(ex.full)}"</div>
              </div>
            </button>`
            )
            .join('')}
        </div>
        <div style="margin-top:18px;display:flex;justify-content:flex-end;">
          <button class="btn-primary btn-success" data-action="reward-sentence-starter">
            ⭐ ${esc(childName())} vừa nói được 1 câu dài! (+1 ⭐)
          </button>
        </div>
      </div>
    `;

    return `
      <div class="section-header">
        <div>
          <h1 class="section-title" style="color:var(--c-sentence)">💬 Tập Nói Câu Đầy Đủ (Mục 2)</h1>
          <p class="section-sub">Giúp ${esc(childName())} mở rộng từ nói tắt sang câu 3–5 từ rõ ràng, lễ phép.</p>
        </div>
      </div>

      <div class="sub-tabs" style="--accent: var(--c-sentence)">
        <button class="sub-tab ${ui.sentenceTab === 'builder' ? 'active' : ''}" data-sentence-tab="builder">🧩 Ghép câu 3 bước</button>
        <button class="sub-tab ${ui.sentenceTab === 'starter' ? 'active' : ''}" data-sentence-tab="starter">✨ Mẫu Nói tắt → Đủ câu</button>
      </div>

      ${ui.sentenceTab === 'builder' ? builderHTML : startersHTML}
    `;
  }

  function renderSlotChip(item, idx, placeholder) {
    if (!item) {
      return `<div class="slot-placeholder" data-slot-idx="${idx}">${placeholder}</div>`;
    }
    return `
      <div class="slot-chip" data-slot-idx="${idx}">
        <div class="slot-art">${Art.renderArt(item)}</div>
        <span>${esc(item.text)}</span>
      </div>`;
  }

  /* ============================================================
     4. VOCABULARY & STORYTELLING VIEW
     ============================================================ */
  function renderVocabView() {
    let bodyHTML = '';
    if (ui.vocabTab === 'explore') bodyHTML = renderVocabExplore();
    else if (ui.vocabTab === 'quiz') bodyHTML = renderVocabQuiz();
    else if (ui.vocabTab === 'story') bodyHTML = renderStorytelling();
    else if (ui.vocabTab === 'diary') bodyHTML = renderDiaryCreator();

    return `
      <div class="section-header">
        <div>
          <h1 class="section-title" style="color:var(--c-vocab)">📷 Học Từ Qua Ảnh Thực Tế &amp; Kể Chuyện Đã Qua</h1>
          <p class="section-sub">100% <strong>ảnh chụp thực tế</strong> rõ nét giúp mở rộng vốn từ và luyện kể lại trình tự 3 bước.</p>
        </div>
      </div>

      <div class="sub-tabs" style="--accent: var(--c-vocab)">
        <button class="sub-tab ${ui.vocabTab === 'explore' ? 'active' : ''}" data-vocab-tab="explore">📷 Thẻ ảnh thực tế (${allVocabCards().length})</button>
        <button class="sub-tab ${ui.vocabTab === 'quiz' ? 'active' : ''}" data-vocab-tab="quiz">🎮 Trò chơi Từ vựng (6 trò)</button>
        <button class="sub-tab ${ui.vocabTab === 'story' ? 'active' : ''}" data-vocab-tab="story">📖 Kể chuyện 3 bước</button>
        <button class="sub-tab ${ui.vocabTab === 'diary' ? 'active' : ''}" data-vocab-tab="diary">📔 Nhật ký "Hôm nay của ${esc(childName())}"</button>
      </div>

      ${bodyHTML}
    `;
  }

  function renderVocabExplore() {
    const cards = allVocabCards();
    const list =
      ui.vocabCategory === 'all'
        ? cards
        : cards.filter((c) => c.category === ui.vocabCategory);
    const spot = ui.spotlightCard || list[0] || cards[0];

    return `
      ${
        spot
          ? `
        <div class="vocab-spotlight">
          <div class="spotlight-visual">${Art.renderArt(spot)}</div>
          <div style="flex:1;min-width:240px;">
            <div style="font-size:28px;font-weight:900;color:#145c3c;margin-bottom:4px;">${esc(spot.word)}</div>
            <div style="font-size:18px;font-weight:800;color:var(--text-main);margin-bottom:14px;">"${esc(spot.sentence)}"</div>
            <div style="display:flex;gap:10px;flex-wrap:wrap;">
              <button class="btn-primary btn-success" data-action="speak-spot-word">🔊 Nghe từ</button>
              <button class="btn-outline" data-action="speak-spot-sentence">🗣️ Nghe câu dài</button>
              <button class="btn-soft" data-action="reward-vocab">⭐ ${esc(childName())} nói theo rồi! (+1 ⭐)</button>
            </div>
          </div>
        </div>`
          : ''
      }

      <div class="cat-pills">
        ${D.vocabCategories
          .map(
            (cat) => `
          <button class="cat-pill ${ui.vocabCategory === cat.id ? 'active' : ''}" style="${
              ui.vocabCategory === cat.id
                ? `background:${cat.accent};border-color:${cat.accent};color:#fff;`
                : `background:${cat.bg};`
            }" data-vocab-cat="${cat.id}">
            ${cat.icon} ${esc(cat.name)}
          </button>`
          )
          .join('')}
      </div>

      <div class="vocab-grid">
        ${
          list.length
            ? list
                .map(
                  (c) => `
            <button class="vocab-card ${spot && spot.id === c.id ? 'active-card' : ''}" style="${
                    spot && spot.id === c.id ? '' : `background:${c.color || '#fff'}55;`
                  }" data-vocab-card="${c.id}">
              <div class="vocab-visual">${Art.renderArt(c)}</div>
              <div class="vocab-word">${esc(c.word)}</div>
              <div class="vocab-sentence">${esc(c.sentence)}</div>
            </button>`
                )
                .join('')
            : `<div class="panel" style="grid-column:1/-1;text-align:center;">
                <p class="muted">Chưa có ảnh thật nào. Nhấn giữ nút <strong>🔒 Phụ huynh</strong> 2 giây để tải ảnh đồ dùng thật của ${esc(childName())} lên nhé!</p>
              </div>`
        }
      </div>
    `;
  }

  function bindTap(el, handler, tolerancePx = 38) {
    if (!el) return;
    let startX = 0;
    let startY = 0;
    let activePointerId = null;
    let lastTouchHandledAt = 0;

    if (window.PointerEvent) {
      el.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        activePointerId = e.pointerId;
        startX = e.clientX;
        startY = e.clientY;
        el.classList.add('is-pressed');
      });

      const clearPress = () => {
        activePointerId = null;
        el.classList.remove('is-pressed');
      };

      el.addEventListener('pointercancel', clearPress);
      el.addEventListener('pointerleave', (e) => {
        if (e.pointerType === 'mouse') clearPress();
      });

      el.addEventListener('pointerup', (e) => {
        if (activePointerId !== e.pointerId) return;
        const dx = Math.abs(e.clientX - startX);
        const dy = Math.abs(e.clientY - startY);
        clearPress();
        if (dx <= tolerancePx && dy <= tolerancePx) {
          if (e.pointerType === 'touch' || e.pointerType === 'pen') {
            lastTouchHandledAt = Date.now();
            e.preventDefault();
            handler(e);
          }
        }
      });
    } else {
      el.addEventListener(
        'touchstart',
        (e) => {
          const t = e.changedTouches && e.changedTouches[0];
          if (!t) return;
          startX = t.clientX;
          startY = t.clientY;
          el.classList.add('is-pressed');
        },
        { passive: true }
      );
      el.addEventListener('touchcancel', () => el.classList.remove('is-pressed'), { passive: true });
      el.addEventListener(
        'touchend',
        (e) => {
          el.classList.remove('is-pressed');
          const t = e.changedTouches && e.changedTouches[0];
          if (!t) return;
          const dx = Math.abs(t.clientX - startX);
          const dy = Math.abs(t.clientY - startY);
          if (dx <= tolerancePx && dy <= tolerancePx) {
            lastTouchHandledAt = Date.now();
            e.preventDefault();
            handler(e);
          }
        },
        { passive: false }
      );
    }

    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('click', (e) => {
      if (Date.now() - lastTouchHandledAt < 500) return;
      handler(e);
    });
  }

  const ODD_CAT_IDS = ['food', 'animal', 'vehicle', 'clothes', 'home', 'nature', 'toy', 'body'];

  function fisherYates(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function shuffleArr(arr) {
    return fisherYates(arr);
  }

  // Shuffle-bag deck: plays every item once (0% repeats) before reshuffling
  function drawFromDeck(deckKey, items, keyFn) {
    if (!items || !items.length) return { item: null, idx: 0, total: 0 };
    const total = items.length;
    const validKeys = new Set(items.map(keyFn));
    let deck = ui.decks[deckKey];
    const lastKey = ui.deckLastKey[deckKey] || null;

    if (!deck || !Array.isArray(deck.queue) || deck.queue.length === 0) {
      let shuffled = fisherYates(items.map(keyFn));
      if (shuffled.length > 1 && lastKey && shuffled[0] === lastKey) {
        [shuffled[0], shuffled[shuffled.length - 1]] = [shuffled[shuffled.length - 1], shuffled[0]];
      }
      deck = { queue: shuffled, seen: 0, total };
      ui.decks[deckKey] = deck;
    } else {
      deck.queue = deck.queue.filter((k) => validKeys.has(k));
      deck.total = total;
      if (!deck.queue.length) {
        return drawFromDeck(deckKey, items, keyFn);
      }
    }

    const pickedKey = deck.queue.shift();
    deck.seen = Math.min(total, (deck.seen || 0) + 1);
    ui.deckLastKey[deckKey] = pickedKey;
    const found = items.find((it) => keyFn(it) === pickedKey) || items[0];
    return { item: found, idx: deck.seen, total };
  }

  function pickDistractors(pool, excludeIds, count) {
    const blocked = new Set(excludeIds);
    const candidates = shuffleArr(pool.filter((c) => !blocked.has(c.id)));
    return candidates.slice(0, count);
  }

  function getActiveGameSummary() {
    const modeNames = {
      find: '🎯 Tìm hình',
      sort: '🧺 Xếp vào giỏ',
      riddle: '🔍 Đố công dụng',
      match: '🔗 Ghép đôi',
      odd: '🧐 Khác nhóm',
      peek: '🎁 Lật ô đoán hình',
    };
    const base = modeNames[ui.quizMode] || '🎮 Trò chơi';
    if (ui.quizMode === 'riddle') {
      const gNames = { daily: 'Đồ vật hàng ngày', jobs: 'Nghề nghiệp', all: 'Tất cả', animal: 'Con vật & Thiên nhiên', other: 'Phương tiện, Đồ ăn & Cơ thể' };
      return `${base} · ${gNames[ui.riddleGroup] || ''}`;
    }
    if (ui.quizMode === 'sort') {
      const p = D.sortPresets.find((x) => x.id === ui.sortPresetId);
      return p ? `${base} · ${p.label.replace(/^.+?:\s*/, '')}` : base;
    }
    if (ui.quizMode === 'find' || ui.quizMode === 'peek') {
      const cat = D.vocabCategories.find((c) => c.id === ui.quizCategory);
      return cat && cat.id !== 'all' ? `${base} · ${cat.name}` : base;
    }
    return base;
  }

  function setupQuizQuestion(speakPrompt = true) {
    ui.quizRoundToken++;
    clearTimeout(ui.quizAutoNextTimer);
    clearTimeout(ui.quiz5wAutoTimer);
    const all = allVocabCards();
    const byId = new Map(D.vocabCards.map((c) => [c.id, c]));

    ui.quizAnchor = null;
    ui.quizDimmed = new Set();
    ui.quizLocked = false;
    ui.quizCorrectId = '';
    ui.quizAnswerBanner = '';
    ui.quizDeckProgress = '';
    ui.quizWrongToast = '';
    ui.peekOpened = new Set();
    ui.peekRevealed = false;
    ui.peekRewarded = false;

    if (ui.quizMode === 'riddle' && Array.isArray(D.riddleQuizzes) && D.riddleQuizzes.length) {
      const jobCards = D.jobs5W.map((j) => ({
        id: j.id,
        category: 'jobs',
        image: getJobImage(j),
        art: j.art,
        color: j.color,
        icon: j.icon,
        word: j.name,
      }));
      const riddleById = new Map(byId);
      jobCards.forEach((jc) => riddleById.set(jc.id, jc));
      const nounCards = D.vocabCards.filter((c) => c.category !== 'action' && c.category !== 'emotion');

      const validRiddles = D.riddleQuizzes.filter((r) => riddleById.has(r.targetId));
      const filteredRiddles =
        ui.riddleGroup === 'all'
          ? validRiddles
          : validRiddles.filter((r) => (r.group || 'other') === ui.riddleGroup);
      const poolRiddles = filteredRiddles.length ? filteredRiddles : validRiddles;
      const drawn = drawFromDeck(`riddle_${ui.riddleGroup}`, poolRiddles, (r) => r.clue);
      const item = drawn.item;
      const target = riddleById.get(item.targetId);
      const distractorPool =
        target.category === 'jobs'
          ? jobCards
          : ui.riddleGroup === 'daily'
            ? nounCards.filter((c) => ['home', 'clothes', 'toy', 'nature'].includes(c.category))
            : nounCards;
      const distractors = pickDistractors(
        distractorPool.length >= 6 ? distractorPool : nounCards,
        [target.id, ...(item.avoid || [])],
        3
      );
      ui.quizLastKey = target.id;
      ui.quizTarget = target;
      ui.quizOptions = shuffleArr([target, ...distractors]);
      ui.quizPromptHtml = `🔍 ${esc(item.clue)}`;
      ui.quizPromptSpeak = item.clue;
      ui.quizCorrectSpeak = item.explain;
      ui.quizDeckProgress = `Câu ${drawn.idx}/${drawn.total}`;
      ui.quizWrongToast = 'Gợi ý: Mình nghe lại câu đố rồi chọn hình đúng nhé!';
      ui.quizStarLabel = `Đố công dụng: ${target.word}`;
    } else if (ui.quizMode === 'match' && Array.isArray(D.matchPairs) && D.matchPairs.length) {
      const poolPairs = D.matchPairs.filter((m) => byId.has(m.anchorId) && byId.has(m.matchId));
      const makeKey = (m) => `${m.anchorId}_${m.matchId}`;
      const drawn = drawFromDeck('match_pairs', poolPairs, makeKey);
      const item = drawn.item;
      const anchor = byId.get(item.anchorId);
      const target = byId.get(item.matchId);
      const distractors = pickDistractors(
        D.vocabCards,
        [anchor.id, target.id, ...(item.avoid || [])],
        3
      );
      ui.quizLastKey = makeKey(item);
      ui.quizAnchor = anchor;
      ui.quizTarget = target;
      ui.quizOptions = shuffleArr([target, ...distractors]);
      ui.quizPromptHtml = `🔗 ${esc(item.prompt)}`;
      ui.quizPromptSpeak = item.prompt;
      ui.quizCorrectSpeak = item.explain;
      ui.quizDeckProgress = `Cặp ${drawn.idx}/${drawn.total}`;
      ui.quizWrongToast = `Gợi ý: Cái nào đi cùng với ${anchor.word} nhỉ?`;
      ui.quizStarLabel = `Ghép đôi: ${anchor.word} – ${target.word}`;
    } else if (ui.quizMode === 'odd') {
      // Use crisp sortGroups + distinct domains so 3 same-group cards vs 1 odd card never confuse the child
      const distinctGroups = D.sortGroups.filter((g) => g.itemIds.length >= 4);
      const drawnGroup = drawFromDeck('odd_sort_group', distinctGroups, (g) => g.id);
      const mainGrp = drawnGroup.item;
      const oddPoolGroups = distinctGroups.filter((g) => g.id !== mainGrp.id && g.domain !== mainGrp.domain);
      const oddGrp = oddPoolGroups[Math.floor(Math.random() * oddPoolGroups.length)] || distinctGroups.find((g) => g.id !== mainGrp.id);
      const mainCards = shuffleArr(mainGrp.itemIds.map((id) => byId.get(id)).filter(Boolean)).slice(0, 3);
      const oddCandidates = oddGrp.itemIds.map((id) => byId.get(id)).filter(Boolean);
      const target = drawFromDeck(`odd_item_${oddGrp.id}`, oddCandidates, (c) => c.id).item;
      ui.quizLastKey = mainGrp.id;
      ui.quizTarget = target;
      ui.quizOptions = shuffleArr([...mainCards, target]);
      ui.quizDeckProgress = `Nhóm ${drawnGroup.idx}/${drawnGroup.total}`;
      ui.quizPromptHtml = `🧐 Hình nào <u>KHÔNG thuộc nhóm ${esc(mainGrp.name)}</u>?`;
      ui.quizPromptSpeak = `Hình nào không thuộc nhóm ${mainGrp.name}?`;
      ui.quizCorrectSpeak = `Đúng rồi! ${target.word} thuộc nhóm ${oddGrp.name}, không phải ${mainGrp.name}!`;
      ui.quizWrongToast = `Hình này thuộc nhóm ${mainGrp.name} rồi, tìm hình khác nhóm nhé!`;
      ui.quizStarLabel = `Tìm hình khác nhóm: ${target.word}`;
    } else if (ui.quizMode === 'sort') {
      const preset = D.sortPresets.find((p) => p.id === ui.sortPresetId) || D.sortPresets[0];
      let activeGroups = [];
      if (preset.groupIds && preset.groupIds.length >= 2) {
        activeGroups = preset.groupIds.map((gid) => D.sortGroups.find((g) => g.id === gid)).filter(Boolean);
      } else {
        // Random contrasting 2 baskets from distinct domains
        const clearPool = D.sortGroups.filter((g) => g.itemIds.length >= 5);
        const firstG = clearPool[Math.floor(Math.random() * clearPool.length)];
        const secondCandidates = clearPool.filter((g) => g.id !== firstG.id && g.domain !== firstG.domain);
        const secondG = secondCandidates[Math.floor(Math.random() * secondCandidates.length)] || clearPool[0];
        activeGroups = [firstG, secondG];
      }
      const perGroup = activeGroups.length >= 3 ? 2 : 3;
      const queue = [];
      const placed = {};
      activeGroups.forEach((g) => {
        placed[g.id] = [];
        const groupCards = g.itemIds.map((id) => byId.get(id)).filter(Boolean);
        const pickedSet = new Set();
        for (let k = 0; k < perGroup && k < groupCards.length; k++) {
          let card = drawFromDeck(`sort_${g.id}`, groupCards, (c) => c.id).item;
          if (pickedSet.has(card.id)) {
            card = groupCards.find((c) => !pickedSet.has(c.id)) || card;
          }
          pickedSet.add(card.id);
          queue.push({ card, groupId: g.id });
        }
      });
      ui.sortGroupsActive = activeGroups;
      ui.sortQueue = shuffleArr(queue);
      ui.sortIdx = 0;
      ui.sortPlaced = placed;
      ui.sortLocked = false;
      ui.sortLastCorrectGroupId = '';
      const first = ui.sortQueue[0];
      ui.quizTarget = first ? first.card : null;
      ui.quizPromptSpeak = first ? `${first.card.word} thuộc nhóm nào?` : '';
      ui.quizStarLabel = `Xếp nhóm: ${activeGroups.map((g) => g.name).join(' & ')}`;
    } else if (ui.quizMode === 'peek') {
      const pool =
        ui.quizCategory === 'all' ? all : all.filter((c) => c.category === ui.quizCategory);
      const usable = pool.length ? pool : all;
      const drawn = drawFromDeck(`peek_${ui.quizCategory}`, usable, (c) => c.id);
      const target = drawn.item;
      ui.quizLastKey = target.id;
      ui.quizTarget = target;
      ui.quizOptions = [];
      ui.quizDeckProgress = `Hình ${drawn.idx}/${drawn.total}`;
      ui.quizPromptHtml = `🎁 Chạm mở từng ô màu rồi đoán xem đây là gì nhé!`;
      ui.quizPromptSpeak = `${childName()} ơi, con chạm mở từng ô rồi đoán xem bên dưới là hình gì nào!`;
      ui.quizCorrectSpeak = '';
      ui.quizStarLabel = `Lật ô đoán đúng: ${target.word}`;
    } else {
      // Mặc định: Trò chơi Tìm hình (4 hình) — rút từ bộ bài không lặp!
      const pool =
        ui.quizCategory === 'all' ? all : all.filter((c) => c.category === ui.quizCategory);
      const usable = pool.length >= ui.quizChoiceCount ? pool : all;
      const drawn = drawFromDeck(`find_${ui.quizCategory}`, usable, (c) => c.id);
      const target = drawn.item;
      const distractors = pickDistractors(usable, [target.id], ui.quizChoiceCount - 1);
      ui.quizLastKey = target.id;
      ui.quizTarget = target;
      ui.quizOptions = shuffleArr([target, ...distractors]);
      ui.quizDeckProgress = `Hình ${drawn.idx}/${drawn.total}`;
      ui.quizPromptHtml = `👆 ${esc(childName())} ơi, con chạm vào <u>${esc(target.word)}</u> nào!`;
      ui.quizPromptSpeak = `${childName()} ơi, con chỉ vào ${target.word} nào!`;
      ui.quizCorrectSpeak = `Đúng rồi! Đây là ${target.word}! ${childName()} giỏi quá!`;
      ui.quizWrongToast = `Mình nhìn kỹ lại nhé! Đâu là ${target.word} nào?`;
      ui.quizStarLabel = `Tìm đúng hình: ${target.word}`;
    }

    if (speakPrompt && ui.quizPromptSpeak) {
      Sp.speak(ui.quizPromptSpeak);
    }
  }

  function renderVocabQuiz() {
    const needsInit =
      (ui.quizMode === 'sort' && (!ui.sortGroupsActive.length || !ui.sortQueue.length)) ||
      (ui.quizMode !== 'sort' &&
        (!ui.quizTarget ||
          (ui.quizMode === 'find' && ui.quizOptions.length !== ui.quizChoiceCount) ||
          (['riddle', 'match', 'odd'].includes(ui.quizMode) && ui.quizOptions.length !== 4) ||
          (ui.quizMode === 'match' && !ui.quizAnchor)));
    if (needsInit) {
      setupQuizQuestion(false);
    }

    const modes = [
      { id: 'find', label: '🎯 Tìm hình' },
      { id: 'sort', label: '🧺 Xếp vào giỏ' },
      { id: 'riddle', label: '🔍 Đố công dụng' },
      { id: 'match', label: '🔗 Ghép đôi' },
      { id: 'odd', label: '🧐 Khác nhóm' },
      { id: 'peek', label: '🎁 Lật ô đoán hình' },
    ];

    const catSelectHTML = `
      <select id="quizCatSelect" style="padding:8px 14px;border-radius:999px;border:2px solid var(--border-soft);font-weight:800;font-size:14.5px;background:#fff;">
        ${D.vocabCategories
          .filter((c) => c.id !== 'custom' || S.getState().customCards.length >= 2)
          .map(
            (c) => `<option value="${c.id}" ${ui.quizCategory === c.id ? 'selected' : ''}>${c.icon} Chủ đề: ${esc(c.name)}</option>`
          )
          .join('')}
      </select>`;

    let subControls = '';
    if (ui.quizMode === 'find') {
      subControls = `
        <div class="quiz-subcontrols">
          <button class="cat-pill ${ui.quizChoiceCount === 4 ? 'active' : ''}" data-quiz-count="4">🧩 4 hình (Mặc định)</button>
          <button class="cat-pill ${ui.quizChoiceCount === 2 ? 'active' : ''}" data-quiz-count="2">🌟 2 hình (Dễ)</button>
          ${catSelectHTML}
        </div>`;
    } else if (ui.quizMode === 'sort') {
      const doneCnt = Math.min(ui.sortIdx, ui.sortQueue.length);
      const quickPresets = D.sortPresets.filter((p) => p.quick);
      subControls = `
        <div class="quiz-subcontrols" style="flex-direction:column;gap:8px;">
          <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;">
            ${quickPresets
              .map(
                (p) => `
              <button type="button" class="cat-pill ${ui.sortPresetId === p.id ? 'active' : ''}" data-sort-quick="${p.id}">
                ${esc(p.short || p.label)}
              </button>`
              )
              .join('')}
          </div>
          <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;align-items:center;">
            <select id="sortPresetSelect" style="padding:8px 14px;border-radius:999px;border:2px solid var(--border-soft);font-weight:800;font-size:14px;background:#fff;">
              ${D.sortPresets
                .map(
                  (p) => `<option value="${p.id}" ${ui.sortPresetId === p.id ? 'selected' : ''}>${esc(p.label)}</option>`
                )
                .join('')}
            </select>
            <span class="sort-progress-pill">🧺 Đã xếp: <strong>${doneCnt}/${ui.sortQueue.length}</strong></span>
          </div>
        </div>`;
    } else if (ui.quizMode === 'riddle') {
      const dailyCnt = D.riddleQuizzes.filter((r) => r.group === 'daily').length;
      const jobsCnt = D.riddleQuizzes.filter((r) => r.group === 'jobs').length;
      const animalCnt = D.riddleQuizzes.filter((r) => r.group === 'animal').length;
      const otherCnt = D.riddleQuizzes.filter((r) => r.group === 'other').length;
      const rGroups = [
        { id: 'daily', label: `🏠 Đồ vật hàng ngày (${dailyCnt})` },
        { id: 'jobs', label: `👩‍⚕️ Nghề nghiệp (${jobsCnt})` },
        { id: 'all', label: `🌈 Tất cả (${D.riddleQuizzes.length})` },
        { id: 'animal', label: `🐶 Con vật & Thiên nhiên (${animalCnt})` },
        { id: 'other', label: `🚗 Phương tiện, Đồ ăn & Cơ thể (${otherCnt})` },
      ];
      subControls = `
        <div class="quiz-subcontrols">
          ${rGroups
            .map(
              (rg) => `
            <button type="button" class="cat-pill ${ui.riddleGroup === rg.id ? 'active' : ''}" data-riddle-group="${rg.id}">
              ${rg.label}
            </button>`
            )
            .join('')}
        </div>`;
    } else if (ui.quizMode === 'peek') {
      subControls = `<div class="quiz-subcontrols">${catSelectHTML}</div>`;
    }

    let arenaHTML = '';
    if (ui.quizMode === 'sort') {
      const isFinished = ui.sortIdx >= ui.sortQueue.length;
      const curr = !isFinished ? ui.sortQueue[ui.sortIdx] : null;
      const colsCls =
        ui.sortGroupsActive.length === 4
          ? 'baskets-4'
          : ui.sortGroupsActive.length === 3
          ? 'baskets-3'
          : 'baskets-2';
      arenaHTML = `
        ${
          !isFinished && curr
            ? `
            <p class="quiz-prompt">🧺 <u>${esc(curr.card.word)}</u> thuộc nhóm nào? Con chạm vào đúng giỏ nhé!</p>
            ${
              ui.quizAnswerBanner
                ? `<div class="quiz-correct-banner">🎉 ${esc(ui.quizAnswerBanner)} <span class="repeat-cue">🗣️ Con nhắc lại theo cô nhé!</span></div>`
                : ''
            }
            <div class="sort-item-stage">
              <button type="button" class="sort-active-card" data-action="sort-speak-card" title="Chạm để nghe tên vật">
                <div class="sort-active-photo">${Art.renderArt(curr.card)}</div>
                <div class="sort-active-word">${esc(curr.card.word)} <span style="font-size:17px">🔊</span></div>
              </button>
            </div>`
            : `
            <div class="sort-done-banner">
              <div style="font-size:26px;margin-bottom:4px;">🎉 ${esc(childName())} xếp xong cả ${ui.sortQueue.length} hình đúng giỏ rồi! (+2 ⭐)</div>
              <p class="muted" style="margin:0 0 12px;">Bố mẹ chỉ từng giỏ cho con đọc lại tên nhóm nhé!</p>
              <button class="btn-primary btn-success" data-action="quiz-next">🔄 Chơi lượt mới (${ui.sortQueue.length} hình khác)</button>
            </div>`
        }

        <div class="sort-baskets-grid ${colsCls}">
          ${ui.sortGroupsActive
            .map((g) => {
              const items = ui.sortPlaced[g.id] || [];
              const isJustRight = ui.sortLastCorrectGroupId === g.id;
              return `
                <button type="button" class="sort-basket ${isJustRight ? 'correct' : ''}" style="background:${g.bg};border-color:${isJustRight ? 'var(--c-vocab)' : g.border};" data-sort-basket="${g.id}">
                  <div class="sort-basket-head">
                    <div class="sort-basket-cover"><img src="${g.cover}" alt="" /></div>
                    <div class="sort-basket-info">
                      <div class="sort-basket-title" style="color:${g.accent}">${g.icon} ${esc(g.name)}</div>
                      <div class="sort-basket-rule">${esc(g.rule)}</div>
                    </div>
                  </div>
                  <div class="sort-basket-tray">
                    ${
                      items.length
                        ? items
                            .map(
                              (c) => `
                            <div class="sort-mini-item" title="${esc(c.word)}">
                              <img src="${c.image}" alt="" />
                              <span>${esc(c.word)}</span>
                            </div>`
                            )
                            .join('')
                        : `<span class="sort-tray-empty">👆 Chạm vào giỏ này để thả ảnh</span>`
                    }
                  </div>
                </button>`;
            })
            .join('')}
        </div>

        ${
          !isFinished
            ? `
            <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;margin-top:14px;">
              <button class="btn-primary btn-success" data-action="quiz-repeat">🔊 Đọc lại câu hỏi</button>
              <button class="btn-soft" data-action="quiz-next">🔄 Đổi bộ ${ui.sortQueue.length} hình mới</button>
            </div>`
            : ''
        }
      `;
    } else if (ui.quizMode === 'peek') {
      const target = ui.quizTarget;
      const openedCount = ui.peekOpened.size;
      const showAll = ui.peekRevealed || openedCount >= 4;
      arenaHTML = `
        <p class="quiz-prompt">${ui.quizPromptHtml}</p>
        <div class="peek-stage">
          <div class="peek-board">
            <div class="peek-photo">${Art.renderArt(target)}</div>
            <div class="peek-grid">
              ${[0, 1, 2, 3]
                .map(
                  (idx) => `
                <button type="button" class="peek-tile t${idx} ${showAll || ui.peekOpened.has(idx) ? 'opened' : ''}" data-peek-tile="${idx}">
                  <span>${idx + 1}</span>
                </button>`
                )
                .join('')}
            </div>
          </div>

          <div class="peek-answer-card ${showAll ? 'revealed' : ''}">
            ${
              showAll
                ? `<div class="peek-word">✨ ${esc(target.word)}!</div>
                   <div class="peek-sentence">"${esc(target.sentence)}"</div>`
                : `<div class="peek-hint">Đã mở <strong>${openedCount}/4</strong> ô — Bố mẹ gợi ý để ${esc(childName())} thử nói tên vật trước khi mở hết nhé!</div>`
            }
          </div>
        </div>

        <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;margin-top:16px;">
          <button class="btn-primary btn-success" data-action="peek-reveal">👀 ${showAll ? '🔊 Đọc lại từ & câu' : 'Mở hết & Nghe từ'}</button>
          <button class="btn-outline" data-action="peek-reward">⭐ ${esc(childName())} nói được rồi! (+1 ⭐)</button>
          <button class="btn-soft" data-action="quiz-next">➡️ Đổi hình bí mật</button>
        </div>
      `;
    } else {
      const anchorHTML =
        ui.quizMode === 'match' && ui.quizAnchor
          ? `
          <div class="match-anchor-box">
            <div class="match-anchor-photo">${Art.renderArt(ui.quizAnchor)}</div>
            <div class="match-anchor-meta">
              <span class="match-anchor-tag">🔗 Tìm hình đi cùng</span>
              <div class="match-anchor-word">${esc(ui.quizAnchor.word)}</div>
            </div>
          </div>`
          : '';

      const colsClass = ui.quizMode === 'find' ? `opts-${ui.quizChoiceCount}` : 'opts-4';
      const bannerHTML = ui.quizAnswerBanner
        ? `<div class="quiz-correct-banner">🎉 ${esc(ui.quizAnswerBanner)} <span class="repeat-cue">🗣️ Con nhắc lại theo cô nhé!</span></div>`
        : '';
      arenaHTML = `
        ${anchorHTML}
        <p class="quiz-prompt">
          ${ui.quizPromptHtml}
          ${ui.quizDeckProgress ? `<span class="deck-count-pill">${esc(ui.quizDeckProgress)}</span>` : ''}
        </p>
        ${bannerHTML}

        <div class="quiz-options ${colsClass}">
          ${ui.quizOptions
            .map(
              (opt) => `
            <button type="button" class="quiz-card ${ui.quizDimmed.has(opt.id) ? 'dimmed' : ''} ${ui.quizCorrectId === opt.id ? 'correct' : ''}" data-quiz-pick="${opt.id}">
              <div class="vocab-visual quiz-photo-frame">${Art.renderArt(opt)}</div>
              <div class="quiz-word-label">${esc(opt.word)}</div>
            </button>`
            )
            .join('')}
        </div>

        <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;">
          <button class="btn-primary btn-success" data-action="quiz-repeat">🔊 Đọc lại câu hỏi</button>
          <button class="btn-soft" data-action="quiz-next">➡️ ${ui.quizLocked ? 'Câu tiếp theo' : 'Đổi câu khác'}</button>
        </div>
      `;
    }

    const lockBannerHTML = ui.childLocked
      ? `
        <div class="child-lock-bar">
          <span class="child-lock-label">🔒 Đang khóa ở: <strong>${esc(getActiveGameSummary())}</strong></span>
          <button type="button" class="unlock-hold-btn" id="btnChildUnlockHold">
            <span class="hold-progress" id="childUnlockProgress"></span>
            <span class="hold-label">🔓 Giữ 1,5s để đổi trò</span>
          </button>
        </div>`
      : '';

    return `
      <div class="panel quiz-box">
        ${lockBannerHTML}
        <div class="game-mode-bar">
          ${modes
            .map(
              (m) => `
            <button type="button" class="game-mode-pill ${ui.quizMode === m.id ? 'active' : ''}" data-quiz-mode="${m.id}">
              ${m.label}
            </button>`
            )
            .join('')}
          <button type="button" class="game-mode-pill lock-pill" data-action="lock-child-mode" title="Khóa bé trong trò chơi này để không ấn nhầm sang trò khác">
            🔒 Khóa trò này
          </button>
        </div>

        ${subControls}
        ${arenaHTML}
      </div>
    `;
  }

  function renderStorytelling() {
    const stories = allStories();
    let story = stories.find((s) => s.id === ui.storyId) || stories[0];
    ui.storyId = story.id;

    const isOrderMode = ui.storyMode === 'order';
    if (isOrderMode && ui.storyShuffled.length !== 3) {
      ui.storyShuffled = story.steps
        .map((st, idx) => ({ ...st, origIdx: idx }))
        .sort(() => Math.random() - 0.5);
      if (ui.storyShuffled[0].origIdx === 0 && ui.storyShuffled[1].origIdx === 1) {
        [ui.storyShuffled[0], ui.storyShuffled[2]] = [ui.storyShuffled[2], ui.storyShuffled[0]];
      }
      ui.storyPickedOrder = [];
    }

    return `
      <div class="panel">
        <div class="story-picker">
          ${stories
            .map(
              (s) => `
            <button class="cat-pill ${s.id === story.id ? 'active' : ''}" data-pick-story="${s.id}">
              ${s.icon} ${esc(s.title)}
            </button>`
            )
            .join('')}
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:16px;">
          <h2 style="margin:0;font-size:22px;font-weight:900">${story.icon} ${esc(story.title)}</h2>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="mini-pick" style="${!isOrderMode ? 'background:var(--c-vocab);color:#fff;border-color:var(--c-vocab);' : ''}" data-story-mode="tell">
              🗣️ Chế độ Nghe &amp; Tập kể
            </button>
            <button class="mini-pick" style="${isOrderMode ? 'background:var(--c-vocab);color:#fff;border-color:var(--c-vocab);' : ''}" data-story-mode="order">
              🔀 Chế độ Bé xếp thứ tự 1–2–3
            </button>
          </div>
        </div>

        ${
          !isOrderMode
            ? `
          <div class="story-frames">
            ${story.steps
              .map(
                (st, idx) => `
              <button class="story-frame clickable ${ui.storyActiveIdx === idx ? 'active-step' : ''}" style="${ui.storyActiveIdx === idx ? '' : `background:${st.color || '#fff'}66;`}" data-speak-story-step="${idx}">
                <span class="step-badge b${idx + 1}">${idx + 1}. ${esc(st.cue)}</span>
                <div class="story-art">${Art.renderArt(st)}</div>
                <div class="story-cue">🔊 Chạm để nghe &amp; nhắc lại</div>
                <p class="story-line">${esc(personalize(st.text))}</p>
              </button>`
              )
              .join('')}
          </div>
          <div style="display:flex;gap:12px;flex-wrap:wrap;">
            <button class="btn-primary btn-lg btn-success" data-action="speak-whole-story">🔊 Đọc cả câu chuyện 3 bước</button>
            <button class="btn-outline btn-lg" data-action="reward-story">⭐ ${esc(childName())} kể lại được rồi! (+1 ⭐)</button>
            ${
              story.isDiary
                ? `<button class="btn-soft" data-delete-diary="${story.id}">🗑️ Xóa nhật ký này</button>`
                : ''
            }
          </div>
        `
            : `
          <div class="note-box">
            🔀 Bố mẹ đọc gợi ý rồi cho ${esc(childName())} chạm lần lượt vào ảnh xảy ra <strong>1. Đầu tiên</strong> ➜ <strong>2. Tiếp theo</strong> ➜ <strong>3. Cuối cùng</strong> nhé!
          </div>
          <div class="story-frames">
            ${ui.storyShuffled
              .map((st) => {
                const pickedPos = ui.storyPickedOrder.indexOf(st.origIdx);
                return `
                <button class="story-frame clickable ${pickedPos >= 0 ? 'active-step' : ''}" data-order-pick="${st.origIdx}">
                  <span class="step-badge b${pickedPos >= 0 ? pickedPos + 1 : 1}">
                    ${pickedPos >= 0 ? `✅ Bước ${pickedPos + 1}: ${st.cue}` : '❓ Xảy ra lúc nào?'}
                  </span>
                  <div class="story-art">${Art.renderArt(st)}</div>
                  <p class="story-line">${esc(personalize(st.text))}</p>
                </button>`;
              })
              .join('')}
          </div>
          <button class="btn-soft" data-action="reset-story-order">↺ Trộn lại từ đầu</button>
        `
        }
      </div>
    `;
  }

  function renderDiaryCreator() {
    const today = S.todayStr();
    const d = ui.diaryDraft;
    const cues = ['1. Đầu tiên (Sáng / Bắt đầu)', '2. Tiếp theo (Giữa buổi)', '3. Cuối cùng (Lúc sau / Về nhà)'];

    return `
      <div class="panel">
        <div class="note-box">
          📔 <strong>Luyện kể lại chuyện đã qua cực hiệu quả:</strong> Cuối buổi chiều hoặc trước giờ đi ngủ, bố mẹ chọn nhanh 3 hoạt động thật hôm nay (hoặc tải ảnh thật chụp bằng máy tính bảng), lưu lại rồi mở cho ${esc(childName())} nhìn 3 bức ảnh thực tế kể lại nghe giọng Ngọc Huyền!
        </div>

        <div class="field" style="max-width:380px;margin-bottom:16px;">
          <label for="diaryTitleInput">Tên câu chuyện hôm nay</label>
          <input type="text" id="diaryTitleInput" value="${esc(d.title || `Chuyện ngày ${today}`)}" placeholder="Ví dụ: Thứ Bảy đi công viên" />
        </div>

        <div class="diary-grid">
          ${[0, 1, 2]
            .map(
              (idx) => `
            <div class="diary-slot">
              <span class="step-badge b${idx + 1}" style="align-self:flex-start">${cues[idx]}</span>
              <div style="display:flex;align-items:center;gap:12px;">
                <div class="story-art" style="width:76px;height:76px;margin:0;flex-shrink:0">
                  ${Art.renderArt(d.steps[idx])}
                </div>
                <label class="btn-soft" style="min-height:42px;padding:6px 12px;font-size:13.5px;cursor:pointer;">
                  📷 Chọn ảnh thật
                  <input type="file" accept="image/*" style="display:none" data-diary-photo="${idx}" />
                </label>
              </div>
              <input type="text" data-diary-text="${idx}" value="${esc(d.steps[idx].text)}" placeholder="Nhập 1 câu ngắn con có thể kể lại..." />
              <div class="diary-quick-picks">
                ${D.diaryQuickEvents
                  .slice(idx * 4, idx * 4 + 4)
                  .map(
                    (ev) => `
                  <button class="mini-pick" data-diary-preset="${idx}" data-ev-ico="${ev.icon}" data-ev-img="${ev.image || ''}" data-ev-art="${ev.art}" data-ev-text="${esc(ev.text)}">
                    ${ev.icon} ${esc(ev.text.slice(0, 22))}…
                  </button>`
                  )
                  .join('')}
              </div>
            </div>`
            )
            .join('')}
        </div>

        <div style="display:flex;gap:12px;flex-wrap:wrap;">
          <button class="btn-primary btn-lg btn-success" data-action="save-diary">
            💾 Lưu &amp; Mở trang cho ${esc(childName())} tập kể
          </button>
        </div>
      </div>
    `;
  }

  /* ============================================================
     5. MEAL FOCUS & SELF-CARE VIEW (MỤC 4)
     ============================================================ */
  function renderSelfcareView() {
    return `
      <div class="section-header">
        <div>
          <h1 class="section-title" style="color:var(--c-selfcare)">🥣 Giờ Ăn Tập Trung &amp; Tự Phục Vụ (Mục 4)</h1>
          <p class="section-sub">Chia nhỏ bữa ăn để ${esc(childName())} tập trung hơn và rèn kỹ năng tự lập vừa sức đôi tay.</p>
        </div>
      </div>

      <div class="sub-tabs" style="--accent: var(--c-selfcare)">
        <button class="sub-tab ${ui.selfcareTab === 'meal' ? 'active' : ''}" data-selfcare-tab="meal">🍚 Bảng Giờ Ăn Tập Trung</button>
        <button class="sub-tab ${ui.selfcareTab === 'routine' ? 'active' : ''}" data-selfcare-tab="routine">🧼 Tự Phục Vụ Từng Bước</button>
      </div>

      ${ui.selfcareTab === 'meal' ? renderMealFocus() : renderSelfcareRoutine()}
    `;
  }

  function renderMealFocus() {
    const reward = D.mealRewards.find((r) => r.id === ui.mealRewardId) || D.mealRewards[0];
    const doneCount = ui.mealDoneBites.filter(Boolean).length;
    const totalSec = ui.mealMinutes * 60;
    const ratio = totalSec > 0 ? Math.max(0, ui.mealSecondsLeft / totalSec) : 0;
    const radius = 80;
    const circ = 2 * Math.PI * radius;
    const offset = circ * (1 - ratio);
    const minsLeft = Math.ceil(ui.mealSecondsLeft / 60);

    return `
      <div class="meal-layout">
        <div class="panel">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:10px;">
            <h2 style="margin:0;font-size:21px;font-weight:900">1. Bây giờ: Ăn từng chặng nhỏ (${doneCount}/${ui.mealTotalBites})</h2>
            <div style="display:flex;gap:6px;">
              ${[3, 5, 6]
                .map(
                  (n) => `
                <button class="mini-pick" style="${ui.mealTotalBites === n ? 'background:var(--c-selfcare);color:#fff;border-color:var(--c-selfcare);' : ''}" data-meal-bites="${n}">${n} chặng</button>`
                )
                .join('')}
            </div>
          </div>
          <p class="muted">Mỗi lần ${esc(childName())} xúc và nhai xong 3–5 thìa, bố mẹ cùng con bấm 1 ô bát bên dưới (tránh bật hoạt hình gây phân tâm).</p>

          <div class="meal-bites-grid">
            ${Array.from({ length: ui.mealTotalBites })
              .map((_, idx) => {
                const isDone = !!ui.mealDoneBites[idx];
                return `
                  <button class="bite-btn ${isDone ? 'done' : ''}" data-toggle-bite="${idx}">
                    <span class="bite-ico">${isDone ? '⭐' : '🥄'}</span>
                    <span>${isDone ? `Xong phần ${idx + 1}` : `Phần ${idx + 1}`}</span>
                  </button>`;
              })
              .join('')}
          </div>

          <div style="padding:14px 16px;border-radius:18px;background:var(--c-vocab-bg);border:2px solid var(--c-vocab-border);margin-bottom:14px;">
            <div style="font-size:15px;font-weight:900;color:#176b48;margin-bottom:8px;">
              2. Xong bữa ăn ➜ Phần thưởng của ${esc(childName())}: ${reward.icon} ${esc(reward.label)}
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              ${D.mealRewards
                .map(
                  (r) => `
                <button class="mini-pick" style="${r.id === reward.id ? 'background:var(--c-vocab);color:#fff;border-color:var(--c-vocab);' : ''}" data-meal-reward="${r.id}">
                  ${r.icon} ${esc(r.label)}
                </button>`
                )
                .join('')}
            </div>
          </div>

          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <button class="btn-soft" data-action="meal-reset-bites">↺ Bắt đầu bữa ăn mới</button>
            <button class="btn-outline" data-action="meal-announce">🔊 Nhắc luật bữa ăn nhẹ nhàng</button>
          </div>
        </div>

        <div class="panel visual-timer-box">
          <h3 style="margin:0 0 6px;font-size:19px;font-weight:900">⏱️ Đồng hồ giờ ăn êm dịu</h3>
          <p class="muted" style="margin-bottom:10px;">Chỉ hiện vòng màu thu nhỏ dần để bé hiểu thời gian mà không bị căng thẳng.</p>

          <div style="display:flex;gap:8px;margin-bottom:6px;">
            ${[10, 15, 20]
              .map(
                (m) => `
              <button class="mini-pick" style="${ui.mealMinutes === m ? 'background:var(--c-selfcare);color:#fff;border-color:var(--c-selfcare);' : ''}" data-meal-min="${m}">${m} phút</button>`
              )
              .join('')}
          </div>

          <div class="timer-ring-wrap">
            <svg viewBox="0 0 190 190">
              <circle cx="95" cy="95" r="${radius}" fill="none" stroke="#efe6da" stroke-width="16"></circle>
              <circle id="mealTimerRing" cx="95" cy="95" r="${radius}" fill="none" stroke="#f27c2c" stroke-width="16"
                stroke-linecap="round"
                stroke-dasharray="${circ}"
                stroke-dashoffset="${offset}"
                style="transition: stroke-dashoffset 0.8s linear"></circle>
            </svg>
            <div class="timer-center">
              <div class="timer-min-label" id="mealTimerLabel">${ui.mealSecondsLeft === 0 ? 'Xong!' : `${minsLeft} phút`}</div>
              <div class="timer-sub-label">${ui.mealRunning ? 'Đang ăn ngoan' : 'Đang tạm dừng'}</div>
            </div>
          </div>

          <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;">
            <button class="btn-primary btn-warm" data-action="meal-timer-toggle">
              ${ui.mealRunning ? '⏸️ Tạm dừng' : '▶️ Bắt đầu giờ ăn'}
            </button>
            <button class="btn-soft" data-action="meal-timer-reset">↺ Đặt lại</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderSelfcareRoutine() {
    const rt = D.routines.find((r) => r.id === ui.routineId) || D.routines[0];
    const doneCount = rt.steps.filter((_, i) => ui.routineDoneSteps.has(`${rt.id}_${i}`)).length;

    return `
      <div class="panel">
        <div class="cat-pills">
          ${D.routines
            .map(
              (r) => `
            <button class="cat-pill ${r.id === rt.id ? 'active' : ''}" style="${r.id === rt.id ? 'background:var(--c-selfcare);border-color:var(--c-selfcare);' : ''}" data-pick-routine="${r.id}">
              ${r.icon} ${esc(r.name)}
            </button>`
            )
            .join('')}
        </div>

        <div class="note-box">
          🖐️ <strong>Gợi ý cho đôi tay của ${esc(childName())}:</strong> ${esc(rt.desc)}
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
          <h2 style="margin:0;font-size:21px;font-weight:900">${rt.icon} ${esc(rt.name)} (${doneCount}/${rt.steps.length} bước)</h2>
          <button class="btn-soft" data-action="reset-routine">↺ Làm lại từ bước 1</button>
        </div>

        <div class="routine-steps">
          ${rt.steps
            .map((st, idx) => {
              const key = `${rt.id}_${idx}`;
              const isDone = ui.routineDoneSteps.has(key);
              return `
                <button class="routine-step-card ${isDone ? 'done' : ''}" style="${isDone ? '' : `background:${st.color || '#fff'}55;`}" data-toggle-routine-step="${idx}">
                  <div class="routine-num">${isDone ? '✓' : idx + 1}</div>
                  <div class="routine-art">${Art.renderArt(st)}</div>
                  <div class="routine-title">${esc(st.title)}</div>
                  <div class="routine-tip">${esc(st.tip)}</div>
                </button>`;
            })
            .join('')}
        </div>
      </div>
    `;
  }

  /* ============================================================
     6. CALM CORNER, STRONG HANDS & TEACCH (MỤC 5)
     ============================================================ */
  function renderCalmView() {
    let bodyHTML = '';
    if (ui.calmTab === 'doodle') bodyHTML = renderCalmDoodle();
    else if (ui.calmTab === 'hands') bodyHTML = renderStrongHands();
    else bodyHTML = renderTeacchBoard();

    return `
      <div class="section-header">
        <div>
          <h1 class="section-title" style="color:var(--c-calm)">💛 Khi Con Dỗi &amp; Đôi Tay Khỏe (Mục 5)</h1>
          <p class="section-sub">Dạy ${esc(childName())} nói cảm xúc thay cho "con đi ngủ", tăng lực bàn tay thay cho bẻ gãy/xé giấy.</p>
        </div>
      </div>

      <div class="sub-tabs" style="--accent: var(--c-calm)">
        <button class="sub-tab ${ui.calmTab === 'doodle' ? 'active' : ''}" data-calm-tab="doodle">🎈 Khi ${esc(childName())} dỗi</button>
        <button class="sub-tab ${ui.calmTab === 'hands' ? 'active' : ''}" data-calm-tab="hands">🖐️ Đôi Tay Khỏe (Thay bẻ/xé)</button>
        <button class="sub-tab ${ui.calmTab === 'teacch' ? 'active' : ''}" data-calm-tab="teacch">📋 Bây giờ – Tiếp theo – Xong rồi</button>
      </div>

      ${bodyHTML}
    `;
  }

  function renderCalmDoodle() {
    const emo = D.emotions.find((e) => e.id === ui.selectedEmotionId) || D.emotions[0];

    return `
      <div class="panel">
        <h2 style="margin:0 0 12px;font-size:20px;font-weight:900">Bước 1: ${esc(childName())} đang cảm thấy thế nào?</h2>
        <div class="emotion-grid">
          ${D.emotions
            .map(
              (e) => `
            <button class="emotion-btn ${e.id === emo.id ? 'active' : ''}" style="${e.id === emo.id ? '' : `background:${e.color}66;`}" data-pick-emotion="${e.id}">
              <div class="emotion-art">${Art.renderArt(e)}</div>
              <span>${esc(e.label)}</span>
            </button>`
            )
            .join('')}
        </div>

        <div class="note-box">💡 ${esc(emo.note)}</div>

        <h2 style="margin:0 0 12px;font-size:20px;font-weight:900">Bước 2: Chọn 1 câu nói hay (thay cho "con đi ngủ")</h2>
        <div class="replace-grid">
          ${emo.replacements
            .map(
              (r, i) => `
            <button class="replace-card" data-speak-replace="${i}">
              <span class="rep-ico">${r.icon}</span>
              <span>"${esc(r.text)}"</span>
            </button>`
            )
            .join('')}
        </div>

        <div style="margin-bottom:20px;">
          <button class="btn-primary btn-calm" data-action="reward-calm-phrase">
            ⭐ ${esc(childName())} nói được câu thay thế rồi! (+1 ⭐)
          </button>
        </div>

        <h2 style="margin:0 0 12px;font-size:20px;font-weight:900">Bước 3: Thổi bong bóng hạ nhiệt cùng bố mẹ</h2>
        <div class="breath-box">
          <div class="breath-orb-wrap">
            <div class="breath-orb ${ui.breathPhaseClass}" id="breathOrb">
              <span style="font-size:32px">🎈</span>
              <span id="breathOrbText">${esc(ui.breathPhaseText)}</span>
            </div>
          </div>
          <div style="max-width:420px;">
            <p style="font-size:17px;font-weight:800;margin:0 0 10px;">
              Bố mẹ hít vào chậm cùng ${esc(childName())} khi bóng phồng to, rồi thổi "phù" thật dài khi bóng nhỏ lại nhé.
            </p>
            <div style="display:flex;gap:8px;margin-bottom:14px;flex-wrap:wrap;">
              <button class="mini-pick" style="${ui.breathCyclesTotal === 3 ? 'background:var(--c-calm);color:#fff;border-color:var(--c-calm);' : ''}" data-breath-count="3">3 nhịp thở</button>
              <button class="mini-pick" style="${ui.breathCyclesTotal === 5 ? 'background:var(--c-calm);color:#fff;border-color:var(--c-calm);' : ''}" data-breath-count="5">5 nhịp thở</button>
              <span class="mini-pick" style="border:none;background:transparent;">Đã thở: ${ui.breathCyclesDone}/${ui.breathCyclesTotal}</span>
            </div>
            <button class="btn-primary btn-lg btn-calm" data-action="toggle-breath">
              ${ui.breathRunning ? '⏹️ Dừng lại' : '🎈 Bắt đầu thổi bong bóng'}
            </button>
          </div>
        </div>
      </div>
    `;
  }

  function renderStrongHands() {
    return `
      <div class="panel">
        <div class="note-box">
          🖐️ <strong>Chuyển hướng hành vi bẻ gãy, xé giấy &amp; tăng lực tay:</strong> Cho ${esc(childName())} chọn 1 trò Đôi Tay Khỏe an toàn mỗi ngày 10–15 phút để xả nhu cầu cảm giác mạnh ở tay và giúp cơ ngón tay khỏe hơn.
        </div>

        <div class="hands-grid">
          ${D.strongHandsActivities
            .map(
              (a) => `
            <div class="hand-card" style="background:${a.color}44;">
              <div class="hand-head">
                <div class="hand-art">${Art.renderArt(a)}</div>
                <div>
                  <h3 class="hand-title">${esc(a.title)}</h3>
                  <div class="hand-tag">${esc(a.tag)}</div>
                </div>
              </div>
              <p class="hand-desc">${esc(a.desc)}</p>
              <div class="hand-actions">
                <button class="btn-outline" style="flex:1;min-height:46px;padding:8px 12px;font-size:14px;" data-speak-hand="${a.id}">
                  🔊 Mời ${esc(childName())}
                </button>
                <button class="btn-primary btn-calm" style="flex:1;min-height:46px;padding:8px 12px;font-size:14px;" data-reward-hand="${a.id}">
                  ⭐ Xong (+1)
                </button>
              </div>
            </div>`
            )
            .join('')}
        </div>
      </div>
    `;
  }

  function renderTeacchBoard() {
    const t = S.getState().teacch;
    const nowTask = D.teacchTasks.find((x) => x.id === t.nowId) || D.teacchTasks[0];
    const nextTask = D.teacchTasks.find((x) => x.id === t.nextId) || D.teacchTasks[10];
    const minsLeft = Math.ceil(ui.teacchSecondsLeft / 60);

    return `
      <div class="panel">
        <div class="note-box">
          📋 <strong>Bảng "Bây giờ – Tiếp theo – Xong rồi" (TEACCH):</strong> Đặt 1 việc cần làm vào ô <strong>Bây giờ</strong> và 1 việc ${esc(childName())} thích vào ô <strong>Tiếp theo</strong> để chuyển việc thật êm ái.
        </div>

        <div class="teacch-board">
          <div class="teacch-box now-box">
            <span class="step-badge b1">1. BÂY GIỜ</span>
            <div class="teacch-art">${Art.renderArt(nowTask)}</div>
            <div class="teacch-name">${esc(nowTask.label)}</div>
            <select id="teacchNowSelect" style="width:100%;max-width:260px;padding:10px 12px;border-radius:12px;border:2px solid var(--c-sentence-border);font-weight:800;font-size:15px;">
              ${D.teacchTasks
                .map((x) => `<option value="${x.id}" ${x.id === nowTask.id ? 'selected' : ''}>${x.icon} ${esc(x.label)}</option>`)
                .join('')}
            </select>
          </div>

          <div class="teacch-arrow">➜</div>

          <div class="teacch-box next-box">
            <span class="step-badge b3">2. TIẾP THEO</span>
            <div class="teacch-art">${Art.renderArt(nextTask)}</div>
            <div class="teacch-name">${esc(nextTask.label)}</div>
            <select id="teacchNextSelect" style="width:100%;max-width:260px;padding:10px 12px;border-radius:12px;border:2px solid var(--c-vocab-border);font-weight:800;font-size:15px;">
              ${D.teacchTasks
                .map((x) => `<option value="${x.id}" ${x.id === nextTask.id ? 'selected' : ''}>${x.icon} ${esc(x.label)}</option>`)
                .join('')}
            </select>
          </div>
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;padding:16px 20px;border-radius:20px;background:var(--bg-page);border:2px solid var(--border-soft);margin-bottom:16px;">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <strong>⏱️ Hẹn giờ chuyển việc:</strong>
            ${[2, 5, 10, 15]
              .map(
                (m) => `
              <button class="mini-pick" style="${t.minutes === m ? 'background:var(--c-calm);color:#fff;border-color:var(--c-calm);' : ''}" data-teacch-min="${m}">${m} phút</button>`
              )
              .join('')}
            <span style="font-size:19px;font-weight:900;color:var(--c-calm);margin-left:6px;" id="teacchTimerLabel">
              ${ui.teacchSecondsLeft === 0 ? '⏰ Hết giờ rồi!' : `Còn ${minsLeft} phút`}
            </span>
          </div>
          <div style="display:flex;gap:8px;">
            <button class="btn-outline" style="min-height:46px" data-action="teacch-timer-toggle">
              ${ui.teacchRunning ? '⏸️ Tạm dừng' : '▶️ Chạy giờ'}
            </button>
          </div>
        </div>

        <div style="display:flex;gap:12px;flex-wrap:wrap;">
          <button class="btn-primary btn-lg" style="--accent:var(--c-sentence)" data-action="teacch-speak">
            🔊 Đọc lịch cho ${esc(childName())}
          </button>
          <button class="btn-primary btn-lg btn-success" data-action="teacch-done">
            ✅ Xong rồi! Chuyển sang Tiếp theo (+1 ⭐)
          </button>
        </div>
      </div>
    `;
  }

  /* ============================================================
     7. MOVEMENT 30-MINUTE WORKOUT VIEW (MỤC 6)
     ============================================================ */
  function formatMMSS(sec) {
    const s = Math.max(0, sec | 0);
    const mm = String(Math.floor(s / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  }

  function renderMovementView() {
    const plan = D.movementPlans.find((p) => p.id === ui.movePlanId) || D.movementPlans[0];
    const stIdx = Math.max(0, Math.min(plan.stations.length - 1, ui.moveStationIdx));
    const st = plan.stations[stIdx];

    const totalMins = plan.stations.reduce((acc, x) => acc + x.minutes, 0);
    const doneStations = plan.stations.filter((_, i) => !!ui.moveDoneMap[`${plan.id}_${i}`]);
    const doneMins = doneStations.reduce((acc, x) => acc + x.minutes, 0);
    const progressPct = Math.round((doneMins / totalMins) * 100);

    const stTotalSec = st.minutes * 60;
    const ratio = stTotalSec > 0 ? Math.max(0, ui.moveSecondsLeft / stTotalSec) : 0;
    const radius = 78;
    const circ = 2 * Math.PI * radius;
    const offset = circ * (1 - ratio);

    return `
      <div class="section-header">
        <div>
          <h1 class="section-title" style="color:var(--c-move)">🏃 Bài Tập Vận Động Điều Hòa Cảm Giác (30 Phút/Buổi)</h1>
          <p class="section-sub">5 giáo án xoay vòng cả tuần — mỗi buổi <strong>${totalMins} phút</strong> chia thành 6 chặng vui vừa sức trẻ 3–4 tuổi (khởi động → vận động thô → thăng bằng → lực tay → thư giãn).</p>
        </div>
      </div>

      <div class="move-plan-grid">
        ${D.movementPlans
          .map(
            (p) => `
          <button class="move-plan-btn ${p.id === plan.id ? 'active' : ''}" data-pick-move-plan="${p.id}">
            <span class="move-plan-tag">${esc(p.dayTag)}</span>
            <span class="move-plan-title">${esc(p.title)}</span>
          </button>`
          )
          .join('')}
      </div>

      <div class="panel">
        <div class="note-box" style="margin-bottom:14px;">
          🎯 <strong>Mục tiêu ${esc(plan.dayTag)} — ${esc(plan.title)}:</strong> ${esc(plan.goal)}<br/>
          🧺 <strong>Dụng cụ sẵn có tại nhà:</strong> ${esc(plan.gear)}
        </div>

        <div class="move-progress-wrap">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;font-weight:900;font-size:15.5px;">
            <span>⏱️ Tiến độ buổi tập: <strong style="color:var(--c-move)">${doneMins} / ${totalMins} phút</strong> (${doneStations.length}/${plan.stations.length} chặng)</span>
            <button class="mini-pick" data-action="move-reset-plan">↺ Tập lại từ Chặng 1</button>
          </div>
          <div class="move-progress-bar">
            <div class="move-progress-fill" style="width:${progressPct}%"></div>
          </div>
        </div>

        <div class="move-player" style="background:linear-gradient(145deg, ${plan.color}, #ffffff);border-color:${plan.accent}55;">
          <div class="move-player-left">
            <div class="move-player-art">${Art.renderArt(st)}</div>
            <div style="flex:1;min-width:220px;">
              <span class="w-pill" style="background:${plan.accent};margin-bottom:8px;">
                Chặng ${stIdx + 1}/6 · ${st.minutes} phút · ${esc(st.tag)}
              </span>
              <h2 style="margin:0 0 8px;font-size:23px;font-weight:900;color:var(--text-main)">${esc(st.title)}</h2>
              <p style="margin:0 0 10px;font-size:15.5px;font-weight:700;color:#37474f;">
                <strong>Hướng dẫn cho bố mẹ:</strong> ${esc(personalize(st.guide))}
              </p>
              <p style="margin:0 0 14px;font-size:15.5px;font-weight:800;color:${plan.accent};">
                💬 "${esc(personalize(st.cheer))}"
              </p>
              <div style="display:flex;gap:10px;flex-wrap:wrap;">
                <button class="btn-outline" data-action="move-speak-station">🔊 Nghe cô Huyền hướng dẫn</button>
                <button class="btn-primary btn-success" data-action="move-complete-station">
                  ✅ Xong chặng ${stIdx + 1} (+1 ⭐)
                </button>
              </div>
            </div>
          </div>

          <div class="visual-timer-box" style="padding:16px;">
            <div style="font-size:15px;font-weight:900;color:${plan.accent}">Đồng hồ Chặng ${stIdx + 1} (${st.minutes} phút)</div>
            <div class="timer-ring-wrap" style="width:176px;height:176px;margin:8px 0 10px;">
              <svg viewBox="0 0 190 190" style="width:176px;height:176px;">
                <circle cx="95" cy="95" r="${radius}" fill="none" stroke="#e4efed" stroke-width="15"></circle>
                <circle cx="95" cy="95" r="${radius}" fill="none" stroke="${plan.accent}" stroke-width="15"
                  stroke-linecap="round"
                  stroke-dasharray="${circ}"
                  stroke-dashoffset="${offset}"
                  id="moveTimerCircle"
                  style="transition: stroke-dashoffset 0.8s linear"></circle>
              </svg>
              <div class="timer-center">
                <div class="timer-min-label" id="moveTimerLabel" style="font-size:30px;">${formatMMSS(ui.moveSecondsLeft)}</div>
                <div class="timer-sub-label" id="moveTimerState">${ui.moveRunning ? 'Đang tập vui' : 'Sẵn sàng'}</div>
              </div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;">
              <button class="btn-primary btn-move" style="--accent:${plan.accent}" data-action="move-timer-toggle">
                ${ui.moveRunning ? '⏸️ Tạm dừng' : '▶️ Bắt đầu chặng'}
              </button>
              <button class="btn-soft" data-action="move-timer-reset">↺ Đặt lại</button>
            </div>
          </div>
        </div>

        <h3 style="margin:0 0 10px;font-size:18px;font-weight:900">📋 Lịch trình 6 chặng của buổi tập (Tổng 30 phút)</h3>
        <div class="move-stations-grid">
          ${plan.stations
            .map((item, idx) => {
              const isDone = !!ui.moveDoneMap[`${plan.id}_${idx}`];
              const isCur = idx === stIdx;
              return `
                <button class="move-station-card ${isDone ? 'done' : ''} ${isCur ? 'current' : ''}" data-pick-move-station="${idx}">
                  <div class="move-st-art">${Art.renderArt(item)}</div>
                  <div style="flex:1;min-width:0;">
                    <div style="font-size:12.5px;font-weight:900;color:${isDone ? '#1b5e20' : plan.accent};">
                      ${isDone ? '✅ Đã xong' : `Chặng ${idx + 1}`} · ${item.minutes} phút
                    </div>
                    <div style="font-size:15px;font-weight:900;color:var(--text-main);line-height:1.25;">${esc(item.title)}</div>
                    <div style="font-size:12.5px;font-weight:700;color:var(--text-muted);">${esc(item.tag)}</div>
                  </div>
                </button>`;
            })
            .join('')}
        </div>
      </div>
    `;
  }

  /* ============================================================
     EVENT BINDING
     ============================================================ */
  function bindStageEvents() {
    const stage = document.getElementById('mainStage');

    stage.querySelectorAll('[data-go-view]').forEach((el) => {
      el.addEventListener('click', () => {
        Sp.playSoftTap();
        setView(el.dataset.goView, el.dataset.goTab || null);
      });
    });

    const greetBtn = stage.querySelector('[data-action="greet-child"]');
    if (greetBtn) {
      greetBtn.addEventListener('click', () => {
        Sp.speak(`Chào ${childName()} ngoan! Hôm nay mình cùng chơi và học từng chút một thật vui nhé!`);
      });
    }

    // ---- Jobs 5W ----
    stage.querySelectorAll('[data-job-photo-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.jobPhotoMode = btn.dataset.jobPhotoMode;
        if (ui.jobsTab === 'quiz5w' && ui.quiz5wCurrent) {
          build5WQuizQuestion(false);
        }
        renderMain();
      });
    });

    stage.querySelectorAll('[data-job-group]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.jobGroupFilter = btn.dataset.jobGroup;
        Sp.playSoftTap();
        renderMain();
      });
    });

    stage.querySelectorAll('[data-jobs-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.jobsTab = btn.dataset.jobsTab;
        if (ui.jobsTab === 'quiz5w') build5WQuizQuestion(true);
        renderMain();
      });
    });

    stage.querySelectorAll('[data-pick-job]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.selectedJobId = btn.dataset.pickJob;
        ui.activeWKey = '';
        const job = D.jobs5W.find((j) => j.id === ui.selectedJobId);
        Sp.playSoftTap();
        if (job) Sp.speak(job.name);
        renderMain();
      });
    });

    stage.querySelectorAll('[data-job-speak-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.jobSpeakMode = btn.dataset.jobSpeakMode;
        renderMain();
      });
    });

    stage.querySelectorAll('[data-speak-w]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.speakW;
        const job = D.jobs5W.find((j) => j.id === ui.selectedJobId) || D.jobs5W[0];
        const info = job[key];
        ui.activeWKey = key;
        renderMain();
        const phrase = ui.jobSpeakMode === 'q_only' ? info.q : `${info.q} ${info.a}`;
        Sp.speak(phrase);
      });
    });

    const btnAll5W = stage.querySelector('[data-action="speak-all-5w"]');
    if (btnAll5W) {
      btnAll5W.addEventListener('click', () => {
        const job = D.jobs5W.find((j) => j.id === ui.selectedJobId) || D.jobs5W[0];
        const items = W_META.map((m) =>
          ui.jobSpeakMode === 'q_only' ? job[m.key].q : `${job[m.key].q} ${job[m.key].a}`
        );
        Sp.speakSequence(items, (idx) => {
          ui.activeWKey = idx >= 0 ? W_META[idx].key : '';
          document.querySelectorAll('#fivewGrid .fivew-card').forEach((el, i) => {
            el.classList.toggle('speaking', i === idx);
          });
        });
      });
    }

    const btnRewJob = stage.querySelector('[data-action="reward-job-5w"]');
    if (btnRewJob) {
      btnRewJob.addEventListener('click', () => {
        const job = D.jobs5W.find((j) => j.id === ui.selectedJobId) || D.jobs5W[0];
        rewardStar('jobs5w', `Trả lời 5W: ${job.name}`, 1, true);
      });
    }

    stage.querySelectorAll('[data-q5w-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.quiz5wFilter = btn.dataset.q5wFilter;
        build5WQuizQuestion(true);
        renderMain();
      });
    });

    stage.querySelectorAll('[data-q5w-pick]').forEach((btn) => {
      bindTap(btn, async () => {
        if (ui.quiz5wLocked || !ui.quiz5wCurrent) return;
        const opt = ui.quiz5wCurrent.options.find((o) => o.id === btn.dataset.q5wPick);
        if (!opt || ui.quiz5wDimmed.has(opt.id)) return;
        if (opt.isCorrect) {
          const myToken = ++ui.quizRoundToken;
          ui.quiz5wLocked = true;
          btn.classList.add('correct');
          rewardStar('jobs5w', `Đố vui 5W: ${ui.quiz5wCurrent.job.name}`, 1, false);
          clearTimeout(ui.quiz5wAutoTimer);
          await Sp.speak(opt.answerSpeak);
          if (ui.quizRoundToken !== myToken) return;
          ui.quiz5wAutoTimer = setTimeout(() => {
            if (ui.quizRoundToken !== myToken) return;
            if (ui.view === 'jobs5w' && ui.jobsTab === 'quiz5w') {
              build5WQuizQuestion(true);
              renderMain();
            }
          }, 1800);
        } else {
          ui.quiz5wDimmed.add(opt.id);
          btn.classList.add('dimmed', 'wrong-nudge');
          Sp.speak(`Mình suy nghĩ thêm một chút nhé! ${ui.quiz5wCurrent.promptText}`);
        }
      });
    });

    const btnQ5wRep = stage.querySelector('[data-action="q5w-repeat"]');
    if (btnQ5wRep && ui.quiz5wCurrent) {
      btnQ5wRep.addEventListener('click', () => Sp.speak(ui.quiz5wCurrent.promptText));
    }

    const btnQ5wNext = stage.querySelector('[data-action="q5w-next"]');
    if (btnQ5wNext) {
      btnQ5wNext.addEventListener('click', () => {
        build5WQuizQuestion(true);
        renderMain();
      });
    }

    // ---- Sentence View ----
    stage.querySelectorAll('[data-sentence-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.sentenceTab = btn.dataset.sentenceTab;
        renderMain();
      });
    });

    stage.querySelectorAll('[data-pick-subject]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.selSubject = D.sentenceSubjects.find((x) => x.id === btn.dataset.pickSubject);
        Sp.playSoftTap();
        Sp.speak(ui.selSubject.text);
        renderMain();
      });
    });

    stage.querySelectorAll('[data-pick-verb]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.selVerb = D.sentenceVerbs.find((x) => x.id === btn.dataset.pickVerb);
        Sp.playSoftTap();
        Sp.speak(ui.selVerb.text);
        renderMain();
      });
    });

    stage.querySelectorAll('[data-pick-object]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.selObject = allSentenceObjects().find((x) => x.id === btn.dataset.pickObject);
        Sp.playSoftTap();
        Sp.speak(ui.selObject.text, { audioData: ui.selObject.audioData });
        renderMain();
      });
    });

    stage.querySelectorAll('[data-obj-group]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.sentenceObjGroup = btn.dataset.objGroup;
        renderMain();
      });
    });

    const btnSlow = stage.querySelector('[data-action="speak-sentence-slow"]');
    if (btnSlow) {
      btnSlow.addEventListener('click', () => {
        const parts = [ui.selSubject, ui.selVerb, ui.selObject].filter(Boolean);
        if (!parts.length) return;
        Sp.speakSequence(
          parts.map((p) => ({ text: p.text, audioData: p.audioData })),
          (idx) => {
            document.querySelectorAll('#sentenceSlots .slot-chip').forEach((el, i) => {
              el.classList.toggle('speaking', i === idx);
            });
          }
        );
      });
    }

    const btnFull = stage.querySelector('[data-action="speak-sentence-full"]');
    if (btnFull) {
      btnFull.addEventListener('click', () => {
        const txt = [ui.selSubject?.text, ui.selVerb?.text, ui.selObject?.text].filter(Boolean).join(' ');
        if (txt) Sp.speak(txt);
      });
    }

    const btnRewSent = stage.querySelector('[data-action="reward-sentence"]');
    if (btnRewSent) {
      btnRewSent.addEventListener('click', () => {
        const txt = [ui.selSubject?.text, ui.selVerb?.text, ui.selObject?.text].filter(Boolean).join(' ');
        rewardStar('sentence', `Nói câu: ${txt || 'câu đầy đủ'}`, 1, true);
      });
    }

    const btnClearSent = stage.querySelector('[data-action="clear-sentence"]');
    if (btnClearSent) {
      btnClearSent.addEventListener('click', () => {
        ui.selSubject = null;
        ui.selVerb = null;
        ui.selObject = null;
        renderMain();
      });
    }

    stage.querySelectorAll('[data-speak-starter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ex = D.shortToFullExamples[Number(btn.dataset.speakStarter)];
        Sp.playSoftTap();
        Sp.speak(ex.full);
      });
    });

    const btnRewStarter = stage.querySelector('[data-action="reward-sentence-starter"]');
    if (btnRewStarter) {
      btnRewStarter.addEventListener('click', () => {
        rewardStar('sentence', 'Luyện nói đủ câu thay nói tắt', 1, true);
      });
    }

    // ---- Vocab & Story ----
    stage.querySelectorAll('[data-vocab-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (ui.childLocked) return;
        ui.vocabTab = btn.dataset.vocabTab;
        if (ui.vocabTab === 'quiz') setupQuizQuestion(true);
        renderMain();
      });
    });

    stage.querySelectorAll('[data-vocab-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.vocabCategory = btn.dataset.vocabCat;
        const list =
          ui.vocabCategory === 'all'
            ? allVocabCards()
            : allVocabCards().filter((c) => c.category === ui.vocabCategory);
        if (list.length) ui.spotlightCard = list[0];
        renderMain();
      });
    });

    stage.querySelectorAll('[data-vocab-card]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const card = allVocabCards().find((c) => c.id === btn.dataset.vocabCard);
        if (!card) return;
        ui.spotlightCard = card;
        Sp.playSoftTap();
        Sp.speak(card.word, { audioData: card.audioData });
        renderMain();
      });
    });

    const btnSpotWord = stage.querySelector('[data-action="speak-spot-word"]');
    if (btnSpotWord && ui.spotlightCard) {
      btnSpotWord.addEventListener('click', () => {
        Sp.speak(ui.spotlightCard.word, { audioData: ui.spotlightCard.audioData });
      });
    }

    const btnSpotSent = stage.querySelector('[data-action="speak-spot-sentence"]');
    if (btnSpotSent && ui.spotlightCard) {
      btnSpotSent.addEventListener('click', () => Sp.speak(ui.spotlightCard.sentence));
    }

    const btnRewVocab = stage.querySelector('[data-action="reward-vocab"]');
    if (btnRewVocab && ui.spotlightCard) {
      btnRewVocab.addEventListener('click', () => {
        rewardStar('vocab', `Học từ: ${ui.spotlightCard.word}`, 1, false);
        Sp.speak(`${childName()} giỏi lắm! ${ui.spotlightCard.word}!`);
      });
    }

    stage.querySelectorAll('[data-quiz-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (ui.childLocked) return;
        ui.quizMode = btn.dataset.quizMode;
        ui.quizLastKey = '';
        setupQuizQuestion(true);
        renderMain();
      });
    });

    const btnLockChild = stage.querySelector('[data-action="lock-child-mode"]');
    if (btnLockChild) {
      btnLockChild.addEventListener('click', () => {
        ui.childLocked = true;
        Sp.playSoftTap();
        syncChrome();
        renderMain();
        showToast('🔒 Đã khóa bé trong trò chơi này! Giữ 1,5 giây nút Mở khóa để đổi trò khác.');
      });
    }

    const btnChildUnlock = stage.querySelector('#btnChildUnlockHold');
    const progChildUnlock = stage.querySelector('#childUnlockProgress');
    if (btnChildUnlock && progChildUnlock) {
      let startTime = 0;
      let rafId = null;
      const HOLD_MS = 1500;
      const cancelHold = () => {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = null;
        progChildUnlock.style.width = '0%';
      };
      const startHold = (e) => {
        e.preventDefault();
        startTime = performance.now();
        const tick = (now) => {
          const pct = Math.min(100, ((now - startTime) / HOLD_MS) * 100);
          progChildUnlock.style.width = `${pct}%`;
          if (pct >= 100) {
            cancelHold();
            ui.childLocked = false;
            Sp.playSoftTap();
            syncChrome();
            renderMain();
            showToast('🔓 Đã mở khóa! Bố mẹ có thể chọn trò chơi khác.');
            return;
          }
          rafId = requestAnimationFrame(tick);
        };
        rafId = requestAnimationFrame(tick);
      };
      btnChildUnlock.addEventListener('mousedown', startHold);
      btnChildUnlock.addEventListener('touchstart', startHold, { passive: false });
      ['mouseup', 'mouseleave', 'touchend', 'touchcancel'].forEach((ev) => {
        btnChildUnlock.addEventListener(ev, cancelHold);
      });
      btnChildUnlock.addEventListener('click', () => {
        showToast('Bố mẹ nhấn GIỮ nút "🔓 Giữ 1,5s để đổi trò" để mở khóa nhé!');
      });
    }

    stage.querySelectorAll('[data-riddle-group]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (ui.childLocked) return;
        ui.riddleGroup = btn.dataset.riddleGroup;
        ui.quizLastKey = '';
        setupQuizQuestion(true);
        renderMain();
      });
    });

    stage.querySelectorAll('[data-quiz-count]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (ui.childLocked) return;
        ui.quizChoiceCount = Number(btn.dataset.quizCount);
        setupQuizQuestion(true);
        renderMain();
      });
    });

    const quizCatSel = stage.querySelector('#quizCatSelect');
    if (quizCatSel) {
      quizCatSel.addEventListener('change', () => {
        if (ui.childLocked) return;
        ui.quizCategory = quizCatSel.value;
        setupQuizQuestion(true);
        renderMain();
      });
    }

    stage.querySelectorAll('[data-quiz-pick]').forEach((btn) => {
      bindTap(btn, async () => {
        if (ui.quizLocked || !ui.quizTarget) return;
        const pickedId = btn.dataset.quizPick;
        if (ui.quizDimmed.has(pickedId)) return;
        if (pickedId === ui.quizTarget.id) {
          const myToken = ++ui.quizRoundToken;
          const speakText = ui.quizCorrectSpeak || `Đúng rồi! Đây là ${ui.quizTarget.word}! ${childName()} giỏi quá!`;
          ui.quizLocked = true;
          ui.quizCorrectId = pickedId;
          ui.quizAnswerBanner = speakText;
          rewardStar('vocab', ui.quizStarLabel || `Tìm đúng hình: ${ui.quizTarget.word}`, 1, false);
          renderMain();
          clearTimeout(ui.quizAutoNextTimer);
          clearTimeout(ui.quiz5wAutoTimer);
          await Sp.speak(speakText);
          if (ui.quizRoundToken !== myToken) return;
          ui.quizAutoNextTimer = setTimeout(() => {
            if (ui.quizRoundToken !== myToken) return;
            if (ui.view === 'vocab' && ui.vocabTab === 'quiz') {
              setupQuizQuestion(true);
              renderMain();
            }
          }, 1800);
        } else {
          ui.quizDimmed.add(pickedId);
          btn.classList.add('dimmed', 'wrong-nudge');
          if (ui.quizWrongToast) showToast(ui.quizWrongToast);
          if (ui.quizMode === 'find') {
            Sp.speak(`Mình nhìn kỹ lại nhé! Đâu là ${ui.quizTarget.word} nào?`);
          } else if (ui.quizPromptSpeak) {
            Sp.speak(ui.quizPromptSpeak);
          }
        }
      });
    });

    const sortPresetSel = stage.querySelector('#sortPresetSelect');
    if (sortPresetSel) {
      sortPresetSel.addEventListener('change', () => {
        if (ui.childLocked) return;
        ui.sortPresetId = sortPresetSel.value;
        setupQuizQuestion(true);
        renderMain();
      });
    }

    stage.querySelectorAll('[data-sort-quick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (ui.childLocked) return;
        ui.sortPresetId = btn.dataset.sortQuick;
        setupQuizQuestion(true);
        renderMain();
      });
    });

    const btnSortCard = stage.querySelector('[data-action="sort-speak-card"]');
    if (btnSortCard) {
      bindTap(btnSortCard, () => {
        const curr = ui.sortQueue[ui.sortIdx];
        if (curr) Sp.speak(curr.card.word);
      });
    }

    stage.querySelectorAll('[data-sort-basket]').forEach((btn) => {
      bindTap(btn, async () => {
        if (ui.sortLocked || ui.sortIdx >= ui.sortQueue.length) return;
        const curr = ui.sortQueue[ui.sortIdx];
        if (!curr) return;
        const pickedGroupId = btn.dataset.sortBasket;
        const targetGroup = ui.sortGroupsActive.find((g) => g.id === curr.groupId);
        if (!targetGroup) return;

        if (pickedGroupId === curr.groupId) {
          const myToken = ++ui.quizRoundToken;
          const speakText = `Đúng rồi! ${curr.card.word} là ${targetGroup.name}!`;
          ui.sortLocked = true;
          if (!ui.sortPlaced[pickedGroupId]) ui.sortPlaced[pickedGroupId] = [];
          ui.sortPlaced[pickedGroupId].push(curr.card);
          ui.sortLastCorrectGroupId = pickedGroupId;
          ui.quizAnswerBanner = speakText;
          Sp.playGentleChime();
          showToast(`✅ ${speakText}`);
          renderMain();

          clearTimeout(ui.quizAutoNextTimer);
          await Sp.speak(speakText);
          if (ui.quizRoundToken !== myToken) return;
          ui.quizAutoNextTimer = setTimeout(() => {
            if (ui.quizRoundToken !== myToken) return;
            if (ui.view !== 'vocab' || ui.vocabTab !== 'quiz' || ui.quizMode !== 'sort') return;
            ui.sortIdx += 1;
            ui.sortLocked = false;
            ui.sortLastCorrectGroupId = '';
            ui.quizAnswerBanner = '';
            if (ui.sortIdx >= ui.sortQueue.length) {
              ui.quizPromptSpeak = '';
              rewardStar('vocab', ui.quizStarLabel || 'Xếp đúng hình vào giỏ nhóm', 2, true);
              renderMain();
            } else {
              const next = ui.sortQueue[ui.sortIdx];
              ui.quizTarget = next.card;
              ui.quizPromptSpeak = `${next.card.word} thuộc nhóm nào?`;
              Sp.speak(ui.quizPromptSpeak);
              renderMain();
            }
          }, 1600);
        } else {
          btn.classList.remove('wrong-nudge');
          void btn.offsetWidth;
          btn.classList.add('wrong-nudge');
          showToast(`Gợi ý: ${targetGroup.name} — ${targetGroup.rule}`);
          Sp.speak(`Gợi ý nhé: ${targetGroup.rule}!`);
        }
      });
    });

    stage.querySelectorAll('[data-peek-tile]').forEach((btn) => {
      bindTap(btn, () => {
        const idx = Number(btn.dataset.peekTile);
        if (ui.peekRevealed || ui.peekOpened.has(idx)) return;
        ui.peekOpened.add(idx);
        Sp.playSoftTap();
        if (ui.peekOpened.size >= 4) {
          ui.peekRevealed = true;
          if (ui.quizTarget) {
            Sp.speak(`${ui.quizTarget.word}. ${ui.quizTarget.sentence}`);
          }
        }
        renderMain();
      });
    });

    const btnPeekReveal = stage.querySelector('[data-action="peek-reveal"]');
    if (btnPeekReveal && ui.quizTarget) {
      btnPeekReveal.addEventListener('click', () => {
        ui.peekRevealed = true;
        [0, 1, 2, 3].forEach((i) => ui.peekOpened.add(i));
        Sp.speak(`${ui.quizTarget.word}. ${ui.quizTarget.sentence}`);
        renderMain();
      });
    }

    const btnPeekReward = stage.querySelector('[data-action="peek-reward"]');
    if (btnPeekReward && ui.quizTarget) {
      btnPeekReward.addEventListener('click', async () => {
        if (ui.peekRewarded) return;
        const myToken = ++ui.quizRoundToken;
        ui.peekRewarded = true;
        ui.peekRevealed = true;
        [0, 1, 2, 3].forEach((i) => ui.peekOpened.add(i));
        rewardStar('vocab', ui.quizStarLabel || `Lật ô đoán hình: ${ui.quizTarget.word}`, 1, false);
        renderMain();
        clearTimeout(ui.quizAutoNextTimer);
        await Sp.speak(`Đúng rồi! Đây là ${ui.quizTarget.word}! ${childName()} giỏi quá!`);
        if (ui.quizRoundToken !== myToken) return;
        ui.quizAutoNextTimer = setTimeout(() => {
          if (ui.quizRoundToken !== myToken) return;
          if (ui.view === 'vocab' && ui.vocabTab === 'quiz' && ui.quizMode === 'peek') {
            setupQuizQuestion(true);
            renderMain();
          }
        }, 1600);
      });
    }

    const btnQuizRep = stage.querySelector('[data-action="quiz-repeat"]');
    if (btnQuizRep && ui.quizPromptSpeak) {
      btnQuizRep.addEventListener('click', () => {
        Sp.speak(ui.quizPromptSpeak);
      });
    }

    const btnQuizNext = stage.querySelector('[data-action="quiz-next"]');
    if (btnQuizNext) {
      btnQuizNext.addEventListener('click', () => {
        setupQuizQuestion(true);
        renderMain();
      });
    }

    stage.querySelectorAll('[data-pick-story]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.storyId = btn.dataset.pickStory;
        ui.storyActiveIdx = -1;
        ui.storyShuffled = [];
        ui.storyPickedOrder = [];
        renderMain();
      });
    });

    stage.querySelectorAll('[data-story-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.storyMode = btn.dataset.storyMode;
        ui.storyActiveIdx = -1;
        ui.storyShuffled = [];
        ui.storyPickedOrder = [];
        renderMain();
      });
    });

    stage.querySelectorAll('[data-speak-story-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.speakStoryStep);
        const st = allStories().find((s) => s.id === ui.storyId);
        if (!st) return;
        ui.storyActiveIdx = idx;
        renderMain();
        const step = st.steps[idx];
        Sp.speak(`${step.cue}. ${personalize(step.text)}`);
      });
    });

    const btnWholeStory = stage.querySelector('[data-action="speak-whole-story"]');
    if (btnWholeStory) {
      btnWholeStory.addEventListener('click', () => {
        const st = allStories().find((s) => s.id === ui.storyId);
        if (!st) return;
        Sp.speakSequence(
          st.steps.map((step) => `${step.cue}. ${personalize(step.text)}`),
          (idx) => {
            ui.storyActiveIdx = idx;
            document.querySelectorAll('.story-frame').forEach((el, i) => {
              el.classList.toggle('active-step', i === idx);
            });
          }
        );
      });
    }

    const btnRewStory = stage.querySelector('[data-action="reward-story"]');
    if (btnRewStory) {
      btnRewStory.addEventListener('click', () => {
        const st = allStories().find((s) => s.id === ui.storyId);
        rewardStar('story', `Kể chuyện: ${st ? st.title : '3 bước'}`, 1, true);
      });
    }

    const btnDelDiary = stage.querySelector('[data-delete-diary]');
    if (btnDelDiary) {
      btnDelDiary.addEventListener('click', () => {
        S.deleteDiary(btnDelDiary.dataset.deleteDiary);
        ui.storyId = D.stories[0].id;
        showToast('Đã xóa trang nhật ký.');
        renderMain();
      });
    }

    stage.querySelectorAll('[data-order-pick]').forEach((btn) => {
      bindTap(btn, () => {
        const origIdx = Number(btn.dataset.orderPick);
        const expected = ui.storyPickedOrder.length;
        if (ui.storyPickedOrder.includes(origIdx)) return;
        if (origIdx === expected) {
          ui.storyPickedOrder.push(origIdx);
          Sp.playSoftTap();
          const st = allStories().find((s) => s.id === ui.storyId);
          const step = st.steps[origIdx];
          if (ui.storyPickedOrder.length === 3) {
            renderMain();
            rewardStar('story', `Xếp đúng truyện: ${st.title}`, 1, true);
          } else {
            Sp.speak(`Đúng rồi! ${step.cue}. ${personalize(step.text)}`);
            renderMain();
          }
        } else {
          Sp.speak('Chuyện này xảy ra sau nhé. Mình tìm xem việc nào làm trước nào!');
          showToast('Gợi ý: Mình chọn bước xảy ra trước nhé!');
        }
      });
    });

    const btnResetOrder = stage.querySelector('[data-action="reset-story-order"]');
    if (btnResetOrder) {
      btnResetOrder.addEventListener('click', () => {
        ui.storyShuffled = [];
        ui.storyPickedOrder = [];
        renderMain();
      });
    }

    const diaryTitleInput = stage.querySelector('#diaryTitleInput');
    if (diaryTitleInput) {
      diaryTitleInput.addEventListener('input', () => {
        ui.diaryDraft.title = diaryTitleInput.value;
      });
    }

    stage.querySelectorAll('[data-diary-text]').forEach((inp) => {
      inp.addEventListener('input', () => {
        ui.diaryDraft.steps[Number(inp.dataset.diaryText)].text = inp.value;
      });
    });

    stage.querySelectorAll('[data-diary-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.diaryPreset);
        ui.diaryDraft.steps[idx].icon = btn.dataset.evIco;
        ui.diaryDraft.steps[idx].image = btn.dataset.evImg || '';
        ui.diaryDraft.steps[idx].imageData = '';
        ui.diaryDraft.steps[idx].art = btn.dataset.evArt;
        ui.diaryDraft.steps[idx].text = btn.dataset.evText;
        Sp.playSoftTap();
        renderMain();
      });
    });

    stage.querySelectorAll('[data-diary-photo]').forEach((inp) => {
      inp.addEventListener('change', async () => {
        const file = inp.files && inp.files[0];
        if (!file) return;
        try {
          const dataUrl = await S.compressImageFile(file, 380);
          ui.diaryDraft.steps[Number(inp.dataset.diaryPhoto)].imageData = dataUrl;
          renderMain();
        } catch (e) {
          showToast('Không đọc được file ảnh này.');
        }
      });
    });

    const btnSaveDiary = stage.querySelector('[data-action="save-diary"]');
    if (btnSaveDiary) {
      btnSaveDiary.addEventListener('click', () => {
        const filled = ui.diaryDraft.steps.every((s) => s.text.trim().length > 0);
        if (!filled) {
          showToast('Bố mẹ hãy chọn hoặc nhập đủ 3 bước cho câu chuyện hôm nay nhé!');
          return;
        }
        const entry = {
          id: 'diary_' + Date.now(),
          date: S.todayStr(),
          title: (ui.diaryDraft.title || `Chuyện ngày ${S.todayStr()}`).trim(),
          steps: JSON.parse(JSON.stringify(ui.diaryDraft.steps)),
        };
        if (!S.saveDiary(entry)) {
          showToast('Bộ nhớ trình duyệt đã đầy, hãy xoá bớt ảnh cũ hoặc xuất sao lưu!');
          return;
        }
        ui.storyId = entry.id;
        ui.storyMode = 'tell';
        ui.vocabTab = 'story';
        ui.diaryDraft = {
          title: '',
          steps: [
            { icon: '🌅', image: 'assets/stories_real/st_morning_step1.jpg', art: 'bed', imageData: '', text: '' },
            { icon: '☀️', image: 'assets/diary_real/d_park.jpg', art: 'park', imageData: '', text: '' },
            { icon: '🌙', image: 'assets/vocab_real/v_om.jpg', art: 'hug', imageData: '', text: '' },
          ],
        };
        showToast('Đã lưu Nhật ký! Mở trang kể chuyện cho bé ngay.');
        renderMain();
      });
    }

    // ---- Self-care & Meal ----
    stage.querySelectorAll('[data-selfcare-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.selfcareTab = btn.dataset.selfcareTab;
        renderMain();
      });
    });

    stage.querySelectorAll('[data-meal-bites]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.mealTotalBites = Number(btn.dataset.mealBites);
        ui.mealDoneBites = [];
        renderMain();
      });
    });

    stage.querySelectorAll('[data-meal-reward]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.mealRewardId = btn.dataset.mealReward;
        Sp.playSoftTap();
        renderMain();
      });
    });

    stage.querySelectorAll('[data-toggle-bite]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.toggleBite);
        ui.mealDoneBites[idx] = !ui.mealDoneBites[idx];
        const doneCount = ui.mealDoneBites.filter(Boolean).length;
        const left = ui.mealTotalBites - doneCount;
        const reward = D.mealRewards.find((r) => r.id === ui.mealRewardId) || D.mealRewards[0];
        if (ui.mealDoneBites[idx]) {
          if (left === 0) {
            stopMealTimer();
            rewardStar('selfcare', 'Hoàn thành bữa ăn tập trung', 2, true);
            Sp.speak(`Hoan hô! ${childName()} ăn xong bữa rồi! Bây giờ đến giờ ${reward.label} nhé!`);
          } else {
            Sp.playGentleChime();
            Sp.speak(`${childName()} ăn ngoan lắm! Còn ${left} phần nhỏ nữa thôi nhé!`);
          }
        }
        renderMain();
      });
    });

    const btnMealResetBites = stage.querySelector('[data-action="meal-reset-bites"]');
    if (btnMealResetBites) {
      btnMealResetBites.addEventListener('click', () => {
        ui.mealDoneBites = [];
        renderMain();
      });
    }

    const btnMealAnnounce = stage.querySelector('[data-action="meal-announce"]');
    if (btnMealAnnounce) {
      btnMealAnnounce.addEventListener('click', () => {
        const reward = D.mealRewards.find((r) => r.id === ui.mealRewardId) || D.mealRewards[0];
        Sp.speak(`${childName()} ngồi ngay ngắn ăn hết ${ui.mealTotalBites} phần nhỏ. Xong rồi, tiếp theo con sẽ được ${reward.label} nhé!`);
      });
    }

    stage.querySelectorAll('[data-meal-min]').forEach((btn) => {
      btn.addEventListener('click', () => {
        stopMealTimer();
        ui.mealMinutes = Number(btn.dataset.mealMin);
        ui.mealSecondsLeft = ui.mealMinutes * 60;
        renderMain();
      });
    });

    const btnMealTimerToggle = stage.querySelector('[data-action="meal-timer-toggle"]');
    if (btnMealTimerToggle) {
      btnMealTimerToggle.addEventListener('click', () => {
        if (ui.mealRunning) {
          stopMealTimer();
        } else {
          if (ui.mealSecondsLeft <= 0) ui.mealSecondsLeft = ui.mealMinutes * 60;
          ui.mealRunning = true;
          ui.mealInterval = setInterval(() => {
            ui.mealSecondsLeft = Math.max(0, ui.mealSecondsLeft - 1);
            if (ui.mealSecondsLeft === 0) {
              stopMealTimer();
              Sp.playGentleChime();
              Sp.speak(`Hết giờ ăn rồi! Cảm ơn ${childName()} đã cố gắng ngồi ăn ngoan nhé!`);
              if (ui.view === 'selfcare' && ui.selfcareTab === 'meal') renderMain();
              return;
            }
            if (ui.view === 'selfcare' && ui.selfcareTab === 'meal') {
              const lbl = document.getElementById('mealTimerLabel');
              const ring = document.getElementById('mealTimerRing');
              if (lbl && ring) {
                const totalSec = ui.mealMinutes * 60;
                const ratio = totalSec > 0 ? Math.max(0, ui.mealSecondsLeft / totalSec) : 0;
                const circ = 2 * Math.PI * 80;
                lbl.textContent = `${Math.ceil(ui.mealSecondsLeft / 60)} phút`;
                ring.setAttribute('stroke-dashoffset', String(circ * (1 - ratio)));
              } else {
                renderMain();
              }
            }
          }, 1000);
        }
        renderMain();
      });
    }

    const btnMealTimerReset = stage.querySelector('[data-action="meal-timer-reset"]');
    if (btnMealTimerReset) {
      btnMealTimerReset.addEventListener('click', () => {
        stopMealTimer();
        ui.mealSecondsLeft = ui.mealMinutes * 60;
        renderMain();
      });
    }

    stage.querySelectorAll('[data-pick-routine]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.routineId = btn.dataset.pickRoutine;
        Sp.playSoftTap();
        renderMain();
      });
    });

    stage.querySelectorAll('[data-toggle-routine-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.toggleRoutineStep);
        const rt = D.routines.find((r) => r.id === ui.routineId);
        const key = `${rt.id}_${idx}`;
        if (ui.routineDoneSteps.has(key)) {
          ui.routineDoneSteps.delete(key);
        } else {
          ui.routineDoneSteps.add(key);
          Sp.playSoftTap();
          const st = rt.steps[idx];
          const doneAll = rt.steps.every((_, i) => ui.routineDoneSteps.has(`${rt.id}_${i}`));
          if (doneAll) {
            rewardStar('selfcare', `Tự lập: ${rt.name}`, 1, true);
          } else {
            Sp.speak(`Bước ${idx + 1}. ${st.title}. ${st.tip}`);
          }
        }
        renderMain();
      });
    });

    const btnResetRt = stage.querySelector('[data-action="reset-routine"]');
    if (btnResetRt) {
      btnResetRt.addEventListener('click', () => {
        const rt = D.routines.find((r) => r.id === ui.routineId);
        rt.steps.forEach((_, i) => ui.routineDoneSteps.delete(`${rt.id}_${i}`));
        renderMain();
      });
    }

    // ---- Calm & Strong Hands & TEACCH ----
    stage.querySelectorAll('[data-calm-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        stopBreathCycle(false);
        ui.calmTab = btn.dataset.calmTab;
        renderMain();
      });
    });

    stage.querySelectorAll('[data-pick-emotion]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.selectedEmotionId = btn.dataset.pickEmotion;
        const emo = D.emotions.find((e) => e.id === ui.selectedEmotionId);
        Sp.playSoftTap();
        Sp.speak(`${emo.label}. Mẹ hiểu rồi, con không cần nói con đi ngủ đâu, mình chọn câu nói hay nhé.`);
        renderMain();
      });
    });

    stage.querySelectorAll('[data-speak-replace]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const emo = D.emotions.find((e) => e.id === ui.selectedEmotionId);
        const rep = emo.replacements[Number(btn.dataset.speakReplace)];
        Sp.playSoftTap();
        Sp.speak(rep.text);
      });
    });

    const btnRewCalm = stage.querySelector('[data-action="reward-calm-phrase"]');
    if (btnRewCalm) {
      btnRewCalm.addEventListener('click', () => {
        rewardStar('calm', 'Nói câu diễn đạt cảm xúc thay vì dỗi', 1, true);
      });
    }

    stage.querySelectorAll('[data-breath-count]').forEach((btn) => {
      btn.addEventListener('click', () => {
        stopBreathCycle(false);
        ui.breathCyclesTotal = Number(btn.dataset.breathCount);
        ui.breathCyclesDone = 0;
        renderMain();
      });
    });

    const btnBreath = stage.querySelector('[data-action="toggle-breath"]');
    if (btnBreath) {
      btnBreath.addEventListener('click', () => {
        if (ui.breathRunning) stopBreathCycle(true);
        else startBreathCycle();
      });
    }

    stage.querySelectorAll('[data-speak-hand]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const act = D.strongHandsActivities.find((a) => a.id === btn.dataset.speakHand);
        if (act) Sp.speak(personalize(act.prompt));
      });
    });

    stage.querySelectorAll('[data-reward-hand]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const act = D.strongHandsActivities.find((a) => a.id === btn.dataset.rewardHand);
        if (act) rewardStar('hands', `Đôi tay khỏe: ${act.title}`, 1, true);
      });
    });

    const nowSel = stage.querySelector('#teacchNowSelect');
    if (nowSel) {
      nowSel.addEventListener('change', () => {
        S.updateTeacch({ nowId: nowSel.value });
        renderMain();
      });
    }
    const nextSel = stage.querySelector('#teacchNextSelect');
    if (nextSel) {
      nextSel.addEventListener('change', () => {
        S.updateTeacch({ nextId: nextSel.value });
        renderMain();
      });
    }

    stage.querySelectorAll('[data-teacch-min]').forEach((btn) => {
      btn.addEventListener('click', () => {
        stopTeacchTimer();
        const m = Number(btn.dataset.teacchMin);
        S.updateTeacch({ minutes: m });
        ui.teacchSecondsLeft = m * 60;
        renderMain();
      });
    });

    const btnTeacchToggle = stage.querySelector('[data-action="teacch-timer-toggle"]');
    if (btnTeacchToggle) {
      btnTeacchToggle.addEventListener('click', () => {
        if (ui.teacchRunning) {
          stopTeacchTimer();
        } else {
          if (ui.teacchSecondsLeft <= 0) {
            ui.teacchSecondsLeft = (S.getState().teacch.minutes || 10) * 60;
          }
          ui.teacchRunning = true;
          ui.teacchInterval = setInterval(() => {
            ui.teacchSecondsLeft = Math.max(0, ui.teacchSecondsLeft - 1);
            if (ui.teacchSecondsLeft === 0) {
              stopTeacchTimer();
              const t = S.getState().teacch;
              const nextTask = D.teacchTasks.find((x) => x.id === t.nextId);
              Sp.playGentleChime();
              Sp.speak(`Xong rồi! Bây giờ đến giờ ${nextTask ? nextTask.label : 'tiếp theo'} nhé ${childName()}!`);
            }
            const lbl = document.getElementById('teacchTimerLabel');
            if (lbl) {
              lbl.textContent =
                ui.teacchSecondsLeft === 0
                  ? '⏰ Hết giờ rồi!'
                  : `Còn ${Math.ceil(ui.teacchSecondsLeft / 60)} phút`;
            }
          }, 1000);
        }
        renderMain();
      });
    }

    const btnTeacchSpeak = stage.querySelector('[data-action="teacch-speak"]');
    if (btnTeacchSpeak) {
      btnTeacchSpeak.addEventListener('click', () => {
        const t = S.getState().teacch;
        const nowTask = D.teacchTasks.find((x) => x.id === t.nowId);
        const nextTask = D.teacchTasks.find((x) => x.id === t.nextId);
        Sp.speak(`${childName()} ơi, bây giờ con ${nowTask.label}. Xong rồi, tiếp theo con sẽ ${nextTask.label} nhé!`);
      });
    }

    const btnTeacchDone = stage.querySelector('[data-action="teacch-done"]');
    if (btnTeacchDone) {
      btnTeacchDone.addEventListener('click', () => {
        stopTeacchTimer();
        const t = S.getState().teacch;
        const finished = D.teacchTasks.find((x) => x.id === t.nowId);
        const nextTask = D.teacchTasks.find((x) => x.id === t.nextId);
        S.updateTeacch({ nowId: t.nextId, nextId: 'rest' });
        ui.teacchSecondsLeft = (t.minutes || 10) * 60;
        rewardStar('calm', `Hoàn thành việc: ${finished ? finished.label : ''}`, 1, false);
        Sp.speak(`Xong rồi! ${childName()} giỏi quá! Bây giờ đến giờ ${nextTask ? nextTask.label : ''} nhé!`);
        renderMain();
      });
    }

    // ---- Movement 30-Min Workout ----
    stage.querySelectorAll('[data-pick-move-plan]').forEach((btn) => {
      btn.addEventListener('click', () => {
        stopMoveTimer();
        ui.movePlanId = btn.dataset.pickMovePlan;
        const plan = D.movementPlans.find((p) => p.id === ui.movePlanId) || D.movementPlans[0];
        ui.moveStationIdx = 0;
        ui.moveSecondsLeft = plan.stations[0].minutes * 60;
        Sp.playSoftTap();
        renderMain();
      });
    });

    stage.querySelectorAll('[data-pick-move-station]').forEach((btn) => {
      btn.addEventListener('click', () => {
        stopMoveTimer();
        const plan = D.movementPlans.find((p) => p.id === ui.movePlanId) || D.movementPlans[0];
        const idx = Number(btn.dataset.pickMoveStation);
        ui.moveStationIdx = idx;
        ui.moveSecondsLeft = plan.stations[idx].minutes * 60;
        Sp.playSoftTap();
        renderMain();
      });
    });

    const btnMoveSpeak = stage.querySelector('[data-action="move-speak-station"]');
    if (btnMoveSpeak) {
      btnMoveSpeak.addEventListener('click', () => {
        const plan = D.movementPlans.find((p) => p.id === ui.movePlanId) || D.movementPlans[0];
        const st = plan.stations[ui.moveStationIdx];
        if (st) Sp.speak(personalize(st.cheer));
      });
    }

    const btnMoveComplete = stage.querySelector('[data-action="move-complete-station"]');
    if (btnMoveComplete) {
      btnMoveComplete.addEventListener('click', () => {
        stopMoveTimer();
        const plan = D.movementPlans.find((p) => p.id === ui.movePlanId) || D.movementPlans[0];
        const curIdx = ui.moveStationIdx;
        const st = plan.stations[curIdx];
        ui.moveDoneMap[`${plan.id}_${curIdx}`] = true;

        const allDone = plan.stations.every((_, i) => !!ui.moveDoneMap[`${plan.id}_${i}`]);
        if (allDone) {
          rewardStar('movement', `Hoàn thành 30 phút: ${plan.title}`, 3, true);
        } else {
          rewardStar('movement', `Vận động: ${st.title}`, 1, false);
          // Tự động chuyển sang chặng kế tiếp chưa hoàn thành
          const nextIdx = plan.stations.findIndex((_, i) => i > curIdx && !ui.moveDoneMap[`${plan.id}_${i}`]);
          const targetIdx = nextIdx >= 0 ? nextIdx : plan.stations.findIndex((_, i) => !ui.moveDoneMap[`${plan.id}_${i}`]);
          if (targetIdx >= 0) {
            ui.moveStationIdx = targetIdx;
            ui.moveSecondsLeft = plan.stations[targetIdx].minutes * 60;
            Sp.speak(personalize(plan.stations[targetIdx].cheer));
          }
        }
        renderMain();
      });
    }

    const btnMoveResetPlan = stage.querySelector('[data-action="move-reset-plan"]');
    if (btnMoveResetPlan) {
      btnMoveResetPlan.addEventListener('click', () => {
        stopMoveTimer();
        const plan = D.movementPlans.find((p) => p.id === ui.movePlanId) || D.movementPlans[0];
        plan.stations.forEach((_, i) => delete ui.moveDoneMap[`${plan.id}_${i}`]);
        ui.moveStationIdx = 0;
        ui.moveSecondsLeft = plan.stations[0].minutes * 60;
        renderMain();
      });
    }

    const btnMoveTimerToggle = stage.querySelector('[data-action="move-timer-toggle"]');
    if (btnMoveTimerToggle) {
      btnMoveTimerToggle.addEventListener('click', () => {
        const plan = D.movementPlans.find((p) => p.id === ui.movePlanId) || D.movementPlans[0];
        const st = plan.stations[ui.moveStationIdx];
        if (ui.moveRunning) {
          stopMoveTimer();
        } else {
          if (ui.moveSecondsLeft <= 0) ui.moveSecondsLeft = st.minutes * 60;
          ui.moveRunning = true;
          Sp.speak(personalize(st.cheer));
          ui.moveInterval = setInterval(() => {
            ui.moveSecondsLeft = Math.max(0, ui.moveSecondsLeft - 1);
            const lbl = document.getElementById('moveTimerLabel');
            const circle = document.getElementById('moveTimerCircle');
            if (lbl) lbl.textContent = formatMMSS(ui.moveSecondsLeft);
            if (circle) {
              const tot = st.minutes * 60;
              const c = 2 * Math.PI * 78;
              circle.setAttribute('stroke-dashoffset', String(c * (1 - ui.moveSecondsLeft / tot)));
            }
            if (ui.moveSecondsLeft === 0) {
              stopMoveTimer();
              Sp.playGentleChime();
              Sp.speak(`Hết giờ chặng này rồi! ${childName()} tập giỏi lắm, mình chuyển sang chặng tiếp theo nhé!`);
              if (ui.view === 'movement') renderMain();
            }
          }, 1000);
        }
        renderMain();
      });
    }

    const btnMoveTimerReset = stage.querySelector('[data-action="move-timer-reset"]');
    if (btnMoveTimerReset) {
      btnMoveTimerReset.addEventListener('click', () => {
        stopMoveTimer();
        const plan = D.movementPlans.find((p) => p.id === ui.movePlanId) || D.movementPlans[0];
        ui.moveSecondsLeft = plan.stations[ui.moveStationIdx].minutes * 60;
        renderMain();
      });
    }
  }

  /* ============================================================
     TIMERS & BREATHING HELPERS
     ============================================================ */
  function stopMealTimer() {
    ui.mealRunning = false;
    if (ui.mealInterval) {
      clearInterval(ui.mealInterval);
      ui.mealInterval = null;
    }
  }

  function stopTeacchTimer() {
    ui.teacchRunning = false;
    if (ui.teacchInterval) {
      clearInterval(ui.teacchInterval);
      ui.teacchInterval = null;
    }
  }

  function stopMoveTimer() {
    ui.moveRunning = false;
    if (ui.moveInterval) {
      clearInterval(ui.moveInterval);
      ui.moveInterval = null;
    }
  }

  function stopBreathCycle(reRender = true) {
    ui.breathRunning = false;
    ui.breathTimeouts.forEach((id) => clearTimeout(id));
    ui.breathTimeouts = [];
    ui.breathPhaseClass = '';
    ui.breathPhaseText = 'Sẵn sàng';
    if (reRender && ui.view === 'calm' && ui.calmTab === 'doodle') renderMain();
  }

  function startBreathCycle() {
    stopBreathCycle(false);
    ui.breathRunning = true;
    ui.breathCyclesDone = 0;
    renderMain();

    function runOne(cycleIndex) {
      if (!ui.breathRunning) return;
      if (cycleIndex >= ui.breathCyclesTotal) {
        stopBreathCycle(false);
        ui.breathCyclesDone = ui.breathCyclesTotal;
        renderMain();
        rewardStar('calm', 'Thổi bong bóng hạ nhiệt bình tĩnh', 1, true);
        return;
      }

      const setPhase = (cls, txt, voice) => {
        ui.breathPhaseClass = cls;
        ui.breathPhaseText = txt;
        const orb = document.getElementById('breathOrb');
        const orbTxt = document.getElementById('breathOrbText');
        if (orb) orb.className = `breath-orb ${cls}`;
        if (orbTxt) orbTxt.textContent = txt;
        if (voice) Sp.speak(voice);
      };

      setPhase('inhale', 'Hít vào...', 'Hít vào thật sâu...');
      ui.breathTimeouts.push(
        setTimeout(() => {
          if (!ui.breathRunning) return;
          setPhase('hold', 'Giữ nhẹ...', '');
        }, 4000)
      );
      ui.breathTimeouts.push(
        setTimeout(() => {
          if (!ui.breathRunning) return;
          setPhase('exhale', 'Thổi phù...', 'Thổi bong bóng từ từ... phù...');
        }, 5800)
      );
      ui.breathTimeouts.push(
        setTimeout(() => {
          if (!ui.breathRunning) return;
          ui.breathCyclesDone = cycleIndex + 1;
          runOne(cycleIndex + 1);
        }, 9800)
      );
    }

    runOne(0);
  }

  /* ============================================================
     PARENT MODAL (HOLD 1.6s TO OPEN)
     ============================================================ */
  function openParentModal(tab = 'settings') {
    ui.parentTab = tab;
    const modal = document.getElementById('parentModal');
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    Sp.checkTtsServer().then(() => renderParentBody());
    renderParentBody();
  }

  function closeParentModal() {
    if (ui.isRecording && ui.mediaRecorder) {
      try {
        ui.mediaRecorder.stop();
      } catch (e) {}
    }
    const modal = document.getElementById('parentModal');
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  }

  function renderParentBody() {
    document.querySelectorAll('#parentTabs .ptab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.ptab === ui.parentTab);
    });

    const body = document.getElementById('parentBody');
    const st = S.getState();

    if (ui.parentTab === 'settings') {
      const pregenCount = new Set(Object.values(window.AUDIO_MANIFEST || {})).size;
      const srv = Sp.getServerInfo();
      const currentVoice = st.settings.ttsVoice || 'Ngọc Huyền';
      body.innerHTML = `
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:16px;">
          <span class="status-badge ok">✅ Kho VieNeu-TTS Ngọc Huyền (Offline): ${pregenCount} file MP3</span>
          <span class="status-badge ${srv.ok ? 'ok' : 'offline'}">
            ${
              srv.ok
                ? srv.vieneu_state === 'ready'
                  ? '🎙️ VieNeu-TTS v3 Turbo Server: Đang sẵn sàng (đọc mọi câu tự gõ)'
                  : '⏳ VieNeu-TTS v3 Turbo Server: Đang nạp mô hình...'
                : 'ℹ️ Đang mở offline (dùng kho MP3 Ngọc Huyền sẵn có)'
            }
          </span>
        </div>

        <div class="form-grid">
          <div class="field">
            <label for="setChildName">Tên gọi thân mật của bé</label>
            <input type="text" id="setChildName" value="${esc(st.settings.childName)}" />
          </div>
          <div class="field">
            <label for="setTtsVoice">Giọng đọc VieNeu-TTS v3 Turbo (tiếng Việt)</label>
            <select id="setTtsVoice">
              <option value="Ngọc Huyền" ${currentVoice === 'Ngọc Huyền' ? 'selected' : ''}>⭐ Cô Ngọc Huyền (Nữ · Bắc · Tự nhiên · Mặc định)</option>
              <option value="Trúc Ly" ${currentVoice === 'Trúc Ly' ? 'selected' : ''}>👩 Cô Trúc Ly (Nữ · Bắc · Tự nhiên)</option>
              <option value="Quỳnh Anh" ${currentVoice === 'Quỳnh Anh' ? 'selected' : ''}>👩 Cô Quỳnh Anh (Nữ · Bắc · Đọc truyện)</option>
              <option value="Thục Đoan" ${currentVoice === 'Thục Đoan' ? 'selected' : ''}>👩 Cô Thục Đoan (Nữ · Nam · Kể chuyện)</option>
              <option value="Thiện Minh" ${currentVoice === 'Thiện Minh' ? 'selected' : ''}>👨 Chú Thiện Minh (Nam · Bắc · Kể chuyện)</option>
              <option value="Hải Đăng" ${currentVoice === 'Hải Đăng' ? 'selected' : ''}>👨 Chú Hải Đăng (Nam · Bắc · Tự nhiên)</option>
              <option value="vi-VN-HoaiMyNeural" ${currentVoice === 'vi-VN-HoaiMyNeural' ? 'selected' : ''}>☁️ Dự phòng: Hoài My (Edge TTS online)</option>
            </select>
          </div>
          <div class="field full">
            <label for="setRate">Tốc độ phát: <strong id="rateVal">${st.settings.speechRate}x</strong> (0.90x–1.00x tự nhiên nhất với giọng Ngọc Huyền)</label>
            <input type="range" id="setRate" min="0.80" max="1.10" step="0.05" value="${st.settings.speechRate}" style="height:40px" />
          </div>
          <div class="field">
            <label style="display:flex;align-items:center;gap:10px;cursor:pointer;">
              <input type="checkbox" id="setSound" ${st.settings.soundEffects ? 'checked' : ''} style="width:20px;height:20px" />
              Bật âm thanh xylophone êm dịu khi nhận sao
            </label>
          </div>
          <div class="field">
            <label style="display:flex;align-items:center;gap:10px;cursor:pointer;">
              <input type="checkbox" id="setCalmMotion" ${st.settings.calmMotion ? 'checked' : ''} style="width:20px;height:20px" />
              Chế độ Siêu êm dịu (tắt hiệu ứng chuyển động)
            </label>
          </div>
        </div>
        <div style="margin-top:18px;display:flex;gap:10px;flex-wrap:wrap;">
          <button class="btn-primary btn-calm" id="btnSaveSettings">💾 Lưu cài đặt</button>
          <button class="btn-outline" id="btnTestVoice">🔊 Nghe thử giọng Ngọc Huyền</button>
        </div>
      `;

      const rateInp = body.querySelector('#setRate');
      rateInp.addEventListener('input', () => {
        body.querySelector('#rateVal').textContent = `${rateInp.value}x`;
      });

      body.querySelector('#btnSaveSettings').addEventListener('click', () => {
        S.updateSettings({
          childName: body.querySelector('#setChildName').value.trim() || 'Khang',
          ttsVoice: body.querySelector('#setTtsVoice').value,
          speechRate: Number(rateInp.value),
          soundEffects: body.querySelector('#setSound').checked,
          calmMotion: body.querySelector('#setCalmMotion').checked,
        });
        syncChrome();
        renderMain();
        showToast('Đã lưu cài đặt giọng VieNeu-TTS!');
      });

      body.querySelector('#btnTestVoice').addEventListener('click', () => {
        const chosenVoice = body.querySelector('#setTtsVoice').value;
        const chosenRate = Number(rateInp.value);
        S.updateSettings({ ttsVoice: chosenVoice, speechRate: chosenRate });
        Sp.speak(`Chào ${body.querySelector('#setChildName').value.trim() || 'Khang'}! Con muốn uống sữa ạ.`, {
          voice: chosenVoice,
          rate: chosenRate,
        });
      });
    } else if (ui.parentTab === 'custom-cards') {
      body.innerHTML = `
        <div class="note-box">
          📷 Trẻ tự kỷ 3–4 tuổi học nhanh nhất từ <strong>ảnh thật</strong> món ăn, đồ chơi, bố mẹ, ông bà của chính bé! Thẻ bạn thêm ở đây sẽ xuất hiện đồng thời ở <strong>Ghép câu</strong> và <strong>Học từ qua hình ảnh</strong>.
        </div>
        <div class="form-grid">
          <div class="field">
            <label for="ccWord">Tên đồ vật / Món bé thích *</label>
            <input type="text" id="ccWord" placeholder="Ví dụ: Sữa tươi, Xe cứu hỏa, Bà nội" />
          </div>
          <div class="field">
            <label for="ccCat">Chủ đề</label>
            <select id="ccCat">
              ${D.vocabCategories
                .filter((c) => c.id !== 'all')
                .map((c) => `<option value="${c.id}" ${c.id === 'custom' ? 'selected' : ''}>${c.icon} ${esc(c.name)}</option>`)
                .join('')}
            </select>
          </div>
          <div class="field full">
            <label for="ccSentence">Câu mẫu mở rộng (4–7 từ để bé nhắc lại)</label>
            <input type="text" id="ccSentence" placeholder="Ví dụ: Con muốn uống hộp sữa tươi ạ." />
          </div>
          <div class="field">
            <label>Ảnh thật (chụp hoặc chọn từ máy)</label>
            <input type="file" id="ccPhoto" accept="image/*" />
            <div id="ccPhotoPreview" style="margin-top:8px;">
              ${ui.tempPhotoData ? `<img src="${ui.tempPhotoData}" style="width:84px;height:84px;border-radius:14px;object-fit:cover" />` : ''}
            </div>
          </div>
          <div class="field">
            <label>Tùy chọn: Ghi âm giọng bố/mẹ (nếu không, Edge TTS sẽ tự đọc)</label>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button class="btn-outline" style="min-height:44px;padding:6px 14px;" id="btnRecAudio">
                ${ui.isRecording ? '⏹️ Dừng ghi âm' : '🎙️ Bấm ghi âm'}
              </button>
              ${ui.tempAudioData ? `<button class="btn-soft" style="min-height:44px;padding:6px 14px;" id="btnPlayRec">▶️ Nghe lại</button>` : ''}
            </div>
          </div>
        </div>
        <div style="margin-top:14px;">
          <button class="btn-primary btn-success" id="btnAddCustomCard">➕ Thêm thẻ vào kho của ${esc(childName())}</button>
        </div>

        <h3 style="margin:22px 0 8px;">Các thẻ ảnh thật đã thêm (${st.customCards.length})</h3>
        <div class="custom-list">
          ${
            st.customCards.length
              ? st.customCards
                  .map(
                    (c) => `
              <div class="custom-item">
                ${c.imageData ? `<img src="${c.imageData}" alt="" />` : `<div style="width:52px;height:52px;border-radius:10px;background:#fff;display:grid;place-items:center;font-size:26px">📷</div>`}
                <div style="flex:1;min-width:0;">
                  <div style="font-weight:900">${esc(c.word)}</div>
                  <div class="muted" style="font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(c.sentence)}</div>
                </div>
                <button class="btn-icon-close" style="width:34px;height:34px;font-size:14px" data-del-cc="${c.id}" title="Xóa thẻ">✕</button>
              </div>`
                  )
                  .join('')
              : `<p class="muted">Chưa có thẻ ảnh thật nào.</p>`
          }
        </div>
      `;

      body.querySelector('#ccPhoto').addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        ui.tempPhotoData = await S.compressImageFile(file, 360);
        body.querySelector('#ccPhotoPreview').innerHTML = `<img src="${ui.tempPhotoData}" style="width:84px;height:84px;border-radius:14px;object-fit:cover" />`;
      });

      const btnRec = body.querySelector('#btnRecAudio');
      btnRec.addEventListener('click', async () => {
        if (ui.isRecording && ui.mediaRecorder) {
          ui.mediaRecorder.stop();
          return;
        }
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          showToast('Trình duyệt không hỗ trợ ghi âm trực tiếp.');
          return;
        }
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          const rec = new MediaRecorder(stream);
          const chunks = [];
          rec.ondataavailable = (ev) => chunks.push(ev.data);
          rec.onstop = () => {
            stream.getTracks().forEach((tr) => tr.stop());
            ui.isRecording = false;
            const blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' });
            const reader = new FileReader();
            reader.onload = () => {
              ui.tempAudioData = reader.result;
              renderParentBody();
            };
            reader.readAsDataURL(blob);
          };
          ui.mediaRecorder = rec;
          ui.isRecording = true;
          rec.start();
          btnRec.textContent = '⏹️ Đang ghi... Bấm để dừng';
        } catch (err) {
          showToast('Cần cho phép quyền Micro để ghi âm giọng bố mẹ.');
        }
      });

      const btnPlayRec = body.querySelector('#btnPlayRec');
      if (btnPlayRec) {
        btnPlayRec.addEventListener('click', () => Sp.speak('', { audioData: ui.tempAudioData }));
      }

      body.querySelector('#btnAddCustomCard').addEventListener('click', () => {
        const word = body.querySelector('#ccWord').value.trim();
        if (!word) {
          showToast('Bố mẹ nhập tên đồ vật/món ăn trước nhé!');
          return;
        }
        const ok = S.addCustomCard({
          word,
          category: body.querySelector('#ccCat').value,
          sentence: body.querySelector('#ccSentence').value.trim() || `Đây là ${word.toLowerCase()}.`,
          imageData: ui.tempPhotoData,
          audioData: ui.tempAudioData,
        });
        if (!ok) {
          showToast('Bộ nhớ trình duyệt gần đầy, hãy xóa bớt ảnh cũ nhé.');
          return;
        }
        ui.tempPhotoData = '';
        ui.tempAudioData = '';
        showToast(`Đã thêm thẻ "${word}" cho ${childName()}!`);
        renderParentBody();
        renderMain();
      });

      body.querySelectorAll('[data-del-cc]').forEach((b) => {
        b.addEventListener('click', () => {
          S.deleteCustomCard(b.dataset.delCc);
          renderParentBody();
          renderMain();
        });
      });
    } else if (ui.parentTab === 'progress') {
      const catNames = {
        sentence: '💬 Nói câu dài',
        vocab: '🖼️ Từ vựng',
        jobs5w: '👩‍⚕️ Nghề 5W',
        story: '📖 Kể chuyện',
        selfcare: '🥣 Ăn & Tự lập',
        calm: '🎈 Hạ nhiệt',
        hands: '🖐️ Đôi tay khỏe',
        movement: '🏃 Vận động 30p',
      };
      body.innerHTML = `
        <div class="stat-grid">
          <div class="stat-card"><div class="stat-num" style="color:var(--c-star)">⭐ ${st.stars}</div><div class="stat-label">Tổng số sao</div></div>
          <div class="stat-card"><div class="stat-num" style="color:var(--c-sentence)">${st.stats.sentence}</div><div class="stat-label">Nói câu dài</div></div>
          <div class="stat-card"><div class="stat-num" style="color:var(--c-jobs)">${st.stats.jobs5w || 0}</div><div class="stat-label">Thẻ nghề 5W</div></div>
          <div class="stat-card"><div class="stat-num" style="color:var(--c-move)">${st.stats.movement || 0}</div><div class="stat-label">Vận động 30p</div></div>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px;">
          <span class="chip" style="border:1.5px solid var(--border-soft)">🖼️ Từ &amp; Truyện: ${st.stats.vocab + st.stats.story} ⭐</span>
          <span class="chip" style="border:1.5px solid var(--border-soft)">🥣 Ăn &amp; Tự lập: ${st.stats.selfcare} ⭐</span>
          <span class="chip" style="border:1.5px solid var(--border-soft)">🎈 Hạ nhiệt: ${st.stats.calm} ⭐</span>
          <span class="chip" style="border:1.5px solid var(--border-soft)">🖐️ Đôi tay khỏe: ${st.stats.hands} ⭐</span>
          <span class="chip" style="border:1.5px solid var(--border-soft)">📔 Nhật ký đã lưu: ${st.diaries.length}</span>
        </div>

        <h3 style="margin:10px 0 8px;">Hoạt động gần nhất của ${esc(childName())}</h3>
        ${
          st.logs.length
            ? `<div style="display:flex;flex-direction:column;gap:8px;max-height:260px;overflow-y:auto;">
                ${st.logs
                  .slice(0, 25)
                  .map(
                    (l) => `
                  <div style="display:flex;justify-content:space-between;gap:10px;padding:10px 14px;border-radius:12px;background:var(--bg-page);font-size:14px;font-weight:700;">
                    <span>${catNames[l.category] || '⭐'} · ${esc(l.label)}</span>
                    <span class="muted">${l.time} · ${l.date}</span>
                  </div>`
                  )
                  .join('')}
              </div>`
            : `<p class="muted">Chưa có hoạt động nào được ghi nhận hôm nay.</p>`
        }
      `;
    } else if (ui.parentTab === 'backup') {
      body.innerHTML = `
        <div class="note-box">
          💾 Mọi thẻ ảnh thật, nhật ký kể chuyện và số sao thưởng đều lưu riêng trên trình duyệt này. Bố mẹ có thể tải file sao lưu để chép giữa <strong>máy tính</strong> và <strong>máy tính bảng</strong>.
        </div>
        <div style="display:flex;gap:12px;flex-wrap:wrap;margin-bottom:20px;">
          <button class="btn-primary btn-calm" id="btnExportJson">⬇️ Tải file sao lưu (.json)</button>
          <label class="btn-outline" style="cursor:pointer;">
            ⬆️ Khôi phục từ file sao lưu
            <input type="file" id="inpImportJson" accept=".json,application/json" style="display:none" />
          </label>
        </div>
        <hr style="border:none;border-top:2px solid var(--border-soft);margin:18px 0" />
        <button class="btn-soft" id="btnResetStars" style="color:#b43c3c">↺ Đặt lại số sao về 0 (giữ nguyên thẻ ảnh &amp; nhật ký)</button>
      `;

      body.querySelector('#btnExportJson').addEventListener('click', () => {
        const blob = new Blob([S.exportJSON()], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `sao-luu-hoc-tap-${childName().toLowerCase()}-${S.todayStr()}.json`;
        a.click();
        URL.revokeObjectURL(url);
        showToast('Đã tải file sao lưu!');
      });

      body.querySelector('#inpImportJson').addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            if (!S.importJSON(reader.result)) {
              showToast('Bộ nhớ trình duyệt đã đầy, hãy xoá bớt ảnh cũ hoặc xuất sao lưu!');
              return;
            }
            syncChrome();
            renderMain();
            renderParentBody();
            showToast('Đã khôi phục dữ liệu thành công!');
          } catch (err) {
            showToast('File sao lưu không hợp lệ.');
          }
        };
        reader.readAsText(file);
      });

      body.querySelector('#btnResetStars').addEventListener('click', () => {
        if (confirm('Đặt lại số sao và nhật ký tiến bộ về 0? (Thẻ ảnh thật và Nhật ký kể chuyện vẫn được giữ nguyên)')) {
          S.resetStarsOnly();
          syncChrome();
          renderParentBody();
          showToast('Đã đặt lại bảng sao.');
        }
      });
    }
  }

  /* ============================================================
     INIT & GLOBAL BINDINGS
     ============================================================ */
  function initParentHoldButton() {
    const btn = document.getElementById('btnParentHold');
    const prog = document.getElementById('holdProgress');
    let startTime = 0;
    let rafId = null;
    const HOLD_MS = 1600;

    function cancelHold() {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
      prog.style.width = '0%';
    }

    function startHold(e) {
      e.preventDefault();
      startTime = performance.now();
      function tick(now) {
        const pct = Math.min(100, ((now - startTime) / HOLD_MS) * 100);
        prog.style.width = `${pct}%`;
        if (pct >= 100) {
          cancelHold();
          openParentModal('settings');
          return;
        }
        rafId = requestAnimationFrame(tick);
      }
      rafId = requestAnimationFrame(tick);
    }

    btn.addEventListener('mousedown', startHold);
    btn.addEventListener('touchstart', startHold, { passive: false });
    ['mouseup', 'mouseleave', 'touchend', 'touchcancel'].forEach((ev) => {
      btn.addEventListener(ev, cancelHold);
    });
    btn.addEventListener('click', () => {
      showToast('Bố mẹ nhấn GIỮ nút "🔒 Phụ huynh" 2 giây để mở cài đặt nhé!');
    });
  }

  function init() {
    document.getElementById('btnHome').addEventListener('click', () => setView('home'));
    document.querySelectorAll('#topNav .nav-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        Sp.playSoftTap();
        setView(btn.dataset.view);
      });
    });

    document.getElementById('btnStarSummary').addEventListener('click', () => {
      const total = S.getState().stars || 0;
      Sp.playGentleChime();
      Sp.speak(`${childName()} đang có ${total} ngôi sao thưởng! Con giỏi quá!`);
      showToast(`⭐ ${childName()} đang có ${total} ngôi sao!`);
    });

    document.getElementById('btnCloseCelebration').addEventListener('click', closeCelebration);
    document.getElementById('celebrationModal').addEventListener('click', (e) => {
      if (e.target.id === 'celebrationModal') closeCelebration();
    });

    document.getElementById('btnCloseParent').addEventListener('click', closeParentModal);
    document.getElementById('parentModal').addEventListener('click', (e) => {
      if (e.target.id === 'parentModal') closeParentModal();
    });
    document.querySelectorAll('#parentTabs .ptab').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.parentTab = btn.dataset.ptab;
        renderParentBody();
      });
    });

    initParentHoldButton();
    syncChrome();
    renderMain();
  }

  document.addEventListener('DOMContentLoaded', init);
})();

(function () {
  const KEY = 'topbarCollapsed';
  const set = (c) => { document.body.classList.toggle('topbar-collapsed', c); try { localStorage.setItem(KEY, c ? '1' : ''); } catch (e) {} };
  const h = document.getElementById('btnTopbarHide'), s = document.getElementById('btnTopbarShow');
  if (!h || !s) return;
  h.addEventListener('click', () => set(true));
  s.addEventListener('click', () => set(false));
  try { if (localStorage.getItem(KEY)) set(true); } catch (e) {}
})();
