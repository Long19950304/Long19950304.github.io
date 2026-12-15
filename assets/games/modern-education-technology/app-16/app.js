/* =========================================================
   English Quest · 游戏引擎
   主题地图 / 随机题库 / 配图 / 音效 / 连击与星级
   ========================================================= */

const USERS_KEY = 'eq_users_v1';
const SESSION_KEY = 'eq_session_v1';
const LEGACY_KEY = 'english_quest_save_v1';

let save = defaultSave();
let currentUser = null;
let authMode = 'login';
let users = loadUsers();
let run = null;
let ui = {};
let diag = null;
let timerId = null;
let toastTimer = null;
let audioCtx = null;
let musicTimer = null;
let musicStep = 0;
let introTimer = null;

const MUSIC_NOTES = [523.25, 659.25, 783.99, 659.25, 523.25, 440, 392, 440];
const NODE_POS = [[18, 15], [74, 31], [26, 48], [72, 65], [48, 87]];

/* ---------------- 账号与存档 ---------------- */
function defaultSave() {
  return { xp: 0, stars: {}, muted: false, music: false, lastSet: {}, diag: null };
}

function saveKeyFor(uid) {
  return 'eq_save_v1_' + uid;
}

function loadUsers() {
  try {
    const arr = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    return Array.isArray(arr) ? arr : [];
  } catch (e) {
    return [];
  }
}

function storeUsers() {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch (e) { /* 隐私模式下忽略 */ }
}

function hashPass(name, pass) {
  const s = name.toLowerCase() + '::' + pass;
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36) + '-' + s.length;
}

function loadSaveFor(uid) {
  let raw = {};
  try {
    raw = JSON.parse(localStorage.getItem(saveKeyFor(uid)) || '{}') || {};
  } catch (e) {
    raw = {};
  }
  return {
    xp: Number(raw.xp) || 0,
    stars: raw.stars || {},
    muted: !!raw.muted,
    music: !!raw.music,
    lastSet: raw.lastSet || {},
    diag: raw.diag || null
  };
}

function persist() {
  if (!currentUser) return;
  try {
    localStorage.setItem(saveKeyFor(currentUser.id), JSON.stringify(save));
  } catch (e) { /* 隐私模式下忽略 */ }
}

function totalStars() {
  return Object.values(save.stars).reduce((a, b) => a + b, 0);
}

/* ---------------- 工具 ---------------- */
function screenEl() {
  return document.getElementById('screen');
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = a[i];
    a[i] = a[j];
    a[j] = tmp;
  }
  return a;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function stopSpeak() {
  if (window.speechSynthesis) window.speechSynthesis.cancel();
}

function speak(text) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-US';
  u.rate = 0.9;
  window.speechSynthesis.speak(u);
}

function speakEl(btn) {
  speak(btn.dataset.say || '');
}

function similarity(target, said) {
  const norm = s => s.toLowerCase().replace(/[^a-z'\s]/g, '').split(/\s+/).filter(Boolean);
  const t = norm(target);
  const pool = norm(said);
  if (!t.length) return 0;
  let hit = 0;
  t.forEach(w => {
    const i = pool.indexOf(w);
    if (i > -1) {
      hit++;
      pool.splice(i, 1);
    }
  });
  return Math.round((hit / t.length) * 100);
}

/* ---------------- 音效与音乐 ---------------- */
function getCtx() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!audioCtx) audioCtx = new AC();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  } catch (e) {
    return null;
  }
}

function tone(freq, dur, type, vol, delay, endFreq) {
  if (save.muted) return;
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const t0 = ctx.currentTime + (delay || 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol || 0.05, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.03);
  } catch (e) { /* 忽略音频异常 */ }
}

function sfx(kind) {
  switch (kind) {
    case 'click':
      tone(540, 0.06, 'triangle', 0.028);
      break;
    case 'correct':
      tone(660, 0.12, 'sine', 0.055);
      tone(990, 0.16, 'sine', 0.05, 0.1);
      break;
    case 'combo':
      tone(880, 0.1, 'sine', 0.05);
      tone(1180, 0.12, 'sine', 0.05, 0.09);
      tone(1480, 0.16, 'sine', 0.04, 0.18);
      break;
    case 'wrong':
      tone(240, 0.22, 'sawtooth', 0.04, 0, 130);
      break;
    case 'tick':
      tone(900, 0.05, 'square', 0.025);
      break;
    case 'start':
      tone(392, 0.1, 'sine', 0.05);
      tone(523, 0.1, 'sine', 0.05, 0.1);
      tone(659, 0.16, 'sine', 0.05, 0.2);
      break;
    case 'finish':
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.2, 'sine', 0.05, i * 0.12));
      break;
    case 'unlock':
      [659, 784, 988, 1318].forEach((f, i) => tone(f, 0.14, 'triangle', 0.045, i * 0.09));
      break;
    case 'lose':
      tone(330, 0.2, 'triangle', 0.04);
      tone(247, 0.3, 'triangle', 0.04, 0.15);
      break;
    default:
      tone(600, 0.08, 'sine', 0.03);
  }
}

function startMusic() {
  stopMusic();
  if (!save.music) return;
  musicStep = 0;
  musicTimer = setInterval(() => {
    if (!save.music || save.muted) return;
    const f = MUSIC_NOTES[musicStep % MUSIC_NOTES.length];
    tone(f, 0.5, 'sine', 0.014);
    if (musicStep % 4 === 0) tone(f / 2, 0.7, 'triangle', 0.01);
    musicStep++;
  }, 460);
}

function stopMusic() {
  if (musicTimer) clearInterval(musicTimer);
  musicTimer = null;
}

function toggleMusic() {
  save.music = !save.music;
  persist();
  if (save.music) startMusic();
  else stopMusic();
  renderTopbar();
  if (save.music) sfx('click');
}

function toggleSound() {
  save.muted = !save.muted;
  persist();
  renderTopbar();
  if (!save.muted) sfx('click');
}

/* ---------------- 顶栏 ---------------- */
function renderTopbar() {
  const bar = document.getElementById('topbar');
  bar.style.display = '';
  bar.innerHTML = `
    <div class="brand" onclick="renderHome()">
      <span class="logo">EQ</span>
      <span class="brand-text">ENGLISH QUEST<small>新概念 · 五站闯关</small></span>
    </div>
    <div class="stats">
      <span class="chip star">⭐ ${totalStars()}</span>
      <span class="chip xp">XP ${save.xp}</span>
      <button class="icon-btn ${save.music ? 'on' : ''}" title="背景音乐" onclick="toggleMusic()">🎵</button>
      <button class="icon-btn" title="音效开关" onclick="toggleSound()">${save.muted ? '🔇' : '🔊'}</button>
      ${currentUser ? `<button class="acct" title="账号设置" onclick="renderAccount()">
        <span class="avatar">${escapeHtml(currentUser.name.slice(0, 1).toUpperCase())}</span>
        <span class="acct-name">${escapeHtml(currentUser.name)}</span>
      </button>` : ''}
    </div>`;
}

