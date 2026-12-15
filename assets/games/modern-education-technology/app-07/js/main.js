/* =========================================================
 * 单词探险小乐园 - 主逻辑
 * 屏幕流：首页 → 关卡地图 → 场景页（初识 + 四级记忆）
 * ========================================================= */

const SCENES = (window.SCENES_NEW || window.SCENES_FINAL || []);
const IMG_DIR = "images_gen/";

/* ---------------- 进度存储 ---------------- */
const Store = {
  key: "wordAdventureProgress2",
  data: null,
  load() {
    try { this.data = JSON.parse(localStorage.getItem(this.key)) || {}; }
    catch (e) { this.data = {}; }
    if (!this.data.scenes) this.data.scenes = {};
    if (this.data.muted === undefined) this.data.muted = false;
  },
  save() { localStorage.setItem(this.key, JSON.stringify(this.data)); },
  scene(id) {
    if (!this.data.scenes[id]) this.data.scenes[id] = { learned: [], done: 0 };
    return this.data.scenes[id];
  }
};
Store.load();

// 调试入口：?all=1 直接解锁所有场景的初识进度（便于跳级测试）
if (new URLSearchParams(location.search).has("all")) {
  SCENES.forEach(s => { const p = Store.scene(s.id); p.learned = s.words.map(w => w.en); });
  Store.save();
}

// 演示入口：?demo=unlock 模拟刚通关第二关，进入地图即播放解锁动画
if (new URLSearchParams(location.search).get("demo") === "unlock") {
  const d = SCENES[1];
  if (d) {
    Store.scene(d.id).done = 4;
    Store.data.pendingUnlock = SCENES[2] ? SCENES[2].id : null;
    Store.save();
  }
}

/* ---------------- 解锁规则 ---------------- */
const TOTAL_LEVELS = 4;
// 检查模式已关闭：关卡与阶段按进度逐步解锁
const FREE_EXPLORE = false;
function isSceneUnlocked(i) {
  if (FREE_EXPLORE) return true;
  if (i < 2) return true; // 最开始有两关
  const prev = SCENES[i - 1];
  return Store.scene(prev.id).done >= TOTAL_LEVELS;
}
function sceneLearnedAll(s) { return Store.scene(s.id).learned.length >= s.words.length; }
function isStageUnlocked(s, stage) {
  if (FREE_EXPLORE) return true;
  if (stage === "learn") return true;
  const n = parseInt(stage.slice(1), 10);
  if (n === 1) return sceneLearnedAll(s);
  return Store.scene(s.id).done >= n - 1;
}

/* ---------------- 图片路径 ---------------- */
function sceneImg(s) {
  /* 统一输出相对路径：数据里即使是 D:\... 或 file:///... 的绝对路径，也自动降级 */
  var f = String((s && s.image) || "");
  if (/^[A-Za-z]:[\\\/]/.test(f) || /^file:/i.test(f)) {
    f = IMG_DIR + f.split(/[\\\/]/).pop();
  } else if (f.charAt(0) === "/") {
    f = f.replace(/^\/+/, "");
  } else if (f.indexOf("/") < 0) {
    f = IMG_DIR + f;
  }
  return f;
}

// 自绘插画为完整原图（无水印、不裁剪），坐标即为图片空间，无需换算
const BOTTOM_CROP = 0;
const YK = 100 / (100 - BOTTOM_CROP);
function scaleYBox(b) {
  const y = b[1] * YK;
  const h = Math.min(b[3] * YK, 100 - y);
  return [b[0], y, b[2], h];
}

/* ---------------- 工具 ---------------- */
const $ = sel => document.querySelector(sel);
function showScreen(name) {
  ["home", "map", "scene"].forEach(n => $("#screen-" + n).classList.toggle("hidden", n !== name));
}
function toast(msg, dur = 1800) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.remove("hidden");
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.add("hidden"), dur);
}
function sparkleBurst(x, y) {
  const glyphs = ["⭐", "✨", "🌟", "💫", "🎉"];
  for (let i = 0; i < 8; i++) {
    const s = document.createElement("div");
    s.className = "sparkle";
    s.textContent = glyphs[i % glyphs.length];
    s.style.left = (x + (Math.random() - 0.5) * 120) + "px";
    s.style.top = (y + (Math.random() - 0.5) * 40) + "px";
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 1300);
  }
}

/* ---------------- 拼写庆祝：表扬语 + 彩纸礼带 ---------------- */
const PRAISE_EASY = ["Good job!", "Great!", "Well done!", "Nice work!"];
const PRAISE_MID  = ["Excellent!", "Perfect!", "Beautiful!", "Amazing!", "Awesome!"];
const PRAISE_TOP  = ["Unbelievable!", "Fantastic!", "Brilliant!", "Incredible!"];
const CONFETTI_COLORS = ["#ff5f9e", "#ffd93d", "#54b0ff", "#9b6dff", "#58d68d", "#ff9142", "#ff7ba9"];
let spellStreak = 0;

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

function praiseFor(streak) {
  if (streak >= 10) return pick(PRAISE_TOP);
  if (streak >= 6) return pick(PRAISE_MID.concat(PRAISE_TOP));
  if (streak >= 3) return pick(PRAISE_MID);
  return pick(PRAISE_EASY);
}

function celebrateSpell() {
  spellStreak++;
  const praise = praiseFor(spellStreak);
  const big = spellStreak >= 3;   // 三连对以上加大排场
  const huge = spellStreak >= 6;  // 六连对以上最盛大

  // 彩纸从天而降
  const pieces = huge ? 46 : big ? 30 : 16;
  for (let i = 0; i < pieces; i++) {
    const c = document.createElement("div");
    c.className = "confetti-piece";
    c.style.left = Math.random() * 100 + "vw";
    c.style.background = pick(CONFETTI_COLORS);
    c.style.animationDuration = (1.5 + Math.random() * 1.2) + "s";
    c.style.animationDelay = (Math.random() * 0.5) + "s";
    if (Math.random() < 0.4) c.style.borderRadius = "50%";
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 3200);
  }
  // 飘礼带
  const ribbons = huge ? 10 : big ? 6 : 3;
  for (let i = 0; i < ribbons; i++) {
    const r = document.createElement("div");
    r.className = "ribbon-strip";
    r.style.left = Math.random() * 100 + "vw";
    r.style.background = `linear-gradient(180deg, ${pick(CONFETTI_COLORS)}, ${pick(CONFETTI_COLORS)})`;
    r.style.animationDuration = (1.8 + Math.random() * 1.1) + "s";
    r.style.animationDelay = (Math.random() * 0.4) + "s";
    document.body.appendChild(r);
    setTimeout(() => r.remove(), 3400);
  }
  // 表扬气泡
  const pop = document.createElement("div");
  pop.className = "praise-pop" + (big ? " big" : "") + (huge ? " huge" : "");
  pop.textContent = praise;
  document.body.appendChild(pop);
  setTimeout(() => pop.remove(), 1500);
  // 音效 + 表扬语音
  AudioEngine.sfxCorrect();
  setTimeout(() => AudioEngine.speakWord(praise), 400);
}
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* 裁剪精灵动画类别 */
const ANIMS = ["anim-bounce", "anim-sway", "anim-float", "anim-wiggle"];
function pickAnim(word, sound) {
  const INSTRUMENTS = ["piano", "guitar", "violin", "flute", "trumpet", "drum", "bell", "xylophone"];
  if (sound && INSTRUMENTS.includes(sound)) return "anim-wiggle";
  if (sound) return "anim-bounce"; // 会叫的小动物跳起来
  const h = [...word].reduce((s, c) => s + c.charCodeAt(0), 0);
  return ANIMS[h % ANIMS.length];
}

/* ---------------- 音频开关 ---------------- */
let bgmEnabled = !Store.data.muted;
function applyMuteUI() {
  const btn = $("#btn-mute");
  btn.textContent = bgmEnabled ? "🎵" : "🔇";
  btn.classList.toggle("off", !bgmEnabled);
}
$("#btn-mute").addEventListener("click", () => {
  bgmEnabled = !bgmEnabled;
  Store.data.muted = !bgmEnabled; Store.save();
  AudioEngine.setMuted(!bgmEnabled);
  applyMuteUI();
});
applyMuteUI();

