/* =========================================================
 * 音频引擎：场景BGM（程序化合成）、动物叫声合成、音效、TTS朗读
 * ========================================================= */
const AudioEngine = (() => {
  let ctx = null;
  let masterGain = null;
  let bgmGain = null;
  let muted = false;
  let bgmTimer = null;
  let bgmStep = 0;
  let currentTheme = null;

  function ensureCtx() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      masterGain = ctx.createGain();
      masterGain.gain.value = 0.9;
      masterGain.connect(ctx.destination);
      bgmGain = ctx.createGain();
      bgmGain.gain.value = 0.16;
      bgmGain.connect(masterGain);
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  /* ---------------- BGM：按场景主题的程序化轻音乐 ---------------- */
  // 每个主题：速度、音阶（半音偏移，基于C）、节奏型、波形
  const THEMES = {
    farm:   { bpm: 96,  scale: [0,2,4,7,9,12,14],   wave: "triangle", bass: true,  mood: "明快田园" },
    kitchen:{ bpm: 108, scale: [0,2,4,5,7,9,11,12], wave: "square",   bass: true,  mood: "活泼厨房" },
    forest: { bpm: 72,  scale: [0,2,4,6,7,9,11],    wave: "sine",     bass: true,  mood: "神秘森林" },
    sea:    { bpm: 64,  scale: [0,3,5,7,10,12],     wave: "sine",     bass: true,  mood: "海底漫游" },
    sky:    { bpm: 84,  scale: [0,2,4,7,9,12],      wave: "sine",     bass: true,  mood: "天空翱翔" },
    home:   { bpm: 88,  scale: [0,2,4,5,7,9,12],    wave: "triangle", bass: true,  mood: "温馨家园" },
    school: { bpm: 100, scale: [0,2,4,5,7,9,11,12], wave: "triangle", bass: true,  mood: "快乐校园" },
    street: { bpm: 104, scale: [0,2,3,5,7,8,10],    wave: "square",   bass: true,  mood: "热闹街道" },
    park:   { bpm: 92,  scale: [0,2,4,7,9,11,12],   wave: "triangle", bass: true,  mood: "公园漫步" },
    music:  { bpm: 100, scale: [0,2,4,5,7,9,11,12], wave: "sawtooth", bass: true,  mood: "音乐派对" },
    sport:  { bpm: 120, scale: [0,2,4,7,9,12],      wave: "square",   bass: true,  mood: "运动活力" },
    zoo:    { bpm: 90,  scale: [0,2,3,5,7,9,10],    wave: "triangle", bass: true,  mood: "动物园" },
    party:  { bpm: 112, scale: [0,2,4,5,7,9,11,12], wave: "sawtooth", bass: true,  mood: "欢乐派对" }
  };

  function playPluck(freq, time, wave, vol, dur, dest) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    const f = ctx.createBiquadFilter();
    f.type = "lowpass"; f.frequency.value = freq * 4;
    osc.type = wave; osc.frequency.value = freq;
    g.gain.setValueAtTime(0, time);
    g.gain.linearRampToValueAtTime(vol, time + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, time + dur);
    osc.connect(f); f.connect(g); g.connect(dest);
    osc.start(time); osc.stop(time + dur + 0.1);
  }

  function bgmLoop() {
    ensureCtx();
    const t = THEMES[currentTheme] || THEMES.home;
    const beat = 60 / t.bpm;
    const base = 261.63; // C4
    // 简单和声进行 I - V - vi - IV（按主题音阶取音）
    const roots = [0, 7, 9, 5];
    const step = bgmStep % 16;
    if (step % 8 === 0) {
      const bar = Math.floor(bgmStep / 8) % 4;
      const rootFreq = base * Math.pow(2, roots[bar] / 12) / 2;
      if (t.bass) playPluck(rootFreq, ctx.currentTime, "sine", 0.5, beat * 3.4, bgmGain);
    }
    // 旋律：偶尔休止，音符来自音阶
    if (Math.random() < 0.75) {
      const n = t.scale[Math.floor(Math.random() * t.scale.length)];
      const oct = Math.random() < 0.3 ? 2 : 1;
      playPluck(base * Math.pow(2, n / 12) * oct, ctx.currentTime, t.wave, 0.3, beat * 1.6, bgmGain);
    }
    bgmStep++;
    bgmTimer = setTimeout(bgmLoop, beat * 500); // 半拍推进
  }

  function playBGM(theme) {
    stopBGM();
    if (muted) { currentTheme = theme; return; }
    currentTheme = theme;
    bgmStep = 0;
    bgmLoop();
  }

  function stopBGM() {
    if (bgmTimer) { clearTimeout(bgmTimer); bgmTimer = null; }
  }

  function setMuted(m) {
    muted = m;
    ensureCtx();
    if (m) { stopBGM(); }
    else if (currentTheme) { bgmStep = 0; bgmLoop(); }
    if (bgmGain) bgmGain.gain.value = m ? 0 : 0.16;
  }

  /* ---------------- 音效 ---------------- */
  function sfxCorrect() {
    ensureCtx();
    const t0 = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
      playPluck(f, t0 + i * 0.09, "sine", 0.5, 0.4, masterGain));
  }
  function sfxWrong() {
    ensureCtx();
    const t0 = ctx.currentTime;
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = "sawtooth"; osc.frequency.setValueAtTime(220, t0);
    osc.frequency.linearRampToValueAtTime(160, t0 + 0.25);
    g.gain.setValueAtTime(0.25, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.3);
    osc.connect(g); g.connect(masterGain); osc.start(t0); osc.stop(t0 + 0.35);
  }
  function sfxClick() {
    ensureCtx();
    playPluck(880, ctx.currentTime, "sine", 0.3, 0.12, masterGain);
  }
  function sfxUnlock() {
    ensureCtx();
    const t0 = ctx.currentTime;
    [392, 523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) =>
      playPluck(f, t0 + i * 0.11, "triangle", 0.5, 0.5, masterGain));
  }
  function sfxType() {
    ensureCtx();
    playPluck(1200, ctx.currentTime, "sine", 0.2, 0.08, masterGain);
  }

  /* ---------------- 动物叫声 / 乐器音色合成 ---------------- */
  function tone(freq, t0, dur, type, vol, slideTo, vibrato) {
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    if (vibrato) {
      const lfo = ctx.createOscillator(), lg = ctx.createGain();
      lfo.frequency.value = vibrato.rate; lg.gain.value = vibrato.depth;
      lfo.connect(lg); lg.connect(osc.frequency);
      lfo.start(t0); lfo.stop(t0 + dur);
    }
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(vol || 0.4, t0 + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(g); g.connect(masterGain);
    osc.start(t0); osc.stop(t0 + dur + 0.05);
    return osc;
  }
  function noise(t0, dur, vol, filterType, f0, f1) {
    const buf = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(); src.buffer = buf;
    const f = ctx.createBiquadFilter();
    f.type = filterType || "bandpass"; f.frequency.setValueAtTime(f0 || 800, t0);
    if (f1) f.frequency.linearRampToValueAtTime(f1, t0 + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(f); f.connect(g); g.connect(masterGain);
    src.start(t0); src.stop(t0 + dur);
  }

  const SOUND_MAKERS = {
    cow(t) { tone(120, t, 0.7, "sawtooth", 0.5, 78, { rate: 8, depth: 10 }); noise(t, 0.6, 0.12, "lowpass", 300); },
    dog(t) { [0, 0.22].forEach(off => { noise(t + off, 0.13, 0.5, "bandpass", 500, 300); tone(200, t + off, 0.13, "sawtooth", 0.35, 130); }); },
    cat(t) { tone(450, t, 0.28, "sawtooth", 0.3, 850, { rate: 12, depth: 30 }); tone(820, t + 0.3, 0.5, "sawtooth", 0.3, 380, { rate: 10, depth: 25 }); },
    duck(t) { [0, 0.25, 0.5].forEach(off => { tone(320, t + off, 0.18, "sawtooth", 0.4, 240, { rate: 24, depth: 60 }); }); },
    rooster(t) { [0, 0.3, 0.6, 0.95].forEach((off, i) => { tone(600 + i * 120, t + off, 0.24, "sawtooth", 0.35, 900 + i * 160); }); tone(500, t + 1.25, 0.5, "sawtooth", 0.3, 700); },
    hen(t) { [0, 0.18, 0.32, 0.5].forEach(off => { noise(t + off, 0.1, 0.35, "bandpass", 900, 500); tone(600, t + off, 0.08, "square", 0.15, 400); }); },
    goose(t) { [0, 0.35].forEach(off => { tone(420, t + off, 0.3, "sawtooth", 0.4, 330, { rate: 16, depth: 40 }); }); },
    sheep(t) { tone(250, t, 0.9, "sawtooth", 0.4, 210, { rate: 7, depth: 25 }); },
    pig(t) { [0, 0.3].forEach(off => { tone(150, t + off, 0.16, "sawtooth", 0.45, 110); noise(t + off, 0.14, 0.2, "lowpass", 500, 200); }); },
    horse(t) { tone(700, t, 0.7, "sawtooth", 0.35, 250, { rate: 26, depth: 60 }); noise(t, 0.5, 0.1, "bandpass", 1200, 600); },
    mouse(t) { [0, 0.15].forEach(off => { tone(2400, t + off, 0.12, "sine", 0.3, 3200); }); },
    frog(t) { [0, 0.3, 0.6].forEach(off => { tone(130, t + off, 0.2, "square", 0.3, 110, { rate: 30, depth: 20 }); }); },
    lion(t) { tone(90, t, 1.4, "sawtooth", 0.55, 65, { rate: 11, depth: 12 }); noise(t, 1.2, 0.2, "lowpass", 400); },
    tiger(t) { tone(100, t, 1.0, "sawtooth", 0.5, 70, { rate: 13, depth: 15 }); noise(t, 0.9, 0.15, "lowpass", 350); },
    elephant(t) { tone(280, t, 0.5, "sawtooth", 0.45, 420); tone(340, t + 0.5, 0.6, "sawtooth", 0.4, 500); },
    monkey(t) { [0, 0.16, 0.32].forEach(off => { tone(800, t + off, 0.12, "sawtooth", 0.3, 1400); }); },
    bee(t) { tone(180, t, 1.4, "sawtooth", 0.3, 200, { rate: 28, depth: 30 }); },
    bird(t) { [0, 0.18, 0.36].forEach(off => { tone(2600, t + off, 0.14, "sine", 0.3, 3800); }); },
    turkey(t) { [0, 0.14, 0.28, 0.42].forEach(off => { tone(360, t + off, 0.1, "sawtooth", 0.35, 500, { rate: 30, depth: 80 }); }); },
    snake(t) { noise(t, 1.6, 0.3, "highpass", 4000); },
    wolf(t) { tone(320, t, 1.2, "sine", 0.45, 480, { rate: 5, depth: 10 }); tone(480, t + 0.5, 0.9, "sine", 0.35, 380); },
    // 乐器音色
    piano(t) { [523.25, 659.25, 783.99].forEach((f, i) => playPluck(f, t + i * 0.12, "triangle", 0.45, 0.9, masterGain)); },
    guitar(t) { [329.63, 415.3, 493.88, 659.25].forEach((f, i) => playPluck(f, t + i * 0.09, "sawtooth", 0.28, 0.8, masterGain)); },
    violin(t) { tone(523.25, t, 1.3, "sawtooth", 0.25, null, { rate: 6, depth: 4 }); },
    flute(t) { tone(880, t, 1.0, "sine", 0.3, 990); noise(t, 0.3, 0.05, "highpass", 3000); },
    trumpet(t) { tone(440, t, 0.4, "sawtooth", 0.4, 550); tone(550, t + 0.4, 0.5, "sawtooth", 0.4, 660); },
    drum(t) { tone(120, t, 0.25, "sine", 0.6, 60); noise(t, 0.15, 0.3, "lowpass", 200); tone(120, t + 0.3, 0.25, "sine", 0.6, 60); },
    bell(t) { [880, 1320, 1760].forEach((f, i) => tone(f, t, 1.2 - i * 0.2, "sine", 0.25 / (i + 1))); },
    xylophone(t) { [659.25, 783.99, 987.77, 1318.5].forEach((f, i) => playPluck(f, t + i * 0.14, "sine", 0.4, 0.5, masterGain)); }
  };

  function playSound(kind) {
    if (!kind) return 0;
    ensureCtx();
    const fn = SOUND_MAKERS[kind];
    if (!fn) return 0;
    fn(ctx.currentTime + 0.05);
    return 1.2; // 返回大约时长（秒），供朗读延时使用
  }

  /* ---------------- TTS 朗读 ---------------- */
  let enVoice = null;
  function pickVoice() {
    const voices = speechSynthesis.getVoices();
    const pool = voices.filter(v => /^en/i.test(v.lang));
    const score = v => {
      const n = v.name.toLowerCase();
      if (/natural/.test(n)) return 0;                                  // Windows 在线自然音色
      if (/(aria|jenny|ana|ava|emma|libby|sonia|michelle|margaret|heather|halley|susan|hazel)/.test(n)) return 1;
      if (/en[-_]us/i.test(v.lang) && !/(david|mark|guy|george|ryan|eric|christopher|james|steffan)/.test(n)) return 2;
      if (/zira/.test(n)) return 3;
      return 4;
    };
    pool.sort((a, b) => score(a) - score(b));
    enVoice = pool[0] || null;
  }
  if (window.speechSynthesis) {
    pickVoice();
    speechSynthesis.onvoiceschanged = pickVoice;
  }

  function speak(text, opts = {}) {
    if (muted && !opts.force) return;
    if (!window.speechSynthesis) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = opts.lang || "en-US";
    if (!opts.lang && enVoice) u.voice = enVoice;
    u.rate = opts.rate ?? 0.92;
    u.pitch = opts.pitch ?? 1.0;
    speechSynthesis.speak(u);
  }
  function speakWord(en) { speak(en, { rate: 0.9, pitch: 1.0 }); }

  // 先叫声后朗读：sound 为 null 时直接朗读
  function soundThenSpeak(kind, en, delayExtra = 0.3) {
    if (!window.speechSynthesis) return;
    speechSynthesis.cancel();
    const wait = kind ? (playSound(kind) + delayExtra) : 0.15;
    setTimeout(() => speakWord(en), wait * 1000);
  }

  function speakPhrase(en) { speak(en, { rate: 0.92, pitch: 1.0 }); }

  return { playBGM, stopBGM, setMuted, isMuted: () => muted,
           sfxCorrect, sfxWrong, sfxClick, sfxUnlock, sfxType,
           playSound, speakWord, speakPhrase, soundThenSpeak, speak,
           ensureCtx };
})();
