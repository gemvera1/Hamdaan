/* Learn: EVERY concept in the chapter as short illustrated slides, with read-aloud and quick checks.
   Also: video, points to remember, and a spelling stage. */
const SLIDE_ICONS = [[/planet|orbit|\bmoon|\bstars?\b|space|astronaut|gravity|solar|telescope|atmosphere|constellation/i,'🪐'],[/herbivor|grass/i,'🐄'],[/carnivor|flesh|meat/i,'🦁'],[/omnivor/i,'🐻'],[/nutrient|food|eat|diet/i,'🍎'],[/liquid|water|rain/i,'💧'],[/gas|air|breath/i,'💨'],[/solid|ice/i,'🧊'],
  [/plant|leaf|leaves|root|stem|flower|seed/i,'🌱'],[/bird|beak/i,'🐦'],[/heart|blood|bone|body|organ/i,'🫀'],[/safe|danger|fire|electric|accident/i,'🚦'],[/measure|length|weight|unit|metre|gram|litre/i,'📏'],
  [/light|sun|shadow|lamp/i,'☀️'],[/sound|noise|hear/i,'🔊'],[/force|push|pull/i,'🧲'],[/season|weather|summer|winter|monsoon|rain/i,'🌦️'],[/pollut|waste|smoke/i,'🏭'],[/cloth|fibre|cotton|wool|house|shelter/i,'🏠'],[/living|non-living/i,'🐾']];
const rx = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function chunkText(t) {
  const words=t.trim().split(/\s+/), out=[]; let cur=[];
  for (const word of words) {
    cur.push(word);
    if(cur.length>=40 || (cur.length>=22 && /[.!?;]$/.test(word))){out.push(cur.join(' '));cur=[];}
  }
  if(cur.length)out.push(cur.join(' '));return out;
}
function highlightWords(text, ch) {
  let h = esc(text);
  ch.newWords.forEach(w => { h = h.replace(new RegExp('\\b' + rx(esc(w.word)) + '\\b', 'gi'), '<mark class="bg-amber-200 rounded px-1">$&</mark>'); });
  return h;
}
function buildSlides(ch) {
  const pool = getAllChapters().flatMap(c => c.newWords.map(w => w.word));
  const slides = [];
  ch.concepts.forEach(c => {
    const chunks = chunkText(c.text);
    chunks.forEach((t, k) => {
      const w = ch.newWords.find(w => w.word.length >= 4 && new RegExp('\\b' + rx(w.word) + '\\b', 'i').test(t));
      let cloze = null;
      if (w) {
        const others = shuffleArray([...new Set(pool.filter(x => x.toLowerCase() !== w.word.toLowerCase()))]).slice(0, 2);
        cloze = { word: w.word, sentence: t.replace(new RegExp('\\b' + rx(w.word) + '\\b', 'i'), '_____'), opts: shuffleArray([w.word, ...others]) };
      }
      const icon = (SLIDE_ICONS.find(([r]) => r.test(c.heading + ' ' + t)) || [0, ch.unitIcon])[1];
      slides.push({ kind: 'concept', heading: c.heading, part: chunks.length > 1 ? ` (${k + 1}/${chunks.length})` : '', text: t, icon, cloze });
    });
  });
  // Fallback quick-check: hide a key term when a slide has no vocabulary word.
  const STOP = /^(because|between|through|without|another|different|something|together|example|several|usually|including)$/i;
  const termsOf = t => (t.match(/[A-Za-z]{7,}/g) || []).filter(x => !STOP.test(x));
  const cs = slides.filter(x => x.kind === 'concept');
  cs.forEach(sl => {
    if (sl.cloze || sl.text.length < 70) return;
    const mine = termsOf(sl.text).sort((a, b) => b.length - a.length)[0];
    if (!mine) return;
    const others = shuffleArray([...new Set(cs.filter(o => o !== sl).flatMap(o => termsOf(o.text)))].filter(x => x.toLowerCase() !== mine.toLowerCase())).slice(0, 2);
    if (others.length < 2) return;
    sl.cloze = { word: mine, sentence: sl.text.replace(new RegExp('\\b' + rx(mine) + '\\b'), '_____'), opts: shuffleArray([mine, ...others]) };
  });
  slides.push({ kind: 'recall' }, { kind: 'notes' });
  if (ch.videoUrl) slides.push({ kind: 'video' });
  return slides;
}