// 首次交互后启动首页音乐
let homeBgmStarted = false;
document.addEventListener("click", function startBgmOnce() {
  AudioEngine.ensureCtx();
  if (!homeBgmStarted) {
    homeBgmStarted = true;
    if (bgmEnabled && $("#screen-home").classList.contains("hidden") === false)
      AudioEngine.playBGM("party");
  }
});

/* ---------------- 云朵背景 ---------------- */
(function makeClouds() {
  const wrap = $("#clouds-bg");
  for (let i = 0; i < 7; i++) {
    const c = document.createElement("div");
    c.className = "cloud";
    const w = 90 + Math.random() * 130;
    c.style.width = w + "px";
    c.style.height = w * 0.35 + "px";
    c.style.top = (4 + Math.random() * 50) + "%";
    c.style.animationDuration = (28 + Math.random() * 40) + "s";
    c.style.animationDelay = (-Math.random() * 40) + "s";
    c.style.opacity = 0.5 + Math.random() * 0.4;
    wrap.appendChild(c);
  }
})();

/* =========================================================
 * 首页
 * ========================================================= */
$("#btn-start").addEventListener("click", () => {
  AudioEngine.ensureCtx();
  AudioEngine.sfxClick();
  if (bgmEnabled) AudioEngine.playBGM("party");
  renderMap();
  showScreen("map");
});

/* =========================================================
 * 关卡地图（一页 4 关，左右翻页）
 * ========================================================= */
let currentSceneIndex = -1;
let mapPage = 0;
const MAP_PER_PAGE = 4;

function renderMap() {
  const grid = $("#map-grid");
  grid.innerHTML = "";
  const doneCount = SCENES.filter(s => Store.scene(s.id).done >= TOTAL_LEVELS).length;
  $("#map-progress").textContent = `⭐ 已通关 ${doneCount} / ${SCENES.length} 关`;

  const totalPages = Math.ceil(SCENES.length / MAP_PER_PAGE);
  if (mapPage >= totalPages) mapPage = totalPages - 1;
  if (mapPage < 0) mapPage = 0;
  const start = mapPage * MAP_PER_PAGE;

  SCENES.slice(start, start + MAP_PER_PAGE).forEach((s, k) => {
    const i = start + k;
    const unlocked = isSceneUnlocked(i);
    const prog = Store.scene(s.id);
    // 五星：第1颗=初识小天地认完单词，第2-5颗=四个练习关
    const learnDone = (prog.learned || []).length >= s.words.length;
    const stars = [learnDone, prog.done >= 1, prog.done >= 2, prog.done >= 3, prog.done >= 4];
    const card = document.createElement("div");
    card.className = "level-card" + (unlocked ? "" : " locked");
    card.innerHTML = `
      <img class="thumb" src="${sceneImg(s)}" alt="">
      ${stars.every(Boolean) ? '<div class="done-badge">🏆</div>' : ""}
      ${unlocked ? "" : '<div class="lock-badge">🔒</div>'}
      <div class="card-label">${s.title}</div>
      <div class="card-stars">${stars.map(lit => lit ? "⭐" : "☆").join("")}</div>
    `;
    card.addEventListener("click", () => {
      if (!unlocked) { toast("先通过前面的关卡才解锁噢"); return; }
      AudioEngine.sfxClick();
      openScene(i, "learn");
    });
    grid.appendChild(card);
  });

  $("#map-page").textContent = `${mapPage + 1} / ${totalPages}`;
  $("#map-prev").disabled = mapPage === 0;
  $("#map-next").disabled = mapPage === totalPages - 1;

  // 翻到含新解锁关卡的页面：播放开锁动画
  const pu = Store.data.pendingUnlock;
  if (pu) {
    const idx = SCENES.findIndex(s => s.id === pu);
    if (idx >= start && idx < start + MAP_PER_PAGE && grid.children[idx - start]) {
      Store.data.pendingUnlock = null;
      Store.save();
      playUnlockAnim(grid.children[idx - start], SCENES[idx].title);
    }
  }
}

/* ---------------- 关卡解锁动画 ---------------- */
function burstConfettiAt(x, y, n) {
  for (let i = 0; i < n; i++) {
    const c = document.createElement("div");
    c.className = "confetti-piece";
    c.style.left = x + "px";
    c.style.top = y + "px";
    c.style.background = pick(CONFETTI_COLORS);
    const ang = Math.random() * Math.PI * 2;
    const dist = 70 + Math.random() * 130;
    c.style.setProperty("--dx", Math.cos(ang) * dist + "px");
    c.style.setProperty("--dy", (Math.sin(ang) * dist - 60) + "px");
    c.style.animation = "confettiBurst .9s ease-out forwards";
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 1000);
  }
}

function playUnlockAnim(card, title) {
  AudioEngine.sfxUnlock();
  card.classList.add("unlocking");
  const lock = document.createElement("div");
  lock.className = "unlock-lock";
  lock.innerHTML = '<div class="lock-shackle"></div><div class="lock-body"><i></i></div>';
  card.appendChild(lock);
  setTimeout(() => lock.classList.add("open"), 1100);
  setTimeout(() => {
    const r = card.getBoundingClientRect();
    burstConfettiAt(r.left + r.width / 2, r.top + r.height / 2, 26);
    sparkleBurst(r.left + r.width / 2, r.top + r.height / 2);
    lock.remove();
    card.classList.remove("unlocking");
  }, 1500);
  const banner = document.createElement("div");
  banner.className = "unlock-banner";
  banner.innerHTML = "🎉 恭喜解锁「" + title + "」！✨";
  document.body.appendChild(banner);
  setTimeout(() => banner.classList.add("show"), 1550);
  setTimeout(() => banner.classList.add("hide"), 4000);
  setTimeout(() => banner.remove(), 4600);
}
$("#map-prev").addEventListener("click", () => {
  if (mapPage > 0) { AudioEngine.sfxClick(); mapPage--; renderMap(); }
});
$("#map-next").addEventListener("click", () => {
  const totalPages = Math.ceil(SCENES.length / MAP_PER_PAGE);
  if (mapPage < totalPages - 1) { AudioEngine.sfxClick(); mapPage++; renderMap(); }
});
$("#btn-map-back").addEventListener("click", () => {
  AudioEngine.sfxClick();
  if (bgmEnabled) AudioEngine.playBGM("party");
  showScreen("home");
});

/* =========================================================
 * 场景页
 * ========================================================= */
const STAGES = [
  { key: "learn", name: "初识小天地", icon: "📖" },
  { key: "l1", name: "单词侦察站", icon: "🔍" },
  { key: "l2", name: "发音试炼台", icon: "🎙️" },
  { key: "l3", name: "字母排排乐", icon: "🔤" },
  { key: "l4", name: "拼写挑战舱", icon: "⌨️" }
];

let scene = null;       // 当前场景数据
let curStage = "learn"; // 当前阶段
let practiceSet = null; // 本阶段已练习单词（Set，内存中）
let sayMode = true;     // 第一级 听/说

function openScene(i, stage) {
  currentSceneIndex = i;
  scene = SCENES[i];
  curStage = stage || "learn";
  $("#scene-title").textContent = scene.title;
  AudioEngine.playBGM(scene.bgm || "home");
  renderStageSteps();
  enterStage(curStage);
  showScreen("scene");
}

$("#btn-scene-back").addEventListener("click", () => {
  AudioEngine.sfxClick();
  renderMap();
  showScreen("map");
});

function renderStageSteps() {
  const wrap = $("#stage-steps");
  wrap.innerHTML = "";
  STAGES.forEach(st => {
    const b = document.createElement("button");
    const unlocked = isStageUnlocked(scene, st.key);
    b.className = "stage-step " + (st.key === curStage ? "active" : unlocked ? "unlocked" : "locked");
    b.textContent = unlocked ? `${st.icon} ${st.name}` : `🔒 ${st.name}`;
    b.addEventListener("click", () => {
      if (!unlocked) {
        toast(st.key === "learn" ? "" :
          (st.key === "l1" ? "先在初识小天地认识所有单词噢" : "先完成前面的关卡才解锁噢"));
        return;
      }
      AudioEngine.sfxClick();
      curStage = st.key;
      renderStageSteps();
      enterStage(st.key);
    });
    wrap.appendChild(b);
  });
}

