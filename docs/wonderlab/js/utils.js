let _audioCtx = null;
function playTone(freq = 520, durationMs = 120) {
  if (!state.soundEnabled) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    _audioCtx = _audioCtx || new AC();
    if (_audioCtx.state === 'suspended') _audioCtx.resume();
    const osc = _audioCtx.createOscillator();
    const gain = _audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.06, _audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, _audioCtx.currentTime + durationMs / 1000);
    osc.connect(gain); gain.connect(_audioCtx.destination);
    osc.start(); osc.stop(_audioCtx.currentTime + durationMs / 1000);
  } catch (e) {}
}
function playWin() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => playTone(f, 140), i * 110)); }

let scBannerTimer;
function showBanner(msg) {
  document.getElementById('statusBannerText').textContent = msg;
  const banner = document.getElementById('statusBanner');
  banner.classList.remove('hidden');
  clearTimeout(scBannerTimer);
  scBannerTimer = setTimeout(() => banner.classList.add('hidden'), 4500);
}

// Keep the same real controls reachable when their inline position is off-screen.
// Observe the stable row, not the controls that move, to avoid layout oscillation.
function scKeepControlsVisible(anchor, controls) {
  if (!anchor || !controls || typeof IntersectionObserver !== 'function') return () => {};
  const visibleTop = () => {
    const header = document.querySelector('body > header');
    return header && getComputedStyle(header).position === 'sticky' ? Math.max(0, header.getBoundingClientRect().bottom) : 0;
  };
  const update = () => {
    if (!anchor.isConnected) { observer.disconnect(); return; }
    const r = anchor.getBoundingClientRect();
    controls.classList.toggle('sc-controls-docked', r.top < visibleTop() + 2 || r.bottom > window.innerHeight - 5);
  };
  const observer = new IntersectionObserver(update, {threshold:[0, .25, .5, .75, 1], rootMargin: '-'+Math.ceil(visibleTop())+'px 0px -5px 0px'});
  observer.observe(anchor);
  update();
  return () => observer.disconnect();
}


// When a floating navigation button is used, reveal the fresh activity without
// making the learner manually scroll back from the previous long page.
function scRevealActivity(anchor) {
  if (!anchor) return;
  const header = document.querySelector('body > header');
  const top = header && getComputedStyle(header).position === 'sticky' ? Math.max(0, header.getBoundingClientRect().bottom) : 0;
  const r = anchor.getBoundingClientRect();
  if (r.top < top + 4 || r.bottom > window.innerHeight - 8) {
    window.scrollBy({top:r.top-top-8,behavior:'instant'});
  }
}

/* Adds XP. If onceKey is given, the same reward can only be earned once. */
function addXp(points, reasonMsg, onceKey) {
  if (onceKey) {
    if (state.earned[onceKey]) return false;
    state.earned[onceKey] = 1;
  }
  const before = Math.floor(state.xp / 100);
  state.xp += points;
  saveState();
  playTone(640, 110);
  if (reasonMsg) showBanner(`+${points} XP — ${reasonMsg}`);
  renderHeader();
  if (Math.floor(state.xp / 100) > before) {
    const lvl = Math.floor(state.xp / 100) + 1;
    Juice.confetti(160);
    playWin();
    Juice.say(`LEVEL UP! You are now ${getLevelTitle(lvl)}!`, 'wow', 5000);
  }
  return true;
}

function getAllChapters() {
  const list = [];
  for (const u of SYLLABUS) {
    for (const c of u.chapters) list.push({ ...c, unitId: u.id, unitCode: u.code, unitTitle: u.title, unitIcon: u.icon, unitBg: u.iconBg });
  }
  return list;
}
function getChapterById(chId) {
  const all = getAllChapters();
  return all.find(c => c.id === chId) || all[0];
}
function getUnitById(uId) { return SYLLABUS.find(u => u.id === uId) || SYLLABUS[0]; }
function getNextChapter() {
  const all = getAllChapters();
  return all.find(c => STAGES.some(([id])=>!state.stageDone[c.id]?.[id])) || all[0];
}
function isUnitMastered(unit) {
  if (!unit || !Array.isArray(unit.chapters) || unit.chapters.length === 0) return false;
  return unit.chapters.every(ch => state.completedChapters.includes(ch.id));
}

function speakText(text) {
  if (!('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US'; u.rate = 0.92;
    window.speechSynthesis.speak(u);
  } catch (e) {}
}

function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function getLevelTitle(level) {
  return LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)] || 'Curious Kid';
}
function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function starsHtml(n, max = 3) {
  return Array.from({ length: max }, (_, i) => `<span class="${i < n ? 'star-on' : 'star-off'}">★</span>`).join('');
}