function mountLearn(mount, ch, onDone) {
  const slides = buildSlides(ch);
  state.scienceBookmarks=state.scienceBookmarks||{}; let i=Math.min(slides.length-1,state.scienceBookmarks[ch.id]||0), stopDock=()=>{}, menuOpen=false;
  function show() {
    stopDock();
    const s = slides[i], last = i === slides.length - 1;
    let body = '';
    if (s.kind === 'concept') {
      body = `<div class="sc-spread">${scReadingVisual(ch,s)}<div class="sc-read-paper">
        <h3>${esc(s.heading)}${s.part}</h3><p class="sc-reading-text">${highlightWords(s.text,ch)}</p>
        <button type="button" id="hearBtn" class="px-4 py-2 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 font-bold">🔊 Read to me</button>
        ${scBuddyHTML('reading','What did you discover?')}</div></div>
        ${s.cloze ? `<details class="sc-read-check"><summary>Try a quick check</summary><p>${esc(s.cloze.sentence)}</p><div class="flex flex-wrap gap-2">${s.cloze.opts.map(o=>`<button type="button" class="copt px-4 py-2 rounded-xl border-2 border-slate-200 bg-white font-semibold" data-w="${esc(o)}">${esc(o)}</button>`).join('')}</div></details>` : ''}`;
    } else if (s.kind === 'recall') {
      body = `<div class="text-6xl mb-2">🧠</div><h3 class="text-2xl font-extrabold kid-title mb-3">Recall check</h3><div id="recallBox"></div>`;
    } else if (s.kind === 'notes') {
      body = `<div class="text-6xl mb-2">⭐</div><h3 class="text-2xl font-extrabold kid-title mb-3">Scientist notebook: points to remember</h3>
        <ul class="text-left space-y-2">${ch.pointsToRemember.map((p, k) => `<li class="flex gap-3 items-start rounded-xl bg-white border border-slate-200 p-3">
          <button type="button" class="tick shrink-0 w-9 h-9 rounded-full border-2 border-slate-300 bg-white font-bold" data-k="${k}" aria-label="I can say this">${state.earned[`pt-${ch.id}-${k}`] ? '✓' : ''}</button><span class="text-lg">${esc(p)}</span></li>`).join('')}</ul>
        <p class="text-sm text-slate-500 mt-2">Say each one out loud, then tick it!</p>`;
    } else {
      const id = (ch.videoUrl.match(/[?&]v=([\w-]{11})/) || [])[1];
      body = `<div class="text-6xl mb-2" aria-hidden="true">▶</div><h3 class="text-2xl font-extrabold kid-title mb-3">Optional video: ${esc(ch.videoTitle)}</h3>
        <p>Ask a grown-up to preview this video with you. Loading it shares network information with YouTube. Skip it and finish reading whenever you like.</p>
        ${id ? `<button type="button" id="sc-video-load" data-video="${esc(id)}" class="px-4 py-2 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 font-bold">Load video with a grown-up</button><div id="sc-video-player"></div>` : ''}
        <p><a class="text-indigo-600 underline" href="${esc(ch.videoUrl)}" target="_blank" rel="noopener noreferrer">Open optional video in YouTube</a></p>`;
    }
    mount.innerHTML = `<section class="sc-reading${menuOpen?' sc-reader-menu-open':''}"><div class="sc-read-top sc-control-anchor"><div class="sc-reader-identity"><strong title="${esc(ch.title)}">Ch ${ch.number} · ${esc(ch.title)}</strong><span class="sc-page-count">Page ${i+1} of ${slides.length}</span></div>${scBar((i+1)/slides.length*100,'Story progress')}<div class="sc-read-actions sc-advance-controls"><button type="button" id="readerMenuBtn" class="sc-reader-menu" aria-expanded="${menuOpen}" aria-label="Show or hide Science navigation">${menuOpen?'Hide menu':'☰ Menu'}</button><button type="button" id="prevBtn" class="sc-read-prev" ${i===0?'disabled':''}>← Back</button><button type="button" id="nextBtn" class="sc-advance-button sc-read-next">${last?'Finish reading! 🎉':'Turn page →'}</button></div></div>${s.kind==='concept'?body:'<div class="sc-panel">'+body+'</div>'}</section>`;
    const reader=mount.querySelector('.sc-reading'), readerMenu=mount.querySelector('#readerMenuBtn');
    function setReadingMenu(open) {
      menuOpen=open;
      reader.classList.toggle('sc-reader-menu-open',open);
      readerMenu.setAttribute('aria-expanded',String(open));
      readerMenu.textContent=open?'Hide menu':'☰ Menu';
      stopDock();
      window.scrollTo({top:0,behavior:'instant'});
      stopDock=scKeepControlsVisible(mount.querySelector('.sc-read-top'),mount.querySelector('.sc-read-actions'));
    }
    readerMenu.addEventListener('click',()=>setReadingMenu(!menuOpen));
    stopDock = scKeepControlsVisible(mount.querySelector('.sc-read-top'), mount.querySelector('.sc-read-actions'));
    if(s.kind==='video'){
      const load=mount.querySelector('#sc-video-load'),holder=mount.querySelector('#sc-video-player');
      if(load&&holder)load.onclick=()=>{
        if(!(window.missionConfirmExternalMedia?.("YouTube")??confirm("Ask a grown-up before watching videos on YouTube. Continue?")))return;
        const player=document.createElement('iframe');player.className='w-full h-full';player.title=ch.videoTitle;player.allowFullscreen=true;player.referrerPolicy='strict-origin-when-cross-origin';player.src='https://www.youtube-nocookie.com/embed/'+load.dataset.video+'?autoplay=0';
        holder.className='aspect-video rounded-xl overflow-hidden border border-slate-200 mb-3';holder.replaceChildren(player);load.hidden=true;
      };
    }
    if (s.kind === 'recall') mountRecall(document.getElementById('recallBox'), ch);
    const hear = document.getElementById('hearBtn');
    if (hear) hear.addEventListener('click', () => speakText(s.heading + '. ' + s.text));
    mount.querySelectorAll('.copt').forEach(b => b.addEventListener('click', () => {
      if (b.dataset.w === s.cloze.word) {
        b.className = 'copt px-4 py-2 rounded-xl border-2 bg-emerald-100 border-emerald-400 font-bold';
        mount.querySelectorAll('.copt').forEach(x => x.disabled = true);
        addXp(3, null, `cloze-${ch.id}-${i}`); Juice.cheer();
      } else { b.disabled = true; b.classList.add('shake', 'bg-rose-100'); Juice.oops(); }
    }));
    mount.querySelectorAll('.tick').forEach(b => b.addEventListener('click', () => {
      b.textContent = '✓'; b.classList.add('bg-emerald-100', 'border-emerald-400');
      addXp(3, null, `pt-${ch.id}-${b.dataset.k}`); Juice.cheer('Great memory!');
    }));
    document.getElementById('prevBtn').addEventListener('click', () => { const docked=mount.querySelector('.sc-read-actions').classList.contains('sc-controls-docked'); i--; state.scienceBookmarks[ch.id]=i;saveState();show();if(docked)scRevealActivity(mount.querySelector('.sc-read-top')); });
    document.getElementById('nextBtn').addEventListener('click', () => {
      if(s.kind==='concept')scRecord('read',ch.id+'-'+i); if(last) {state.scienceBookmarks[ch.id]=0;saveState(); addXp(20, 'Lesson finished!', `learn-${ch.id}`); Juice.win('You learned the whole chapter!'); onDone && onDone(); return; }
      const docked=mount.querySelector('.sc-read-actions').classList.contains('sc-controls-docked');i++;state.scienceBookmarks[ch.id]=i;saveState();show();if(docked)scRevealActivity(mount.querySelector('.sc-read-top'));
    });
  }
  show();
}