function markStageStep() { renderStageSteps(); }

function completeStage(level) {
  const prog = Store.scene(scene.id);
  const isNew = prog.done < level;
  if (level >= 1 && isNew) prog.done = level;
  Store.save();
  if (!isNew) { markStageStep(); return; }
  AudioEngine.sfxUnlock();
  sparkleBurst(window.innerWidth / 2, window.innerHeight / 2);
  if (level < TOTAL_LEVELS) {
    toast(`🎉 恭喜通过！解锁「${STAGES.find(s => s.key === "l" + (level + 1)).name}」`, 2600);
  } else {
    const nextIdx = currentSceneIndex + 1;
    if (nextIdx < SCENES.length) {
      // 标记待解锁的下一关，地图翻到那一页时播放解锁动画
      Store.data.pendingUnlock = SCENES[nextIdx].id;
      Store.save();
      toast("🏆 全部通关！解锁下一张地图啦", 2600);
    }
    else toast("🏆 恭喜！所有关卡都完成啦，你太棒了！", 3000);
  }
  markStageStep();
}

/* ---------------- 场景视图构建 ---------------- */
// 只有有生命的东西（人、动物）才会动，桌椅栅栏等静物不动
const LIVE_ANIMS = ["live-bob", "live-sway", "live-float", "live-wiggle"];
const LIVING_WORDS = new Set([
  // 农场动物
  "cock","hen","duck","goose","turkey","cow","sheep","pig","horse","mouse",
  // 家庭成员
  "grandparent","grandfather","grandmother","parent","father","mother","baby","uncle","aunt","wife","husband","son","daughter","sister","brother",
  // 昆虫
  "butterfly","bee","snail","dragonfly","caterpillar","ant",
  // 食草/鸟兽
  "bird","monkey","swallow","owl","panda","deer","giraffe","elephant","kangaroo","squirrel","bat",
  // 食肉/传说生物
  "dinosaur","dragon","tiger","lion","wolf","spider","bear","fox","snake",
  // 宠物
  "parrot","hamster","cat","kitten","rabbit","puppy","dog",
  // 人物
  "player","tour guide","visitor","tourist","waiter","waitress","singer","dancer","businessman","farmer","worker","postman","painter",
  "teacher","classmate","monitor","coach","pupil","cook","headmaster","student","doorkeeper",
  "doctor","police officer","firefighter"
]);
const ANIM_OVERRIDES = { giraffe: "live-sway" }; // 长颈鹿腿长，上下跳动像断腿，改为左右轻摆
function pickLiveAnim(word) {
  if (!LIVING_WORDS.has(word.en)) return "";
  if (ANIM_OVERRIDES[word.en]) return ANIM_OVERRIDES[word.en];
  const h = [...word.en].reduce((s2, c) => s2 + c.charCodeAt(0), 0);
  return LIVE_ANIMS[h % LIVE_ANIMS.length];
}

// 主题氛围粒子
const AMBIENT = {
  farm: ["🦋", "🍃", "✨", "🌸"], kitchen: ["✨", "💨", "🌸", "⭐"],
  forest: ["🍃", "🦋", "🍂", "✨"], sea: ["🫧", "🐠", "✨", "💧"],
  sky: ["☁️", "🕊️", "✨", "🌤️"], home: ["✨", "💖", "🌟", "🫧"],
  school: ["⭐", "✏️", "✨", "🎈"], street: ["🎈", "✨", "🍃", "⭐"],
  park: ["🦋", "🌸", "🍃", "✨"], music: ["🎵", "🎶", "✨", "🎈"],
  sport: ["⚽", "✨", "💫", "⭐"], zoo: ["🍃", "✨", "🦋", "🌟"],
  party: ["🎈", "✨", "🎉", "⭐"]
};
function addAmbient(wrap, theme) {
  const glyphs = AMBIENT[theme] || AMBIENT.home;
  for (let i = 0; i < 6; i++) {
    const s = document.createElement("span");
    s.className = "ambient";
    s.textContent = glyphs[i % glyphs.length];
    s.style.left = (5 + Math.random() * 88) + "%";
    s.style.top = (8 + Math.random() * 70) + "%";
    s.style.animationDuration = (5 + Math.random() * 6) + "s";
    s.style.animationDelay = (-Math.random() * 8) + "s";
    s.style.fontSize = (14 + Math.random() * 14) + "px";
    wrap.appendChild(s);
  }
}

function buildSceneView(opts = {}) {
  // opts: { labels:boolean, onWordClick(word, el), toolbar, progress }
  const body = $("#scene-body");
  body.innerHTML = "";
  const col = document.createElement("div");
  col.style.cssText = "display:flex;flex-direction:column;align-items:center;max-height:100%;min-width:0;";
  if (opts.progress) col.appendChild(opts.progress);
  if (opts.toolbar) col.appendChild(opts.toolbar);

  const wrap = document.createElement("div");
  wrap.className = "scene-wrap";
  // 内层定位基准：尺寸与图片渲染尺寸一致，覆盖层坐标才能与图片对齐
  const inner = document.createElement("div");
  inner.className = "scene-inner";
  const img = document.createElement("img");
  img.className = "scene-img";
  img.src = sceneImg(scene);
  img.draggable = false;
  inner.appendChild(img);
  wrap.appendChild(inner);

  // 场景级活体区域（lives）：从原图同位置裁剪精灵，静止时与底图完全重合，
  // 配合羽化遮罩做极轻微的呼吸/摆动动画，让人物动物"活"起来且不割裂
  (scene.lives || []).forEach(lv => {
    const [lx, ly, lw, lh] = scaleYBox(lv.box);
    const sp = document.createElement("div");
    sp.className = "live-sprite lv-move " + (lv.anim || "live-bob");
    sp.style.left = lx + "%"; sp.style.top = ly + "%";
    sp.style.width = lw + "%"; sp.style.height = lh + "%";
    sp.style.backgroundImage = `url("${sceneImg(scene)}")`;
    sp.style.backgroundSize = `${10000 / lw}% ${10000 / lh}%`;
    sp.style.backgroundPosition = `${lx / (100 - lw) * 100}% ${ly / (100 - lh) * 100}%`;
    sp.style.setProperty("--d", (-Math.random() * 3).toFixed(2) + "s");
    inner.appendChild(sp);
  });

  scene.words.forEach(w => {
    // 动画精灵用 animBox（若配置）以避开栅栏等静物，定位热区仍用 itemBox
    const [x, y, ww, hh] = scaleYBox(w.animBox || w.itemBox);
    // 全景活体精灵：只有有生命的东西才动，裁剪自同一张图，位置精确对齐
    const anim = pickLiveAnim(w);
    const sp = document.createElement("div");
    sp.className = "live-sprite" + (anim ? " " + anim : "");
    sp.style.left = x + "%"; sp.style.top = y + "%";
    sp.style.width = ww + "%"; sp.style.height = hh + "%";
    sp.style.backgroundImage = `url("${sceneImg(scene)}")`;
    sp.style.backgroundSize = `${10000 / ww}% ${10000 / hh}%`;
    sp.style.backgroundPosition = `${x / (100 - ww) * 100}% ${y / (100 - hh) * 100}%`;
    inner.appendChild(sp);

    // 透明热区（完全隐形）；原生标签图的热区直接罩住实物本体
    const [cx, cy, cw, ch] = scaleYBox(scene.nativeLabels ? w.itemBox : w.clickBox);
    const hs = document.createElement("div");
    hs.className = "hotspot";
    hs.style.left = cx + "%"; hs.style.top = cy + "%";
    hs.style.width = cw + "%"; hs.style.height = ch + "%";
    hs.addEventListener("click", e => {
      e.stopPropagation();
      opts.onWordClick && opts.onWordClick(w, hs);
    });
    inner.appendChild(hs);
  });

  if (opts.labels) buildWordLabels(inner, scene, opts.onWordClick, opts);

  addAmbient(inner, scene.bgm);
  col.appendChild(wrap);
  body.appendChild(col);
}

