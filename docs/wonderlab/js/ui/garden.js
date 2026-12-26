/* Compact units and chapter list. All chapters are reachable from Science home. */
function renderUnitsOverview(container) {
  const all = getAllChapters();
  const next = getNextChapter();
  container.innerHTML = `
    <section class="science-intro">
      <div><h1>Science</h1><p>${state.completedChapters.length} of ${all.length} chapters mastered</p></div>
      <button type="button" id="continueBtn" class="science-start">
        ${state.completedChapters.length ? 'Continue' : 'Start'} · ${esc(next.title)}
      </button>
    </section>
    <div class="science-units">${SYLLABUS.map(unit => `
      <section class="science-unit">
        <h2><span aria-hidden="true">${unit.icon}</span> ${unit.code} · ${esc(unit.title)}</h2>
        <ul>${unit.chapters.map(ch => `
          <li><button type="button" data-open-ch="${ch.id}" data-open-unit="${unit.id}">
            <span>${ch.number}. ${esc(ch.title)}</span>
            <span class="science-chapter-result">${state.completedChapters.includes(ch.id) ? '✓' : '›'}</span>
          </button></li>`).join('')}</ul>
      </section>`).join('')}</div>`;
  function open(unitId, chapterId) {
    state.selectedUnitId = unitId;
    state.selectedChapterId = chapterId;
    state.activeNav = 'chapter';
    saveState();
    renderApp();
  }
  document.getElementById('continueBtn').onclick = () => open(next.unitId,next.id);
  for (const button of container.querySelectorAll('[data-open-ch]')) {
    button.onclick = () => open(button.dataset.openUnit,button.dataset.openCh);
  }
}