/* Spelling stage: hear it, read the clue, type it. */
function mountWords(mount, ch, onDone) {
  const words = ch.newWords; let i = 0;
  function show() {
    const w = words[i];
    mount.innerHTML = `<section class="rounded-2xl border-2 border-indigo-200 bg-white p-6 card-shadow">
      <p class="text-sm font-semibold text-indigo-700 mb-2">Word ${i + 1} of ${words.length}</p>
      <p class="text-lg mb-4"><strong>Clue:</strong> ${esc(w.def.replace(new RegExp(rx(w.word), 'ig'), '_____'))}</p>
      <div class="flex flex-wrap gap-2 items-center">
        <button id="wHear" type="button" class="px-4 py-2 rounded-xl bg-indigo-50 border border-indigo-200 font-bold text-indigo-700">🔊 Hear it</button>
        <input id="wIn" type="text" autocomplete="off" aria-label="Type the word" placeholder="Type the word..." class="px-4 py-2 rounded-xl border-2 border-slate-300 text-lg">
        <button id="wGo" type="button" class="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold">Check</button></div>
      <p id="wRes" class="mt-3 font-bold" aria-live="polite"></p></section>`;
    const inp = document.getElementById('wIn'), res = document.getElementById('wRes');
    const check = () => {
      if (inp.value.trim().toLowerCase() === w.word.toLowerCase()) {
        addXp(10, null, `spell-${w.word}`); Juice.cheer(); res.textContent = '✅ Correct!';
        setTimeout(() => { i++; if (i < words.length) show(); else { Juice.win('Spelling star!'); onDone && onDone(); mount.innerHTML = '<p class="text-xl font-bold text-emerald-700 p-6 text-center">🎉 All words spelled! Time for the star challenge.</p>'; } }, 700);
      } else { res.textContent = `❌ Try again. It starts with “${w.word[0].toUpperCase()}”.`; res.className = 'mt-3 font-bold text-rose-600'; Juice.oops(); }
    };
    document.getElementById('wHear').addEventListener('click', () => speakText(w.word));
    document.getElementById('wGo').addEventListener('click', check);
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') check(); });
    speakText(w.word);
  }
  show();
}