/* ---------------- 白色标签 + 箭头（自绘插画配套） ----------------
 * 标签为白色圆角卡片（英文+中文），自动摆放在物体附近并互不遮挡，
 * 再用 SVG 箭头把标签与物体连起来；点击标签即可放大朗读。 */
function buildWordLabels(inner, scene, onWordClick, opts = {}) {
  const svgNS = "http://www.w3.org/2000/svg";
  const arrowSvg = document.createElementNS(svgNS, "svg");
  arrowSvg.setAttribute("class", "label-arrows");
  inner.appendChild(arrowSvg);

  const layer = document.createElement("div");
  layer.className = "word-label-layer";
  inner.appendChild(layer);

  const words = scene.words.filter(w => w.itemBox);
  const labels = words.map(w => {
    const el = document.createElement("div");
    el.className = "word-label" + (scene.nativeLabels ? " ghost" : "");
    el.innerHTML = opts.zhOnly ? `<i>${w.zh || ""}</i>` : `<b>${w.en}</b><i>${w.zh || ""}</i>`;
    el.addEventListener("click", e => {
      e.stopPropagation();
      onWordClick && onWordClick(w, el);
    });
    layer.appendChild(el);
    return { word: w, el };
  });

  function layout() {
    const rect = inner.getBoundingClientRect();
    if (rect.width < 10) return;
    const PW = rect.width, PH = rect.height;
    const px = v => v / 100 * PW, py = v => v / 100 * PH;

    // 标签像素尺寸
    labels.forEach(L => {
      const r = L.el.getBoundingClientRect();
      L.w = r.width; L.h = r.height;
      const [x, y, ww, hh] = scaleYBox(L.word.itemBox);
      L.box = { x: px(x), y: py(y), w: px(ww), h: py(hh) };   // 像素（供箭头使用）
      L.pb = { x, y, w: ww, h: hh };                          // 百分比（供摆位网格使用）
      L.cx = L.box.x + L.box.w / 2;   // 物体中心
      L.cy = L.box.y + L.box.h / 2;
    });

    // 精确矩形碰撞摆位：标签互不重叠，不压他人物体框（同 host 的框互不视为障碍）
    const itemRects = [];  // {x,y,w,h,owner}
    const labelRects = []; // 已放置标签
    const hit = (x, y, w, h, o) => x < o.x + o.w && x + w > o.x && y < o.y + o.h && y + h > o.y;
    const test = (x, y, w, h, owner) => {
      if (x < 1 || y < 1 || x + w > 99 || y + h > 99) return false;
      if (labelRects.some(o => hit(x, y, w, h, o))) return false;
      return !itemRects.some(o => {
        if (o.owner === owner) return false;
        const h1 = owner.word && owner.word.host, h2 = o.owner.word && o.owner.word.host;
        if (h1 && h1 === h2) return false;
        return hit(x, y, w, h, o);
      });
    };
    // 物体框进入禁占列表（四周留 0.4% 边距）
    labels.forEach(L => itemRects.push({ x: L.pb.x - 0.4, y: L.pb.y - 0.4, w: L.pb.w + 0.8, h: L.pb.h + 0.8, owner: L }));

    // 钉位标签优先放置：data 提供 labelPos=[x,y]（百分比，标签中心点）时跳过自动摆位，
    // 直接放到指定位置（仍占位为障碍，自动标签会避开它）
    labels.forEach(L => {
      if (!L.word.labelPos) return;
      const lw = L.w / PW * 100, lh = L.h / PH * 100;
      const [pX, pY] = L.word.labelPos;
      const x = Math.min(Math.max(pX - lw / 2, 0.5), 99.5 - lw);
      const y = Math.min(Math.max(pY - lh / 2, 0.5), 99.5 - lh);
      L.above = y + lh < L.pb.y;
      L.x = x / 100 * PW;
      L.y = y / 100 * PH;
      labelRects.push({ x, y, w: lw, h: lh });
    });

    // 自上而下贪心摆放：标签紧贴物体四周，由近到远选位（箭头才会像原版一样短）
    const sideUse = {}; // 各方向已放标签数（用于分散摆位）
    const order = [...labels].sort((a, b) => a.pb.y - b.pb.y);
    order.forEach(L => {
      if (L.word.labelPos) return; // 已钉位
      const lw = L.w / PW * 100, lh = L.h / PH * 100;
      const ib = L.pb, icx = ib.x + ib.w / 2, icy = ib.y + ib.h / 2;
      const CX = v => Math.min(Math.max(v, 1), 99 - lw);
      const CY = v => Math.min(Math.max(v, 1), 99 - lh);
      // 候选位：8 个方向 × 逐级增大的贴边间隙
      const dirs = [[0,-1],[0,1],[-1,0],[1,0],[-0.7,-1],[0.7,-1],[-0.7,1],[0.7,1]];
      const cands = [];
      for (const gap of [0.9, 2, 3.5]) {
        for (const [fx, fy] of dirs) {
          let x, y;
          if (fx === 0) { x = icx - lw / 2; y = fy < 0 ? ib.y - lh - gap : ib.y + ib.h + gap; }
          else if (fy === 0) { x = fx < 0 ? ib.x - lw - gap : ib.x + ib.w + gap; y = icy - lh / 2; }
          else { x = fx < 0 ? ib.x - lw + lw * 0.4 - gap : ib.x + ib.w - lw * 0.4 + gap; y = fy < 0 ? ib.y - lh - gap : ib.y + ib.h + gap; }
          x = CX(x); y = CY(y);
          const side = (fx === 0 && fy < 0) ? 'N' : (fx === 0 && fy > 0) ? 'S' : (fx < 0 && fy === 0) ? 'W' : (fx > 0 && fy === 0) ? 'E' : (fx < 0 ? (fy < 0 ? 'NW' : 'SW') : (fy < 0 ? 'NE' : 'SE'));
          cands.push({ x, y, d: Math.hypot(x + lw / 2 - icx, y + lh / 2 - icy), side });
        }
      }
      cands.sort((a, b) => a.d - b.d);
      // 分散摆位：同一方向已被邻近标签用过则加罚分，避免标签堆在物体同一侧
      const scored = cands.map(c => ({ ...c, s: c.d + (sideUse[c.side] || 0) * 3 }));
      scored.sort((a, b) => a.s - b.s);
      let best = scored.find(c => test(c.x, c.y, lw, lh, L)) || null;
      if (!best) {
        // 螺旋搜索：由近及远（保底）
        outer:
        for (let ring = 1; ring <= 12; ring++) {
          for (let dr = -ring; dr <= ring; dr++) {
            for (let dc = -ring; dc <= ring; dc++) {
              if (Math.max(Math.abs(dr), Math.abs(dc)) !== ring) continue;
              const x = CX(icx - lw / 2 + dc * 1.25), y = CY(icy - lh / 2 + dr * 1);
              if (test(x, y, lw, lh, L)) { best = { x, y }; break outer; }
            }
          }
        }
      }
      if (!best) {
        // 兜底：选与已占区重叠最少的候选位
        let bestOv = Infinity;
        for (const c of cands) {
          let ov = 0;
          for (const o of labelRects) if (hit(c.x, c.y, lw, lh, o)) ov++;
          for (const o of itemRects) {
            if (o.owner === L) continue;
            const h1 = L.word && L.word.host, h2 = o.owner.word && o.owner.word.host;
            if (h1 && h1 === h2) continue;
            if (hit(c.x, c.y, lw, lh, o)) ov++;
          }
          if (ov < bestOv) { bestOv = ov; best = c; }
        }
      }
      L.above = best.y + lh < ib.y;
      L.x = best.x / 100 * PW;
      L.y = best.y / 100 * PH;
      labelRects.push({ x: best.x, y: best.y, w: lw, h: lh });
      if (best.side) sideUse[best.side] = (sideUse[best.side] || 0) + 1;
    });

    labels.forEach(L => {
      L.el.style.left = (L.x / PW * 100) + "%";
      L.el.style.top = (L.y / PH * 100) + "%";
    });

    // 画箭头：从标签边缘指向物体框边缘（原生标签图已自带箭头，跳过）
    if (scene.nativeLabels) return;
    arrowSvg.setAttribute("width", PW);
    arrowSvg.setAttribute("height", PH);
    arrowSvg.innerHTML = '<defs><marker id="arrowHead" markerWidth="7" markerHeight="7" refX="5.5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#3a3a3a"/></marker></defs>';
    labels.forEach(L => {
      const lcx = L.x + L.w / 2, lcy = L.y + L.h / 2;
      const b = L.box;
      // 物体框上离标签中心最近的点
      let tx = Math.min(Math.max(lcx, b.x), b.x + b.w);
      let ty = Math.min(Math.max(lcy, b.y), b.y + b.h);
      if (tx > b.x && tx < b.x + b.w && ty > b.y && ty < b.y + b.h) {
        // 标签中心在框内：取朝向标签一侧的边中点
        const dl = lcx - b.x, dr = b.x + b.w - lcx, dt = lcy - b.y, db = b.y + b.h - lcy;
        const m = Math.min(dl, dr, dt, db);
        if (m === dt) ty = b.y; else if (m === db) ty = b.y + b.h;
        else if (m === dl) tx = b.x; else tx = b.x + b.w;
      }
      // 标签边缘上离目标点最近的点作为起点
      let ax = Math.min(Math.max(tx, L.x), L.x + L.w);
      let ay = Math.min(Math.max(ty, L.y), L.y + L.h);
      if (ax > L.x && ax < L.x + L.w && ay > L.y && ay < L.y + L.h) {
        ay = L.above ? L.y + L.h : L.y;
      }
      arrowSvg.innerHTML += `<line x1="${ax}" y1="${ay}" x2="${tx}" y2="${ty}" stroke="#3a3a3a" stroke-width="2" stroke-linecap="round" marker-end="url(#arrowHead)"/>`;
    });
  }

  // 首次布局要等图片与标签渲染完成；另加延时重排兜底过渡期的误测
  const img = inner.querySelector(".scene-img");
  const relayout = () => requestAnimationFrame(layout);
  if (img.complete) relayout();
  else img.addEventListener("load", relayout, { once: true });
  setTimeout(relayout, 250);
  setTimeout(relayout, 700);
  if (window.ResizeObserver) {
    let raf = 0;
    new ResizeObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(layout);
    }).observe(inner);
  }
}