/* ---------------- 主题地图 ---------------- */
function worldUnlocked(i) {
  return i === 0 || (save.stars[TYPES[i - 1].id] || 0) >= 1;
}

function nodeHTML(t, i, currentIdx) {
  const stars = save.stars[t.id] || 0;
  const unlocked = worldUnlocked(i);
  const isCurrent = i === currentIdx;
  const pos = NODE_POS[i];
  const starHtml = [0, 1, 2]
    .map(k => `<i class="${k < stars ? 'on' : ''}">★</i>`)
    .join('');
  return `
    <button class="map-node ${unlocked ? '' : 'locked'} ${isCurrent ? 'current' : ''}"
      style="left:${pos[0]}%;top:${pos[1]}%;--accent:${t.accent}"
      onclick="openNode(${i})">
      <span class="orb">${unlocked ? t.emoji : '🔒'}</span>
      <span class="node-name">${t.no} ${t.world}</span>
      <span class="node-stars">${unlocked ? starHtml : '完成上一站解锁'}</span>
      <span class="node-sub">${unlocked ? t.name : ''}</span>
      ${stars > 0 ? '<span class="node-done">✓</span>' : ''}
    </button>`;
}

function renderHome() {
  if (!currentUser) return renderAuth();
  clearTimeout(introTimer);
  stopSpeak();
  clearInterval(timerId);
  run = null;
  renderTopbar();

  const done = TYPES.filter(t => (save.stars[t.id] || 0) >= 1).length;
  let currentIdx = TYPES.findIndex((t, i) => worldUnlocked(i) && (save.stars[t.id] || 0) < 1);
  if (currentIdx < 0) currentIdx = TYPES.length - 1;
  const current = TYPES[currentIdx];
  const lastDiag = save.diag && TYPE_MAP[save.diag.id] ? TYPE_MAP[save.diag.id] : null;

  screenEl().innerHTML = `
    <section class="screen map-screen">
      <div class="hero-panel">
        <span class="kicker">主题模式 · 五站闯关</span>
        <h1 class="map-title">五站英语冒险</h1>
        <p class="lede">${escapeHtml(currentUser.name)}，从拼读山谷出发，一路解锁到记忆迷宫。每站只练一个卡点，拿到 1 星，下一站就会亮起。</p>
        <div class="hero-actions">
          <button class="btn primary" onclick="openNode(${currentIdx})">继续闯关：${current.world}</button>
          <button class="btn ghost" onclick="startDiagnose()">诊断学习</button>
          <button class="btn ghost" onclick="renderPractice()">自由练习</button>
        </div>
        <div class="hero-note">已通关 <b>${done}</b> / 5 站 · 星星 <b>${totalStars()}</b> / 15 · 每局题目随机</div>
        ${lastDiag ? `<div class="hero-note">上次诊断：<b>${lastDiag.emoji} ${lastDiag.name}</b> · <button class="link" onclick="startDiagnose()">重新诊断</button> · <button class="link" onclick="renderAccount()">查看账号</button></div>` : `<div class="hero-note">还不知道自己卡在哪？<button class="link" onclick="startDiagnose()">先做一次 10 题诊断学习</button></div>`}
      </div>

      <div class="map">
        <svg class="map-path" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d="M18,15 L74,31 L26,48 L72,65 L48,87"/>
        </svg>
        ${TYPES.map((t, i) => nodeHTML(t, i, currentIdx)).join('')}
      </div>
      <p class="map-tip">💡 每站 5–6 题，答错扣 1 点能量；完成一站拿到 1 星，即可解锁下一站。题目从题库随机抽取，每次都不一样。</p>
      <p class="map-tip" style="margin-top:8px"><button class="link" onclick="resetProgress()">重置全部进度</button></p>
    </section>`;
}

function resetProgress() {
  if (!window.confirm('确定清空 XP、星星和徽章吗？')) return;
  save = { xp: 0, stars: {}, muted: save.muted, music: save.music, lastSet: {}, diag: null };
  persist();
  renderHome();
}

function openNode(i) {
  if (!worldUnlocked(i)) {
    sfx('wrong');
    toast('先完成上一站，拿到 1 星就能解锁这一站');
    return;
  }
  sfx('click');
  openType(TYPES[i].id);
}

function renderPractice() {
  stopSpeak();
  renderTopbar();
  screenEl().innerHTML = `
    <section class="screen practice">
      <button class="backlink" onclick="renderHome()">← 返回地图</button>
      <span class="kicker">自由练习</span>
      <h2 style="margin:14px 0 8px;font-size:28px">选择一条训练路线</h2>
      <p class="muted small" style="line-height:1.7">自由练习不限制解锁顺序，适合老师按学生类型直接布置。</p>
      <div class="type-grid">
        ${TYPES.map(cardHTML).join('')}
      </div>
    </section>`;
}

function cardHTML(t) {
  const stars = save.stars[t.id] || 0;
  const starHtml = [0, 1, 2].map(i => `<i class="${i < stars ? 'on' : ''}">★</i>`).join('');
  return `
    <article class="tcard" style="--accent:${t.accent}">
      <div class="tcard-top">
        <span class="tnum">${t.no}</span>
        <span class="temoji">${t.emoji}</span>
        <span class="tstars">${starHtml}</span>
      </div>
      <h3>${t.name}</h3>
      <span class="ttag">${t.world} · ${t.tag}</span>
      <p class="tpain">${t.pains[0]}</p>
      <div class="tfoot">
        <span class="tcount">每局 ${t.pick} 关 · 题库 ${t.rounds.length} 题</span>
        <button class="btn small" onclick="openType('${t.id}')">${stars > 0 ? '再练' : '开始'} →</button>
      </div>
    </article>`;
}

