/* Chapter view: one stage at a time.
   Predict & test -> Learn -> Explore -> Sort -> Spell -> Activities -> Book practice -> Star challenge. */
const STAGES = [['poe', '🔮', 'Predict & test'], ['learn', '📖', 'Learn it'], ['explore', '🧭', 'Explore'], ['sort', '🎮', 'Sort it'], ['words', '🔤', 'Spell it'], ['tasks', '🧩', 'Activities'], ['practice', '📝', 'Practice'], ['quiz', '⭐', 'Star challenge']];

function renderChapterView(container) {
  const ch = getChapterById(state.selectedChapterId);
  const done = state.stageDone[ch.id] = state.stageDone[ch.id] || {};

  container.innerHTML = `
    <div class="sc-chapter-head"><img src="${scArt(ch)}" alt=""><div><p>${ch.unitCode} · Chapter ${ch.number}</p><h1>${esc(ch.title)}</h1>${scBar(scPercent(ch),'Chapter progress')}</div><div id="chStars" aria-label="Chapter stars">${starsHtml(state.stars[ch.id] || 0)}</div></div>
    <nav id="stageRail" class="flex gap-2 overflow-x-auto pb-2 mb-5" aria-label="Chapter steps"></nav>
    <div id="stageMount"></div>
    <div id="stageNext" class="mt-5 text-center"></div>`;

  const rail = document.getElementById('stageRail');
  const mount = document.getElementById('stageMount');
  const nextBox = document.getElementById('stageNext');
  let now = state.stageNow[ch.id] || 'learn';

  function drawRail() {
    const primary=[['learn','📖','Reading'],['poe','🧪','Experiment'],['quiz','⭐','Challenge']];
    const more=STAGES.filter(([id])=>!primary.some(x=>x[0]===id));
    const draw=([id,e,t])=>`<button type="button" data-stage="${id}" class="${id===now?'active ':''}${done[id]?'complete':''}">${done[id]?'✓':e} ${t}</button>`;
    rail.innerHTML='<div class="sc-stage-primary">'+primary.map(draw).join('')+'</div><details class="sc-stage-more" '+(more.some(([id])=>id===now)?'open':'')+'><summary>More activities</summary><div>'+more.map(draw).join('')+'</div></details>';
    rail.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.stage)));
  }
  function stageDone(id,record=true) {
    done[id] = 1; if(record&&id==='poe')scRecord('lab',ch.id); saveState(); drawRail(); container.querySelector('.sc-chapter-head .sc-bar').outerHTML=scBar(scPercent(ch),'Chapter progress');
    const idx = STAGES.findIndex(s => s[0] === id);
    const nx = STAGES[idx + 1];
    nextBox.innerHTML = nx ? `<button type="button" id="goNext" class="px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-900 font-extrabold text-lg">Next: ${nx[1]} ${nx[2]}</button>` : '';
    if (nx) document.getElementById('goNext').addEventListener('click', () => { go(nx[0]); window.scrollTo({ top: 0 }); });
  }
  function go(id) {
    now = id; state.stageNow[ch.id] = id; saveState(); drawRail(); nextBox.innerHTML = '';
    if (id === 'poe') mountInquiry(mount, ch, () => stageDone('poe'));
    else if (id === 'learn') mountLearn(mount, ch, () => stageDone('learn'));
    else if (id === 'explore') mountExplore(mount, ch, () => stageDone('explore'));
    else if (id === 'tasks') mountTasks(mount, ch, () => stageDone('tasks'));
    else if (id === 'practice') mountPractice(mount, ch, () => stageDone('practice'));
    else if (id === 'sort') mountSorter(mount, ch, () => stageDone('sort'));
    else if (id === 'words') mountWords(mount, ch, () => stageDone('words'));
    else mountChallenge();
    if(!mount.querySelector('[data-science-buddy]'))mount.insertAdjacentHTML('afterbegin',scBuddyHTML(id==='poe'?'thinking':id==='words'?'reading':'happy','Let’s work it out together.'));
  }
  function mountChallenge() {
    mount.innerHTML = `
      <section class="bg-white rounded-2xl border-2 border-indigo-200 p-5 sm:p-6 card-shadow mb-6">
        <h2 class="text-2xl font-bold text-slate-900 kid-title mb-1">⭐ Star challenge</h2>
        <p class="text-slate-600 mb-4">Get 2 stars or more to master this chapter!</p>
        <div id="chQuizMount"></div>
      </section>
      <details class="bg-white rounded-2xl border border-slate-200 p-5 card-shadow">
        <summary class="cursor-pointer text-lg font-bold text-slate-800">✏️ Activity checklist</summary>
        <ul class="mt-3 space-y-2">${ch.activitiesAndExercises.map((a, k) => `<li><label class="flex gap-3 items-start cursor-pointer"><input type="checkbox" class="mt-1.5 w-5 h-5" data-k="${ch.id}-${k}" ${state.ticks[`${ch.id}-${k}`] ? 'checked' : ''}><span>${esc(a)}</span></label></li>`).join('')}</ul>
      </details>`;
    mount.querySelectorAll('input[type=checkbox]').forEach(c => c.addEventListener('change', () => {
      state.ticks[c.dataset.k] = c.checked; saveState(); if (c.checked) playTone(600, 80);
    }));
    mountQuiz(document.getElementById('chQuizMount'), ch.quizQuestions, {
      keyPrefix: ch.id,
      onFinish: stars => {
        if (stars > (state.stars[ch.id] || 0)) state.stars[ch.id] = stars;
        document.getElementById('chStars').innerHTML = starsHtml(state.stars[ch.id] || 0);
        saveState();
        if (stars >= 2) {
          done.quiz = 1; saveState(); drawRail();container.querySelector('.sc-chapter-head .sc-bar').outerHTML=scBar(scPercent(ch),'Chapter progress');
          if (!state.completedChapters.includes(ch.id)) {
            state.completedChapters.push(ch.id); saveState();
            addXp(50, `Mastered Ch ${ch.number}: ${ch.title}`);
            const unit = getUnitById(ch.unitId);
            if (isUnitMastered(unit)) { Juice.win(`Badge earned: ${unit.badgeName}!`); showBanner(`🏆 Badge earned: ${unit.badgeName}`); }
          }
        }
      }
    });
  }
  go(now);
  if (done[now] && now !== 'quiz') stageDone(now,false);
}