/* ---------------- 放大裁剪舞台 ---------------- */
function buildZoomStage(word, animClass, size = 340) {
  const [x, y, w, h] = scaleYBox(word.itemBox);
  const stage = document.createElement("div");
  stage.className = "zoom-stage";
  const width = Math.min(size, 480);
  const height = width * (h / w);
  stage.style.width = width + "px";
  stage.style.height = Math.min(height, 360) + "px";
  const crop = document.createElement("div");
  crop.className = "zoom-crop " + (animClass || "anim-none");
  crop.style.backgroundImage = `url("${sceneImg(scene)}")`;
  // 百分比裁剪公式
  crop.style.backgroundSize = `${10000 / w}% ${10000 / h}%`;
  crop.style.backgroundPosition = `${x / (100 - w) * 100}% ${y / (100 - h) * 100}%`;
  stage.appendChild(crop);
  return stage;
}

/* ---------------- 弹窗 ---------------- */
function openZoom(contentEl) {
  const card = $("#zoom-card");
  card.innerHTML = "";
  card.appendChild(contentEl);
  $("#zoom-modal").classList.remove("hidden");
}
function closeZoom() { $("#zoom-modal").classList.add("hidden"); }
$("#zoom-modal").addEventListener("click", e => {
  if (e.target === e.currentTarget) closeZoom();
});

/* 撒花 + 关闭按钮通用 */
function addCloseBtn(parent, afterClose) {
  const b = document.createElement("button");
  b.className = "btn-round";
  b.textContent = "❌";
  b.style.cssText = "width:52px;height:52px;font-size:22px;margin-bottom:6px;";
  b.addEventListener("click", () => { closeZoom(); afterClose && afterClose(); });
  parent.prepend(b);
}

/* =========================================================
 * 阶段：单词初识小天地
 * ========================================================= */
function enterLearn() {
  const prog = Store.scene(scene.id);
  // 清理旧存档中已不存在的单词记录
  prog.learned = prog.learned.filter(en => scene.words.some(w => w.en === en));
  const progress = document.createElement("div");
  progress.className = "stage-progress";
  const refresh = () => {
    progress.innerHTML = `📖 单词初识小天地 —— 已认识 <b>${prog.learned.length}</b> / ${scene.words.length} 个单词`;
  };
  refresh();

  buildSceneView({
    labels: true,
    progress,
    onWordClick(word) {
      // 标记认识
      if (!prog.learned.includes(word.en)) { prog.learned.push(word.en); Store.save(); refresh(); }
      showLearnZoom(word, () => {
        if (prog.learned.length >= scene.words.length && prog.done < 1 && !prog.learnDone) {
          // 解锁第一级（只提示一次）
          prog.learnDone = true;
          Store.save();
          AudioEngine.sfxUnlock();
          sparkleBurst(window.innerWidth / 2, window.innerHeight / 2);
          toast("🌟 太棒了！「单词侦察站」解锁啦", 2600);
          markStageStep();
        }
      });
    }
  });
}

function showLearnZoom(word, afterClose) {
  const box = document.createElement("div");
  addCloseBtn(box, afterClose);
  box.appendChild(buildZoomStage(word, pickAnim(word.en, word.sound), 360));

  const en = document.createElement("div");
  en.className = "zoom-word-en";
  en.textContent = word.en;
  const zh = document.createElement("div");
  zh.className = "zoom-word-zh";
  zh.textContent = word.zh;
  box.appendChild(en); box.appendChild(zh);

  // 短语搭配
  const ph = document.createElement("div");
  ph.className = "zoom-phrases";
  ph.innerHTML = "<h3>💬 常用短语搭配（点我听一听）</h3>";
  (word.phrases || []).forEach(p => {
    const chip = document.createElement("span");
    chip.className = "phrase-chip";
    chip.innerHTML = `${p.en}<span class="ph-zh">${p.zh || ""}</span>`;
    chip.addEventListener("click", () => AudioEngine.speakPhrase(p.en));
    ph.appendChild(chip);
  });
  box.appendChild(ph);

  const actions = document.createElement("div");
  actions.className = "zoom-actions";
  const replay = document.createElement("button");
  replay.className = "btn-cute blue";
  replay.textContent = "🔊 再听一次";
  replay.addEventListener("click", () => AudioEngine.speakWord(word.en));
  actions.appendChild(replay);
  box.appendChild(actions);

  openZoom(box);
  AudioEngine.speakWord(word.en); // 初识小天地：直接朗读单词，不带叫声
}

/* =========================================================
 * 第一级：单词侦察站（说 / 听）
 * ========================================================= */