function toast(msg) {
  let el = document.getElementById('toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
}

/* ---------------- 诊断学习 ---------------- */
function startDiagnose() {
  if (!currentUser) return renderAuth();
  stopSpeak();
  const scores = {};
  TYPES.forEach(t => { scores[t.id] = 0; });
  diag = { i: 0, scores };
  renderDiagnose();
}

function renderDiagnose() {
  renderTopbar();
  if (diag.i >= DIAG.length) {
    renderDiagResult();
    return;
  }
  const q = DIAG[diag.i];
  screenEl().innerHTML = `
    <section class="screen diag">
      <button class="backlink" onclick="renderHome()">← 返回地图</button>
      <span class="kicker small">诊断学习</span>
      <div class="diag-progress" style="margin-top:16px"><span style="width:${(diag.i / DIAG.length) * 100}%"></span></div>
      <div class="diag-count">第 ${diag.i + 1} / ${DIAG.length} 题 · 凭第一感觉选，不用纠结</div>
      <div class="qcard">
        <div class="qtext">${q.q}</div>
        <div class="opts">
          ${q.opts.map((o, idx) => `
            <button class="opt" onclick="answerDiag(${idx})">
              <span class="k">${'ABCDE'[idx]}</span>
              <span>${o[0]}</span>
            </button>`).join('')}
        </div>
      </div>
      <p class="muted center small" style="margin-top:16px">测完会生成五型匹配度报告，并推荐你的第一站。</p>
    </section>`;
}

function answerDiag(idx) {
  const q = DIAG[diag.i];
  diag.scores[q.opts[idx][1]] += 1;
  diag.i += 1;
  sfx('click');
  renderDiagnose();
}

function renderDiagResult() {
  const total = DIAG.length;
  const ranked = TYPES.map(t => {
    const score = diag.scores[t.id] || 0;
    return { t, score, pct: Math.round((score / total) * 100) };
  }).sort((a, b) => b.score - a.score);

  const top = ranked[0];
  const second = ranked[1];
  const t = top.t;

  if (currentUser) {
    save.diag = { id: t.id, at: Date.now(), scores: diag.scores };
    persist();
  }

  renderTopbar();
  screenEl().innerHTML = `
    <section class="screen diag-result diag-report">
      <button class="backlink" onclick="renderHome()">← 返回地图</button>
      <span class="kicker small">诊断学习 · 结果报告</span>

      <div class="report-card" style="margin-top:16px">
        <div class="report-top">
          <div class="report-emoji">${t.emoji}</div>
          <div>
            <p class="muted small" style="margin:0 0 4px">最匹配的学习类型</p>
            <h2>${t.name}</h2>
            <p class="report-match">匹配度 <b>${top.pct}%</b> · 建议先练「${t.world}」</p>
          </div>
        </div>
        <p class="lede" style="margin:16px 0 0">${t.desc}</p>
        <div class="rec-pain"><b>最先要补：</b>${t.pains[0]}</div>
        <div class="focus-tags">${t.focus.map(f => `<span>${f}</span>`).join('')}</div>
        <div class="hero-actions" style="margin-top:16px">
          <button class="btn primary" onclick="openType('${t.id}')">开始第 ${Number(t.no)} 站 · ${t.world}</button>
          <button class="btn ghost" onclick="startDiagnose()">重新诊断</button>
          <button class="btn ghost" onclick="renderPractice()">自由练习</button>
        </div>
      </div>

      <div class="report-card">
        <h3 class="report-h">五型匹配度</h3>
        <div class="match-list">
          ${ranked.map((r, i) => `
            <div class="match-row ${i === 0 ? 'is-top' : ''}">
              <span class="match-name">${r.t.emoji} ${r.t.name}</span>
              <span class="match-bar"><i class="match-fill" style="width:${r.pct}%;background:${r.t.accent}"></i></span>
              <span class="match-pct">${r.pct}%</span>
            </div>`).join('')}
        </div>
        <p class="report-path">建议路径：先补 <b>${t.world}</b>（${t.tag}），再练 <b>${second.t.world}</b>（${second.t.tag}）。练一段时间回来重测，匹配度会变化。</p>
      </div>

      <p class="muted center small" style="margin-top:8px">诊断只代表当下状态，不是给你贴标签。</p>
    </section>`;
  sfx('finish');
  window.scrollTo({ top: 0, behavior: 'smooth' });
  diag = null;
}

/* ---------------- 类型介绍 ---------------- */
function openType(id) {
  stopSpeak();
  const t = TYPE_MAP[id];
  renderTopbar();
  screenEl().innerHTML = `
    <section class="screen intro" style="--accent:${t.accent}">
      <button class="backlink" onclick="renderHome()">← 返回地图</button>
      <div class="intro-head">
        <div class="intro-art">${ART[t.img] || ''}</div>
        <div class="intro-copy">
          <span class="kicker small">第 ${Number(t.no)} 站 · ${t.world}</span>
          <h2>${t.name}</h2>
          <p class="muted" style="line-height:1.75;margin:0">${t.desc}</p>
        </div>
      </div>
      <div class="story-note">${t.story}</div>
      <div class="panel">
        <h3>你的卡点顺序</h3>
        <ol class="pain-list">${t.pains.map(p => `<li>${p}</li>`).join('')}</ol>
        <div class="nce-note">${t.nce}</div>
      </div>
      <div class="panel">
        <h3>这一关练什么</h3>
        <div class="focus-tags">${t.focus.map(f => `<span>${f}</span>`).join('')}</div>
        <p class="muted small" style="margin:0;line-height:1.7">${t.goal}</p>
      </div>
      <button class="btn primary wide" onclick="startRun('${t.id}')">开始闯关 · 每局 ${t.pick} 关 →</button>
      <p class="muted center small" style="margin-top:10px">题库共 ${t.rounds.length} 题，每局随机抽取，选项顺序也会打乱。</p>
    </section>`;
}

/* ---------------- 组卷（每局不同） ---------------- */
function prepareRound(src) {
  const r = JSON.parse(JSON.stringify(src));
  if (r.kind === 'choice') {
    const correctText = r.options[r.answer];
    r.options = shuffle(r.options);
    r.answer = r.options.indexOf(correctText);
  }
  if (r.kind === 'classify') {
    r.items = shuffle(r.items);
  }
  return r;
}

function buildRunRounds(type) {
  const pool = type.rounds;
  const need = Math.min(type.pick || 6, pool.length);
  const last = (save.lastSet && save.lastSet[type.id]) || [];
  const allIdx = pool.map((_, i) => i);
  let candidates = allIdx.filter(i => !last.includes(i));
  if (candidates.length < need) candidates = allIdx;

  const chosen = shuffle(candidates).slice(0, need);
  save.lastSet = save.lastSet || {};
  save.lastSet[type.id] = chosen;
  persist();

  return chosen.map(i => prepareRound(pool[i]));
}

/* ---------------- 游戏流程 ---------------- */
function startRun(id) {
  stopSpeak();
  const t = TYPE_MAP[id];
  const rounds = buildRunRounds(t);
  run = {
    type: t,
    rounds: rounds,
    i: 0,
    correct: 0,
    total: rounds.length,
    energy: 5,
    combo: 0,
    bestCombo: 0,
    xp: 0,
    answered: false,
    timeLeft: 0,
    lastTick: 0
  };
  sfx('start');
  renderGame();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function currentRound() {
  return run.rounds[run.i];
}

function renderGame() {
  if (!run) return renderHome();
  if (run.i >= run.rounds.length) {
    finishRun(true);
    return;
  }
  const t = run.type;
  const r = currentRound();
  run.answered = false;

  ui = { selected: new Set(), classify: {}, orderPicked: [], orderPool: [] };
  if (r.kind === 'order') {
    let pool = shuffle(r.tokens);
    if (pool.join(' ') === r.answer.join(' ')) pool = shuffle(r.tokens);
    ui.orderPool = pool;
  }

  renderTopbar();
  screenEl().innerHTML = `
    <section class="screen game" style="--accent:${t.accent}">
      ${hudHTML()}
      <div class="qcard" id="qcard">${roundHTML(r)}</div>
      <div class="feedback" id="feedback"></div>
    </section>`;

  if (t.timed) startTimer(t.timed);
}

function hudHTML() {
  const t = run.type;
  const pct = (run.i / run.rounds.length) * 100;
  return `
    <div class="hud">
      <button class="icon-btn" title="退出" onclick="quitRun()">✕</button>
      <div class="hud-mid">
        <div class="hud-line">
          <span>${t.world} · ${t.name}</span>
          <span>第 ${run.i + 1} / ${run.rounds.length} 关</span>
        </div>
        <div class="progress"><span style="width:${pct}%"></span></div>
        ${t.timed ? `<div class="timerbar"><span id="timerfill" style="width:100%"></span></div>` : ''}
      </div>
      <div class="hud-right">
        <span class="chip fire">🔥 <b id="comboVal">${run.combo}</b></span>
        <span class="chip energy">⚡ <b id="energyVal">${run.energy}</b></span>
      </div>
    </div>`;
}

function artHTML(key) {
  if (!key || !ART[key]) return '';
  return `<div class="art">${ART[key]}</div>`;
}

function roundHTML(r) {
  switch (r.kind) {
    case 'choice': return choiceHTML(r);
    case 'classify': return classifyHTML(r);
    case 'tokens': return tokensHTML(r);
    case 'order': return orderHTML(r);
    case 'speak': return speakHTML(r);
    default: return '<div class="qtext">关卡数据异常</div>';
  }
}

function choiceHTML(r) {
  return `
    <span class="qtag">${r.label}</span>
    ${artHTML(r.img)}
    <div class="qtext">${r.prompt}</div>
    ${r.passage ? `<div class="passage">${r.passage}</div>` : ''}
    ${r.audio ? `<button class="listen" onclick="speak('${r.audio}')">🔈 听单词</button>` : ''}
    <div class="opts">
      ${r.options.map((o, i) => `
        <button class="opt" onclick="answerChoice(${i})">
          <span class="k">${'ABCD'[i]}</span>
          <span>${o}</span>
        </button>`).join('')}
    </div>`;
}

function classifyHTML(r) {
  return `
    <span class="qtag">${r.label}</span>
    ${artHTML(r.img)}
    <div class="qtext">${r.prompt}</div>
    <div class="clist">
      ${r.items.map((it, i) => `
        <div class="crow">
          <span class="cword">${it.t}</span>
          <div class="cpills">
            ${r.buckets.map(b => `
              <button class="pill" data-item="${i}" data-bucket="${b.id}" onclick="pickBucket(${i}, '${b.id}')">${b.label}</button>`).join('')}
          </div>
        </div>`).join('')}
    </div>
    <button class="btn primary wide" id="submitBtn" onclick="submitClassify()" disabled>检查答案</button>`;
}

function tokensHTML(r) {
  return `
    <span class="qtag">${r.label}</span>
    ${artHTML(r.img)}
    <div class="qtext">${r.prompt}</div>
    <div class="tokens">
      ${r.tokens.map((tk, i) => `<button class="tk" data-i="${i}" onclick="toggleToken(${i})">${tk}</button>`).join('')}
    </div>
    <div class="hint">先找“谁（主语）”，再找“做什么（谓语）”。</div>
    <button class="btn primary wide" onclick="submitTokens()">检查答案</button>`;
}

function orderHTML(r) {
  return `
    <span class="qtag">${r.label}</span>
    ${artHTML(r.img)}
    <div class="qtext">${r.prompt}</div>
    ${r.zh ? `<div class="hint">中文提示：${r.zh}</div>` : ''}
    <div class="answerline" id="answerLine"><span class="ph">点下面的词块，按顺序组成句子</span></div>
    <div class="pool" id="pool">
      ${ui.orderPool.map((tk, i) => `<button class="tk" onclick="pickOrder(${i})">${tk}</button>`).join('')}
    </div>
    <div class="row-actions">
      <button class="btn ghost" onclick="resetOrder()">重排</button>
      <button class="btn primary" onclick="submitOrder()">检查答案</button>
    </div>`;
}

function speakHTML(r) {
  return `
    <span class="qtag">${r.label}</span>
    ${artHTML(r.img)}
    <div class="speak-card">
      <div class="speak-en">${r.text}</div>
      <div class="speak-zh">${r.zh}</div>
    </div>
    <div class="hint">${r.tip}</div>
    <div class="row-actions">
      <button class="btn ghost" data-say="${r.text}" onclick="speakEl(this)">🔈 听示范</button>
      <button class="btn ghost" data-say="${r.text}" onclick="recognizeEl(this)">🎙 录音自检</button>
      <button class="btn primary" onclick="finishSpeak()">我读好啦 →</button>
    </div>
    <div class="mic-note" id="micNote"></div>`;
}

/* ---------------- 答对特效 ---------------- */
function celebrate(gain) {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const layer = document.getElementById('fx');
  if (!layer) return;

  const card = document.getElementById('qcard');
  const rect = card ? card.getBoundingClientRect() : { left: 0, top: 0, width: window.innerWidth, height: 160 };
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + Math.min(rect.height * 0.35, 200) + 20;
  const palette = ['#f2b880', '#9fc9a8', '#a9cbe8', '#f5d18c', '#e8a0a0', '#ffffff'];

  for (let i = 0; i < 26; i++) {
    const p = document.createElement('span');
    p.className = 'fx-p';
    const size = 6 + Math.random() * 8;
    const angle = Math.random() * Math.PI * 2;
    const dist = 70 + Math.random() * 150;
    p.style.left = cx + 'px';
    p.style.top = cy + 'px';
    p.style.width = size + 'px';
    p.style.height = size + 'px';
    p.style.background = palette[i % palette.length];
    p.style.borderRadius = i % 3 === 0 ? '50%' : '3px';
    p.style.setProperty('--dx', Math.cos(angle) * dist + 'px');
    p.style.setProperty('--dy', (Math.sin(angle) * dist - 40) + 'px');
    p.style.setProperty('--rot', Math.floor(Math.random() * 720 - 360) + 'deg');
    p.style.animationDelay = (Math.random() * 0.08) + 's';
    layer.appendChild(p);
    setTimeout(() => p.remove(), 1700);
  }

  if (gain) {
    const lab = document.createElement('span');
    lab.className = 'fx-xp';
    lab.textContent = '+' + gain + ' XP';
    lab.style.left = cx + 'px';
    lab.style.top = cy + 'px';
    layer.appendChild(lab);
    setTimeout(() => lab.remove(), 1200);
  }

  if (card) {
    card.classList.remove('celebrate');
    void card.offsetWidth;
    card.classList.add('celebrate');
    setTimeout(() => card.classList.remove('celebrate'), 900);
  }
}

/* ---------------- 答题评价 ---------------- */
function feedbackNote(ok, r) {
  if (ok) {
    if (run.combo >= 3) return `连击 ${run.combo}，手感正好。保持这个节奏，下一题继续稳。`;
    if (run.combo === 2) return '连续答对，思路已经热起来了。';
    if (r && r.kind === 'speak') return '敢开口就是加分项，声音再稳一点会更好。';
    return '判断干脆，这个卡点你已经抓住了。';
  }
  const tips = {
    choice: '回到题干圈出关键词，先排除明显不对的选项。',
    classify: '先判断词性，再决定放进哪个盒子。',
    tokens: '先找“谁”，再找“做什么”，主干就出来了。',
    order: '先搭主干（主语 + 谓语），再补时间和修饰。',
    speak: '先听一遍示范，再跟着节奏读。'
  };
  const tip = (r && tips[r.kind]) || '看完解析，再在心里走一遍。';
  return '别急，这题正好戳中你的卡点。' + tip;
}

/* ---------------- 通用判定 ---------------- */
function resolveRound(ok, explain) {
  if (!run || run.answered) return;
  run.answered = true;
  clearInterval(timerId);

  let gain = 0;
  if (ok) {
    run.correct += 1;
    run.combo += 1;
    run.bestCombo = Math.max(run.bestCombo, run.combo);
    gain = 10 + Math.min(run.combo, 5) * 2;
    run.xp += gain;
    save.xp += gain;
    persist();
    sfx(run.combo >= 3 ? 'combo' : 'correct');
  } else {
    run.combo = 0;
    run.energy -= 1;
    sfx('wrong');
  }

  const comboEl = document.getElementById('comboVal');
  const energyEl = document.getElementById('energyVal');
  if (comboEl) comboEl.textContent = run.combo;
  if (energyEl) energyEl.textContent = run.energy;

  const qcard = document.getElementById('qcard');
  if (qcard) qcard.querySelectorAll('button').forEach(b => b.classList.add('locked'));

  const isLast = run.i + 1 >= run.rounds.length;
  const nextLabel = run.energy <= 0 ? '查看结果' : (isLast ? '查看成绩' : '下一题 →');

  const fb = document.getElementById('feedback');
  if (fb) {
    fb.className = 'feedback show ' + (ok ? 'ok' : 'bad');
    fb.innerHTML = `
      <div class="fb-title ${ok ? 'ok' : 'bad'}">${ok ? '✅ 正确' : '❌ 再想想'} ${gain ? `<span style="color:var(--gold)">+${gain} XP</span>` : ''}</div>
      <div class="fb-eval">💬 ${feedbackNote(ok, currentRound())}</div>
      <div class="fb-body">${explain || ''}</div>
      <button class="btn primary wide" onclick="nextRound()">${nextLabel}</button>`;
    fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  if (ok) celebrate(gain);
}

function nextRound() {
  if (!run) return;
  if (run.energy <= 0) {
    finishRun(false);
    return;
  }
  run.i += 1;
  if (run.i >= run.rounds.length) {
    finishRun(true);
    return;
  }
  renderGame();
}

function quitRun() {
  if (!run) return renderHome();
  if (!window.confirm('退出本次闯关？已获得的 XP 会保留。')) return;
  clearInterval(timerId);
  run = null;
  renderHome();
}

/* ---------------- 选择题 ---------------- */
function markChoices(selected) {
  const r = currentRound();
  document.querySelectorAll('.opt').forEach((el, idx) => {
    el.classList.add('locked');
    if (idx === r.answer) el.classList.add('ok');
    if (idx === selected && selected !== r.answer) el.classList.add('bad');
  });
}

function answerChoice(i) {
  if (!run || run.answered) return;
  const r = currentRound();
  markChoices(i);
  resolveRound(i === r.answer, r.explain);
}

/* ---------------- 限时 ---------------- */
function startTimer(seconds) {
  run.timeLeft = seconds;
  run.lastTick = seconds;
  clearInterval(timerId);
  timerId = setInterval(() => {
    if (!run || run.answered) {
      clearInterval(timerId);
      return;
    }
    run.timeLeft -= 0.1;
    const fill = document.getElementById('timerfill');
    if (fill) {
      fill.style.width = Math.max(0, (run.timeLeft / seconds) * 100) + '%';
      if (run.timeLeft < 5) fill.classList.add('low');
    }
    const sec = Math.ceil(run.timeLeft);
    if (sec <= 5 && sec > 0 && sec !== run.lastTick) {
      run.lastTick = sec;
      sfx('tick');
    }
    if (run.timeLeft <= 0) {
      clearInterval(timerId);
      const r = currentRound();
      markChoices(-1);
      resolveRound(false, '⏰ 时间到！细节题要快，但更要稳。' + (r.explain || ''));
    }
  }, 100);
}

/* ---------------- 分类 ---------------- */
function pickBucket(itemIdx, bucketId) {
  if (!run || run.answered) return;
  ui.classify[itemIdx] = bucketId;
  sfx('click');
  const r = currentRound();
  document.querySelectorAll(`.pill[data-item="${itemIdx}"]`).forEach(p => {
    p.classList.toggle('picked', p.dataset.bucket === bucketId);
  });
  const btn = document.getElementById('submitBtn');
  if (btn) btn.disabled = Object.keys(ui.classify).length < r.items.length;
}

function submitClassify() {
  if (!run || run.answered) return;
  const r = currentRound();
  if (Object.keys(ui.classify).length < r.items.length) return;

  const ok = r.items.every((it, i) => ui.classify[i] === it.b);

  document.querySelectorAll('.pill').forEach(p => {
    const itemIdx = Number(p.dataset.item);
    const rightBucket = r.items[itemIdx].b;
    if (p.dataset.bucket === rightBucket) p.classList.add('right');
    else if (ui.classify[itemIdx] === p.dataset.bucket) p.classList.add('wrong');
  });

  const rightAnswer = r.items
    .map(it => `${it.t} → ${r.buckets.find(b => b.id === it.b).label}`)
    .join('；');

  resolveRound(ok, (r.explain || '') + (ok ? '' : `<br><br>正确答案：${rightAnswer}`));
}

/* ---------------- 选词块 ---------------- */
function toggleToken(i) {
  if (!run || run.answered) return;
  if (ui.selected.has(i)) ui.selected.delete(i);
  else ui.selected.add(i);
  sfx('click');
  document.querySelectorAll('.tk[data-i]').forEach(el => {
    el.classList.toggle('sel', ui.selected.has(Number(el.dataset.i)));
  });
}

function submitTokens() {
  if (!run || run.answered) return;
  const r = currentRound();
  const picked = [...ui.selected].sort((a, b) => a - b);
  const ok = picked.length === r.answer.length && picked.every((v, k) => v === r.answer[k]);

  document.querySelectorAll('.tk[data-i]').forEach(el => {
    const i = Number(el.dataset.i);
    if (r.answer.includes(i)) el.classList.add('right');
    else if (ui.selected.has(i)) el.classList.add('wrong');
  });

  resolveRound(ok, (r.explain || '') + (ok ? '' : `<br><br>正确选项：${r.answer.map(i => r.tokens[i]).join(' / ')}`));
}

/* ---------------- 句子排序 ---------------- */
function pickOrder(poolIdx) {
  if (!run || run.answered) return;
  if (ui.orderPicked.includes(poolIdx)) return;
  ui.orderPicked.push(poolIdx);
  sfx('click');
  paintOrder();
}

function unpickOrder(pos) {
  if (!run || run.answered) return;
  ui.orderPicked.splice(pos, 1);
  sfx('click');
  paintOrder();
}

function paintOrder() {
  const line = document.getElementById('answerLine');
  const poolEl = document.getElementById('pool');
  if (!line || !poolEl) return;

  line.innerHTML = ui.orderPicked.length
    ? ui.orderPicked.map((pi, pos) =>
        `<button class="tk picked" onclick="unpickOrder(${pos})">${ui.orderPool[pi]}</button>`).join('')
    : '<span class="ph">点下面的词块，按顺序组成句子</span>';

  poolEl.innerHTML = ui.orderPool.map((tk, i) =>
    ui.orderPicked.includes(i) ? '' : `<button class="tk" onclick="pickOrder(${i})">${tk}</button>`).join('');
}

function resetOrder() {
  if (!run || run.answered) return;
  ui.orderPicked = [];
  paintOrder();
}

function submitOrder() {
  if (!run || run.answered) return;
  const r = currentRound();
  if (!ui.orderPicked.length) return;
  const made = ui.orderPicked.map(i => ui.orderPool[i]).join(' ');
  const ok = made === r.answer.join(' ');
  resolveRound(ok, (r.explain || '') + (ok ? '' : `<br><br>正确句子：<b>${r.answer.join(' ')}</b>`));
}

/* ---------------- 口语 ---------------- */
function finishSpeak() {
  if (!run || run.answered) return;
  const r = currentRound();
  resolveRound(true, r.explain || '敢开口，就是最大的进步。');
}

function recognizeEl(btn) {
  startRecognition(btn.dataset.say || '');
}

function startRecognition(text) {
  const note = document.getElementById('micNote');
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    if (note) note.textContent = '当前浏览器不支持语音检测，读完后点“我读好啦”即可。';
    return;
  }
  try {
    const rec = new SR();
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    if (note) note.textContent = '正在听…… 请大声读一遍';
    rec.onresult = e => {
      const said = (e.results[0] && e.results[0][0] && e.results[0][0].transcript) || '';
      const score = similarity(text, said);
      if (note) {
        note.innerHTML = `识别到：<b>${escapeHtml(said) || '（没听清）'}</b> · 匹配度 <b>${score}%</b><br>${score >= 60 ? '很棒，发音对上了！' : '再慢一点、大声一点试一次。'}`;
      }
    };
    rec.onerror = e => {
      if (!note) return;
      note.textContent = e.error === 'not-allowed'
        ? '麦克风没有权限。读完后点“我读好啦”同样算过关。'
        : '没听清，再试一次；也可以直接点“我读好啦”。';
    };
    rec.start();
  } catch (e) {
    if (note) note.textContent = '这个环境用不了录音，直接点“我读好啦”。';
  }
}

/* ---------------- 结算 ---------------- */
function finishRun(survived) {
  clearInterval(timerId);
  if (!run) return renderHome();

  const t = run.type;
  const total = run.total;
  const acc = run.correct / total;
  let stars = 0;
  if (acc >= 0.8) stars = 3;
  else if (acc >= 0.6) stars = 2;
  else if (acc >= 0.4) stars = 1;

  const prev = save.stars[t.id] || 0;
  if (stars > prev) save.stars[t.id] = stars;
  persist();

  const correct = run.correct;
  const xp = run.xp;
  const best = run.bestCombo;
  const earnedStars = save.stars[t.id] || 0;
  run = null;

  const idx = TYPES.findIndex(x => x.id === t.id);
  const next = TYPES[idx + 1];
  const nextUnlocked = !!next && earnedStars >= 1;

  const accPct = Math.round(acc * 100);
  const evalHead = stars === 3
    ? `这一站打得很稳，正确率 ${accPct}%，卡点基本被你补上了。`
    : stars === 2
      ? `主线卡点基本拿下，正确率 ${accPct}%。再练一次，就能冲满星。`
      : stars === 1
        ? `已经摸到门道，正确率 ${accPct}%，但还不够稳。`
        : `这一局先别追分数，正确率 ${accPct}%。把每题解析读一遍更重要。`;
  const evalTip = best >= 3
    ? `最高连击 ${best}，手感和记忆都在线。下次答完试着复述一遍理由。`
    : `下一步重点：${t.focus.join('、')}。`;

  renderTopbar();
  screenEl().innerHTML = `
    <section class="screen result" style="--accent:${t.accent}">
      <div class="stars">
        ${[0, 1, 2].map(i => `<span class="star ${i < stars ? 'on' : ''}">★</span>`).join('')}
      </div>
      <h2>${stars === 3 ? '完美通关！' : stars === 2 ? '顺利过关！' : stars === 1 ? '已解锁，再练一次' : '别灰心，先看懂解析'}</h2>
      <p class="result-sub">${t.world} · ${t.name} · 共 ${total} 关</p>
      <p class="result-eval">${evalHead}<span class="eval-tip">${evalTip}</span></p>
      <div class="result-grid">
        <div class="rbox"><b>${correct}/${total}</b><span>答对</span></div>
        <div class="rbox"><b>+${xp}</b><span>获得 XP</span></div>
        <div class="rbox"><b>${best}</b><span>最高连击</span></div>
      </div>
      ${stars >= 2
        ? `<div class="badge-card">🏅 解锁徽章 <b>${t.badge}</b><span>你补上了这条路线最关键的卡点。</span></div>`
        : `<div class="badge-card locked">🏅 达到 2 星即可解锁徽章「${t.badge}」</div>`}
      ${nextUnlocked ? `<div class="unlock-note">🔓 已解锁下一站 <b>${next.world}</b> · ${next.name}</div>` : ''}
      <div class="hero-actions">
        ${nextUnlocked ? `<button class="btn primary" onclick="openType('${next.id}')">下一站：${next.world} →</button>` : ''}
        <button class="btn ${nextUnlocked ? 'ghost' : 'primary'}" onclick="startRun('${t.id}')">再练一次</button>
        <button class="btn ghost" onclick="renderHome()">返回地图</button>
      </div>
    </section>`;
  window.scrollTo({ top: 0, behavior: 'smooth' });

  sfx(stars > 0 ? 'finish' : 'lose');
  if (nextUnlocked) setTimeout(() => sfx('unlock'), 750);
}

/* ---------------- 登录 / 注册 ---------------- */
function renderAuth() {
  clearTimeout(introTimer);
  stopSpeak();
  stopMusic();
  clearInterval(timerId);
  run = null;
  const bar = document.getElementById('topbar');
  bar.innerHTML = '';
  bar.style.display = 'none';

  screenEl().innerHTML = `
    <section class="screen auth-screen">
      <div class="auth-wrap">
        <div class="auth-hero">
          <span class="kicker">新概念 · 五站闯关</span>
          <h1>五站英语<br><em>冒险</em>开始</h1>
          <p class="lede">先诊断卡点，再逐站闯关。登录后，你的 XP、星星和诊断报告会保存在本机浏览器。</p>
          <ul class="auth-points">
            <li><span>🧭</span>10 题诊断学习，找出最先要补的卡点</li>
            <li><span>🗺️</span>五站主题地图，拿到 1 星解锁下一站</li>
            <li><span>🎯</span>每局随机抽题，选项顺序也会打乱</li>
          </ul>
        </div>
        <div class="auth-card">
          <div class="auth-tabs">
            <button class="auth-tab ${authMode === 'login' ? 'active' : ''}" onclick="switchAuth('login')">登录</button>
            <button class="auth-tab ${authMode === 'register' ? 'active' : ''}" onclick="switchAuth('register')">注册</button>
          </div>
          <form onsubmit="submitAuth(event)" autocomplete="off">
            <label class="field">
              <span>用户名</span>
              <input class="input" id="authName" maxlength="12" placeholder="2–12 个字符" />
            </label>
            <label class="field">
              <span>密码</span>
              <input class="input" id="authPass" type="password" maxlength="24" placeholder="至少 4 位" />
            </label>
            <label class="field" id="confirmField" style="display:${authMode === 'register' ? 'block' : 'none'}">
              <span>确认密码</span>
              <input class="input" id="authPass2" type="password" maxlength="24" placeholder="再输一次密码" />
            </label>
            <div class="auth-err" id="authErr"></div>
            <button class="btn primary wide" type="submit">${authMode === 'login' ? '登录并继续' : '创建账号'}</button>
          </form>
          <p class="auth-tip">账号只保存在本机浏览器，不上传服务器，换设备不会同步。</p>
        </div>
      </div>
    </section>`;
}

function switchAuth(mode) {
  if (authMode === mode) return;
  authMode = mode;
  sfx('click');
  renderAuth();
}

function submitAuth(e) {
  e.preventDefault();
  const nameEl = document.getElementById('authName');
  const passEl = document.getElementById('authPass');
  const pass2El = document.getElementById('authPass2');
  const errEl = document.getElementById('authErr');
  const name = (nameEl.value || '').trim();
  const pass = passEl.value || '';

  const fail = msg => {
    errEl.textContent = msg;
    sfx('wrong');
    nameEl.focus();
  };

  if (name.length < 2 || name.length > 12) return fail('用户名需要 2–12 个字符');
  if (pass.length < 4) return fail('密码至少 4 位');

  if (authMode === 'register') {
    if (pass !== (pass2El.value || '')) return fail('两次输入的密码不一致');
    if (users.some(u => u.name.toLowerCase() === name.toLowerCase())) return fail('这个用户名已经被注册了');

    const user = {
      id: 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      name,
      hash: hashPass(name, pass),
      createdAt: new Date().toISOString()
    };
    const firstUser = users.length === 0;
    users.push(user);
    storeUsers();

    currentUser = user;
    save = defaultSave();
    if (firstUser) {
      try {
        const legacy = JSON.parse(localStorage.getItem(LEGACY_KEY) || 'null');
        if (legacy) {
          save.xp = Number(legacy.xp) || 0;
          save.stars = legacy.stars || {};
          save.muted = !!legacy.muted;
          save.music = !!legacy.music;
          save.lastSet = legacy.lastSet || {};
        }
      } catch (err) { /* 旧存档损坏则忽略 */ }
      try { localStorage.removeItem(LEGACY_KEY); } catch (err) { /* 忽略 */ }
    }
    persist();
    finishLogin('注册成功，欢迎 ' + name);
    return;
  }

  const user = users.find(u => u.name.toLowerCase() === name.toLowerCase());
  if (!user || user.hash !== hashPass(user.name, pass)) return fail('用户名或密码不对');
  currentUser = user;
  finishLogin('欢迎回来，' + user.name);
}

function finishLogin(msg) {
  try { localStorage.setItem(SESSION_KEY, currentUser.id); } catch (e) { /* 忽略 */ }
  save = loadSaveFor(currentUser.id);
  renderLanding();
  if (save.music) startMusic();
  sfx('start');
  toast(msg);
}

function logout(switchAccount) {
  const msg = switchAccount ? '退出当前账号，换个账号登录？' : '确定退出登录吗？';
  if (!window.confirm(msg)) return;
  persist();
  stopSpeak();
  stopMusic();
  clearInterval(timerId);
  run = null;
  try { localStorage.removeItem(SESSION_KEY); } catch (e) { /* 忽略 */ }
  currentUser = null;
  save = defaultSave();
  authMode = 'login';
  renderAuth();
  toast(switchAccount ? '已退出，请登录另一个账号' : '已退出登录');
}

/* ---------------- 账号页 ---------------- */
function renderAccount() {
  if (!currentUser) return renderAuth();
  stopSpeak();
  renderTopbar();

  const done = TYPES.filter(t => (save.stars[t.id] || 0) >= 1).length;
  const d = save.diag && TYPE_MAP[save.diag.id] ? TYPE_MAP[save.diag.id] : null;
  const joined = new Date(currentUser.createdAt || Date.now());
  const dateStr = `${joined.getFullYear()}-${String(joined.getMonth() + 1).padStart(2, '0')}-${String(joined.getDate()).padStart(2, '0')}`;

  screenEl().innerHTML = `
    <section class="screen account">
      <button class="backlink" onclick="renderHome()">← 返回地图</button>
      <div class="account-card">
        <div class="acct-head">
          <span class="avatar lg">${escapeHtml(currentUser.name.slice(0, 1).toUpperCase())}</span>
          <div>
            <h2>${escapeHtml(currentUser.name)}</h2>
            <p class="muted small" style="margin:0">注册于 ${dateStr} · 本机账号</p>
          </div>
        </div>

        <div class="acct-stats">
          <div class="acct-stat"><b>${save.xp}</b><span>XP</span></div>
          <div class="acct-stat"><b>${totalStars()}</b><span>星星</span></div>
          <div class="acct-stat"><b>${done}/5</b><span>通关站数</span></div>
        </div>

        ${d
          ? `<div class="acct-diag"><span>最近诊断</span><b>${d.emoji} ${d.name}</b><button class="btn small" onclick="startDiagnose()">重新诊断</button></div>`
          : `<p class="muted small" style="margin:0">还没有做过诊断，建议先来一次 10 题诊断学习。</p>`}

        <div class="row-actions" style="margin-top:22px">
          <button class="btn ghost" onclick="logout(true)">切换账号</button>
          <button class="btn ghost" onclick="logout(false)">退出登录</button>
          <button class="btn ghost danger" onclick="resetProgress()">清空本账号进度</button>
        </div>
      </div>
    </section>`;
}

/* ---------------- 动态风景背景 ---------------- */
let sceneTimer = null;
let sceneIdx = 0;

function startScenery() {
  const scenes = document.querySelectorAll('.scenery .scene');
  if (scenes.length < 2) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (sceneTimer) clearInterval(sceneTimer);
  sceneTimer = setInterval(() => {
    scenes[sceneIdx].classList.remove('active');
    sceneIdx = (sceneIdx + 1) % scenes.length;
    scenes[sceneIdx].classList.add('active');
  }, 9000);
}

/* ---------------- 进入界面 ---------------- */
function renderLanding() {
  if (!currentUser) return renderAuth();
  clearTimeout(introTimer);
  stopSpeak();
  clearInterval(timerId);
  run = null;

  const bar = document.getElementById('topbar');
  bar.innerHTML = '';
  bar.style.display = 'none';

  const done = TYPES.filter(t => (save.stars[t.id] || 0) >= 1).length;
  let currentIdx = TYPES.findIndex((t, i) => worldUnlocked(i) && (save.stars[t.id] || 0) < 1);
  if (currentIdx < 0) currentIdx = TYPES.length - 1;
  const current = TYPES[currentIdx];

  screenEl().innerHTML = `
    <section class="screen landing-screen">
      <div class="landing-scrim"></div>
      <div class="landing-copy">
        <span class="landing-kicker">ENGLISH QUEST · 世界风景线</span>
        <h1 class="landing-title">五站<br>英语冒险</h1>
        <p class="landing-sub">${escapeHtml(currentUser.name)}，从世界地标出发，一站一站补上你的英语卡点。已通关 ${done}/5 站，收集 ${totalStars()}/15 颗星。</p>
        <div class="landing-actions">
          <button class="btn primary" onclick="enterGame()">进入游戏</button>
          <button class="btn landing-ghost" onclick="showIntro()">玩法与进度</button>
        </div>
      </div>
      <div id="introModal"></div>
    </section>`;

  introTimer = setTimeout(() => {
    if (document.getElementById('introModal')) showIntro();
  }, 1100);
}

function enterGame() {
  clearTimeout(introTimer);
  sfx('click');
  renderHome();
}

function showIntro() {
  clearTimeout(introTimer);
  const host = document.getElementById('introModal');
  if (!host || host.querySelector('.intro-backdrop')) return;

  const done = TYPES.filter(t => (save.stars[t.id] || 0) >= 1).length;
  let currentIdx = TYPES.findIndex((t, i) => worldUnlocked(i) && (save.stars[t.id] || 0) < 1);
  if (currentIdx < 0) currentIdx = TYPES.length - 1;
  const current = TYPES[currentIdx];

  host.innerHTML = `
    <div class="intro-backdrop" onclick="closeIntro(event)">
      <div class="intro-card" onclick="event.stopPropagation()">
        <span class="kicker small">游戏说明</span>
        <h2>五站英语冒险</h2>
        <p class="intro-lede">先诊断，再逐站闯关。每站只练一个卡点，题目随机、选项打乱，答对还有粒子特效。</p>
        <ul class="intro-steps">
          <li><b>① 诊断学习</b><span>10 题测出五型匹配度，找出最先要补的卡点。</span></li>
          <li><b>② 五站闯关</b><span>拼读山谷 → 搭配港口 → 闪电擂台 → 回声剧场 → 记忆迷宫。</span></li>
          <li><b>③ 逐站解锁</b><span>每站 5–6 题，拿到 1 星就能解锁下一站。</span></li>
          <li><b>④ 本机存档</b><span>XP、星星和诊断报告按账号保存在这台设备上。</span></li>
        </ul>
        <div class="intro-stats">
          <div><b>${done}/5</b><span>已通关</span></div>
          <div><b>${totalStars()}/15</b><span>星星</span></div>
          <div><b>${save.xp}</b><span>XP</span></div>
          <div><b>${current.world}</b><span>当前站</span></div>
        </div>
        <div class="intro-actions">
          <button class="btn primary" onclick="enterGame()">开始闯关</button>
          <button class="btn ghost" onclick="startDiagnose()">诊断学习</button>
          <button class="btn ghost" onclick="closeIntro()">先看看风景</button>
        </div>
      </div>
    </div>`;
  sfx('start');
}

function closeIntro(e) {
  if (e && e.target !== e.currentTarget) return;
  clearTimeout(introTimer);
  const host = document.getElementById('introModal');
  if (host) host.innerHTML = '';
  sfx('click');
}

/* ---------------- 启动 ---------------- */
function boot() {
  let sid = null;
  try { sid = localStorage.getItem(SESSION_KEY); } catch (e) { sid = null; }
  const user = users.find(u => u.id === sid);
  if (user) {
    currentUser = user;
    save = loadSaveFor(user.id);
    renderLanding();
    if (save.music) startMusic();
  } else {
    renderAuth();
  }
}

boot();
startScenery();