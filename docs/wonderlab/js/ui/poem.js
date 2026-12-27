/* Chapter adventure: reading, the four-step experiment, then all practice stages. */
const STAGES = [['learn','📖','Reading'],['poe','🧪','Experiment'],['explore','🧭','Explore'],['sort','🎮','Sort it'],['words','🔤','Spell it'],['tasks','🧩','Activities'],['practice','📝','Practice'],['quiz','⭐','Challenge']];
function scNextUnfinished(ch, current) {
  const done=state.stageDone[ch.id]||{},i=STAGES.findIndex(([id])=>id===current);
  return [...STAGES.slice(i+1),...STAGES.slice(0,i+1)].find(([id])=>!done[id])||null;
}

function renderChapterView(container) {
  const ch = getChapterById(state.selectedChapterId);
  const done = state.stageDone[ch.id] = state.stageDone[ch.id] || {};

  container.innerHTML = `
    <div class="sc-chapter-head">${scCoverTile(ch)}<div><p>${ch.unitCode} · Chapter ${ch.number}</p><h1>${esc(ch.title)}</h1>${scBar(scPercent(ch),'Chapter progress')}</div><div id="chStars" aria-label="Chapter stars">${starsHtml(state.stars[ch.id] || 0)}</div></div>
    <nav id="stageRail" class="flex gap-2 overflow-x-auto pb-2 mb-5" aria-label="Chapter steps"></nav>
    <div id="stageNext" class="sc-stage-next"></div>
    <div id="stageMount"></div>`;

  const rail = document.getElementById('stageRail');
  const mount = document.getElementById('stageMount');
  const nextBox = document.getElementById('stageNext');
  let now = state.stageNow[ch.id] || 'learn', stopNextDock=()=>{};

  function drawRail() {
    const draw=([id,e,t],i)=>`<button type="button" data-stage="${id}" aria-current="${id===now?'step':'false'}" class="${id===now?'active ':''}${done[id]?'complete':''}" aria-label="Step ${i+1}: ${t}${done[id]?', completed':''}"><span class="sc-stage-index">${done[id]?'✓':i+1}</span><span>${t}</span></button>`;
    rail.innerHTML='<div class="sc-stage-sequence">'+STAGES.map(draw).join('')+'</div>';
    rail.querySelectorAll('button').forEach(b => b.addEventListener('click', () => go(b.dataset.stage)));
  }
  function renderNext() {
    stopNextDock();nextBox.innerHTML='';
    if(!done[now])return;
    const next=scNextUnfinished(ch,now), all=getAllChapters(), upcoming=all[all.findIndex(c=>c.id===ch.id)+1];
    const label=next?'Next: '+next[2]+' →':upcoming?'Next chapter: '+upcoming.title+' →':'See Science progress →';
    const count=STAGES.filter(([id])=>done[id]).length;
    nextBox.innerHTML='<div class="sc-stage-next-label">✓ '+count+'/8 activities completed</div><div class="sc-stage-next-controls sc-advance-controls"><button type="button" class="sc-advance-button" id="goNext">'+esc(label)+'</button></div>';
    nextBox.querySelector('#goNext').addEventListener('click',()=>{stopNextDock();if(next)go(next[0]);else if(upcoming)scOpen(upcoming.id,scNextUnfinished(upcoming,'')?.[0]||'learn');else scNav('progress');window.scrollTo({top:0});});
    if(now!=='learn')stopNextDock=scKeepControlsVisible(nextBox,nextBox.querySelector('.sc-stage-next-controls'));
  }
  function stageDone(id,record=true) {
    const wasDone=!!done[id];done[id]=1;if(record&&!wasDone&&id==='poe')scRecord('lab',ch.id);
    saveState();drawRail();container.querySelector('.sc-chapter-head .sc-bar').outerHTML=scBar(scPercent(ch),'Chapter progress');
    renderNext();if(id==='learn'&&record)scRevealActivity(nextBox);
  }
  function go(id) {
    stopNextDock();now=id;state.stageNow[ch.id]=id;saveState();drawRail();nextBox.innerHTML='';
    if (id === 'poe') mountInquiry(mount, ch, () => stageDone('poe'));
    else if (id === 'learn') mountLearn(mount, ch, () => stageDone('learn'));
    else if (id === 'explore') mountExplore(mount, ch, () => stageDone('explore'));
    else if (id === 'tasks') mountTasks(mount, ch, () => stageDone('tasks'));
    else if (id === 'practice') mountPractice(mount, ch, () => stageDone('practice'));
    else if (id === 'sort') mountSorter(mount, ch, () => stageDone('sort'));
    else if (id === 'words') mountWords(mount, ch, () => stageDone('words'));
    else mountChallenge();
    if(!mount.querySelector('[data-science-buddy]'))mount.insertAdjacentHTML('afterbegin',scBuddyHTML(id==='poe'?'thinking':id==='words'?'reading':'happy','Let’s work it out together.'));
    renderNext();window.scrollTo({top:0});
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
          stageDone('quiz');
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

}