function enterL1() {
  const prog = Store.scene(scene.id);
  practiceSet = new Set();
  prog.listenHit = (prog.listenHit || []).filter(en => scene.words.some(w => w.en === en));

  const toggle = document.createElement("div");
  toggle.className = "mode-toggle";
  const bSay = document.createElement("button");
  bSay.textContent = "说";
  const bListen = document.createElement("button");
  bListen.textContent = "听";
  toggle.appendChild(bSay); toggle.appendChild(bListen);

  const hint = document.createElement("div");
  hint.className = "mode-hint";

  const progress = document.createElement("div");
  progress.className = "stage-progress";

  function refreshProgress() {
    progress.innerHTML = sayMode
      ? `🔍 已练习 <b>${practiceSet.size}</b> / ${scene.words.length} 个单词`
      : `👂 已听对 <b>${prog.listenHit.length}</b> / ${scene.words.length} 个单词`;
  }

  let listenTarget = null;

  function renderMode() {
    bSay.classList.toggle("active", sayMode);
    bListen.classList.toggle("active", !sayMode);
    refreshProgress();

    if (sayMode) {
      hint.textContent = "👆 点一点中文，认识它的英文说法吧！";
      buildSceneView({
        labels: true,
        zhOnly: true,
        progress,
        toolbar: wrapToolbar(toggle, hint),
        onWordClick(word, el) {
          AudioEngine.sfxClick();
          showSayZoom(word, () => {
            practiceSet.add(word.en); refreshProgress();
            checkL1Done();
          });
        }
      });
      listenTarget = null;
    } else {
      hint.textContent = "👂 听一听，点出你听到的单词吧！全部听对才能解锁下一关噢！";
      const bar = wrapToolbar(toggle, hint, replayBtn);
      buildSceneView({
        progress,
        toolbar: bar,
        onWordClick(word, el) {
          if (!listenTarget) { toast("先点上面的喇叭听一听哦"); return; }
          if (word.en === listenTarget.en) {
            AudioEngine.sfxCorrect();
            el.classList.add("correct-flash");
            setTimeout(() => el.classList.remove("correct-flash"), 700);
            const t = listenTarget; listenTarget = null;
            showListenResult(t, () => {
              practiceSet.add(t.en);
              if (!prog.listenHit.includes(t.en)) { prog.listenHit.push(t.en); Store.save(); }
              refreshProgress(); checkL1Done();
              pickListenTarget(); // 答对后自动播放下一个单词
            });
          } else {
            AudioEngine.sfxWrong();
            el.classList.add("wrong-shake");
            setTimeout(() => el.classList.remove("wrong-shake"), 500);
            AudioEngine.speakWord(listenTarget.en);
          }
        }
      });
      pickListenTarget();
    }
  }

  function wrapToolbar(...items) {
    const bar = document.createElement("div");
    bar.className = "mode-toolbar";
    items.forEach(it => bar.appendChild(it));
    return bar;
  }

  function pickListenTarget() {
    const remaining = scene.words.filter(w => !prog.listenHit.includes(w.en));
    listenTarget = remaining.length ? remaining[Math.floor(Math.random() * remaining.length)] : null;
    if (listenTarget) setTimeout(() => AudioEngine.speakWord(listenTarget.en), 600);
  }

  function checkL1Done() {
    if (scene.words.every(w => prog.listenHit.includes(w.en))) {
      completeStage(1);
      setTimeout(() => { curStage = "l1"; enterL1(); }, 400);
    }
  }

  // 听模式再听按钮
  const replayBtn = document.createElement("button");
  replayBtn.className = "btn-round";
  replayBtn.textContent = "🔊";
  replayBtn.title = "再听一次";
  replayBtn.addEventListener("click", () => {
    if (listenTarget) AudioEngine.speakWord(listenTarget.en);
  });

  bSay.addEventListener("click", () => { sayMode = true; AudioEngine.sfxClick(); renderMode(); });
  bListen.addEventListener("click", () => { sayMode = false; AudioEngine.sfxClick(); renderMode(); });

  renderMode();
}

function showSayZoom(word, afterClose) {
  const box = document.createElement("div");
  addCloseBtn(box, afterClose);
  box.appendChild(buildZoomStage(word, pickAnim(word.en, word.sound), 340));
  const zh = document.createElement("div");
  zh.className = "zoom-word-zh";
  zh.style.fontSize = "34px";
  zh.textContent = word.zh;
  box.appendChild(zh);

  const enDiv = document.createElement("div");
  enDiv.className = "zoom-word-en";
  enDiv.style.fontSize = "40px";
  enDiv.textContent = word.en;
  box.insertBefore(enDiv, zh);
  openZoom(box);
  AudioEngine.soundThenSpeak(word.sound, word.en);
}

function showListenResult(word, afterClose) {
  const box = document.createElement("div");
  addCloseBtn(box, afterClose);
  box.appendChild(buildZoomStage(word, pickAnim(word.en, word.sound), 320));
  const en = document.createElement("div");
  en.className = "zoom-word-en";
  en.textContent = word.en;
  const zh = document.createElement("div");
  zh.className = "zoom-word-zh";
  zh.textContent = word.zh;
  box.appendChild(en); box.appendChild(zh);
  const ok = document.createElement("div");
  ok.style.cssText = "font-size:26px;color:#37985f;font-weight:bold;";
  ok.textContent = "✅ 答对啦！";
  box.appendChild(ok);
  openZoom(box);
  AudioEngine.soundThenSpeak(word.sound, word.en);
  AudioEngine.sfxCorrect();
}

/* =========================================================
 * 第二级：发音试炼台（录音 + 分音素评估）
 * ========================================================= */
// 简易音素/音节切分
const DIGRAPHS = ["igh","tch","dge","th","sh","ch","wh","ph","ck","ng","oo","ee","ea","oa","ai","ay","ou","ow","oi","oy","ar","er","ir","or","ur","ie","ue","ui"];
function splitPhonemes(word) {
  const w = word.toLowerCase();
  const parts = [];
  let i = 0;
  const vowels = "aeiou";
  while (i < w.length) {
    let matched = null;
    for (const d of DIGRAPHS) {
      if (w.startsWith(d, i)) { matched = d; break; }
    }
    if (matched) { parts.push(matched); i += matched.length; continue; }
    const c = w[i];
    if (vowels.includes(c)) {
      // 连续元音合并
      let j = i;
      while (j < w.length && vowels.includes(w[j]) && !DIGRAPHS.some(d => w.startsWith(d, j))) j++;
      parts.push(w.slice(i, j)); i = j;
    } else {
      // 辅音：单个，但末尾不发音 e 单独
      parts.push(c); i++;
    }
  }
  // 合并单独的 e 结尾（如 cake 的 e）
  if (parts.length >= 2 && parts[parts.length - 1] === "e" && "aeiou".includes(parts[parts.length - 2][0]) === false) {
    // 保持不变，可读作 e
  }
  return parts;
}

function enterL2() {
  practiceSet = new Set();
  const progress = document.createElement("div");
  progress.className = "stage-progress";
  progress.innerHTML = `🎙️ 已挑战 <b>0</b> / ${scene.words.length} 个单词`;

  const hint = document.createElement("div");
  hint.className = "mode-hint";
  hint.textContent = "👆 点击画面中的东西，然后跟着喇叭读一读吧！读准所有单词才能过关噢！";

  buildSceneView({
    progress,
    toolbar: (() => { const bar = document.createElement("div"); bar.className = "mode-toolbar"; bar.appendChild(hint); return bar; })(),
    onWordClick(word) {
      AudioEngine.sfxClick();
      showPronZoom(word, () => {
        practiceSet.add(word.en);
        progress.innerHTML = `🎙️ 已读准 <b>${practiceSet.size}</b> / ${scene.words.length} 个单词`;
        if (practiceSet.size >= scene.words.length) completeStage(2);
      });
    }
  });
}

function showPronZoom(word, afterClose) {
  const box = document.createElement("div");
  addCloseBtn(box); // 手动关闭不计入，读准才计入
  box.appendChild(buildZoomStage(word, pickAnim(word.en, word.sound), 320));

  const parts = splitPhonemes(word.en);
  const partsRow = document.createElement("div");
  partsRow.className = "phon-parts";
  parts.forEach(p => {
    const s = document.createElement("span");
    s.className = "phon-part";
    s.textContent = p;
    partsRow.appendChild(s);
  });
  box.appendChild(partsRow);

  const note = document.createElement("div");
  note.className = "rec-note";
  note.textContent = "点下方麦克风，读出单词，看看每个音的表现！";
  box.appendChild(note);

  const actions = document.createElement("div");
  actions.className = "zoom-actions";

  const playBtn = document.createElement("button");
  playBtn.className = "btn-round";
  playBtn.textContent = "🔊";
  playBtn.title = "听标准发音";
  playBtn.addEventListener("click", () => AudioEngine.soundThenSpeak(word.sound, word.en));

  const recBtn = document.createElement("button");
  recBtn.className = "btn-round";
  recBtn.textContent = "🎤";
  recBtn.title = "录下我的读音";

  actions.appendChild(playBtn);
  actions.appendChild(recBtn);
  box.appendChild(actions);

  openZoom(box);
  AudioEngine.soundThenSpeak(word.sound, word.en, 0.4);

  /* ---- 录音 + 语音识别评估 ---- */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let pronPassed = false; // 读准了才计入过关
  let mediaRecorder = null, chunks = [], stream = null;

  recBtn.addEventListener("click", async () => {
    if (recBtn.classList.contains("recording")) return;
    AudioEngine.sfxClick();
    recBtn.classList.add("recording");
    note.textContent = "🎙️ 正在打开麦克风…";

    let recognized = null, recogError = null, recog = null;
    if (SR) {
      try {
        recog = new SR();
        recog.lang = "en-US";
        recog.interimResults = false;
        recog.maxAlternatives = 3;
        recog.onresult = e => { recognized = e.results[0]; };
        recog.onerror = e => { recogError = e.error; };
        try { recog.start(); } catch (e) {}
      } catch (e) {}
    }

    // 同时录音供回放
    chunks = [];
    let recording = Promise.resolve(null);
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorder = new MediaRecorder(stream);
      const recorder = mediaRecorder;
      recording = new Promise(resolve => {
        recorder.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
        recorder.onstop = () => resolve(new Blob(chunks, { type: recorder.mimeType }));
        recorder.onerror = () => resolve(null);
      });
      recorder.start();
    } catch (e) {
      stream?.getTracks().forEach(t => t.stop());
      mediaRecorder = null;
      if (!recogError && ["NotAllowedError", "PermissionDeniedError", "NotFoundError"].includes(e.name)) recogError = "not-allowed";
    }
    note.textContent = "🎙️ 请大声读出这个单词…";

    // 录 2.8 秒后停止评估
    setTimeout(async () => {
      try { recog?.stop(); } catch (e) {}
      try { if (mediaRecorder && mediaRecorder.state !== "inactive") mediaRecorder.stop(); } catch (e) {}
      const blob = mediaRecorder ? await Promise.race([recording, new Promise(resolve => setTimeout(() => resolve(null), 1000))]) : null;
      if (stream) stream.getTracks().forEach(t => t.stop());
      recBtn.classList.remove("recording");

      // 回放按钮
      if (blob?.size) {
        const url = URL.createObjectURL(blob);
        const audio = new Audio(url);
        const playMine = document.createElement("button");
        playMine.className = "btn-round";
        playMine.textContent = "▶️";
        playMine.title = "听听自己的录音";
        playMine.addEventListener("click", () => audio.play());
        actions.appendChild(playMine);
      }

      // 分音素评分：没有大错误（无棕色缺失音）才算读过这个词
      if (recognized) {
        const said = (recognized[0].transcript || "").toLowerCase().replace(/[^a-z]/g, "");
        const pass = assess(word.en, said, recognized[0].confidence || 0.8);
        note.textContent = saidFeedback(word.en);
        if (pass) {
          if (!pronPassed) { pronPassed = true; afterClose && afterClose(); }
          setTimeout(closeZoom, 1000);
        } else {
          note.textContent = "💪 有几个音没读准（棕色部分），再大声试一次吧！";
        }
      } else if (recogError === "no-speech") {
        note.textContent = "😿 没听到声音，再试一次大声读吧！";
        return;
      } else if (recogError === "not-allowed" || recogError === "service-not-allowed") {
        // 麦克风被禁用无法评分：视为通过，避免卡关
        parts.forEach(p => p.className = "phon-part y");
        note.textContent = "🎤 麦克风没开，先听听录音对照一下吧～";
        if (!pronPassed) { pronPassed = true; afterClose && afterClose(); }
        setTimeout(closeZoom, 1200);
      } else if (!SR) {
        // 浏览器不支持识别：全部标黄，请自己对照（无法评判，视为通过）
        parts.forEach(p => p.className = "phon-part y");
        note.textContent = "此浏览器不支持自动评分，听听录音自己评一评吧～";
        if (!pronPassed) { pronPassed = true; afterClose && afterClose(); }
        setTimeout(closeZoom, 1200);
      } else {
        note.textContent = "🤔 没听清楚，再大声试一次吧！";
        return;
      }
    }, 2800);
  });

  function assess(target, said, confidence) {
    const t = target.toLowerCase();
    const els = [...partsRow.children];
    if (said === t) {
      els.forEach(e => e.className = "phon-part g");
      return true;
    }
    // 逐音素判断：前缀命中→绿，包含→黄，缺失→棕
    let pos = 0;
    els.forEach((e, idx) => {
      const p = parts[idx];
      const tSegment = t.slice(pos, pos + p.length);
      pos += p.length;
      const saidPrefix = said.slice(0, pos);
      if (said.startsWith(t.slice(0, pos))) e.className = "phon-part g";
      else if (said.includes(p)) e.className = "phon-part y";
      else if (saidPrefix && levenshtein(saidPrefix, t.slice(0, pos)) <= Math.ceil(pos / 4)) e.className = "phon-part y";
      else e.className = "phon-part b";
    });
    if (confidence < 0.4) els.forEach(e => { if (e.classList.contains("g")) e.className = "phon-part y"; });
    return !els.some(e => e.classList.contains("b"));
  }

  function saidFeedback(target) {
    const els = [...partsRow.children];
    if (els.every(e => e.classList.contains("g"))) return "🌟 太棒了！每个音都很标准！";
    if (els.some(e => e.classList.contains("b"))) return "💪 有几个音要多练习哦（棕色部分）！";
    return "👍 不错的尝试！黄色部分再靠近一点就更棒啦！";
  }
}

function levenshtein(a, b) {
  const m = a.length, n = b.length;
  const dp = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return dp[m][n];
}

/* =========================================================
 * 第三级：字母排排乐
 * ========================================================= */
function enterL3() {
  const queue = shuffle(scene.words.map(w => w.en));
  const results = { ok: [], miss: [] };
  let idx = 0;

  const progress = document.createElement("div");
  progress.className = "stage-progress";

  const hint = document.createElement("div");
  hint.className = "mode-hint";
  hint.textContent = "👆 点击画面中的东西，把字母按顺序排好吧！全部拼对才能过关噢！";

  buildSceneView({
    progress,
    toolbar: (() => { const bar = document.createElement("div"); bar.className = "mode-toolbar"; bar.appendChild(hint); return bar; })(),
    onWordClick(word) {
      AudioEngine.sfxClick();
      showSpellZoom(word, { keyboard: false, onDone(ok) {
        if (ok && !results.ok.includes(word.en)) {
          results.ok.push(word.en);
          idx++;
          refresh();
          if (idx >= scene.words.length) setTimeout(() => showSummary(results, 3), 800);
        } else if (!ok) {
          results.miss.push(word.en);
          toast("💪 再点这个词，再试一次吧！");
        }
      }});
    }
  });

  function refresh() {
    progress.innerHTML = `🔤 已拼对 <b>${idx}</b> / ${scene.words.length} 个单词`;
  }
  refresh();
}

/* 第三/四级共用：拼写弹窗。opts: { keyboard:boolean, onDone(ok) } */
function showSpellZoom(word, opts) {
  const letters = word.en.toLowerCase().split("");
  const pool = shuffle(letters.map((c, i) => ({ c, id: i })));
  const filled = [];
  let errorCount = 0, hintLevel = 0, zhShown = false;

  const box = document.createElement("div");
  const closeBtn = document.createElement("button");
  closeBtn.className = "btn-round";
  closeBtn.textContent = "❌";
  closeBtn.style.cssText = "width:52px;height:52px;font-size:22px;margin-bottom:6px;";
  closeBtn.addEventListener("click", () => { closeZoom(); opts.onDone && opts.onDone(false); });
  box.appendChild(closeBtn);

  box.appendChild(buildZoomStage(word, pickAnim(word.en, word.sound), 300));

  const zhDiv = document.createElement("div");
  zhDiv.className = "zoom-word-zh";
  zhDiv.style.minHeight = "34px";
  box.appendChild(zhDiv);

  // 填空横线
  const blanksRow = document.createElement("div");
  blanksRow.className = "blanks-row";
  const slots = letters.map(() => {
    const s = document.createElement("div");
    s.className = "blank-slot";
    blanksRow.appendChild(s);
    return s;
  });
  box.appendChild(blanksRow);

  const feedback = document.createElement("div");
  feedback.className = "rec-note";
  box.appendChild(feedback);

  const actions = document.createElement("div");
  actions.className = "zoom-actions";

  let finished = false;

  function finish(ok) {
    if (finished) return;
    finished = true;
    AudioEngine.soundThenSpeak(word.sound, word.en);
    if (ok) {
      feedback.textContent = "🎉 拼写正确！";
      celebrateSpell();
    } else {
      spellStreak = 0;
      feedback.textContent = "📖 正确答案是 " + word.en;
    }
    slots.forEach((s, i) => { s.textContent = letters[i]; s.classList.add("filled"); });
    setTimeout(() => { closeZoom(); opts.onDone && opts.onDone(ok); }, 1600);
  }

  function tryLetter(c, tileEl) {
    const next = letters[filled.length];
    if (c === next) {
      AudioEngine.sfxType();
      const s = slots[filled.length];
      s.textContent = c.toUpperCase();
      s.classList.add("filled");
      filled.push(c);
      if (tileEl) tileEl.classList.add("used");
      if (filled.length === letters.length) setTimeout(() => finish(errorCount === 0), 350);
    } else {
      errorCount++;
      AudioEngine.sfxWrong();
      if (tileEl) {
        tileEl.classList.remove("error");
        void tileEl.offsetWidth;
        tileEl.classList.add("error");
      }
      slots[Math.min(filled.length, slots.length - 1)].classList.add("wrong");
      setTimeout(() => slots.forEach(s => s.classList.remove("wrong")), 450);
    }
  }

  if (!opts.keyboard) {
    // 字母块
    const poolRow = document.createElement("div");
    poolRow.className = "letters-pool";
    pool.forEach(item => {
      const t = document.createElement("button");
      t.className = "letter-tile";
      t.textContent = item.c;
      t.addEventListener("click", () => tryLetter(item.c, t));
      poolRow.appendChild(t);
    });
    box.appendChild(poolRow);

    const skip = document.createElement("button");
    skip.className = "btn-cute orange";
    skip.textContent = "跳过这题";
    skip.addEventListener("click", () => finish(false));
    actions.appendChild(skip);
  } else {
    // 键盘
    const kb = document.createElement("div");
    const rows = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];
    rows.forEach(r => {
      const row = document.createElement("div");
      row.className = "kb-row";
      if (r === "ZXCVBNM") {
        const back = document.createElement("button");
        back.className = "kb-key wide";
        back.textContent = "⌫ 退格";
        back.addEventListener("click", () => {
          if (filled.length && !finished) {
            filled.pop();
            const s = slots[filled.length];
            s.textContent = ""; s.classList.remove("filled", "hint");
            AudioEngine.sfxType();
          }
        });
        row.appendChild(back);
      }
      r.split("").forEach(ch => {
        const k = document.createElement("button");
        k.className = "kb-key";
        k.textContent = ch.toLowerCase();
        k.addEventListener("click", () => {
          if (finished || filled.length >= letters.length) return;
          tryLetter(ch.toLowerCase(), null);
        });
        row.appendChild(k);
      });
      kb.appendChild(row);
    });
    box.appendChild(kb);

    // 提示按钮（三次）
    const hintBtn = document.createElement("button");
    hintBtn.className = "btn-cute blue";
    hintBtn.textContent = "💡 提示";
    hintBtn.addEventListener("click", () => {
      AudioEngine.sfxClick();
      hintLevel++;
      if (hintLevel === 1) {
        zhDiv.textContent = word.zh;
        feedback.textContent = "提示1：中文意思在上面啦！";
      } else if (hintLevel === 2) {
        const n = letters.length >= 6 ? 2 : 1;
        const idxs = shuffle(letters.map((_, i) => i)).slice(0, n);
        idxs.forEach(i => {
          slots[i].textContent = letters[i];
          slots[i].classList.add("hint");
          filled[i] = letters[i];
        });
        feedback.textContent = "提示2：给你几个字母！";
      } else {
        hintBtn.disabled = true;
        zhDiv.textContent = word.zh;
        feedback.textContent = "完整单词是：" + word.en;
        AudioEngine.speakWord(word.en);
        hintLevel = 3;
      }
      hintBtn.textContent = ["💡 提示", "💡 提示(2/3)", "💡 提示(3/3)"][Math.min(hintLevel - 1, 2)];
    });
    actions.appendChild(hintBtn);

    const skip = document.createElement("button");
    skip.className = "btn-cute orange";
    skip.textContent = "跳过这题";
    skip.addEventListener("click", () => finish(false));
    actions.appendChild(skip);
  }

  box.appendChild(actions);
  openZoom(box);
  AudioEngine.playSound(word.sound);
}

/* =========================================================
 * 第四级：拼写挑战舱
 * ========================================================= */
function enterL4() {
  const queue = shuffle(scene.words.map(w => w.en));
  const results = { ok: [], miss: [] };
  let idx = 0;

  const progress = document.createElement("div");
  progress.className = "stage-progress";
  const hint = document.createElement("div");
  hint.className = "mode-hint";
  hint.textContent = "⌨️ 点击画面中的东西，凭记忆默写单词吧！全部拼对才能通关噢！";

  buildSceneView({
    progress,
    toolbar: (() => { const bar = document.createElement("div"); bar.className = "mode-toolbar"; bar.appendChild(hint); return bar; })(),
    onWordClick(word) {
      AudioEngine.sfxClick();
      showSpellZoom(word, { keyboard: true, onDone(ok) {
        if (ok && !results.ok.includes(word.en)) {
          results.ok.push(word.en);
          idx++;
          refresh();
          if (idx >= scene.words.length) setTimeout(() => showSummary(results, 4), 800);
        } else if (!ok) {
          results.miss.push(word.en);
          toast("💪 再点这个词，再试一次吧！");
        }
      }});
    }
  });

  function refresh() {
    progress.innerHTML = `⌨️ 已默写对 <b>${idx}</b> / ${scene.words.length} 个单词`;
  }
  refresh();
}

/* ---------------- 汇总 ---------------- */
function showSummary(results, level) {
  const box = document.createElement("div");
  box.className = "summary-card";

  const title = document.createElement("div");
  title.className = "summary-title";
  title.textContent = level >= TOTAL_LEVELS ? "🏆 挑战完成！" : "🎉 一组完成！";
  box.appendChild(title);

  const list = document.createElement("div");
  list.className = "summary-list";

  const okWrap = document.createElement("div");
  okWrap.className = "ok";
  okWrap.innerHTML = `<h3>✅ 拼写正确（${results.ok.length}）</h3>`;
  results.ok.forEach(en => {
    const w = document.createElement("span");
    w.className = "summary-word";
    w.textContent = en;
    w.style.cursor = "pointer";
    w.addEventListener("click", () => AudioEngine.speakWord(en));
    okWrap.appendChild(w);
  });
  list.appendChild(okWrap);

  if (results.miss.length) {
    const missWrap = document.createElement("div");
    missWrap.className = "miss";
    missWrap.innerHTML = `<h3>📝 还需加油（${results.miss.length}）</h3>`;
    results.miss.forEach(en => {
      const w = document.createElement("span");
      w.className = "summary-word";
      w.textContent = en;
      w.style.cursor = "pointer";
      w.addEventListener("click", () => AudioEngine.speakWord(en));
      missWrap.appendChild(w);
    });
    list.appendChild(missWrap);
  }
  box.appendChild(list);

  const actions = document.createElement("div");
  actions.className = "zoom-actions";
  const btn = document.createElement("button");
  btn.className = "btn-cute";
  btn.textContent = level >= TOTAL_LEVELS ? "🚀 继续下一关" : "🔁 再挑战一次";
  btn.addEventListener("click", () => {
    closeZoom();
    completeStage(level);
    // 重新开始本级或回到地图
    if (level >= TOTAL_LEVELS) { renderMap(); showScreen("map"); }
    else { curStage = "l" + level; enterStage("l" + level); }
  });
  actions.appendChild(btn);
  box.appendChild(actions);

  $("#summary-card").innerHTML = "";
  $("#summary-card").appendChild(box);
  $("#summary-modal").classList.remove("hidden");
  AudioEngine.sfxUnlock();
}
$("#summary-modal").addEventListener("click", e => {
  if (e.target === e.currentTarget) { /* 汇总不允许点空白关闭 */ }
});

/* =========================================================
 * 阶段入口
 * ========================================================= */
function enterStage(stage) {
  AudioEngine.ensureCtx();
  switch (stage) {
    case "learn": enterLearn(); break;
    case "l1": enterL1(); break;
    case "l2": enterL2(); break;
    case "l3": enterL3(); break;
    case "l4": enterL4(); break;
  }
}

/* 阻止双击缩放 */
document.addEventListener("dblclick", e => e.preventDefault());
